"""Usage-Based AI Billing & Metering Router."""
from typing import Any, Dict, Optional

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from auth import get_current_user
from services.usage_metering_service import get_user_usage_summary, record_ai_usage

router = APIRouter(prefix="/api/usage", tags=["usage"])


class UsageRecordRequest(BaseModel):
    product: str = Field(description="e.g. social_ai, brand_kit_ai, smart_crm")
    operation: str = Field(description="e.g. art_generate, video_generate, logo_render")
    units: int = Field(default=1, ge=1)
    credits_charged: int = Field(default=0, ge=0)
    idempotency_key: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None


@router.get("/summary")
def usage_summary(current_user: dict = Depends(get_current_user)):
    """Returns aggregated AI usage metrics for the authenticated user."""
    return get_user_usage_summary(str(current_user["_id"]))


@router.post("/record")
def record_usage_event(
    payload: UsageRecordRequest,
    current_user: dict = Depends(get_current_user),
):
    """Records a metered AI usage event for the authenticated user."""
    return record_ai_usage(
        user_id=str(current_user["_id"]),
        product=payload.product,
        operation=payload.operation,
        units=payload.units,
        credits_charged=payload.credits_charged,
        idempotency_key=payload.idempotency_key,
        metadata=payload.metadata,
    )
