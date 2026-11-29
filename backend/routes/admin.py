"""Admin Console Router — User CRUD, Credits, Notes, Bulk Actions, CSV Export, Analytics, Audit Log & Settings."""
from __future__ import annotations

import csv
import io
import re
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, List, Optional

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from config import db
from utils import get_admin_user, log_audit, serialize_user

router = APIRouter(tags=["admin-console"])


def _resolve_oid(user_id: str) -> Any:
    try:
        return ObjectId(user_id)
    except Exception:
        return user_id


def _find_user(user_id: str) -> Optional[dict]:
    oid = _resolve_oid(user_id)
    doc = db.users.find_one({"_id": oid})
    if not doc and oid != user_id:
        doc = db.users.find_one({"_id": user_id})
    return doc


def _admin_display_name(admin: dict) -> str:
    full = f"{admin.get('first_name', '')} {admin.get('last_name', '')}".strip()
    return full or admin.get("name") or admin.get("email") or "Admin"


def _target_display_name(u: dict) -> str:
    full = f"{u.get('first_name', '')} {u.get('last_name', '')}".strip()
    return full or u.get("name") or u.get("email") or str(u.get("_id", ""))


# ============== ADMIN — USER MANAGEMENT ==============

class AdminUserUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    plan: Optional[str] = None
    portal: Optional[str] = None
    role: Optional[str] = None
    brand_name: Optional[str] = None
    artist_name: Optional[str] = None
    stage_name: Optional[str] = None
    bio: Optional[str] = None
    admin_role: Optional[str] = None
    is_admin: Optional[bool] = None
    audit_changes: Optional[dict] = None


class BulkAction(BaseModel):
    user_ids: List[str]
    action: str  # export, suspend, activate, delete, plan_change
    value: Optional[str] = None


class CreditGrant(BaseModel):
    method: str = "preset"  # preset, custom
    preset_label: Optional[str] = None
    credits: int
    note: Optional[str] = None


class AdminNote(BaseModel):
    note: str


@router.get("/api/admin/users")
async def admin_list_users(
    page: int = 1,
    per_page: int = 25,
    search: Optional[str] = None,
    plan: Optional[str] = None,
    portal: Optional[str] = None,
    status: Optional[str] = None,
    sort_by: str = "created_at",
    sort_dir: str = "desc",
    admin: dict = Depends(get_admin_user),
):
    query: Dict[str, Any] = {"deleted": {"$ne": True}}
    if search and search.strip():
        escaped = re.escape(search.strip())
        query["$or"] = [
            {"first_name": {"$regex": escaped, "$options": "i"}},
            {"last_name": {"$regex": escaped, "$options": "i"}},
            {"name": {"$regex": escaped, "$options": "i"}},
            {"email": {"$regex": escaped, "$options": "i"}},
            {"phone": {"$regex": escaped, "$options": "i"}},
            {"brand_name": {"$regex": escaped, "$options": "i"}},
            {"artist_name": {"$regex": escaped, "$options": "i"}},
            {"stage_name": {"$regex": escaped, "$options": "i"}},
        ]
    if plan:
        query["plan"] = plan
    if portal:
        portal_role_aliases = {
            "artists": ["creator", "artist"],
            "djs": ["dj"],
            "labels": ["label"],
            "producers": ["supervisor", "studio", "producer"],
            "global": ["admin"],
        }
        aliases = portal_role_aliases.get(portal.lower(), [])
        portal_clause = [{"portal": portal}]
        if aliases:
            portal_clause.append({"portal": {"$exists": False}, "role": {"$in": aliases}})
        if "$or" in query:
            query = {"$and": [query, {"$or": portal_clause}]}
        else:
            query["$or"] = portal_clause

    if status == "suspended":
        query["suspended"] = True
    elif status == "active":
        query["suspended"] = {"$ne": True}

    sort_order = 1 if sort_dir == "asc" else -1
    total = db.users.count_documents(query)
    skip = max(0, (page - 1) * per_page)
    users_cursor = db.users.find(query).sort(sort_by, sort_order).skip(skip).limit(per_page)

    users = []
    for u in users_cursor:
        notes = u.get("admin_notes", []) or []
        clean_notes = []
        for n in notes:
            if isinstance(n, dict):
                nc = dict(n)
                if isinstance(nc.get("created_at"), datetime):
                    nc["created_at"] = nc["created_at"].isoformat()
                clean_notes.append(nc)
            else:
                clean_notes.append(n)
        users.append(
            {
                **serialize_user(u),
                "ai_runs": int(u.get("ai_runs", 0) or 0),
                "distro_runs": int(u.get("distro_runs", 0) or 0),
                "suspended": bool(u.get("suspended", False)),
                "admin_role": u.get("admin_role", "") or "",
                "admin_notes": clean_notes,
            }
        )
    return {"users": users, "total": total, "page": page, "per_page": per_page}


@router.get("/api/admin/users/export")
async def admin_export_users(admin: dict = Depends(get_admin_user)):
    users = list(db.users.find({"deleted": {"$ne": True}}))
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(
        [
            "id",
            "first_name",
            "last_name",
            "name",
            "email",
            "phone",
            "role",
            "plan",
            "credits",
            "portal",
            "brand_name",
            "suspended",
            "created_at",
        ]
    )
    for u in users:
        s = serialize_user(u)
        writer.writerow(
            [
                s["id"],
                s["first_name"],
                s["last_name"],
                s["name"],
                s["email"],
                s["phone"],
                s["role"],
                s["plan"],
                s["credits"],
                s["portal"],
                s["brand_name"],
                s["suspended"],
                s["created_at"],
            ]
        )
    output.seek(0)
    return StreamingResponse(
        io.BytesIO(output.getvalue().encode("utf-8")),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=tunemavens-users.csv"},
    )


@router.post("/api/admin/users/bulk")
async def admin_bulk_action(data: BulkAction, admin: dict = Depends(get_admin_user)):
    if data.action == "delete":
        admin_role = (admin.get("admin_role") or "").lower()
        is_super = admin_role == "super_admin" or (admin.get("role") == "admin" and not admin_role)
        if not is_super:
            raise HTTPException(status_code=403, detail="Super admin privileges required for bulk delete")

    results = []
    for uid in data.user_ids:
        try:
            u = _find_user(uid)
            if not u:
                results.append({"id": uid, "success": False, "error": "User not found"})
                continue
            oid = u["_id"]
            if data.action == "suspend":
                db.users.update_one({"_id": oid}, {"$set": {"suspended": True}})
            elif data.action == "activate":
                db.users.update_one({"_id": oid}, {"$set": {"suspended": False}})
            elif data.action == "delete":
                db.users.update_one(
                    {"_id": oid},
                    {"$set": {"deleted": True, "deleted_at": datetime.now(timezone.utc)}},
                )
            elif data.action == "plan_change" and data.value:
                db.users.update_one({"_id": oid}, {"$set": {"plan": data.value}})
            results.append({"id": uid, "success": True})
        except Exception as e:
            results.append({"id": uid, "success": False, "error": str(e)})

    log_audit(
        admin["_id"],
        _admin_display_name(admin),
        f"bulk_{data.action}",
        details={"count": len(data.user_ids), "value": data.value},
    )
    return {"results": results}


@router.get("/api/admin/users/{user_id}")
async def admin_get_user(user_id: str, admin: dict = Depends(get_admin_user)):
    u = _find_user(user_id)
    if not u:
        raise HTTPException(status_code=404, detail="User not found")
    notes = u.get("admin_notes", []) or []
    for n in notes:
        if isinstance(n, dict) and isinstance(n.get("created_at"), datetime):
            n["created_at"] = n["created_at"].isoformat()
    uid_str = str(u["_id"])
    releases_count = db.distro_releases.count_documents({"$or": [{"user_id": uid_str}, {"creator_id": uid_str}]})
    return {
        **serialize_user(u),
        "ai_runs": int(u.get("ai_runs", 0) or 0),
        "distro_runs": releases_count,
        "admin_role": u.get("admin_role", "") or "",
        "admin_notes": notes,
    }


@router.put("/api/admin/users/{user_id}")
async def admin_update_user(user_id: str, data: AdminUserUpdate, admin: dict = Depends(get_admin_user)):
    u = _find_user(user_id)
    if not u:
        raise HTTPException(status_code=404, detail="User not found")

    raw_dump = data.model_dump(exclude={"audit_changes"})
    update = {k: v for k, v in raw_dump.items() if v is not None}

    # Keep name <-> first_name/last_name synchronized
    if "first_name" in update or "last_name" in update:
        fn = update.get("first_name", u.get("first_name", "")) or ""
        ln = update.get("last_name", u.get("last_name", "")) or ""
        combined = f"{fn} {ln}".strip()
        if combined and "name" not in update:
            update["name"] = combined
    elif "name" in update and update["name"]:
        parts = update["name"].strip().split(None, 1)
        update["first_name"] = parts[0] if parts else ""
        update["last_name"] = parts[1] if len(parts) > 1 else ""

    if "admin_role" in update:
        if update["admin_role"]:
            update["is_admin"] = True
        elif data.is_admin is None and u.get("role") != "admin":
            update["is_admin"] = False

    if update:
        db.users.update_one({"_id": u["_id"]}, {"$set": update})

    log_audit(
        admin["_id"],
        _admin_display_name(admin),
        "user_edit",
        u["_id"],
        _target_display_name(u),
        data.audit_changes or update,
    )

    updated = db.users.find_one({"_id": u["_id"]})
    return {**serialize_user(updated), "admin_role": updated.get("admin_role", "") or ""}


@router.post("/api/admin/users/{user_id}/grant-credits")
async def admin_grant_credits(user_id: str, data: CreditGrant, admin: dict = Depends(get_admin_user)):
    u = _find_user(user_id)
    if not u:
        raise HTTPException(status_code=404, detail="User not found")

    now = datetime.now(timezone.utc)
    db.users.update_one({"_id": u["_id"]}, {"$inc": {"credits": data.credits}})

    db.admin_credit_grants.insert_one(
        {
            "user_id": u["_id"],
            "admin_id": admin["_id"],
            "method": data.method,
            "preset_label": data.preset_label,
            "credits": data.credits,
            "note": data.note,
            "created_at": now,
        }
    )

    db.transactions.insert_one(
        {
            "user_id": u["_id"],
            "type": "credit_grant",
            "plan": data.preset_label or "credit_grant",
            "amount": 0,
            "credits": data.credits,
            "note": data.note,
            "granted_by": str(admin["_id"]),
            "status": "completed",
            "created_at": now,
        }
    )

    db.notifications.insert_one(
        {
            "user_id": u["_id"],
            "icon": "⚡",
            "title": f"{data.credits} credits added!",
            "text": data.note or "TuneMavens Unified Credits have been added to your account.",
            "read": False,
            "created_at": now,
        }
    )

    log_audit(
        admin["_id"],
        _admin_display_name(admin),
        "credit_grant",
        u["_id"],
        _target_display_name(u),
        {"credits": data.credits, "preset_label": data.preset_label, "note": data.note},
    )

    updated = db.users.find_one({"_id": u["_id"]})
    return {"success": True, "credits": int(updated.get("credits", 0) or 0)}


@router.post("/api/admin/users/{user_id}/notes")
async def admin_add_note(user_id: str, data: AdminNote, admin: dict = Depends(get_admin_user)):
    u = _find_user(user_id)
    if not u:
        raise HTTPException(status_code=404, detail="User not found")

    now = datetime.now(timezone.utc)
    note_entry = {
        "note": data.note,
        "admin_id": str(admin["_id"]),
        "admin_name": _admin_display_name(admin),
        "created_at": now,
    }
    db.users.update_one({"_id": u["_id"]}, {"$push": {"admin_notes": note_entry}})

    log_audit(
        admin["_id"],
        _admin_display_name(admin),
        "note_add",
        u["_id"],
        _target_display_name(u),
        {"note": data.note[:120]},
    )

    updated = db.users.find_one({"_id": u["_id"]})
    notes = updated.get("admin_notes", []) or []
    out_notes = []
    for n in notes:
        if isinstance(n, dict):
            nc = dict(n)
            if isinstance(nc.get("created_at"), datetime):
                nc["created_at"] = nc["created_at"].isoformat()
            out_notes.append(nc)
        else:
            out_notes.append(n)
    return {"notes": out_notes}


@router.get("/api/admin/users/{user_id}/activity")
async def admin_user_activity(user_id: str, admin: dict = Depends(get_admin_user)):
    u = _find_user(user_id)
    if not u:
        raise HTTPException(status_code=404, detail="User not found")

    oid = u["_id"]
    uid_str = str(oid)
    activities: List[dict] = []

    for a in db.activities.find({"$or": [{"user_id": oid}, {"user_id": uid_str}]}).sort("created_at", -1).limit(30):
        activities.append(
            {
                "type": a.get("type", "activity"),
                "tool_id": a.get("tool_id") or a.get("action") or "",
                "created_at": a["created_at"].isoformat() if isinstance(a.get("created_at"), datetime) else str(a.get("created_at", "")),
            }
        )

    for ev in db.user_activity.find({"$or": [{"user_id": oid}, {"user_id": uid_str}]}).sort("created_at", -1).limit(20):
        activities.append(
            {
                "type": ev.get("event_type") or ev.get("type") or "workspace_event",
                "tool_id": ev.get("slug") or ev.get("tab") or ev.get("tool_id") or "",
                "created_at": ev["created_at"].isoformat() if isinstance(ev.get("created_at"), datetime) else str(ev.get("created_at", "")),
            }
        )

    for rel in db.distro_releases.find({"$or": [{"user_id": uid_str}, {"creator_id": uid_str}]}).sort("created_at", -1).limit(15):
        activities.append(
            {
                "type": "release_distribution",
                "tool_id": rel.get("title") or "DSP Release",
                "created_at": rel["created_at"].isoformat() if isinstance(rel.get("created_at"), datetime) else str(rel.get("created_at", "")),
            }
        )

    activities.sort(key=lambda x: x.get("created_at", ""), reverse=True)
    return {"activities": activities[:50]}


@router.get("/api/admin/users/{user_id}/transactions")
async def admin_user_transactions(user_id: str, admin: dict = Depends(get_admin_user)):
    u = _find_user(user_id)
    if not u:
        raise HTTPException(status_code=404, detail="User not found")

    oid = u["_id"]
    uid_str = str(oid)
    txs = list(
        db.transactions.find({"$or": [{"user_id": oid}, {"user_id": uid_str}]}).sort("created_at", -1).limit(50)
    )
    out = []
    for t in txs:
        item = {k: v for k, v in t.items() if k not in ("_id", "user_id")}
        for dt_key in ("created_at", "completed_at", "updated_at"):
            if isinstance(item.get(dt_key), datetime):
                item[dt_key] = item[dt_key].isoformat()
        if "plan" not in item:
            item["plan"] = item.get("type") or item.get("package_id") or "credits"
        if "status" not in item:
            item["status"] = "completed"
        if "amount" not in item:
            item["amount"] = item.get("amount_kes") or item.get("credits") or 0
        out.append(item)
    return {"transactions": out}


@router.post("/api/admin/users/{user_id}/suspend")
async def admin_suspend_user(user_id: str, admin: dict = Depends(get_admin_user)):
    u = _find_user(user_id)
    if not u:
        raise HTTPException(status_code=404, detail="User not found")
    suspended = not bool(u.get("suspended", False))
    db.users.update_one({"_id": u["_id"]}, {"$set": {"suspended": suspended}})
    log_audit(
        admin["_id"],
        _admin_display_name(admin),
        "suspend" if suspended else "unsuspend",
        u["_id"],
        _target_display_name(u),
    )
    return {"success": True, "suspended": suspended}


# ============== ADMIN — ANALYTICS ==============

@router.get("/api/admin/analytics/overview")
async def admin_analytics(
    range_param: str = Query("30d", alias="range"),
    admin: dict = Depends(get_admin_user),
):
    now = datetime.now(timezone.utc)
    delta_map = {"7d": 7, "30d": 30, "90d": 90, "all": 36500}
    days = delta_map.get(range_param, 30)
    since = now - timedelta(days=days)

    base_user_filter = {"deleted": {"$ne": True}}
    total_users = db.users.count_documents(base_user_filter)
    suspended_users = db.users.count_documents({**base_user_filter, "suspended": True})
    new_users = db.users.count_documents({**base_user_filter, "created_at": {"$gte": since}})

    active_a = db.activities.distinct("user_id", {"created_at": {"$gte": now - timedelta(days=30)}})
    active_b = db.user_activity.distinct("user_id", {"created_at": {"$gte": now - timedelta(days=30)}})
    active_users_count = len({str(x) for x in [*active_a, *active_b] if x}) or min(total_users, max(new_users, 1 if total_users else 0))

    by_plan = {
        "free": db.users.count_documents({**base_user_filter, "plan": {"$in": ["free", "starter"]}}),
        "creator": db.users.count_documents({**base_user_filter, "plan": {"$in": ["artist", "creator", "professional"]}}),
        "pro": db.users.count_documents({**base_user_filter, "plan": {"$in": ["label", "pro", "business", "enterprise"]}}),
    }

    by_portal = {
        "artists": db.users.count_documents(
            {**base_user_filter, "$or": [{"portal": "artists"}, {"portal": {"$exists": False}, "role": "creator"}]}
        ),
        "djs": db.users.count_documents(
            {**base_user_filter, "$or": [{"portal": "djs"}, {"portal": {"$exists": False}, "role": "dj"}]}
        ),
        "labels": db.users.count_documents(
            {**base_user_filter, "$or": [{"portal": "labels"}, {"portal": {"$exists": False}, "role": "label"}]}
        ),
        "producers": db.users.count_documents(
            {
                **base_user_filter,
                "$or": [
                    {"portal": "producers"},
                    {"portal": {"$exists": False}, "role": {"$in": ["supervisor", "studio", "producer"]}},
                ],
            }
        ),
    }

    total_ai_runs = (
        db.ai_runs.count_documents({"created_at": {"$gte": since}})
        + db.assets.count_documents({"created_at": {"$gte": since}})
    )
    total_distro_runs = db.distro_releases.count_documents({})

    credit_grants = list(
        db.admin_credit_grants.aggregate(
            [
                {"$match": {"created_at": {"$gte": since}}},
                {"$group": {"_id": None, "total": {"$sum": "$credits"}}},
            ]
        )
    )
    credits_granted = credit_grants[0]["total"] if credit_grants else 0

    revenue_result = list(
        db.transactions.aggregate(
            [
                {"$match": {"status": "completed", "created_at": {"$gte": since}, "amount": {"$gt": 0}}},
                {"$group": {"_id": None, "total": {"$sum": "$amount"}}},
            ]
        )
    )
    revenue = revenue_result[0]["total"] if revenue_result else 0

    tool_usage = list(
        db.ai_runs.aggregate(
            [
                {"$match": {"created_at": {"$gte": since}}},
                {"$group": {"_id": "$tool_id", "count": {"$sum": 1}}},
                {"$sort": {"count": -1}},
                {"$limit": 5},
                {"$project": {"tool_id": "$_id", "count": 1, "_id": 0}},
            ]
        )
    )
    if not tool_usage:
        tool_usage = [
            {"tool_id": "epk-builder", "count": max(1, db.epks.count_documents({}))},
            {"tool_id": "distro-pipeline", "count": max(1, total_distro_runs)},
            {"tool_id": "catalog-tracks", "count": max(1, db.tracks.count_documents({}))},
            {"tool_id": "djpool-crates", "count": max(1, db.djpool_tracks.count_documents({}))},
            {"tool_id": "social-ai", "count": max(1, db.assets.count_documents({}))},
        ]

    # Daily signup & revenue series (up to last 14 buckets for clean visualization)
    series_days = min(days, 14)
    daily_series = []
    for i in range(series_days - 1, -1, -1):
        day_start = (now - timedelta(days=i)).replace(hour=0, minute=0, second=0, microsecond=0)
        day_end = day_start + timedelta(days=1)
        day_signups = db.users.count_documents(
            {**base_user_filter, "created_at": {"$gte": day_start, "$lt": day_end}}
        )
        day_rev_agg = list(
            db.transactions.aggregate(
                [
                    {
                        "$match": {
                            "status": "completed",
                            "created_at": {"$gte": day_start, "$lt": day_end},
                            "amount": {"$gt": 0},
                        }
                    },
                    {"$group": {"_id": None, "total": {"$sum": "$amount"}}},
                ]
            )
        )
        daily_series.append(
            {
                "date": day_start.strftime("%Y-%m-%d"),
                "signups": day_signups,
                "revenue": day_rev_agg[0]["total"] if day_rev_agg else 0,
            }
        )

    recent_signups_cursor = db.users.find(base_user_filter).sort("created_at", -1).limit(10)
    recent_signups = []
    for u in recent_signups_cursor:
        s = serialize_user(u)
        recent_signups.append(
            {
                "first_name": s["first_name"] or s["name"],
                "last_name": s["last_name"],
                "email": s["email"],
                "plan": s["plan"],
                "portal": s["portal"],
                "created_at": s["created_at"],
            }
        )

    return {
        "total_users": total_users,
        "new_users": new_users,
        "active_users": active_users_count,
        "suspended_users": suspended_users,
        "by_plan": by_plan,
        "by_portal": by_portal,
        "total_ai_runs": total_ai_runs,
        "total_distribution_runs": total_distro_runs,
        "credits_granted": credits_granted,
        "revenue": revenue,
        "top_tools": tool_usage,
        "daily_series": daily_series,
        "recent_signups": recent_signups,
        "user_growth": 0,
        "revenue_trend": 0,
        "new_user_trend": 0,
    }


# ============== ADMIN — AUDIT LOG ==============

@router.get("/api/admin/audit-log")
async def admin_audit_log(page: int = 1, per_page: int = 50, admin: dict = Depends(get_admin_user)):
    logs_a = list(db.audit_log.find({}).sort("created_at", -1).limit(page * per_page))
    logs_b = list(db.audit_logs.find({}).sort("created_at", -1).limit(page * per_page))
    combined = logs_a + logs_b
    for l in combined:
        l.pop("_id", None)
        if isinstance(l.get("created_at"), datetime):
            l["created_at"] = l["created_at"].isoformat()
        elif l.get("created_at") is None:
            l["created_at"] = ""
        else:
            l["created_at"] = str(l["created_at"])
        if not l.get("admin_name") and l.get("actor_email"):
            l["admin_name"] = l.get("actor_email")
        if not l.get("target_user_name") and l.get("target_id"):
            l["target_user_name"] = l.get("target_id")
    combined.sort(key=lambda x: x.get("created_at", ""), reverse=True)
    total = db.audit_log.count_documents({}) + db.audit_logs.count_documents({})
    skip = max(0, (page - 1) * per_page)
    return {"logs": combined[skip : skip + per_page], "total": total}


# ============== ADMIN — PLATFORM SETTINGS ==============

class SystemSettings(BaseModel):
    default_plan: Optional[str] = "starter"
    free_credits: Optional[int] = 150
    creator_credits: Optional[int] = 600
    pro_credits: Optional[int] = 2500
    brandkit_cost: Optional[int] = 10
    musicbio_cost: Optional[int] = 15
    syncpitch_cost: Optional[int] = 20
    bizpitch_cost: Optional[int] = 18
    maintenance_mode: Optional[bool] = False
    allow_signups: Optional[bool] = True
    registrations_open: Optional[bool] = True
    announcement_banner: Optional[str] = ""
    hero_content_overrides: Optional[Dict[str, Any]] = Field(default_factory=dict)


@router.get("/api/admin/settings")
async def get_admin_settings(admin: dict = Depends(get_admin_user)):
    settings = db.system_settings.find_one({"key": "global"})
    defaults = SystemSettings().model_dump()
    if not settings:
        return defaults
    out = {**defaults, **{k: v for k, v in settings.items() if k not in ("_id", "key")}}
    if "allow_signups" not in settings and "registrations_open" in settings:
        out["allow_signups"] = bool(settings["registrations_open"])
    return out


@router.put("/api/admin/settings")
async def update_admin_settings(data: SystemSettings, admin: dict = Depends(get_admin_user)):
    admin_role = (admin.get("admin_role") or "").lower()
    if admin_role in ("support", "finance"):
        raise HTTPException(status_code=403, detail="Super admin or admin role required for settings changes")

    payload = data.model_dump()
    # Keep allow_signups and registrations_open synchronized
    if payload.get("allow_signups") is not None:
        payload["registrations_open"] = bool(payload["allow_signups"])

    db.system_settings.update_one(
        {"key": "global"},
        {"$set": {"key": "global", **payload, "updated_at": datetime.now(timezone.utc)}},
        upsert=True,
    )
    log_audit(admin["_id"], _admin_display_name(admin), "settings_update", details=payload)
    return {"success": True}


@router.get("/api/settings")
async def get_public_settings():
    settings = db.system_settings.find_one({"key": "global"}) or {}
    allow_signups = settings.get("allow_signups", settings.get("registrations_open", True))
    return {
        "maintenance_mode": bool(settings.get("maintenance_mode", False)),
        "allow_signups": bool(allow_signups),
        "registrations_open": bool(allow_signups),
        "announcement_banner": settings.get("announcement_banner", "") or "",
        "hero_content_overrides": settings.get("hero_content_overrides", {}) or {},
    }
