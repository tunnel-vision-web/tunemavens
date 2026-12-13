"""Regression test ensuring every portal app tab has valid Get Help and How-To Guide mappings."""
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parents[2]


def test_all_portal_apps_have_valid_help_and_howto_mappings():
    app_jsx = (ROOT / "apps/portal/src/App.jsx").read_text(encoding="utf-8")
    ulm_js = (ROOT / "apps/portal/src/services/userLifecycleMemory.js").read_text(encoding="utf-8")
    help_js = (ROOT / "apps/portal/src/data/helpArticles.js").read_text(encoding="utf-8")
    howto_js = (ROOT / "apps/portal/src/data/howToGuides.js").read_text(encoding="utf-8")

    article_ids = set(re.findall(r"^\s+id:\s*'([^']+)'", help_js, re.M))

    m_start = ulm_js.index("export const APP_DOC_MAPPINGS = {")
    m_end = ulm_js.index("\n};", m_start)
    doc_entries = re.findall(
        r"'([^']+)':\s*\{\s*articleId:\s*'([^']+)'",
        ulm_js[m_start:m_end],
    )
    broken_articles = [(k, aid) for k, aid in doc_entries if aid not in article_ids]
    assert broken_articles == [], f"Broken articleIds in APP_DOC_MAPPINGS: {broken_articles}"

    h_start = howto_js.index("export const HOW_TO_GUIDES = {")
    h_end = howto_js.index("const CONTEXT_TO_GUIDE_KEY = {")
    howto_keys = set(re.findall(r"^\s{2}([a-zA-Z0-9_]+):\s*\{", howto_js[h_start:h_end], re.M))

    c_start = howto_js.index("const CONTEXT_TO_GUIDE_KEY = {")
    c_end = howto_js.index("\n};", c_start)
    ctx_pairs = re.findall(r"['\"]?([a-zA-Z0-9_-]+)['\"]?:\s*'([^']+)'", howto_js[c_start:c_end])
    broken_ctx = [(k, v) for k, v in ctx_pairs if v not in howto_keys]
    assert broken_ctx == [], f"Broken CONTEXT_TO_GUIDE_KEY entries: {broken_ctx}"

    switch_tabs = set(re.findall(r"case\s+'([a-z0-9-]+)':", app_jsx))
    doc_key_set = {k for k, _ in doc_entries}
    ctx_key_set = {k for k, _ in ctx_pairs}

    missing_docs = sorted(switch_tabs - doc_key_set)
    missing_howto = sorted(switch_tabs - ctx_key_set)
    assert missing_docs == [], f"App.jsx tabs missing from APP_DOC_MAPPINGS: {missing_docs}"
    assert missing_howto == [], f"App.jsx tabs missing from CONTEXT_TO_GUIDE_KEY: {missing_howto}"


def test_onboarding_checklist_tabs_all_exist_in_app_switch():
    app_jsx = (ROOT / "apps/portal/src/App.jsx").read_text(encoding="utf-8")
    checklist_jsx = (ROOT / "apps/portal/src/components/common/OnboardingChecklistCard.jsx").read_text(encoding="utf-8")

    switch_tabs = set(re.findall(r"case\s+'([a-z0-9-]+)':", app_jsx))
    checklist_tabs = set(re.findall(r"\btab:\s*'([a-z0-9-]+)'", checklist_jsx))

    broken_tabs = sorted(checklist_tabs - switch_tabs)
    assert broken_tabs == [], f"Broken tabs in OnboardingChecklistCard.jsx: {broken_tabs}"
    assert "<OnboardingStripe" not in app_jsx, "Legacy OnboardingStripe must not render alongside OnboardingChecklistCard"
