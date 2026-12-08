import React, { useState } from 'react';
import {
  RiShieldCheckFill,
  RiCloseLine,
  RiArrowRightLine,
  RiArrowLeftLine,
  RiSendPlaneFill,
  RiCheckboxCircleFill,
  RiUpload2Line,
  RiMusicFill
} from 'react-icons/ri';
import { FALLBACK_VINYL_COVER, getTrackCover } from './SyncMarketplaceData.js';
import './SyncMarketplace.css';

export default function SyncBriefPitchWizard({
  isOpen,
  onClose,
  brief,
  catalogTracks,
  sessionUser,
  onPitchSubmitted,
  onPitchSuccess,
  isLoggedIn = true,
  onRequireAuth
}) {
  if (!isOpen || !brief) return null;

  const availableTracks = Array.isArray(catalogTracks) ? catalogTracks : [];

  const [step, setStep] = useState(1);
  const [selectedTrackId, setSelectedTrackId] = useState('');
  const [uploadedFile, setUploadedFile] = useState(null);
  const [uploadedTitle, setUploadedTitle] = useState('');
  const [pitchNote, setPitchNote] = useState('');
  const [ownershipConfirmed, setOwnershipConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [pitchResult, setPitchResult] = useState(null);

  const selectedCatalogTrack = availableTracks.find((t) => t.id === selectedTrackId) || null;
  const activeTrack = selectedCatalogTrack || (uploadedFile ? {
    id: `upload_${Date.now()}`,
    title: uploadedTitle.trim() || uploadedFile.name.replace(/\.[^/.]+$/, ''),
    artist: sessionUser?.name || 'You',
    genre: '',
    moods: [],
    bpm: null,
    audio_url: ''
  } : null);

  const hasTrackSelected = Boolean(selectedCatalogTrack || uploadedFile);

  const isGoodFit = (track) => {
    if (!track) return false;
    const reqGenres = (brief.required_genres || []).map((g) => g.toLowerCase());
    const trkGenre = (track.genre || '').toLowerCase();
    const genreMatch = reqGenres.some((rg) => trkGenre && (trkGenre.includes(rg) || rg.includes(trkGenre)));
    const reqMoods = (brief.required_moods || []).map((m) => m.toLowerCase());
    const trkMoods = (track.moods || []).map((m) => m.toLowerCase());
    const moodMatch = reqMoods.some((rm) => trkMoods.includes(rm));
    return genreMatch || moodMatch;
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedFile(file);
    setSelectedTrackId('');
    if (!uploadedTitle) {
      setUploadedTitle(file.name.replace(/\.[^/.]+$/, ''));
    }
  };

  const handleSubmitPitch = async () => {
    setSubmitError('');
    if (!hasTrackSelected || !activeTrack) {
      setSubmitError('Please pick a track from your uploads or upload an audio file before submitting.');
      return;
    }
    if (!ownershipConfirmed) {
      setSubmitError('Please confirm that you own the rights to this track.');
      return;
    }
    if (!isLoggedIn && onRequireAuth) {
      onRequireAuth();
      return;
    }

    setSubmitting(true);
    const payload = {
      brief_id: brief.id || brief._id || brief.brief_id,
      track_id: activeTrack.id || activeTrack._id,
      track_title: activeTrack.title,
      artist: activeTrack.artist || sessionUser?.name || 'Artist',
      genre: activeTrack.genre || undefined,
      mood: Array.isArray(activeTrack.moods) ? activeTrack.moods[0] : activeTrack.mood,
      bpm: activeTrack.bpm || undefined,
      audio_url: activeTrack.audio_url || undefined,
      pitch_note: pitchNote.trim()
    };

    try {
      const { syncApi } = await import('./lib/api.js');
      const res = await syncApi.submitPitch(payload);
      if (!res || res.error) {
        throw new Error(res?.error || 'The server did not confirm your submission.');
      }

      const confirmedSubmission = {
        pitch_id: res.pitch_id || res.id || `SUB-${Date.now().toString().slice(-6)}`,
        brief_id: payload.brief_id,
        brief_title: brief.title,
        client: brief.client,
        track_id: payload.track_id,
        track_title: payload.track_title,
        artist: payload.artist,
        pitch_note: payload.pitch_note,
        status: res.status || 'SUBMITTED',
        submitted_at: res.submitted_at || new Date().toISOString(),
        ...res
      };

      setPitchResult(confirmedSubmission);
      setStep(4);

      if (typeof onPitchSubmitted === 'function') onPitchSubmitted(confirmedSubmission);
      if (typeof onPitchSuccess === 'function') onPitchSuccess(confirmedSubmission);
    } catch (err) {
      setSubmitError(err?.message || 'Submission failed. Your track was not sent. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const budgetNumber = Number(brief.budget_fee || 0);

  return (
    <div className="sync-wizard-backdrop" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="sync-wizard-card" data-testid="sync-brief-pitch-wizard">
        {/* Header */}
        <div className="sync-wizard-header">
          <div>
            <span className="sync-wizard-eyebrow">Submit a track</span>
            <h3 className="sync-wizard-title">
              <RiSendPlaneFill color="#22d3ee" /> {brief.title}
            </h3>
          </div>
          <button className="sync-wizard-close-btn" onClick={onClose} aria-label="Close wizard">
            <RiCloseLine size={20} />
          </button>
        </div>

        {/* 3-Step Progress */}
        {step <= 3 && (
          <div className="sync-wizard-stepper">
            {[
              { num: 1, label: '1. Brief details' },
              { num: 2, label: '2. Pick a track' },
              { num: 3, label: '3. Confirm & submit' }
            ].map((st, idx) => (
              <React.Fragment key={st.num}>
                {idx > 0 && <div className="sync-stepper-divider" />}
                <div className={`sync-stepper-step ${step === st.num ? 'active' : ''} ${step > st.num ? 'done' : ''}`}>
                  <div className="sync-step-num">
                    {step > st.num ? '✓' : st.num}
                  </div>
                  <span>{st.label}</span>
                </div>
              </React.Fragment>
            ))}
          </div>
        )}

        {/* Body */}
        <div className="sync-wizard-body">
          {/* STEP 1: BRIEF DETAILS */}
          {step === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ background: 'rgba(15, 23, 42, 0.7)', padding: '16px', borderRadius: '3px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <span style={{ fontSize: '12px', color: '#22d3ee', fontWeight: 700 }}>{brief.client || 'Music Supervisor'}</span>
                  {brief.deadline_date && (
                    <span style={{ fontSize: '12px', color: '#eab308', fontWeight: 700 }}>Deadline: {brief.deadline_date}</span>
                  )}
                </div>
                <h4 style={{ margin: '0 0 8px 0', fontSize: '17px', color: '#fff' }}>{brief.title}</h4>
                {brief.synopsis && (
                  <p style={{ margin: '0 0 12px 0', fontSize: '13px', color: '#cbd5e1', lineHeight: 1.5 }}>
                    {brief.synopsis}
                  </p>
                )}
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {budgetNumber > 0 && (
                    <span className="sync-badge-bpm">Budget: ${budgetNumber.toLocaleString()} USD</span>
                  )}
                  {(brief.required_genres || []).length > 0 && (
                    <span className="sync-badge-genre">{brief.required_genres.join(' / ')}</span>
                  )}
                  {brief.target_bpm && (
                    <span className="sync-badge-genre">Target {brief.target_bpm} BPM</span>
                  )}
                </div>
              </div>
              <p style={{ margin: 0, fontSize: '12.5px', color: '#94a3b8' }}>
                Standard briefs pay 90% to the artist (90/10 split). Guaranteed placement deals pay 52.5% after partner and platform fees.
              </p>
            </div>
          )}

          {/* STEP 2: PICK OR UPLOAD A TRACK */}
          {step === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="aff-modal-form-group">
                <label>Pick a track from your uploads</label>
                {availableTracks.length === 0 ? (
                  <div style={{ padding: '14px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '3px', fontSize: '13px', color: '#94a3b8' }}>
                    You don&apos;t have any uploaded tracks yet. Upload an audio file below to submit it.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '220px', overflowY: 'auto' }}>
                    {availableTracks.map((t) => {
                      const selected = selectedTrackId === t.id;
                      const goodFit = isGoodFit(t);
                      return (
                        <div
                          key={t.id}
                          onClick={() => {
                            setSelectedTrackId(t.id);
                            setUploadedFile(null);
                          }}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '10px 14px',
                            background: selected ? 'rgba(34, 211, 238, 0.12)' : 'rgba(255, 255, 255, 0.03)',
                            border: selected ? '1px solid #22d3ee' : '1px solid rgba(255, 255, 255, 0.08)',
                            borderRadius: '3px',
                            cursor: 'pointer'
                          }}
                        >
                          <img
                            src={getTrackCover(t)}
                            alt=""
                            style={{ width: '40px', height: '40px', borderRadius: '3px', objectFit: 'cover' }}
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = FALLBACK_VINYL_COVER;
                            }}
                          />
                          <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <strong style={{ fontSize: '13.5px', color: '#fff' }}>{t.title}</strong>
                              {goodFit && (
                                <span style={{ fontSize: '11px', color: '#10b981', background: 'rgba(16, 185, 129, 0.12)', padding: '2px 6px', borderRadius: '3px', fontWeight: 700 }}>
                                  Good fit
                                </span>
                              )}
                            </div>
                            <span style={{ fontSize: '11.5px', color: '#94a3b8' }}>
                              {t.artist}{t.genre ? ` · ${t.genre}` : ''}{t.bpm ? ` · ${t.bpm} BPM` : ''}
                            </span>
                          </div>
                          {selected && (
                            <span style={{ color: '#22d3ee', fontSize: '12px', fontWeight: 800 }}>Selected ✓</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '14px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#cbd5e1', marginBottom: '8px' }}>
                  Or upload a new track (WAV, AIFF, or MP3)
                </label>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                  <label style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '8px 14px',
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.14)',
                    borderRadius: '3px',
                    color: '#fff',
                    fontSize: '13px',
                    cursor: 'pointer'
                  }}>
                    <RiUpload2Line /> Choose audio file
                    <input type="file" accept="audio/*" onChange={handleFileChange} style={{ display: 'none' }} />
                  </label>
                  {uploadedFile && (
                    <span style={{ fontSize: '12.5px', color: '#10b981', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      <RiMusicFill /> {uploadedFile.name}
                    </span>
                  )}
                </div>
                {uploadedFile && (
                  <input
                    type="text"
                    className="aff-modal-input"
                    style={{ marginTop: '10px' }}
                    placeholder="Track title"
                    value={uploadedTitle}
                    onChange={(e) => setUploadedTitle(e.target.value)}
                  />
                )}
              </div>
            </div>
          )}

          {/* STEP 3: CONFIRM & SUBMIT */}
          {step === 3 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ background: 'rgba(15, 23, 42, 0.7)', padding: '12px 14px', borderRadius: '3px', border: '1px solid rgba(255, 255, 255, 0.08)', fontSize: '13px', color: '#cbd5e1' }}>
                Submitting: <strong style={{ color: '#fff' }}>{activeTrack?.title}</strong>
              </div>

              <label style={{ fontSize: '13px', color: '#cbd5e1', cursor: 'pointer', display: 'flex', alignItems: 'flex-start', gap: '10px', background: 'rgba(15, 23, 42, 0.7)', padding: '14px', borderRadius: '3px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                <input
                  type="checkbox"
                  checked={ownershipConfirmed}
                  onChange={(e) => setOwnershipConfirmed(e.target.checked)}
                  style={{ marginTop: '2px' }}
                />
                <span>
                  <strong>I confirm I own this track</strong> (or have permission from everyone who owns the song) and it is ready to license.
                </span>
              </label>

              <div className="aff-modal-form-group">
                <label>Optional note to supervisor</label>
                <textarea
                  rows={3}
                  value={pitchNote}
                  onChange={(e) => setPitchNote(e.target.value)}
                  placeholder="Add any helpful context (for example, instrumental version available)..."
                  className="aff-modal-input"
                  style={{ resize: 'none', height: '80px' }}
                />
              </div>

              {submitError && (
                <div style={{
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
          {step === 4 && pitchResult && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="aff-success-inner-card">
                <RiCheckboxCircleFill size={52} color="#10b981" />
                <h4 style={{ margin: '10px 0 4px', fontSize: '22px' }}>Sent to supervisor</h4>
                <p>
                  &ldquo;{pitchResult.track_title}&rdquo; was sent for <strong>{brief.title}</strong>. Reference ID: <strong>{pitchResult.pitch_id}</strong>.
                </p>
                <div className="aff-action-notice-box" style={{ width: '100%', marginTop: '10px' }}>
                  <RiShieldCheckFill size={20} color="#22d3ee" />
                  <span>
                    We&apos;ll notify you if the supervisor shortlists or approves your track.
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="sync-wizard-footer">
          {step > 1 && step < 4 ? (
            <button type="button" className="aff-btn-secondary" onClick={() => setStep((s) => s - 1)}>
              <RiArrowLeftLine /> Back
            </button>
          ) : (
            <div />
          )}

          {step < 3 && (
            <button
              type="button"
              className="aff-btn-submit-primary"
              disabled={step === 2 && !hasTrackSelected}
              onClick={() => setStep((s) => s + 1)}
            >
              Continue <RiArrowRightLine />
            </button>
          )}

          {step === 3 && (
            <button
              type="button"
              className="aff-btn-submit-primary"
              onClick={handleSubmitPitch}
              disabled={submitting || !ownershipConfirmed || !hasTrackSelected}
              style={{ background: '#10b981', color: '#fff' }}
            >
              <RiSendPlaneFill /> {submitting ? 'Sending...' : (isLoggedIn ? 'Submit' : 'Sign up & submit')}
            </button>
          )}

          {step === 4 && (
            <button type="button" className="aff-btn-submit-primary" onClick={onClose}>
              Done
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
