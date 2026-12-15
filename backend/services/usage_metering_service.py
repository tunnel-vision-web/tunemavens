"""AI Usage-Based Metering Service (Metronome + MongoDB Usage Ledger).

Meters consumption across Intermaven AI products (Social AI, Brand Kit AI, Smart CRM)
alongside TuneLedger's prepaid credit model. When METRONOME_API_KEY is configured,
events are also forwarded to Metronome's /v1/ingest endpoint idempotently.
"""
from datetime import datetime, timezone
import json
import logging
import os
import secrets
import urllib.request
from typing import Any, Dict, Optional

from config import db

logger = logging.getLogger("usage_metering")

METRONOME_INGEST_URL = "https://api.metronome.com/v1/ingest"


def _send_to_metronome(event_payload: Dict[str, Any]) -> bool:
    api_key = os.environ.get("METRONOME_API_KEY")
    if not api_key:
        return False

    body = json.dumps([event_payload]).encode("utf-8")
    req = urllib.request.Request(
        METRONOME_INGEST_URL,
        data=body,
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=3) as resp:
            return 200 <= resp.status < 300
    except Exception as exc:
        logger.warning(f"[Metronome] Non-blocking ingest warning: {exc}")
        return False


def record_ai_usage(
    user_id: str,
    product: str,
    operation: str,
    units: int = 1,
    credits_charged: int = 0,
    idempotency_key: Optional[str] = None,
    metadata: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    """Records an idempotent AI usage event in MongoDB and optionally forwards to Metronome."""
    if not idempotency_key:
        idempotency_key = f"USG-{secrets.token_hex(12)}"

    existing = db.ai_usage_events.find_one({"idempotency_key": idempotency_key})
    if existing:
        return {"status": "already_recorded", "idempotency_key": idempotency_key}

    now = datetime.now(timezone.utc)
    now_iso = now.isoformat()
    doc = {
        "user_id": str(user_id),
        "product": product,
        "operation": operation,
        "units": int(units),
        "credits_charged": int(credits_charged),
        "idempotency_key": idempotency_key,
        "metadata": metadata or {},
        "timestamp": now,
    }
    db.ai_usage_events.insert_one(doc)

    metronome_sent = _send_to_metronome({
        "transaction_id": idempotency_key,
        "customer_id": str(user_id),
        "event_type": f"{product}.{operation}",
        "timestamp": now_iso,
        "properties": {
            "units": int(units),
            "credits_charged": int(credits_charged),
            **(metadata or {}),
        },
    })

    return {
        "status": "recorded",
        "idempotency_key": idempotency_key,
        "metronome_forwarded": metronome_sent,
    }


def get_user_usage_summary(user_id: str) -> Dict[str, Any]:
    """Aggregates AI usage events by product for the given user."""
    events = list(db.ai_usage_events.find({"user_id": str(user_id)}))
    by_product: Dict[str, Dict[str, int]] = {}
    total_units = 0
    total_credits = 0

    for ev in events:
        prod = ev.get("product", "unknown")
        units = int(ev.get("units", 0))
        creds = int(ev.get("credits_charged", 0))
        if prod not in by_product:
            by_product[prod] = {"events": 0, "units": 0, "credits_charged": 0}
        by_product[prod]["events"] += 1
        by_product[prod]["units"] += units
        by_product[prod]["credits_charged"] += creds
        total_units += units
        total_credits += creds

    return {
        "user_id": str(user_id),
        "total_events": len(events),
        "total_units": total_units,
        "total_credits_charged": total_credits,
        "by_product": by_product,
        "metronome_enabled": bool(os.environ.get("METRONOME_API_KEY")),
    }
