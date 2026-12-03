"""Dashboard layout persistence (DOCUMENTATION.md §9.6).

Each user's dashboard panel arrangement is per-user, decoupled from
`users.apps[]` (which only tracks activation). Phase 1 wires the persistence
endpoint; the UI consumes it in a later phase.
"""
from __future__ import annotations

from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from bson import ObjectId
from fastapi import APIRouter, Depends, Query

from auth import get_current_user, get_optional_user
from config import db
from models import DashboardLayoutUpdate

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


@router.get("/layout")
def get_layout(current_user: dict = Depends(get_current_user)):
    return {"dashboard_layout": current_user.get("dashboard_layout") or {}}


@router.put("/layout")
def put_layout(payload: DashboardLayoutUpdate, current_user: dict = Depends(get_current_user)):
    db.users.update_one(
        {"_id": ObjectId(str(current_user["_id"]))},
        {"$set": {"dashboard_layout": payload.dashboard_layout}},
    )
    return {"ok": True, "dashboard_layout": payload.dashboard_layout}


@router.get("/metrics")
def get_dashboard_metrics(
    role: Optional[str] = Query(None),
    current_user: Optional[dict] = Depends(get_optional_user),
):
    """Return live platform-wide and persona-scoped metrics directly from MongoDB."""
    eff_role = (role or (current_user.get("role") if current_user else None) or "creator").lower().strip()
    uid = str(current_user["_id"]) if current_user and current_user.get("_id") else ""
    now = datetime.now(timezone.utc)

    # 1. Core catalogue & DJ mixes counts
    seen_isrcs = set()
    all_tracks: List[Dict[str, Any]] = []
    for doc in db.catalog_tracks.find({}):
        for t in (doc.get("tracks") or []):
            isrc = t.get("isrc") or t.get("title")
            if isrc and isrc not in seen_isrcs:
                seen_isrcs.add(isrc)
                all_tracks.append(t)

    total_tracks = len(all_tracks)
    total_releases = db.releases.count_documents({})
    commercial_tracks = sum(1 for t in all_tracks if not t.get("sale_locked"))
    pending_tracks = sum(1 for t in all_tracks if t.get("sale_locked"))

    total_dj_mixes = db.dj_mixes.count_documents({})
    cleared_dj_mixes = db.dj_mixes.count_documents({"sale_locked": {"$ne": True}})
    pending_dj_mixes = db.dj_mixes.count_documents({"sale_locked": True})
    mix_plays = sum(int(m.get("play_count") or 0) for m in db.dj_mixes.find({}, {"play_count": 1}))

    # 2. Users, artists, contracts, events, commerce
    total_users = db.users.count_documents({})
    total_artists = db.artists.count_documents({})
    total_contracts = db.contracts.count_documents({})
    signed_contracts = db.contracts.count_documents({"status": "signed"})
    negotiating_contracts = db.contracts.count_documents({"status": "negotiating"})

    total_purchases = db.track_purchases.count_documents({}) + db.dj_mix_sales.count_documents({})
    active_rentals = db.track_rentals.count_documents({"expires_at": {"$gt": now}})
    total_rentals = db.track_rentals.count_documents({})

    total_events = db.events.count_documents({})
    open_bugs = db.bug_reports.count_documents({"status": {"$nin": ["resolved", "closed"]}})
    error_logs_count = db.error_logs.count_documents({})

    total_sync_briefs = db.sync_briefs.count_documents({}) if "sync_briefs" in db.list_collection_names() else 0
    total_podcasts = db.podcasts.count_documents({}) if "podcasts" in db.list_collection_names() else 0
    total_episodes = db.podcast_episodes.count_documents({}) if "podcast_episodes" in db.list_collection_names() else 0
    total_ads = db.corporate_ads.count_documents({}) if "corporate_ads" in db.list_collection_names() else 0

    # Genre breakdown from actual tracks
    genre_counts: Dict[str, int] = {}
    for t in all_tracks:
        for g in str(t.get("genre") or "Afro-House").split(","):
            gc = g.strip()
            if gc:
                genre_counts[gc] = genre_counts.get(gc, 0) + 1
    top_genres = sorted(genre_counts.items(), key=lambda x: x[1], reverse=True)[:4]
    genre_items = [
        {"label": g, "val": f"{cnt} track(s)", "color": col}
        for (g, cnt), col in zip(top_genres, ["var(--cyan)", "#8b5cf6", "#10b981", "#f59e0b"])
    ] or [{"label": "No Tracks Yet", "val": "0 tracks", "color": "var(--cyan)"}]

    # Recent live activities from MongoDB
    activities: List[Dict[str, Any]] = []
    for m in db.dj_mixes.find({}).sort("created_at", -1).limit(2):
        activities.append({
            "id": f"mix_{m.get('_id')}",
            "text": f"DJ Mix '{m.get('title', 'Untitled')}' ({m.get('dj_name', 'DJ')}) — {'Cleared' if not m.get('sale_locked') else 'Clearance Pending'}",
            "time": "Online",
            "icon": "🎧",
            "type": "success" if not m.get("sale_locked") else "info",
        })
    for r in db.releases.find({}).sort("created_at", -1).limit(2):
        activities.append({
            "id": f"rel_{r.get('_id')}",
            "text": f"Release '{r.get('title', 'Release')}' by {r.get('artist', 'Creator')} ({r.get('trackCount', 0)} track(s))",
            "time": "Online",
            "icon": "💿",
            "type": "success",
        })
    for c in db.contracts.find({}).sort("updated_at", -1).limit(2):
        activities.append({
            "id": f"con_{c.get('_id')}",
            "text": f"Contract '{c.get('title', 'Agreement')}' — {str(c.get('status', 'negotiating')).title()}",
            "time": "Ledger",
            "icon": "📝",
            "type": "success" if c.get("status") == "signed" else "info",
        })
    if not activities:
        activities = [
            {"id": 1, "text": f"{total_tracks} catalog tracks and {total_dj_mixes} DJ mixes active online", "time": "Live", "icon": "✓", "type": "success"}
        ]

    platform_summary = {
        "total_users": total_users,
        "total_artists": total_artists,
        "total_tracks": total_tracks,
        "total_releases": total_releases,
        "commercial_tracks": commercial_tracks,
        "pending_tracks": pending_tracks,
        "total_dj_mixes": total_dj_mixes,
        "cleared_dj_mixes": cleared_dj_mixes,
        "pending_dj_mixes": pending_dj_mixes,
        "total_contracts": total_contracts,
        "signed_contracts": signed_contracts,
        "negotiating_contracts": negotiating_contracts,
        "total_purchases": total_purchases,
        "active_rentals": active_rentals,
        "total_rentals": total_rentals,
        "total_events": total_events,
        "open_bugs": open_bugs,
        "error_logs_count": error_logs_count,
    }

    if eff_role == "admin":
        role_card = {
            "title": "Platform Administration & Live Telemetry",
            "statLabel": "Online Catalogue (Tracks + DJ Mixes)",
            "statValue": f"{total_tracks + total_dj_mixes} Assets",
            "statTrend": f"↗ {total_tracks} tracks · {total_dj_mixes} DJ mixes · {total_releases} releases",
            "stat2Label": "Registered Users & Roster",
            "stat2Value": f"{total_users} Users / {total_artists} Artists",
            "stat2Trend": f"📝 {signed_contracts}/{total_contracts} contracts signed · {open_bugs} open bugs",
            "chartTitle": "Live Platform Asset & Clearance Distribution",
            "chartPoints": [max(1, total_artists), max(1, total_releases), max(1, total_dj_mixes), max(1, commercial_tracks), max(1, total_contracts), max(1, total_tracks + total_dj_mixes)],
            "chartLabels": ["Artists", "Releases", "DJ Mixes", "Commercial", "Contracts", "Total IP"],
            "detailsTitle": "Live Ecosystem Breakdown",
            "detailsItems": [
                {"label": "DJ Mixes (Cleared / Pending)", "val": f"{cleared_dj_mixes} / {pending_dj_mixes} ({total_dj_mixes} total)", "color": "var(--cyan)"},
                {"label": "Tracks (Commercial / Pending)", "val": f"{commercial_tracks} / {pending_tracks}", "color": "#10b981"},
                {"label": "Purchases & Active Rentals", "val": f"{total_purchases} sales · {active_rentals} rentals", "color": "#a855f7"},
                {"label": "Error Logs & Open Bugs", "val": f"{error_logs_count} errors · {open_bugs} bugs", "color": "#f59e0b"},
            ],
        }
    elif eff_role == "dj":
        my_mixes = db.dj_mixes.count_documents({"user_id": uid}) if uid else total_dj_mixes
        role_card = {
            "title": "DJ Ingest, Clearances & Mixes Console",
            "statLabel": "Online DJ Mixes",
            "statValue": f"{total_dj_mixes} Mixes",
            "statTrend": f"↗ {my_mixes} in your account · {cleared_dj_mixes} cleared for sale",
            "stat2Label": "Pending Clearances & Plays",
            "stat2Value": f"{pending_dj_mixes} Pending · {mix_plays} Plays",
            "stat2Trend": "✨ Automatic IP owner contract tracking active",
            "chartTitle": "DJ Mixes Clearance Pipeline",
            "chartPoints": [max(1, pending_dj_mixes), max(1, cleared_dj_mixes), max(1, my_mixes), max(1, total_dj_mixes), max(1, mix_plays), max(1, total_dj_mixes)],
            "chartLabels": ["Pending", "Cleared", "My Mixes", "All Mixes", "Plays", "Total"],
            "detailsTitle": "Live DJ Mixes Breakdown",
            "detailsItems": [
                {"label": "Cleared & Selling", "val": f"{cleared_dj_mixes} mixes", "color": "#10b981"},
                {"label": "Free Stream (Clearance Pending)", "val": f"{pending_dj_mixes} mixes", "color": "var(--cyan)"},
                {"label": "Total Mix Plays", "val": f"{mix_plays} plays", "color": "#a855f7"},
            ],
        }
    elif eff_role == "label":
        role_card = {
            "title": "Label Analytics & Roster Console",
            "statLabel": "Signed Roster Artists",
            "statValue": f"{total_artists} Artists",
            "statTrend": f"↗ {total_releases} active releases · {total_tracks} tracks",
            "stat2Label": "Commercial & Pending IP",
            "stat2Value": f"{commercial_tracks} Commercial",
            "stat2Trend": f"📝 {pending_tracks} awaiting co-owner signatures",
            "chartTitle": "Roster Catalogue & Contract Status",
            "chartPoints": [max(1, total_artists), max(1, total_releases), max(1, commercial_tracks), max(1, signed_contracts), max(1, total_purchases), max(1, total_tracks)],
            "chartLabels": ["Artists", "Releases", "Commercial", "Signed", "Sales", "Tracks"],
            "detailsTitle": "Catalog Genre Breakdown",
            "detailsItems": genre_items,
        }
    elif eff_role in ("vc", "investor"):
        role_card = {
            "title": "Tour Venture Capital & Live Events Console",
            "statLabel": "Live Events & Tour Listings",
            "statValue": f"{total_events} Events",
            "statTrend": f"↗ {total_artists} roster artists · {total_users} platform users",
            "stat2Label": "Active IP & Contracts",
            "stat2Value": f"{total_tracks + total_dj_mixes} Assets",
            "stat2Trend": f"📝 {signed_contracts} executed agreements",
            "chartTitle": "Platform Asset & Event Pacing",
            "chartPoints": [max(1, total_events), max(1, total_artists), max(1, total_releases), max(1, total_purchases), max(1, total_contracts), max(1, total_tracks)],
            "chartLabels": ["Events", "Artists", "Releases", "Sales", "Contracts", "Tracks"],
            "detailsTitle": "Live Platform Backing",
            "detailsItems": [
                {"label": "Live Events Onboarded", "val": f"{total_events} events", "color": "var(--cyan)"},
                {"label": "Verified Catalogue Assets", "val": f"{total_tracks + total_dj_mixes} assets", "color": "#10b981"},
                {"label": "Active Rentals & Purchases", "val": f"{total_rentals + total_purchases} txns", "color": "#f59e0b"},
            ],
        }
    elif eff_role in ("studio", "supervisor"):
        role_card = {
            "title": "Sync Licensing Supervisor Console",
            "statLabel": "Pre-Cleared Sync Catalogue",
            "statValue": f"{commercial_tracks} Tracks",
            "statTrend": f"↗ {total_sync_briefs} active briefs · {total_releases} releases",
            "stat2Label": "DJ Mixes & Reworks",
            "stat2Value": f"{total_dj_mixes} Mixes",
            "stat2Trend": f"📝 {signed_contracts} executed IP contracts",
            "chartTitle": "Cleared Catalogue Availability",
            "chartPoints": [max(1, total_sync_briefs), max(1, total_releases), max(1, commercial_tracks), max(1, cleared_dj_mixes), max(1, signed_contracts), max(1, total_tracks)],
            "chartLabels": ["Briefs", "Releases", "Cleared", "Mixes", "Signed", "Tracks"],
            "detailsTitle": "Catalog Genre Availability",
            "detailsItems": genre_items,
        }
    elif eff_role == "podcaster":
        role_card = {
            "title": "Podcaster Studio & Episodes Console",
            "statLabel": "Published Shows",
            "statValue": f"{total_podcasts} Shows",
            "statTrend": f"↗ {total_episodes} episodes online",
            "stat2Label": "Platform Audio Assets",
            "stat2Value": f"{total_tracks + total_dj_mixes} Tracks/Mixes",
            "stat2Trend": f"✓ {total_users} network listeners & creators",
            "chartTitle": "Podcast & Audio Growth",
            "chartPoints": [max(1, total_podcasts), max(1, total_episodes), max(1, total_tracks), max(1, total_dj_mixes), max(1, total_users), max(1, total_episodes + total_tracks)],
            "chartLabels": ["Shows", "Episodes", "Tracks", "Mixes", "Users", "Total"],
            "detailsTitle": "Live Studio Status",
            "detailsItems": [
                {"label": "Active Podcast Shows", "val": f"{total_podcasts}", "color": "var(--cyan)"},
                {"label": "Published Episodes", "val": f"{total_episodes}", "color": "#8b5cf6"},
                {"label": "Corporate Ad Campaigns", "val": f"{total_ads}", "color": "#10b981"},
            ],
        }
    elif eff_role == "corporate":
        role_card = {
            "title": "Corporate Brand Advertising Console",
            "statLabel": "Active Ad Campaigns",
            "statValue": f"{total_ads} Campaigns",
            "statTrend": f"↗ {total_users} reachable platform accounts",
            "stat2Label": "Live Audio Inventory",
            "stat2Value": f"{total_tracks + total_dj_mixes + total_episodes} Assets",
            "stat2Trend": "🎯 TuneStream, Creator EPKs & Podcast placements",
            "chartTitle": "Ad Inventory Across Ecosystem",
            "chartPoints": [max(1, total_ads), max(1, total_episodes), max(1, total_dj_mixes), max(1, total_tracks), max(1, total_users), max(1, total_tracks + total_dj_mixes)],
            "chartLabels": ["Campaigns", "Episodes", "Mixes", "Tracks", "Users", "Inventory"],
            "detailsTitle": "Live Inventory Channels",
            "detailsItems": [
                {"label": "TuneStream Tracks", "val": f"{total_tracks} tracks", "color": "var(--cyan)"},
                {"label": "DJ Mixes", "val": f"{total_dj_mixes} mixes", "color": "#ef4444"},
                {"label": "Podcast Episodes", "val": f"{total_episodes} episodes", "color": "#f59e0b"},
            ],
        }
    elif eff_role == "affiliate":
        my_refs = db.users.count_documents({"referred_by": current_user.get("affiliate_ref_code")}) if current_user and current_user.get("affiliate_ref_code") else 0
        role_card = {
            "title": "Affiliate Partner Growth Console",
            "statLabel": "Referred Network Accounts",
            "statValue": f"{my_refs} Referrals",
            "statTrend": f"↗ {total_users} total ecosystem users",
            "stat2Label": "Platform Commerce Activity",
            "stat2Value": f"{total_purchases + total_rentals} Txns",
            "stat2Trend": "✨ 90-day attribution window active",
            "chartTitle": "Ecosystem Referral & Commerce Activity",
            "chartPoints": [max(1, my_refs), max(1, total_purchases), max(1, total_rentals), max(1, total_artists), max(1, total_tracks), max(1, total_users)],
            "chartLabels": ["Referrals", "Sales", "Rentals", "Artists", "Tracks", "Users"],
            "detailsTitle": "Affiliate Ecosystem Snapshot",
            "detailsItems": [
                {"label": "Linked Referrals", "val": f"{my_refs} users", "color": "var(--cyan)"},
                {"label": "Track & Mix Purchases", "val": f"{total_purchases}", "color": "#10b981"},
                {"label": "Active Rentals", "val": f"{active_rentals}", "color": "#f59e0b"},
            ],
        }
    elif eff_role == "consumer":
        my_purchases = db.track_purchases.count_documents({"buyer_id": uid}) if uid else 0
        my_rentals = db.track_rentals.count_documents({"renter_id": uid, "expires_at": {"$gt": now}}) if uid else 0
        role_card = {
            "title": "Listener Experience Dashboard",
            "statLabel": "Available Lossless Catalogue",
            "statValue": f"{total_tracks + total_dj_mixes} Tracks & Mixes",
            "statTrend": f"↗ {total_releases} releases · {total_artists} artists",
            "stat2Label": "My Library & Active Rentals",
            "stat2Value": f"{my_purchases} Owned · {my_rentals} Rented",
            "stat2Trend": "🎧 24-bit lossless streaming & hourly/daily/weekly rentals",
            "chartTitle": "Live Catalogue by Genre",
            "chartPoints": [max(1, total_artists), max(1, total_releases), max(1, total_dj_mixes), max(1, my_purchases), max(1, my_rentals), max(1, total_tracks)],
            "chartLabels": ["Artists", "Releases", "Mixes", "Owned", "Rented", "Tracks"],
            "detailsTitle": "Top Online Genres",
            "detailsItems": genre_items,
        }
    else:
        # creator / media_house / default
        role_card = {
            "title": "Creator Analytics & IP Console",
            "statLabel": "Online Catalogue Releases",
            "statValue": f"{total_releases} Releases / {total_tracks} Tracks",
            "statTrend": f"✓ {commercial_tracks} commercial · {pending_tracks} pending clearance",
            "stat2Label": "Contracts & Commerce",
            "stat2Value": f"{signed_contracts}/{total_contracts} Signed · {total_purchases + total_rentals} Txns",
            "stat2Trend": f"🎧 {total_dj_mixes} DJ mixes · {active_rentals} active rentals",
            "chartTitle": "Live Catalogue & Clearance Progress",
            "chartPoints": [max(1, total_releases), max(1, commercial_tracks), max(1, pending_tracks), max(1, signed_contracts), max(1, total_purchases + total_rentals), max(1, total_tracks)],
            "chartLabels": ["Releases", "Commercial", "Pending", "Signed", "Txns", "Tracks"],
            "detailsTitle": "Catalog Genre Breakdown",
            "detailsItems": genre_items,
        }

    return {
        "status": "success",
        "role": eff_role,
        "summary": platform_summary,
        "roleCard": role_card,
        "recentActivities": activities,
    }
