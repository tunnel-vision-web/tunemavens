import React, { useState, useEffect, useRef, useMemo } from 'react';
import { HashRouter as Router, Routes, Route, Link, useLocation, useNavigate, Navigate } from 'react-router-dom';
import { 
  RiCompass3Line, RiListCheck, RiFolderMusicLine, RiBriefcaseLine, 
  RiUpload2Line, RiSparklingLine, RiGlobalLine, RiCheckDoubleLine, 
  RiSearchLine, RiSendPlaneFill, RiExchangeDollarLine, RiTimerLine,
  RiArrowLeftSFill, RiArrowRightSFill, RiFileListLine, RiQuestionLine,
  RiNetflixFill, RiMovieLine, RiVolumeUpFill, RiMusicFill, RiUserFill,
  RiPlayFill, RiPauseFill, RiAlertLine, RiCheckLine, RiLoader4Line, RiMenuFill, RiCloseFill,
  RiLockLine, RiDownloadLine, RiBellFill, RiArrowDownSFill, RiSettings3Fill, RiShieldFill, RiShieldCheckFill, RiLogoutBoxRFill, RiCoinsFill,
  RiFileTextFill, RiMenuUnfoldLine, RiMenuFoldLine, RiHomeFill
} from 'react-icons/ri';
import { 
   SiApplemusic, SiYoutube, SiTiktok, SiTidal, SiDeezer 
} from 'react-icons/si';
import { FaAmazon } from 'react-icons/fa';
import smLogo from './assets/syncmavens-logo.png';
import smIcon from './assets/syncmavens-icon.png';
import MavenAssistantOverlay from './components/MavenAssistantOverlay.jsx';
import BetaBadge from './components/common/BetaBadge.jsx';
import AppComingSoonModal from './components/common/AppComingSoonModal.jsx';
import './App.css';

// Import local hero backgrounds copied and generated for syncmavens
import syncPlacementHero from './assets/images/sync_placement_hero.png';
import creatorCatalogHero from './assets/images/creator_catalog_hero.png';
import splitsCascadeHero from './assets/images/splits_cascade_hero.png';
import headerApps from './assets/images/header_apps.png';
import headerPricing from './assets/images/header_pricing.png';
import headerPricingWestern from './assets/images/header_pricing_western.png';
import interstellarHeader from './assets/images/interstellar_header.png';
import SyncMarketplacePanel from './SyncMarketplacePanel.jsx';
import SyncBriefCreationWizard from './SyncBriefCreationWizard.jsx';
import SyncBriefPitchWizard from './SyncBriefPitchWizard.jsx';
import FeaturedEventRow from './components/FeaturedEventRow.jsx';
import CreditReloadModal from './components/common/CreditReloadModal.jsx';
import AppHelpAiControls, { GetHelpAskAiButtons } from './components/common/AppHelpAiControls.jsx';
import {
  AffiliatePayoutSettingsModal,
  AffiliateReferralLinkModal,
  AffiliateDirectTalentModal
} from './components/affiliates/AffiliateActionModals.jsx';
import AffiliateAdminPanel from './components/affiliates/AffiliateAdminPanel.jsx';
import AdminTeamRosterPanel from './components/admin/AdminTeamRosterPanel.jsx';
import LabelTeamRosterPanel from './components/label/LabelTeamRosterPanel.jsx';
import TuneLedgerSplitCascadePanel from './components/splits/TuneLedgerSplitCascadePanel.jsx';
import MyContractsPanel from './components/contracts/MyContractsPanel.jsx';
import { DEFAULT_ACTIVE_APPS_BY_ROLE, reconcileUserApps } from './lib/activatedApps.js';
import { authApi, tokenStore, getIntermavenApiBase } from './lib/api.js';
import LoginView from './views/auth/LoginView.jsx';
import RegisterView from './views/auth/RegisterView.jsx';
import LegalPoliciesView from './views/LegalPoliciesView.jsx';
import RegionSwitcher from './RegionSwitcher.jsx';
import { getUnifiedCatalog, saveUnifiedCatalog, AUTHORITATIVE_CATALOG_TRACKS } from './data/authoritativeCatalog';

export const PERSONA_ROLES = [
  { id: 'admin', label: 'Administrator', shortLabel: 'Admin', shortDesc: 'All 14 apps & admin panels', icon: RiShieldFill, color: '#38bdf8' },
  { id: 'affiliate', label: 'Affiliate Partner', shortLabel: 'Affiliate', shortDesc: 'Links, Matrix & Payouts', icon: RiExchangeDollarLine, color: '#22d3ee' },
  { id: 'creator', label: 'Creator / Artist', shortLabel: 'Creator', shortDesc: 'EPK, Catalog, Splits', icon: RiMusicFill, color: '#22d3ee' },
  { id: 'label', label: 'Record Label', shortLabel: 'Label', shortDesc: 'Roster, Rights, Splits & Sync', icon: RiFolderMusicLine, color: '#a855f7' },
  { id: 'supervisor', label: 'Music Supervisor', shortLabel: 'Supervisor', shortDesc: 'Sync Briefs & Escrow', icon: RiCompass3Line, color: '#ec4899' },
  { id: 'dj', label: 'DJ / Curator', shortLabel: 'DJ', shortDesc: 'DJ Pool & Library', icon: RiVolumeUpFill, color: '#f59e0b' },
  { id: 'media_house', label: 'Media House', shortLabel: 'Media House', shortDesc: 'Sync, Broadcast & Ads', icon: RiGlobalLine, color: '#10b981' },
  { id: 'corporate', label: 'Corporate Brand', shortLabel: 'Corporate', shortDesc: 'Ad flights & Sponsorships', icon: RiBriefcaseLine, color: '#f97316' },
  { id: 'consumer', label: 'Consumer / Fan', shortLabel: 'Consumer', shortDesc: 'Player, Library & Tips', icon: RiUserFill, color: '#6366f1' },
];

const EXTENSIVE_GENRES = [
  "Synthwave", "Neo-Classical", "Orchestral Cinematic", "Indie Rock", 
  "Lofi Chillhop", "Electro House", "Afrobeats", "Trap / Hip-Hop", 
  "Industrial Cyberpunk", "Progressive Trance", "Gqom", "Amapiano", 
  "Shoegaze", "Dark Techno", "Phonk", "Pop", "Indie Folk", 
  "Future Bass", "Dubstep", "Classic Soul", "Jazz Fusion", "Deep House"
];

const SLIDES = [
  { 
    dot: '#00f2fe', 
    badge: 'For Music Supervisors',
    hLine1: 'Need music for a film, ad or game?',
    hLine2: 'Post a brief.',
    hLine2Color: '#00f2fe',
    s: 'Get tracks you can license in days, with the rights already sorted. Free to post. You pay only when you approve a track.',
    b1: 'Post a brief',
    b1action: '/post-brief',
    b2: 'See open briefs',
    b2action: '/opportunities'
  },
  { 
    dot: '#8b5cf6', 
    badge: 'For Artists',
    hLine1: 'Make music?',
    hLine2: 'Get it in front of supervisors.',
    hLine2Color: '#8b5cf6',
    s: 'Browse open music requests, submit your track in minutes, and keep 90% on standard briefs (or 52.5% on guaranteed placement deals).',
    b1: 'See open briefs',
    b1action: '/opportunities',
    b2: 'How it works',
    b2action: '/how-it-works'
  }
];

const SAMPLE_BRIEFS = [];

const INITIAL_CATALOG = [
  { id: 101, title: "Midnight Sun", artist: "Hologram Club", genre: "Synthwave", duration: "4:12", status: "Approved" },
  { id: 102, title: "Resonance", artist: "Aether Echo", genre: "Neo-Classical", duration: "3:28", status: "Approved" },
];

const INITIAL_PITCHES = [];

import LocaleWelcomeBanner from './components/common/LocaleWelcomeBanner.jsx';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    console.error("SyncMavens ErrorBoundary caught an error:", error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#060813',
          color: '#f8fafc',
          padding: '24px',
          textAlign: 'center'
        }}>
          <div style={{
            background: '#0b0f1e',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '3px',
            padding: '32px',
            maxWidth: '480px',
            width: '100%'
          }}>
            <h2 style={{ fontSize: '18px', fontWeight: 700, color: '#f8fafc', marginBottom: '8px' }}>Something went wrong</h2>
            <p style={{ fontSize: '13px', color: '#94a3b8', lineHeight: 1.5, marginBottom: '20px' }}>
              The application encountered an unexpected error. You can reload the view or return to the landing page.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button
                type="button"
                onClick={() => {
                  this.setState({ hasError: false, error: null });
                  window.location.hash = '#/';
                  window.location.reload();
                }}
                style={{
                  background: 'transparent',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  color: '#e2e8f0',
                  padding: '8px 16px',
                  borderRadius: '3px',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Return to Home
              </button>
              <button
                type="button"
                onClick={() => {
                  this.setState({ hasError: false, error: null });
                  window.location.reload();
                }}
                style={{
                  background: '#22d3ee',
                  border: 'none',
                  color: '#060813',
                  padding: '8px 18px',
                  borderRadius: '3px',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                Reload
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <Router>
      <LocaleWelcomeBanner />
      <ErrorBoundary>
        <AppContent />
      </ErrorBoundary>
    </Router>
  );
}

function AppContent() {
  const location = useLocation();
  const navigate = useNavigate();
  const isDashboardRoute = location.pathname.startsWith('/dashboard');

  const [collapsed, setCollapsed] = useState(() => typeof window !== 'undefined' ? window.innerWidth <= 1024 : false);
  const [windowWidth, setWindowWidth] = useState(() => typeof window !== 'undefined' ? window.innerWidth : 1200);
  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isTabletOrMobile = windowWidth <= 1024;
  const isMobile = windowWidth <= 768;
  const isIconMenu = collapsed;
  const isMobileExpanded = isTabletOrMobile && !collapsed;

  // Futuristic Floating Tooltip for Icon Menu Mode
  const [hoveredNavItem, setHoveredNavItem] = useState(null);

  const handleNavItemMouseEnter = (id, item, e) => {
    if (!isIconMenu) return;
    if (!e || !e.currentTarget) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const category = item?.category || 'SyncMavens';
    const title = item?.label || item?.title || id;
    const desc = item?.desc || `Open ${title} in SyncMavens`;
    
    const tooltipEstimatedHeight = 70;
    const centerY = rect.top + rect.height / 2;
    const clampedTop = Math.max(20, Math.min(window.innerHeight - tooltipEstimatedHeight - 16, centerY));
    
    setHoveredNavItem({
      id,
      title,
      category,
      desc,
      isActive: activeTab === id,
      top: clampedTop,
      left: rect.right + 12
    });
  };

  const handleNavItemMouseLeave = () => {
    setHoveredNavItem(null);
  };

  const renderHoverTooltip = () => {
    if (!isIconMenu || !hoveredNavItem) return null;
    return (
      <div 
        className="sidebar-collapsed-tooltip"
        style={{
          top: `${hoveredNavItem.top}px`,
          left: `${hoveredNavItem.left}px`,
          transform: 'translateY(-50%)',
        }}
      >
        <div className="sidebar-tooltip-header">
          <span className="sidebar-tooltip-category">{hoveredNavItem.category}</span>
          {hoveredNavItem.isActive && (
            <span className="sidebar-tooltip-active-badge">
              <span className="sidebar-tooltip-active-dot" />
              ACTIVE
            </span>
          )}
        </div>
        <div className="sidebar-tooltip-title">{hoveredNavItem.title}</div>
        {hoveredNavItem.desc && (
          <div className="sidebar-tooltip-desc">{hoveredNavItem.desc}</div>
        )}
      </div>
    );
  };

  const [activeTab, setActiveTab] = useState('briefs');
  
  // Dashboard states
  const [briefs, setBriefs] = useState(SAMPLE_BRIEFS);
  const [selectedBrief, setSelectedBrief] = useState(null);
  const [publicPitchBrief, setPublicPitchBrief] = useState(null);
  const [pitchInput, setPitchInput] = useState('');
  const [submittedPitches, setSubmittedPitches] = useState({});
  const [myPitches, setMyPitches] = useState(INITIAL_PITCHES);
  
  // Catalog states (unified across TuneMavens, TuneStream, and SyncMavens)
  const [myCatalog, setMyCatalog] = useState(getUnifiedCatalog);
  const [catalogForm, setCatalogForm] = useState({ title: '', artist: '', genre: 'Synthwave', duration: '3:30' });
  const [ingestSuccess, setIngestSuccess] = useState(false);

  // Cross-app catalog synchronization listener
  useEffect(() => {
    const handleCatUpdate = (e) => {
      if (e.detail && Array.isArray(e.detail)) {
        setMyCatalog(e.detail);
      }
    };
    window.addEventListener('tunemavens:catalog_updated', handleCatUpdate);
    return () => window.removeEventListener('tunemavens:catalog_updated', handleCatUpdate);
  }, []);
  const [pitchesReceived, setPitchesReceived] = useState([
    { id: 201, date: "2026-07-12", briefTitle: "Summer Adventure Campaign", client: "Automotive TV Commercial", songTitle: "Midnight Sun", artist: "Hologram Club", rationale: "Upbeat drive and retro synth vibes will fit perfectly with the road trip scenes.", status: "Pending", disbursalStatus: "ESCROW HOLD" },
    { id: 202, date: "2026-07-13", briefTitle: "Untitled Cyberpunk Drama", client: "Netflix Series", songTitle: "Resonance", artist: "Aether Echo", rationale: "Melancholic classical elements build tension during the end credit sequences.", status: "Pending", disbursalStatus: "ESCROW HOLD" }
  ]);
  const [syncFeesInvoiced, setSyncFeesInvoiced] = useState(60000);
  const [accruedRoyalties, setAccruedRoyalties] = useState(15800);
  const [activeContractPitch, setActiveContractPitch] = useState(null);
  const [supervisorSignature, setSupervisorSignature] = useState('');
  const [briefForm, setBriefForm] = useState({ project: '', client: '', budget: '$10,000', genre: 'Synthwave / Phonk', mood: 'Action', deadline: '5 days left', description: '' });
  const [topbarSearch, setTopbarSearch] = useState('');
  const [briefPublishNotice, setBriefPublishNotice] = useState('');
  const [isPostBriefModalOpen, setIsPostBriefModalOpen] = useState(false);

  const [notifOpen, setNotifOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const notifRef = useRef(null);
  const accountRef = useRef(null);

  const [userCredits, setUserCredits] = useState(() => {
    const saved = localStorage.getItem('tunemavens_user_credits');
    return saved ? parseInt(saved, 10) : 600;
  });
  const [isCreditReloadOpen, setIsCreditReloadOpen] = useState(false);
  const [isPayoutSettingsModalOpen, setIsPayoutSettingsModalOpen] = useState(false);
  const [isReferralLinkModalOpen, setIsReferralLinkModalOpen] = useState(false);
  const [isDirectTalentModalOpen, setIsDirectTalentModalOpen] = useState(false);

  const [notifications, setNotifications] = useState([
    {
      id: 'aff_payout',
      title: 'Partner Payout Rails & Mobile STK',
      body: 'Connect M-Pesa STK or Bank to receive weekly automatic payouts.',
      actionText: 'Settings',
      actionType: 'payout',
      read: false,
      at: '1m ago'
    },
    {
      id: 'aff_link',
      title: '90-Day Referral Link & Share Suite',
      body: 'Earn 3%–12% commission on music sales, sync licensing, and EPKs.',
      actionText: 'Get Link',
      actionType: 'link',
      read: false,
      at: '5m ago'
    },
    {
      id: 'aff_talent',
      title: 'Directly Onboard Creators & Labels',
      body: 'Add talent directly to your network with 0 credit deduction.',
      actionText: 'Add Talent',
      actionType: 'talent',
      read: false,
      at: '15m ago'
    },
    {
      id: 'aff_guide',
      title: 'Recommended Reading: Partner Playbook',
      body: 'Commission matrix and promotional standards (Optional reading).',
      actionText: 'Read Guide',
      actionType: 'guide',
      read: false,
      at: '30m ago'
    }
  ]);

  // FAQ state
  const [openFaq, setOpenFaq] = useState(null);

  const [activeArtist, setActiveArtist] = useState(() => {
    try {
      const saved = localStorage.getItem('tunemavens_active_artist');
      return saved ? JSON.parse(saved) : null;
    } catch (_) {
      return null;
    }
  });

  const handleSwitchArtist = (artist) => {
    if (!artist) return;
    setActiveArtist(artist);
    try {
      localStorage.setItem('tunemavens_active_artist', JSON.stringify(artist));
    } catch (_) {}
  };

  // Match Simulator states
  const [simulatorForm, setSimulatorForm] = useState({ title: '', artist: '', genre: 'Synthwave', mood: 'Action', vocals: 'Instrumental' });
  const [simulating, setSimulating] = useState(false);
  const [simStep, setSimStep] = useState(0);
  const [simReport, setSimReport] = useState(null);
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  // Splits Calculator states
  const [buyoutFee, setBuyoutFee] = useState(15000);
  const [writerSplit, setWriterSplit] = useState(50);
  const [producerSplit, setProducerSplit] = useState(50);

  // Sliding Hero states
  const [currentSlide, setCurrentSlide] = useState(0);
  const [slideState, setSlideState] = useState('in');
  const [progress, setProgress] = useState(0);
  const [titleHovered, setTitleHovered] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(() => localStorage.getItem('syncmavens_logged_in') === 'true' || !!sessionStorage.getItem('syncmavens_session'));
  const [hydratingSso, setHydratingSso] = useState(() => !localStorage.getItem('syncmavens_logged_in') && !sessionStorage.getItem('syncmavens_session') && Boolean(tokenStore.get()));
  const [userRole, setUserRole] = useState(() => localStorage.getItem('syncmavens_user_role') || 'creator');
  const [userName, setUserName] = useState(() => localStorage.getItem('syncmavens_user_name') || 'Creator Pro');
  const [userEmail, setUserEmail] = useState(() => localStorage.getItem('syncmavens_user_email') || 'creator@tunemavens.com');

  const [lastNonAuthPath, setLastNonAuthPath] = useState('/');
  const isAuthModalActive = location.pathname === '/login' || location.pathname === '/register';

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileNavOpen(false);
    setOpenDropdown(null);
  }, [location.pathname]);

  // Close mobile drawer if viewport is resized back to desktop
  useEffect(() => {
    if (!isTabletOrMobile && mobileNavOpen) {
      setMobileNavOpen(false);
      setOpenDropdown(null);
    }
  }, [isTabletOrMobile, mobileNavOpen]);

  useEffect(() => {
    if (location.pathname !== '/login' && location.pathname !== '/register') {
      setLastNonAuthPath(location.pathname);
    }
  }, [location.pathname]);

  const backgroundLocation = isAuthModalActive ? { pathname: lastNonAuthPath } : location;

  const handleBackdropClose = (e) => {
    if (e.target.className && e.target.className.includes('auth-modal-overlay-wrapper')) {
      if (window.history.state && window.history.state.idx > 0) {
        navigate(-1);
      } else {
        navigate(lastNonAuthPath || '/');
      }
    }
  };

  // Restore authenticated session from TuneMavens / Intermaven storage or cross-app SSO ?token=
  useEffect(() => {
    const saved = sessionStorage.getItem('syncmavens_session') || sessionStorage.getItem('tunemavens_session') || localStorage.getItem('tunemavens_saved_user');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.email) {
          setIsLoggedIn(true);
          if (parsed.role) setUserRole(parsed.role);
          if (parsed.name) setUserName(parsed.name);
          if (parsed.email) setUserEmail(parsed.email);
          if (parsed.credits) setUserCredits(parsed.credits);
        }
      } catch (_) {}
    }

    let cancelled = false;
    const initToken = tokenStore.get();
    if (initToken) {
      authApi.me(initToken).then((user) => {
        if (cancelled) return;
        if (user && (user.email || user.id)) {
          handleLogin(user);
        }
      }).catch(() => {
        if (!cancelled) setHydratingSso(false);
      }).finally(() => {
        if (!cancelled) setHydratingSso(false);
      });
    } else {
      setHydratingSso(false);
    }
    return () => { cancelled = true; };
  }, []);

  const handleLogin = (user) => {
    const reconciled = reconcileUserApps(user);
    setIsLoggedIn(true);
    setUserRole(reconciled.role || 'creator');
    setUserName(reconciled.name || 'Creator Pro');
    setUserEmail(reconciled.email || 'creator@tunemavens.com');
    if (reconciled.credits) setUserCredits(reconciled.credits);
    localStorage.setItem('syncmavens_logged_in', 'true');
    localStorage.setItem('syncmavens_user_role', reconciled.role || 'creator');
    localStorage.setItem('syncmavens_user_name', reconciled.name || 'Creator Pro');
    localStorage.setItem('syncmavens_user_email', reconciled.email || 'creator@tunemavens.com');
    sessionStorage.setItem('syncmavens_session', JSON.stringify(reconciled));
    sessionStorage.setItem('tunemavens_session', JSON.stringify(reconciled));
    localStorage.setItem('tunemavens_saved_user', JSON.stringify(reconciled));
    if (reconciled.role === 'supervisor') {
      setActiveTab('briefs_mgmt');
    } else {
      setActiveTab('briefs');
    }
  };

  const handleLogout = async () => {
    const currentToken = tokenStore.get();
    setIsLoggedIn(false);
    localStorage.removeItem('syncmavens_logged_in');
    localStorage.removeItem('tunemavens_saved_user');
    sessionStorage.removeItem('syncmavens_session');
    sessionStorage.removeItem('tunemavens_session');
    tokenStore.clear();
    try {
      await Promise.race([
        authApi.logout?.(currentToken) || Promise.resolve(),
        new Promise((resolve) => setTimeout(resolve, 800)),
      ]);
    } catch (_) {}
    // Navigate home locally (intermaven.io does not expose /api/auth/sso/logout;
    // authApi.logout() already revokes the shared session via logged_out_at in MongoDB).
    navigate('/');
  };

  useEffect(() => {
    let lastCheckedAt = 0;

    const clearAuthState = () => {
      tokenStore.clear();
      try { localStorage.removeItem('syncmavens_logged_in'); } catch (_) {}
      try { localStorage.removeItem('tunemavens_saved_user'); } catch (_) {}
      try { sessionStorage.removeItem('syncmavens_session'); } catch (_) {}
      try { sessionStorage.removeItem('tunemavens_session'); } catch (_) {}
      setIsLoggedIn(false);
    };

    const verifySession = () => {
      const token = tokenStore.get();
      if (!token) return;
      const now = Date.now();
      if (now - lastCheckedAt < 2000) return;
      lastCheckedAt = now;
      authApi.me(token).catch((err) => {
        if (err?.status === 401) {
          clearAuthState();
        }
      });
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        verifySession();
      }
    };

    window.addEventListener('tunemavens:unauthorized', clearAuthState);
    window.addEventListener('focus', verifySession);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.removeEventListener('tunemavens:unauthorized', clearAuthState);
      window.removeEventListener('focus', verifySession);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  const savedSessionUser = (() => {
    try {
      const saved = sessionStorage.getItem('syncmavens_session') || sessionStorage.getItem('tunemavens_session') || localStorage.getItem('tunemavens_saved_user');
      return saved ? JSON.parse(saved) : null;
    } catch (_) {
      return null;
    }
  })();

  const isVerifiedAdmin = Boolean(
    savedSessionUser?.is_admin === true ||
    ['super_admin', 'admin'].includes((savedSessionUser?.admin_role || '').toLowerCase()) ||
    ['super_admin', 'admin'].includes((savedSessionUser?.role || '').toLowerCase()) ||
    ['super_admin', 'admin'].includes((savedSessionUser?.original_role || '').toLowerCase()) ||
    (Array.isArray(savedSessionUser?.roles) && savedSessionUser.roles.some((r) => ['super_admin', 'admin'].includes(String(r).toLowerCase())))
  );

  const onboardedRoles = useMemo(() => {
    const raw = Array.isArray(savedSessionUser?.roles) && savedSessionUser.roles.length > 0
      ? savedSessionUser.roles
      : [userRole || 'creator'];
    const out = [];
    for (const r of raw) {
      const low = String(r || '').toLowerCase().trim();
      const nr = (low === 'studio' || low === 'exec') ? 'supervisor' : (low === 'media' || low === 'media-house') ? 'media_house' : low;
      if (nr && !out.includes(nr)) out.push(nr);
    }
    return out;
  }, [savedSessionUser?.roles, userRole]);

  const TUNEMAVENS_ADMIN_SWITCH_KEYS = new Set([
    'admin', 'creator', 'podcaster', 'label', 'dj', 'supervisor', 'media_house', 'consumer',
  ]);

  const visibleSwitchRoles = useMemo(() => {
    if (isVerifiedAdmin) return PERSONA_ROLES.filter((r) => TUNEMAVENS_ADMIN_SWITCH_KEYS.has(r.id));
    return PERSONA_ROLES.filter((r) => r.id !== 'admin' && onboardedRoles.includes(r.id));
  }, [isVerifiedAdmin, onboardedRoles]);

  const canShowRoleSwitcher = isVerifiedAdmin || visibleSwitchRoles.length > 1;

  const sessionUser = useMemo(() => ({
    id: savedSessionUser?.id || 'user_syncmavens_01',
    name: userName,
    email: userEmail,
    role: userRole,
    roles: onboardedRoles,
    credits: userCredits,
    phone: '254712345678',
    is_admin: isVerifiedAdmin,
    tier: 'pro'
  }), [savedSessionUser?.id, userName, userEmail, userRole, onboardedRoles, userCredits, isVerifiedAdmin]);

  const currentRoleObj = PERSONA_ROLES.find(r => r.id === userRole) || PERSONA_ROLES[0];
  const isAdminSimulated = Boolean(sessionUser.is_admin && userRole !== 'admin');

  const handleSwitchRole = (targetRole) => {
    try {
      const low = String(targetRole || '').toLowerCase().trim();
      if (!isVerifiedAdmin && (low === 'admin' || !onboardedRoles.includes(low))) {
        console.warn(`Role switch denied: '${low}' is not in onboarded roles.`);
        return;
      }
      if (isVerifiedAdmin) {
        localStorage.setItem('tunemavens_admin_verified', 'true');
      } else {
        localStorage.removeItem('tunemavens_admin_verified');
      }
      localStorage.setItem('syncmavens_user_role', low);
      setUserRole(low);

      if (low === 'affiliate') {
        setActiveTab('affiliates');
      } else if (low === 'admin') {
        setActiveTab('admin-team');
      } else if (low === 'label') {
        setActiveTab('label-team');
      } else if (low === 'supervisor') {
        setActiveTab('briefs_mgmt');
      } else {
        setActiveTab('sync_ready_vault');
      }
      setAccountOpen(false);
    } catch (err) {
      console.error('Failed to switch role:', err);
    }
  };

  const SLIDE_DURATION = 8000;
  const slideCount = SLIDES.length;
  const currentSlideData = SLIDES[currentSlide];

  const progressRef = useRef(null);
  const timerRef = useRef(null);

  const backgrounds = [
    `url(${syncPlacementHero})`,
    `url(${creatorCatalogHero})`
  ];

  const goToSlide = (index) => {
    if (index === currentSlide) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    
    setSlideState('out');
    setTimeout(() => {
      setCurrentSlide(index);
      setSlideState('in');
    }, 400);
  };

  const goToPrevSlide = () => {
    goToSlide((currentSlide - 1 + slideCount) % slideCount);
  };

  const goToNextSlide = () => {
    goToSlide((currentSlide + 1) % slideCount);
  };

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (location.pathname.startsWith('/dashboard')) {
      const logged = localStorage.getItem('syncmavens_logged_in') === 'true';
      if (!logged) {
        navigate('/login');
      } else {
        setIsLoggedIn(true);
        const role = localStorage.getItem('syncmavens_user_role') || 'creator';
        setUserRole(role);
        setUserName(localStorage.getItem('syncmavens_user_name') || 'Sandbox User');
        setUserEmail(localStorage.getItem('syncmavens_user_email') || 'user@tunemavens.com');
      }
    }
  }, [location.pathname]);

  useEffect(() => {
    const handleTopbarClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (accountRef.current && !accountRef.current.contains(e.target)) setAccountOpen(false);
    };
    document.addEventListener('mousedown', handleTopbarClick);
    return () => document.removeEventListener('mousedown', handleTopbarClick);
  }, []);

  useEffect(() => {
    if (location.pathname !== '/' || isDashboardRoute) return;

    timerRef.current = setTimeout(() => {
      setSlideState('out');
      setTimeout(() => {
        setCurrentSlide((prev) => (prev + 1) % slideCount);
        setSlideState('in');
      }, 400);
    }, SLIDE_DURATION);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [currentSlide, location.pathname, isDashboardRoute, slideCount]);

  const handleHeroAction = (action) => {
    if (action.startsWith('/')) {
      navigate(action);
    }
  };

  const handleBackToTuneMavens = (e) => {
    e.preventDefault();
    const saved = sessionStorage.getItem('tunemavens_last_page');
    window.location.href = saved ? `https://tunemavens.com${saved}` : 'https://tunemavens.com/';
  };

  const handlePitchSubmit = (e) => {
    e.preventDefault();
    if (!selectedBrief || !pitchInput.trim()) return;
    
    setSubmittedPitches({
      ...submittedPitches,
      [selectedBrief.id]: pitchInput
    });

    const trackName = pitchInput.split('.')[0] || pitchInput;
    const newPitch = {
      id: myPitches.length + 1,
      briefTitle: selectedBrief.project,
      trackTitle: trackName,
      client: selectedBrief.client,
      status: "Submitted",
      date: new Date().toISOString().split('T')[0]
    };
    setMyPitches([newPitch, ...myPitches]);

    // Also post to pitchesReceived state so supervisor can approve/decline it
    const recPitch = {
      id: Date.now(),
      date: newPitch.date,
      briefTitle: selectedBrief.project,
      client: selectedBrief.client,
      songTitle: trackName,
      artist: userName || "Creator Pro",
      rationale: pitchInput,
      status: "Pending"
    };
    setPitchesReceived([recPitch, ...pitchesReceived]);

    setPitchInput('');
  };

  const handleIngestSubmit = (e) => {
    e.preventDefault();
    if (!catalogForm.title.trim() || !catalogForm.artist.trim()) return;

    const newTrack = {
      id: Date.now(),
      isrc: `KEN922600${Math.floor(100 + Math.random() * 900)}`,
      title: catalogForm.title,
      artist: catalogForm.artist,
      album: catalogForm.title,
      release: catalogForm.title,
      genre: catalogForm.genre,
      duration: catalogForm.duration,
      status: "Approved",
      plays: '1 play',
      streams: '1 play',
      splits: '70/30',
      split: '70/30',
      cover: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&auto=format&fit=crop&q=80',
      coverArt: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&auto=format&fit=crop&q=80',
      audio_url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'
    };

    const updated = [newTrack, ...myCatalog];
    setMyCatalog(updated);
    saveUnifiedCatalog(updated);
    setIngestSuccess(true);
    setCatalogForm({ title: '', artist: '', genre: 'Synthwave', duration: '3:30' });
    setTimeout(() => setIngestSuccess(false), 3000);
  };

  const runSimulation = (e) => {
    e.preventDefault();
    if (!simulatorForm.title.trim() || !simulatorForm.artist.trim()) return;

    setSimulating(true);
    setSimStep(1);
    setSimReport(null);

    setTimeout(() => {
      setSimStep(2);
      setTimeout(() => {
        setSimStep(3);
        setTimeout(() => {
          if (!briefs.length) {
            setSimReport({
              score: 85,
              brief: { project: "General Sync Readiness", client: "Open Catalog", budget: "Standard 90/10 or 52.5% Guaranteed" },
              fee: "Based on brief budget",
              rationale: `Your track "${simulatorForm.title}" has been tagged for ${simulatorForm.mood} mood and ${simulatorForm.genre}. No open briefs are posted right now — check Open Briefs as new requests arrive.`
            });
            setSimulating(false);
            setSimStep(0);
            return;
          }
          let score = 75;
          let matchedBrief = briefs[0];

          if (simulatorForm.mood === 'Action' && simulatorForm.genre.includes('Synthwave')) {
            score = 96;
            matchedBrief = briefs[0];
          } else if (simulatorForm.mood === 'Uplifting' && simulatorForm.genre.includes('Pop')) {
            score = 94;
            matchedBrief = briefs[1] || briefs[0];
          } else if (simulatorForm.mood === 'Melancholy' && simulatorForm.genre.includes('Classical')) {
            score = 91;
            matchedBrief = briefs[2] || briefs[0];
          } else if (simulatorForm.mood === 'Tension' || simulatorForm.mood === 'Epic') {
            score = 88;
            matchedBrief = briefs[3] || briefs[0];
          } else {
            score = 82;
            matchedBrief = briefs[Math.floor(Math.random() * briefs.length)];
          }

          setSimReport({
            score,
            brief: matchedBrief,
            fee: matchedBrief.budget,
            rationale: `Your track "${simulatorForm.title}" matches the ${simulatorForm.mood} mood and ${simulatorForm.genre} genre profile requested for the "${matchedBrief.project}" project by ${matchedBrief.client}.`
          });
          setSimulating(false);
          setSimStep(0);
        }, 1200);
      }, 1200);
    }, 1200);
  };

  const loadSampleTrack = (title, artist, genre, mood, vocals) => {
    setSimulatorForm({ title, artist, genre, mood, vocals });
    setSimReport(null);
  };

  const handleAudioUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadedFileName(file.name);
    
    let parsedTitle = file.name.replace(/\.[^/.]+$/, "");
    let parsedArtist = "Unknown Artist";
    
    if (parsedTitle.includes(" - ")) {
      const parts = parsedTitle.split(" - ");
      parsedArtist = parts[0].trim();
      parsedTitle = parts[1].trim();
    } else if (parsedTitle.includes("-")) {
      const parts = parsedTitle.split("-");
      parsedArtist = parts[0].trim();
      parsedTitle = parts[1].trim();
    }

    const testTitleLower = parsedTitle.toLowerCase();
    let guessedGenre = "Pop";
    let guessedMood = "Uplifting";
    let guessedVocals = "Lyrical Vocals";

    if (testTitleLower.includes("synth") || testTitleLower.includes("wave") || testTitleLower.includes("retro")) {
      guessedGenre = "Synthwave";
      guessedMood = "Action";
    } else if (testTitleLower.includes("cyber") || testTitleLower.includes("dark") || testTitleLower.includes("tension")) {
      guessedGenre = "Industrial Cyberpunk";
      guessedMood = "Tension";
    } else if (testTitleLower.includes("epic") || testTitleLower.includes("cinematic") || testTitleLower.includes("film")) {
      guessedGenre = "Orchestral Cinematic";
      guessedMood = "Epic";
    } else if (testTitleLower.includes("acoustic") || testTitleLower.includes("indie") || testTitleLower.includes("guitar")) {
      guessedGenre = "Indie Folk";
      guessedMood = "Melancholy";
    } else if (testTitleLower.includes("lofi") || testTitleLower.includes("chill") || testTitleLower.includes("jazz")) {
      guessedGenre = "Lofi Chillhop";
      guessedMood = "Melancholy";
    } else {
      const popularGenres = [
        "Synthwave", "Neo-Classical", "Orchestral Cinematic", "Indie Rock", 
        "Lofi Chillhop", "Electro House", "Afrobeats", "Trap / Hip-Hop", 
        "Industrial Cyberpunk", "Progressive Trance", "Gqom", "Amapiano", 
        "Shoegaze", "Dark Techno", "Phonk"
      ];
      guessedGenre = popularGenres[Math.floor(Math.random() * popularGenres.length)];
    }

    setSimulatorForm({
      title: parsedTitle,
      artist: parsedArtist,
      genre: guessedGenre,
      mood: guessedMood,
      vocals: guessedVocals
    });
    
    setShowConfirmModal(true);
  };

  const toggleFaq = (idx) => {
    setOpenFaq(openFaq === idx ? null : idx);
  };

  const renderContractModal = () => {
    if (!activeContractPitch) return null;

    const matchingBrief = briefs.find(b => b.project === activeContractPitch.briefTitle);
    const budgetStr = matchingBrief ? matchingBrief.budget.replace(/[^0-9]/g, '') : '15000';
    const dealBudget = parseInt(budgetStr, 10) || 15000;
    
    const agencyShare = Math.round(dealBudget * 0.3);
    const remainder = dealBudget - agencyShare;
    const smShare = Math.round(remainder * 0.25);
    const creatorShare = remainder - smShare;

    return (
      <div 
        onClick={() => setActiveContractPitch(null)}
        style={{ position: 'fixed', inset: 0, background: 'rgba(5, 4, 8, 0.85)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 3000, padding: '20px' }}
      >
        <div 
          onClick={(e) => e.stopPropagation()}
          className="dashboard-card" 
          style={{ maxWidth: '640px', width: '100%', maxHeight: '90vh', overflowY: 'auto', padding: '32px', background: 'var(--bg-panel)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '3px', position: 'relative', display: 'flex', flexDirection: 'column', gap: '20px', textAlign: 'left' }}
        >
          <button 
            onClick={() => setActiveContractPitch(null)} 
            style={{ position: 'absolute', top: '16px', right: '16px', background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
          >
            <RiCloseFill size={20} />
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#10b981' }}>
            <RiFileListLine size={24} />
            <h3 style={{ margin: 0, fontSize: '16px', color: '#fff', fontWeight: 'bold' }}>License Agreement &amp; Clearance</h3>
          </div>

          <div style={{ background: '#050409', border: '1px solid rgba(255,255,255,0.05)', padding: '20px', borderRadius: '4px', fontSize: '12px', color: '#cbd5e1', lineHeight: '1.6', maxHeight: '240px', overflowY: 'auto', fontFamily: 'monospace' }}>
            <h4 style={{ textAlign: 'center', color: '#fff', marginBottom: '16px', fontSize: '13px' }}>MEMORANDUM OF AGREEMENT</h4>
            <p>This Synchronisation and Master Use License Agreement is entered into as of sandbox execution date, by and between:</p>
            <p><strong>LICENSOR:</strong> {activeContractPitch.artist}</p>
            <p><strong>LICENSEE:</strong> {activeContractPitch.client} ({activeContractPitch.briefTitle})</p>
            <p><strong>WORK TITLE:</strong> "{activeContractPitch.songTitle}"</p>
            <p><strong>WATERFALL CASCADE ALLOCATIONS:</strong></p>
            <ul>
              <li>Upfront License Buyout Fee: ${dealBudget.toLocaleString()}</li>
              <li>30% Partner Placement Fee: ${agencyShare.toLocaleString()}</li>
              <li>25% Platform Administration Fee: ${smShare.toLocaleString()}</li>
              <li>Creator split remainder (52.5% gross): ${creatorShare.toLocaleString()}</li>
            </ul>
            <p>1. Grant of Rights: The Licensor hereby grants to the Licensee the right, license, and privilege to synchronise the Master Work in timed relation with visual images in the television/film/commercial production.</p>
            <p>2. Disbursal: Payments shall be waterfalled immediately upon supervisor release in the escrow split ledger.</p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 'bold' }}>Supervisor Electronic Signature</label>
                <input 
                  type="text" 
                  placeholder="Type supervisor name to sign..."
                  value={supervisorSignature}
                  onChange={e => setSupervisorSignature(e.target.value)}
                  style={{ padding: '8px', background: '#121118', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontSize: '13px', outline: 'none' }}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '11px', color: '#64748b', fontWeight: 'bold' }}>Creator Electronic Signature</label>
                <div style={{ padding: '8px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', color: '#10b981', fontSize: '13px', fontWeight: 'bold', fontFamily: 'cursive' }}>
                  ✓ Ayo AI Secure Sign
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
              <button 
                onClick={() => {
                  if (!supervisorSignature.trim()) {
                    alert("Please type your electronic signature to sign the contract.");
                    return;
                  }
                  
                  const artist = activeContractPitch.artist;
                  const songTitle = activeContractPitch.songTitle;
                  const pitchId = activeContractPitch.id;

                  setPitchesReceived(prev => prev.map(p => p.id === pitchId ? { ...p, status: 'Approved', disbursalStatus: 'ESCROW HOLD' } : p));
                  alert(`Agreement executed successfully!\n\nPitch Approved: "${songTitle}" by ${artist}\nDisbursal Status: ESCROW HOLD`);
                  setActiveContractPitch(null);
                }} 
                className="btn-primary" 
                style={{ flex: 1, padding: '10px', fontSize: '13px', background: '#10b981', color: '#000', border: 'none', fontWeight: 'bold' }}
              >
                Execute Agreement &amp; Approve Pitch
              </button>
              <button 
                onClick={() => setActiveContractPitch(null)} 
                className="btn-secondary" 
                style={{ padding: '10px 16px', fontSize: '13px' }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const isEffectiveDashboard = backgroundLocation.pathname.startsWith('/dashboard');

  const mainLayoutContent = isEffectiveDashboard ? (
    <div className="dashboard-container">
        {/* Mobile Drawer Backdrop */}
        {isMobileExpanded && (
          <div 
            className="dashboard-sidebar-backdrop" 
            onClick={() => setCollapsed(true)} 
            aria-label="Close Sidecar Menu"
          />
        )}
        {/* Sidebar Navigation */}
        <aside className={`dashboard-sidebar ${isIconMenu ? 'collapsed' : ''} ${isMobileExpanded ? 'mobile-expanded' : ''}`}>
          <div className="dashboard-sidebar-scroll" onScroll={() => setHoveredNavItem(null)}>
            <div className="dashboard-sidebar-header" style={{ flexDirection: isIconMenu ? 'column' : 'row', gap: '10px', alignItems: 'center', justifyContent: 'center', padding: isIconMenu ? '12px 0' : '16px 0' }}>
              <Link to="/" className="nav-logo-link" title={isIconMenu ? "SyncMavens Home" : undefined}>
                <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: isIconMenu ? 'center' : 'flex-end', lineHeight: 1 }}>
                  {isIconMenu ? (
                    <img 
                      src={smIcon} 
                      alt="SyncMavens Icon" 
                      className="nav-logo-icon" 
                      style={{ height: '32px', width: '32px', objectFit: 'contain', display: 'block' }} 
                      onError={(e) => { e.currentTarget.src = '/favicon.png'; }}
                    />
                  ) : (
                    <img 
                      src={smLogo} 
                      alt="SyncMavens Logo" 
                      className="nav-logo-image" 
                      style={{ height: '32px', width: 'auto', display: 'block' }} 
                    />
                  )}
                  <BetaBadge
                    fontSize={isIconMenu ? '7.5px' : '9px'}
                    letterSpacing="1px"
                    marginTop={isIconMenu ? '2px' : '-3px'}
                    style={{ alignSelf: isIconMenu ? 'center' : 'flex-end' }}
                  />
                </div>
              </Link>
            </div>

            <button 
              onClick={() => {
                setCollapsed(!collapsed);
                setHoveredNavItem(null);
              }} 
              className="dashboard-nav-item collapse-toggle-btn"
              style={{ border: 'none', background: 'transparent', padding: '6px', justifyContent: 'center', width: '100%', marginBottom: '16px', color: '#94a3b8' }}
              title={isIconMenu ? "Expand Sidebar" : "Collapse Sidebar"}
            >
              {isIconMenu ? <RiArrowRightSFill size={16} /> : <RiArrowLeftSFill size={16} />}
            </button>

            {(() => {
              const isSyncBuyer = ['supervisor', 'studio', 'corporate', 'media', 'media_house', 'admin'].includes(userRole);
              const isSyncSeller = ['creator', 'label', 'dj', 'podcaster', 'admin'].includes(userRole);
              return (
                <>
                  {(isSyncBuyer || isSyncSeller) && (
                    <div className="sidebar-category-group" style={{ marginBottom: '12px' }}>
                      {!isIconMenu && (
                        <div style={{ fontSize: '10px', color: '#475569', fontWeight: 'bold', letterSpacing: '1px', textTransform: 'uppercase', padding: '6px 14px 4px' }}>
                          Sync Deals
                        </div>
                      )}
                      <ul className="dashboard-nav-list" style={{ gap: '4px' }}>
                        {isSyncBuyer && (
                          <>
                            <li>
                              <button
                                onClick={() => {
                                  setActiveTab('briefs_mgmt');
                                  setHoveredNavItem(null);
                                  if (isTabletOrMobile) setCollapsed(true);
                                }}
                                onMouseEnter={(e) => handleNavItemMouseEnter('briefs_mgmt', { label: 'Create Sync Brief', category: 'Sync Deals', desc: 'Author and deploy sync licensing briefs' }, e)}
                                onMouseLeave={handleNavItemMouseLeave}
                                className={`dashboard-nav-item ${activeTab === 'briefs_mgmt' ? 'active' : ''}`}
                                title={!isIconMenu ? "Create Sync Brief" : undefined}
                              >
                                <RiBriefcaseLine size={16} />
                                <span className="nav-item-text">Create Sync Brief</span>
                              </button>
                            </li>
                            <li>
                              <button
                                onClick={() => {
                                  setActiveTab('sync_ready_vault');
                                  setHoveredNavItem(null);
                                  if (isTabletOrMobile) setCollapsed(true);
                                }}
                                onMouseEnter={(e) => handleNavItemMouseEnter('sync_ready_vault', { label: 'Sync-Ready Vault', category: 'Sync Deals', desc: 'Browse pre-cleared tracks and master stems' }, e)}
                                onMouseLeave={handleNavItemMouseLeave}
                                className={`dashboard-nav-item ${activeTab === 'sync_ready_vault' ? 'active' : ''}`}
                                title={!isIconMenu ? "Sync-Ready Vault" : undefined}
                              >
                                <RiMusicFill size={16} />
                                <span className="nav-item-text">Sync-Ready Vault</span>
                              </button>
                            </li>
                          </>
                        )}
                        {isSyncSeller && (
                          <>
                            <li>
                              <button
                                onClick={() => {
                                  setActiveTab('briefs');
                                  setHoveredNavItem(null);
                                  if (isTabletOrMobile) setCollapsed(true);
                                }}
                                onMouseEnter={(e) => handleNavItemMouseEnter('briefs', { label: 'Active Briefs', category: 'Sync Deals', desc: 'View open sync licensing briefs from film/TV supervisors' }, e)}
                                onMouseLeave={handleNavItemMouseLeave}
                                className={`dashboard-nav-item ${activeTab === 'briefs' ? 'active' : ''}`}
                                title={!isIconMenu ? "Active Briefs" : undefined}
                              >
                                <RiBriefcaseLine size={16} />
                                <span className="nav-item-text">Active Briefs</span>
                              </button>
                            </li>
                            <li>
                              <button
                                onClick={() => {
                                  setActiveTab('catalog');
                                  setHoveredNavItem(null);
                                  if (isTabletOrMobile) setCollapsed(true);
                                }}
                                onMouseEnter={(e) => handleNavItemMouseEnter('catalog', { label: 'My Sync Catalog', category: 'Sync Deals', desc: 'Manage your sync-ready catalog and stems' }, e)}
                                onMouseLeave={handleNavItemMouseLeave}
                                className={`dashboard-nav-item ${activeTab === 'catalog' ? 'active' : ''}`}
                                title={!isIconMenu ? "My Sync Catalog" : undefined}
                              >
                                <RiFolderMusicLine size={16} />
                                <span className="nav-item-text">My Sync Catalog</span>
                              </button>
                            </li>
                          </>
                        )}
                      </ul>
                    </div>
                  )}

                  {(isSyncBuyer || isSyncSeller) && (
                    <div className="sidebar-category-group" style={{ marginBottom: '12px' }}>
                      {!isIconMenu && (
                        <div style={{ fontSize: '10px', color: '#475569', fontWeight: 'bold', letterSpacing: '1px', textTransform: 'uppercase', padding: '6px 14px 4px' }}>
                          Pitches &amp; Escrow
                        </div>
                      )}
                      <ul className="dashboard-nav-list" style={{ gap: '4px' }}>
                        {isSyncBuyer && (
                          <>
                            <li>
                              <button
                                onClick={() => {
                                  setActiveTab('pitches_received');
                                  setHoveredNavItem(null);
                                  if (isTabletOrMobile) setCollapsed(true);
                                }}
                                onMouseEnter={(e) => handleNavItemMouseEnter('pitches_received', { label: 'Pitches Received', category: 'Pitches & Escrow', desc: 'Incoming music sync submissions from artists and labels' }, e)}
                                onMouseLeave={handleNavItemMouseLeave}
                                className={`dashboard-nav-item ${activeTab === 'pitches_received' ? 'active' : ''}`}
                                title={!isIconMenu ? "Pitches Received" : undefined}
                              >
                                <RiListCheck size={16} />
                                <span className="nav-item-text">Pitches Received</span>
                              </button>
                            </li>
                            <li>
                              <button
                                onClick={() => {
                                  setActiveTab('contracts');
                                  setHoveredNavItem(null);
                                  if (isTabletOrMobile) setCollapsed(true);
                                }}
                                onMouseEnter={(e) => handleNavItemMouseEnter('contracts', { label: 'Sync Contracts & Escrow', category: 'Pitches & Escrow', desc: 'Sync licensing contracts and escrow disbursements' }, e)}
                                onMouseLeave={handleNavItemMouseLeave}
                                className={`dashboard-nav-item ${(activeTab === 'contracts' || activeTab === 'escrow_splits' || activeTab === 'mycontracts') ? 'active' : ''}`}
                                title={!isIconMenu ? "Sync Contracts & Escrow" : undefined}
                              >
                                <RiFileTextFill size={16} />
                                <span className="nav-item-text">Sync Contracts &amp; Escrow</span>
                              </button>
                            </li>
                          </>
                        )}
                        {isSyncSeller && (
                          <>
                            <li>
                              <button
                                onClick={() => {
                                  setActiveTab('pitches');
                                  setHoveredNavItem(null);
                                  if (isTabletOrMobile) setCollapsed(true);
                                }}
                                onMouseEnter={(e) => handleNavItemMouseEnter('pitches', { label: 'My Pitches', category: 'Pitches & Escrow', desc: 'Active sync submissions to production houses and studios' }, e)}
                                onMouseLeave={handleNavItemMouseLeave}
                                className={`dashboard-nav-item ${activeTab === 'pitches' ? 'active' : ''}`}
                                title={!isIconMenu ? "My Pitches" : undefined}
                              >
                                <RiListCheck size={16} />
                                <span className="nav-item-text">My Pitches</span>
                              </button>
                            </li>
                            <li>
                              <button
                                onClick={() => {
                                  setActiveTab('ledger');
                                  setHoveredNavItem(null);
                                  if (isTabletOrMobile) setCollapsed(true);
                                }}
                                onMouseEnter={(e) => handleNavItemMouseEnter('ledger', { label: 'Deal Ledger', category: 'Pitches & Escrow', desc: 'Sync licensing deal accounting and payment records' }, e)}
                                onMouseLeave={handleNavItemMouseLeave}
                                className={`dashboard-nav-item ${activeTab === 'ledger' ? 'active' : ''}`}
                                title={!isIconMenu ? "Deal Ledger" : undefined}
                              >
                                <RiExchangeDollarLine size={16} />
                                <span className="nav-item-text">Deal Ledger</span>
                              </button>
                            </li>
                          </>
                        )}
                      </ul>
                    </div>
                  )}

                  <div className="sidebar-category-group" style={{ marginBottom: '12px' }}>
                    {!isIconMenu && (
                      <div style={{ fontSize: '10px', color: '#475569', fontWeight: 'bold', letterSpacing: '1px', textTransform: 'uppercase', padding: '6px 14px 4px' }}>
                        Governance &amp; Splits
                      </div>
                    )}
                    <ul className="dashboard-nav-list" style={{ gap: '4px' }}>
                      {(isSyncBuyer || isSyncSeller) && (
                        <li>
                          <button
                            onClick={() => {
                              setActiveTab('splits');
                              setHoveredNavItem(null);
                              if (isTabletOrMobile) setCollapsed(true);
                            }}
                            onMouseEnter={(e) => handleNavItemMouseEnter('splits', { label: 'Sync Splits', category: 'Governance & Splits', desc: 'Automated multi-party sync split cascade' }, e)}
                            onMouseLeave={handleNavItemMouseLeave}
                            className={`dashboard-nav-item ${activeTab === 'splits' ? 'active' : ''}`}
                            title={!isIconMenu ? "Sync Splits" : undefined}
                          >
                            <RiExchangeDollarLine size={16} style={{ color: '#22d3ee' }} />
                            <span className="nav-item-text">Sync Splits</span>
                          </button>
                        </li>
                      )}
                      {isSyncSeller && !isSyncBuyer && (
                        <li>
                          <button
                            onClick={() => {
                              setActiveTab('contracts');
                              setHoveredNavItem(null);
                              if (isTabletOrMobile) setCollapsed(true);
                            }}
                            onMouseEnter={(e) => handleNavItemMouseEnter('contracts', { label: 'Sync Contracts', category: 'Governance & Splits', desc: 'Executed sync licensing agreements' }, e)}
                            onMouseLeave={handleNavItemMouseLeave}
                            className={`dashboard-nav-item ${(activeTab === 'contracts' || activeTab === 'mycontracts') ? 'active' : ''}`}
                            title={!isIconMenu ? "Sync Contracts" : undefined}
                          >
                            <RiFileTextFill size={16} style={{ color: '#38bdf8' }} />
                            <span className="nav-item-text">Sync Contracts</span>
                          </button>
                        </li>
                      )}
                      {(userRole === 'admin' || userRole === 'affiliate') && (
                        <li>
                          <button
                            onClick={() => {
                              setActiveTab('affiliates');
                              setHoveredNavItem(null);
                              if (isTabletOrMobile) setCollapsed(true);
                            }}
                            onMouseEnter={(e) => handleNavItemMouseEnter('affiliates', { label: 'Affiliate Hub', category: 'Governance & Splits', desc: 'Partner links, commission tracking, and payout ledger' }, e)}
                            onMouseLeave={handleNavItemMouseLeave}
                            className={`dashboard-nav-item ${activeTab === 'affiliates' ? 'active' : ''}`}
                            title={!isIconMenu ? "Affiliate Hub" : undefined}
                          >
                            <RiSparklingLine size={16} style={{ color: '#22d3ee' }} />
                            <span className="nav-item-text">Affiliate Hub</span>
                          </button>
                        </li>
                      )}
                      {(userRole === 'admin' || userRole === 'label') && (
                        <li>
                          <button
                            onClick={() => {
                              setActiveTab('label-team');
                              setHoveredNavItem(null);
                              if (isTabletOrMobile) setCollapsed(true);
                            }}
                            onMouseEnter={(e) => handleNavItemMouseEnter('label-team', { label: 'Label Roster', category: 'Governance & Splits', desc: 'Roster artists, team management, and sync signing privileges' }, e)}
                            onMouseLeave={handleNavItemMouseLeave}
                            className={`dashboard-nav-item ${activeTab === 'label-team' ? 'active' : ''}`}
                            title={!isIconMenu ? "Label Roster" : undefined}
                          >
                            <RiFolderMusicLine size={16} style={{ color: '#a855f7' }} />
                            <span className="nav-item-text">Label Roster</span>
                          </button>
                        </li>
                      )}
                      {userRole === 'admin' && (
                        <li>
                          <button
                            onClick={() => {
                              setActiveTab('admin-team');
                              setHoveredNavItem(null);
                              if (isTabletOrMobile) setCollapsed(true);
                            }}
                            onMouseEnter={(e) => handleNavItemMouseEnter('admin-team', { label: 'Admin Team Seats', category: 'Governance & Splits', desc: 'Configure platform administration team seats and RBAC' }, e)}
                            onMouseLeave={handleNavItemMouseLeave}
                            className={`dashboard-nav-item ${activeTab === 'admin-team' ? 'active' : ''}`}
                            title={!isIconMenu ? "Admin Team Seats" : undefined}
                          >
                            <RiShieldFill size={16} style={{ color: '#ec4899' }} />
                            <span className="nav-item-text">Admin Team Seats</span>
                          </button>
                        </li>
                      )}
                      <li>
                        <button
                          onClick={() => {
                            setActiveTab('support');
                            setHoveredNavItem(null);
                            if (isTabletOrMobile) setCollapsed(true);
                          }}
                          onMouseEnter={(e) => handleNavItemMouseEnter('support', { label: 'Support Desk', category: 'Governance & Splits', desc: 'Sync licensing support and claims tickets' }, e)}
                          onMouseLeave={handleNavItemMouseLeave}
                          className={`dashboard-nav-item ${activeTab === 'support' ? 'active' : ''}`}
                          title={!isIconMenu ? "Support & Claims Desk" : undefined}
                        >
                          <RiQuestionLine size={16} />
                          <span className="nav-item-text">Support Desk</span>
                        </button>
                      </li>
                    </ul>
                  </div>

                  {userRole === 'admin' && (
                    <div className="sidebar-category-group" style={{ marginBottom: '12px' }}>
                      {!isIconMenu && (
                        <div style={{ fontSize: '10px', color: '#475569', fontWeight: 'bold', letterSpacing: '1px', textTransform: 'uppercase', padding: '6px 14px 4px' }}>
                          Ecosystem Admin
                        </div>
                      )}
                      <ul className="dashboard-nav-list" style={{ gap: '4px' }}>
                        <li>
                          <button
                            onClick={() => {
                              setActiveTab('app_marketplace');
                              setHoveredNavItem(null);
                              if (isTabletOrMobile) setCollapsed(true);
                            }}
                            onMouseEnter={(e) => handleNavItemMouseEnter('app_marketplace', { label: 'App Marketplace', category: 'Ecosystem Admin', desc: 'Browse and activate modular apps across the suite' }, e)}
                            onMouseLeave={handleNavItemMouseLeave}
                            className={`dashboard-nav-item ${activeTab === 'app_marketplace' ? 'active' : ''}`}
                            title={!isIconMenu ? "App Marketplace" : undefined}
                          >
                            <RiGlobalLine size={16} />
                            <span className="nav-item-text">App Marketplace</span>
                          </button>
                        </li>
                        <li>
                          <button
                            onClick={() => {
                              setActiveTab('domain_mappings');
                              setHoveredNavItem(null);
                              if (isTabletOrMobile) setCollapsed(true);
                            }}
                            onMouseEnter={(e) => handleNavItemMouseEnter('domain_mappings', { label: 'Domain Mappings', category: 'Ecosystem Admin', desc: 'Manage custom CNAME domains and routing' }, e)}
                            onMouseLeave={handleNavItemMouseLeave}
                            className={`dashboard-nav-item ${activeTab === 'domain_mappings' ? 'active' : ''}`}
                            title={!isIconMenu ? "Domain Mappings" : undefined}
                          >
                            <RiGlobalLine size={16} />
                            <span className="nav-item-text">Domain Mappings</span>
                          </button>
                        </li>
                        <li>
                          <button
                            onClick={() => {
                              setActiveTab('promoted_acts');
                              setHoveredNavItem(null);
                              if (isTabletOrMobile) setCollapsed(true);
                            }}
                            onMouseEnter={(e) => handleNavItemMouseEnter('promoted_acts', { label: 'Promoted Acts', category: 'Ecosystem Admin', desc: 'Promoted artist placements and campaign analytics' }, e)}
                            onMouseLeave={handleNavItemMouseLeave}
                            className={`dashboard-nav-item ${activeTab === 'promoted_acts' ? 'active' : ''}`}
                            title={!isIconMenu ? "Promoted Acts" : undefined}
                          >
                            <RiSparklingLine size={16} />
                            <span className="nav-item-text">Promoted Acts</span>
                          </button>
                        </li>
                      </ul>
                    </div>
                  )}
                </>
              );
            })()}

            <ul className="dashboard-nav-list" style={{ marginTop: '8px', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '8px' }}>
              <li>
                <button 
                  onClick={() => navigate('/')} 
                  onMouseEnter={(e) => handleNavItemMouseEnter('back-landing', { label: 'Back to Landing Page', category: 'Navigation', desc: 'Exit dashboard and return to SyncMavens public portal' }, e)}
                  onMouseLeave={handleNavItemMouseLeave}
                  className="dashboard-nav-item"
                  title={!isIconMenu ? "Back to Landing Page" : undefined}
                >
                  <RiArrowLeftSFill size={16} />
                  <span className="nav-item-text">Back to Landing Page</span>
                </button>
              </li>
            </ul>
          </div>

          <div className="dashboard-sidebar-footer">
            <div 
              className="dashboard-profile-card"
              onMouseEnter={(e) => handleNavItemMouseEnter('profile', { label: userName, category: 'Account', desc: userRole === 'supervisor' ? "Music Supervisor PRO" : "Creator Sync PRO" }, e)}
              onMouseLeave={handleNavItemMouseLeave}
            >
              <div className="dashboard-avatar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: userRole === 'supervisor' ? 'rgba(139, 92, 246, 0.1)' : 'rgba(34, 211, 238, 0.1)', color: userRole === 'supervisor' ? 'var(--accent-purple)' : 'var(--cyan)', fontWeight: 'bold', fontSize: '14px', flexShrink: 0 }}>
                {userName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
              </div>
              {!isIconMenu && (
                <div className="dashboard-profile-info">
                  <h5>{userName}</h5>
                  <span style={{ color: userRole === 'supervisor' ? '#8b5cf6' : '#00f2fe' }}>
                    {userRole === 'supervisor' ? "SUPERVISOR PRO" : "CREATOR PRO"}
                  </span>
                </div>
              )}
            </div>
            <button 
              onClick={() => {
                localStorage.setItem('syncmavens_logged_in', 'false');
                setIsLoggedIn(false);
                navigate('/');
              }} 
              className="dashboard-nav-item" 
              style={{ width: '100%', border: 'none', background: 'rgba(239, 68, 68, 0.08)', color: '#ef4444', display: 'flex', flexDirection: isIconMenu ? 'column' : 'row', alignItems: 'center', justifyContent: 'center', gap: isIconMenu ? '4px' : '8px', marginTop: '8px', padding: isIconMenu ? '8px 4px' : '10px 14px', cursor: 'pointer' }}
              title="Log Out"
            >
              <RiLogoutBoxRFill size={15} />
              <span className="nav-item-text">Log Out</span>
            </button>
          </div>
        </aside>

        {/* Main Content Pane */}
        <main className="dashboard-main-content">
          <header className="dashboard-topbar">
            {/* Row 1: Admin Console and Account Type */}
            <div className="dashboard-topbar-row-header">
              <div className="dashboard-topbar-left">
                <button
                  type="button"
                  className="topbar-sidecar-toggle-btn"
                  onClick={() => {
                    setCollapsed(!collapsed);
                    setHoveredNavItem(null);
                  }}
                  aria-label={isIconMenu ? "Expand navigation sidebar" : "Switch to icon menu"}
                  title={isIconMenu ? "Expand navigation sidebar" : "Switch to icon menu"}
                >
                  {isIconMenu ? <RiMenuUnfoldLine size={18} /> : <RiMenuFoldLine size={18} />}
                </button>
                <img 
                  src={smIcon} 
                  alt="SyncMavens" 
                  className="topbar-brand-icon" 
                  style={{ height: '22px', width: '22px', objectFit: 'contain' }}
                  onError={(e) => { e.currentTarget.src = '/favicon.png'; }}
                />
                <div className="dashboard-topbar-title">
                  <span className="topbar-console-subtitle">Sync Console</span>
                  <h1 className="topbar-console-title">
                    {sessionUser?.brand_name || sessionUser?.name || 'SyncMavens'}
                  </h1>
                </div>
              </div>

              {/* Account Type Badge (Displayed in Row 1) */}
              <div
                className="dashboard-topbar-account-type-badge topbar-simulation-badge"
                onClick={() => setAccountOpen(true)}
                title="Active Account Type. Click account dropdown to switch or configure."
                data-testid="topbar-account-type-badge"
              >
                <span className="topbar-simulation-dot" style={{ background: currentRoleObj?.color || '#22d3ee' }} />
                <span className="topbar-simulation-text">
                  <span className="topbar-simulation-prefix">Account: </span>
                  <strong style={{ color: currentRoleObj?.color || '#22d3ee' }}>
                    <span className="topbar-role-full">{currentRoleObj?.label || currentRoleObj?.shortLabel || 'Creator Pro'}</span>
                    <span className="topbar-role-short">{currentRoleObj?.shortLabel || currentRoleObj?.label || 'Creator'}</span>
                  </strong>
                </span>
                {isAdminSimulated && (
                  <button
                    type="button"
                    className="topbar-quick-reset-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSwitchRole('admin');
                    }}
                    title="Reset to Administrator view"
                  >
                    <RiShieldFill size={11} />
                    <span className="topbar-reset-text">Reset</span>
                  </button>
                )}
              </div>
            </div>
            
            {/* Row 2: Menu items & action icons toolbar */}
            <div className="dashboard-topbar-menu-items-row dashboard-topbar-actions">
              {/* Unified Credits Badge & Persona Permissions during Beta */}
              {(() => {
                if (userRole === 'admin') {
                  return (
                    <div
                      className="topbar-credits-btn"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        background: 'rgba(14, 165, 233, 0.12)',
                        border: '1px solid rgba(14, 165, 233, 0.35)',
                        color: '#38bdf8',
                        padding: '4px 10px',
                        borderRadius: '3px',
                        fontSize: '11px',
                        fontWeight: 700,
                        cursor: 'default'
                      }}
                      title="Admin Console: Administrators are 100% exempt from credit fees during Beta."
                      data-tooltip="Admin Console · Credit-Exempt"
                    >
                      <RiShieldCheckFill size={15} style={{ color: '#38bdf8' }} />
                      <span>Admin · Credit-Exempt</span>
                    </div>
                  );
                }

                if (userRole === 'supervisor') {
                  return (
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        onClick={() => setIsPostBriefModalOpen(true)}
                        className="btn-get-signed"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          padding: '5px 12px',
                          borderRadius: '3px',
                          fontSize: '11.5px',
                          fontWeight: 800,
                          cursor: 'pointer'
                        }}
                        data-testid="syncmavens-topbar-post-brief-btn"
                      >
                        <RiBriefcaseLine size={14} />
                        <span>+ Post Sync Brief</span>
                      </button>
                      <div
                        className="topbar-credits-btn"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          background: 'rgba(236, 72, 153, 0.12)',
                          border: '1px solid rgba(236, 72, 153, 0.35)',
                          color: '#ec4899',
                          padding: '4px 10px',
                          borderRadius: '3px',
                          fontSize: '11px',
                          fontWeight: 700,
                          cursor: 'default'
                        }}
                        title="Music Supervisors enjoy 100% free Sovereign Access during Beta (Zero credit charges)."
                        data-tooltip="Music Supervisor · Beta Free Access"
                      >
                        <RiShieldCheckFill size={15} style={{ color: '#ec4899' }} />
                        <span>Supervisor · Free Beta</span>
                      </div>
                    </div>
                  );
                }

                if (userRole === 'vc') {
                  return (
                    <div
                      className="topbar-credits-btn"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        background: 'rgba(0, 242, 254, 0.1)',
                        border: '1px solid rgba(0, 242, 254, 0.35)',
                        color: '#00f2fe',
                        padding: '4px 10px',
                        borderRadius: '3px',
                        fontSize: '11px',
                        fontWeight: 700,
                        cursor: 'default'
                      }}
                      title="Tour Capital Institutional LP: Access and allocation are per unique syndicate selection."
                      data-tooltip="Tour Capital LP · Syndicate Deal Selection"
                    >
                      <RiShieldCheckFill size={15} style={{ color: '#00f2fe' }} />
                      <span>Institutional LP · Syndicate Selection</span>
                    </div>
                  );
                }

                if (userRole === 'corporate') {
                  return (
                    <div
                      className="topbar-credits-btn"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        background: 'rgba(249, 115, 22, 0.1)',
                        border: '1px solid rgba(249, 115, 22, 0.35)',
                        color: '#f97316',
                        padding: '4px 10px',
                        borderRadius: '3px',
                        fontSize: '11px',
                        fontWeight: 700,
                        cursor: 'default'
                      }}
                      title="Corporate Brand Account: Invoiced per enterprise ad flight & sponsorship selection."
                      data-tooltip="Corporate Brand · Custom Ad Selection"
                    >
                      <RiShieldCheckFill size={15} style={{ color: '#f97316' }} />
                      <span>Corporate · Custom Selection</span>
                    </div>
                  );
                }

                if (userRole === 'consumer') {
                  const creditsCount = userCredits ?? 150;
                  return (
                    <button
                      type="button"
                      onClick={() => setIsCreditReloadOpen(true)}
                      className="topbar-credits-btn"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        background: creditsCount < 50 ? 'rgba(239, 68, 68, 0.15)' : 'rgba(16, 185, 129, 0.12)',
                        border: creditsCount < 50 ? '1px solid #ef4444' : '1px solid rgba(16, 185, 129, 0.35)',
                        color: creditsCount < 50 ? '#ef4444' : '#10b981',
                        padding: '4px 10px',
                        borderRadius: '3px',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        transition: 'all 0.15s ease'
                      }}
                      title="Click to reload unified listener credits (Zero monthly charges)"
                      data-tooltip={`${creditsCount.toLocaleString()} Credits · Top Up`}
                    >
                      <RiCoinsFill size={15} style={{ color: creditsCount < 50 ? '#ef4444' : '#10b981' }} />
                      <span>{creditsCount.toLocaleString()} Credits</span>
                      <span style={{
                        fontSize: '9.5px',
                        background: creditsCount < 50 ? '#ef4444' : '#10b981',
                        color: '#ffffff',
                        padding: '1px 5px',
                        borderRadius: '2px',
                        fontWeight: 800,
                        textTransform: 'uppercase'
                      }}>
                        Top Up
                      </span>
                    </button>
                  );
                }

                // Default creator/label/studio tools during beta: 100% free access
                return (
                  <div
                    className="topbar-credits-btn"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      background: 'rgba(34, 211, 238, 0.08)',
                      border: '1px solid rgba(34, 211, 238, 0.25)',
                      color: '#22d3ee',
                      padding: '4px 10px',
                      borderRadius: '3px',
                      fontSize: '11px',
                      fontWeight: 700,
                      cursor: 'default'
                    }}
                    title="Creator Studio: Zero credit charges during Beta."
                    data-tooltip="Studio Tools · Beta Free Access"
                  >
                    <RiShieldCheckFill size={15} style={{ color: '#22d3ee' }} />
                    <span>Studio Tools · Beta Free</span>
                  </div>
                );
              })()}

              {/* Back to public site button */}
              <Link
                to="/"
                className="topbar-back-to-site topbar-nav-icon-btn"
                title="Back to Site"
                data-tooltip="Back to Site"
              >
                <RiHomeFill size={16} />
                <span className="topbar-item-label">Back to Site</span>
              </Link>

              {/* Universal Get Help & Ask AI Action Buttons */}
              <GetHelpAskAiButtons iconOnly activeTab={activeTab} sessionUser={sessionUser} />

              {/* Region Switcher */}
              <div className="dashboard-topbar-item">
                <RegionSwitcher iconOnly />
              </div>

              {/* Notifications */}
              <div className="dashboard-topbar-item" ref={notifRef}>
                <button
                  className="topbar-icon-btn topbar-nav-icon-btn"
                  onClick={() => { setNotifOpen(o => !o); setAccountOpen(false); }}
                  title="Notifications"
                  data-tooltip="Notifications"
                >
                  <RiBellFill size={17} />
                  {notifications.filter(n => !n.read).length > 0 && (
                    <span className="topbar-badge">{notifications.filter(n => !n.read).length}</span>
                  )}
                </button>
                {notifOpen && (
                  <div className="topbar-dropdown" style={{ top: 'calc(100% + 8px)' }}>
                    <div className="topbar-dropdown-header">
                      <strong>Notifications</strong>
                      {notifications.filter(n => !n.read).length > 0 && (
                        <button className="topbar-link-btn" onClick={() => setNotifications(notifications.map(n => ({ ...n, read: true })))}>
                          Mark all read
                        </button>
                      )}
                    </div>
                    <ul className="topbar-notif-list">
                      {notifications.length === 0 && (
                        <li className="topbar-notif-empty">You're all caught up.</li>
                      )}
                      {notifications.map(n => (
                        <li key={n.id} className={`topbar-notif-item ${n.read ? 'read' : 'unread'}`} style={{ display: 'flex', gap: '8px', padding: '10px 14px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                          <div className="topbar-notif-dot" />
                          <div className="topbar-notif-body">
                            <div className="topbar-notif-title" style={{ fontSize: '13px', fontWeight: '700', color: '#f1f5f9' }}>{n.title}</div>
                            <div className="topbar-notif-text" style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px', lineHeight: '1.4' }}>{n.body}</div>
                            <div className="topbar-notif-time" style={{ fontSize: '10px', color: '#64748b', marginTop: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{n.at}</div>
                            {n.actionText && (
                              <div style={{ marginTop: '6px' }}>
                                <button
                                  type="button"
                                  className="topbar-notif-action-btn"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setNotifOpen(false);
                                    if (n.actionType === 'payout') {
                                      setIsPayoutSettingsModalOpen(true);
                                    } else if (n.actionType === 'link') {
                                      setIsReferralLinkModalOpen(true);
                                    } else if (n.actionType === 'talent') {
                                      setIsDirectTalentModalOpen(true);
                                    } else if (n.actionType === 'guide') {
                                      setActiveTab('affiliates');
                                    }
                                    setNotifications(prev => prev.map(x => x.id === n.id ? { ...x, read: true } : x));
                                  }}
                                  style={{
                                    background: 'rgba(34, 211, 238, 0.15)',
                                    border: '1px solid rgba(34, 211, 238, 0.4)',
                                    color: '#22d3ee',
                                    padding: '3px 8px',
                                    borderRadius: '3px',
                                    fontSize: '11px',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '4px'
                                  }}
                                >
                                  {n.actionText} <RiArrowRightSFill size={11} />
                                </button>
                              </div>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                    <div className="topbar-dropdown-footer" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <button
                        type="button"
                        className="topbar-link-btn"
                        style={{ color: '#00f2fe', fontWeight: 700, fontSize: '11px', textDecoration: 'none' }}
                        onClick={() => {
                          setNotifOpen(false);
                          setActiveTab(userRole === 'supervisor' ? 'briefs_mgmt' : 'briefs');
                        }}
                      >
                        • Sync Briefs
                      </button>
                      <button
                        type="button"
                        className="topbar-link-btn"
                        style={{ color: '#22d3ee', fontWeight: 700, fontSize: '11px', textDecoration: 'none' }}
                        onClick={() => {
                          setNotifOpen(false);
                          setActiveTab('contracts');
                        }}
                      >
                        Licensing Vault &rarr;
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Search Bar (responsive toolbar item) */}
              <div className="search-bar" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <RiSearchLine />
                <input
                  type="text"
                  placeholder="Search briefs, deals, metadata..."
                  value={topbarSearch}
                  onChange={(e) => setTopbarSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !['briefs', 'briefs_mgmt', 'sync_ready_vault'].includes(activeTab)) {
                      setActiveTab(userRole === 'supervisor' ? 'briefs_mgmt' : 'briefs');
                    }
                  }}
                  style={{ fontSize: '13px' }}
                />
              </div>
            </div>

            {/* Row 3: Backend Switcher + Log Out + Admin dropdown */}
            <div className="dashboard-topbar-account-row" ref={accountRef} style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', flexWrap: 'wrap', gap: '6px' }}>
              {(() => {
                const isLocal = typeof window !== 'undefined' && ['localhost', '127.0.0.1'].includes(window.location.hostname);
                const host = isLocal ? window.location.hostname : '';
                const ssoTok = tokenStore?.get?.();
                const withTok = (url) => (ssoTok ? `${url}?token=${encodeURIComponent(ssoTok)}` : url);
                const tunemavensHref = withTok(isLocal ? `http://${host}:3000/#/dashboard` : 'https://tunemavens.com/#/dashboard');
                const tunestreamHref = withTok(isLocal ? `http://${host}:3001/#/dashboard` : 'https://tunestream.co/#/dashboard');
                const intermavenHref = withTok(isLocal ? `http://${host}:3005/dashboard` : 'https://intermaven.io/dashboard');
                return (
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '2px', height: '34px', padding: '0 4px', boxSizing: 'border-box', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '3px' }} title="Switch Backend">
                    <span style={{ display: 'inline-flex', alignItems: 'center', height: '24px', padding: '0 8px', fontSize: '10.5px', fontWeight: 700, color: '#10b981', background: 'rgba(16,185,129,0.14)', border: '1px solid rgba(16,185,129,0.35)', borderRadius: '2px', whiteSpace: 'nowrap' }}>SyncMavens</span>
                    <a href={tunemavensHref} style={{ display: 'inline-flex', alignItems: 'center', height: '24px', padding: '0 8px', fontSize: '10.5px', fontWeight: 600, color: '#94a3b8', textDecoration: 'none', borderRadius: '2px', whiteSpace: 'nowrap' }}>TuneMavens</a>
                    <a href={tunestreamHref} style={{ display: 'inline-flex', alignItems: 'center', height: '24px', padding: '0 8px', fontSize: '10.5px', fontWeight: 600, color: '#94a3b8', textDecoration: 'none', borderRadius: '2px', whiteSpace: 'nowrap' }}>TuneStream</a>
                    <a href={intermavenHref} style={{ display: 'inline-flex', alignItems: 'center', height: '24px', padding: '0 8px', fontSize: '10.5px', fontWeight: 600, color: '#94a3b8', textDecoration: 'none', borderRadius: '2px', whiteSpace: 'nowrap' }}>Intermaven</a>
                  </div>
                );
              })()}
              <button
                type="button"
                onClick={handleLogout}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', height: '34px', boxSizing: 'border-box', padding: '0 10px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '3px', color: '#fca5a5', fontSize: '11px', fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}
                title="Log Out"
              >
                <RiLogoutBoxRFill size={13} />
                <span>Log Out</span>
              </button>
              <div className="dashboard-topbar-item">
                <button
                  className="topbar-account-btn"
                  onClick={() => { setAccountOpen(o => !o); setNotifOpen(false); }}
                  title="Account & Profile"
                >
                  <span className="topbar-avatar" style={{ background: currentRoleObj?.color || '#0ea5e9' }}>{userName.charAt(0).toUpperCase()}</span>
                  <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', lineHeight: 1.15, textAlign: 'left' }}>
                    <span className="topbar-account-name">{userName}</span>
                    <span style={{ fontSize: '9.5px', fontWeight: 800, color: currentRoleObj?.color || '#00f2fe', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      {currentRoleObj?.shortLabel || 'Member'}
                    </span>
                  </span>
                  <RiArrowDownSFill size={14} />
                </button>
                {accountOpen && (
                  <div className="topbar-dropdown topbar-dropdown-account" style={{ top: 'calc(100% + 8px)' }}>
                    <div className="topbar-account-summary">
                      <div className="topbar-avatar large">{userName.charAt(0).toUpperCase()}</div>
                      <div>
                        <div style={{ fontSize: '13px', fontWeight: 700, color: '#f1f5f9' }}>{userName}</div>
                        <div style={{ fontSize: '11px', color: '#94a3b8' }}>{userEmail}</div>
                        <div style={{ fontSize: '10px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: '4px' }}>
                          {userRole} · verified
                        </div>
                      </div>
                    </div>

                    {userRole === 'consumer' ? (
                      <div style={{ padding: '0 16px 12px 16px' }}>
                        <button
                          type="button"
                          onClick={() => {
                            setAccountOpen(false);
                            setIsCreditReloadOpen(true);
                          }}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '6px',
                            width: '100%',
                            padding: '7px 12px',
                            background: '#10b981',
                            color: '#ffffff',
                            border: 'none',
                            borderRadius: '4px',
                            fontSize: '12px',
                            fontWeight: 700,
                            cursor: 'pointer'
                          }}
                        >
                          <RiCoinsFill size={14} />
                          <span>Reload Listener Credits</span>
                        </button>
                      </div>
                    ) : (
                      <div style={{ padding: '0 16px 12px 16px' }}>
                        <div style={{
                          padding: '7px 12px',
                          background: 'rgba(255, 255, 255, 0.03)',
                          border: '1px solid rgba(255, 255, 255, 0.08)',
                          borderRadius: '4px',
                          fontSize: '11px',
                          color: '#94a3b8',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px'
                        }}>
                          <RiShieldCheckFill size={14} style={{ color: currentRoleObj?.color || '#22d3ee' }} />
                          <span>
                            {userRole === 'supervisor' ? 'Music Supervisor · Beta Free Access' :
                             userRole === 'admin' ? 'Admin Console · Credit-Exempt' :
                             userRole === 'vc' ? 'Institutional LP · Syndicate Selection' :
                             userRole === 'corporate' ? 'Corporate Brand · Deal Selection' :
                             'Beta Studio Access · Zero Charges'}
                          </span>
                        </div>
                      </div>
                    )}

                    <div className="topbar-dropdown-divider" />

                    {/* Persona Role Switcher Section (Admin: all roles; Multi-role user: onboarded roles only) */}
                    {canShowRoleSwitcher && (
                      <>
                        <div className="topbar-persona-section" data-testid="topbar-persona-switcher">
                          <div className="topbar-persona-header">
                            <div className="topbar-persona-title">
                              <RiShieldFill size={13} style={{ color: '#0ea5e9' }} />
                              <span>{isVerifiedAdmin ? 'Switch Persona View' : 'Switch Active Persona'}</span>
                            </div>
                            {isVerifiedAdmin && userRole !== 'admin' && (
                              <button
                                type="button"
                                className="topbar-reset-link"
                                onClick={() => handleSwitchRole('admin')}
                                title="Return to full Administrator role"
                              >
                                Reset to Admin
                              </button>
                            )}
                          </div>
                          <div className="topbar-persona-sub">
                            {isVerifiedAdmin
                              ? 'Verify visible apps, tools & permissions for each user role:'
                              : 'Switch between the personas you have onboarded for:'}
                          </div>

                          <div className="topbar-role-grid">
                            {visibleSwitchRoles.map((roleItem) => {
                              const isActive = userRole === roleItem.id;
                              const RoleIcon = roleItem.icon;
                              return (
                                <button
                                  key={roleItem.id}
                                  type="button"
                                  className={`topbar-role-tile ${isActive ? 'active' : ''}`}
                                  onClick={() => handleSwitchRole(roleItem.id)}
                                  title={`${roleItem.label}: ${roleItem.shortDesc}`}
                                >
                                  <div className="topbar-role-tile-top">
                                    <span className="topbar-role-icon" style={{ color: roleItem.color }}>
                                      <RoleIcon size={14} />
                                    </span>
                                    {isActive && <RiCheckLine size={13} style={{ color: '#10b981', marginLeft: 'auto' }} />}
                                  </div>
                                  <div className="topbar-role-tile-name">{roleItem.shortLabel}</div>
                                  <div className="topbar-role-tile-desc">{roleItem.shortDesc}</div>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="topbar-dropdown-divider" />
                      </>
                    )}

                    <button
                      className="topbar-menu-item"
                      onClick={() => { setActiveTab('profile'); setAccountOpen(false); }}
                    >
                      <RiSettings3Fill size={14} />
                      <span>Account Settings</span>
                    </button>

                    <button
                      className="topbar-menu-item topbar-menu-item-danger"
                      onClick={() => {
                        setAccountOpen(false);
                        localStorage.setItem('syncmavens_logged_in', 'false');
                        setIsLoggedIn(false);
                        navigate('/');
                      }}
                    >
                      <RiLogoutBoxRFill size={14} style={{ color: '#f87171' }} />
                      <span style={{ color: '#f87171' }}>Log Out</span>
                    </button>
                  </div>
                )}
              </div>

            </div>
          </header>

          {/* Dashboard Panels */}
          <div className="dashboard-main-scroll">
            <OnboardingChecklist 
              userRole={userRole} 
              userName={userName} 
              userEmail={userEmail} 
              myCatalog={myCatalog} 
              myPitches={myPitches} 
              briefs={briefs} 
              pitchesReceived={pitchesReceived} 
              isSupervisor={localStorage.getItem('syncmavens_supervisor_unlocked') === 'true'} 
              setActiveTab={setActiveTab} 
            />
            
            {activeTab === 'briefs' && (
              <div className="sm-workspace">
                {/* Briefs grid */}
                <section className="briefs-section">
                  <h3 style={{ fontSize: '16px', marginBottom: '16px' }}>Incoming Licensing Briefs</h3>
                  {briefs.length === 0 ? (
                    <div style={{ padding: '24px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '3px', color: '#94a3b8', fontSize: '13px' }}>
                      No open briefs right now. When supervisors post a brief, it will appear here.
                    </div>
                  ) : (
                    <div className="briefs-grid" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {briefs.map((brief) => (
                        <div 
                          key={brief.id} 
                          className={`brief-card ${selectedBrief?.id === brief.id ? 'active' : ''}`}
                          onClick={() => setSelectedBrief(brief)}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '12px' }}>
                            <span style={{ color: '#94a3b8' }}>{brief.client}</span>
                            <span style={{ color: brief.status === 'Active' ? '#10b981' : '#ef4444', fontWeight: 'bold' }}>{brief.status}</span>
                          </div>
                          <h4 style={{ margin: '0 0 8px 0', fontSize: '14px' }}>{brief.project}</h4>
                          <p style={{ fontSize: '12px', color: '#64748b', margin: '0 0 12px 0', lineHeight: '1.4' }}>{brief.description}</p>
                          <div style={{ display: 'flex', gap: '16px', fontSize: '11px', color: '#94a3b8' }}>
                            <span><strong>Budget:</strong> {brief.budget}</span>
                            <span><strong>Style:</strong> {brief.genre}</span>
                            <span><strong>Deadline:</strong> {brief.deadline}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* Pitch proposals */}
                <aside className="pitch-panel">
                  <h3>Submit a Track</h3>
                  {!selectedBrief ? (
                    <p style={{ fontSize: '13px', color: '#94a3b8', marginTop: '12px' }}>
                      Select an open brief to submit a track.
                    </p>
                  ) : (
                    <>
                      <div style={{ margin: '16px 0', fontSize: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <div><span style={{ color: '#64748b' }}>Target Brief:</span> <strong style={{ display: 'block', color: '#fff' }}>{selectedBrief.project}</strong></div>
                        <div><span style={{ color: '#64748b' }}>Client:</span> <strong style={{ display: 'block', color: '#fff' }}>{selectedBrief.client}</strong></div>
                        <div><span style={{ color: '#64748b' }}>Budget Limit:</span> <strong style={{ display: 'block', color: '#00f2fe' }}>{selectedBrief.budget}</strong></div>
                      </div>

                      {submittedPitches[selectedBrief.id] ? (
                        <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)', padding: '16px', borderRadius: '3px', textAlign: 'center', color: '#10b981' }}>
                          <RiCheckDoubleLine size={32} style={{ marginBottom: '8px' }} />
                          <h5 style={{ margin: '0 0 4px 0' }}>Sent to supervisor!</h5>
                          <p style={{ fontSize: '11px', color: '#94a3b8', margin: 0 }}>Pending supervisor review.</p>
                        </div>
                      ) : selectedBrief.status === 'Closed' ? (
                        <div style={{ color: '#ef4444', textAlign: 'center', padding: '16px', fontSize: '12px' }}>This brief is closed.</div>
                      ) : (
                        <form onSubmit={handlePitchSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          <label style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 'bold' }}>Choose Track &amp; Optional Note</label>
                          <textarea 
                            value={pitchInput}
                            onChange={e => setPitchInput(e.target.value)}
                            placeholder="Enter track title and an optional note..."
                          />
                          <button type="submit" className="btn-get-signed" style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                            <RiSendPlaneFill /> Submit
                          </button>
                        </form>
                      )}
                    </>
                  )}
                </aside>
              </div>
            )}

            {activeTab === 'catalog' && (
              <div style={{ background: 'var(--bg-panel)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '3px', padding: '24px' }}>
                <h3 style={{ fontSize: '16px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}><RiFolderMusicLine style={{ color: '#00f2fe' }} /> Sync-Ready Catalog Ingestion</h3>
                
                {ingestSuccess && (
                  <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)', padding: '12px', borderRadius: '3px', color: '#10b981', fontSize: '12px', marginBottom: '16px' }}>
                    ✓ Track ingested successfully into sync index.
                  </div>
                )}

                <form onSubmit={handleIngestSubmit} className="sm-ingest-form">
                  <input 
                    type="text" 
                    placeholder="Track Title" 
                    value={catalogForm.title}
                    onChange={e => setCatalogForm({ ...catalogForm, title: e.target.value })}
                  />
                  <input 
                    type="text" 
                    placeholder="Artist" 
                    value={catalogForm.artist}
                    onChange={e => setCatalogForm({ ...catalogForm, artist: e.target.value })}
                  />
                  <select 
                    value={catalogForm.genre}
                    onChange={e => setCatalogForm({ ...catalogForm, genre: e.target.value })}
                  >
                    <option value="Synthwave">Synthwave</option>
                    <option value="Indie Pop">Indie Pop</option>
                    <option value="Neo-Classical">Neo-Classical</option>
                    <option value="Phonk">Phonk</option>
                  </select>
                  <button type="submit" className="btn-get-signed">Ingest</button>
                </form>

                <div className="sm-table-responsive">
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', textAlign: 'left', color: '#64748b' }}>
                        <th style={{ padding: '10px' }}>ID</th>
                        <th style={{ padding: '10px' }}>Title</th>
                        <th style={{ padding: '10px' }}>Artist</th>
                        <th style={{ padding: '10px' }}>Genre</th>
                        <th style={{ padding: '10px' }}>Duration</th>
                        <th style={{ padding: '10px' }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {myCatalog.map(track => (
                        <tr key={track.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                          <td style={{ padding: '10px', color: '#64748b' }}>{track.id}</td>
                          <td style={{ padding: '10px', fontWeight: 'bold' }}>{track.title}</td>
                          <td style={{ padding: '10px' }}>{track.artist}</td>
                          <td style={{ padding: '10px', color: '#00f2fe' }}>{track.genre}</td>
                          <td style={{ padding: '10px' }}>{track.duration}</td>
                          <td style={{ padding: '10px', color: '#10b981' }}>{track.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'pitches' && (
              <div style={{ background: 'var(--bg-panel)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '3px', padding: '24px' }}>
                <h3 style={{ fontSize: '16px', marginBottom: '16px' }}>My Submitted Sync Pitches</h3>
                <div className="sm-table-responsive">
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', textAlign: 'left', color: '#64748b' }}>
                        <th style={{ padding: '10px' }}>Date</th>
                        <th style={{ padding: '10px' }}>Target Project</th>
                        <th style={{ padding: '10px' }}>Pitched Track</th>
                        <th style={{ padding: '10px' }}>Client</th>
                        <th style={{ padding: '10px' }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {myPitches.map(pitch => (
                        <tr key={pitch.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                          <td style={{ padding: '10px', color: '#64748b' }}>{pitch.date}</td>
                          <td style={{ padding: '10px', fontWeight: 'bold' }}>{pitch.briefTitle}</td>
                          <td style={{ padding: '10px' }}>{pitch.trackTitle}</td>
                          <td style={{ padding: '10px' }}>{pitch.client}</td>
                          <td style={{ padding: '10px', color: '#00f2fe' }}>{pitch.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'ledger' && (
              <div style={{ background: 'var(--bg-panel)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '3px', padding: '24px' }}>
                <h3 style={{ fontSize: '16px', marginBottom: '16px' }}>Compensation Deal Ledger</h3>
                <div className="sm-deal-ledger-grid">
                  <div style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '3px' }}>
                    <span style={{ fontSize: '11px', color: '#64748b' }}>Sync Fees Invoiced</span>
                    <h4 style={{ margin: '8px 0 0', color: '#00f2fe' }}>${syncFeesInvoiced.toLocaleString(undefined, { minimumFractionDigits: 2 })}</h4>
                  </div>
                  <div style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '3px' }}>
                    <span style={{ fontSize: '11px', color: '#64748b' }}>Accrued Licensing Royalties</span>
                    <h4 style={{ margin: '8px 0 0', color: '#00f2fe' }}>${accruedRoyalties.toLocaleString(undefined, { minimumFractionDigits: 2 })}</h4>
                  </div>
                  <div style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '3px' }}>
                    <span style={{ fontSize: '11px', color: '#64748b' }}>Catalog Advance Payouts</span>
                    <h4 style={{ margin: '8px 0 0', color: '#ef4444' }}>$0 (No advance model)</h4>
                  </div>
                </div>
                <p style={{ fontSize: '12px', color: '#64748b' }}>
                  Ledger entries track upfront synchronization buyout fees, DSP distribution recoupments, and contract cascade percentages as calculated by Phase 7 and Phase 8 backend services.
                </p>
              </div>
            )}

            {activeTab === 'briefs_mgmt' && (
              <div style={{ background: 'var(--bg-panel)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '3px', padding: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
                  <h3 style={{ fontSize: '16px', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}><RiBriefcaseLine style={{ color: '#8b5cf6' }} /> Create Sync Licensing Brief</h3>
                  <button
                    type="button"
                    onClick={() => setIsPostBriefModalOpen(true)}
                    className="btn-secondary"
                    style={{ padding: '7px 14px', fontSize: '12px', border: '1px solid rgba(34, 211, 238, 0.4)', color: '#22d3ee', background: 'rgba(34, 211, 238, 0.08)', borderRadius: '3px', cursor: 'pointer', fontWeight: 700 }}
                  >
                    Launch 4-Step Brief Wizard
                  </button>
                </div>

                {briefPublishNotice && (
                  <div style={{ marginBottom: '16px', padding: '10px 14px', background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.35)', borderRadius: '4px', color: '#6ee7b7', fontSize: '12.5px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
                    <span>✓ {briefPublishNotice}</span>
                    <button type="button" onClick={() => setBriefPublishNotice('')} style={{ background: 'transparent', border: 'none', color: '#6ee7b7', cursor: 'pointer', fontWeight: 'bold' }}>✕</button>
                  </div>
                )}
                
                <form onSubmit={async (e) => {
                  e.preventDefault();
                  if (!briefForm.project.trim() || !briefForm.client.trim()) return;
                  const numericBudget = Number(String(briefForm.budget).replace(/[^0-9.]/g, '')) || 10000;
                  let newBrief = {
                    id: Date.now(),
                    project: briefForm.project.trim(),
                    client: briefForm.client.trim(),
                    budget: briefForm.budget,
                    genre: briefForm.genre,
                    mood: briefForm.mood,
                    deadline: briefForm.deadline,
                    description: briefForm.description.trim(),
                    status: 'Active'
                  };
                  try {
                    const { syncApi } = await import('./lib/api.js');
                    const res = await syncApi.createBrief({
                      title: newBrief.project,
                      client: newBrief.client,
                      budget: numericBudget,
                      genres: [newBrief.genre],
                      moods: [newBrief.mood],
                      synopsis: newBrief.description,
                      deadline: newBrief.deadline
                    });
                    if (res && (res.id || res._id)) {
                      newBrief.id = res.id || res._id;
                    }
                  } catch (err) {
                    console.warn('Backend brief creation fallback:', err);
                  }
                  setBriefs(prev => [newBrief, ...prev]);
                  setBriefForm({ project: '', client: '', budget: '$10,000', genre: 'Synthwave / Phonk', mood: 'Action', deadline: '5 days left', description: '' });
                  setBriefPublishNotice(`Brief "${newBrief.project}" published! Creators on the network are notified immediately.`);
                }} className="sm-brief-create-form">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 'bold' }}>Project Title</label>
                    <input type="text" placeholder="e.g. Cyberpunk Action Spot" value={briefForm.project} onChange={e => setBriefForm({ ...briefForm, project: e.target.value })} required style={{ width: '100%' }} />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 'bold' }}>Client / Network</label>
                    <input type="text" placeholder="e.g. HBO Max / Netflix" value={briefForm.client} onChange={e => setBriefForm({ ...briefForm, client: e.target.value })} required style={{ width: '100%' }} />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 'bold' }}>License Buyout Budget</label>
                    <input type="text" placeholder="e.g. $15,000" value={briefForm.budget} onChange={e => setBriefForm({ ...briefForm, budget: e.target.value })} required style={{ width: '100%' }} />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 'bold' }}>Submission Deadline</label>
                    <input type="text" placeholder="e.g. 5 days left" value={briefForm.deadline} onChange={e => setBriefForm({ ...briefForm, deadline: e.target.value })} required style={{ width: '100%' }} />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 'bold' }}>Target Genre</label>
                    <select value={briefForm.genre} onChange={e => setBriefForm({ ...briefForm, genre: e.target.value })} style={{ width: '100%' }}>
                      <option value="Synthwave / Phonk">Synthwave / Phonk</option>
                      <option value="Indie Pop">Indie Pop</option>
                      <option value="Neo-Classical">Neo-Classical</option>
                      <option value="Cinematic / Epic">Cinematic / Epic</option>
                    </select>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 'bold' }}>Vibe / Mood</label>
                    <select value={briefForm.mood} onChange={e => setBriefForm({ ...briefForm, mood: e.target.value })} style={{ width: '100%' }}>
                      <option value="Action">Action</option>
                      <option value="Melancholy">Melancholy</option>
                      <option value="Uplifting">Uplifting</option>
                      <option value="Tension">Tension</option>
                    </select>
                  </div>
                  <div className="full-width-span" style={{ display: 'flex', flexDirection: 'column', gap: '6px', gridColumn: 'span 2' }}>
                    <label style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 'bold' }}>Detailed Brief Description</label>
                    <textarea placeholder="Specify mood shifts, style references, and cues..." value={briefForm.description} onChange={e => setBriefForm({ ...briefForm, description: e.target.value })} required style={{ width: '100%', height: '80px', padding: '8px', background: '#050409', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '3px', color: '#fff', fontSize: '13px', outline: 'none' }} />
                  </div>
                  <button type="submit" className="btn-get-signed full-width-span" style={{ gridColumn: 'span 2', padding: '12px' }}>Publish Sync Brief</button>
                </form>

                <h4 style={{ fontSize: '14px', marginBottom: '12px', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '16px' }}>Active Briefs Under Your Management</h4>
                <div className="sm-table-responsive">
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', textAlign: 'left', color: '#64748b' }}>
                        <th style={{ padding: '10px' }}>Project</th>
                        <th style={{ padding: '10px' }}>Client</th>
                        <th style={{ padding: '10px' }}>Budget</th>
                        <th style={{ padding: '10px' }}>Deadline</th>
                        <th style={{ padding: '10px' }}>Status</th>
                        <th style={{ padding: '10px', textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {briefs
                        .filter(b => {
                          const q = topbarSearch.trim().toLowerCase();
                          if (!q) return true;
                          return (b.project || '').toLowerCase().includes(q) || (b.client || '').toLowerCase().includes(q) || (b.genre || '').toLowerCase().includes(q);
                        })
                        .map(brief => (
                        <tr key={brief.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                          <td style={{ padding: '10px', fontWeight: 'bold' }}>{brief.project}</td>
                          <td style={{ padding: '10px' }}>{brief.client}</td>
                          <td style={{ padding: '10px', color: '#00f2fe' }}>{brief.budget}</td>
                          <td style={{ padding: '10px' }}>{brief.deadline}</td>
                          <td style={{ padding: '10px', color: '#10b981' }}>{brief.status}</td>
                          <td style={{ padding: '10px', textAlign: 'right' }}>
                            <button
                              type="button"
                              onClick={() => setActiveTab('pitches_received')}
                              className="btn-secondary"
                              style={{ padding: '4px 10px', fontSize: '11px', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '3px', cursor: 'pointer' }}
                            >
                              View Pitches
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'sync_ready_vault' && (
              <div style={{ background: 'var(--bg-panel)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '3px', padding: '24px' }}>
                <h3 style={{ fontSize: '16px', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}><RiMusicFill style={{ color: '#8b5cf6' }} /> Sync-Ready Master Vault</h3>
                <p style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '20px' }}>Verified supervisors can audition clips and download full broadcast-ready WAV stems.</p>
                <SyncReadyView standalone={false} />
              </div>
            )}

            {activeTab === 'pitches_received' && (
              <div style={{ background: 'var(--bg-panel)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '3px', padding: '24px' }}>
                <h3 style={{ fontSize: '16px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}><RiListCheck style={{ color: '#8b5cf6' }} /> Creator Sync Pitches Received</h3>
                <div className="sm-table-responsive">
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', textAlign: 'left', color: '#64748b' }}>
                        <th style={{ padding: '10px' }}>Date</th>
                        <th style={{ padding: '10px' }}>Project</th>
                        <th style={{ padding: '10px' }}>Song Pitched</th>
                        <th style={{ padding: '10px' }}>Artist</th>
                        <th style={{ padding: '10px' }}>Rationale</th>
                        <th style={{ padding: '10px' }}>Status</th>
                        <th style={{ padding: '10px', textAlign: 'center' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pitchesReceived.map(pitch => (
                        <tr key={pitch.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                          <td style={{ padding: '10px', color: '#64748b' }}>{pitch.date}</td>
                          <td style={{ padding: '10px', fontWeight: 'bold' }}>{pitch.briefTitle}</td>
                          <td style={{ padding: '10px', color: '#00f2fe' }}>{pitch.songTitle}</td>
                          <td style={{ padding: '10px' }}>{pitch.artist}</td>
                          <td style={{ padding: '10px', fontSize: '11px', color: '#94a3b8', maxWidth: '240px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={pitch.rationale}>{pitch.rationale}</td>
                          <td style={{ padding: '10px', color: pitch.status === 'Approved' ? '#10b981' : pitch.status === 'Declined' ? '#ef4444' : '#eab308' }}>{pitch.status}</td>
                          <td style={{ padding: '10px', display: 'flex', gap: '6px', justifyContent: 'center' }}>
                            {pitch.status === 'Pending' ? (
                              <>
                                <button onClick={() => {
                                  setActiveContractPitch(pitch);
                                  setSupervisorSignature('');
                                }} className="btn-get-signed" style={{ padding: '4px 10px', fontSize: '11px', background: '#10b981', border: 'none', color: '#000', borderRadius: '3px' }}>Approve & Sign</button>
                                <button onClick={() => {
                                  setPitchesReceived(pitchesReceived.map(p => p.id === pitch.id ? { ...p, status: 'Declined' } : p));
                                }} className="btn-secondary" style={{ padding: '4px 10px', fontSize: '11px', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '3px' }}>Decline</button>
                              </>
                            ) : (
                              <span style={{ fontSize: '11px', color: '#64748b' }}>Processed</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {(activeTab === 'contracts' || activeTab === 'mycontracts' || activeTab === 'escrow_splits') && (
              <MyContractsPanel sessionUser={sessionUser} setActiveTab={setActiveTab} />
            )}

            {activeTab === 'dashboard_publishing' && (
              <div style={{ background: 'var(--bg-panel)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '3px', padding: '24px' }}>
                <h3 style={{ fontSize: '16px', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}><RiFileListLine style={{ color: '#00f2fe' }} /> Music Publishing Administration</h3>
                <p style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '24px' }}>Register your compositions globally with Performing Rights Organizations (PROs) and collect streaming mechanicals.</p>

                <div className="sm-split-columns-grid">
                  {/* Left: Registered tracks */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.05)', padding: '16px', borderRadius: '4px' }}>
                      <h4 style={{ fontSize: '13px', margin: '0 0 12px 0', color: '#fff' }}>Registered Compositions</h4>
                      <div className="sm-table-responsive">
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', textAlign: 'left' }}>
                          <thead>
                            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', color: '#64748b' }}>
                              <th style={{ padding: '8px 4px' }}>Work Title</th>
                              <th style={{ padding: '8px 4px' }}>ISWC</th>
                              <th style={{ padding: '8px 4px' }}>Composer Share</th>
                              <th style={{ padding: '8px 4px' }}>PRO Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                              <td style={{ padding: '10px 4px', fontWeight: 'bold' }}>Midnight Sun</td>
                              <td style={{ padding: '10px 4px', color: '#00f2fe' }}>T-931.205.419-0</td>
                              <td style={{ padding: '10px 4px' }}>100% (ASCAP)</td>
                              <td style={{ padding: '10px 4px', color: '#10b981' }}>✓ Registered</td>
                            </tr>
                            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                              <td style={{ padding: '10px 4px', fontWeight: 'bold' }}>Resonance</td>
                              <td style={{ padding: '10px 4px', color: '#00f2fe' }}>T-928.093.582-1</td>
                              <td style={{ padding: '10px 4px' }}>100% (BMI)</td>
                              <td style={{ padding: '10px 4px' }}>100% (BMI)</td>
                              <td style={{ padding: '10px 4px', color: '#10b981' }}>✓ Registered</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>

                  {/* Right: Connect PRO & Election status */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ background: 'rgba(0, 242, 254, 0.02)', border: '1px solid rgba(0, 242, 254, 0.1)', padding: '16px', borderRadius: '4px' }}>
                      <h4 style={{ fontSize: '13px', margin: '0 0 8px 0', color: '#00f2fe' }}>PRO Affiliation</h4>
                      <p style={{ fontSize: '11px', color: '#94a3b8', lineHeight: '1.4', margin: '0 0 12px 0' }}>Affiliate your compositions directly to collect performance royalties globally.</p>
                      <button onClick={() => alert("Syncing catalog with ASCAP & BMI databases...")} className="btn-get-signed" style={{ width: '100%', padding: '8px', fontSize: '11px', borderRadius: '3px' }}>
                        Refresh PRO Registry
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'dashboard_youtube' && (
              <div style={{ background: 'var(--bg-panel)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '3px', padding: '24px' }}>
                <h3 style={{ fontSize: '16px', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}><RiUpload2Line style={{ color: '#8b5cf6' }} /> YouTube Content ID & UGC Scanner</h3>
                <p style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '24px' }}>Monitor, claim, and monetize user-generated videos containing your compositions across YouTube and TikTok.</p>

                <div className="sm-split-columns-grid">
                  {/* Left: Matched videos */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.05)', padding: '16px', borderRadius: '4px' }}>
                      <h4 style={{ fontSize: '13px', margin: '0 0 12px 0', color: '#fff' }}>Active UGC Ad Revenue Claims</h4>
                      <div className="sm-table-responsive">
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', textAlign: 'left' }}>
                          <thead>
                            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', color: '#64748b' }}>
                              <th style={{ padding: '8px 4px' }}>Claimed Video URL</th>
                              <th style={{ padding: '8px 4px' }}>Track Used</th>
                              <th style={{ padding: '8px 4px' }}>Est. Revenue</th>
                              <th style={{ padding: '8px 4px' }}>Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                              <td style={{ padding: '10px 4px' }}><a href="#" onClick={e => e.preventDefault()} style={{ color: '#00f2fe', textDecoration: 'none' }}>youtube.com/watch?v=ugc982</a></td>
                              <td style={{ padding: '10px 4px', fontWeight: 'bold' }}>Midnight Sun</td>
                              <td style={{ padding: '10px 4px', color: '#10b981' }}>$320.50</td>
                              <td style={{ padding: '10px 4px', color: '#10b981' }}>Claimed</td>
                            </tr>
                            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                              <td style={{ padding: '10px 4px' }}><a href="#" onClick={e => e.preventDefault()} style={{ color: '#00f2fe', textDecoration: 'none' }}>tiktok.com/@vibeuser/video/82</a></td>
                              <td style={{ padding: '10px 4px', fontWeight: 'bold' }}>Summer Drift</td>
                              <td style={{ padding: '10px 4px', color: '#10b981' }}>$112.10</td>
                              <td style={{ padding: '10px 4px', color: '#10b981' }}>Claimed</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>

                  {/* Right: Claim options */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ background: 'rgba(139, 92, 246, 0.02)', border: '1px solid rgba(139, 92, 246, 0.1)', padding: '16px', borderRadius: '4px' }}>
                      <h4 style={{ fontSize: '13px', margin: '0 0 8px 0', color: '#8b5cf6' }}>Ingest Sound Fingerprints</h4>
                      <p style={{ fontSize: '11px', color: '#94a3b8', lineHeight: '1.4', margin: '0 0 12px 0' }}>Upload masters directly to scan platforms for matched uses.</p>
                      <button onClick={() => alert("Submitting catalog acoustic hashes to Content ID scanning engine...")} className="btn-primary" style={{ width: '100%', padding: '8px', fontSize: '11px', borderRadius: '3px', background: '#8b5cf6', border: 'none', color: '#fff', fontWeight: 'bold' }}>
                        Scan Fingerprints
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'profile' && (
              <div className="dashboard-card" style={{ maxWidth: '600px', margin: '0 auto' }}>
                <h3 style={{ fontSize: '16px', fontWeight: '800', marginBottom: '8px', color: '#fff' }}>Profile &amp; Account Settings</h3>
                <p style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '20px' }}>Update your creator identity and public brand metadata.</p>
                
                <form onSubmit={(e) => {
                  e.preventDefault();
                  localStorage.setItem('syncmavens_user_name', userName);
                  localStorage.setItem('syncmavens_user_email', userEmail);
                  alert('Profile settings updated successfully!');
                }} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div className="sm-form-two-col">
                    <div>
                      <label style={{ fontSize: '11px', color: '#94a3b8', display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Full Name</label>
                      <input 
                        type="text" 
                        value={userName} 
                        onChange={(e) => setUserName(e.target.value)}
                        style={{ width: '100%', padding: '8px 12px', background: '#050409', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '3px', color: '#fff', fontSize: '13px' }} 
                        required
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '11px', color: '#94a3b8', display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Email Address</label>
                      <input 
                        type="email" 
                        value={userEmail} 
                        onChange={(e) => setUserEmail(e.target.value)}
                        style={{ width: '100%', padding: '8px 12px', background: '#050409', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '3px', color: '#fff', fontSize: '13px' }} 
                        required
                      />
                    </div>
                  </div>

                  <div className="sm-form-two-col">
                    <div>
                      <label style={{ fontSize: '11px', color: '#94a3b8', display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Brand / Label Name</label>
                      <input 
                        type="text" 
                        defaultValue={userName + " Music"} 
                        style={{ width: '100%', padding: '8px 12px', background: '#050409', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '3px', color: '#fff', fontSize: '13px' }} 
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '11px', color: '#94a3b8', display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Region / Country</label>
                      <select 
                        style={{ width: '100%', padding: '8px 12px', background: '#050409', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '3px', color: '#fff', fontSize: '13px' }} 
                      >
                        <option value="KE">Kenya (Nairobi)</option>
                        <option value="US">United States (Atlanta)</option>
                        <option value="GB">United Kingdom (London)</option>
                        <option value="NG">Nigeria (Lagos)</option>
                        <option value="ZA">South Africa (Johannesburg)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label style={{ fontSize: '11px', color: '#94a3b8', display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Creator Bio</label>
                    <textarea 
                      placeholder="Add a brand bio so supervisors can locate your catalog vibes..." 
                      style={{ width: '100%', height: '80px', padding: '8px 12px', background: '#050409', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '3px', color: '#fff', fontSize: '13px' }} 
                    />
                  </div>

                  <button type="submit" className="btn-get-signed" style={{ padding: '12px', fontWeight: 'bold' }}>
                    Save Settings
                  </button>
                </form>
              </div>
            )}

            {activeTab === 'app_marketplace' && (
              <div style={{ background: 'var(--bg-panel)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '3px', padding: '24px' }}>
                <h3 style={{ fontSize: '16px', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}><RiGlobalLine style={{ color: '#00f2fe' }} /> Intermaven App Marketplace</h3>
                <p style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '24px' }}>Activate and coordinate utility software across the shared decentralised music network.</p>
                
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
                  <div style={{ border: '1px solid rgba(255,255,255,0.08)', borderRadius: '4px', padding: '16px', background: 'rgba(255,255,255,0.01)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '160px' }}>
                    <div>
                      <h4 style={{ margin: '0 0 6px 0', fontSize: '14px', color: '#fff' }}>SyncMavens Dashboard</h4>
                      <p style={{ fontSize: '11px', color: '#64748b', lineHeight: '1.4', margin: '0 0 12px 0' }}>Supervisors and creators matching catalog files against cinema briefs.</p>
                    </div>
                    <span style={{ fontSize: '11px', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.25)', color: '#10b981', padding: '4px 8px', borderRadius: '3px', fontWeight: 'bold', alignSelf: 'flex-start' }}>✓ Active in Sandbox</span>
                  </div>

                  <div style={{ border: '1px solid rgba(255,255,255,0.08)', borderRadius: '4px', padding: '16px', background: 'rgba(255,255,255,0.01)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '160px' }}>
                    <div>
                      <h4 style={{ margin: '0 0 6px 0', fontSize: '14px', color: '#fff' }}>TuneStream Player</h4>
                      <p style={{ fontSize: '11px', color: '#64748b', lineHeight: '1.4', margin: '0 0 12px 0' }}>Consumer audio player and listener playlists hosting tool.</p>
                    </div>
                    <button onClick={() => alert("Launching TuneStream service mapping...")} className="btn-get-signed" style={{ padding: '6px 12px', fontSize: '11px', borderRadius: '3px' }}>Launch Service</button>
                  </div>

                  <div style={{ border: '1px solid rgba(255,255,255,0.08)', borderRadius: '4px', padding: '16px', background: 'rgba(255,255,255,0.01)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '160px' }}>
                    <div>
                      <h4 style={{ margin: '0 0 6px 0', fontSize: '14px', color: '#fff' }}>TunePay POS terminal</h4>
                      <p style={{ fontSize: '11px', color: '#64748b', lineHeight: '1.4', margin: '0 0 12px 0' }}>Live cash-out splits settlement ledger module for gigs.</p>
                    </div>
                    <button onClick={() => alert("Connecting TunePay point-of-sale mapping...")} className="btn-get-signed" style={{ padding: '6px 12px', fontSize: '11px', borderRadius: '3px' }}>Connect POS</button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'domain_mappings' && (
              <div style={{ background: 'var(--bg-panel)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '3px', padding: '24px' }}>
                <h3 style={{ fontSize: '16px', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}><RiGlobalLine style={{ color: '#00f2fe' }} /> DNS Domain Mappings</h3>
                <p style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '24px' }}>Map custom domains to separate utility modules on the Intermaven platform.</p>

                <div className="sm-table-responsive">
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', textAlign: 'left', marginBottom: '20px' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', color: '#64748b' }}>
                        <th style={{ padding: '8px 4px' }}>Host Domain</th>
                        <th style={{ padding: '8px 4px' }}>Target Mapping</th>
                        <th style={{ padding: '8px 4px' }}>Verification</th>
                        <th style={{ padding: '8px 4px' }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                        <td style={{ padding: '10px 4px', fontWeight: 'bold' }}>syncmavens.com</td>
                        <td style={{ padding: '10px 4px', color: '#00f2fe' }}>syncmavens</td>
                        <td style={{ padding: '10px 4px', color: '#10b981' }}>✓ Verified CNAME</td>
                        <td style={{ padding: '10px 4px', color: '#10b981' }}>Live</td>
                      </tr>
                      <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                        <td style={{ padding: '10px 4px', fontWeight: 'bold' }}>tunestream.co</td>
                        <td style={{ padding: '10px 4px', color: '#00f2fe' }}>tunestream</td>
                        <td style={{ padding: '10px 4px', color: '#f4d35e' }}>Pending DNS Propagation</td>
                        <td style={{ padding: '10px 4px', color: '#f4d35e' }}>Propagating</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <button onClick={() => alert("Verification in progress...")} className="btn-primary" style={{ padding: '8px 16px', fontSize: '11px', borderRadius: '3px', background: '#00f2fe', color: '#000', border: 'none', fontWeight: 'bold' }}>Verify New Mapping</button>
              </div>
            )}

            {activeTab === 'promoted_acts' && (
              <div style={{ background: 'var(--bg-panel)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '3px', padding: '24px' }}>
                <h3 style={{ fontSize: '16px', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}><RiSparklingLine style={{ color: '#00f2fe' }} /> Promoted Acts & Featured Placements</h3>
                <p style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '24px' }}>Configure featured creators listed across corporate landing portals.</p>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
                  <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.08)', padding: '16px', borderRadius: '4px', textAlign: 'center' }}>
                    <img src="https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=80&auto=format&fit=crop&q=60" style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover', margin: '0 auto 8px' }} />
                    <h5 style={{ margin: '0 0 4px', fontSize: '13px' }}>Aisha Okoro</h5>
                    <span style={{ fontSize: '10px', color: '#64748b', display: 'block', marginBottom: '12px' }}>Nairobi Sunset (House)</span>
                    <button onClick={() => alert("Editing placement...")} className="btn-get-signed" style={{ padding: '4px 10px', fontSize: '10px', borderRadius: '3px', width: '100%' }}>Edit slot</button>
                  </div>

                  <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.08)', padding: '16px', borderRadius: '4px', textAlign: 'center' }}>
                    <img src="https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=80&auto=format&fit=crop&q=60" style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover', margin: '0 auto 8px' }} />
                    <h5 style={{ margin: '0 0 4px', fontSize: '13px' }}>Caleb</h5>
                    <span style={{ fontSize: '10px', color: '#64748b', display: 'block', marginBottom: '12px' }}>Lagos Lights (Afrobeats)</span>
                    <button onClick={() => alert("Editing placement...")} className="btn-get-signed" style={{ padding: '4px 10px', fontSize: '10px', borderRadius: '3px', width: '100%' }}>Edit slot</button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'splits' && <TuneLedgerSplitCascadePanel sessionUser={sessionUser} />}
            {activeTab === 'affiliates' && <AffiliateAdminPanel sessionUser={sessionUser} />}
            {activeTab === 'label-team' && (
              <LabelTeamRosterPanel
                sessionUser={sessionUser}
                setActiveTab={setActiveTab}
                activeArtist={activeArtist}
                onSelectArtist={handleSwitchArtist}
              />
            )}
            {activeTab === 'admin-team' && (
              <AdminTeamRosterPanel
                sessionUser={sessionUser}
                setActiveTab={setActiveTab}
              />
            )}
            {activeTab === 'support' && <SupportTicketsPanel sessionUser={sessionUser} />}
            {(activeTab === 'sync_marketplace' || activeTab === 'sync') && <SyncMarketplacePanel sessionUser={sessionUser} />}

          </div>

          {/* Copyright strip */}
          <div className="dashboard-copyright-strip">
            <span>© {new Date().getFullYear()} TuneMavens Ltd. All rights reserved.</span>
            <span className="dashboard-copyright-divider">·</span>
            <span>Operating on the shared Intermaven network.</span>
          </div>
        </main>

        <SyncBriefCreationWizard
          isOpen={isPostBriefModalOpen}
          onClose={() => setIsPostBriefModalOpen(false)}
          sessionUser={sessionUser}
          isLoggedIn={isLoggedIn}
          onCreated={(newBrief) => {
            setBriefs((prev) => [{
              id: newBrief.id || Date.now(),
              project: newBrief.title,
              client: newBrief.client || newBrief.project_type || 'Music Supervisor',
              budget: newBrief.budget_label || `$${Number(newBrief.budget_fee || 0).toLocaleString()}`,
              duration: newBrief.usage || 'Full Sync',
              status: 'Active',
              genre: (newBrief.required_genres || []).join(' / '),
              mood: (newBrief.required_moods || []).join(' / '),
              deadline: newBrief.deadline_date || 'Open',
              description: newBrief.synopsis || newBrief.notes || ''
            }, ...prev]);
            setBriefPublishNotice(`Brief "${newBrief.title}" published! Creators on the network are notified immediately.`);
            setActiveTab('briefs_mgmt');
          }}
        />
        <CreditReloadModal
          isOpen={isCreditReloadOpen}
          onClose={() => setIsCreditReloadOpen(false)}
          sessionUser={sessionUser}
          onCreditsUpdated={(newCredits) => {
            setUserCredits(newCredits);
            localStorage.setItem('tunemavens_user_credits', newCredits.toString());
          }}
        />
        <AffiliatePayoutSettingsModal
          isOpen={isPayoutSettingsModalOpen}
          onClose={() => setIsPayoutSettingsModalOpen(false)}
          sessionUser={sessionUser}
        />
        <AffiliateReferralLinkModal
          isOpen={isReferralLinkModalOpen}
          onClose={() => setIsReferralLinkModalOpen(false)}
          sessionUser={sessionUser}
        />
        <AffiliateDirectTalentModal
          isOpen={isDirectTalentModalOpen}
          onClose={() => setIsDirectTalentModalOpen(false)}
          sessionUser={sessionUser}
        />
        <AppHelpAiControls
          activeTab={activeTab}
          sessionUser={sessionUser}
          headless
        />

        {renderHoverTooltip()}
        {renderContractModal()}
      </div>
  ) : (
    <div className="landing-layout">
      {/* Navigation Bar */}
      <header className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="nav-inner-container">
          <div className="nav-logo-container-role">
            <Link to="/" className="nav-logo-link" onClick={() => setMobileNavOpen(false)}>
              <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'flex-end', lineHeight: 1 }}>
                <img 
                  src={smLogo} 
                  alt="SyncMavens Logo" 
                  className="logo-image-role logo-image logo-desktop" 
                />
                <img 
                  src={smIcon} 
                  alt="SyncMavens Icon" 
                  className="logo-image-role logo-image logo-mobile-icon" 
                  onError={(e) => { e.currentTarget.src = '/favicon.png'; }}
                />
                <BetaBadge className="logo-beta-tag" fontSize="9px" letterSpacing="1px" marginTop="-3px" />
              </div>
            </Link>
            <a
              href="https://tunemavens.com/"
              onClick={handleBackToTuneMavens}
              className="back-to-tm-link"
            >
              {"<< a tunemavens utility"}
            </a>
          </div>

          {/* Mobile Menu Button */}
          <button 
            type="button" 
            className="mobile-toggle" 
            onClick={() => setMobileNavOpen(!mobileNavOpen)}
            aria-label="Toggle navigation menu"
          >
            {mobileNavOpen ? <RiCloseFill size={26} /> : <RiMenuFill size={26} />}
          </button>

          {/* Simplified 5-link public menu + Post a brief */}
          <ul className={`nav-links ${mobileNavOpen ? 'mobile-open' : ''}`}>
            <li>
              <Link to="/for-supervisors" className="nav-link" onClick={() => { setMobileNavOpen(false); setOpenDropdown(null); }}>
                For Supervisors
              </Link>
            </li>
            <li>
              <Link to="/for-artists" className="nav-link" onClick={() => { setMobileNavOpen(false); setOpenDropdown(null); }}>
                For Artists
              </Link>
            </li>
            <li>
              <Link to="/opportunities" className="nav-link" onClick={() => { setMobileNavOpen(false); setOpenDropdown(null); }}>
                Open Briefs
              </Link>
            </li>
            <li>
              <Link to="/how-it-works" className="nav-link" onClick={() => { setMobileNavOpen(false); setOpenDropdown(null); }}>
                How it works
              </Link>
            </li>

            {/* Mobile Region Switcher & CTAs inside scroll flow */}
            {mobileNavOpen && (
              <li className="mobile-nav-actions">
                <div className="mobile-switcher-wrapper">
                  <RegionSwitcher />
                </div>
                <div className="mobile-nav-ctas">
                  {isLoggedIn ? (
                    <>
                      <button 
                        onClick={() => { setMobileNavOpen(false); navigate('/dashboard'); }} 
                        className="btn-secondary mobile-cta-btn"
                      >
                        Dashboard
                      </button>
                      <button 
                        onClick={() => { setMobileNavOpen(false); navigate('/post-brief'); }} 
                        className="btn-primary mobile-cta-btn"
                      >
                        Post a brief
                      </button>
                    </>
                  ) : (
                    <>
                      <button 
                        onClick={() => { setMobileNavOpen(false); navigate('/login'); }} 
                        className="btn-secondary mobile-cta-btn"
                      >
                        Log in
                      </button>
                      <button 
                        onClick={() => { setMobileNavOpen(false); navigate('/post-brief'); }} 
                        className="btn-primary mobile-cta-btn"
                      >
                        Post a brief
                      </button>
                    </>
                  )}
                </div>
              </li>
            )}
          </ul>

          {/* Desktop Actions */}
          <div className="nav-desktop-actions-box" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className="desktop-switcher">
              <RegionSwitcher />
            </div>
            {isLoggedIn ? (
              <>
                <button onClick={() => navigate('/dashboard')} className="btn-secondary">
                  Dashboard
                </button>
                <button onClick={() => navigate('/post-brief')} className="btn-primary">
                  Post a brief
                </button>
              </>
            ) : (
              <>
                <button onClick={() => navigate('/login')} className="btn-secondary">
                  Log in
                </button>
                <button onClick={() => navigate('/post-brief')} className="btn-primary">
                  Post a brief
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Pages Router Content */}
      <Routes location={backgroundLocation}>
        <Route path="/" element={
          <>
            {/* 1. 2-Slide Persona Hero Banner with Hero Images */}
            <div className="hw">
              <div className="bgs">
                {backgrounds.map((bg, idx) => (
                  <div 
                    key={idx}
                    className={`bg ${currentSlide === idx ? 'on' : ''}`}
                    style={{
                      backgroundImage: bg,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      filter: currentSlide === idx 
                        ? (titleHovered ? 'brightness(1.05) blur(0px)' : 'brightness(0.6) blur(1.5px)')
                        : 'none',
                      transform: currentSlide === idx && titleHovered ? 'scale(1.03)' : 'scale(1)',
                      transition: 'filter 0.8s cubic-bezier(0.25, 1, 0.5, 1), transform 0.8s cubic-bezier(0.25, 1, 0.5, 1)'
                    }}
                  />
                ))}
                <div 
                  className="bgo" 
                  style={{
                    opacity: titleHovered ? 0.35 : 0.75,
                    transition: 'opacity 0.8s cubic-bezier(0.25, 1, 0.5, 1)'
                  }}
                />
              </div>

              <div className="hs">
                <div 
                  className="hcont"
                  key={currentSlide}
                  onMouseEnter={() => setTitleHovered(true)}
                  onMouseLeave={() => setTitleHovered(false)}
                >
                  <div className={`he hbadge ${slideState}`}>
                    <span 
                      className="bdot" 
                      style={{ 
                        background: currentSlideData.dot,
                        animation: 'pulseGlow 2s infinite'
                      }} 
                    />
                    <span>{currentSlideData.badge}</span>
                  </div>
                  
                  <h1 className="ht htitle">
                    <span className={`ht-line ht-line-1 ${slideState}`}>{currentSlideData.hLine1}</span>
                    <span 
                      className={`ht-line ht-line-2 ${slideState}`}
                      style={{ color: currentSlideData.hLine2Color }}
                    >
                      {currentSlideData.hLine2}
                    </span>
                  </h1>
                  
                  <p className={`hp hsub ${slideState}`}>
                    {currentSlideData.s}
                  </p>

                  <div className={`hb hbtns ${slideState}`}>
                    <button type="button" onClick={() => handleHeroAction(currentSlideData.b1action)} className="hbp">
                      {currentSlideData.b1}
                    </button>
                    <button type="button" onClick={() => handleHeroAction(currentSlideData.b2action)} className="hbg">
                      {currentSlideData.b2}
                    </button>
                  </div>
                </div>
              </div>

              <div className={`sui-arrows ${slideState}`}>
                <button type="button" className="slide-nav prev" onClick={goToPrevSlide} aria-label="Previous slide">‹</button>
                <button type="button" className="slide-nav next" onClick={goToNextSlide} aria-label="Next slide">›</button>
              </div>

              <div className={`sui-bottom ${slideState}`}>
                <div className="spr">
                  <div key={currentSlide} className="spb animating" />
                </div>
                <div className="sdots">
                  {SLIDES.map((_, index) => (
                    <button
                      key={index}
                      type="button"
                      className={`sd ${index === currentSlide ? 'on' : ''}`}
                      onClick={() => goToSlide(index)}
                      aria-label={`Go to slide ${index + 1}`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* 2. How It Works: 3 steps per audience + Pricing & Payouts */}
            <section className="landing-stepper" id="how-it-works" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', paddingBottom: '72px', paddingTop: '64px' }}>
              <h2 style={{ textAlign: 'center', fontSize: '30px', fontWeight: '800', marginBottom: '8px' }}>How it works</h2>
              <p style={{ textAlign: 'center', color: '#94a3b8', fontSize: '14px', marginBottom: '40px', maxWidth: '620px', margin: '0 auto 40px' }}>
                Clear steps for music supervisors and artists — plus transparent payouts with no hidden fees.
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px', marginBottom: '36px' }}>
                {/* Supervisors */}
                <div id="for-supervisors" className="step-card" style={{ padding: '28px', background: 'var(--bg-panel)', border: '1px solid rgba(0, 242, 254, 0.18)', borderRadius: '4px' }}>
                  <div style={{ fontSize: '11px', fontWeight: '800', color: '#00f2fe', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px' }}>For Supervisors</div>
                  <h3 style={{ fontSize: '20px', color: '#fff', margin: '0 0 18px 0' }}>Find the right track fast</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', textAlign: 'left' }}>
                    <div>
                      <strong style={{ color: '#fff', fontSize: '14px' }}>1. Post a brief</strong>
                      <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#94a3b8' }}>Share your project, mood, genre, and budget. Posting a brief is free.</p>
                    </div>
                    <div>
                      <strong style={{ color: '#fff', fontSize: '14px' }}>2. Review tracks</strong>
                      <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#94a3b8' }}>Listen to matching tracks with ownership confirmed and rights already sorted.</p>
                    </div>
                    <div>
                      <strong style={{ color: '#fff', fontSize: '14px' }}>3. License your pick</strong>
                      <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#94a3b8' }}>Your payment is held safely until you approve a track and download the files.</p>
                    </div>
                  </div>
                </div>

                {/* Artists */}
                <div id="for-artists" className="step-card" style={{ padding: '28px', background: 'var(--bg-panel)', border: '1px solid rgba(139, 92, 246, 0.22)', borderRadius: '4px' }}>
                  <div style={{ fontSize: '11px', fontWeight: '800', color: '#a78bfa', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px' }}>For Artists</div>
                  <h3 style={{ fontSize: '20px', color: '#fff', margin: '0 0 18px 0' }}>Get heard by real projects</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', textAlign: 'left' }}>
                    <div>
                      <strong style={{ color: '#fff', fontSize: '14px' }}>1. Find a brief</strong>
                      <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#94a3b8' }}>Browse open music requests with deadlines, budgets, and sound notes up front.</p>
                    </div>
                    <div>
                      <strong style={{ color: '#fff', fontSize: '14px' }}>2. Submit a track</strong>
                      <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#94a3b8' }}>Pick a track from your uploads or upload a new one, and confirm you own it.</p>
                    </div>
                    <div>
                      <strong style={{ color: '#fff', fontSize: '14px' }}>3. Get paid if it&apos;s chosen</strong>
                      <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#94a3b8' }}>Automatic payouts to everyone who owns the song. You keep 100% of your copyrights.</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Pricing & Payout Pathways (moved into How it works) */}
              <div id="licensing-options" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
                <div className="step-card" style={{ padding: '24px', border: '1px solid rgba(16, 185, 129, 0.25)', background: 'rgba(16, 185, 129, 0.04)', textAlign: 'left' }}>
                  <div style={{ fontSize: '28px', fontWeight: '900', color: '#10b981', marginBottom: '4px' }}>90% to artist</div>
                  <h4 style={{ margin: '0 0 8px 0', fontSize: '16px', color: '#fff' }}>Standard Briefs (90/10 split)</h4>
                  <p style={{ margin: 0, fontSize: '13px', color: '#94a3b8', lineHeight: 1.5 }}>
                    For direct briefs posted on SyncMavens, 90% goes to the artist and song owners, and 10% covers platform and safe payment handling.
                  </p>
                </div>

                <div className="step-card" style={{ padding: '24px', border: '1px solid rgba(0, 242, 254, 0.25)', background: 'rgba(0, 242, 254, 0.04)', textAlign: 'left' }}>
                  <div style={{ fontSize: '28px', fontWeight: '900', color: '#00f2fe', marginBottom: '4px' }}>52.5% to artist</div>
                  <h4 style={{ margin: '0 0 8px 0', fontSize: '16px', color: '#fff' }}>Guaranteed Placement Pathway</h4>
                  <p style={{ margin: 0, fontSize: '13px', color: '#94a3b8', lineHeight: 1.5 }}>
                    When backed by industry partners who secure guaranteed placements, partners take 30% off the top and SyncMavens takes a 25% fee on the remaining 70%, leaving 52.5% for the artist.
                  </p>
                </div>
              </div>
            </section>

            {/* 3. Open Briefs Preview (real briefs only, clean empty state if none) */}
            <OpportunitiesView briefs={briefs} onSelectBriefForPitch={(b) => setPublicPitchBrief(b)} />

            {/* 4. Trust Strip */}
            <section style={{
              padding: '32px 24px',
              background: 'rgba(255,255,255,0.02)',
              borderTop: '1px solid rgba(255,255,255,0.06)',
              borderBottom: '1px solid rgba(255,255,255,0.06)',
              textAlign: 'center'
            }}>
              <div style={{ maxWidth: '900px', margin: '0 auto', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '24px', alignItems: 'center' }}>
                <span style={{ fontSize: '14px', fontWeight: '700', color: '#fff' }}>
                  Free to post. Payment is held safely until you approve a track.
                </span>
                <span style={{ color: '#475569' }}>|</span>
                <span style={{ fontSize: '14px', color: '#10b981', fontWeight: '700' }}>
                  90% to artist on standard briefs · 52.5% on guaranteed placements
                </span>
              </div>
            </section>

            {/* 5. Closing Call to Action */}
            <section style={{ padding: '64px 24px', textAlign: 'center' }}>
              <h2 style={{ fontSize: '28px', fontWeight: '800', color: '#fff', margin: '0 0 12px 0' }}>Ready to get started?</h2>
              <p style={{ fontSize: '14px', color: '#94a3b8', margin: '0 auto 24px', maxWidth: '520px' }}>
                Post a brief for your next project or browse open briefs to submit your music.
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '14px', flexWrap: 'wrap' }}>
                <button type="button" onClick={() => navigate('/post-brief')} className="hbp">
                  Post a brief
                </button>
                <button type="button" onClick={() => navigate('/opportunities')} className="hbg">
                  See open briefs
                </button>
              </div>
            </section>
          </>
        } />

        <Route path="/for-supervisors" element={
          <div className="standalone-page-wrapper">
            <div className="page-header-banner" style={{ backgroundImage: `url(${syncPlacementHero})` }}>
              <div className="page-header-overlay" />
              <div className="page-header-content">
                <h1 className="page-header-title">For Supervisors</h1>
                <div className="page-header-breadcrumb">
                  <Link to="/" className="breadcrumb-link">Home</Link>
                  <span className="breadcrumb-separator">/</span>
                  <span className="breadcrumb-active">For Supervisors</span>
                </div>
              </div>
            </div>
            <section className="landing-stepper" style={{ paddingTop: '60px', paddingBottom: '60px', maxWidth: '820px', margin: '0 auto' }}>
              <div style={{ fontSize: '12px', fontWeight: '800', color: '#00f2fe', textTransform: 'uppercase', marginBottom: '8px' }}>For Supervisors</div>
              <h2 style={{ fontSize: '30px', fontWeight: '900', color: '#fff', margin: '0 0 12px 0' }}>Music you can license in days, with the rights already sorted</h2>
              <p style={{ fontSize: '15px', color: '#94a3b8', lineHeight: 1.6, marginBottom: '28px' }}>
                Post a brief for free, review matching tracks with ownership confirmed, and pay only when you approve a track.
              </p>
              <div style={{ display: 'grid', gap: '16px', marginBottom: '28px' }}>
                <div className="step-card" style={{ padding: '20px', textAlign: 'left' }}>
                  <strong style={{ color: '#fff' }}>1. Post a brief</strong>
                  <p style={{ margin: '6px 0 0', fontSize: '13px', color: '#94a3b8' }}>Tell artists about your film, ad, game, or series, the sound you need, and your budget range.</p>
                </div>
                <div className="step-card" style={{ padding: '20px', textAlign: 'left' }}>
                  <strong style={{ color: '#fff' }}>2. Review tracks</strong>
                  <p style={{ margin: '6px 0 0', fontSize: '13px', color: '#94a3b8' }}>Every submission confirms ownership up front so clearances don&apos;t stall your edit.</p>
                </div>
                <div className="step-card" style={{ padding: '20px', textAlign: 'left' }}>
                  <strong style={{ color: '#fff' }}>3. License your pick</strong>
                  <p style={{ margin: '6px 0 0', fontSize: '13px', color: '#94a3b8' }}>Your payment is held safely until you approve a track.</p>
                </div>
              </div>
              <button type="button" onClick={() => navigate('/post-brief')} className="hbp">Post a brief</button>
            </section>
          </div>
        } />

        <Route path="/for-artists" element={
          <div className="standalone-page-wrapper">
            <div className="page-header-banner" style={{ backgroundImage: `url(${creatorCatalogHero})` }}>
              <div className="page-header-overlay" />
              <div className="page-header-content">
                <h1 className="page-header-title">For Artists</h1>
                <div className="page-header-breadcrumb">
                  <Link to="/" className="breadcrumb-link">Home</Link>
                  <span className="breadcrumb-separator">/</span>
                  <span className="breadcrumb-active">For Artists</span>
                </div>
              </div>
            </div>
            <section className="landing-stepper" style={{ paddingTop: '60px', paddingBottom: '60px', maxWidth: '820px', margin: '0 auto' }}>
              <div style={{ fontSize: '12px', fontWeight: '800', color: '#a78bfa', textTransform: 'uppercase', marginBottom: '8px' }}>For Artists</div>
              <h2 style={{ fontSize: '30px', fontWeight: '900', color: '#fff', margin: '0 0 12px 0' }}>Get your music in front of supervisors</h2>
              <p style={{ fontSize: '15px', color: '#94a3b8', lineHeight: 1.6, marginBottom: '28px' }}>
                Browse open briefs, submit your track in three steps, and keep 90% on standard briefs (or 52.5% on guaranteed placement partner deals).
              </p>
              <div style={{ display: 'grid', gap: '16px', marginBottom: '28px' }}>
                <div className="step-card" style={{ padding: '20px', textAlign: 'left' }}>
                  <strong style={{ color: '#fff' }}>1. Find a brief</strong>
                  <p style={{ margin: '6px 0 0', fontSize: '13px', color: '#94a3b8' }}>See deadlines, budgets, and sound requirements before signing up.</p>
                </div>
                <div className="step-card" style={{ padding: '20px', textAlign: 'left' }}>
                  <strong style={{ color: '#fff' }}>2. Submit a track</strong>
                  <p style={{ margin: '6px 0 0', fontSize: '13px', color: '#94a3b8' }}>Pick from your uploads or upload a track, confirm ownership, and send.</p>
                </div>
                <div className="step-card" style={{ padding: '20px', textAlign: 'left' }}>
                  <strong style={{ color: '#fff' }}>3. Automatic payouts to everyone who owns the song</strong>
                  <p style={{ margin: '6px 0 0', fontSize: '13px', color: '#94a3b8' }}>When your track is chosen, payouts go automatically to you and your collaborators.</p>
                </div>
              </div>
              <button type="button" onClick={() => navigate('/opportunities')} className="hbp">See open briefs</button>
            </section>
          </div>
        } />

        <Route path="/how-it-works" element={
          <div className="standalone-page-wrapper">
            <div className="page-header-banner" style={{ backgroundImage: `url(${splitsCascadeHero})` }}>
              <div className="page-header-overlay" />
              <div className="page-header-content">
                <h1 className="page-header-title">How It Works</h1>
                <div className="page-header-breadcrumb">
                  <Link to="/" className="breadcrumb-link">Home</Link>
                  <span className="breadcrumb-separator">/</span>
                  <span className="breadcrumb-active">How it works</span>
                </div>
              </div>
            </div>
            <section className="landing-stepper" style={{ paddingTop: '60px', paddingBottom: '60px', maxWidth: '880px', margin: '0 auto' }}>
              <h2 style={{ fontSize: '30px', fontWeight: '900', color: '#fff', margin: '0 0 12px 0', textAlign: 'center' }}>How SyncMavens works</h2>
              <p style={{ fontSize: '15px', color: '#94a3b8', textAlign: 'center', marginBottom: '36px' }}>
                Clear pricing and simple steps for both music supervisors and artists.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '32px' }}>
                <div className="step-card" style={{ padding: '24px', border: '1px solid rgba(16, 185, 129, 0.25)', textAlign: 'left' }}>
                  <div style={{ fontSize: '26px', fontWeight: '900', color: '#10b981', marginBottom: '6px' }}>90% to artist</div>
                  <h3 style={{ margin: '0 0 8px', color: '#fff', fontSize: '16px' }}>Standard Briefs (90/10 split)</h3>
                  <p style={{ margin: 0, fontSize: '13px', color: '#94a3b8', lineHeight: 1.5 }}>
                    Supervisors post for free and pay only when they approve a track. 90% goes to the artist and song owners; 10% covers the platform.
                  </p>
                </div>
                <div className="step-card" style={{ padding: '24px', border: '1px solid rgba(0, 242, 254, 0.25)', textAlign: 'left' }}>
                  <div style={{ fontSize: '26px', fontWeight: '900', color: '#00f2fe', marginBottom: '6px' }}>52.5% to artist</div>
                  <h3 style={{ margin: '0 0 8px', color: '#fff', fontSize: '16px' }}>Guaranteed Placement Pathway</h3>
                  <p style={{ margin: 0, fontSize: '13px', color: '#94a3b8', lineHeight: 1.5 }}>
                    Industry partners take 30% off the top to secure guaranteed placements, then SyncMavens takes a 25% fee on the remaining 70%, leaving 52.5% to the artist.
                  </p>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '14px', flexWrap: 'wrap' }}>
                <button type="button" onClick={() => navigate('/post-brief')} className="hbp">Post a brief</button>
                <button type="button" onClick={() => navigate('/opportunities')} className="hbg">See open briefs</button>
              </div>
            </section>
          </div>
        } />

        <Route path="/post-brief" element={
          <div className="standalone-page-wrapper">
            <div className="page-header-banner" style={{ backgroundImage: `url(${interstellarHeader})` }}>
              <div className="page-header-overlay" />
              <div className="page-header-content">
                <h1 className="page-header-title">Post a Music Brief</h1>
                <div className="page-header-breadcrumb">
                  <Link to="/" className="breadcrumb-link">Home</Link>
                  <span className="breadcrumb-separator">/</span>
                  <span className="breadcrumb-active">Post a brief</span>
                </div>
              </div>
            </div>
            <div style={{ padding: '48px 16px 60px', maxWidth: '760px', margin: '0 auto' }}>
            <SyncBriefCreationWizard
              isOpen={true}
              embedded={true}
              isLoggedIn={isLoggedIn}
              onRequireAuth={() => navigate('/register')}
              onClose={() => navigate('/')}
              onCreated={(newBrief) => {
                setBriefs((prev) => [{
                  id: newBrief.id || Date.now(),
                  project: newBrief.title,
                  client: newBrief.client || newBrief.project_type || 'Music Supervisor',
                  budget: newBrief.budget_label || `$${Number(newBrief.budget_fee || 0).toLocaleString()}`,
                  duration: newBrief.usage || 'Full Sync',
                  status: 'Active',
                  genre: (newBrief.required_genres || []).join(' / '),
                  mood: (newBrief.required_moods || []).join(' / '),
                  deadline: newBrief.deadline_date || 'Open',
                  description: newBrief.synopsis || newBrief.notes || ''
                }, ...prev]);
                navigate('/opportunities');
              }}
            />
            </div>
          </div>
        } />

        <Route path="/open-briefs" element={<OpportunitiesView briefs={briefs} standalone={true} onSelectBriefForPitch={(b) => setPublicPitchBrief(b)} />} />
        
        <Route path="/opportunities" element={<OpportunitiesView briefs={briefs} standalone={true} onSelectBriefForPitch={(b) => setPublicPitchBrief(b)} />} />
        <Route path="/analyzer" element={<AnalyzerView briefs={briefs} simulatorForm={simulatorForm} setSimulatorForm={setSimulatorForm} runSimulation={runSimulation} simulating={simulating} simStep={simStep} simReport={simReport} loadSampleTrack={loadSampleTrack} navigate={navigate} standalone={true} uploadedFileName={uploadedFileName} setUploadedFileName={setUploadedFileName} showConfirmModal={showConfirmModal} setShowConfirmModal={setShowConfirmModal} handleAudioUpload={handleAudioUpload} />} />
        <Route path="/calculator" element={<CalculatorView buyoutFee={buyoutFee} setBuyoutFee={setBuyoutFee} writerSplit={writerSplit} setWriterSplit={setWriterSplit} producerSplit={producerSplit} setProducerSplit={setProducerSplit} standalone={true} />} />
        <Route path="/success" element={<SuccessStoriesView standalone={true} />} />
        <Route path="/faq" element={<FaqView openFaq={openFaq} toggleFaq={toggleFaq} standalone={true} />} />
        <Route path="/publishing" element={<PublishingView standalone={true} />} />
        <Route path="/youtube-id" element={<YoutubeIdView standalone={true} />} />
        <Route path="/sync-ready" element={<SyncReadyView standalone={true} />} />
        <Route path="/marketplace" element={<SyncReadyView standalone={true} />} />
        <Route path="/distribution" element={<DistributionView standalone={true} />} />
        <Route path="/global-dsp" element={<GlobalDspView standalone={true} />} />
        <Route path="/smartlinks" element={<SmartLinksView standalone={true} />} />
        <Route path="/playlist-submissions" element={<PlaylistSubmissionsView standalone={true} />} />
        <Route path="/press-releases" element={<PressReleaseView standalone={true} />} />
        <Route path="/apps" element={<DashboardAppsView standalone={true} />} />
        <Route path="/native-apps" element={<NativeAppsView standalone={true} />} />
        <Route path="/creator-dashboard" element={<CreatorDashboardPageView standalone={true} />} />
        <Route path="/blog" element={<BlogView standalone={true} />} />
        <Route path="/pricing" element={<PricingView standalone={true} />} />
        <Route path="/privacy" element={<LegalPoliciesView defaultPolicy="privacy" />} />
        <Route path="/privacy-policy" element={<Navigate to="/privacy" replace />} />
        <Route path="/terms" element={<LegalPoliciesView defaultPolicy="terms" />} />
        <Route path="/terms-of-service" element={<Navigate to="/terms" replace />} />
        <Route path="/terms-and-conditions" element={<Navigate to="/terms" replace />} />
        <Route path="/cookies" element={<LegalPoliciesView defaultPolicy="cookies" />} />
        <Route path="/cookie-policy" element={<Navigate to="/cookies" replace />} />
        <Route path="/refund" element={<LegalPoliciesView defaultPolicy="refund" />} />
        <Route path="/refund-policy" element={<Navigate to="/refund" replace />} />
        <Route path="/refunds" element={<Navigate to="/refund" replace />} />
        <Route path="/legal" element={<LegalPoliciesView defaultPolicy="privacy" />} />
        <Route path="/dashboard" element={hydratingSso ? (
          <div style={{ minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: '14px' }}>
            Authenticating SyncMavens session...
          </div>
        ) : <Navigate to="/login" replace />} />
        <Route path="/login" element={<div style={{ minHeight: '80vh' }} />} />
        <Route path="/register" element={<div style={{ minHeight: '80vh' }} />} />
      </Routes>

      {/* Shared Landing Page Footer (Portal Styled with logo second instance) */}
      <footer className="landing-footer">
        <div className="footer-inner-container">
          <div className="footer-grid">
            {/* Brand Column with second instance logo and tagline */}
            <div className="footer-brand">
              <div className="footer-logo">
                <img 
                  src={smLogo} 
                  alt="SyncMavens Footer Logo" 
                  className="footer-logo-image" 
                  style={{ height: '36px', width: 'auto', display: 'block', margin: '0 auto' }} 
                />
              </div>
              <div className="footer-desc">
                Next-generation sync licensing tools built on the shared Intermaven network.
              </div>
              <div className="footer-host-link" style={{ marginTop: '4px' }}>
                syncmavens.com
              </div>
              <div className="footer-host-link" style={{ marginTop: '0px' }}>
                intermaven.io
              </div>
            </div>

            {/* Sync licensing links */}
            <div className="footer-col">
              <div style={{ display: 'inline-block', textAlign: 'left' }}>
                <h4>Music Licensing</h4>
                <div className="footer-links">
                  <Link to="/opportunities" className="footer-link">Open Briefs</Link>
                  <Link to="/post-brief" className="footer-link">Post a brief</Link>
                  <Link to="/how-it-works" className="footer-link">How it works</Link>
                  <Link to="/calculator" className="footer-link">See who gets what</Link>
                  <Link to="/faq" className="footer-link">FAQs</Link>
                </div>
              </div>
            </div>

            {/* Ecosystem links */}
            <div className="footer-col">
              <div style={{ display: 'inline-block', textAlign: 'left' }}>
                <h4>More</h4>
                <div className="footer-links">
                  <a href="https://tunemavens.com/" className="footer-link">TuneMavens Portal</a>
                  <a href="https://tunestream.co/" className="footer-link">TuneStream Player</a>
                  <Link to="/publishing" className="footer-link">Music Publishing</Link>
                  <Link to="/distribution" className="footer-link">Release Distribution</Link>
                  <Link to="/apps" className="footer-link">Dashboard Apps</Link>
                  <Link to="/blog" className="footer-link">Advice Blog</Link>
                </div>
              </div>
            </div>

            {/* Follow Us links with SVGs and Copyright copy */}
            <div className="footer-col">
              <div style={{ display: 'inline-block', textAlign: 'left' }}>
                <h4>Follow us</h4>
                <div className="footer-social" style={{ display: 'flex', gap: '8px' }}>
                  <a className="sico instagram" href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
                  </a>
                  <a className="sico x" href="https://x.com" target="_blank" rel="noopener noreferrer" aria-label="X">
                    <svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"></path></svg>
                  </a>
                  <a className="sico linkedin" href="https://linkedin.com" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>
                  </a>
                </div>
                <div className="footer-copy">
                  © 2026 SyncMavens. A TuneMavens Utility.
                </div>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <div className="footer-bottom-links">
              <Link to="/privacy" className="fbl">Privacy Policy</Link>
              <Link to="/terms" className="fbl">Terms of Service</Link>
              <Link to="/cookies" className="fbl">Cookie Policy</Link>
              <Link to="/refund" className="fbl">Refund Policy</Link>
            </div>
            <a 
              href="https://intermaven.io" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="intermaven-badge"
            >
              powered by <span>intermaven</span>
              <span className="badge-dot"></span>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );

  return (
    <div style={{ position: 'relative', width: '100%', minHeight: '100vh' }}>
      <div 
        style={{ 
          opacity: isAuthModalActive ? 0.8 : 1, 
          transition: 'opacity 0.3s ease',
          pointerEvents: isAuthModalActive ? 'none' : 'auto'
        }}
      >
        {mainLayoutContent}
      </div>

      {publicPitchBrief && (
        <SyncBriefPitchWizard
          isOpen={!!publicPitchBrief}
          brief={{
            id: publicPitchBrief.id,
            title: publicPitchBrief.project,
            client: publicPitchBrief.client,
            budget_fee: Number(String(publicPitchBrief.budget || '0').replace(/[^0-9.]/g, '')) || 0,
            deadline_date: publicPitchBrief.deadline,
            synopsis: publicPitchBrief.description,
            required_genres: publicPitchBrief.genre ? [publicPitchBrief.genre] : [],
            required_moods: publicPitchBrief.mood ? [publicPitchBrief.mood] : []
          }}
          catalogTracks={myCatalog}
          isLoggedIn={isLoggedIn}
          onRequireAuth={() => {
            setPublicPitchBrief(null);
            navigate('/register');
          }}
          onClose={() => setPublicPitchBrief(null)}
          onPitchSuccess={(pitch) => {
            setMyPitches((prev) => [pitch, ...prev]);
          }}
        />
      )}

      {/* Auth Modal Overlay Wrapper (Matches TuneMavens Exactly) */}
      {isAuthModalActive && (
        <div className="auth-modal-overlay-wrapper" onClick={handleBackdropClose}>
          <Routes>
            <Route path="/login" element={<LoginView onLogin={handleLogin} onClose={() => navigate(lastNonAuthPath || '/')} />} />
            <Route path="/register" element={<RegisterView onLogin={handleLogin} onClose={() => navigate(lastNonAuthPath || '/')} />} />
          </Routes>
        </div>
      )}
      <MavenAssistantOverlay sessionUser={sessionUser} appName="SyncMavens" />
    </div>
  );
}

// Sub-components for PageViews
function OpportunitiesView({ briefs, standalone, onSelectBriefForPitch }) {
  return (
    <div className={standalone ? "standalone-page-wrapper" : ""}>
      {standalone && (
        <div className="page-header-banner" style={{ backgroundImage: `url(${syncPlacementHero})` }}>
          <div className="page-header-overlay" />
          <div className="page-header-content">
            <h1 className="page-header-title">Open Briefs</h1>
            <div className="page-header-breadcrumb">
              <Link to="/" className="breadcrumb-link">Home</Link>
              <span className="breadcrumb-separator">/</span>
              <span className="breadcrumb-active">Open Briefs</span>
            </div>
          </div>
        </div>
      )}
      <section className="landing-stepper" id="opportunities" style={{ paddingTop: standalone ? '60px' : '64px', paddingBottom: '64px' }}>
        {!standalone && <h2 style={{ marginBottom: '8px', textAlign: 'center' }}>Open Briefs</h2>}
        <p style={{ textAlign: 'center', color: '#94a3b8', fontSize: '14px', marginBottom: '32px' }}>
          Real music requests from supervisors. Browse deadlines and budgets before signing up.
        </p>
        {briefs.length === 0 ? (
          <div className="step-card" style={{ maxWidth: '580px', margin: '0 auto', padding: '32px 24px', textAlign: 'center' }}>
            <h4 style={{ margin: '0 0 8px 0', fontSize: '16px', color: '#fff' }}>No open briefs right now</h4>
            <p style={{ margin: '0 0 20px 0', fontSize: '13px', color: '#94a3b8', lineHeight: 1.5 }}>
              When supervisors post a music request for a film, ad, game, or series, it appears here.
            </p>
            <Link to="/post-brief" className="hbp" style={{ display: 'inline-block', textDecoration: 'none' }}>
              Post a brief
            </Link>
          </div>
        ) : (
          <div className="steps-container" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
            {(standalone ? briefs : briefs.slice(0, 3)).map(brief => (
              <div key={brief.id} className="step-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px', textAlign: 'left' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px' }}>
                  <span style={{ color: '#00f2fe', fontWeight: 'bold' }}>{brief.client}</span>
                  <span style={{ color: brief.status === 'Active' ? '#10b981' : '#ef4444' }}>{brief.deadline || brief.status}</span>
                </div>
                <h4 style={{ margin: '4px 0 0', fontSize: '15px', color: '#fff' }}>{brief.project}</h4>
                <p style={{ fontSize: '12px', color: '#94a3b8', lineHeight: '1.5', flexGrow: 1, margin: 0 }}>{brief.description}</p>
                <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '10px', fontSize: '12px', color: '#cbd5e1', display: 'flex', justifyContent: 'space-between' }}>
                  <span>Budget: <strong>{brief.budget}</strong></span>
                  <span>Genre: <strong>{(brief.genre || '').split('/')[0]}</strong></span>
                </div>
                {onSelectBriefForPitch && (
                  <button
                    type="button"
                    onClick={() => onSelectBriefForPitch(brief)}
                    className="btn-primary"
                    style={{ width: '100%', padding: '9px', fontSize: '13px', marginTop: '4px' }}
                  >
                    Submit track
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function AnalyzerView({ briefs, simulatorForm, setSimulatorForm, runSimulation, simulating, simStep, simReport, loadSampleTrack, navigate, standalone, uploadedFileName, setUploadedFileName, showConfirmModal, setShowConfirmModal, handleAudioUpload }) {
  return (
    <div className={standalone ? "standalone-page-wrapper" : ""}>
      {standalone && (
        <div className="page-header-banner" style={{ backgroundImage: `url(${creatorCatalogHero})` }}>
          <div className="page-header-overlay" />
          <div className="page-header-content">
            <h1 className="page-header-title">AI Sync Match Simulator</h1>
            <div className="page-header-breadcrumb">
              <Link to="/" className="breadcrumb-link">Home</Link>
              <span className="breadcrumb-separator">/</span>
              <span className="breadcrumb-active">Match Analyzer</span>
            </div>
          </div>
        </div>
      )}
      <section className="landing-hero" id="analyzer" style={{ paddingTop: standalone ? '60px' : '60px', background: 'radial-gradient(circle at center, rgba(0, 242, 254, 0.04) 0%, transparent 60%)', paddingBottom: '60px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <div className="hero-content" style={{ width: '100%', maxWidth: '750px', margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          {!standalone && (
            <>
              <h2 style={{ fontSize: '28px', fontWeight: '800', marginBottom: '12px' }}>Check if Your Track Matches a Brief</h2>
            </>
          )}
          <p style={{ fontSize: '14px', marginBottom: '24px', textAlign: 'center' }}>Input your track metadata or load a sample file to calculate your compatibility score against active supervisor projects.</p>
          
          <div className="dashboard-card" style={{ width: '100%', maxWidth: '650px', margin: '0 auto', background: 'var(--bg-panel)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '3px', textAlign: 'left', padding: '24px' }}>
            
            {/* Audio File Upload Box */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '16px' }}>
              <label style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 'bold' }}>Simulate Match from Audio File</label>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <input 
                  type="file" 
                  accept="audio/*" 
                  id="sim-audio-file"
                  onChange={handleAudioUpload}
                  style={{ display: 'none' }}
                />
                <button 
                  type="button"
                  onClick={() => document.getElementById('sim-audio-file').click()}
                  className="btn-secondary" 
                  style={{ padding: '8px 16px', fontSize: '12px', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '3px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
                >
                  <RiUpload2Line /> <span>Choose Audio File...</span>
                </button>
                {uploadedFileName && (
                  <span style={{ fontSize: '12px', color: '#10b981', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    ✓ {uploadedFileName}
                  </span>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '12px', color: '#64748b', alignSelf: 'center' }}>Load Demo:</span>
              <button type="button" onClick={() => loadSampleTrack('Midnight Sun', 'Hologram Club', 'Synthwave', 'Action', 'Instrumental')} style={{ padding: '4px 10px', fontSize: '11px', background: 'rgba(255,255,255,0.05)', border: 'none', color: '#fff', borderRadius: '3px', cursor: 'pointer' }}>Midnight Sun (Action)</button>
              <button type="button" onClick={() => loadSampleTrack('Resonance', 'Aether Echo', 'Neo-Classical', 'Melancholy', 'Instrumental')} style={{ padding: '4px 10px', fontSize: '11px', background: 'rgba(255,255,255,0.05)', border: 'none', color: '#fff', borderRadius: '3px', cursor: 'pointer' }}>Resonance (Melancholic)</button>
            </div>
 
            <form onSubmit={runSimulation} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <label style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 'bold' }}>Track Title</label>
                  <input type="text" placeholder="Title" value={simulatorForm.title} onChange={e => setSimulatorForm({ ...simulatorForm, title: e.target.value })} style={{ padding: '8px', background: '#050409', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '3px', color: '#fff', fontSize: '13px' }} required />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <label style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 'bold' }}>Artist Name</label>
                  <input type="text" placeholder="Artist" value={simulatorForm.artist} onChange={e => setSimulatorForm({ ...simulatorForm, artist: e.target.value })} style={{ padding: '8px', background: '#050409', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '3px', color: '#fff', fontSize: '13px' }} required />
                </div>
              </div>
 
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <label style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 'bold' }}>Genre</label>
                  <select value={simulatorForm.genre} onChange={e => setSimulatorForm({ ...simulatorForm, genre: e.target.value })} style={{ padding: '8px', background: '#050409', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '3px', color: '#fff', fontSize: '13px' }}>
                    {EXTENSIVE_GENRES.map((g, i) => <option key={i} value={g}>{g}</option>)}
                  </select>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <label style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 'bold' }}>Vibe / Mood</label>
                  <select value={simulatorForm.mood} onChange={e => setSimulatorForm({ ...simulatorForm, mood: e.target.value })} style={{ padding: '8px', background: '#050409', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '3px', color: '#fff', fontSize: '13px' }}>
                    <option value="Action">Action / Retro</option>
                    <option value="Uplifting">Uplifting / Happy</option>
                    <option value="Melancholy">Melancholy / Spacious</option>
                    <option value="Tension">Tension / Dark</option>
                    <option value="Epic">Epic / Cinematic</option>
                  </select>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <label style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 'bold' }}>Vocals</label>
                  <select value={simulatorForm.vocals} onChange={e => setSimulatorForm({ ...simulatorForm, vocals: e.target.value })} style={{ padding: '8px', background: '#050409', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '3px', color: '#fff', fontSize: '13px' }}>
                    <option value="Instrumental">Instrumental</option>
                    <option value="Female Vocals">Female Vocals</option>
                    <option value="Male Vocals">Male Vocals</option>
                  </select>
                </div>
              </div>
 
              <button id="run-sim-btn" type="submit" className="btn-get-signed" style={{ padding: '12px', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '6px', borderRadius: '3px' }} disabled={simulating}>
                {simulating ? (
                  <>
                    <RiLoader4Line size={16} className="animate-spin-slow" />
                    {simStep === 1 && "Ingesting audio waveforms..."}
                    {simStep === 2 && "Matching scene compatibility..."}
                    {simStep === 3 && "Iterating supervisor budgets..."}
                  </>
                ) : "Analyze Sync Compatibility"}
              </button>
            </form>
 
            {simReport && (
              <div style={{ marginTop: '20px', padding: '16px', background: 'rgba(0, 242, 254, 0.03)', border: '1px dashed rgba(0, 242, 254, 0.25)', borderRadius: '3px', display: 'flex', gap: '16px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'rgba(0, 242, 254, 0.05)', border: '1px solid rgba(0, 242, 254, 0.15)', borderRadius: '3px', width: '90px', height: '90px', flexShrink: 0 }}>
                  <span style={{ fontSize: '28px', fontWeight: 'bold', color: '#00f2fe' }}>{simReport.score}%</span>
                  <span style={{ fontSize: '9px', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase' }}>Match Score</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '13px' }}>
                  <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase' }}>Recommended Placement Brief</span>
                  <h5 style={{ margin: 0, fontSize: '14px', color: '#fff' }}>{simReport.brief.project} ({simReport.brief.client})</h5>
                  <p style={{ margin: '4px 0', color: '#94a3b8', lineHeight: '1.4' }}>{simReport.rationale}</p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px', flexWrap: 'wrap', gap: '8px' }}>
                    <span style={{ color: '#00f2fe', fontWeight: 'bold' }}>Payout: {simReport.fee} Upfront Fee</span>
                    <button type="button" onClick={() => navigate('/dashboard')} className="btn-get-signed" style={{ padding: '4px 12px', fontSize: '11px', borderRadius: '3px' }}>Claim &amp; Pitch Track</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
        <SignUpCTA />
      </section>

      {/* Confirmation Metadata Modal */}
      {showConfirmModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(5, 4, 8, 0.85)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 4000, padding: '20px' }}>
          <div className="dashboard-card" style={{ maxWidth: '480px', width: '100%', padding: '28px', background: 'var(--bg-panel)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '3px', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', color: '#fff', fontWeight: 'bold' }}>Confirm Track Metadata</h3>
              <p style={{ color: '#94a3b8', fontSize: '12px', margin: 0, lineHeight: '1.5' }}>
                We extracted the following track details from <strong>{uploadedFileName}</strong>. Please confirm or adjust them before running the AI Sync Match Simulator.
              </p>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '10px', color: '#94a3b8', fontWeight: 'bold' }}>Track Title</label>
                <input type="text" value={simulatorForm.title} onChange={e => setSimulatorForm({ ...simulatorForm, title: e.target.value })} style={{ padding: '8px', background: '#050409', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '3px', color: '#fff', fontSize: '13px', outline: 'none' }} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '10px', color: '#94a3b8', fontWeight: 'bold' }}>Artist Name</label>
                <input type="text" value={simulatorForm.artist} onChange={e => setSimulatorForm({ ...simulatorForm, artist: e.target.value })} style={{ padding: '8px', background: '#050409', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '3px', color: '#fff', fontSize: '13px', outline: 'none' }} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '10px', color: '#94a3b8', fontWeight: 'bold' }}>Genre</label>
                <select value={simulatorForm.genre} onChange={e => setSimulatorForm({ ...simulatorForm, genre: e.target.value })} style={{ padding: '8px', background: '#050409', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '3px', color: '#fff', fontSize: '13px', outline: 'none' }}>
                  {EXTENSIVE_GENRES.map((g, i) => <option key={i} value={g}>{g}</option>)}
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
              <button 
                onClick={() => {
                  setShowConfirmModal(false);
                  setTimeout(() => {
                    document.getElementById('run-sim-btn')?.click();
                  }, 100);
                }}
                className="btn-primary"
                style={{ flex: 1, padding: '10px', fontSize: '13px', background: '#10b981', color: '#000', border: 'none', fontWeight: 'bold', borderRadius: '3px', cursor: 'pointer' }}
              >
                Confirm &amp; Run Analyzer
              </button>
              <button 
                onClick={() => setShowConfirmModal(false)}
                className="btn-secondary"
                style={{ padding: '10px 16px', fontSize: '13px', borderRadius: '3px', cursor: 'pointer' }}
              >
                Adjust Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// Sign Up CTA Helper Component
// ==========================================
function SignUpCTA() {
  return (
    <div style={{ marginTop: '40px', padding: '32px', background: 'linear-gradient(135deg, rgba(0, 242, 254, 0.04) 0%, rgba(139, 92, 246, 0.04) 100%)', border: '1px solid rgba(0, 242, 254, 0.15)', borderRadius: '4px', textAlign: 'center' }}>
      <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: '#fff', marginBottom: '8px' }}>Ready to match your catalog and collect global royalties?</h3>
      <p style={{ color: '#94a3b8', fontSize: '13px', marginBottom: '20px', maxWidth: '600px', margin: '0 auto 20px' }}>Join SyncMavens today. Wire your catalog directly to active supervisor briefs and audit your split cascades live.</p>
      <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap' }}>
        <Link to="/register?role=creator" className="btn-primary" style={{ padding: '10px 20px', fontWeight: 'bold', fontSize: '13px', textDecoration: 'none' }}>Join as Creator</Link>
        <Link to="/register?role=supervisor" className="btn-secondary" style={{ padding: '10px 20px', fontSize: '13px', textDecoration: 'none', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', color: '#fff' }}>Join as Music Supervisor</Link>
      </div>
    </div>
  );
}

function CalculatorView({ buyoutFee, setBuyoutFee, writerSplit, setWriterSplit, producerSplit, setProducerSplit, standalone }) {
  const agencyFee = buyoutFee * 0.3;
  const remainder = buyoutFee - agencyFee;
  const syncMavensFee = remainder * 0.25;
  const creatorPool = remainder - syncMavensFee;

  return (
    <div className={standalone ? "standalone-page-wrapper" : ""}>
      {standalone && (
        <div className="page-header-banner" style={{ backgroundImage: `url(${splitsCascadeHero})` }}>
          <div className="page-header-overlay" />
          <div className="page-header-content">
            <h1 className="page-header-title">Waterfall Compensation Calculator</h1>
            <div className="page-header-breadcrumb">
              <Link to="/" className="breadcrumb-link">Home</Link>
              <span className="breadcrumb-separator">/</span>
              <span className="breadcrumb-active">Waterfall Calculator</span>
            </div>
          </div>
        </div>
      )}
      <section className="landing-stepper" id="calculator" style={{ paddingTop: standalone ? '60px' : '80px', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '80px' }}>
        {!standalone && (
          <>
            <h2 style={{ marginBottom: '8px', textAlign: 'center' }}>Waterfall Compensation Calculator</h2>
            <p style={{ textAlign: 'center', color: '#94a3b8', fontSize: '14px', marginBottom: '40px' }}>Adjust sliders to simulate how sync buyout fees cascade through split agreements.</p>
          </>
        )}
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px', marginTop: standalone ? '40px' : '0' }}>
          {/* Input sliders */}
          <div className="dashboard-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '24px', background: 'var(--bg-panel)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '3px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#94a3b8' }}>Sync Placement Buyout Fee</label>
                <strong style={{ color: '#00f2fe' }}>${buyoutFee.toLocaleString()}</strong>
              </div>
              <input type="range" min="1000" max="100000" step="1000" value={buyoutFee} onChange={e => setBuyoutFee(parseInt(e.target.value))} style={{ width: '100%', height: '4px', cursor: 'pointer' }} />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#94a3b8' }}>Writer Share (%)</label>
                <strong style={{ color: '#8b5cf6' }}>{writerSplit}%</strong>
              </div>
              <input type="range" min="0" max="100" step="5" value={writerSplit} onChange={e => { setWriterSplit(parseInt(e.target.value)); setProducerSplit(100 - parseInt(e.target.value)); }} style={{ width: '100%', height: '4px', cursor: 'pointer' }} />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#94a3b8' }}>Producer Share (%)</label>
                <strong style={{ color: '#8b5cf6' }}>{producerSplit}%</strong>
              </div>
              <input type="range" min="0" max="100" step="5" value={producerSplit} onChange={e => { setProducerSplit(parseInt(e.target.value)); setWriterSplit(100 - parseInt(e.target.value)); }} style={{ width: '100%', height: '4px', cursor: 'pointer' }} />
            </div>

            <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '16px', display: 'flex', alignItems: 'center', gap: '10px', color: '#eab308' }}>
              <RiAlertLine size={18} style={{ flexShrink: 0 }} />
              <span style={{ fontSize: '11px', lineHeight: '1.4' }}>
                <strong>Compensation Model Note:</strong> 30% off the top goes to our agency partners who secure the deal. SyncMavens retains a 25% fee from the remainder. Artist typically keeps their full writing and publishing shares. We do not offer advances.
              </span>
            </div>
          </div>

          {/* Waterfall Output */}
          <div className="dashboard-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '14px', background: 'var(--bg-panel)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '3px' }}>
            <h4 style={{ fontSize: '14px', color: '#fff', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px', margin: 0 }}>Waterfall Payout Cascade</h4>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                <span>Upfront Sync Buyout Fee:</span>
                <span style={{ fontWeight: 'bold' }}>${buyoutFee.toLocaleString()}</span>
              </div>
              <div style={{ height: '4px', background: 'rgba(255,255,255,0.05)', borderRadius: '2px', overflow: 'hidden' }}>
                <div style={{ width: '100%', height: '100%', background: '#fff' }}></div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                <span>Agency Partner Fee (30% off the top):</span>
                <span style={{ color: '#ef4444', fontWeight: 'bold' }}>-${agencyFee.toLocaleString()}</span>
              </div>
              <div style={{ height: '4px', background: 'rgba(255,255,255,0.05)', borderRadius: '2px', overflow: 'hidden' }}>
                <div style={{ width: '30%', height: '100%', background: '#ef4444' }}></div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                <span>SyncMavens Administration Fee (25% of remainder):</span>
                <span style={{ color: '#ef4444', fontWeight: 'bold' }}>-${syncMavensFee.toLocaleString()}</span>
              </div>
              <div style={{ height: '4px', background: 'rgba(255,255,255,0.05)', borderRadius: '2px', overflow: 'hidden' }}>
                <div style={{ width: '17.5%', height: '100%', background: '#f59e0b' }}></div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                <span>Writer Payout ({writerSplit}% of net creator pool):</span>
                <span style={{ color: '#00f2fe', fontWeight: 'bold' }}>+${(creatorPool * (writerSplit / 100)).toLocaleString()}</span>
              </div>
              <div style={{ height: '4px', background: 'rgba(255,255,255,0.05)', borderRadius: '2px', overflow: 'hidden' }}>
                <div style={{ width: `${52.5 * (writerSplit / 100)}%`, height: '100%', background: '#00f2fe' }}></div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                <span>Producer Payout ({producerSplit}% of net creator pool):</span>
                <span style={{ color: '#00f2fe', fontWeight: 'bold' }}>+${(creatorPool * (producerSplit / 100)).toLocaleString()}</span>
              </div>
              <div style={{ height: '4px', background: 'rgba(255,255,255,0.05)', borderRadius: '2px', overflow: 'hidden' }}>
                <div style={{ width: `${52.5 * (producerSplit / 100)}%`, height: '100%', background: '#00f2fe' }}></div>
              </div>
            </div>

            <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', marginTop: '8px', paddingTop: '12px', display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
              <span style={{ color: '#10b981' }}>Publishing Arm Royalty Share:</span>
              <span style={{ fontWeight: 'bold', color: '#10b981' }}>100% Artist Composer Share Retained</span>
            </div>
          </div>
        </div>
        <SignUpCTA />
      </section>
    </div>
  );
}

function SuccessStoriesView({ standalone }) {
  return (
    <div className={standalone ? "standalone-page-wrapper" : ""}>
      {standalone && (
        <div className="page-header-banner" style={{ backgroundImage: `url(${syncPlacementHero})` }}>
          <div className="page-header-overlay" />
          <div className="page-header-content">
            <h1 className="page-header-title">Placement Success Stories</h1>
            <div className="page-header-breadcrumb">
              <Link to="/" className="breadcrumb-link">Home</Link>
              <span className="breadcrumb-separator">/</span>
              <span className="breadcrumb-active">Success Stories</span>
            </div>
          </div>
        </div>
      )}
      <section className="landing-stepper" id="success" style={{ paddingTop: standalone ? '60px' : '80px', paddingBottom: '40px' }}>
        {!standalone && (
          <>
            <h2 style={{ marginBottom: '12px', textAlign: 'center' }}>Placement Success Stories</h2>
            <p style={{ textAlign: 'center', color: '#94a3b8', fontSize: '14px', marginBottom: '32px' }}>Independent creators who successfully matched and licensed their catalog.</p>
          </>
        )}
        
        <div className="steps-container" style={{ marginTop: standalone ? '40px' : '0' }}>
          <div className="step-card" style={{ background: 'var(--bg-panel)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '3px', textAlign: 'left', padding: '24px' }}>
            <h4 style={{ margin: '0 0 8px', fontSize: '15px', color: '#fff' }}>For Music Supervisors</h4>
            <p style={{ fontSize: '13px', lineHeight: '1.6', color: '#94a3b8', margin: 0 }}>
              Post a music request in minutes, listen to tracks with ownership already confirmed, and pay only when you approve a track.
            </p>
          </div>

          <div className="step-card" style={{ background: 'var(--bg-panel)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '3px', textAlign: 'left', padding: '24px' }}>
            <h4 style={{ margin: '0 0 8px', fontSize: '15px', color: '#fff' }}>For Independent Artists</h4>
            <p style={{ fontSize: '13px', lineHeight: '1.6', color: '#94a3b8', margin: 0 }}>
              Browse open briefs with real budgets and deadlines, submit your tracks directly, and keep 90% on standard briefs (or 52.5% on guaranteed placement partner deals).
            </p>
          </div>
        </div>
        <SignUpCTA />
      </section>
    </div>
  );
}

function FaqView({ openFaq, toggleFaq, standalone }) {
  return (
    <div className={standalone ? "standalone-page-wrapper" : ""}>
      {standalone && (
        <div className="page-header-banner" style={{ backgroundImage: `url(${syncPlacementHero})` }}>
          <div className="page-header-overlay" />
          <div className="page-header-content">
            <h1 className="page-header-title">Sync Licensing FAQ</h1>
            <div className="page-header-breadcrumb">
              <Link to="/" className="breadcrumb-link">Home</Link>
              <span className="breadcrumb-separator">/</span>
              <span className="breadcrumb-active">FAQs</span>
            </div>
          </div>
        </div>
      )}
      <section className="landing-faq" id="faq" style={{ paddingTop: standalone ? '60px' : '80px', paddingBottom: '80px' }}>
        {!standalone && <h2>Sync Licensing FAQ</h2>}
        <div className="faq-list" style={{ marginTop: standalone ? '40px' : '0' }}>
          {[
            { q: "How much do artists get paid?", a: "Payout depends on the pathway you choose. On standard briefs posted directly on SyncMavens, artists and song owners keep 90% (90/10 split). On guaranteed placement deals backed by industry partners, partners take 30% off the top and SyncMavens takes a 25% fee on the remaining 70%, leaving 52.5% to the artist." },
            { q: "How does payment work for supervisors?", a: "Posting a brief is free. Your payment is held safely until you approve a track for your project, and payouts go automatically to everyone who owns the song." },
            { q: "Do I keep my music rights?", a: "Yes. You keep 100% of your copyrights and back-end performance royalties." },
            { q: "What audio files should I upload?", a: "Upload high-quality WAV or AIFF masters (16/24-bit, 44.1/48kHz). Having an instrumental version ready makes it much easier for editors to license your track." }
          ].map((faq, idx) => (
            <div key={idx} className="faq-item" onClick={() => toggleFaq(idx)} style={{ background: 'var(--bg-panel)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '3px' }}>
              <div className="faq-question" style={{ color: openFaq === idx ? '#00f2fe' : '#fff' }}>
                <span>{faq.q}</span>
                <span>{openFaq === idx ? '-' : '+'}</span>
              </div>
              {openFaq === idx && <div className="faq-answer" style={{ borderTop: '1px solid rgba(255,255,255,0.03)', paddingTop: '10px' }}>{faq.a}</div>}
            </div>
          ))}
        </div>
        <SignUpCTA />
      </section>
    </div>
  );
}

function PublishingView({ standalone }) {
  return (
    <div className={standalone ? "standalone-page-wrapper" : ""}>
      {standalone && (
        <div className="page-header-banner" style={{ backgroundImage: `url(${splitsCascadeHero})` }}>
          <div className="page-header-overlay" />
          <div className="page-header-content">
            <h1 className="page-header-title">Music Publishing Administration</h1>
            <div className="page-header-breadcrumb">
              <Link to="/" className="breadcrumb-link">Home</Link>
              <span className="breadcrumb-separator">/</span>
              <span className="breadcrumb-active">Music Publishing</span>
            </div>
          </div>
        </div>
      )}
      
      <section className="landing-stepper" style={{ paddingTop: standalone ? '60px' : '80px', paddingBottom: '80px' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center', marginBottom: '48px' }}>
          <h2>Collect Every Royalty Cent Worldwide</h2>
          <p style={{ color: '#94a3b8', fontSize: '15px', lineHeight: '1.6' }}>
            When your music is streamed, broadcast, or performed, you generate royalties. TuneMavens Publishing handles the complex administration so you can focus on creating.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '32px', marginBottom: '56px' }}>
          {/* Card 1: PRO Registration */}
          <div className="step-card" style={{ background: 'var(--bg-panel)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '6px', padding: '40px 32px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '16px' }}>
            <div style={{ background: 'rgba(0, 242, 254, 0.05)', border: '1px solid rgba(0, 242, 254, 0.15)', borderRadius: '4px', width: '48px', height: '48px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#00f2fe' }}>
              <RiGlobalLine size={24} />
            </div>
            <h3 style={{ margin: 0, fontSize: '18px', color: '#fff', fontWeight: 'bold' }}>PRO Work Registration</h3>
            <p style={{ fontSize: '13px', color: '#94a3b8', lineHeight: '1.6', marginBottom: '0' }}>
              We sync work metadata directly with major Performing Rights Organizations (PROs) including ASCAP, BMI, PRS, and GEMA. Your catalog is registered accurately with correct ISRC and ISWC identifiers across all global societies.
            </p>
          </div>

          {/* Card 2: Mechanical Royalties */}
          <div className="step-card" style={{ background: 'var(--bg-panel)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '6px', padding: '40px 32px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '16px' }}>
            <div style={{ background: 'rgba(139, 92, 246, 0.05)', border: '1px solid rgba(139, 92, 246, 0.15)', borderRadius: '4px', width: '48px', height: '48px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8b5cf6' }}>
              <RiFileListLine size={24} />
            </div>
            <h3 style={{ margin: 0, fontSize: '18px', color: '#fff', fontWeight: 'bold' }}>Mechanical Collections</h3>
            <p style={{ fontSize: '13px', color: '#94a3b8', lineHeight: '1.6', marginBottom: '0' }}>
              Every stream on World Standards, Apple Music, and Amazon Music generates mechanical royalties. Our publishing arm collects these from DSPs and mechanical licensing collectives globally, ensuring they cascade right to your account.
            </p>
          </div>
        </div>

        {/* Administration Flow Section */}
        <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.03)', borderRadius: '8px', padding: '40px 32px', marginBottom: '56px' }}>
          <h3 style={{ textAlign: 'center', fontSize: '22px', marginBottom: '32px', color: '#fff' }}>The Publishing Administration Flow</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '24px' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#00f2fe', marginBottom: '12px' }}>Step 1</div>
              <h4 style={{ fontSize: '15px', color: '#fff', marginBottom: '8px' }}>Metadata Intake</h4>
              <p style={{ fontSize: '12px', color: '#64748b', lineHeight: '1.5' }}>Upload your works and splits ledger. We generate cryptographic hashes for verification.</p>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#8b5cf6', marginBottom: '12px' }}>Step 2</div>
              <h4 style={{ fontSize: '15px', color: '#fff', marginBottom: '8px' }}>Society Registration</h4>
              <p style={{ fontSize: '12px', color: '#64748b', lineHeight: '1.5' }}>We claim publisher rights and match shares with local societies worldwide.</p>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#10b981', marginBottom: '12px' }}>Step 3</div>
              <h4 style={{ fontSize: '15px', color: '#fff', marginBottom: '8px' }}>Quarterly Cascades</h4>
              <p style={{ fontSize: '12px', color: '#64748b', lineHeight: '1.5' }}>Societies remit collected sums to our pool, waterfalling straight to your wallets.</p>
            </div>
          </div>
        </div>

        {/* compensation terms section */}
        <div className="dashboard-card" style={{ padding: '32px', background: 'radial-gradient(ellipse at top left, rgba(0, 242, 254, 0.05) 0%, transparent 60%)', border: '1px solid rgba(0, 242, 254, 0.2)', borderRadius: '6px', textAlign: 'center' }}>
          <h3 style={{ fontSize: '20px', color: '#00f2fe', marginBottom: '12px' }}>ASCAP Royalty Splits</h3>
          <p style={{ maxWidth: '700px', margin: '0 auto 20px', fontSize: '14px', color: '#e2e8f0', lineHeight: '1.6' }}>
            We administer all works primarily via ASCAP under two options: acting as the <strong>Publishing House</strong> (retaining the 50% Publisher Share per standard publishing law) or as the <strong>Administrator</strong> (charging a 10% fee on all royalties collected).
          </p>
          <div style={{ display: 'inline-flex', gap: '24px', flexWrap: 'wrap', justifyContent: 'center', marginTop: '12px' }}>
            <div style={{ background: 'rgba(255,255,255,0.03)', padding: '12px 24px', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <span style={{ display: 'block', fontSize: '11px', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase' }}>Administrator Mode</span>
              <strong style={{ fontSize: '18px', color: '#10b981' }}>10% Admin Fee</strong>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.03)', padding: '12px 24px', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <span style={{ display: 'block', fontSize: '11px', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase' }}>Publishing House Mode</span>
              <strong style={{ fontSize: '18px', color: '#fff' }}>50/50 Publishing split</strong>
            </div>
          </div>
        </div>
        <SignUpCTA />
      </section>
    </div>
  );
}

function YoutubeIdView({ standalone }) {
  return (
    <div className={standalone ? "standalone-page-wrapper" : ""}>
      {standalone && (
        <div className="page-header-banner" style={{ backgroundImage: `url(${creatorCatalogHero})` }}>
          <div className="page-header-overlay" />
          <div className="page-header-content">
            <h1 className="page-header-title">YouTube Content ID & UGC Monetization</h1>
            <div className="page-header-breadcrumb">
              <Link to="/" className="breadcrumb-link">Home</Link>
              <span className="breadcrumb-separator">/</span>
              <span className="breadcrumb-active">YouTube Content ID</span>
            </div>
          </div>
        </div>
      )}
      
      <section className="landing-stepper" style={{ paddingTop: standalone ? '60px' : '80px', paddingBottom: '80px' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center', marginBottom: '48px' }}>
          <h2>Claim Your Audio Across the Web</h2>
          <p style={{ color: '#94a3b8', fontSize: '15px', lineHeight: '1.6' }}>
            Millions of videos are uploaded daily containing copyrighted audio. Our fingerprint scanner monitors user-generated content (UGC) and monetizes views on your behalf automatically.
          </p>
        </div>

        {/* Fingerprinting Flow */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '32px', marginBottom: '56px' }}>
          <div className="step-card" style={{ background: 'var(--bg-panel)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '6px', padding: '32px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '16px' }}>
            <div style={{ background: 'rgba(0, 242, 254, 0.05)', border: '1px solid rgba(0, 242, 254, 0.15)', borderRadius: '4px', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#00f2fe' }}>
              <RiUpload2Line size={20} />
            </div>
            <h4 style={{ margin: 0, fontSize: '15px', color: '#fff', fontWeight: 'bold' }}>Audio Ingestion &amp; Hashing</h4>
            <p style={{ fontSize: '12.5px', color: '#94a3b8', lineHeight: '1.6', margin: 0 }}>
              Upload your clean stereo tracks. We generate specialized acoustic fingerprints that map the unique spectral properties of your musical compositions.
            </p>
          </div>

          <div className="step-card" style={{ background: 'var(--bg-panel)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '6px', padding: '32px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '16px' }}>
            <div style={{ background: 'rgba(139, 92, 246, 0.05)', border: '1px solid rgba(139, 92, 246, 0.15)', borderRadius: '4px', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8b5cf6' }}>
              <RiSearchLine size={20} />
            </div>
            <h4 style={{ margin: 0, fontSize: '15px', color: '#fff', fontWeight: 'bold' }}>Platform Match Scanning</h4>
            <p style={{ fontSize: '12.5px', color: '#94a3b8', lineHeight: '1.6', margin: 0 }}>
              Reference fingerprints are sent directly to YouTube's Content ID database, Meta's Rights Manager, and TikTok's Sound Library to scan for matches.
            </p>
          </div>

          <div className="step-card" style={{ background: 'var(--bg-panel)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '6px', padding: '32px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '16px' }}>
            <div style={{ background: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.15)', borderRadius: '4px', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10b981' }}>
              <RiExchangeDollarLine size={20} />
            </div>
            <h4 style={{ margin: 0, fontSize: '15px', color: '#fff', fontWeight: 'bold' }}>Ad Revenue Claims</h4>
            <p style={{ fontSize: '12.5px', color: '#94a3b8', lineHeight: '1.6', margin: 0 }}>
              Whenever a match is detected, ads are run on the user video. The accumulated advertising revenue is routed back to our ledger and deposited.
            </p>
          </div>
        </div>

        {/* Matches targets */}
        <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.03)', borderRadius: '8px', padding: '40px 32px', marginBottom: '56px' }}>
          <h3 style={{ textAlign: 'center', fontSize: '20px', marginBottom: '32px', color: '#fff' }}>Scan Matching Targets</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px', textAlign: 'center' }}>
            <div style={{ background: 'var(--bg-panel)', padding: '24px', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <h5 style={{ fontSize: '16px', color: '#fff', margin: '0 0 8px' }}>YouTube</h5>
              <p style={{ fontSize: '12px', color: '#64748b', margin: 0 }}>Monetize user-generated videos, covers, vlogs, and shorts containing your music.</p>
            </div>
            <div style={{ background: 'var(--bg-panel)', padding: '24px', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <h5 style={{ fontSize: '16px', color: '#fff', margin: '0 0 8px' }}>TikTok</h5>
              <p style={{ fontSize: '12px', color: '#64748b', margin: 0 }}>Claim ad shares from sound uses in user videos, influencer reels, and trend loops.</p>
            </div>
            <div style={{ background: 'var(--bg-panel)', padding: '24px', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <h5 style={{ fontSize: '16px', color: '#fff', margin: '0 0 8px' }}>Meta Networks</h5>
              <p style={{ fontSize: '12px', color: '#64748b', margin: 0 }}>Collect royalties from Instagram Reels, Facebook Stories, and user clips.</p>
            </div>
          </div>
        </div>

        {/* splits pricing */}
        <div className="dashboard-card" style={{ padding: '32px', background: 'radial-gradient(ellipse at bottom right, rgba(139, 92, 246, 0.05) 0%, transparent 60%)', border: '1px solid rgba(139, 92, 246, 0.2)', borderRadius: '6px', textAlign: 'center' }}>
          <h3 style={{ fontSize: '20px', color: '#8b5cf6', marginBottom: '12px' }}>UGC Revenue Splits</h3>
          <p style={{ maxWidth: '650px', margin: '0 auto 20px', fontSize: '14px', color: '#e2e8f0', lineHeight: '1.6' }}>
            We monitor your songs across platforms and collect revenues globally. The distribution is simple: <strong>90% goes directly to you</strong>, and SyncMavens retains a flat <strong>10% administration fee</strong> to maintain the scanning engine.
          </p>
          <div style={{ display: 'inline-flex', background: 'rgba(255,255,255,0.03)', padding: '16px 32px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.06)', gap: '40px', alignItems: 'center' }}>
            <div>
              <span style={{ display: 'block', fontSize: '10px', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase' }}>Your Payout</span>
              <strong style={{ fontSize: '24px', color: '#00f2fe' }}>90% Split</strong>
            </div>
            <div style={{ width: '1px', height: '40px', background: 'rgba(255,255,255,0.1)' }} />
            <div>
              <span style={{ display: 'block', fontSize: '10px', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase' }}>Administration</span>
              <strong style={{ fontSize: '24px', color: '#94a3b8' }}>10% Fee</strong>
            </div>
          </div>
        </div>
        <SignUpCTA />
      </section>
    </div>
  );
}

// ==========================================
// Sync-Ready Catalog Sub-page Component
// ==========================================

const SYNC_READY_SONGS = [
  { id: 1, title: "Midnight Sun", artist: "Hologram Club", genre: "Synthwave", mood: "Action / Retro", bpm: 120, cover: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=300&q=80", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" },
  { id: 2, title: "Resonance", artist: "Aether Echo", genre: "Neo-Classical", mood: "Melancholy", bpm: 78, cover: "https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=300&q=80", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3" },
  { id: 3, title: "Summer Drift", artist: "Stellar Wind", genre: "Indie Pop", mood: "Uplifting", bpm: 110, cover: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300&q=80", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3" },
  { id: 4, title: "Cyber Chaser", artist: "Neon Bandit", genre: "Phonk", mood: "Tension", bpm: 140, cover: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300&q=80", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3" },
  { id: 5, title: "Epic Horizon", artist: "Giga Sound", genre: "Cinematic", mood: "Epic / Cinematic", bpm: 90, cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300&q=80", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3" },
  { id: 6, title: "Night Glow", artist: "Retro Shift", genre: "Synthwave", mood: "Action / Retro", bpm: 115, cover: "https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=300&q=80", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3" },
  { id: 7, title: "Golden Hour", artist: "Sunkissed", genre: "Indie Pop", mood: "Uplifting", bpm: 105, cover: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300&q=80", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3" },
  { id: 8, title: "Desert Mirage", artist: "Nomad Sound", genre: "Neo-Classical", mood: "Melancholy", bpm: 85, cover: "https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=300&q=80", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3" },
  { id: 9, title: "City Lights", artist: "Urban Beat", genre: "Synthwave", mood: "Action / Retro", bpm: 125, cover: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=300&q=80", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3" },
  { id: 10, title: "Echoes of You", artist: "Voice of Soul", genre: "Indie Pop", mood: "Melancholy", bpm: 95, cover: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300&q=80", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3" },
  { id: 11, title: "Starlight Dance", artist: "Galactic Crew", genre: "Synthwave", mood: "Uplifting", bpm: 130, cover: "https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=300&q=80", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-11.mp3" },
  { id: 12, title: "Ocean Breeze", artist: "Coastal Wave", genre: "Indie Pop", mood: "Uplifting", bpm: 98, cover: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300&q=80", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-12.mp3" },
  { id: 13, title: "Tension Rise", artist: "Dark Matter", genre: "Phonk", mood: "Tension", bpm: 145, cover: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300&q=80", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-13.mp3" },
  { id: 14, title: "Lost in Time", artist: "Chronos", genre: "Cinematic", mood: "Melancholy", bpm: 72, cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300&q=80", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-14.mp3" },
  { id: 15, title: "Storm Warning", artist: "Thunder Dome", genre: "Phonk", mood: "Tension", bpm: 150, cover: "https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=300&q=80", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-15.mp3" }
];

function SyncReadyView({ standalone }) {
  const sessionUser = useMemo(() => ({
    role: localStorage.getItem('syncmavens_user_role') || 'supervisor',
    name: localStorage.getItem('syncmavens_user_name') || 'Music Supervisor Pro',
    email: localStorage.getItem('syncmavens_user_email') || 'supervisor@tunemavens.com'
  }), []);

  return (
    <div className={standalone ? "standalone-page-wrapper" : ""}>
      {standalone && (
        <div className="page-header-banner" style={{ backgroundImage: `url(${syncPlacementHero})` }}>
          <div className="page-header-overlay" />
          <div className="page-header-content">
            <h1 className="page-header-title">Sync Marketplace &amp; Placement Hub</h1>
            <div className="page-header-breadcrumb">
              <Link to="/" className="breadcrumb-link">Home</Link>
              <span className="breadcrumb-separator">/</span>
              <span className="breadcrumb-active">Sync Marketplace</span>
            </div>
          </div>
        </div>
      )}

      <div style={{ padding: standalone ? '40px 24px 80px 24px' : '0', maxWidth: '1360px', margin: '0 auto' }}>
        <SyncMarketplacePanel sessionUser={sessionUser} />
      </div>
    </div>
  );
}

// ==========================================
// Onboarding Checklist Component
// ==========================================

function OnboardingChecklist({ userRole, userName, userEmail, myCatalog, myPitches, briefs, pitchesReceived, isSupervisor, setActiveTab }) {
  const [dismissed, setDismissed] = React.useState(() => sessionStorage.getItem('syncmavens_onboarding_dismissed') === 'true');
  const [collapsed, setCollapsed] = React.useState(false);
  const [showAyo, setShowAyo] = React.useState(false);
  const [ayoRecommendation, setAyoRecommendation] = React.useState('');

  if (dismissed) return null;

  const profileDone = !!(userName && userEmail);
  
  let steps = [];
  if (userRole === 'supervisor') {
    const briefsCreated = briefs.length > 3; 
    const pitchesReviewed = pitchesReceived.some(p => p.status !== 'Pending');
    const catalogAuditioned = isSupervisor; 

    steps = [
      { id: 'profile', label: 'Complete supervisor profile', done: profileDone, tab: 'profile', cta: 'Complete' },
      { id: 'brief', label: 'Create your first sync brief', done: briefsCreated, tab: 'briefs_mgmt', cta: 'Create' },
      { id: 'pitches', label: 'Review incoming creator pitches', done: pitchesReviewed, tab: 'pitches_received', cta: 'Review' },
      { id: 'vault', label: 'Audition sync-ready catalog', done: catalogAuditioned, tab: 'sync_ready_vault', cta: 'Audition' }
    ];
  } else {
    const catalogDone = myCatalog.length > 0;
    const pitchesDone = myPitches.length > 0;
    const publishingDone = true; 

    steps = [
      { id: 'profile', label: 'Complete creator profile', done: profileDone, tab: 'profile', cta: 'Complete' },
      { id: 'catalog', label: 'Ingest your first track', done: catalogDone, tab: 'catalog', cta: 'Ingest' },
      { id: 'pitch', label: 'Submit your first sync pitch', done: pitchesDone, tab: 'briefs', cta: 'Pitch' },
      { id: 'publishing', label: 'Audit deal ledger & splits', done: publishingDone, tab: 'ledger', cta: 'Audit' }
    ];
  }

  const completed = steps.filter(s => s.done).length;
  const percent = Math.round((completed / steps.length) * 100);
  const allDone = completed === steps.length;
  if (allDone) return null;

  const nextStep = steps.find(s => !s.done);

  const handleAskAyo = () => {
    if (userRole === 'supervisor') {
      setAyoRecommendation("Ayo AI Path optimization:\nWe suggest starting with the 'Create your first sync brief' step. Supervisors using briefs get 2.4x higher pitch accuracy compared to manual vault searching. I will auto-set target splits to 30/25/45 as defined in partner protocols.");
    } else {
      setAyoRecommendation("Ayo AI Path optimization:\nWe suggest starting with the 'Ingest your first track' step. Once uploaded, I will automatically index your metadata against the 4 active TV/Film commercial briefs. The net net cascade is configured to auto-pay.");
    }
    setShowAyo(true);
  };

  return (
    <div className="onboarding-stripe">
      <div className="onboarding-stripe-header">
        <div>
          <div className="onboarding-stripe-eyebrow">
            <span className="onboarding-stripe-pulse" />
            <span>Welcome aboard · {completed}/{steps.length} steps complete · {percent}%</span>
          </div>
          <h3 className="onboarding-stripe-title">
            {nextStep ? `Next: ${nextStep.label.toLowerCase()}` : 'You’re all set'}
          </h3>
        </div>
        <div className="onboarding-stripe-controls">
          <button
            type="button"
            className="onboarding-reeval-btn"
            onClick={handleAskAyo}
            style={{ background: '#1a1300', color: '#F4D35E', border: 'none', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <span>Consult Ayo AI</span>
          </button>
          <button
            type="button"
            className="onboarding-collapse-btn"
            onClick={() => setCollapsed(c => !c)}
          >
            {collapsed ? 'Expand' : 'Collapse'}
          </button>
          <button
            type="button"
            className="onboarding-dismiss-btn"
            onClick={() => {
              sessionStorage.setItem('syncmavens_onboarding_dismissed', 'true');
              setDismissed(true);
            }}
          >
            ✕
          </button>
        </div>
      </div>

      {!collapsed && (
        <>
          <div className="onboarding-progress-track">
            <div className="onboarding-progress-bar" style={{ width: `${percent}%` }} />
          </div>

          <ul className="onboarding-steps">
            {steps.map(s => (
              <li key={s.id} className={`onboarding-step ${s.done ? 'done' : ''}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flex: 1 }}>
                  {s.done ? (
                    <span className="onboarding-step-status">✓</span>
                  ) : (
                    <span className="onboarding-step-bullet" />
                  )}
                  <span className="onboarding-step-label">{s.label}</span>
                </div>
                {!s.done && (
                  <button 
                    onClick={() => setActiveTab(s.tab)} 
                    className="onboarding-step-cta"
                  >
                    {s.cta}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </>
      )}

      {showAyo && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1200, padding: '20px' }}>
          <div style={{ background: '#1a1300', color: '#F4D35E', border: '2px solid #C79E2D', borderRadius: '6px', maxWidth: '450px', width: '100%', padding: '24px', position: 'relative' }}>
            <h3 style={{ margin: '0 0 12px', fontSize: '18px', color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>Ayo (AI) Assistant Guidance</span>
            </h3>
            <p style={{ fontSize: '13px', lineHeight: '1.6', color: '#e2e8f0', whiteSpace: 'pre-line' }}>{ayoRecommendation}</p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
              <button 
                onClick={() => {
                  const targetTab = steps.find(s => !s.done)?.tab;
                  if (targetTab) setActiveTab(targetTab);
                  setShowAyo(false);
                }} 
                className="btn-primary" 
                style={{ padding: '8px 16px', background: '#F4D35E', color: '#1a1300', border: 'none', fontWeight: 'bold', fontSize: '12px' }}
              >
                Apply Ayo Suggestion
              </button>
              <button 
                onClick={() => setShowAyo(false)} 
                className="btn-secondary" 
                style={{ padding: '8px 16px', border: '1px solid rgba(255,255,255,0.2)', background: 'transparent', color: '#fff', fontSize: '12px' }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// Digital Release Ingestion View
// ==========================================
function DistributionView({ standalone }) {
  return (
    <div className={standalone ? "standalone-page-wrapper" : ""}>
      {standalone && (
        <div className="page-header-banner" style={{ backgroundImage: `url(${syncPlacementHero})` }}>
          <div className="page-header-overlay" />
          <div className="page-header-content">
            <h1 className="page-header-title">Digital Release Ingestion</h1>
            <div className="page-header-breadcrumb">
              <Link to="/" className="breadcrumb-link">Home</Link>
              <span className="breadcrumb-separator">/</span>
              <span className="breadcrumb-active">Release Ingestion</span>
            </div>
          </div>
        </div>
      )}
      
      <section className="landing-stepper" style={{ paddingTop: standalone ? '60px' : '80px', paddingBottom: '80px' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center', marginBottom: '48px' }}>
          <h2>Distribute Your Music Worldwide</h2>
          <p style={{ color: '#94a3b8', fontSize: '15px', lineHeight: '1.6' }}>
            Our smart ingestion pipeline prepares your music for release across all major DSPs. Upload your lossless files, configure split sheets, and schedule release dates with ease.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '32px', marginBottom: '56px' }}>
          <div className="step-card" style={{ background: 'var(--bg-panel)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '6px', padding: '32px' }}>
            <h3 style={{ margin: '0 0 12px 0', fontSize: '18px', color: '#fff' }}>1. Metadata & Audio Intake</h3>
            <p style={{ fontSize: '13px', color: '#94a3b8', lineHeight: '1.6', marginBottom: '0' }}>
              Upload high-quality WAV or AIFF files. Add track details, composer credits, genres, and lyrics. Our engine automatically checks audio sample rates and formats to match strict store criteria.
            </p>
          </div>

          <div className="step-card" style={{ background: 'var(--bg-panel)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '6px', padding: '32px' }}>
            <h3 style={{ margin: '0 0 12px 0', fontSize: '18px', color: '#fff' }}>2. Smart Split Sheets</h3>
            <p style={{ fontSize: '13px', color: '#94a3b8', lineHeight: '1.6', marginBottom: '0' }}>
              Define percentage shares for songwriters, producers, and publishers right inside the pipeline. Earnings are split automatically at the source, preventing royalty disputes.
            </p>
          </div>
        </div>

        <SignUpCTA />
      </section>
    </div>
  );
}

// ==========================================
// Global DSP Distribution View
// ==========================================
function GlobalDspView({ standalone }) {
  const dspStores = [
    { name: "World Standards", desc: "Push releases to World Standards and gain instant access to World Standards DSP verification & play pitching.", tag: "Verified Pitching", icon: <RiGlobalLine size={26} style={{ color: '#fff' }} /> },
    { name: "Apple Music", desc: "Deliver lossless master tracks and Dolby Atmos spatial mixes to Apple Music stream subscribers.", tag: "Spatial Lossless", icon: <SiApplemusic size={26} style={{ color: '#fff' }} /> },
    { name: "YouTube Music", desc: "Auto-generate official Art Tracks, sync with your Official Artist Channel, and claim content royalties.", tag: "UGC Claims Ready", icon: <SiYoutube size={26} style={{ color: '#fff' }} /> },
    { name: "Amazon Music", desc: "Submit tracks for curated Amazon editorial playlists and Alexa voice request optimization.", tag: "Alexa Voice Ready", icon: <FaAmazon size={26} style={{ color: '#fff' }} /> },
    { name: "TikTok & ByteDance", desc: "Inject tracks into the official TikTok sound library for creators to use in viral shorts worldwide.", tag: "Social Sync", icon: <SiTiktok size={24} style={{ color: '#fff' }} /> },
    { name: "TuneStream", desc: "Direct distribution to TuneStream catalog for licensing placement, immediate streaming availability, and high-fidelity lossless distribution.", tag: "Native Sync Integration", icon: <RiVolumeUpFill size={26} style={{ color: '#fff' }} /> },
    { name: "Tidal", desc: "Distribute premium High-Fidelity streams to audiophiles, keeping higher direct payout waterfalls.", tag: "Hi-Res Masters", icon: <SiTidal size={26} style={{ color: '#fff' }} /> },
    { name: "Deezer", desc: "Deliver to Deezer's global catalog, covering Europe and Latin American streaming territories.", tag: "European Reach", icon: <SiDeezer size={26} style={{ color: '#fff' }} /> },
    { name: "Tencent & NetEase", desc: "Access major Asian markets including QQ Music, Kugou, Kuwo, and NetEase Cloud Music channels.", tag: "Asian Markets", icon: <RiGlobalLine size={26} style={{ color: '#fff' }} /> },
    { name: "Boomplay & Audiomack", desc: "Establish absolute presence in fast-growing African regions through Boomplay, Audiomack, and MTN music.", tag: "African Coverage", icon: <RiMusicFill size={26} style={{ color: '#fff' }} /> },
    { name: "+140 More DSPs", desc: "Gain automatic delivery access to all other digital services, digital jukeboxes, audio lockers, and regional stores worldwide.", tag: "Global Coverage", icon: <RiGlobalLine size={26} style={{ color: '#fff' }} /> }
  ];

  const features = [
    "Keep 100% of your royalties",
    "Unlimited releases to 150+ stores",
    "Free SmartLinks & Pre-saves included",
    "Daily streaming analytics & geographic map",
    "Direct waterfall splits registration",
    "24/7 dedicated support team"
  ];

  return (
    <div className={standalone ? "standalone-page-wrapper" : ""}>
      {standalone && (
        <div className="page-header-banner" style={{ backgroundImage: `url(${creatorCatalogHero})` }}>
          <div className="page-header-overlay" />
          <div className="page-header-content">
            <h1 className="page-header-title">Global DSP Distribution</h1>
            <div className="page-header-breadcrumb">
              <Link to="/" className="breadcrumb-link">Home</Link>
              <span className="breadcrumb-separator">/</span>
              <span className="breadcrumb-active">DSP Distribution</span>
            </div>
          </div>
        </div>
      )}
      
      <section className="landing-stepper" style={{ paddingTop: standalone ? '60px' : '80px', paddingBottom: '96px' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center', marginBottom: '56px' }}>
          <h2>Deliver Audio to 150+ Global Stores</h2>
          <p style={{ color: '#94a3b8', fontSize: '15px', lineHeight: '1.6' }}>
            We push your catalog to World Standards, Apple Music, TikTok, Amazon Music, Tencent, and NetEase. Get absolute global reach and keep 100% of your earnings.
          </p>
        </div>

        {/* DSP Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px', marginBottom: '64px' }}>
          {dspStores.map((store, i) => (
            <div 
              key={i} 
              className="step-card" 
              style={{ 
                background: 'var(--bg-panel)', 
                padding: '32px 24px', 
                borderRadius: '4px', 
                border: '1px solid rgba(255,255,255,0.05)', 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center',
                textAlign: 'center',
                gap: '12px'
              }}
            >
              <div style={{ marginBottom: '4px' }}>
                {store.icon}
              </div>
              <h4 style={{ margin: 0, fontSize: '16px', color: '#fff', fontWeight: 'bold' }}>{store.name}</h4>
              <span style={{ fontSize: '10px', background: 'rgba(0,242,254,0.08)', color: '#00f2fe', padding: '2px 8px', borderRadius: '2px', fontWeight: 'bold', width: 'fit-content' }}>
                {store.tag}
              </span>
              <p style={{ fontSize: '12.5px', color: '#94a3b8', lineHeight: '1.6', margin: 0 }}>{store.desc}</p>
            </div>
          ))}
        </div>

        {/* Feature Highlights Checklist */}
        <div style={{ background: '#0b0f1e', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '6px', padding: '40px', maxWidth: '800px', margin: '0 auto 64px', textAlign: 'left' }}>
          <h3 style={{ fontSize: '18px', color: '#fff', marginBottom: '24px', textAlign: 'center' }}>Why Distribute via TuneMavens Ecosystem?</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px 32px' }}>
            {features.map((f, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#cbd5e1' }}>
                <span style={{ color: '#10b981', fontWeight: 'bold' }}>✓</span>
                <span>{f}</span>
              </div>
            ))}
          </div>
        </div>

        <SignUpCTA />
      </section>
    </div>
  );
}

// ==========================================
// SmartLinks Generator View
// ==========================================
function SmartLinksView({ standalone }) {
  return (
    <div className={standalone ? "standalone-page-wrapper" : ""}>
      {standalone && (
        <div className="page-header-banner" style={{ backgroundImage: `url(${splitsCascadeHero})` }}>
          <div className="page-header-overlay" />
          <div className="page-header-content">
            <h1 className="page-header-title">SmartLinks Generator</h1>
            <div className="page-header-breadcrumb">
              <Link to="/" className="breadcrumb-link">Home</Link>
              <span className="breadcrumb-separator">/</span>
              <span className="breadcrumb-active">SmartLinks</span>
            </div>
          </div>
        </div>
      )}
      
      <section className="landing-stepper" style={{ paddingTop: standalone ? '60px' : '80px', paddingBottom: '80px' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center', marginBottom: '48px' }}>
          <h2>Create Dynamic Music Landing Pages</h2>
          <p style={{ color: '#94a3b8', fontSize: '15px', lineHeight: '1.6' }}>
            Generate high-conversion smartlinks and pre-save campaigns for World Standards, Apple Music, and YouTube. Collect fan contacts, monitor click geography, and track marketing attribution data.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '32px', marginBottom: '56px' }}>
          <div style={{ background: 'var(--bg-panel)', border: '1px solid rgba(255,255,255,0.05)', padding: '24px', borderRadius: '4px' }}>
            <h4 style={{ color: '#fff', fontSize: '15px', margin: '0 0 10px 0' }}>Pre-Save Campaigns</h4>
            <p style={{ fontSize: '12px', color: '#94a3b8', lineHeight: '1.5', margin: 0 }}>Grow your release-day World Standards streams. Allow fans to automatically add upcoming releases to their library.</p>
          </div>
          <div style={{ background: 'var(--bg-panel)', border: '1px solid rgba(255,255,255,0.05)', padding: '24px', borderRadius: '4px' }}>
            <h4 style={{ color: '#fff', fontSize: '15px', margin: '0 0 10px 0' }}>Dynamic Routing</h4>
            <p style={{ fontSize: '12px', color: '#94a3b8', lineHeight: '1.5', margin: 0 }}>Automatically route users based on device (iOS directs to Apple Music, Android to World Standards or YouTube Music).</p>
          </div>
          <div style={{ background: 'var(--bg-panel)', border: '1px solid rgba(255,255,255,0.05)', padding: '24px', borderRadius: '4px' }}>
            <h4 style={{ color: '#fff', fontSize: '15px', margin: '0 0 10px 0' }}>Pixel Tracking</h4>
            <p style={{ fontSize: '12px', color: '#94a3b8', lineHeight: '1.5', margin: 0 }}>Embed Meta, Google, and TikTok tracking pixels to remarket to engaged listeners and build custom audiences.</p>
          </div>
        </div>

        <SignUpCTA />
      </section>
    </div>
  );
}

// ==========================================
// Playlist Submissions View
// ==========================================
function PlaylistSubmissionsView({ standalone }) {
  return (
    <div className={standalone ? "standalone-page-wrapper" : ""}>
      {standalone && (
        <div className="page-header-banner" style={{ backgroundImage: `url(${syncPlacementHero})` }}>
          <div className="page-header-overlay" />
          <div className="page-header-content">
            <h1 className="page-header-title">Playlist Submissions</h1>
            <div className="page-header-breadcrumb">
              <Link to="/" className="breadcrumb-link">Home</Link>
              <span className="breadcrumb-separator">/</span>
              <span className="breadcrumb-active">Playlist Submissions</span>
            </div>
          </div>
        </div>
      )}
      
      <section className="landing-stepper" style={{ paddingTop: standalone ? '60px' : '80px', paddingBottom: '80px' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center', marginBottom: '48px' }}>
          <h2>Direct Pitching to Active Curators</h2>
          <p style={{ color: '#94a3b8', fontSize: '15px', lineHeight: '1.6' }}>
            Submit your music directly to validated World Standards playlist curators, independent music directors, and retail store radio stations. Zero middlemen, direct responses.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '32px', marginBottom: '56px' }}>
          <div style={{ background: 'var(--bg-panel)', border: '1px solid rgba(255,255,255,0.05)', padding: '24px', borderRadius: '4px' }}>
            <h4 style={{ color: '#fff', fontSize: '15px', margin: '0 0 10px 0' }}>Curator Feedback Loop</h4>
            <p style={{ fontSize: '12px', color: '#94a3b8', lineHeight: '1.5', margin: 0 }}>Every submission guarantees an review. Receive constructive professional feedback or playlist additions.</p>
          </div>
          <div style={{ background: 'var(--bg-panel)', border: '1px solid rgba(255,255,255,0.05)', padding: '24px', borderRadius: '4px' }}>
            <h4 style={{ color: '#fff', fontSize: '15px', margin: '0 0 10px 0' }}>Curated Retail Radio</h4>
            <p style={{ fontSize: '12px', color: '#94a3b8', lineHeight: '1.5', margin: 0 }}>Submit catalog files to in-store radio networks playing in major supermarkets, gyms, and hotel lobbies.</p>
          </div>
        </div>

        <SignUpCTA />
      </section>
    </div>
  );
}

// ==========================================
// Press Release Service View
// ==========================================
function PressReleaseView({ standalone }) {
  return (
    <div className={standalone ? "standalone-page-wrapper" : ""}>
      {standalone && (
        <div className="page-header-banner" style={{ backgroundImage: `url(${creatorCatalogHero})` }}>
          <div className="page-header-overlay" />
          <div className="page-header-content">
            <h1 className="page-header-title">Press Release Service</h1>
            <div className="page-header-breadcrumb">
              <Link to="/" className="breadcrumb-link">Home</Link>
              <span className="breadcrumb-separator">/</span>
              <span className="breadcrumb-active">Press Releases</span>
            </div>
          </div>
        </div>
      )}
      
      <section className="landing-stepper" style={{ paddingTop: standalone ? '60px' : '80px', paddingBottom: '80px' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center', marginBottom: '48px' }}>
          <h2>Automated PR Distribution</h2>
          <p style={{ color: '#94a3b8', fontSize: '15px', lineHeight: '1.6' }}>
            Draft clean, media-rich electronic press kits (EPKs) and send announcements to music journalists, bloggers, and radio coordinators matching your genre tags.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '32px', marginBottom: '56px' }}>
          <div style={{ background: 'var(--bg-panel)', border: '1px solid rgba(255,255,255,0.05)', padding: '24px', borderRadius: '4px' }}>
            <h3 style={{ margin: '0 0 12px 0', fontSize: '16px', color: '#fff' }}>Press Kits Generator</h3>
            <p style={{ fontSize: '12px', color: '#94a3b8', lineHeight: '1.6', margin: 0 }}>
              Assemble biographies, high-res photos, streaming links, and embedding widgets. Exports to a sleek responsive web link ready to share.
            </p>
          </div>
          <div style={{ background: 'var(--bg-panel)', border: '1px solid rgba(255,255,255,0.05)', padding: '24px', borderRadius: '4px' }}>
            <h3 style={{ margin: '0 0 12px 0', fontSize: '16px', color: '#fff' }}>Targeted Distribution</h3>
            <p style={{ fontSize: '12px', color: '#94a3b8', lineHeight: '1.6', margin: 0 }}>
              Our scanner aggregates contact lists of certified writers from Pitchfork, Billboard, Fader, and independent music publications.
            </p>
          </div>
        </div>

        <SignUpCTA />
      </section>
    </div>
  );
}

// ==========================================
// Dashboard Apps View
// ==========================================
function DashboardAppsView({ standalone }) {
  const [activeApp, setActiveApp] = useState(null); // null, 'tracker', 'hosting', 'ledger', 'pos'

  const apps = [
    { id: 'tracker', name: 'Distribution Tracker', icon: RiCompass3Line, desc: 'Monitor ingest status and scheduled releases across World Standards, Apple, and Amazon Music.' },
    { id: 'hosting', name: 'Hosting Manager', icon: RiGlobalLine, desc: 'Register custom domain names, configure DNS zone settings, and deploy modular web containers.' },
    { id: 'ledger', name: 'Split Cascade Ledger', icon: RiExchangeDollarLine, desc: 'Configure collaborators splits, load bulk statement spreadsheets, and automate payout accounting.' },
    { id: 'pos', name: 'M-Pesa POS Terminal', icon: RiSparklingLine, desc: 'Collect on-site merchant card, cardless, and mobile money payments during venues and tours.' },
  ];

  if (activeApp === 'pos') {
    return (
      <div className={standalone ? "standalone-page-wrapper" : ""} style={{ paddingBottom: '80px', marginTop: '60px' }}>
        <div className="container" style={{ maxWidth: '800px', margin: '0 auto', padding: '0 20px' }}>
          <button onClick={() => setActiveApp(null)} className="btn-secondary" style={{ marginBottom: '20px', padding: '8px 16px', fontSize: '12px' }}>← Back to Apps Pool</button>
          <div style={{ background: 'var(--bg-panel)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '6px', padding: '32px' }}>
            <h3 style={{ margin: '0 0 16px', color: '#fff' }}>M-Pesa POS Merchant Terminal</h3>
            <p style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '24px' }}>Simulate collection of merchant ticket scans and merch payments.</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <div style={{ background: '#050409', border: '1px solid rgba(255,255,255,0.1)', padding: '20px', borderRadius: '4px' }}>
                <h4 style={{ margin: '0 0 12px', fontSize: '14px', color: '#fff' }}>New Collection</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <input placeholder="Phone Number (e.g. 0712345678)" style={{ padding: '8px', background: '#121118', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontSize: '12px' }} />
                  <input placeholder="Amount (KES)" style={{ padding: '8px', background: '#121118', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontSize: '12px' }} />
                  <button onClick={() => alert("Initiating M-Pesa STK push...")} className="btn-primary" style={{ padding: '8px', fontSize: '12px', background: '#10b981', border: 'none', color: '#000', fontWeight: 'bold' }}>Send STK Push</button>
                </div>
              </div>
              <div style={{ background: '#050409', border: '1px solid rgba(255,255,255,0.1)', padding: '20px', borderRadius: '4px' }}>
                <h4 style={{ margin: '0 0 12px', fontSize: '14px', color: '#fff' }}>Transaction Logs</h4>
                <p style={{ fontSize: '12px', color: '#64748b' }}>No transactions recorded in this session.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (activeApp === 'ledger') {
    return (
      <div className={standalone ? "standalone-page-wrapper" : ""} style={{ paddingBottom: '80px', marginTop: '60px' }}>
        <div className="container" style={{ maxWidth: '800px', margin: '0 auto', padding: '0 20px' }}>
          <button onClick={() => setActiveApp(null)} className="btn-secondary" style={{ marginBottom: '20px', padding: '8px 16px', fontSize: '12px' }}>← Back to Apps Pool</button>
          <div style={{ background: 'var(--bg-panel)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '6px', padding: '32px' }}>
            <h3 style={{ margin: '0 0 16px', color: '#fff' }}>Split Cascade Ledger</h3>
            <p style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '24px' }}>Waterfalls of sync licensing royalties directly to creators and songwriters.</p>
            <div style={{ background: '#050409', border: '1px solid rgba(255,255,255,0.1)', padding: '20px', borderRadius: '4px', marginBottom: '20px' }}>
              <h4 style={{ margin: '0 0 12px', fontSize: '14px', color: '#fff' }}>Collaborators Share Sheet</h4>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px' }}>
                <li style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '4px' }}><span>Writer (Aisha Okoro)</span> <strong style={{ color: '#00f2fe' }}>50.00%</strong></li>
                <li style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '4px' }}><span>Producer (Caleb)</span> <strong style={{ color: '#00f2fe' }}>25.00%</strong></li>
                <li style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '4px' }}><span>SyncMavens Admin Fee</span> <strong style={{ color: '#10b981' }}>10.00%</strong></li>
                <li style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '4px' }}><span>Publisher Share</span> <strong style={{ color: '#8b5cf6' }}>15.00%</strong></li>
              </ul>
            </div>
            <button onClick={() => alert("Recalculating split waterfalls...")} className="btn-get-signed" style={{ padding: '8px 16px', fontSize: '12px' }}>Distribute Payout Cascade</button>
          </div>
        </div>
      </div>
    );
  }

  if (activeApp === 'tracker' || activeApp === 'hosting') {
    const appName = apps.find(a => a.id === activeApp)?.name || 'Application';
    return (
      <div className={standalone ? "standalone-page-wrapper" : ""} style={{ paddingBottom: '80px', marginTop: '60px' }}>
        <div className="container" style={{ maxWidth: '600px', margin: '0 auto', padding: '0 20px', textAlign: 'center' }}>
          <button onClick={() => setActiveApp(null)} className="btn-secondary" style={{ marginBottom: '20px', padding: '8px 16px', fontSize: '12px' }}>← Back to Apps Pool</button>
          <div style={{ background: 'var(--bg-panel)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '6px', padding: '40px 24px' }}>
            <h3 style={{ margin: '0 0 8px', color: '#fff' }}>{appName}</h3>
            <p style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '24px' }}>This utility runs automatically in the background of your TuneMavens ecosystem account.</p>
            <span style={{ fontSize: '11px', background: 'rgba(244,211,94,0.1)', border: '1px solid rgba(244,211,94,0.25)', color: '#F4D35E', padding: '6px 12px', borderRadius: '3px', fontWeight: 'bold' }}>● Active & Scanning Sandbox</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={standalone ? "standalone-page-wrapper" : ""}>
      {standalone && (
        <div className="page-header-banner" style={{ backgroundImage: `url(${interstellarHeader})` }}>
          <div className="page-header-overlay" />
          <div className="page-header-content">
            <h1 className="page-header-title">Standalone Apps Pool</h1>
            <div className="page-header-breadcrumb">
              <Link to="/" className="breadcrumb-link">Home</Link>
              <span className="breadcrumb-separator">/</span>
              <span className="breadcrumb-active">Dashboard Apps</span>
            </div>
          </div>
        </div>
      )}
      
      <div className="container" style={{ paddingBottom: '80px', marginTop: '60px', maxWidth: '1200px', margin: '60px auto 80px', padding: '0 20px' }}>
        <p style={{ textAlign: 'center', marginBottom: '40px', maxWidth: '700px', margin: '0 auto 40px', color: '#94a3b8', fontSize: '14px' }}>
          Integrated dashboard managers that communicate directly with your unified Intermaven profile and credits vault.
        </p>
        <div className="apps-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '24px' }}>
          {apps.map((a, idx) => {
            const Icon = a.icon;
            return (
              <div 
                key={idx} 
                className="app-card glass-panel glass-panel-hover"
                onClick={() => setActiveApp(a.id)}
                style={{ cursor: 'pointer', background: 'var(--bg-panel)', border: '1px solid rgba(255,255,255,0.06)', padding: '24px', borderRadius: '4px', transition: 'all 0.2s ease' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '40px', height: '40px', background: 'rgba(139, 92, 246, 0.08)', color: '#8b5cf6', borderRadius: '4px', marginBottom: '16px' }}>
                  <Icon size={20} />
                </div>
                <h3 style={{ fontSize: '16px', fontWeight: 'bold', color: '#fff', margin: '0 0 8px 0' }}>{a.name}</h3>
                <p style={{ fontSize: '12px', color: '#94a3b8', lineHeight: '1.5', margin: '0 0 16px 0', minHeight: '54px' }}>{a.desc}</p>
                <span style={{ fontSize: '11px', color: '#10b981', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 'bold' }}>● Live App</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// Native Apps View
// ==========================================
function NativeAppsView({ standalone }) {
  const [comingSoonState, setComingSoonState] = useState(null);
  const StoreButton = ({ kind, label, sublabel, appName = 'SyncMavens Ecosystem' }) => (
    <button
      type="button"
      className="store-cta"
      onClick={() => setComingSoonState({ appName, platform: kind === 'ios' ? 'ios' : 'android' })}
      style={{ width: '100%' }}
    >
      <div className="store-cta-icon" style={{ marginRight: '8px', display: 'flex', alignItems: 'center' }}>
        {kind === 'ios' ? '' : '⤓'}
      </div>
      <div className="store-cta-text" style={{ textAlign: 'left' }}>
        <span className="store-cta-sub" style={{ fontSize: '9px', color: '#94a3b8', textTransform: 'uppercase', display: 'block' }}>{sublabel}</span>
        <span className="store-cta-label" style={{ fontSize: '13px', fontWeight: '800', color: '#f1f5f9', marginTop: '2px', display: 'block' }}>{label}</span>
      </div>
    </button>
  );

  const appsList = [
    {
      id: 'consumer',
      name: 'tunestream',
      tagline: 'Stream. Tip. Carry the catalogue.',
      icon: RiMusicFill,
      accent: '#10b981',
      accentGlow: 'rgba(16, 185, 129, 0.18)',
      desc: 'The consumer-facing wrapper: offline-cached HQ audio, region-aware playlists, and one-tap tipping that lands directly in the creator’s payout split.',
      features: ['Offline-cached HQ audio', 'One-tap tipping to creators', 'Region-aware playlists', 'Shared credits vault'],
      target: 'For listeners',
    },
    {
      id: 'creator',
      name: 'tunecompanion',
      tagline: 'Your split ledger in your pocket.',
      icon: RiFileListLine,
      accent: '#8b5cf6',
      accentGlow: 'rgba(139, 92, 246, 0.18)',
      desc: 'Mobile metrics dashboard for artists and managers: real-time split ledger, payout balance, sync alerts, and AI-drafted release strategy plays on the go.',
      features: ['Real-time split cascades', 'Payout balance stream', 'Sync brief alerts', 'AI release playbooks'],
      target: 'For artists & managers',
    },
    {
      id: 'pos',
      name: 'tunepay',
      tagline: 'Sell at the show. Settle by morning.',
      icon: RiExchangeDollarLine,
      accent: '#10b981',
      accentGlow: 'rgba(16, 185, 129, 0.18)',
      desc: 'Portable point-of-sale for live events: merch, ticket scans, and CD/vinyl on a phone or tablet, with tunepay, card, and digital-wallet acceptance.',
      features: ['tunepay STK payments', 'Merch & ticket-scan modes', 'Event settlement reports', 'Geo-gated payout routing'],
      target: 'For labels & venues',
    },
  ];

  return (
    <div className={standalone ? "standalone-page-wrapper" : ""}>
      {standalone && (
        <div className="page-header-banner" style={{ backgroundImage: `url(${syncPlacementHero})` }}>
          <div className="page-header-overlay" />
          <div className="page-header-content">
            <h1 className="page-header-title">Native Mobile Apps</h1>
            <div className="page-header-breadcrumb">
              <Link to="/" className="breadcrumb-link">Home</Link>
              <span className="breadcrumb-separator">/</span>
              <span className="breadcrumb-active">Native Apps</span>
            </div>
          </div>
        </div>
      )}
      
      <div className="container" style={{ paddingBottom: '96px', marginTop: '60px', maxWidth: '1200px', margin: '60px auto 96px', padding: '0 20px' }}>
        <p style={{ textAlign: 'center', color: '#94a3b8', fontSize: '14px', marginBottom: '8px', maxWidth: '720px', margin: '0 auto 8px' }}>
          Three flagship native experiences. One shared TuneMavens / Intermaven account.
        </p>
        <p style={{ textAlign: 'center', color: '#64748b', fontSize: '12px', marginBottom: '56px', maxWidth: '640px', margin: '0 auto 56px' }}>
          Sign in once on the web and every native app picks up your same session, credits, and split ledger - no separate accounts to juggle.
        </p>

        <div className="native-apps-grid">
          {appsList.map((a) => {
            const Icon = a.icon;
            return (
              <article
                key={a.id}
                className="native-app-card"
                style={{ '--app-accent': a.accent, '--app-accent-glow': a.accentGlow }}
              >
                <div className="native-app-card-header">
                  <div className="native-app-icon" aria-hidden="true" style={{ color: a.accent }}>
                    <Icon size={24} />
                  </div>
                  <div>
                    <span className="native-app-target">{a.target}</span>
                    <h3 className="native-app-name">{a.name}</h3>
                  </div>
                </div>

                <p className="native-app-tagline" style={{ color: a.accent }}>{a.tagline}</p>
                <p className="native-app-desc">{a.desc}</p>

                <ul className="native-app-features">
                  {a.features.map((f, k) => (
                    <li key={k} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#cbd5e1', justifyContent: 'center' }}>
                      <span style={{ color: a.accent, fontWeight: 'bold' }}>✓</span> {f}
                    </li>
                  ))}
                </ul>

                <div className="native-app-store-row" style={{ width: '100%', marginTop: 'auto' }}>
                  <StoreButton kind="ios" label="App Store" sublabel="Download on the" appName={a.name} />
                  <StoreButton kind="android" label="Google Play" sublabel="Get it on" appName={a.name} />
                </div>

                <div className="native-app-meta">
                  <span className="native-app-meta-pill">
                    Capacitor-wrapped · iOS &amp; Android
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </div>
      <AppComingSoonModal
        isOpen={Boolean(comingSoonState)}
        onClose={() => setComingSoonState(null)}
        appName={comingSoonState?.appName || 'SyncMavens Native App'}
        initialPlatform={comingSoonState?.platform || 'both'}
      />
    </div>
  );
}

// ==========================================
// Creator Dashboard Info Page View
// ==========================================
function CreatorDashboardPageView({ standalone }) {
  return (
    <div className={standalone ? "standalone-page-wrapper" : ""}>
      {standalone && (
        <div className="page-header-banner" style={{ backgroundImage: `url(${splitsCascadeHero})` }}>
          <div className="page-header-overlay" />
          <div className="page-header-content">
            <h1 className="page-header-title">Creator Dashboard</h1>
            <div className="page-header-breadcrumb">
              <Link to="/" className="breadcrumb-link">Home</Link>
              <span className="breadcrumb-separator">/</span>
              <span className="breadcrumb-active">Creator Dashboard</span>
            </div>
          </div>
        </div>
      )}
      
      <section className="landing-stepper" style={{ paddingTop: standalone ? '60px' : '80px', paddingBottom: '80px' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center', marginBottom: '48px' }}>
          <h2>Your Operations Center</h2>
          <p style={{ color: '#94a3b8', fontSize: '15px', lineHeight: '1.6' }}>
            Monitor your catalog performance, check sync match compatibility, oversee royalty payouts, and track split sheets waterfalls in real-time.
          </p>
        </div>

        <div className="container" style={{ maxWidth: '1000px', margin: '0 auto 56px', padding: '0 20px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px', alignItems: 'center' }}>
            <div>
              <h3 style={{ color: '#fff', fontSize: '20px', margin: '0 0 16px 0' }}>Real-time Analytics &amp; Reports</h3>
              <p style={{ fontSize: '14px', color: '#94a3b8', lineHeight: '1.6', marginBottom: '24px' }}>
                Understand exactly where your synchronization and streaming royalties originate. View geographical heatmaps, playlist inclusions, and direct downloads by music supervisors.
              </p>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#cbd5e1' }}><span style={{ color: '#00f2fe' }}>✓</span> Supervisor download alerts</li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#00f2fe' }}><span style={{ color: '#00f2fe' }}>✓</span> Mechanical royalties statements</li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#cbd5e1' }}><span style={{ color: '#00f2fe' }}>✓</span> Custom attribution tags</li>
              </ul>
            </div>
            <div style={{ background: 'var(--bg-panel)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '6px', padding: '24px' }}>
              <h4 style={{ margin: '0 0 16px', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '1px', color: '#64748b' }}>Simulated Dashboard View</h4>
              <div style={{ background: '#050409', padding: '16px', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.05)', fontSize: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px' }}>
                  <span style={{ fontWeight: 'bold' }}>Monthly Revenue</span>
                  <span style={{ color: '#10b981', fontWeight: 'bold' }}>$4,520.10</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px' }}>
                  <span style={{ fontWeight: 'bold' }}>Active Placements</span>
                  <span style={{ color: '#00f2fe', fontWeight: 'bold' }}>3 Syncs</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontWeight: 'bold' }}>Catalog Health</span>
                  <span style={{ color: '#8b5cf6', fontWeight: 'bold' }}>100% Cleared</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <SignUpCTA />
      </section>
    </div>
  );
}

// ==========================================
// Artist Advice Blog View
// ==========================================
function BlogView({ standalone }) {
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [searchVal, setSearchVal] = useState('');

  const articles = [
    {
      id: 1,
      title: "Demystifying Composer Splits & Sync Waterfalls",
      desc: "Understand how buyouts flow automatically through predefined collaborator splits cascades.",
      content: "Sync licensing payouts are notoriously complex, involving multiple collaborators, publishers, and administrative cuts. At SyncMavens, we operate on a transparent 90% direct payout structure. When a buyout fee lands, it flows through a predetermined split cascade: Composer (50%), Producer (25%), Publisher (15%), and SyncMavens administration (10%). Automating this ledger at the source prevents splits disputes and yields payouts within hours of supervisor disbursement. As independent composers, retaining 100% of your mechanical control allows direct waterfalls without platform lockups.",
      tag: "Royalty Ledgers",
      date: "July 12, 2026",
      cover: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400&q=80"
    },
    {
      id: 2,
      title: "Metadata Standards: How to Tag Audio for Search Engines",
      desc: "Master key parameters like BPM, Genre, and Mood to rank high in supervisor briefs searches.",
      content: "To match your compositions against active briefs, music supervisors rely heavily on accurate metadata. Tagging your files with standard parameters like BPM, Genre, Mood (e.g. Action/Retro), and ISRC/ISWC codes makes them discoverable instantly by AI search engines. When music editors input briefs requirements, our matcher indexes acoustic sound fingerprints in real-time. Missing composer tags or ambiguous shares fields block matches, so always verify your metadata vault registry is fully documented.",
      tag: "Metadata",
      date: "July 8, 2026",
      cover: "https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=400&q=80"
    },
    {
      id: 3,
      title: "5 Things Music Supervisors Look for in a Sync Pitch",
      desc: "Proven insights on securing Netflix, HBO, and TV commercial placements.",
      content: "Pitching to major television platforms like Netflix or HBO requires more than just high-quality sound. Music supervisors prioritize pre-cleared, one-stop licensing tracks, proper audio formatting (24-bit/48kHz broadcast WAV stems), and immediate callback options. Ensure your catalog status is validated. When they discover a potential track, sync clearances must happen within hours, so maintaining 100% ownership control increases your placement success rates substantially.",
      tag: "Music Licensing",
      date: "July 5, 2026",
      cover: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400&q=80"
    },
    {
      id: 4,
      title: "Mechanical vs. Performance Royalties: A Creator Guide",
      desc: "Navigate the distinction between streaming mechanicals and broadcast license fees.",
      content: "Understanding the difference between mechanical streaming royalties and live performance license fees is essential. Mechanicals are generated when a work is reproduced digitally, while performance royalties are collected by PROs (ASCAP/BMI) for public broadcasts. We advise maintaining separate publishers registries. Direct licensing models route upfront buyout fees into immediate escrow, leaving secondary mechanical collections intact through ASCAP and BMI registry records.",
      tag: "Publishing",
      date: "June 28, 2026",
      cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&q=80"
    }
  ];

  const filteredArticles = articles.filter(a =>
    a.title.toLowerCase().includes(searchVal.toLowerCase()) ||
    a.tag.toLowerCase().includes(searchVal.toLowerCase()) ||
    a.content.toLowerCase().includes(searchVal.toLowerCase())
  );

  const handleArticleClick = (art) => {
    setSelectedArticle(art);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getRelatedArticles = (currentId) => {
    return articles.filter(a => a.id !== currentId);
  };

  return (
    <div className={standalone ? "standalone-page-wrapper" : ""}>
      {standalone && (
        <div className="page-header-banner" style={{ backgroundImage: `url(${splitsCascadeHero})` }}>
          <div className="page-header-overlay" />
          <div className="page-header-content">
            <h1 className="page-header-title">Artist Advice Blog</h1>
            <div className="page-header-breadcrumb">
              <Link to="/" className="breadcrumb-link" onClick={() => setSelectedArticle(null)}>Home</Link>
              <span className="breadcrumb-separator">/</span>
              {selectedArticle ? (
                <>
                  <Link to="/blog" className="breadcrumb-link" onClick={() => setSelectedArticle(null)}>Blog</Link>
                  <span className="breadcrumb-separator">/</span>
                  <span className="breadcrumb-active">{selectedArticle.title.substring(0, 20)}...</span>
                </>
              ) : (
                <span className="breadcrumb-active">Blog</span>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="container" style={{ paddingBottom: '96px', marginTop: '60px', maxWidth: '1200px', margin: '60px auto 96px', padding: '0 20px', textAlign: 'left' }}>
        {selectedArticle ? (
          /* Active Article Full View */
          <div>
            <button 
              onClick={() => setSelectedArticle(null)} 
              className="btn-secondary" 
              style={{ marginBottom: '32px', padding: '8px 16px', fontSize: '13px' }}
            >
              ← Back to Articles
            </button>

            <article style={{ maxWidth: '800px', margin: '0 auto 64px' }}>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '16px' }}>
                <span style={{ fontSize: '11px', background: 'rgba(0, 242, 254, 0.1)', color: '#00f2fe', padding: '4px 8px', borderRadius: '3px', fontWeight: 'bold', textTransform: 'uppercase' }}>
                  {selectedArticle.tag}
                </span>
                <span style={{ fontSize: '12px', color: '#64748b' }}>{selectedArticle.date}</span>
              </div>

              <h2 style={{ fontSize: '32px', fontWeight: '800', color: '#fff', margin: '0 0 24px 0', lineHeight: '1.2' }}>{selectedArticle.title}</h2>
              
              <img 
                src={selectedArticle.cover} 
                alt={selectedArticle.title} 
                style={{ width: '100%', height: '360px', objectFit: 'cover', borderRadius: '6px', marginBottom: '32px', border: '1px solid rgba(255,255,255,0.06)' }} 
              />

              <p style={{ fontSize: '16px', color: '#cbd5e1', lineHeight: '1.8', whiteSpace: 'pre-line' }}>
                {selectedArticle.content}
              </p>
            </article>

            {/* Related Articles Section */}
            <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '48px', maxWidth: '1000px', margin: '0 auto' }}>
              <h3 style={{ fontSize: '20px', color: '#fff', marginBottom: '24px' }}>Related Articles</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
                {getRelatedArticles(selectedArticle.id).map(a => (
                  <div 
                    key={a.id} 
                    onClick={() => handleArticleClick(a)}
                    className="step-card" 
                    style={{ cursor: 'pointer', background: 'var(--bg-panel)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '4px', overflow: 'hidden', transition: 'all 0.2s ease', display: 'flex', flexDirection: 'column' }}
                  >
                    <img src={a.cover} alt={a.title} style={{ width: '100%', height: '140px', objectFit: 'cover' }} />
                    <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
                      <span style={{ fontSize: '10px', color: '#00f2fe', fontWeight: 'bold', textTransform: 'uppercase' }}>{a.tag}</span>
                      <h4 style={{ margin: 0, fontSize: '14px', color: '#fff', lineHeight: '1.4' }}>{a.title}</h4>
                      <p style={{ fontSize: '11px', color: '#64748b', margin: 'auto 0 0 0' }}>{a.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* Articles List Grid View */
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px', flexWrap: 'wrap', gap: '20px' }}>
              <div>
                <h2 style={{ margin: 0, color: '#fff' }}>Artist Advice &amp; Guides</h2>
                <p style={{ color: '#94a3b8', fontSize: '14px', marginTop: '4px' }}>Expert articles on sync placement mechanics, metadata setups, and splits bookkeeping.</p>
              </div>
              
              <div style={{ position: 'relative', width: '300px' }}>
                <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#64748b', pointerEvents: 'none' }}>🔍</span>
                <input 
                  type="text" 
                  placeholder="Search articles..." 
                  value={searchVal}
                  onChange={e => setSearchVal(e.target.value)}
                  style={{ width: '100%', padding: '8px 12px 8px 36px', background: '#0b0f1e', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '3px', color: '#fff', fontSize: '13px', outline: 'none' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '28px' }}>
              {filteredArticles.map(a => (
                <div 
                  key={a.id} 
                  onClick={() => handleArticleClick(a)}
                  className="step-card" 
                  style={{ cursor: 'pointer', background: 'var(--bg-panel)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '4px', overflow: 'hidden', transition: 'all 0.2s ease', display: 'flex', flexDirection: 'column', height: '100%' }}
                >
                  <img src={a.cover} alt={a.title} style={{ width: '100%', height: '160px', objectFit: 'cover' }} />
                  <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '10px', background: 'rgba(0, 242, 254, 0.08)', color: '#00f2fe', padding: '2px 6px', borderRadius: '2px', fontWeight: 'bold', textTransform: 'uppercase' }}>{a.tag}</span>
                      <span style={{ fontSize: '11px', color: '#64748b' }}>{a.date}</span>
                    </div>
                    <h3 style={{ margin: 0, fontSize: '16px', color: '#fff', lineHeight: '1.4' }}>{a.title}</h3>
                    <p style={{ fontSize: '12px', color: '#94a3b8', lineHeight: '1.5', margin: 0 }}>{a.desc}</p>
                    <span style={{ fontSize: '12px', color: '#00f2fe', fontWeight: 'bold', marginTop: 'auto', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>Read article →</span>
                  </div>
                </div>
              ))}
            </div>
            
            {filteredArticles.length === 0 && (
              <p style={{ textAlign: 'center', color: '#64748b', margin: '48px 0' }}>No articles match your query.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================================
// Ecosystem Pricing & Credits Checkout View
// ==========================================
function PricingView({ standalone }) {
  const [region, setRegion] = useState('western'); // 'western', 'east-africa', 'nigeria'
  const [selectedPackage, setSelectedPackage] = useState(null); // null or package object
  const [checkoutStep, setCheckoutStep] = useState('form'); // 'form', 'processing', 'stk_waiting', 'stk_pin', 'success'
  const [billingEmail, setBillingEmail] = useState('');
  const [billingName, setBillingName] = useState('');
  const [isTeamMode, setIsTeamMode] = useState(false);
  
  // Payment Method States
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [selectedBank, setSelectedBank] = useState('Guaranty Trust Bank');
  const [accountNumber, setAccountNumber] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [progressPercent, setProgressPercent] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');

  const formatPriceLabel = (priceUsd) => {
    if (region === 'east-africa') {
      const kesRate = 130;
      return `KES ${(priceUsd * kesRate).toLocaleString()}`;
    }
    if (region === 'nigeria') {
      const ngnRate = 1500;
      return `NGN ${(priceUsd * ngnRate).toLocaleString()}`;
    }
    return `$${priceUsd.toLocaleString()} USD`;
  };

  const getRegionLabel = () => {
    if (region === 'east-africa') return 'East Africa (M-Pesa STK / Mobile Money)';
    if (region === 'nigeria') return 'Nigeria (Flutterwave Bank Transfer)';
    return 'Western / Global (Stripe Credit Card)';
  };

  const packages = [
    { id: 'starter', name: 'Free Starter Pack', price: 0, credits: 150, desc: 'Complimentary testing allocation for standard sound match and EPK drafts.' },
    { id: 'creator', name: 'Creator Bundle', price: 9.99, credits: 400, desc: 'Best for active songwriters. Pay-as-you-go, shared across the entire ecosystem.' },
    { id: 'pro', name: 'Pro Bundle', price: 49.99, credits: 2200, desc: 'Standard package for professional artists, offering extra priority matching runs.' },
    { 
      id: 'label', 
      name: isTeamMode ? 'Label Team Pool' : 'Label Bulk Pool', 
      price: isTeamMode ? 159.99 : 129.99, 
      credits: isTeamMode ? 7500 : 6000, 
      desc: isTeamMode 
        ? 'Shared multi-user pool. Allows up to 5 team members to collaborate on tasks, splits, and catalogs.' 
        : 'High-volume credits pool designed for publishing administrators and multi-artist label catalogs.' 
    }
  ];

  const handleStartPurchase = (pkg) => {
    if (pkg.price === 0) {
      alert("Free Starter credits are added automatically upon registration.");
      return;
    }
    setSelectedPackage(pkg);
    setCheckoutStep('form');
    setProgressPercent(0);
    setStatusMessage('');
  };

  const runPaymentSimulation = (e) => {
    e.preventDefault();
    if (!billingEmail) {
      alert("Please provide your billing email address.");
      return;
    }

    setCheckoutStep('processing');
    setProgressPercent(10);
    setStatusMessage('Contacting billing gateway endpoints...');

    if (region === 'east-africa') {
      // M-Pesa STK Push flow
      setTimeout(() => {
        setProgressPercent(35);
        setStatusMessage('Initiating M-Pesa STK query push to phone ' + phoneNumber + '...');
        setCheckoutStep('stk_waiting');
      }, 1500);
    } else if (region === 'nigeria') {
      // Flutterwave Flow
      setTimeout(() => {
        setProgressPercent(45);
        setStatusMessage('Generating transfer reference... Waiting for bank OTP...');
        setCheckoutStep('stk_pin'); // reuse for OTP entry
      }, 1500);
    } else {
      // Stripe flow
      setTimeout(() => {
        setProgressPercent(50);
        setStatusMessage('Verifying credit card authentication headers...');
      }, 1200);
      setTimeout(() => {
        setProgressPercent(80);
        setStatusMessage('Clearing escrow ledger allocations...');
      }, 2400);
      setTimeout(() => {
        setProgressPercent(100);
        setCheckoutStep('success');
      }, 3500);
    }
  };

  const handleSimulateSTKApproval = () => {
    setCheckoutStep('processing');
    setProgressPercent(60);
    setStatusMessage('PIN entered. Waiting for Safaricom gateway callback confirmation...');
    setTimeout(() => {
      setProgressPercent(90);
      setStatusMessage('Payment cleared! Depositing credits into account profile...');
    }, 1800);
    setTimeout(() => {
      setProgressPercent(100);
      setCheckoutStep('success');
    }, 3200);
  };

  const handleSimulateOtpSubmit = () => {
    setCheckoutStep('processing');
    setProgressPercent(75);
    setStatusMessage('OTP submitted. Verifying Flutterwave payment callback...');
    setTimeout(() => {
      setProgressPercent(95);
      setStatusMessage('Bank clearance approved. Processing credits deposit...');
    }, 1500);
    setTimeout(() => {
      setProgressPercent(100);
      setCheckoutStep('success');
    }, 2800);
  };

  return (
    <div className={standalone ? "standalone-page-wrapper" : ""}>
      {standalone && (
        <div className="page-header-banner" style={{ backgroundImage: `url(${interstellarHeader})` }}>
          <div className="page-header-overlay" />
          <div className="page-header-content">
            <h1 className="page-header-title">Ecosystem Credits & Pricing</h1>
            <div className="page-header-breadcrumb">
              <Link to="/" className="breadcrumb-link">Home</Link>
              <span className="breadcrumb-separator">/</span>
              <span className="breadcrumb-active">Ecosystem Pricing</span>
            </div>
          </div>
        </div>
      )}

      <div className="container" style={{ paddingBottom: '80px', marginTop: '60px', maxWidth: '1100px', margin: '60px auto 80px', padding: '0 20px' }}>
        
        {/* Core Pricing Explanation */}
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <h2>Pay-As-You-Go Unified Credits</h2>
          <p style={{ color: '#94a3b8', fontSize: '15px', lineHeight: '1.6', maxWidth: '700px', margin: '12px auto 0' }}>
            No subscriptions. Load non-expiring credits as you need them. Unified credits are shared instantly across all our platform applications including SyncMavens, TuneStream, and the general catalog portal.
          </p>
        </div>

        {/* Region / Currency Switcher */}
        <div style={{ background: 'var(--bg-panel)', border: '1px solid rgba(255, 255, 255, 0.06)', borderRadius: '4px', padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px', gap: '20px', flexWrap: 'wrap' }}>
          <div>
            <span style={{ fontSize: '11px', textTransform: 'uppercase', color: '#64748b', fontWeight: 'bold', display: 'block', marginBottom: '4px' }}>Selected Billing Region</span>
            <span style={{ color: '#fff', fontSize: '14px', fontWeight: 'bold' }}>{getRegionLabel()}</span>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button onClick={() => setRegion('western')} className={`btn-secondary`} style={{ padding: '8px 12px', fontSize: '12px', background: region === 'western' ? 'rgba(255,255,255,0.06)' : '', borderColor: region === 'western' ? '#00f2fe' : '' }}>Global (Stripe)</button>
            <button onClick={() => setRegion('east-africa')} className={`btn-secondary`} style={{ padding: '8px 12px', fontSize: '12px', background: region === 'east-africa' ? 'rgba(255,255,255,0.06)' : '', borderColor: region === 'east-africa' ? '#00f2fe' : '' }}>East Africa (M-Pesa)</button>
            <button onClick={() => setRegion('nigeria')} className={`btn-secondary`} style={{ padding: '8px 12px', fontSize: '12px', background: region === 'nigeria' ? 'rgba(255,255,255,0.06)' : '', borderColor: region === 'nigeria' ? '#00f2fe' : '' }}>Nigeria (Flutterwave)</button>
          </div>
        </div>

        {/* Packages Grid */}
        <div className="pricing-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '32px', marginBottom: '64px' }}>
          {packages.map((pkg) => (
            <div 
              key={pkg.id} 
              className="pricing-card glass-panel" 
              style={{ 
                background: 'var(--bg-panel)', 
                border: pkg.id === 'creator' ? '1px solid #8b5cf6' : '1px solid rgba(255,255,255,0.06)', 
                borderRadius: '6px', 
                padding: '40px 32px', 
                display: 'flex', 
                flexDirection: 'column', 
                justifyContent: 'space-between',
                position: 'relative'
              }}
            >
              {pkg.id === 'creator' && (
                <span style={{ position: 'absolute', top: '16px', right: '16px', background: '#8b5cf6', color: '#fff', fontSize: '9px', fontWeight: 'bold', padding: '4px 10px', borderRadius: '10px', textTransform: 'uppercase' }}>Recommended</span>
              )}
              <div>
                <h3 style={{ color: '#fff', fontSize: '18px', margin: '0 0 16px 0' }}>{pkg.name}</h3>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', marginBottom: '16px' }}>
                  <span style={{ fontSize: '32px', fontWeight: '900', color: '#fff' }}>{formatPriceLabel(pkg.price)}</span>
                  <span style={{ fontSize: '12px', color: '#64748b' }}>/ one-time</span>
                </div>
                <div style={{ background: 'rgba(0, 242, 254, 0.05)', padding: '12px', borderRadius: '4px', textAlign: 'center', marginBottom: '24px', border: '1px solid rgba(0, 242, 254, 0.1)' }}>
                  <span style={{ fontSize: '20px', fontWeight: 'bold', color: '#00f2fe' }}>{pkg.credits.toLocaleString()} Credits</span>
                </div>
                <p style={{ fontSize: '13px', color: '#94a3b8', lineHeight: '1.6', marginBottom: '24px' }}>{pkg.desc}</p>
                {pkg.id === 'label' && (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(255,255,255,0.02)', padding: '10px 14px', borderRadius: '4px', marginBottom: '20px', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <div style={{ textAlign: 'left' }}>
                      <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#fff', display: 'block' }}>Enable Team Collaboration</span>
                      <span style={{ fontSize: '10px', color: '#94a3b8' }}>+ $30.00 (Adds 1,500 extra credits)</span>
                    </div>
                    <label className="switch-toggle" style={{ position: 'relative', display: 'inline-block', width: '36px', height: '20px', cursor: 'pointer' }}>
                      <input 
                        type="checkbox" 
                        checked={isTeamMode} 
                        onChange={(e) => setIsTeamMode(e.target.checked)} 
                        style={{ opacity: 0, width: 0, height: 0 }} 
                      />
                      <span style={{ 
                        position: 'absolute', 
                        top: 0, left: 0, right: 0, bottom: 0, 
                        background: isTeamMode ? '#10b981' : 'rgba(255,255,255,0.1)', 
                        transition: '0.2s', 
                        borderRadius: '10px' 
                      }}>
                        <span style={{ 
                          position: 'absolute', 
                          height: '14px', width: '14px', 
                          left: isTeamMode ? '18px' : '3px', 
                          bottom: '3px', 
                          background: '#fff', 
                          transition: '0.2s', 
                          borderRadius: '50%' 
                        }} />
                      </span>
                    </label>
                  </div>
                )}
              </div>

              <button 
                onClick={() => handleStartPurchase(pkg)} 
                className={pkg.id === 'creator' ? "btn-primary" : pkg.id === 'pro' ? "btn-primary" : "btn-secondary"} 
                style={{ width: '100%', padding: '12px', fontWeight: 'bold' }}
              >
                {pkg.price === 0 ? 'Register Now' : 'Load Credits'}
              </button>
            </div>
          ))}
        </div>

        {/* Credit Consumption Protocols */}
        <div style={{ background: 'var(--bg-panel)', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '6px', padding: '40px' }}>
          <h3 style={{ color: '#fff', fontSize: '18px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}><RiBriefcaseLine style={{ color: '#8b5cf6' }} /> Credits Consumption Protocol</h3>
          <p style={{ fontSize: '13px', color: '#94a3b8', lineHeight: '1.6', marginBottom: '32px' }}>
            SyncMavens runs on a decentralized network utility protocol. Actions on the platform consume resources from your credits wallet as follows:
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.04)', paddingBottom: '10px' }}>
              <span style={{ fontSize: '13px', color: '#cbd5e1' }}>AI Sync Match Scanner (per track compatibility check)</span>
              <strong style={{ color: '#00f2fe', fontSize: '13px' }}>2 Credits</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.04)', paddingBottom: '10px' }}>
              <span style={{ fontSize: '13px', color: '#cbd5e1' }}>Digital Release Ingestion (per album/EP worldwide delivery)</span>
              <strong style={{ color: '#00f2fe', fontSize: '13px' }}>15 Credits</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.04)', paddingBottom: '10px' }}>
              <span style={{ fontSize: '13px', color: '#cbd5e1' }}>Electronic Press Kit Generator (custom EPK hosting links)</span>
              <strong style={{ color: '#00f2fe', fontSize: '13px' }}>8 Credits</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.04)', paddingBottom: '10px' }}>
              <span style={{ fontSize: '13px', color: '#cbd5e1' }}>Sync-Ready Catalog Registry (per active supervisor list)</span>
              <strong style={{ color: '#00f2fe', fontSize: '13px' }}>5 Credits</strong>
            </div>
          </div>
        </div>

      </div>

      {/* Checkout Simulator Modal */}
      {selectedPackage && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(5, 4, 9, 0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div style={{ background: 'var(--bg-panel)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '6px', maxWidth: '480px', width: '100%', padding: '32px', position: 'relative' }}>
            <button 
              onClick={() => setSelectedPackage(null)} 
              style={{ position: 'absolute', top: '16px', right: '16px', background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '20px' }}
            >
              ×
            </button>

            {checkoutStep === 'form' && (
              <form onSubmit={runPaymentSimulation}>
                <h3 style={{ color: '#fff', fontSize: '20px', marginBottom: '8px' }}>Ecosystem Checkout</h3>
                <p style={{ fontSize: '12.5px', color: '#94a3b8', marginBottom: '24px' }}>
                  Loading <strong>{selectedPackage.credits.toLocaleString()} Credits</strong> for <strong>{formatPriceLabel(selectedPackage.price)}</strong>.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px' }}>
                  <div>
                    <label style={{ fontSize: '11px', textTransform: 'uppercase', color: '#64748b', fontWeight: 'bold', display: 'block', marginBottom: '6px' }}>Billing Name</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Aisha Okoro" 
                      required 
                      value={billingName} 
                      onChange={(e) => setBillingName(e.target.value)} 
                      style={{ width: '100%', padding: '10px', background: '#050409', border: '1px solid rgba(255, 255, 255, 0.1)', color: '#fff', fontSize: '13px' }} 
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '11px', textTransform: 'uppercase', color: '#64748b', fontWeight: 'bold', display: 'block', marginBottom: '6px' }}>Billing Email</label>
                    <input 
                      type="email" 
                      placeholder="e.g. writer@tunemavens.com" 
                      required 
                      value={billingEmail} 
                      onChange={(e) => setBillingEmail(e.target.value)} 
                      style={{ width: '100%', padding: '10px', background: '#050409', border: '1px solid rgba(255, 255, 255, 0.1)', color: '#fff', fontSize: '13px' }} 
                    />
                  </div>

                  {selectedPackage.id === 'label' && isTeamMode && (
                    <div>
                      <label style={{ fontSize: '11px', textTransform: 'uppercase', color: '#64748b', fontWeight: 'bold', display: 'block', marginBottom: '6px' }}>Team / Agency Name</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Blue Light Music Group" 
                        required 
                        style={{ width: '100%', padding: '10px', background: '#050409', border: '1px solid rgba(255, 255, 255, 0.1)', color: '#fff', fontSize: '13px' }} 
                      />
                    </div>
                  )}

                  {region === 'western' && (
                    <>
                      <div>
                        <label style={{ fontSize: '11px', textTransform: 'uppercase', color: '#64748b', fontWeight: 'bold', display: 'block', marginBottom: '6px' }}>Card Number</label>
                        <input 
                          type="text" 
                          placeholder="4242 4242 4242 4242" 
                          required 
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                          style={{ width: '100%', padding: '10px', background: '#050409', border: '1px solid rgba(255, 255, 255, 0.1)', color: '#fff', fontSize: '13px' }} 
                        />
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <div>
                          <label style={{ fontSize: '11px', textTransform: 'uppercase', color: '#64748b', fontWeight: 'bold', display: 'block', marginBottom: '6px' }}>Expiry (MM/YY)</label>
                          <input 
                            type="text" 
                            placeholder="12/28" 
                            required 
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            style={{ width: '100%', padding: '10px', background: '#050409', border: '1px solid rgba(255, 255, 255, 0.1)', color: '#fff', fontSize: '13px' }} 
                          />
                        </div>
                        <div>
                          <label style={{ fontSize: '11px', textTransform: 'uppercase', color: '#64748b', fontWeight: 'bold', display: 'block', marginBottom: '6px' }}>CVC</label>
                          <input 
                            type="password" 
                            placeholder="•••" 
                            maxLength={3} 
                            required 
                            value={cardCvc}
                            onChange={(e) => setCardCvc(e.target.value)}
                            style={{ width: '100%', padding: '10px', background: '#050409', border: '1px solid rgba(255, 255, 255, 0.1)', color: '#fff', fontSize: '13px' }} 
                          />
                        </div>
                      </div>
                    </>
                  )}

                  {region === 'east-africa' && (
                    <div>
                      <label style={{ fontSize: '11px', textTransform: 'uppercase', color: '#64748b', fontWeight: 'bold', display: 'block', marginBottom: '6px' }}>M-Pesa Mobile Number</label>
                      <input 
                        type="text" 
                        placeholder="e.g. 0712345678" 
                        required 
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        style={{ width: '100%', padding: '10px', background: '#050409', border: '1px solid rgba(255, 255, 255, 0.1)', color: '#fff', fontSize: '13px' }} 
                      />
                      <span style={{ fontSize: '11px', color: '#64748b', marginTop: '6px', display: 'block' }}>We will trigger an instant STK push notification to this number.</span>
                    </div>
                  )}

                  {region === 'nigeria' && (
                    <>
                      <div>
                        <label style={{ fontSize: '11px', textTransform: 'uppercase', color: '#64748b', fontWeight: 'bold', display: 'block', marginBottom: '6px' }}>Select Bank</label>
                        <select 
                          value={selectedBank} 
                          onChange={(e) => setSelectedBank(e.target.value)}
                          style={{ width: '100%', padding: '10px', background: '#050409', border: '1px solid rgba(255, 255, 255, 0.1)', color: '#fff', fontSize: '13px' }}
                        >
                          <option>Guaranty Trust Bank</option>
                          <option>Zenith Bank</option>
                          <option>Access Bank</option>
                          <option>United Bank for Africa</option>
                        </select>
                      </div>
                      <div>
                        <label style={{ fontSize: '11px', textTransform: 'uppercase', color: '#64748b', fontWeight: 'bold', display: 'block', marginBottom: '6px' }}>NUBAN Account Number</label>
                        <input 
                          type="text" 
                          placeholder="e.g. 0123456789" 
                          maxLength={10} 
                          required 
                          value={accountNumber}
                          onChange={(e) => setAccountNumber(e.target.value)}
                          style={{ width: '100%', padding: '10px', background: '#050409', border: '1px solid rgba(255, 255, 255, 0.1)', color: '#fff', fontSize: '13px' }} 
                        />
                      </div>
                    </>
                  )}
                </div>

                <button type="submit" className="btn-primary" style={{ width: '100%', padding: '12px', fontWeight: 'bold' }}>
                  Authorize &amp; Pay {formatPriceLabel(selectedPackage.price)}
                </button>
              </form>
            )}

            {checkoutStep === 'processing' && (
              <div style={{ textAlign: 'center', padding: '24px 0' }}>
                <RiLoader4Line size={48} className="spin" style={{ color: '#00f2fe', marginBottom: '16px' }} />
                <h4 style={{ color: '#fff', margin: '0 0 8px' }}>Processing Payment</h4>
                <p style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '24px' }}>{statusMessage}</p>
                <div style={{ width: '100%', height: '4px', background: 'rgba(255,255,255,0.06)', borderRadius: '2px', overflow: 'hidden' }}>
                  <div style={{ width: `${progressPercent}%`, height: '100%', background: '#00f2fe', transition: 'width 0.3s ease' }} />
                </div>
              </div>
            )}

            {checkoutStep === 'stk_waiting' && (
              <div style={{ textAlign: 'center', padding: '16px 0' }}>
                <RiTimerLine size={48} style={{ color: '#f4d35e', marginBottom: '16px' }} />
                <h4 style={{ color: '#fff', margin: '0 0 8px' }}>STK Prompt Sent</h4>
                <p style={{ fontSize: '13px', color: '#cbd5e1', lineHeight: '1.5', marginBottom: '24px' }}>
                  We have triggered an M-Pesa STK push message to <strong>{phoneNumber}</strong>. Check your phone, enter your Safaricom PIN to authorize, then click below to complete the transaction:
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <button onClick={handleSimulateSTKApproval} className="btn-primary" style={{ width: '100%', padding: '10px' }}>I Entered my M-Pesa PIN</button>
                  <button onClick={() => setCheckoutStep('form')} className="btn-secondary" style={{ width: '100%', padding: '10px' }}>Cancel / Try Again</button>
                </div>
              </div>
            )}

            {checkoutStep === 'stk_pin' && (
              <div style={{ textAlign: 'center', padding: '16px 0' }}>
                <RiLockLine size={48} style={{ color: '#00f2fe', marginBottom: '16px' }} />
                <h4 style={{ color: '#fff', margin: '0 0 8px' }}>Enter Bank Authentication OTP</h4>
                <p style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '20px' }}>
                  We have generated a mock authentication OTP code for your bank. Check your SMS inbox and type the code below:
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <input 
                    type="text" 
                    placeholder="Enter 6-digit OTP code" 
                    maxLength={6} 
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    style={{ width: '100%', padding: '12px', background: '#050409', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', textAlign: 'center', fontSize: '18px', letterSpacing: '4px' }} 
                  />
                  <button onClick={handleSimulateOtpSubmit} className="btn-primary" style={{ width: '100%', padding: '10px' }}>Verify &amp; Finalize Transfer</button>
                  <button onClick={() => setCheckoutStep('form')} className="btn-secondary" style={{ width: '100%', padding: '10px' }}>Back</button>
                </div>
              </div>
            )}

            {checkoutStep === 'success' && (
              <div style={{ textAlign: 'center', padding: '24px 0' }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '64px', height: '64px', background: 'rgba(16,185,129,0.1)', border: '1px solid #10b981', color: '#10b981', borderRadius: '50%', marginBottom: '20px' }}>
                  <RiCheckLine size={32} />
                </div>
                <h4 style={{ color: '#fff', fontSize: '20px', margin: '0 0 8px' }}>Credits Loaded Successfully!</h4>
                <p style={{ fontSize: '13.5px', color: '#cbd5e1', lineHeight: '1.5', marginBottom: '24px' }}>
                  Payment of <strong>{formatPriceLabel(selectedPackage.price)}</strong> cleared! <strong>{selectedPackage.credits.toLocaleString()} Credits</strong> have been added to your profile.
                </p>
                <button 
                  onClick={() => {
                    setSelectedPackage(null);
                    // Add mock credit balance update alert
                    alert(`Wallet Refreshed! Current balance has been updated with +${selectedPackage.credits.toLocaleString()} credits.`);
                  }} 
                  className="btn-primary" 
                  style={{ width: '100%', padding: '10px' }}
                >
                  Return to Dashboard
                </button>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
