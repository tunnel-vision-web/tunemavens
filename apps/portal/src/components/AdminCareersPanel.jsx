import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Briefcase, Users, Sparkles, CheckCircle2, Download, Eye,
  Search, RefreshCw, ExternalLink, X, Save, ToggleLeft, ToggleRight
} from 'lucide-react';
import { api } from '../lib/api.js';

const STATUS_OPTIONS = ['new', 'reviewing', 'shortlisted', 'interview', 'offered', 'rejected'];

const STATUS_COLORS = {
  new: { bg: 'rgba(56, 189, 248, 0.14)', border: '#38bdf8', text: '#38bdf8' },
  reviewing: { bg: 'rgba(245, 158, 11, 0.14)', border: '#f59e0b', text: '#fbbf24' },
  shortlisted: { bg: 'rgba(16, 185, 129, 0.14)', border: '#10b981', text: '#34d399' },
  interview: { bg: 'rgba(168, 85, 247, 0.14)', border: '#a855f7', text: '#c084fc' },
  offered: { bg: 'rgba(34, 197, 94, 0.18)', border: '#22c55e', text: '#4ade80' },
  rejected: { bg: 'rgba(239, 68, 68, 0.14)', border: '#ef4444', text: '#f87171' },
};

const cardStyle = {
  background: '#0f172a',
  border: '1px solid rgba(148, 163, 184, 0.18)',
  borderRadius: '3px',
  padding: '16px',
};

export default function AdminCareersPanel({ addToast }) {
  const [applications, setApplications] = useState([]);
  const [positions, setPositions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [inspectedApp, setInspectedApp] = useState(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [appsRes, posRes] = await Promise.all([
        api.get('/api/admin/careers/applications'),
        api.get('/api/admin/careers/positions'),
      ]);
      setApplications(appsRes?.data?.applications || []);
      setPositions(posRes?.data?.positions || []);
    } catch (err) {
      addToast?.('Careers Load Error', err?.message || 'Could not load hiring data', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const kpis = useMemo(() => {
    const total = applications.length;
    const unreviewed = applications.filter((a) => a.status === 'new').length;
    const pipeline = applications.filter((a) => a.status === 'shortlisted' || a.status === 'interview').length;
    const openPos = positions.filter((p) => p.is_active !== false).length;
    return { total, unreviewed, pipeline, openPos };
  }, [applications, positions]);

  const filteredApplications = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return applications.filter((app) => {
      if (statusFilter !== 'all' && app.status !== statusFilter) return false;
      if (!q) return true;
      return (
        (app.full_name || '').toLowerCase().includes(q) ||
        (app.email || '').toLowerCase().includes(q) ||
        (app.id || '').toLowerCase().includes(q) ||
        (app.position_title || '').toLowerCase().includes(q) ||
        (app.skills || []).some((s) => String(s).toLowerCase().includes(q))
      );
    });
  }, [applications, searchQuery, statusFilter]);

  const handleStatusChange = async (appId, newStatus) => {
    try {
      const res = await api.patch(`/api/admin/careers/applications/${appId}`, { status: newStatus });
      const updated = res?.data?.application;
      if (updated) {
        setApplications((prev) => prev.map((a) => (a.id === appId ? updated : a)));
        if (inspectedApp?.id === appId) setInspectedApp(updated);
      }
      addToast?.('Status Updated', `${appId} marked as ${newStatus}`, 'success');
    } catch (err) {
      addToast?.('Update Failed', err?.message || 'Could not update application status', 'error');
    }
  };

  const handleSaveNotes = async () => {
    if (!inspectedApp) return;
    setSavingNotes(true);
    try {
      const res = await api.patch(`/api/admin/careers/applications/${inspectedApp.id}`, {
        admin_notes: notesDraft,
      });
      const updated = res?.data?.application;
      if (updated) {
        setApplications((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
        setInspectedApp(updated);
      }
      addToast?.('Notes Saved', `Reviewer notes updated for ${inspectedApp.id}`, 'success');
    } catch (err) {
      addToast?.('Save Failed', err?.message || 'Could not save notes', 'error');
    } finally {
      setSavingNotes(false);
    }
  };

  const handleDownloadResume = async (app) => {
    try {
      const res = await api.get(`/api/admin/careers/applications/${app.id}/resume`, {
        responseType: 'blob',
      });
      const blob = res?.data;
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = app.resume_filename || `${app.id}_resume.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      addToast?.('Download Failed', err?.message || 'Could not download resume', 'error');
    }
  };

  const handleTogglePosition = async (pos) => {
    try {
      const res = await api.patch(`/api/admin/careers/positions/${pos.id}`, {
        is_active: !pos.is_active,
      });
      const updated = res?.data?.position;
      if (updated) {
        setPositions((prev) => prev.map((p) => (p.id === pos.id ? updated : p)));
      }
      addToast?.(
        'Position Updated',
        `${pos.title} is now ${!pos.is_active ? 'Open' : 'Closed'}`,
        'success'
      );
    } catch (err) {
      addToast?.('Toggle Failed', err?.message || 'Could not update position', 'error');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }} data-testid="admin-careers-panel">
      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '12px' }}>
        <div style={cardStyle}>
          <div style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase' }}>Total Applications</div>
          <div style={{ fontSize: '26px', fontWeight: 800, color: '#f8fafc', marginTop: '6px' }}>{kpis.total}</div>
        </div>
        <div style={cardStyle}>
          <div style={{ fontSize: '11px', color: '#38bdf8', fontWeight: 700, textTransform: 'uppercase' }}>New / Unreviewed</div>
          <div style={{ fontSize: '26px', fontWeight: 800, color: '#38bdf8', marginTop: '6px' }}>{kpis.unreviewed}</div>
        </div>
        <div style={cardStyle}>
          <div style={{ fontSize: '11px', color: '#34d399', fontWeight: 700, textTransform: 'uppercase' }}>Shortlisted &amp; Interview</div>
          <div style={{ fontSize: '26px', fontWeight: 800, color: '#34d399', marginTop: '6px' }}>{kpis.pipeline}</div>
        </div>
        <div style={cardStyle}>
          <div style={{ fontSize: '11px', color: '#fbbf24', fontWeight: 700, textTransform: 'uppercase' }}>Open Positions</div>
          <div style={{ fontSize: '26px', fontWeight: 800, color: '#fbbf24', marginTop: '6px' }}>{kpis.openPos}</div>
        </div>
      </div>

      {/* Applications Table Card */}
      <div style={cardStyle}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
          <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Users size={17} color="#00f0ff" /> Candidate Applications
          </h3>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
            <div style={{ position: 'relative' }}>
              <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search candidate, skill, role..."
                style={{
                  padding: '7px 10px 7px 30px',
                  background: '#0b1120',
                  border: '1px solid rgba(148,163,184,0.25)',
                  borderRadius: '3px',
                  color: '#f8fafc',
                  fontSize: '12px',
                  minWidth: '220px',
                }}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{
                padding: '7px 10px',
                background: '#0b1120',
                border: '1px solid rgba(148,163,184,0.25)',
                borderRadius: '3px',
                color: '#f8fafc',
                fontSize: '12px',
              }}
            >
              <option value="all">All Statuses</option>
              {STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>{st.toUpperCase()}</option>
              ))}
            </select>

            <button
              type="button"
              onClick={loadData}
              style={{
                padding: '7px 12px',
                background: '#1e293b',
                border: '1px solid rgba(148,163,184,0.25)',
                borderRadius: '3px',
                color: '#f8fafc',
                fontSize: '12px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
              }}
            >
              <RefreshCw size={13} /> Refresh
            </button>
          </div>
        </div>

        {loading ? (
          <div style={{ padding: '24px', textAlign: 'center', color: '#94a3b8', fontSize: '13px' }}>Loading applications...</div>
        ) : filteredApplications.length === 0 ? (
          <div style={{ padding: '24px', textAlign: 'center', color: '#94a3b8', fontSize: '13px' }}>No applications match your filter.</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(148,163,184,0.2)', color: '#94a3b8', textAlign: 'left' }}>
                  <th style={{ padding: '10px 8px' }}>Ref ID</th>
                  <th style={{ padding: '10px 8px' }}>Candidate</th>
                  <th style={{ padding: '10px 8px' }}>Position</th>
                  <th style={{ padding: '10px 8px' }}>Skills</th>
                  <th style={{ padding: '10px 8px' }}>Status</th>
                  <th style={{ padding: '10px 8px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredApplications.map((app) => {
                  const stStyle = STATUS_COLORS[app.status] || STATUS_COLORS.new;
                  return (
                    <tr key={app.id} style={{ borderBottom: '1px solid rgba(148,163,184,0.1)' }}>
                      <td style={{ padding: '10px 8px', fontFamily: 'monospace', color: '#00f0ff', fontWeight: 700 }}>{app.id}</td>
                      <td style={{ padding: '10px 8px' }}>
                        <div style={{ fontWeight: 700, color: '#f8fafc' }}>{app.full_name}</div>
                        <div style={{ fontSize: '11px', color: '#94a3b8' }}>{app.email}</div>
                      </td>
                      <td style={{ padding: '10px 8px', color: '#cbd5e1' }}>{app.position_title}</td>
                      <td style={{ padding: '10px 8px' }}>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                          {(app.skills || []).slice(0, 4).map((s) => (
                            <span key={s} style={{ fontSize: '10px', padding: '2px 6px', background: '#0b1120', border: '1px solid rgba(148,163,184,0.2)', borderRadius: '3px', color: '#cbd5e1' }}>
                              {s}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td style={{ padding: '10px 8px' }}>
                        <select
                          value={app.status || 'new'}
                          onChange={(e) => handleStatusChange(app.id, e.target.value)}
                          style={{
                            padding: '4px 8px',
                            background: stStyle.bg,
                            border: `1px solid ${stStyle.border}`,
                            color: stStyle.text,
                            borderRadius: '3px',
                            fontSize: '11px',
                            fontWeight: 700,
                            textTransform: 'uppercase',
                          }}
                        >
                          {STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st} style={{ background: '#0f172a', color: '#f8fafc' }}>
                              {st.toUpperCase()}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td style={{ padding: '10px 8px', textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '6px' }}>
                          <button
                            type="button"
                            onClick={() => handleDownloadResume(app)}
                            title="Download Resume"
                            style={{
                              padding: '5px 10px',
                              background: '#0b1120',
                              border: '1px solid rgba(148,163,184,0.25)',
                              borderRadius: '3px',
                              color: '#38bdf8',
                              fontSize: '11px',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                            }}
                          >
                            <Download size={12} /> Resume
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setInspectedApp(app);
                              setNotesDraft(app.admin_notes || '');
                            }}
                            style={{
                              padding: '5px 10px',
                              background: '#00f0ff',
                              border: 'none',
                              borderRadius: '3px',
                              color: '#070b14',
                              fontSize: '11px',
                              fontWeight: 700,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                            }}
                          >
                            <Eye size={12} /> Inspect
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Inspect Candidate Drawer/Panel */}
      {inspectedApp && (
        <div style={{ ...cardStyle, border: '1px solid rgba(0, 240, 255, 0.35)' }} data-testid="careers-inspect-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
            <div>
              <div style={{ fontSize: '11px', color: '#00f0ff', fontWeight: 700 }}>{inspectedApp.id} · {inspectedApp.position_title}</div>
              <h3 style={{ margin: '4px 0 0 0', fontSize: '18px', color: '#ffffff' }}>{inspectedApp.full_name}</h3>
              <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>
                {inspectedApp.email} {inspectedApp.phone ? `· ${inspectedApp.phone}` : ''} {inspectedApp.location ? `· ${inspectedApp.location}` : ''}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setInspectedApp(null)}
              style={{ background: '#0b1120', border: '1px solid rgba(148,163,184,0.25)', borderRadius: '3px', color: '#cbd5e1', padding: '6px', cursor: 'pointer' }}
            >
              <X size={16} />
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginBottom: '14px', fontSize: '12px' }}>
            {inspectedApp.linkedin_url && (
              <a href={inspectedApp.linkedin_url} target="_blank" rel="noreferrer" style={{ color: '#38bdf8', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                LinkedIn <ExternalLink size={12} />
              </a>
            )}
            {inspectedApp.portfolio_url && (
              <a href={inspectedApp.portfolio_url} target="_blank" rel="noreferrer" style={{ color: '#34d399', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                Portfolio / GitHub <ExternalLink size={12} />
              </a>
            )}
            {inspectedApp.years_experience && (
              <span style={{ color: '#cbd5e1' }}>Experience: <strong>{inspectedApp.years_experience} yrs</strong></span>
            )}
          </div>

          {inspectedApp.education && (
            <div style={{ marginBottom: '12px', fontSize: '12.5px' }}>
              <strong style={{ color: '#94a3b8' }}>Education:</strong> <span style={{ color: '#e2e8f0' }}>{inspectedApp.education}</span>
            </div>
          )}

          {Array.isArray(inspectedApp.skills) && inspectedApp.skills.length > 0 && (
            <div style={{ marginBottom: '14px' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', marginBottom: '6px' }}>Detected Skills</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {inspectedApp.skills.map((s) => (
                  <span key={s} style={{ fontSize: '11px', padding: '3px 8px', background: '#0b1120', border: '1px solid rgba(0, 240, 255, 0.25)', borderRadius: '3px', color: '#e2e8f0' }}>
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          {Array.isArray(inspectedApp.employment_history) && inspectedApp.employment_history.length > 0 && (
            <div style={{ marginBottom: '14px' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', marginBottom: '6px' }}>Parsed Employment History</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {inspectedApp.employment_history.map((job, idx) => (
                  <div key={idx} style={{ padding: '10px', background: '#0b1120', border: '1px solid rgba(148,163,184,0.16)', borderRadius: '3px', fontSize: '12px' }}>
                    <div style={{ fontWeight: 700, color: '#f8fafc' }}>
                      {job.role || 'Role'} {job.company ? `@ ${job.company}` : ''}
                    </div>
                    {job.duration && <div style={{ fontSize: '11px', color: '#38bdf8' }}>{job.duration}</div>}
                    {job.summary && <div style={{ color: '#cbd5e1', marginTop: '4px', lineHeight: 1.5 }}>{job.summary}</div>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {inspectedApp.cover_letter && (
            <div style={{ marginBottom: '14px' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', marginBottom: '6px' }}>Cover Letter</div>
              <div style={{ padding: '10px', background: '#0b1120', border: '1px solid rgba(148,163,184,0.16)', borderRadius: '3px', fontSize: '12.5px', color: '#cbd5e1', whiteSpace: 'pre-wrap' }}>
                {inspectedApp.cover_letter}
              </div>
            </div>
          )}

          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', marginBottom: '6px' }}>Reviewer Notes</div>
            <textarea
              rows={3}
              value={notesDraft}
              onChange={(e) => setNotesDraft(e.target.value)}
              placeholder="Add interview feedback or hiring manager notes..."
              style={{
                width: '100%',
                padding: '10px',
                background: '#0b1120',
                border: '1px solid rgba(148,163,184,0.25)',
                borderRadius: '3px',
                color: '#f8fafc',
                fontSize: '12.5px',
                boxSizing: 'border-box',
              }}
            />
            <div style={{ marginTop: '8px', display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                disabled={savingNotes}
                onClick={handleSaveNotes}
                style={{
                  padding: '8px 16px',
                  background: '#10b981',
                  border: 'none',
                  borderRadius: '3px',
                  color: '#070b14',
                  fontWeight: 700,
                  fontSize: '12px',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                }}
              >
                <Save size={13} /> {savingNotes ? 'Saving...' : 'Save Notes'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Managed Career Positions */}
      <div style={cardStyle}>
        <h3 style={{ margin: '0 0 12px 0', fontSize: '16px', fontWeight: 700, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Briefcase size={17} color="#fbbf24" /> Managed Career Positions
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {positions.map((pos) => (
            <div
              key={pos.id}
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '12px',
                padding: '10px 12px',
                background: '#0b1120',
                border: '1px solid rgba(148,163,184,0.16)',
                borderRadius: '3px',
              }}
            >
              <div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#f8fafc' }}>{pos.title}</div>
                <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                  {pos.dept} · {pos.location} ({pos.location_type}) · {pos.type}
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleTogglePosition(pos)}
                style={{
                  padding: '6px 12px',
                  background: pos.is_active ? 'rgba(16, 185, 129, 0.14)' : 'rgba(148, 163, 184, 0.12)',
                  border: `1px solid ${pos.is_active ? '#10b981' : '#64748b'}`,
                  borderRadius: '3px',
                  color: pos.is_active ? '#34d399' : '#94a3b8',
                  fontSize: '11px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                }}
              >
                {pos.is_active ? <ToggleRight size={15} /> : <ToggleLeft size={15} />}
                {pos.is_active ? 'OPEN' : 'CLOSED'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
