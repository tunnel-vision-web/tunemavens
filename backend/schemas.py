"""Shared Pydantic Schemas for TuneMavens Auth, Admin Console, and Mother-CMS."""
from __future__ import annotations

from typing import Any, Dict, List, Optional
from pydantic import BaseModel, EmailStr, Field


class UserResponse(BaseModel):
    id: str
    email: str
    name: Optional[str] = ""
    first_name: Optional[str] = ""
    last_name: Optional[str] = ""
    phone: Optional[str] = ""
    plan: Optional[str] = "starter"
    credits: int = 0
    apps: List[str] = Field(default_factory=list)
    portal: Optional[str] = "artists"
    brand_name: Optional[str] = ""
    artist_name: Optional[str] = ""
    stage_name: Optional[str] = ""
    bio: Optional[str] = ""
    country: Optional[str] = "KE"
    created_at: Optional[str] = ""
    avatar: Optional[str] = ""
    preferred_channel: Optional[str] = "email"
    admin_role: Optional[str] = ""
    is_admin: Optional[bool] = False
    persona: Optional[str] = "creator"
    secondary_personas: List[str] = Field(default_factory=list)
    role: Optional[str] = "creator"
    roles: List[str] = Field(default_factory=list)
    suspended: Optional[bool] = False


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class CmsAiAssistRequest(BaseModel):
    key_id: str
    current_text: Optional[str] = ""
    prompt: Optional[str] = ""
    tone: Optional[str] = "hype"
    target_portal: Optional[str] = "artists"


class SystemSettingsSchema(BaseModel):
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
