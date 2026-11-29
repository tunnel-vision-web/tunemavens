import React, { useState, useEffect, useCallback } from 'react';
import {
  Bug,
  Search,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Send,
  MailCheck,
  Clock,
  X,
  Coins,
} from 'lucide-react';
import { bugsApi } from '../lib/api.js';
import ExpandableTableWrap from './common/ExpandableTableModal.jsx';

const STATUS_META = {
  escalated_to_admin: { label: 'Escalated to Admin', color: '#f59e0b' },
  open: { label: 'Open', color: '#fb7185' },
  investigating: { label: 'Investigating', color: '#22d3ee' },
  maven_resolved: { label: 'Maven Resolved', color: '#10b981' },
  resolved: { label: 'Resolved', color: '#10b981' },
  closed: { label: 'Closed', color: '#94a3b8' },
};

const SEVERITY_META = {
  critical: { label: 'CRITICAL', color: '#ef4444' },
  high: { label: 'HIGH', color: '#fb7185' },
  medium: { label: 'MEDIUM', color: '#f59e0b' },
  low: { label: 'LOW', color: '#22d3ee' },
};

function Pill({ color, children }) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding: '2px 8px',
        borderRadius: 4,
        fontSize: 11,
        fontWeight: 700,
        background: `${color}20`,
        color,
        border: `1px solid ${color}44`,
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </span>
  );
}

export default function AdminBugReportsPanel({ addToast }) {
  const [bugs, setBugs] = useState([]);
  const [stats, setStats] = useState({ total: 0, escalated: 0, maven_resolved: 0, resolved: 0, critical_open: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [selectedBug, setSelectedBug] = useState(null);

  // Admin action states
  const [replyMessage, setReplyMessage] = useState('');
  const [sendingReply, setSendingReply] = useState(false);
  const [newStatus, setNewStatus] = useState('investigating');
  const [resolutionNote, setResolutionNote] = useState('');
  const [grantCredits, setGrantCredits] = useState(0);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const loadBugs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await bugsApi.adminList({
        status: statusFilter,
        severity: severityFilter,
        q: search.trim() || undefined,
      });
      setBugs(res?.bugs || []);
      if (res?.stats) setStats(res.stats);
    } catch (err) {
      addToast?.('error', 'Bug Desk Error', err?.message || 'Failed to load bug reports');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, severityFilter, search, addToast]);

  useEffect(() => {
    loadBugs();
  }, [loadBugs]);

  const handleSelectBug = (bug) => {
    setSelectedBug(bug);
    setNewStatus(bug.status === 'maven_resolved' ? 'resolved' : bug.status || 'investigating');
    setResolutionNote(bug.resolution_note || '');
    setGrantCredits(0);
    setReplyMessage('');
  };

  const handleSendReply = async (e) => {
    e?.preventDefault();
    if (!selectedBug || !replyMessage.trim()) return;
    setSendingReply(true);
    try {
      const res = await bugsApi.reply(selectedBug.id, replyMessage.trim(), 'admin');
      if (res?.bug) {
        setSelectedBug(res.bug);
        setBugs((prev) => prev.map((b) => (b.id === res.bug.id ? res.bug : b)));
        setReplyMessage('');
        addToast?.('success', 'Communication Dispatched', `Reply logged & emailed for ${res.bug.id}`);
      }
    } catch (err) {
      addToast?.('error', 'Reply Failed', err?.message || 'Unable to send reply');
    } finally {
      setSendingReply(false);
    }
  };

  const handleUpdateStatus = async (e) => {
    e?.preventDefault();
    if (!selectedBug) return;
    setUpdatingStatus(true);
    try {
      const res = await bugsApi.adminUpdateStatus(selectedBug.id, {
        status: newStatus,
        resolution_note: resolutionNote,
        grant_credits: Number(grantCredits) || 0,
      });
      if (res?.bug) {
        setSelectedBug(res.bug);
        setBugs((prev) => prev.map((b) => (b.id === res.bug.id ? res.bug : b)));
        addToast?.('success', 'Bug Updated', `${res.bug.id} marked as ${newStatus.replace('_', ' ')} with user notification.`);
        loadBugs();
      }
    } catch (err) {
      addToast?.('error', 'Update Failed', err?.message || 'Failed to update bug status');
    } finally {
      setUpdatingStatus(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }} data-testid="admin-bug-reports-panel">
      {/* KPI Stat Cards */}
      <div className="admin-stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
        <div className="admin-stat-card">
          <div className="admin-stat-icon" style={{ background: '#22d3ee22', color: '#22d3ee' }}>
            <Bug size={20} />
          </div>
          <div>
            <div className="admin-stat-label">Total Bug Reports</div>
            <div className="admin-stat-val">{stats.total}</div>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon" style={{ background: '#f59e0b22', color: '#f59e0b' }}>
            <AlertTriangle size={20} />
          </div>
          <div>
            <div className="admin-stat-label">Admin Queue</div>
            <div className="admin-stat-val">{stats.escalated}</div>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon" style={{ background: '#c084fc22', color: '#c084fc' }}>
            <Sparkles size={20} />
          </div>
          <div>
            <div className="admin-stat-label">Maven Auto-Resolved</div>
            <div className="admin-stat-val">{stats.maven_resolved}</div>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon" style={{ background: '#10b98122', color: '#10b981' }}>
            <CheckCircle2 size={20} />
          </div>
          <div>
            <div className="admin-stat-label">Admin Resolved</div>
            <div className="admin-stat-val">{stats.resolved}</div>
          </div>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div
        className="admin-card"
        style={{
          padding: 14,
          display: 'flex',
          flexWrap: 'wrap',
          gap: 10,
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, flex: '1 1 320px', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: '1 1 220px', minWidth: 180 }}>
            <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
            <input
              type="text"
              placeholder="Search Bug ID, title, reporter, app..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: '100%',
                boxSizing: 'border-box',
                padding: '8px 10px 8px 32px',
                borderRadius: 6,
                border: '1px solid rgba(148,163,184,0.25)',
                background: 'rgba(15,23,42,0.8)',
                color: '#f8fafc',
                fontSize: 13,
              }}
              data-testid="admin-bugs-search"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{
              padding: '8px 10px',
              borderRadius: 6,
              border: '1px solid rgba(148,163,184,0.25)',
              background: 'rgba(15,23,42,0.8)',
              color: '#f8fafc',
              fontSize: 13,
            }}
            data-testid="admin-bugs-status-filter"
          >
            <option value="all">All Statuses</option>
            <option value="escalated_to_admin">Escalated to Admin</option>
            <option value="investigating">Investigating</option>
            <option value="maven_resolved">Maven Resolved</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>

          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            style={{
              padding: '8px 10px',
              borderRadius: 6,
              border: '1px solid rgba(148,163,184,0.25)',
              background: 'rgba(15,23,42,0.8)',
              color: '#f8fafc',
              fontSize: 13,
            }}
          >
            <option value="all">All Severities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>

        <button
          type="button"
          className="admin-btn-secondary"
          onClick={loadBugs}
          disabled={loading}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 12px', borderRadius: 6, cursor: 'pointer' }}
        >
          <RefreshCw size={14} />
          <span>{loading ? 'Refreshing...' : 'Refresh'}</span>
        </button>
      </div>

      {/* Main Responsive Split: Table + Detail Inspector */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: selectedBug ? 'repeat(auto-fit, minmax(340px, 1fr))' : '1fr',
          gap: 16,
          alignItems: 'start',
        }}
      >
        <div className="admin-card" style={{ padding: 0, overflow: 'hidden' }}>
          <ExpandableTableWrap title="Platform Bug Reports">
            <table className="admin-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th>Bug ID</th>
                  <th>Title &amp; App</th>
                  <th>Reporter</th>
                  <th>Severity</th>
                  <th>Status</th>
                  <th>Updated</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: 28, color: '#94a3b8' }}>
                      Loading bug reports...
                    </td>
                  </tr>
                ) : bugs.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: 28, color: '#94a3b8' }}>
                      No bug reports match the current filters.
                    </td>
                  </tr>
                ) : (
                  bugs.map((bug) => {
                    const st = STATUS_META[bug.status] || { label: bug.status, color: '#94a3b8' };
                    const sev = SEVERITY_META[bug.severity] || { label: bug.severity, color: '#94a3b8' };
                    const isSelected = selectedBug?.id === bug.id;
                    return (
                      <tr
                        key={bug.id}
                        onClick={() => handleSelectBug(bug)}
                        style={{
                          cursor: 'pointer',
                          background: isSelected ? 'rgba(34, 211, 238, 0.08)' : undefined,
                        }}
                        data-testid={`admin-bug-row-${bug.id}`}
                      >
                        <td style={{ fontFamily: 'monospace', fontSize: 12, color: '#22d3ee', fontWeight: 700 }}>
                          {bug.id}
                        </td>
                        <td>
                          <div style={{ fontWeight: 600, color: '#f8fafc', fontSize: 13 }}>{bug.title}</div>
                          <div style={{ fontSize: 11.5, color: '#94a3b8' }}>
                            {bug.app_name} · {bug.context_tab}
                          </div>
                        </td>
                        <td>
                          <div style={{ fontSize: 12.5, color: '#e2e8f0' }}>{bug.reporter_name}</div>
                          <div style={{ fontSize: 11, color: '#94a3b8' }}>{bug.reporter_email || 'Guest'}</div>
                        </td>
                        <td>
                          <Pill color={sev.color}>{sev.label}</Pill>
                        </td>
                        <td>
                          <Pill color={st.color}>{st.label}</Pill>
                        </td>
                        <td style={{ fontSize: 11.5, color: '#94a3b8', whiteSpace: 'nowrap' }}>
                          {bug.updated_at ? new Date(bug.updated_at).toLocaleString() : '—'}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </ExpandableTableWrap>
        </div>

        {/* Selected Bug Inspector & Communication Desk */}
        {selectedBug && (
          <div className="admin-card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 14 }} data-testid="admin-bug-inspector">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                  <span style={{ fontFamily: 'monospace', fontSize: 12, color: '#22d3ee', fontWeight: 700 }}>{selectedBug.id}</span>
                  <Pill color={(SEVERITY_META[selectedBug.severity] || {}).color || '#94a3b8'}>
                    {(selectedBug.severity || 'medium').toUpperCase()}
                  </Pill>
                  <Pill color={(STATUS_META[selectedBug.status] || {}).color || '#94a3b8'}>
                    {(STATUS_META[selectedBug.status] || {}).label || selectedBug.status}
                  </Pill>
                </div>
                <h3 style={{ margin: 0, fontSize: 16, color: '#f8fafc' }}>{selectedBug.title}</h3>
                <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 2 }}>
                  {selectedBug.app_name} · {selectedBug.context_tab}
                  {selectedBug.component ? ` · ${selectedBug.component}` : ''} · Reporter: {selectedBug.reporter_name} ({selectedBug.reporter_email || 'Guest'})
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBug(null)}
                style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 4 }}
                aria-label="Close inspector"
              >
                <X size={18} />
              </button>
            </div>

            {/* Input vs Expected vs Actual */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
              <div style={{ padding: 10, borderRadius: 8, background: 'rgba(15,23,42,0.75)', border: '1px solid rgba(148,163,184,0.16)' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', marginBottom: 4 }}>USER INPUT</div>
                <div style={{ fontSize: 12.5, color: '#e2e8f0', whiteSpace: 'pre-wrap' }}>{selectedBug.user_input}</div>
              </div>
              <div style={{ padding: 10, borderRadius: 8, background: 'rgba(16,185,129,0.07)', border: '1px solid rgba(16,185,129,0.25)' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#6ee7b7', marginBottom: 4 }}>EXPECTED OUTPUT</div>
                <div style={{ fontSize: 12.5, color: '#e2e8f0', whiteSpace: 'pre-wrap' }}>{selectedBug.expected_output}</div>
              </div>
              <div style={{ padding: 10, borderRadius: 8, background: 'rgba(244,63,94,0.08)', border: '1px solid rgba(244,63,94,0.28)' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#fda4af', marginBottom: 4 }}>ACTUAL OUTPUT</div>
                <div style={{ fontSize: 12.5, color: '#e2e8f0', whiteSpace: 'pre-wrap' }}>{selectedBug.actual_output}</div>
              </div>
            </div>

            {/* Maven AI Triage */}
            {selectedBug.maven_triage && (
              <div style={{ padding: 12, borderRadius: 8, background: 'rgba(192,132,252,0.08)', border: '1px solid rgba(192,132,252,0.3)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700, color: '#e9d5ff', marginBottom: 4 }}>
                  <Sparkles size={14} />
                  <span>Maven AI Triage · {selectedBug.maven_triage.category} ({selectedBug.maven_triage.confidence}%)</span>
                </div>
                <div style={{ fontSize: 12.5, color: '#cbd5e1' }}>{selectedBug.maven_triage.diagnosis}</div>
              </div>
            )}

            {/* Communication Protocol Thread */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: '#cbd5e1' }}>Communication Thread</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#22d3ee' }}>
                  <MailCheck size={13} /> Logged to Communications Vault
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 200, overflowY: 'auto', marginBottom: 10 }}>
                {(selectedBug.thread || []).map((msg) => (
                  <div
                    key={msg.id}
                    style={{
                      padding: '8px 10px',
                      borderRadius: 8,
                      background: 'rgba(15,23,42,0.85)',
                      border: `1px solid ${
                        msg.sender === 'admin'
                          ? 'rgba(16,185,129,0.35)'
                          : msg.sender === 'maven'
                          ? 'rgba(192,132,252,0.35)'
                          : 'rgba(148,163,184,0.18)'
                      }`,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#94a3b8', marginBottom: 3 }}>
                      <strong>{msg.sender_name || msg.sender}</strong>
                      <span>{msg.timestamp ? new Date(msg.timestamp).toLocaleString() : ''}</span>
                    </div>
                    <div style={{ fontSize: 12.5, color: '#e2e8f0', whiteSpace: 'pre-wrap' }}>{msg.message}</div>
                  </div>
                ))}
              </div>

              <form onSubmit={handleSendReply} style={{ display: 'flex', gap: 8 }}>
                <input
                  type="text"
                  placeholder="Reply to user (sends email + logs to Communications Vault)..."
                  value={replyMessage}
                  onChange={(e) => setReplyMessage(e.target.value)}
                  style={{
                    flex: 1,
                    padding: '8px 10px',
                    borderRadius: 6,
                    border: '1px solid rgba(148,163,184,0.25)',
                    background: 'rgba(15,23,42,0.85)',
                    color: '#f8fafc',
                    fontSize: 12.5,
                  }}
                />
                <button
                  type="submit"
                  disabled={!replyMessage.trim() || sendingReply}
                  className="bug-btn-primary"
                  style={{ padding: '8px 12px', borderRadius: 6 }}
                >
                  <Send size={13} />
                  <span>{sendingReply ? 'Sending...' : 'Send'}</span>
                </button>
              </form>
            </div>

            {/* Admin Resolution Controls */}
            <form
              onSubmit={handleUpdateStatus}
              style={{
                paddingTop: 12,
                borderTop: '1px solid rgba(148,163,184,0.16)',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div style={{ fontSize: 12, fontWeight: 700, color: '#cbd5e1' }}>Admin Resolution &amp; Protocol Dispatch</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 11, color: '#94a3b8', marginBottom: 4 }}>Status</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 10px',
                      borderRadius: 6,
                      border: '1px solid rgba(148,163,184,0.25)',
                      background: 'rgba(15,23,42,0.85)',
                      color: '#f8fafc',
                      fontSize: 12.5,
                    }}
                  >
                    <option value="escalated_to_admin">Escalated to Admin</option>
                    <option value="investigating">Investigating</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 11, color: '#94a3b8', marginBottom: 4 }}>
                    <Coins size={11} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                    Goodwill Credits (Optional)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={50000}
                    value={grantCredits}
                    onChange={(e) => setGrantCredits(e.target.value)}
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      padding: '8px 10px',
                      borderRadius: 6,
                      border: '1px solid rgba(148,163,184,0.25)',
                      background: 'rgba(15,23,42,0.85)',
                      color: '#f8fafc',
                      fontSize: 12.5,
                    }}
                  />
                </div>
              </div>
              <textarea
                rows={2}
                placeholder="Resolution note sent to reporter..."
                value={resolutionNote}
                onChange={(e) => setResolutionNote(e.target.value)}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '8px 10px',
                  borderRadius: 6,
                  border: '1px solid rgba(148,163,184,0.25)',
                  background: 'rgba(15,23,42,0.85)',
                  color: '#f8fafc',
                  fontSize: 12.5,
                }}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="submit"
                  disabled={updatingStatus}
                  className="bug-btn-primary"
                  style={{ background: '#10b981', padding: '8px 14px', borderRadius: 6 }}
                  data-testid="admin-bug-save-status"
                >
                  <Clock size={14} />
                  <span>{updatingStatus ? 'Saving & Notifying...' : 'Update Status & Notify User'}</span>
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
