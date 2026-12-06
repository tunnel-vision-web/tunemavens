"""Pydantic models for the TuneMavens backend.

Includes the User shape (extended with `dashboard_layout` per §9.6) and the three
new collections introduced in DOCUMENTATION.md §9.7:
  - publishing_deals
  - distribution_deals
  - catalogue_acquisitions

Phase 1 ships the models only — no business logic, no cascade, no contract gen.
Those land in Phase 7 / Phase 8.
"""
from __future__ import annotations

import secrets
from datetime import datetime, timezone
from typing import Annotated, Any, Dict, List, Optional

from bson import ObjectId
from pydantic import BaseModel, BeforeValidator, ConfigDict, EmailStr, Field


# --- ObjectId helpers (PyObjectId pattern from system guidelines) ---
def _coerce_objectid(v: Any) -> str:
    if isinstance(v, ObjectId):
        return str(v)
    if isinstance(v, str):
        return v
    raise TypeError(f"Cannot coerce {type(v).__name__} to ObjectId string")


PyObjectId = Annotated[str, BeforeValidator(_coerce_objectid)]


class BaseDocument(BaseModel):
    """Common base — maps Mongo `_id` -> `id` and provides to_mongo/from_mongo."""

    model_config = ConfigDict(populate_by_name=True, arbitrary_types_allowed=True)

    id: Optional[PyObjectId] = Field(default=None, alias="_id")

    @classmethod
    def from_mongo(cls, doc: Optional[dict]):
        if doc is None:
            return None
        return cls.model_validate(doc)

    def to_mongo(self) -> dict:
        data = self.model_dump(by_alias=True, exclude_none=True)
        if data.get("_id") is None:
            data.pop("_id", None)
        return data


# ======================================================================
# Users (existing collection; we add dashboard_layout per §9.6)
# ======================================================================
class User(BaseDocument):
    email: EmailStr
    password_hash: Optional[str] = None
    name: Optional[str] = None
    first_name: Optional[str] = ""
    last_name: Optional[str] = ""
    phone: Optional[str] = ""
    role: str = "creator"  # creator | consumer | label | dj | studio | corporate | media_house | admin
    roles: List[str] = Field(default_factory=lambda: ["creator"])
    persona: Optional[str] = "creator"
    admin_role: Optional[str] = ""
    is_admin: bool = False
    suspended: bool = False
    portal: Optional[str] = "music"
    pro_verified: bool = False
    plan: str = "starter"  # starter | professional | business | enterprise | free | creator | pro
    credits: int = 0
    brand_name: Optional[str] = None
    country: Optional[str] = None
    signup_page: Optional[str] = None
    signup_source: Optional[str] = None
    utm_medium: Optional[str] = None
    utm_campaign: Optional[str] = None
    bio: Optional[str] = None
    apps: List[str] = Field(default_factory=list)  # existing field — App Marketplace activation
    dashboard_layout: Optional[dict] = None  # §9.6 — per-user panel arrangement
    referred_by_ref_code: Optional[str] = None
    referred_by_affiliate_id: Optional[str] = None
    reachout_token: Optional[str] = None
    reachout_campaign_id: Optional[str] = None
    preferences: Optional[Dict[str, Any]] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class UserPublic(BaseModel):
    """Sanitised user shape returned to the frontend (no password_hash)."""

    id: str
    email: EmailStr
    name: Optional[str] = None
    first_name: Optional[str] = ""
    last_name: Optional[str] = ""
    phone: Optional[str] = ""
    role: str = "creator"
    roles: List[str] = Field(default_factory=lambda: ["creator"])
    persona: Optional[str] = "creator"
    admin_role: Optional[str] = ""
    is_admin: Optional[bool] = False
    suspended: Optional[bool] = False
    portal: Optional[str] = "music"
    pro_verified: bool = False
    plan: str = "starter"
    credits: int = 0
    brand_name: Optional[str] = None
    country: Optional[str] = None
    signup_page: Optional[str] = None
    signup_source: Optional[str] = None
    utm_medium: Optional[str] = None
    utm_campaign: Optional[str] = None
    referred_by_ref_code: Optional[str] = None
    preferences: Optional[Dict[str, Any]] = None
    bio: Optional[str] = None
    apps: List[str] = Field(default_factory=list)
    dashboard_layout: Optional[dict] = None


# ======================================================================
# Auth request shapes
# ======================================================================
class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8)
    name: Optional[str] = None
    persona: Optional[str] = "creator"
    role: Optional[str] = "creator"
    roles: Optional[List[str]] = None
    portal: Optional[str] = "music"
    brand_name: Optional[str] = None
    country: Optional[str] = None
    signup_page: Optional[str] = None
    signup_source: Optional[str] = None
    utm_medium: Optional[str] = None
    utm_campaign: Optional[str] = None
    ref_code: Optional[str] = None
    reachout_token: Optional[str] = None
    preferences: Optional[Dict[str, Any]] = None
    sandbox: Optional[bool] = False  # test/sandbox sign-ups never send email


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class AuthResponse(BaseModel):
    user: UserPublic
    access_token: str
    token_type: str = "bearer"


# ======================================================================
# Dashboard layout (§9.6 — per-user custom panel ordering)
# ======================================================================
class DashboardLayoutUpdate(BaseModel):
    dashboard_layout: dict


class GeneratedAsset(BaseModel):
    id: Optional[PyObjectId] = Field(default=None, alias="_id")
    user_id: str
    media_type: str  # 'image' | 'video'
    media_url: str
    prompt: str
    aspect_ratio: Optional[str] = "1:1"
    duration_seconds: Optional[int] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    model_config = ConfigDict(populate_by_name=True, arbitrary_types_allowed=True)

    def to_mongo(self) -> dict:
        data = self.model_dump(by_alias=True, exclude_none=True)
        if data.get("_id") is None:
            data.pop("_id", None)
        return data


class AssetUpdateRequest(BaseModel):
    prompt: str


# ======================================================================
# §9.7 — publishing_deals
# ======================================================================
class PublisherShareSplit(BaseModel):
    tunemavens_pct: float = 50.0
    creator_publisher_pct: float = 50.0
    copublisher_partner_pct: Optional[float] = None


class WriterCreditShare(BaseModel):
    applies: bool = False
    pct: float = 0.0
    contributors: List[str] = Field(default_factory=list)


class PublishingDeal(BaseDocument):
    creator_id: PyObjectId
    tier: str  # 'standard_admin' | 'full_service_copub'
    copublisher_partner_id: Optional[PyObjectId] = None
    publisher_share_split: PublisherShareSplit = Field(default_factory=PublisherShareSplit)
    writer_credit_share: WriterCreditShare = Field(default_factory=WriterCreditShare)
    recoupment_balance: float = 0.0
    status: str = "active"  # 'active' | 'superseded' | 'terminated'
    superseded_at: Optional[datetime] = None
    contract_id: Optional[PyObjectId] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


# ======================================================================
# §9.7 — distribution_deals
# ======================================================================
class DistributionDeal(BaseDocument):
    creator_id: Optional[PyObjectId] = None
    path: str  # 'standard_fee_matched' | 'tunemavens_native' | 'label_negotiated'
    fee_structure: str  # 'flat_fee' | 'rev_share'
    tunemavens_split_pct: Optional[float] = None  # 45 for native default
    creator_split_pct: Optional[float] = None  # 55 for native default
    label_name: Optional[str] = None
    roster_size: Optional[int] = None
    territory: Optional[str] = "Worldwide"
    term_years: Optional[int] = 3
    advance_amount: Optional[float] = 0.0
    dsp_priority: Optional[str] = "Tier-1 Direct DSP Pitching"
    negotiation_history: List[dict] = Field(default_factory=list)
    status: str = "active"  # 'active' | 'superseded' | 'terminated'
    superseded_at: Optional[datetime] = None
    contract_id: Optional[PyObjectId] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


# ======================================================================
# §9.7 — catalogue_acquisitions (recoupment ledger)
# ======================================================================
class CatalogueAcquisition(BaseDocument):
    creator_id: Optional[PyObjectId] = None
    deal_type: str  # 'catalogue_purchase' | 'publishing_advance' | 'distribution_advance' | 'sync_advance'
    original_amount: float
    recouped_to_date: float = 0.0
    remaining_balance: float
    cross_collateralized: bool = False
    artist_name: Optional[str] = None
    catalogue_title: Optional[str] = None
    track_count: Optional[int] = None
    recoupment_rate_pct: Optional[float] = 50.0
    status: Optional[str] = "active"  # 'active' | 'recouped' | 'liquidated'
    passport_id: Optional[str] = None  # 'TM-ACQ-YYYY-XXXX'
    linked_contract_id: Optional[PyObjectId] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


# ======================================================================
# Domain Mappings (admin-only) — maps in-app routes to public subdomains
# ======================================================================
class DomainMapping(BaseModel):
    id: Optional[str] = None
    key: str                       # unique stable id (e.g. 'native-app-tunemavens')
    label: str                     # human-readable name
    category: str                  # 'native-app' | 'dashboard-app' | 'ai-tool' | 'subdomain-portal'
    path: str                      # local SPA route (e.g. '/native-apps/tunemavens')
    subdomain: str                 # e.g. 'app' -> app.tunemavens.com
    enabled: bool = True
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_by: Optional[str] = None

    model_config = ConfigDict(populate_by_name=True, arbitrary_types_allowed=True)

    @classmethod
    def from_mongo(cls, doc: Optional[dict]):
        if doc is None:
            return None
        d = dict(doc)
        if "_id" in d:
            d["id"] = str(d["_id"])
        return cls.model_validate(d)

    def to_mongo(self) -> dict:
        data = self.model_dump(exclude_none=True)
        if "id" in data:
            val = data.pop("id")
            if ObjectId.is_valid(val):
                data["_id"] = ObjectId(val)
            else:
                data["_id"] = val
        return data


class DomainMappingUpdate(BaseModel):
    label: Optional[str] = None
    subdomain: Optional[str] = None
    enabled: Optional[bool] = None


class DomainMappingCreate(BaseModel):
    key: str
    label: str
    category: str
    path: str
    subdomain: str
    enabled: bool = True



# ======================================================================
# §9.8 — Onboarding responses & the AI Recommendation Agent
# ======================================================================
class OnboardingResponse(BaseModel):
    """Free-form yet structured questionnaire captured on first-run.

    Every field is optional so users can skip and revise. Users can pick
    MULTIPLE values for goal-type questions and add a free-form "other"
    per question so the AI Recommendation Agent can search for the
    closest best solution.
    """
    # Multi-select fields (user can pick more than one)
    primary_goal: List[str] = Field(default_factory=list)
    revenue_focus: List[str] = Field(default_factory=list)
    # Single-select fields (mutually exclusive by nature)
    release_cadence: Optional[str] = None       # 0 | 1-3 | 4-10 | 10+
    distribution_setup: Optional[str] = None    # none | diy_aggregator | label_deal | self_distributed
    team_size: Optional[str] = None             # solo | 2-5 | 6-20 | 20+
    country: Optional[str] = None               # ISO 3166-1 alpha-2
    # Per-question "Other" free-text — the LLM reads these to find the
    # closest best solution even when the user didn't pick a preset option.
    primary_goal_other: Optional[str] = None
    revenue_focus_other: Optional[str] = None
    release_cadence_other: Optional[str] = None
    distribution_setup_other: Optional[str] = None
    team_size_other: Optional[str] = None
    # Overall free-form note
    freeform_notes: Optional[str] = None
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class ActivityEvent(BaseModel):
    """A single behaviour signal — tab visits, deal creations, activations."""
    kind: str                                   # tab_visit | deal_created | app_activated | app_deactivated | stripe_progress
    ref: Optional[str] = None                   # tab id / deal type / slug etc.
    meta: Optional[dict] = None
    at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class Recommendation(BaseModel):
    """A single ranked app pick returned by the Recommendation Agent."""
    slug: str
    rationale: str
    priority: int                               # 1 = strongest pick
    source: str = "rules"                       # rules | llm


# ======================================================================
# Contracts & Negotiation
# ======================================================================
# Every publishing / distribution / catalogue-acquisition election that
# reaches the point of a signed agreement flows through a `Contract`. The
# owner drafts it, invites the other parties, everyone can propose edits
# to negotiable clauses, and each party signs when they're happy. Clauses
# flagged non_negotiable are locked because they encode industry-standard
# music-business legal protections (writer credit share floor,
# indemnity boilerplate, governing law, etc.).
class ContractProposal(BaseModel):
    proposed_by: str            # user_id
    proposed_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    new_body: str
    note: Optional[str] = None
    status: str = "pending"    # 'pending' | 'accepted' | 'rejected'
    resolved_by: Optional[str] = None
    resolved_at: Optional[datetime] = None


class ContractClause(BaseModel):
    id: str                     # short slug within contract
    title: str
    body: str
    negotiable: bool = True
    non_negotiable_reason: Optional[str] = None
    proposals: List[ContractProposal] = Field(default_factory=list)


class ContractInvitee(BaseModel):
    email: str
    role: str = "counterparty"  # 'counterparty' | 'witness' | 'legal_review'
    channel: str = "email"      # 'email' | 'whatsapp' | 'sms' | 'in_app'
    invited_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    signed_at: Optional[datetime] = None
    accepted_at: Optional[datetime] = None
    user_id: Optional[str] = None  # populated when the invitee has an account


class Contract(BaseDocument):
    owner_id: PyObjectId
    kind: str                   # 'publishing' | 'distribution' | 'catalogue_acquisition'
    linked_deal_id: Optional[str] = None
    title: str
    status: str = "draft"      # 'draft' | 'negotiating' | 'signed' | 'cancelled'
    clauses: List[ContractClause] = Field(default_factory=list)
    invitees: List[ContractInvitee] = Field(default_factory=list)
    owner_signed_at: Optional[datetime] = None
    share_token: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


# ======================================================================
# Track B - Commerce Schemas (Events, Tickets, Storefront)
# ======================================================================
class Event(BaseDocument):
    creator_id: PyObjectId
    title: str
    description: Optional[str] = None
    payment_mode: str = "paid"  # 'paid' | 'free_rsvp'
    price: float = 0.0
    date: datetime
    location: str
    capacity: int
    seating_capacity: Optional[int] = None
    standing_capacity: Optional[int] = None
    guest_limit_policy: str = "open"  # 'open' | 'strict_plus_1' | 'strict_plus_2'
    max_additional_guests: Optional[int] = None
    tickets_sold: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class Ticket(BaseDocument):
    event_id: PyObjectId
    user_id: PyObjectId
    qr_token: str
    scanned: bool = False
    scanned_at: Optional[datetime] = None
    purchased_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class Product(BaseDocument):
    creator_id: PyObjectId
    title: str
    description: Optional[str] = None
    price: float
    type: str  # 'physical' | 'digital'
    stock: Optional[int] = None  # None for unlimited digital files
    file_url: Optional[str] = None  # Download link if digital
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class Order(BaseDocument):
    product_id: PyObjectId
    user_id: PyObjectId
    quantity: int
    total_amount: float
    shipping_address: Optional[str] = None
    status: str = "pending"  # 'pending' | 'completed' | 'shipped' | 'refunded'
    download_token: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class CrmCampaign(BaseDocument):
    name: Optional[str] = None
    title: Optional[str] = None
    subject: str
    body: str
    target_roles: List[str] = Field(default_factory=list)
    segment: Optional[str] = "all"
    channels: List[str] = Field(default_factory=lambda: ["email", "in_app"])
    cta_label: Optional[str] = "View Details"
    cta_url: Optional[str] = "/"
    recipient_count: int = 0
    stats: Optional[dict] = Field(default_factory=lambda: {"sent": 0, "delivered": 0, "opened": 0, "clicked": 0, "replied": 0})
    status: str = "draft"  # 'draft' | 'dispatched' | 'active'
    dispatched_at: Optional[datetime] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class CmsLayout(BaseDocument):
    layout_id: str
    data: dict
    version: int = 1
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class CmsLayoutHistory(BaseDocument):
    layout_id: str
    data: dict
    version: int
    updated_by: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class DjPoolTrack(BaseDocument):
    user_id: str
    title: str
    artist: str
    bpm: int
    key: str
    genre: str
    audio_url: str
    allowed_regions: List[str] = Field(default_factory=list)
    downloads_count: int = 0
    version_type: Optional[str] = "Extended Mix"
    energy_level: Optional[int] = 7
    duration_seconds: Optional[int] = 240
    stems_available: Optional[bool] = False
    lossless_format: Optional[str] = "24-bit WAV"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class DjFeedback(BaseDocument):
    dj_id: str
    track_id: str
    rating: int
    dancefloor_response: str
    review_text: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class DjClearanceRequest(BaseDocument):
    dj_id: Optional[str] = None
    track_id: str
    title: str
    dj_name: str
    venue: str
    event_date: Optional[str] = None
    remix_type: Optional[str] = "bootleg_remix"
    certificate_id: Optional[str] = None
    status: str = "pending"
    approved_at: Optional[datetime] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


# ======================================================================
# Corporate & Brand Advertising Models
# ======================================================================
class DjMixTrackItem(BaseModel):
    id: str = Field(default_factory=lambda: secrets.token_hex(4))
    track_id: Optional[str] = None
    title: str
    artist: str
    ip_owner_name: str = "IP Owner"
    ip_owner_email: str = ""
    start_time: int = 0
    end_time: int = 0
    duration_seconds: int = 0
    split_percentage: float = 0.0
    clearance_status: str = "pending"  # pending | requested | signed | self_owned | declined
    contract_id: Optional[str] = None
    signed_at: Optional[datetime] = None
    signature_name: Optional[str] = None
    signature_hash: Optional[str] = None
    genre: Optional[str] = None
    bpm: Optional[int] = None
    key: Optional[str] = None
    isrc: Optional[str] = None
    rights_owner_phone: Optional[str] = None
    notes: Optional[str] = None
    last_reminded_at: Optional[datetime] = None
    reminder_count: int = 0


class DjMix(BaseDocument):
    user_id: str
    dj_name: str
    title: str
    description: Optional[str] = ""
    genre: str = "Electronic"
    bpm_avg: Optional[int] = 124
    duration_seconds: int = 3600
    audio_url: str
    artwork_url: Optional[str] = ""
    creation_type: str = "curated_mix"  # curated_mix | remix_original_beat | original_creation
    is_original_ip_only: bool = False
    is_remix_original_beat: bool = False
    original_song_title: Optional[str] = None
    original_song_artist: Optional[str] = None
    remix_beat_description: Optional[str] = None
    commercial_price: float = 4.99
    recommended_price: Optional[float] = None
    currency: str = "USD"
    status: str = "draft"  # draft | clearance_pending | all_cleared | published
    sale_locked: bool = True
    free_to_stream: bool = True
    streaming_mode: str = "free_promotional"  # free_promotional | commercial
    ip_credits_mandatory: bool = True
    tracklist: List[DjMixTrackItem] = Field(default_factory=list)
    dj_split_percentage: float = 40.0
    track_owners_split_percentage: float = 50.0
    platform_fee_percentage: float = 10.0
    self_certification_signature: Optional[str] = None
    all_cleared_at: Optional[datetime] = None
    published_at: Optional[datetime] = None
    plays_count: int = 0
    sales_count: int = 0
    total_revenue: float = 0.0
    communication_log: List[dict] = Field(default_factory=list)
    clearance_policy: Optional[dict] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class CorporateAdRate(BaseDocument):
    slug: str
    name: str
    tier_badge: str
    price_usd: float
    credits: int
    cpm_usd: float
    guaranteed_impressions: int
    duration_days: int
    formats: List[str] = Field(default_factory=list)
    features: List[str] = Field(default_factory=list)
    is_popular: bool = False
    cta: str = "Book Ad Spot"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class CorporateAdCampaign(BaseDocument):
    brand_name: str
    company_name: Optional[str] = None
    contact_email: str
    contact_phone: Optional[str] = None
    user_id: Optional[str] = None
    tier_slug: str
    tier_name: str
    budget_usd: float
    credits_allocated: int = 0
    spot_duration_seconds: int = 15  # 15 | 30
    audio_asset_url: Optional[str] = None
    companion_banner_url: Optional[str] = None
    destination_url: Optional[str] = None
    promo_code: Optional[str] = None
    target_regions: List[str] = Field(default_factory=list)
    target_genres: List[str] = Field(default_factory=list)
    status: str = "in_review"  # 'draft' | 'in_review' | 'active' | 'paused' | 'completed'
    impressions_delivered: int = 0
    quartile_25_count: int = 0
    quartile_50_count: int = 0
    quartile_75_count: int = 0
    completions_delivered: int = 0
    clicks_delivered: int = 0
    ctr: float = 0.0
    leads_generated: int = 0
    flight_certificate_id: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class AdImpressionLog(BaseDocument):
    campaign_id: str
    brand_name: Optional[str] = None
    event_type: str  # 'impression' | 'quartile_25' | 'quartile_50' | 'quartile_75' | 'completion' | 'click' | 'skip'
    listener_id: Optional[str] = "guest_listener"
    track_context: Optional[str] = None
    client_platform: Optional[str] = "tunestream_web"
    geo_country: Optional[str] = "KE"
    spot_duration_seconds: int = 15
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class AdInjectionConfig(BaseDocument):
    enabled: bool = True
    interval_tracks: int = 3
    min_seconds_between_ads: int = 300
    max_ads_per_hour: int = 4
    unskippable_duration_sec: int = 15
    allow_vip_opt_out: bool = True
    free_tier_only: bool = True
    cpm_base_usd: float = 14.99
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class CorporateAdInquiry(BaseDocument):
    reference_code: str
    brand_name: str
    contact_name: str
    contact_email: str
    contact_phone: Optional[str] = None
    tier_slug: str
    target_region: Optional[str] = None
    target_genre: Optional[str] = None
    estimated_budget: Optional[str] = None
    notes: Optional[str] = None
    status: str = "pending"  # 'pending' | 'contacted' | 'booked'
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


# ======================================================================
# Role Tier Packages & Commercial Inquiries for all platform personas
# ======================================================================
class RoleTierPackage(BaseDocument):
    role: str  # 'creator' | 'label' | 'supervisor' | 'dj' | 'media_house' | 'consumer' | 'corporate'
    slug: str
    name: str
    tier_badge: str
    price_usd: float
    billing_period: str = "month"  # "month" | "year" | "one_time" | "30_days"
    credits: int = 0
    key_metric: Optional[str] = None
    features: List[str] = Field(default_factory=list)
    deliverables: List[str] = Field(default_factory=list)
    is_popular: bool = False
    cta: str = "Get Started"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class RoleInquiry(BaseDocument):
    reference_code: str
    role: str
    organization_name: Optional[str] = None
    contact_name: str
    contact_email: str
    contact_phone: Optional[str] = None
    user_id: Optional[str] = None
    tier_slug: str
    tier_name: Optional[str] = None
    estimated_budget: Optional[str] = None
    target_region: Optional[str] = None
    target_genre: Optional[str] = None
    catalog_or_audience_size: Optional[str] = None
    notes: Optional[str] = None
    status: str = "pending"  # 'pending' | 'contacted' | 'booked' | 'active'
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


# ======================================================================
# Phase 4.5 & 5.5: Social Graph, Activity Feed & Wall of Fame Models
# ======================================================================
class UserFollow(BaseDocument):
    follower_id: str
    followee_id: str
    kind: str = "follow"  # 'follow' | 'subscribe'
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class UserLike(BaseDocument):
    user_id: str
    target_kind: str  # 'post' | 'profile' | 'song' | 'creator' | 'album' | 'featured_profile'
    target_id: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class ActivityEvent(BaseDocument):
    user_id: Optional[str] = None
    ref: Optional[str] = None
    meta: Optional[dict] = None
    kind: str  # 'listen' | 'download' | 'tip' | 'follow' | 'like' | 'subscribe' | 'deal' | 'wall_of_fame_featured' | 'contract_signed'
    target_id: Optional[str] = None
    target_name: Optional[str] = None
    actor_name: Optional[str] = None
    actor_role: Optional[str] = None
    metadata: Dict[str, Any] = Field(default_factory=dict)
    visibility: str = "public"  # 'public' | 'connections' | 'private'
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class PrivacySettings(BaseModel):
    listens: str = "public"  # 'public' | 'connections' | 'private'
    downloads: str = "public"
    tips: str = "public"
    deals: str = "public"
    follows: str = "public"
    second_degree_visible: bool = True
    industry_only_profile: bool = False


class FeaturedProfile(BaseDocument):
    subject_name: str
    role: str = "creator"  # 'creator' | 'producer' | 'supervisor' | 'label' | 'dj' | 'exec'
    subject_email: Optional[str] = None
    phone: Optional[str] = None
    youtube_channel_handle: Optional[str] = None
    youtube_video_id: Optional[str] = None
    youtube_video_title: Optional[str] = None
    youtube_thumbnail_url: Optional[str] = None
    youtube_views_formatted: Optional[str] = None
    bio: str = ""
    media_type: str = "video"  # 'video' | 'image'
    image_url: Optional[str] = None
    social_links: Dict[str, str] = Field(default_factory=dict)
    claimed_user_id: Optional[str] = None
    has_epk: bool = False
    epk_slug: Optional[str] = None
    epk_invite_sent_at: Optional[datetime] = None
    epk_invite_count: int = 0
    state: str = "pending"  # 'pending' | 'invited' | 'claimed' | 'declined' | 'expired'
    claim_token: Optional[str] = None
    invited_at: Optional[datetime] = None
    claimed_at: Optional[datetime] = None
    visible: bool = False  # true only if state == 'claimed'
    created_by_admin_id: Optional[str] = None
    tags: List[str] = Field(default_factory=list)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))





# --- Phase 10: Media House Routing & Broadcast Syndication Models ---

class BroadcastChannel(BaseDocument):
    name: str
    call_sign: str
    media_type: str = "fm_radio"  # 'fm_radio' | 'linear_tv' | 'satellite_radio' | 'digital_stream'
    frequency: Optional[str] = "98.4 MHz"
    stream_url: Optional[str] = "https://stream.tunemavens.com/pulse984.aac"
    region: str = "KE"  # 'KE' | 'NG' | 'ZA' | 'US' | 'GLOBAL'
    pro_affiliation: str = "MCSK"  # 'MCSK' | 'ASCAP' | 'BMI' | 'SAMRO'
    pro_license_id: Optional[str] = "MCSK-BCAST-2026-984"
    active_listeners: int = 145000
    is_on_air: bool = True
    current_track_title: Optional[str] = "Afrobeats Elevation"
    current_artist: Optional[str] = "Burna Boy ft. Wizkid"
    current_isrc: Optional[str] = "QM4TX2600101"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class BroadcastQueueItem(BaseDocument):
    channel_id: str
    title: str
    artist: str
    isrc: str
    duration_seconds: int = 210
    rotation_tier: str = "heavy"  # 'heavy' | 'medium' | 'light' | 'ad_spot' | 'station_id'
    daypart: str = "morning_drive"  # 'morning_drive' | 'midday' | 'afternoon_rush' | 'evening_prime' | 'overnight'
    stem_preference: str = "master"  # 'master' | 'clean_radio_edit' | 'instrumental' | 'acapella'
    ad_flight_id: Optional[str] = None
    scheduled_time: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    status: str = "queued"  # 'queued' | 'playing' | 'played' | 'skipped'
    order_index: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class BroadcastLog(BaseDocument):
    channel_id: str
    channel_name: str
    title: str
    artist: str
    isrc: str
    iswc: Optional[str] = None
    writers: List[str] = Field(default_factory=list)
    publishers: List[str] = Field(default_factory=list)
    pro_affiliation: str = "MCSK"
    rotation_tier: str = "heavy"
    daypart: str = "morning_drive"
    played_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    duration_played: int = 210
    verified: bool = True
    airplay_certificate: str = ""
    tamper_seal: str = ""
    estimated_royalty: float = 12.50
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class CueSheetExport(BaseDocument):
    channel_id: str
    channel_name: str
    pro_target: str = "MCSK"  # 'MCSK' | 'ASCAP' | 'BMI' | 'SAMRO'
    period: str = "2026-11"
    total_spins: int = 0
    total_duration_minutes: int = 0
    tracks_count: int = 0
    compliance_score: float = 99.8
    export_format: str = "DDEX-BCAST-CUE"
    file_payload: Optional[str] = None
    status: str = "certified"  # 'certified' | 'submitted'
    generated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
