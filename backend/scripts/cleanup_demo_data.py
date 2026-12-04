#!/usr/bin/env python3
"""Safe admin-only cleanup script for removing demo and auto-seeded records from MongoDB.

Preserves Ndufo, DEFAULT_ARTISTS flagship roster, structural configuration
(genres, domain_mappings, role_tiers, seo, cms_keys, affiliate_matrix_config,
corporate_ad_rates), and all real user accounts and content.

Usage:
    python backend/scripts/cleanup_demo_data.py            # Dry-run (default, no writes)
    python backend/scripts/cleanup_demo_data.py --execute  # Execute deletions
"""

import argparse
import os
import sys
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from config import db  # noqa: E402

DEMO_EMAILS = [
    "creator_member@tunemavens.com",
    "producer_demo@tunemavens.com",
    "podcaster_demo@tunemavens.com",
    "label_demo@tunemavens.com",
    "dj_demo@tunemavens.com",
    "supervisor_demo@tunemavens.com",
    "media_demo@tunemavens.com",
    "corporate_demo@tunemavens.com",
    "consumer_demo@tunemavens.com",
    "affiliate_demo@tunemavens.com",
    "vc_demo@tunemavens.com",
    "admin_demo@tunemavens.com",
    "alex.rivera@tunemavens.com",
    "alex.rivera@gmail.com",
    "listener@tunestream.co",
    "creator@tunestream.co",
    "creator_sync@tunemavens.com",
    "creator@syncmavens.com",
]

FLAGSHIP_PROTECTED_SUBDOMAINS = {"ndufo"}


def build_cleanup_plan() -> dict:
    """Inspect live collections and return exact filter specs and matched counts."""
    if db is None:
        raise RuntimeError("MongoDB connection (config.db) is not available.")

    user_filter = {
        "$or": [
            {"email": {"$in": DEMO_EMAILS}},
            {"email": {"$regex": r"_demo@tunemavens\.com$", "$options": "i"}},
            {"username": "demo_creator"},
        ],
        "subdomain": {"$nin": list(FLAGSHIP_PROTECTED_SUBDOMAINS)},
    }

    epk_filter = {
        "$or": [
            {"user_id": {"$regex": r"^seed_"}},
            {"email": {"$in": DEMO_EMAILS}},
        ],
        "subdomain": {"$nin": list(FLAGSHIP_PROTECTED_SUBDOMAINS)},
    }

    plan = {
        "users": user_filter,
        "producer_beats": {
            "$or": [
                {"user_id": "seed_brian_omondi"},
                {"producer_email": {"$in": DEMO_EMAILS}},
            ]
        },
        "dj_mixes": {"user_id": "seed_dj_pro"},
        "dj_pool_tracks": {"user_id": "seed_admin"},
        "releases": {"user_id": "system_seeded"},
        "epks": epk_filter,
        "support_tickets": {"id": {"$in": ["ST-294019", "ST-849204", "ST-512034"]}},
        "corporate_ad_campaigns": {"audio_asset_url": {"$regex": r"assets\.tunemavens\.com/demo/"}},
        "crm_campaigns": {
            "name": {
                "$in": [
                    "Wall of Fame Inaugural Inductions",
                    "SyncMavens Netflix & HBO Placement Briefs Q4",
                    "TuneStream Lossless Audio Beta Expansion",
                ]
            }
        },
        "affiliates": {"email": {"$regex": r"@tunemavens\.com$", "$options": "i"}},
        "affiliate_conversions": {"affiliate_id": {"$regex": r"^aff_demo_"}},
        "affiliate_linked_users": {"email": {"$in": DEMO_EMAILS}},
    }
    return plan


def run_cleanup(execute: bool = False) -> dict:
    """Run dry-run or live execution of demo data cleanup."""
    plan = build_cleanup_plan()
    summary = {"mode": "execute" if execute else "dry-run", "collections": {}, "epk_video_strips": 0}

    for coll_name, filt in plan.items():
        coll = db[coll_name]
        matched = coll.count_documents(filt)
        deleted = 0
        if execute and matched > 0:
            res = coll.delete_many(filt)
            deleted = res.deleted_count
        summary["collections"][coll_name] = {"matched": matched, "deleted": deleted}

    # Strip placeholder Rick Astley (dQw4w9WgXcQ) / picsum.photos videos from remaining real EPKs
    placeholder_epks = list(
        db.epks.find(
            {
                "$or": [
                    {"videos.url": {"$regex": "dQw4w9WgXcQ"}},
                    {"videos.youtubeUrl": {"$regex": "dQw4w9WgXcQ"}},
                    {"videos.thumbnail": {"$regex": "picsum\\.photos"}},
                ]
            },
            {"_id": 1, "subdomain": 1, "videos": 1},
        )
    )
    summary["epk_video_strips"] = len(placeholder_epks)
    if execute and placeholder_epks:
        for epk in placeholder_epks:
            cleaned_videos = [
                v
                for v in (epk.get("videos") or [])
                if "dQw4w9WgXcQ" not in str(v.get("url", ""))
                and "dQw4w9WgXcQ" not in str(v.get("youtubeUrl", ""))
                and "picsum.photos" not in str(v.get("thumbnail", ""))
            ]
            db.epks.update_one({"_id": epk["_id"]}, {"$set": {"videos": cleaned_videos}})

    return summary


def main() -> None:
    parser = argparse.ArgumentParser(description="Clean up demo and auto-seeded records from MongoDB.")
    parser.add_argument(
        "--execute",
        action="store_true",
        help="Actually delete matched demo records (without this flag, runs in safe --dry-run mode).",
    )
    args = parser.parse_args()

    result = run_cleanup(execute=args.execute)
    print(f"=== TuneMavens Demo Data Cleanup ({result['mode'].upper()}) ===")
    total_matched = 0
    total_deleted = 0
    for coll, stats in result["collections"].items():
        total_matched += stats["matched"]
        total_deleted += stats["deleted"]
        print(f"  {coll:26s} matched={stats['matched']:4d}  deleted={stats['deleted']:4d}")
    print(f"  {'epks (strip placeholder videos)':26s} matched={result['epk_video_strips']:4d}")
    print(f"Total documents matched={total_matched}, deleted={total_deleted}")
    if not args.execute:
        print("\nDry-run complete. Re-run with --execute to apply deletions.")


if __name__ == "__main__":
    main()
