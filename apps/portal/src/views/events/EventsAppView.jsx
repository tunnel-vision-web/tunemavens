import React, { useState, useEffect, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  RiCalendarEventFill,
  RiTicket2Fill,
  RiAddCircleFill,
  RiGroupFill,
  RiQrCodeFill,
  RiFundsBoxFill,
  RiArticleFill,
  RiCompass3Fill,
  RiCustomerService2Fill,
  RiSparklingFill,
  RiMenuLine,
  RiMenuFoldLine,
  RiMenuUnfoldLine,
  RiArrowLeftLine,
  RiShieldCheckFill,
  RiLockFill,
  RiSendPlane2Fill,
} from 'react-icons/ri';
import SEO from '../../components/common/SEO.jsx';
import AppHelpAiControls from '../../components/common/AppHelpAiControls.jsx';
import LiveEventsSection from '../../components/events/LiveEventsSection.jsx';
import MyPassesPanel from '../../components/events/MyPassesPanel.jsx';
import EventManagerPanel from '../../components/events/EventManagerPanel.jsx';
import EventsKnowledgePanel from '../../components/events/EventsKnowledgePanel.jsx';
import {
  EVENT_PERSONAS,
  getEventPermissions,
} from '../../data/eventsPermissions.js';
import {
  generateAiAssistantResponse,
  logUserActivity,
} from '../../services/userLifecycleMemory.js';
import { reconcileAllWithDatabase, syncUserPreferencesToDb } from '../../services/realtimeDbSync.js';
import { useRegion } from '../../RegionContext.jsx';
import { AUTHORITATIVE_EVENTS } from '../../data/authoritativeEvents.js';
import './EventsAppView.css';

const SIDEBAR_GROUPS = [
  {
    label: 'Discover & Attend',
    items: [
      {
        id: 'discover',
        label: 'Live & Upcoming',
        icon: RiCalendarEventFill,
        category: 'Event Directory',
        desc: 'Browse featured concerts, tours, masterclasses & Free-RSVP rooms.',
        perm: 'canDiscover',
      },
      {
        id: 'my-passes',
        label: 'My Passes & RSVPs',
        icon: RiTicket2Fill,
        category: 'Pass Wallet',
        desc: 'View QR entry passes, Free-RSVP confirmations & waitlist status.',
        perm: 'canViewMyPasses',
      },
    ],
  },
  {
    label: 'Host & Operations',
    items: [
      {
        id: 'create-event',
        label: 'Create & Configure',
        icon: RiAddCircleFill,
        category: 'Host Studio',
        desc: 'Launch Paid or Free-RSVP events with Seating/Standing & +1/+2 limits.',
        perm: 'canCreateEvent',
        badge: 'HOST',
      },
      {
        id: 'guest-lists',
        label: 'CRM Guest Lists',
        icon: RiGroupFill,
        category: 'Smart CRM',
        desc: 'Manage invited & confirmed guests, FIFO waitlists & VIP invites.',
        perm: 'canManageGuestList',
        badge: 'CRM',
      },
      {
        id: 'door-scanner',
        label: 'Door QR Scanner',
        icon: RiQrCodeFill,
        category: 'Gate Ops',
        desc: 'Scan and verify guest QR passes in real time at venue doors.',
        perm: 'canScanDoorPasses',
        badge: 'OPS',
      },
    ],
  },
  {
    label: 'Capital & Growth',
    items: [
      {
        id: 'tour-capital',
        label: 'Tour Capital & Links',
        icon: RiFundsBoxFill,
        category: 'Finance & Affiliates',
        desc: 'Tour underwriting, corporate brand flights & 90-day affiliate links.',
        perm: 'canCapitalOrAffiliate',
      },
    ],
  },
  {
    label: 'Knowledge & Support',
    items: [
      {
        id: 'articles',
        label: 'Articles & Insights',
        icon: RiArticleFill,
        category: 'Editorial',
        desc: 'Touring, cashless ticketing & live event industry articles.',
        perm: null,
      },
      {
        id: 'how-to',
        label: 'How-To Guides',
        icon: RiCompass3Fill,
        category: 'Playbooks',
        desc: 'Step-by-step interactive checklists & AI prompt starters.',
        perm: null,
      },
      {
        id: 'help',
        label: 'Get Help & Protocols',
        icon: RiCustomerService2Fill,
        category: 'Support & Docs',
        desc: 'Event protocols, help docs & direct Event Ops support tickets.',
        perm: null,
      },
      {
        id: 'ask-ai',
        label: 'Ask AI Concierge',
        icon: RiSparklingFill,
        category: 'AI-Assisted',
        desc: 'AI-Assisted guidance grounded in your persona and event context.',
        perm: null,
        badge: 'AI',
      },
    ],
  },
];

const FLAT_NAV_ITEMS = SIDEBAR_GROUPS.flatMap(g => g.items);

export default function EventsAppView({ sessionUser, embeddedInDashboard = false, onNavigateDashboardTab = null }) {
  const location = useLocation();
  const initialQueryTab = useMemo(() => {
    const params = new URLSearchParams(location.search);
    return params.get('tab') || null;
  }, [location.search]);

  const [simulatedRole, setSimulatedRole] = useState(null);
  const [liveUser, setLiveUser] = useState(sessionUser);
  const [liveEvents, setLiveEvents] = useState(AUTHORITATIVE_EVENTS);
  const [liveTracks, setLiveTracks] = useState([]);
  const [liveAssets, setLiveAssets] = useState([]);
  const [dbSyncState, setDbSyncState] = useState({ connected: false, syncing: true, syncedAt: null });

  const runDbReconciliation = React.useCallback(async (showFeedback = false) => {
    setDbSyncState(prev => ({ ...prev, syncing: true }));
    const result = await reconcileAllWithDatabase(sessionUser);
    if (result.events && result.events.length > 0) setLiveEvents(result.events);
    if (result.tracks) setLiveTracks(result.tracks);
    if (result.assets) setLiveAssets(result.assets);
    if (result.user) setLiveUser(prev => ({ ...(prev || {}), ...result.user }));
    setDbSyncState({ connected: result.connected, syncing: false, syncedAt: result.syncedAt });
    if (showFeedback) {
      showToast(result.connected ? 'Reconciled events, user, tracks & assets with live database.' : 'Offline fallback active — database unreachable.', result.connected ? 'success' : 'alert');
    }
  }, [sessionUser]);

  useEffect(() => {
    setLiveUser(sessionUser);
  }, [sessionUser]);

  const { country, language, currencyInfo } = useRegion();

  useEffect(() => {
    if (sessionUser?.id || sessionUser?._id || sessionUser?.email) {
      syncUserPreferencesToDb({
        preferred_country: country,
        preferred_language: language,
        preferred_currency: currencyInfo?.currency || 'USD',
      });
    }
  }, [country, language, currencyInfo?.currency, sessionUser?.id, sessionUser?._id, sessionUser?.email]);

  useEffect(() => {
    runDbReconciliation(false);
    const interval = setInterval(() => runDbReconciliation(false), 30000);
    return () => clearInterval(interval);
  }, [runDbReconciliation]);

  const { personaId, persona, permissions, isAdmin } = useMemo(
    () => getEventPermissions(liveUser || sessionUser, simulatedRole),
    [liveUser, sessionUser, simulatedRole]
  );

  // Effective user object passed to child components (respects admin persona simulation)
  const effectiveUser = useMemo(() => {
    const baseUser = liveUser || sessionUser;
    if (!baseUser) return null;
    if (simulatedRole && isAdmin) {
      return {
        ...baseUser,
        role: simulatedRole,
        original_role: 'admin',
        simulated_role: simulatedRole !== 'admin' ? simulatedRole : null,
      };
    }
    return baseUser;
  }, [liveUser, sessionUser, simulatedRole, isAdmin]);

  const [activeTab, setActiveTab] = useState(initialQueryTab || persona.defaultTab || 'discover');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const [hoveredItem, setHoveredItem] = useState(null);
  const [tooltipTop, setTooltipTop] = useState(0);
  const [toast, setToast] = useState(null);

  // Inline Ask AI Concierge State
  const [aiMessages, setAiMessages] = useState(() => {
    const init = generateAiAssistantResponse('hello', effectiveUser, 'events', []);
    return [{ id: 'init', sender: 'assistant', text: init.reply }];
  });
  const [aiInput, setAiInput] = useState('');

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4200);
  };

  useEffect(() => {
    logUserActivity(effectiveUser, 'events_app_view', { tab: activeTab, persona: personaId });
  }, [activeTab, personaId]);

  const checkPerm = (permKey) => {
    if (!permKey) return true;
    if (permKey === 'canCapitalOrAffiliate') {
      return permissions.canSponsorOrUnderwrite || permissions.canAccessAffiliateLinks;
    }
    return Boolean(permissions[permKey]);
  };

  const handleSelectTab = (item) => {
    setActiveTab(item.id);
    setMobileExpanded(false);
    setHoveredItem(null);
  };

  const handleAskAiPrompt = (promptText) => {
    if (!promptText?.trim()) return;
    const userMsg = { id: `u-${Date.now()}`, sender: 'user', text: promptText };
    const resp = generateAiAssistantResponse(promptText, effectiveUser, activeTab || 'events', aiMessages);
    const botMsg = { id: `a-${Date.now() + 1}`, sender: 'assistant', text: resp.reply };
    setAiMessages(prev => [...prev, userMsg, botMsg]);
    setActiveTab('ask-ai');
  };

  const handleAiSubmit = (e) => {
    e.preventDefault();
    if (!aiInput.trim()) return;
    handleAskAiPrompt(aiInput.trim());
    setAiInput('');
  };

  const activeNavMeta = FLAT_NAV_ITEMS.find(i => i.id === activeTab) || FLAT_NAV_ITEMS[0];

  return (
    <div className={`events-app-shell ${embeddedInDashboard ? 'embedded' : ''}`} data-testid="events-app-shell">
      <SEO
        title="TuneMavens Event App | Live Concerts, Free-RSVP & Tour Operations"
        description="Persona-driven event management, live concert ticketing, M-Pesa & TunePay passes, Smart CRM guest lists, and AI-Assisted event guides."
      />

      {!embeddedInDashboard && mobileExpanded && (
        <div
          className="events-sidebar-backdrop"
          onClick={() => setMobileExpanded(false)}
          aria-hidden="true"
        />
      )}

      {/* ==================== RESPONSIVE SIDEBAR (Standalone Route Only) ==================== */}
      {!embeddedInDashboard && (
      <aside
        className={`events-sidebar ${sidebarCollapsed ? 'collapsed' : ''} ${mobileExpanded ? 'mobile-expanded' : ''}`}
        data-testid="events-sidebar"
      >
        <div className="events-sidebar-header">
          <Link to="/" className="events-brand-lockup" title="TuneMavens Home">
            <div className="events-brand-icon">
              <RiCalendarEventFill />
            </div>
            {(!sidebarCollapsed || mobileExpanded) && (
              <div className="events-brand-text">
                <span className="events-brand-title">TuneEvents</span>
                <span className="events-brand-sub">Live &amp; Tour OS</span>
              </div>
            )}
          </Link>
          <button
            type="button"
            className="events-sidebar-collapse-btn"
            onClick={() => {
              if (window.innerWidth <= 768) {
                setMobileExpanded(false);
              } else {
                setSidebarCollapsed(prev => !prev);
              }
            }}
            title={sidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          >
            {sidebarCollapsed ? <RiMenuUnfoldLine /> : <RiMenuFoldLine />}
          </button>
        </div>

        <div className="events-sidebar-scroll">
          {SIDEBAR_GROUPS.map(group => (
            <div key={group.label} className="events-nav-group">
              <div className="events-nav-group-label">{group.label}</div>
              {group.items.map(item => {
                const Icon = item.icon;
                const allowed = checkPerm(item.perm);
                const isActive = activeTab === item.id;
                return (
                  <div
                    key={item.id}
                    className="events-nav-item-wrap"
                    onMouseEnter={(e) => {
                      if (sidebarCollapsed && !mobileExpanded) {
                        const rect = e.currentTarget.getBoundingClientRect();
                        setTooltipTop(rect.top);
                        setHoveredItem(item);
                      }
                    }}
                    onMouseLeave={() => setHoveredItem(null)}
                  >
                    <button
                      type="button"
                      className={`events-nav-item ${isActive ? 'active' : ''} ${!allowed ? 'locked' : ''}`}
                      onClick={() => handleSelectTab(item)}
                      data-testid={`events-nav-${item.id}`}
                    >
                      <span className="events-nav-item-left">
                        <Icon className="events-nav-icon" />
                        <span className="events-nav-label">{item.label}</span>
                      </span>
                      {!allowed ? (
                        <span className="events-nav-badge lock"><RiLockFill /></span>
                      ) : item.badge ? (
                        <span className="events-nav-badge">{item.badge}</span>
                      ) : null}
                    </button>
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        <div className="events-sidebar-footer">
          <div className="events-persona-card">
            <span className="events-persona-chip" style={{ color: persona.color }}>
              <RiShieldCheckFill /> {persona.shortLabel} · {persona.badge}
            </span>
            <span style={{ fontSize: '11px', color: '#94a3b8', lineHeight: 1.35 }}>
              {permissions.canCreateEvent ? 'Host + Attendee Permissions' : 'Attendee & Discovery Permissions'}
            </span>
          </div>
          <Link to="/dashboard" className="events-back-pill" data-testid="events-back-to-portal">
            <RiArrowLeftLine />
            <span>Back to Main Portal</span>
          </Link>
        </div>
      </aside>
      )}

      {/* Floating Tooltip for Collapsed Icon Rail */}
      {!embeddedInDashboard && sidebarCollapsed && !mobileExpanded && hoveredItem && (
        <div className="events-collapsed-tooltip" style={{ top: Math.min(tooltipTop, window.innerHeight - 130) }}>
          <div className="events-collapsed-tooltip-cat">
            {activeTab === hoveredItem.id && <span className="events-collapsed-tooltip-dot" />}
            {hoveredItem.category}
          </div>
          <div className="events-collapsed-tooltip-title">{hoveredItem.label}</div>
          <div className="events-collapsed-tooltip-desc">{hoveredItem.desc}</div>
        </div>
      )}

      {/* ==================== MAIN WORKSPACE ==================== */}
      <div className="events-main">
        {/* Sticky Topbar + Horizontal Menu (Smart CRM-style when embedded in Dashboard) */}
        <div className="events-sticky-chrome">
        <header className="events-topbar" data-testid="events-topbar">
          <div className="events-topbar-left">
            {!embeddedInDashboard && (
            <button
              type="button"
              className="events-mobile-toggle-btn"
              onClick={() => setMobileExpanded(true)}
              aria-label="Open Event Sidebar"
              data-testid="events-mobile-toggle"
            >
              <RiMenuLine />
            </button>
            )}
            <div className="events-topbar-title-group">
              <span className="events-topbar-eyebrow">{activeNavMeta.category}</span>
              <h1 className="events-topbar-title">{activeNavMeta.label}</h1>
            </div>
          </div>

          <div className="events-topbar-right">
            <button
              type="button"
              className="events-btn-secondary"
              style={{ padding: '6px 10px', fontSize: '11.5px', borderColor: dbSyncState.connected ? 'rgba(16,185,129,0.45)' : 'rgba(245,158,11,0.45)', color: dbSyncState.connected ? '#10b981' : '#f59e0b' }}
              onClick={() => runDbReconciliation(true)}
              title="Reconcile events, user profile, preferences, tracks & assets with MongoDB"
              data-testid="events-db-sync-btn"
            >
              <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: dbSyncState.connected ? '#10b981' : '#f59e0b' }} />
              {dbSyncState.syncing ? 'Syncing DB...' : (dbSyncState.connected ? 'DB Synced' : 'Reconnect DB')}
            </button>

            <div className="events-persona-pill" style={{ borderColor: `${persona.color}55` }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: persona.color }} />
              <span>{persona.shortLabel}</span>
            </div>

            {isAdmin && (
              <select
                aria-label="Admin Persona Switcher"
                className="events-select"
                value={personaId}
                onChange={(e) => {
                  const nextRole = e.target.value;
                  setSimulatedRole(nextRole);
                  showToast(`Switched Event App view to ${nextRole.toUpperCase()} persona.`, 'success');
                }}
                data-testid="events-persona-switcher"
              >
                {EVENT_PERSONAS.map(p => (
                  <option key={p.id} value={p.id}>
                    View as: {p.label}
                  </option>
                ))}
              </select>
            )}

            <AppHelpAiControls
              activeTab={activeTab}
              activeContext="events"
              sessionUser={effectiveUser}
              onNavigateTab={(t) => setActiveTab(t)}
            />
          </div>
        </header>

        {embeddedInDashboard && (
          <nav className="events-horizontal-nav" aria-label="Events App Sections" data-testid="events-horizontal-nav">
            {FLAT_NAV_ITEMS.map(item => {
              const Icon = item.icon;
              const allowed = checkPerm(item.perm);
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`events-horizontal-tab ${isActive ? 'active' : ''} ${!allowed ? 'locked' : ''}`}
                  onClick={() => handleSelectTab(item)}
                  data-testid={`events-tab-${item.id}`}
                >
                  <Icon size={14} />
                  <span>{item.label}</span>
                  {!allowed && <RiLockFill size={11} />}
                </button>
              );
            })}
          </nav>
        )}
        </div>

        {/* Main Content */}
        <main className="events-workspace">
          {/* Persona-Driven Hero Banner */}
          <section
            className="events-persona-banner"
            style={{ borderLeftColor: persona.color }}
            data-testid="events-persona-banner"
          >
            <div>
              <span className="events-topbar-eyebrow" style={{ color: persona.color }}>
                {persona.label} · {persona.badge}
              </span>
              <h2 className="events-persona-banner-title">
                TuneMavens Event &amp; Live Tour Console
              </h2>
              <p className="events-persona-banner-desc">{persona.tagline}</p>
            </div>
            <div className="events-persona-actions">
              {permissions.canCreateEvent && (
                <button className="events-btn-primary" onClick={() => setActiveTab('create-event')}>
                  <RiAddCircleFill /> Launch Event
                </button>
              )}
              {permissions.canManageGuestList && (
                <button className="events-btn-secondary" onClick={() => setActiveTab('guest-lists')}>
                  <RiGroupFill /> Guest Lists
                </button>
              )}
              {permissions.canViewMyPasses && (
                <button className="events-btn-secondary" onClick={() => setActiveTab('my-passes')}>
                  <RiTicket2Fill /> My Passes
                </button>
              )}
              <button className="events-btn-ai" onClick={() => setActiveTab('ask-ai')}>
                <RiSparklingFill /> Ask AI
              </button>
            </div>
          </section>

          {/* Active Module View */}
          {activeTab === 'discover' && (
            <LiveEventsSection sessionUser={effectiveUser} />
          )}

          {activeTab === 'my-passes' && (
            <MyPassesPanel
              sessionUser={effectiveUser}
              permissions={permissions}
              liveEvents={liveEvents}
              onRefreshDb={() => runDbReconciliation(false)}
              onNotify={showToast}
              onNavigateTab={setActiveTab}
              onOpenCrm={onNavigateDashboardTab ? () => onNavigateDashboardTab('crm') : null}
            />
          )}

          {(activeTab === 'create-event' || activeTab === 'guest-lists' || activeTab === 'door-scanner' || activeTab === 'tour-capital') && (
            <EventManagerPanel
              mode={activeTab}
              sessionUser={effectiveUser}
              persona={persona}
              permissions={permissions}
              liveEvents={liveEvents}
              liveTracks={liveTracks}
              liveAssets={liveAssets}
              onRefreshDb={() => runDbReconciliation(false)}
              onNotify={showToast}
              onNavigateTab={setActiveTab}
              onOpenCrm={onNavigateDashboardTab ? () => onNavigateDashboardTab('crm') : null}
            />
          )}

          {(activeTab === 'articles' || activeTab === 'how-to' || activeTab === 'help') && (
            <EventsKnowledgePanel
              mode={activeTab}
              sessionUser={effectiveUser}
              onNotify={showToast}
              onAskAiPrompt={handleAskAiPrompt}
            />
          )}

          {activeTab === 'ask-ai' && (
            <div className="events-panel" data-testid="events-ask-ai-panel">
              <div className="events-panel-header">
                <h2 className="events-panel-title">
                  <RiSparklingFill style={{ color: '#7c3aed' }} /> AI-Assisted Event Concierge
                </h2>
                <span className="events-nav-badge">PERSONA-AWARE MEMORY</span>
              </div>
              <p style={{ color: '#94a3b8', fontSize: '13.5px', marginBottom: '16px' }}>
                Ask questions about live ticketing, M-Pesa / TunePay checkout, Free-RSVP strict +1/+2 guest limits, FIFO waitlists, or tour capital underwriting.
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
                {[
                  'How do Free-with-RSVP reservations and guest limits work?',
                  'How does the capacity-gated FIFO waitlist work?',
                  'How do Admin Featured Events and multi-talent EPKs work?',
                  'How does tour advance underwriting work?',
                ].map((starter, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className="events-btn-secondary"
                    style={{ fontSize: '12px', padding: '6px 10px' }}
                    onClick={() => handleAskAiPrompt(starter)}
                  >
                    {starter}
                  </button>
                ))}
              </div>

              <div style={{
                background: '#060813',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '3px',
                padding: '16px',
                maxHeight: '380px',
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                marginBottom: '14px',
              }}>
                {aiMessages.map(msg => (
                  <div
                    key={msg.id}
                    style={{
                      alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                      maxWidth: '82%',
                      background: msg.sender === 'user' ? '#7c3aed' : '#13172e',
                      color: '#f8fafc',
                      padding: '10px 14px',
                      borderRadius: '3px',
                      border: msg.sender === 'user' ? 'none' : '1px solid rgba(34,211,238,0.25)',
                      fontSize: '13.5px',
                      lineHeight: 1.55,
                      whiteSpace: 'pre-wrap',
                    }}
                  >
                    {msg.text}
                  </div>
                ))}
              </div>

              <form onSubmit={handleAiSubmit} style={{ display: 'flex', gap: '10px' }}>
                <input
                  className="events-input"
                  value={aiInput}
                  onChange={e => setAiInput(e.target.value)}
                  placeholder="Ask the AI-Assisted Event Concierge..."
                />
                <button type="submit" className="events-btn-ai">
                  <RiSendPlane2Fill /> Send
                </button>
              </form>
            </div>
          )}
        </main>
      </div>

      {/* High-Contrast Analogous Toast */}
      {toast && (
        <div className={`events-toast ${toast.type === 'alert' ? 'alert' : ''}`} role="status">
          <span className="events-toast-tag">{toast.type === 'alert' ? 'ALERT' : 'SUCCESS'}</span>
          <span style={{ fontSize: '13px', fontWeight: 500 }}>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
