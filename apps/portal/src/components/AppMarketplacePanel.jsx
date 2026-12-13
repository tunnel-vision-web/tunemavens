import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  RiApps2Line,
  RiCheckLine,
  RiCloseLine,
  RiInformationLine,
  RiMagicLine,
  RiSearchLine,
  RiSparklingLine,
  RiStarLine,
  RiExternalLinkLine,
} from 'react-icons/ri';
import { marketplaceApi } from '../lib/api.js';

const PERSONA_OPTIONS = [
  { value: 'all', label: 'All Personas' },
  { value: 'creator', label: 'Artists, Songwriters & Producers' },
  { value: 'podcaster', label: 'Podcasters' },
  { value: 'label', label: 'Record Labels & Distributors' },
  { value: 'dj', label: 'DJs & Curators' },
  { value: 'supervisor', label: 'Music Supervisors & Execs' },
  { value: 'media_house', label: 'Media Houses & Broadcasters' },
  { value: 'consumer', label: 'Audiophile Listeners & Fans' },
];

const PANEL_TO_TAB_MAP = {
  lyrichook: 'social-ai',
  musicbio: 'epk-builder',
  brandkit: 'brandkit-ai',
  distro: 'distribution-tracker',
  royalties: 'splits',
  syncpitch: 'sync',
  epk: 'epk-builder',
  tours: 'tours-vault',
  pos: 'pos-terminal',
  crm: 'crm',
  social: 'social-ai',
  channels: 'crm',
  filemanager: 'library',
  outputs: 'library',
};

function resolveMarketplacePersona(user) {
  const raw = String(user?.simulated_role || user?.role || user?.persona || '').toLowerCase().trim();
  if (!raw || raw === 'admin' || raw === 'vc' || raw === 'investor' || raw === 'affiliate' || raw === 'corporate') {
    return 'all';
  }
  if (raw === 'producer') return 'creator';
  if (raw === 'studio' || raw === 'exec' || raw === 'manager') return 'supervisor';
  if (raw === 'media' || raw === 'media-house' || raw === 'broadcast') return 'media_house';
  const valid = PERSONA_OPTIONS.some((opt) => opt.value === raw);
  return valid ? raw : 'all';
}

export function AppMarketplacePanel({
  sessionUser,
  onUpdateUser,
  setActiveTab,
  onLaunchApp,
  addToast,
}) {
  const [apps, setApps] = useState([]);
  const [categories, setCategories] = useState([
    'Songwriting & AI Studio',
    'Distribution & Rights',
    'Live, Tours & Events',
    'CRM, Fan Growth & Brand',
    'Web & Productivity',
  ]);
  const [installedIds, setInstalledIds] = useState([]);
  const [suggestedIds, setSuggestedIds] = useState([]);
  const [activePersona, setActivePersona] = useState('creator');
  const [activePersonaLabel, setActivePersonaLabel] = useState('Artists, Songwriters & Producers');
  const [assessmentCompleted, setAssessmentCompleted] = useState(false);

  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [personaFilter, setPersonaFilter] = useState(() => resolveMarketplacePersona(sessionUser));
  const [selectedOnly, setSelectedOnly] = useState(false);

  const activeUserRoleKey = `${sessionUser?.simulated_role || ''}:${sessionUser?.role || ''}:${sessionUser?.persona || ''}`;
  useEffect(() => {
    setPersonaFilter(resolveMarketplacePersona(sessionUser));
  }, [activeUserRoleKey]);
  const [suggestedOnly, setSuggestedOnly] = useState(false);

  const [loading, setLoading] = useState(true);
  const [busyAppId, setBusyAppId] = useState(null);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [error, setError] = useState('');

  // Maven AI Stack Recommender state
  const [aiGoal, setAiGoal] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState(null);

  // Detail modal state
  const [detailApp, setDetailApp] = useState(null);

  // Stabilize addToast to prevent useEffect retry loops
  const addToastRef = useRef(addToast);
  useEffect(() => {
    addToastRef.current = addToast;
  }, [addToast]);

  const notify = useCallback((message, type = 'info') => {
    if (typeof addToastRef.current === 'function') {
      addToastRef.current(message, type);
    }
  }, []);

  // 150ms debounce for search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchInput.trim());
    }, 150);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchApps = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await marketplaceApi.listApps({
        q: debouncedQuery,
        category: selectedCategory,
        persona: personaFilter,
        selected_only: selectedOnly,
        suggested_only: suggestedOnly,
      });
      setApps(Array.isArray(data?.apps) ? data.apps : []);
      if (Array.isArray(data?.categories) && data.categories.length > 0) {
        setCategories(data.categories);
      }
      setInstalledIds(Array.isArray(data?.installed_ids) ? data.installed_ids : []);
      setSuggestedIds(Array.isArray(data?.suggested_ids) ? data.suggested_ids : []);
      if (data?.active_persona) setActivePersona(data.active_persona);
      if (data?.active_persona_label) setActivePersonaLabel(data.active_persona_label);
      setAssessmentCompleted(Boolean(data?.assessment_completed));
    } catch (err) {
      const msg = err?.data?.detail || err?.message || 'Failed to load marketplace apps';
      setError(msg);
      notify(msg, 'error');
    } finally {
      setLoading(false);
    }
  }, [debouncedQuery, selectedCategory, personaFilter, selectedOnly, suggestedOnly, notify]);

  useEffect(() => {
    fetchApps();
  }, [fetchApps]);

  const syncUserInstalled = useCallback(
    (nextInstalledIds) => {
      setInstalledIds(nextInstalledIds);
      const installedSet = new Set(nextInstalledIds);
      setApps((prev) => prev.map((a) => ({ ...a, installed: installedSet.has(a.id) })));
      setAiResult((prev) =>
        prev
          ? {
              ...prev,
              recommendations: (prev.recommendations || []).map((r) => ({
                ...r,
                installed: installedSet.has(r.id),
              })),
            }
          : prev
      );
      setDetailApp((prev) => (prev ? { ...prev, installed: installedSet.has(prev.id) } : prev));
      if (sessionUser && onUpdateUser) {
        onUpdateUser({ ...sessionUser, installed_apps: nextInstalledIds });
      }
    },
    [sessionUser, onUpdateUser]
  );

  const handleToggleSelect = async (app) => {
    if (!app?.id) return;
    setBusyAppId(app.id);
    setError('');
    try {
      const res = await marketplaceApi.selectApp(app.id, !app.installed);
      const nextIds = Array.isArray(res?.installed_ids) ? res.installed_ids : installedIds;
      syncUserInstalled(nextIds);
      notify(
        res?.installed ? `${app.name} selected for your workspace` : `${app.name} removed from selection`,
        'success'
      );
    } catch (err) {
      const msg = err?.data?.detail || err?.message || 'Could not update app selection';
      setError(msg);
      notify(msg, 'error');
    } finally {
      setBusyAppId(null);
    }
  };

  const handleSelectAllSuggested = async () => {
    setBulkBusy(true);
    setError('');
    try {
      const targetPersona = personaFilter !== 'all' ? personaFilter : activePersona;
      const res = await marketplaceApi.selectSuggested(targetPersona);
      const nextIds = Array.isArray(res?.installed_ids) ? res.installed_ids : installedIds;
      syncUserInstalled(nextIds);
      notify(`Added suggested apps for ${res?.persona_label || activePersonaLabel}`, 'success');
    } catch (err) {
      const msg = err?.data?.detail || err?.message || 'Could not select suggested apps';
      setError(msg);
      notify(msg, 'error');
    } finally {
      setBulkBusy(false);
    }
  };

  const handleAskMavenAi = async (e) => {
    if (e) e.preventDefault();
    const goal = aiGoal.trim();
    if (!goal) {
      notify('Enter a goal for Maven AI to recommend a stack.', 'info');
      return;
    }
    setAiLoading(true);
    setError('');
    try {
      const targetPersona = personaFilter !== 'all' ? personaFilter : activePersona;
      const res = await marketplaceApi.aiRecommend(goal, targetPersona);
      setAiResult(res);
    } catch (err) {
      const msg = err?.data?.detail || err?.message || 'Maven AI recommendation failed';
      setError(msg);
      notify(msg, 'error');
    } finally {
      setAiLoading(false);
    }
  };

  const handleLaunch = (panelId) => {
    if (typeof onLaunchApp === 'function') {
      onLaunchApp(panelId);
      return;
    }
    const targetTab = PANEL_TO_TAB_MAP[panelId] || panelId;
    if (typeof setActiveTab === 'function' && targetTab) {
      setActiveTab(targetTab);
    }
  };

  const suggestedCount = useMemo(() => suggestedIds.length, [suggestedIds]);
  const selectedCount = useMemo(() => installedIds.length, [installedIds]);

  return (
    <div className="marketplace-panel" data-testid="app-marketplace-panel">
      {/* Header + Maven AI Stack Recommender */}
      <div className="marketplace-header-card">
        <div className="marketplace-header-top">
          <div className="marketplace-title-wrap">
            <div className="marketplace-eyebrow">
              <RiApps2Line size={14} />
              <span>TuneMavens App Marketplace</span>
              {assessmentCompleted && (
                <span className="marketplace-assessment-pill" data-testid="marketplace-assessment-pill">
                  AI Assessment Path Active
                </span>
              )}
            </div>
            <h2 className="marketplace-title">Music &amp; Creator Workspace Apps</h2>
            <p className="marketplace-subtitle">
              Select your TuneMavens studio, rights, touring, and fan growth tools — or ask Maven AI to build a stack for your next release.
            </p>
          </div>
          <div className="marketplace-stats-bar">
            <div className="marketplace-stat-box">
              <span className="marketplace-stat-val">{selectedCount}</span>
              <span className="marketplace-stat-lbl">Selected</span>
            </div>
            <div className="marketplace-stat-box">
              <span className="marketplace-stat-val">{suggestedCount}</span>
              <span className="marketplace-stat-lbl">Suggested</span>
            </div>
          </div>
        </div>

        <form className="marketplace-ai-bar" onSubmit={handleAskMavenAi} data-testid="maven-ai-recommender-form">
          <div className="marketplace-ai-input-wrap">
            <RiMagicLine size={16} className="marketplace-ai-icon" />
            <input
              type="text"
              className="marketplace-ai-input"
              placeholder="e.g., Release my EP, plan a 5-city tour, and track royalties..."
              value={aiGoal}
              onChange={(e) => setAiGoal(e.target.value)}
              data-testid="maven-ai-goal-input"
            />
          </div>
          <button
            type="submit"
            className="marketplace-ai-btn"
            disabled={aiLoading}
            data-testid="maven-ai-ask-btn"
          >
            <RiSparklingLine size={15} />
            <span>{aiLoading ? 'Thinking...' : 'Ask Maven AI'}</span>
          </button>
        </form>

        {aiResult && (
          <div className="marketplace-ai-results" data-testid="maven-ai-results">
            <div className="marketplace-ai-summary-row">
              <span className="marketplace-ai-summary">{aiResult.stack_summary}</span>
              <button
                type="button"
                className="marketplace-ai-dismiss"
                onClick={() => setAiResult(null)}
                aria-label="Clear AI recommendations"
              >
                <RiCloseLine size={16} />
              </button>
            </div>
            <div className="marketplace-ai-grid">
              {(aiResult.recommendations || []).map((rec) => {
                const isBusy = busyAppId === rec.id;
                return (
                  <div key={rec.id} className="marketplace-ai-card" data-testid={`ai-rec-card-${rec.id}`}>
                    <div className="marketplace-ai-card-head">
                      <span className="marketplace-ai-card-name">{rec.name}</span>
                      <span className="marketplace-badge">{rec.category}</span>
                    </div>
                    <p className="marketplace-ai-card-reason">{rec.reason}</p>
                    <p className="marketplace-ai-card-step">
                      <strong>First step:</strong> {rec.first_step}
                    </p>
                    <div className="marketplace-card-actions">
                      <button
                        type="button"
                        className={`marketplace-btn ${rec.installed ? 'marketplace-btn-selected' : 'marketplace-btn-primary'}`}
                        disabled={isBusy}
                        onClick={() => handleToggleSelect(rec)}
                      >
                        {rec.installed ? (
                          <>
                            <RiCheckLine size={14} />
                            <span>Selected</span>
                          </>
                        ) : (
                          <span>Select</span>
                        )}
                      </button>
                      <button
                        type="button"
                        className="marketplace-btn marketplace-btn-ghost"
                        onClick={() => handleLaunch(rec.panel_id)}
                      >
                        <span>Open</span>
                        <RiExternalLinkLine size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Search & Filter Bar */}
      <div className="marketplace-controls">
        <div className="marketplace-filter-row">
          <div className="marketplace-search-wrap">
            <RiSearchLine size={15} className="marketplace-search-icon" />
            <input
              type="text"
              className="marketplace-search-input"
              placeholder="Search apps, features, or workflows..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              data-testid="marketplace-search-input"
            />
          </div>

          <select
            className="marketplace-persona-select"
            value={personaFilter}
            onChange={(e) => setPersonaFilter(e.target.value)}
            aria-label="Filter by persona"
            data-testid="marketplace-persona-select"
          >
            {PERSONA_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            className={`marketplace-filter-btn ${suggestedOnly ? 'is-active' : ''}`}
            onClick={() => setSuggestedOnly((v) => !v)}
            data-testid="marketplace-suggested-toggle"
          >
            <RiStarLine size={14} />
            <span>
              Suggested for {activePersonaLabel} ({suggestedCount})
            </span>
          </button>

          <button
            type="button"
            className="marketplace-filter-btn marketplace-select-suggested-btn"
            onClick={handleSelectAllSuggested}
            disabled={bulkBusy || suggestedCount === 0}
            data-testid="marketplace-select-all-suggested"
          >
            <RiCheckLine size={14} />
            <span>{bulkBusy ? 'Selecting...' : 'Select All Suggested'}</span>
          </button>

          <button
            type="button"
            className={`marketplace-filter-btn ${selectedOnly ? 'is-active' : ''}`}
            onClick={() => setSelectedOnly((v) => !v)}
            data-testid="marketplace-selected-toggle"
          >
            <span>{selectedOnly ? 'Showing Selected' : 'All Apps'}</span>
          </button>
        </div>

        {/* Category Pill Bar */}
        <div className="marketplace-category-bar" role="tablist" aria-label="App categories">
          {['All Categories', ...categories].map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                className={`marketplace-category-pill ${active ? 'is-active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
                data-testid={`marketplace-cat-${cat}`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <div className="marketplace-error" data-testid="marketplace-error">
          {error}
        </div>
      )}

      {/* App Cards Grid */}
      {loading ? (
        <div className="marketplace-empty" data-testid="marketplace-loading">
          Loading TuneMavens Marketplace...
        </div>
      ) : apps.length === 0 ? (
        <div className="marketplace-empty" data-testid="marketplace-empty">
          No apps match your current filters. Try clearing search or switching categories.
        </div>
      ) : (
        <div className="marketplace-grid" data-testid="marketplace-grid">
          {apps.map((app) => {
            const isBusy = busyAppId === app.id;
            return (
              <div
                key={app.id}
                className={`marketplace-card ${app.installed ? 'is-installed' : ''}`}
                data-testid={`marketplace-card-${app.id}`}
              >
                <div className="marketplace-card-top">
                  <div className="marketplace-card-heading">
                    <h3 className="marketplace-card-title">{app.name}</h3>
                    <span className="marketplace-card-category">{app.category}</span>
                  </div>
                  <div className="marketplace-card-pills">
                    <span className="marketplace-badge">
                      {app.credits_per_use > 0 ? `${app.credits_per_use} Credits` : app.badge || 'Included'}
                    </span>
                  </div>
                </div>

                {app.suggested_for_persona && (
                  <div
                    className="marketplace-suggested-badge"
                    data-testid={`marketplace-suggested-badge-${app.id}`}
                  >
                    <RiStarLine size={12} />
                    <span>Suggested for {app.suggested_persona_label}</span>
                  </div>
                )}

                <p className="marketplace-card-tagline">{app.tagline}</p>

                <ul className="marketplace-card-features">
                  {(app.features || []).slice(0, 3).map((feat, idx) => (
                    <li key={idx}>{feat}</li>
                  ))}
                </ul>

                <div className="marketplace-card-actions">
                  <button
                    type="button"
                    className={`marketplace-btn ${app.installed ? 'marketplace-btn-selected' : 'marketplace-btn-primary'}`}
                    disabled={isBusy}
                    onClick={() => handleToggleSelect(app)}
                    data-testid={`marketplace-select-${app.id}`}
                  >
                    {app.installed ? (
                      <>
                        <RiCheckLine size={14} />
                        <span>Selected</span>
                      </>
                    ) : (
                      <span>{isBusy ? 'Saving...' : 'Select App'}</span>
                    )}
                  </button>

                  <button
                    type="button"
                    className="marketplace-btn marketplace-btn-ghost"
                    onClick={() => setDetailApp(app)}
                    data-testid={`marketplace-info-${app.id}`}
                  >
                    <RiInformationLine size={14} />
                    <span>Info</span>
                  </button>

                  <button
                    type="button"
                    className="marketplace-btn marketplace-btn-ghost"
                    onClick={() => handleLaunch(app.panel_id)}
                    data-testid={`marketplace-open-${app.id}`}
                  >
                    <span>Open</span>
                    <RiExternalLinkLine size={13} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Detail Modal */}
      {detailApp && (
        <div
          className="marketplace-modal-backdrop"
          onClick={() => setDetailApp(null)}
          data-testid="marketplace-detail-modal"
        >
          <div className="marketplace-modal" onClick={(e) => e.stopPropagation()}>
            <div className="marketplace-modal-head">
              <div>
                <div className="marketplace-card-category">{detailApp.category}</div>
                <h3 className="marketplace-modal-title">{detailApp.name}</h3>
              </div>
              <button
                type="button"
                className="marketplace-modal-close"
                onClick={() => setDetailApp(null)}
                aria-label="Close modal"
              >
                <RiCloseLine size={18} />
              </button>
            </div>

            <div className="marketplace-modal-badges">
              <span className="marketplace-badge">
                {detailApp.credits_per_use > 0 ? `${detailApp.credits_per_use} Credits / use` : detailApp.badge || 'Included'}
              </span>
              {detailApp.suggested_for_persona && (
                <span className="marketplace-suggested-badge">
                  <RiStarLine size={12} />
                  <span>Suggested for {detailApp.suggested_persona_label}</span>
                </span>
              )}
            </div>

            <p className="marketplace-modal-desc">{detailApp.description}</p>

            <div className="marketplace-modal-section">
              <div className="marketplace-modal-label">Key Capabilities</div>
              <ul className="marketplace-card-features">
                {(detailApp.features || []).map((feat, idx) => (
                  <li key={idx}>{feat}</li>
                ))}
              </ul>
            </div>

            <div className="marketplace-modal-actions">
              <button
                type="button"
                className={`marketplace-btn ${detailApp.installed ? 'marketplace-btn-selected' : 'marketplace-btn-primary'}`}
                disabled={busyAppId === detailApp.id}
                onClick={() => handleToggleSelect(detailApp)}
              >
                {detailApp.installed ? (
                  <>
                    <RiCheckLine size={14} />
                    <span>Selected</span>
                  </>
                ) : (
                  <span>Select App</span>
                )}
              </button>
              <button
                type="button"
                className="marketplace-btn marketplace-btn-ghost"
                onClick={() => {
                  const pid = detailApp.panel_id;
                  setDetailApp(null);
                  handleLaunch(pid);
                }}
              >
                <span>Open App</span>
                <RiExternalLinkLine size={13} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AppMarketplacePanel;
