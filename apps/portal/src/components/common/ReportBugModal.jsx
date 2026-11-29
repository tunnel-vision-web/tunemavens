import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  RiBugLine,
  RiCloseLine,
  RiSendPlane2Fill,
  RiSparklingLine,
  RiShieldCheckFill,
  RiAlertFill,
  RiCheckboxCircleFill,
  RiTimeLine,
  RiRefreshLine,
  RiMailCheckLine,
  RiArrowRightUpLine
} from 'react-icons/ri';
import { bugsApi } from '../../lib/api.js';

const SEVERITY_OPTIONS = [
  { id: 'low', label: 'Low · Minor UI / Copy', color: '#22d3ee' },
  { id: 'medium', label: 'Medium · Feature Glitch', color: '#f59e0b' },
  { id: 'high', label: 'High · Blocked Workflow', color: '#fb7185' },
  { id: 'critical', label: 'Critical · Data / Payment / Crash', color: '#ef4444' },
];

const STATUS_BADGE_MAP = {
  maven_resolved: { label: 'Maven AI Resolved', color: '#10b981' },
  escalated_to_admin: { label: 'Escalated to Admin', color: '#f59e0b' },
  investigating: { label: 'Admin Investigating', color: '#22d3ee' },
  resolved: { label: 'Resolved by Admin', color: '#10b981' },
  closed: { label: 'Closed', color: '#94a3b8' },
  open: { label: 'Open', color: '#fb7185' },
};

function executeMavenAutoActions(autoActions = []) {
  if (!Array.isArray(autoActions) || typeof window === 'undefined') return [];
  const executed = [];
  for (const act of autoActions) {
    if (act?.action === 'refresh_session_sync') {
      try {
        const keysToKeep = new Set(['tunemavens_token', 'token', 'tunemavens_admin_verified', 'tunemavens_session_user']);
        Object.keys(localStorage).forEach((k) => {
          if (k.startsWith('tm_cache_') || k.startsWith('cms_cache_')) {
            if (!keysToKeep.has(k)) localStorage.removeItem(k);
          }
        });
        window.dispatchEvent(new CustomEvent('tunemavens:session-sync'));
        executed.push(act.label || 'Session & UI cache synced');
      } catch (_) {}
    } else if (act?.action === 'reset_audio_engine') {
      try {
        window.dispatchEvent(new CustomEvent('tunemavens:reset-audio'));
        executed.push(act.label || 'Audio playback queue reset');
      } catch (_) {}
    } else if (act?.action === 'sync_user_profile') {
      try {
        window.dispatchEvent(new CustomEvent('tunemavens:sync-credits'));
        executed.push(act.label || 'Credits & profile synced');
      } catch (_) {}
    }
  }
  return executed;
}

export default function ReportBugModal({
  isOpen,
  onClose,
  appName = 'TuneMavens Portal',
  activeContext = 'general',
  sessionUser = null,
  prefill = null,
}) {
  const overlayRef = useRef(null);
  const [modalTab, setModalTab] = useState('report'); // 'report' | 'my-reports'
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedResult, setSubmittedResult] = useState(null);
  const [executedActions, setExecutedActions] = useState([]);
  const [escalating, setEscalating] = useState(false);

  // My reports state
  const [myBugs, setMyBugs] = useState([]);
  const [loadingMine, setLoadingMine] = useState(false);
  const [selectedBug, setSelectedBug] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [sendingReply, setSendingReply] = useState(false);

  const [form, setForm] = useState({
    title: '',
    context_tab: activeContext || 'general',
    component: '',
    severity: 'medium',
    user_input: '',
    expected_output: '',
    actual_output: '',
    steps_to_reproduce: '',
    reporter_name: sessionUser?.name || '',
    reporter_email: sessionUser?.email || '',
    force_escalate: false,
  });

  // Sync prefill & context whenever modal opens
  useEffect(() => {
    if (!isOpen) return;
    setSubmitError('');
    setSubmittedResult(null);
    setExecutedActions([]);
    setModalTab(prefill?.initialTab || 'report');
    setForm((prev) => ({
      ...prev,
      title: prefill?.title || '',
      context_tab: prefill?.context || activeContext || prev.context_tab || 'general',
      component: prefill?.component || '',
      severity: prefill?.severity || 'medium',
      user_input: prefill?.userInput || '',
      expected_output: prefill?.expectedOutput || '',
      actual_output: prefill?.actualOutput || '',
      steps_to_reproduce: prefill?.steps || '',
      reporter_name: sessionUser?.name || prev.reporter_name || '',
      reporter_email: sessionUser?.email || prev.reporter_email || '',
      force_escalate: false,
    }));
  }, [isOpen, activeContext, sessionUser, prefill]);

  // Esc key handler
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const loadMyReports = async () => {
    setLoadingMine(true);
    try {
      const res = await bugsApi.listMine(form.reporter_email || sessionUser?.email);
      setMyBugs(res?.bugs || []);
    } catch (_) {
      setMyBugs([]);
    } finally {
      setLoadingMine(false);
    }
  };

  useEffect(() => {
    if (isOpen && modalTab === 'my-reports') {
      loadMyReports();
    }
  }, [isOpen, modalTab]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    if (!form.title.trim() || !form.user_input.trim() || !form.expected_output.trim() || !form.actual_output.trim()) {
      setSubmitError('Please fill in the summary, your input, the expected output, and the actual output.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        app_name: appName,
        page_url: typeof window !== 'undefined' ? window.location.href : '',
        browser_info: typeof navigator !== 'undefined'
          ? {
              userAgent: navigator.userAgent,
              language: navigator.language,
              viewport: `${window.innerWidth}x${window.innerHeight}`,
            }
          : {},
      };
      const res = await bugsApi.report(payload);
      const bug = res?.bug;
      const triage = res?.maven_triage || bug?.maven_triage;
      const ran = executeMavenAutoActions(triage?.auto_actions || []);
      setExecutedActions(ran);
      setSubmittedResult({ bug, triage });
    } catch (err) {
      setSubmitError(err?.message || 'Unable to submit bug report. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEscalate = async (bugId) => {
    if (!bugId) return;
    setEscalating(true);
    try {
      const res = await bugsApi.escalate(bugId, 'User confirmed issue persists after Maven auto-triage.');
      if (res?.bug) {
        if (submittedResult?.bug?.id === bugId) {
          setSubmittedResult((prev) => ({ ...prev, bug: res.bug }));
        }
        if (selectedBug?.id === bugId) {
          setSelectedBug(res.bug);
        }
        setMyBugs((prev) => prev.map((b) => (b.id === bugId ? res.bug : b)));
      }
    } catch (_) {
      // handled silently
    } finally {
      setEscalating(false);
    }
  };

  const handleSendReply = async (bugId) => {
    if (!replyText.trim() || !bugId) return;
    setSendingReply(true);
    try {
      const res = await bugsApi.reply(bugId, replyText.trim(), 'user');
      if (res?.bug) {
        setSelectedBug(res.bug);
        setMyBugs((prev) => prev.map((b) => (b.id === bugId ? res.bug : b)));
        setReplyText('');
      }
    } catch (_) {
    } finally {
      setSendingReply(false);
    }
  };

  return createPortal(
    <div
      ref={overlayRef}
      className="bug-report-overlay"
      onClick={(e) => {
        if (e.target === overlayRef.current) onClose?.();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Report a Bug"
      data-testid="bug-report-modal-overlay"
    >
      <div className="bug-report-dialog" onClick={(e) => e.stopPropagation()} data-testid="bug-report-modal">
        {/* Header */}
        <div className="bug-report-header">
          <div className="bug-report-header-left">
            <div className="bug-report-icon-badge">
              <RiBugLine size={20} />
            </div>
            <div>
              <div className="bug-report-title">Report a Bug · Maven &amp; Admin Desk</div>
              <div className="bug-report-subtitle">
                {appName} · Context: <strong>{form.context_tab}</strong>
                {form.component ? ` · ${form.component}` : ''}
              </div>
            </div>
          </div>

          <div className="bug-report-header-actions">
            <div className="bug-report-tabs">
              <button
                type="button"
                className={`bug-tab-btn ${modalTab === 'report' ? 'active' : ''}`}
                onClick={() => setModalTab('report')}
              >
                New Report
              </button>
              <button
                type="button"
                className={`bug-tab-btn ${modalTab === 'my-reports' ? 'active' : ''}`}
                onClick={() => setModalTab('my-reports')}
              >
                My Reports
              </button>
            </div>
            <button
              type="button"
              className="bug-close-btn"
              onClick={onClose}
              aria-label="Close bug report modal"
              data-testid="bug-report-close-btn"
            >
              <RiCloseLine size={20} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="bug-report-body">
          {modalTab === 'report' && !submittedResult && (
            <form onSubmit={handleSubmit} className="bug-report-form">
              <div className="bug-form-banner">
                <RiSparklingLine size={16} style={{ color: '#22d3ee', flexShrink: 0 }} />
                <span>
                  <strong>Maven AI Triage + Admin Escalation:</strong> Maven will automatically diagnose and fix
                  session, cache, audio, or sync issues where possible, or immediately escalate to Admin with full email &amp; Vault logging.
                </span>
              </div>

              {submitError && (
                <div className="bug-form-error" role="alert">
                  <RiAlertFill size={16} />
                  <span>{submitError}</span>
                </div>
              )}

              <div className="bug-form-grid-2">
                <div className="bug-field">
                  <label>Bug Summary / Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Split Cascade preview shows 0% after saving"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    data-testid="bug-input-title"
                  />
                </div>
                <div className="bug-field">
                  <label>Severity</label>
                  <select
                    value={form.severity}
                    onChange={(e) => setForm({ ...form, severity: e.target.value })}
                    data-testid="bug-input-severity"
                  >
                    {SEVERITY_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>{opt.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="bug-form-grid-2">
                <div className="bug-field">
                  <label>App / Feature Area</label>
                  <input
                    type="text"
                    value={form.context_tab}
                    onChange={(e) => setForm({ ...form, context_tab: e.target.value })}
                    placeholder="e.g., catalog, distro, sync, wallet"
                  />
                </div>
                <div className="bug-field">
                  <label>Contact Email (for status &amp; resolution updates)</label>
                  <input
                    type="email"
                    value={form.reporter_email}
                    onChange={(e) => setForm({ ...form, reporter_email: e.target.value })}
                    placeholder="you@domain.com"
                    data-testid="bug-input-email"
                  />
                </div>
              </div>

              <div className="bug-field">
                <label>What You Entered / Action Taken (User Input) *</label>
                <textarea
                  rows={2}
                  required
                  placeholder="Describe the exact input, values, or button click you performed..."
                  value={form.user_input}
                  onChange={(e) => setForm({ ...form, user_input: e.target.value })}
                  data-testid="bug-input-user-input"
                />
              </div>

              <div className="bug-form-grid-2">
                <div className="bug-field">
                  <label>Expected Output *</label>
                  <textarea
                    rows={3}
                    required
                    placeholder="What should have happened?"
                    value={form.expected_output}
                    onChange={(e) => setForm({ ...form, expected_output: e.target.value })}
                    data-testid="bug-input-expected"
                  />
                </div>
                <div className="bug-field">
                  <label>Actual Output / Error Observed *</label>
                  <textarea
                    rows={3}
                    required
                    placeholder="What actually happened or what error appeared?"
                    value={form.actual_output}
                    onChange={(e) => setForm({ ...form, actual_output: e.target.value })}
                    data-testid="bug-input-actual"
                  />
                </div>
              </div>

              <div className="bug-field">
                <label>Additional Steps to Reproduce (Optional)</label>
                <input
                  type="text"
                  placeholder="1. Opened panel... 2. Clicked save..."
                  value={form.steps_to_reproduce}
                  onChange={(e) => setForm({ ...form, steps_to_reproduce: e.target.value })}
                />
              </div>

              <label className="bug-checkbox-row">
                <input
                  type="checkbox"
                  checked={form.force_escalate}
                  onChange={(e) => setForm({ ...form, force_escalate: e.target.checked })}
                />
                <span>Escalate directly to Admin Engineering Desk (skip Maven auto-resolution)</span>
              </label>

              <div className="bug-form-footer">
                <button type="button" className="bug-btn-secondary" onClick={onClose}>
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bug-btn-primary"
                  disabled={submitting}
                  data-testid="bug-submit-btn"
                >
                  <RiSendPlane2Fill size={15} />
                  <span>{submitting ? 'Logging & Running Maven Triage...' : 'Submit Bug Report'}</span>
                </button>
              </div>
            </form>
          )}

          {modalTab === 'report' && submittedResult && (
            <div className="bug-result-card" data-testid="bug-report-result">
              <div className="bug-result-top">
                <div className="bug-result-id-row">
                  <span className="bug-id-pill">{submittedResult.bug.id}</span>
                  <span
                    className="bug-status-pill"
                    style={{
                      color: STATUS_BADGE_MAP[submittedResult.bug.status]?.color || '#22d3ee',
                      borderColor: `${STATUS_BADGE_MAP[submittedResult.bug.status]?.color || '#22d3ee'}55`,
                    }}
                  >
                    {submittedResult.bug.status === 'maven_resolved' ? (
                      <RiCheckboxCircleFill size={14} />
                    ) : (
                      <RiTimeLine size={14} />
                    )}
                    {STATUS_BADGE_MAP[submittedResult.bug.status]?.label || submittedResult.bug.status}
                  </span>
                </div>
                <h3>{submittedResult.bug.title}</h3>
              </div>

              <div className="bug-triage-box">
                <div className="bug-triage-header">
                  <RiSparklingLine size={16} style={{ color: '#c084fc' }} />
                  <span>
                    Maven AI Triage · {submittedResult.triage?.category || 'Diagnostic Summary'}
                    {submittedResult.triage?.confidence ? ` (${submittedResult.triage.confidence}% confidence)` : ''}
                  </span>
                </div>
                <p>{submittedResult.triage?.diagnosis}</p>
                {Array.isArray(submittedResult.triage?.resolution_steps) && (
                  <ul>
                    {submittedResult.triage.resolution_steps.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ul>
                )}
                {executedActions.length > 0 && (
                  <div className="bug-auto-actions-ran">
                    <RiShieldCheckFill size={15} style={{ color: '#10b981' }} />
                    <span>Maven executed: {executedActions.join(' · ')}</span>
                  </div>
                )}
              </div>

              <div className="bug-comms-receipt">
                <RiMailCheckLine size={16} style={{ color: '#22d3ee' }} />
                <span>
                  Communication protocol logged in <strong>Communications Vault</strong>
                  {submittedResult.bug.reporter_email ? ` & confirmation dispatched to ${submittedResult.bug.reporter_email}` : ''}.
                </span>
              </div>

              <div className="bug-form-footer">
                {submittedResult.bug.status === 'maven_resolved' && (
                  <button
                    type="button"
                    className="bug-btn-warn"
                    disabled={escalating}
                    onClick={() => handleEscalate(submittedResult.bug.id)}
                    data-testid="bug-escalate-btn"
                  >
                    <RiArrowRightUpLine size={15} />
                    <span>{escalating ? 'Escalating...' : 'Still Broken? Escalate to Admin'}</span>
                  </button>
                )}
                <button
                  type="button"
                  className="bug-btn-secondary"
                  onClick={() => {
                    setSubmittedResult(null);
                    setModalTab('my-reports');
                  }}
                >
                  View in My Reports
                </button>
                <button type="button" className="bug-btn-primary" onClick={onClose}>
                  Done
                </button>
              </div>
            </div>
          )}

          {modalTab === 'my-reports' && (
            <div className="bug-my-reports">
              <div className="bug-my-toolbar">
                <span>Your logged bug reports &amp; live Admin / Maven responses</span>
                <button type="button" className="bug-btn-secondary" onClick={loadMyReports} disabled={loadingMine}>
                  <RiRefreshLine size={14} />
                  <span>{loadingMine ? 'Refreshing...' : 'Refresh'}</span>
                </button>
              </div>

              {loadingMine ? (
                <div className="bug-empty-state">Loading your bug reports...</div>
              ) : myBugs.length === 0 ? (
                <div className="bug-empty-state">
                  No bug reports found for this account yet.
                </div>
              ) : (
                <div className="bug-my-split">
                  <div className="bug-my-list">
                    {myBugs.map((b) => {
                      const st = STATUS_BADGE_MAP[b.status] || { label: b.status, color: '#94a3b8' };
                      return (
                        <button
                          key={b.id}
                          type="button"
                          className={`bug-my-item ${selectedBug?.id === b.id ? 'active' : ''}`}
                          onClick={() => setSelectedBug(b)}
                        >
                          <div className="bug-my-item-top">
                            <span className="bug-id-pill">{b.id}</span>
                            <span style={{ color: st.color, fontSize: 11, fontWeight: 700 }}>{st.label}</span>
                          </div>
                          <div className="bug-my-item-title">{b.title}</div>
                          <div className="bug-my-item-meta">
                            {b.app_name} · {b.context_tab} · {b.severity?.toUpperCase()}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="bug-my-detail">
                    {!selectedBug ? (
                      <div className="bug-empty-state">Select a bug report to view the thread &amp; reply.</div>
                    ) : (
                      <>
                        <div className="bug-detail-head">
                          <div>
                            <strong>{selectedBug.title}</strong>
                            <div style={{ fontSize: 12, color: '#94a3b8' }}>
                              {selectedBug.id} · Assigned: {selectedBug.assigned_to || 'Maven / Admin'}
                            </div>
                          </div>
                          {selectedBug.status === 'maven_resolved' && (
                            <button
                              type="button"
                              className="bug-btn-warn"
                              onClick={() => handleEscalate(selectedBug.id)}
                              disabled={escalating}
                            >
                              Escalate to Admin
                            </button>
                          )}
                        </div>

                        <div className="bug-thread-list">
                          {(selectedBug.thread || []).map((msg) => (
                            <div key={msg.id} className={`bug-thread-msg sender-${msg.sender}`}>
                              <div className="bug-thread-sender">
                                <strong>{msg.sender_name || msg.sender}</strong>
                                <span>{msg.timestamp ? new Date(msg.timestamp).toLocaleString() : ''}</span>
                              </div>
                              <div className="bug-thread-text">{msg.message}</div>
                            </div>
                          ))}
                        </div>

                        <div className="bug-reply-box">
                          <input
                            type="text"
                            placeholder="Send a follow-up message to Maven / Admin..."
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleSendReply(selectedBug.id);
                            }}
                          />
                          <button
                            type="button"
                            className="bug-btn-primary"
                            disabled={!replyText.trim() || sendingReply}
                            onClick={() => handleSendReply(selectedBug.id)}
                          >
                            Send
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
