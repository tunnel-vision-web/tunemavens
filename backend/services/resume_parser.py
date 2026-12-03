"""Intelligent Resume Parser Service (PDF, DOC, DOCX, TXT/MD).

Stage A: Deterministic regex & section-based extraction (contact info, URLs,
skills dictionary matching, education, and employment history).
Stage B: Optional LLM JSON enhancement when OPENAI_API_KEY or EMERGENT_LLM_KEY
is configured, with seamless fallback to Stage A heuristic output.
"""
from __future__ import annotations

import io
import json
import logging
import os
import re
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path
from typing import Any, Dict, List, Optional

logger = logging.getLogger(__name__)

# Curated technical, product, design, audio/media & business skills dictionary
CURATED_SKILLS: List[str] = [
    # Languages & Frameworks
    "Python", "JavaScript", "TypeScript", "React", "Next.js", "Vue", "Angular",
    "Node.js", "FastAPI", "Django", "Flask", "Express", "Go", "Rust", "Java",
    "Kotlin", "Swift", "C#", "C++", "SQL", "GraphQL", "REST", "HTML", "CSS",
    "Tailwind", "Vite", "Webpack",
    # Data, DB & Infra
    "MongoDB", "PostgreSQL", "MySQL", "Redis", "Elasticsearch", "Kafka",
    "Docker", "Kubernetes", "AWS", "GCP", "Azure", "Cloudflare", "Terraform",
    "CI/CD", "GitHub Actions", "Linux", "Nginx",
    # AI & ML & Audio
    "PyTorch", "TensorFlow", "Scikit-learn", "LLM", "OpenAI", "LangChain",
    "RAG", "NLP", "Computer Vision", "DSP", "Web Audio", "FFmpeg", "MIR",
    "Audio Engineering", "Mastering", "MIDI", "Dolby Atmos",
    # Music / Rights / Fintech
    "DDEX", "CWR", "ISRC", "ISWC", "Royalty Accounting", "Sync Licensing",
    "Stripe", "M-Pesa", "Daraja", "Fintech", "Payments",
    # Product / Design / Growth
    "Figma", "UI/UX", "Design Systems", "Product Management", "Agile", "Scrum",
    "SEO", "Analytics", "Mixpanel", "PostHog", "Sentry", "Playwright", "Pytest",
]

_EMAIL_RE = re.compile(r"[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}")
_PHONE_RE = re.compile(r"(?:\+?\d{1,3}[\s\-.]?)?(?:\(?\d{2,4}\)?[\s\-.]?)\d{3,4}[\s\-.]?\d{3,4}")
_URL_RE = re.compile(r"https?://[^\s<>\"')\]]+|(?:www\.)[^\s<>\"')\]]+", re.IGNORECASE)
_LINKEDIN_RE = re.compile(r"(?:https?://)?(?:www\.)?linkedin\.com/in/[a-zA-Z0-9\-_%]+/?", re.IGNORECASE)
_GITHUB_RE = re.compile(r"(?:https?://)?(?:www\.)?github\.com/[a-zA-Z0-9\-_]+/?", re.IGNORECASE)
_YEARS_EXP_RE = re.compile(r"(\d{1,2})\+?\s*(?:years?|yrs?)\s+(?:of\s+)?experience", re.IGNORECASE)
_DATE_RANGE_RE = re.compile(
    r"((?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|"
    r"Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+\d{4}|\b(?:19|20)\d{2}\b)"
    r"\s*[-–—to]+\s*"
    r"((?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|"
    r"Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+\d{4}|\b(?:19|20)\d{2}\b|Present|Current|Now)",
    re.IGNORECASE,
)

_SECTION_HEADERS = {
    "experience": re.compile(
        r"^(?:work\s+experience|professional\s+experience|employment\s+history|experience|career\s+history)\s*:?$",
        re.IGNORECASE,
    ),
    "education": re.compile(
        r"^(?:education|academic\s+background|qualifications|degrees?)\s*:?$",
        re.IGNORECASE,
    ),
    "skills": re.compile(
        r"^(?:skills|technical\s+skills|core\s+competencies|technologies|tech\s+stack)\s*:?$",
        re.IGNORECASE,
    ),
    "summary": re.compile(
        r"^(?:summary|professional\s+summary|profile|about\s+me|objective)\s*:?$",
        re.IGNORECASE,
    ),
    "projects": re.compile(
        r"^(?:projects|selected\s+projects|certifications|awards|publications)\s*:?$",
        re.IGNORECASE,
    ),
}


def extract_text_from_bytes(content: bytes, filename: str) -> str:
    """Extract plain text from PDF, DOCX, DOC, or TXT/MD resume bytes."""
    if not content:
        return ""
    ext = Path(filename or "").suffix.lower()

    if ext == ".pdf":
        return _extract_pdf_text(content)
    if ext == ".docx":
        return _extract_docx_text(content)
    if ext in (".txt", ".md"):
        return content.decode("utf-8", errors="replace").strip()
    if ext == ".doc":
        return _extract_legacy_doc_text(content)

    # Fallback: try UTF-8 text
    return content.decode("utf-8", errors="replace").strip()


def _extract_pdf_text(content: bytes) -> str:
    try:
        from pypdf import PdfReader

        reader = PdfReader(io.BytesIO(content))
        pages: List[str] = []
        for page in reader.pages:
            txt = page.extract_text() or ""
            if txt.strip():
                pages.append(txt)
        return "\n".join(pages).strip()
    except Exception as exc:
        logger.warning("pypdf extraction failed: %s", exc)
        return ""


def _extract_docx_text(content: bytes) -> str:
    try:
        with zipfile.ZipFile(io.BytesIO(content)) as zf:
            xml_names = [
                n for n in zf.namelist()
                if n == "word/document.xml" or re.match(r"^word/header\d*\.xml$", n)
            ]
            # Process headers first, then main document
            xml_names.sort(key=lambda n: (0 if "header" in n else 1, n))
            paragraphs: List[str] = []
            w_ns = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
            for name in xml_names:
                raw_xml = zf.read(name)
                root = ET.fromstring(raw_xml)
                for p in root.iter(f"{w_ns}p"):
                    runs = [t.text for t in p.iter(f"{w_ns}t") if t.text]
                    line = "".join(runs).strip()
                    if line:
                        paragraphs.append(line)
            return "\n".join(paragraphs).strip()
    except Exception as exc:
        logger.warning("docx XML extraction failed: %s", exc)
        return ""


def _extract_legacy_doc_text(content: bytes) -> str:
    # Extract printable ASCII / UTF-16LE-like runs from binary .doc
    ascii_runs = re.findall(rb"[\x20-\x7e\r\n\t]{4,}", content)
    lines: List[str] = []
    for chunk in ascii_runs:
        decoded = chunk.decode("ascii", errors="ignore").strip()
        if decoded and not decoded.startswith(("Microsoft", "MSWordDoc", "Word.Document")):
            lines.append(decoded)
    return "\n".join(lines).strip()


def _split_sections(text: str) -> Dict[str, List[str]]:
    sections: Dict[str, List[str]] = {"header": []}
    current = "header"
    for raw_line in text.splitlines():
        line = raw_line.strip()
        if not line:
            continue
        matched_section: Optional[str] = None
        for sec_name, pattern in _SECTION_HEADERS.items():
            if pattern.match(line):
                matched_section = sec_name
                break
        if matched_section:
            current = matched_section
            sections.setdefault(current, [])
        else:
            sections.setdefault(current, []).append(line)
    return sections


def _extract_name(header_lines: List[str], email: str) -> str:
    for line in header_lines[:5]:
        if email and email in line:
            continue
        if _PHONE_RE.search(line) or "http" in line.lower() or "linkedin" in line.lower():
            continue
        cleaned = re.sub(r"[^a-zA-Z\s\-'.]", "", line).strip()
        words = cleaned.split()
        if 2 <= len(words) <= 4 and all(len(w) >= 2 for w in words):
            return cleaned
    return ""


def _extract_location(header_lines: List[str]) -> str:
    loc_re = re.compile(
        r"\b([A-Z][a-zA-Z\s]{2,24},\s*(?:[A-Z]{2}|Kenya|Nigeria|South Africa|UK|USA|United States|United Kingdom|Canada|Germany|Remote))\b"
    )
    for line in header_lines[:8]:
        m = loc_re.search(line)
        if m:
            return m.group(1).strip()
    return ""


def _extract_skills(text: str) -> List[str]:
    found: List[str] = []
    lower_text = text.lower()
    for skill in CURATED_SKILLS:
        # Word-boundary-aware match for short tokens like Go, C#, C++, SQL
        escaped = re.escape(skill.lower())
        if re.search(rf"(?<![a-z0-9]){escaped}(?![a-z0-9])", lower_text):
            found.append(skill)
    return found


def _parse_employment_history(exp_lines: List[str]) -> List[Dict[str, str]]:
    if not exp_lines:
        return []
    entries: List[Dict[str, str]] = []
    current: Optional[Dict[str, Any]] = None

    for line in exp_lines:
        date_match = _DATE_RANGE_RE.search(line)
        if date_match:
            if current:
                entries.append({
                    "role": current["role"],
                    "company": current["company"],
                    "duration": current["duration"],
                    "summary": " ".join(current["bullets"]).strip(),
                })
            duration = f"{date_match.group(1)} - {date_match.group(2)}"
            remainder = _DATE_RANGE_RE.sub("", line).strip(" |-–—,")
            role = ""
            company = ""
            if " at " in remainder.lower():
                parts = re.split(r"\s+at\s+", remainder, maxsplit=1, flags=re.IGNORECASE)
                role, company = parts[0].strip(), parts[1].strip()
            elif "|" in remainder:
                parts = [p.strip() for p in remainder.split("|", 1)]
                role, company = parts[0], parts[1]
            elif " - " in remainder or " — " in remainder:
                parts = re.split(r"\s+[-—]\s+", remainder, maxsplit=1)
                role, company = parts[0].strip(), parts[1].strip()
            else:
                role = remainder
            current = {
                "role": role or "Role",
                "company": company,
                "duration": duration,
                "bullets": [],
            }
        elif current is not None:
            clean_bullet = line.lstrip("•-*▪◦ ").strip()
            if not current["company"] and len(clean_bullet.split()) <= 5 and not clean_bullet.endswith("."):
                current["company"] = clean_bullet
            elif clean_bullet:
                current["bullets"].append(clean_bullet)

    if current:
        entries.append({
            "role": current["role"],
            "company": current["company"],
            "duration": current["duration"],
            "summary": " ".join(current["bullets"]).strip(),
        })
    return entries[:10]


def _stage_a_heuristic_parse(text: str) -> Dict[str, Any]:
    emails = _EMAIL_RE.findall(text)
    email = emails[0] if emails else ""

    phone_match = _PHONE_RE.search(text)
    phone = phone_match.group(0).strip() if phone_match else ""

    linkedin_m = _LINKEDIN_RE.search(text)
    linkedin_url = linkedin_m.group(0) if linkedin_m else ""
    if linkedin_url and not linkedin_url.startswith("http"):
        linkedin_url = f"https://{linkedin_url}"

    github_m = _GITHUB_RE.search(text)
    github_url = github_m.group(0) if github_m else ""
    if github_url and not github_url.startswith("http"):
        github_url = f"https://{github_url}"

    portfolio_url = github_url
    if not portfolio_url:
        for url in _URL_RE.findall(text):
            if "linkedin.com" not in url.lower():
                portfolio_url = url if url.startswith("http") else f"https://{url}"
                break

    sections = _split_sections(text)
    header_lines = sections.get("header", [])
    full_name = _extract_name(header_lines, email)
    location = _extract_location(header_lines)

    years_m = _YEARS_EXP_RE.search(text)
    years_experience = years_m.group(1) if years_m else ""

    skills = _extract_skills(text)
    education = " | ".join(sections.get("education", [])[:4])
    employment_history = _parse_employment_history(sections.get("experience", []))

    return {
        "full_name": full_name,
        "email": email,
        "phone": phone,
        "location": location,
        "years_experience": years_experience,
        "linkedin_url": linkedin_url,
        "github_url": github_url,
        "portfolio_url": portfolio_url,
        "skills": skills,
        "education": education,
        "employment_history": employment_history,
        "raw_text_preview": text[:600],
        "parser_mode": "heuristic",
    }


def _stage_b_llm_enhance(text: str, stage_a: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    api_key = os.environ.get("OPENAI_API_KEY") or os.environ.get("EMERGENT_LLM_KEY")
    if not api_key or len(text.strip()) < 40:
        return None

    base_url = os.environ.get("OPENAI_BASE_URL", "https://api.openai.com/v1").rstrip("/")
    model = os.environ.get("RESUME_PARSER_MODEL", "gpt-4o-mini")

    prompt = (
        "Extract structured resume fields as strict JSON with keys: "
        "full_name (string), location (string), years_experience (string), "
        "education (string), skills (array of strings), "
        "employment_history (array of {role, company, duration, summary}). "
        "Return ONLY valid JSON.\n\nResume:\n" + text[:6000]
    )

    try:
        import httpx

        resp = httpx.post(
            f"{base_url}/chat/completions",
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
            },
            json={
                "model": model,
                "temperature": 0.1,
                "response_format": {"type": "json_object"},
                "messages": [
                    {"role": "system", "content": "You are an accurate ATS resume parser. Output strict JSON only."},
                    {"role": "user", "content": prompt},
                ],
            },
            timeout=12.0,
        )
        if resp.status_code != 200:
            logger.warning("LLM resume enhancement HTTP %s", resp.status_code)
            return None
        content = resp.json()["choices"][0]["message"]["content"]
        parsed_llm = json.loads(content)
        if not isinstance(parsed_llm, dict):
            return None

        merged = dict(stage_a)
        if parsed_llm.get("full_name") and not merged.get("full_name"):
            merged["full_name"] = str(parsed_llm["full_name"]).strip()
        if parsed_llm.get("location"):
            merged["location"] = str(parsed_llm["location"]).strip()
        if parsed_llm.get("years_experience"):
            merged["years_experience"] = str(parsed_llm["years_experience"]).strip()
        if parsed_llm.get("education"):
            merged["education"] = str(parsed_llm["education"]).strip()
        if isinstance(parsed_llm.get("skills"), list) and parsed_llm["skills"]:
            seen = {s.lower(): s for s in merged.get("skills", [])}
            for s in parsed_llm["skills"]:
                s_clean = str(s).strip()
                if s_clean and s_clean.lower() not in seen:
                    seen[s_clean.lower()] = s_clean
            merged["skills"] = list(seen.values())
        if isinstance(parsed_llm.get("employment_history"), list) and parsed_llm["employment_history"]:
            cleaned_hist: List[Dict[str, str]] = []
            for item in parsed_llm["employment_history"]:
                if isinstance(item, dict):
                    cleaned_hist.append({
                        "role": str(item.get("role", "")).strip(),
                        "company": str(item.get("company", "")).strip(),
                        "duration": str(item.get("duration", "")).strip(),
                        "summary": str(item.get("summary", "")).strip(),
                    })
            if cleaned_hist:
                merged["employment_history"] = cleaned_hist
        merged["parser_mode"] = "llm"
        return merged
    except Exception as exc:
        logger.warning("LLM resume enhancement failed, using Stage A heuristic: %s", exc)
        return None


def parse_resume_intelligently(content: bytes, filename: str) -> Dict[str, Any]:
    """Extract text from uploaded resume bytes and run two-stage structured parsing."""
    text = extract_text_from_bytes(content, filename)
    stage_a = _stage_a_heuristic_parse(text)
    enhanced = _stage_b_llm_enhance(text, stage_a)
    return enhanced or stage_a
