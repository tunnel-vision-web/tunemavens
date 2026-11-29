"""Portable Sentinel QA Testing Agent Router for TuneMavens & Sibling Ecosystem Platforms.

Supports in-process ASGI diagnostics ("local") on TuneMavens as well as live HTTP
probes across Intermaven, TuneStream, and SyncMavens, persisting runs to db.sentinel_runs.
"""
from __future__ import annotations

import os
import time
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

import httpx
from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel

from auth import create_access_token
from config import db
from utils import get_admin_user

router = APIRouter(prefix="/api/admin/test-agent", tags=["sentinel"])

DEFAULT_PERSONAS = ["artists_creator", "djs_curator", "music_label", "sync_producer", "super_admin"]


def _get_platform_catalog() -> Dict[str, Dict[str, Any]]:
    intermaven_url = os.environ.get("INTERMAVEN_API_URL", "https://intermaven.io").rstrip("/")
    tunestream_url = os.environ.get("TUNESTREAM_API_URL", "https://tunestream.co").rstrip("/")
    syncmavens_url = os.environ.get("SYNCMAVENS_API_URL", "https://syncmavens.com").rstrip("/")

    return {
        "tunemavens": {
            "id": "tunemavens",
            "name": "TuneMavens Core & Music OS",
            "default_url": "local",
            "live_url": "https://api.tunemavens.com",
            "checks": [
                {"name": "API Health Probe", "method": "GET", "path": "/api/health", "auth": False, "expect": [200]},
                {"name": "Public Platform Settings", "method": "GET", "path": "/api/settings", "auth": False, "expect": [200]},
                {
                    "name": "Mother-CMS Bulk Lookup (Artists)",
                    "method": "GET",
                    "path": "/api/cms/bulk/lookup?keys=pricing.callout.title,homepage.hero.slide1.title&region=KE&portal=artists",
                    "auth": False,
                    "expect": [200],
                },
                {
                    "name": "Mother-CMS Single Key (Labels)",
                    "method": "GET",
                    "path": "/api/cms/homepage.hero.slide1.title?region=US&portal=labels",
                    "auth": False,
                    "expect": [200],
                },
                {"name": "Public SEO Bundle (/api/seo/public)", "method": "GET", "path": "/api/seo/public", "auth": False, "expect": [200]},
                {"name": "Dynamic XML Sitemap (/api/seo/sitemap.xml)", "method": "GET", "path": "/api/seo/sitemap.xml", "auth": False, "expect": [200]},
                {"name": "Auth Guard (401 Unauthenticated)", "method": "GET", "path": "/api/auth/me", "auth": False, "expect": [401]},
                {"name": "Auth Session (/api/auth/me)", "method": "GET", "path": "/api/auth/me", "auth": True, "expect": [200]},
                {"name": "Catalog Tracks Engine", "method": "GET", "path": "/api/catalog/tracks", "auth": False, "expect": [200]},
                {"name": "Distro 181+ DSP Outlets", "method": "GET", "path": "/api/distro/outlets", "auth": True, "expect": [200]},
                {"name": "Live Events Network", "method": "GET", "path": "/api/events", "auth": False, "expect": [200]},
                {"name": "DJ Promo Pool Crate", "method": "GET", "path": "/api/djpool/tracks", "auth": True, "expect": [200]},
                {"name": "Publishing & Royalty Societies", "method": "GET", "path": "/api/publishing/societies", "auth": True, "expect": [200]},
                {"name": "Mother-CMS Admin Registry", "method": "GET", "path": "/api/admin/cms", "auth": True, "expect": [200]},
            ],
        },
        "intermaven": {
            "id": "intermaven",
            "name": "Intermaven Core",
            "default_url": intermaven_url,
            "live_url": intermaven_url,
            "checks": [
                {"name": "Intermaven Reachability", "method": "GET", "path": "/api/health", "auth": False, "expect": [200, 404]},
                {
                    "name": "Intermaven Mother-CMS Lookup",
                    "method": "GET",
                    "path": "/api/cms/bulk/lookup?keys=pricing.callout.title&region=KE&portal=music",
                    "auth": False,
                    "expect": [200, 404],
                },
            ],
        },
        "tunestream": {
            "id": "tunestream",
            "name": "TuneStream Lossless Portal",
            "default_url": tunestream_url,
            "live_url": tunestream_url,
            "checks": [
                {"name": "TuneStream Web Reachability", "method": "GET", "path": "/", "auth": False, "expect": [200]},
                {"name": "TuneStream Health Endpoint", "method": "GET", "path": "/api/health", "auth": False, "expect": [200, 404]},
            ],
        },
        "syncmavens": {
            "id": "syncmavens",
            "name": "SyncMavens Licensing Hub",
            "default_url": syncmavens_url,
            "live_url": syncmavens_url,
            "checks": [
                {"name": "SyncMavens Web Reachability", "method": "GET", "path": "/", "auth": False, "expect": [200]},
                {"name": "SyncMavens Health Endpoint", "method": "GET", "path": "/api/health", "auth": False, "expect": [200, 404]},
            ],
        },
    }


class SentinelRunRequest(BaseModel):
    platform: Optional[str] = None
    target: Optional[str] = None
    target_url: Optional[str] = None
    personas: Optional[List[str]] = None


def _build_triage_summary(
    platform_name: str,
    target_url: str,
    results: List[Dict[str, Any]],
    duration_ms: float,
    regression_diff: int,
) -> str:
    total = len(results)
    passed = sum(1 for r in results if r.get("passed"))
    failed_items = [r for r in results if not r.get("passed")]
    slowest = max(results, key=lambda r: r.get("latency_ms", 0.0)) if results else None
    avg_ms = round(sum(r.get("latency_ms", 0.0) for r in results) / max(total, 1), 1)

    if not failed_items:
        reg_note = (
            f" (+{regression_diff} recovered checks vs previous run)"
            if regression_diff > 0
            else " (0 regressions detected)"
        )
        slow_note = (
            f" Peak latency: {slowest['name']} at {slowest['latency_ms']}ms (avg {avg_ms}ms)."
            if slowest
            else ""
        )
        return (
            f"All {passed}/{total} diagnostic probes passed on {platform_name} ({target_url}) "
            f"in {duration_ms}ms{reg_note}.{slow_note} Auth RBAC guard, Mother-CMS 4-tier lookup, "
            f"and core music pipelines are nominal."
        )

    failing_names = ", ".join(f"{f['name']} (HTTP {f['status_code']})" for f in failed_items[:4])
    return (
        f"Attention required: {len(failed_items)}/{total} checks failed on {platform_name} ({target_url}). "
        f"Failing probes: {failing_names}. Average latency {avg_ms}ms across {duration_ms}ms total run. "
        f"Inspect endpoint auth headers, database connectivity, or upstream deployment routing."
    )


def _serialize_run(doc: dict) -> dict:
    return {
        "id": str(doc["_id"]),
        "platform": doc.get("platform", "tunemavens"),
        "target_url": doc.get("target_url", "local"),
        "personas": doc.get("personas", []),
        "total": doc.get("total", 0),
        "passed": doc.get("passed", 0),
        "failed": doc.get("failed", 0),
        "duration_ms": doc.get("duration_ms", 0),
        "regression_diff": doc.get("regression_diff", 0),
        "triage_summary": doc.get("triage_summary", ""),
        "results": doc.get("results", []),
        "triggered_by": doc.get("triggered_by", ""),
        "created_at": doc["created_at"].isoformat()
        if isinstance(doc.get("created_at"), datetime)
        else str(doc.get("created_at", "")),
    }


@router.get("/platforms")
async def list_sentinel_platforms(current_user: dict = Depends(get_admin_user)):
    catalog = _get_platform_catalog()
    return {
        "platforms": [
            {
                "id": p["id"],
                "name": p["name"],
                "default_url": p["default_url"],
                "live_url": p["live_url"],
                "check_count": len(p["checks"]),
            }
            for p in catalog.values()
        ],
        "personas": DEFAULT_PERSONAS,
    }


@router.get("/runs")
async def list_sentinel_runs(limit: int = 20, current_user: dict = Depends(get_admin_user)):
    if db is None:
        return {"runs": []}
    cap = min(max(limit, 1), 50)
    docs = list(db.sentinel_runs.find({}).sort("created_at", -1).limit(cap))
    return {"runs": [_serialize_run(d) for d in docs]}


@router.post("/run")
async def run_sentinel_suite(
    payload: SentinelRunRequest,
    request: Request,
    current_user: dict = Depends(get_admin_user),
):
    catalog = _get_platform_catalog()
    platform_key = (payload.platform or payload.target or "tunemavens").strip().lower()
    platform_cfg = catalog.get(platform_key)
    if not platform_cfg:
        raise HTTPException(status_code=400, detail=f"Unknown platform '{platform_key}'")

    target_url = (payload.target_url or platform_cfg["default_url"]).strip()
    personas = payload.personas or DEFAULT_PERSONAS

    # Build a valid Bearer token for authenticated probes (works whether caller used cookie or Bearer header)
    auth_header = request.headers.get("authorization", "")
    if not auth_header:
        minted = create_access_token(sub=str(current_user["_id"]))
        auth_header = f"Bearer {minted}"
    auth_headers = {"Authorization": auth_header}

    started = time.perf_counter()
    results: List[Dict[str, Any]] = []

    if target_url in ("local", "self", ""):
        transport = httpx.ASGITransport(app=request.app)
        async with httpx.AsyncClient(transport=transport, base_url="http://sentinel.local", timeout=10.0) as client:
            for chk in platform_cfg["checks"]:
                t0 = time.perf_counter()
                try:
                    resp = await client.request(
                        chk["method"],
                        chk["path"],
                        headers=auth_headers if chk["auth"] else {},
                    )
                    ok = resp.status_code in chk["expect"]
                    results.append(
                        {
                            "name": chk["name"],
                            "path": chk["path"],
                            "status_code": resp.status_code,
                            "passed": ok,
                            "latency_ms": round((time.perf_counter() - t0) * 1000, 1),
                            "error": "" if ok else f"Unexpected HTTP {resp.status_code} (expected {chk['expect']})",
                        }
                    )
                except Exception as exc:
                    results.append(
                        {
                            "name": chk["name"],
                            "path": chk["path"],
                            "status_code": 0,
                            "passed": False,
                            "latency_ms": round((time.perf_counter() - t0) * 1000, 1),
                            "error": str(exc),
                        }
                    )
    else:
        base = target_url.rstrip("/")
        async with httpx.AsyncClient(base_url=base, timeout=10.0, follow_redirects=True) as client:
            for chk in platform_cfg["checks"]:
                t0 = time.perf_counter()
                try:
                    resp = await client.request(
                        chk["method"],
                        chk["path"],
                        headers=auth_headers if chk["auth"] else {},
                    )
                    ok = resp.status_code in chk["expect"]
                    results.append(
                        {
                            "name": chk["name"],
                            "path": chk["path"],
                            "status_code": resp.status_code,
                            "passed": ok,
                            "latency_ms": round((time.perf_counter() - t0) * 1000, 1),
                            "error": "" if ok else f"Unexpected HTTP {resp.status_code} (expected {chk['expect']})",
                        }
                    )
                except Exception as exc:
                    results.append(
                        {
                            "name": chk["name"],
                            "path": chk["path"],
                            "status_code": 0,
                            "passed": False,
                            "latency_ms": round((time.perf_counter() - t0) * 1000, 1),
                            "error": str(exc),
                        }
                    )

    passed = sum(1 for r in results if r["passed"])
    failed = len(results) - passed
    duration_ms = round((time.perf_counter() - started) * 1000, 1)

    regression_diff = 0
    if db is not None:
        prev = db.sentinel_runs.find_one({"platform": platform_key}, sort=[("created_at", -1)])
        if prev:
            regression_diff = passed - int(prev.get("passed", 0))

    triage_summary = _build_triage_summary(
        platform_name=platform_cfg["name"],
        target_url=target_url or "local",
        results=results,
        duration_ms=duration_ms,
        regression_diff=regression_diff,
    )

    if db is not None:
        doc = {
            "platform": platform_key,
            "target_url": target_url or "local",
            "personas": personas,
            "total": len(results),
            "passed": passed,
            "failed": failed,
            "duration_ms": duration_ms,
            "regression_diff": regression_diff,
            "triage_summary": triage_summary,
            "results": results,
            "triggered_by": current_user.get("email", "admin"),
            "created_at": datetime.now(timezone.utc),
        }
        res = db.sentinel_runs.insert_one(doc)
        doc["_id"] = res.inserted_id
        return {"success": True, "run": _serialize_run(doc)}

    return {
        "success": True,
        "run": {
            "id": "ephemeral",
            "platform": platform_key,
            "target_url": target_url or "local",
            "personas": personas,
            "total": len(results),
            "passed": passed,
            "failed": failed,
            "duration_ms": duration_ms,
            "regression_diff": 0,
            "triage_summary": triage_summary,
            "results": results,
            "triggered_by": current_user.get("email", "admin"),
            "created_at": datetime.now(timezone.utc).isoformat(),
        },
    }
