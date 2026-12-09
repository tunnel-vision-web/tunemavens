import React, { useState, useEffect } from 'react';
import { RiCheckboxCircleFill, RiCheckboxBlankCircleLine, RiArrowRightLine, RiCloseLine } from 'react-icons/ri';

const CHECKLIST_BY_PERSONA = {
  creator: [
    { id: 'creative-style', label: 'Creative style', hint: 'Choose your genres and creator type', tab: 'profile' },
    { id: 'bio-gallery', label: 'Bio and gallery', hint: 'Add your artist bio and press photos', tab: 'epk-builder' },
    { id: 'discography', label: 'Discography', hint: 'Upload your tracks and set collaborator splits', tab: 'catalog' },
    { id: 'payout-esign', label: 'Payout and e-sign', hint: 'Only needed when you make your first withdrawal', tab: 'payouts' },
    { id: 'free-epk', label: 'Free EPK', hint: 'Publish your shareable press kit link', tab: 'epk-builder' },
  ],
  podcaster: [
    { id: 'show-details', label: 'Show details and cover art', hint: 'Set your show title, description, and artwork', tab: 'podcaster-studio' },
    { id: 'first-episode', label: 'Upload your first episode', hint: 'Publish audio and enable sponsor matching', tab: 'podcaster-studio' },
    { id: 'payout', label: 'Payout details', hint: 'Only needed when you make your first withdrawal', tab: 'payouts' },
  ],
  label: [
    { id: 'company-info', label: 'Company info', hint: 'Add your label name and headquarters', tab: 'profile' },
    { id: 'roster', label: 'Roster', hint: 'Import your artists and releases', tab: 'catalog' },
    { id: 'default-splits', label: 'Default splits', hint: 'Set automatic royalty split rules', tab: 'catalog' },
    { id: 'payout', label: 'Payout', hint: 'Only needed when you make your first withdrawal', tab: 'payouts' },
  ],
  dj: [
    { id: 'dj-profile', label: 'DJ profile', hint: 'Add your mixing style and set links', tab: 'dj-mixes' },
    { id: 'music-pool', label: 'Music pool', hint: 'Pick genres for your pool queue', tab: 'dj-mixes' },
    { id: 'ip-clearance', label: 'Track clearances', hint: 'Confirm your set clearance preferences', tab: 'dj-mixes' },
    { id: 'payout', label: 'Payout', hint: 'Only needed when you make your first withdrawal', tab: 'payouts' },
  ],
  supervisor: [
    { id: 'details', label: 'Details', hint: 'Add your production company and role', tab: 'profile' },
    { id: 'first-brief', label: 'First music request search', hint: 'Search by mood, genre, and tempo or post a request', tab: 'sync' },
  ],
  studio: [
    { id: 'details', label: 'Details', hint: 'Add your production company and role', tab: 'profile' },
    { id: 'first-brief', label: 'First music request search', hint: 'Search by mood, genre, and tempo or post a request', tab: 'sync' },
  ],
  corporate: [
    { id: 'campaign-budget', label: 'Campaign and budget', hint: 'Set your sponsorship goals and budget', tab: 'corporate-ads' },
  ],
  media: [
    { id: 'broadcaster-info', label: 'Broadcaster info', hint: 'Add your station or network details', tab: 'stream-controls' },
    { id: 'playlist-compliance', label: 'Playlist compliance', hint: 'Configure broadcast cue logging', tab: 'stream-controls' },
  ],
  media_house: [
    { id: 'broadcaster-info', label: 'Broadcaster info', hint: 'Add your station or network details', tab: 'stream-controls' },
    { id: 'playlist-compliance', label: 'Playlist compliance', hint: 'Configure broadcast cue logging', tab: 'stream-controls' },
  ],
  'media-house': [
    { id: 'broadcaster-info', label: 'Broadcaster info', hint: 'Add your station or network details', tab: 'stream-controls' },
    { id: 'playlist-compliance', label: 'Playlist compliance', hint: 'Configure broadcast cue logging', tab: 'stream-controls' },
  ],
  consumer: [
    { id: 'genres', label: 'Genres', hint: 'Pick the music you want in your feed', tab: 'home' },
    { id: 'favourite-creators', label: 'Favourite creators', hint: 'Follow artists to support them', tab: 'home' },
    { id: 'device', label: 'Device', hint: 'Enable offline listening on your device', tab: 'home' },
    { id: 'pricing', label: 'Pricing', hint: 'Review optional listener perks', tab: 'home' },
  ],
};

export default function OnboardingChecklistCard({ persona = 'creator', setActiveTab }) {
  const normalized = (persona || 'creator').toLowerCase();
  const items = CHECKLIST_BY_PERSONA[normalized] || CHECKLIST_BY_PERSONA.creator;
  const storageKey = `tunemavens_checklist_${normalized}`;
  const dismissedKey = `tunemavens_checklist_dismissed_${normalized}`;

  const [completed, setCompleted] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [dismissed, setDismissed] = useState(() => localStorage.getItem(dismissedKey) === '1');

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(completed));
    } catch {}
  }, [completed, storageKey]);

  if (dismissed) return null;

  const toggleItem = (id) => {
    setCompleted((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleDismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(dismissedKey, '1');
    } catch {}
  };

  const doneCount = items.filter((it) => completed.includes(it.id)).length;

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
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', marginBottom: '12px' }}>
        <div>
          <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: '#ffffff' }}>
            Finish setting up your account ({doneCount}/{items.length})
          </h3>
          <p style={{ margin: '3px 0 0 0', fontSize: '12.5px', color: '#94a3b8' }}>
            Complete these steps at your own pace. Payout details are only needed at your first withdrawal.
          </p>
        </div>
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

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
        {items.map((item) => {
          const isDone = completed.includes(item.id);
          return (
            <div
              key={item.id}
              style={{
                background: isDone ? 'rgba(16, 185, 129, 0.08)' : 'rgba(255, 255, 255, 0.03)',
                border: isDone ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid rgba(255, 255, 255, 0.08)',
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
                  <RiCheckboxBlankCircleLine size={18} style={{ color: '#64748b', flexShrink: 0, marginTop: '1px' }} />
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
                  onClick={() => setActiveTab(item.tab)}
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
