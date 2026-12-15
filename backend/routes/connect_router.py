"""Stripe Connect Router for Creator Payouts, Tipping & Sync Licensing Splits.

Follows the tailored Stripe Implementation Plan for The Intermaven Network:
- Marketplace model using Separate Charges and Transfers (no on_behalf_of).
- Connected accounts configured with controller responsibilities:
  - fees.payer = "application"
  - losses.payments = "application"
  - stripe_dashboard.type = "express"
  - capabilities.transfers = {"requested": True} (no card_payments for marketplace recipients)
- Cross-border payouts supported via recipient service agreement when country != "US".
- Embedded Components support (AccountSession) + Express Dashboard login links.
- Strict webhook signature verification and idempotency via db.processed_webhook_events.
"""
from datetime import datetime, timezone
import logging
import os
import secrets
from typing import Optional

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, Field

from auth import get_current_user
import config
from config import db
from services import ledger_service

logger = logging.getLogger("connect_router")

router = APIRouter(prefix="/api/connect", tags=["connect"])

STRIPE_API_KEY = os.environ.get("STRIPE_API_KEY") or os.environ.get("STRIPE_SECRET_KEY")
STRIPE_CONNECT_WEBHOOK_SECRET = (
    os.environ.get("STRIPE_CONNECT_WEBHOOK_SECRET") or os.environ.get("STRIPE_WEBHOOK_SECRET")
)

try:
    import stripe
    if STRIPE_API_KEY:
        stripe.api_key = STRIPE_API_KEY
    STRIPE_AVAILABLE = True
except ImportError:
    STRIPE_AVAILABLE = False


def _require_stripe():
    stripe_key = os.environ.get("STRIPE_API_KEY") or os.environ.get("STRIPE_SECRET_KEY") or STRIPE_API_KEY
    if not (STRIPE_AVAILABLE and stripe_key):
        raise HTTPException(
            status_code=503,
            detail="Stripe Connect is not configured. Set STRIPE_API_KEY on the server.",
        )
    stripe.api_key = stripe_key


def _normalize_user_id(user_id):
    if isinstance(user_id, ObjectId):
        return user_id
    try:
        return ObjectId(str(user_id))
    except Exception:
        return str(user_id)


class CreateConnectAccountRequest(BaseModel):
    country: str = Field(default="US", min_length=2, max_length=2)
    business_type: str = Field(default="individual")


class CreateTransferRequest(BaseModel):
    recipient_user_id: str
    amount_usd: float = Field(gt=0)
    transfer_group: Optional[str] = None
    description: Optional[str] = "Intermaven creator payout"
    idempotency_key: Optional[str] = None


@router.post("/accounts")
def create_connect_account(
    payload: CreateConnectAccountRequest,
    current_user: dict = Depends(get_current_user),
):
    """Creates or returns the authenticated creator's Stripe Connect Express recipient account."""
    existing_account_id = current_user.get("stripe_connect_account_id")
    if existing_account_id:
        return {
            "account_id": existing_account_id,
            "already_exists": True,
            "status": current_user.get("stripe_connect_status", "pending"),
        }

    _require_stripe()
    country = payload.country.upper().strip()
    user_id = str(current_user["_id"])

    create_params = {
        "country": country,
        "email": current_user.get("email"),
        "business_type": payload.business_type,
        "controller": {
            "fees": {"payer": "application"},
            "losses": {"payments": "application"},
            "stripe_dashboard": {"type": "express"},
        },
        "capabilities": {
            "transfers": {"requested": True},
        },
        "metadata": {
            "user_id": user_id,
            "platform": "intermaven_network",
        },
    }
    # Cross-border payouts outside the US platform require recipient service agreement
    if country != "US":
        create_params["tos_acceptance"] = {"service_agreement": "recipient"}

    try:
        account = stripe.Account.create(**create_params)
    except Exception as e:
        logger.error(f"[Connect] Failed to create connected account for user {user_id}: {e}")
        raise HTTPException(status_code=400, detail=f"Unable to create Connect account: {e}")

    now = datetime.now(timezone.utc)
    db.users.update_one(
        {"_id": _normalize_user_id(user_id)},
        {
            "$set": {
                "stripe_connect_account_id": account.id,
                "stripe_connect_country": country,
                "stripe_connect_status": "onboarding_required",
                "updated_at": now,
            }
        },
    )

    return {
        "account_id": account.id,
        "already_exists": False,
        "country": country,
        "status": "onboarding_required",
    }


@router.post("/account-session")
def create_account_session(current_user: dict = Depends(get_current_user)):
    """Creates a Stripe AccountSession client_secret for @stripe/connect-js embedded components."""
    account_id = current_user.get("stripe_connect_account_id")
    if not account_id:
        raise HTTPException(status_code=404, detail="No Connect account found. Create one first.")

    _require_stripe()
    try:
        session = stripe.AccountSession.create(
            account=account_id,
            components={
                "account_onboarding": {"enabled": True},
                "notification_banner": {"enabled": True},
                "payouts": {"enabled": True},
                "balances": {"enabled": True},
            },
        )
        return {"client_secret": session.client_secret, "account_id": account_id}
    except Exception as e:
        logger.error(f"[Connect] AccountSession creation failed for {account_id}: {e}")
        raise HTTPException(status_code=400, detail=f"Unable to create Connect session: {e}")


class WithdrawPayoutRequest(BaseModel):
    credits: int = Field(ge=500, description="Minimum 500 credits ($5.00 USD) per Stripe payout")


@router.post("/onboarding-link")
def create_onboarding_link(current_user: dict = Depends(get_current_user)):
    """Generates a hosted Stripe Connect AccountLink for onboarding/remediation."""
    account_id = current_user.get("stripe_connect_account_id")
    if not account_id:
        raise HTTPException(status_code=404, detail="No Connect account found. Create one first.")

    _require_stripe()
    try:
        account_link = stripe.AccountLink.create(
            account=account_id,
            refresh_url=f"{config.FRONTEND_URL}/dashboard?connect=refresh",
            return_url=f"{config.FRONTEND_URL}/dashboard?connect=return",
            type="account_onboarding",
        )
        return {"url": account_link.url, "account_id": account_id}
    except Exception as e:
        logger.error(f"[Connect] AccountLink creation failed for {account_id}: {e}")
        raise HTTPException(status_code=400, detail=f"Unable to create onboarding link: {e}")


@router.post("/login-link")
def create_express_login_link(current_user: dict = Depends(get_current_user)):
    """Generates a single-use Express Dashboard login link for the creator."""
    account_id = current_user.get("stripe_connect_account_id")
    if not account_id:
        raise HTTPException(status_code=404, detail="No Connect account found. Create one first.")

    _require_stripe()
    try:
        login_link = stripe.Account.create_login_link(account_id)
        return {"url": login_link.url, "account_id": account_id}
    except Exception as e:
        logger.error(f"[Connect] Login link creation failed for {account_id}: {e}")
        raise HTTPException(status_code=400, detail=f"Unable to create Express login link: {e}")


@router.get("/account-status")
def get_connect_account_status(current_user: dict = Depends(get_current_user)):
    """Checks the creator's Connect account transfer capability and payout readiness."""
    account_id = current_user.get("stripe_connect_account_id")
    if not account_id:
        return {"connected": False, "transfers_active": False, "payouts_enabled": False}

    _require_stripe()
    try:
        account = stripe.Account.retrieve(account_id)
    except Exception as e:
        logger.error(f"[Connect] Failed to retrieve account {account_id}: {e}")
        raise HTTPException(status_code=400, detail=f"Unable to retrieve Connect account: {e}")

    capabilities = getattr(account, "capabilities", {}) or {}
    transfers_status = capabilities.get("transfers", "inactive")
    payouts_enabled = bool(getattr(account, "payouts_enabled", False))
    transfers_active = (transfers_status == "active")

    status_label = "active" if (transfers_active and payouts_enabled) else "pending_verification"
    db.users.update_one(
        {"_id": _normalize_user_id(current_user["_id"])},
        {
            "$set": {
                "stripe_connect_status": status_label,
                "stripe_connect_transfers_status": transfers_status,
                "stripe_connect_payouts_enabled": payouts_enabled,
                "updated_at": datetime.now(timezone.utc),
            }
        },
    )

    return {
        "connected": True,
        "account_id": account_id,
        "transfers_status": transfers_status,
        "transfers_active": transfers_active,
        "payouts_enabled": payouts_enabled,
        "status": status_label,
    }


@router.post("/transfers")
def create_creator_transfer(
    payload: CreateTransferRequest,
    current_user: dict = Depends(get_current_user),
):
    """Transfers funds to a creator's Connect account (Separate Charges & Transfers)."""
    if current_user.get("role") not in ("admin", "superadmin"):
        raise HTTPException(status_code=403, detail="Admin privileges required to initiate transfers.")

    recipient = db.users.find_one({"_id": _normalize_user_id(payload.recipient_user_id)})
    if not recipient or not recipient.get("stripe_connect_account_id"):
        raise HTTPException(status_code=404, detail="Recipient has no Connect account.")

    account_id = recipient["stripe_connect_account_id"]
    _require_stripe()

    # Verify transfers capability is active before transferring
    account = stripe.Account.retrieve(account_id)
    capabilities = getattr(account, "capabilities", {}) or {}
    if capabilities.get("transfers") != "active":
        raise HTTPException(
            status_code=409,
            detail="Recipient Connect account transfers capability is not active yet.",
        )

    idem_key = payload.idempotency_key or f"TR-{secrets.token_hex(12)}"
    amount_cents = int(round(payload.amount_usd * 100))

    transfer_kwargs = {
        "amount": amount_cents,
        "currency": "usd",
        "destination": account_id,
        "description": payload.description,
        "metadata": {
            "recipient_user_id": str(payload.recipient_user_id),
            "initiated_by": str(current_user["_id"]),
        },
        "idempotency_key": idem_key,
    }
    if payload.transfer_group:
        transfer_kwargs["transfer_group"] = payload.transfer_group

    try:
        transfer = stripe.Transfer.create(**transfer_kwargs)
    except Exception as e:
        logger.error(f"[Connect] Transfer failed to {account_id}: {e}")
        raise HTTPException(status_code=400, detail=f"Transfer failed: {e}")

    db.connect_transfers.insert_one({
        "transfer_id": transfer.id,
        "recipient_user_id": str(payload.recipient_user_id),
        "destination_account_id": account_id,
        "amount_usd": payload.amount_usd,
        "transfer_group": payload.transfer_group,
        "idempotency_key": idem_key,
        "created_at": datetime.now(timezone.utc),
    })

    return {
        "status": "transferred",
        "transfer_id": transfer.id,
        "destination": account_id,
        "amount_usd": payload.amount_usd,
    }


@router.post("/payouts/withdraw")
def withdraw_credits_to_connect(
    payload: WithdrawPayoutRequest,
    current_user: dict = Depends(get_current_user),
):
    """Allows a verified creator to withdraw earned TuneLedger credits ($0.01/credit) to their Connect account."""
    user_id = str(current_user["_id"])
    account_id = current_user.get("stripe_connect_account_id")
    if not account_id:
        raise HTTPException(status_code=404, detail="Set up Stripe Connect payouts first.")

    _require_stripe()
    account = stripe.Account.retrieve(account_id)
    capabilities = getattr(account, "capabilities", {}) or {}
    if capabilities.get("transfers") != "active" or not getattr(account, "payouts_enabled", False):
        raise HTTPException(
            status_code=409,
            detail="Your Stripe Connect account is still pending verification. Complete onboarding first.",
        )

    payout_ref = f"PAYOUT-{secrets.token_hex(8).upper()}"
    amount_usd = round(payload.credits * 0.01, 2)
    amount_cents = int(round(amount_usd * 100))

    # Atomically deduct credits first via TuneLedger
    try:
        ledger_res = ledger_service.record_transaction(
            user_id=user_id,
            amount=-payload.credits,
            entry_type="CREATOR_PAYOUT",
            provider="stripe_connect",
            provider_ref=payout_ref,
            idempotency_key=f"PAYOUT-DEBIT-{payout_ref}",
            description=f"Creator payout withdrawal of {payload.credits} credits (${amount_usd:.2f} USD)",
            metadata={"connect_account_id": account_id, "amount_usd": amount_usd},
        )
    except ValueError as e:
        raise HTTPException(status_code=402, detail=str(e))

    try:
        transfer = stripe.Transfer.create(
            amount=amount_cents,
            currency="usd",
            destination=account_id,
            transfer_group=payout_ref,
            description=f"Intermaven creator payout ({payload.credits} credits)",
            metadata={"user_id": user_id, "payout_ref": payout_ref},
            idempotency_key=f"TR-{payout_ref}",
        )
    except Exception as e:
        # Roll back credit deduction if Stripe Transfer fails
        ledger_service.record_transaction(
            user_id=user_id,
            amount=payload.credits,
            entry_type="DISPUTE_REFUND",
            provider="stripe_connect",
            provider_ref=payout_ref,
            idempotency_key=f"PAYOUT-ROLLBACK-{payout_ref}",
            description=f"Rollback failed Stripe Connect payout {payout_ref}",
            metadata={"error": str(e)},
        )
        logger.error(f"[Connect] Creator withdrawal transfer failed for {user_id}: {e}")
        raise HTTPException(status_code=502, detail=f"Stripe payout transfer failed: {e}")

    db.connect_transfers.insert_one({
        "transfer_id": transfer.id,
        "payout_ref": payout_ref,
        "recipient_user_id": user_id,
        "destination_account_id": account_id,
        "credits_withdrawn": payload.credits,
        "amount_usd": amount_usd,
        "created_at": datetime.now(timezone.utc),
    })

    return {
        "status": "transferred",
        "payout_ref": payout_ref,
        "transfer_id": transfer.id,
        "credits_withdrawn": payload.credits,
        "amount_usd": amount_usd,
        "new_balance": ledger_res.get("balance_after"),
    }


@router.post("/webhook")
async def connect_webhook(request: Request):
    """Processes Stripe Connect account and transfer webhook events."""
    raw_body = await request.body()
    sig_header = request.headers.get("Stripe-Signature")
    is_strict = (config.ENV == "production" or not config.ALLOW_SANDBOX_WEBHOOKS)

    if is_strict:
        if not sig_header:
            raise HTTPException(status_code=400, detail="Missing Stripe-Signature header")
        if not STRIPE_CONNECT_WEBHOOK_SECRET:
            raise HTTPException(status_code=500, detail="Connect webhook secret not configured")
        try:
            event = stripe.Webhook.construct_event(raw_body, sig_header, STRIPE_CONNECT_WEBHOOK_SECRET)
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Invalid webhook signature: {e}")
    else:
        if sig_header and STRIPE_CONNECT_WEBHOOK_SECRET:
            try:
                event = stripe.Webhook.construct_event(raw_body, sig_header, STRIPE_CONNECT_WEBHOOK_SECRET)
            except Exception as e:
                raise HTTPException(status_code=400, detail=f"Invalid webhook signature: {e}")
        else:
            event = await request.json()

    event_id = event.get("id")
    event_type = event.get("type")

    if event_id:
        if db.processed_webhook_events.find_one({"event_id": event_id}):
            return {"status": "already_processed", "event_id": event_id}
        db.processed_webhook_events.insert_one({
            "event_id": event_id,
            "event_type": event_type,
            "processed_at": datetime.now(timezone.utc),
        })

    if event_type == "account.updated":
        acct = event.get("data", {}).get("object", {})
        acct_id = acct.get("id")
        capabilities = acct.get("capabilities", {}) or {}
        transfers_status = capabilities.get("transfers", "inactive")
        payouts_enabled = bool(acct.get("payouts_enabled", False))
        status_label = "active" if (transfers_status == "active" and payouts_enabled) else "pending_verification"
        if acct_id:
            db.users.update_one(
                {"stripe_connect_account_id": acct_id},
                {
                    "$set": {
                        "stripe_connect_status": status_label,
                        "stripe_connect_transfers_status": transfers_status,
                        "stripe_connect_payouts_enabled": payouts_enabled,
                        "updated_at": datetime.now(timezone.utc),
                    }
                },
            )
        return {"status": "account_synced", "account_id": acct_id}

    return {"status": "unhandled_event", "type": event_type}
