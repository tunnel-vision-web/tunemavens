"""Catalogue & Ingestion Router for TuneMavens & Intermaven Network.

Handles persistent track management, wizard-based album/EP/mixtape ingestions,
metadata editing, track deletion, and synchronization across db.epks and db.cms_layouts.
"""
from typing import List, Dict, Any, Optional, Union
from datetime import datetime, timezone
import logging
import re
from fastapi import APIRouter, HTTPException, Query, status, Depends
from pydantic import BaseModel, Field

from config import db
from auth import get_optional_user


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
    limit: int = Query(100, ge=1, le=500),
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
        return {"subdomain": clean, "count": len(doc["tracks"]), "tracks": doc["tracks"]}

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
    return {
        "release_type": release_type,
        "recommended_price_usd": rec_usd,
        "recommended_price_credits": rec_credits,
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

    for item in new_items:
        isrc = item.get("isrc") or f"KE-TM1-26-{45700 + len(merged_tracks)}"
        item["isrc"] = isrc
        item["status"] = item.get("status", "valid")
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
        "message": f"Successfully ingested {len(new_items)} track(s) into catalogue."
    }


@router.post("/wizard-ingest", response_model=Dict[str, Any])
def wizard_ingest_release(payload: WizardIngestPayload, current_user: Optional[dict] = Depends(get_optional_user)):
    """Complete multi-step wizard ingestion: Project/Album + Audio Tracks + Writers + Splits."""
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
    album_artist = project.get("artist") or clean.capitalize()

    ingested_tracks = []
    for idx, t in enumerate(tracks_input):
        isrc = t.get("isrc") or f"KE-TM1-26-{45800 + len(merged_tracks) + idx}"
        title = t.get("title") or f"Track #{idx + 1}"
        track_obj = {
            "id": t.get("id") or int(datetime.now().timestamp() * 1000) + idx,
            "isrc": isrc,
            "title": title,
            "artist": t.get("artist") or album_artist,
            "release": album_title,
            "releaseType": album_type,
            "year": album_year,
            "genre": t.get("genre") or album_genre,
            "duration": t.get("duration") or "3:30",
            "streams": t.get("streams") or "100K",
            "priceCredits": max(10, int(t.get("priceCredits") or (round(float(t["priceUsd"]) * 100) if t.get("priceUsd") else 50))),
            "priceUsd": round(max(10, int(t.get("priceCredits") or (round(float(t["priceUsd"]) * 100) if t.get("priceUsd") else 50))) / 100.0, 2),
            "recommendedPriceCredits": 50,
            "recommendedPriceUsd": 0.50,
            "coverArt": t.get("coverArt") or album_cover,
            "coverText": title.split(" ")[0] or "Track",
            "coverBg": t.get("coverBg") or "linear-gradient(135deg, #00f0ff 0%, #ff007f 100%)",
            "audioUrl": t.get("audioUrl") or t.get("fileUrl") or f"/api/stream/track/{isrc}",
            "fileUrl": t.get("fileUrl") or t.get("audioUrl") or f"/api/stream/track/{isrc}",
            "status": "valid",
            "isFeatured": t.get("isFeatured", idx == 0),
            "writers": t.get("writers") or [{"name": album_artist, "pro": "BMI", "share": 100}],
            "producers": t.get("producers") or [{"name": album_artist, "role": "Primary Producer"}],
            "publishingSplit": t.get("publishingSplit") or "Writer (50%) / Publisher (50%)",
            "distributionSplit": t.get("distributionSplit") or "Artist (60%) / Producer (25%) / Label (15%)",
            "split": t.get("split") or t.get("distributionSplit") or "Artist (60%) / Producer (25%) / Label (15%)",
            "syncCleared": t.get("syncCleared", True),
            "contentAdvisory": t.get("contentAdvisory") or (payload.globalRights.get("contentAdvisory", "Clean") if payload.globalRights else "Clean"),
            "isExplicit": bool(t.get("isExplicit")) or (t.get("contentAdvisory") or (payload.globalRights.get("contentAdvisory") if payload.globalRights else "")).lower() == "explicit"
        }

        if isrc in existing_isrcs:
            merged_tracks = [track_obj if old.get("isrc") == isrc else old for old in merged_tracks]
        else:
            merged_tracks.insert(0, track_obj)
            existing_isrcs.add(isrc)

        ingested_tracks.append(track_obj)

    # 1. Upsert into db.releases first so build_creator_albums incorporates it immediately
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
        "contentAdvisory": project.get("contentAdvisory") or (payload.globalRights.get("contentAdvisory", "Clean") if payload.globalRights else "Clean"),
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
        or current_user.get("is_admin") is True
        or "admin" in (current_user.get("roles") or [])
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

    artist_doc = {
        "id": artist_id,
        "subdomain": clean_sub,
        "name": payload.name.strip(),
        "role": payload.role or "Primary Artist",
        "genre": payload.genre or "Afro-fusion",
        "bio": payload.bio or f"Official artist profile for {payload.name}.",
        "avatar": payload.avatar or get_authoritative_cover(clean_sub),
        "is_default": payload.is_default or False,
        "owner_id": owner_id,
        "updated_at": now
    }

    db.artists.update_one(
        {"$or": [{"subdomain": clean_sub}, {"id": artist_id}]},
        {"$set": artist_doc, "$setOnInsert": {"created_at": now}},
        upsert=True
    )

    # Initialize default catalog tracks for this artist if not present
    existing_tracks = db.catalog_tracks.find_one({"subdomain": clean_sub})
    if not existing_tracks or not existing_tracks.get("tracks"):
        init_tracks = get_default_catalog_tracks(payload.name.strip())
        _sync_tracks_to_all_collections(clean_sub, init_tracks)

    cursor = db.artists.find({}).sort("created_at", 1)
    all_artists = []
    for d in cursor:
        d["id"] = str(d.get("id") or d.get("_id"))
        d.pop("_id", None)
        all_artists.append(d)

    return {
        "status": "success",
        "message": f"Successfully created artist '{payload.name}' ({clean_sub}).",
        "artist": artist_doc,
        "artists": all_artists
    }


@router.put("/artists/{artist_id}", response_model=Dict[str, Any])
def update_artist_profile(artist_id: str, payload: ArtistPayload, current_user: Optional[dict] = Depends(get_optional_user)):
    """Edit an existing artist profile in the roster."""
    clean_sub = re.sub(r"[^a-zA-Z0-9_-]", "", payload.subdomain.lower().strip())
    _assert_catalog_subdomain_ownership(clean_sub or artist_id.replace("art_", "").lower().strip(), current_user)
    now = datetime.now(timezone.utc)

    update_fields = {
        "name": payload.name.strip(),
        "role": payload.role or "Primary Artist",
        "genre": payload.genre or "Afro-fusion",
        "bio": payload.bio,
        "avatar": payload.avatar,
        "updated_at": now
    }
    if clean_sub:
        update_fields["subdomain"] = clean_sub

    res = db.artists.update_one(
        {"$or": [{"id": artist_id}, {"subdomain": artist_id.replace("art_", "")}]},
        {"$set": update_fields}
    )
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail=f"Artist '{artist_id}' not found.")

    cursor = db.artists.find({}).sort("created_at", 1)
    all_artists = []
    for d in cursor:
        d["id"] = str(d.get("id") or d.get("_id"))
        d.pop("_id", None)
        all_artists.append(d)

    return {
        "status": "success",
        "message": f"Updated artist '{payload.name}'.",
        "artists": all_artists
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

    cursor = db.artists.find({}).sort("created_at", 1)
    all_artists = []
    for d in cursor:
        d["id"] = str(d.get("id") or d.get("_id"))
        d.pop("_id", None)
        all_artists.append(d)

    return {
        "status": "success",
        "message": f"Deleted artist '{artist_id}'.",
        "artists": all_artists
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

