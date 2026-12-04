"""Contract lifecycle endpoints — draft, invite, propose, sign.

The workflow, in plain English:
  1. Owner (creator/label/etc.) drafts a contract of a given kind
     (publishing / distribution / catalogue_acquisition). We hydrate it
     with the industry-standard clauses baked into contract_templates.py.
  2. Owner invites one or more counterparties by email. Every invite also
     produces a shareable link (with a signed token) they can send via
     WhatsApp, SMS, or any other channel.
  3. Invitees view the contract, propose edits on any clause flagged
     `negotiable`. Locked (non-negotiable) clauses cannot be modified.
  4. Owner accepts or rejects each proposal. Accepted proposals rewrite
     the clause body.
  5. Every party signs when they're happy — signature is a timestamped
     click. The contract's status flows draft \u2192 negotiating \u2192 signed.
"""
from __future__ import annotations

import secrets
from datetime import datetime, timezone
from typing import List, Optional

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from auth import get_current_user
from config import db
from models import Contract, ContractClause, ContractInvitee, ContractProposal
from services.contract_templates import build_contract
from account_setup import (
    send_contract_invitation_notification,
    send_contract_executed_notification,
)

router = APIRouter(prefix="/api/contracts", tags=["contracts"])


# ---------------------------------------------------------------------------
# Request shapes
# ---------------------------------------------------------------------------
class ContractDraftRequest(BaseModel):
    kind: str                          # publishing | distribution | catalogue_acquisition
    linked_deal_id: Optional[str] = None
    context: dict = {}


class InviteRequest(BaseModel):
    email: str
    role: Optional[str] = "counterparty"
    channel: Optional[str] = "email"


class ProposalRequest(BaseModel):
    clause_id: str
    new_body: str
    note: Optional[str] = None


class ResolveProposalRequest(BaseModel):
    clause_id: str
    proposal_index: int
    accept: bool


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------
def _serialise(contract: Contract) -> dict:
    """Serialise a Contract model with datetime -> ISO for JSON transport."""
    return contract.model_dump(mode="json")


def _to_update(contract: Contract) -> dict:
    """Prepare a mongo `$set` payload — strip the immutable `_id` field."""
    data = contract.to_mongo()
    data.pop("_id", None)
    return data


def _load_owned(user_id: str, contract_id: str) -> Contract:
    # owner_id is stored as a string (PyObjectId serialises to str).
    if not ObjectId.is_valid(contract_id):
        raise HTTPException(status_code=404, detail="Contract not found")
    doc = db.contracts.find_one({"_id": ObjectId(contract_id), "owner_id": user_id})
    if not doc:
        raise HTTPException(status_code=404, detail="Contract not found")
    return Contract.from_mongo(doc)


def _load_readable(user: dict, contract_id: str) -> Contract:
    """Owner OR an invitee (by user_id or matching email) can read."""
    if not ObjectId.is_valid(contract_id):
        raise HTTPException(status_code=404, detail="Contract not found")
    email = user.get("email", "")
    uid = str(user["_id"])
    doc = db.contracts.find_one({
        "_id": ObjectId(contract_id),
        "$or": [
            {"owner_id": uid},
            {"invitees.user_id": uid},
            {"invitees.email": email},
        ],
    })
    if not doc:
        raise HTTPException(status_code=404, detail="Contract not found")
    return Contract.from_mongo(doc)


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------
@router.post("", response_model=dict)
def create_contract(payload: ContractDraftRequest, current_user: dict = Depends(get_current_user)):
    if payload.kind not in {"publishing", "distribution", "catalogue_acquisition"}:
        raise HTTPException(status_code=422, detail=f"Unknown contract kind: {payload.kind}")
    title, raw_clauses = build_contract(payload.kind, payload.context or {})

    now = datetime.now(timezone.utc)
    clauses = [ContractClause(**c) for c in raw_clauses]
    contract = Contract(
        owner_id=str(current_user["_id"]),
        kind=payload.kind,
        linked_deal_id=payload.linked_deal_id,
        title=title,
        status="draft",
        clauses=clauses,
        invitees=[],
        share_token=secrets.token_urlsafe(16),
        created_at=now,
        updated_at=now,
    )
    doc = contract.to_mongo()
    result = db.contracts.insert_one(doc)
    doc["_id"] = result.inserted_id
    return _serialise(Contract.from_mongo(doc))


@router.get("", response_model=List[dict])
def list_my_contracts(current_user: dict = Depends(get_current_user)):
    """Every contract where the caller is owner OR an invitee."""
    email = current_user.get("email", "")
    uid = str(current_user["_id"])
    cursor = db.contracts.find({
        "$or": [
            {"owner_id": uid},
            {"invitees.user_id": uid},
            {"invitees.email": email},
        ],
    }).sort("updated_at", -1)
    return [_serialise(Contract.from_mongo(d)) for d in cursor]


@router.get("/{contract_id}", response_model=dict)
def get_contract(contract_id: str, current_user: dict = Depends(get_current_user)):
    contract = _load_readable(current_user, contract_id)
    return _serialise(contract)


@router.post("/{contract_id}/invite", response_model=dict)
def invite_party(contract_id: str, payload: InviteRequest, current_user: dict = Depends(get_current_user)):
    contract = _load_owned(str(current_user["_id"]), contract_id)
    # Idempotent: skip if this email is already invited.
    if any(i.email.lower() == payload.email.lower() for i in contract.invitees):
        return _serialise(contract)
    # If the invitee already has a TuneMavens account, link the user_id
    # so the contract shows up in their "Contracts to review" list.
    existing_user = db.users.find_one({"email": payload.email.lower()})
    invitee = ContractInvitee(
        email=payload.email.lower(),
        role=payload.role or "counterparty",
        channel=payload.channel or "email",
        user_id=str(existing_user["_id"]) if existing_user else None,
    )
    contract.invitees.append(invitee)
    contract.status = "negotiating" if contract.status == "draft" else contract.status
    contract.updated_at = datetime.now(timezone.utc)
    db.contracts.update_one(
        {"_id": ObjectId(contract_id)},
        {"$set": _to_update(contract)},
    )
    # Dispatch communication record for contract invitation
    try:
        send_contract_invitation_notification(
            to=payload.email.lower(),
            name=existing_user.get("name") if existing_user else "",
            contract_title=contract.title or "TuneMavens Agreement",
            contract_id=contract_id,
            inviter_name=current_user.get("name") or "A TuneMavens Partner",
            role=current_user.get("role") or "creator"
        )
    except Exception:
        pass
    return _serialise(contract)


@router.post("/{contract_id}/propose", response_model=dict)
def propose_edit(contract_id: str, payload: ProposalRequest, current_user: dict = Depends(get_current_user)):
    contract = _load_readable(current_user, contract_id)
    target: Optional[ContractClause] = next((c for c in contract.clauses if c.id == payload.clause_id), None)
    if not target:
        raise HTTPException(status_code=404, detail=f"Clause {payload.clause_id} not found")
    if not target.negotiable:
        raise HTTPException(
            status_code=409,
            detail=(target.non_negotiable_reason or "This clause is locked by industry-standard music-business protections and cannot be modified."),
        )
    proposal = ContractProposal(
        proposed_by=str(current_user["_id"]),
        new_body=payload.new_body,
        note=payload.note,
    )
    target.proposals.append(proposal)
    contract.status = "negotiating"
    contract.updated_at = datetime.now(timezone.utc)
    db.contracts.update_one({"_id": ObjectId(contract_id)}, {"$set": _to_update(contract)})
    return _serialise(contract)


@router.post("/{contract_id}/resolve-proposal", response_model=dict)
def resolve_proposal(contract_id: str, payload: ResolveProposalRequest, current_user: dict = Depends(get_current_user)):
    contract = _load_owned(str(current_user["_id"]), contract_id)
    target: Optional[ContractClause] = next((c for c in contract.clauses if c.id == payload.clause_id), None)
    if not target:
        raise HTTPException(status_code=404, detail=f"Clause {payload.clause_id} not found")
    if payload.proposal_index < 0 or payload.proposal_index >= len(target.proposals):
        raise HTTPException(status_code=404, detail="Proposal not found")
    prop = target.proposals[payload.proposal_index]
    prop.status = "accepted" if payload.accept else "rejected"
    prop.resolved_by = str(current_user["_id"])
    prop.resolved_at = datetime.now(timezone.utc)
    if payload.accept:
        target.body = prop.new_body
    contract.updated_at = datetime.now(timezone.utc)
    db.contracts.update_one({"_id": ObjectId(contract_id)}, {"$set": _to_update(contract)})
    return _serialise(contract)


@router.post("/{contract_id}/sign", response_model=dict)
def sign_contract(contract_id: str, current_user: dict = Depends(get_current_user)):
    contract = _load_readable(current_user, contract_id)
    if contract.status == "draft" or not contract.invitees:
        raise HTTPException(
            status_code=400,
            detail="IP owners and counterparties must be emailed the contract invitation before signing."
        )
    now = datetime.now(timezone.utc)
    is_owner = str(contract.owner_id) == str(current_user["_id"])
    if is_owner:
        contract.owner_signed_at = now
    email = current_user.get("email", "").lower()
    for inv in contract.invitees:
        if inv.email == email or inv.user_id == str(current_user["_id"]):
            inv.signed_at = now
    if contract.owner_signed_at and all(i.signed_at for i in contract.invitees):
        contract.status = "signed"
        # Dispatch execution notifications to all parties
        try:
            owner_user = db.users.find_one({"_id": ObjectId(contract.owner_id)})
            all_emails = [inv.email for inv in contract.invitees if inv.email]
            if owner_user and owner_user.get("email"):
                all_emails.append(owner_user["email"])
            counterparties_str = ", ".join(inv.email for inv in contract.invitees)
            for em in set(all_emails):
                send_contract_executed_notification(
                    to=em,
                    name="",
                    contract_title=contract.title or "TuneMavens Agreement",
                    contract_id=contract_id,
                    counterparties=counterparties_str,
                    role="creator"
                )
        except Exception:
            pass
    elif contract.owner_signed_at or any(i.signed_at for i in contract.invitees):
        contract.status = "partially_signed"
    contract.updated_at = now
    db.contracts.update_one({"_id": ObjectId(contract_id)}, {"$set": _to_update(contract)})
    return _serialise(contract)


@router.post("/{contract_id}/cancel", response_model=dict)
def cancel_contract(contract_id: str, current_user: dict = Depends(get_current_user)):
    contract = _load_owned(str(current_user["_id"]), contract_id)
    contract.status = "cancelled"
    contract.updated_at = datetime.now(timezone.utc)
    db.contracts.update_one({"_id": ObjectId(contract_id)}, {"$set": _to_update(contract)})
    return _serialise(contract)


# ---------------------------------------------------------------------------
# Public / Token-Authenticated Attributed Owner Review, Negotiation & Signing
# ---------------------------------------------------------------------------
class SharedNegotiateRequest(BaseModel):
    clause_id: str = "attribution_credit"
    proposed_body: Optional[str] = None
    requested_ownership_pct: Optional[float] = None
    note: Optional[str] = None
    signer_email: Optional[str] = None
    annex: Optional[dict] = None  # { name, url, fileType }


class SharedSignRequest(BaseModel):
    signer_name: Optional[str] = None
    signer_email: Optional[str] = None
    signature_text: Optional[str] = None


def _serialize_raw_contract(doc: dict) -> dict:
    out = dict(doc)
    if "_id" in out:
        out["id"] = str(out.pop("_id"))
    for k, v in list(out.items()):
        if isinstance(v, datetime):
            out[k] = v.isoformat()
    return out


def _unlock_catalog_track_if_all_signed(contract_doc: dict) -> bool:
    """When all attribution contracts for a track ISRC are signed, promote track to commercial."""
    isrc = contract_doc.get("track_isrc") or contract_doc.get("linked_deal_id")
    subdomain = contract_doc.get("subdomain")
    if not isrc:
        return False
    related = list(db.contracts.find({
        "kind": "ip_attribution_clearance",
        "$or": [{"track_isrc": isrc}, {"linked_deal_id": isrc}],
    }))
    if not related:
        return False
    all_signed = all(c.get("status") == "signed" for c in related)
    if not all_signed:
        return False

    def _promote_track_list(tracks_list: list) -> tuple[list, bool]:
        changed = False
        updated = []
        for t in tracks_list or []:
            if t.get("isrc") == isrc or str(t.get("id")) == str(isrc):
                t = dict(t)
                t["commercial_status"] = "commercial"
                t["is_commercial"] = True
                t["sale_locked"] = False
                t["clearance_status"] = "signed"
                changed = True
            updated.append(t)
        return updated, changed

    cat_query = {"subdomain": subdomain} if subdomain else {"tracks.isrc": isrc}
    for doc in db.catalog_tracks.find(cat_query):
        new_tracks, changed = _promote_track_list(doc.get("tracks", []))
        if changed:
            db.catalog_tracks.update_one({"_id": doc["_id"]}, {"$set": {"tracks": new_tracks}})
    for epk in db.epks.find(cat_query):
        new_tracks, changed = _promote_track_list(epk.get("tracks", []))
        if changed:
            db.epks.update_one({"_id": epk["_id"]}, {"$set": {"tracks": new_tracks}})
    if subdomain:
        cms_doc = db.cms_layouts.find_one({"layout_id": f"epk_{subdomain}"})
        if cms_doc and isinstance(cms_doc.get("data"), dict):
            new_tracks, changed = _promote_track_list(cms_doc["data"].get("tracks", []))
            if changed:
                db.cms_layouts.update_one({"_id": cms_doc["_id"]}, {"$set": {"data.tracks": new_tracks}})
    return True


@router.get("/shared/{share_token}", response_model=dict)
def get_shared_contract(share_token: str):
    """Retrieve a contract by its secure share_token for online review, negotiation, or signing."""
    doc = db.contracts.find_one({"share_token": share_token})
    if not doc:
        raise HTTPException(status_code=404, detail="Contract invitation not found or expired.")
    return {"status": "success", "contract": _serialize_raw_contract(doc)}


@router.post("/shared/{share_token}/negotiate", response_model=dict)
def negotiate_shared_contract(share_token: str, payload: SharedNegotiateRequest):
    """Allow an invited attributed owner to propose terms/ownership edits or attach a counter-annex."""
    doc = db.contracts.find_one({"share_token": share_token})
    if not doc:
        raise HTTPException(status_code=404, detail="Contract invitation not found.")
    if doc.get("status") == "signed":
        raise HTTPException(status_code=400, detail="Contract is already signed.")

    clauses = list(doc.get("clauses") or [])
    target = next((c for c in clauses if c.get("id") == payload.clause_id), None)
    if not target:
        raise HTTPException(status_code=404, detail=f"Clause {payload.clause_id} not found.")
    if not target.get("negotiable", True):
        raise HTTPException(status_code=400, detail="This clause is non-negotiable.")

    now = datetime.now(timezone.utc)
    note_parts = []
    if payload.requested_ownership_pct is not None:
        note_parts.append(f"Requested Ownership: {payload.requested_ownership_pct}%")
    if payload.note:
        note_parts.append(payload.note)

    proposal = {
        "proposed_by": payload.signer_email or "invited_owner",
        "proposed_at": now,
        "new_body": payload.proposed_body or target.get("body", ""),
        "note": " | ".join(note_parts) if note_parts else None,
        "requested_ownership_pct": payload.requested_ownership_pct,
        "status": "pending",
    }
    target.setdefault("proposals", []).append(proposal)

    annexes = list(doc.get("annexes") or [])
    if payload.annex and payload.annex.get("url"):
        annex_item = dict(payload.annex)
        annex_item["uploaded_by"] = payload.signer_email or "invited_owner"
        annex_item["uploaded_at"] = now.isoformat()
        annexes.append(annex_item)

    db.contracts.update_one(
        {"_id": doc["_id"]},
        {"$set": {"clauses": clauses, "annexes": annexes, "status": "negotiating", "updated_at": now}}
    )
    updated = db.contracts.find_one({"_id": doc["_id"]})
    return {"status": "success", "message": "Negotiation proposal recorded.", "contract": _serialize_raw_contract(updated)}


@router.post("/shared/{share_token}/sign", response_model=dict)
def sign_shared_contract(share_token: str, payload: SharedSignRequest):
    """Digitally sign an IP attribution contract online and unlock commercial status if all owners signed."""
    doc = db.contracts.find_one({"share_token": share_token})
    if not doc:
        raise HTTPException(status_code=404, detail="Contract invitation not found.")

    now = datetime.now(timezone.utc)
    invitees = list(doc.get("invitees") or [])
    if doc.get("status") == "draft" or not invitees:
        raise HTTPException(
            status_code=400,
            detail="IP owners must be emailed the contract invitation before signing."
        )

    signer_email = (payload.signer_email or "").strip().lower()
    if len(invitees) > 1 and not signer_email:
        raise HTTPException(
            status_code=400,
            detail="Signer email is required so each IP owner can sign individually."
        )

    matched = False
    for inv in invitees:
        if (not signer_email and len(invitees) == 1) or (inv.get("email") or "").strip().lower() == signer_email:
            inv["signed_at"] = now
            inv["signature_name"] = payload.signer_name or payload.signature_text or inv.get("name") or inv.get("email")
            matched = True
            if signer_email:
                break
    if not matched:
        raise HTTPException(
            status_code=403,
            detail="Signer email is not listed among the emailed IP owners for this contract."
        )

    all_invitees_signed = all(i.get("signed_at") for i in invitees)
    has_owner_signed = bool(doc.get("owner_signed_at"))
    if all_invitees_signed and (has_owner_signed or not doc.get("owner_id")):
        new_status = "signed"
    elif any(i.get("signed_at") for i in invitees) or has_owner_signed:
        new_status = "partially_signed"
    else:
        new_status = doc.get("status", "negotiating")

    db.contracts.update_one(
        {"_id": doc["_id"]},
        {"$set": {"invitees": invitees, "status": new_status, "updated_at": now}}
    )
    updated = db.contracts.find_one({"_id": doc["_id"]})
    commercial_unlocked = False
    if new_status == "signed":
        commercial_unlocked = _unlock_catalog_track_if_all_signed(updated)
        try:
            all_emails = [i.get("email") for i in invitees if i.get("email")]
            for em in set(all_emails):
                send_contract_executed_notification(
                    to=em,
                    name=payload.signer_name or "",
                    contract_title=updated.get("title") or "TuneMavens IP Attribution Agreement",
                    contract_id=str(updated["_id"]),
                    counterparties=", ".join(all_emails),
                    role="creator",
                )
        except Exception:
            pass

    return {
        "status": "success",
        "contract": _serialize_raw_contract(updated),
        "commercial_unlocked": commercial_unlocked,
        "message": (
            "Contract signed! All attributed owners have signed — track is now Commercial."
            if commercial_unlocked
            else "Contract signed! Track will become Commercial once all remaining attributed owners sign."
        ),
    }
