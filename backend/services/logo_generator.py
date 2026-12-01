"""Studio-grade BrandKit Logo & Design Engine.

Supports:
1. Google Gemini "Nano Banana" (gemini-2.5-flash-image) when GEMINI_API_KEY / GOOGLE_API_KEY is configured.
2. OpenAI Images (gpt-image-1) when OPENAI_API_KEY is configured.
3. Deterministic high-res Pillow Vector/3D Studio Logo Renderer supporting:
   - True multi-facet 3D metallic bevel & brushed-chrome specular shading
   - Selectable Font Styles & specific TTF fonts
   - Multi-comp variation rendering (comp_index)
   - Custom canvas dimensions (width x height)
   - Solid custom background color OR transparent background (PNG)
   - Zero watermarks
   - Clean background removal (remove_image_background) for any generated asset
"""
from __future__ import annotations

import base64
import difflib
import json
import math
import os
import re
import urllib.parse
import urllib.request
from typing import Any, Dict, List, Optional, Tuple

from PIL import Image, ImageDraw, ImageFilter, ImageFont


GOOGLE_FONTS_CATALOG: Dict[str, List[str]] = {
    "Modern Sans": [
        "Inter", "Roboto", "Open Sans", "Lato", "Montserrat", "Poppins",
        "Plus Jakarta Sans", "DM Sans", "Work Sans", "Nunito", "Raleway",
        "Manrope", "Outfit", "Space Grotesk", "Segoe UI Bold", "Arial Bold",
    ],
    "Editorial Serif": [
        "Playfair Display", "Merriweather", "Lora", "Cormorant Garamond",
        "Libre Baskerville", "PT Serif", "EB Garamond", "Crimson Pro",
        "Bitter", "Cinzel", "Georgia Bold", "Times New Roman Bold",
    ],
    "Bold Display": [
        "Bebas Neue", "Oswald", "Anton", "Archivo Black", "Righteous",
        "Bungee", "Syne", "Rubik", "Teko", "Barlow Condensed", "Impact",
    ],
    "Geometric Tech": [
        "Orbitron", "Rajdhani", "Exo 2", "Audiowide", "Chakra Petch",
        "Sora", "Syncopate", "Michroma", "Verdana Bold",
    ],
    "Monospace / Cyber": [
        "JetBrains Mono", "Fira Code", "Space Mono", "IBM Plex Mono",
        "Roboto Mono", "Source Code Pro", "Consolas Bold", "Courier New Bold",
    ],
    "Script / Signature": [
        "Pacifico", "Lobster", "Dancing Script", "Great Vibes",
        "Satisfy", "Permanent Marker", "Caveat",
    ],
}

NON_GOOGLE_SIMILAR_MAP: Dict[str, List[str]] = {
    "helvetica": ["Inter", "Roboto", "DM Sans", "Work Sans"],
    "neue haas": ["Inter", "Plus Jakarta Sans", "DM Sans"],
    "gotham": ["Montserrat", "Poppins", "Plus Jakarta Sans", "Outfit"],
    "proxima nova": ["Montserrat", "Nunito", "Lato", "Plus Jakarta Sans"],
    "avenir": ["Nunito", "Poppins", "DM Sans", "Outfit"],
    "futura": ["Outfit", "Raleway", "Space Grotesk", "Jost"],
    "didot": ["Playfair Display", "Cormorant Garamond", "Cinzel"],
    "bodoni": ["Playfair Display", "Libre Baskerville", "Cormorant Garamond"],
    "baskerville": ["Libre Baskerville", "EB Garamond", "Lora"],
    "garamond": ["EB Garamond", "Cormorant Garamond", "Crimson Pro"],
    "din": ["Oswald", "Barlow Condensed", "Rajdhani"],
    "trajan": ["Cinzel", "Cormorant Garamond", "Playfair Display"],
    "rockwell": ["Bitter", "Roboto Slab", "Merriweather"],
    "brandon": ["Outfit", "Poppins", "Raleway"],
    "gilroy": ["Plus Jakarta Sans", "Poppins", "Manrope"],
    "sf pro": ["Inter", "DM Sans", "Manrope"],
    "san francisco": ["Inter", "DM Sans", "Manrope"],
    "courier": ["Courier New Bold", "Space Mono", "IBM Plex Mono"],
    "monaco": ["JetBrains Mono", "Fira Code", "Source Code Pro"],
    "times": ["Times New Roman Bold", "PT Serif", "Merriweather"],
    "arial": ["Arial Bold", "Inter", "Roboto"],
    "comic": ["Caveat", "Permanent Marker", "Rubik"],
}


def _get_fonts_cache_dir() -> str:
    uploads_dir = os.environ.get("LOCAL_UPLOADS_DIR")
    if not uploads_dir:
        if os.path.exists("backend/uploads"):
            uploads_dir = "backend/uploads"
        elif os.path.exists("uploads"):
            uploads_dir = "uploads"
        else:
            uploads_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "uploads")
    cache_dir = os.path.join(uploads_dir, "fonts_cache")
    os.makedirs(cache_dir, exist_ok=True)
    return cache_dir


def fetch_and_cache_google_font(font_name: str) -> Optional[str]:
    """Fetch a Google Font TTF via Google Fonts CSS2 API and cache locally for Pillow rendering."""
    clean = (font_name or "").strip()
    if not clean or clean in FONT_FILE_MAP:
        return None
    safe_slug = re.sub(r"[^a-z0-9_]+", "_", clean.lower()).strip("_")
    if not safe_slug:
        return None
    cache_path = os.path.join(_get_fonts_cache_dir(), f"{safe_slug}.ttf")
    if os.path.exists(cache_path) and os.path.getsize(cache_path) > 4096:
        return cache_path

    encoded = urllib.parse.quote(clean)
    for weight_q in (":wght@700", ":wght@600", ""):
        css_url = f"https://fonts.googleapis.com/css2?family={encoded}{weight_q}&display=swap"
        try:
            # Old curl/Java UA prompts Google Fonts CSS2 to return direct .ttf URLs instead of .woff2
            req = urllib.request.Request(css_url, headers={"User-Agent": "Mozilla/4.0 (compatible; MSIE 6.0; Windows NT 5.1)"})
            with urllib.request.urlopen(req, timeout=8) as resp:
                css_text = resp.read().decode("utf-8", errors="ignore")
            ttf_urls = re.findall(r"url\((https://fonts\.gstatic\.com/[^)]+\.ttf)\)", css_text)
            if ttf_urls:
                font_req = urllib.request.Request(ttf_urls[0], headers={"User-Agent": "Mozilla/5.0"})
                with urllib.request.urlopen(font_req, timeout=10) as fresp:
                    ttf_bytes = fresp.read()
                if ttf_bytes and len(ttf_bytes) > 4096:
                    with open(cache_path, "wb") as fp:
                        fp.write(ttf_bytes)
                    return cache_path
        except Exception:
            continue
    return None


def search_or_propose_google_fonts(query: str) -> Dict[str, Any]:
    """Search Google Fonts catalog + live CSS2; if not found, propose similar Google Fonts."""
    q = (query or "").strip()
    q_low = q.lower()
    all_fonts: List[Tuple[str, str]] = [
        (name, style) for style, names in GOOGLE_FONTS_CATALOG.items() for name in names
    ]

    # 1. Exact or substring match in catalog
    exact = next(((n, s) for n, s in all_fonts if n.lower() == q_low), None)
    if exact:
        return {
            "query": q,
            "exact_match": {"name": exact[0], "style": exact[1], "source": "catalog"},
            "matches": [{"name": exact[0], "style": exact[1]}],
            "similar_suggestions": [],
        }

    partial = [{"name": n, "style": s} for n, s in all_fonts if q_low in n.lower()]
    if partial:
        return {
            "query": q,
            "exact_match": {"name": partial[0]["name"], "style": partial[0]["style"], "source": "catalog"},
            "matches": partial[:8],
            "similar_suggestions": [],
        }

    # 2. Check live Google Fonts CSS2 for an unlisted Google Font
    if q:
        cached_path = fetch_and_cache_google_font(q)
        if cached_path:
            formatted = " ".join(w.capitalize() for w in q.split())
            return {
                "query": q,
                "exact_match": {"name": formatted, "style": "Modern Sans", "source": "google_fonts"},
                "matches": [{"name": formatted, "style": "Modern Sans"}],
                "similar_suggestions": [],
            }

    # 3. Not found as a Google Font -> propose similar Google Fonts
    similar: List[Dict[str, str]] = []
    style_lookup = {n: s for n, s in all_fonts}
    for key, recs in NON_GOOGLE_SIMILAR_MAP.items():
        if key in q_low or q_low in key:
            for r in recs:
                if not any(x["name"] == r for x in similar):
                    similar.append({"name": r, "style": style_lookup.get(r, "Modern Sans"), "reason": f"Similar to {key.title()}"})

    if not similar and q:
        close_names = difflib.get_close_matches(q, [n for n, _ in all_fonts], n=5, cutoff=0.35)
        for cn in close_names:
            similar.append({"name": cn, "style": style_lookup.get(cn, "Modern Sans"), "reason": "Closest Google Font match"})

    if not similar:
        for fallback_name in ["Inter", "Montserrat", "Playfair Display", "Bebas Neue", "Space Grotesk"]:
            similar.append({"name": fallback_name, "style": style_lookup.get(fallback_name, "Modern Sans"), "reason": "Popular Google Font"})

    return {
        "query": q,
        "exact_match": None,
        "matches": [],
        "similar_suggestions": similar[:6],
    }


FONT_FILE_MAP: Dict[str, List[str]] = {
    "Arial Bold": ["C:/Windows/Fonts/arialbd.ttf", "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"],
    "Segoe UI Bold": ["C:/Windows/Fonts/segoeuib.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"],
    "Calibri Bold": ["C:/Windows/Fonts/calibrib.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"],
    "Georgia Bold": ["C:/Windows/Fonts/georgiab.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"],
    "Times New Roman Bold": ["C:/Windows/Fonts/timesbd.ttf", "/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf"],
    "Palatino Bold": ["C:/Windows/Fonts/palab.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"],
    "Impact": ["C:/Windows/Fonts/impact.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"],
    "Trebuchet MS Bold": ["C:/Windows/Fonts/trebucbd.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"],
    "Verdana Bold": ["C:/Windows/Fonts/verdanab.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"],
    "Tahoma Bold": ["C:/Windows/Fonts/tahomabd.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"],
    "Consolas Bold": ["C:/Windows/Fonts/consolab.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf"],
    "Courier New Bold": ["C:/Windows/Fonts/courbd.ttf", "/usr/share/fonts/truetype/liberation/LiberationMono-Bold.ttf"],
    "Lucida Console": ["C:/Windows/Fonts/lucon.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"],
}


def _hex_to_rgb(hex_color: str, fallback: Tuple[int, int, int] = (167, 139, 250)) -> Tuple[int, int, int]:
    try:
        h = (hex_color or "").strip().lstrip("#")
        if len(h) == 3:
            h = "".join(c * 2 for c in h)
        if len(h) != 6:
            return fallback
        return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))
    except Exception:
        return fallback


def _load_font(size: int, font_family: str = "Segoe UI Bold") -> ImageFont.ImageFont:
    candidates = list(FONT_FILE_MAP.get(font_family, []))
    if not candidates and font_family:
        cached = fetch_and_cache_google_font(font_family)
        if cached:
            candidates.append(cached)
    candidates += [
        "C:/Windows/Fonts/segoeuib.ttf",
        "C:/Windows/Fonts/arialbd.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    ]
    for path in candidates:
        if os.path.exists(path):
            try:
                return ImageFont.truetype(path, size)
            except Exception:
                continue
    return ImageFont.load_default()


def _extract_initials(brand_name: str, prompt: str = "") -> str:
    clean = (brand_name or "").strip()
    if not clean and prompt:
        clean = prompt.strip()
    words = [w for w in clean.replace("-", " ").split() if w.isalnum()]
    if len(words) >= 2:
        return (words[0][0] + words[1][0]).upper()
    if len(words) == 1:
        return words[0][:2].upper()
    return "TM"


def _draw_centered_text(
    draw: ImageDraw.ImageDraw,
    center: Tuple[int, int],
    text: str,
    font: ImageFont.ImageFont,
    fill: Tuple[int, int, int, int],
):
    bbox = draw.textbbox((0, 0), text, font=font)
    tw = bbox[2] - bbox[0]
    th = bbox[3] - bbox[1]
    x = center[0] - tw // 2 - bbox[0]
    y = center[1] - th // 2 - bbox[1]
    draw.text((x, y), text, font=font, fill=fill)


def _blend_rgb(c1: Tuple[int, int, int], c2: Tuple[int, int, int], t: float) -> Tuple[int, int, int]:
    t = max(0.0, min(1.0, t))
    return (
        int(c1[0] + (c2[0] - c1[0]) * t),
        int(c1[1] + (c2[1] - c1[1]) * t),
        int(c1[2] + (c2[2] - c1[2]) * t),
    )


def _render_3d_bevel_badge(
    bg: Image.Image,
    cx: int,
    cy: int,
    badge_r: int,
    p_rgb: Tuple[int, int, int],
    a_rgb: Tuple[int, int, int],
    initials: str,
    font_init: ImageFont.ImageFont,
) -> Image.Image:
    """Render a true multi-facet 3D metallic bevel badge + 3D extruded bevel monogram."""
    width, height = bg.size
    outer_pts = [
        (cx + badge_r * math.cos(math.radians(a)), cy + badge_r * math.sin(math.radians(a)))
        for a in range(30, 390, 60)
    ]
    inner_r = int(badge_r * 0.80)
    inner_pts = [
        (cx + inner_r * math.cos(math.radians(a)), cy + inner_r * math.sin(math.radians(a)))
        for a in range(30, 390, 60)
    ]

    # 1. Soft drop shadow beneath the 3D badge
    shadow_layer = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    sdraw = ImageDraw.Draw(shadow_layer)
    off_s = max(10, int(badge_r * 0.09))
    sdraw.polygon([(x + off_s, y + off_s) for x, y in outer_pts], fill=(0, 0, 0, 175))
    shadow_layer = shadow_layer.filter(ImageFilter.GaussianBlur(radius=max(8, int(badge_r * 0.08))))
    bg = Image.alpha_composite(bg, shadow_layer)

    # 2. Brushed diagonal metallic gradient face masked to inner hexagon
    grad = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    gdraw = ImageDraw.Draw(grad)
    dark_metal = _blend_rgb((18, 24, 38), p_rgb, 0.25)
    mid_metal = _blend_rgb((70, 82, 108), p_rgb, 0.35)
    bright_metal = _blend_rgb((226, 232, 240), a_rgb, 0.22)

    min_x = int(cx - badge_r)
    max_x = int(cx + badge_r)
    min_y = int(cy - badge_r)
    max_y = int(cy + badge_r)
    span = max(1, (max_x - min_x) + (max_y - min_y))
    for y in range(min_y, max_y + 1, 2):
        t = ((y - min_y) + (cx - min_x) * 0.5) / span
        # Specular band across middle-upper diagonal
        spec = math.exp(-((t - 0.38) ** 2) / 0.025)
        col = _blend_rgb(_blend_rgb(dark_metal, mid_metal, 1.0 - abs(t - 0.5)), bright_metal, spec * 0.78)
        gdraw.line((min_x, y, max_x, y), fill=(*col, 255), width=2)

    mask = Image.new("L", (width, height), 0)
    mdraw = ImageDraw.Draw(mask)
    mdraw.polygon(inner_pts, fill=255)
    face_layer = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    face_layer.paste(grad, (0, 0), mask)
    bg = Image.alpha_composite(bg, face_layer)

    # 3. 6 Distinct 3D Bevel Chamfer Facets (top-left lit vs bottom-right shaded)
    bevel_layer = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    bdraw = ImageDraw.Draw(bevel_layer)
    # Light vector from top-left (-0.707, -0.707)
    for idx in range(6):
        n_idx = (idx + 1) % 6
        p1, p2 = outer_pts[idx], outer_pts[n_idx]
        q2, q1 = inner_pts[n_idx], inner_pts[idx]
        mx = (p1[0] + p2[0]) / 2.0 - cx
        my = (p1[1] + p2[1]) / 2.0 - cy
        norm = math.hypot(mx, my) or 1.0
        dot = (mx / norm) * (-0.707) + (my / norm) * (-0.707)  # +1 = top-left lit, -1 = bottom-right dark
        if dot >= 0:
            facet_col = _blend_rgb(mid_metal, (248, 250, 252), 0.25 + 0.65 * dot)
        else:
            facet_col = _blend_rgb(mid_metal, (8, 12, 24), 0.25 + 0.68 * (-dot))
        bdraw.polygon([p1, p2, q2, q1], fill=(*facet_col, 255))

    # Crisp rim highlights on bevel ridges
    bdraw.polygon(outer_pts, outline=(*p_rgb, 210), width=max(2, int(badge_r * 0.012)))
    bdraw.polygon(inner_pts, outline=(*a_rgb, 230), width=max(2, int(badge_r * 0.012)))
    bg = Image.alpha_composite(bg, bevel_layer)

    # 4. 3D Extruded Bevel Monogram Text (deep shadow extrusion + bright top-left rim + chrome face)
    draw = ImageDraw.Draw(bg)
    depth = max(8, int(badge_r * 0.055))
    for off in range(depth, 0, -1):
        t = 1.0 - (off / depth)
        ext_col = _blend_rgb((10, 14, 26), p_rgb, 0.25 * t)
        _draw_centered_text(draw, (cx + off, cy + off), initials, font_init, (*ext_col, 240))

    # Top-left bright specular bevel edge on letters
    rim_off = max(2, depth // 5)
    _draw_centered_text(draw, (cx - rim_off, cy - rim_off), initials, font_init, (255, 255, 255, 235))
    # Main chrome/metallic letter face
    face_col = _blend_rgb((236, 242, 250), a_rgb, 0.20)
    _draw_centered_text(draw, (cx, cy), initials, font_init, (*face_col, 255))
    return bg


def remove_image_background(img: Image.Image, tolerance: int = 38) -> Image.Image:
    """Remove solid/uniform background sampled from image corners, returning RGBA with smooth alpha."""
    rgba = img.convert("RGBA")
    w, h = rgba.size
    pixels = rgba.load()

    corners = [pixels[0, 0], pixels[w - 1, 0], pixels[0, h - 1], pixels[w - 1, h - 1]]
    bg_r = sum(c[0] for c in corners) // 4
    bg_g = sum(c[1] for c in corners) // 4
    bg_b = sum(c[2] for c in corners) // 4

    soft_band = tolerance + 22
    for y in range(h):
        for x in range(w):
            r, g, b, a = pixels[x, y]
            dist = math.sqrt((r - bg_r) ** 2 + (g - bg_g) ** 2 + (b - bg_b) ** 2)
            if dist <= tolerance:
                pixels[x, y] = (r, g, b, 0)
            elif dist < soft_band:
                alpha_scale = (dist - tolerance) / (soft_band - tolerance)
                pixels[x, y] = (r, g, b, int(a * alpha_scale))

    return rgba


PROMPT_COLOR_KEYWORDS: Dict[str, Tuple[int, int, int]] = {
    "gold": (245, 196, 81),
    "golden": (245, 196, 81),
    "silver": (203, 213, 225),
    "chrome": (226, 232, 240),
    "emerald": (16, 185, 129),
    "green": (34, 197, 94),
    "crimson": (225, 29, 72),
    "red": (239, 68, 68),
    "rose": (244, 63, 94),
    "pink": (236, 72, 153),
    "blue": (59, 130, 246),
    "cyan": (34, 211, 238),
    "purple": (168, 85, 247),
    "violet": (139, 92, 246),
    "orange": (249, 115, 22),
    "amber": (245, 158, 11),
}


def _apply_prompt_color_overrides(
    p_low: str,
    p_rgb: Tuple[int, int, int],
    a_rgb: Tuple[int, int, int],
) -> Tuple[Tuple[int, int, int], Tuple[int, int, int]]:
    matched = [rgb for kw, rgb in PROMPT_COLOR_KEYWORDS.items() if kw in p_low]
    if len(matched) == 1:
        return matched[0], a_rgb
    if len(matched) >= 2:
        return matched[0], matched[1]
    return p_rgb, a_rgb


def _draw_prompt_motifs(
    draw: ImageDraw.ImageDraw,
    p_low: str,
    cx: int,
    cy: int,
    base_dim: int,
    p_rgb: Tuple[int, int, int],
    a_rgb: Tuple[int, int, int],
    stroke_scale: int,
):
    """Draw recognizable vector motifs requested in the user's prompt."""
    # Crown above emblem
    if "crown" in p_low:
        cw = int(base_dim * 0.16)
        ch = int(base_dim * 0.09)
        top_y = cy - int(base_dim * 0.34)
        pts = [
            (cx - cw // 2, top_y + ch),
            (cx - cw // 2, top_y + ch // 3),
            (cx - cw // 4, top_y + int(ch * 0.65)),
            (cx, top_y),
            (cx + cw // 4, top_y + int(ch * 0.65)),
            (cx + cw // 2, top_y + ch // 3),
            (cx + cw // 2, top_y + ch),
        ]
        draw.polygon(pts, fill=(*a_rgb, 235), outline=(255, 255, 255, 200), width=max(2, stroke_scale // 2))

    # Star / spark above or around emblem
    if "star" in p_low or "spark" in p_low:
        sr = int(base_dim * 0.045)
        sy = cy - int(base_dim * 0.34)
        pts = []
        for k in range(10):
            ang = math.radians(-90 + k * 36)
            rad = sr if k % 2 == 0 else sr * 0.42
            pts.append((cx + rad * math.cos(ang), sy + rad * math.sin(ang)))
        draw.polygon(pts, fill=(*a_rgb, 245))

    # Soundwave / equalizer bars flanking or below emblem
    if any(k in p_low for k in ("wave", "soundwave", "equalizer", "audio", "pulse", "music")):
        bar_w = max(4, int(base_dim * 0.012))
        gap = int(bar_w * 1.9)
        heights = [0.05, 0.11, 0.16, 0.09, 0.14, 0.06]
        for side in (-1, 1):
            for idx, h_frac in enumerate(heights):
                bx = cx + side * (int(base_dim * 0.33) + idx * gap)
                bh = int(base_dim * h_frac)
                col = p_rgb if idx % 2 == 0 else a_rgb
                draw.rectangle((bx - bar_w // 2, cy - bh // 2, bx + bar_w // 2, cy + bh // 2), fill=(*col, 230))

    # Vinyl / disc grooves
    if any(k in p_low for k in ("vinyl", "record", "disc")):
        for mult in (0.20, 0.22, 0.24):
            rr = int(base_dim * mult)
            draw.ellipse((cx - rr, cy - rr, cx + rr, cy + rr), outline=(*a_rgb, 140), width=max(2, stroke_scale // 3))

    # Diamond / triangle / shield outer frame overlays
    if "diamond" in p_low:
        dr = int(base_dim * 0.33)
        draw.polygon([(cx, cy - dr), (cx + dr, cy), (cx, cy + dr), (cx - dr, cy)], outline=(*a_rgb, 235), width=max(3, stroke_scale))
    elif "triangle" in p_low or "pyramid" in p_low:
        tr = int(base_dim * 0.34)
        draw.polygon([(cx, cy - tr), (cx + tr, cy + int(tr * 0.78)), (cx - tr, cy + int(tr * 0.78))], outline=(*a_rgb, 235), width=max(3, stroke_scale))
    elif "shield" in p_low:
        sw = int(base_dim * 0.30)
        sh = int(base_dim * 0.33)
        pts = [(cx - sw, cy - sh), (cx + sw, cy - sh), (cx + sw, cy + int(sh * 0.15)), (cx, cy + sh), (cx - sw, cy + int(sh * 0.15))]
        draw.polygon(pts, outline=(*a_rgb, 235), width=max(3, stroke_scale))

    # Lightning / bolt accent
    if "bolt" in p_low or "lightning" in p_low:
        bx = cx + int(base_dim * 0.25)
        by = cy - int(base_dim * 0.26)
        s = int(base_dim * 0.06)
        pts = [(bx, by - s), (bx - s // 2, by + s // 8), (bx + s // 8, by + s // 8), (bx - s // 6, by + s), (bx + s // 2, by - s // 8), (bx - s // 8, by - s // 8)]
        draw.polygon(pts, fill=(*a_rgb, 245))


COMP_EXECUTION_VARIATIONS: List[Dict[str, str]] = [
    {
        "label": "Core Concept",
        "prompt_mod": "balanced centered emblem",
        "rationale": "Direct execution of your prompt, style, and color palette.",
    },
    {
        "label": "AI Suggestion: Minimalist Negative-Space",
        "prompt_mod": "minimalist negative-space architectural square framing, inverted accent emphasis",
        "rationale": "Stripped-back geometric framing with inverted accent contrast for modern app icons.",
    },
    {
        "label": "AI Suggestion: Sculpted Emblem Crest",
        "prompt_mod": "sculpted diamond crest frame, bold high-contrast centerpiece",
        "rationale": "Diamond-framed crest execution for merchandise, stage banners, and hero headers.",
    },
    {
        "label": "AI Suggestion: Dynamic Sonic Orbit",
        "prompt_mod": "concentric orbital rings with kinetic soundwave energy",
        "rationale": "Adds kinetic orbital & sonic balance tailored to music & creator branding.",
    },
    {
        "label": "AI Suggestion: Icon-First Monogram",
        "prompt_mod": "enlarged focal monogram icon, compact minimalist badge",
        "rationale": "Maximizes legibility at small avatar and social profile sizes.",
    },
    {
        "label": "AI Suggestion: Editorial Gallery Frame",
        "prompt_mod": "architectural double-rule border, refined label typography",
        "rationale": "Gallery-grade double-rule framing for press kits and vinyl sleeves.",
    },
]


def get_comp_variation(comp_index: int) -> Dict[str, str]:
    return COMP_EXECUTION_VARIATIONS[comp_index % len(COMP_EXECUTION_VARIATIONS)]


def render_studio_logo(
    brand_name: str = "TuneMavens",
    prompt: str = "",
    style_id: str = "minimal_monogram",
    primary_color: str = "#a78bfa",
    accent_color: str = "#22d3ee",
    width: int = 2048,
    height: int = 2048,
    background_mode: str = "solid",
    background_color: str = "#080c18",
    font_family: str = "Segoe UI Bold",
    comp_index: int = 0,
) -> Image.Image:
    """Render a crisp watermark-free studio logo at custom canvas dimensions with solid or transparent background."""
    p_low = (prompt or "").lower()
    p_rgb = _hex_to_rgb(primary_color, (167, 139, 250))
    a_rgb = _hex_to_rgb(accent_color, (34, 211, 238))
    p_rgb, a_rgb = _apply_prompt_color_overrides(p_low, p_rgb, a_rgb)
    if comp_index % 2 == 1:
        p_rgb, a_rgb = a_rgb, p_rgb

    bg_rgb = _hex_to_rgb(background_color, (8, 12, 24))
    is_transparent = (background_mode or "solid").lower() == "transparent"

    s_id = (style_id or "minimal_monogram").lower()
    if "3d" in p_low or "metallic" in p_low or "bevel" in p_low:
        s_id = "3d_metallic"
    elif "afro" in p_low:
        s_id = "afro_futurist"
    elif "neon" in p_low or "synth" in p_low:
        s_id = "neon_synth"
    elif "editorial" in p_low or "wordmark" in p_low:
        s_id = "editorial_wordmark"

    hide_wordmark = any(k in p_low for k in ("no wordmark", "no text", "icon only", "symbol only"))
    hide_initials = any(k in p_low for k in ("no letters", "no text", "icon only", "symbol only"))

    base_dim = min(width, height)
    bg_fill = (0, 0, 0, 0) if is_transparent else (*bg_rgb, 255)
    bg = Image.new("RGBA", (width, height), bg_fill)
    cx, cy = width // 2, height // 2 - (0 if hide_wordmark else int(height * 0.04))
    initials = "" if hide_initials else _extract_initials(brand_name, prompt)
    wordmark = "" if hide_wordmark else (brand_name or "").strip().upper()[:22]

    bg_lum = 0.299 * bg_rgb[0] + 0.587 * bg_rgb[1] + 0.114 * bg_rgb[2]
    fg_text = (15, 23, 42, 255) if (not is_transparent and bg_lum > 165) else (248, 250, 252, 255)

    if not is_transparent:
        glow = Image.new("RGBA", (width, height), (0, 0, 0, 0))
        gdraw = ImageDraw.Draw(glow)
        for r_step in range(8, 0, -1):
            rad = int(base_dim * 0.42 * (r_step / 8.0))
            alpha = int(16 * (1.0 - r_step / 9.0))
            gdraw.ellipse((cx - rad, cy - rad, cx + rad, cy + rad), fill=(*p_rgb, alpha))
        glow = glow.filter(ImageFilter.GaussianBlur(radius=max(8, base_dim // 20)))
        bg = Image.alpha_composite(bg, glow)

    font_init = _load_font(int(base_dim * (0.20 if comp_index == 4 else 0.165)), font_family)
    draw = ImageDraw.Draw(bg)
    stroke_scale = max(2, int(base_dim / 180))
    scale_var = 1.0 - (comp_index % 3) * 0.04

    # Apply AI-suggested creative execution differences per comp_index
    if comp_index == 1:
        # AI Suggestion: Minimalist Negative-Space architectural square
        sq_r = int(base_dim * 0.32)
        draw.rectangle((cx - sq_r, cy - sq_r, cx + sq_r, cy + sq_r), outline=(*a_rgb, 210), width=max(2, stroke_scale))
    elif comp_index == 2:
        # AI Suggestion: Sculpted Diamond Crest
        dm_r = int(base_dim * 0.34)
        draw.polygon([(cx, cy - dm_r), (cx + dm_r, cy), (cx, cy + dm_r), (cx - dm_r, cy)], outline=(*p_rgb, 230), width=max(3, stroke_scale))
    elif comp_index == 3:
        # AI Suggestion: Dynamic Sonic Orbit
        for orb_m in (0.33, 0.37):
            orr = int(base_dim * orb_m)
            draw.ellipse((cx - orr, cy - orr, cx + orr, cy + orr), outline=(*a_rgb, 140), width=max(2, stroke_scale // 2))
    elif comp_index == 5:
        # AI Suggestion: Editorial Gallery Frame
        gp = int(base_dim * 0.11)
        draw.rectangle((gp, gp, width - gp, height - gp), outline=(*a_rgb, 180), width=max(2, stroke_scale // 2))

    if s_id == "3d_metallic":
        badge_r = int(base_dim * 0.28 * scale_var)
        bg = _render_3d_bevel_badge(bg, cx, cy, badge_r, p_rgb, a_rgb, initials, font_init)
        draw = ImageDraw.Draw(bg)
    elif s_id == "afro_futurist":
        outer_r = int(base_dim * 0.30 * scale_var)
        rot_offset = (comp_index % 4) * 15
        for rot, col, mult in [(rot_offset, p_rgb, 1.4), (22.5 + rot_offset, a_rgb, 1.0), (45 + rot_offset, (245, 196, 81), 0.8)]:
            pts = []
            for k in range(8):
                ang = math.radians(rot + k * 45)
                rad = outer_r if k % 2 == 0 else int(outer_r * 0.68)
                pts.append((cx + rad * math.cos(ang), cy + rad * math.sin(ang)))
            draw.polygon(pts, outline=(*col, 245), width=max(2, int(stroke_scale * mult)))

        dot_r = int(base_dim * 0.35 * scale_var)
        for k in range(12):
            ang = math.radians(k * 30 + rot_offset)
            dx = cx + dot_r * math.cos(ang)
            dy = cy + dot_r * math.sin(ang)
            dr = max(4, int(base_dim * (0.009 if k % 3 == 0 else 0.005)))
            dcol = a_rgb if k % 2 == 0 else p_rgb
            draw.ellipse((dx - dr, dy - dr, dx + dr, dy + dr), fill=(*dcol, 235))

        inner_r = int(base_dim * 0.16 * scale_var)
        inner_fill = (12, 18, 36, 235) if is_transparent else (*bg_rgb, 255)
        draw.ellipse((cx - inner_r, cy - inner_r, cx + inner_r, cy + inner_r), fill=inner_fill, outline=(*a_rgb, 255), width=stroke_scale)
        _draw_centered_text(draw, (cx, cy), initials, font_init, (248, 250, 252, 255))
    elif s_id == "neon_synth":
        neon_layer = Image.new("RGBA", (width, height), (0, 0, 0, 0))
        ndraw = ImageDraw.Draw(neon_layer)
        r1 = int(base_dim * 0.28 * scale_var)
        r2 = int(base_dim * 0.24 * scale_var)
        ndraw.ellipse((cx - r1, cy - r1, cx + r1, cy + r1), outline=(*p_rgb, 255), width=max(4, int(stroke_scale * 1.6)))
        ndraw.ellipse((cx - r2, cy - r2, cx + r2, cy + r2), outline=(*a_rgb, 255), width=stroke_scale)
        neon_bloom = neon_layer.filter(ImageFilter.GaussianBlur(radius=max(6, base_dim // 70)))
        bg = Image.alpha_composite(bg, neon_bloom)
        bg = Image.alpha_composite(bg, neon_layer)
        draw = ImageDraw.Draw(bg)
        step_y = max(8, int(base_dim * 0.015))
        for line_y in range(cy + int(base_dim * 0.08), cy + int(base_dim * 0.25), step_y):
            draw.line((cx - r2, line_y, cx + r2, line_y), fill=(*a_rgb, 150), width=max(2, stroke_scale // 3))
        _draw_centered_text(draw, (cx, cy), initials, font_init, fg_text if not is_transparent else (*p_rgb, 255))
    elif s_id == "editorial_wordmark":
        pad_x = int(width * 0.16)
        pad_y = int(height * 0.16)
        draw.rectangle((pad_x, pad_y, width - pad_x, height - pad_y), outline=(*p_rgb, 240), width=max(2, stroke_scale))
        pad_x2 = int(width * 0.185)
        pad_y2 = int(height * 0.185)
        draw.rectangle((pad_x2, pad_y2, width - pad_x2, height - pad_y2), outline=(*a_rgb, 170), width=max(1, stroke_scale // 3))
        bar_w = int(base_dim * 0.18)
        bar_h = max(3, int(base_dim * 0.01))
        draw.rectangle((cx - bar_w // 2, cy - int(base_dim * 0.15), cx + bar_w // 2, cy - int(base_dim * 0.15) + bar_h), fill=(*a_rgb, 255))
        _draw_centered_text(draw, (cx, cy), initials, font_init, fg_text if not is_transparent else (*p_rgb, 255))
    else:
        r_outer = int(base_dim * 0.27 * scale_var)
        r_inner = int(base_dim * 0.235 * scale_var)
        if comp_index % 2 == 1:
            # Square rounded-corner minimal variant on odd comps
            draw.rectangle((cx - r_outer, cy - r_outer, cx + r_outer, cy + r_outer), outline=(*p_rgb, 255), width=max(3, int(stroke_scale * 1.3)))
            draw.rectangle((cx - r_inner, cy - r_inner, cx + r_inner, cy + r_inner), outline=(*a_rgb, 190), width=max(2, stroke_scale // 2))
        else:
            draw.ellipse((cx - r_outer, cy - r_outer, cx + r_outer, cy + r_outer), outline=(*p_rgb, 255), width=max(3, int(stroke_scale * 1.3)))
            draw.ellipse((cx - r_inner, cy - r_inner, cx + r_inner, cy + r_inner), outline=(*a_rgb, 190), width=max(2, stroke_scale // 2))
        _draw_centered_text(draw, (cx, cy), initials, font_init, fg_text if not is_transparent else (*p_rgb, 255))

    _draw_prompt_motifs(draw, p_low, cx, cy, base_dim, p_rgb, a_rgb, stroke_scale)

    if wordmark:
        font_word = _load_font(max(16, int(base_dim * 0.044)), font_family)
        _draw_centered_text(draw, (width // 2, int(height * 0.84)), wordmark, font_word, (*a_rgb, 245))

    return bg if is_transparent else bg.convert("RGB")


def try_gemini_nano_banana(prompt: str, aspect_ratio: str = "1:1") -> Optional[bytes]:
    """Generate an image via Google Gemini 'Nano Banana' (gemini-2.5-flash-image) if GEMINI_API_KEY/GOOGLE_API_KEY is set."""
    api_key = os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY")
    if not api_key:
        return None
    supported_ratios = {"1:1", "16:9", "9:16", "4:3", "3:4", "4:5"}
    ratio = aspect_ratio if aspect_ratio in supported_ratios else "1:1"
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent?key={api_key}"
    payload = {
        "contents": [{"parts": [{"text": f"{prompt}, no watermark, no text artifacts, high-resolution modern design"}]}],
        "generationConfig": {
            "responseModalities": ["IMAGE"],
            "imageConfig": {"aspectRatio": ratio},
        },
    }
    try:
        req = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=30) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            for cand in data.get("candidates", []):
                for part in cand.get("content", {}).get("parts", []):
                    inline = part.get("inlineData") or part.get("inline_data")
                    if inline and inline.get("data"):
                        return base64.b64decode(inline["data"])
    except Exception:
        return None
    return None


def try_openai_image(prompt: str, aspect_ratio: str = "1:1") -> Optional[bytes]:
    api_key = os.environ.get("OPENAI_API_KEY")
    if not api_key:
        return None
    size_map = {"1:1": "1024x1024", "16:9": "1536x1024", "9:16": "1024x1536", "4:5": "1024x1024", "3:1": "1536x1024"}
    sz = size_map.get(aspect_ratio, "1024x1024")
    try:
        body = json.dumps({"model": "gpt-image-1", "prompt": f"{prompt}, no watermark", "size": sz, "n": 1}).encode("utf-8")
        req = urllib.request.Request(
            "https://api.openai.com/v1/images/generations",
            data=body,
            headers={"Content-Type": "application/json", "Authorization": f"Bearer {api_key}"},
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=30) as resp:
            payload = json.loads(resp.read().decode("utf-8"))
            item = payload["data"][0]
            if item.get("b64_json"):
                return base64.b64decode(item["b64_json"])
            if item.get("url"):
                with urllib.request.urlopen(item["url"], timeout=20) as img_r:
                    return img_r.read()
    except Exception:
        return None
    return None
