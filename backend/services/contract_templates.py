"""Industry-standard clause templates for the 3 contract types.

Every template captures the minimum set of clauses a real music-business
contract carries. Clauses flagged `negotiable=False` are locked because
they encode legal protections that music IP law expects to be present —
writer credit share floor, indemnity boilerplate, governing law, and so
on. Parties can invite counterparties to view and propose changes to the
negotiable clauses; the owner accepts or rejects each proposal.

References used to shape these clauses (industry-standard, not the code
of any single jurisdiction):
  - Association of Independent Music Publishers guidance
  - CISAC standard-terms for administration agreements
  - Kenya Copyright Act / Music Copyright Society of Kenya practice
  - US Copyright Act §106/§115 mechanical/performance framing
"""
from __future__ import annotations

# For each contract kind, `context` is a dict the caller supplies at
# draft time (e.g. tier, path, advance amount) and the templates
# interpolate it into the clause body strings.


def publishing_template(context: dict) -> tuple[str, list[dict]]:
    tier = (context.get("tier") or "standard_admin").strip()
    partner = context.get("copublisher_partner_id") or "the co-publisher"
    admin_pct = 15 if tier == "standard_admin" else 25
    writer_credit_floor = 50  # percent — statutory writer share protection

    title = f"Publishing Agreement — {tier.replace('_', ' ').title()}"
    clauses = [
        {
            "id": "parties",
            "title": "Parties",
            "body": "This Agreement is made between the Writer ("
            "referred to as \"you\") and TuneMavens ("
            f"acting {'as administrator' if tier == 'standard_admin' else f'together with {partner}'})."
            " Both parties acknowledge signing electronically.",
            "negotiable": False,
            "non_negotiable_reason": "The party block is standard for enforceability.",
        },
        {
            "id": "scope",
            "title": "Works Covered",
            "body": "All musical compositions written or co-written by you during the term of this Agreement, plus any prior works listed in Exhibit A.",
            "negotiable": True,
        },
        {
            "id": "term",
            "title": "Term",
            "body": "This Agreement runs for an initial term of three (3) years from the effective date, with automatic one-year renewals unless either party gives written notice at least ninety (90) days before renewal.",
            "negotiable": True,
        },
        {
            "id": "territory",
            "title": "Territory",
            "body": "Worldwide.",
            "negotiable": True,
        },
        {
            "id": "admin_fee",
            "title": "Administration Fee",
            "body": (
                f"TuneMavens{'' if tier == 'standard_admin' else ' and its co-publisher partners'} will retain {admin_pct}% of collected publisher revenue as the administration fee. "
                "The remainder is paid to you on the standard payout cadence."
            ),
            "negotiable": True,
        },
        {
            "id": "writer_share",
            "title": "Writer Credit Share",
            "body": (
                f"Your writer credit share of any composition you (co-)write is guaranteed at a minimum of {writer_credit_floor}% and is not affected by anything else in this Agreement. "
                "This protects your statutory writer entitlement."
            ),
            "negotiable": False,
            "non_negotiable_reason": (
                "Writer credit share is a moral and economic right in most jurisdictions. "
                "It cannot be waived or reduced by contract without breaching music IP law."
            ),
        },
        {
            "id": "advances",
            "title": "Advances & Recoupment",
            "body": "Any advance paid to you under this Agreement is recoupable only against your future publisher share. It is not cross-collateralised with distribution, sync, or other TuneMavens deals unless explicitly agreed in an Exhibit signed by both parties.",
            "negotiable": True,
        },
        {
            "id": "reporting",
            "title": "Statements & Audit Rights",
            "body": "TuneMavens will provide you with a quarterly statement itemising every income line. You have the right to inspect the underlying books once per calendar year on 30 days' notice.",
            "negotiable": True,
        },
        {
            "id": "warranty",
            "title": "Warranty & Indemnity",
            "body": "You warrant that the works are original and do not infringe third-party rights. You indemnify TuneMavens against any claim that a work infringes such rights.",
            "negotiable": False,
            "non_negotiable_reason": "Industry-standard IP warranty is required for any publisher to legally administer the works.",
        },
        {
            "id": "termination",
            "title": "Termination & Reversion",
            "body": "Either party may terminate for material breach with 60 days' cure period. On termination, administration of your works reverts to you 6 months after all outstanding balances have been settled.",
            "negotiable": True,
        },
        {
            "id": "governing_law",
            "title": "Governing Law",
            "body": "This Agreement is governed by the laws of your country of residence at the time of signing. Disputes are resolved by binding arbitration in that jurisdiction.",
            "negotiable": False,
            "non_negotiable_reason": "A governing-law clause is required for enforceability across borders.",
        },
    ]
    return title, clauses


def distribution_template(context: dict) -> tuple[str, list[dict]]:
    path = (context.get("path") or "tunemavens_native").strip()
    fee_structure = (context.get("fee_structure") or "flat_fee").strip()
    creator_split = context.get("creator_split_pct") or 55
    platform_split = context.get("tunemavens_split_pct") or 45

    title = f"Distribution Agreement — {path.replace('_', ' ').title()}"
    clauses = [
        {
            "id": "parties",
            "title": "Parties",
            "body": "This Distribution Agreement is between the Rights Holder (you) and TuneMavens Distribution.",
            "negotiable": False,
            "non_negotiable_reason": "The party block is standard for enforceability.",
        },
        {
            "id": "scope",
            "title": "Recordings Covered",
            "body": "All sound recordings you deliver via the TuneMavens catalogue-porting workflow during the term.",
            "negotiable": True,
        },
        {
            "id": "revenue_split",
            "title": "Revenue Split",
            "body": (
                "Revenue collected from digital service providers, radio, and downstream partners is split as follows: "
                f"{creator_split}% to you, {platform_split}% to TuneMavens."
                if fee_structure == "rev_share"
                else "TuneMavens charges a flat annual distribution fee. 100% of collected DSP revenue is paid to you, minus the flat fee shown in Exhibit B."
            ),
            "negotiable": True,
        },
        {
            "id": "term",
            "title": "Term & Rollover",
            "body": "Initial term of two (2) years, with automatic one-year rollovers unless either party gives 60 days' written notice.",
            "negotiable": True,
        },
        {
            "id": "territory",
            "title": "Territory",
            "body": "Worldwide, on every DSP TuneMavens is currently onboarded with. New DSP additions are opt-in.",
            "negotiable": True,
        },
        {
            "id": "content_ownership",
            "title": "Content Ownership",
            "body": "You retain 100% ownership of every recording. TuneMavens takes no equity in your masters.",
            "negotiable": False,
            "non_negotiable_reason": "Ownership retention is a core promise of the platform.",
        },
        {
            "id": "delivery",
            "title": "Delivery Standards",
            "body": "All recordings must be delivered at 44.1 kHz / 16-bit minimum with complete ISRCs, credits and metadata. Rejected deliveries can be resubmitted within 14 days.",
            "negotiable": False,
            "non_negotiable_reason": "DSPs enforce delivery standards; TuneMavens cannot lower them contractually.",
        },
        {
            "id": "warranty",
            "title": "Warranty & Indemnity",
            "body": "You warrant that you hold the rights to distribute the recordings and indemnify TuneMavens against third-party claims.",
            "negotiable": False,
            "non_negotiable_reason": "Standard IP warranty required for downstream DSP delivery.",
        },
        {
            "id": "termination",
            "title": "Termination & Take-Down",
            "body": "Either party may terminate for material breach with 60 days' cure. On termination, recordings are taken down from DSPs within 45 days; final earnings are held for 6 months for royalty settlement.",
            "negotiable": True,
        },
        {
            "id": "governing_law",
            "title": "Governing Law",
            "body": "This Agreement is governed by the laws of your country of residence at the time of signing.",
            "negotiable": False,
            "non_negotiable_reason": "Required for enforceability.",
        },
    ]
    return title, clauses


def catalogue_acquisition_template(context: dict) -> tuple[str, list[dict]]:
    advance = float(context.get("advance_amount") or 0)
    recoup_rate = float(context.get("recoupment_rate") or 70)
    partner = context.get("acquirer") or "TuneMavens Catalogue Partners"

    title = f"Catalogue Acquisition / Advance — {partner}"
    clauses = [
        {
            "id": "parties",
            "title": "Parties",
            "body": f"This Agreement is between you (as Rights Holder) and {partner} (as Acquirer / Advancer).",
            "negotiable": False,
            "non_negotiable_reason": "The party block is standard for enforceability.",
        },
        {
            "id": "advance",
            "title": "Advance Amount",
            "body": f"The Acquirer will pay you a non-refundable advance of USD {advance:,.2f} within 14 business days of contract execution.",
            "negotiable": True,
        },
        {
            "id": "scope",
            "title": "Catalogue Scope",
            "body": "The catalogue covered is listed in Exhibit A. New releases created after the effective date are not included unless a separate Exhibit is executed.",
            "negotiable": True,
        },
        {
            "id": "recoupment",
            "title": "Recoupment Rate",
            "body": (
                f"The advance is recouped from {recoup_rate:.0f}% of the Rights Holder's share of income (publisher share, master share, sync fees) attributable to the covered catalogue until the advance is fully recouped."
            ),
            "negotiable": True,
        },
        {
            "id": "post_recoup",
            "title": "Post-Recoupment Revenue Share",
            "body": "After full recoupment, 100% of the Rights Holder's share of income returns to you. The Acquirer retains no ongoing share unless separately agreed.",
            "negotiable": True,
        },
        {
            "id": "cross_collateralisation",
            "title": "Cross-Collateralisation",
            "body": "This advance is not cross-collateralised with any other TuneMavens deal (publishing, distribution, sync) unless expressly agreed in an Exhibit signed by both parties.",
            "negotiable": True,
        },
        {
            "id": "writer_share_floor",
            "title": "Writer Credit Share Protection",
            "body": "Your writer credit share remains untouched by this advance and cannot be reduced below the statutory floor by anything in this Agreement.",
            "negotiable": False,
            "non_negotiable_reason": "Writer credit share is protected by music IP law and cannot be waived.",
        },
        {
            "id": "reporting",
            "title": "Statements & Audit",
            "body": "The Acquirer will send a quarterly recoupment statement itemising every income line. You may audit the underlying books once per year on 30 days' notice.",
            "negotiable": True,
        },
        {
            "id": "reversion",
            "title": "Reversion on Recoupment",
            "body": "Once the advance is fully recouped, all rights and administration duties revert to you immediately.",
            "negotiable": False,
            "non_negotiable_reason": "Automatic reversion after recoupment is a core protection for the artist.",
        },
        {
            "id": "warranty",
            "title": "Warranty & Indemnity",
            "body": "You warrant that you hold the rights to the covered catalogue and indemnify the Acquirer against third-party claims.",
            "negotiable": False,
            "non_negotiable_reason": "Standard IP warranty is required.",
        },
        {
            "id": "governing_law",
            "title": "Governing Law",
            "body": "This Agreement is governed by the laws of your country of residence at the time of signing. Disputes are resolved by binding arbitration.",
            "negotiable": False,
            "non_negotiable_reason": "Required for enforceability.",
        },
    ]
    return title, clauses


def dj_mix_clearance_template(context: dict) -> tuple[str, list[dict]]:
    mix_title = context.get("mix_title") or "Curated DJ Mix"
    dj_name = context.get("dj_name") or "DJ"
    track_title = context.get("track_title") or "Featured Recording"
    artist = context.get("artist") or "Featured Artist"
    ip_owner_name = context.get("ip_owner_name") or "Rights Holder"
    price = float(context.get("commercial_price") or 4.99)
    dj_split_pct = float(context.get("dj_split_pct") or 40.0)
    track_owners_split_pct = float(context.get("track_owners_split_pct") or 50.0)
    platform_fee_pct = float(context.get("platform_fee_pct") or 10.0)
    pro_rated_track_split = float(context.get("pro_rated_track_split") or 12.5)

    title = f"DJ Mix Clearance & Revenue Split Agreement — {track_title} in '{mix_title}'"
    clauses = [
        {
            "id": "parties",
            "title": "Parties & Engagement",
            "body": (
                f"This Agreement is entered into between {dj_name} (the \"Curating DJ\"), "
                f"{ip_owner_name} (the \"IP Owner / Rights Holder\" of the recording '{track_title}' performed by {artist}), "
                "and TuneMavens (the \"Platform & Escrow Administrator\"). All parties agree to binding electronic execution."
            ),
            "negotiable": False,
            "non_negotiable_reason": "Standard multi-party identification for copyright clearance enforceability.",
        },
        {
            "id": "scope_and_license",
            "title": "Clearance Scope & License Grant",
            "body": (
                f"The IP Owner grants the Curating DJ and TuneMavens a non-exclusive, worldwide digital distribution license "
                f"to include the master recording and underlying musical composition of '{track_title}' "
                f"as part of the continuous DJ mix compilation entitled '{mix_title}', for commercial download, digital retail, and on-demand streaming."
            ),
            "negotiable": True,
        },
        {
            "id": "prior_consensus_condition",
            "title": "Condition Precedent — 100% IP Owner Agreement Required",
            "body": (
                "Prior to having any commercial sales, paid downloads, or paywalled transactions of the mix, "
                "ALL IP owners and rights holders whose works are included in the mix tracklist must be in complete agreement "
                "and have executed their respective clearance agreements on the TuneMavens platform. "
                "Commercial sales and paid downloads remain cryptographically locked by the platform until 100% agreement is verified."
            ),
            "negotiable": False,
            "non_negotiable_reason": "Platform rule: No commercial sales occur without 100% prior rights-holder consensus.",
        },
        {
            "id": "promotional_free_streaming",
            "title": "Promotional Free Streaming & Mandatory IP Owner Credits",
            "body": (
                f"Prior to receiving 100% clearance from all featured IP owners, the mix '{mix_title}' is completely free to stream "
                "in lossless audio across TuneMavens and TuneStream. This serves two vital purposes: (1) it provides the Curating DJ "
                "and featured recording artists immediate global exposure while consumers enjoy their music, and (2) it affords invited "
                f"IP owners and publishers an active opportunity to experience the platform, review their cue placement, and test the "
                f"ecosystem firsthand before signing. Full artistic and IP ownership credit shall be prominently displayed for '{track_title}' "
                f"and rights holder {ip_owner_name} at all times throughout streaming."
            ),
            "negotiable": False,
            "non_negotiable_reason": "Ecosystem promotional policy: Free streaming until cleared with mandatory IP owner crediting.",
        },
        {
            "id": "revenue_splits",
            "title": "Revenue Waterfall & Split Cascade",
            "body": (
                f"Gross commercial revenue generated from the sale or monetization of '{mix_title}' (retail baseline: ${price:.2f} USD) "
                f"shall be automatically distributed via the TuneMavens Split Cascade as follows: "
                f"{dj_split_pct:.1f}% to Curating DJ ({dj_name}); "
                f"{track_owners_split_pct:.1f}% dedicated to the Track IP Owners Pool (with {pro_rated_track_split:.2f}% of total gross allocated to '{track_title}'); "
                f"and {platform_fee_pct:.1f}% to TuneMavens for payment gateway processing, statutory cue reporting, and escrow administration."
            ),
            "negotiable": True,
        },
        {
            "id": "track_extraction_and_playlist",
            "title": "Track Extraction & Interactive Playlist Attribution",
            "body": (
                f"The track '{track_title}' shall be clearly identified with timestamps in the mix cue tracklist, "
                "enabling listeners to jump directly to this track in the playlist view. "
                "Proper metadata credits (artist, title, publishing, ISRC if provided) shall be displayed at all times during playback."
            ),
            "negotiable": False,
            "non_negotiable_reason": "Attribution and cue sheet display integrity are mandatory for royalty tracing.",
        },
        {
            "id": "warranties",
            "title": "Warranties & Indemnification",
            "body": (
                "The IP Owner warrants that they own or represent the necessary rights to grant clearance for the specified track. "
                "The Curating DJ warrants that no unauthorized third-party audio has been mixed into this release without submission for clearance. "
                "Both parties agree that electronic signatures executed on TuneMavens carry full legal validity under applicable digital commerce laws."
            ),
            "negotiable": False,
            "non_negotiable_reason": "Standard IP mutual warranty block.",
        },
        {
            "id": "governing_law",
            "title": "Governing Law & Digital Audit",
            "body": (
                "This Agreement is governed by the laws of the jurisdiction of the Platform Administrator. "
                "All split distributions and signature records are permanently archived with tamper-evident SHA-256 digital seals."
            ),
            "negotiable": False,
            "non_negotiable_reason": "Required for multi-jurisdiction enforceability.",
        },
    ]
    return title, clauses


def dj_remix_clearance_template(context: dict) -> tuple[str, list[dict]]:
    mix_title = context.get("mix_title") or context.get("remix_title") or "DJ Remix with Original Beat"
    dj_name = context.get("dj_name") or "DJ Beat Producer"
    track_title = context.get("track_title") or context.get("original_song_title") or "Featured Recording"
    artist = context.get("artist") or context.get("original_song_artist") or "Featured Artist"
    ip_owner_name = context.get("ip_owner_name") or "Song Rights Holder"
    price = float(context.get("commercial_price") or 4.99)
    dj_split_pct = float(context.get("dj_split_pct") or 50.0)
    track_owners_split_pct = float(context.get("track_owners_split_pct") or 40.0)
    platform_fee_pct = float(context.get("platform_fee_pct") or 10.0)

    title = f"DJ Remix & Original Beat Production Clearance License — '{track_title}' (Rework by {dj_name})"
    clauses = [
        {
            "id": "parties",
            "title": "Parties & Engagement",
            "body": (
                f"This Agreement is entered into between {dj_name} (the \"DJ Beat Producer\"), "
                f"{ip_owner_name} (the \"Song Rights Holder & IP Owner\" of the original recording/composition '{track_title}' performed by {artist}), "
                "and TuneMavens (the \"Platform & Escrow Administrator\"). All parties agree to binding electronic execution."
            ),
            "negotiable": False,
            "non_negotiable_reason": "Standard multi-party identification for derivative work clearance enforceability.",
        },
        {
            "id": "scope_and_derivative_grant",
            "title": "Scope & Derivative Work License Grant",
            "body": (
                f"The Song Rights Holder grants {dj_name} and TuneMavens a worldwide, non-exclusive commercial license "
                f"to synchronize and combine the master recording and/or underlying musical composition of '{track_title}' "
                f"with an originally produced beat/instrumental composed by {dj_name}, creating the derivative DJ remix/rework "
                f"entitled '{mix_title}'."
            ),
            "negotiable": True,
        },
        {
            "id": "pre_clearance_free_streaming",
            "title": "Pre-Clearance Status: Promotional Free Streaming & Mandatory Accreditation",
            "body": (
                f"In the event that clearance is pending or has not been fully executed, the rework '{mix_title}' will stream "
                f"completely free in lossless audio across TuneMavens and TuneStream. There shall be strictly NO commercial selling "
                f"or paid downloads prior to clearance. Full and prominent accreditation to the creator/IP owner ({ip_owner_name} / {artist}) "
                f"is strictly enforced across all playback interfaces."
            ),
            "negotiable": False,
            "non_negotiable_reason": "Mandatory platform policy: Uncleared DJ reworks stream free with complete creator accreditation.",
        },
        {
            "id": "post_clearance_commercial_monetization",
            "title": "Post-Clearance Status: Commercial Sale & Monetized Streaming",
            "body": (
                "Upon mutual electronic execution of this Agreement by the Song Rights Holder, all commercial locks are dissolved. "
                f"The DJ remix '{mix_title}' can be sold as a digital download and/or streamed as monetized commercial audio, "
                "with automated real-time royalty distributions triggered on every retail sale and monetized stream."
            ),
            "negotiable": False,
            "non_negotiable_reason": "Platform rule: Commercial sales and monetized streaming unlock immediately upon clearance.",
        },
        {
            "id": "revenue_splits",
            "title": "Revenue Waterfall & Split Cascade",
            "body": (
                f"Gross commercial revenue generated from the sale or streaming of '{mix_title}' (retail baseline: ${price:.2f} USD) "
                f"shall be automatically distributed via the TuneMavens Split Cascade as follows: "
                f"{dj_split_pct:.1f}% to DJ Beat Producer ({dj_name}); "
                f"{track_owners_split_pct:.1f}% to Original Song Rights Holder ({ip_owner_name}); "
                f"and {platform_fee_pct:.1f}% to TuneMavens for protocol processing and escrow administration."
            ),
            "negotiable": True,
        },
        {
            "id": "attribution_and_metadata",
            "title": "Accreditation & Creator Credit Integrity",
            "body": (
                f"The release shall at all times be officially accredited as '{track_title} ({dj_name} Remix / Original Beat Rework)', "
                f"crediting {artist} as original performer/songwriter and {dj_name} as beatmaker/producer. Proper ISRC and publishing "
                "metadata shall be attached in all digital streams and file downloads."
            ),
            "negotiable": False,
            "non_negotiable_reason": "Accreditation to both the original creator and beatmaker is mandatory.",
        },
        {
            "id": "warranties_and_seal",
            "title": "Warranties & Cryptographic Seal",
            "body": (
                "The Song Rights Holder warrants that they possess the legal power to grant this derivative synchronization license. "
                f"{dj_name} warrants that the newly created beat/instrumental is their original production. "
                "Both parties agree that electronic signatures executed on TuneMavens carry full legal validity under applicable digital commerce laws "
                "and are permanently sealed with tamper-evident SHA-256 cryptographic signatures."
            ),
            "negotiable": False,
            "non_negotiable_reason": "Standard mutual copyright and authenticity warranty block.",
        },
    ]
    return title, clauses


def ip_attribution_clearance_template(context: dict) -> tuple[str, list[dict]]:
    track_title = context.get("track_title", "Master Track")
    release_title = context.get("release_title", "Release")
    primary_artist = context.get("primary_artist", "Primary Creator")
    owner_name = context.get("owner_name", "Attributed Creator")
    owner_role = context.get("owner_role", "Writer / Performer / Composer")
    ownership_pct = context.get("ownership_pct", 0)
    annex_count = int(context.get("annex_count", 0) or 0)
    title = f"IP Attribution & Commercial Clearance — {track_title} ({owner_name})"
    clauses = [
        {
            "id": "attribution_credit",
            "heading": "1. Credit Attribution & Ownership Split",
            "body": (
                f"Attributed Creator ({owner_name}) is formally credited in the capacity of {owner_role} on "
                f"'{track_title}' (from '{release_title}') submitted by {primary_artist}, with an allocated "
                f"IP ownership & royalty share of {ownership_pct}%."
            ),
            "negotiable": True,
        },
        {
            "id": "annexes_evidence",
            "heading": "2. Supporting Annexes & Studio Evidence",
            "body": (
                f"Supporting documentation and studio annexes ({annex_count} attached file(s) on record) "
                "form part of this attribution record. Either party may attach additional studio notes, "
                "split sheets, or stems prior to final execution."
            ),
            "negotiable": True,
        },
        {
            "id": "commercial_unlock",
            "heading": "3. Free-Until-Cleared & Commercial Activation",
            "body": (
                "Prior to full execution by all attributed IP owners, the track remains non-commercial and free "
                "with mandatory credit attribution. Upon digital signature by all attributed owners, the track "
                "automatically transitions to Commercial status across TuneMavens, TuneStream, and SyncMavens, "
                "and royalties cascade per the agreed ownership percentages."
            ),
            "negotiable": False,
            "non_negotiable_reason": "Standard TuneMavens IP protection and commercial activation policy.",
        },
        {
            "id": "electronic_execution",
            "heading": "4. Electronic Execution & Cryptographic Seal",
            "body": (
                "Both parties agree that electronic signatures executed online on TuneMavens carry full legal "
                "validity and are sealed with a timestamped audit record."
            ),
            "negotiable": False,
            "non_negotiable_reason": "Standard electronic execution clause.",
        },
    ]
    return title, clauses


def beat_license_template(context: dict) -> tuple[str, list[dict]]:
    beat_title = context.get("beat_title", "Untitled Beat")
    producer_name = context.get("producer_name", "Producer")
    buyer_name = context.get("buyer_name", "Licensee")
    tier_label = context.get("tier_label", "MP3 Lease")
    tier_key = context.get("tier", "lease")
    price_usd = context.get("price_usd", 45.0)
    bpm = context.get("bpm", 120)
    musical_key = context.get("musical_key", "C Minor")
    is_exclusive = tier_key == "buyout"

    title = f"Beat License Agreement — {beat_title} ({tier_label})"
    clauses = [
        {
            "key": "license_grant",
            "title": "1. Grant of License & Scope",
            "body": (
                f"{producer_name} ('Licensor') grants {buyer_name} ('Licensee') a "
                f"{'exclusive, worldwide, perpetual' if is_exclusive else 'non-exclusive, worldwide'} "
                f"license to record, distribute, and perform the instrumental '{beat_title}' "
                f"({bpm} BPM, {musical_key}) under the '{tier_label}' tier (${price_usd:.2f} USD)."
            ),
            "editable": False,
            "non_negotiable_reason": "Core license grant.",
        },
        {
            "key": "deliverables",
            "title": "2. Master Audio & Stem Deliverables",
            "body": (
                "Deliverables unlocked upon payment: "
                + ("Tagged/Untagged Master MP3." if tier_key == "lease" else "24-Bit / 96kHz Uncompressed WAV Master + Full Multitrack Stems ZIP.")
            ),
            "editable": False,
            "non_negotiable_reason": "Tier deliverable specification.",
        },
        {
            "key": "publishing_splits",
            "title": "3. Publishing & Split Cascade Registration",
            "body": (
                "Publishing ownership is automatically registered at 50% Writer/Vocalist and 50% Producer "
                "via TuneMavens Split Cascade, unless superseded by an executed Exclusive Buyout addendum."
            ),
            "editable": False,
            "non_negotiable_reason": "Automated Split Cascade governance.",
        },
        {
            "key": "electronic_execution",
            "title": "4. Electronic Execution & Cryptographic Verification",
            "body": "Settled via TuneLedger unified credits with SHA-256 signature verification.",
            "editable": False,
            "non_negotiable_reason": "Standard electronic execution clause.",
        },
    ]
    return title, clauses


TEMPLATES = {
    "publishing": publishing_template,
    "distribution": distribution_template,
    "catalogue_acquisition": catalogue_acquisition_template,
    "dj_mix_clearance": dj_mix_clearance_template,
    "dj_remix_clearance": dj_remix_clearance_template,
    "ip_attribution_clearance": ip_attribution_clearance_template,
    "beat_license": beat_license_template,
}


def build_contract(kind: str, context: dict) -> tuple[str, list[dict]]:
    if kind not in TEMPLATES:
        raise ValueError(f"Unknown contract kind: {kind}")
    return TEMPLATES[kind](context or {})
