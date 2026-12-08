import React, { useState } from 'react';
import {
  RiCloseLine,
  RiArrowRightLine,
  RiArrowLeftLine,
  RiCheckLine,
  RiSparklingLine,
  RiShieldCheckFill,
  RiFilmLine
} from 'react-icons/ri';
import './SyncMarketplace.css';

const PROJECT_TYPES = [
  { id: 'film', label: 'Film' },
  { id: 'ad', label: 'Ad' },
  { id: 'game', label: 'Game' },
  { id: 'series', label: 'Series' }
];

const BUDGET_RANGES = [
  { id: 'under_2500', label: '$500 – $2,500', amount: 1500 },
  { id: '2500_10000', label: '$2,500 – $10,000', amount: 5000 },
  { id: '10000_25000', label: '$10,000 – $25,000', amount: 15000 },
  { id: 'over_25000', label: '$25,000+', amount: 30000 }
];

const GENRE_OPTIONS = [
  'Afrobeats',
  'Cinematic Orchestral',
  'Synthwave',
  'Amapiano',
  'Indie Pop / Folk',
  'Hip-Hop / Trap',
  'Electronic / Techno',
  'Neo-Soul / R&B',
  'Ambient / Acoustic'
];

const MOOD_OPTIONS = [
  'Action / High Energy',
  'Tension / Suspense',
  'Uplifting / Hopeful',
  'Emotional / Melancholic',
  'Warm / Sunset',
  'Dark / Gritty',
  'Chill / Relaxed'
];

export default function SyncBriefCreationWizard({
  isOpen,
  onClose,
  sessionUser,
  onBriefCreated,
  onCreated,
  embedded = false,
  isLoggedIn = true,
  onRequireAuth
}) {
  if (!isOpen) return null;

  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    title: '',
    project_type: '',
    usage: '',
    deadline_days: '',
    required_genres: [],
    required_moods: [],
    reference_tracks: '',
    notes: '',
    budget_range: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [createdBrief, setCreatedBrief] = useState(null);

  const toggleGenre = (genre) => {
    setFormData((prev) => {
      const exists = prev.required_genres.includes(genre);
      return {
        ...prev,
        required_genres: exists
          ? prev.required_genres.filter((g) => g !== genre)
          : [...prev.required_genres, genre]
      };
    });
  };

  const toggleMood = (mood) => {
    setFormData((prev) => {
      const exists = prev.required_moods.includes(mood);
      return {
        ...prev,
        required_moods: exists
          ? prev.required_moods.filter((m) => m !== mood)
          : [...prev.required_moods, mood]
      };
    });
  };

  const selectedBudget = BUDGET_RANGES.find((b) => b.id === formData.budget_range);

  const handlePublish = async () => {
    setSubmitError('');
    if (!isLoggedIn && onRequireAuth) {
      onRequireAuth();
      return;
    }

    setIsSubmitting(true);
    const days = Number(formData.deadline_days) || 7;
    const now = new Date();
    const deadlineDate = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
    const budgetAmount = selectedBudget ? selectedBudget.amount : 0;

    let newBrief = {
      id: `brief_${Date.now()}`,
      title: formData.title.trim(),
      project_type: formData.project_type,
      client: sessionUser?.name || 'Music Supervisor',
      usage: formData.usage.trim(),
      budget: budgetAmount,
      budget_fee: budgetAmount,
      budget_label: selectedBudget ? selectedBudget.label : '',
      currency: 'USD',
      required_genres: formData.required_genres,
      genres: formData.required_genres,
      required_moods: formData.required_moods,
      moods: formData.required_moods,
      duration_needed: formData.usage.trim() || 'Full Track',
      deadline_date: `In ${days} days`,
      deadline: deadlineDate.toISOString().slice(0, 10),
      deadline_iso: deadlineDate.toISOString(),
      status: 'ACTIVE',
      synopsis: formData.notes.trim(),
      notes: formData.notes.trim(),
      reference_tracks: formData.reference_tracks.trim(),
      pitches_count: 0
    };

    try {
      const { syncApi } = await import('./lib/api.js');
      const res = await syncApi.createBrief({
        title: newBrief.title,
        client: newBrief.client,
        project_type: newBrief.project_type,
        budget: budgetAmount,
        genres: newBrief.required_genres,
        moods: newBrief.required_moods,
        synopsis: newBrief.synopsis,
        duration_needed: newBrief.duration_needed,
        deadline: newBrief.deadline,
        reference_tracks: newBrief.reference_tracks
      });
      if (res && (res.id || res._id)) {
        newBrief = { ...newBrief, ...res, id: res.id || res._id };
      }
      setCreatedBrief(newBrief);
      setStep(4);
      if (onBriefCreated) onBriefCreated(newBrief);
      if (onCreated) onCreated(newBrief);
    } catch (err) {
      setSubmitError(err?.message || 'Could not publish your brief. Please check your connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const cardContent = (
    <div
      className="sync-wizard-card sync-wizard-modal"
      style={{
        maxWidth: '760px',
        width: '100%',
        ...(embedded ? { maxHeight: 'none', overflow: 'visible', position: 'relative' } : {})
      }}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Header */}
      <div className="sync-wizard-header">
        <div className="sync-wizard-title-group">
          <span className="sync-wizard-badge" style={{ background: 'rgba(16, 185, 129, 0.14)', color: '#10b981', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
            <RiFilmLine /> POST A BRIEF
          </span>
          <h2 className="sync-wizard-title">Post a music brief</h2>
          <p className="sync-wizard-subtitle">
            Tell artists what your project needs. Free to post. You pay only when you approve a track.
          </p>
        </div>
        {!embedded && (
          <button className="sync-wizard-close-btn" onClick={onClose} aria-label="Close">
            <RiCloseLine />
          </button>
        )}
      </div>

      {/* 3-Step Progress */}
      {step <= 3 && (
        <div className="sync-wizard-stepper">
          {[
            { num: 1, label: '1. The project' },
            { num: 2, label: '2. The sound' },
            { num: 3, label: '3. Budget & publish' }
          ].map((s) => (
            <div
              key={s.num}
              className={`sync-wizard-step-node ${step === s.num ? 'active' : ''} ${step > s.num ? 'completed' : ''}`}
            >
              <div className="sync-step-circle">
                {step > s.num ? <RiCheckLine /> : s.num}
              </div>
              <span className="sync-step-label">{s.label}</span>
            </div>
          ))}
        </div>
      )}

      {/* Wizard Body */}
      <div className="sync-wizard-body">
        {/* STEP 1: THE PROJECT */}
        {step === 1 && (
          <div className="sync-wizard-step-content">
            <div className="sync-section-title">The project</div>
            <p className="sync-section-desc">
              Share what you are making, how the music will be used, and when you need submissions.
            </p>

            <div className="sync-form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '16px' }}>
              <div className="sync-input-group" style={{ gridColumn: 'span 2' }}>
                <label className="sync-input-label">Project title *</label>
                <input
                  type="text"
                  className="sync-text-input"
                  placeholder="e.g. Opening scene for indie drama"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>

              <div className="sync-input-group" style={{ gridColumn: 'span 2' }}>
                <label className="sync-input-label">Project type *</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: '8px', marginTop: '6px' }}>
                  {PROJECT_TYPES.map((type) => {
                    const active = formData.project_type === type.id;
                    return (
                      <button
                        key={type.id}
                        type="button"
                        onClick={() => setFormData({ ...formData, project_type: type.id })}
                        style={{
                          padding: '10px 12px',
                          borderRadius: '3px',
                          border: active ? '1px solid #10b981' : '1px solid rgba(255,255,255,0.12)',
                          background: active ? 'rgba(16, 185, 129, 0.14)' : 'rgba(255,255,255,0.03)',
                          color: active ? '#10b981' : '#cbd5e1',
                          fontWeight: active ? '700' : '500',
                          fontSize: '13px',
                          cursor: 'pointer'
                        }}
                      >
                        {type.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="sync-input-group">
                <label className="sync-input-label">How the music will be used *</label>
                <input
                  type="text"
                  className="sync-text-input"
                  placeholder="e.g. 30-second ad spot, end credits, chase scene"
                  value={formData.usage}
                  onChange={(e) => setFormData({ ...formData, usage: e.target.value })}
                />
              </div>

              <div className="sync-input-group">
                <label className="sync-input-label">Submission deadline *</label>
                <select
                  className="sync-text-input"
                  value={formData.deadline_days}
                  onChange={(e) => setFormData({ ...formData, deadline_days: e.target.value })}
                >
                  <option value="">Select deadline</option>
                  <option value="2">48 hours</option>
                  <option value="5">5 days</option>
                  <option value="7">7 days</option>
                  <option value="14">14 days</option>
                  <option value="30">30 days</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: THE SOUND */}
        {step === 2 && (
          <div className="sync-wizard-step-content">
            <div className="sync-section-title">The sound</div>
            <p className="sync-section-desc">
              Pick the moods and genres that fit your scene. Nothing is pre-selected.
            </p>

            <div style={{ marginTop: '16px' }}>
              <label className="sync-input-label">Genre (pick one or more) *</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '6px' }}>
                {GENRE_OPTIONS.map((g) => {
                  const active = formData.required_genres.includes(g);
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() => toggleGenre(g)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '3px',
                        border: active ? '1px solid #10b981' : '1px solid rgba(255,255,255,0.12)',
                        background: active ? 'rgba(16, 185, 129, 0.14)' : 'rgba(255,255,255,0.03)',
                        color: active ? '#10b981' : '#cbd5e1',
                        fontSize: '12px',
                        fontWeight: active ? '700' : '500',
                        cursor: 'pointer'
                      }}
                    >
                      {g}
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ marginTop: '18px' }}>
              <label className="sync-input-label">Mood (pick one or more) *</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '6px' }}>
                {MOOD_OPTIONS.map((m) => {
                  const active = formData.required_moods.includes(m);
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => toggleMood(m)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '3px',
                        border: active ? '1px solid #a78bfa' : '1px solid rgba(255,255,255,0.12)',
                        background: active ? 'rgba(167, 139, 250, 0.14)' : 'rgba(255,255,255,0.03)',
                        color: active ? '#a78bfa' : '#cbd5e1',
                        fontSize: '12px',
                        fontWeight: active ? '700' : '500',
                        cursor: 'pointer'
                      }}
                    >
                      {m}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="sync-input-group" style={{ marginTop: '18px' }}>
              <label className="sync-input-label">Reference track link</label>
              <input
                type="url"
                className="sync-text-input"
                placeholder="https://... (optional link to a song with a similar feel)"
                value={formData.reference_tracks}
                onChange={(e) => setFormData({ ...formData, reference_tracks: e.target.value })}
              />
            </div>

            <div className="sync-input-group" style={{ marginTop: '14px' }}>
              <label className="sync-input-label">Optional note for artists</label>
              <textarea
                rows={3}
                className="sync-text-input"
                placeholder="Describe the scene, tempo, or instrumentation you have in mind..."
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </div>
          </div>
        )}

        {/* STEP 3: BUDGET & PUBLISH */}
        {step === 3 && (
          <div className="sync-wizard-step-content">
            <div className="sync-section-title">Budget and publish</div>
            <p className="sync-section-desc">
              Choose a budget range for this brief.
            </p>

            <div style={{ marginTop: '16px' }}>
              <label className="sync-input-label">Budget range (USD) *</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '10px', marginTop: '8px' }}>
                {BUDGET_RANGES.map((b) => {
                  const active = formData.budget_range === b.id;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setFormData({ ...formData, budget_range: b.id })}
                      style={{
                        padding: '14px 12px',
                        borderRadius: '3px',
                        border: active ? '1px solid #10b981' : '1px solid rgba(255,255,255,0.12)',
                        background: active ? 'rgba(16, 185, 129, 0.14)' : 'rgba(255,255,255,0.03)',
                        color: active ? '#10b981' : '#cbd5e1',
                        fontWeight: '700',
                        fontSize: '14px',
                        cursor: 'pointer'
                      }}
                    >
                      {b.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginTop: '20px',
              padding: '14px 16px',
              background: 'rgba(16, 185, 129, 0.08)',
              border: '1px solid rgba(16, 185, 129, 0.25)',
              borderRadius: '3px',
              fontSize: '13px',
              color: '#10b981',
              fontWeight: '600'
            }}>
              <RiShieldCheckFill size={18} />
              <span>Free to post. You pay only when you approve a track.</span>
            </div>

            {submitError && (
              <div style={{
                marginTop: '14px',
                padding: '12px 14px',
                background: 'rgba(239, 68, 68, 0.12)',
                border: '1px solid rgba(239, 68, 68, 0.35)',
                borderRadius: '3px',
                color: '#fca5a5',
                fontSize: '13px'
              }}>
                {submitError}
              </div>
            )}
          </div>
        )}

        {/* CONFIRMATION */}
        {step === 4 && createdBrief && (
          <div className="sync-wizard-step-content" style={{ textAlign: 'center', padding: '24px 16px' }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              background: 'rgba(16, 185, 129, 0.15)',
              color: '#10b981',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '28px',
              margin: '0 auto 16px auto'
            }}>
              <RiCheckLine />
            </div>
            <h3 style={{ fontSize: '20px', fontWeight: '800', color: '#ffffff', marginBottom: '8px' }}>
              Brief published
            </h3>
            <p style={{ color: '#94a3b8', fontSize: '14px', maxWidth: '480px', margin: '0 auto 20px auto' }}>
              <strong>{createdBrief.title}</strong> is now live in Open Briefs.
            </p>
            <button
              type="button"
              className="sync-primary-btn"
              style={{ padding: '10px 24px', fontSize: '14px' }}
              onClick={onClose}
            >
              Done
            </button>
          </div>
        )}
      </div>

      {/* Wizard Footer */}
      {step <= 3 && (
        <div className="sync-wizard-footer">
          {step > 1 ? (
            <button
              type="button"
              className="sync-secondary-btn"
              onClick={() => setStep(step - 1)}
            >
              <RiArrowLeftLine /> Back
            </button>
          ) : <div />}

          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              type="button"
              className="sync-secondary-btn"
              onClick={onClose}
            >
              Cancel
            </button>

            {step < 3 ? (
              <button
                type="button"
                className="sync-primary-btn"
                disabled={
                  (step === 1 && (!formData.title.trim() || !formData.project_type || !formData.usage.trim() || !formData.deadline_days)) ||
                  (step === 2 && (formData.required_genres.length === 0 || formData.required_moods.length === 0))
                }
                onClick={() => setStep(step + 1)}
              >
                Continue <RiArrowRightLine />
              </button>
            ) : (
              <button
                type="button"
                className="sync-primary-btn"
                disabled={isSubmitting || !formData.budget_range}
                onClick={handlePublish}
              >
                {isSubmitting ? 'Publishing...' : (isLoggedIn ? 'Publish brief' : 'Sign up & publish')} <RiSparklingLine />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );

  if (embedded) {
    return cardContent;
  }

  return (
    <div className="sync-wizard-backdrop sync-wizard-overlay" onClick={onClose}>
      {cardContent}
    </div>
  );
}
