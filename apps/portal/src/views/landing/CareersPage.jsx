import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search, MapPin, Briefcase, Clock, DollarSign, Upload, Sparkles,
  CheckCircle2, AlertCircle, Plus, Trash2, X, FileText, ChevronLeft, ChevronRight,
  ExternalLink, Building2
} from 'lucide-react';
import { api } from '../../lib/api.js';
import PageHeader from '../../components/common/PageHeader.jsx';
import SEO from '../../components/common/SEO.jsx';
import headerAboutImg from '../../assets/images/header_about.png';

const DEPARTMENTS = ['All', 'Engineering', 'AI & Research', 'Design', 'Product', 'Developer Relations'];
const WORK_MODES = ['All', 'Remote', 'Hybrid'];
const EMPLOYMENT_TYPES = ['All', 'Full-time', 'Internship'];
const PAGE_SIZE = 3;

const R3 = { borderRadius: '3px' };

const inputStyle = {
  width: '100%',
  padding: '10px 12px',
  background: '#0b1120',
  border: '1px solid rgba(148, 163, 184, 0.25)',
  color: '#f8fafc',
  fontSize: '13px',
  outline: 'none',
  ...R3,
};

const labelStyle = {
  display: 'block',
  fontSize: '11px',
  fontWeight: 700,
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  color: '#94a3b8',
  marginBottom: '6px',
};

export default function CareersPage() {
  const [positions, setPositions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');
  const [selectedWorkMode, setSelectedWorkMode] = useState('All');
  const [selectedEmpType, setSelectedEmpType] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);

  // Application Modal
  const [applyingPos, setApplyingPos] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [parsingResume, setParsingResume] = useState(false);
  const [parseStatus, setParseStatus] = useState(null); // { type: 'success'|'error', text }
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedApp, setSubmittedApp] = useState(null);
  const fileInputRef = useRef(null);

  // Form Fields
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    location: '',
    years_experience: '',
    linkedin_url: '',
    portfolio_url: '',
    education: '',
    skillsText: '',
    cover_letter: '',
  });
  const [employmentHistory, setEmploymentHistory] = useState([]);

  // Status Checker
  const [statusRefId, setStatusRefId] = useState('');
  const [statusEmail, setStatusEmail] = useState('');
  const [statusResult, setStatusResult] = useState(null);
  const [statusError, setStatusError] = useState('');
  const [checkingStatus, setCheckingStatus] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const res = await api.get('/api/careers/positions');
        const list = res?.data?.positions || res?.data || [];
        if (active) setPositions(Array.isArray(list) ? list : []);
      } catch (err) {
        if (active) setError(err?.message || 'Failed to load open positions.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  // Reset pagination whenever filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedDept, selectedWorkMode, selectedEmpType]);

  const filteredPositions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return positions.filter((pos) => {
      if (selectedDept !== 'All' && pos.dept !== selectedDept) return false;
      if (selectedWorkMode !== 'All' && pos.location_type !== selectedWorkMode) return false;
      if (selectedEmpType !== 'All' && pos.type !== selectedEmpType) return false;
      if (!q) return true;
      return (
        (pos.title || '').toLowerCase().includes(q) ||
        (pos.dept || '').toLowerCase().includes(q) ||
        (pos.location || '').toLowerCase().includes(q) ||
        (pos.desc || '').toLowerCase().includes(q) ||
        (pos.tags || []).some((t) => String(t).toLowerCase().includes(q)) ||
        (pos.requirements || []).some((r) => String(r).toLowerCase().includes(q))
      );
    });
  }, [positions, searchQuery, selectedDept, selectedWorkMode, selectedEmpType]);

  const totalPages = Math.max(1, Math.ceil(filteredPositions.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedPositions = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredPositions.slice(start, start + PAGE_SIZE);
  }, [filteredPositions, safePage]);

  const showingStart = filteredPositions.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const showingEnd = Math.min(safePage * PAGE_SIZE, filteredPositions.length);

  const openApplyModal = (pos) => {
    setApplyingPos(pos);
    setResumeFile(null);
    setParseStatus(null);
    setSubmitError('');
    setSubmittedApp(null);
    setForm({
      full_name: '',
      email: '',
      phone: '',
      location: '',
      years_experience: '',
      linkedin_url: '',
      portfolio_url: '',
      education: '',
      skillsText: '',
      cover_letter: '',
    });
    setEmploymentHistory([]);
  };

  const handleResumeSelected = async (file) => {
    if (!file) return;
    setResumeFile(file);
    setSubmitError('');
    setParseStatus(null);
    setParsingResume(true);
    try {
      const fd = new FormData();
      fd.append('resume', file);
      const res = await api.post('/api/careers/parse-resume', fd);
      const parsed = res?.data?.parsed || {};
      setForm((prev) => ({
        ...prev,
        full_name: parsed.full_name || prev.full_name,
        email: parsed.email || prev.email,
        phone: parsed.phone || prev.phone,
        location: parsed.location || prev.location,
        years_experience: parsed.years_experience || prev.years_experience,
        linkedin_url: parsed.linkedin_url || prev.linkedin_url,
        portfolio_url: parsed.portfolio_url || parsed.github_url || prev.portfolio_url,
        education: parsed.education || prev.education,
        skillsText: Array.isArray(parsed.skills) && parsed.skills.length > 0
          ? parsed.skills.join(', ')
          : prev.skillsText,
      }));
      if (Array.isArray(parsed.employment_history) && parsed.employment_history.length > 0) {
        setEmploymentHistory(parsed.employment_history);
      }
      setParseStatus({
        type: 'success',
        text: `Auto-filled from ${file.name} (${parsed.parser_mode === 'llm' ? 'AI Enhanced' : 'Smart Heuristic'} Parser). Please review before submitting.`,
      });
    } catch (err) {
      setParseStatus({
        type: 'error',
        text: err?.message || 'Could not auto-parse resume. You can still fill fields manually.',
      });
    } finally {
      setParsingResume(false);
    }
  };

  const addHistoryRow = () => {
    setEmploymentHistory((prev) => [...prev, { role: '', company: '', duration: '', summary: '' }]);
  };

  const updateHistoryRow = (idx, field, val) => {
    setEmploymentHistory((prev) => prev.map((row, i) => (i === idx ? { ...row, [field]: val } : row)));
  };

  const removeHistoryRow = (idx) => {
    setEmploymentHistory((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmitApplication = async (e) => {
    e.preventDefault();
    if (!applyingPos) return;
    if (!resumeFile) {
      setSubmitError('Please upload your resume (PDF, DOC, or DOCX).');
      return;
    }
    if (!form.full_name.trim() || !form.email.trim()) {
      setSubmitError('Full Name and Email are required.');
      return;
    }

    setSubmitting(true);
    setSubmitError('');
    try {
      const skillsArray = form.skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const fd = new FormData();
      fd.append('position_id', applyingPos.id);
      fd.append('position_title', applyingPos.title);
      fd.append('full_name', form.full_name.trim());
      fd.append('email', form.email.trim());
      fd.append('phone', form.phone.trim());
      fd.append('location', form.location.trim());
      fd.append('years_experience', form.years_experience.trim());
      fd.append('linkedin_url', form.linkedin_url.trim());
      fd.append('portfolio_url', form.portfolio_url.trim());
      fd.append('education', form.education.trim());
      fd.append('cover_letter', form.cover_letter.trim());
      fd.append('skills_json', JSON.stringify(skillsArray));
      fd.append('employment_history_json', JSON.stringify(employmentHistory));
      fd.append('resume', resumeFile);

      const res = await api.post('/api/careers/apply', fd);
      setSubmittedApp(res?.data?.application || { id: 'SUBMITTED' });
    } catch (err) {
      setSubmitError(err?.message || 'Submission failed. Please check your details and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckStatus = async (e) => {
    e.preventDefault();
    if (!statusRefId.trim() || !statusEmail.trim()) return;
    setCheckingStatus(true);
    setStatusError('');
    setStatusResult(null);
    try {
      const res = await api.get(
        `/api/careers/applications/${encodeURIComponent(statusRefId.trim())}/status?email=${encodeURIComponent(statusEmail.trim())}`
      );
      setStatusResult(res?.data);
    } catch (err) {
      setStatusError(err?.message || 'No matching application found.');
    } finally {
      setCheckingStatus(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#070b14', color: '#f8fafc' }} data-testid="careers-page">
      <SEO
        title="Careers at TuneMavens — Build the Future of Music Tech"
        description="Join TuneMavens across Engineering, AI & Audio Research, Design, Product, and Developer Relations."
      />

      <PageHeader
        badge="CAREERS & TALENT"
        title="Build the Operating System for Global Music"
        subtitle="We're an engineering-led team building royalty ledgers, AI mastering, and creator-first monetization across Africa and the world."
        bgImage={headerAboutImg}
      />

      {/* Full Container Width (.cn) */}
      <div
        className="cn"
        style={{
          width: '100%',
          padding: '32px clamp(16px, 4vw, 48px) 72px',
          boxSizing: 'border-box',
        }}
      >
        {/* Filter & Search Bar */}
        <div
          style={{
            background: '#0f172a',
            border: '1px solid rgba(148, 163, 184, 0.16)',
            padding: '20px',
            marginBottom: '24px',
            ...R3,
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '12px',
              marginBottom: '16px',
            }}
          >
            <div style={{ position: 'relative', gridColumn: 'span 2' }}>
              <Search
                size={16}
                style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }}
              />
              <input
                type="text"
                data-testid="careers-search-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search roles, skills, location, or keywords (e.g. FastAPI, DSP, DDEX)..."
                style={{ ...inputStyle, paddingLeft: '36px' }}
              />
            </div>

            <select
              data-testid="careers-workmode-select"
              value={selectedWorkMode}
              onChange={(e) => setSelectedWorkMode(e.target.value)}
              style={inputStyle}
            >
              {WORK_MODES.map((m) => (
                <option key={m} value={m}>Work Mode: {m}</option>
              ))}
            </select>

            <select
              data-testid="careers-emptype-select"
              value={selectedEmpType}
              onChange={(e) => setSelectedEmpType(e.target.value)}
              style={inputStyle}
            >
              {EMPLOYMENT_TYPES.map((t) => (
                <option key={t} value={t}>Type: {t}</option>
              ))}
            </select>
          </div>

          {/* Department Pills */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {DEPARTMENTS.map((dept) => {
              const active = selectedDept === dept;
              return (
                <button
                  key={dept}
                  type="button"
                  data-testid={`careers-dept-pill-${dept.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                  onClick={() => setSelectedDept(dept)}
                  style={{
                    padding: '6px 14px',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    border: active ? '1px solid #00f0ff' : '1px solid rgba(148, 163, 184, 0.22)',
                    background: active ? 'rgba(0, 240, 255, 0.14)' : '#0b1120',
                    color: active ? '#00f0ff' : '#cbd5e1',
                    ...R3,
                  }}
                >
                  {dept}
                </button>
              );
            })}
          </div>
        </div>

        {/* Open Positions List (Full Container Width) */}
        {loading ? (
          <div style={{ padding: '48px', textAlign: 'center', color: '#94a3b8', background: '#0f172a', ...R3 }}>
            Loading open positions...
          </div>
        ) : error ? (
          <div style={{ padding: '32px', color: '#fca5a5', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', ...R3 }}>
            {error}
          </div>
        ) : filteredPositions.length === 0 ? (
          <div style={{ padding: '48px', textAlign: 'center', color: '#94a3b8', background: '#0f172a', border: '1px solid rgba(148,163,184,0.16)', ...R3 }}>
            No open positions match your current filters. Try clearing your search or selecting "All" departments.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '100%' }}>
            {paginatedPositions.map((pos) => (
              <article
                key={pos.id}
                data-testid={`career-card-${pos.id}`}
                style={{
                  width: '100%',
                  background: '#0f172a',
                  border: '1px solid rgba(148, 163, 184, 0.18)',
                  padding: '24px',
                  boxSizing: 'border-box',
                  ...R3,
                }}
              >
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px' }}>
                  <div style={{ flex: '1 1 540px' }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                      <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#00f0ff', background: 'rgba(0, 240, 255, 0.1)', padding: '3px 8px', ...R3 }}>
                        {pos.dept}
                      </span>
                      <span style={{ fontSize: '11px', fontWeight: 600, color: '#cbd5e1', background: 'rgba(148, 163, 184, 0.12)', padding: '3px 8px', ...R3 }}>
                        {pos.level}
                      </span>
                    </div>

                    <h2 style={{ fontSize: '20px', fontWeight: 700, margin: '0 0 10px 0', color: '#ffffff' }}>
                      {pos.title}
                    </h2>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', fontSize: '13px', color: '#94a3b8', marginBottom: '12px' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                        <MapPin size={14} color="#38bdf8" /> {pos.location} ({pos.location_type})
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                        <Clock size={14} color="#34d399" /> {pos.type}
                      </span>
                      {pos.comp && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                          <DollarSign size={14} color="#fbbf24" /> {pos.comp}
                        </span>
                      )}
                    </div>

                    <p style={{ fontSize: '14px', lineHeight: 1.6, color: '#cbd5e1', margin: '0 0 14px 0' }}>
                      {pos.desc}
                    </p>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {(pos.tags || []).map((tag) => (
                        <span
                          key={tag}
                          style={{
                            fontSize: '11px',
                            fontWeight: 600,
                            padding: '4px 9px',
                            background: '#0b1120',
                            border: '1px solid rgba(148, 163, 184, 0.2)',
                            color: '#e2e8f0',
                            ...R3,
                          }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <button
                      type="button"
                      data-testid={`apply-btn-${pos.id}`}
                      onClick={() => openApplyModal(pos)}
                      style={{
                        padding: '10px 20px',
                        background: '#00f0ff',
                        color: '#070b14',
                        border: 'none',
                        fontWeight: 700,
                        fontSize: '13px',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        ...R3,
                      }}
                    >
                      <Briefcase size={14} /> Apply Now
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Pagination */}
        {filteredPositions.length > 0 && (
          <div
            data-testid="careers-pagination"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '12px',
              marginTop: '24px',
              padding: '14px 18px',
              background: '#0f172a',
              border: '1px solid rgba(148, 163, 184, 0.16)',
              ...R3,
            }}
          >
            <div style={{ fontSize: '13px', color: '#94a3b8' }}>
              Showing <strong style={{ color: '#f8fafc' }}>{showingStart}–{showingEnd}</strong> of{' '}
              <strong style={{ color: '#f8fafc' }}>{filteredPositions.length}</strong> positions
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                style={{
                  padding: '6px 12px',
                  background: '#0b1120',
                  border: '1px solid rgba(148, 163, 184, 0.25)',
                  color: safePage <= 1 ? '#475569' : '#f8fafc',
                  cursor: safePage <= 1 ? 'not-allowed' : 'pointer',
                  fontSize: '12px',
                  fontWeight: 600,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  ...R3,
                }}
              >
                <ChevronLeft size={14} /> Previous
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => setCurrentPage(pageNum)}
                  style={{
                    padding: '6px 11px',
                    background: pageNum === safePage ? '#00f0ff' : '#0b1120',
                    color: pageNum === safePage ? '#070b14' : '#cbd5e1',
                    border: pageNum === safePage ? '1px solid #00f0ff' : '1px solid rgba(148, 163, 184, 0.25)',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    ...R3,
                  }}
                >
                  {pageNum}
                </button>
              ))}

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                style={{
                  padding: '6px 12px',
                  background: '#0b1120',
                  border: '1px solid rgba(148, 163, 184, 0.25)',
                  color: safePage >= totalPages ? '#475569' : '#f8fafc',
                  cursor: safePage >= totalPages ? 'not-allowed' : 'pointer',
                  fontSize: '12px',
                  fontWeight: 600,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  ...R3,
                }}
              >
                Next <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}

        {/* Application Status Tracker */}
        <div
          style={{
            marginTop: '32px',
            background: '#0f172a',
            border: '1px solid rgba(148, 163, 184, 0.16)',
            padding: '20px',
            ...R3,
          }}
        >
          <h3 style={{ margin: '0 0 8px 0', fontSize: '15px', fontWeight: 700, color: '#ffffff' }}>
            Already Applied? Track Your Application Status
          </h3>
          <form
            onSubmit={handleCheckStatus}
            style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}
          >
            <input
              type="text"
              value={statusRefId}
              onChange={(e) => setStatusRefId(e.target.value)}
              placeholder="Reference ID (e.g. APP-1A2B3C4D)"
              style={{ ...inputStyle, flex: '1 1 200px' }}
            />
            <input
              type="email"
              value={statusEmail}
              onChange={(e) => setStatusEmail(e.target.value)}
              placeholder="Email used on application"
              style={{ ...inputStyle, flex: '1 1 220px' }}
            />
            <button
              type="submit"
              disabled={checkingStatus}
              style={{
                padding: '10px 18px',
                background: '#1e293b',
                border: '1px solid rgba(148, 163, 184, 0.3)',
                color: '#f8fafc',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
                ...R3,
              }}
            >
              {checkingStatus ? 'Checking...' : 'Check Status'}
            </button>
          </form>
          {statusError && <p style={{ color: '#fca5a5', fontSize: '12px', marginTop: '10px' }}>{statusError}</p>}
          {statusResult && (
            <div style={{ marginTop: '12px', padding: '12px', background: '#0b1120', border: '1px solid rgba(0, 240, 255, 0.25)', fontSize: '13px', ...R3 }}>
              <strong>{statusResult.id}</strong> — {statusResult.position_title} · Status:{' '}
              <span style={{ color: '#00f0ff', fontWeight: 700, textTransform: 'uppercase' }}>{statusResult.status}</span>
            </div>
          )}
        </div>
      </div>

      {/* Application Modal */}
      {applyingPos && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(2, 6, 23, 0.84)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <div
            data-testid="careers-apply-modal"
            style={{
              width: '100%',
              maxWidth: '760px',
              maxHeight: '90vh',
              overflowY: 'auto',
              background: '#0f172a',
              border: '1px solid rgba(148, 163, 184, 0.25)',
              padding: '24px',
              ...R3,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
              <div>
                <div style={{ fontSize: '11px', fontWeight: 700, color: '#00f0ff', textTransform: 'uppercase' }}>
                  {applyingPos.dept} · {applyingPos.location}
                </div>
                <h2 style={{ margin: '4px 0 0 0', fontSize: '20px', fontWeight: 700, color: '#ffffff' }}>
                  Apply: {applyingPos.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setApplyingPos(null)}
                style={{
                  background: '#0b1120',
                  border: '1px solid rgba(148,163,184,0.25)',
                  color: '#cbd5e1',
                  padding: '6px',
                  cursor: 'pointer',
                  ...R3,
                }}
                aria-label="Close application modal"
              >
                <X size={18} />
              </button>
            </div>

            {submittedApp ? (
              <div style={{ padding: '24px', background: '#0b1120', border: '1px solid #10b981', textAlign: 'center', ...R3 }}>
                <CheckCircle2 size={36} color="#10b981" style={{ margin: '0 auto 12px' }} />
                <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', color: '#ffffff' }}>Application Received!</h3>
                <p style={{ fontSize: '13px', color: '#cbd5e1', marginBottom: '12px' }}>
                  Your Reference ID is <strong style={{ color: '#00f0ff' }}>{submittedApp.id}</strong>. Save this ID to track your application status anytime.
                </p>
                <button
                  type="button"
                  onClick={() => setApplyingPos(null)}
                  style={{
                    padding: '9px 18px',
                    background: '#00f0ff',
                    color: '#070b14',
                    border: 'none',
                    fontWeight: 700,
                    cursor: 'pointer',
                    ...R3,
                  }}
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitApplication} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {/* Resume Dropzone at Top */}
                <div
                  data-testid="resume-dropzone"
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    const file = e.dataTransfer.files?.[0];
                    if (file) handleResumeSelected(file);
                  }}
                  style={{
                    border: isDragging ? '2px dashed #00f0ff' : '1px dashed rgba(0, 240, 255, 0.45)',
                    background: isDragging ? 'rgba(0, 240, 255, 0.08)' : '#0b1120',
                    padding: '20px',
                    textAlign: 'center',
                    cursor: 'pointer',
                    ...R3,
                  }}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleResumeSelected(file);
                    }}
                  />
                  <Upload size={22} color="#00f0ff" style={{ margin: '0 auto 8px' }} />
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#f8fafc' }}>
                    {parsingResume
                      ? 'Parsing resume & auto-filling profile...'
                      : resumeFile
                      ? `Selected: ${resumeFile.name}`
                      : 'Drop your Resume here or click to upload (PDF, DOC, DOCX · Max 10 MB)'}
                  </div>
                  <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <Sparkles size={12} color="#38bdf8" /> Automatically extracts contact details, skills, education &amp; work history
                  </div>
                </div>

                {parseStatus && (
                  <div
                    style={{
                      padding: '10px 12px',
                      fontSize: '12px',
                      background: parseStatus.type === 'success' ? 'rgba(16, 185, 129, 0.12)' : 'rgba(245, 158, 11, 0.12)',
                      border: `1px solid ${parseStatus.type === 'success' ? '#10b981' : '#f59e0b'}`,
                      color: parseStatus.type === 'success' ? '#6ee7b7' : '#fcd34d',
                      ...R3,
                    }}
                  >
                    {parseStatus.text}
                  </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                  <div>
                    <label style={labelStyle}>Full Name *</label>
                    <input
                      type="text"
                      required
                      value={form.full_name}
                      onChange={(e) => setForm((p) => ({ ...p, full_name: e.target.value }))}
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Email *</label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Phone</label>
                    <input
                      type="text"
                      value={form.phone}
                      onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Location</label>
                    <input
                      type="text"
                      value={form.location}
                      onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Years of Experience</label>
                    <input
                      type="text"
                      value={form.years_experience}
                      onChange={(e) => setForm((p) => ({ ...p, years_experience: e.target.value }))}
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>LinkedIn URL</label>
                    <input
                      type="url"
                      value={form.linkedin_url}
                      onChange={(e) => setForm((p) => ({ ...p, linkedin_url: e.target.value }))}
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Portfolio / GitHub URL</label>
                    <input
                      type="url"
                      value={form.portfolio_url}
                      onChange={(e) => setForm((p) => ({ ...p, portfolio_url: e.target.value }))}
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Education</label>
                    <input
                      type="text"
                      value={form.education}
                      onChange={(e) => setForm((p) => ({ ...p, education: e.target.value }))}
                      style={inputStyle}
                    />
                  </div>
                </div>

                <div>
                  <label style={labelStyle}>Skills (comma-separated)</label>
                  <input
                    type="text"
                    value={form.skillsText}
                    onChange={(e) => setForm((p) => ({ ...p, skillsText: e.target.value }))}
                    placeholder="React, FastAPI, Python, MongoDB..."
                    style={inputStyle}
                  />
                </div>

                {/* Editable Employment History */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <label style={{ ...labelStyle, marginBottom: 0 }}>Employment History</label>
                    <button
                      type="button"
                      onClick={addHistoryRow}
                      style={{
                        padding: '4px 10px',
                        background: '#1e293b',
                        border: '1px solid rgba(148,163,184,0.3)',
                        color: '#38bdf8',
                        fontSize: '11px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        ...R3,
                      }}
                    >
                      <Plus size={12} /> Add Role
                    </button>
                  </div>
                  {employmentHistory.length === 0 ? (
                    <div style={{ fontSize: '12px', color: '#64748b', padding: '10px', background: '#0b1120', border: '1px solid rgba(148,163,184,0.14)', ...R3 }}>
                      Upload a resume to auto-populate work history, or click "+ Add Role".
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {employmentHistory.map((row, idx) => (
                        <div
                          key={idx}
                          style={{
                            padding: '10px',
                            background: '#0b1120',
                            border: '1px solid rgba(148,163,184,0.2)',
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr 1fr auto',
                            gap: '8px',
                            alignItems: 'center',
                            ...R3,
                          }}
                        >
                          <input
                            type="text"
                            placeholder="Role"
                            value={row.role || ''}
                            onChange={(e) => updateHistoryRow(idx, 'role', e.target.value)}
                            style={inputStyle}
                          />
                          <input
                            type="text"
                            placeholder="Company"
                            value={row.company || ''}
                            onChange={(e) => updateHistoryRow(idx, 'company', e.target.value)}
                            style={inputStyle}
                          />
                          <input
                            type="text"
                            placeholder="Duration"
                            value={row.duration || ''}
                            onChange={(e) => updateHistoryRow(idx, 'duration', e.target.value)}
                            style={inputStyle}
                          />
                          <button
                            type="button"
                            onClick={() => removeHistoryRow(idx)}
                            style={{
                              background: 'transparent',
                              border: '1px solid rgba(239, 68, 68, 0.3)',
                              color: '#f87171',
                              padding: '8px',
                              cursor: 'pointer',
                              ...R3,
                            }}
                            aria-label="Remove role"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label style={labelStyle}>Cover Letter / Why TuneMavens?</label>
                  <textarea
                    rows={3}
                    value={form.cover_letter}
                    onChange={(e) => setForm((p) => ({ ...p, cover_letter: e.target.value }))}
                    style={{ ...inputStyle, resize: 'vertical' }}
                  />
                </div>

                {submitError && (
                  <div style={{ padding: '10px 12px', background: 'rgba(239, 68, 68, 0.12)', border: '1px solid #ef4444', color: '#fca5a5', fontSize: '12px', ...R3 }}>
                    {submitError}
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '4px' }}>
                  <button
                    type="button"
                    onClick={() => setApplyingPos(null)}
                    style={{
                      padding: '10px 16px',
                      background: '#1e293b',
                      border: '1px solid rgba(148,163,184,0.25)',
                      color: '#cbd5e1',
                      fontWeight: 600,
                      fontSize: '13px',
                      cursor: 'pointer',
                      ...R3,
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    data-testid="careers-submit-btn"
                    style={{
                      padding: '10px 22px',
                      background: '#00f0ff',
                      color: '#070b14',
                      border: 'none',
                      fontWeight: 700,
                      fontSize: '13px',
                      cursor: submitting ? 'not-allowed' : 'pointer',
                      ...R3,
                    }}
                  >
                    {submitting ? 'Submitting...' : 'Submit Application'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
