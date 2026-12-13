import React, { useState, useEffect, useMemo } from 'react';
import {
  RiCheckboxCircleFill,
  RiCheckboxBlankCircleLine,
  RiArrowRightLine,
  RiCloseLine,
  RiSparklingLine,
} from 'react-icons/ri';

const PERSONA_LABELS = {
  creator: 'Artist / Creator',
  producer: 'Producer',
  podcaster: 'Podcaster',
  label: 'Record Label',
  dj: 'DJ',
  supervisor: 'Music Supervisor',
  studio: 'Recording Studio',
  corporate: 'Brand / Advertiser',
  media: 'Media House',
  media_house: 'Media House',
  'media-house': 'Media House',
  consumer: 'Listener',
  vc: 'Investor / VC',
  investor: 'Investor / VC',
  affiliate: 'Affiliate Partner',
  manager: 'Artist Manager',
  exec: 'Executive Desk',
  admin: 'Platform Admin',
};

const CHECKLIST_BY_PERSONA = {
  creator: [
    { id: 'creative-style', label: 'Creative style', hint: 'Choose your genres and creator moniker', tab: 'profile', autoKey: 'hasProfile' },
    { id: 'bio-gallery', label: 'Bio & press gallery', hint: 'Add your artist bio and press photos', tab: 'epk-builder', autoKey: 'hasBio' },
    { id: 'discography', label: 'Discography & splits', hint: 'Upload your tracks and set collaborator splits', tab: 'catalog' },
    { id: 'social-promo', label: 'Social AI campaign', hint: 'Connect Meta or schedule your release campaign', tab: 'social-ai' },
    { id: 'payout-esign', label: 'Payout & TuneLedger', hint: 'Only needed when you make your first withdrawal', tab: 'splits', autoKey: 'hasPayout' },
  ],
  producer: [
    { id: 'producer-profile', label: 'Producer profile', hint: 'Set your producer tag, genres & studio bio', tab: 'profile', autoKey: 'hasProfile' },
    { id: 'brandkit-logo', label: 'BrandKit identity', hint: 'Design your producer emblem & Retina assets', tab: 'brandkit-ai' },
    { id: 'first-beat', label: 'Upload first beat', hint: 'Publish Cover Art, WAV Master & Stems ZIP', tab: 'beat-marketplace' },
    { id: 'free-epk', label: 'Producer EPK', hint: 'Publish your shareable Producer EPK link', tab: 'epk-builder', autoKey: 'hasEpk' },
    { id: 'payout-splits', label: 'Split Cascade & payout', hint: 'Confirm 90/10 beat payouts & withdrawal info', tab: 'splits', autoKey: 'hasPayout' },
  ],
  podcaster: [
    { id: 'show-details', label: 'Show details & cover art', hint: 'Set your show title, description & artwork', tab: 'podcaster-studio', autoKey: 'hasBio' },
    { id: 'first-episode', label: 'Upload first episode', hint: 'Publish audio and enable sponsor matching', tab: 'podcaster-studio' },
    { id: 'show-epk', label: 'Podcaster Show EPK', hint: 'Customize your shareable press & sponsor kit', tab: 'podcaster-epk', autoKey: 'hasEpk' },
    { id: 'payout', label: 'Payout details', hint: 'Only needed when you make your first withdrawal', tab: 'profile', autoKey: 'hasPayout' },
  ],
  label: [
    { id: 'company-info', label: 'Label info & HQ', hint: 'Add your label name, imprint & headquarters', tab: 'profile', autoKey: 'hasProfile' },
    { id: 'label-roster', label: 'Roster & team seats', hint: 'Invite artists and assign label staff roles', tab: 'label-team' },
    { id: 'roster-catalog', label: 'Catalog ingestion', hint: 'Import your releases, ISRC & DDEX metadata', tab: 'catalog' },
    { id: 'default-splits', label: 'Waterfall splits', hint: 'Set automatic TuneLedger royalty split rules', tab: 'splits' },
    { id: 'payout', label: 'Settlement & payout', hint: 'Only needed when you make your first withdrawal', tab: 'profile', autoKey: 'hasPayout' },
  ],
  dj: [
    { id: 'dj-profile', label: 'DJ profile & style', hint: 'Add your mixing style, BPM range & city', tab: 'profile', autoKey: 'hasProfile' },
    { id: 'music-pool', label: 'DJ Pool crates', hint: 'Pick genres and browse dancefloor-cleared tracks', tab: 'djpool' },
    { id: 'ip-clearance', label: 'Mix clearance', hint: 'Upload a DJ mix for automated tracklist clearance', tab: 'dj-mixes' },
    { id: 'payout', label: 'Payout details', hint: 'Only needed when you make your first withdrawal', tab: 'profile', autoKey: 'hasPayout' },
  ],
  supervisor: [
    { id: 'details', label: 'Supervisor profile', hint: 'Add your production company and licensing role', tab: 'profile', autoKey: 'hasProfile' },
    { id: 'first-brief', label: 'First sync search or brief', hint: 'Search by mood, genre & tempo or post a brief', tab: 'sync' },
    { id: 'clear-tracks', label: '1-stop license vault', hint: 'Review instant Master + Sync agreements', tab: 'mycontracts' },
  ],
  studio: [
    { id: 'details', label: 'Studio specs & room', hint: 'Add your studio gear, rates and location', tab: 'profile', autoKey: 'hasProfile' },
    { id: 'first-brief', label: 'Sync & session briefs', hint: 'Browse sync briefs and studio opportunities', tab: 'sync' },
    { id: 'mastering', label: 'MasterLab AI', hint: 'Test automated LUFS & stem mastering', tab: 'mastering' },
  ],
  corporate: [
    { id: 'brand-profile', label: 'Brand profile', hint: 'Add your brand name and campaign goals', tab: 'profile', autoKey: 'hasProfile' },
    { id: 'campaign-budget', label: 'Campaign & ad flight', hint: 'Set your audio sponsorship goals and budget', tab: 'corporate-ads' },
    { id: 'sync-explore', label: 'Pre-cleared music', hint: 'Browse cleared tracks for brand campaigns', tab: 'sync' },
  ],
  media: [
    { id: 'broadcaster-info', label: 'Broadcaster profile', hint: 'Add your station, TV or network details', tab: 'media-house', autoKey: 'hasProfile' },
    { id: 'playlist-compliance', label: 'Broadcast compliance', hint: 'Configure broadcast cue logging & cleared feeds', tab: 'media-house', subTab: 'cue_sheets' },
    { id: 'ad-flights', label: 'Ad & syndication', hint: 'Manage broadcast ad flights & inventory', tab: 'corporate-ads' },
  ],
  media_house: [
    { id: 'broadcaster-info', label: 'Broadcaster profile', hint: 'Add your station, TV or network details', tab: 'media-house', autoKey: 'hasProfile' },
    { id: 'playlist-compliance', label: 'Broadcast compliance', hint: 'Configure broadcast cue logging & cleared feeds', tab: 'media-house', subTab: 'cue_sheets' },
    { id: 'ad-flights', label: 'Ad & syndication', hint: 'Manage broadcast ad flights & inventory', tab: 'corporate-ads' },
  ],
  'media-house': [
    { id: 'broadcaster-info', label: 'Broadcaster profile', hint: 'Add your station, TV or network details', tab: 'media-house', autoKey: 'hasProfile' },
    { id: 'playlist-compliance', label: 'Broadcast compliance', hint: 'Configure broadcast cue logging & cleared feeds', tab: 'media-house', subTab: 'cue_sheets' },
    { id: 'ad-flights', label: 'Ad & syndication', hint: 'Manage broadcast ad flights & inventory', tab: 'corporate-ads' },
  ],
  consumer: [
    { id: 'genres', label: 'Taste & genres', hint: 'Pick genres and moods to personalize your feed', tab: 'explore', autoKey: 'hasGenres' },
    { id: 'favourite-creators', label: 'Favourite creators', hint: 'Follow and save artists to your library', tab: 'library' },
    { id: 'device', label: 'Offline listening', hint: 'Enable offline crate caching on your device', tab: 'device-sync' },
    { id: 'listener-apps', label: 'TuneStream & tipping', hint: 'Explore listener apps and direct artist tips', tab: 'listener-apps' },
  ],
  vc: [
    { id: 'investor-profile', label: 'Fund / LP profile', hint: 'Confirm your investor profile & thesis', tab: 'profile', autoKey: 'hasProfile' },
    { id: 'vc-discover', label: 'Discover vetted projects', hint: 'Browse artist tours and catalog deals', tab: 'vc-discover' },
    { id: 'vc-portfolio', label: 'Portfolio & recoupment', hint: 'Track live tour settlements and recoupment', tab: 'vc-portfolio' },
  ],
  investor: [
    { id: 'investor-profile', label: 'Fund / LP profile', hint: 'Confirm your investor profile & thesis', tab: 'profile', autoKey: 'hasProfile' },
    { id: 'vc-discover', label: 'Discover vetted projects', hint: 'Browse artist tours and catalog deals', tab: 'vc-discover' },
    { id: 'vc-portfolio', label: 'Portfolio & recoupment', hint: 'Track live tour settlements and recoupment', tab: 'vc-portfolio' },
  ],
  affiliate: [
    { id: 'affiliate-profile', label: 'Partner profile & payout', hint: 'Set your profile and M-Pesa / Stripe payout info', tab: 'profile', autoKey: 'hasPayout' },
    { id: 'affiliate-links', label: 'Referral links', hint: 'Generate your tracking links & campaign codes', tab: 'affiliates' },
    { id: 'affiliate-promo', label: 'Social AI promo', hint: 'Create promotional posts in Social AI Studio', tab: 'social-ai' },
  ],
  manager: [
    { id: 'manager-profile', label: 'Management profile', hint: 'Set up your management company & role', tab: 'profile', autoKey: 'hasProfile' },
    { id: 'roster-catalog', label: 'Artist releases & splits', hint: 'Review roster tracks and split sheets', tab: 'catalog' },
    { id: 'contracts', label: 'Contracts & bookings', hint: 'Manage agreements in MyContracts', tab: 'mycontracts' },
  ],
  exec: [
    { id: 'exec-profile', label: 'Executive profile', hint: 'Set up your executive company & role', tab: 'profile', autoKey: 'hasProfile' },
    { id: 'roster-catalog', label: 'Catalog & splits', hint: 'Review roster tracks and split sheets', tab: 'catalog' },
    { id: 'contracts', label: 'Contracts & deals', hint: 'Manage agreements in MyContracts', tab: 'mycontracts' },
  ],
  admin: [
    { id: 'admin-console', label: 'Admin Console', hint: 'Review platform health, users & credit grants', tab: 'admin' },
    { id: 'cms-seo', label: 'Mother-CMS & SEO', hint: 'Verify CMS copy & SEO Manager health', tab: 'cms' },
    { id: 'sentinel', label: 'Backend & Sentinel QA', hint: 'Run live diagnostics & audit checks', tab: 'backend-admin' },
  ],
};

function computeAutoDoneIds(items, user) {
  if (!user || typeof user !== 'object') return [];
  const signals = {
    hasProfile: Boolean(
      (user.name && String(user.name).trim()) &&
        (user.stage_name || user.moniker || user.company || user.bio || (Array.isArray(user.genres) && user.genres.length > 0))
    ),
    hasBio: Boolean(user.bio && String(user.bio).trim().length >= 10),
    hasGenres: Boolean(Array.isArray(user.genres) && user.genres.length > 0),
    hasEpk: Boolean(user.epk_slug || user.subdomain || (Array.isArray(user.subdomains) && user.subdomains.length > 0)),
    hasPayout: Boolean(user.payout_method || user.mpesa_phone || user.bank_account || user.stripe_account_id),
  };
  return items.filter((it) => it.autoKey && signals[it.autoKey]).map((it) => it.id);
}

export default function OnboardingChecklistCard({ persona = 'creator', setActiveTab, user = null }) {
  const normalized = (persona || 'creator').toLowerCase().trim();
  const items = CHECKLIST_BY_PERSONA[normalized] || CHECKLIST_BY_PERSONA.creator;
  const personaLabel = PERSONA_LABELS[normalized] || 'Creator';
  const userScope = user?.id || user?._id || user?.email || 'anon';
  const storageKey = `tunemavens_checklist_${userScope}_${normalized}`;
  const dismissedKey = `tunemavens_checklist_dismissed_${userScope}_${normalized}`;

  const [manualCompleted, setManualCompleted] = useState([]);
  const [dismissed, setDismissed] = useState(false);

  // Sync state whenever persona or user changes (e.g. Role Switcher)
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      setManualCompleted(saved ? JSON.parse(saved) : []);
      setDismissed(localStorage.getItem(dismissedKey) === '1');
    } catch {
      setManualCompleted([]);
      setDismissed(false);
    }
  }, [storageKey, dismissedKey]);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(manualCompleted));
    } catch {}
  }, [manualCompleted, storageKey]);

  const autoDoneIds = useMemo(() => computeAutoDoneIds(items, user), [items, user]);
  const completedSet = useMemo(() => new Set([...manualCompleted, ...autoDoneIds]), [manualCompleted, autoDoneIds]);

  if (dismissed) return null;

  const toggleItem = (id) => {
    setManualCompleted((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleDismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(dismissedKey, '1');
    } catch {}
  };

  const doneCount = items.filter((it) => completedSet.has(it.id)).length;
  const progressPct = items.length > 0 ? Math.round((doneCount / items.length) * 100) : 0;
  const nextStep = items.find((it) => !completedSet.has(it.id)) || null;

  return (
    <section
      data-testid="dashboard-onboarding-checklist"
      style={{
        background: 'rgba(13, 18, 36, 0.92)',
        border: '1px solid rgba(34, 211, 238, 0.28)',
        borderRadius: '4px',
        padding: '18px 20px',
        marginBottom: '20px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', marginBottom: '10px', flexWrap: 'wrap' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: '#ffffff' }}>
              Finish setting up your account ({doneCount}/{items.length})
            </h3>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: '3px',
                background: 'rgba(34, 211, 238, 0.14)',
                color: '#22d3ee',
                border: '1px solid rgba(34, 211, 238, 0.3)',
              }}
            >
              {personaLabel}
            </span>
          </div>
          <p style={{ margin: '3px 0 0 0', fontSize: '12.5px', color: '#94a3b8' }}>
            {nextStep
              ? 'Tailored to your active role. Complete steps at your own pace — payout details are only needed at your first withdrawal.'
              : 'All setup steps complete! Your workspace is ready.'}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {nextStep && setActiveTab && nextStep.tab && (
            <button
              type="button"
              onClick={() => setActiveTab(nextStep.tab)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 12px',
                borderRadius: '4px',
                border: 'none',
                background: '#22d3ee',
                color: '#082f49',
                fontSize: '12px',
                fontWeight: 800,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              <RiSparklingLine size={13} />
              <span>Next: {nextStep.label}</span>
              <RiArrowRightLine size={13} />
            </button>
          )}
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Dismiss setup checklist"
            style={{
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.1)',
              color: '#94a3b8',
              borderRadius: '4px',
              width: '28px',
              height: '28px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <RiCloseLine size={16} />
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div
        style={{
          height: '4px',
          width: '100%',
          background: 'rgba(255,255,255,0.08)',
          borderRadius: '2px',
          overflow: 'hidden',
          marginBottom: '12px',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${progressPct}%`,
            background: doneCount === items.length ? '#10b981' : '#22d3ee',
            transition: 'width 0.25s ease',
          }}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
        {items.map((item) => {
          const isDone = completedSet.has(item.id);
          const isRecommended = nextStep?.id === item.id;
          return (
            <div
              key={item.id}
              style={{
                background: isDone
                  ? 'rgba(16, 185, 129, 0.08)'
                  : isRecommended
                  ? 'rgba(34, 211, 238, 0.08)'
                  : 'rgba(255, 255, 255, 0.03)',
                border: isDone
                  ? '1px solid rgba(16, 185, 129, 0.3)'
                  : isRecommended
                  ? '1px solid rgba(34, 211, 238, 0.4)'
                  : '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '4px',
                padding: '10px 12px',
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: '10px',
              }}
            >
              <button
                type="button"
                onClick={() => toggleItem(item.id)}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '8px',
                  textAlign: 'left',
                  flex: 1,
                }}
              >
                {isDone ? (
                  <RiCheckboxCircleFill size={18} style={{ color: '#10b981', flexShrink: 0, marginTop: '1px' }} />
                ) : (
                  <RiCheckboxBlankCircleLine size={18} style={{ color: isRecommended ? '#22d3ee' : '#64748b', flexShrink: 0, marginTop: '1px' }} />
                )}
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: isDone ? '#a7f3d0' : '#ffffff', textDecoration: isDone ? 'line-through' : 'none' }}>
                    {item.label}
                  </div>
                  <div style={{ fontSize: '11.5px', color: '#94a3b8', marginTop: '2px', lineHeight: 1.35 }}>
                    {item.hint}
                  </div>
                </div>
              </button>
              {setActiveTab && item.tab && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab(item.tab);
                    if (item.subTab) {
                      setTimeout(() => {
                        window.dispatchEvent(new CustomEvent('tunemavens:media-house-tab', { detail: { subTab: item.subTab } }));
                      }, 40);
                    }
                  }}
                  aria-label={`Go to ${item.label}`}
                  style={{
                    background: 'rgba(34, 211, 238, 0.1)',
                    border: '1px solid rgba(34, 211, 238, 0.25)',
                    color: '#22d3ee',
                    borderRadius: '4px',
                    padding: '4px 6px',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    flexShrink: 0,
                  }}
                >
                  <RiArrowRightLine size={13} />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
