"""Catalogue & Ingestion Router for TuneMavens & Intermaven Network.

Handles persistent track management, wizard-based album/EP/mixtape ingestions,
metadata editing, track deletion, and synchronization across db.epks and db.cms_layouts.
"""
from typing import List, Dict, Any, Optional, Union
from datetime import datetime, timezone
import logging
import re
import secrets
import uuid
from fastapi import APIRouter, HTTPException, Query, status, Depends
from pydantic import BaseModel, Field

from config import db
from auth import get_optional_user
from account_setup import send_email, PUBLIC_APP_URL
from services.contract_templates import build_contract


DEFAULT_ARTWORK_URLS = [
    "/uploads/artwork/674a412e-1be4-44ba-8125-e7aa4190b437.jpg",
    "/uploads/ai_assets/retina_art_9846064_2048x2048.jpg",
    "/uploads/ai_assets/retina_art_1908250_2560x1440.jpg",
    "/heroes/ndufo_hero_slide1_retina.jpg",
    "/heroes/ndufo_hero_slide2_retina.jpg",
    "/heroes/ndufo_hero_slide3_retina.jpg",
    "/headers/discography_retina_header.jpg"
]

def get_authoritative_cover(seed: str) -> str:
    idx = abs(hash(str(seed))) % len(DEFAULT_ARTWORK_URLS)
    return DEFAULT_ARTWORK_URLS[idx]

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/catalog", tags=["Catalogue"])


DEFAULT_GENRES = [
    "Afro-fusion",
    "Afrobeats",
    "Afro-House",
    "Amapiano",
    "Gengetone",
    "Bongo Flava",
    "Highlife",
    "Soukous",
    "Benga",
    "Kizomba",
    "Coupe Decale",
    "Mbalax",
    "Fuji",
    "Juju",
    "Taarab",
    "Afro-Pop",
    "Afro-Soul",
    "Dancehall",
    "Reggae",
    "Soca",
    "Deep-House",
    "Tech-House",
    "Electronic",
    "Synthwave",
    "Hip-Hop",
    "R&B / Soul",
    "Jazz Fusion",
    "Pop",
    "Gospel",
    "Ambient",
    "Latin / Reggaeton",
    "Neo-Soul",
    "Drill",
    "Afro-Tech",
    "Gqom"
]

DEFAULT_ARTISTS = [
    {
        "id": "art_ndufo",
        "subdomain": "ndufo",
        "name": "Ndufo",
        "creator_type": "artist",
        "role": "Primary Artist / Producer",
        "genre": "Afro-House",
        "bio": "Pioneering Kenyan Afro-futurist soundscapes, live synthesizer improvisations, and deep Afro-House beats.",
        "avatar": "/heroes/ndufo_hero_slide1_retina.jpg",
        "banner": "/headers/header_ndufo_custom.jpg",
        "listeners": "3.4M listeners",
        "followers_count": 142000,
        "subscribers_count": 48500,
        "is_default": True
    },
    {
        "id": "art_khalid",
        "subdomain": "khalid",
        "name": "Khalid Waves",
        "creator_type": "dj",
        "role": "Resident Club & Radio DJ",
        "genre": "Deep-House & Club",
        "bio": "Coastal ambient and deep house maestro crafting sunset anthems, live radio mixes, and club festival sets from Mombasa to Zanzibar.",
        "avatar": "/heroes/ndufo_hero_slide3_retina.jpg",
        "banner": "/headers/header_khalid_custom.jpg",
        "listeners": "1.2M listeners",
        "followers_count": 89000,
        "subscribers_count": 31200,
        "socials": {
            "instagram": "khalidwaves_dj",
            "twitter": "khalidwaves",
            "youtube": "KhalidWavesSets"
        },
        "is_default": True
    },
    {
        "id": "art_aisha",
        "subdomain": "aisha",
        "name": "Aisha Wanjiku",
        "creator_type": "artist",
        "role": "Singer-Songwriter / Afro-Soul",
        "genre": "Afro-fusion",
        "bio": "Soulful Nairobi acoustic melodies blended with traditional Swahili poetry and contemporary Afro-pop rhythms.",
        "avatar": "/heroes/ndufo_hero_slide2_retina.jpg",
        "banner": "/headers/header_aisha_custom.jpg",
        "listeners": "1.8M listeners",
        "followers_count": 94000,
        "subscribers_count": 32000,
        "is_default": True
    },
    {
        "id": "art_brian",
        "subdomain": "brian-omondi",
        "name": "Brian Omondi",
        "creator_type": "producer",
        "role": "Multi-instrumentalist / Producer",
        "genre": "Amapiano",
        "bio": "High-energy Amapiano log drum architect and live sync composition specialist.",
        "avatar": "/uploads/ai_assets/retina_art_9846064_2048x2048.jpg",
        "banner": "/headers/header_brian_custom.jpg",
        "listeners": "950K listeners",
        "followers_count": 62000,
        "subscribers_count": 19000,
        "is_default": True
    },
    {
        "id": "art_kiprono",
        "subdomain": "kiprono",
        "name": "Kiprono Beats",
        "creator_type": "artist",
        "role": "Primary Artist",
        "genre": "Kalenjin Folk-House",
        "bio": "Highland electronic music pioneer synthesizing traditional Kalenjin polyrhythms with cutting-edge 124 BPM deep tech arrangements.",
        "avatar": "/headers/discography_retina_header.jpg",
        "banner": "/headers/header_kiprono_custom.jpg",
        "listeners": "680K listeners",
        "followers_count": 41000,
        "subscribers_count": 14200,
        "is_default": True
    },
    {
        "id": "art_nairobicyber",
        "subdomain": "nairobicyber",
        "name": "Nairobi Cyber Sound",
        "creator_type": "producer",
        "role": "Synthwave & Modular Production Collective",
        "genre": "Electronic",
        "bio": "Underground synth laboratory crafting cinematic 80s analog arpeggios fused with heavy Nairobi 808 sub-bass.",
        "avatar": "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=600&q=80",
        "banner": "/headers/header_nairobicyber_custom.jpg",
        "listeners": "1.1M listeners",
        "followers_count": 58000,
        "subscribers_count": 21000,
        "is_default": True
    },
    {
        "id": "art_intermavenpub",
        "subdomain": "intermavenpub",
        "name": "Intermaven Global Publishing",
        "creator_type": "publisher",
        "role": "Publishing Administrator & Sync Cleared Rep",
        "genre": "Pan-African",
        "bio": "Worldwide synchronization and publishing administration for independent African and diaspora music creators.",
        "avatar": "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=600&q=80",
        "banner": "/headers/header_intermavenpub_custom.jpg",
        "listeners": "4.5M listeners",
        "followers_count": 180000,
        "subscribers_count": 64000,
        "is_default": True
    },
    {
        "id": "art_djksouldier",
        "subdomain": "djksouldier",
        "name": "DJ K-Souldier",
        "creator_type": "dj",
        "role": "Turntablist & Club Resident DJ",
        "genre": "Afro-Tech & Amapiano",
        "bio": "Nairobi's premier Afro-Tech and Amapiano turntablist, known for high-voltage peak-hour sets at The Alchemist, Blankets & Wine, and international club circuits.",
        "avatar": "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&q=80",
        "banner": "/headers/header_djksouldier_custom.jpg",
        "listeners": "1.4M listeners",
        "followers_count": 78000,
        "subscribers_count": 22100,
        "socials": {
            "instagram": "djksouldier_ke",
            "twitter": "djksouldier",
            "youtube": "DJKSouldierLive",
            "soundcloud": "dj-k-souldier"
        },
        "is_default": True
    },
    {
        "id": "art_djzinhlevibes",
        "subdomain": "djzinhlevibes",
        "name": "DJ Zinhle Vibes",
        "creator_type": "dj",
        "role": "Headline Festival & Club DJ",
        "genre": "Afro-House & Deep Tech",
        "bio": "Pan-African festival headline DJ and producer blending soulful South African Afro-House with East African percussion and 24-bit live stems.",
        "avatar": "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=600&q=80",
        "banner": "/headers/header_djzinhlevibes_custom.jpg",
        "listeners": "2.2M listeners",
        "followers_count": 115000,
        "subscribers_count": 41900,
        "socials": {
            "instagram": "djzinhlevibes",
            "twitter": "djzinhlevibes",
            "youtube": "DJZinhleVibesOfficial",
            "soundcloud": "djzinhlevibes"
        },
        "is_default": True
    },
    {
        "id": "art_djmaphoria",
        "subdomain": "djmaphoria",
        "name": "DJ Maphoria",
        "creator_type": "dj",
        "role": "Amapiano Pioneer & Festival DJ",
        "genre": "Amapiano",
        "bio": "Master of the Private School Piano and Soweto log-drum sound, headlining major African and European festival mainstages with 100% cleared mixes.",
        "avatar": "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&q=80",
        "banner": "/headers/header_djmaphoria_custom.jpg",
        "listeners": "2.9M listeners",
        "followers_count": 160000,
        "subscribers_count": 53000,
        "socials": {
            "instagram": "djmaphoria_sa",
            "twitter": "djmaphoria",
            "youtube": "DJMaphoriaSets",
            "soundcloud": "djmaphoria"
        },
        "is_default": True
    },
    {
        "id": "art_selectorkofi",
        "subdomain": "selectorkofi",
        "name": "Selector Kofi",
        "creator_type": "dj",
        "role": "Afrobeats & Highlife Sound System DJ",
        "genre": "Afrobeats & Alté",
        "bio": "Accra and Lagos club selector curating authoritative Afrobeats, Highlife, and Alté sound-system mixes with verified creator royalty splits.",
        "avatar": "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=600&q=80",
        "banner": "/headers/header_selectorkofi_custom.jpg",
        "listeners": "850K listeners",
        "followers_count": 49000,
        "subscribers_count": 16500,
        "socials": {
            "instagram": "selectorkofi",
            "twitter": "selectorkofi",
            "youtube": "SelectorKofiRadio",
            "mixcloud": "selectorkofi"
        },
        "is_default": True
    }
]


def seed_genres_if_empty():
    """Seeds authoritative African and World genres if not present."""
    try:
        existing = db.genres.count_documents({})
        if existing == 0:
            docs = [
                {
                    "name": g,
                    "category": "African & World" if any(k in g.lower() for k in ["afro", "amapiano", "gengetone", "bongo", "highlife", "soukous", "benga", "kizomba", "coupe", "mbalax", "fuji", "juju", "taarab", "gqom"]) else "Global",
                    "created_at": datetime.now(timezone.utc)
                }
                for g in DEFAULT_GENRES
            ]
            db.genres.insert_many(docs)
            logger.info(f"Seeded {len(docs)} default genres.")
    except Exception as e:
        logger.warning(f"Failed to seed genres: {e}")


def seed_artists_if_empty():
    """Ensures authoritative roster creators (including DJs, producers, artists) exist and are up to date."""
    try:
        now = datetime.now(timezone.utc)
        for a in DEFAULT_ARTISTS:
            sub = a.get("subdomain")
            aid = a.get("id")
            db.artists.update_one(
                {"$or": [{"id": aid}, {"subdomain": sub}]},
                {
                    "$set": {**a, "updated_at": now},
                    "$setOnInsert": {"created_at": now}
                },
                upsert=True
            )
        logger.info(f"Synchronized {len(DEFAULT_ARTISTS)} default roster creators in db.artists.")
    except Exception as e:
        logger.warning(f"Failed to synchronize artists: {e}")


# Initialize seeds on module import
seed_genres_if_empty()
seed_artists_if_empty()


def get_default_catalog_tracks(artist_name: str = "Ndufo") -> List[Dict[str, Any]]:
    return [
        {
            "id": 1,
            "isrc": "KE-TM1-26-00042",
            "title": "Nairobi Cyberwave (Master)",
            "artist": artist_name,
            "release": "Neon Safari EP",
            "releaseType": "EP",
            "year": "2026",
            "genre": "Afro-House",
            "duration": "3:45",
            "streams": "3.4M",
            "priceCredits": 50,
            "coverArt": "/uploads/ai_assets/retina_art_1908250_2560x1440.jpg",
            "coverText": "Cyberwave",
            "coverBg": "linear-gradient(135deg, #00f0ff 0%, #ff007f 100%)",
            "audioUrl": "/uploads/audio/pray_tell.wav",
            "fileUrl": "/uploads/audio/pray_tell.wav",
            "status": "valid",
            "isFeatured": True,
            "writers": [{"name": artist_name, "pro": "BMI", "share": 100}],
            "producers": [{"name": artist_name, "role": "Primary Producer"}],
            "publishingSplit": "Writer (50%) / Publisher (50%)",
            "distributionSplit": "Artist (60%) / Producer (25%) / Label (15%)",
            "split": "Artist (60%) / Producer (25%) / Label (15%)",
            "syncCleared": True
        },
        {
            "id": 2,
            "isrc": "KE-TM1-26-00043",
            "title": "Sunset over Rift Valley",
            "artist": artist_name,
            "release": "Singles 2026",
            "releaseType": "Single",
            "year": "2026",
            "genre": "Amapiano",
            "duration": "4:12",
            "streams": "1.8M",
            "priceCredits": 50,
            "coverArt": "/headers/discography_retina_header.jpg",
            "coverText": "Sunset",
            "coverBg": "linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)",
            "audioUrl": "/uploads/audio/enenda.wav",
            "fileUrl": "/uploads/audio/enenda.wav",
            "status": "valid",
            "isFeatured": True,
            "writers": [{"name": artist_name, "pro": "ASCAP", "share": 100}],
            "producers": [{"name": artist_name, "role": "Primary Producer"}],
            "publishingSplit": "Writer (50%) / Publisher (50%)",
            "distributionSplit": "Artist (50%) / Producer (30%) / Label (20%)",
            "split": "Artist (50%) / Producer (30%) / Label (20%)",
            "syncCleared": True
        },
        {
            "id": 3,
            "isrc": "KE-TM1-26-00044",
            "title": "Afro-Synth Cascade",
            "artist": artist_name,
            "release": "Mainstage Dubs",
            "releaseType": "Album",
            "year": "2026",
            "genre": "Deep-House",
            "duration": "3:18",
            "streams": "940K",
            "priceCredits": 40,
            "coverArt": "/uploads/ai_assets/retina_art_9846064_2048x2048.jpg",
            "coverText": "Cascade",
            "coverBg": "linear-gradient(135deg, #10b981 0%, #06b6d4 100%)",
            "audioUrl": "/uploads/audio/haiya.wav",
            "fileUrl": "/uploads/audio/haiya.wav",
            "status": "valid",
            "isFeatured": False,
            "writers": [{"name": artist_name, "pro": "BMI", "share": 100}],
            "producers": [{"name": artist_name, "role": "Primary Producer"}],
            "publishingSplit": "Writer (50%) / Publisher (50%)",
            "distributionSplit": "Artist (50%) / Producer (50%)",
            "split": "Artist (50%) / Producer (50%)",
            "syncCleared": True
        },
        {
            "id": 4,
            "isrc": "KE-TM1-26-00045",
            "title": "Midnight Mara Starlight",
            "artist": artist_name,
            "release": "EP 2025",
            "releaseType": "EP",
            "year": "2025",
            "genre": "Afrobeats",
            "duration": "5:02",
            "streams": "2.1M",
            "priceCredits": 60,
            "coverArt": "/heroes/ndufo_hero_slide2_retina.jpg",
            "coverText": "Mara",
            "coverBg": "linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)",
            "audioUrl": "/uploads/audio/running.wav",
            "fileUrl": "/uploads/audio/running.wav",
            "status": "valid",
            "isFeatured": False,
            "writers": [{"name": artist_name, "pro": "PRS", "share": 100}],
            "producers": [{"name": artist_name, "role": "Primary Producer"}],
            "publishingSplit": "Writer (50%) / Publisher (50%)",
            "distributionSplit": "Artist (50%) / Producer (30%) / Label (20%)",
            "split": "Artist (50%) / Producer (30%) / Label (20%)",
            "syncCleared": True
        }
    ]


class TrackModel(BaseModel):
    id: Optional[Any] = None
    isrc: str
    title: str
    artist: Optional[str] = "Ndufo"
    release: Optional[str] = "Singles"
    releaseType: Optional[str] = "Single"
    year: Optional[str] = "2026"
    genre: Optional[str] = "Afro-House"
    duration: Optional[str] = "3:30"
    streams: Optional[str] = "0"
    priceCredits: Optional[int] = 50
    coverArt: Optional[str] = None
    coverBg: Optional[str] = None
    coverText: Optional[str] = None
    audioUrl: Optional[str] = None
    fileUrl: Optional[str] = None
    status: Optional[str] = "valid"
    isFeatured: Optional[bool] = False
    writers: Optional[List[Dict[str, Any]]] = None
    producers: Optional[List[Dict[str, Any]]] = None
    publishingSplit: Optional[str] = None
    distributionSplit: Optional[str] = None
    split: Optional[str] = None
    syncCleared: Optional[bool] = True
    consumptionType: Optional[str] = "both"  # "stream_only" | "download_only" | "both"
    streamPriceCredits: Optional[int] = 50
    downloadPriceCredits: Optional[int] = 150


class WizardIngestPayload(BaseModel):
    subdomain: Optional[str] = "ndufo"
    project: Optional[Dict[str, Any]] = None
    release: Optional[Dict[str, Any]] = None
    tracks: List[Dict[str, Any]] = Field(default_factory=list)
    globalRights: Optional[Dict[str, Any]] = None


DEFAULT_ALBUMS = [
    {
        "id": 401,
        "title": "Nairobi Cyberwave (Deluxe LP)",
        "year": "2026",
        "type": "Album",
        "genre": "Afro-House",
        "tracksCount": 12,
        "cover": "/uploads/ai_assets/retina_art_1908250_2560x1440.jpg",
        "streams": "3.4M",
        "isrc": "KE-TM1-26-00042",
        "priceCredits": 50,
        "artist": "Ndufo"
    },
    {
        "id": 402,
        "title": "Rift Valley Soundscapes",
        "year": "2026",
        "type": "Album",
        "genre": "Amapiano",
        "tracksCount": 10,
        "cover": "/headers/discography_retina_header.jpg",
        "streams": "1.8M",
        "isrc": "KE-TM1-26-00043",
        "priceCredits": 50,
        "artist": "Ndufo"
    },
    {
        "id": 403,
        "title": "Afro-Synth Cascade",
        "year": "2025",
        "type": "Single",
        "genre": "Deep-House",
        "tracksCount": 2,
        "cover": "/uploads/ai_assets/retina_art_9846064_2048x2048.jpg",
        "streams": "940K",
        "isrc": "KE-TM1-26-00044",
        "priceCredits": 40,
        "artist": "Ndufo"
    },
    {
        "id": 404,
        "title": "Midnight Mara Starlight",
        "year": "2025",
        "type": "EP",
        "genre": "Afrobeats",
        "tracksCount": 5,
        "cover": "/heroes/ndufo_hero_slide2_retina.jpg",
        "streams": "2.1M",
        "isrc": "KE-TM1-26-00045",
        "priceCredits": 45,
        "artist": "Ndufo"
    }
]


def build_creator_albums(subdomain: str, tracks: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """Builds a unified list of albums from db.releases and tracks for a creator."""
    clean = subdomain.lower().strip().replace(" ", "")
    if not tracks:
        try:
            cat_doc = db.catalog_tracks.find_one({"subdomain": clean})
            tracks = cat_doc.get("tracks", []) if cat_doc else []
        except Exception:
            tracks = []
    albums_map = {}

    # 1. Fetch from db.releases (e.g. newly ingested albums like 'Carbon Dating Pt 1')
    try:
        releases_cursor = db.releases.find({"subdomain": clean}).sort("created_at", -1)
        for r in releases_cursor:
            title = r.get("title")
            if not title:
                continue
            key = title.lower().strip()
            if key in albums_map:
                continue
            matching = [t for t in tracks if (t.get("release") or "").lower().strip() == key]
            track_count = r.get("trackCount") or len(matching) or (len(r.get("isrcs", [])) if r.get("isrcs") else 1)
            cover = r.get("coverArt") or (matching[0].get("coverArt") if matching else None) or f"https://picsum.photos/seed/{abs(hash(title))}/400"
            first_isrc = (r.get("isrcs") or [matching[0].get("isrc") if matching else "KE-TM1-26-00001"])[0]

            rel_is_explicit = bool(r.get("isExplicit")) or (r.get("contentAdvisory") or "").lower() == "explicit" or any(bool(tr.get("isExplicit")) or (tr.get("contentAdvisory") or "").lower() == "explicit" for tr in matching)
            albums_map[key] = {
                "id": str(r.get("_id")) if "_id" in r else f"rel-{abs(hash(title))}",
                "title": title,
                "year": str(r.get("year") or datetime.now().year),
                "type": r.get("type") or "Album",
                "genre": r.get("genre") or (matching[0].get("genre") if matching else "Afro-House"),
                "tracksCount": track_count,
                "cover": cover,
                "streams": r.get("streams") or "Master Audio",
                "isrc": first_isrc,
                "isrcs": r.get("isrcs") or [t.get("isrc") for t in matching if t.get("isrc")],
                "tracks": matching,
                "priceCredits": int(r.get("priceCredits") or 50),
                "artist": r.get("artist") or clean.capitalize(),
                "contentAdvisory": "Explicit" if rel_is_explicit else (r.get("contentAdvisory") or "Clean"),
                "isExplicit": rel_is_explicit
            }
    except Exception as e:
        logger.warning(f"Error fetching releases in build_creator_albums: {e}")

    # 2. Derive from tracks if not in db.releases
    for t in tracks:
        rel_title = (t.get("release") or "").strip()
        if not rel_title or rel_title.lower() in ("singles", "single", "unknown", "untitled"):
            continue
        key = rel_title.lower()
        if key not in albums_map:
            matching = [tr for tr in tracks if (tr.get("release") or "").lower().strip() == key]
            cover = t.get("coverArt") or get_authoritative_cover(rel_title)
            rel_is_explicit = any(bool(tr.get("isExplicit")) or (tr.get("contentAdvisory") or "").lower() == "explicit" for tr in matching)
            albums_map[key] = {
                "id": f"trk-rel-{abs(hash(rel_title))}",
                "title": rel_title,
                "year": str(t.get("year") or datetime.now().year),
                "type": t.get("releaseType") or ("Album" if len(matching) >= 8 else ("EP" if len(matching) >= 3 else "Single")),
                "genre": t.get("genre") or "Afro-House",
                "tracksCount": len(matching),
                "cover": cover,
                "streams": t.get("streams") or "100K",
                "isrc": t.get("isrc") or "KE-TM1-26-00001",
                "isrcs": [tr.get("isrc") for tr in matching if tr.get("isrc")],
                "tracks": matching,
                "priceCredits": int(t.get("priceCredits") or 50),
                "artist": t.get("artist") or clean.capitalize(),
                "contentAdvisory": "Explicit" if rel_is_explicit else (t.get("contentAdvisory") or "Clean"),
                "isExplicit": rel_is_explicit
            }

    # 3. Append default canonical albums if not colliding
    for def_alb in DEFAULT_ALBUMS:
        key = def_alb["title"].lower().strip()
        if key not in albums_map:
            albums_map[key] = dict(def_alb)

    return list(albums_map.values())


def _normalize_catalog_track_media(t: Dict[str, Any]) -> None:
    """Normalizes hardcoded localhost upload URLs and computes audioAvailable."""
    for field in ("audioUrl", "fileUrl", "audio_url", "file_url"):
        val = t.get(field)
        if isinstance(val, str) and val.strip():
            trimmed = val.strip()
            for host in ("http://localhost:8001", "http://127.0.0.1:8001", "http://localhost:8002", "http://127.0.0.1:8002"):
                if trimmed.startswith(host):
                    trimmed = trimmed[len(host):]
                    break
            if trimmed.startswith("/uploads/"):
                trimmed = f"/api{trimmed}"
            t[field] = trimmed

    if not t.get("audioUrl") and not t.get("fileUrl"):
        ident = t.get("isrc") or t.get("id") or t.get("title")
        t["audioUrl"] = f"/api/stream/track/{ident}"
        t["fileUrl"] = t["audioUrl"]


def _sync_tracks_to_all_collections(subdomain: str, tracks: List[Dict[str, Any]]):
    """Synchronizes track catalog and derived albums to db.catalog_tracks, db.epks, and db.cms_layouts."""
    clean = subdomain.lower().strip().replace(" ", "")
    layout_id = f"epk_{clean}"
    now = datetime.now(timezone.utc)

    # Ensure every single track has a normalized streaming endpoint
    for t in tracks:
        _normalize_catalog_track_media(t)

    albums = build_creator_albums(clean, tracks)

    # 1. Update/Upsert in db.catalog_tracks
    db.catalog_tracks.update_one(
        {"subdomain": clean},
        {"$set": {"subdomain": clean, "tracks": tracks, "albums": albums, "updated_at": now}},
        upsert=True
    )

    # 2. Update in db.epks
    db.epks.update_one(
        {"subdomain": clean},
        {"$set": {"tracks": tracks, "albums": albums, "updated_at": now}},
        upsert=True
    )

    # 3. Update in db.cms_layouts
    db.cms_layouts.update_one(
        {"layout_id": layout_id},
        {"$set": {"data.tracks": tracks, "data.albums": albums, "updated_at": now}},
        upsert=True
    )


@router.get("/tracks", response_model=Dict[str, Any])
def get_catalog_tracks(
    subdomain: str = Query("ndufo"),
    all: bool = Query(False),
    scope: str = Query("public"),
    page: int = Query(1, ge=1),
    limit: int = Query(500, ge=1, le=2000),
    current_user: Optional[dict] = Depends(get_optional_user)
):
    """Retrieve catalog tracks for an artist, or full/scoped catalogue when all=True."""
    clean_sub = subdomain if isinstance(subdomain, str) else getattr(subdomain, "default", "ndufo")
    is_all = all if isinstance(all, bool) else (str(all).lower() in ("true", "1") if isinstance(all, str) else getattr(all, "default", False))
    page_num = page if isinstance(page, int) and not isinstance(page, bool) else getattr(page, "default", 1)
    limit_num = limit if isinstance(limit, int) and not isinstance(limit, bool) else getattr(limit, "default", 100)
    if not isinstance(page_num, int):
        page_num = 1
    if not isinstance(limit_num, int):
        limit_num = 100

    acct_scope = _get_catalog_account_scope(current_user) if (scope == "workspace" and current_user) else None
    sub_filter = {"subdomain": {"$in": acct_scope["subdomains"]}} if (acct_scope is not None and acct_scope["subdomains"]) else ({"_id": None} if acct_scope is not None else {})

    if is_all or clean_sub == "all":
        all_tracks = []
        seen_isrcs = set()

        # 1. Pull from db.catalog_tracks
        for doc in db.catalog_tracks.find(sub_filter):
            for t in doc.get("tracks", []):
                cover = t.get("coverArt") or t.get("cover")
                if not cover or "picsum.photos" in cover:
                    t["coverArt"] = get_authoritative_cover(t.get("title") or t.get("isrc") or "")
                    t["cover"] = t["coverArt"]
                _normalize_catalog_track_media(t)
                isrc = t.get("isrc")
                if isrc and isrc not in seen_isrcs:
                    seen_isrcs.add(isrc)
                    all_tracks.append(t)
                elif not isrc:
                    all_tracks.append(t)

        # 2. Pull from db.epks for any creators not in catalog_tracks
        for epk in db.epks.find(sub_filter):
            for t in epk.get("tracks", []):
                if not t.get("audioUrl") and not t.get("fileUrl"):
                    ident = t.get("isrc") or t.get("id") or t.get("title")
                    t["audioUrl"] = f"/api/stream/track/{ident}"
                    t["fileUrl"] = t["audioUrl"]
                isrc = t.get("isrc")
                if isrc and isrc not in seen_isrcs:
                    seen_isrcs.add(isrc)
                    all_tracks.append(t)
                elif not isrc:
                    all_tracks.append(t)

        # 3. Pull from db.cms_layouts
        cms_filter = {"layout_id": {"$in": [f"epk_{s}" for s in acct_scope["subdomains"]]}} if (acct_scope is not None and acct_scope["subdomains"]) else ({"_id": None} if acct_scope is not None else {})
        for cms in db.cms_layouts.find(cms_filter):
            tracks = (cms.get("data") or {}).get("tracks", [])
            for t in tracks:
                if not t.get("audioUrl") and not t.get("fileUrl"):
                    ident = t.get("isrc") or t.get("id") or t.get("title")
                    t["audioUrl"] = f"/api/stream/track/{ident}"
                    t["fileUrl"] = t["audioUrl"]
                isrc = t.get("isrc")
                if isrc and isrc not in seen_isrcs:
                    seen_isrcs.add(isrc)
                    all_tracks.append(t)

        # 4. Pull online DJ Mixes from db.dj_mixes (admin sees all; workspace sees user's mixes)
        mix_filter: Dict[str, Any] = {}
        if acct_scope is not None:
            or_m = []
            if acct_scope.get("user_ids"):
                or_m.append({"user_id": {"$in": acct_scope["user_ids"]}})
            if acct_scope.get("subdomains"):
                or_m.append({"dj_name": {"$in": [s.capitalize() for s in acct_scope["subdomains"]]}})
            mix_filter = {"$or": or_m} if or_m else {"_id": None}

        for m in db.dj_mixes.find(mix_filter).sort("created_at", -1):
            mix_id = str(m.get("_id"))
            mix_isrc = m.get("isrc") or f"DJMIX-{mix_id[-6:].upper()}"
            if mix_isrc in seen_isrcs:
                continue
            seen_isrcs.add(mix_isrc)
            dur_s = int(m.get("duration_seconds") or 0)
            dur_fmt = f"{dur_s // 60}:{dur_s % 60:02d}" if dur_s else "60:00"
            price_usd = float(m.get("commercial_price") or 4.99)
            price_credits = int(round(price_usd * 100))
            sale_locked = bool(m.get("sale_locked"))
            raw_mix_art = m.get("artwork_url") or m.get("coverArt") or m.get("cover") or m.get("cover_url") or ""
            resolved_mix_art = raw_mix_art or get_authoritative_cover(m.get("title") or mix_id)
            mix_entry = {
                "id": mix_id,
                "mix_id": mix_id,
                "is_dj_mix": True,
                "isrc": mix_isrc,
                "title": m.get("title") or "Untitled DJ Mix",
                "artist": m.get("dj_name") or "DJ",
                "release": m.get("title") or "DJ Mix",
                "releaseType": "DJ Mix",
                "year": str((m.get("created_at") or datetime.now(timezone.utc)).year) if isinstance(m.get("created_at"), datetime) else str(datetime.now(timezone.utc).year),
                "genre": m.get("genre") or "Afro House",
                "duration": dur_fmt,
                "streams": str(m.get("play_count") or 0),
                "priceCredits": price_credits,
                "priceUsd": round(price_usd, 2),
                "artwork_url": resolved_mix_art,
                "cover": resolved_mix_art,
                "coverArt": resolved_mix_art,
                "audioUrl": m.get("audio_url") or f"/api/dj-mixes/{mix_id}/stream",
                "fileUrl": m.get("audio_url") or f"/api/dj-mixes/{mix_id}/stream",
                "split": f"DJ ({m.get('dj_split_percentage', 40)}%) / IP Owners ({m.get('track_owners_split_percentage', 50)}%) / Platform ({m.get('platform_fee_percentage', 10)}%)",
                "commercial_status": "free_until_cleared" if sale_locked else "commercial",
                "is_commercial": not sale_locked,
                "sale_locked": sale_locked,
                "tracklist": m.get("tracklist") or [],
                "status": "valid",
            }
            _normalize_catalog_track_media(mix_entry)
            all_tracks.append(mix_entry)

        if not all_tracks and acct_scope is None:
            # Seed from default artists if empty
            for artist in DEFAULT_ARTISTS:
                for t in get_default_catalog_tracks(artist["name"]):
                    if not t.get("audioUrl") and not t.get("fileUrl"):
                        ident = t.get("isrc") or t.get("id") or t.get("title")
                        t["audioUrl"] = f"/api/stream/track/{ident}"
                        t["fileUrl"] = t["audioUrl"]
                    if t.get("isrc") not in seen_isrcs:
                        seen_isrcs.add(t.get("isrc"))
                        all_tracks.append(t)

        total_count = len(all_tracks)
        # Apply pagination if limit < total_count
        start = (page_num - 1) * limit_num
        end = start + limit_num
        paginated = all_tracks[start:end] if limit_num else all_tracks

        return {
            "subdomain": "all",
            "count": total_count,
            "page": page_num,
            "limit": limit_num,
            "totalPages": max(1, (total_count + limit_num - 1) // limit_num),
            "tracks": paginated
        }

    clean = clean_sub.lower().strip().replace(" ", "")

    # Check dedicated catalog_tracks collection
    def _with_subdomain_mixes(base_tracks: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        out = list(base_tracks)
        seen = {t.get("isrc") for t in out if t.get("isrc")}
        dj_regex = {"$regex": f"^{re.escape(clean)}", "$options": "i"}
        for m in db.dj_mixes.find({"$or": [{"subdomain": clean}, {"dj_name": dj_regex}]}).sort("created_at", -1):
            mix_id = str(m.get("_id"))
            mix_isrc = m.get("isrc") or f"DJMIX-{mix_id[-6:].upper()}"
            if mix_isrc in seen:
                continue
            seen.add(mix_isrc)
            dur_s = int(m.get("duration_seconds") or 0)
            dur_fmt = f"{dur_s // 60}:{dur_s % 60:02d}" if dur_s else "60:00"
            price_usd = float(m.get("commercial_price") or 4.99)
            sale_locked = bool(m.get("sale_locked"))
            out.append({
                "id": mix_id,
                "mix_id": mix_id,
                "is_dj_mix": True,
                "isrc": mix_isrc,
                "title": m.get("title") or "Untitled DJ Mix",
                "artist": m.get("dj_name") or clean.capitalize(),
                "release": m.get("title") or "DJ Mix",
                "releaseType": "DJ Mix",
                "year": str((m.get("created_at") or datetime.now(timezone.utc)).year) if isinstance(m.get("created_at"), datetime) else str(datetime.now(timezone.utc).year),
                "genre": m.get("genre") or "Afro House",
                "duration": dur_fmt,
                "streams": str(m.get("play_count") or 0),
                "priceCredits": int(round(price_usd * 100)),
                "priceUsd": round(price_usd, 2),
                "coverArt": m.get("artwork_url") or get_authoritative_cover(m.get("title") or mix_id),
                "audioUrl": m.get("audio_url") or f"/api/dj-mixes/{mix_id}/stream",
                "fileUrl": m.get("audio_url") or f"/api/dj-mixes/{mix_id}/stream",
                "split": f"DJ ({m.get('dj_split_percentage', 40)}%) / IP Owners ({m.get('track_owners_split_percentage', 50)}%) / Platform ({m.get('platform_fee_percentage', 10)}%)",
                "commercial_status": "free_until_cleared" if sale_locked else "commercial",
                "is_commercial": not sale_locked,
                "sale_locked": sale_locked,
                "tracklist": m.get("tracklist") or [],
                "status": "valid",
            })
        return out

    doc = db.catalog_tracks.find_one({"subdomain": clean})
    if doc and doc.get("tracks") and len(doc["tracks"]) > 0:
        for t in doc["tracks"]:
            cover = t.get("coverArt") or t.get("cover")
            if not cover or "picsum.photos" in cover:
                t["coverArt"] = get_authoritative_cover(t.get("title") or t.get("isrc") or "")
                t["cover"] = t["coverArt"]
            _normalize_catalog_track_media(t)
        if not doc.get("albums") or len(doc.get("albums")) == 0:
            _sync_tracks_to_all_collections(clean, doc["tracks"])
        combined = _with_subdomain_mixes(doc["tracks"])
        return {"subdomain": clean, "count": len(combined), "tracks": combined}

    # Fallback to db.epks
    epk_doc = db.epks.find_one({"subdomain": clean})
    if epk_doc and epk_doc.get("tracks") and len(epk_doc["tracks"]) > 0:
        tracks = epk_doc["tracks"]
        _sync_tracks_to_all_collections(clean, tracks)
        return {"subdomain": clean, "count": len(tracks), "tracks": tracks}

    # Fallback to db.cms_layouts
    cms_doc = db.cms_layouts.find_one({"layout_id": f"epk_{clean}"})
    if cms_doc and (cms_doc.get("data") or {}).get("tracks"):
        tracks = cms_doc["data"]["tracks"]
        _sync_tracks_to_all_collections(clean, tracks)
        return {"subdomain": clean, "count": len(tracks), "tracks": tracks}

    # Fallback to default canonical tracks
    artist_name = (epk_doc.get("artist_name") if epk_doc else None) or clean.capitalize()
    default_tracks = get_default_catalog_tracks(artist_name)
    _sync_tracks_to_all_collections(clean, default_tracks)
    return {"subdomain": clean, "count": len(default_tracks), "tracks": default_tracks}


@router.get("/albums", response_model=Dict[str, Any])
def get_catalog_albums(subdomain: str = Query("ndufo")):
    """Retrieve full album discography collection for an artist."""
    clean = subdomain.lower().strip().replace(" ", "")
    tracks_res = get_catalog_tracks(subdomain=clean)
    tracks = tracks_res.get("tracks", [])
    albums = build_creator_albums(clean, tracks)
    for alb in albums:
        cover = alb.get("cover") or alb.get("coverArt")
        if not cover or "picsum.photos" in cover:
            alb["cover"] = get_authoritative_cover(alb.get("title") or "")
            alb["coverArt"] = alb["cover"]
    return {
        "subdomain": clean,
        "count": len(albums),
        "albums": albums
    }


@router.get("/pricing-recommendation", response_model=Dict[str, Any])
def get_catalog_pricing_recommendation(
    release_type: str = Query("Single"),
    track_count: int = Query(1),
    duration_seconds: int = Query(210),
):
    """Advisory pricing recommendation for creators and DJs (creators always set their own final price)."""
    rt = (release_type or "Single").lower()
    if "mix" in rt:
        rec_usd = 4.99
    elif "album" in rt:
        rec_usd = max(4.99, round(min(14.99, max(5, track_count) * 0.50 - 0.01), 2))
    elif "ep" in rt:
        rec_usd = 2.49
    elif "extended" in rt or "club" in rt or duration_seconds > 360:
        rec_usd = 0.99
    else:
        rec_usd = 0.50
    rec_credits = int(round(rec_usd * 100))
    rental_hourly_credits = max(10, int(round(rec_credits * 0.15)))
    rental_daily_credits = max(20, int(round(rec_credits * 0.40)))
    rental_weekly_credits = max(50, int(round(rec_credits * 0.70)))
    return {
        "release_type": release_type,
        "recommended_price_usd": rec_usd,
        "recommended_price_credits": rec_credits,
        "recommended_rental_hourly_credits": rental_hourly_credits,
        "recommended_rental_hourly_usd": round(rental_hourly_credits / 100.0, 2),
        "recommended_rental_daily_credits": rental_daily_credits,
        "recommended_rental_daily_usd": round(rental_daily_credits / 100.0, 2),
        "recommended_rental_weekly_credits": rental_weekly_credits,
        "recommended_rental_weekly_usd": round(rental_weekly_credits / 100.0, 2),
        "min_price_usd": 0.10,
        "min_price_credits": 10,
        "max_price_usd": 100.00,
        "max_price_credits": 10000,
        "credits_per_usd": 100,
    }


def _assert_catalog_subdomain_ownership(clean_sub: str, current_user: Optional[dict]) -> None:
    """Ensure the authenticated user owns this subdomain or manages it via affiliate/label roster (or is admin)."""
    if not current_user:
        raise HTTPException(status_code=401, detail="Authentication required.")
    scope = _get_catalog_account_scope(current_user)
    if scope is None:
        return  # Admin unrestricted
    if clean_sub in scope["subdomains"]:
        return
    epk_doc = db.epks.find_one({"subdomain": clean_sub})
    if epk_doc:
        if str(epk_doc.get("user_id") or "") in scope["user_ids"] or (epk_doc.get("owner_email") or "").lower() in scope["emails"]:
            return
    art_doc = db.artists.find_one({"subdomain": clean_sub})
    if art_doc:
        if str(art_doc.get("owner_id") or "") in scope["user_ids"] or (art_doc.get("owner_email") or "").lower() in scope["emails"]:
            return
    # Allow creating a brand-new subdomain only if not already owned by someone else
    cat_doc = db.catalog_tracks.find_one({"subdomain": clean_sub})
    if not epk_doc and not art_doc and not cat_doc:
        return
    raise HTTPException(status_code=403, detail="Access denied: you cannot add, edit, or delete another user's catalog or IP.")


def _collect_attributed_owners(track_obj: Dict[str, Any]) -> List[Dict[str, Any]]:
    """Collect normalized attributed creators across writers, performers, and composers."""
    collected: List[Dict[str, Any]] = []
    seen = set()
    category_map = [
        ("writers", "Writer"),
        ("performers", "Performer"),
        ("composers", "Composer"),
        ("producers", "Producer"),
        ("attributed_owners", "IP Owner"),
    ]
    for key, default_role in category_map:
        for entry in (track_obj.get(key) or []):
            if not isinstance(entry, dict):
                continue
            name = (entry.get("name") or "").strip()
            email = (entry.get("email") or "").strip().lower()
            phone = (entry.get("phone") or "").strip()
            pct = entry.get("ownership_pct") if entry.get("ownership_pct") is not None else entry.get("share", 0)
            try:
                pct_val = float(pct or 0)
            except (TypeError, ValueError):
                pct_val = 0.0
            if not name and not email:
                continue
            dedupe_key = (email or name.lower(), entry.get("role") or default_role)
            if dedupe_key in seen:
                continue
            seen.add(dedupe_key)
            collected.append({
                "name": name or email,
                "email": email,
                "phone": phone,
                "role": entry.get("role") or default_role,
                "category": key,
                "ownership_pct": pct_val,
                "pro": entry.get("pro", ""),
                "annexes": entry.get("annexes") or [],
            })
    return collected


def _process_track_ip_attribution_and_contracts(
    track_obj: Dict[str, Any],
    release_title: str,
    primary_artist: str,
    subdomain: str,
    current_user: Optional[dict],
) -> List[Dict[str, Any]]:
    """Create online IP attribution contracts and dispatch invitation emails to external owners.

    Tracks with external attributed owners start as `free_until_cleared` (`sale_locked=True`,
    `is_commercial=False`) until every attributed owner reviews, negotiates if needed, and
    signs online. Solo 100% self-owned tracks are immediately `commercial`.
    """
    attributed = _collect_attributed_owners(track_obj)
    track_obj["attributed_owners"] = attributed
    main_annexes = list(track_obj.get("mainUserAnnexes") or track_obj.get("annexes") or [])
    uploader_email = (current_user.get("email") or "").strip().lower() if current_user else ""
    uploader_id = str(current_user.get("_id")) if current_user and current_user.get("_id") else f"sub_{subdomain}"

    external_owners = [
        o for o in attributed
        if o.get("email") and "@" in o["email"] and o["email"] != uploader_email
    ]

    if not external_owners:
        track_obj["commercial_status"] = "commercial"
        track_obj["is_commercial"] = True
        track_obj["sale_locked"] = False
        track_obj["clearance_status"] = "self_owned"
        return []

    track_obj["commercial_status"] = "free_until_cleared"
    track_obj["is_commercial"] = False
    track_obj["sale_locked"] = True
    track_obj["clearance_status"] = "clearance_pending"

    now = datetime.now(timezone.utc)
    dispatched: List[Dict[str, Any]] = []
    isrc = track_obj.get("isrc") or str(track_obj.get("id") or "")
    track_title = track_obj.get("title") or "Master Track"

    for owner in external_owners:
        owner_email = owner["email"]
        owner_name = owner["name"] or owner_email
        owner_role = owner["role"]
        ownership_pct = owner["ownership_pct"]
        owner_annexes = list(owner.get("annexes") or [])
        combined_annexes = main_annexes + owner_annexes

        # Avoid duplicate active contracts for the same track + email
        existing = db.contracts.find_one({
            "kind": "ip_attribution_clearance",
            "track_isrc": isrc,
            "invitees.email": owner_email,
            "status": {"$ne": "cancelled"},
        })
        if existing:
            share_token = existing.get("share_token") or secrets.token_urlsafe(24)
            contract_id_str = str(existing["_id"])
        else:
            c_title, c_clauses = build_contract("ip_attribution_clearance", {
                "track_title": track_title,
                "release_title": release_title,
                "primary_artist": primary_artist,
                "owner_name": owner_name,
                "owner_role": owner_role,
                "ownership_pct": ownership_pct,
                "annex_count": len(combined_annexes),
            })
            share_token = secrets.token_urlsafe(24)
            contract_doc = {
                "owner_id": uploader_id,
                "kind": "ip_attribution_clearance",
                "linked_deal_id": isrc,
                "track_isrc": isrc,
                "subdomain": subdomain,
                "title": c_title,
                "status": "negotiating",
                "clauses": c_clauses,
                "annexes": combined_annexes,
                "invitees": [{
                    "email": owner_email,
                    "name": owner_name,
                    "phone": owner.get("phone", ""),
                    "role": owner_role,
                    "ownership_pct": ownership_pct,
                    "channel": "email",
                    "invited_at": now,
                    "signed_at": None,
                }],
                "owner_signed_at": now,
                "share_token": share_token,
                "created_at": now,
                "updated_at": now,
            }
            ins = db.contracts.insert_one(contract_doc)
            contract_id_str = str(ins.inserted_id)

        sign_url = f"{PUBLIC_APP_URL}/?contract_token={share_token}"
        subject = f"TuneMavens IP Attribution & Contract Offer: {track_title} ({ownership_pct}% {owner_role})"
        html_body = (
            f"<h2 style='margin:0 0 12px 0;color:#f8fafc;'>IP Attribution &amp; Commercial Offer</h2>"
            f"<p style='color:#cbd5e1;'>Hi {owner_name},</p>"
            f"<p style='color:#cbd5e1;'><strong>{primary_artist}</strong> has credited you as <strong>{owner_role}</strong> "
            f"with <strong>{ownership_pct}% ownership</strong> on the track <strong>{track_title}</strong> "
            f"(Release: {release_title}, ISRC: <code>{isrc}</code>).</p>"
            f"<p style='color:#cbd5e1;'>Supporting annexes on record: <strong>{len(combined_annexes)}</strong> file(s).</p>"
            f"<p style='color:#cbd5e1;'>Per TuneMavens IP protocol, this track remains <strong>free / non-commercial</strong> "
            f"until all attributed IP owners review, negotiate if needed, and digitally sign the agreement online. "
            f"Once signed by all parties, the track immediately unlocks as <strong>Commercial</strong>.</p>"
            f"<p style='margin:20px 0;'><a href='{sign_url}' style='background:#00f0ff;color:#020617;"
            f"padding:12px 22px;border-radius:6px;text-decoration:none;font-weight:700;'>"
            f"Review Offer, Negotiate &amp; Sign Online</a></p>"
            f"<p style='color:#94a3b8;font-size:12px;'>Direct link: {sign_url}</p>"
        )
        delivery_status = send_email(
            to=owner_email,
            subject=subject,
            html=html_body,
            text=f"{primary_artist} credited you ({ownership_pct}% {owner_role}) on {track_title}. Review & sign: {sign_url}",
            event_type="ip_attribution_invitation",
            role="creator",
            recipient_name=owner_name,
            metadata={"track_isrc": isrc, "contract_id": contract_id_str, "ownership_pct": ownership_pct},
        )
        dispatched.append({
            "email": owner_email,
            "name": owner_name,
            "role": owner_role,
            "ownership_pct": ownership_pct,
            "contract_id": contract_id_str,
            "share_token": share_token,
            "delivery_status": delivery_status,
        })

        # In-app notification if recipient has a TuneMavens account
        try:
            rec_user = db.users.find_one({"email": owner_email})
            if rec_user:
                db.user_inbox.insert_one({
                    "user_id": str(rec_user["_id"]),
                    "type": "ip_attribution_invitation",
                    "title": f"IP Credit Offer: {track_title} ({ownership_pct}%)",
                    "body": f"{primary_artist} attributed {ownership_pct}% ({owner_role}) to you. Review & sign online to unlock commercial status.",
                    "action_url": f"/?contract_token={share_token}",
                    "read": False,
                    "created_at": now,
                })
        except Exception:
            pass

    return dispatched


@router.post("/tracks", response_model=Dict[str, Any])
def add_catalog_track(payload: Dict[str, Any], subdomain: str = Query("ndufo"), current_user: Optional[dict] = Depends(get_optional_user)):
    """Add or append single or multiple tracks into the catalog."""
    clean = subdomain.lower().strip().replace(" ", "")
    _assert_catalog_subdomain_ownership(clean, current_user)
    existing_res = get_catalog_tracks(subdomain=clean)
    existing_tracks = existing_res.get("tracks", [])

    new_items = payload.get("tracks", [payload] if "isrc" in payload or "title" in payload else [])
    if not new_items:
        raise HTTPException(status_code=400, detail="No track data provided.")

    merged_tracks = list(existing_tracks)
    existing_isrcs = {t.get("isrc") for t in existing_tracks if t.get("isrc")}
    dispatched_invitations: List[Dict[str, Any]] = []

    for item in new_items:
        isrc = item.get("isrc") or f"KE-TM1-26-{45700 + len(merged_tracks)}"
        item["isrc"] = isrc
        item["status"] = item.get("status", "valid")
        if not item.get("artist") and current_user:
            item["artist"] = (
                current_user.get("artist_name")
                or current_user.get("display_name")
                or current_user.get("name")
                or clean.capitalize()
            )
        if not item.get("coverArt"):
            item["coverArt"] = get_authoritative_cover(item.get("title", "track"))
        rel_type = (item.get("releaseType") or "Single").lower()
        rec_credits = 499 if "mix" in rel_type else (500 if "album" in rel_type else 50)
        custom_credits = item.get("priceCredits")
        if custom_credits is None and item.get("priceUsd") is not None:
            custom_credits = int(round(float(item["priceUsd"]) * 100))
        final_credits = max(10, int(custom_credits if custom_credits is not None else rec_credits))
        item["priceCredits"] = final_credits
        item["priceUsd"] = round(final_credits / 100.0, 2)
        item["recommendedPriceCredits"] = rec_credits
        item["recommendedPriceUsd"] = round(rec_credits / 100.0, 2)

        dispatched_invitations.extend(
            _process_track_ip_attribution_and_contracts(
                item,
                item.get("release") or item.get("title") or "Single",
                item.get("artist") or clean.capitalize(),
                clean,
                current_user,
            )
        )

        # Replace if ISRC exists, otherwise prepend
        if isrc in existing_isrcs:
            merged_tracks = [item if t.get("isrc") == isrc else t for t in merged_tracks]
        else:
            merged_tracks.insert(0, item)
            existing_isrcs.add(isrc)

    _sync_tracks_to_all_collections(clean, merged_tracks)
    logger.info(f"Updated catalogue for {clean}: total {len(merged_tracks)} tracks.")
    return {
        "status": "success",
        "subdomain": clean,
        "count": len(merged_tracks),
        "tracks": merged_tracks,
        "dispatchedInvitations": dispatched_invitations,
        "message": f"Successfully ingested {len(new_items)} track(s) into catalogue."
    }


@router.post("/wizard-ingest", response_model=Dict[str, Any])
def wizard_ingest_release(payload: WizardIngestPayload, current_user: Optional[dict] = Depends(get_optional_user)):
    """Complete multi-step wizard ingestion: Project/Album + Audio Tracks + Writers/Performers/Composers + Annexes + Contracts."""
    clean = (payload.subdomain or "ndufo").lower().strip().replace(" ", "")
    _assert_catalog_subdomain_ownership(clean, current_user)
    project = payload.project or payload.release or {}
    tracks_input = payload.tracks

    if not tracks_input:
        raise HTTPException(status_code=400, detail="Wizard payload must contain at least one track.")

    existing_res = get_catalog_tracks(subdomain=clean)
    merged_tracks = list(existing_res.get("tracks", []))
    existing_isrcs = {t.get("isrc") for t in merged_tracks if t.get("isrc")}

    album_title = project.get("title") or "New Release"
    album_type = project.get("type") or "Album"
    album_genre = project.get("genre") or "Afro-House"
    album_year = project.get("year") or str(datetime.now().year)
    album_cover = project.get("coverArt") or get_authoritative_cover(album_title)
    user_display = (
        (current_user.get("artist_name") or current_user.get("display_name") or current_user.get("name"))
        if current_user else None
    )
    album_artist = project.get("primaryArtist") or project.get("artist") or user_display or clean.capitalize()

    global_rights = payload.globalRights or {}
    dispatched_invitations: List[Dict[str, Any]] = []
    ingested_tracks = []
    for idx, t in enumerate(tracks_input):
        isrc = t.get("isrc") or f"KE-TM1-26-{45800 + len(merged_tracks) + idx}"
        title = t.get("title") or f"Track #{idx + 1}"
        track_artist = t.get("artist") or album_artist
        writers = t.get("writers") or global_rights.get("writers") or [{"name": track_artist, "pro": "BMI", "share": 100}]
        performers = t.get("performers") or global_rights.get("performers") or []
        composers = t.get("composers") or global_rights.get("composers") or []
        producers = t.get("producers") or global_rights.get("producers") or [{"name": track_artist, "role": "Primary Producer"}]
        main_annexes = t.get("mainUserAnnexes") or global_rights.get("mainUserAnnexes") or t.get("annexes") or []

        track_obj = {
            "id": t.get("id") or int(datetime.now().timestamp() * 1000) + idx,
            "isrc": isrc,
            "title": title,
            "artist": track_artist,
            "release": album_title,
            "releaseType": album_type,
            "year": album_year,
            "genre": t.get("genre") or album_genre,
            "duration": t.get("duration") or "3:30",
            "streams": t.get("streams") or "0",
            "priceCredits": max(10, int(t.get("priceCredits") or (round(float(t["priceUsd"]) * 100) if t.get("priceUsd") else 50))),
            "priceUsd": round(max(10, int(t.get("priceCredits") or (round(float(t["priceUsd"]) * 100) if t.get("priceUsd") else 50))) / 100.0, 2),
            "consumptionType": t.get("consumptionType") or project.get("consumptionType") or "both",
            "streamPriceCredits": int(t.get("streamPriceCredits") or project.get("streamPriceCredits") or 50),
            "downloadPriceCredits": int(t.get("downloadPriceCredits") or project.get("downloadPriceCredits") or 150),
            "rentalEnabled": bool(t.get("rentalEnabled") if t.get("rentalEnabled") is not None else project.get("rentalEnabled", False)),
            "rentalHourlyCredits": max(10, int(t.get("rentalHourlyCredits") or project.get("rentalHourlyCredits") or 15)),
            "rentalDailyCredits": max(20, int(t.get("rentalDailyCredits") or project.get("rentalDailyCredits") or 40)),
            "rentalWeeklyCredits": max(50, int(t.get("rentalWeeklyCredits") or project.get("rentalWeeklyCredits") or 100)),
            "recommendedPriceCredits": 50,
            "recommendedPriceUsd": 0.50,
            "coverArt": t.get("coverArt") or album_cover,
            "coverText": title.split(" ")[0] or "Track",
            "coverBg": t.get("coverBg") or "linear-gradient(135deg, #00f0ff 0%, #ff007f 100%)",
            "audioUrl": t.get("audioUrl") or t.get("fileUrl") or f"/api/stream/track/{isrc}",
            "fileUrl": t.get("fileUrl") or t.get("audioUrl") or f"/api/stream/track/{isrc}",
            "status": "valid",
            "isFeatured": t.get("isFeatured", idx == 0),
            "writers": writers,
            "performers": performers,
            "composers": composers,
            "producers": producers,
            "mainUserAnnexes": main_annexes,
            "annexes": main_annexes,
            "publishingSplit": t.get("publishingSplit") or global_rights.get("publishingSplit") or "Writer (50%) / Publisher (50%)",
            "distributionSplit": t.get("distributionSplit") or global_rights.get("distributionSplit") or "Artist (60%) / Producer (25%) / Label (15%)",
            "split": t.get("split") or t.get("distributionSplit") or global_rights.get("distributionSplit") or "Artist (60%) / Producer (25%) / Label (15%)",
            "syncCleared": t.get("syncCleared", global_rights.get("syncCleared", True)),
            "contentAdvisory": t.get("contentAdvisory") or global_rights.get("contentAdvisory", "Clean"),
            "isExplicit": bool(t.get("isExplicit")) or (t.get("contentAdvisory") or global_rights.get("contentAdvisory", "")).lower() == "explicit",
        }

        dispatched_invitations.extend(
            _process_track_ip_attribution_and_contracts(
                track_obj,
                album_title,
                track_artist,
                clean,
                current_user,
            )
        )

        if isrc in existing_isrcs:
            merged_tracks = [track_obj if old.get("isrc") == isrc else old for old in merged_tracks]
        else:
            merged_tracks.insert(0, track_obj)
            existing_isrcs.add(isrc)

        ingested_tracks.append(track_obj)

    # 1. Upsert into db.releases first so build_creator_albums incorporates it immediately
    any_locked = any(t.get("sale_locked") for t in ingested_tracks)
    release_doc = {
        "subdomain": clean,
        "title": album_title,
        "type": album_type,
        "genre": album_genre,
        "year": album_year,
        "coverArt": album_cover,
        "artist": album_artist,
        "trackCount": len(ingested_tracks),
        "isrcs": [t["isrc"] for t in ingested_tracks],
        "commercial_status": "free_until_cleared" if any_locked else "commercial",
        "sale_locked": any_locked,
        "consumptionType": project.get("consumptionType") or "both",
        "rentalEnabled": bool(project.get("rentalEnabled", False)),
        "rentalHourlyCredits": max(10, int(project.get("rentalHourlyCredits") or 15)),
        "rentalDailyCredits": max(20, int(project.get("rentalDailyCredits") or 40)),
        "rentalWeeklyCredits": max(50, int(project.get("rentalWeeklyCredits") or 100)),
        "contentAdvisory": project.get("contentAdvisory") or global_rights.get("contentAdvisory", "Clean"),
        "isExplicit": bool(project.get("isExplicit")) or (project.get("contentAdvisory") or "").lower() == "explicit" or any(t.get("isExplicit") for t in ingested_tracks),
        "created_at": datetime.now(timezone.utc)
    }
    db.releases.update_one(
        {"subdomain": clean, "title": album_title},
        {"$set": release_doc},
        upsert=True
    )

    # 2. Sync tracks and albums across db.catalog_tracks, db.epks, and db.cms_layouts
    _sync_tracks_to_all_collections(clean, merged_tracks)
    synced_albums = build_creator_albums(clean, merged_tracks)

    return {
        "status": "success",
        "message": f"Successfully ingested {album_type} '{album_title}' with {len(ingested_tracks)} tracks!",
        "release": album_title,
        "releaseType": album_type,
        "count": len(merged_tracks),
        "ingestedCount": len(ingested_tracks),
        "dispatchedInvitations": dispatched_invitations,
        "commercial_status": "free_until_cleared" if any_locked else "commercial",
        "tracks": merged_tracks,
        "albums": synced_albums
    }


@router.put("/tracks/{isrc}", response_model=Dict[str, Any])
def update_catalog_track(isrc: str, payload: Dict[str, Any], subdomain: str = Query("ndufo"), current_user: Optional[dict] = Depends(get_optional_user)):
    """Update track metadata, writers, producers, and revenue split allocations."""
    clean = subdomain.lower().strip().replace(" ", "")
    _assert_catalog_subdomain_ownership(clean, current_user)
    existing_res = get_catalog_tracks(subdomain=clean)
    existing_tracks = existing_res.get("tracks", [])

    found = False
    updated_tracks = []
    updated_track_obj = None

    for t in existing_tracks:
        if t.get("isrc") == isrc:
            found = True
            merged = {**t, **payload}
            merged["isrc"] = isrc  # maintain identity
            if "contentAdvisory" in payload:
                merged["isExplicit"] = (payload.get("contentAdvisory") or "").lower() == "explicit"
            updated_tracks.append(merged)
            updated_track_obj = merged
        else:
            updated_tracks.append(t)

    if not found:
        raise HTTPException(status_code=404, detail=f"Track with ISRC '{isrc}' not found in catalogue.")

    _sync_tracks_to_all_collections(clean, updated_tracks)
    return {
        "status": "success",
        "message": f"Track '{updated_track_obj.get('title')}' updated successfully.",
        "track": updated_track_obj,
        "tracks": updated_tracks
    }


@router.delete("/tracks/{isrc}", response_model=Dict[str, Any])
def delete_catalog_track(isrc: str, subdomain: str = Query("ndufo"), current_user: Optional[dict] = Depends(get_optional_user)):
    """Permanently delete a track from the catalogue across all collections."""
    clean = subdomain.lower().strip().replace(" ", "")
    _assert_catalog_subdomain_ownership(clean, current_user)
    existing_res = get_catalog_tracks(subdomain=clean)
    existing_tracks = existing_res.get("tracks", [])

    initial_len = len(existing_tracks)
    filtered = [t for t in existing_tracks if t.get("isrc") != isrc]

    if len(filtered) == initial_len:
        raise HTTPException(status_code=404, detail=f"Track with ISRC '{isrc}' not found.")

    _sync_tracks_to_all_collections(clean, filtered)
    logger.info(f"Deleted track {isrc} for {clean}. Remaining: {len(filtered)}")
    return {
        "status": "success",
        "message": f"Track with ISRC '{isrc}' permanently deleted.",
        "subdomain": clean,
        "remainingCount": len(filtered),
        "tracks": filtered
    }


class BulkDeleteTracksPayload(BaseModel):
    subdomain: Optional[str] = "ndufo"
    isrcs: List[str]
    all: Optional[bool] = False


@router.post("/tracks/bulk-delete", response_model=Dict[str, Any])
def bulk_delete_catalog_tracks(payload: BulkDeleteTracksPayload, current_user: Optional[dict] = Depends(get_optional_user)):
    """Bulk delete ONLY the selected tracks from the catalogue across all collections."""
    clean = (payload.subdomain or "ndufo").lower().strip().replace(" ", "")
    if not payload.isrcs:
        raise HTTPException(status_code=400, detail="No track ISRCs provided.")

    target_set = {
        str(x).strip()
        for x in payload.isrcs
        if x is not None and str(x).strip() and str(x).strip().lower() not in ("none", "null", "undefined")
    }
    if not target_set:
        raise HTTPException(status_code=400, detail="No valid track identifiers provided.")

    def _track_matches(t: Dict[str, Any]) -> bool:
        t_isrc = str(t.get("isrc") or "").strip()
        t_id = str(t.get("id") or "").strip()
        return (bool(t_isrc) and t_isrc in target_set) or (bool(t_id) and t_id in target_set)

    if payload.all or clean == "all":
        if not current_user:
            raise HTTPException(status_code=401, detail="Authentication required.")
        scope = _get_catalog_account_scope(current_user)
        sub_filter = (
            {"subdomain": {"$in": scope["subdomains"]}}
            if (scope is not None and scope["subdomains"])
            else ({"_id": None} if scope is not None else {})
        )
        total_deleted = 0
        for doc in list(db.catalog_tracks.find(sub_filter)):
            doc_sub = (doc.get("subdomain") or "").lower().strip()
            if not doc_sub or doc_sub == "all":
                continue
            doc_tracks = doc.get("tracks", [])
            filtered = [t for t in doc_tracks if not _track_matches(t)]
            removed_here = len(doc_tracks) - len(filtered)
            if removed_here > 0:
                total_deleted += removed_here
                _sync_tracks_to_all_collections(doc_sub, filtered)

        # Also delete any selected DJ mixes if included in target_set
        dj_candidates = [x for x in target_set if x.startswith("DJMIX-") or len(x) == 24]
        if dj_candidates:
            from bson import ObjectId
            oid_list = []
            for x in dj_candidates:
                if len(x) == 24:
                    try:
                        oid_list.append(ObjectId(x))
                    except Exception:
                        pass
            if oid_list:
                dj_query: Dict[str, Any] = {"_id": {"$in": oid_list}}
                if scope is not None:
                    dj_query["user_id"] = {"$in": scope["user_ids"]}
                dj_res = db.dj_mixes.delete_many(dj_query)
                total_deleted += dj_res.deleted_count

        return {
            "status": "success",
            "all": True,
            "deletedCount": total_deleted,
            "message": f"Permanently deleted {total_deleted} selected track(s).",
        }

    _assert_catalog_subdomain_ownership(clean, current_user)
    existing_res = get_catalog_tracks(subdomain=clean)
    existing_tracks = existing_res.get("tracks", [])
    filtered = [t for t in existing_tracks if not _track_matches(t)]
    deleted_count = len(existing_tracks) - len(filtered)

    if deleted_count > 0:
        _sync_tracks_to_all_collections(clean, filtered)
    return {
        "status": "success",
        "all": False,
        "deletedCount": deleted_count,
        "remainingCount": len(filtered),
        "tracks": filtered,
        "message": f"Permanently deleted {deleted_count} selected track(s)."
    }


class UpdateAlbumArtworkPayload(BaseModel):
    subdomain: Optional[str] = "ndufo"
    albumTitle: Optional[str] = None
    release_title: Optional[str] = None
    album_title: Optional[str] = None
    artworkUrl: Optional[str] = None
    artwork_url: Optional[str] = None
    bg_gradient: Optional[str] = None
    bgGradient: Optional[str] = None
    cover_text: Optional[str] = None
    coverText: Optional[str] = None


class UpdateTrackAudioPayload(BaseModel):
    subdomain: Optional[str] = "ndufo"
    audioUrl: str


@router.post("/albums/artwork", response_model=Dict[str, Any])
def update_album_artwork(payload: UpdateAlbumArtworkPayload, current_user: Optional[dict] = Depends(get_optional_user)):
    """Updates the cover artwork of an existing ingested album across db.releases, catalog tracks, EPK, and CMS."""
    subdomain = (payload.subdomain or "ndufo").lower().strip().replace(" ", "")
    _assert_catalog_subdomain_ownership(subdomain, current_user)
    album_title = (payload.albumTitle or payload.release_title or payload.album_title or "").strip()
    artwork_url = (payload.artworkUrl or payload.artwork_url or "").strip()
    bg_gradient = (payload.bg_gradient or payload.bgGradient or "").strip()
    cover_text = (payload.cover_text or payload.coverText or "").strip()

    if not album_title:
        raise HTTPException(status_code=400, detail="albumTitle or release_title is required")

    # 1. Update in db.releases
    update_doc = {"updated_at": datetime.now(timezone.utc)}
    if artwork_url:
        update_doc["coverArt"] = artwork_url
    if bg_gradient:
        update_doc["coverBg"] = bg_gradient
    if cover_text:
        update_doc["coverText"] = cover_text

    try:
        db.releases.update_many(
            {"subdomain": subdomain, "title": {"$regex": f"^{re.escape(album_title)}$", "$options": "i"}},
            {"$set": update_doc}
        )
    except Exception as e:
        logger.warning(f"Error updating db.releases artwork: {e}")

    # 2. Update matching tracks in db.catalog_tracks
    existing_res = get_catalog_tracks(subdomain=subdomain)
    existing_tracks = existing_res.get("tracks", [])

    matched_tracks = 0
    updated_tracks = []
    for t in existing_tracks:
        rel_name = (t.get("release") or "").strip().lower()
        if rel_name == album_title.lower():
            if artwork_url:
                t["coverArt"] = artwork_url
                t["album_art_url"] = artwork_url
            if bg_gradient:
                t["coverBg"] = bg_gradient
            if cover_text:
                t["coverText"] = cover_text
            matched_tracks += 1
        updated_tracks.append(t)

    _sync_tracks_to_all_collections(subdomain, updated_tracks)

    # 3. Re-fetch creator albums
    updated_albums = build_creator_albums(subdomain, updated_tracks)

    return {
        "status": "success",
        "message": f"Updated artwork for album '{album_title}'. Updated {matched_tracks} track(s).",
        "albumTitle": album_title,
        "artworkUrl": artwork_url,
        "matchedTracks": matched_tracks,
        "albums": updated_albums,
        "tracks": updated_tracks
    }


@router.put("/tracks/{identifier}/audio", response_model=Dict[str, Any])
def update_track_audio(identifier: str, payload: UpdateTrackAudioPayload, current_user: Optional[dict] = Depends(get_optional_user)):
    """Attaches an audio URL / storage link to a catalog track."""
    clean = (payload.subdomain or "ndufo").lower().strip().replace(" ", "")
    _assert_catalog_subdomain_ownership(clean, current_user)
    existing_res = get_catalog_tracks(subdomain=clean)
    existing_tracks = existing_res.get("tracks", [])

    found = False
    updated_tracks = []
    target_track = None

    for t in existing_tracks:
        if (
            str(t.get("isrc", "")).lower() == identifier.lower() or
            str(t.get("id", "")) == identifier or
            str(t.get("title", "")).lower() == identifier.lower()
        ):
            found = True
            t["audioUrl"] = payload.audioUrl
            t["fileUrl"] = payload.audioUrl
            target_track = t
        updated_tracks.append(t)

    if not found:
        raise HTTPException(status_code=404, detail=f"Track '{identifier}' not found.")

    _sync_tracks_to_all_collections(clean, updated_tracks)
    return {
        "status": "success",
        "message": f"Attached audio to track '{target_track.get('title')}'.",
        "track": target_track,
        "tracks": updated_tracks
    }


# ================= GENRE MANAGEMENT ENDPOINTS (GLOBAL & ADMIN CRUD) =================

class GenrePayload(BaseModel):
    name: str
    category: Optional[str] = "African & World"
    description: Optional[str] = ""


class GenreUpdatePayload(BaseModel):
    new_name: str
    category: Optional[str] = "African & World"
    description: Optional[str] = ""


@router.get("/genres", response_model=Dict[str, Any])
def get_genres():
    """Retrieve the authoritative list of genres (including extensive African and World genres)."""
    seed_genres_if_empty()
    cursor = db.genres.find({}).sort("name", 1)
    docs = []
    for d in cursor:
        d["id"] = str(d.get("_id", d.get("name")))
        d.pop("_id", None)
        docs.append(d)

    genre_names = [d["name"] for d in docs]
    # Ensure Afro-fusion is in the list
    if "Afro-fusion" not in genre_names:
        afro_doc = {"name": "Afro-fusion", "category": "African & World", "created_at": datetime.now(timezone.utc)}
        db.genres.insert_one(afro_doc)
        genre_names.insert(0, "Afro-fusion")
        docs.insert(0, afro_doc)

    return {
        "status": "success",
        "count": len(genre_names),
        "genres": genre_names,
        "genres_detail": docs
    }


@router.post("/genres", response_model=Dict[str, Any])
def add_genre(payload: GenrePayload):
    """Admin / Catalogue Manager: Add a new genre to the authoritative catalogue."""
    clean_name = payload.name.strip()
    if not clean_name:
        raise HTTPException(status_code=400, detail="Genre name cannot be empty.")

    existing = db.genres.find_one({"name": {"$regex": f"^{re.escape(clean_name)}$", "$options": "i"}})
    if existing:
        return {
            "status": "exists",
            "message": f"Genre '{clean_name}' already exists.",
            "genres": [d["name"] for d in db.genres.find({}).sort("name", 1)]
        }

    new_doc = {
        "name": clean_name,
        "category": payload.category or "African & World",
        "description": payload.description or "",
        "created_at": datetime.now(timezone.utc)
    }
    db.genres.insert_one(new_doc)
    logger.info(f"Added new genre '{clean_name}' to system catalogue.")

    all_genres = [d["name"] for d in db.genres.find({}).sort("name", 1)]
    return {
        "status": "success",
        "message": f"Successfully added genre '{clean_name}'.",
        "genres": all_genres
    }


@router.put("/genres/{genre_name}", response_model=Dict[str, Any])
def update_genre(genre_name: str, payload: GenreUpdatePayload):
    """Admin / Catalogue Manager: Edit or rename a genre."""
    clean_old = genre_name.strip()
    clean_new = payload.new_name.strip()
    if not clean_new:
        raise HTTPException(status_code=400, detail="New genre name cannot be empty.")

    res = db.genres.update_one(
        {"name": {"$regex": f"^{re.escape(clean_old)}$", "$options": "i"}},
        {"$set": {"name": clean_new, "category": payload.category, "updated_at": datetime.now(timezone.utc)}}
    )
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail=f"Genre '{clean_old}' not found.")

    all_genres = [d["name"] for d in db.genres.find({}).sort("name", 1)]
    return {
        "status": "success",
        "message": f"Updated genre '{clean_old}' to '{clean_new}'.",
        "genres": all_genres
    }


@router.delete("/genres/{genre_name}", response_model=Dict[str, Any])
def delete_genre(genre_name: str):
    """Admin / Catalogue Manager: Remove a genre from the system."""
    clean = genre_name.strip()
    res = db.genres.delete_one({"name": {"$regex": f"^{re.escape(clean)}$", "$options": "i"}})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail=f"Genre '{clean}' not found.")

    all_genres = [d["name"] for d in db.genres.find({}).sort("name", 1)]
    return {
        "status": "success",
        "message": f"Deleted genre '{clean}'.",
        "genres": all_genres
    }


# ================= MULTI-ARTIST ROSTER MANAGEMENT (FOR LABELS, PUBLISHERS, MANAGERS) =================

class ArtistPayload(BaseModel):
    id: Optional[str] = None
    subdomain: str
    name: str
    role: Optional[str] = "Primary Artist"
    genre: Optional[str] = "Afro-fusion"
    bio: Optional[str] = ""
    avatar: Optional[str] = ""
    is_default: Optional[bool] = False
    owner_id: Optional[str] = None


def _get_catalog_account_scope(current_user: Optional[dict]) -> Optional[Dict[str, Any]]:
    """Return allowed user_ids, emails, and subdomains for workspace-scoped catalog access (None = admin/unrestricted)."""
    if not current_user:
        return None
    if (
        current_user.get("role") == "admin"
        or current_user.get("original_role") == "admin"
        or current_user.get("is_admin") is True
        or "admin" in (current_user.get("roles") or [])
        or current_user.get("admin_sandbox")
    ):
        return None

    uid = str(current_user.get("_id", ""))
    email = (current_user.get("email") or "").strip().lower()
    sub = (current_user.get("username") or current_user.get("subdomain") or "").strip().lower()
    allowed_ids = {uid} if uid else set()
    allowed_emails = {email} if email else set()
    allowed_subs = {sub} if sub else set()

    if current_user.get("role") == "affiliate" and email:
        aff = db.affiliates.find_one({"email": email})
        if aff and aff.get("ref_code"):
            for lu in db.affiliate_linked_users.find({"ref_code": aff["ref_code"]}):
                lu_email = (lu.get("email") or "").strip().lower()
                if lu_email:
                    allowed_emails.add(lu_email)
                    u_doc = db.users.find_one({"email": lu_email}, {"_id": 1, "username": 1, "subdomain": 1})
                    if u_doc:
                        allowed_ids.add(str(u_doc["_id"]))
                        for k in ("username", "subdomain"):
                            if u_doc.get(k):
                                allowed_subs.add(str(u_doc[k]).strip().lower())
                if lu.get("id"):
                    allowed_ids.add(str(lu["id"]))
                if lu.get("handle"):
                    allowed_subs.add(str(lu["handle"]).lstrip("@").strip().lower())

    if current_user.get("role") == "label" and uid:
        for art in db.artists.find({"$or": [{"owner_id": uid}, {"label_id": uid}]}):
            if art.get("subdomain"):
                allowed_subs.add(str(art["subdomain"]).strip().lower())
            if art.get("owner_id"):
                allowed_ids.add(str(art["owner_id"]))

    return {"user_ids": list(allowed_ids), "emails": list(allowed_emails), "subdomains": list(allowed_subs)}


@router.get("/artists", response_model=Dict[str, Any])
def get_artists_roster(
    all: bool = Query(False),
    scope: str = Query("public"),
    current_user: Optional[dict] = Depends(get_optional_user)
):
    """Retrieve roster artists scoped to current user's account (or linked roster for affiliates/labels) when scope='workspace'."""
    seed_artists_if_empty()
    query = {}
    acct_scope = _get_catalog_account_scope(current_user) if (current_user and (scope == "workspace" or not all)) else None
    if acct_scope is not None:
        or_clauses = []
        if acct_scope["user_ids"]:
            or_clauses.append({"owner_id": {"$in": acct_scope["user_ids"]}})
        if acct_scope["emails"]:
            or_clauses.append({"owner_email": {"$in": acct_scope["emails"]}})
        if acct_scope["subdomains"]:
            or_clauses.append({"subdomain": {"$in": acct_scope["subdomains"]}})
        query = {"$or": or_clauses} if or_clauses else {"_id": None}
    cursor = db.artists.find(query).sort("created_at", 1)
    artists = []
    for doc in cursor:
        doc["id"] = str(doc.get("id") or doc.get("_id"))
        doc.pop("_id", None)
        avatar = doc.get("avatar")
        if not avatar or "picsum.photos" in avatar:
            doc["avatar"] = get_authoritative_cover(doc.get("name") or doc.get("subdomain") or "")
        artists.append(doc)

    return {
        "status": "success",
        "count": len(artists),
        "artists": artists
    }


@router.post("/artists", response_model=Dict[str, Any])
def create_or_add_artist(
    payload: ArtistPayload,
    current_user: Optional[dict] = Depends(get_optional_user)
):
    """Add a new artist under a label, publisher, manager or catalogue owner account."""
    clean_sub = re.sub(r"[^a-zA-Z0-9_-]", "", payload.subdomain.lower().strip())
    if not clean_sub:
        clean_sub = re.sub(r"[^a-zA-Z0-9_-]", "-", payload.name.lower().strip())

    artist_id = f"art_{clean_sub}"
    now = datetime.now(timezone.utc)
    owner_id = payload.owner_id or (str(current_user["_id"]) if current_user and "_id" in current_user else "default_owner")
    owner_email = (current_user.get("email") or "").lower().strip() if current_user else ""

    avatar_val = (payload.avatar or "").strip()
    if not avatar_val or "picsum.photos" in avatar_val:
        avatar_val = get_authoritative_cover(clean_sub)

    artist_doc = {
        "id": artist_id,
        "subdomain": clean_sub,
        "name": payload.name.strip(),
        "role": payload.role or "Primary Artist",
        "genre": payload.genre or "Afro-fusion",
        "bio": payload.bio or f"Official artist profile for {payload.name}.",
        "avatar": avatar_val,
        "is_default": payload.is_default or False,
        "owner_id": owner_id,
        "owner_email": owner_email,
        "updated_at": now
    }

    db.artists.update_one(
        {"$or": [{"subdomain": clean_sub}, {"id": artist_id}]},
        {"$set": artist_doc, "$setOnInsert": {"created_at": now}},
        upsert=True
    )

    scoped = get_artists_roster(scope="workspace" if current_user else "public", current_user=current_user)
    return {
        "status": "success",
        "message": f"Successfully created artist '{payload.name}' ({clean_sub}).",
        "artist": artist_doc,
        "artists": scoped.get("artists", [])
    }


@router.put("/artists/{artist_id}", response_model=Dict[str, Any])
def update_artist_profile(artist_id: str, payload: ArtistPayload, current_user: Optional[dict] = Depends(get_optional_user)):
    """Edit an existing artist profile in the roster (upserts if synthesized from fallback)."""
    clean_sub = re.sub(r"[^a-zA-Z0-9_-]", "", payload.subdomain.lower().strip())
    target_sub = clean_sub or artist_id.replace("art_", "").lower().strip()
    _assert_catalog_subdomain_ownership(target_sub, current_user)
    now = datetime.now(timezone.utc)

    update_fields = {
        "name": payload.name.strip(),
        "role": payload.role or "Primary Artist",
        "genre": payload.genre or "Afro-fusion",
        "bio": payload.bio or "",
        "updated_at": now
    }
    if payload.avatar is not None and str(payload.avatar).strip() and "picsum.photos" not in str(payload.avatar):
        update_fields["avatar"] = str(payload.avatar).strip()
    if clean_sub:
        update_fields["subdomain"] = clean_sub
    if current_user and current_user.get("_id"):
        update_fields.setdefault("owner_id", str(current_user["_id"]))
        update_fields.setdefault("owner_email", (current_user.get("email") or "").lower().strip())

    db.artists.update_one(
        {"$or": [{"id": artist_id}, {"subdomain": target_sub}]},
        {
            "$set": update_fields,
            "$setOnInsert": {"id": f"art_{target_sub}", "created_at": now},
        },
        upsert=True,
    )

    updated_doc = db.artists.find_one({"$or": [{"id": artist_id}, {"subdomain": target_sub}]}) or {}
    if "_id" in updated_doc:
        updated_doc["id"] = str(updated_doc.get("id") or updated_doc.pop("_id"))
        updated_doc.pop("_id", None)

    scoped = get_artists_roster(scope="workspace" if current_user else "public", current_user=current_user)
    return {
        "status": "success",
        "message": f"Updated artist '{payload.name}'.",
        "artist": updated_doc,
        "artists": scoped.get("artists", [])
    }


@router.delete("/artists/{artist_id}", response_model=Dict[str, Any])
def delete_artist_profile(artist_id: str, current_user: Optional[dict] = Depends(get_optional_user)):
    """Delete an artist profile from the roster."""
    clean_sub = artist_id.replace("art_", "").lower().strip()
    _assert_catalog_subdomain_ownership(clean_sub, current_user)
    if clean_sub == "ndufo":
        raise HTTPException(status_code=400, detail="Cannot delete default system artist 'ndufo'.")

    res = db.artists.delete_one({"$or": [{"id": artist_id}, {"subdomain": clean_sub}]})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail=f"Artist '{artist_id}' not found.")

    scoped = get_artists_roster(scope="workspace" if current_user else "public", current_user=current_user)
    return {
        "status": "success",
        "message": f"Deleted artist '{artist_id}'.",
        "artists": scoped.get("artists", [])
    }


class BulkIngestPayload(BaseModel):
    subdomain: Optional[str] = "ndufo"
    tracks: List[Dict[str, Any]]
    commonArtist: Optional[str] = None
    commonGenre: Optional[str] = None
    commonRelease: Optional[str] = None


@router.post("/bulk-ingest", response_model=Dict[str, Any])
def bulk_ingest_catalog(
    payload: Union[BulkIngestPayload, List[Dict[str, Any]]],
    subdomain: Optional[str] = Query(None),
    current_user: Optional[dict] = Depends(get_optional_user)
):
    """Bulk ingest multiple tracks into catalogue for labels, publishers, managers, or large catalogue owners."""
    if isinstance(payload, list):
        clean = (subdomain or "ndufo").lower().strip().replace(" ", "")
        incoming_tracks = payload
        common_artist = None
        common_genre = None
        common_release = None
    else:
        clean = (subdomain or payload.subdomain or "ndufo").lower().strip().replace(" ", "")
        incoming_tracks = payload.tracks
        common_artist = payload.commonArtist
        common_genre = payload.commonGenre
        common_release = payload.commonRelease

    if not incoming_tracks:
        raise HTTPException(status_code=400, detail="No tracks provided for bulk ingestion.")

    _assert_catalog_subdomain_ownership(clean, current_user)
    existing_res = get_catalog_tracks(subdomain=clean)
    existing_tracks = list(existing_res.get("tracks", []))
    existing_isrcs = {t.get("isrc") for t in existing_tracks if t.get("isrc")}

    ingested = []
    base_seq = 60000 + len(existing_tracks)
    for idx, t in enumerate(incoming_tracks):
        isrc = t.get("isrc") or f"KE-TM1-26-{base_seq + idx}"
        title = t.get("title") or f"Master Track {idx + 1}"
        raw_artist = t.get("artist") or common_artist or "Ndufo"
        primary_artist = t.get("primaryArtist") or raw_artist
        
        # Parse featured artists
        raw_featured = t.get("featuredArtists") or t.get("featured_artists") or []
        if isinstance(raw_featured, str):
            featured_artists = [a.strip() for a in raw_featured.split(",") if a.strip()]
        elif isinstance(raw_featured, list):
            featured_artists = [str(a).strip() for a in raw_featured if str(a).strip()]
        else:
            featured_artists = []

        # Parse collaborators
        raw_collab = t.get("collaborators") or []
        if isinstance(raw_collab, str):
            collaborators = [c.strip() for c in raw_collab.split(",") if c.strip()]
        elif isinstance(raw_collab, list):
            collaborators = [str(c).strip() for c in raw_collab if str(c).strip()]
        else:
            collaborators = []

        # Construct unified artist display string if features exist and not already in raw_artist
        if featured_artists and "feat" not in raw_artist.lower():
            artist = f"{primary_artist} feat. {', '.join(featured_artists)}"
        else:
            artist = raw_artist

        genre = t.get("genre") or common_genre or "Afro-fusion"
        release = t.get("release") or common_release or "Bulk Ingest Master"
        release_type = t.get("releaseType") or ("Album" if len(incoming_tracks) >= 6 else "Single")
        
        track_doc = {
            "id": t.get("id") or int(datetime.now().timestamp() * 1000) + idx,
            "isrc": isrc,
            "title": title,
            "artist": artist,
            "primaryArtist": primary_artist,
            "featuredArtists": featured_artists,
            "collaborators": collaborators,
            "release": release,
            "releaseType": release_type,
            "year": str(t.get("year") or datetime.now().year),
            "genre": genre,
            "duration": t.get("duration") or "3:30",
            "streams": t.get("streams") or "0",
            "priceCredits": int(t.get("priceCredits") or 50),
            "coverArt": t.get("coverArt") or get_authoritative_cover(title),
            "coverBg": t.get("coverBg") or "linear-gradient(135deg, #00f0ff 0%, #ff007f 100%)",
            "coverText": t.get("coverText") or title.split(" ")[0],
            "audioUrl": t.get("audioUrl") or t.get("fileUrl") or f"/api/stream/track/{isrc}",
            "fileUrl": t.get("fileUrl") or t.get("audioUrl") or f"/api/stream/track/{isrc}",
            "status": "valid",
            "isFeatured": idx == 0,
            "consumptionType": t.get("consumptionType") or "both",
            "streamPriceCredits": int(t.get("streamPriceCredits") or 50),
            "downloadPriceCredits": int(t.get("downloadPriceCredits") or 150),
            "publishingSplit": t.get("publishingSplit") or "Writer (50%) / Publisher (50%)",
            "distributionSplit": t.get("distributionSplit") or "Artist (60%) / Producer (25%) / Label (15%)",
            "split": t.get("split") or "Artist (60%) / Producer (25%) / Label (15%)",
            "syncCleared": True
        }
        ingested.append(track_doc)
        if isrc in existing_isrcs:
            existing_tracks = [track_doc if x.get("isrc") == isrc else x for x in existing_tracks]
        else:
            existing_tracks.insert(0, track_doc)
            existing_isrcs.add(isrc)

    _sync_tracks_to_all_collections(clean, existing_tracks)
    return {
        "status": "success",
        "subdomain": clean,
        "count": len(ingested),
        "total_tracks": len(existing_tracks),
        "tracks": existing_tracks,
        "message": f"Successfully bulk-ingested {len(ingested)} tracks."
    }


# ---------------------------------------------------------------------------
# Discography Collection Pages, Registered-User Comments & Creator Contact
# ---------------------------------------------------------------------------

def _slugify(text: str) -> str:
    import re
    return re.sub(r"[^a-z0-9]+", "-", str(text or "").lower()).strip("-")


def _resolve_discography_collection(album_id: str, subdomain: Optional[str] = None) -> Optional[Dict[str, Any]]:
    """Find a collection by id, slug, or title across albums, DJ mixes, producer beats, podcasts, and creator EPKs."""
    target = (album_id or "").strip().lower()
    if not target:
        return None

    candidate_subdomains = []
    if subdomain:
        candidate_subdomains.append(subdomain.lower().strip())
    candidate_subdomains.extend(["ndufo", "khalid", "aisha", "brian-omondi"])
    if db is not None:
        try:
            for epk in db.epks.find({}, {"subdomain": 1}).limit(50):
                sd = (epk.get("subdomain") or "").strip().lower()
                if sd and sd not in candidate_subdomains:
                    candidate_subdomains.append(sd)
        except Exception:
            pass

    seen = set()
    for sd in candidate_subdomains:
        if sd in seen:
            continue
        seen.add(sd)
        try:
            res = get_catalog_albums(subdomain=sd)
            for alb in res.get("albums", []):
                aid = str(alb.get("id") or "").lower()
                aslug = _slugify(alb.get("title") or "")
                if target in (aid, aslug) or target == str(alb.get("title") or "").strip().lower():
                    alb_copy = dict(alb)
                    alb_copy["subdomain"] = sd
                    return alb_copy
        except Exception:
            continue

    if db is not None:
        # 1. Check DJ Mixes (db.dj_mixes)
        try:
            for mix in db.dj_mixes.find({}, {"_id": 0}).limit(100):
                mid = str(mix.get("id") or mix.get("mix_id") or "").lower()
                mslug = _slugify(mix.get("title") or "")
                mtitle = str(mix.get("title") or "").strip().lower()
                if target in (mid, mslug, mtitle):
                    dj_name = (mix.get("dj_name") or mix.get("artist") or "Resident DJ").strip()
                    raw_cues = mix.get("tracklist") or mix.get("tracks") or []
                    mapped_tracks = []
                    for idx, cue in enumerate(raw_cues):
                        if isinstance(cue, dict):
                            mapped_tracks.append({
                                "id": cue.get("id") or f"{mid}-cue-{idx + 1}",
                                "title": cue.get("title") or cue.get("track_title") or f"Track {idx + 1}",
                                "artist": cue.get("artist") or dj_name,
                                "duration": cue.get("duration") or cue.get("timestamp") or "4:00",
                                "isrc": cue.get("isrc") or f"MIX-{idx + 1:03d}",
                                "audioUrl": mix.get("audio_url") or mix.get("audioUrl"),
                                "producers": [{"name": dj_name, "role": "DJ / Selector"}],
                            })
                    if not mapped_tracks:
                        mapped_tracks = [{
                            "id": mix.get("id") or mid,
                            "title": mix.get("title"),
                            "artist": dj_name,
                            "duration": mix.get("duration") or "45:00",
                            "isrc": mix.get("isrc") or "DJ-MIX-FULL",
                            "audioUrl": mix.get("audio_url") or mix.get("audioUrl"),
                            "producers": [{"name": dj_name, "role": "DJ / Selector"}],
                        }]
                    return {
                        "id": mix.get("id") or mix.get("mix_id") or mslug,
                        "title": mix.get("title"),
                        "artist": dj_name,
                        "subdomain": _slugify(dj_name),
                        "type": "DJ Mix",
                        "year": str(mix.get("year") or "2026"),
                        "genre": mix.get("genre") or "Afro-House & Club",
                        "cover": mix.get("artwork_url") or mix.get("cover") or DEFAULT_ARTWORK_URLS[0],
                        "description": mix.get("description") or f"Live DJ mix curated by {dj_name} ({mix.get('bpm_avg') or 120} BPM).",
                        "recordLabel": mix.get("label") or mix.get("sound_system") or "TuneMavens DJ Pool",
                        "tracks": mapped_tracks,
                    }
        except Exception:
            pass

        # 2. Check Producer Beats & Beat Packs (db.beats)
        try:
            for beat in db.beats.find({}, {"_id": 0}).limit(100):
                bid = str(beat.get("id") or beat.get("beat_id") or "").lower()
                bslug = _slugify(beat.get("title") or "")
                btitle = str(beat.get("title") or "").strip().lower()
                if target in (bid, bslug, btitle):
                    prod_name = (beat.get("producer_name") or beat.get("artist") or "Producer").strip()
                    return {
                        "id": beat.get("id") or beat.get("beat_id") or bslug,
                        "title": beat.get("title"),
                        "artist": prod_name,
                        "subdomain": _slugify(prod_name),
                        "type": "Producer Beat",
                        "year": str(beat.get("year") or "2026"),
                        "genre": beat.get("genre") or "Afrobeats / Amapiano",
                        "cover": beat.get("artwork_url") or beat.get("cover") or DEFAULT_ARTWORK_URLS[1],
                        "description": beat.get("description") or f"Instrumental production by {prod_name} · {beat.get('bpm') or 112} BPM · Key {beat.get('musical_key') or 'Am'}.",
                        "recordLabel": beat.get("label") or "TuneMavens Producer Vault",
                        "tracks": [{
                            "id": beat.get("id") or bid,
                            "title": beat.get("title"),
                            "artist": prod_name,
                            "duration": beat.get("duration") or "3:15",
                            "isrc": beat.get("isrc") or "BEAT-MASTER",
                            "audioUrl": beat.get("preview_url") or beat.get("audio_url"),
                            "producers": [{"name": prod_name, "role": "Primary Producer & Beatmaker"}],
                            "writers": [{"name": prod_name, "pro": "MCSK", "share": "100"}],
                        }],
                    }
        except Exception:
            pass

        # 3. Check Podcast Shows (db.podcasts)
        try:
            for pod in db.podcasts.find({}, {"_id": 0}).limit(100):
                pid = str(pod.get("id") or pod.get("slug") or "").lower()
                pslug = _slugify(pod.get("title") or "")
                ptitle = str(pod.get("title") or "").strip().lower()
                if target in (pid, pslug, ptitle):
                    host_name = (pod.get("host") or pod.get("creator_name") or "Podcaster").strip()
                    eps = pod.get("episodes") or []
                    return {
                        "id": pod.get("id") or pod.get("slug") or pslug,
                        "title": pod.get("title"),
                        "artist": host_name,
                        "subdomain": _slugify(host_name),
                        "type": "Podcast Show",
                        "year": str(pod.get("year") or "2026"),
                        "genre": pod.get("category") or pod.get("genre") or "Podcast",
                        "cover": pod.get("cover_url") or pod.get("cover") or DEFAULT_ARTWORK_URLS[2],
                        "description": pod.get("description") or f"Original podcast series hosted by {host_name}.",
                        "recordLabel": pod.get("network") or "TuneMavens Broadcast Network",
                        "tracks": [
                            {
                                "id": ep.get("id") or f"{pid}-ep-{i + 1}",
                                "title": ep.get("title") or f"Episode {i + 1}",
                                "artist": host_name,
                                "duration": ep.get("duration") or "35:00",
                                "isrc": f"POD-EP-{i + 1:03d}",
                                "audioUrl": ep.get("audio_url") or ep.get("audioUrl"),
                                "producers": [{"name": host_name, "role": "Host & Executive Producer"}],
                            }
                            for i, ep in enumerate(eps)
                        ],
                    }
        except Exception:
            pass

    return None


class DiscographyCommentCreate(BaseModel):
    text: str = Field(..., min_length=1, max_length=1000)


class DiscographyContactRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    email: str = Field(..., min_length=3, max_length=200)
    inquiry_type: Optional[str] = "General"
    subject: Optional[str] = ""
    message: str = Field(..., min_length=2, max_length=3000)


@router.get("/discography/{album_id}", response_model=Dict[str, Any])
def get_discography_detail(album_id: str, subdomain: Optional[str] = Query(None)):
    """Retrieve complete Discography page payload: artwork, liner notes, tracklist, credits, label, publishing, and comment count."""
    alb = _resolve_discography_collection(album_id, subdomain=subdomain)
    if not alb:
        raise HTTPException(status_code=404, detail=f"Discography collection '{album_id}' not found.")

    tracks = alb.get("tracks") or []
    writers_map: Dict[str, Dict[str, Any]] = {}
    producers_map: Dict[str, Dict[str, Any]] = {}
    featured_artists: List[str] = []
    pros = set()
    pub_split = None
    dist_split = None
    sync_cleared = True

    for t in tracks:
        for w in (t.get("writers") or []):
            wname = (w.get("name") or "").strip()
            if wname:
                if w.get("pro"):
                    pros.add(w["pro"])
                writers_map[wname.lower()] = {
                    "name": wname,
                    "pro": w.get("pro") or "MCSK",
                    "share": w.get("share") or "50",
                    "role": "Songwriter / Composer",
                }
        for p in (t.get("producers") or []):
            pname = (p.get("name") or "").strip()
            if pname:
                producers_map[pname.lower()] = {
                    "name": pname,
                    "role": p.get("role") or "Producer",
                }
        if t.get("featuredArtist"):
            for fa in str(t["featuredArtist"]).split(","):
                c = fa.strip()
                if c and c not in featured_artists:
                    featured_artists.append(c)
        pub_split = pub_split or t.get("publishingSplit")
        dist_split = dist_split or t.get("distributionSplit") or t.get("split")
        if t.get("syncCleared") is False:
            sync_cleared = False

    main_artist_name = (tracks[0].get("artist") if tracks else None) or alb.get("artist") or alb.get("subdomain", "Ndufo").capitalize()
    epk_doc = db.epks.find_one({"subdomain": alb.get("subdomain")}, {"_id": 0}) if db is not None else None
    record_label = (
        alb.get("recordLabel")
        or (tracks[0].get("recordLabel") if tracks else None)
        or (epk_doc.get("record_label") if epk_doc else None)
        or "TuneMavens Sovereign Records"
    )

    comments_count = 0
    if db is not None:
        try:
            comments_count = db.discography_comments.count_documents({"album_id": str(alb.get("id"))})
        except Exception:
            pass

    return {
        "status": "success",
        "collection": {
            **alb,
            "slug": _slugify(alb.get("title") or alb.get("id")),
            "description": alb.get("description") or (
                f"{alb.get('title')} is a {alb.get('year', '2026')} {alb.get('type', 'Album')} by {main_artist_name}, "
                f"featuring {len(tracks)} mastered tracks in {alb.get('genre', 'Afrobeats')}. "
                f"Released via {record_label} with transparent split accounting and TuneStream lossless streaming."
            ),
            "main_artist": {
                "name": main_artist_name,
                "subdomain": alb.get("subdomain") or _slugify(main_artist_name),
                "bio": (epk_doc.get("bio") if epk_doc else None) or f"{main_artist_name} is a verified TuneMavens creator releasing lossless masters and interactive live sessions.",
                "location": (epk_doc.get("location") if epk_doc else None) or "Nairobi, Kenya",
                "epk_url": f"/epk/{alb.get('subdomain') or _slugify(main_artist_name)}",
            },
            "collaborators": {
                "writers": list(writers_map.values()),
                "producers": list(producers_map.values()),
                "featured_artists": featured_artists,
            },
            "record_label": record_label,
            "publishing": {
                "publishing_split": pub_split or "Writer (50%) / Publisher (50%)",
                "distribution_split": dist_split or "Artist (60%) / Producer (25%) / Label (15%)",
                "pros": sorted(list(pros)) or ["MCSK", "ASCAP"],
                "sync_cleared": sync_cleared,
            },
            "comments_count": comments_count,
        },
    }


@router.get("/discography/{album_id}/comments", response_model=Dict[str, Any])
def list_discography_comments(album_id: str):
    """List registered-user comments for a discography collection."""
    if db is None:
        return {"ok": True, "comments": [], "count": 0}
    docs = list(
        db.discography_comments.find({"album_id": str(album_id)}, {"_id": 0})
        .sort("created_at", -1)
        .limit(100)
    )
    return {"ok": True, "comments": docs, "count": len(docs)}


@router.post("/discography/{album_id}/comments", status_code=status.HTTP_201_CREATED, response_model=Dict[str, Any])
def post_discography_comment(
    album_id: str,
    payload: DiscographyCommentCreate,
    current_user: Optional[dict] = Depends(get_optional_user),
):
    """Post a comment on a discography collection. Requires a registered user."""
    if not current_user:
        raise HTTPException(status_code=401, detail="Please sign in or register to comment on this release.")

    clean_text = (payload.text or "").strip()
    if not clean_text:
        raise HTTPException(status_code=400, detail="Comment text cannot be empty.")

    comment_doc = {
        "id": f"cmt_{uuid.uuid4().hex[:10]}",
        "album_id": str(album_id),
        "user_id": str(current_user.get("_id") or current_user.get("email") or "user"),
        "user_name": (current_user.get("name") or current_user.get("email", "Member").split("@")[0]).strip(),
        "user_role": (current_user.get("role") or "listener").strip(),
        "user_avatar": current_user.get("avatar_url") or None,
        "text": clean_text,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    if db is not None:
        db.discography_comments.insert_one(dict(comment_doc))
    return {"ok": True, "comment": comment_doc}


@router.post("/discography/{album_id}/contact", status_code=status.HTTP_201_CREATED, response_model=Dict[str, Any])
def contact_discography_creator(album_id: str, payload: DiscographyContactRequest):
    """Send a direct message to the collection's creator and sync the inquiry to Smart CRM."""
    clean_email = (payload.email or "").strip().lower()
    if not clean_email or "@" not in clean_email:
        raise HTTPException(status_code=400, detail="A valid email address is required.")

    clean_name = (payload.name or "").strip()
    inquiry_type = (payload.inquiry_type or "General").strip()
    subject = (payload.subject or "").strip() or f"[{inquiry_type}] Inquiry regarding release {album_id}"
    message_text = (payload.message or "").strip()
    now_dt = datetime.now(timezone.utc)

    from services.crm_ingest import sync_lead_to_smart_crm
    sync_lead_to_smart_crm(
        email=clean_email,
        name=clean_name,
        source=f"Discography Contact Creator ({inquiry_type})",
        system_key="discography_creator_inquiries",
        group_name="Discography Creator Inquiries",
        group_description="Fans, labels, and sync buyers contacting creators directly from TuneStream Discography pages.",
        list_type="creator_inquiry",
        notes=f"Release: {album_id} | Subject: {subject} | Message: {message_text[:200]}",
    )

    inquiry_id = f"INQ-{uuid.uuid4().hex[:8].upper()}"
    if db is not None:
        try:
            db.discography_inquiries.insert_one({
                "inquiry_id": inquiry_id,
                "album_id": str(album_id),
                "sender_name": clean_name,
                "sender_email": clean_email,
                "inquiry_type": inquiry_type,
                "subject": subject,
                "message": message_text,
                "created_at": now_dt.isoformat(),
            })
            db.user_inbox.insert_one({
                "user_id": str(album_id),
                "recipient_email": clean_email,
                "sender": f"{clean_name} ({inquiry_type})",
                "subject": subject,
                "body": message_text,
                "category": "discography_inquiry",
                "album_id": str(album_id),
                "read": False,
                "created_at": now_dt,
            })
        except Exception as exc:
            logger.warning(f"Discography contact db warning: {exc}")

    return {
        "ok": True,
        "inquiry_id": inquiry_id,
        "message": "Your message has been sent directly to the creator and logged in Smart CRM.",
    }

