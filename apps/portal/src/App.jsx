import { initPlaybackSync, broadcastPlaybackStart, broadcastPlaybackStop } from './lib/playbackSync.js';
// Global self-healing storage recovery to resolve stale state crashes
if (typeof window !== 'undefined') {
  window.addEventListener('error', (e) => {
    if (e.message && (
      e.message.includes('roles') || 
      e.message.includes('genres') || 
      e.message.includes('chatLog') || 
      e.message.includes('JSON.parse')
    )) {
      console.warn('Recovering from storage corruption:', e.message);
      sessionStorage.clear();
      window.location.reload();
    }
  });
}

import './App.css'
import MavenAssistantOverlay from './components/common/MavenAssistantOverlay.jsx'
import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import { Globe, Shield, Settings as SettingsIcon, LogOut, ChevronDown, ChevronRight, ChevronLeft, TrendingUp, Users, BarChart2, FileText, Activity, Briefcase, AlertTriangle } from 'lucide-react'
import { CmsProvider, resolveActivePortal } from './cms/CmsContext.jsx'
import AdminPanel from './components/AdminPanel.jsx'
import CMSEditor from './components/CMSEditor.jsx'
import SocialAI from './components/SocialAI.jsx'
import BrandKitAI from './components/BrandKitAI.jsx'
import { WizardProvider } from './components/wizard/WizardContext.jsx'
import { SEORouteListener } from './components/SEO.jsx'
import BetaBadge from './components/common/BetaBadge.jsx'

class PanelErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, errorMessage: error?.message || 'Unexpected rendering error' };
  }
  componentDidCatch(error, info) {
    console.error(`[PanelErrorBoundary:${this.props.appName || 'app'}]`, error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '28px', background: '#0b1220', border: '1px solid rgba(34,211,238,0.3)', borderRadius: '4px', margin: '16px 0', color: '#e2e8f0' }}>
          <h3 style={{ margin: '0 0 8px', fontSize: '17px', fontWeight: 800, color: '#22d3ee' }}>
            Module Recovery ({this.props.appName || 'Workspace'})
          </h3>
          <p style={{ margin: '0 0 16px', fontSize: '13px', color: '#94a3b8' }}>
            This module encountered a temporary rendering issue ({this.state.errorMessage}). Your session and other apps remain intact.
          </p>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, errorMessage: '' })}
              style={{ background: '#22d3ee', color: '#04141a', border: 'none', borderRadius: '3px', padding: '8px 16px', fontSize: '12.5px', fontWeight: 800, cursor: 'pointer' }}
            >
              Retry Module
            </button>
            {this.props.onResetHome && (
              <button
                type="button"
                onClick={this.props.onResetHome}
                style={{ background: 'rgba(255,255,255,0.06)', color: '#e2e8f0', border: '1px solid #334155', borderRadius: '3px', padding: '8px 16px', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer' }}
              >
                Back to Dashboard Overview
              </button>
            )}
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
import { 
  HashRouter as Router, Routes, Route, Link, useLocation, useNavigate, useParams, Navigate
} from 'react-router-dom'
import { 
  RiMusicFill, RiGlobalFill, RiBarChartFill, RiCheckboxCircleFill, RiApps2Fill, RiShieldFill, RiArrowRightFill, RiArrowLeftFill, RiLockFill, RiDatabase2Fill, RiStackFill, RiSettings3Fill, RiTerminalFill, RiRadioFill, RiFileTextFill, RiKey2Fill, RiRefreshFill, RiCpuFill, RiQuestionFill, RiArrowDownSFill, RiArrowLeftSFill, RiArrowRightSFill, RiMenuFill, RiCloseFill, RiMessage2Fill, RiBookOpenFill, RiCoinsFill, RiBellFill, RiUserFill, RiLogoutBoxRFill, RiExternalLinkFill, RiSmartphoneFill, RiDownloadFill, RiHomeFill, RiAppleFill, RiBankCardFill, RiHeadphoneFill, RiLineChartFill, RiResetLeftFill, RiSendPlaneFill, RiGroupFill as UsersIcon, RiPenNibFill, RiLinksFill, RiMailFill, RiPlayFill, RiDiscFill, RiMicFill, RiEqualizerFill, RiWifiFill, RiFolderAddFill, RiTicket2Fill, RiStarFill, RiPauseFill,
  RiSkipBackFill, RiSkipForwardFill, RiShuffleLine, RiRepeat2Line, RiRepeatOneLine, RiPlayList2Line, RiFolderMusicLine, RiTableLine, RiFileList3Line, RiMagicLine, RiUploadCloud2Line, RiDiscLine, RiEditLine, RiCloseLine, RiMenuFoldLine, RiMenuUnfoldLine, RiVolumeUpFill, RiVolumeMuteFill, RiArrowLeftLine, RiSaveLine, RiAddLine, RiDeleteBin6Line,
  RiSubtractLine, RiExternalLinkLine, RiSparklingLine, RiPaletteLine, RiImageAddLine, RiArrowUpSLine, RiArrowDownSLine, RiStarLine, RiMusic2Line, RiSearchLine,
  RiPriceTag3Fill, RiLayoutMasonryFill, RiMegaphoneFill, RiUserSharedFill, RiTeamFill,
  RiShieldCheckFill, RiCustomerService2Fill, RiFundsBoxFill, RiSparklingFill, RiCompass3Fill,
  RiMailSendLine, RiInboxArchiveLine, RiCalendarEventFill
} from 'react-icons/ri'

// Local assets
import logoImg from './assets/logo.png'
import heroMusic1Img from './assets/images/hero_music_1.png'
import heroMusic2Img from './assets/images/hero_music_2.png'
import heroMusic3Img from './assets/images/hero_music_3.png'
import heroMusic4Img from './assets/images/hero_music_4.png'
import heroMusic1WesternImg from './assets/images/hero_music_1_western.png'
import heroMusic2WesternImg from './assets/images/hero_music_2_western.png'
import heroMusic3WesternImg from './assets/images/hero_music_3_western.png'
import appsSyncImg from './assets/images/apps_sync.png'
import appsMasteringImg from './assets/images/apps_mastering.png'
import appsLedgerImg from './assets/images/apps_ledger.png'
import distributeHeroImg from './assets/images/distribute_hero.png'
import listenHeroImg from './assets/images/listen_hero.png'
import tunestreamHeaderImg from './assets/images/tunestream_header.png'
import tunestreamHeader2Img from './assets/images/tunestream_header_2.png'
import tunestreamHeader3Img from './assets/images/tunestream_header_3.png'

import headerToolsImg from './assets/images/header_tools.png'
import headerAppsImg from './assets/images/header_apps.png'
import headerPricingImg from './assets/images/header_pricing.png'
import headerAboutImg from './assets/images/header_about.png'
import headerHelpImg from './assets/images/header_help.png'
import headerToolsWesternImg from './assets/images/header_tools_western.png'
import headerAppsWesternImg from './assets/images/header_apps_western.png'
import headerPricingWesternImg from './assets/images/header_pricing_western.png'
import headerAboutWesternImg from './assets/images/header_about_western.png'
import headerHelpWesternImg from './assets/images/header_help_western.png'
import perfectForHeaderImg from './assets/images/perfect_for_header.png'

import userSongwriterImg from './assets/images/user_songwriter.png'
import userProducerImg from './assets/images/user_producer.png'
import userManagerImg from './assets/images/user_manager.png'
import userSupervisorImg from './assets/images/user_supervisor.png'

import consumerAppImg from './assets/images/consumer_app.png'
import creatorDashboardImg from './assets/images/creator_dashboard.png'

import ledgerStep1Img from './assets/images/ledger_step_1.png'
import ledgerStep2Img from './assets/images/ledger_step_2.png'
import ledgerStep3Img from './assets/images/ledger_step_3.png'
import ledgerStep4Img from './assets/images/ledger_step_4.png'

import syncStep1Img from './assets/images/sync_step_1.png'
import syncStep2Img from './assets/images/sync_step_2.png'
import syncStep3Img from './assets/images/sync_step_3.png'
import syncStep4Img from './assets/images/sync_step_4.png'

import RegionSwitcher from './RegionSwitcher.jsx'
import { useRegion } from './RegionContext.jsx'
import { authApi, tokenStore, adminApi, dealsApi, usersApi, socialAiApi, crmApi, cmsApi, normalizeMediaUrl, resolveAudioStreamUrl, BASE, getIntermavenApiBase } from './lib/api.js'
import { reconcileUserApps, persistAppActivation, getStoredActivatedApps, DEFAULT_ACTIVE_APPS_BY_ROLE, saveStoredActivatedApps, saveStoredDeactivatedApps } from './lib/activatedApps.js'
import { INTERMAVEN_NATIVE_APPS } from './lib/nativeApps.js'
import { INTERMAVEN_PLATFORM_APPS } from './lib/intermavenPlatformApps.js'
import { PerfectForSidebar, PERFECT_FOR_ROLES, ROLE_LOGOS, getIntermavenUrl } from './components/PerfectForSidebar.jsx'

import Navbar from './components/common/Navbar.jsx'
import PageHeader from './components/common/PageHeader.jsx'
import Footer from './components/common/Footer.jsx'
import LocaleWelcomeBanner from './components/common/LocaleWelcomeBanner.jsx'
import DashboardTourModal from './components/common/DashboardTourModal.jsx'
import OnboardingChecklistCard from './components/common/OnboardingChecklistCard.jsx'

import HomeView from './views/landing/HomeView.jsx'
import ToolsView from './views/landing/ToolsView.jsx'
import { getSubdomain, resolveSubdomainRoute, getSubdomainRole } from './lib/subdomainRouter.js'

function HomeViewOrSubdomainRouter({ sessionUser }) {
  const currentSub = getSubdomain();
  if (currentSub) {
    const target = resolveSubdomainRoute(currentSub);
    if (target?.path) {
      return <Navigate to={target.path} replace />;
    }
  }
  return <HomeView sessionUser={sessionUser} />;
}
import AppsView from './views/landing/AppsView.jsx'
import NativeAppsView from './views/landing/NativeAppsView.jsx'
import NativeAppLandingView from './views/landing/NativeAppLandingView.jsx'
import PerfectForPageView from './views/landing/PerfectForPageView.jsx'
import RoleLandingView from './views/landing/RoleLandingView.jsx'
import PricingView from './views/landing/PricingView.jsx'
import AboutView from './views/landing/AboutView.jsx'
import CareersPage from './views/landing/CareersPage.jsx'
import HelpView from './views/landing/HelpView.jsx'
import LegalPoliciesView from './views/landing/LegalPoliciesView.jsx'
import ReachoutLandingView from './views/landing/ReachoutLandingView.jsx'
import LaunchIntroView from './views/landing/LaunchIntroView.jsx'
import SupportPageView from './views/community/SupportPageView.jsx'
import BlogPageView from './views/community/BlogPageView.jsx'
import CommunityView from './views/community/CommunityView.jsx'
import WallOfFameClaimView from './views/community/WallOfFameClaimView.jsx'
import InboxView from './views/community/InboxView.jsx'
import BackendAdminBridge from './views/admin/BackendAdminBridge.jsx'
import SupportTicketsPanel from './components/community/SupportTicketsPanel.jsx'
import PublishingView from './views/landing/PublishingView.jsx'
import DistributionView from './views/landing/DistributionView.jsx'
import ToursView from './views/landing/ToursView.jsx'
import EventsAppView from './views/events/EventsAppView.jsx'
import TourCapitalView from './views/landing/TourCapitalView.jsx'
import SyncPlacementView from './views/landing/SyncPlacementView.jsx'
import StreamView from './views/consumer/StreamView.jsx'
import {
  TuneStreamAboutView,
  TuneStreamFeaturesView,
  TuneStreamCreatorsView,
  TuneStreamHelpView
} from './views/consumer/TuneStreamViews.jsx'
import LoginView from './views/auth/LoginView.jsx'
import RegisterView from './views/auth/RegisterView.jsx'
import SetPasswordView from './views/auth/SetPasswordView.jsx'
import VerifyEmailView from './views/auth/VerifyEmailView.jsx'
import CreatorEpkView, { EPK_THEMES } from './views/creator/CreatorEpkView.jsx'
import EpkWizard from './components/EpkWizard.jsx'
import DashboardCmsStudio from './components/DashboardCmsStudio.jsx'
import SmartCrmStudioPanel from './components/SmartCrmStudioPanel.jsx'
import CorporateAdsPanel from './components/CorporateAdsPanel.jsx'
import MediaHousePanel from './components/MediaHousePanel.jsx'
import { RiBroadcastFill } from 'react-icons/ri'
import PodcastStreamingHub, { AUTHORITATIVE_PODCAST_SHOWS, PodcasterEpkModal } from './components/podcasts/PodcastStreamingHub.jsx'
import PodcasterStudioWorkspace from './components/podcasts/PodcasterStudioWorkspace.jsx'
import VcDiscoverCreatorsApp from './components/vc/VcDiscoverCreatorsApp.jsx'
import AffiliatesView from './views/landing/AffiliatesView.jsx'
import AffiliateAdminPanel from './components/affiliates/AffiliateAdminPanel.jsx'
import CatalogueWizard from './components/CatalogueWizard.jsx'
import ExplicitBadge, { isExplicit, isReleaseExplicit } from './components/common/ExplicitBadge.jsx'
import ArtistRosterSelector from './components/ArtistRosterSelector.jsx'
import GenreManagerModal from './components/GenreManagerModal.jsx'
import MultiGenreSelector from './components/common/MultiGenreSelector.jsx'
import { loadAuthoritativeGenres, DEFAULT_CANONICAL_GENRES } from './lib/genres.js'
import AppHelpAiControls, { GetHelpAskAiButtons } from './components/common/AppHelpAiControls.jsx'
import { getRelevantDocLink } from './services/userLifecycleMemory.js'
import {
  OnboardingWizardModal, RecommendationHero,
  PublishingElectionPanel, DistributionElectionPanel, ContractDrawer,
  PanelHeader,
} from './components/phase3.jsx'
import AppMarketplacePanel from './components/AppMarketplacePanel.jsx'
import CatalogueAcquisitionLedger from './components/label/CatalogueAcquisitionLedger.jsx';
import LabelTeamRosterPanel from './components/label/LabelTeamRosterPanel.jsx'
import AdminTeamRosterPanel from './components/admin/AdminTeamRosterPanel.jsx'
import SplitCascadePanel from './components/splits/TuneLedgerSplitCascadePanel.jsx'
import MyContractsPanel from './components/contracts/MyContractsPanel.jsx'
import CreditReloadModal from './components/common/CreditReloadModal.jsx'
import {
  AffiliatePayoutSettingsModal,
  AffiliateReferralLinkModal,
  AffiliateDirectTalentModal
} from './components/affiliates/AffiliateActionModals.jsx'
import SyncMarketplacePanel from './components/sync/SyncMarketplacePanel.jsx'
import SyncBriefCreationWizard from './components/sync/SyncBriefCreationWizard.jsx'
import DJPoolPanel from './components/dj/DJPoolPanel.jsx'
import DJMixesManager from './components/dj/DJMixesManager.jsx'
import BeatMarketplace from './components/producer/BeatMarketplace.jsx'
import { getUnifiedCatalog, saveUnifiedCatalog, AUTHORITATIVE_CATALOG_TRACKS } from './data/authoritativeCatalog.js'
import MpesaPosTerminal from './components/demos/MpesaPosTerminal.jsx'
import DistributionTrackerApp from './components/demos/DistributionTrackerApp.jsx'
import PublishingTrackerApp from './components/demos/PublishingTrackerApp.jsx'
import HostingManagerApp from './components/demos/HostingManagerApp.jsx'
import VcDashboardPanel from './components/vc/VcDashboardPanel.jsx'
import CommunicationsVaultPanel from './components/communications/CommunicationsVaultPanel.jsx'
import TuneStreamNativeApp from './components/demos/TuneStreamNativeApp.jsx';


// ================= Dashboard Apps View =================
// ================= Dashboard Apps Sub-Components =================




// ================= Native Apps View (3 flagship mobile apps) =================
// TuneMavens Consumer App · Creator Companion App · M-Pesa POS App.
// App definitions live in src/lib/nativeApps.js so the dashboard App
// Marketplace can render the same exact entries inside its "Native Apps" tab.


// ================= Dashboard Apps View =================


// ================= Pricing View =================



// ================= Role landing (/for/:role)  -  placeholder =================
// Phase 2.5 (Identity & Roles) will replace this with hand-crafted marketing
// pages per role. For now, we resolve the role from the URL against the
// Perfect For catalogue and render a minimal hero so the sidebar links
// don't 404 and the routing/graph is testable end-to-end.

// ================= Perfect For Page View =================







// ================= Help Center & FAQ View =================




// ================= Consumer Streaming Platform View =================



// ================= Dashboard Topbar (notifications + account dropdown + admin persona switcher) =================
const PERSONA_ROLES = [
  { id: 'admin', label: 'Administrator', shortLabel: 'Admin', shortDesc: 'All 14 apps & admin panels', icon: RiShieldFill, color: '#38bdf8' },
  { id: 'affiliate', label: 'Affiliate Partner', shortLabel: 'Affiliate', shortDesc: 'Links, Matrix & Payouts', icon: RiCoinsFill, color: '#22d3ee' },
  { id: 'creator', label: 'Creator / Artist', shortLabel: 'Creator', shortDesc: 'EPK, Catalog, Splits', icon: RiMicFill, color: '#22d3ee' },
  { id: 'podcaster', label: 'Podcaster / Show Host', shortLabel: 'Podcaster', shortDesc: 'Shows, Episodes, EPK & Ads', icon: RiMicFill, color: '#ec4899' },
  { id: 'vc', label: 'Tour Venture Capital (VC)', shortLabel: 'VC / Investor', shortDesc: 'Tour Vault, Syndicates & Telemetry', icon: RiFundsBoxFill, color: '#00f2fe' },
  { id: 'label', label: 'Record Label', shortLabel: 'Label', shortDesc: 'Roster, Rights, Splits & Sync', icon: RiDiscFill, color: '#a855f7' },
  { id: 'supervisor', label: 'Music Supervisor', shortLabel: 'Supervisor', shortDesc: 'Sync Briefs & Escrow', icon: RiEqualizerFill, color: '#ec4899' },
  { id: 'dj', label: 'DJ / Curator', shortLabel: 'DJ', shortDesc: 'DJ Pool & Library', icon: RiRadioFill, color: '#f59e0b' },
  { id: 'media_house', label: 'Media House', shortLabel: 'Media House', shortDesc: 'Sync, Broadcast & Ads', icon: RiGlobalFill, color: '#10b981' },
  { id: 'corporate', label: 'Corporate Brand', shortLabel: 'Corporate', shortDesc: 'Ad flights & Sponsorships', icon: RiMegaphoneFill, color: '#f97316' },
  { id: 'consumer', label: 'Consumer / Fan', shortLabel: 'Consumer', shortDesc: 'Player, Library & Tips', icon: RiHeadphoneFill, color: '#6366f1' },
];

function DashboardTopbar({ sessionUser, onLogout, setActiveTab, onUpdateUser, activeTab, onOpenCreditReload, onStartTour, onToggleSidebar, isSidebarCollapsed }) {
  const navigate = useNavigate();
  const [notifOpen, setNotifOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [aiPersonaOpen, setAiPersonaOpen] = useState(false);
  const [aiPersonaPrompt, setAiPersonaPrompt] = useState('');
  const [aiPersonaLoading, setAiPersonaLoading] = useState(false);
  const [aiPersonaSuggestions, setAiPersonaSuggestions] = useState([]);
  const [aiPersonaStatus, setAiPersonaStatus] = useState('');
  const notifRef = useRef(null);
  const accountRef = useRef(null);

  // Determine if this user has System Admin privileges (super_admin or admin only — never trust localStorage alone)
  const isSystemAdmin = Boolean(
    sessionUser?.is_admin === true ||
    ['super_admin', 'admin'].includes((sessionUser?.admin_role || '').toLowerCase()) ||
    ['super_admin', 'admin'].includes((sessionUser?.role || '').toLowerCase()) ||
    ['super_admin', 'admin'].includes((sessionUser?.original_role || '').toLowerCase()) ||
    (Array.isArray(sessionUser?.roles) && sessionUser.roles.some((r) => ['super_admin', 'admin'].includes(String(r).toLowerCase())))
  );
  const isAdminUser = isSystemAdmin;

  const normalizeClientRole = (r) => {
    const low = String(r || '').toLowerCase().trim();
    if (low === 'studio' || low === 'exec') return 'supervisor';
    if (low === 'media' || low === 'media-house') return 'media_house';
    return low;
  };

  const onboardedRoles = useMemo(() => {
    const raw = Array.isArray(sessionUser?.roles) && sessionUser.roles.length > 0
      ? sessionUser.roles
      : [sessionUser?.role || 'creator'];
    const out = [];
    for (const r of raw) {
      const nr = normalizeClientRole(r);
      if (nr && !out.includes(nr)) out.push(nr);
    }
    return out;
  }, [sessionUser?.roles, sessionUser?.role]);

  const TUNEMAVENS_ADMIN_SWITCH_KEYS = new Set([
    'admin', 'creator', 'podcaster', 'label', 'dj', 'supervisor', 'media_house', 'consumer',
  ]);

  // Rule 1: Admin can switch between TuneMavens creative personas (plus admin).
  // Rule 2: Multi-role non-admin users can ONLY switch between roles they have onboarded for (preserves Intermaven SSO roles).
  // Single-role non-admin users do not see the role switcher at all.
  const visibleSwitchRoles = useMemo(() => {
    if (isAdminUser) return PERSONA_ROLES.filter((r) => TUNEMAVENS_ADMIN_SWITCH_KEYS.has(r.id));
    return PERSONA_ROLES.filter((r) => r.id !== 'admin' && onboardedRoles.includes(r.id));
  }, [isAdminUser, onboardedRoles]);

  const isOnboardedForSwitcher = sessionUser?.onboarding_completed !== false;
  const canShowRoleSwitcher =
    isAdminUser || (isOnboardedForSwitcher && onboardedRoles.length > 1 && visibleSwitchRoles.length > 1);

  // Sync localStorage admin flag when sessionUser is genuinely verified as System Admin
  useEffect(() => {
    if (
      sessionUser?.is_admin === true ||
      ['super_admin', 'admin'].includes((sessionUser?.admin_role || '').toLowerCase()) ||
      ['super_admin', 'admin'].includes((sessionUser?.role || '').toLowerCase()) ||
      (Array.isArray(sessionUser?.roles) && sessionUser.roles.some((r) => ['super_admin', 'admin'].includes(String(r).toLowerCase())))
    ) {
      try {
        localStorage.setItem('tunemavens_admin_verified', 'true');
      } catch (_) {}
    } else if (sessionUser) {
      try {
        localStorage.removeItem('tunemavens_admin_verified');
      } catch (_) {}
    }
  }, [sessionUser]);

  // Handler for admin (any role) or multi-role user (onboarded roles only) to switch active persona
  const handleSwitchRole = async (targetRole) => {
    try {
      const normalizedTarget = normalizeClientRole(targetRole);
      if (!isAdminUser) {
        if (!isOnboardedForSwitcher || onboardedRoles.length <= 1) {
          console.warn('Role switch denied: multi-persona onboarding required.');
          return;
        }
        if (normalizedTarget === 'admin' || !onboardedRoles.includes(normalizedTarget)) {
          console.warn(`Role switch denied: '${normalizedTarget}' is not in onboarded roles.`);
          return;
        }
      }

      let verifiedRole = normalizedTarget;
      let verifiedRoles = isAdminUser
        ? (Array.isArray(sessionUser?.roles) ? sessionUser.roles : ['admin'])
        : onboardedRoles;
      try {
        const res = await authApi.switchRole(normalizedTarget);
        if (!res?.ok) {
          console.warn('Role switch rejected by server.');
          return;
        }
        if (res?.access_token) {
          tokenStore.set(res.access_token);
        }
        if (res?.active_role) verifiedRole = normalizeClientRole(res.active_role);
        if (Array.isArray(res?.roles) && res.roles.length > 0 && !isAdminUser) {
          verifiedRoles = res.roles.map(normalizeClientRole);
        }
      } catch (e) {
        console.warn('Backend rejected role switch:', e?.message || e);
        return;
      }

      const targetApps = DEFAULT_ACTIVE_APPS_BY_ROLE[verifiedRole] || DEFAULT_ACTIVE_APPS_BY_ROLE.creator;

      const updatedUser = {
        ...sessionUser,
        role: verifiedRole,
        roles: verifiedRoles,
        apps: [...targetApps],
        is_admin: isAdminUser,
        ...(isAdminUser ? {
          original_role: sessionUser?.original_role || 'admin',
          admin_sandbox: true,
          simulated_role: verifiedRole !== 'admin' ? verifiedRole : null,
        } : {}),
      };
      setActiveTab('home');

      if (normalizedTarget === 'affiliate') {
        updatedUser.ref_code = updatedUser.ref_code || 'TM-KENYA-254';
        updatedUser.tier = updatedUser.tier || 'partner';
        updatedUser.payout_method = updatedUser.payout_method || 'mpesa';
        updatedUser.payout_account = updatedUser.payout_account || '+254712345678';
        updatedUser.name = updatedUser.name || 'Zawadi Kiprop';
      } else if (normalizedTarget === 'vc') {
        updatedUser.name = updatedUser.name || 'Helios Tour Capital Syndicate';
        updatedUser.entity_name = updatedUser.entity_name || 'Helios Creative Capital LP';
        updatedUser.accreditation_tier = updatedUser.accreditation_tier || 'Tier-1 Verified Institutional LP';
      } else if (normalizedTarget === 'podcaster') {
        updatedUser.name = updatedUser.name || 'AfroTech Disruption Podcast';
        updatedUser.show_title = updatedUser.show_title || 'AfroTech Disruption';
      }

      try {
        if (isAdminUser) {
          localStorage.setItem('tunemavens_admin_verified', 'true');
        } else {
          localStorage.removeItem('tunemavens_admin_verified');
        }
        localStorage.setItem('tunemavens_active_persona', normalizedTarget);
        saveStoredDeactivatedApps(updatedUser, []);
        saveStoredActivatedApps(updatedUser, targetApps);
        sessionStorage.setItem('tunemavens_session', JSON.stringify(updatedUser));
        localStorage.setItem('tunemavens_saved_user', JSON.stringify(updatedUser));
      } catch (err) {
        console.warn('Storage sync warning:', err);
      }

      if (onUpdateUser) onUpdateUser(updatedUser);
      if (setActiveTab) {
        if (normalizedTarget === 'affiliate') setActiveTab('affiliates');
        else if (normalizedTarget === 'vc') setActiveTab('vc-portfolio');
        else if (normalizedTarget === 'podcaster') setActiveTab('podcaster-studio');
        else setActiveTab('home');
      }
      setAccountOpen(false);
      window.location.reload();
    } catch (err) {
      console.error('Failed to switch persona role:', err);
    }
  };

  const currentRoleObj = PERSONA_ROLES.find(r => r.id === sessionUser?.role) || PERSONA_ROLES[1];

  // Notification feed with role-tailored actionable tasks
  const [notifications, setNotifications] = useState(() => {
    if (sessionUser?.role === 'vc' || sessionUser?.role === 'investor') {
      if (sessionUser?.role === 'media_house' || sessionUser?.role === 'media') {
      return [
        {
          id: 'mh_notif_playout',
          title: 'Broadcast Playout & Rotation Queue Active',
          body: 'Manage live FM/TV rotation tiers, dayparting slots, and SHA-256 airplay certificates.',
          actionText: 'Open Playout',
          actionType: 'navigate',
          targetTab: 'media-house',
          targetSubTab: 'queue',
          read: false,
          at: 'Just now'
        },
        {
          id: 'mh_notif_cues',
          title: 'Statutory PRO Cue Sheets Ready',
          body: 'Generate and export certified MCSK, SAMRO, ASCAP, and BMI broadcast cue sheets.',
          actionText: 'Cue Sheets',
          actionType: 'navigate',
          targetTab: 'media-house',
          targetSubTab: 'cue_sheets',
          read: false,
          at: '5m ago'
        },
        {
          id: 'mh_notif_ads',
          title: 'Commercial Ad Flights & Sponsorships',
          body: 'Schedule brand audio flights and monitor broadcast ad pacing across channels.',
          actionText: 'Manage Ads',
          actionType: 'navigate',
          targetTab: 'corporate-ads',
          read: false,
          at: '20m ago'
        },
        {
          id: 'mh_notif_sync',
          title: 'Pre-Cleared Sync & Stems Vault',
          body: 'Browse 100% cleared broadcast stems and radio edits for immediate rotation.',
          actionText: 'Browse Sync',
          actionType: 'navigate',
          targetTab: 'sync',
          read: false,
          at: '1h ago'
        }
      ];
    }
    if (sessionUser?.role === 'supervisor' || sessionUser?.role === 'studio') {
      return [
        {
          id: 'sup_notif_brief',
          title: 'Post a Sync Brief (0 Credits)',
          body: 'Publish film, TV, or commercial briefs directly to pre-cleared creators.',
          actionText: 'Open Sync Hub',
          actionType: 'navigate',
          targetTab: 'sync',
          read: false,
          at: 'Just now'
        },
        {
          id: 'sup_notif_escrow',
          title: 'Escrow & 1-Stop License Vault',
          body: 'Review executed sync agreements and 90/10 TuneLedger split waterfalls.',
          actionText: 'View Contracts',
          actionType: 'navigate',
          targetTab: 'escrow',
          read: false,
          at: '15m ago'
        }
      ];
    }
    return [
        {
          id: 'vc_notif_1',
          title: 'Tour Telemetry Update · 24% Target IRR',
          body: 'Nairobi City Arena Tour pacing at 104% box office velocity. Automated Split Cascade recoupment online.',
          actionText: 'Inspect Vault',
          actionType: 'navigate',
          targetTab: 'tours-vault',
          read: false,
          at: '2m ago'
        },
        {
          id: 'vc_notif_2',
          title: 'New Senior-Secured Tour Facility Open',
          body: 'West African Afrobeats Incubation Tour tranche open for institutional co-investment ($25,000 – $100,000 ticket).',
          actionText: 'View Tranche',
          actionType: 'navigate',
          targetTab: 'tours-vault',
          read: false,
          at: '18m ago'
        },
        {
          id: 'vc_notif_3',
          title: 'Creator Discovery & AI Growth Projections',
          body: '5 high-velocity creators flagged for senior tour advance financing based on 30-day stream acceleration.',
          actionText: 'Discover',
          actionType: 'navigate',
          targetTab: 'vc-discover',
          read: false,
          at: '45m ago'
        },
        {
          id: 'vc_notif_4',
          title: 'Recommended Reading: Tour Debt Playbook',
          body: 'Senior-Secured Live Tour Advance Structuring & Split Cascade Liquidation Waterfall (Institutional LP Guide).',
          actionText: 'Read Playbook',
          actionType: 'vc-guide',
          read: false,
          at: '1h ago'
        }
      ];
    }
    if (sessionUser?.role === 'affiliate') {
      if (sessionUser?.role === 'media_house' || sessionUser?.role === 'media') {
      return [
        {
          id: 'mh_notif_playout',
          title: 'Broadcast Playout & Rotation Queue Active',
          body: 'Manage live FM/TV rotation tiers, dayparting slots, and SHA-256 airplay certificates.',
          actionText: 'Open Playout',
          actionType: 'navigate',
          targetTab: 'media-house',
          targetSubTab: 'queue',
          read: false,
          at: 'Just now'
        },
        {
          id: 'mh_notif_cues',
          title: 'Statutory PRO Cue Sheets Ready',
          body: 'Generate and export certified MCSK, SAMRO, ASCAP, and BMI broadcast cue sheets.',
          actionText: 'Cue Sheets',
          actionType: 'navigate',
          targetTab: 'media-house',
          targetSubTab: 'cue_sheets',
          read: false,
          at: '5m ago'
        },
        {
          id: 'mh_notif_ads',
          title: 'Commercial Ad Flights & Sponsorships',
          body: 'Schedule brand audio flights and monitor broadcast ad pacing across channels.',
          actionText: 'Manage Ads',
          actionType: 'navigate',
          targetTab: 'corporate-ads',
          read: false,
          at: '20m ago'
        },
        {
          id: 'mh_notif_sync',
          title: 'Pre-Cleared Sync & Stems Vault',
          body: 'Browse 100% cleared broadcast stems and radio edits for immediate rotation.',
          actionText: 'Browse Sync',
          actionType: 'navigate',
          targetTab: 'sync',
          read: false,
          at: '1h ago'
        }
      ];
    }
    if (sessionUser?.role === 'supervisor' || sessionUser?.role === 'studio') {
      return [
        {
          id: 'sup_notif_brief',
          title: 'Post a Sync Brief (0 Credits)',
          body: 'Publish film, TV, or commercial briefs directly to pre-cleared creators.',
          actionText: 'Open Sync Hub',
          actionType: 'navigate',
          targetTab: 'sync',
          read: false,
          at: 'Just now'
        },
        {
          id: 'sup_notif_escrow',
          title: 'Escrow & 1-Stop License Vault',
          body: 'Review executed sync agreements and 90/10 TuneLedger split waterfalls.',
          actionText: 'View Contracts',
          actionType: 'navigate',
          targetTab: 'escrow',
          read: false,
          at: '15m ago'
        }
      ];
    }
    return [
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
      ];
    }
    if (sessionUser?.role === 'media_house' || sessionUser?.role === 'media') {
      return [
        {
          id: 'mh_notif_playout',
          title: 'Broadcast Playout & Rotation Queue Active',
          body: 'Manage live FM/TV rotation tiers, dayparting slots, and SHA-256 airplay certificates.',
          actionText: 'Open Playout',
          actionType: 'navigate',
          targetTab: 'media-house',
          targetSubTab: 'queue',
          read: false,
          at: 'Just now'
        },
        {
          id: 'mh_notif_cues',
          title: 'Statutory PRO Cue Sheets Ready',
          body: 'Generate and export certified MCSK, SAMRO, ASCAP, and BMI broadcast cue sheets.',
          actionText: 'Cue Sheets',
          actionType: 'navigate',
          targetTab: 'media-house',
          targetSubTab: 'cue_sheets',
          read: false,
          at: '5m ago'
        },
        {
          id: 'mh_notif_ads',
          title: 'Commercial Ad Flights & Sponsorships',
          body: 'Schedule brand audio flights and monitor broadcast ad pacing across channels.',
          actionText: 'Manage Ads',
          actionType: 'navigate',
          targetTab: 'corporate-ads',
          read: false,
          at: '20m ago'
        },
        {
          id: 'mh_notif_sync',
          title: 'Pre-Cleared Sync & Stems Vault',
          body: 'Browse 100% cleared broadcast stems and radio edits for immediate rotation.',
          actionText: 'Browse Sync',
          actionType: 'navigate',
          targetTab: 'sync',
          read: false,
          at: '1h ago'
        }
      ];
    }
    if (sessionUser?.role === 'supervisor' || sessionUser?.role === 'studio') {
      return [
        {
          id: 'sup_notif_brief',
          title: 'Post a Sync Brief (0 Credits)',
          body: 'Publish film, TV, or commercial briefs directly to pre-cleared creators.',
          actionText: 'Open Sync Hub',
          actionType: 'navigate',
          targetTab: 'sync',
          read: false,
          at: 'Just now'
        },
        {
          id: 'sup_notif_escrow',
          title: 'Escrow & 1-Stop License Vault',
          body: 'Review executed sync agreements and 90/10 TuneLedger split waterfalls.',
          actionText: 'View Contracts',
          actionType: 'navigate',
          targetTab: 'escrow',
          read: false,
          at: '15m ago'
        }
      ];
    }
    return [
      {
        id: 'dj_mixes_intro_notif',
        title: 'DJ Mix Monetization & Sovereign Clearances',
        body: 'Continuous set audio track extraction and 100% complete IP owner agreement contracts are active.',
        actionText: 'Open DJ Mixes',
        actionType: 'navigate',
        targetTab: 'dj-mixes',
        read: false,
        at: 'Just now'
      },
      { id: 1, title: 'Welcome to TuneMavens', body: 'You\u2019re signed in across the whole network. Credits: 600.', read: false, at: '2m ago' },
      { id: 2, title: 'Your workspace is ready', body: 'Publishing, distribution and split panels are wired up and waiting.', read: false, at: '12m ago' },
      { id: 3, title: 'Tip: complete your profile', body: 'Add a brand bio so labels can find you in Sync Marketplace.', read: true, at: '1h ago' },
    ];
  });

  useEffect(() => {
    if (sessionUser?.role === 'vc' || sessionUser?.role === 'investor') {
      setNotifications([
        {
          id: 'vc_notif_1',
          title: 'Tour Telemetry Update · 24% Target IRR',
          body: 'Nairobi City Arena Tour pacing at 104% box office velocity. Automated Split Cascade recoupment online.',
          actionText: 'Inspect Vault',
          actionType: 'navigate',
          targetTab: 'tours-vault',
          read: false,
          at: '2m ago'
        },
        {
          id: 'vc_notif_2',
          title: 'New Senior-Secured Tour Facility Open',
          body: 'West African Afrobeats Incubation Tour tranche open for institutional co-investment ($25,000 – $100,000 ticket).',
          actionText: 'View Tranche',
          actionType: 'navigate',
          targetTab: 'tours-vault',
          read: false,
          at: '18m ago'
        },
        {
          id: 'vc_notif_3',
          title: 'Creator Discovery & AI Growth Projections',
          body: '5 high-velocity creators flagged for senior tour advance financing based on 30-day stream acceleration.',
          actionText: 'Discover',
          actionType: 'navigate',
          targetTab: 'vc-discover',
          read: false,
          at: '45m ago'
        },
        {
          id: 'vc_notif_4',
          title: 'Recommended Reading: Tour Debt Playbook',
          body: 'Senior-Secured Live Tour Advance Structuring & Split Cascade Liquidation Waterfall (Institutional LP Guide).',
          actionText: 'Read Playbook',
          actionType: 'vc-guide',
          read: false,
          at: '1h ago'
        }
      ]);
        } else if (sessionUser?.role === 'dj') {
      setNotifications([
        {
          id: 'dj_mixes_notif_1',
          title: 'DJ Mix Monetization & Clearance Pipeline',
          body: 'Continuous set ingestion, audio track extraction, and 100% prior agreement contracts are ready.',
          actionText: 'Open DJ Mixes',
          actionType: 'navigate',
          targetTab: 'dj-mixes',
          read: false,
          at: 'Just now'
        },
        {
          id: 'dj_mixes_notif_2',
          title: 'Prior Complete Agreement Enforcement',
          body: 'Remember: All IP owners must sign before commercial sales unlock. 1-click email requests are available.',
          actionText: 'Review Clearances',
          actionType: 'navigate',
          targetTab: 'dj-mixes',
          read: false,
          at: '15m ago'
        },
        {
          id: 'dj_mixes_notif_3',
          title: '100% Original IP Sovereign Publishing',
          body: 'Created all the music in your mix? Execute a 1-click warranty to publish and sell right away.',
          actionText: 'Upload Original Set',
          actionType: 'navigate',
          targetTab: 'dj-mixes',
          read: false,
          at: '1h ago'
        }
      ]);
    } else if (sessionUser?.role === 'media_house' || sessionUser?.role === 'media') {
      setNotifications([
        {
          id: 'mh_notif_playout',
          title: 'Broadcast Playout & Rotation Queue Active',
          body: 'Manage live FM/TV rotation tiers, dayparting slots, and SHA-256 airplay certificates.',
          actionText: 'Open Playout',
          actionType: 'navigate',
          targetTab: 'media-house',
          targetSubTab: 'queue',
          read: false,
          at: 'Just now'
        },
        {
          id: 'mh_notif_cues',
          title: 'Statutory PRO Cue Sheets Ready',
          body: 'Generate and export certified MCSK, SAMRO, ASCAP, and BMI broadcast cue sheets.',
          actionText: 'Cue Sheets',
          actionType: 'navigate',
          targetTab: 'media-house',
          targetSubTab: 'cue_sheets',
          read: false,
          at: '5m ago'
        },
        {
          id: 'mh_notif_ads',
          title: 'Commercial Ad Flights & Sponsorships',
          body: 'Schedule brand audio flights and monitor broadcast ad pacing across channels.',
          actionText: 'Manage Ads',
          actionType: 'navigate',
          targetTab: 'corporate-ads',
          read: false,
          at: '20m ago'
        },
        {
          id: 'mh_notif_sync',
          title: 'Pre-Cleared Sync & Stems Vault',
          body: 'Browse 100% cleared broadcast stems and radio edits for immediate rotation.',
          actionText: 'Browse Sync',
          actionType: 'navigate',
          targetTab: 'sync',
          read: false,
          at: '1h ago'
        }
      ]);
    } else if (sessionUser?.role === 'supervisor' || sessionUser?.role === 'studio') {
      setNotifications([
        {
          id: 'sup_notif_brief',
          title: 'Post a Sync Brief (0 Credits)',
          body: 'Publish film, TV, or commercial briefs directly to pre-cleared creators.',
          actionText: 'Open Sync Hub',
          actionType: 'navigate',
          targetTab: 'sync',
          read: false,
          at: 'Just now'
        },
        {
          id: 'sup_notif_escrow',
          title: 'Escrow & 1-Stop License Vault',
          body: 'Review executed sync agreements and 90/10 TuneLedger split waterfalls.',
          actionText: 'View Contracts',
          actionType: 'navigate',
          targetTab: 'escrow',
          read: false,
          at: '15m ago'
        }
      ]);
    } else if (sessionUser?.role === 'affiliate') {
      setNotifications([
        {
          id: 'aff_reachout_guide',
          title: 'Recommended Reading: Smart CRM Email Reachout',
          body: 'How to use Email-Only Target Groups, custom CTA buttons, Free-with-RSVP rules, and 1:1 Email Preview (from hello@tunemavens.com).',
          actionText: 'Read Reachout Guide',
          actionType: 'route',
          targetRoute: '/help?article=smart-crm-email-reachout-and-target-groups',
          read: false,
          at: 'Just now'
        },
        {
          id: 'aff_attribution_guide',
          title: 'Recommended Reading: Affiliate Attribution & Commission Engine',
          body: 'Track clicks, RSVPs, onboarding, and 90-day downstream spend with dual In-App Inbox + Email alerts.',
          actionText: 'Read Attribution Guide',
          actionType: 'route',
          targetRoute: '/help?article=smart-crm-affiliate-attribution-and-learning-engine',
          read: false,
          at: '1m ago'
        },
        {
          id: 'aff_reachout_article',
          title: 'Recommended Article: Inside the Intelligent Smart CRM',
          body: 'Deep dive into Rich HTML & custom CTAs, dynamic Persona × Theme targeting, and Reservation Confirmation flows.',
          actionText: 'Read Article',
          actionType: 'route',
          targetRoute: '/blog/smart-crm-email-reachout-event-flyers-and-adaptive-affiliate-attribution-2026',
          read: false,
          at: '2m ago'
        },
        {
          id: 'aff_payout',
          title: 'Partner Payout Rails & Mobile STK',
          body: 'Connect M-Pesa STK or Bank to receive weekly automatic payouts.',
          actionText: 'Settings',
          actionType: 'payout',
          read: false,
          at: '5m ago'
        },
        {
          id: 'aff_link',
          title: '90-Day Referral Link & Share Suite',
          body: 'Earn 3%–12% commission on music sales, sync licensing, and EPKs.',
          actionText: 'Get Link',
          actionType: 'link',
          read: false,
          at: '10m ago'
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
          actionText: 'Open Partner Hub',
          actionType: 'guide',
          read: false,
          at: '30m ago'
        }
      ]);
    }
  }, [sessionUser?.role]);

  const unread = notifications.filter(n => !n.read).length;

  const markAllRead = () => setNotifications(n => n.map(x => ({ ...x, read: true })));

  useEffect(() => {
    const onDoc = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (accountRef.current && !accountRef.current.contains(e.target)) setAccountOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const initial = (sessionUser?.name || sessionUser?.email || 'U').charAt(0).toUpperCase();

  return (
    <header className="dashboard-topbar" data-testid="dashboard-topbar">
      {/* Row 1: Admin Console and Account Type */}
      <div className="dashboard-topbar-row-header">
        <div className="dashboard-topbar-left">
          {typeof onToggleSidebar === 'function' && (
            <button
              type="button"
              className="topbar-sidecar-toggle-btn"
              onClick={onToggleSidebar}
              title={isSidebarCollapsed ? "Expand Sidecar Menu" : "Switch Sidecar to Icon Menu"}
              aria-label="Toggle Sidecar Menu"
              data-testid="topbar-sidecar-toggle-btn"
            >
              {isSidebarCollapsed ? <RiMenuUnfoldLine size={18} /> : <RiMenuFoldLine size={18} />}
            </button>
          )}
          <img 
            src="/favicon.png" 
            alt="TuneMavens" 
            className="topbar-brand-icon" 
            style={{ height: '22px', width: '22px', objectFit: 'contain' }} 
          />
          <div className="dashboard-topbar-title">
            <span style={{ fontSize: '10.5px', color: sessionUser?.role === 'consumer' ? '#00f2fe' : '#64748b', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              {sessionUser?.role === 'consumer' ? 'TuneStream Listener Console • 24-Bit Lossless' : 'Admin Console'}
            </span>
            <h1 style={{ fontSize: '15px', fontWeight: 800, color: '#f1f5f9', margin: '2px 0 0' }}>
              {sessionUser?.brand_name || sessionUser?.name || 'TuneMavens'}
            </h1>
          </div>
        </div>

        {/* Account Type Badge (Displayed in Row 1) */}
        <div
          className="dashboard-topbar-account-type-badge topbar-simulation-badge"
          onClick={() => setAccountOpen(true)}
          title="Active Account Type. Click account dropdown to switch or configure."
          data-testid="topbar-account-type-badge"
          data-tour="topbar-account-type-badge"
        >
          <span className="topbar-simulation-dot" style={{ background: currentRoleObj?.color || '#22d3ee' }} />
          <span className="topbar-simulation-text">
            <span className="topbar-simulation-prefix">Account: </span>
            <strong style={{ color: currentRoleObj?.color || '#22d3ee' }}>
              <span className="topbar-role-full">{sessionUser?.role === 'consumer' ? 'Verified Listener' : (currentRoleObj?.label || currentRoleObj?.shortLabel || 'Master Administrator')}</span>
              <span className="topbar-role-short">{sessionUser?.role === 'consumer' ? 'Listener' : (currentRoleObj?.shortLabel || currentRoleObj?.label || 'Admin')}</span>
            </strong>
          </span>
          {isAdminUser && sessionUser?.role !== 'admin' && (
            <button
              type="button"
              className="topbar-quick-reset-btn"
              onClick={(e) => {
                e.stopPropagation();
                handleSwitchRole('admin');
              }}
              title="Reset to Administrator view"
              data-testid="topbar-quick-reset-btn"
            >
              <RiShieldFill size={11} />
              <span className="topbar-reset-text">Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Row 2: Menu items & action icons toolbar */}
      <div className="dashboard-topbar-menu-items-row dashboard-topbar-actions">

        {/* Unified Credits Badge & Reload Trigger on Topbar */}
        {(() => {
          const isAdmin = sessionUser?.role === 'admin';
          if (isAdmin) {
            return (
              <div
                className="topbar-nav-icon-btn topbar-admin-credit-exempt-badge"
                style={{
                  background: 'rgba(14, 165, 233, 0.12)',
                  border: '1px solid rgba(14, 165, 233, 0.35)',
                  color: '#38bdf8',
                  cursor: 'default'
                }}
                title="Admin Console · Credit-Exempt"
                data-tooltip="Admin Console · Credit-Exempt"
                data-testid="topbar-admin-credit-exempt-badge"
                data-tour="topbar-credits"
              >
                <RiShieldCheckFill size={16} style={{ color: '#38bdf8' }} />
                <span className="topbar-item-label">Admin Console Credit-Exempt</span>
              </div>
            );
          }
          const isVc = sessionUser?.role === 'vc' || sessionUser?.role === 'investor';
          if (isVc) {
            return (
              <div
                className="topbar-nav-icon-btn topbar-admin-credit-exempt-badge"
                style={{
                  background: 'rgba(0, 242, 254, 0.1)',
                  border: '1px solid rgba(0, 242, 254, 0.35)',
                  color: '#00f2fe',
                  cursor: 'default'
                }}
                title="Institutional LP · Syndicate Selection (Credit-Exempt)"
                data-tooltip="Institutional LP · Credit-Exempt"
                data-testid="topbar-vc-credit-exempt-badge"
                data-tour="topbar-credits"
              >
                <RiShieldCheckFill size={16} style={{ color: '#00f2fe' }} />
                <span className="topbar-item-label">Institutional LP · Credit-Exempt</span>
              </div>
            );
          }
          const isSupervisor = sessionUser?.role === 'supervisor';
          if (isSupervisor) {
            return (
              <div
                className="topbar-nav-icon-btn topbar-admin-credit-exempt-badge"
                style={{
                  background: 'rgba(236, 72, 153, 0.12)',
                  border: '1px solid rgba(236, 72, 153, 0.35)',
                  color: '#ec4899',
                  cursor: 'default'
                }}
                title="Music Supervisor · 100% Free Sovereign Access during Beta (Zero Charges)"
                data-tooltip="Music Supervisor · Beta Free Access"
                data-testid="topbar-supervisor-credit-exempt-badge"
                data-tour="topbar-credits"
              >
                <RiShieldCheckFill size={16} style={{ color: '#ec4899' }} />
                <span className="topbar-item-label">Music Supervisor · Beta Free</span>
              </div>
            );
          }
          const isCorporate = sessionUser?.role === 'corporate';
          if (isCorporate) {
            return (
              <div
                className="topbar-nav-icon-btn topbar-admin-credit-exempt-badge"
                style={{
                  background: 'rgba(249, 115, 22, 0.1)',
                  border: '1px solid rgba(249, 115, 22, 0.35)',
                  color: '#f97316',
                  cursor: 'default'
                }}
                title="Corporate Brand · Custom Ad & Sponsorship Selection (Credit-Exempt)"
                data-tooltip="Corporate Brand · Custom Selection"
                data-testid="topbar-corporate-credit-exempt-badge"
                data-tour="topbar-credits"
              >
                <RiShieldCheckFill size={16} style={{ color: '#f97316' }} />
                <span className="topbar-item-label">Corporate · Custom Selection</span>
              </div>
            );
          }
          const isConsumer = sessionUser?.role === 'consumer';
          if (!isConsumer) {
            return (
              <div
                className="topbar-nav-icon-btn"
                style={{
                  background: 'rgba(34, 211, 238, 0.08)',
                  border: '1px solid rgba(34, 211, 238, 0.25)',
                  color: '#22d3ee',
                  cursor: 'default'
                }}
                title="Creator Studio Tools · Free Access during Beta"
                data-tooltip="Studio Tools · Beta Free Access"
              >
                <RiShieldCheckFill size={16} style={{ color: '#22d3ee' }} />
                <span className="topbar-item-label">Beta Studio Access · Free</span>
              </div>
            );
          }
          const isAffiliate = sessionUser?.role === 'affiliate' || activeTab === 'affiliates';
          const creditsCount = sessionUser?.credits ?? 0;
          const creditTooltip = `${creditsCount.toLocaleString()} Credits · Listener Top Up`;
          return (
            <button
              type="button"
              className="topbar-nav-icon-btn"
              onClick={() => {
                if (typeof onOpenCreditReload === 'function') {
                  onOpenCreditReload('Top-Up Unified Platform Credits');
                }
              }}
              style={{
                background: creditsCount < 50 ? 'rgba(239, 68, 68, 0.15)' : 'rgba(16, 185, 129, 0.12)',
                border: creditsCount < 50 ? '1px solid #ef4444' : '1px solid rgba(16, 185, 129, 0.35)',
                color: creditsCount < 50 ? '#ef4444' : '#10b981'
              }}
              title={creditTooltip}
              data-tooltip={creditTooltip}
              data-testid="topbar-unified-credits-btn"
              data-tour="topbar-credits"
            >
              <RiCoinsFill size={16} style={{ color: creditsCount < 50 ? '#ef4444' : '#10b981' }} />
              <span className="topbar-item-label">
                {creditsCount.toLocaleString()} Credits Top Up
              </span>
            </button>
          );
        })()}

        {/* Task 3: prominent back-to-public-site button (icon with hover tooltip) */}
        <Link
          to="/"
          className="topbar-back-to-site topbar-nav-icon-btn"
          title="Back to Site"
          data-tooltip="Back to Site"
          data-testid="topbar-back-to-site"
        >
          <RiHomeFill size={16} />
          <span className="topbar-item-label">Back to Site</span>
        </Link>

        {/* Interactive Persona Dashboard Tour Trigger (icon with hover tooltip) */}
        <button
          type="button"
          onClick={onStartTour}
          className="topbar-dashboard-tour-btn topbar-nav-icon-btn"
          style={{
            background: 'rgba(56, 189, 248, 0.12)',
            border: '1px solid rgba(56, 189, 248, 0.35)',
            color: '#38bdf8'
          }}
          title="Take Tour"
          data-tooltip="Take Tour"
          data-testid="topbar-dashboard-tour-btn"
          data-tour="topbar-tour-btn"
        >
          <RiCompass3Fill size={16} style={{ color: '#38bdf8' }} />
          <span className="topbar-item-label">Take Tour</span>
        </button>

        {/* Universal Get Help & Ask AI Action Buttons (icons with hover tooltips) */}
        <GetHelpAskAiButtons iconOnly activeTab={activeTab} sessionUser={sessionUser} />

        {/* Region, Currency & Language Switcher in Dashboard (icons with hover tooltips) */}
        <div className="dashboard-topbar-item">
          <RegionSwitcher iconOnly />
        </div>

        {/* DJ Mixes & Clearance quick-launch button (icon with hover tooltip) */}
        {(sessionUser?.role === 'dj' || sessionUser?.role === 'creator' || sessionUser?.role === 'admin' || sessionUser?.role === 'label' || !sessionUser?.role) && (
          <button
            type="button"
            className="topbar-dj-mixes-trigger topbar-nav-icon-btn"
            onClick={() => {
              setDjMixInitialView('catalog');
              if (typeof setActiveTab === 'function') setActiveTab('dj-mixes');
            }}
            title="DJ Mixes & Clearance"
            data-tooltip="DJ Mixes & Clearance"
            data-testid="topbar-dj-mixes-notification-btn"
            style={{
              background: activeTab === 'dj-mixes' ? 'rgba(34, 211, 238, 0.25)' : 'rgba(34, 211, 238, 0.12)',
              border: '1px solid rgba(34, 211, 238, 0.4)',
              color: '#22d3ee',
              boxShadow: activeTab === 'dj-mixes' ? '0 0 10px rgba(34, 211, 238, 0.3)' : 'none'
            }}
          >
            <RiDiscFill size={16} />
            <span className="topbar-item-label">DJ Mixes</span>
          </button>
        )}

{/* Notifications */}
        <div className="dashboard-topbar-item" ref={notifRef}>
          <button
            className="topbar-icon-btn"
            onClick={() => { setNotifOpen(o => !o); setAccountOpen(false); }}
            title="Notifications"
            data-testid="topbar-notifications-button"
            data-tour="topbar-notifications"
          >
            <RiBellFill size={18} />
            {unread > 0 && <span className="topbar-badge" data-testid="topbar-notifications-badge">{unread}</span>}
          </button>
          {notifOpen && (
            <div className="topbar-dropdown" data-testid="topbar-notifications-dropdown">
              <div className="topbar-dropdown-header">
                <strong>Notifications</strong>
                  {(sessionUser?.role === 'media_house' || sessionUser?.role === 'media') && (
                    <button
                      type="button"
                      className="topbar-link-btn"
                      style={{ color: '#10b981', fontWeight: 700, fontSize: '11px', textDecoration: 'none' }}
                      onClick={() => {
                        setNotifOpen(false);
                        if (typeof setActiveTab === 'function') setActiveTab('media-house');
                      }}
                      data-testid="notif-dropdown-header-media-house-btn"
                    >
                      • Open Broadcast Hub
                    </button>
                  )}
                  {(sessionUser?.role === 'supervisor' || sessionUser?.role === 'studio') && (
                    <button
                      type="button"
                      className="topbar-link-btn"
                      style={{ color: '#ec4899', fontWeight: 700, fontSize: '11px', textDecoration: 'none' }}
                      onClick={() => {
                        setNotifOpen(false);
                        if (typeof setActiveTab === 'function') setActiveTab('sync');
                      }}
                      data-testid="notif-dropdown-header-sync-btn"
                    >
                      • Open Sync Hub
                    </button>
                  )}
                  {(sessionUser?.role === 'dj' || sessionUser?.role === 'creator' || sessionUser?.role === 'admin' || sessionUser?.role === 'label' || !sessionUser?.role) && (
                    <button
                      type="button"
                      className="topbar-link-btn"
                      style={{ color: '#22d3ee', fontWeight: 700, fontSize: '11px', textDecoration: 'none' }}
                      onClick={() => {
                        setNotifOpen(false);
                        if (typeof setActiveTab === 'function') setActiveTab('dj-mixes');
                      }}
                      data-testid="notif-dropdown-header-dj-mixes-btn"
                    >
                      • Open DJ Mixes
                    </button>
                  )}
                {unread > 0 && (
                  <button className="topbar-link-btn" onClick={markAllRead} data-testid="topbar-mark-all-read">
                    Mark all read
                  </button>
                )}
              </div>
              <ul className="topbar-notif-list">
                {notifications.length === 0 && (
                  <li className="topbar-notif-empty">You&apos;re all caught up.</li>
                )}
                {notifications.map(n => (
                  <li key={n.id} className={`topbar-notif-item ${n.read ? 'read' : 'unread'}`}>
                    <div className="topbar-notif-dot" />
                    <div className="topbar-notif-body">
                      <div className="topbar-notif-title">{n.title}</div>
                      <div className="topbar-notif-text">{n.body}</div>
                      <div className="topbar-notif-time">{n.at}</div>
                      {n.actionText && (
                        <div style={{ marginTop: '6px' }}>
                          <button
                            type="button"
                            className="topbar-notif-action-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              setNotifOpen(false);
                              if (n.actionType === 'payout') {
                                window.dispatchEvent(new CustomEvent('tunemavens:open-payout-settings'));
                              } else if (n.actionType === 'link') {
                                window.dispatchEvent(new CustomEvent('tunemavens:open-referral-link'));
                              } else if (n.actionType === 'talent') {
                                window.dispatchEvent(new CustomEvent('tunemavens:open-direct-talent'));
                              } else if (n.actionType === 'guide') {
                                if (typeof setActiveTab === 'function') setActiveTab('affiliates');
                              } else if (n.actionType === 'route' && n.targetRoute) {
                                navigate(n.targetRoute);
                              } else if (n.actionType === 'navigate' && n.targetTab && typeof setActiveTab === 'function') {
                                setActiveTab(n.targetTab);
                                if (n.targetSubTab) {
                                  setTimeout(() => {
                                    window.dispatchEvent(new CustomEvent('tunemavens:media-house-tab', { detail: { subTab: n.targetSubTab } }));
                                  }, 40);
                                }
                              } else if (n.actionType === 'vc-guide') {
                                if (typeof setActiveTab === 'function') setActiveTab('tours-vault');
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
                            {n.actionText} <RiArrowRightFill size={11} />
                          </button>
                        </div>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
              <div className="topbar-dropdown-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', background: 'rgba(255,255,255,0.02)' }}>
                <span style={{ fontSize: '11px', color: '#64748b' }}>
                  TuneMavens Inbox
                </span>
                <div>                  {sessionUser?.role === 'dj' && (
                    <button
                      type="button"
                      className="topbar-link-btn"
                      style={{
                        color: '#22d3ee',
                        fontWeight: 700,
                        fontSize: '11px',
                        background: 'rgba(34, 211, 238, 0.12)',
                        border: '1px solid rgba(34, 211, 238, 0.3)',
                        padding: '3px 8px',
                        borderRadius: '3px',
                        cursor: 'pointer',
                        marginRight: '8px'
                      }}
                      onClick={() => {
                        setNotifOpen(false);
                        if (typeof setActiveTab === 'function') setActiveTab('dj-mixes');
                      }}
                      data-testid="notif-dropdown-footer-dj-mixes-btn"
                    >
                      <RiDiscFill size={11} style={{ marginRight: '4px' }} />
                      DJ Mixes & Clearance
                    </button>
                  )}</div>
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    if (typeof setActiveTab === 'function') {
                      setActiveTab('inbox');
                    } else {
                      navigate('/inbox');
                    }
                  }}
                  style={{ background: 'transparent', border: 'none', padding: 0, cursor: 'pointer', fontSize: '11px', color: '#22d3ee', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                  data-testid="notif-dropdown-open-inbox-btn"
                >
                  Open Full Inbox &rarr;
                </button>
              </div>
            </div>
          )}
        </div>

      </div>

      {/* Row 3: Backend Switcher + Log Out + Admin dropdown */}
      <div className="dashboard-topbar-account-row" ref={accountRef} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {(() => {
          const isLocal = typeof window !== 'undefined' && ['localhost', '127.0.0.1'].includes(window.location.hostname);
          const host = isLocal ? window.location.hostname : '';
          const ssoTok = tokenStore?.get?.();
          const withTok = (url) => (ssoTok ? `${url}?token=${encodeURIComponent(ssoTok)}` : url);
          const tunestreamHref = withTok(isLocal ? `http://${host}:3001/#/dashboard` : 'https://tunestream.co/#/dashboard');
          const syncmavensHref = withTok(isLocal ? `http://${host}:3002/#/dashboard` : 'https://syncmavens.com/#/dashboard');
          const intermavenHref = withTok(isLocal ? `http://${host}:3005/dashboard` : 'https://intermaven.io/dashboard');
          return (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '2px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '3px' }} title="Switch Backend">
              <span style={{ padding: '4px 8px', fontSize: '10.5px', fontWeight: 700, color: '#a855f7', background: 'rgba(168,85,247,0.14)', border: '1px solid rgba(168,85,247,0.35)', borderRadius: '2px', whiteSpace: 'nowrap' }}>TuneMavens</span>
              <a href={tunestreamHref} style={{ padding: '4px 8px', fontSize: '10.5px', fontWeight: 600, color: '#94a3b8', textDecoration: 'none', borderRadius: '2px', whiteSpace: 'nowrap' }}>TuneStream</a>
              <a href={syncmavensHref} style={{ padding: '4px 8px', fontSize: '10.5px', fontWeight: 600, color: '#94a3b8', textDecoration: 'none', borderRadius: '2px', whiteSpace: 'nowrap' }}>SyncMavens</a>
              <a href={intermavenHref} style={{ padding: '4px 8px', fontSize: '10.5px', fontWeight: 600, color: '#94a3b8', textDecoration: 'none', borderRadius: '2px', whiteSpace: 'nowrap' }}>Intermaven</a>
            </div>
          );
        })()}
        <button
          type="button"
          onClick={() => {
            if (typeof onLogout === 'function') {
              onLogout();
            } else {
              window.location.hash = '/login';
              window.location.reload();
            }
          }}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', height: '32px', padding: '0 10px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '3px', color: '#fca5a5', fontSize: '11px', fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}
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
            data-testid="topbar-account-button"
            data-tour="topbar-account"
          >
            <span className="topbar-avatar" style={{ background: currentRoleObj?.color || '#0ea5e9', color: '#060813' }}>{initial}</span>
            <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', lineHeight: 1.15, textAlign: 'left' }}>
              <span className="topbar-account-name">{sessionUser?.name || 'Listener'}</span>
              <span style={{ fontSize: '9.5px', fontWeight: 800, color: currentRoleObj?.color || '#00f2fe', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                {sessionUser?.role === 'consumer' ? 'Verified Listener' : (currentRoleObj?.shortLabel || 'Member')}
              </span>
            </span>
            <RiArrowDownSFill size={14} style={{ color: '#94a3b8' }} />
          </button>
          {accountOpen && (
            <div className="topbar-dropdown topbar-dropdown-account" data-testid="topbar-account-dropdown">
              <div className="topbar-account-summary">
                <div className="topbar-avatar large">{initial}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#f1f5f9', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {sessionUser?.brand_name || sessionUser?.name || 'TuneMavens User'}
                  </div>
                  <div style={{ fontSize: '11px', color: '#94a3b8', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {sessionUser?.email}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}>
                    <span className="topbar-role-badge">
                      {sessionUser?.role || 'creator'}
                    </span>
                    <span style={{ fontSize: '10px', color: '#64748b' }}>
                      {sessionUser?.role === 'admin'
                        ? '· System Admin (Credit-Exempt)'
                        : sessionUser?.role === 'vc' || sessionUser?.role === 'investor' 
                        ? '· Institutional LP (Credit-Exempt)' 
                        : `· ${sessionUser?.credits ?? 0} credits`}
                    </span>
                  </div>
                </div>
              </div>

              {sessionUser?.role !== 'admin' && sessionUser?.role !== 'vc' && sessionUser?.role !== 'investor' && (
                <div style={{ padding: '0 16px 12px 16px' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setAccountOpen(false);
                      if (typeof onOpenCreditReload === 'function') {
                        onOpenCreditReload('Account Unified Credits Reload');
                      }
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
                      borderRadius: '3px',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                    data-testid="topbar-dropdown-reload-credits-btn"
                  >
                    <RiCoinsFill size={14} />
                    <span>Reload Unified Credits</span>
                  </button>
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
                        <span>{isAdminUser ? 'Switch Persona View' : 'Switch Active Persona'}</span>
                      </div>
                      {isAdminUser && sessionUser?.role !== 'admin' && (
                        <button
                          type="button"
                          className="topbar-reset-link"
                          onClick={() => handleSwitchRole('admin')}
                          title="Return to full Administrator role"
                          data-testid="topbar-reset-to-admin-link"
                        >
                          Reset to Admin
                        </button>
                      )}
                    </div>
                    <div className="topbar-persona-sub">
                      {isAdminUser
                        ? 'Verify visible apps, tools & permissions for each user role:'
                        : 'Switch between the personas you have onboarded for:'}
                    </div>

                    <div className="topbar-role-grid">
                      {visibleSwitchRoles.map((roleItem) => {
                        const isActive = normalizeClientRole(sessionUser?.role || 'creator') === roleItem.id;
                        const RoleIcon = roleItem.icon;
                        return (
                          <button
                            key={roleItem.id}
                            type="button"
                            className={`topbar-role-tile ${isActive ? 'active' : ''}`}
                            onClick={() => handleSwitchRole(roleItem.id)}
                            title={`${roleItem.label}: ${roleItem.shortDesc}`}
                            data-testid={`role-tile-${roleItem.id}`}
                          >
                            <div className="topbar-role-tile-top">
                              <span className="topbar-role-icon" style={{ color: roleItem.color }}>
                                <RoleIcon size={14} />
                              </span>
                              {isActive && <RiCheckboxCircleFill size={13} style={{ color: '#10b981', marginLeft: 'auto' }} />}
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

              {/* Post-Onboarding AI Multi-Persona Discovery (for non-admin users) */}
              {!isAdminUser && (
                <>
                  <div style={{ padding: '10px 14px' }} data-testid="post-onboarding-ai-persona">
                    <button
                      type="button"
                      onClick={() => {
                        setAiPersonaOpen((o) => !o);
                        setAiPersonaStatus('');
                      }}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        background: 'rgba(14, 165, 233, 0.08)',
                        border: '1px solid rgba(14, 165, 233, 0.25)',
                        borderRadius: '4px',
                        padding: '7px 10px',
                        color: '#38bdf8',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                      data-testid="ai-discover-personas-toggle"
                    >
                      <span>Add Another Persona (AI)</span>
                      <span>{aiPersonaOpen ? '−' : '+'}</span>
                    </button>

                    {aiPersonaOpen && (
                      <div style={{ marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                          Tell Maven AI what else you do (e.g. "I DJ club nights, run a record label, and host a podcast"):
                        </div>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <input
                            type="text"
                            value={aiPersonaPrompt}
                            onChange={(e) => setAiPersonaPrompt(e.target.value)}
                            placeholder="e.g. creator, dj, label, podcaster, supervisor..."
                            style={{
                              flex: 1,
                              background: '#0f172a',
                              border: '1px solid rgba(148, 163, 184, 0.25)',
                              borderRadius: '4px',
                              padding: '6px 8px',
                              color: '#f1f5f9',
                              fontSize: '11.5px',
                            }}
                            data-testid="ai-discover-personas-input"
                          />
                          <button
                            type="button"
                            disabled={aiPersonaLoading || !aiPersonaPrompt.trim()}
                            onClick={async () => {
                              setAiPersonaLoading(true);
                              setAiPersonaStatus('');
                              try {
                                const res = await authApi.detectPersonas({
                                  text: aiPersonaPrompt,
                                  brand_name: sessionUser?.brand_name || '',
                                  biography: sessionUser?.bio || '',
                                  current_roles: onboardedRoles,
                                  context: 'post_onboarding',
                                  scope: 'tunemavens',
                                });
                                const next = Array.isArray(res?.new_suggestions) ? res.new_suggestions : [];
                                setAiPersonaSuggestions(next);
                                if (next.length === 0) {
                                  setAiPersonaStatus('No new un-onboarded personas detected.');
                                }
                              } catch (err) {
                                setAiPersonaStatus(err?.message || 'Could not analyze personas.');
                              } finally {
                                setAiPersonaLoading(false);
                              }
                            }}
                            style={{
                              background: '#0ea5e9',
                              color: '#060813',
                              border: 'none',
                              borderRadius: '4px',
                              padding: '6px 10px',
                              fontSize: '11px',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                            data-testid="ai-discover-personas-btn"
                          >
                            {aiPersonaLoading ? '...' : 'Detect'}
                          </button>
                        </div>

                        {aiPersonaSuggestions.map((s) => (
                          <div
                            key={s.role}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '8px',
                              background: 'rgba(15, 23, 42, 0.85)',
                              border: '1px solid rgba(16, 185, 129, 0.3)',
                              borderRadius: '4px',
                              padding: '6px 8px',
                            }}
                            data-testid={`ai-suggested-role-${s.role}`}
                          >
                            <div style={{ minWidth: 0 }}>
                              <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#f1f5f9' }}>{s.label}</div>
                              <div style={{ fontSize: '10px', color: '#94a3b8' }}>{s.reason}</div>
                            </div>
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  const res = await authApi.onboardRoles({
                                    roles: [s.role],
                                    activate_role: s.role,
                                  });
                                  const updated = res?.user || {
                                    ...sessionUser,
                                    role: s.role,
                                    roles: [...new Set([...onboardedRoles, s.role])],
                                  };
                                  sessionStorage.setItem('tunemavens_session', JSON.stringify(updated));
                                  localStorage.setItem('tunemavens_saved_user', JSON.stringify(updated));
                                  if (onUpdateUser) onUpdateUser(updated);
                                  setAiPersonaSuggestions((prev) => prev.filter((x) => x.role !== s.role));
                                  setAiPersonaOpen(false);
                                  window.location.reload();
                                } catch (err) {
                                  setAiPersonaStatus(err?.message || 'Failed to onboard role.');
                                }
                              }}
                              style={{
                                background: '#10b981',
                                color: '#060813',
                                border: 'none',
                                borderRadius: '4px',
                                padding: '4px 8px',
                                fontSize: '10.5px',
                                fontWeight: 700,
                                cursor: 'pointer',
                                whiteSpace: 'nowrap',
                              }}
                              data-testid={`ai-onboard-role-${s.role}`}
                            >
                              + Onboard
                            </button>
                          </div>
                        ))}

                        {aiPersonaStatus && (
                          <div style={{ fontSize: '10.5px', color: '#94a3b8' }}>{aiPersonaStatus}</div>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="topbar-dropdown-divider" />
                </>
              )}

              <button
                className="topbar-menu-item"
                style={{ color: '#f97316' }}
                onClick={() => {
                  setAccountOpen(false);
                  setActiveTab('corporate-ads');
                }}
              >
                <RiMegaphoneFill size={14} />
                <span>Corporate Ads &amp; Flight Rates</span>
              </button>
              <button
                className="topbar-menu-item"
                style={{ color: '#22d3ee' }}
                onClick={() => {
                  setAccountOpen(false);
                  setActiveTab('communications');
                }}
                data-testid="topbar-menu-communications-vault"
              >
                <RiMailSendLine size={14} />
                <span>Communications Vault</span>
              </button>
              <button
                className="topbar-menu-item"
                onClick={() => { setActiveTab('profile'); setAccountOpen(false); }}
                data-testid="topbar-menu-account-settings"
              >
                <RiSettings3Fill size={14} />
                <span>Account Settings</span>
              </button>
              <button
                className="topbar-menu-item"
                style={{ color: '#38bdf8' }}
                onClick={() => {
                  setAccountOpen(false);
                  if (typeof onStartTour === 'function') onStartTour();
                }}
                data-testid="topbar-menu-restart-tour"
              >
                <RiCompass3Fill size={14} />
                <span>Restart Dashboard Tour</span>
              </button>
              <Link
                to="/"
                className="topbar-menu-item"
                onClick={() => setAccountOpen(false)}
                data-testid="topbar-menu-visit-site"
              >
                <RiExternalLinkFill size={14} />
                <span>Visit Public Site</span>
              </Link>

              <div className="topbar-dropdown-divider" />

              <button
                type="button"
                className="topbar-menu-item topbar-menu-item-danger"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setAccountOpen(false);
                  if (typeof onLogout === "function") {
                    onLogout();
                  } else {
                    window.location.hash = "/login";
                    window.location.reload();
                  }
                }}
                data-testid="topbar-menu-logout"
              >
                <RiLogoutBoxRFill size={14} />
                <span>Log Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}



// Collapsed sidebar navigation items icon representations & descriptions
const NAV_ITEM_DESCRIPTIONS = {
  communications: {
    title: 'Communications Hub & Audit Vault',
    desc: 'Audit outbound transactional messages, Resend deliverability logs, credit updates, and security notifications',
    category: 'Admin'
  },
  'vc-discover': {
    title: 'Discover Creators & Catalog',
    desc: 'Browse creators & catalogue, audit historical performance telemetry & AI growth projections, and execute financing agreements online',
    category: 'VC Investment Suite'
  },
  'vc-portfolio': {
    title: 'Portfolio & Yield',
    desc: 'Capital deployment analytics, IRR metrics, active creator investments, and recoupment velocity',
    category: 'VC Investment Suite'
  },
  'vc-sponsorship': {
    title: 'Career Sponsorship',
    desc: 'Facilitate costs for creator distribution, EPK hosting, mastering, sync representation, and tour advances',
    category: 'VC Investment Suite'
  },
  'tours-vault': {
    title: 'Tour Capital Vault',
    desc: 'Underwrite live international tours with senior-secured Split Cascade recoupment liens',
    category: 'VC Investment Suite'
  },

  podcasts: {
    title: 'Podcasts & Shows Hub',
    desc: 'Stream original shows, browse episode chapters & transcripts, tip hosts, and inspect Podcaster EPKs',
    category: 'TuneStream'
  },
  'podcaster-studio': {
    title: 'Podcaster Studio & EPK',
    desc: 'Full backend for podcasters: episode publishing, -16 LUFS mastering, Podcaster EPK builder, Corporate Ad Services & guest CRM',
    category: 'Podcasts & Shows'
  },
  home: {
    title: 'Overview',
    desc: 'Platform analytics, stream counts, revenue summaries, and workspace stats',
    category: 'Dashboard'
  },
  catalog: {
    title: 'Catalogue Machine',
    desc: 'Central track & album catalogue, metadata manager, ISRCs, audio previews & release ingestion',
    category: 'Catalog & IP'
  },
  'epk-builder': {
    title: 'EPK Builder',
    desc: 'Interactive Electronic Press Kit studio, theme visualizer, hero customizer & live player showcase',
    category: 'Catalog & IP'
  },
  splits: {
    title: 'Split Cascade',
    desc: 'Automated royalty splits ledger, collaborator percentages, and transparent payouts',
    category: 'Royalty Ledgers'
  },
  'dj-mixes': {
    title: 'DJ Mixes & Monetization',
    desc: 'Upload continuous sets, automated audio track extraction, and 100% complete IP clearance contracts',
    category: 'Pools & Sync'
  },
  djpool: {
    title: 'DJ Pool Engine',
    desc: 'Lossless promotional record pool, Camelot harmonic matching, DJ crates, and remix drop clearances',
    category: 'Pools & Sync'
  },
  sync: {
    title: 'Sync Marketplace',
    desc: 'Pitch catalog tracks to TV shows, feature films, video games, and commercial sync briefs',
    category: 'Pools & Sync'
  },
  'catalogue-acquisitions': {
    title: 'Catalogue Acquisitions & Advances',
    desc: 'Record label catalogue purchases, artist advances, recoupment velocity & master rights clearance',
    category: 'Label Administration'
  },
  'label-team': {
    title: 'Roster & Team Seats',
    desc: 'Manage signed artist roster, team collaborators, seats capacity, and permission roles',
    category: 'Label Administration'
  },
  escrow: {
    title: 'MyContracts & Escrow',
    desc: 'Legal engagement contracts, digital e-signatures, split agreements & milestone escrow release',
    category: 'Royalty Ledgers'
  },
  'publishing-election': {
    title: 'Publishing Election',
    desc: 'Global publishing administration election, PRO registration, and composition royalties',
    category: 'Royalty Ledgers'
  },
  'distribution-election': {
    title: 'Distribution Election',
    desc: 'Global digital distribution deals to World Standards, Apple Music, TikTok, and YouTube Music',
    category: 'Royalty Ledgers'
  },
  'app-marketplace': {
    title: 'App Marketplace',
    desc: 'Discover and activate Intermaven network apps, creator companion modules & monetization tools',
    category: 'Apps & Marketplace'
  },
  'social-ai': {
    title: 'Social AI Studio',
    desc: 'AI marketing suite for promotional copy, social captions, marketing strategy, and release artwork',
    category: 'Creator Tools'
  },
  'brandkit-ai': {
    title: 'BrandKit AI',
    desc: 'Generate brand logos, visual identity marks, color palettes, and reusable brand assets',
    category: 'Creator Tools'
  },
  crm: {
    title: 'Smart CRM',
    desc: 'Fan relationship management, VIP subscriber lists, direct email blasts & live engagement',
    category: 'Creator Tools'
  },
  cms: {
    title: 'CMS Layouts',
    desc: 'Mother-CMS visual website editor, banner customizer, typography, and version rollbacks',
    category: 'Admin'
  },
  'domain-mappings': {
    title: 'Domain Mappings',
    desc: 'Custom domains and subdomains routing across the Intermaven creator network',
    category: 'Admin'
  },
  'promoted-acts': {
    title: 'Promoted Acts',
    desc: 'Platform-wide artist spotlights, trending acts curation, and featured talent showcases',
    category: 'Admin'
  },
  profile: {
    title: 'Profile Settings',
    desc: 'Account security, artist brand identity, connected wallets, and workspace preferences',
    category: 'Account'
  },
  support: {
    title: 'Support & AI Claims',
    desc: 'Automated claim diagnosis, Split Cascade escrow holds, DDEX re-dispatch, and Unified Credits refunds',
    category: 'Account'
  },
  library: {
    title: 'My Library',
    desc: 'TuneStream personal saved collection, playlists, downloaded stems, and favorite releases',
    category: 'TuneStream'
  },
  tips: {
    title: 'Tips & Purchases',
    desc: 'Fan micropayments, direct tips ledger, digital merch purchases, and supporter badges',
    category: 'TuneStream'
  },
  'stream-controls': {
    title: '24-Bit Studio EQ & DAC',
    desc: 'TuneStream lossless audio player configuration, bit-depth controls & streaming device routing',
    category: 'TuneStream'
  },
  'listener-apps': {
    title: 'Listener Apps Suite',
    desc: 'TuneStream Mobile (iOS & Android), Studio Desktop DAC Bridge, and Live Pass & CarPlay apps',
    category: 'TuneStream'
  },
  'device-sync': {
    title: 'Mobile & Offline Cache',
    desc: 'Manage your 8GB smart FLAC offline crate cache and paired listener devices',
    category: 'TuneStream'
  },
  'pos-inventory': {
    title: 'POS Inventory',
    desc: 'TunePay physical merch inventory, vinyl & CD stock control, and tour sales management',
    category: 'TunePay'
  },
  'pos-settlement': {
    title: 'POS Settlement',
    desc: 'Real-time sales reconciliation, mobile cashouts, M-Pesa settlements, and digital receipts',
    category: 'TunePay'
  },
  'pos-devices': {
    title: 'POS Devices',
    desc: 'Manage connected mobile card readers, contactless terminals, and merchant hardware',
    category: 'TunePay'
  },
  'podcaster-episodes': {
    title: 'Episode Publisher & LUFS',
    desc: 'Upload podcast episodes, normalize to -16 LUFS, and edit chapters & transcripts',
    category: 'Podcasts & Shows'
  },
  'podcaster-epk': {
    title: 'Podcaster EPK Builder',
    desc: 'Configure your public Podcaster EPK, audience demographics, and press kit',
    category: 'Podcasts & Shows'
  },
  'podcaster-monetization': {
    title: 'Podcast Ad Rates & Splits',
    desc: 'Localized Corporate Ad Services sponsorship rates and automated co-host split cascades',
    category: 'Podcasts & Shows'
  },
  'podcaster-guests': {
    title: 'Guest Booking CRM',
    desc: 'Manage incoming guest pitches and signed audio/video broadcast waivers',
    category: 'Podcasts & Shows'
  },
  'media-house': {
    title: 'Broadcast Operations',
    desc: 'Television & radio rotation playout routing, commercial ad traffic, and automated PRO cue sheets',
    category: 'Media & Broadcast'
  },
  'pos-terminal': {
    title: 'POS Terminal',
    desc: 'Process live concert merch card & mobile sales with instant inventory decrement',
    category: 'Live Commerce'
  },
  'distribution-tracker': {
    title: 'Distribution Radar',
    desc: 'Real-time DSP ingest tracking and metadata delivery telemetry across 150+ platforms',
    category: 'Distribution'
  },
  'hosting-manager': {
    title: 'Hosting & Domains',
    desc: 'Creator custom domain provisioning, SSL issuance, and DNS cluster status',
    category: 'Infrastructure'
  },
  'backend-admin': {
    title: 'Backend Admin Console',
    desc: 'System observability, database schema inspector, user lifecycle audit & platform metrics',
    category: 'Admin'
  },
  'admin-team': {
    title: 'Admin Team & Seats',
    desc: 'Manage authorized superuser accounts, access scopes, and multi-factor auth protocols',
    category: 'Admin'
  },
  'corporate-ads': {
    title: 'Corporate Ads & Rates',
    desc: 'Institutional audio campaigns, dynamic frequency capping, and rate cards',
    category: 'Brand Sponsorships'
  },
  affiliates: {
    title: 'Affiliate Programme',
    desc: 'Track creator referral links, conversion milestones, and automated tiered commissions',
    category: 'Affiliate Partner'
  },
  inbox: {
    title: 'In-App Inbox',
    desc: 'Direct communications from platform supervisors, sync pitch requests, and system alerts',
    category: 'Community'
  },
  explore: {
    title: 'Explore & Stream',
    desc: 'Discover sovereign artists, curated playlists, and lossless African releases',
    category: 'TuneStream'
  },
  radio: {
    title: 'Live 24-Bit Radio',
    desc: 'Continuous lossless broadcasts, live DJ mixes, and algorithmic radio stations',
    category: 'TuneStream'
  },
  concerts: {
    title: 'Live Shows & Passes',
    desc: 'Verified tour dates, ticket purchases, and VIP digital access passes',
    category: 'TuneStream'
  },
  settings: {
    title: 'Taste & Audio Preferences',
    desc: 'High-fidelity audio resolution, equalizer presets, and interface customization',
    category: 'Settings'
  }
};

// ================= Creator / Admin Dashboard View =================
function DashboardView({ 
  sessionUser, 
  onLogout, 
  onUpdateUser,
  catalogTracks,
  setCatalogTracks,
  ledgerRows,
  setLedgerRows,
  creatorEpk,
  setCreatorEpk,
  initialPanel = null,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const initialTabQuery = searchParams.get('tab');
  const reqRoleParam = searchParams.get('role');

  // Provide an immediate active fallback demo session so users entering via standalone apps or direct tab links are never blocked by a login wall
  const demoFallbackUser = useMemo(() => {
    const params = new URLSearchParams(location.search);
    let storedPersona = null;
    try {
      storedPersona = localStorage.getItem('tunemavens_active_persona');
    } catch (_) {}
    const t = params.get('tab');
    const tabImpliedRole = ['podcaster-studio', 'podcaster-episodes', 'podcaster-epk', 'podcaster-monetization', 'podcaster-guests', 'podcaster-overview', 'podcast-studio'].includes(t)
      ? 'podcaster'
      : ['vc-portfolio', 'vc-sponsorship', 'tours-vault', 'vc-discover'].includes(t)
      ? 'vc'
      : ['media-house', 'mediahouse'].includes(t)
      ? 'media_house'
      : null;
    const subRole = getSubdomainRole(null, location.search);
    const reqRole = params.get('role') || tabImpliedRole || subRole || (storedPersona && storedPersona !== 'consumer' ? storedPersona : 'creator');
    const targetApps = DEFAULT_ACTIVE_APPS_BY_ROLE[reqRole] || DEFAULT_ACTIVE_APPS_BY_ROLE.creator;
    const personaNames = {
      creator: 'TuneMavens Studio',
      label: 'TuneMavens Records',
      dj: 'DJ Crate & Live Set Console',
      supervisor: 'Sync Licensing Supervisor',
      studio: 'Recording Studio Partner',
      media_house: 'Media House & Broadcast Sync',
      corporate: 'Corporate Brand Partner',
      podcaster: 'Podcaster Studio & Ad Insertion',
      vc: 'Venture Capital & LP Desk',
      affiliate: 'Affiliate Partner Network',
      consumer: 'TuneStream Listener'
    };
    return reconcileUserApps({
      id: 'sandbox_user_demo',
      email: `${reqRole}_demo@tunemavens.com`,
      name: personaNames[reqRole] || (reqRole === 'consumer' ? 'TuneStream Listener' : 'TuneMavens Studio'),
      role: reqRole,
      credits: 600,
      plan: 'pro',
      brand_name: personaNames[reqRole] || (reqRole === 'consumer' ? 'TuneStream Hi-Fi' : 'Studio Roster'),
      country: 'KE',
      admin_sandbox: true,
      apps: [...targetApps]
    });
  }, [location.search]);

  // Compute effective role immediately on first render to prevent any consumer backend redirection
  const effectiveRole = useMemo(() => {
    // 1. Explicit role requested via query param takes highest precedence
    if (reqRoleParam) return reqRoleParam;

    // 2. Persona-specific tabs requested via query param
    if (['podcaster-studio', 'podcaster-episodes', 'podcaster-epk', 'podcaster-monetization', 'podcaster-guests', 'podcaster-overview', 'podcast-studio'].includes(initialTabQuery)) {
      return 'podcaster';
    }
    if (['vc-portfolio', 'vc-sponsorship', 'tours-vault', 'vc-discover'].includes(initialTabQuery)) {
      return 'vc';
    }
    if (['media-house', 'mediahouse'].includes(initialTabQuery)) {
      return 'media_house';
    }

    // 3. Subdomain implied role (e.g. djs.tunemavens.com implies 'dj')
    const subRole = getSubdomainRole(null, location.search);
    if (subRole) {
      return subRole;
    }

    let storedPersona = null;
    try {
      storedPersona = localStorage.getItem('tunemavens_active_persona');
    } catch (_) {}

    // 3. A real logged-in or simulated non-consumer user role
    if (sessionUser?.role && sessionUser.role !== 'consumer') {
      return sessionUser.role;
    }

    if (storedPersona && storedPersona !== 'consumer') {
      return storedPersona;
    }

    if (typeof sessionStorage !== 'undefined' && sessionStorage.getItem('tunestream_active_backend') === 'true') {
      return 'consumer';
    }
    if (initialTabQuery && !['home', 'events', 'dj-mixes', 'explore', 'podcasts', 'podcaster-studio', 'podcaster-overview', 'podcast-studio', 'radio', 'concerts', 'library', 'tips', 'crm', 'inbox', 'stream-controls', 'listener-apps', 'device-sync', 'profile', 'settings', 'support'].includes(initialTabQuery)) {
      if (sessionUser?.role === 'consumer') {
        return 'creator';
      }
    }
    return sessionUser?.role || storedPersona || 'creator';
  }, [sessionUser?.role, reqRoleParam, initialTabQuery]);

  const activeUser = useMemo(() => {
    const base = sessionUser || demoFallbackUser;
    if (effectiveRole && base.role !== effectiveRole) {
      return {
        ...base,
        role: effectiveRole,
        apps: Array.from(new Set([...(base.apps || []), ...(DEFAULT_ACTIVE_APPS_BY_ROLE[effectiveRole] || [])]))
      };
    }
    return base;
  }, [sessionUser, demoFallbackUser, effectiveRole]);

  const isSystemAdmin = Boolean(
    sessionUser?.is_admin === true ||
    activeUser?.is_admin === true ||
    ['super_admin', 'admin'].includes((sessionUser?.admin_role || '').toLowerCase()) ||
    ['super_admin', 'admin'].includes((activeUser?.admin_role || '').toLowerCase()) ||
    ['super_admin', 'admin'].includes((sessionUser?.role || '').toLowerCase()) ||
    ['super_admin', 'admin'].includes((activeUser?.role || '').toLowerCase()) ||
    ['super_admin', 'admin'].includes((sessionUser?.original_role || '').toLowerCase()) ||
    ['super_admin', 'admin'].includes((sessionUser?.simulated_from || '').toLowerCase()) ||
    (Array.isArray(sessionUser?.roles) && sessionUser.roles.some((r) => ['super_admin', 'admin'].includes(String(r).toLowerCase()))) ||
    (Array.isArray(activeUser?.roles) && activeUser.roles.some((r) => ['super_admin', 'admin'].includes(String(r).toLowerCase())))
  );
  const isAdminUser = isSystemAdmin;

  const [toasts, setToasts] = useState([]);
  const addToast = useCallback((title, msg = '', type = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-4), { id, title, msg, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  useEffect(() => {
    const onGlobalToast = (e) => {
      if (!e?.detail?.title) return;
      addToast(e.detail.title, e.detail.msg || '', e.detail.type || 'info');
    };
    window.addEventListener('tunemavensToast', onGlobalToast);
    return () => window.removeEventListener('tunemavensToast', onGlobalToast);
  }, [addToast]);

  const [openCategories, setOpenCategories] = useState({ admin: false });
  const toggleCategory = useCallback((cat, defaultOpen = false) => {
    setOpenCategories((prev) => ({
      ...prev,
      [cat]: prev[cat] === undefined ? !defaultOpen : !prev[cat],
    }));
  }, []);

  const [consumerPersonaDropdownOpen, setConsumerPersonaDropdownOpen] = useState(false);
  const consumerPersonaRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (consumerPersonaRef.current && !consumerPersonaRef.current.contains(e.target)) {
        setConsumerPersonaDropdownOpen(false);
      }
    };
    if (consumerPersonaDropdownOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [consumerPersonaDropdownOpen]);

  const handleExitListenerMode = (targetRole = null) => {
    try {
      sessionStorage.removeItem('tunestream_active_backend');
      sessionStorage.removeItem('preferred_dashboard_tab');
      
      const destinationRole = targetRole || (isAdminUser ? 'admin' : (sessionUser?.original_role || 'creator'));
      if (destinationRole === 'admin') {
        localStorage.removeItem('tunemavens_active_persona');
      } else {
        localStorage.setItem('tunemavens_active_persona', destinationRole);
      }
      
      const targetApps = DEFAULT_ACTIVE_APPS_BY_ROLE[destinationRole] || DEFAULT_ACTIVE_APPS_BY_ROLE.creator;
      const updated = {
        ...(sessionUser || activeUser || {}),
        role: destinationRole,
        apps: [...targetApps],
        is_admin: isAdminUser,
        admin_sandbox: true,
        simulated_role: destinationRole !== 'admin' ? destinationRole : null
      };
      
      sessionStorage.setItem('tunemavens_session', JSON.stringify(updated));
      localStorage.setItem('tunemavens_saved_user', JSON.stringify(updated));
      
      if (typeof onUpdateUser === 'function') {
        onUpdateUser(updated);
      }
    } catch (_) {}
    
    window.location.href = '/dashboard?tab=home';
  };

  useEffect(() => {
    if (!sessionUser || (activeUser && sessionUser.role !== activeUser.role)) {
      if (typeof onUpdateUser === 'function') {
        onUpdateUser(activeUser);
      }
      try {
        if (reqRoleParam) localStorage.setItem('tunemavens_active_persona', activeUser.role);
        sessionStorage.setItem('tunemavens_session', JSON.stringify(activeUser));
        localStorage.setItem('tunemavens_saved_user', JSON.stringify(activeUser));
      } catch (_) {}
    }
  }, [sessionUser, activeUser, onUpdateUser]);

  const [activeTab, setActiveTab] = useState(() => {
    if (initialPanel) return initialPanel;
    if (initialTabQuery) return initialTabQuery;
    const target = sessionStorage.getItem('preferred_dashboard_tab');
    if (target) {
      sessionStorage.removeItem('preferred_dashboard_tab');
      return target;
    }
    return 'home';
  });
  const [adminSubTab, setAdminSubTab] = useState(() => {
    if (initialPanel === 'seo' || initialTabQuery === 'seo') return 'seo';
    if (initialPanel === 'cms' || initialTabQuery === 'cms') return 'cms';
    return 'users';
  });
  const isAdminMode = isSystemAdmin && (activeTab === 'cms' || activeTab === 'seo' || activeTab === 'admin' || activeTab === 'careers');
  const [djMixInitialView, setDjMixInitialView] = useState('catalog');

  useEffect(() => {
    const onNavigateTab = (e) => {
      if (e?.detail?.tab) setActiveTab(e.detail.tab);
    };
    window.addEventListener('tunemavens:navigate-tab', onNavigateTab);
    return () => window.removeEventListener('tunemavens:navigate-tab', onNavigateTab);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const t = params.get('tab');
    if (t && t !== activeTab) {
      setActiveTab(t);
    }
    const tabImpliedRole = ['podcaster-studio', 'podcaster-episodes', 'podcaster-epk', 'podcaster-monetization', 'podcaster-guests', 'podcaster-overview', 'podcast-studio'].includes(t)
      ? 'podcaster'
      : ['vc-portfolio', 'vc-sponsorship', 'tours-vault', 'vc-discover'].includes(t)
      ? 'vc'
      : ['media-house', 'mediahouse'].includes(t)
      ? 'media_house'
      : null;
    const r = params.get('role') || tabImpliedRole;
    if (r && activeUser && activeUser.role !== 'admin' && activeUser.role !== r && onUpdateUser) {
      const updated = {
        ...activeUser,
        role: r,
        apps: Array.from(new Set([...(activeUser.apps || []), ...(DEFAULT_ACTIVE_APPS_BY_ROLE[r] || [])]))
      };
      onUpdateUser(updated);
      try {
        localStorage.setItem('tunemavens_active_persona', r);
        sessionStorage.setItem('tunemavens_session', JSON.stringify(updated));
        localStorage.setItem('tunemavens_saved_user', JSON.stringify(updated));
      } catch (_) {}
    }
  }, [location.search]);

  // Interactive Persona Dashboard Guided Tour
  const [tourOpen, setTourOpen] = useState(false);

  // Auto-launch persona tour on first visit to this persona dashboard
  useEffect(() => {
    const roleKey = activeUser?.role || 'creator';
    try {
      const completed = localStorage.getItem(`tunemavens_tour_completed_${roleKey}`);
      if (!completed) {
        const timer = setTimeout(() => {
          setTourOpen(true);
        }, 800);
        return () => clearTimeout(timer);
      }
    } catch (_) {}
  }, [activeUser?.role]);

  // Ensure activated app choice is remembered whenever viewed or active
  useEffect(() => {
    if (!activeTab || !activeUser) return;
    const APP_SLUG_MAP = {
      catalog: 'catalog-porting',
      splits: 'split-cascade',
      'publishing-election': 'publishing-election',
      'distribution-election': 'distribution-election',
      'distribution-tracker': 'distribution-election',
      djpool: 'djpool',
      sync: 'sync-marketplace',
      escrow: 'escrow-contracts',
      library: 'tunemavens-library',
      tips: 'tunemavens-tips',
      'pos-inventory': 'tunepay-inventory',
      'pos-settlement': 'tunepay-settlement',
      'pos-devices': 'tunepay-devices',
      'pos-terminal': 'tunepay-inventory',
      'epk-builder': 'epk-builder',
      'social-ai': 'intermaven-social-ai',
      crm: 'intermaven-smart-crm',
      'domain-mappings': 'domain-mappings',
      'hosting-manager': 'domain-mappings'
    };
    const slug = APP_SLUG_MAP[activeTab];
    if (slug) {
      const activeApps = activeUser?.apps || getStoredActivatedApps(activeUser) || [];
      if (!activeApps.includes(slug)) {
        persistAppActivation(slug, activeUser, onUpdateUser);
      }
    }
  }, [activeTab, activeUser]);
  const [userCredits, setUserCredits] = useState(sessionUser?.credits || 600);
  const [showCreditReloadModal, setShowCreditReloadModal] = useState(false);
  const [creditReloadReason, setCreditReloadReason] = useState('Top-up Unified Credits');
  const [creditReloadSuggestedPkg, setCreditReloadSuggestedPkg] = useState(null);

  const handleOpenCreditReload = (reasonText, suggestedPkg = null) => {
    setCreditReloadReason(reasonText || 'Top-up Unified Credits');
    setCreditReloadSuggestedPkg(suggestedPkg);
    setShowCreditReloadModal(true);
  };

  useEffect(() => {
    const handleGlobalPrompt = (e) => {
      const detail = e?.detail || {};
      handleOpenCreditReload(detail.reason || 'Unified platform credits reload', detail.suggestedPackageId);
    };
    window.addEventListener('tunemavens-prompt-credit-reload', handleGlobalPrompt);
    return () => window.removeEventListener('tunemavens-prompt-credit-reload', handleGlobalPrompt);
  }, []);

  useEffect(() => {
    const handleCreditsReloaded = (e) => {
      const bal = e?.detail?.balance;
      if (typeof bal === 'number') {
        setUserCredits(bal);
        if (onUpdateUser && sessionUser) {
          onUpdateUser({ ...sessionUser, credits: bal });
        }
      }
    };
    window.addEventListener('tunemavens-credits-reloaded', handleCreditsReloaded);
    return () => window.removeEventListener('tunemavens-credits-reloaded', handleCreditsReloaded);
  }, [sessionUser, onUpdateUser]);

  useEffect(() => {
    if (typeof sessionUser?.credits === 'number') {
      setUserCredits(sessionUser.credits);
    }
  }, [sessionUser?.credits]);

  // Global Affiliate Action Modals State & Listeners
  const [globalPayoutModalOpen, setGlobalPayoutModalOpen] = useState(false);
  const [globalReferralModalOpen, setGlobalReferralModalOpen] = useState(false);
  const [globalTalentModalOpen, setGlobalTalentModalOpen] = useState(false);

  useEffect(() => {
    const onOpenPayout = () => setGlobalPayoutModalOpen(true);
    const onOpenLink = () => setGlobalReferralModalOpen(true);
    const onOpenTalent = () => setGlobalTalentModalOpen(true);

    window.addEventListener('tunemavens:open-payout-settings', onOpenPayout);
    window.addEventListener('tunemavens:open-referral-link', onOpenLink);
    window.addEventListener('tunemavens:open-direct-talent', onOpenTalent);
    const onNavTab = (e) => { if (e?.detail?.tab) setActiveTab(e.detail.tab); };
    window.addEventListener('tunemavens:navigate-tab', onNavTab);

    return () => {
      window.removeEventListener('tunemavens:open-payout-settings', onOpenPayout);
      window.removeEventListener('tunemavens:open-referral-link', onOpenLink);
      window.removeEventListener('tunemavens:open-direct-talent', onOpenTalent);
      window.removeEventListener('tunemavens:navigate-tab', onNavTab);
    };
  }, []);

  const [payoutBalance, setPayoutBalance] = useState(4235.80);
  const [collapsed, setCollapsed] = useState(() => (typeof window !== 'undefined' ? window.innerWidth <= 1024 : false));
  const [hoveredNavItem, setHoveredNavItem] = useState(null);

  // Responsive Viewport Monitoring for Sidecar Auto-Switching
  const [windowWidth, setWindowWidth] = useState(() => (typeof window !== 'undefined' ? window.innerWidth : 1200));

  useEffect(() => {
    let resizeTimer = null;
    const handleResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        setWindowWidth(window.innerWidth);
      }, 40);
    };
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      clearTimeout(resizeTimer);
    };
  }, []);

  const isTabletOrMobile = windowWidth <= 1024;
  const isMobile = windowWidth <= 768;
  // Sidecar automatically switches to icon menu mode on tablet/mobile OR when manually collapsed
  const isIconMenu = collapsed;
  const isMobileExpanded = isTabletOrMobile && !collapsed;

  const handleNavItemMouseEnter = (id, fallbackItem, e) => {
    if (!isIconMenu) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const descObj = NAV_ITEM_DESCRIPTIONS[id] || {};
    const category = descObj.category || fallbackItem?.category || 'Workspace';
    const title = descObj.title || fallbackItem?.label || fallbackItem?.title || id;
    const desc = descObj.desc || fallbackItem?.desc || `Open ${title} in your workspace`;
    
    // Boundary check so tooltip stays nicely within viewport
    const tooltipEstimatedHeight = 80;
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
  const [wizardOpen, setWizardOpen] = useState(false);
  const [wizardAnswers, setWizardAnswers] = useState(null);
  const [activeModalApp, setActiveModalApp] = useState(null);
  const [cmsInitialTab, setCmsInitialTab] = useState('music');

  // Multi-Artist Roster Management State for Labels, Publishers, and Catalogue Owners
  const [activeArtist, setActiveArtist] = useState(() => {
    return {
      id: creatorEpk?.subdomain || 'ndufo',
      name: creatorEpk?.artist_name || 'Ndufo',
      subdomain: creatorEpk?.subdomain || 'ndufo',
      role: 'Primary Artist'
    };
  });

  const handleSwitchArtist = async (artist) => {
    if (!artist) return;
    setActiveArtist(artist);
    const sub = (artist.subdomain || artist.id || 'ndufo').toLowerCase();

    // 1. Fetch catalog tracks for this artist or all platform tracks
    try {
      const url = (sub === 'all') 
        ? `${BASE}/api/catalog/tracks?all=true&limit=500` 
        : `${BASE}/api/catalog/tracks?subdomain=${encodeURIComponent(sub)}&limit=500`;
      const tok = tokenStore?.get?.();
      const res = await fetch(url, {
        credentials: 'include',
        headers: tok ? { Authorization: `Bearer ${tok}` } : {}
      });
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data) ? data : (data.tracks || []);
        if (list.length > 0) {
          setCatalogTracks(list);
        } else if (sub !== 'ndufo' && sub !== 'all') {
          setCatalogTracks([]);
        }
      }
    } catch (err) {
      console.warn('Failed to switch catalog tracks for artist:', err);
    }

    // 2. Fetch or update EPK layout for this artist
    if (sub !== 'all') {
      try {
        const epkRes = await fetch(`${BASE}/api/epk/${encodeURIComponent(sub)}`);
        if (epkRes.ok) {
          const epkData = await epkRes.json();
          setCreatorEpk({ subdomain: sub, artist_name: artist.name, ...epkData });
        } else {
          setCreatorEpk(prev => ({
            ...prev,
            subdomain: sub,
            artist_name: artist.name,
            themeGenre: artist.genre || prev?.themeGenre
          }));
        }
      } catch (err) {
        console.warn('Failed to fetch EPK for artist:', err);
      }
    }
  };

  // Cross-Tab Playback Coordinator in Portal Backend
  useEffect(() => {
    const cleanup = initPlaybackSync({
      isBackend: true,
      onStopRemotePlayback: () => {
        const audioEl = document.getElementById('tunestream-global-audio');
        if (audioEl && !audioEl.paused) {
          audioEl.pause();
        }
        setGlobalPlaying(false);
      }
    });
    return cleanup;
  }, []);

  // TuneStream Global Audio Player State
  const [globalTrack, setGlobalTrack] = useState(null);
  const [globalPlaying, setGlobalPlaying] = useState(false);
  const [globalProgress, setGlobalProgress] = useState(0);
  const [isUndocked, setIsUndocked] = useState(false);
  const [playerPos, setPlayerPos] = useState({ x: 40, y: 120 });
  const [playlistQueue, setPlaylistQueue] = useState([]);

  const handlePlayGlobalTrack = (t, queue = null) => {
    if (!t) return;
    setGlobalTrack(t);
    setGlobalPlaying(true);
    // Explicit selection from backend: notify cross-tab coordinator to halt other instances
    broadcastPlaybackStart('backend', t);
    setGlobalProgress(0);
    if (Array.isArray(queue) && queue.length > 0) {
      setPlaylistQueue(queue);
    } else if (playlistQueue.length === 0 && Array.isArray(catalogTracks) && catalogTracks.length > 0) {
      setPlaylistQueue(catalogTracks);
    }
    const audioEl = document.getElementById('tunestream-global-audio');
    if (audioEl) {
      const src = resolveAudioStreamUrl(t);
      if (audioEl.src !== src) {
        audioEl.src = src;
        audioEl.load();
      }
      audioEl.play().catch(e => console.warn('Direct audio play deferred:', e));
    }
  };

  // Automatically collapse sidebar when Catalogue or EPK Builder are clicked / active
  useEffect(() => {
    if (['catalog', 'epk-builder'].includes(activeTab)) {
      setCollapsed(true);
    }
  }, [activeTab]);

  // Fetch onboarding on mount so the OnboardingStripe knows whether the wizard
  // has been completed.
  useEffect(() => {
    if (!sessionUser || !tokenStore.get()) return;
    usersApi.getOnboarding()
      .then((o) => setWizardAnswers(o))
      .catch(() => setWizardAnswers(null));
  }, [sessionUser?.id]);

  // Log tab-visit activity signals  -  the recommendation engine uses them.
  useEffect(() => {
    if (!sessionUser || !activeTab || !tokenStore.get()) return;
    usersApi.logActivity({ kind: 'tab_visit', ref: activeTab }).catch(() => {});
  }, [activeTab, sessionUser?.id]);

  // Ensure activated app choice (like EPK Builder) is remembered whenever viewed or active
  useEffect(() => {
    if (activeTab === 'epk-builder') {
      const activeApps = sessionUser?.apps || getStoredActivatedApps(sessionUser) || [];
      if (!activeApps.includes('epk-builder')) {
        persistAppActivation('epk-builder', sessionUser, onUpdateUser);
      }
    }
  }, [activeTab, sessionUser]);

  // Reactive listener for app activations/deactivations across the system
  const [, setAppsUpdateTrigger] = useState(0);
  useEffect(() => {
    const handleAppsUpdated = () => setAppsUpdateTrigger(prev => prev + 1);
    window.addEventListener('tunemavens-apps-updated', handleAppsUpdated);
    return () => window.removeEventListener('tunemavens-apps-updated', handleAppsUpdated);
  }, []);

  // When activeUser is established (either authenticated session or sandbox demo session), access is granted directly without login blocking
  if (!activeUser) return null;

  const renderActivePanel = () => {
    // Role-based permission guard ensuring users only access authorized apps
    const userRole = activeUser?.role || 'creator';
    const roleAllowed = {
      vc: ['home', 'events', 'dj-mixes', 'vc-discover', 'vc-portfolio', 'vc-sponsorship', 'tours-vault', 'splits', 'crm', 'escrow', 'inbox', 'app-marketplace', 'affiliates', 'profile', 'settings', 'support'],
      investor: ['home', 'events', 'dj-mixes', 'vc-discover', 'vc-portfolio', 'vc-sponsorship', 'tours-vault', 'splits', 'crm', 'escrow', 'inbox', 'app-marketplace', 'affiliates', 'profile', 'settings', 'support'],
      admin: ['home', 'events', 'backend-admin', 'dj-mixes', 'beat-marketplace', 'podcasts', 'podcaster-studio', 'podcaster-overview', 'podcast-studio', 'podcaster-episodes', 'podcaster-epk', 'podcaster-monetization', 'podcaster-guests', 'corporate-ads', 'affiliates', 'affiliate-personas', 'communications', 'communications-vault', 'cms', 'domain-mappings', 'hosting-manager', 'promoted-acts', 'app-marketplace', 'social-ai', 'brandkit-ai', 'crm', 'catalog', 'epk-builder', 'splits', 'publishing-election', 'distribution-election', 'distribution-tracker', 'djpool', 'sync', 'escrow', 'library', 'tips', 'pos-inventory', 'pos-settlement', 'pos-devices', 'pos-terminal', 'profile', 'mastering', 'stream-controls', 'settings', 'label-team', 'admin-team', 'support', 'media-house', 'media', 'broadcast', 'syndication', 'inbox', 'catalogue-acquisitions'],
      corporate: ['home', 'events', 'dj-mixes', 'beat-marketplace', 'corporate-ads', 'affiliates', 'inbox', 'sync', 'escrow', 'crm', 'social-ai', 'brandkit-ai', 'app-marketplace', 'profile', 'settings', 'support', 'domain-mappings', 'hosting-manager'],
      media_house: ['home', 'events', 'media-house', 'media', 'broadcast', 'syndication', 'dj-mixes', 'beat-marketplace', 'corporate-ads', 'affiliates', 'inbox', 'sync', 'crm', 'stream-controls', 'social-ai', 'brandkit-ai', 'app-marketplace', 'profile', 'settings', 'support', 'domain-mappings', 'hosting-manager'],
      media: ['home', 'events', 'media-house', 'media', 'broadcast', 'syndication', 'dj-mixes', 'beat-marketplace', 'corporate-ads', 'affiliates', 'inbox', 'sync', 'crm', 'stream-controls', 'social-ai', 'brandkit-ai', 'app-marketplace', 'profile', 'settings', 'support', 'domain-mappings', 'hosting-manager'],
      label: ['home', 'events', 'catalog', 'epk-builder', 'splits', 'publishing-election', 'distribution-election', 'distribution-tracker', 'dj-mixes', 'beat-marketplace', 'djpool', 'sync', 'escrow', 'pos-inventory', 'pos-settlement', 'pos-devices', 'pos-terminal', 'social-ai', 'brandkit-ai', 'crm', 'inbox', 'app-marketplace', 'domain-mappings', 'hosting-manager', 'profile', 'settings', 'label-team', 'affiliates', 'support', 'catalogue-acquisitions'],
      dj: ['home', 'events', 'dj-mixes', 'beat-marketplace', 'djpool', 'epk-builder', 'splits', 'library', 'tips', 'inbox', 'stream-controls', 'social-ai', 'brandkit-ai', 'crm', 'affiliates', 'app-marketplace', 'profile', 'settings', 'support'],
      producer: ['home', 'events', 'beat-marketplace', 'catalog', 'epk-builder', 'splits', 'publishing-election', 'distribution-election', 'distribution-tracker', 'sync', 'escrow', 'dj-mixes', 'library', 'tips', 'mastering', 'social-ai', 'brandkit-ai', 'crm', 'app-marketplace', 'domain-mappings', 'hosting-manager', 'profile', 'settings', 'affiliates', 'communications', 'inbox', 'support'],
      studio: ['home', 'events', 'dj-mixes', 'beat-marketplace', 'sync', 'escrow', 'inbox', 'social-ai', 'brandkit-ai', 'crm', 'app-marketplace', 'profile', 'settings', 'affiliates', 'support'],
      supervisor: ['home', 'events', 'dj-mixes', 'beat-marketplace', 'sync', 'escrow', 'inbox', 'social-ai', 'brandkit-ai', 'crm', 'app-marketplace', 'profile', 'settings', 'affiliates', 'support'],
      podcaster: ['home', 'events', 'dj-mixes', 'beat-marketplace', 'podcasts', 'podcaster-studio', 'podcaster-overview', 'podcast-studio', 'podcaster-episodes', 'podcaster-epk', 'podcaster-monetization', 'podcaster-guests', 'catalog', 'epk-builder', 'splits', 'corporate-ads', 'social-ai', 'brandkit-ai', 'crm', 'inbox', 'app-marketplace', 'domain-mappings', 'hosting-manager', 'profile', 'settings', 'affiliates', 'support'],
      consumer: ['home', 'events', 'dj-mixes', 'beat-marketplace', 'explore', 'podcasts', 'podcaster-studio', 'podcaster-overview', 'podcast-studio', 'radio', 'concerts', 'library', 'tips', 'crm', 'inbox', 'stream-controls', 'listener-apps', 'device-sync', 'profile', 'settings', 'support'],
      affiliate: ['home', 'events', 'affiliates', 'affiliate-personas', 'crm', 'catalog', 'epk-builder', 'sync', 'splits', 'dj-mixes', 'beat-marketplace', 'inbox', 'library', 'tips', 'app-marketplace', 'profile', 'settings', 'support'],
      creator: ['home', 'events', 'dj-mixes', 'beat-marketplace', 'podcasts', 'podcaster-studio', 'podcaster-overview', 'podcast-studio', 'podcaster-episodes', 'podcaster-epk', 'podcaster-monetization', 'podcaster-guests', 'catalog', 'epk-builder', 'splits', 'publishing-election', 'distribution-election', 'distribution-tracker', 'djpool', 'sync', 'escrow', 'library', 'tips', 'pos-inventory', 'pos-settlement', 'pos-terminal', 'mastering', 'social-ai', 'brandkit-ai', 'crm', 'app-marketplace', 'domain-mappings', 'hosting-manager', 'profile', 'settings', 'affiliates', 'communications', 'communications-vault', 'inbox', 'support']
    };
    const allowedTabs = roleAllowed[userRole] || roleAllowed.creator;
    // Platform administrators enjoy sovereign unrestricted access to all ecosystem apps
    if (userRole !== 'admin' && activeTab !== 'home' && !allowedTabs.includes(activeTab)) {
      return (
        <DashboardHome 
          sessionUser={sessionUser}
          tracks={catalogTracks}
          userCredits={userCredits}
          payoutBalance={payoutBalance}
          setUserCredits={setUserCredits}
          setActiveTab={setActiveTab}
          setDjMixInitialView={setDjMixInitialView}
        />
      );
    }

    switch (activeTab) {
      case 'events':
        return <EventsAppView sessionUser={activeUser} embeddedInDashboard={true} onNavigateDashboardTab={setActiveTab} />;
      case 'vc-discover':
        return (
          <VcDiscoverCreatorsApp 
            sessionUser={sessionUser}
            onNavigateTab={setActiveTab}
          />
        );
      case 'vc-portfolio':
      case 'vc-sponsorship':
      case 'tours-vault':
        return (
          <VcDashboardPanel 
            sessionUser={sessionUser} 
            initialTab={activeTab === 'tours-vault' ? 'vault' : activeTab === 'vc-sponsorship' ? 'sponsorship' : 'portfolio'}
            setActiveDashboardTab={setActiveTab}
          />
        );
      case 'home':
        if (userRole === 'vc' || userRole === 'investor') {
          return (
            <VcDashboardPanel 
              sessionUser={activeUser} 
              initialTab="portfolio"
              setActiveDashboardTab={setActiveTab}
            />
          );
        }
        if (userRole === 'podcaster') {
          return <PodcasterStudioWorkspace sessionUser={activeUser} initialSection="overview" />;
        }
        if (userRole === 'consumer') {
          return (
            <ConsumerHomeOverviewPanel
              sessionUser={activeUser}
              tracks={catalogTracks}
              userCredits={userCredits}
              setUserCredits={setUserCredits}
              setActiveTab={setActiveTab}
              onPlayTrack={handlePlayGlobalTrack}
              onOpenCreditReload={handleOpenCreditReload}
            />
          );
        }
        return (
          <DashboardHome 
            sessionUser={activeUser}
            tracks={catalogTracks}
            userCredits={userCredits}
            payoutBalance={payoutBalance}
            setUserCredits={setUserCredits}
            setActiveTab={setActiveTab}
            setDjMixInitialView={setDjMixInitialView}
          />
        );
      case 'catalog':
        return (
          <CataloguePanel 
            setActiveTab={setActiveTab} 
            tracks={catalogTracks} 
            setTracks={setCatalogTracks}
            sessionUser={sessionUser}
            creatorEpk={creatorEpk}
            collapsed={collapsed}
            onToggleSidebar={() => setCollapsed(!collapsed)}
            onPlayTrack={handlePlayGlobalTrack}
            activeArtist={activeArtist}
            onSelectArtist={handleSwitchArtist}
            addToast={addToast}
          />
        );
      case 'splits':
        return (
          <SplitCascadePanel 
            sessionUser={sessionUser} 
            tracks={catalogTracks}
            ledgerRows={ledgerRows}
            setLedgerRows={setLedgerRows}
            payoutBalance={payoutBalance}
            setPayoutBalance={setPayoutBalance}
            onNavigateTab={setActiveTab}
          />
        );
      case 'dj-mixes':
        return (
          <DJMixesManager
            sessionUser={sessionUser}
            initialView={djMixInitialView}
            onOpenCreditReload={handleOpenCreditReload}
          />
        );
      case 'beat-marketplace':
        return (
          <BeatMarketplace
            sessionUser={activeUser}
            userCredits={userCredits}
            setUserCredits={setUserCredits}
            onOpenCreditReload={handleOpenCreditReload}
            appMode="portal"
          />
        );
      case 'djpool':
        return (
          <DjPoolPanel
            sessionUser={sessionUser}
            onOpenCreditReload={handleOpenCreditReload}
          />
        );
      case 'sync':
        return <SyncLicensingPanel sessionUser={sessionUser} tracks={catalogTracks} activeArtist={activeArtist} />;
      case 'catalogue-acquisitions':
        return (
          <div className="dashboard-app-pane-container">
            <CatalogueAcquisitionLedger sessionUser={activeUser} />
          </div>
        );
      case 'label-team':
        return (
          <LabelTeamRosterPanel
            sessionUser={sessionUser}
            onUpdateUser={onUpdateUser}
            setActiveTab={setActiveTab}
            activeArtist={activeArtist}
            onSelectArtist={handleSwitchArtist}
            addToast={addToast}
          />
        );
      case 'admin-team':
        return (
          <AdminTeamRosterPanel
            sessionUser={sessionUser}
            onUpdateUser={onUpdateUser}
            setActiveTab={setActiveTab}
          />
        );
      case 'mastering':
        return <MasteringUploadPanel sessionUser={sessionUser} />;
      case 'contracts':
      case 'mycontracts':
      case 'escrow':
        return (
          <MyContractsPanel 
            sessionUser={sessionUser}
            payoutBalance={payoutBalance} 
            setPayoutBalance={setPayoutBalance} 
            setActiveTab={setActiveTab}
          />
        );
      case 'settings':
      case 'profile':
        if (userRole === 'consumer') {
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <ProfileSettingsPanel
                sessionUser={activeUser}
                onUpdateUser={onUpdateUser}
                setActiveTab={setActiveTab}
              />
              <ConsumerPreferencesPanel sessionUser={activeUser} />
            </div>
          );
        }
        return (
          <ProfileSettingsPanel 
            sessionUser={activeUser} 
            onUpdateUser={onUpdateUser} 
            setActiveTab={setActiveTab}
          />
        );
      case 'explore':
        return <ConsumerExploreStreamPanel tracks={catalogTracks} onPlayTrack={handlePlayGlobalTrack} />;
      case 'podcasts':
        return (
          <PodcastStreamingHub
            userCredits={userCredits}
            setUserCredits={setUserCredits}
            onOpenCreditReload={handleOpenCreditReload}
            onOpenPodcasterStudio={() => setActiveTab('podcaster-studio')}
            onNavigateToPodcasterStudio={() => setActiveTab('podcaster-studio')}
          />
        );
      case 'podcaster-studio':
      case 'podcaster-overview':
      case 'podcast-studio':
        return <PodcasterStudioWorkspace sessionUser={activeUser} initialSection="overview" />;
      case 'podcaster-episodes':
        return <PodcasterStudioWorkspace sessionUser={activeUser} initialSection="episodes" />;
      case 'podcaster-epk':
        return <PodcasterStudioWorkspace sessionUser={activeUser} initialSection="epk" />;
      case 'podcaster-monetization':
        return <PodcasterStudioWorkspace sessionUser={activeUser} initialSection="monetization" />;
      case 'podcaster-guests':
        return <PodcasterStudioWorkspace sessionUser={activeUser} initialSection="guests" />;
      case 'radio':
        return <ConsumerRadioNodePanel tracks={catalogTracks} onPlayTrack={handlePlayGlobalTrack} />;
      case 'concerts':
        return <ConsumerLiveConcertsPanel userCredits={userCredits} setUserCredits={setUserCredits} />;
      case 'library':
        return <ConsumerLibraryPanel tracks={catalogTracks} onPlayTrack={handlePlayGlobalTrack} />;
      case 'tips':
        return <ConsumerTipsPanel userCredits={userCredits} setUserCredits={setUserCredits} onOpenCreditReload={handleOpenCreditReload} />;
      case 'stream-controls':
        return <ConsumerStreamControlsPanel />;
      case 'listener-apps':
        return <ConsumerListenerAppsPanel setActiveTab={setActiveTab} />;
      case 'device-sync':
        return <ConsumerDeviceSyncPanel tracks={catalogTracks} />;
      case 'pos-terminal':
        return (
          <div className="dashboard-app-pane-container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <span style={{ fontSize: '11px', color: '#10b981', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.8px' }}>Live Event Commerce</span>
                <h2 style={{ fontSize: '24px', fontWeight: 800, color: '#fff', margin: '4px 0 0', fontFamily: 'Sansation, sans-serif' }}>Point-of-Sale Terminal</h2>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button 
                  onClick={() => setActiveTab('pos-inventory')} 
                  className="btn-secondary" 
                  style={{ padding: '8px 16px', fontSize: '12px' }}
                >
                  Manage SKU Inventory
                </button>
              </div>
            </div>
            <MpesaPosTerminal sessionUser={activeUser} />
          </div>
        );
      case 'pos-inventory':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button 
                onClick={() => setActiveTab('pos-terminal')} 
                className="btn-primary" 
                style={{ padding: '8px 16px', fontSize: '12px', background: '#10b981', color: '#fff' }}
              >
                Launch Live POS Terminal
              </button>
            </div>
            <PosInventoryPanel />
          </div>
        );
      case 'pos-settlement':
        return <PosSettlementPanel />;
      case 'pos-devices':
        return <PosDevicesPanel />;
      case 'distribution-tracker':
        return (
          <div className="dashboard-app-pane-container">
            <DistributionTrackerApp sessionUser={activeUser} initialTab="pipeline" />
          </div>
        );
      case 'distribution-election':
        return (
          <div className="dashboard-app-pane-container">
            <DistributionTrackerApp sessionUser={activeUser} initialTab="setup" />
          </div>
        );
      case 'hosting-manager':
        return (
          <div className="dashboard-app-pane-container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <span style={{ fontSize: '11px', color: '#3b82f6', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.8px' }}>Cloud Infrastructure</span>
                <h2 style={{ fontSize: '24px', fontWeight: 800, color: '#fff', margin: '4px 0 0', fontFamily: 'Sansation, sans-serif' }}>Hosting & Domain Manager</h2>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button 
                  onClick={() => setActiveTab('domain-mappings')} 
                  className="btn-secondary" 
                  style={{ padding: '8px 16px', fontSize: '12px' }}
                >
                  Domain Mappings Table
                </button>
              </div>
            </div>
            <HostingManagerApp sessionUser={activeUser} />
          </div>
        );
      case 'domain-mappings':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button 
                onClick={() => setActiveTab('hosting-manager')} 
                className="btn-primary" 
                style={{ padding: '8px 16px', fontSize: '12px', background: '#3b82f6', color: '#fff' }}
              >
                Open Hosting Infrastructure
              </button>
            </div>
            <DomainMappingsPanel sessionUser={activeUser} onUpdateUser={onUpdateUser} />
          </div>
        );
      case 'promoted-acts':
        return <PromotedActsAdminPanel />;
      case 'publishing-tracker':
        return <PublishingTrackerApp sessionUser={activeUser} initialTab="pipeline" />;
      case 'publishing-election':
        return <PublishingTrackerApp sessionUser={activeUser} initialTab="setup" />;
      case 'social-ai':
        return (
          <WizardProvider>
            <SocialAI
              setActiveTab={setActiveTab}
              onNavigateTab={setActiveTab}
              sessionUser={activeUser || sessionUser}
            />
          </WizardProvider>
        );
      case 'brandkit-ai':
        return (
          <WizardProvider>
            <BrandKitAI
              setActiveTab={setActiveTab}
              sessionUser={activeUser || sessionUser}
            />
          </WizardProvider>
        );
      case 'crm':
        return <CrmPanel sessionUser={activeUser} onNavigateTab={setActiveTab} />;
      case 'cms':
      case 'seo':
      case 'admin':
      case 'careers':
        return isSystemAdmin ? (
          <AdminPanel
            user={activeUser}
            onBack={() => setActiveTab('home')}
            addToast={addToast}
            initialTab={activeTab === 'careers' ? 'careers' : adminSubTab}
            hideSidebar={true}
          />
        ) : (
          <div style={{ padding: 32, textAlign: 'center', color: '#94a3b8' }} data-testid="admin-access-denied">
            <h2 style={{ color: '#f8fafc', marginBottom: 8 }}>System Admin Access Required</h2>
            <p style={{ fontSize: 13 }}>Only System Administrators (super_admin / admin) can access this section.</p>
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              style={{ marginTop: 16, padding: '8px 16px', background: '#00f0ff', color: '#070b14', border: 'none', borderRadius: '3px', fontWeight: 700, cursor: 'pointer' }}
            >
              Back to Dashboard
            </button>
          </div>
        );
      case 'legacy-cms':
        return <CmsPanel sessionUser={sessionUser} epk={creatorEpk} setEpk={setCreatorEpk} tracks={catalogTracks} initialTab={cmsInitialTab} onSwitchToWizard={() => setActiveTab('catalog')} />;
      case 'epk-builder':
        return (
          <EPKBuilderPanel
            tracks={catalogTracks}
            epk={creatorEpk}
            setEpk={setCreatorEpk}
            sessionUser={activeUser}
            setActiveTab={setActiveTab}
            activeArtist={activeArtist}
            onSelectArtist={handleSwitchArtist}
            addToast={addToast}
          />
        );
      case 'app-marketplace':
        return <AppMarketplacePanel sessionUser={activeUser || sessionUser} onUpdateUser={onUpdateUser} setActiveTab={setActiveTab} onOpenWizard={() => setWizardOpen(true)} wizardAnswers={wizardAnswers} onOpenAppModal={(url, title) => setActiveModalApp({ url, title })} />;
      case 'corporate-ads':
        return <CorporateAdsPanel sessionUser={sessionUser} setActiveTab={setActiveTab} />;
      case 'media':
      case 'media-house':
      case 'broadcast':
      case 'syndication':
        return <MediaHousePanel sessionUser={sessionUser} setActiveTab={setActiveTab} />;
      case 'affiliates':
        return <AffiliateAdminPanel sessionUser={sessionUser} setActiveTab={setActiveTab} />;
      case 'affiliate-personas':
        return <AffiliateAdminPanel sessionUser={sessionUser} setActiveTab={setActiveTab} initialSubTab="network" />;
      case 'communications':
      case 'communications-vault':
      case 'audit-vault':
        return (
          <CommunicationsVaultPanel
            currentUser={sessionUser}
          />
        );
      case 'inbox':
        return <InboxView sessionUser={sessionUser} />;
      case 'support':
        return (
          <SupportTicketsPanel 
            sessionUser={sessionUser} 
            catalogTracks={catalogTracks} 
            onUpdateCredits={(newTotal) => setUserCredits(newTotal)}
            embeddedInDashboard={true}
          />
        );
      case 'backend-admin':
      case 'wall-of-fame-admin':
      case 'wall-of-fame':
        return <BackendAdminBridge />;
      default:
        return <div>Tab not found</div>;
    }
  };

  const getCategorizedMenu = () => {
    const role = activeUser?.role || 'creator';
    
    const allItems = {
      podcasts: {
        id: 'podcasts',
        label: 'Podcasts & Shows Hub',
        icon: RiMicFill,
        title: 'Podcasts & Shows Hub',
        desc: 'Stream original shows, browse episode chapters & transcripts, tip hosts, and inspect Podcaster EPKs',
        category: 'Podcasts & Shows'
      },
      'podcaster-studio': {
        id: 'podcaster-studio',
        label: 'Podcaster Studio & EPK',
        icon: RiMicFill,
        title: 'Podcaster Studio & EPK',
        desc: 'Full backend for podcasters: episode publishing, -16 LUFS mastering, Podcaster EPK builder, Corporate Ad Services & guest CRM',
        category: 'Podcasts & Shows'
      },
      'podcaster-episodes': {
        id: 'podcaster-episodes',
        label: 'Episode Publisher & LUFS',
        icon: RiEqualizerFill,
        title: 'Episode Publisher & -16 LUFS Mastering',
        desc: 'Upload podcast episodes, normalize to -16 LUFS, and edit chapters & transcripts',
        category: 'Podcasts & Shows'
      },
      'podcaster-epk': {
        id: 'podcaster-epk',
        label: 'Podcaster EPK Builder',
        icon: RiGlobalFill,
        title: 'Podcaster EPK & Media Kit Builder',
        desc: 'Configure your public Podcaster EPK, audience demographics, and press kit',
        category: 'Podcasts & Shows'
      },
      'podcaster-monetization': {
        id: 'podcaster-monetization',
        label: 'Podcast Ad Rates & Splits',
        icon: RiCoinsFill,
        title: 'Podcast Ad Rates & Co-Host Splits',
        desc: 'Localized Corporate Ad Services sponsorship rates and automated co-host split cascades',
        category: 'Podcasts & Shows'
      },
      'podcaster-guests': {
        id: 'podcaster-guests',
        label: 'Guest Booking CRM',
        icon: RiTeamFill,
        title: 'Guest Booking & Release CRM',
        desc: 'Manage incoming guest pitches and signed audio/video broadcast waivers',
        category: 'Podcasts & Shows'
      },
  home: { id: 'home', label: role === 'consumer' ? 'For You & Mixes' : 'Overview', icon: role === 'consumer' ? RiHomeFill : RiBarChartFill, category: role === 'consumer' ? 'TuneStream Listener' : 'Dashboard' },
      catalog: { id: 'catalog', label: 'Catalogue Machine', icon: RiDatabase2Fill, category: 'Catalog & IP' },
      'epk-builder': { id: 'epk-builder', label: 'EPK Builder', icon: RiDiscFill, category: 'Catalog & IP' },
      splits: { id: 'splits', label: 'Split Cascade', icon: RiCoinsFill, category: 'Royalty Ledgers' },
      'dj-mixes': { id: 'dj-mixes', label: 'DJ Mixes & Clearance', icon: RiDiscFill, category: 'Pools & Sync' },
      'beat-marketplace': { id: 'beat-marketplace', label: 'Beat Marketplace', icon: RiMusicFill, category: 'Pools & Sync' },
      djpool: { id: 'djpool', label: 'DJ Pool MVP', icon: RiRadioFill, category: 'Pools & Sync' },
      sync: { id: 'sync', label: 'Sync Marketplace', icon: RiGlobalFill, category: 'Pools & Sync' },
      'vc-discover': { id: 'vc-discover', label: 'Discover Creators & Catalog', icon: RiSearchLine, category: 'VC Investment Suite' },
      'vc-portfolio': { id: 'vc-portfolio', label: 'Portfolio & Yield', icon: RiFundsBoxFill, category: 'VC Investment Suite' },
      'vc-sponsorship': { id: 'vc-sponsorship', label: 'Career Sponsorship', icon: RiSparklingFill, category: 'VC Investment Suite' },
      'tours-vault': { id: 'tours-vault', label: 'Tour Capital Vault', icon: RiCompass3Fill, category: 'VC Investment Suite' },
      'catalogue-acquisitions': { id: 'catalogue-acquisitions', label: 'Catalogue Acquisitions', icon: RiCoinsFill, category: 'Label Administration' },
      'media-house': {
        id: 'media-house',
        label: 'Broadcast Operations',
        icon: RiBroadcastFill,
        title: 'Media House Playout & Syndication',
        desc: 'Television & radio rotation playout routing, commercial ad traffic, and automated PRO cue sheets',
        category: 'Media & Broadcast'
      },
      'label-team': { id: 'label-team', label: 'Roster & Team Seats', icon: RiTeamFill, category: 'Label Administration' },
      escrow: { id: 'escrow', label: 'MyContracts', icon: RiFileTextFill, category: 'Royalty Ledgers' },
      profile: { id: 'profile', label: 'Profile Settings', icon: RiSettings3Fill, category: 'Account' },
      support: { id: 'support', label: 'Support & AI Claims', icon: RiCustomerService2Fill, category: 'Account' },
      // Native-app user controls (full editing parity with the apps)
      library: { id: 'library', label: role === 'consumer' ? 'My Library & Crates' : 'My Library', icon: RiMusicFill, category: role === 'consumer' ? 'TuneStream Listener' : 'tunestream' },
      tips: { id: 'tips', label: role === 'consumer' ? 'Tips & Artist Support' : 'Tips & Purchases', icon: RiCoinsFill, category: role === 'consumer' ? 'TuneStream Listener' : 'tunestream' },
      'stream-controls': { id: 'stream-controls', label: role === 'consumer' ? '24-Bit Studio EQ & DAC' : 'Player & Devices', icon: RiEqualizerFill, category: role === 'consumer' ? 'TuneStream Listener' : 'tunestream' },
      'listener-apps': { id: 'listener-apps', label: 'Listener Apps Suite', icon: RiApps2Fill, category: 'Listener Apps & Sync' },
      'device-sync': { id: 'device-sync', label: 'Mobile & Offline Cache', icon: RiSmartphoneFill, category: 'Listener Apps & Sync' },
      'pos-terminal': { id: 'pos-terminal', label: 'POS Terminal', icon: RiBankCardFill, category: 'Live Commerce' },
      events: { id: 'events', label: 'Events & Live Ops', icon: RiCalendarEventFill, category: 'Live Commerce' },
      'distribution-tracker': { id: 'distribution-tracker', label: 'Distribution Radar', icon: RiBarChartFill, category: 'Distribution' },
      'hosting-manager': { id: 'hosting-manager', label: 'Hosting & Domains', icon: RiGlobalFill, category: 'Infrastructure' },
      'pos-inventory': { id: 'pos-inventory', label: 'POS Inventory', icon: RiDatabase2Fill, category: 'tunepay' },
      'pos-settlement': { id: 'pos-settlement', label: 'POS Settlement', icon: RiCoinsFill, category: 'tunepay' },
      'pos-devices': { id: 'pos-devices', label: 'POS Devices', icon: RiSmartphoneFill, category: 'tunepay' },
      'publishing-election': { id: 'publishing-election', label: 'Publishing Election', icon: RiBookOpenFill, category: 'Royalty Ledgers' },
      'distribution-election': { id: 'distribution-election', label: 'Distribution Election', icon: RiGlobalFill, category: 'Royalty Ledgers' },
      'app-marketplace': { id: 'app-marketplace', label: 'App Marketplace', icon: RiApps2Fill, category: 'Apps & Marketplace' },
      'social-ai': { id: 'social-ai', label: 'Social AI Studio', icon: RiCpuFill, category: 'Creator Tools' },
      'brandkit-ai': { id: 'brandkit-ai', label: 'BrandKit AI', icon: RiPaletteLine, category: 'Creator Tools' },
      crm: { id: 'crm', label: 'Smart CRM & Reachout', icon: RiMessage2Fill, category: role === 'admin' ? 'Admin' : 'Creator Tools' },
      'backend-admin': { id: 'backend-admin', label: 'Backend Admin Console', icon: RiShieldFill, category: 'Admin' },
      'admin-team': { id: 'admin-team', label: 'Site Admin Team & Seats', icon: RiShieldCheckFill, category: 'Admin' },
      cms: { id: 'cms', label: 'CMS Layouts', icon: RiFileTextFill, category: 'Admin' },
      'domain-mappings': { id: 'domain-mappings', label: 'Domain Mappings', icon: RiGlobalFill, category: 'Admin' },
      'promoted-acts': { id: 'promoted-acts', label: 'Promoted Acts', icon: RiStarFill, category: 'Admin' },
      'corporate-ads': { id: 'corporate-ads', label: 'Corporate Ads & Rates', icon: RiMegaphoneFill, category: role === 'admin' ? 'Admin' : 'Brand Sponsorships' },
      affiliates: { id: 'affiliates', label: 'Affiliate Programme', icon: RiUserSharedFill, category: role === 'admin' ? 'Admin' : (role === 'affiliate' ? 'Affiliate Partner' : 'Creator Tools') },
      'affiliate-personas': { id: 'affiliate-personas', label: 'Persona Onboarding & Roster', icon: RiTeamFill, category: role === 'admin' ? 'Admin' : 'Affiliate Partner', desc: 'Onboard any persona under your affiliate account and edit linked persona roles & details' },
      communications: { id: 'communications', label: 'Communications Vault', icon: RiMailSendLine, category: role === 'admin' ? 'Admin' : 'Creator Tools' },
      inbox: { id: 'inbox', label: 'In-App Inbox', icon: RiMailFill, category: 'Community' },
    };

    let visibleKeys = [];
    switch (role) {
      case 'admin':
        visibleKeys = ['app-marketplace', 'home', 'social-ai', 'brandkit-ai', 'events', 'crm', 'backend-admin', 'dj-mixes', 'djpool', 'admin-team', 'media-house', 'podcaster-studio', 'podcaster-episodes', 'podcaster-epk', 'podcaster-monetization', 'podcaster-guests', 'podcasts', 'corporate-ads', 'affiliates', 'inbox', 'communications', 'cms', 'domain-mappings', 'hosting-manager', 'promoted-acts', 'catalog', 'epk-builder', 'splits', 'publishing-election', 'distribution-election', 'distribution-tracker', 'sync', 'escrow', 'library', 'tips', 'pos-inventory', 'pos-settlement', 'pos-devices', 'pos-terminal', 'profile', 'support', 'label-team', 'catalogue-acquisitions'];
        break;
      case 'affiliate':
        visibleKeys = ['app-marketplace', 'home', 'social-ai', 'brandkit-ai', 'events', 'affiliates', 'affiliate-personas', 'crm', 'catalog', 'epk-builder', 'sync', 'splits', 'dj-mixes', 'inbox', 'library', 'tips', 'profile', 'support'];
        break;
      case 'vc':
      case 'investor':
        visibleKeys = ['app-marketplace', 'home', 'events', 'vc-discover', 'tours-vault', 'vc-portfolio', 'vc-sponsorship', 'inbox', 'splits', 'crm', 'escrow', 'affiliates', 'profile', 'support'];
        break;
      case 'corporate':
        visibleKeys = ['app-marketplace', 'home', 'social-ai', 'brandkit-ai', 'events', 'corporate-ads', 'affiliates', 'inbox', 'sync', 'escrow', 'crm', 'domain-mappings', 'hosting-manager', 'profile', 'support'];
        break;
      case 'media_house':
      case 'media':
        visibleKeys = ['app-marketplace', 'home', 'social-ai', 'brandkit-ai', 'events', 'media-house', 'corporate-ads', 'affiliates', 'inbox', 'sync', 'stream-controls', 'crm', 'domain-mappings', 'hosting-manager', 'profile', 'support'];
        break;
      case 'label':
        visibleKeys = ['app-marketplace', 'home', 'social-ai', 'brandkit-ai', 'events', 'catalog', 'epk-builder', 'splits', 'publishing-election', 'distribution-election', 'distribution-tracker', 'dj-mixes', 'djpool', 'catalogue-acquisitions', 'sync', 'escrow', 'pos-inventory', 'pos-settlement', 'pos-devices', 'pos-terminal', 'crm', 'inbox', 'domain-mappings', 'hosting-manager', 'profile', 'support', 'label-team', 'affiliates'];
        break;
      case 'dj':
        visibleKeys = ['app-marketplace', 'home', 'social-ai', 'brandkit-ai', 'events', 'dj-mixes', 'beat-marketplace', 'djpool', 'epk-builder', 'splits', 'library', 'tips', 'inbox', 'stream-controls', 'crm', 'affiliates', 'profile', 'support'];
        break;
      case 'producer':
        visibleKeys = ['app-marketplace', 'home', 'social-ai', 'brandkit-ai', 'events', 'beat-marketplace', 'catalog', 'epk-builder', 'splits', 'publishing-election', 'distribution-election', 'distribution-tracker', 'sync', 'escrow', 'dj-mixes', 'library', 'tips', 'crm', 'inbox', 'domain-mappings', 'hosting-manager', 'profile', 'affiliates', 'communications', 'support'];
        break;
      case 'studio':
      case 'supervisor':
        visibleKeys = ['app-marketplace', 'home', 'social-ai', 'brandkit-ai', 'events', 'beat-marketplace', 'dj-mixes', 'sync', 'escrow', 'inbox', 'crm', 'profile', 'support', 'affiliates'];
        break;
      case 'podcaster':
        visibleKeys = ['app-marketplace', 'home', 'social-ai', 'brandkit-ai', 'events', 'podcaster-studio', 'podcaster-episodes', 'podcaster-epk', 'podcaster-monetization', 'podcaster-guests', 'podcasts', 'splits', 'corporate-ads', 'crm', 'inbox', 'domain-mappings', 'hosting-manager', 'profile', 'affiliates', 'support'];
        break;
      case 'consumer':
        visibleKeys = ['home', 'dj-mixes', 'beat-marketplace', 'podcasts', 'podcaster-studio', 'library', 'tips', 'crm', 'inbox', 'stream-controls', 'listener-apps', 'device-sync', 'profile', 'support'];
        break;
      case 'creator':
      default:
        visibleKeys = ['app-marketplace', 'home', 'social-ai', 'brandkit-ai', 'events', 'beat-marketplace', 'catalog', 'epk-builder', 'podcaster-studio', 'podcasts', 'splits', 'publishing-election', 'distribution-election', 'distribution-tracker', 'dj-mixes', 'djpool', 'sync', 'escrow', 'library', 'tips', 'pos-inventory', 'pos-settlement', 'pos-terminal', 'crm', 'inbox', 'domain-mappings', 'hosting-manager', 'profile', 'affiliates', 'communications', 'support'];
        break;
    }

    const APP_SLUGS = {
      catalog: 'catalog-porting',
      splits: 'split-cascade',
      'publishing-election': 'publishing-election',
      'distribution-election': 'distribution-election',
      djpool: 'djpool',
      sync: 'sync-marketplace',
      escrow: 'escrow-contracts',
      library: 'tunemavens-library',
      tips: 'tunemavens-tips',
      'pos-inventory': 'tunepay-inventory',
      'pos-settlement': 'tunepay-settlement',
      'pos-devices': 'tunepay-devices',
      'epk-builder': 'epk-builder',
      'social-ai': 'intermaven-social-ai',
      'brandkit-ai': 'intermaven-brandkit-ai',
      crm: 'intermaven-smart-crm',
      'domain-mappings': 'domain-mappings'
    };

    const categories = {};
    visibleKeys.forEach(k => {
      // Check if this tab is a marketplace app, and if so, only show if activated (CRM, Social AI, BrandKit AI, Corporate Ads, and core Affiliate/Partner tools are always available). Admin sees all platform apps sovereignly.
      if (role !== 'consumer' && role !== 'admin' && role !== 'affiliate' && APP_SLUGS[k] && k !== 'crm' && k !== 'social-ai' && k !== 'brandkit-ai' && k !== 'corporate-ads' && k !== 'pos-terminal' && k !== 'distribution-tracker' && k !== 'hosting-manager') {
        const activeApps = sessionUser?.apps || getStoredActivatedApps(sessionUser) || [];
        if (!activeApps.includes(APP_SLUGS[k])) {
          return;
        }
      }
      const item = allItems[k];
      if (!item) return;
      if (!categories[item.category]) {
        categories[item.category] = [];
      }
      categories[item.category].push(item);
    });

    return categories;
  };

  if (activeUser?.role === 'consumer') {
    const listenerCategories = {
      'Discover & Stream': [
        { id: 'home', label: 'For You & Mixes', icon: RiHomeFill, color: '#00f2fe' },
        { id: 'dj-mixes', label: 'DJ Mixes & Clearances', icon: RiDiscFill, color: '#22d3ee', badge: 'SETS' },
        { id: 'beat-marketplace', label: 'Beat Marketplace', icon: RiMusicFill, color: '#ec4899', badge: 'BEATS' },
        { id: 'explore', label: 'Explore & Stream', icon: RiCompass3Fill, color: '#00f2fe' },
        { id: 'podcasts', label: 'Podcasts & Shows', icon: RiMicFill, color: '#10b981', badge: 'PODCASTS' },
        { id: 'radio', label: 'Live 24-Bit Radio', icon: RiRadioFill, color: '#a855f7' },
      ],
      'My Collection': [
        { id: 'library', label: 'My Playlist Crates', icon: RiMusicFill, color: '#a855f7', badge: 'CRATES' },
        { id: 'concerts', label: 'Live Shows & Passes', icon: RiTicket2Fill, color: '#f59e0b', badge: 'TICKETS' },
      ],
      'Sound & Devices': [
        { id: 'stream-controls', label: 'Lossless Sound & EQ', icon: RiEqualizerFill, color: '#10b981', badge: '24-BIT' },
        { id: 'device-sync', label: 'Mobile & Offline Sync', icon: RiSmartphoneFill, color: '#a855f7', badge: '8GB SYNC' },
      ],
      'Superfan Wallet': [
        { id: 'tips', label: 'Creator Tipping', icon: RiCoinsFill, color: '#00f2fe', badge: 'TIPS' },
      ],
      'Listener Apps & Support': [
        { id: 'listener-apps', label: 'Listener Apps Suite', icon: RiApps2Fill, color: '#00f2fe', badge: 'APPS' },
        { id: 'crm', label: 'Smart CRM & Reachout', icon: RiMessage2Fill, color: '#22d3ee', badge: 'CRM' },
        { id: 'support', label: 'Listener Support Desk', icon: RiCustomerService2Fill },
        { id: 'profile', label: 'Taste & Audio Preferences', icon: RiSettings3Fill },
      ]
    };

    const listenerTabTitles = {
      home: 'For You & Personalized Mixes',
      'dj-mixes': 'DJ Mixes & Sovereign Clearance Sets',
      'beat-marketplace': 'Producer Beat Marketplace & Stem Store',

      explore: 'Explore & Lossless Stream',
      podcasts: 'Podcasts & Original Shows Hub',
      'podcaster-studio': 'Podcaster Studio, Show Host EPK & Ad Rates',
      radio: 'Live 24-Bit Radio Node',
      library: 'My Playlist Crates & Offline Vault',
      concerts: 'Live Shows & VIP Tour Passes',
      'stream-controls': '24-Bit / 96kHz Studio EQ & DAC',
      'device-sync': 'Mobile & 8GB Offline Crate Sync',
      tips: 'Direct Artist Tipping & Superfan Wallet',
      'listener-apps': 'TuneStream Listener Apps Suite',
      support: 'Listener Support & Community',
      profile: 'Listener Taste DNA & Preferences',
      settings: 'Listener Taste DNA & Preferences'
    };

    return (
      <div className="dashboard-container" data-testid="tunestream-dedicated-listener-backend">
        {isMobileExpanded && (
          <div 
            className="dashboard-sidebar-backdrop" 
            onClick={() => setCollapsed(true)} 
            aria-label="Close Sidecar Menu"
          />
        )}
        <aside 
          className={`dashboard-sidebar ${isIconMenu ? 'collapsed' : ''} ${isMobileExpanded ? 'mobile-expanded' : ''}`} 
          data-tour="consumer-sidebar" 
          style={{ borderRight: '1px solid rgba(0, 242, 254, 0.14)', background: '#070b16' }}
        >
          <div 
            className="dashboard-sidebar-scroll" 
            data-testid="dashboard-sidebar-scroll" 
            data-tour="sidebar-scroll"
            onScroll={() => setHoveredNavItem(null)}
          >
            <div className="dashboard-sidebar-header" style={{ flexDirection: 'column', gap: '6px', alignItems: 'center', paddingBottom: '12px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              <Link 
                to="/native-apps/tunestream" 
                title={!isIconMenu ? "Back to TuneStream Player" : undefined}
                onMouseEnter={(e) => handleNavItemMouseEnter('consumer-logo', { label: 'TuneStream', category: 'TuneStream', desc: 'Back to TuneStream Lossless Player' }, e)}
                onMouseLeave={handleNavItemMouseLeave}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textDecoration: 'none', gap: '3px' }}
              >
                <img src={ROLE_LOGOS['consumer'] || "/assets/tunestream-logo.png"} alt="TuneStream Logo" style={{ height: isIconMenu ? '26px' : '32px', width: 'auto', display: 'block' }} onError={e => { e.currentTarget.src = '/tunemavens-logo-white.png'; }} />
                {!isIconMenu && (
                  <span data-no-i18n="true" style={{ fontSize: '10px', color: '#00f2fe', letterSpacing: '0.4px', fontWeight: 700, textTransform: 'lowercase' }}>
                    a tunemavens utility
                  </span>
                )}
              </Link>
              {!isIconMenu && (
                <div style={{ marginTop: '6px', width: '100%', padding: '7px 10px', borderRadius: '3px', background: 'rgba(0, 242, 254, 0.08)', border: '1px solid rgba(0, 242, 254, 0.25)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <RiHeadphoneFill size={15} color="#00f2fe" />
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ fontSize: '11px', fontWeight: 800, color: '#fff' }}>Listener Backend</div>
                    <div style={{ fontSize: '9.5px', color: '#00f2fe', fontWeight: 700 }}>24-Bit / 96kHz Lossless</div>
                  </div>
                </div>
              )}
              <button
                type="button"
                onClick={() => handleExitListenerMode()}
                className="dashboard-nav-item"
                onMouseEnter={(e) => handleNavItemMouseEnter('exit-listener', { label: isAdminUser ? "Exit to Admin Console" : "Exit to TuneMavens Console", category: 'Workspace', desc: 'Exit listener mode and return to main TuneMavens workspace' }, e)}
                onMouseLeave={handleNavItemMouseLeave}
                style={{
                  marginTop: '8px',
                  width: '100%',
                  background: 'rgba(14, 165, 233, 0.12)',
                  border: '1px solid rgba(14, 165, 233, 0.35)',
                  color: '#38bdf8',
                  fontWeight: 800,
                  fontSize: '11px',
                  justifyContent: 'center',
                  padding: '8px 10px',
                  borderRadius: '3px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
                title={!isIconMenu ? "Exit listener mode and return to main TuneMavens workspace" : undefined}
                data-testid="consumer-sidebar-exit-btn"
              >
                <RiArrowLeftLine size={14} />
                {!isIconMenu && (isAdminUser ? "Exit to Admin Console" : "Exit to TuneMavens Console")}
              </button>
            </div>

            <button
              onClick={() => {
                setCollapsed(!collapsed);
                setHoveredNavItem(null);
              }}
              className="dashboard-nav-item collapse-toggle-btn"
              onMouseEnter={(e) => handleNavItemMouseEnter('collapse-toggle', { label: isIconMenu ? "Expand Sidecar" : "Switch to Icon Menu", category: 'Navigation', desc: 'Toggle sidecar layout between icon menu and full labels' }, e)}
              onMouseLeave={handleNavItemMouseLeave}
              style={{ border: 'none', background: 'transparent', padding: '6px', justifyContent: 'center', width: '100%', margin: '8px 0', color: '#94a3b8' }}
              title={!isIconMenu ? "Collapse Sidebar" : undefined}
            >
              {isIconMenu ? <RiArrowRightSFill size={16} /> : <RiArrowLeftSFill size={16} />}
            </button>

            {Object.entries(listenerCategories).map(([category, items]) => (
              <div key={category} className="sidebar-category-group" data-tour="sidebar-nav" style={{ marginBottom: '12px' }}>
                {!isIconMenu && (
                  <div style={{ fontSize: '10px', color: '#64748b', fontWeight: 800, letterSpacing: '0.8px', textTransform: 'uppercase', padding: '6px 14px 4px' }}>
                    {category}
                  </div>
                )}
                <ul className="dashboard-nav-list" style={{ gap: '4px' }}>
                  {items.map(item => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveTab(item.id);
                            setHoveredNavItem(null);
                            if (isTabletOrMobile) setCollapsed(true);
                          }}
                          data-tour={`nav-${item.id}`}
                          data-tab={item.id}
                          className={`dashboard-nav-item ${isActive ? 'active' : ''}`}
                          onMouseEnter={(e) => handleNavItemMouseEnter(item.id, { label: item.label, category: category, desc: listenerTabTitles[item.id] || `Manage ${item.label.toLowerCase()}` }, e)}
                          onMouseLeave={handleNavItemMouseLeave}
                          style={{ display: 'flex', flexDirection: isIconMenu ? 'column' : 'row', alignItems: 'center', justifyContent: isIconMenu ? 'center' : 'space-between', width: '100%', gap: isIconMenu ? '4px' : undefined }}
                          title={!isIconMenu ? item.label : undefined}
                        >
                          <span style={{ display: 'flex', flexDirection: isIconMenu ? 'column' : 'row', alignItems: 'center', gap: isIconMenu ? '4px' : '10px' }}>
                            <Icon size={16} style={{ color: isActive ? '#00f2fe' : (item.color || '#94a3b8') }} />
                            <span className="nav-item-text">{item.label}</span>
                          </span>
                          {!isIconMenu && item.badge && (
                            <span style={{ fontSize: '8.5px', fontWeight: 800, padding: '2px 5px', borderRadius: '3px', background: 'rgba(0,242,254,0.12)', color: item.color || '#00f2fe' }}>
                              {item.badge}
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}

            <ul className="dashboard-nav-list" style={{ marginTop: '8px', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '8px' }}>
              <li>
                <button
                  type="button"
                  onClick={() => handleExitListenerMode()}
                  className="dashboard-nav-item"
                  onMouseEnter={(e) => handleNavItemMouseEnter('admin-return', { label: isAdminUser ? "TuneMavens Admin Studio" : "TuneMavens Creator Studio", category: 'Workspace', desc: 'Open master management console' }, e)}
                  onMouseLeave={handleNavItemMouseLeave}
                  style={{ width: '100%', border: 'none', background: 'transparent', textAlign: isIconMenu ? 'center' : 'left', color: '#0ea5e9', fontWeight: 700, display: 'flex', flexDirection: isIconMenu ? 'column' : 'row', alignItems: 'center', justifyContent: isIconMenu ? 'center' : 'flex-start', gap: isIconMenu ? '4px' : '8px', cursor: 'pointer' }}
                  data-testid="consumer-sidebar-nav-exit-btn"
                  title={!isIconMenu ? (isAdminUser ? "TuneMavens Admin Studio" : "TuneMavens Creator Studio") : undefined}
                >
                  <RiShieldFill size={16} />
                  <span className="nav-item-text">{isAdminUser ? (isIconMenu ? "Admin Studio" : "TuneMavens Admin Studio") : (isIconMenu ? "Creator Studio" : "TuneMavens Creator Studio")}</span>
                </button>
              </li>
              <li>
                <Link
                  to="/native-apps/tunestream"
                  className="dashboard-nav-item"
                  onMouseEnter={(e) => handleNavItemMouseEnter('back-player', { label: "Back to TuneStream Player", category: 'TuneStream', desc: 'Return to listener audio stream' }, e)}
                  onMouseLeave={handleNavItemMouseLeave}
                  style={{ textDecoration: 'none', color: '#00f2fe', fontWeight: 700, display: 'flex', flexDirection: isIconMenu ? 'column' : 'row', alignItems: 'center', justifyContent: isIconMenu ? 'center' : 'flex-start', gap: isIconMenu ? '4px' : '8px' }}
                  title={!isIconMenu ? "Back to TuneStream Player" : undefined}
                >
                  <RiArrowLeftFill size={16} />
                  <span className="nav-item-text">{isIconMenu ? "Web Player" : "Back to TuneStream Player"}</span>
                </Link>
              </li>
            </ul>
          </div>

          <div className="dashboard-sidebar-footer" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            <div 
              className="dashboard-profile-card"
              onMouseEnter={(e) => handleNavItemMouseEnter('listener-profile', { label: activeUser?.name || 'TuneStream Listener', category: 'Account', desc: 'Hi-Fi Audiophile • 24-Bit / 96kHz Lossless' }, e)}
              onMouseLeave={handleNavItemMouseLeave}
            >
              <div className="dashboard-avatar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0, 242, 254, 0.15)', color: '#00f2fe', fontWeight: 'bold', fontSize: '14px', flexShrink: 0 }}>
                {(activeUser?.name || 'L').charAt(0).toUpperCase()}
              </div>
              {!isIconMenu && (
                <div className="dashboard-profile-info">
                  <h5 style={{ color: '#fff', margin: 0 }}>{activeUser?.name || 'TuneStream Listener'}</h5>
                  <span style={{ fontSize: '10px', color: '#00f2fe', fontWeight: 700, display: 'inline-block', marginTop: '2px' }}>
                    🎧 Hi-Fi Audiophile
                  </span>
                </div>
              )}
            </div>
            <button
              onClick={() => {
                try {
                  localStorage.removeItem('tunemavens_token');
                  localStorage.removeItem('auth_token');
                  localStorage.removeItem('tunemavens_user');
                  localStorage.removeItem('tunemavens_saved_user');
                  localStorage.removeItem('tunemavens_active_persona');
                  sessionStorage.removeItem('tunemavens_session');
                  sessionStorage.removeItem('tunestream_active_backend');
                  sessionStorage.removeItem('preferred_dashboard_tab');
                  sessionStorage.removeItem('signup_roles');
                } catch (_) {}
                if (typeof onLogout === "function") {
                  onLogout();
                } else {
                  window.location.hash = "/login";
                  window.location.reload();
                }
              }}
              className="dashboard-nav-item"
              onMouseEnter={(e) => handleNavItemMouseEnter('logout', { label: 'Log Out', category: 'Account', desc: 'Securely sign out of your TuneStream session' }, e)}
              onMouseLeave={handleNavItemMouseLeave}
              style={{ width: '100%', border: 'none', background: 'rgba(239, 68, 68, 0.08)', color: '#ef4444', display: 'flex', flexDirection: isIconMenu ? 'column' : 'row', alignItems: 'center', justifyContent: 'center', gap: isIconMenu ? '4px' : '8px', marginTop: '8px', padding: isIconMenu ? '8px 4px' : '10px 14px', cursor: 'pointer' }}
              data-testid="consumer-logout-btn"
              title={!isIconMenu ? "Log Out" : undefined}
            >
              <RiCloseFill size={14} />
              <span className="nav-item-text">Log Out</span>
            </button>
          </div>
        </aside>

        <main className="dashboard-main-content">
          <header className="dashboard-topbar" style={{ borderBottom: '1px solid rgba(0, 242, 254, 0.12)', background: '#0b0f1e' }}>
            {/* Row 1: Admin Console and Account Type */}
            <div className="dashboard-topbar-row-header">
              <div className="dashboard-topbar-left" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <button
                  type="button"
                  className="topbar-sidecar-toggle-btn"
                  onClick={() => setCollapsed(!collapsed)}
                  title={isIconMenu ? "Expand Sidecar" : "Switch Sidecar to Icon Menu"}
                  aria-label="Toggle Sidecar Menu"
                  data-testid="consumer-topbar-sidecar-toggle-btn"
                >
                  {isIconMenu ? <RiMenuUnfoldLine size={18} /> : <RiMenuFoldLine size={18} />}
                </button>
                <img 
                  src="/favicon.png" 
                  alt="TuneStream" 
                  className="topbar-brand-icon" 
                  style={{ height: '22px', width: '22px', objectFit: 'contain' }} 
                />
                <div className="dashboard-topbar-title" style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '10px', color: '#00f2fe', fontWeight: 800, letterSpacing: '1px', textTransform: 'uppercase' }}>TuneStream Personal Audio Engine</span>
                  <h1 style={{ fontSize: '15px', fontWeight: 800, color: '#fff', margin: '2px 0 0' }}>
                    {listenerTabTitles[activeTab] || 'TuneStream Listener Hub'}
                  </h1>
                </div>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 10px', borderRadius: '3px', background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.3)', color: '#10b981', fontSize: '11px', fontWeight: 700 }}>
                  ● Lossless Edge Active
                </span>
              </div>

              <div className="dashboard-topbar-account-type-badge topbar-simulation-badge">
                <span className="topbar-simulation-dot" style={{ background: '#00f2fe' }} />
                <span className="topbar-simulation-text">Account: <strong style={{ color: '#00f2fe' }}>Verified Listener</strong></span>
              </div>
            </div>

            {/* Row 2: Menu items & action icons toolbar */}
            <div className="dashboard-topbar-menu-items-row dashboard-topbar-actions">
              <button
                type="button"
                onClick={() => handleExitListenerMode()}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: '#0ea5e9',
                  color: '#ffffff',
                  border: 'none',
                  padding: '6px 14px',
                  borderRadius: '3px',
                  fontSize: '12px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  boxShadow: '0 2px 8px rgba(14,165,233,0.35)'
                }}
                title="Exit listener mode and return directly to the TuneMavens Console"
                data-testid="consumer-exit-to-tunemavens-btn"
              >
                <RiArrowLeftLine size={14} />
                <span>{isAdminUser ? 'Return to Admin Console' : 'Return to TuneMavens Console'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleOpenCreditReload('Top-Up Non-Expiring Listener TM Credits')}
                data-tour="consumer-credits"
                data-testid="consumer-credits-btn"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(0, 242, 254, 0.12)', border: '1px solid rgba(0, 242, 254, 0.35)', color: '#00f2fe', padding: '6px 12px', borderRadius: '3px', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
              >
                <RiCoinsFill size={15} />
                <span>{(userCredits ?? 600).toLocaleString()} TM Credits</span>
                <span style={{ background: '#00f2fe', color: '#060813', padding: '1px 6px', borderRadius: '3px', fontSize: '10px', fontWeight: 900 }}>+ Top Up</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('listener-apps')}
                data-tour="consumer-apps-btn"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(168, 85, 247, 0.12)', border: '1px solid rgba(168, 85, 247, 0.35)', color: '#c084fc', padding: '6px 12px', borderRadius: '3px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
              >
                <RiApps2Fill size={14} />
                <span>Listener Apps</span>
              </button>

              <Link
                to="/native-apps/tunestream"
                className="topbar-back-to-site"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '3px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)', color: '#fff', fontSize: '12px', fontWeight: 700, textDecoration: 'none' }}
              >
                <RiPlayFill size={14} color="#00f2fe" />
                <span>Web Player</span>
              </Link>

              <button
                type="button"
                onClick={() => setTourOpen(true)}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(0, 242, 254, 0.12)', border: '1px solid rgba(0, 242, 254, 0.35)', color: '#00f2fe', padding: '6px 12px', borderRadius: '3px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
                title="Take an interactive guided tour of the TuneStream Listener Hub"
                data-testid="consumer-take-tour-btn"
                data-tour="consumer-tour-btn"
              >
                <RiCompass3Fill size={14} color="#00f2fe" />
                <span>Take Tour</span>
              </button>
            </div>

            {/* Row 3: Admin / Persona dropdown */}
            <div className="dashboard-topbar-account-row" ref={consumerPersonaRef}>
              <div style={{ position: 'relative', width: '100%' }}>
                <button
                  type="button"
                  onClick={() => setConsumerPersonaDropdownOpen(!consumerPersonaDropdownOpen)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    background: 'rgba(255, 255, 255, 0.04)',
                    border: '1px solid rgba(34, 211, 238, 0.25)',
                    color: '#f8fafc',
                    padding: '8px 12px',
                    borderRadius: '3px',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                  data-testid="consumer-persona-switcher-btn"
                  title="Switch to another persona view"
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <RiShieldFill size={14} style={{ color: '#0ea5e9' }} />
                    <span>Switch Ecosystem Persona</span>
                  </span>
                  <RiArrowDownSFill size={14} />
                </button>

                {consumerPersonaDropdownOpen && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 'calc(100% + 8px)',
                      left: 0,
                      right: 0,
                      zIndex: 1000,
                      background: '#0d1322',
                      border: '1px solid rgba(255,255,255,0.12)',
                      borderRadius: '3px',
                      padding: '12px',
                      width: '100%',
                      boxSizing: 'border-box',
                      boxShadow: '0 12px 36px rgba(0,0,0,0.6)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px', paddingBottom: '6px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                      <span style={{ fontSize: '11px', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        Switch Ecosystem Persona
                      </span>
                      <button
                        type="button"
                        onClick={() => handleExitListenerMode('admin')}
                        style={{ background: 'transparent', border: 'none', color: '#0ea5e9', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}
                      >
                        Reset to Admin
                      </button>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '6px' }}>
                      {PERSONA_ROLES.map((roleItem) => {
                        const isActive = roleItem.id === 'consumer';
                        const RoleIcon = roleItem.icon;
                        return (
                          <button
                            key={roleItem.id}
                            type="button"
                            onClick={() => {
                              setConsumerPersonaDropdownOpen(false);
                              handleExitListenerMode(roleItem.id);
                            }}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px',
                              padding: '7px 8px',
                              background: isActive ? 'rgba(0, 242, 254, 0.12)' : 'rgba(255, 255, 255, 0.03)',
                              border: isActive ? '1px solid #00f2fe' : '1px solid rgba(255, 255, 255, 0.06)',
                              borderRadius: '3px',
                              color: '#fff',
                              fontSize: '11px',
                              fontWeight: 600,
                              textAlign: 'left',
                              cursor: 'pointer'
                            }}
                          >
                            <RoleIcon size={14} style={{ color: roleItem.color, flexShrink: 0 }} />
                            <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {roleItem.shortLabel}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </header>

          <div className="dashboard-main-scroll" data-testid="dashboard-main-scroll" data-tour="main-content" style={activeTab === 'events' ? { padding: 0 } : undefined}>
            {activeTab !== 'events' && (
              <OnboardingChecklistCard
                persona="consumer"
                setActiveTab={setActiveTab}
                user={activeUser || sessionUser}
              />
            )}
            <PanelErrorBoundary key={activeTab} appName={activeTab} onResetHome={() => setActiveTab('home')}>
              {renderActivePanel()}
            </PanelErrorBoundary>
          </div>

          <div className="dashboard-copyright-strip" style={{ borderTop: '1px solid rgba(0,242,254,0.1)' }}>
            <span>© {new Date().getFullYear()} TuneStream • A TuneMavens Utility</span>
            <span className="dashboard-copyright-divider">·</span>
            <span>24-Bit / 96kHz Lossless Audio Network • 100% Non-Expiring TM Credits • Zero Monthly Subscriptions</span>
          </div>
        </main>

        <GlobalAudioPlayer
          globalTrack={globalTrack}
          setGlobalTrack={setGlobalTrack}
          globalPlaying={globalPlaying}
          setGlobalPlaying={setGlobalPlaying}
          globalProgress={globalProgress}
          setGlobalProgress={setGlobalProgress}
          isUndocked={isUndocked}
          setIsUndocked={setIsUndocked}
          playerPos={playerPos}
          setPlayerPos={setPlayerPos}
          catalogTracks={catalogTracks}
          playlistQueue={playlistQueue}
          setPlaylistQueue={setPlaylistQueue}
          userCredits={userCredits}
          setUserCredits={setUserCredits}
        />

        <CreditReloadModal
          isOpen={showCreditReloadModal}
          onClose={() => setShowCreditReloadModal(false)}
          reason={creditReloadReason}
          suggestedPackageId={creditReloadSuggestedPkg}
          sessionUser={activeUser}
          onUpdateUser={onUpdateUser}
          onSuccess={(result) => {
            const newBal = typeof result === 'number' ? result : (result?.balance ?? ((activeUser?.credits || 0) + (result?.creditsAdded || 0)));
            setUserCredits(newBal);
          }}
        />

        <DashboardTourModal
          isOpen={tourOpen}
          onClose={() => setTourOpen(false)}
          currentRole="consumer"
          setActiveTab={setActiveTab}
          onReturnToMain={handleExitListenerMode}
        />
        {renderHoverTooltip()}
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      {isMobileExpanded && (
        <div 
          className="dashboard-sidebar-backdrop" 
          onClick={() => setCollapsed(true)} 
          aria-label="Close Sidecar Menu"
        />
      )}
      {/* Sidebar Navigation */}
      <aside 
        className={`dashboard-sidebar ${isIconMenu ? 'collapsed' : ''} ${isMobileExpanded ? 'mobile-expanded' : ''}`} 
        data-tour="sidebar"
        style={{ height: '100vh', position: 'sticky', top: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
      >
        <div 
          className="dashboard-sidebar-header" 
          style={{ flexShrink: 0, flexDirection: isIconMenu ? 'column' : 'row', gap: '10px', alignItems: 'center' }}
        >
          <Link 
            to={activeUser?.role === 'consumer' ? "/native-apps/tunestream" : "/"} 
            title={!isIconMenu ? (activeUser?.role === 'consumer' ? "TuneStream - a tunemavens utility" : "Back to TuneMavens public site") : undefined} 
            data-testid="sidebar-logo-link" 
            onMouseEnter={(e) => handleNavItemMouseEnter('sidebar-logo', { label: activeUser?.role === 'consumer' ? "TuneStream" : "TuneMavens", category: 'Navigation', desc: 'Return to portal overview' }, e)}
            onMouseLeave={handleNavItemMouseLeave}
            style={{ display: 'flex', justifyContent: 'center', width: '100%', textDecoration: 'none' }}
          >
            {isIconMenu ? (
              <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'flex-end', lineHeight: 1 }}>
                <img src="/favicon.png" alt="TuneMavens Icon" style={{ height: '32px', width: 'auto', display: 'block' }} />
                <BetaBadge fontSize="8px" letterSpacing="0.8px" marginTop="-2px" />
              </div>
            ) : (
              <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'flex-end', lineHeight: 1 }}>
                <img src="/tunemavens-logo-white.png" alt="TuneMavens Logo" style={{ height: '36px', width: 'auto', display: 'block', margin: '0 auto' }} />
                <BetaBadge fontSize="10px" letterSpacing="1.2px" marginTop="-3px" />
              </div>
            )}
          </Link>
        </div>

        <button 
          onClick={() => {
            setCollapsed(!collapsed);
            setHoveredNavItem(null);
          }} 
          onMouseEnter={(e) => handleNavItemMouseEnter('collapse-toggle', { label: isIconMenu ? "Expand Sidecar" : "Switch to Icon Menu", category: 'Navigation', desc: 'Toggle sidecar layout between icon menu and full labels' }, e)}
          onMouseLeave={handleNavItemMouseLeave}
          className="dashboard-nav-item collapse-toggle-btn"
          style={{ flexShrink: 0, border: 'none', background: 'transparent', padding: '6px', justifyContent: 'center', width: '100%', marginBottom: '8px', color: '#94a3b8' }}
          title={!isIconMenu ? "Collapse Sidebar" : undefined}
        >
          {isIconMenu ? <RiArrowRightSFill size={16} /> : <RiArrowLeftSFill size={16} />}
        </button>

        <nav
          className="dashboard-sidebar-scroll dashboard-sidebar-nav"
          data-testid="dashboard-sidebar-scroll"
          data-tour="sidebar-scroll"
          onScroll={() => setHoveredNavItem(null)}
          style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}
        >
          {isAdminMode ? (
            <div className="sidebar-category-group" style={{ marginBottom: '8px' }}>
              {!isIconMenu && (
                <div
                  style={{
                    padding: '6px 12px 8px',
                    fontSize: '10px',
                    color: '#10b981',
                    fontWeight: 700,
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                  }}
                >
                  ADMIN &amp; CMS CONSOLE
                </div>
              )}
              <ul className="dashboard-nav-list" style={{ gap: '3px' }}>
                {[
                  { id: 'users', label: 'Users', icon: Users, desc: 'Manage users, roles, credits & suspensions' },
                  { id: 'analytics', label: 'Analytics', icon: BarChart2, desc: 'Platform signups, revenue & usage analytics' },
                  { id: 'cms', label: 'CMS Manager', icon: FileText, desc: 'Mother-CMS portal & region content control center' },
                  { id: 'seo', label: 'SEO Manager', icon: TrendingUp, desc: 'Global meta, per-route overrides, JSON-LD, pixels, sitemap & audit' },
                  { id: 'sentinel', label: 'Sentinel QA', icon: Activity, desc: 'Live ASGI & cross-platform QA diagnostics' },
                  { id: 'bugs', label: 'Bug Reports', icon: AlertTriangle, desc: 'User bug reports, Maven auto-triage & resolution desk' },
                  { id: 'careers', label: 'Careers & Hiring', icon: Briefcase, desc: 'Applicant tracking, resume parsing & open positions' },
                  { id: 'audit', label: 'Audit Log', icon: Shield, desc: 'Immutable admin action history' },
                  { id: 'settings', label: 'Settings', icon: SettingsIcon, desc: 'Global platform settings & maintenance controls' },
                ].map(({ id, label, icon: Icon, desc }) => (
                  <li key={id}>
                    <button
                      type="button"
                      data-testid={`admin-tab-${id}`}
                      onClick={() => {
                        setAdminSubTab(id);
                        setActiveTab(id === 'cms' ? 'cms' : id === 'seo' ? 'seo' : id === 'careers' ? 'careers' : 'admin');
                        setHoveredNavItem(null);
                        if (isTabletOrMobile) setCollapsed(true);
                        if (location.search && location.search.includes('tab=')) {
                          navigate('/dashboard', { replace: true });
                        }
                      }}
                      onMouseEnter={(e) => handleNavItemMouseEnter(`admin-${id}`, { label, category: 'ADMIN & CMS', desc }, e)}
                      onMouseLeave={handleNavItemMouseLeave}
                      className={`dashboard-nav-item ${adminSubTab === id ? 'active' : ''}`}
                      title={!isIconMenu ? label : undefined}
                      style={{ display: 'flex', flexDirection: isIconMenu ? 'column' : 'row', alignItems: 'center', justifyContent: isIconMenu ? 'center' : 'flex-start', gap: isIconMenu ? '4px' : '10px', fontSize: '12px' }}
                    >
                      <Icon size={16} />
                      <span className="nav-item-text">{label}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
          <>
          {Object.entries(getCategorizedMenu()).map(([category, items], catIdx) => {
            const defaultOpen = catIdx === 0;
            const isCatOpen = openCategories[category] !== undefined ? openCategories[category] : defaultOpen;
            return (
              <div key={category} className="sidebar-category-group" data-tour="sidebar-nav" style={{ marginBottom: '8px' }}>
                {!isIconMenu && (
                  <button
                    type="button"
                    className="sidebar-cat-toggle"
                    onClick={() => toggleCategory(category, defaultOpen)}
                    style={{
                      width: '100%',
                      padding: '6px 12px 4px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      background: 'transparent',
                      border: 'none',
                      fontSize: '10px',
                      color: '#64748b',
                      fontWeight: 700,
                      letterSpacing: '0.06em',
                      textTransform: 'uppercase',
                      cursor: 'pointer',
                    }}
                  >
                    <span>{category}</span>
                    {isCatOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                  </button>
                )}
                {(isIconMenu || isCatOpen) && (
                  <ul className="dashboard-nav-list" style={{ gap: '3px' }}>
                    {items.map(item => {
                      const Icon = item.icon;
                      return (
                        <li key={item.id}>
                          <button 
                            data-tour={`nav-${item.id}`}
                            data-tab={item.id}
                            onClick={() => {
                              if (['catalog', 'epk-builder'].includes(item.id)) {
                                setCollapsed(true);
                              }
                              if (item.id === 'cms') setAdminSubTab('cms');
                              if (item.id === 'seo') setAdminSubTab('seo');
                              if (item.id === 'careers') setAdminSubTab('careers');
                              setActiveTab(item.id);
                              setHoveredNavItem(null);
                              if (isTabletOrMobile) setCollapsed(true);
                              if (location.search && location.search.includes('tab=')) {
                                navigate('/dashboard', { replace: true });
                              }
                            }} 
                            onMouseEnter={(e) => handleNavItemMouseEnter(item.id, item, e)}
                            onMouseLeave={handleNavItemMouseLeave}
                            className={`dashboard-nav-item ${activeTab === item.id ? 'active' : ''}`}
                            title={!isIconMenu ? item.label : undefined}
                            style={{ display: 'flex', flexDirection: isIconMenu ? 'column' : 'row', alignItems: 'center', justifyContent: isIconMenu ? 'center' : 'flex-start', gap: isIconMenu ? '4px' : '10px', fontSize: '12px' }}
                          >
                            <Icon size={16} />
                            <span className="nav-item-text">{item.label}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}

          <ul className="dashboard-nav-list" style={{ marginTop: '8px', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '8px' }}>
            <li>
              <Link 
                to="/" 
                className="dashboard-nav-item"
                style={{ textDecoration: 'none', display: 'flex', flexDirection: isIconMenu ? 'column' : 'row', alignItems: 'center', justifyContent: isIconMenu ? 'center' : 'flex-start', gap: isIconMenu ? '4px' : '10px', fontSize: '12px' }}
                onMouseEnter={(e) => handleNavItemMouseEnter('back-to-site', { label: 'Back to Home Site', category: 'Navigation', desc: 'Exit dashboard and return to TuneMavens public landing page' }, e)}
                onMouseLeave={handleNavItemMouseLeave}
                title={!isIconMenu ? "Back to Home Site" : undefined}
              >
                <RiArrowLeftFill size={16} />
                <span className="nav-item-text">{activeUser?.role === 'consumer' ? (isIconMenu ? "Web Player" : "Back to TuneStream Player") : (isIconMenu ? "Home Site" : "Back to Home Site")}</span>
              </Link>
            </li>
          </ul>
          </>
          )}
        </nav>

        {/* PINNED BOTTOM DOCK: BACK TO DASHBOARD (in Admin mode) OR ADMIN & CMS + SETTINGS + LOG OUT */}
        <div
          className="dashboard-sidebar-dock dashboard-sidebar-nav"
          data-testid="sidebar-pinned-dock"
          style={{ flexShrink: 0, borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '8px' }}
        >
          {isAdminMode ? (
            <button
              type="button"
              onClick={() => {
                setActiveTab('home');
                setHoveredNavItem(null);
                if (isTabletOrMobile) setCollapsed(true);
              }}
              data-testid="sidebar-back-to-dashboard-btn"
              className="dashboard-nav-item"
              onMouseEnter={(e) => handleNavItemMouseEnter('back-to-dashboard', { label: 'Back to Dashboard', category: 'Navigation', desc: 'Exit Admin & CMS Console and return to your TuneMavens dashboard' }, e)}
              onMouseLeave={handleNavItemMouseLeave}
              style={{
                display: 'flex',
                flexDirection: isIconMenu ? 'column' : 'row',
                alignItems: 'center',
                justifyContent: isIconMenu ? 'center' : 'flex-start',
                gap: isIconMenu ? '4px' : '10px',
                color: '#10b981',
                fontWeight: 600,
                fontSize: '12px',
                marginBottom: '4px',
              }}
              title={!isIconMenu ? 'Back to Dashboard' : undefined}
            >
              <ChevronLeft size={16} color="#10b981" />
              <span className="nav-item-text">{isIconMenu ? 'Dashboard' : 'Back to Dashboard'}</span>
            </button>
          ) : (
            <>
          {isAdminUser && (
            <>
              {!isIconMenu && (
                <button
                  type="button"
                  className="sidebar-cat-toggle"
                  onClick={() => toggleCategory('admin')}
                  data-testid="sidebar-admin-cat-toggle"
                  style={{
                    width: '100%',
                    padding: '4px 12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    background: 'transparent',
                    border: 'none',
                    fontSize: '10px',
                    color: '#10b981',
                    fontWeight: 700,
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    cursor: 'pointer',
                  }}
                >
                  <span>ADMIN &amp; CMS</span>
                  {openCategories.admin === true ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                </button>
              )}

              {(isIconMenu || openCategories.admin === true) && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setAdminSubTab('cms');
                      setActiveTab('cms');
                      setHoveredNavItem(null);
                      if (isTabletOrMobile) setCollapsed(true);
                      if (location.search && location.search.includes('tab=')) {
                        navigate('/dashboard', { replace: true });
                      }
                    }}
                    data-testid="sidebar-cms-btn"
                    className={`dashboard-nav-item ${activeTab === 'cms' ? 'active' : ''}`}
                    onMouseEnter={(e) => handleNavItemMouseEnter('cms', { label: 'Mother-CMS', category: 'ADMIN & CMS', desc: 'Portal-aware & region-aware live content control center' }, e)}
                    onMouseLeave={handleNavItemMouseLeave}
                    style={{
                      display: 'flex',
                      flexDirection: isIconMenu ? 'column' : 'row',
                      alignItems: 'center',
                      justifyContent: isIconMenu ? 'center' : 'flex-start',
                      gap: isIconMenu ? '4px' : '10px',
                      color: activeTab === 'cms' ? '#10b981' : '#34d399',
                      fontWeight: 600,
                      fontSize: '12px',
                    }}
                    title={!isIconMenu ? 'Mother-CMS' : undefined}
                  >
                    <Globe size={16} color="#10b981" />
                    <span className="nav-item-text">Mother-CMS</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setAdminSubTab('seo');
                      setActiveTab('seo');
                      setHoveredNavItem(null);
                      if (isTabletOrMobile) setCollapsed(true);
                      if (location.search && location.search.includes('tab=')) {
                        navigate('/dashboard', { replace: true });
                      }
                    }}
                    data-testid="sidebar-seo-btn"
                    className={`dashboard-nav-item ${activeTab === 'seo' ? 'active' : ''}`}
                    onMouseEnter={(e) => handleNavItemMouseEnter('seo', { label: 'SEO Manager', category: 'ADMIN & CMS', desc: 'Global meta, per-route overrides, JSON-LD, pixels, sitemap & SEO audit' }, e)}
                    onMouseLeave={handleNavItemMouseLeave}
                    style={{
                      display: 'flex',
                      flexDirection: isIconMenu ? 'column' : 'row',
                      alignItems: 'center',
                      justifyContent: isIconMenu ? 'center' : 'flex-start',
                      gap: isIconMenu ? '4px' : '10px',
                      color: activeTab === 'seo' ? '#22d3ee' : undefined,
                      fontWeight: 600,
                      fontSize: '12px',
                    }}
                    title={!isIconMenu ? 'SEO Manager' : undefined}
                  >
                    <TrendingUp size={16} color="#22d3ee" />
                    <span className="nav-item-text">SEO Manager</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setAdminSubTab('users');
                      setActiveTab('admin');
                      setHoveredNavItem(null);
                      if (isTabletOrMobile) setCollapsed(true);
                      if (location.search && location.search.includes('tab=')) {
                        navigate('/dashboard', { replace: true });
                      }
                    }}
                    data-testid="sidebar-admin-btn"
                    className={`dashboard-nav-item ${activeTab === 'admin' ? 'active' : ''}`}
                    onMouseEnter={(e) => handleNavItemMouseEnter('admin', { label: 'Admin Console', category: 'ADMIN & CMS', desc: 'Users, Analytics, CMS Manager, SEO Manager, Sentinel QA, Audit Log & Settings' }, e)}
                    onMouseLeave={handleNavItemMouseLeave}
                    style={{
                      display: 'flex',
                      flexDirection: isIconMenu ? 'column' : 'row',
                      alignItems: 'center',
                      justifyContent: isIconMenu ? 'center' : 'flex-start',
                      gap: isIconMenu ? '4px' : '10px',
                      fontSize: '12px',
                    }}
                    title={!isIconMenu ? 'Admin Console' : undefined}
                  >
                    <Shield size={16} color="#f59e0b" />
                    <span className="nav-item-text">{isIconMenu ? 'Admin' : 'Admin Console'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setAdminSubTab('careers');
                      setActiveTab('careers');
                      setHoveredNavItem(null);
                      if (isTabletOrMobile) setCollapsed(true);
                      if (location.search && location.search.includes('tab=')) {
                        navigate('/dashboard', { replace: true });
                      }
                    }}
                    data-testid="sidebar-careers-btn"
                    className={`dashboard-nav-item ${activeTab === 'careers' ? 'active' : ''}`}
                    onMouseEnter={(e) => handleNavItemMouseEnter('careers', { label: 'Careers & Hiring', category: 'ADMIN & CMS', desc: 'Applicant tracking, resume parsing & open positions' }, e)}
                    onMouseLeave={handleNavItemMouseLeave}
                    style={{
                      display: 'flex',
                      flexDirection: isIconMenu ? 'column' : 'row',
                      alignItems: 'center',
                      justifyContent: isIconMenu ? 'center' : 'flex-start',
                      gap: isIconMenu ? '4px' : '10px',
                      color: activeTab === 'careers' ? '#00f0ff' : undefined,
                      fontWeight: 600,
                      fontSize: '12px',
                    }}
                    title={!isIconMenu ? 'Careers & Hiring' : undefined}
                  >
                    <Briefcase size={16} color="#00f0ff" />
                    <span className="nav-item-text">{isIconMenu ? 'Careers' : 'Careers & Hiring'}</span>
                  </button>
                </>
              )}
            </>
          )}

          <button
            type="button"
            onClick={() => {
              setActiveTab('profile');
              setHoveredNavItem(null);
              if (isTabletOrMobile) setCollapsed(true);
            }}
            data-testid="sidebar-settings-btn"
            className={`dashboard-nav-item ${activeTab === 'profile' || activeTab === 'settings' ? 'active' : ''}`}
            onMouseEnter={(e) => handleNavItemMouseEnter('profile', { label: 'Settings', category: 'Account', desc: 'Profile, security & workspace preferences' }, e)}
            onMouseLeave={handleNavItemMouseLeave}
            style={{
              display: 'flex',
              flexDirection: isIconMenu ? 'column' : 'row',
              alignItems: 'center',
              justifyContent: isIconMenu ? 'center' : 'flex-start',
              gap: isIconMenu ? '4px' : '10px',
              fontSize: '12px',
            }}
            title={!isIconMenu ? 'Settings' : undefined}
          >
            <SettingsIcon size={16} color="#94a3b8" />
            <span className="nav-item-text">Settings</span>
          </button>
          </>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (typeof onLogout === "function") {
                onLogout();
              } else {
                window.location.hash = "/login";
                window.location.reload();
              }
            }}
            data-testid="sidebar-logout-btn"
            className="dashboard-nav-item"
            style={{
              width: '100%',
              border: 'none',
              background: 'rgba(239, 68, 68, 0.08)',
              color: '#ef4444',
              display: 'flex',
              flexDirection: isIconMenu ? 'column' : 'row',
              alignItems: 'center',
              justifyContent: isIconMenu ? 'center' : 'flex-start',
              gap: isIconMenu ? '4px' : '10px',
              fontSize: '12px',
            }}
            onMouseEnter={(e) => handleNavItemMouseEnter('logout', { label: 'Log Out', category: 'Account', desc: 'Securely sign out of your TuneMavens account session' }, e)}
            onMouseLeave={handleNavItemMouseLeave}
            title={!isIconMenu ? "Log Out" : undefined}
          >
            <LogOut size={16} color="#ef4444" />
            <span className="nav-item-text">Log Out</span>
          </button>
        </div>
      </aside>

      {/* Main Panel Content */}
      <main className="dashboard-main-content">
        <DashboardTopbar
          sessionUser={activeUser}
          onLogout={onLogout}
          setActiveTab={setActiveTab}
          onUpdateUser={onUpdateUser}
          activeTab={activeTab}
          onOpenCreditReload={handleOpenCreditReload}
          onStartTour={() => setTourOpen(true)}
          onToggleSidebar={() => setCollapsed(prev => !prev)}
          isSidebarCollapsed={isIconMenu}
        />
        <div className="dashboard-main-scroll" data-testid="dashboard-main-scroll" data-tour="main-content" style={activeTab === 'events' ? { padding: 0 } : undefined}>
          {activeTab !== 'events' && (
            <OnboardingChecklistCard
              persona={activeUser?.role || activeUser?.persona || sessionUser?.role || sessionUser?.persona || 'creator'}
              setActiveTab={setActiveTab}
              user={activeUser || sessionUser}
            />
          )}
          {/* Low unified credits prompt banner - Excludes admins, affiliates, and VCs since administrators and institutional accounts are credit-exempt */}
          {(sessionUser?.credits ?? userCredits) < 50 && 
            sessionUser?.role !== 'affiliate' && 
            sessionUser?.role !== 'vc' && 
            sessionUser?.role !== 'investor' && 
            sessionUser?.role !== 'admin' && 
            activeUser?.role !== 'admin' &&
            !isAdminUser &&
            activeTab !== 'affiliates' && 
            !activeTab?.startsWith('vc-') && 
            activeTab !== 'tours-vault' && (
            <div
              style={{
                background: 'rgba(239, 68, 68, 0.12)',
                border: '1px solid #ef4444',
                borderRadius: '3px',
                padding: '10px 16px',
                marginBottom: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px'
              }}
              data-testid="low-credits-alert-banner"
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <RiCoinsFill size={18} style={{ color: '#ef4444' }} />
                <div>
                  <span style={{ fontSize: '13px', fontWeight: 700, color: '#fca5a5' }}>
                    Low Credit Balance: {(sessionUser?.credits ?? userCredits)} Credits remaining.
                  </span>
                  <span style={{ fontSize: '12px', color: '#cbd5e1', marginLeft: '6px' }}>
                    Reload unified platform credits to unlock continuous AI mastering, stem downloads, and split cascades. Zero monthly fees.
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleOpenCreditReload('Low credit balance replenishment', 'starter-floor')}
                style={{
                  background: '#ef4444',
                  color: '#ffffff',
                  border: 'none',
                  padding: '6px 14px',
                  borderRadius: '3px',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
                data-testid="low-credits-reload-btn"
              >
                Reload Now
              </button>
            </div>
          )}
          <div className="admin-app-wrapper" style={{ position: 'relative' }}>
            <div className="admin-app-header-bar" data-testid="admin-app-header-bar">
              <div className="admin-app-header-left">
                <span className="admin-app-badge">{activeUser?.role === 'consumer' ? 'TuneStream Listener Suite' : 'App Workspace'}</span>
                <span className="admin-app-title">
                  {getRelevantDocLink(activeTab, activeUser || sessionUser).appTitle}
                </span>
              </div>
              <div className="admin-app-header-right">
                <AppHelpAiControls
                  activeContext={activeTab}
                  sessionUser={activeUser || sessionUser}
                  onNavigateTab={setActiveTab}
                />
              </div>
            </div>
            <PanelErrorBoundary key={activeTab} appName={activeTab} onResetHome={() => setActiveTab('home')}>
              {renderActivePanel()}
            </PanelErrorBoundary>
          </div>
        </div>
        {/* Task 4: thin copyright strip pinned at bottom of admin */}
        <div className="dashboard-copyright-strip" data-testid="dashboard-copyright-strip">
          <span>© {new Date().getFullYear()} TuneMavens Ltd. All rights reserved.</span>
          <span className="dashboard-copyright-divider">·</span>
          <span>Operating on the shared Intermaven network.</span>
        </div>
      </main>
      <OnboardingWizardModal
        open={wizardOpen}
        onClose={() => setWizardOpen(false)}
        initial={wizardAnswers}
        onSaved={(answers) => setWizardAnswers(answers)}
        sessionUser={activeUser}
        setActiveTab={setActiveTab}
        onUpdateUser={onUpdateUser}
      />

      {/* Global Affiliate Action Modals */}
      <AffiliatePayoutSettingsModal
        isOpen={globalPayoutModalOpen}
        onClose={() => setGlobalPayoutModalOpen(false)}
        sessionUser={sessionUser}
        onSuccess={(updated) => {
          if (updated && onUpdateUser && sessionUser) {
            onUpdateUser({
              ...sessionUser,
              payout_method: updated.rail,
              payout_account: updated.phone || updated.bankAccount || updated.paypalEmail
            });
          }
        }}
      />
      <AffiliateReferralLinkModal
        isOpen={globalReferralModalOpen}
        onClose={() => setGlobalReferralModalOpen(false)}
        sessionUser={sessionUser}
        onLinkCopied={() => {
          localStorage.setItem('tunemavens_affiliate_link_shared', 'true');
        }}
        onGoToDashboard={() => {
          setActiveTab('affiliates');
        }}
      />
      <AffiliateDirectTalentModal
        isOpen={globalTalentModalOpen}
        onClose={() => setGlobalTalentModalOpen(false)}
        sessionUser={sessionUser}
        onSuccess={() => {
          localStorage.setItem('tunemavens_affiliate_talent_added', 'true');
        }}
        onViewInNetwork={() => {
          setActiveTab('affiliates');
          window.dispatchEvent(new CustomEvent('tunemavens:switch-subtab', { detail: { subTab: 'network' } }));
        }}
      />

      {activeModalApp && (
        <div 
          onClick={() => setActiveModalApp(null)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            background: 'rgba(7, 10, 19, 0.8)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 99999,
            padding: '20px',
            boxSizing: 'border-box'
          }}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '1360px',
              height: '92vh',
              background: '#0a0d18',
              borderRadius: '8px',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.7)',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              animation: 'modalSlideIn 0.25s cubic-bezier(0.16, 1, 0.3, 1)'
            }}
          >
            {/* Modal Header */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '14px 20px',
              borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
              background: '#0d1122'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#22d3ee' }} />
                <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#fff', letterSpacing: '0.5px' }}>
                  {activeModalApp.title}
                </span>
                <span style={{ fontSize: '11px', color: '#64748b', background: 'rgba(255, 255, 255, 0.05)', padding: '2px 8px', borderRadius: '12px' }}>
                  Standalone App Window
                </span>
              </div>
              <button 
                onClick={() => setActiveModalApp(null)}
                style={{
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: 'none',
                  borderRadius: '4px',
                  color: '#94a3b8',
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  fontSize: '18px',
                  transition: 'background 0.2s, color 0.2s'
                }}
                onMouseOver={(e) => { e.currentTarget.style.background = 'rgba(239, 68, 68, 0.15)'; e.currentTarget.style.color = '#ef4444'; }}
                onMouseOut={(e) => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'; e.currentTarget.style.color = '#94a3b8'; }}
              >
                &times;
              </button>
            </div>
            
            {/* Modal Body / EPK Builder or Iframe */}
            <div style={{ flex: 1, position: 'relative', background: '#0f172a', overflowY: 'auto', padding: activeModalApp.title === 'EPK Builder' ? '20px' : 0 }}>
              {activeModalApp.title === 'EPK Builder' ? (
                <EPKBuilderPanel 
                  tracks={catalogTracks} 
                  epk={creatorEpk} 
                  setEpk={setCreatorEpk} 
                  sessionUser={sessionUser} 
                  setActiveTab={(tab) => {
                    setActiveModalApp(null);
                    setActiveTab(tab);
                  }} 
                />

              ) : (
                <iframe 
                  src={activeModalApp.url}
                  title={activeModalApp.title}
                  style={{
                    width: '100%',
                    height: '100%',
                    border: 'none',
                    background: '#0f172a'
                  }}
                  allow="clipboard-write"
                />
              )}
            </div>
          </div>
          
          <style>{`
            @keyframes modalSlideIn {
              from { transform: translateY(20px) scale(0.97); opacity: 0; }
              to { transform: translateY(0) scale(1); opacity: 1; }
            }
          `}</style>
        </div>
      )}

      {/* Collapsed Sidebar Hover Tooltip */}
      {renderHoverTooltip()}

      {/* Admin & Mother-CMS Toast Notifications */}
      {toasts.length > 0 && (
        <div
          style={{
            position: 'fixed',
            bottom: '24px',
            right: '24px',
            zIndex: 9999,
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            maxWidth: '360px',
          }}
          data-testid="dashboard-toast-stack"
        >
          {toasts.map((t) => (
            <div
              key={t.id}
              style={{
                padding: '12px 16px',
                borderRadius: '4px',
                background: '#0f172a',
                border: `1px solid ${t.type === 'error' ? '#ef4444' : t.type === 'success' ? '#10b981' : '#22d3ee'}`,
                color: '#f8fafc',
                boxShadow: '0 12px 30px rgba(0,0,0,0.6)',
                fontSize: '12.5px',
              }}
            >
              <div style={{ fontWeight: 700, color: t.type === 'error' ? '#f87171' : t.type === 'success' ? '#34d399' : '#22d3ee' }}>
                {t.title}
              </div>
              {t.msg && <div style={{ color: '#cbd5e1', marginTop: '2px' }}>{t.msg}</div>}
            </div>
          ))}
        </div>
      )}

      {/* Global TuneStream Audio Player */}
      <GlobalAudioPlayer
        globalTrack={globalTrack}
        setGlobalTrack={setGlobalTrack}
        globalPlaying={globalPlaying}
        setGlobalPlaying={setGlobalPlaying}
        globalProgress={globalProgress}
        setGlobalProgress={setGlobalProgress}
        isUndocked={isUndocked}
        setIsUndocked={setIsUndocked}
        playerPos={playerPos}
        setPlayerPos={setPlayerPos}
        catalogTracks={catalogTracks}
        playlistQueue={playlistQueue}
        setPlaylistQueue={setPlaylistQueue}
        userCredits={userCredits}
        setUserCredits={setUserCredits}
      />

      {/* Credit Reload Modal */}
      <CreditReloadModal
        isOpen={showCreditReloadModal}
        onClose={() => setShowCreditReloadModal(false)}
        sessionUser={sessionUser}
        onUpdateUser={onUpdateUser}
        reason={creditReloadReason}
        suggestedPackageId={creditReloadSuggestedPkg}
        onSuccess={(result) => {
          const newBal = result?.balance ?? ((sessionUser?.credits || 0) + (result?.creditsAdded || 0));
          setUserCredits(newBal);
          if (onUpdateUser && sessionUser) {
            onUpdateUser({
              ...sessionUser,
              credits: newBal
            });
          }
        }}
      />

      <DashboardTourModal
        isOpen={tourOpen}
        onClose={() => setTourOpen(false)}
        currentRole={activeUser?.role || 'creator'}
        setActiveTab={setActiveTab}
      />
    </div>
  );
}

// ================= Onboarding Stripe  -  top-of-dashboard checklist =================
// Shows the user what's still missing in their setup. Status derives live from
// what's actually in Mongo (publishing_deals, distribution_deals, users.apps),
// so the stripe shrinks naturally as the user completes each step.
// Phase 3 dashboard components are imported at top of file.



// Landing page customized solid background colors (dark theme)
function getLandingBackground(slug) {
  switch (slug) {
    case 'tunestream':
    case 'tunemavens':
      return '#070e1b'; // dark midnight teal/blue
    case 'creator-companion':
      return '#0e071a'; // dark amethyst/purple
    case 'tunepay':
      return '#05120e'; // dark forest green
    case 'sync-master':
      return '#080816'; // dark navy
    default:
      return '#0b0f20';
  }
}

function getRoleLandingBackground(role) {
  switch (role) {
    case 'creator':
      return '#10051a';
    case 'supervisor':
      return '#05101a';
    case 'label':
      return '#140d04';
    case 'booking':
      return '#0b1404';
    case 'manager':
      return '#140410';
    case 'exec':
      return '#040e14';
    case 'dj':
      return '#120412';
    default:
      return '#060813';
  }
}

const getPromotedActs = () => {
  const stored = localStorage.getItem('tunemavens_promoted_acts');
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      console.error(e);
    }
  }
  return [
    { 
      id: 1, 
      name: 'Aisha Okoro', 
      title: 'Nairobi Sunset', 
      genre: 'Amapiano / House', 
      imageKey: 'heroMusic1',
      featuredTrack: 'Nairobi Sunset (Extended Mix)'
    },
    { 
      id: 2, 
      name: 'Caleb', 
      title: 'Lagos Lights', 
      genre: 'Afrobeats / Afro-Fusion', 
      imageKey: 'heroMusic2',
      featuredTrack: 'Lagos Lights (Intro Edit)'
    },
    { 
      id: 3, 
      name: 'Lerato', 
      title: 'Midnight Grooves', 
      genre: 'Deep-House / Kwaito', 
      imageKey: 'heroMusic3',
      featuredTrack: 'Midnight Grooves (Extended Mix)'
    }
  ];
};

// Shared Dashboard UI utilities: Search and Pagination
function DashboardSearchBar({ value, onChange, placeholder = "Search..." }) {
  return (
    <div style={{ position: 'relative', width: '100%', maxWidth: '300px', marginBottom: '14px' }}>
      <input
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="form-control"
        style={{
          width: '100%',
          padding: '8px 12px 8px 32px',
          fontSize: '13px',
          background: '#0a0f1d',
          border: '1px solid rgba(255,255,255,0.08)',
          color: '#fff',
          borderRadius: '3px'
        }}
      />
      <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', opacity: 0.5, display: 'flex', alignItems: 'center', pointerEvents: 'none' }}>
        <RiSearchLine size={14} color="var(--cyan)" />
      </span>
    </div>
  );
}

function DashboardPagination({ currentPage, totalItems, pageSize, onPageChange }) {
  const totalPages = Math.ceil(totalItems / pageSize);
  if (totalPages <= 1) return null;

  const startIdx = (currentPage - 1) * pageSize + 1;
  const endIdx = Math.min(currentPage * pageSize, totalItems);

  const pages = [];
  for (let i = 1; i <= totalPages; i++) {
    pages.push(i);
  }

  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px', flexWrap: 'wrap', gap: '10px' }}>
      <div style={{ fontSize: '12px', color: '#64748b' }}>
        Showing {startIdx} to {endIdx} of {totalItems} entries
      </div>
      <div style={{ display: 'flex', gap: '4px' }}>
        <button
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="plan-btn outline"
          style={{ padding: '4px 8px', fontSize: '11px', height: '26px', borderRadius: '3px', cursor: currentPage === 1 ? 'not-allowed' : 'pointer', opacity: currentPage === 1 ? 0.4 : 1 }}
        >
          Prev
        </button>
        {pages.map(p => (
          <button
            key={p}
            onClick={() => onPageChange(p)}
            className={p === currentPage ? 'btn-primary' : 'plan-btn outline'}
            style={{ padding: '4px 8px', fontSize: '11px', height: '26px', minWidth: '26px', borderRadius: '3px', cursor: 'pointer' }}
          >
            {p}
          </button>
        ))}
        <button
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className="plan-btn outline"
          style={{ padding: '4px 8px', fontSize: '11px', height: '26px', borderRadius: '3px', cursor: currentPage === totalPages ? 'not-allowed' : 'pointer', opacity: currentPage === totalPages ? 0.4 : 1 }}
        >
          Next
        </button>
      </div>
    </div>
  );
}



// ================= SUB-PANEL: Domain Mappings (admin-only) =================
// Per user request, every route/app/tool is mapped to a public subdomain;
// only `admin` users see this tab.
function DomainMappingsPanel({ sessionUser, onUpdateUser }) {
  const [mappings, setMappings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [edits, setEdits] = useState({});      // id → { subdomain, label }
  const [showAdd, setShowAdd] = useState(false);
  const [newMap, setNewMap] = useState({ key: '', label: '', category: 'dashboard-app', path: '', subdomain: '' });

  // Search and Pagination States
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  const ROOT_DOMAIN = 'tunemavens.com';

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const list = await adminApi.domainMappings.list();
      const normalized = (list || []).map(m => ({
        ...m,
        id: m.id || m._id || m.key,
      }));
      setMappings(normalized);
    } catch (e) {
      setError(e.data?.detail || e.message || 'Failed to load mappings');
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);

  const categories = ['all', 'native-app', 'dashboard-app', 'ai-tool', 'subdomain-portal'];
  const filtered = (filter === 'all' ? mappings : mappings.filter(m => m.category === filter))
    .filter(m => 
      (m.label || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (m.subdomain || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (m.path || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (m.key || '').toLowerCase().includes(searchQuery.toLowerCase())
    );

  const paginatedMappings = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const stage = (id, field, value) => setEdits(e => ({ ...e, [id]: { ...e[id], [field]: value } }));

  const saveRow = async (m) => {
    const rowId = m.id || m._id || m.key;
    const patch = edits[rowId];
    if (!patch) return;
    setSavingId(rowId);
    try {
      const updated = await adminApi.domainMappings.update(rowId, patch);
      const norm = { ...updated, id: updated?.id || updated?._id || rowId };
      setMappings(ms => ms.map(x => ((x.id === rowId || x._id === rowId || x.key === m.key) ? norm : x)));
      setEdits(e => { const c = { ...e }; delete c[rowId]; return c; });
    } catch (e) {
      setError(e.data?.detail || e.message || 'Save failed');
    } finally {
      setSavingId(null);
    }
  };

  const toggleEnabled = async (m) => {
    const rowId = m.id || m._id || m.key;
    setSavingId(rowId);
    try {
      const updated = await adminApi.domainMappings.update(rowId, { enabled: !m.enabled });
      const norm = { ...updated, id: updated?.id || updated?._id || rowId };
      setMappings(ms => ms.map(x => ((x.id === rowId || x._id === rowId || x.key === m.key) ? norm : x)));
    } catch (e) {
      setError(e.data?.detail || e.message || 'Toggle failed');
    } finally {
      setSavingId(null);
    }
  };

  const deleteRow = async (m) => {
    const rowId = m.id || m._id || m.key;
    if (!window.confirm(`Delete mapping for "${m.label}"?`)) return;
    try {
      await adminApi.domainMappings.remove(rowId);
      setMappings(ms => ms.filter(x => (x.id !== rowId && x._id !== rowId && x.key !== m.key)));
    } catch (e) {
      setError(e.data?.detail || e.message || 'Delete failed');
    }
  };

  const addRow = async () => {
    if (!newMap.key || !newMap.label || !newMap.path || !newMap.subdomain) {
      setError('Key, Label, Path, and Subdomain are required.');
      return;
    }
    try {
      const created = await adminApi.domainMappings.create(newMap);
      const norm = { ...created, id: created?.id || created?._id || created?.key || newMap.key };
      setMappings(ms => [...ms, norm]);
      setNewMap({ key: '', label: '', category: 'dashboard-app', path: '', subdomain: '' });
      setShowAdd(false);
      setCurrentPage(1);
    } catch (e) {
      setError(e.data?.detail || e.message || 'Create failed');
    }
  };

  if (sessionUser?.role !== 'admin') {
    return (
      <div className="dashboard-card">
        <PanelHeader title="Domain Mappings" desc="Admin-only  -  your account does not have access." />
        <div style={{ textAlign: 'center', padding: '32px', color: '#94a3b8', fontSize: '13px' }}>
          <RiLockFill size={28} style={{ color: '#475569', marginBottom: '10px' }} />
          <p>You need the <strong style={{ color: '#f1f5f9' }}>admin</strong> role to manage domain mappings.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-card" data-testid="domain-mappings-panel">
      <PanelHeader
        title="Domain Mappings"
        desc={`Map every route, native app, dashboard app and AI tool to a public subdomain under *.${ROOT_DOMAIN}. Changes take effect once DNS + reverse proxy pick them up.`}
      />

      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '14px' }}>
        {categories.map(c => (
          <button
            key={c}
            onClick={() => { setFilter(c); setCurrentPage(1); }}
            className={filter === c ? 'btn-primary' : 'plan-btn outline'}
            style={{ padding: '6px 12px', fontSize: '11px', fontWeight: 700, letterSpacing: '0.3px', textTransform: 'uppercase' }}
            data-testid={`mapping-filter-${c}`}
          >
            {c.replace('-', ' ')}
          </button>
        ))}
        <span style={{ marginLeft: 'auto' }} />
        <DashboardSearchBar value={searchQuery} onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }} placeholder="Search mappings..." />
        <button
          className="btn-primary"
          style={{ padding: '6px 14px', fontSize: '11px', fontWeight: 700, marginLeft: '10px' }}
          onClick={() => setShowAdd(s => !s)}
          data-testid="mapping-add-toggle"
        >
          {showAdd ? 'Cancel' : '+ Add Mapping'}
        </button>
      </div>

      {error && <p style={{ color: '#f87171', fontSize: '12px', marginBottom: '10px' }} data-testid="mapping-error">{error}</p>}

      {showAdd && (
        <div className="dashboard-card" style={{ marginBottom: '14px', padding: '14px', background: 'rgba(34, 211, 238, 0.04)', border: '1px solid rgba(34, 211, 238, 0.15)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '10px' }}>
            <input className="form-control" placeholder="key (e.g. dashboard-app-bio)" value={newMap.key} onChange={e => setNewMap({ ...newMap, key: e.target.value })} data-testid="mapping-new-key" />
            <input className="form-control" placeholder="Label" value={newMap.label} onChange={e => setNewMap({ ...newMap, label: e.target.value })} data-testid="mapping-new-label" />
            <select className="form-control" value={newMap.category} onChange={e => setNewMap({ ...newMap, category: e.target.value })} data-testid="mapping-new-category">
              <option value="native-app">native-app</option>
              <option value="dashboard-app">dashboard-app</option>
              <option value="ai-tool">ai-tool</option>
              <option value="subdomain-portal">subdomain-portal</option>
            </select>
            <input className="form-control" placeholder="/path" value={newMap.path} onChange={e => setNewMap({ ...newMap, path: e.target.value })} data-testid="mapping-new-path" />
            <input className="form-control" placeholder="subdomain" value={newMap.subdomain} onChange={e => setNewMap({ ...newMap, subdomain: e.target.value })} data-testid="mapping-new-subdomain" />
            <button className="btn-primary" style={{ padding: '8px 14px', fontSize: '12px', fontWeight: 700 }} onClick={addRow} data-testid="mapping-new-save">Add</button>
          </div>
        </div>
      )}

      {loading ? (
        <p style={{ color: '#94a3b8', textAlign: 'center', padding: '24px' }}>Loading mappings…</p>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
            <thead>
              <tr style={{ textAlign: 'left', color: '#94a3b8', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <th style={{ padding: '10px 8px' }}>Label</th>
                <th style={{ padding: '10px 8px' }}>Category</th>
                <th style={{ padding: '10px 8px' }}>Path</th>
                <th style={{ padding: '10px 8px' }}>Subdomain</th>
                <th style={{ padding: '10px 8px' }}>Resolves to</th>
                <th style={{ padding: '10px 8px' }}>Enabled</th>
                <th style={{ padding: '10px 8px' }}></th>
              </tr>
            </thead>
            <tbody>
              {paginatedMappings.map(m => {
                const rowId = m.id || m._id || m.key;
                const stagedSubdomain = edits[rowId]?.subdomain ?? m.subdomain;
                const stagedLabel = edits[rowId]?.label ?? m.label;
                const dirty = edits[rowId] && Object.keys(edits[rowId]).length > 0;
                return (
                  <tr key={rowId} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', opacity: m.enabled ? 1 : 0.55 }} data-testid={`mapping-row-${m.key}`}>
                    <td style={{ padding: '8px' }}>
                      <input
                        className="form-control"
                        value={stagedLabel}
                        onChange={(e) => stage(rowId, 'label', e.target.value)}
                        style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.06)', color: '#f1f5f9', fontSize: '12px', padding: '6px 10px', width: '100%' }}
                        data-testid={`mapping-label-${m.key}`}
                      />
                    </td>
                    <td style={{ padding: '8px', color: '#94a3b8', textTransform: 'uppercase', fontSize: '10px', letterSpacing: '0.5px', fontWeight: 700 }}>{m.category}</td>
                    <td style={{ padding: '8px', color: '#cbd5e1', fontFamily: 'monospace', fontSize: '11px' }}>{m.path}</td>
                    <td style={{ padding: '8px' }}>
                      <input
                        className="form-control"
                        value={stagedSubdomain}
                        onChange={(e) => stage(rowId, 'subdomain', e.target.value)}
                        style={{ background: 'transparent', border: '1px solid rgba(34, 211, 238, 0.2)', color: 'var(--cyan)', fontSize: '12px', padding: '6px 10px', width: '100%', fontWeight: 700 }}
                        data-testid={`mapping-subdomain-${m.key}`}
                      />
                    </td>
                    <td style={{ padding: '8px', color: '#94a3b8', fontFamily: 'monospace', fontSize: '11px' }}>
                      <span style={{ color: 'var(--cyan)' }}>{stagedSubdomain}</span>.{ROOT_DOMAIN}
                    </td>
                    <td style={{ padding: '8px' }}>
                      <button
                        onClick={() => toggleEnabled(m)}
                        disabled={savingId === rowId}
                        className={m.enabled ? 'btn-primary' : 'plan-btn outline'}
                        style={{ padding: '5px 10px', fontSize: '10px', fontWeight: 700 }}
                        data-testid={`mapping-toggle-${m.key}`}
                      >
                        {m.enabled ? 'ON' : 'OFF'}
                      </button>
                    </td>
                    <td style={{ padding: '8px', display: 'flex', gap: '6px' }}>
                      {dirty && (
                        <button
                          onClick={() => saveRow(m)}
                          disabled={savingId === rowId}
                          className="btn-primary"
                          style={{ padding: '5px 10px', fontSize: '10px', fontWeight: 700 }}
                          data-testid={`mapping-save-${m.key}`}
                        >
                          {savingId === rowId ? '…' : 'Save'}
                        </button>
                      )}
                      <button
                        onClick={() => deleteRow(m)}
                        style={{ background: 'transparent', border: 'none', color: '#f87171', cursor: 'pointer', fontSize: '11px' }}
                        data-testid={`mapping-delete-${m.key}`}
                      >
                        ✕
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <DashboardPagination 
            currentPage={currentPage} 
            totalItems={filtered.length} 
            pageSize={pageSize} 
            onPageChange={(page) => setCurrentPage(page)} 
          />
        </div>
      )}

      <p style={{ fontSize: '11px', color: '#64748b', marginTop: '14px', lineHeight: '1.6' }}>
        Note: Updating a mapping rewrites the published DNS contract. The reverse-proxy (per <code>backend/README.md</code>) reads these mappings live  -  changes propagate within ~30 seconds. Until Phase 1.1 ships the DNS automation, the strings stored here are picked up at next deploy.
      </p>
    </div>
  );
}

function PromotedActsAdminPanel() {
  const [acts, setActs] = useState(() => getPromotedActs());
  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [genre, setGenre] = useState('');
  const [imageKey, setImageKey] = useState('heroMusic1');
  const [featuredTrack, setFeaturedTrack] = useState('');
  const [editingId, setEditingId] = useState(null);

  const saveActs = (updated) => {
    setActs(updated);
    localStorage.setItem('tunemavens_promoted_acts', JSON.stringify(updated));
  };

  const handleAddOrUpdate = (e) => {
    e.preventDefault();
    if (!name || !title || !genre || !featuredTrack) {
      alert('All fields are required.');
      return;
    }

    if (editingId) {
      const updated = acts.map(a => a.id === editingId ? { ...a, name, title, genre, imageKey, featuredTrack } : a);
      saveActs(updated);
      setEditingId(null);
      alert('Promoted act updated successfully!');
    } else {
      const newAct = {
        id: Date.now(),
        name,
        title,
        genre,
        imageKey,
        featuredTrack
      };
      saveActs([...acts, newAct]);
      alert('Promoted act added successfully!');
    }

    // Reset fields
    setName('');
    setTitle('');
    setGenre('');
    setImageKey('heroMusic1');
    setFeaturedTrack('');
  };

  const handleEdit = (act) => {
    setEditingId(act.id);
    setName(act.name);
    setTitle(act.title);
    setGenre(act.genre);
    setImageKey(act.imageKey);
    setFeaturedTrack(act.featuredTrack);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this promoted act?')) {
      saveActs(acts.filter(a => a.id !== id));
    }
  };

  return (
    <div className="dashboard-card" data-testid="promoted-acts-panel">
      <PanelHeader
        title="Promoted Acts Configurator"
        desc="Manage the featured acts promoted at first glance on the TuneStream consumer landing page."
      />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '24px', alignItems: 'start' }}>
        {/* Editor Form */}
        <div className="dashboard-card" style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <h4 style={{ fontSize: '13px', color: '#fff', marginBottom: '14px', fontWeight: 'bold' }}>
            {editingId ? 'Edit Promoted Act' : 'Add New Promoted Act'}
          </h4>
          <form onSubmit={handleAddOrUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div>
              <label style={{ fontSize: '11px', color: 'var(--mu)', display: 'block', marginBottom: '4px' }}>Artist Name</label>
              <input type="text" value={name} onChange={e => setName(e.target.value)} className="form-control" style={{ fontSize: '12px', padding: '6px' }} required />
            </div>
            <div>
              <label style={{ fontSize: '11px', color: 'var(--mu)', display: 'block', marginBottom: '4px' }}>Release Title (Album/EP/Single)</label>
              <input type="text" value={title} onChange={e => setTitle(e.target.value)} className="form-control" style={{ fontSize: '12px', padding: '6px' }} required />
            </div>
            <div>
              <label style={{ fontSize: '11px', color: 'var(--mu)', display: 'block', marginBottom: '4px' }}>Genre Tag</label>
              <input type="text" value={genre} onChange={e => setGenre(e.target.value)} className="form-control" style={{ fontSize: '12px', padding: '6px' }} placeholder="e.g. Amapiano, Afrobeat" required />
            </div>
            <div>
              <label style={{ fontSize: '11px', color: 'var(--mu)', display: 'block', marginBottom: '4px' }}>Hero Image Vibe</label>
              <select value={imageKey} onChange={e => setImageKey(e.target.value)} className="form-control" style={{ fontSize: '12px', padding: '6px' }}>
                <option value="heroMusic1">Vibe 1: Excitement Atlanta Beltline (Green)</option>
                <option value="heroMusic2">Vibe 2: Studio Production (Purple)</option>
                <option value="heroMusic3">Vibe 3: Live Performance (Teal)</option>
                <option value="heroMusic4">Vibe 4: Intimate Listening (Gold)</option>
                <option value="listenHero">Vibe 5: Consumer Audio Toggles (Teal)</option>
                <option value="distributeHero">Vibe 6: Distribution Vault (Blue)</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: '11px', color: 'var(--mu)', display: 'block', marginBottom: '4px' }}>Featured Track Title</label>
              <input type="text" value={featuredTrack} onChange={e => setFeaturedTrack(e.target.value)} className="form-control" style={{ fontSize: '12px', padding: '6px' }} required />
            </div>
            
            <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
              <button type="submit" className="btn-primary" style={{ flex: 1, padding: '8px', fontSize: '12px' }}>
                {editingId ? 'Update Promotion' : 'Promote Act'}
              </button>
              {editingId && (
                <button type="button" className="plan-btn outline" style={{ padding: '8px', fontSize: '12px' }} onClick={() => {
                  setEditingId(null);
                  setName('');
                  setTitle('');
                  setGenre('');
                  setImageKey('heroMusic1');
                  setFeaturedTrack('');
                }}>Cancel</button>
              )}
            </div>
          </form>
        </div>

        {/* Acts Table List */}
        <div className="dashboard-card" style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <h4 style={{ fontSize: '13px', color: '#fff', marginBottom: '14px', fontWeight: 'bold' }}>Current Live Promotions</h4>
          {acts.length === 0 ? (
            <p style={{ color: 'var(--mu)', fontSize: '12px', padding: '20px 0', textAlign: 'center' }}>No acts promoted yet.</p>
          ) : (
            <table className="dashboard-table" style={{ fontSize: '12px' }}>
              <thead>
                <tr>
                  <th>Artist</th>
                  <th>Release / Track</th>
                  <th>Genre</th>
                  <th>Vibe / BG</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {acts.map(act => (
                  <tr key={act.id}>
                    <td style={{ fontWeight: 'bold', color: '#fff' }}>{act.name}</td>
                    <td>
                      <div>{act.title}</div>
                      <div style={{ fontSize: '10px', color: 'var(--mu)' }}>fs: {act.featuredTrack}</div>
                    </td>
                    <td>{act.genre}</td>
                    <td style={{ fontFamily: 'monospace', fontSize: '10px', color: 'var(--cyan)' }}>{act.imageKey}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="plan-btn outline" style={{ padding: '2px 6px', fontSize: '10px', marginRight: '4px' }} onClick={() => handleEdit(act)}>Edit</button>
                      <button className="plan-btn outline" style={{ padding: '2px 6px', fontSize: '10px', color: '#f87171', borderColor: 'rgba(239,68,68,0.2)' }} onClick={() => handleDelete(act.id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

// ================= SUB-PANEL: Native-App user control panels =================
// These give full editing parity with what the user does inside the native apps,
// so a TuneMavens listener or an M-Pesa POS operator can do everything from web too.
// (PanelHeader now lives in ./components/phase3.jsx alongside the panels that use it.)

function ConsumerExploreStreamPanel({ tracks = [], onPlayTrack }) {
  const [filterType, setFilterType] = useState('all'); // all | tracks | podcasts | podcasters
  const [genreFilter, setGenreFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [search, setSearch] = useState('');
  const [activePodcasterEpkShow, setActivePodcasterEpkShow] = useState(null);

  const podcastShows = AUTHORITATIVE_PODCAST_SHOWS || [];
  const podcastEpisodes = podcastShows.flatMap(show =>
    (show.episodes || []).map(ep => ({
      ...ep,
      podcastTitle: show.title,
      host: show.host,
      category: show.category,
      cover: ep.coverArt || show.coverArt,
      show
    }))
  );

  const genres = ['All', 'Afrobeats', 'Amapiano', 'Afro-House', 'Alté & R&B', 'Hip-Hop', 'Podcast • Music Business', 'Podcast • Sound & Culture', 'Podcast • Culture & Nightlife', 'Podcast • Audio Engineering'];

  const filteredTracks = tracks.filter(t => {
    const matchesGenre = genreFilter === 'All' || (t.genre && t.genre.toLowerCase().includes(genreFilter.toLowerCase()));
    const matchesSearch = !search.trim() || (t.title && t.title.toLowerCase().includes(search.toLowerCase())) || (t.artist && t.artist.toLowerCase().includes(search.toLowerCase()));
    return matchesGenre && matchesSearch;
  }).sort((a, b) => {
    if (sortBy === 'title') return (a.title || '').localeCompare(b.title || '');
    if (sortBy === 'genre') return (a.genre || '').localeCompare(b.genre || '');
    return 0;
  });

  const filteredPodcasts = podcastEpisodes.filter(ep => {
    const g = ep.genre || `Podcast • ${ep.category}`;
    const matchesGenre = genreFilter === 'All' || g.toLowerCase().includes(genreFilter.toLowerCase());
    const matchesSearch = !search.trim() || (ep.title && ep.title.toLowerCase().includes(search.toLowerCase())) || (ep.host && ep.host.toLowerCase().includes(search.toLowerCase())) || (ep.podcastTitle && ep.podcastTitle.toLowerCase().includes(search.toLowerCase()));
    return matchesGenre && matchesSearch;
  });

  const filteredPodcasters = podcastShows.filter(show => {
    const g = `Podcast • ${show.category}`;
    const matchesGenre = genreFilter === 'All' || g.toLowerCase().includes(genreFilter.toLowerCase());
    const matchesSearch = !search.trim() || (show.host && show.host.toLowerCase().includes(search.toLowerCase())) || (show.title && show.title.toLowerCase().includes(search.toLowerCase())) || (show.category && show.category.toLowerCase().includes(search.toLowerCase()));
    return matchesGenre && matchesSearch;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }} data-testid="tunestream-explore-panel">
      <div className="dashboard-card" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <span style={{ fontSize: '10px', fontWeight: 800, color: '#00f2fe', textTransform: 'uppercase', letterSpacing: '1px' }}>24-Bit Studio Master &amp; Podcast Catalog</span>
            <h2 style={{ fontSize: '20px', fontWeight: 900, color: '#fff', margin: '4px 0 0' }}>Explore Tracks, Podcasts &amp; Podcaster EPKs</h2>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              type="text"
              placeholder="Search tracks, podcasts, hosts..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '3px', padding: '7px 12px', color: '#fff', fontSize: '12px', outline: 'none', minWidth: '220px' }}
            />
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
              style={{ background: '#090d1f', border: '1px solid rgba(0,242,254,0.35)', borderRadius: '3px', padding: '7px 10px', color: '#fff', fontSize: '11.5px', fontWeight: 700 }}
            >
              <option value="newest">Sort: Newest Releases</option>
              <option value="title">Sort: Title / Host (A–Z)</option>
              <option value="genre">Sort: Genre / Category</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {[
            { id: 'all', label: `All Results (${filteredTracks.length + filteredPodcasts.length + filteredPodcasters.length})`, color: '#00f2fe' },
            { id: 'tracks', label: `Lossless Tracks (${filteredTracks.length})`, color: '#10b981' },
            { id: 'podcasts', label: `Podcasts & Episodes (${filteredPodcasts.length})`, color: '#22d3ee' },
            { id: 'podcasters', label: `Podcasters & EPKs (${filteredPodcasters.length})`, color: '#ec4899' }
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterType(tab.id)}
              style={{
                padding: '6px 14px',
                borderRadius: '3px',
                border: filterType === tab.id ? `1px solid ${tab.color}` : '1px solid rgba(255,255,255,0.1)',
                background: filterType === tab.id ? tab.color : 'rgba(255,255,255,0.03)',
                color: filterType === tab.id ? '#060813' : '#fff',
                fontSize: '11.5px',
                fontWeight: 800,
                cursor: 'pointer'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {genres.map(g => (
            <button
              key={g}
              type="button"
              onClick={() => setGenreFilter(g)}
              style={{
                padding: '5px 10px',
                borderRadius: '3px',
                border: genreFilter === g ? '1px solid #00f2fe' : '1px solid rgba(255,255,255,0.08)',
                background: genreFilter === g ? 'rgba(0,242,254,0.15)' : 'rgba(255,255,255,0.02)',
                color: genreFilter === g ? '#00f2fe' : '#cbd5e1',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {(filterType === 'all' || filterType === 'podcasters') && filteredPodcasters.length > 0 && (
        <div>
          <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#fff', margin: '0 0 12px' }}>🎙️ Verified Podcasters &amp; Show Host EPKs</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '16px' }}>
            {filteredPodcasters.map((show) => (
              <div
                key={show.id}
                className="dashboard-card"
                style={{ padding: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', border: '1px solid rgba(236,72,153,0.3)' }}
              >
                <div>
                  <div style={{ position: 'relative', marginBottom: '12px' }}>
                    <img src={normalizeMediaUrl(show.coverArt) || show.coverArt} alt={show.title} style={{ width: '100%', height: '150px', objectFit: 'cover', borderRadius: '3px' }} />
                    <span style={{ position: 'absolute', top: '8px', left: '8px', background: 'rgba(236,72,153,0.9)', color: '#fff', padding: '3px 7px', borderRadius: '3px', fontSize: '9px', fontWeight: 800 }}>
                      PODCASTER EPK
                    </span>
                  </div>
                  <div style={{ fontSize: '15px', fontWeight: 800, color: '#fff', marginBottom: '2px' }}>{show.host}</div>
                  <div style={{ fontSize: '12px', color: '#00f2fe', fontWeight: 700, marginBottom: '6px' }}>{show.title}</div>
                  <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '12px' }}>{show.category} • {show.subscribers} subscribers</div>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => show.episodes?.[0] && onPlayTrack && onPlayTrack(show.episodes[0], show.episodes)}
                    style={{ flex: 1, padding: '8px', borderRadius: '3px', background: '#00f2fe', color: '#060813', border: 'none', fontSize: '11px', fontWeight: 800, cursor: 'pointer' }}
                  >
                    ▶ Stream
                  </button>
                  <button
                    type="button"
                    onClick={() => setActivePodcasterEpkShow(show)}
                    style={{ flex: 1, padding: '8px', borderRadius: '3px', background: 'rgba(236,72,153,0.16)', color: '#f472b6', border: '1px solid rgba(236,72,153,0.4)', fontSize: '11px', fontWeight: 800, cursor: 'pointer' }}
                  >
                    🌐 Open EPK
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {(filterType === 'all' || filterType === 'podcasts') && filteredPodcasts.length > 0 && (
        <div>
          <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#fff', margin: '0 0 12px' }}>🎧 Podcast Episodes</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '16px' }}>
            {filteredPodcasts.map((ep) => (
              <div
                key={ep.id}
                className="dashboard-card"
                style={{ padding: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', border: '1px solid rgba(34,211,238,0.25)' }}
              >
                <div>
                  <div style={{ position: 'relative', marginBottom: '12px' }}>
                    <img src={ep.cover} alt={ep.title} style={{ width: '100%', height: '150px', objectFit: 'cover', borderRadius: '3px' }} />
                    <span style={{ position: 'absolute', top: '8px', right: '8px', background: 'rgba(6,8,19,0.85)', color: '#22d3ee', padding: '3px 7px', borderRadius: '3px', fontSize: '9px', fontWeight: 800 }}>
                      {ep.duration}
                    </span>
                  </div>
                  <div style={{ fontSize: '14px', fontWeight: 800, color: '#fff', marginBottom: '4px' }}>{ep.title}</div>
                  <div style={{ fontSize: '11.5px', color: '#94a3b8', marginBottom: '10px' }}>{ep.podcastTitle} • <span style={{ color: '#22d3ee' }}>{ep.host}</span></div>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => onPlayTrack && onPlayTrack(ep, filteredPodcasts)}
                    style={{ flex: 1, padding: '8px', borderRadius: '3px', background: 'rgba(34,211,238,0.16)', color: '#22d3ee', border: '1px solid rgba(34,211,238,0.35)', fontSize: '11px', fontWeight: 800, cursor: 'pointer' }}
                  >
                    ▶ Play Episode
                  </button>
                  <button
                    type="button"
                    onClick={() => setActivePodcasterEpkShow(ep.show)}
                    style={{ padding: '8px 10px', borderRadius: '3px', background: 'rgba(255,255,255,0.06)', color: '#fff', border: '1px solid rgba(255,255,255,0.12)', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}
                  >
                    EPK 🌐
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {(filterType === 'all' || filterType === 'tracks') && (
        <div>
          <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#fff', margin: '0 0 12px' }}>🎵 24-Bit Studio Master Tracks</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: '16px' }}>
            {filteredTracks.map((t, idx) => (
              <div
                key={t.id || idx}
                className="dashboard-card"
                onClick={() => onPlayTrack && onPlayTrack(t, filteredTracks)}
                style={{ padding: '14px', cursor: 'pointer', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', border: '1px solid rgba(255,255,255,0.07)' }}
              >
                <div>
                  <div style={{ position: 'relative', marginBottom: '12px' }}>
                    <img src={t.cover || '/assets/images/hero_music_1.png'} alt={t.title} style={{ width: '100%', height: '160px', objectFit: 'cover', borderRadius: '3px' }} />
                    <span style={{ position: 'absolute', top: '8px', right: '8px', background: 'rgba(6,8,19,0.85)', color: '#00f2fe', padding: '3px 7px', borderRadius: '3px', fontSize: '9px', fontWeight: 800 }}>
                      24-BIT FLAC
                    </span>
                  </div>
                  <div style={{ fontSize: '14px', fontWeight: 800, color: '#fff', marginBottom: '3px' }}>{t.title}</div>
                  <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '10px' }}>{t.artist} • <span style={{ color: '#00f2fe' }}>{t.genre || 'Afro-Fusion'}</span></div>
                </div>
                <button
                  type="button"
                  style={{ width: '100%', padding: '8px', borderRadius: '3px', background: 'rgba(0,242,254,0.14)', color: '#00f2fe', border: '1px solid rgba(0,242,254,0.3)', fontSize: '11px', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                >
                  <RiPlayFill size={14} /> Stream Master
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activePodcasterEpkShow && (
        <PodcasterEpkModal
          show={activePodcasterEpkShow}
          onClose={() => setActivePodcasterEpkShow(null)}
          onPlayEpisode={(ep) => onPlayTrack && onPlayTrack(ep)}
        />
      )}
    </div>
  );
}

function ConsumerRadioNodePanel({ tracks = [], onPlayTrack }) {
  const stations = [
    { id: 'st-1', name: 'Nairobi Cyberwave 24-Bit FM', genre: 'Afro-House & Electronic', listeners: '1,420 listening', accent: '#00f2fe' },
    { id: 'st-2', name: 'Lagos Midnight Cruise', genre: 'Afrobeats & Alté', listeners: '2,890 listening', accent: '#a855f7' },
    { id: 'st-3', name: 'Jozi Log Drum Underground', genre: 'Private School Amapiano', listeners: '1,950 listening', accent: '#10b981' },
    { id: 'st-4', name: 'Diaspora Bassline (London • ATL)', genre: 'Afro-Swing & R&B', listeners: '1,180 listening', accent: '#f59e0b' },
  ];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="dashboard-card">
        <span style={{ fontSize: '10px', fontWeight: 800, color: '#00f2fe', textTransform: 'uppercase', letterSpacing: '1px' }}>Continuous Curated Channels</span>
        <h2 style={{ fontSize: '20px', fontWeight: 900, color: '#fff', margin: '4px 0' }}>Live 24-Bit Radio Nodes</h2>
        <p style={{ fontSize: '12.5px', color: '#94a3b8', margin: 0 }}>Non-stop lossless radio channels curated by regional tastemakers with zero ad interruptions.</p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
        {stations.map((s, idx) => (
          <div key={s.id} className="dashboard-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <span style={{ fontSize: '10px', fontWeight: 800, color: s.accent, background: 'rgba(255,255,255,0.05)', padding: '3px 8px', borderRadius: '3px' }}>● LIVE 24-BIT</span>
                <span style={{ fontSize: '11px', color: '#94a3b8' }}>{s.listeners}</span>
              </div>
              <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#fff', margin: '0 0 4px' }}>{s.name}</h3>
              <p style={{ fontSize: '12px', color: '#cbd5e1', margin: '0 0 16px' }}>{s.genre}</p>
            </div>
            <button
              type="button"
              onClick={() => tracks[idx % tracks.length] && onPlayTrack && onPlayTrack(tracks[idx % tracks.length], tracks)}
              style={{ width: '100%', padding: '9px', borderRadius: '3px', background: s.accent, color: '#060813', border: 'none', fontSize: '12px', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
            >
              <RiRadioFill size={14} /> Tune In Live
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function ConsumerLiveConcertsPanel({ userCredits = 600, setUserCredits }) {
  const { formatPrice } = useRegion ? useRegion() : { formatPrice: (v) => `$${v}` };
  const [notice, setNotice] = useState('');
  const [selectedEventDetail, setSelectedEventDetail] = useState(null);
  const [selectedTierIdx, setSelectedTierIdx] = useState(0);
  const [ticketQty, setTicketQty] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState('credits');

  const shows = [
    {
      id: 'ev-1',
      title: 'Ndufo — Nairobi Cyberdome Live',
      artist: 'Ndufo',
      subdomain: 'ndufo',
      date: 'SEP 18, 2026',
      time: '20:00 EAT',
      city: 'Nairobi, KE',
      venue: 'Nairobi Cyberdome Arena, Westlands',
      credits: 120,
      price_usd: 25,
      passCode: 'QR-NBO-849201',
      owned: true,
      banner: '/assets/images/hero_music_1.png',
      description: 'Headline 24-bit spatial audio live experience featuring Ndufo with full 12-piece Afro-House ensemble, live holographic visuals, and instant TunePay POS merch drops.',
      schedule: [
        { time: '19:00', title: 'VIP Doors & Soundcheck Lounge' },
        { time: '20:30', title: 'Opening Set: DJ Zinhle & Nairobi Underground' },
        { time: '22:00', title: 'Ndufo — Neon Safari 90-Minute Headline Set' }
      ],
      tiers: [
        { name: 'General Admission Arena Pass', price_usd: 25, credits: 120, perks: 'Arena floor access + Digital QR Pass' },
        { name: 'VIP Soundstage & Backstage Lounge', price_usd: 75, credits: 350, perks: 'Front-row pit + Backstage lounge + Lossless live stem drop' }
      ]
    },
    {
      id: 'ev-2',
      title: 'Aisha Okoro — London O2 Afro-Soul Night',
      artist: 'Aisha Okoro',
      subdomain: 'aishaokoro',
      date: 'OCT 04, 2026',
      time: '19:30 BST',
      city: 'London, UK',
      venue: 'O2 Forum Kentish Town, London',
      credits: 150,
      price_usd: 35,
      passCode: 'QR-LON-194028',
      owned: true,
      banner: '/assets/images/hero_music_2.png',
      description: 'An intimate orchestral Afro-Soul & Alté evening in London featuring unreleased acoustic arrangements and vinyl signing.',
      schedule: [
        { time: '18:30', title: 'Doors Open & Vinyl Listening Lounge' },
        { time: '20:00', title: 'Acoustic Quartet Prelude' },
        { time: '21:15', title: 'Aisha Okoro Headline Performance' }
      ],
      tiers: [
        { name: 'Standard Stall Pass', price_usd: 35, credits: 150, perks: 'Main stall access + Digital QR Pass' },
        { name: 'VIP Meet & Greet Package', price_usd: 95, credits: 450, perks: 'Signed vinyl + Priority entry + Meet & Greet' }
      ]
    },
    {
      id: 'ev-3',
      title: 'Lagos Amapiano & Alté Rooftop Festival',
      artist: 'Kofi Mensah & Friends',
      subdomain: 'kofimensah',
      date: 'NOV 14, 2026',
      time: '18:00 WAT',
      city: 'Lagos, NG',
      venue: 'Eko Atlantic Skydeck, Victoria Island',
      credits: 100,
      price_usd: 20,
      passCode: 'QR-LOS-553910',
      owned: false,
      banner: '/assets/images/hero_music_3.png',
      description: 'Sunset-to-sunrise rooftop festival uniting West African Highlife, Alté, and Private School Amapiano log-drum pioneers.',
      schedule: [
        { time: '18:00', title: 'Sunset Rooftop Sessions' },
        { time: '21:00', title: 'Amapiano vs. Afro-Tech Soundclash' },
        { time: '23:30', title: 'Kofi Mensah & Special Guests Live' }
      ],
      tiers: [
        { name: 'Festival General Pass', price_usd: 20, credits: 100, perks: 'Full skydeck access + RFID Wristband' },
        { name: 'VVIP Cabana & Artist Deck', price_usd: 80, credits: 400, perks: 'Private table + Artist deck access + Merch pack' }
      ]
    },
  ];

  if (selectedEventDetail) {
    const activeTier = (selectedEventDetail.tiers && selectedEventDetail.tiers[selectedTierIdx]) || {
      name: 'General Admission',
      price_usd: selectedEventDetail.price_usd || 25,
      credits: selectedEventDetail.credits || 120,
      perks: 'Full event entry + Digital QR Pass'
    };

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }} data-testid="event-detail-page">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <button
            type="button"
            onClick={() => setSelectedEventDetail(null)}
            style={{ padding: '8px 16px', borderRadius: '3px', background: 'rgba(255,255,255,0.06)', color: '#fff', border: '1px solid rgba(255,255,255,0.14)', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
          >
            ← Back to All Live Shows &amp; Passes
          </button>
          <a
            href={`#/epk/${selectedEventDetail.subdomain || 'ndufo'}`}
            style={{ padding: '8px 14px', borderRadius: '3px', background: 'rgba(0,242,254,0.14)', color: '#00f2fe', border: '1px solid rgba(0,242,254,0.35)', fontSize: '12px', fontWeight: 800, textDecoration: 'none' }}
          >
            🌐 View Artist EPK ({selectedEventDetail.artist})
          </a>
        </div>

        {notice && (
          <div style={{ padding: '12px 16px', borderRadius: '3px', background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.35)', color: '#6ee7b7', fontSize: '12.5px', fontWeight: 700 }}>
            {notice}
          </div>
        )}

        <div className="dashboard-card" style={{ padding: '24px', border: '1px solid rgba(245,158,11,0.3)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
            <div>
              <img src={selectedEventDetail.banner} alt={selectedEventDetail.title} style={{ width: '100%', height: '220px', objectFit: 'cover', borderRadius: '3px', marginBottom: '16px' }} />
              <span style={{ fontSize: '10px', fontWeight: 800, color: '#f59e0b', background: 'rgba(245,158,11,0.12)', padding: '3px 8px', borderRadius: '3px' }}>
                {selectedEventDetail.date} • {selectedEventDetail.time}
              </span>
              <h2 style={{ fontSize: '22px', fontWeight: 900, color: '#fff', margin: '10px 0 6px' }}>{selectedEventDetail.title}</h2>
              <div style={{ fontSize: '13px', color: '#00f2fe', fontWeight: 700, marginBottom: '12px' }}>
                📍 {selectedEventDetail.venue} ({selectedEventDetail.city})
              </div>
              <p style={{ fontSize: '13px', color: '#cbd5e1', lineHeight: 1.6, marginBottom: '18px' }}>
                {selectedEventDetail.description}
              </p>

              <h4 style={{ fontSize: '13px', fontWeight: 800, color: '#fff', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: '10px' }}>
                Run of Show &amp; Stage Schedule
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {(selectedEventDetail.schedule || []).map((slot, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '3px', fontSize: '12px' }}>
                    <strong style={{ color: '#f59e0b' }}>{slot.time}</strong>
                    <span style={{ color: '#e2e8f0' }}>{slot.title}</span>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ background: '#070b16', padding: '20px', borderRadius: '3px', border: '1px solid rgba(255,255,255,0.08)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <h3 style={{ fontSize: '17px', fontWeight: 900, color: '#fff', margin: '0 0 6px' }}>Select Ticket Tier &amp; Checkout</h3>
                <p style={{ fontSize: '12px', color: '#94a3b8', margin: '0 0 16px' }}>
                  Instant cryptographic QR concert pass issued directly to your TuneStream Live Wallet.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' }}>
                  {(selectedEventDetail.tiers || []).map((tier, idx) => (
                    <div
                      key={idx}
                      onClick={() => setSelectedTierIdx(idx)}
                      style={{
                        padding: '12px',
                        borderRadius: '3px',
                        border: selectedTierIdx === idx ? '1.5px solid #f59e0b' : '1px solid rgba(255,255,255,0.1)',
                        background: selectedTierIdx === idx ? 'rgba(245,158,11,0.12)' : 'rgba(255,255,255,0.02)',
                        cursor: 'pointer'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                        <strong style={{ color: '#fff', fontSize: '13px' }}>{tier.name}</strong>
                        <span style={{ color: '#f59e0b', fontWeight: 900, fontSize: '14px' }}>
                          {formatPrice(tier.price_usd)} <span style={{ fontSize: '11px', color: '#94a3b8' }}>({tier.credits} Credits)</span>
                        </span>
                      </div>
                      <div style={{ fontSize: '11.5px', color: '#cbd5e1' }}>{tier.perks}</div>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', fontSize: '11px', color: '#94a3b8', marginBottom: '4px', fontWeight: 700 }}>Quantity</label>
                    <select
                      value={ticketQty}
                      onChange={e => setTicketQty(Number(e.target.value))}
                      style={{ width: '100%', padding: '8px', background: '#090d1f', color: '#fff', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '3px', fontSize: '12px' }}
                    >
                      {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n} {n === 1 ? 'Pass' : 'Passes'}</option>)}
                    </select>
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', fontSize: '11px', color: '#94a3b8', marginBottom: '4px', fontWeight: 700 }}>Payment Method</label>
                    <select
                      value={paymentMethod}
                      onChange={e => setPaymentMethod(e.target.value)}
                      style={{ width: '100%', padding: '8px', background: '#090d1f', color: '#fff', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '3px', fontSize: '12px' }}
                    >
                      <option value="credits">TM Credits ({userCredits} avail)</option>
                      <option value="mpesa">M-Pesa Express STK</option>
                      <option value="card">TunePay Card / Apple Pay</option>
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderTop: '1px solid rgba(255,255,255,0.08)', marginBottom: '12px', fontSize: '13px' }}>
                  <span style={{ color: '#94a3b8' }}>Total Settlement:</span>
                  <strong style={{ color: '#10b981' }}>
                    {formatPrice(activeTier.price_usd * ticketQty)} ({activeTier.credits * ticketQty} TM Credits)
                  </strong>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const totalCreds = activeTier.credits * ticketQty;
                    if (paymentMethod === 'credits' && setUserCredits) {
                      setUserCredits(Math.max(0, userCredits - totalCreds));
                    }
                    setNotice(`✓ Purchased ${ticketQty}x ${activeTier.name} for ${selectedEventDetail.title}! Digital Pass ID: ${selectedEventDetail.passCode} active in wallet.`);
                  }}
                  style={{ width: '100%', padding: '12px', borderRadius: '3px', background: '#f59e0b', color: '#060813', border: 'none', fontSize: '13px', fontWeight: 900, cursor: 'pointer' }}
                >
                  Purchase &amp; Mint QR Event Pass →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="dashboard-card">
        <span style={{ fontSize: '10px', fontWeight: 800, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '1px' }}>TuneStream Live Pass Wallet</span>
        <h2 style={{ fontSize: '20px', fontWeight: 900, color: '#fff', margin: '4px 0' }}>Live Shows &amp; VIP Tour Passes</h2>
        <p style={{ fontSize: '12.5px', color: '#94a3b8', margin: 0 }}>Click any event card to open the comprehensive Event Page with full run-of-show schedule, ticket tiers, and instant pass purchase.</p>
      </div>
      {notice && (
        <div style={{ padding: '12px 16px', borderRadius: '3px', background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.35)', color: '#6ee7b7', fontSize: '12.5px', fontWeight: 700 }}>
          {notice}
        </div>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
        {shows.map(s => (
          <div
            key={s.id}
            className="dashboard-card"
            onClick={() => { setSelectedEventDetail(s); setSelectedTierIdx(0); }}
            style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', border: '1px solid rgba(255,255,255,0.08)', cursor: 'pointer' }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <span style={{ fontSize: '10px', fontWeight: 800, color: s.owned ? '#10b981' : '#f59e0b', background: 'rgba(255,255,255,0.05)', padding: '3px 8px', borderRadius: '3px' }}>
                  {s.owned ? '✓ VIP PASS IN WALLET' : `FROM ${formatPrice(s.price_usd)} • ${s.credits} CREDITS`}
                </span>
                <span style={{ fontSize: '11px', color: '#94a3b8' }}>{s.date}</span>
              </div>
              <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#fff', margin: '0 0 4px' }}>{s.title}</h3>
              <p style={{ fontSize: '12px', color: '#cbd5e1', margin: '0 0 12px' }}>{s.venue} • {s.city}</p>
              <div style={{ padding: '8px 10px', borderRadius: '3px', background: 'rgba(0,242,254,0.06)', border: '1px solid rgba(0,242,254,0.18)', fontFamily: 'monospace', fontSize: '11px', color: '#00f2fe', marginBottom: '14px' }}>
                Pass ID: {s.passCode}
              </div>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedEventDetail(s);
                setSelectedTierIdx(0);
              }}
              style={{ width: '100%', padding: '9px', borderRadius: '3px', background: '#f59e0b', color: '#060813', border: 'none', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
            >
              View Event Page &amp; Purchase Passes →
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function ConsumerPreferencesPanel({ sessionUser }) {
  const allGenres = ['Afrobeats', 'Amapiano', 'Afro-House', 'Alté & R&B', 'Hip-Hop & Drill', 'Bongo Flava', 'Gengetone', 'Afro-Gospel'];
  const [selectedGenres, setSelectedGenres] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('tunestream_listener_onboarding') || 'null');
      return saved?.genres?.length ? saved.genres : ['Afrobeats', 'Amapiano', 'Afro-House', 'Alté & R&B'];
    } catch {
      if (sessionUser?.role === 'media_house' || sessionUser?.role === 'media') {
      return [
        {
          id: 'mh_notif_playout',
          title: 'Broadcast Playout & Rotation Queue Active',
          body: 'Manage live FM/TV rotation tiers, dayparting slots, and SHA-256 airplay certificates.',
          actionText: 'Open Playout',
          actionType: 'navigate',
          targetTab: 'media-house',
          targetSubTab: 'queue',
          read: false,
          at: 'Just now'
        },
        {
          id: 'mh_notif_cues',
          title: 'Statutory PRO Cue Sheets Ready',
          body: 'Generate and export certified MCSK, SAMRO, ASCAP, and BMI broadcast cue sheets.',
          actionText: 'Cue Sheets',
          actionType: 'navigate',
          targetTab: 'media-house',
          targetSubTab: 'cue_sheets',
          read: false,
          at: '5m ago'
        },
        {
          id: 'mh_notif_ads',
          title: 'Commercial Ad Flights & Sponsorships',
          body: 'Schedule brand audio flights and monitor broadcast ad pacing across channels.',
          actionText: 'Manage Ads',
          actionType: 'navigate',
          targetTab: 'corporate-ads',
          read: false,
          at: '20m ago'
        },
        {
          id: 'mh_notif_sync',
          title: 'Pre-Cleared Sync & Stems Vault',
          body: 'Browse 100% cleared broadcast stems and radio edits for immediate rotation.',
          actionText: 'Browse Sync',
          actionType: 'navigate',
          targetTab: 'sync',
          read: false,
          at: '1h ago'
        }
      ];
    }
    if (sessionUser?.role === 'supervisor' || sessionUser?.role === 'studio') {
      return [
        {
          id: 'sup_notif_brief',
          title: 'Post a Sync Brief (0 Credits)',
          body: 'Publish film, TV, or commercial briefs directly to pre-cleared creators.',
          actionText: 'Open Sync Hub',
          actionType: 'navigate',
          targetTab: 'sync',
          read: false,
          at: 'Just now'
        },
        {
          id: 'sup_notif_escrow',
          title: 'Escrow & 1-Stop License Vault',
          body: 'Review executed sync agreements and 90/10 TuneLedger split waterfalls.',
          actionText: 'View Contracts',
          actionType: 'navigate',
          targetTab: 'escrow',
          read: false,
          at: '15m ago'
        }
      ];
    }
    return ['Afrobeats', 'Amapiano', 'Afro-House', 'Alté & R&B'];
    }
  });
  const [savedBanner, setSavedBanner] = useState('');

  const toggleGenre = (g) => {
    setSelectedGenres(prev => prev.includes(g) ? prev.filter(x => x !== g) : [...prev, g]);
  };

  const handleSaveTaste = () => {
    try {
      localStorage.setItem('tunestream_listener_onboarding', JSON.stringify({ genres: selectedGenres, updatedAt: new Date().toISOString() }));
    } catch (_) {}
    setSavedBanner('✓ Listener Taste DNA saved! Your Daily Personalized Mix and autoplay station have been updated.');
    setTimeout(() => setSavedBanner(''), 4000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="dashboard-card">
        <span style={{ fontSize: '10px', fontWeight: 800, color: '#00f2fe', textTransform: 'uppercase', letterSpacing: '1px' }}>Complete Listener Personalization</span>
        <h2 style={{ fontSize: '20px', fontWeight: 900, color: '#fff', margin: '4px 0' }}>Taste DNA & Audio Preferences</h2>
        <p style={{ fontSize: '12.5px', color: '#94a3b8', margin: 0 }}>Select the genres and moods that power your automatic TuneStream personalized mix on every visit.</p>
      </div>
      {savedBanner && (
        <div style={{ padding: '12px 16px', borderRadius: '3px', background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.35)', color: '#6ee7b7', fontSize: '12.5px', fontWeight: 700 }}>
          {savedBanner}
        </div>
      )}
      <div className="dashboard-card">
        <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#fff', margin: '0 0 12px' }}>Your Active Genre DNA</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '20px' }}>
          {allGenres.map(g => {
            const active = selectedGenres.includes(g);
            return (
              <button
                key={g}
                type="button"
                onClick={() => toggleGenre(g)}
                style={{
                  padding: '9px 16px',
                  borderRadius: '3px',
                  border: active ? '1px solid #00f2fe' : '1px solid rgba(255,255,255,0.12)',
                  background: active ? 'rgba(0,242,254,0.15)' : 'rgba(255,255,255,0.03)',
                  color: active ? '#00f2fe' : '#cbd5e1',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                {active ? `✓ ${g}` : g}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={handleSaveTaste}
          style={{ padding: '10px 20px', borderRadius: '3px', background: '#00f2fe', color: '#060813', border: 'none', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
        >
          Save Listener Taste DNA
        </button>
      </div>
    </div>
  );
}

function ConsumerHomeOverviewPanel({ sessionUser, tracks = [], userCredits = 600, setUserCredits, setActiveTab, onPlayTrack, onOpenCreditReload }) {
  const navigate = useNavigate();
  const savedTaste = (() => {
    try { return JSON.parse(localStorage.getItem('tunestream_listener_onboarding') || 'null'); } catch { return null; }
  })();
  const favoriteGenres = savedTaste?.genres?.length ? savedTaste.genres : ['Afrobeats', 'Amapiano', 'Afro-House', 'Alté & R&B'];
  const recommendedTracks = tracks.slice(0, 6);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }} data-testid="tunestream-listener-home-panel">
      <div className="dashboard-card" style={{ background: 'linear-gradient(135deg, rgba(34,211,238,0.12) 0%, rgba(168,85,247,0.10) 50%, rgba(15,23,42,0.95) 100%)', border: '1px solid rgba(34,211,238,0.25)', padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 10px', borderRadius: '3px', background: 'rgba(34,211,238,0.15)', color: 'var(--cyan)', fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '10px' }}>
              <RiHeadphoneFill size={12} /> TuneStream Personal Audio Engine • 24-Bit / 96kHz FLAC
            </div>
            <h2 style={{ fontSize: '24px', fontWeight: 900, color: '#fff', margin: '0 0 6px' }}>
              Welcome back, {sessionUser?.name || 'Music Lover'}
            </h2>
            <p style={{ fontSize: '13px', color: '#cbd5e1', margin: 0, maxWidth: '640px', lineHeight: '1.5' }}>
              Your personal listening station is tuned to <strong style={{ color: 'var(--cyan)' }}>{favoriteGenres.join(' • ')}</strong>. Zero monthly subscriptions — your non-expiring TM Credits unlock studio-master FLAC streams, offline crates, and direct artist tipping.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => recommendedTracks[0] && onPlayTrack && onPlayTrack(recommendedTracks[0], recommendedTracks)}
              style={{ background: 'var(--cyan)', color: '#090d1f', border: 'none', padding: '10px 18px', borderRadius: '3px', fontSize: '12px', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <RiPlayFill size={16} /> Play Personalized Mix
            </button>
            <button
              type="button"
              onClick={() => navigate('/native-apps/tunestream?view=explore')}
              style={{ background: 'rgba(255,255,255,0.06)', color: '#fff', border: '1px solid rgba(255,255,255,0.15)', padding: '10px 16px', borderRadius: '3px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
            >
              Explore Full Catalog
            </button>
          </div>
        </div>
      </div>

      <div className="dashboard-grid-3">
        <div className="dashboard-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div className="stat-label">Non-Expiring Listener Wallet</div>
            <div className="stat-value" style={{ color: 'var(--cyan)' }}>{userCredits} TM Credits</div>
            <div className="stat-trend">✨ No monthly subscription • Never expires</div>
          </div>
          <button
            type="button"
            onClick={() => onOpenCreditReload ? onOpenCreditReload('Top-Up Listener TM Credits') : window.dispatchEvent(new CustomEvent('tunemavens-prompt-credit-reload', { detail: { reason: 'Top-Up Listener TM Credits', suggestedPackageId: 'starter-floor' } }))}
            className="btn-primary"
            style={{ width: '100%', marginTop: '14px', padding: '7px', fontSize: '11px', borderRadius: '3px', cursor: 'pointer' }}
          >
            + Top Up TM Credits
          </button>
        </div>

        <div className="dashboard-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div className="stat-label">Saved Crates & Offline Vault</div>
            <div className="stat-value">14 Tracks • 1.4 GB</div>
            <div className="stat-trend" style={{ color: '#10b981' }}>✓ 24-Bit Lossless FLAC Cached</div>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('library')}
            className="plan-btn outline"
            style={{ width: '100%', marginTop: '14px', padding: '7px', fontSize: '11px', borderRadius: '3px', cursor: 'pointer', border: '1px solid rgba(255,255,255,0.12)', color: '#fff' }}
          >
            Open My Library & Crates
          </button>
        </div>

        <div className="dashboard-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div className="stat-label">Direct Artist Support & Passes</div>
            <div className="stat-value">3 Artists • 2 VIP Passes</div>
            <div className="stat-trend" style={{ color: '#a855f7' }}>💜 100% Direct-to-Creator Tipping</div>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('tips')}
            className="plan-btn outline"
            style={{ width: '100%', marginTop: '14px', padding: '7px', fontSize: '11px', borderRadius: '3px', cursor: 'pointer', border: '1px solid rgba(255,255,255,0.12)', color: '#fff' }}
          >
            Manage Tips & Artist Support
          </button>
        </div>
      </div>

      <div className="dashboard-overview-charts-grid">
        <div className="dashboard-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <div>
              <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#fff', margin: 0 }}>Your Daily Tailored Crate</h3>
              <p style={{ fontSize: '11px', color: '#94a3b8', margin: '2px 0 0' }}>Curated automatically from your taste DNA and lossless listening history</p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('library')}
              style={{ background: 'transparent', border: '1px solid rgba(34,211,238,0.3)', color: 'var(--cyan)', padding: '5px 12px', borderRadius: '3px', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}
            >
              My Crates →
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: '12px' }}>
            {recommendedTracks.map((t, idx) => (
              <div
                key={t.id || idx}
                onClick={() => onPlayTrack && onPlayTrack(t, recommendedTracks)}
                style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px', borderRadius: '3px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', cursor: 'pointer' }}
              >
                <img src={t.cover || '/assets/images/hero_music_1.png'} alt={t.title} style={{ width: '46px', height: '46px', borderRadius: '3px', objectFit: 'cover', flexShrink: 0 }} />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.title}</div>
                  <div style={{ fontSize: '11px', color: '#94a3b8', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.artist}</div>
                  <div style={{ fontSize: '9px', color: 'var(--cyan)', fontWeight: 700, marginTop: '2px' }}>{t.genre || '24-Bit FLAC'}</div>
                </div>
                <div style={{ width: '28px', height: '28px', borderRadius: '3px', background: 'rgba(34,211,238,0.14)', color: 'var(--cyan)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <RiPlayFill size={15} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="dashboard-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#fff', margin: '0 0 12px' }}>Listener Apps & Quick Actions</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setActiveTab('stream-controls')}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '11px 12px', borderRadius: '3px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', cursor: 'pointer', textAlign: 'left' }}
              >
                <div>
                  <div style={{ fontSize: '12px', fontWeight: 700 }}>24-Bit Studio EQ & DAC</div>
                  <div style={{ fontSize: '10px', color: '#94a3b8' }}>Lossless FLAC, crossfade & output routing</div>
                </div>
                <RiEqualizerFill size={16} color="var(--cyan)" />
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('listener-apps')}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '11px 12px', borderRadius: '3px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', cursor: 'pointer', textAlign: 'left' }}
              >
                <div>
                  <div style={{ fontSize: '12px', fontWeight: 700 }}>Listener Apps Suite</div>
                  <div style={{ fontSize: '10px', color: '#94a3b8' }}>Mobile Hi-Fi, Desktop DAC & CarPlay</div>
                </div>
                <RiApps2Fill size={16} color="#a855f7" />
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('device-sync')}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '11px 12px', borderRadius: '3px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', cursor: 'pointer', textAlign: 'left' }}
              >
                <div>
                  <div style={{ fontSize: '12px', fontWeight: 700 }}>Mobile & 8GB Offline Cache</div>
                  <div style={{ fontSize: '10px', color: '#94a3b8' }}>Sync crates for offline flight playback</div>
                </div>
                <RiSmartphoneFill size={16} color="#10b981" />
              </button>
            </div>
          </div>
          <div style={{ marginTop: '14px', padding: '10px 12px', borderRadius: '3px', background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', fontSize: '11px', color: '#a7f3d0' }}>
            ✓ Connected to TuneStream Hi-Fi Engine (Zero monthly fees)
          </div>
        </div>
      </div>
    </div>
  );
}

function ConsumerListenerAppsPanel({ setActiveTab }) {
  const navigate = useNavigate();
  const apps = [
    {
      id: 'tunestream-mobile',
      name: 'TuneStream Mobile (iOS & Android)',
      tagline: 'Lossless 24-Bit/96kHz FLAC & 8GB Smart Offline Crate Cache',
      badge: 'Installed • Active',
      accent: 'var(--cyan)',
      features: [
        '8GB Smart Offline Vault for zero-buffering flight & commute playback',
        'Personalized Daily Crate & Taste DNA mood discovery engine',
        'One-tap mid-song direct artist tipping with non-expiring TM Credits'
      ],
      ctaLabel: 'Manage Offline Cache & Sync',
      onAction: () => setActiveTab('device-sync')
    },
    {
      id: 'tunestream-desktop-dac',
      name: 'TuneStream Studio Desktop & DAC Bridge',
      tagline: 'Bit-Perfect USB DAC Passthrough & 10-Band Parametric Studio EQ',
      badge: 'Ready to Pair',
      accent: '#a855f7',
      features: [
        'Exclusive-mode CoreAudio / WASAPI hardware USB DAC output',
        '10-Band Studio EQ with custom genre & headphone calibration curves',
        'Zero-compression 24-bit/96kHz master stream verification'
      ],
      ctaLabel: 'Configure 24-Bit Studio EQ',
      onAction: () => setActiveTab('stream-controls')
    },
    {
      id: 'tunestream-live-carplay',
      name: 'TuneStream Live Pass & CarPlay',
      tagline: 'QR Concert Wallet, Backstage Fan Drops & In-Car Hi-Fi Audio',
      badge: 'Connected',
      accent: '#10b981',
      features: [
        'Instant QR Tour Pass wallet for verified venue entry & VIP merch',
        'Hands-free Apple CarPlay & Android Auto lossless crate browsing',
        'Live show setlist auto-save directly into your TuneStream Library'
      ],
      ctaLabel: 'Explore Live Shows & Passes',
      onAction: () => navigate('/native-apps/tunestream?view=tours')
    }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }} data-testid="tunestream-listener-apps-panel">
      <div className="dashboard-card" style={{ background: 'linear-gradient(135deg, rgba(34,211,238,0.08) 0%, rgba(15,23,42,0.95) 100%)', border: '1px solid rgba(34,211,238,0.2)' }}>
        <span style={{ fontSize: '10px', fontWeight: 800, color: 'var(--cyan)', textTransform: 'uppercase', letterSpacing: '1px' }}>TuneStream Listener Ecosystem</span>
        <h2 style={{ fontSize: '22px', fontWeight: 900, color: '#fff', margin: '4px 0 6px' }}>Listener Apps & Connected Audio Suite</h2>
        <p style={{ fontSize: '13px', color: '#cbd5e1', margin: 0 }}>
          All TuneStream apps are purpose-built for music listeners, audiophiles, and live concert fans. Sync your playlists, offline FLAC crates, and QR concert passes across every screen.
        </p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '18px' }}>
        {apps.map(app => (
          <div key={app.id} className="dashboard-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <span style={{ fontSize: '10px', fontWeight: 800, padding: '3px 8px', borderRadius: '3px', background: 'rgba(34,211,238,0.12)', color: app.accent, textTransform: 'uppercase' }}>{app.badge}</span>
                <RiHeadphoneFill size={18} color={app.accent} />
              </div>
              <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#fff', margin: '0 0 4px' }}>{app.name}</h3>
              <p style={{ fontSize: '12px', color: app.accent, fontWeight: 700, margin: '0 0 14px' }}>{app.tagline}</p>
              <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 18px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {app.features.map((f, i) => (
                  <li key={i} style={{ fontSize: '12px', color: '#cbd5e1', display: 'flex', alignItems: 'flex-start', gap: '8px', lineHeight: 1.4 }}>
                    <span style={{ color: app.accent, fontWeight: 800 }}>✓</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
            <button
              type="button"
              onClick={app.onAction}
              style={{ width: '100%', padding: '10px 14px', borderRadius: '3px', background: app.accent, color: '#090d1f', border: 'none', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
            >
              {app.ctaLabel} →
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function ConsumerDeviceSyncPanel({ tracks = [] }) {
  const [wifiAutoSync, setWifiAutoSync] = useState(true);
  const [flacOffline, setFlacOffline] = useState(true);
  const [syncNotice, setSyncNotice] = useState('');
  const [devices, setDevices] = useState([
    { id: 'dev-1', name: 'iPhone 16 Pro • TuneStream Mobile', status: 'Synced 2 mins ago', cache: '1.4 GB FLAC Cached', active: true },
    { id: 'dev-2', name: 'MacBook Pro Studio • USB DAC Bridge', status: 'Bit-Perfect 24-Bit/96kHz Active', cache: '0.8 GB Cached', active: true },
    { id: 'dev-3', name: 'Apple CarPlay • In-Car Hi-Fi', status: 'Last connected yesterday', cache: '320 kbps Stream', active: false },
  ]);

  const handleSyncNow = () => {
    setSyncNotice('✓ Synced 14 tracks (24-bit FLAC) & 2 QR Concert Passes across your paired listener devices.');
    setTimeout(() => setSyncNotice(''), 4000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }} data-testid="tunestream-device-sync-panel">
      <div className="dashboard-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <span style={{ fontSize: '10px', fontWeight: 800, color: 'var(--cyan)', textTransform: 'uppercase', letterSpacing: '1px' }}>8GB Smart Offline Vault</span>
          <h2 style={{ fontSize: '20px', fontWeight: 900, color: '#fff', margin: '4px 0' }}>Mobile & Device Offline Sync</h2>
          <p style={{ fontSize: '12.5px', color: '#94a3b8', margin: 0 }}>Cache your favorite crates in uncompressed 24-bit FLAC for zero-data flight and commute listening.</p>
        </div>
        <button
          type="button"
          onClick={handleSyncNow}
          style={{ background: 'var(--cyan)', color: '#090d1f', border: 'none', padding: '10px 18px', borderRadius: '3px', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
        >
          Sync Crates to Mobile Now
        </button>
      </div>

      {syncNotice && (
        <div style={{ padding: '12px 16px', borderRadius: '3px', background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.35)', color: '#6ee7b7', fontSize: '12.5px', fontWeight: 700 }}>
          {syncNotice}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
        <div className="dashboard-card">
          <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#fff', margin: '0 0 12px' }}>Offline Storage Allocation (2.2 GB / 8.0 GB)</h3>
          <div style={{ width: '100%', height: '10px', background: 'rgba(255,255,255,0.06)', borderRadius: '3px', overflow: 'hidden', marginBottom: '14px' }}>
            <div style={{ width: '28%', height: '100%', background: 'linear-gradient(90deg, var(--cyan), #a855f7)' }} />
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '12.5px', color: '#cbd5e1', marginBottom: '10px', cursor: 'pointer' }}>
            <input type="checkbox" checked={wifiAutoSync} onChange={e => setWifiAutoSync(e.target.checked)} />
            Auto-download Daily Personalized Mix over Wi-Fi
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '12.5px', color: '#cbd5e1', cursor: 'pointer' }}>
            <input type="checkbox" checked={flacOffline} onChange={e => setFlacOffline(e.target.checked)} />
            Store offline crates in 24-Bit / 96kHz Studio FLAC
          </label>
        </div>

        <div className="dashboard-card">
          <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#fff', margin: '0 0 12px' }}>Paired Listener Devices</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {devices.map(d => (
              <div key={d.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', borderRadius: '3px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#fff' }}>{d.name}</div>
                  <div style={{ fontSize: '11px', color: '#94a3b8' }}>{d.status} • <span style={{ color: 'var(--cyan)' }}>{d.cache}</span></div>
                </div>
                <span style={{ fontSize: '10px', fontWeight: 800, padding: '3px 8px', borderRadius: '3px', background: d.active ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.06)', color: d.active ? '#10b981' : '#94a3b8' }}>
                  {d.active ? 'Online' : 'Standby'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function ConsumerLibraryPanel() {
  const [tracks, setTracks] = useState([
    { id: 1, title: 'Nairobi Sunset', artist: 'Aisha Okoro', source: 'purchased', cached: true },
    { id: 2, title: 'Nairobi Cyberwave (Master Multitracks)', artist: 'Kip & The Mavens', source: 'purchased', cached: true },
    { id: 3, title: 'Mombasa Midnight', artist: 'DJ Afro', source: 'streamed', cached: true },
    { id: 4, title: 'Jozi Underground', artist: 'Lerato', source: 'purchased', cached: false },
  ]);

  const [subscribedCreators] = useState([
    { id: 'kip', name: 'Kip & The Mavens', subdomain: 'kip', genre: 'Afro-Synth', url: 'http://localhost:3000/#/epk/kip' },
    { id: 'aisha', name: 'Aisha Okoro', subdomain: 'aisha', genre: 'Afrobeat & R&B', url: 'http://localhost:3000/#/epk/aisha' }
  ]);

  const [purchasedTickets] = useState([
    { id: 'tkt1', show: 'Nairobi Cyberdome', date: 'SEP 18, 2026', qr: 'TKT-849201', tier: 'VIP Pass' },
    { id: 'tkt2', show: 'London O2 Academy', date: 'OCT 04, 2026', qr: 'TKT-194028', tier: 'General Admission' }
  ]);

  const toggleCache = (id) => setTracks(ts => ts.map(t => t.id === id ? { ...t, cached: !t.cached } : t));
  const removeTrack = (id) => setTracks(ts => ts.filter(t => t.id !== id));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Subscribed Creator Web Worlds Section */}
      <div className="dashboard-card">
        <PanelHeader title="My Subscribed Creator Web Worlds" desc="Creators you follow across the Intermaven Network with unified SSO access." />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px', marginTop: '12px' }}>
          {subscribedCreators.map(c => (
            <div key={c.id} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', padding: '14px', borderRadius: '4px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 'bold', color: '#fff', fontSize: '13px' }}>{c.name}</div>
                <div style={{ fontSize: '11px', color: 'var(--cyan)' }}>{c.genre}</div>
              </div>
              <a href={c.url} target="_blank" rel="noreferrer" className="btn-secondary" style={{ background: 'var(--cyan)', color: '#000', padding: '4px 10px', borderRadius: '3px', fontSize: '10.5px', fontWeight: 'bold', textDecoration: 'none' }}>
                Visit Web World 🌐
              </a>
            </div>
          ))}
        </div>
      </div>

      {/* Purchased Tickets & Digital Vault */}
      <div className="dashboard-card">
        <PanelHeader title="My Digital Artifacts & Tour Passes" desc="Verified ticket entry passes and multitrack WAV stem collections." />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px', marginTop: '12px' }}>
          {purchasedTickets.map(t => (
            <div key={t.id} style={{ background: 'rgba(34, 211, 238, 0.05)', border: '1px solid rgba(34, 211, 238, 0.2)', padding: '14px', borderRadius: '4px' }}>
              <div style={{ fontWeight: 'bold', color: '#fff', fontSize: '13px' }}>🎟️ {t.show}</div>
              <div style={{ fontSize: '11px', color: 'var(--mu)', marginTop: '2px' }}>{t.date} • {t.tier}</div>
              <div style={{ marginTop: '8px', fontSize: '11px', color: 'var(--cyan)', fontWeight: 'bold', fontFamily: 'monospace' }}>Pass Code: {t.qr}</div>
            </div>
          ))}
        </div>
      </div>

      {/* TuneStream Playlists & Audio Tracks */}
      <div className="dashboard-card">
        <PanelHeader title="TuneStream Saved Playlists & Audio Vault" desc="Manage offline cached audio and TuneStream playlists." />
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', marginTop: '12px' }}>
          <thead>
            <tr style={{ textAlign: 'left', color: '#94a3b8', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              <th style={{ padding: '10px 8px' }}>Track</th>
              <th style={{ padding: '10px 8px' }}>Artist</th>
              <th style={{ padding: '10px 8px' }}>Source</th>
              <th style={{ padding: '10px 8px' }}>Offline cache</th>
              <th style={{ padding: '10px 8px' }}></th>
            </tr>
          </thead>
          <tbody>
            {tracks.map(t => (
              <tr key={t.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }} data-testid={`library-row-${t.id}`}>
                <td style={{ padding: '10px 8px', color: '#f1f5f9' }}>{t.title}</td>
                <td style={{ padding: '10px 8px', color: '#cbd5e1' }}>{t.artist}</td>
                <td style={{ padding: '10px 8px', color: '#94a3b8', textTransform: 'uppercase', fontSize: '11px', letterSpacing: '0.5px' }}>{t.source}</td>
                <td style={{ padding: '10px 8px' }}>
                  <button onClick={() => toggleCache(t.id)} className="plan-btn outline" style={{ padding: '4px 10px', fontSize: '11px' }} data-testid={`library-cache-${t.id}`}>
                    {t.cached ? 'Cached ✓' : 'Cache'}
                  </button>
                </td>
                <td style={{ padding: '10px 8px' }}>
                  <button onClick={() => removeTrack(t.id)} style={{ background: 'transparent', border: 'none', color: '#f87171', cursor: 'pointer', fontSize: '11px' }} data-testid={`library-remove-${t.id}`}>Remove</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p style={{ fontSize: '11px', color: '#64748b', marginTop: '14px' }}>Storage used: 1.4 GB / 8 GB</p>
      </div>

    </div>
  );
}

function ConsumerTipsPanel() {
  const [defaultTip, setDefaultTip] = useState(1);
  const tipOptions = [
    { usd: 1, kes: 50, label: 'KSh 50+ ($1+)', isMin: true },
    { usd: 2, kes: 100, label: 'KSh 100+ ($2+)' },
    { usd: 5, kes: 250, label: 'KSh 250+ ($5+)' },
    { usd: 10, kes: 500, label: 'KSh 500+ ($10+)' }
  ];
  const history = [
    { id: 1, to: 'Aisha Okoro', amount: 'KSh 250+ ($5.00+)', date: '2026-06-28', kind: 'tip' },
    { id: 2, to: 'Caleb', amount: 'KSh 100+ ($2.00+)', date: '2026-06-26', kind: 'tip' },
    { id: 3, to: 'DJ Afro', amount: '$12.99', date: '2026-06-20', kind: 'purchase' },
  ];
  return (
    <div className="dashboard-card">
      <PanelHeader title="Tips & Purchases" desc="Configure your default tip amount and review what you've sent through the Compensation Engine. All creator tipping starts at KSh 50+ or USD $1+." />
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <label style={{ fontSize: '12px', color: '#94a3b8' }}>Default Tip Amount (Min. KSh 50+ / USD $1+):</label>
        {tipOptions.map(opt => (
          <button 
            key={opt.usd} 
            onClick={() => setDefaultTip(opt.usd)} 
            className={defaultTip === opt.usd ? 'btn-primary' : 'plan-btn outline'} 
            style={{ padding: '6px 14px', fontSize: '12px' }} 
            data-testid={`tip-default-${opt.usd}`}
            title={`Tip preset starting at ${opt.label}`}
          >
            {opt.label}
          </button>
        ))}
      </div>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {history.map(h => (
          <li key={h.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.04)', fontSize: '13px' }}>
            <span style={{ color: '#f1f5f9' }}>{h.kind === 'tip' ? '💸 Tip to' : '🛒 Purchase from'} <strong>{h.to}</strong></span>
            <span style={{ color: '#94a3b8' }}>{typeof h.amount === 'number' ? `$${h.amount.toFixed(2)}` : h.amount} · {h.date}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ConsumerStreamControlsPanel() {
  const [quality, setQuality] = useState('hq');
  const [dataSaver, setDataSaver] = useState(false);
  const [crossfade, setCrossfade] = useState(4);
  const devices = [
    { id: 1, name: 'iPhone 15 · Aisha', last: '2 min ago', active: true },
    { id: 2, name: 'Pixel 9 · field unit', last: '3 days ago', active: false },
  ];
  return (
    <div className="dashboard-card">
      <PanelHeader title="Player & Devices" desc="Tune the streaming experience and review which devices are signed in to your account." />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
        <div>
          <label style={{ fontSize: '11px', color: '#94a3b8', display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Default playback quality</label>
          <select value={quality} onChange={(e) => setQuality(e.target.value)} className="form-control" style={{ width: '100%', background: '#0a0f1d', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', fontSize: '13px', padding: '10px' }} data-testid="stream-quality-select">
            <option value="standard">Standard · 128 kbps</option>
            <option value="hq">HQ · 320 kbps</option>
            <option value="lossless">Lossless · FLAC</option>
          </select>
        </div>
        <div>
          <label style={{ fontSize: '11px', color: '#94a3b8', display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Crossfade (seconds)</label>
          <input type="range" min="0" max="12" value={crossfade} onChange={(e) => setCrossfade(Number(e.target.value))} style={{ width: '100%' }} data-testid="stream-crossfade-range" />
          <span style={{ fontSize: '12px', color: '#94a3b8' }}>{crossfade}s</span>
        </div>
      </div>
      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#cbd5e1', marginBottom: '20px' }}>
        <input type="checkbox" checked={dataSaver} onChange={(e) => setDataSaver(e.target.checked)} data-testid="stream-data-saver" />
        Data-saver mode (cap streaming at 96 kbps on cellular)
      </label>
      <h4 style={{ fontSize: '13px', color: '#f1f5f9', margin: '20px 0 10px' }}>Signed-in devices</h4>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {devices.map(d => (
          <li key={d.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.04)', fontSize: '13px' }}>
            <div>
              <span style={{ color: '#f1f5f9' }}>{d.name}</span>
              <span style={{ color: '#64748b', fontSize: '11px', marginLeft: '10px' }}>{d.last}</span>
            </div>
            <button className="plan-btn outline" style={{ padding: '6px 12px', fontSize: '11px' }} data-testid={`stream-device-revoke-${d.id}`}>{d.active ? 'Sign out' : 'Removed'}</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PosInventoryPanel() {
  const [items, setItems] = useState([
    { id: 1, sku: 'TSH-BLK-M', name: 'Tour T-shirt (Black, M)', price: 24.99, stock: 42 },
    { id: 2, sku: 'VNL-NS-01', name: 'Nairobi Sunset Vinyl', price: 39.99, stock: 8 },
    { id: 3, sku: 'TKT-VIP', name: 'VIP Ticket', price: 89.99, stock: 16 },
    { id: 4, sku: 'TSH-WHT-L', name: 'Tour T-shirt (White, L)', price: 24.99, stock: 15 },
    { id: 5, sku: 'VNL-LL-02', name: 'Lagos Lights Vinyl', price: 34.99, stock: 3 },
    { id: 6, sku: 'TKT-GEN', name: 'General Admission Ticket', price: 29.99, stock: 150 },
    { id: 7, sku: 'CAP-BLK-OS', name: 'TuneMavens Black Cap', price: 19.99, stock: 25 }
  ]);

  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  const adjustStock = (id, delta) => setItems(its => its.map(i => i.id === id ? { ...i, stock: Math.max(0, i.stock + delta) } : i));

  const filtered = items.filter(i => 
    i.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
    i.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const paginatedItems = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="dashboard-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
        <PanelHeader title="POS Inventory" desc="Manage SKUs, prices, and live stock counts for the M-Pesa POS app. Updates sync to every paired device." />
        <DashboardSearchBar value={searchQuery} onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }} placeholder="Search inventory..." />
      </div>
      
      {filtered.length === 0 ? (
        <p style={{ color: '#cbd5e1', textAlign: 'center', padding: '24px' }}>No inventory items matched your search query.</p>
      ) : (
        <>
          <div className="dashboard-table-responsive" style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ textAlign: 'left', color: '#94a3b8', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  <th style={{ padding: '10px 8px' }}>SKU</th>
                  <th style={{ padding: '10px 8px' }}>Item</th>
                  <th style={{ padding: '10px 8px' }}>Price</th>
                  <th style={{ padding: '10px 8px' }}>Stock</th>
                  <th style={{ padding: '10px 8px' }}></th>
                </tr>
              </thead>
              <tbody>
                {paginatedItems.map(i => (
                  <tr key={i.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }} data-testid={`pos-item-row-${i.id}`}>
                    <td style={{ padding: '10px 8px', color: '#cbd5e1', fontFamily: 'monospace', fontSize: '12px' }}>{i.sku}</td>
                    <td style={{ padding: '10px 8px', color: '#f1f5f9' }}>{i.name}</td>
                    <td style={{ padding: '10px 8px', color: '#cbd5e1' }}>${i.price.toFixed(2)}</td>
                    <td style={{ padding: '10px 8px', color: i.stock < 10 ? '#f59e0b' : '#10b981', fontWeight: 700 }}>{i.stock}</td>
                    <td style={{ padding: '10px 8px', display: 'flex', gap: '6px' }}>
                      <button className="plan-btn outline" style={{ padding: '4px 10px', fontSize: '11px' }} onClick={() => adjustStock(i.id, -1)} data-testid={`pos-stock-dec-${i.id}`}>−</button>
                      <button className="plan-btn outline" style={{ padding: '4px 10px', fontSize: '11px' }} onClick={() => adjustStock(i.id, +1)} data-testid={`pos-stock-inc-${i.id}`}>+</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <DashboardPagination 
            currentPage={currentPage} 
            totalItems={filtered.length} 
            pageSize={pageSize} 
            onPageChange={(page) => setCurrentPage(page)} 
          />
        </>
      )}
    </div>
  );
}

function PosSettlementPanel() {
  const [reports, setReports] = useState([
    { id: 1, event: 'Nairobi Live · Carnivore', date: '2026-06-28', gross: 12450, net: 11205, method: 'M-Pesa STK' },
    { id: 2, event: 'Lagos Underground · Hard Rock', date: '2026-06-15', gross: 8910, net: 8019, method: 'Flutterwave' },
    { id: 3, event: 'Joburg Showcase · Carfax', date: '2026-06-08', gross: 5630, net: 5067, method: 'Stripe Terminal' },
    { id: 4, event: 'Kampala Groove · Wave Lounge', date: '2026-05-24', gross: 4200, net: 3780, method: 'M-Pesa STK' },
    { id: 5, event: 'Accra Session · Alliance Francaise', date: '2026-05-18', gross: 6150, net: 5535, method: 'Stripe Terminal' },
    { id: 6, event: 'London Showcase · O2 Academy', date: '2026-04-30', gross: 15400, net: 13860, method: 'Stripe Terminal' }
  ]);

  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  const filtered = reports.filter(r => 
    r.event.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.method.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const paginatedReports = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="dashboard-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
        <PanelHeader title="POS Settlement Reports" desc="Per-event settlements fire the Compensation Engine cascade  -  artist + manager + label shares settle within 24h." />
        <DashboardSearchBar value={searchQuery} onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }} placeholder="Search reports..." />
      </div>

      {filtered.length === 0 ? (
        <p style={{ color: '#cbd5e1', textAlign: 'center', padding: '24px' }}>No settlement reports match your search query.</p>
      ) : (
        <>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {paginatedReports.map(r => (
              <li key={r.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 12px', borderBottom: '1px solid rgba(255,255,255,0.04)', borderLeft: '3px solid var(--cyan)', marginBottom: '8px', background: 'rgba(255,255,255,0.02)' }} data-testid={`pos-report-${r.id}`}>
                <div>
                  <div style={{ color: '#f1f5f9', fontWeight: 700, fontSize: '13px' }}>{r.event}</div>
                  <div style={{ color: '#64748b', fontSize: '11px', marginTop: '2px' }}>{r.date} · {r.method}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ color: '#10b981', fontWeight: 800, fontSize: '15px' }}>${r.net.toLocaleString()}</div>
                  <div style={{ color: '#94a3b8', fontSize: '11px' }}>gross ${r.gross.toLocaleString()}</div>
                </div>
              </li>
            ))}
          </ul>
          <DashboardPagination 
            currentPage={currentPage} 
            totalItems={filtered.length} 
            pageSize={pageSize} 
            onPageChange={(page) => setCurrentPage(page)} 
          />
        </>
      )}
    </div>
  );
}

function PosDevicesPanel() {
  const [devices, setDevices] = useState([
    { id: 1, name: 'Tour Phone 01', country: 'KE', rail: 'M-Pesa STK', online: true, lastTx: '4 min ago' },
    { id: 2, name: 'Tour Phone 02', country: 'KE', rail: 'M-Pesa STK', online: true, lastTx: '12 min ago' },
    { id: 3, name: 'Lagos Tablet', country: 'NG', rail: 'Flutterwave', online: false, lastTx: '2 days ago' },
    { id: 4, name: 'Backup Phone 03', country: 'ZA', rail: 'Stripe Terminal', online: false, lastTx: '3 days ago' },
    { id: 5, name: 'Atlanta Register', country: 'US', rail: 'Stripe Terminal', online: true, lastTx: '1 hour ago' },
    { id: 6, name: 'London Tablet 02', country: 'GB', rail: 'Stripe Terminal', online: false, lastTx: '1 week ago' }
  ]);

  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  const wipe = (id) => {
    if (window.confirm('Remote-wipe this device? It will be signed out and all cached data cleared.')) {
      setDevices(ds => ds.filter(d => d.id !== id));
      setCurrentPage(1);
    }
  };

  const filtered = devices.filter(d => 
    d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.rail.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.country.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const paginatedDevices = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="dashboard-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
        <PanelHeader title="POS Devices" desc="Provision new POS devices, monitor liveness, and remote-wipe lost units." />
        <DashboardSearchBar value={searchQuery} onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }} placeholder="Search devices..." />
      </div>

      {filtered.length === 0 ? (
        <p style={{ color: '#cbd5e1', textAlign: 'center', padding: '24px' }}>No paired devices match your search query.</p>
      ) : (
        <>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {paginatedDevices.map(d => (
              <li key={d.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 12px', borderBottom: '1px solid rgba(255,255,255,0.04)', marginBottom: '6px', background: 'rgba(255,255,255,0.02)' }} data-testid={`pos-device-${d.id}`}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: d.online ? '#10b981' : '#475569', boxShadow: d.online ? '0 0 8px rgba(16,185,129,0.6)' : 'none' }} />
                  <div>
                    <div style={{ color: '#f1f5f9', fontWeight: 700, fontSize: '13px' }}>{d.name}</div>
                    <div style={{ color: '#64748b', fontSize: '11px', marginTop: '2px' }}>{d.country} · {d.rail} · last tx {d.lastTx}</div>
                  </div>
                </div>
                <button onClick={() => wipe(d.id)} className="plan-btn outline" style={{ padding: '6px 12px', fontSize: '11px', color: '#f87171', borderColor: 'rgba(239,68,68,0.3)' }} data-testid={`pos-device-wipe-${d.id}`}>Remote wipe</button>
              </li>
            ))}
          </ul>
          <DashboardPagination 
            currentPage={currentPage} 
            totalItems={filtered.length} 
            pageSize={pageSize} 
            onPageChange={(page) => setCurrentPage(page)} 
          />
        </>
      )}
      <button className="btn-primary" style={{ marginTop: '14px', padding: '10px 16px', fontSize: '12px', fontWeight: 700 }} onClick={() => alert('Device provisioning flow opens in a modal  -  Phase 2 deliverable.')} data-testid="pos-device-add">+ Provision new device</button>
    </div>
  );
}

// ================= SUB-PANEL: Admin / Creator Profile Settings =================
function ProfileSettingsPanel({ sessionUser, onUpdateUser, setActiveTab }) {
  const [name, setName] = useState(sessionUser?.name || '');
  const [email, setEmail] = useState(sessionUser?.email || '');
  const [brandName, setBrandName] = useState(sessionUser?.brand_name || '');
  const [country, setCountry] = useState(sessionUser?.country || 'KE');
  const [bio, setBio] = useState(sessionUser?.bio || 'Independent creator on the TuneMavens and Intermaven network.');
  const [saving, setSaving] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(false);

  // Sync inputs whenever sessionUser updates
  useEffect(() => {
    if (sessionUser) {
      if (sessionUser.name !== undefined) setName(sessionUser.name || '');
      if (sessionUser.email !== undefined) setEmail(sessionUser.email || '');
      if (sessionUser.brand_name !== undefined) setBrandName(sessionUser.brand_name || '');
      if (sessionUser.country !== undefined) setCountry(sessionUser.country || 'KE');
      if (sessionUser.bio !== undefined) setBio(sessionUser.bio || '');
    }
  }, [sessionUser?.name, sessionUser?.email, sessionUser?.brand_name, sessionUser?.country, sessionUser?.bio]);

  // Query latest user profile from MongoDB on mount
  useEffect(() => {
    let active = true;
    const fetchLatestProfile = async () => {
      setLoadingProfile(true);
      try {
        const token = tokenStore?.get() || localStorage.getItem('tunemavens_token');
        const res = await fetch(`${BASE}/api/users/me`, {
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
          }
        });
        if (res.ok && active) {
          const data = await res.json();
          if (data && active) {
            if (data.name) setName(data.name);
            if (data.email) setEmail(data.email);
            if (data.brand_name) setBrandName(data.brand_name);
            if (data.country) setCountry(data.country);
            if (data.bio) setBio(data.bio);
            const activePersona = localStorage.getItem('tunemavens_active_persona');
            const merged = { ...(sessionUser || {}), ...data };
            if (activePersona) {
              merged.role = activePersona;
              merged.admin_sandbox = true;
            }
            sessionStorage.setItem('tunemavens_session', JSON.stringify(merged));
            localStorage.setItem('tunemavens_saved_user', JSON.stringify(merged));
            if (typeof onUpdateUser === 'function') onUpdateUser(merged);
          }
        }
      } catch (err) {
        console.warn('Could not refresh user profile from backend:', err);
      } finally {
        if (active) setLoadingProfile(false);
      }
    };
    fetchLatestProfile();
    return () => { active = false; };
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const cleanEmail = email.trim().toLowerCase();
    const payload = {
      name: name.trim(),
      email: cleanEmail,
      brand_name: brandName.trim(),
      country,
      bio: bio.trim()
    };

    try {
      let token = tokenStore?.get() || localStorage.getItem('tunemavens_token');

      const res = await fetch(`${BASE}/api/users/me`, {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify(payload)
      });

      let serverProfile = null;
      if (res.ok) {
        serverProfile = await res.json();
      } else if (res.status === 409) {
        const errBody = await res.json().catch(() => ({}));
        alert(errBody.detail || 'That email address is already registered to another account.');
        return;
      }

      const updatedUserData = {
        ...(sessionUser || {}),
        ...payload,
        ...(serverProfile || {}),
      };

      const activePersona = localStorage.getItem('tunemavens_active_persona');
      if (activePersona) {
        updatedUserData.role = activePersona;
        updatedUserData.admin_sandbox = true;
      }

      // Persist across sessions AND survive logout/re-login
      sessionStorage.setItem('tunemavens_session', JSON.stringify(updatedUserData));
      localStorage.setItem('tunemavens_saved_user', JSON.stringify(updatedUserData));
      localStorage.setItem('tunemavens_user', JSON.stringify(updatedUserData));
      try {
        const byEmail = JSON.parse(localStorage.getItem('tunemavens_persisted_profiles') || '{}');
        const prevEmail = String(sessionUser?.email || '').trim().toLowerCase();
        const profileSnap = {
          name: updatedUserData.name,
          email: updatedUserData.email,
          brand_name: updatedUserData.brand_name,
          country: updatedUserData.country,
          bio: updatedUserData.bio,
          role: updatedUserData.role || 'creator',
        };
        byEmail[cleanEmail] = profileSnap;
        if (prevEmail && prevEmail !== cleanEmail) {
          byEmail[prevEmail] = profileSnap;
        }
        localStorage.setItem('tunemavens_persisted_profiles', JSON.stringify(byEmail));
        localStorage.setItem('tunemavens_last_persisted_profile', JSON.stringify(profileSnap));
        localStorage.setItem('tunemavens_last_persisted_email', cleanEmail);
      } catch (_) {}

      if (typeof onUpdateUser === 'function') {
        onUpdateUser(updatedUserData);
      }
      alert('Profile settings saved and persisted across sessions!');
    } catch (err) {
      console.warn('Backend user profile update error:', err);
      const activePersona = localStorage.getItem('tunemavens_active_persona');
      const fallbackData = { ...(sessionUser || {}), ...payload };
      if (activePersona) {
        fallbackData.role = activePersona;
        fallbackData.admin_sandbox = true;
      }
      sessionStorage.setItem('tunemavens_session', JSON.stringify(fallbackData));
      localStorage.setItem('tunemavens_saved_user', JSON.stringify(fallbackData));
      try {
        localStorage.setItem('tunemavens_last_persisted_profile', JSON.stringify(fallbackData));
        localStorage.setItem('tunemavens_last_persisted_email', cleanEmail);
      } catch (_) {}
      if (typeof onUpdateUser === 'function') {
        onUpdateUser(fallbackData);
      }
      alert('Profile settings saved.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="dashboard-card" style={{ maxWidth: '600px', margin: '0 auto' }}>
      <h3 style={{ fontSize: '16px', fontWeight: '800', marginBottom: '8px', color: '#fff' }}>Profile &amp; Account Settings</h3>
      <p style={{ fontSize: '12px', color: 'var(--mu)', marginBottom: '20px' }}>Update your creator identity and public brand metadata.</p>
      
      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div className="social-ai-options-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: '16px' }}>
          <div>
            <label style={{ fontSize: '11px', color: '#94a3b8', display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Full Name</label>
            <input 
              type="text" 
              value={name} 
              onChange={(e) => setName(e.target.value)}
              className="form-control"
              style={{ width: '100%', background: '#0a0f1d', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', fontSize: '13px', padding: '10px' }}
              required
            />
          </div>
          <div>
            <label style={{ fontSize: '11px', color: '#94a3b8', display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Email Address</label>
            <input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)}
              className="form-control"
              style={{ width: '100%', background: '#0a0f1d', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', fontSize: '13px', padding: '10px' }}
              required
            />
          </div>
        </div>

        <div className="social-ai-options-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: '16px' }}>
          <div>
            <label style={{ fontSize: '11px', color: '#94a3b8', display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Brand / Label Name</label>
            <input 
              type="text" 
              value={brandName} 
              onChange={(e) => setBrandName(e.target.value)}
              className="form-control"
              style={{ width: '100%', background: '#0a0f1d', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', fontSize: '13px', padding: '10px' }}
            />
          </div>
          <div>
            <label style={{ fontSize: '11px', color: '#94a3b8', display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Region / Country</label>
            <select 
              value={country} 
              onChange={(e) => setCountry(e.target.value)}
              className="form-control"
              style={{ width: '100%', background: '#0a0f1d', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', fontSize: '13px', padding: '10px' }}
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
            value={bio} 
            onChange={(e) => setBio(e.target.value)}
            className="form-control"
            style={{ width: '100%', background: '#0a0f1d', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', fontSize: '13px', padding: '10px', height: '100px', resize: 'none' }}
          />
        </div>

        <button 
          type="submit" 
          disabled={saving}
          className="btn-primary" 
          style={{ width: '100%', padding: '12px', fontSize: '13px', fontWeight: 'bold', borderRadius: '4px', cursor: 'pointer', marginTop: '10px' }}
        >
          {saving ? 'Saving changes...' : 'Save Settings'}
        </button>
      </form>

      {/* Partner Payout Rails & Mobile STK Settings Card */}
      <div style={{ marginTop: '20px', padding: '16px', background: 'rgba(34, 211, 238, 0.05)', border: '1px solid rgba(34, 211, 238, 0.25)', borderRadius: '3px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <RiSmartphoneFill size={16} color="#22d3ee" />
              <h4 style={{ fontSize: '13px', fontWeight: 800, color: '#fff', margin: 0 }}>
                Partner Payout Rails &amp; Mobile STK Settings
              </h4>
            </div>
            <p style={{ fontSize: '11.5px', color: '#94a3b8', margin: '4px 0 0' }}>
              Configure your M-Pesa Express STK prompt, Airtel Money, or Bank Wire for automatic Friday settlements (0 platform credits).
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent('tunemavens:open-payout-settings'))}
            className="btn-primary"
            style={{ padding: '7px 14px', fontSize: '12px', borderRadius: '3px', cursor: 'pointer', background: 'var(--cyan, #22d3ee)', color: '#060813', border: 'none', fontWeight: 800 }}
          >
            Configure Payout Rails
          </button>
        </div>
      </div>

      {/* Record Label Team Collaborators & Roster Seats Link */}
      {(sessionUser?.role === 'label' || sessionUser?.role === 'admin') && (
        <div style={{ marginTop: '24px', padding: '16px', background: 'rgba(0, 240, 255, 0.05)', border: '1px solid rgba(0, 240, 255, 0.2)', borderRadius: '4px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
            <div>
              <h4 style={{ fontSize: '13px', fontWeight: 800, color: '#fff', margin: '0 0 4px' }}>Record Label Team Collaborators &amp; Roster</h4>
              <p style={{ fontSize: '11.5px', color: '#94a3b8', margin: 0 }}>
                Manage signed artists, invite team members, assign seat permissions, and review package tier limits.
              </p>
            </div>
            {setActiveTab && (
              <button
                type="button"
                onClick={() => setActiveTab('label-team')}
                style={{
                  background: '#00f0ff',
                  color: '#000',
                  border: 'none',
                  padding: '7px 14px',
                  borderRadius: '3px',
                  fontSize: '12px',
                  fontWeight: 800,
                  cursor: 'pointer'
                }}
              >
                Manage Team Seats &amp; Roster
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ================= SUB-PANEL: EPK Builder (Wizard) =================
function EPKBuilderPanel({ tracks, epk, setEpk, sessionUser, setActiveTab, activeArtist, onSelectArtist }) {
  const [portedAsset, setPortedAsset] = useState(() => sessionStorage.getItem('ported_asset_url'));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Header row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h3 style={{ fontSize: '16px', fontWeight: '800', color: '#fff', margin: 0 }}>
            Intermaven Creator Web World Builder
          </h3>
          <p style={{ fontSize: '11.5px', color: 'var(--mu)', margin: '4px 0 0' }}>
            Build your full Electronic Press Kit &amp; standalone creator site, step by step.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <ArtistRosterSelector
            sessionUser={sessionUser}
            activeSubdomain={activeArtist?.subdomain || epk?.subdomain || 'ndufo'}
            onSelectArtist={(artist) => {
              if (typeof onSelectArtist === 'function') {
                onSelectArtist(artist);
              } else if (typeof setEpk === 'function') {
                setEpk(prev => ({
                  ...prev,
                  subdomain: artist.subdomain,
                  artist_name: artist.name,
                  themeGenre: artist.genre || prev?.themeGenre
                }));
              }
            }}
            compact={true}
          />
          <button
            type="button"
            onClick={() => {
              if (typeof setActiveTab === 'function') {
                setActiveTab('cms');
              } else {
                window.location.hash = '#/cms';
              }
            }}
            style={{
              fontSize: '11px',
              fontWeight: '800',
              color: '#0f172a',
              background: '#00f0ff',
              padding: '6px 12px',
              borderRadius: '3px',
              border: 'none',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              transition: 'all 0.2s ease'
            }}
            title="Access Mother CMS Studio"
          >
            <RiLayoutMasonryFill size={13} />
            <span>CMS Studio</span>
          </button>
          {(() => {
            const activeSub = (epk?.subdomain && epk.subdomain !== 'aisha' ? epk.subdomain : null) || (typeof localStorage !== 'undefined' ? localStorage.getItem('last_saved_epk_subdomain') : null) || 'ndufo';
            return (
              <a
                href={`/#/epk/${activeSub}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{ fontSize: '10px', fontWeight: 'bold', color: '#00f0ff', background: 'rgba(0,240,255,0.1)', padding: '5px 10px', borderRadius: '3px', textDecoration: 'none', border: '1px solid rgba(0,240,255,0.3)' }}
              >
                Preview Live EPK
              </a>
            );
          })()}
          <span style={{ fontSize: '9px', fontWeight: 'bold', color: 'var(--cyan)', background: 'rgba(34,211,238,0.08)', padding: '4px 8px', borderRadius: '3px', textTransform: 'uppercase', letterSpacing: '1px' }}>
            Wizard v3.0
          </span>
        </div>
      </div>

      {/* Ported asset notice */}
      {portedAsset && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(34,211,238,0.06)', border: '1px solid rgba(34,211,238,0.2)', padding: '12px 18px', borderRadius: '4px' }}>
          <div style={{ flex: 1, fontSize: '12.5px', color: '#cbd5e1' }}>
            <strong>Ported Asset Detected:</strong> You have generated artwork ready from Social AI Studio.
          </div>
          <button type="button" onClick={() => setPortedAsset(null)} style={{ background: 'transparent', border: 'none', color: '#94a3b8', fontSize: '11px', cursor: 'pointer' }}>
            Dismiss
          </button>
        </div>
      )}

      {/* The wizard */}
      <EpkWizard tracks={tracks} epk={epk} setEpk={setEpk} sessionUser={sessionUser} activeArtist={activeArtist} />
    </div>
  );
}

// Backward-compatible hoisted panel aliases
function OverviewPanel(props) {
  return <DashboardHome {...props} />;
}
function SplitsCascadePanel(props) {
  return <SplitCascadePanel {...props} />;
}

// ================= SUB-PANEL: Overview Home =================
function DashboardHome({ sessionUser, tracks = [], userCredits, payoutBalance, setUserCredits, setActiveTab, setDjMixInitialView }) {
  const buildFallbackActivities = () => {
    const items = [];
    const mixItems = tracks.filter(t => t.is_dj_mix || (t.releaseType || '').toLowerCase() === 'dj mix').slice(0, 2);
    const stdItems = tracks.filter(t => !t.is_dj_mix && (t.releaseType || '').toLowerCase() !== 'dj mix').slice(0, 2);
    mixItems.forEach((m, i) => items.push({
      id: `mix_fb_${i}`,
      text: `DJ Mix '${m.title}' (${m.artist || 'DJ'}) — ${m.sale_locked ? 'Clearance Pending' : 'Cleared'}`,
      time: 'Online',
      icon: '🎧',
      type: m.sale_locked ? 'info' : 'success'
    }));
    stdItems.forEach((t, i) => items.push({
      id: `trk_fb_${i}`,
      text: `Track '${t.title}' by ${t.artist || 'Creator'} (${t.releaseType || 'Single'}) active in Catalogue`,
      time: 'Online',
      icon: '🎵',
      type: 'success'
    }));
    if (items.length === 0) {
      items.push({
        id: 'sys_fb_1',
        text: `Dashboard telemetry synchronized for ${sessionUser?.name || sessionUser?.role || 'Creator'}`,
        time: 'Live',
        icon: '✓',
        type: 'success'
      });
    }
    return items;
  };

  const [recentActivities, setRecentActivities] = useState(buildFallbackActivities);
  const [liveRoleCard, setLiveRoleCard] = useState(null);
  const [isCreateBriefOpen, setIsCreateBriefOpen] = useState(false);
  const [briefToast, setBriefToast] = useState(null);

  useEffect(() => {
    const role = sessionUser?.role || 'creator';
    const tok = tokenStore?.get?.();
    const headers = tok ? { Authorization: `Bearer ${tok}` } : {};
    fetch(`${BASE}/api/dashboard/metrics?role=${encodeURIComponent(role)}`, {
      credentials: 'include',
      headers
    })
      .then(r => (r.ok ? r.json() : null))
      .then(d => {
        if (d?.roleCard) setLiveRoleCard(d.roleCard);
        if (Array.isArray(d?.recentActivities) && d.recentActivities.length > 0) {
          setRecentActivities(d.recentActivities);
        } else {
          setRecentActivities(buildFallbackActivities());
        }
      })
      .catch(() => {
        setRecentActivities(buildFallbackActivities());
      });
  }, [sessionUser?.id, sessionUser?.role, tracks.length]);

  const handleBuyCredits = () => {
    window.dispatchEvent(new CustomEvent('tunemavens-prompt-credit-reload', {
      detail: { reason: 'Dashboard credit reload', suggestedPackageId: 'starter-floor' }
    }));
  };

  // Get data sets specific to each user role
  const getRoleSpecificData = () => {
    const role = sessionUser?.role || 'creator';
    switch (role) {
      case 'admin':
        return {
          title: "Platform Administration & Corporate Console",
          statLabel: "Corporate Ad Spend Committed",
          statValue: "$9,497.00",
          statTrend: "↗ +$5,498.00 this month",
          stat2Label: "Verified Stream Impressions",
          stat2Value: "160,580 Listens",
          stat2Trend: "✨ 3.93% average CTR",
          chartTitle: "Corporate Ad Delivery & Growth Trend",
          chartPoints: [25000, 50000, 85000, 110000, 135000, 160580],
          chartLabels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
          detailsTitle: "Brand Flights & Rate Tiers",
          detailsItems: [
            { label: "Safaricom Neon (Amplified)", val: "42k listens", color: "var(--cyan)" },
            { label: "Red Bull SoundClash (Culture)", val: "118k listens", color: "#ef4444" },
            { label: "Active Rate Tiers", val: "4 Live Tiers", color: "#10b981" }
          ]
        };
      case 'vc':
      case 'investor':
        return {
          title: "Tour Venture Capital & LP Command Center",
          statLabel: "Total Active Tour Advances & LP Capital",
          statValue: "$240,000.00",
          statTrend: "↗ 3 arena tranches fully subscribed",
          stat2Label: "Blended Target IRR",
          stat2Value: "21.4%",
          stat2Trend: "✨ Senior-Secured Split Cascade Recoupment",
          chartTitle: "Tour Debt Recoupment & Box Office Pacing ($)",
          chartPoints: [45000, 92000, 140000, 185000, 215000, 240000],
          chartLabels: ["Q1", "Q2", "Q3", "Q4", "Q5", "Q6"],
          detailsTitle: "Active Syndicate Tranches",
          detailsItems: [
            { label: "Nairobi Arena Spring Tour", val: "$100,000 (104% pacing)", color: "var(--cyan)" },
            { label: "Kigali & Kampala Fest Advance", val: "$85,000 (Senior Lien)", color: "#10b981" },
            { label: "Afrobeats UK/EU Corridor", val: "$55,000 (24% target IRR)", color: "#f59e0b" }
          ]
        };
      case 'corporate':
        return {
          title: "Corporate Brand Advertising Console",
          statLabel: "Audio Impressions Delivered",
          statValue: "160,580 Listens",
          statTrend: "↗ +18,420 listens this week",
          stat2Label: "Average CTR",
          stat2Value: "3.93%",
          stat2Trend: "🎯 3.4x higher than standard banner display",
          chartTitle: "Monthly Audio Stream Reach",
          chartPoints: [25000, 50000, 85000, 110000, 135000, 160580],
          chartLabels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
          detailsTitle: "Active Brand Sponsorships",
          detailsItems: [
            { label: "TuneStream Audio Spots", val: "65% of budget", color: "#ef4444" },
            { label: "Creator EPK Banners", val: "20% of budget", color: "var(--cyan)" },
            { label: "Live Tour QR Passes", val: "15% of budget", color: "#f59e0b" }
          ]
        };
      case 'label':
        return {
          title: "Label Analytics Console",
          statLabel: "Gross Roster Earnings",
          statValue: "$12,450.00",
          statTrend: "↗ +$1,120.00 this month",
          stat2Label: "Active Roster Artists",
          stat2Value: "18 Creators",
          stat2Trend: "↗ 2 signed this week",
          chartTitle: "Monthly Roster Revenue Trend ($)",
          chartPoints: [2200, 3400, 5800, 7200, 9500, 12450],
          chartLabels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
          detailsTitle: "Roster Share Breakdown",
          detailsItems: [
            { label: "Aisha Okoro", val: "60% ($7,470)", color: "var(--cyan)" },
            { label: "Caleb", val: "20% ($2,490)", color: "#8b5cf6" },
            { label: "DJ Afro", val: "20% ($2,490)", color: "#10b981" }
          ]
        };
      case 'dj':
        return {
          title: "DJ Ingest & Download Console",
          statLabel: "Total Track Downloads",
          statValue: "467 Mixes",
          statTrend: "↗ +120 downloads this week",
          stat2Label: "Cleared Drops",
          stat2Value: "42 Gigs",
          stat2Trend: "✨ 100% IP clearance compliance",
          chartTitle: "Monthly DJ Mix Downloads",
          chartPoints: [45, 90, 150, 220, 310, 467],
          chartLabels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
          detailsTitle: "Audio Format Distribution",
          detailsItems: [
            { label: "MP3-320", val: "70%", color: "var(--cyan)" },
            { label: "WAV", val: "30%", color: "#8b5cf6" }
          ]
        };
      case 'studio':
      case 'supervisor':
        return {
          title: "Sync Licensing Supervisor Console",
          statLabel: "Licensing Budget Spent",
          statValue: "$24,500.00",
          statTrend: "↘ -$2,500.00 remaining",
          stat2Label: "Licensed Sync Tracks",
          stat2Value: "14 Syncs",
          stat2Trend: "↗ 3 licensed this month",
          chartTitle: "Monthly Sync Project spent ($)",
          chartPoints: [3000, 7000, 12000, 16000, 20000, 24500],
          chartLabels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
          detailsTitle: "Active Sync Project Briefs",
          detailsItems: [
            { label: "Action Film Promo", val: "50% (5 syncs)", color: "var(--cyan)" },
            { label: "Beer Commercial", val: "30% (2 syncs)", color: "#8b5cf6" },
            { label: "Gaming Trailer", val: "20% (completed)", color: "#10b981" }
          ]
        };
      case 'consumer':
        return {
          title: "Listener Experience Dashboard",
          statLabel: "Listening Playtime",
          statValue: "72 Hours",
          statTrend: "↗ +14 hours this week",
          stat2Label: "Liked Tracks",
          stat2Value: "128 Songs",
          stat2Trend: "↗ 15 added this month",
          chartTitle: "Monthly Stream Hours Trend",
          chartPoints: [12, 24, 38, 48, 60, 72],
          chartLabels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
          detailsTitle: "Genre Playtime Distribution",
          detailsItems: [
            { label: "Afro-House", val: "50%", color: "var(--cyan)" },
            { label: "Amapiano", val: "50%", color: "#8b5cf6" }
          ]
        };
      case 'affiliate':
        return {
          title: "Affiliate Partner Growth Console",
          statLabel: "Attributed Commissions Earned",
          statValue: "$490.10",
          statTrend: "↗ +$114.10 pending settlement",
          stat2Label: "Active Referral Link Clicks",
          stat2Value: "841 Hits",
          stat2Trend: "✨ 5.95% conversion rate",
          chartTitle: "Monthly Attributed GMV Trend ($)",
          chartPoints: [800, 1500, 2600, 3700, 4400, 5260],
          chartLabels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
          detailsTitle: "Compensation Tier & Payouts",
          detailsItems: [
            { label: "Tier Status", val: "Partner (+1.0% Matrix Bonus)", color: "var(--cyan)" },
            { label: "Payout Rail", val: "M-Pesa STK (+254712345678)", color: "#10b981" },
            { label: "Tracking Cookie", val: "90 Days Active", color: "#f59e0b" }
          ]
        };
      case 'media_house':
      case 'media':
        return {
          title: "Media House & Broadcast Sync Console",
          statLabel: "Active Broadcast Cue Sheets",
          statValue: "28 Cue Sheets",
          statTrend: "↗ +6 filed with CMOs this week",
          stat2Label: "Cleared Sync Ingests",
          stat2Value: "18 Releases",
          stat2Trend: "✨ 100% Pre-cleared for TV & Radio Airplay",
          chartTitle: "Broadcast Airplay Minutes & Reach",
          chartPoints: [12000, 24000, 39000, 58000, 78000, 104000],
          chartLabels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
          detailsTitle: "Programming Channels",
          detailsItems: [
            { label: "Prime Time Television", val: "45% of airplay", color: "var(--cyan)" },
            { label: "National FM Radio Syndication", val: "35% of airplay", color: "#8b5cf6" },
            { label: "Digital OTT & Podcasts", val: "20% of airplay", color: "#10b981" }
          ]
        };
      case 'podcaster':
        return {
          title: "Podcaster Studio & Ad Insertion Console",
          statLabel: "Total Show Downloads",
          statValue: "48,290 Listens",
          statTrend: "↗ +8,420 listens this month",
          stat2Label: "Dynamic Ad Impressions",
          stat2Value: "112,400 Impressions",
          stat2Trend: "🎯 $18.50 Blended Dynamic CPM",
          chartTitle: "Monthly Episode Streams & Listens",
          chartPoints: [6500, 12800, 21400, 31000, 39800, 48290],
          chartLabels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
          detailsTitle: "Monetization Streams",
          detailsItems: [
            { label: "Host-Read Brand Ads", val: "55% ($4,120)", color: "var(--cyan)" },
            { label: "Programmatic Pre-Roll", val: "30% ($2,250)", color: "#8b5cf6" },
            { label: "Listener Tips & Merch", val: "15% ($1,125)", color: "#10b981" }
          ]
        };
      case 'creator':
      default:
        return {
          title: "Creator Analytics Dashboard",
          statLabel: "Royalty Split Payouts",
          statValue: `$${payoutBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
          statTrend: "↗ +$340.20 this week",
          stat2Label: "Active Releases",
          stat2Value: "24 Releases",
          stat2Trend: "🗄️ Standard Schema Compliant",
          chartTitle: "Monthly Earnings Progress ($)",
          chartPoints: [1200, 1800, 2500, 3100, 3900, payoutBalance],
          chartLabels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
          detailsTitle: "Catalog Genre Breakdown",
          detailsItems: [
            { label: "Afro-House", val: "40% (10 tracks)", color: "var(--cyan)" },
            { label: "Deep-House", val: "30% (7 tracks)", color: "#8b5cf6" },
            { label: "Amapiano", val: "20% (5 tracks)", color: "#10b981" },
            { label: "Afrobeats", val: "10% (2 tracks)", color: "#f59e0b" }
          ]
        };
    }
  };

  const data = liveRoleCard || getRoleSpecificData();

  // SVG Area Chart Calculations
  const points = data.chartPoints;
  const maxVal = Math.max(...points) || 100;
  const minVal = 0;
  const range = maxVal;
  
  const svgWidth = 500;
  const svgHeight = 160;
  const paddingX = 40;
  const paddingY = 20;
  
  const chartWidth = svgWidth - paddingX * 2;
  const chartHeight = svgHeight - paddingY * 2;
  
  const svgPoints = points.map((val, idx) => {
    const x = paddingX + (idx / (points.length - 1)) * chartWidth;
    const y = paddingY + chartHeight - (val / range) * chartHeight;
    return `${x},${y}`;
  }).join(' ');

  const areaPoints = `${paddingX},${paddingY + chartHeight} ${svgPoints} ${paddingX + chartWidth},${paddingY + chartHeight}`;

  return (
    <div>
      <div className="dashboard-panel-header" data-tour="admin-overview-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h2 style={{ fontSize: '20px', fontWeight: '800', textTransform: 'capitalize', letterSpacing: '0.5px' }}>Dashboard</h2>
            <p style={{ fontSize: '13px', color: 'var(--mu)', marginTop: '4px' }}>
              Welcome back, {sessionUser.name || 'Creator'}! Managing {data.title}.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {(sessionUser?.role === 'supervisor' || sessionUser?.role === 'studio') ? (
              <>
                <button
                  type="button"
                  onClick={() => setIsCreateBriefOpen(true)}
                  className="btn-primary"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '8px 16px',
                    borderRadius: '4px',
                    fontSize: '12px',
                    fontWeight: 800,
                    cursor: 'pointer'
                  }}
                  data-testid="dashboard-header-post-brief-btn"
                >
                  <RiAddLine size={16} />
                  <span>Post Sync Brief</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (typeof setActiveTab === 'function') setActiveTab('sync');
                  }}
                  className="plan-btn outline"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '7px 14px',
                    borderRadius: '4px',
                    fontSize: '12px',
                    fontWeight: 700,
                    background: 'rgba(34, 211, 238, 0.12)',
                    border: '1px solid rgba(34, 211, 238, 0.4)',
                    color: '#22d3ee',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                  data-testid="dashboard-header-browse-sync-btn"
                >
                  <RiMusic2Line size={15} />
                  <span>Browse Sync Catalog</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (typeof setDjMixInitialView === 'function') setDjMixInitialView('upload');
                  if (typeof setActiveTab === 'function') setActiveTab('dj-mixes');
                }}
                className="plan-btn outline"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '7px 14px',
                  borderRadius: '4px',
                  fontSize: '12px',
                  fontWeight: 700,
                  background: 'rgba(34, 211, 238, 0.12)',
                  border: '1px solid rgba(34, 211, 238, 0.4)',
                  color: '#22d3ee',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
                data-testid="dashboard-header-upload-mix-btn"
              >
                <RiDiscFill size={15} />
                <span>Upload Mix &amp; Clearance</span>
              </button>
            )}
          </div>
        </div>
        {briefToast && (
          <div style={{
            marginTop: '12px',
            padding: '10px 14px',
            background: 'rgba(16, 185, 129, 0.12)',
            border: '1px solid rgba(16, 185, 129, 0.35)',
            borderRadius: '4px',
            color: '#6ee7b7',
            fontSize: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px'
          }}>
            <span>✓ {briefToast}</span>
            <button
              type="button"
              onClick={() => {
                setBriefToast(null);
                if (typeof setActiveTab === 'function') setActiveTab('sync');
              }}
              style={{
                background: 'rgba(16, 185, 129, 0.2)',
                border: '1px solid rgba(16, 185, 129, 0.4)',
                color: '#10b981',
                padding: '4px 10px',
                borderRadius: '3px',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              View in Sync Marketplace →
            </button>
          </div>
        )}
      </div>

      <SyncBriefCreationWizard
        isOpen={isCreateBriefOpen}
        onClose={() => setIsCreateBriefOpen(false)}
        sessionUser={sessionUser}
        onBriefCreated={(newBrief) => {
          setBriefToast(`New sync brief "${newBrief.title}" published to creators!`);
          setTimeout(() => setBriefToast(null), 6000);
        }}
      />

      <div className="dashboard-grid-3" data-tour="admin-overview-stats">
        <div className="dashboard-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', borderRadius: '3px' }}>
          <div>
            <div className="stat-label">
              {sessionUser?.role === 'admin' 
                ? 'System Access & Privileges'
                : sessionUser?.role === 'affiliate' 
                ? 'Studio & Tool Credits' 
                : 'AI Credit Balance'}
            </div>
            <div className="stat-value">
              {sessionUser?.role === 'admin'
                ? 'Unlimited (Credit-Exempt)'
                : `${userCredits} Credits`}
            </div>
            <div className="stat-trend" style={{ color: (sessionUser?.role === 'admin' || sessionUser?.role === 'affiliate') ? 'var(--cyan)' : undefined }}>
              {sessionUser?.role === 'admin'
                ? '✨ Master Admin Console: Full Unrestricted Access'
                : sessionUser?.role === 'affiliate' 
                ? '✨ 0 Credits for Affiliate Dashboard (100% Free)' 
                : '✨ Sandbox Wallet Active'}
            </div>
            {sessionUser?.role === 'admin' ? (
              <p style={{ fontSize: '11px', color: '#94a3b8', margin: '8px 0 0 0', lineHeight: '1.4' }}>
                Administrators have permanent, 100% credit-exempt access to all infrastructure, tools, catalog indexing, and AI services. Top-ups are never required.
              </p>
            ) : sessionUser?.role === 'affiliate' ? (
              <p style={{ fontSize: '11px', color: '#94a3b8', margin: '8px 0 0 0', lineHeight: '1.4' }}>
                Affiliate console, link generator, and roster management require <strong>zero credits</strong>. Credits only apply should you desire to use studio tools or sync pitching.
              </p>
            ) : null}
          </div>
          {sessionUser?.role === 'admin' ? (
            <div 
              style={{ 
                width: '100%', 
                marginTop: '16px', 
                padding: '7px', 
                fontSize: '11px', 
                borderRadius: '3px', 
                background: 'rgba(14, 165, 233, 0.12)',
                border: '1px solid rgba(14, 165, 233, 0.3)',
                color: '#38bdf8',
                textAlign: 'center',
                fontWeight: 700
              }}
            >
              Permanent Credit Exemption Active
            </div>
          ) : (
            <button 
              onClick={handleBuyCredits} 
              className="btn-primary" 
              style={{ width: '100%', marginTop: '16px', padding: '6px', fontSize: '11px', borderRadius: '3px', cursor: 'pointer' }}
            >
              {sessionUser?.role === 'affiliate' ? 'Optional: Buy Studio Tool Credits' : '+ Buy 250 Credits'}
            </button>
          )}
        </div>

        <div className="dashboard-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div className="stat-label">{data.statLabel}</div>
            <div className="stat-value">{data.statValue}</div>
            <div className="stat-trend">{data.statTrend}</div>
          </div>
          <button 
            onClick={() => {
              if (sessionUser?.role === 'affiliate') setActiveTab('affiliates');
              else if (sessionUser?.role === 'dj') setActiveTab('djpool');
              else if (sessionUser?.role === 'studio' || sessionUser?.role === 'supervisor') setActiveTab('sync');
              else if (sessionUser?.role === 'consumer') setActiveTab('profile');
              else setActiveTab('splits');
            }} 
            className="plan-btn outline" 
            style={{ width: '100%', marginTop: '16px', padding: '6px', fontSize: '11px', borderRadius: '4px', cursor: 'pointer', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }}
          >
            Manage Operations
          </button>
        </div>

        <div className="dashboard-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div className="stat-label">{data.stat2Label}</div>
            <div className="stat-value">{data.stat2Value}</div>
            <div className="stat-trend" style={{ color: 'var(--cyan)' }}>{data.stat2Trend}</div>
          </div>
          <button 
            onClick={() => {
              if (sessionUser?.role === 'affiliate') setActiveTab('affiliates');
              else if (sessionUser?.role === 'dj') setActiveTab('dj-mixes');
              else if (sessionUser?.role === 'studio' || sessionUser?.role === 'supervisor') setActiveTab('escrow');
              else if (sessionUser?.role === 'consumer') setActiveTab('profile');
              else setActiveTab('catalog');
            }} 
            className="plan-btn outline" 
            style={{ width: '100%', marginTop: '16px', padding: '6px', fontSize: '11px', borderRadius: '4px', cursor: 'pointer', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }}
          >
            View Details
          </button>
        </div>
      </div>

      {/* Charts and Details Segment */}
      <div className="dashboard-overview-charts-grid" data-tour="admin-overview-chart">
        <div className="dashboard-card dashboard-overview-chart-card">
          <h3 style={{ fontSize: '14px', fontWeight: '800', marginBottom: '14px', color: '#fff' }}>{data.chartTitle}</h3>
          
          <div className="dashboard-overview-chart-wrapper">
            <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} width="100%" height="100%">
              <defs>
                <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--cyan)" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="var(--cyan)" stopOpacity="0.00" />
                </linearGradient>
              </defs>
              
              {/* Horizontal grid lines */}
              <line x1={paddingX} y1={paddingY} x2={svgWidth - paddingX} y2={paddingY} stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
              <line x1={paddingX} y1={paddingY + chartHeight * 0.33} x2={svgWidth - paddingX} y2={paddingY + chartHeight * 0.33} stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
              <line x1={paddingX} y1={paddingY + chartHeight * 0.66} x2={svgWidth - paddingX} y2={paddingY + chartHeight * 0.66} stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
              <line x1={paddingX} y1={paddingY + chartHeight} x2={svgWidth - paddingX} y2={paddingY + chartHeight} stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
              
              {/* Area filled path */}
              <polygon fill="url(#chartGrad)" points={areaPoints} />
              
              {/* Line path */}
              <polyline fill="none" stroke="var(--cyan)" strokeWidth="2.5" points={svgPoints} />
              
              {/* Data points dots */}
              {points.map((val, idx) => {
                const x = paddingX + (idx / (points.length - 1)) * chartWidth;
                const y = paddingY + chartHeight - (val / range) * chartHeight;
                return (
                  <g key={idx}>
                    <circle cx={x} cy={y} r="4" fill="#060813" stroke="var(--cyan)" strokeWidth="2" />
                    <text x={x} y={y - 8} fill="#94a3b8" fontSize="8" textAnchor="middle" fontWeight="bold">
                      {val}
                    </text>
                  </g>
                );
              })}
              
              {/* X Axis Labels */}
              {data.chartLabels.map((lbl, idx) => {
                const x = paddingX + (idx / (points.length - 1)) * chartWidth;
                return (
                  <text key={idx} x={x} y={svgHeight - 4} fill="#64748b" fontSize="8" textAnchor="middle">
                    {lbl}
                  </text>
                );
              })}
            </svg>
          </div>
        </div>

        <div className="dashboard-card dashboard-overview-details-card">
          <h3 style={{ fontSize: '14px', fontWeight: '800', marginBottom: '14px', color: '#fff' }}>{data.detailsTitle}</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '10px' }}>
            {data.detailsItems.map((item, idx) => (
              <div key={idx}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px' }}>
                  <span style={{ color: '#cbd5e1' }}>{item.label}</span>
                  <span style={{ fontWeight: 'bold', color: item.color }}>{item.val}</span>
                </div>
                {/* Horizontal progress bar segment */}
                <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.03)', borderRadius: '3px', overflow: 'hidden' }}>
                  <div 
                    style={{ 
                      width: item.val.includes('%') ? item.val.split('%')[0] + '%' : '100%', 
                      height: '100%', 
                      background: item.color, 
                      borderRadius: '3px' 
                    }} 
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="dashboard-overview-status-grid">
        <div className="dashboard-card dashboard-overview-ecosystem-card">
          <h3 style={{ fontSize: '15px', fontWeight: '800', marginBottom: '16px', color: '#fff' }}>Ecosystem Status</h3>
          <div className="dashboard-ecosystem-status-grid">
            <div className="dashboard-ecosystem-status-item">
              <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 'bold' }}>DJ POOL MVPs</div>
              <div style={{ fontSize: '18px', fontWeight: '800', color: '#fff', marginTop: '4px' }}>WAV / MP3-320</div>
              <p style={{ fontSize: '11px', color: '#94a3b8', margin: '4px 0 0 0' }}>Intro/Outro tag injection active.</p>
            </div>
            <div className="dashboard-ecosystem-status-item">
              <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 'bold' }}>SYNC MARKETPLACE</div>
              <div style={{ fontSize: '18px', fontWeight: '800', color: '#fff', marginTop: '4px' }}>AI Mood Tagging</div>
              <p style={{ fontSize: '11px', color: '#94a3b8', margin: '4px 0 0 0' }}>Scene tags &amp; 30s previews verified.</p>
            </div>
            <div className="dashboard-ecosystem-status-item">
              <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 'bold' }}>ESCROW MODULE</div>
              <div style={{ fontSize: '18px', fontWeight: '800', color: '#fff', marginTop: '4px' }}>Appearance Booking</div>
              <p style={{ fontSize: '11px', color: '#94a3b8', margin: '4px 0 0 0' }}>Venue checkpoint verification online.</p>
            </div>
            <div className="dashboard-ecosystem-status-item">
              <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 'bold' }}>SPLIT CASCADE</div>
              <div style={{ fontSize: '18px', fontWeight: '800', color: '#fff', marginTop: '4px' }}>Recoupment Ledger</div>
              <p style={{ fontSize: '11px', color: '#94a3b8', margin: '4px 0 0 0' }}>Platform commission fixed at 10%.</p>
            </div>
          </div>
        </div>

        <div className="dashboard-card dashboard-overview-activity-card">
          <h3 style={{ fontSize: '15px', fontWeight: '800', marginBottom: '16px', color: '#fff' }}>Activity Log</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {recentActivities.map(act => (
              <div key={act.id} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                <div style={{ 
                  width: '24px', 
                  height: '24px', 
                  borderRadius: '4px', 
                  background: act.type === 'success' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(14, 165, 233, 0.1)', 
                  color: act.type === 'success' ? '#10b981' : '#0ea5e9', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  fontSize: '12px',
                  flexShrink: 0
                }}>
                  {act.icon}
                </div>
                <div>
                  <p style={{ fontSize: '12px', color: '#cbd5e1', margin: 0, lineHeight: '1.4' }}>{act.text}</p>
                  <span style={{ fontSize: '10px', color: '#64748b' }}>{act.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ================= SUB-PANEL: Catalogue Management & Ingestion Wizard =================
function CataloguePanel({ 
  setActiveTab, 
  tracks, 
  setTracks, 
  sessionUser, 
  creatorEpk, 
  collapsed, 
  onToggleSidebar, 
  onPlayTrack,
  activeArtist,
  onSelectArtist,
  addToast
}) {
  const catLocation = useLocation();
  const catSearchParams = new URLSearchParams(catLocation.search);
  const isInitialWizard = catSearchParams.get('mode') === 'wizard' || catSearchParams.get('sub') === 'ingest' || catSearchParams.get('tool') === 'catalogue-machine';
  const [viewMode, setViewMode] = useState(isInitialWizard ? 'wizard' : 'manager'); // 'wizard' | 'manager'

  useEffect(() => {
    const params = new URLSearchParams(catLocation.search);
    if (params.get('mode') === 'wizard' || params.get('sub') === 'ingest' || params.get('tool') === 'catalogue-machine') {
      setViewMode('wizard');
    }
  }, [catLocation.search]);
  const [managerSubView, setManagerSubView] = useState('collections'); // 'collections' | 'table'
  const [releaseTypeFilter, setReleaseTypeFilter] = useState('all'); // 'all' | 'album' | 'ep' | 'single' | 'dj mix' | 'mixtape'
  const [genreFilter, setGenreFilter] = useState('all');
  const [commercialFilter, setCommercialFilter] = useState('all'); // 'all' | 'commercial' | 'free_until_cleared'
  const [expandedReleaseTitle, setExpandedReleaseTitle] = useState(null);
  
  const [selectedPreset, setSelectedPreset] = useState('standard');
  const [loading, setLoading] = useState(false);
  const [validationResult, setValidationResult] = useState(null);
  const [errors, setErrors] = useState([]);

  // Multi-Genre Registry Admin Modal and Cache
  const [showGenreManager, setShowGenreManager] = useState(false);
  const [genres, setGenres] = useState(DEFAULT_CANONICAL_GENRES);

  useEffect(() => {
    loadAuthoritativeGenres().then(g => {
      if (Array.isArray(g) && g.length > 0) setGenres(g);
    });
    const handleGenreUpdate = (e) => {
      const next = Array.isArray(e.detail) ? e.detail : e.detail?.genres;
      if (Array.isArray(next) && next.length > 0) setGenres(next);
    };
    window.addEventListener('tunemavens-genres-updated', handleGenreUpdate);
    return () => window.removeEventListener('tunemavens-genres-updated', handleGenreUpdate);
  }, []);

  // Search and Pagination States
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;
  const [currentReleasesPage, setCurrentReleasesPage] = useState(1);
  const [releasesPageSize, setReleasesPageSize] = useState(6);
  const [selectedTrackIsrcs, setSelectedTrackIsrcs] = useState([]);
  const [bulkDeletingTracks, setBulkDeletingTracks] = useState(false);
  const [selectedReleaseTitles, setSelectedReleaseTitles] = useState([]);
  const [bulkDeletingReleases, setBulkDeletingReleases] = useState(false);

  const toggleReleaseSelection = (title) => {
    setSelectedReleaseTitles(prev =>
      prev.includes(title) ? prev.filter(t => t !== title) : [...prev, title]
    );
  };

  const deleteReleasesByTitles = async (titlesToDelete) => {
    if (!titlesToDelete || titlesToDelete.length === 0) return;
    const titleSet = new Set(titlesToDelete.map(t => t.toLowerCase()));
    const targetIsrcs = tracks
      .filter(t => titleSet.has(((t.release && t.release.trim()) ? t.release.trim() : 'Standalone Singles').toLowerCase()))
      .map(t => t.isrc || t.id)
      .filter(Boolean);

    const sub = activeArtist?.subdomain || sessionUser?.username || 'ndufo';
    const scopeAll = Boolean(viewAllCatalogue || activeArtist?.subdomain === 'all' || isAdminUser);
    const tok = tokenStore?.get?.();
    if (targetIsrcs.length > 0) {
      const res = await fetch(`${BASE}/api/catalog/tracks/bulk-delete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(tok ? { Authorization: `Bearer ${tok}` } : {})
        },
        body: JSON.stringify({ subdomain: sub, isrcs: targetIsrcs, all: scopeAll })
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || `Failed to delete release (${res.status})`);
      }
      const data = await res.json();
      const targetSet = new Set(targetIsrcs.map(String));
      const remaining = (!scopeAll && Array.isArray(data.tracks))
        ? data.tracks
        : tracks.filter(t => !targetSet.has(String(t.isrc || t.id)));
      setTracks(remaining);
      try { localStorage.setItem('catalog_tracks', JSON.stringify(remaining)); } catch (_) {}
      try {
        window.dispatchEvent(new CustomEvent('tunestreamCatalogUpdated'));
        if (typeof BroadcastChannel !== 'undefined') {
          const ch = new BroadcastChannel('tunestream_catalog_sync');
          ch.postMessage({ type: 'catalog_updated', ts: Date.now() });
          ch.close();
        }
      } catch (_) {}
      addToast?.('Releases Deleted', data.message || `Deleted ${targetIsrcs.length} track(s).`, 'success');
    }
    setSelectedReleaseTitles(prev => prev.filter(t => !titleSet.has(t.toLowerCase())));
    setSelectedTrackIsrcs(prev => prev.filter(id => !targetIsrcs.includes(id)));
  };

  const handleBulkDeleteReleases = async () => {
    if (selectedReleaseTitles.length === 0) return;
    if (!window.confirm(`Permanently delete ${selectedReleaseTitles.length} selected release(s) and all their tracks?`)) return;
    setBulkDeletingReleases(true);
    try {
      await deleteReleasesByTitles(selectedReleaseTitles);
    } catch (err) {
      addToast?.('Delete Failed', err.message || 'Failed to delete selected releases.', 'error');
    } finally {
      setBulkDeletingReleases(false);
    }
  };

  const handleDeleteSingleRelease = async (rel) => {
    if (!window.confirm(`Permanently delete release "${rel.title}" and all ${rel.tracks.length} track(s)?`)) return;
    try {
      await deleteReleasesByTitles([rel.title]);
    } catch (err) {
      addToast?.('Delete Failed', err.message || 'Failed to delete release.', 'error');
    }
  };

  const toggleTrackSelection = (isrc) => {
    setSelectedTrackIsrcs(prev =>
      prev.includes(isrc) ? prev.filter(x => x !== isrc) : [...prev, isrc]
    );
  };

  const handleBulkDeleteTracks = async () => {
    if (selectedTrackIsrcs.length === 0) return;
    if (!window.confirm(`Permanently delete ${selectedTrackIsrcs.length} selected track(s)?`)) return;
    setBulkDeletingTracks(true);
    try {
      const sub = activeArtist?.subdomain || sessionUser?.username || 'ndufo';
      const scopeAll = Boolean(viewAllCatalogue || activeArtist?.subdomain === 'all' || isAdminUser);
      const tok = tokenStore?.get?.();
      const res = await fetch(`${BASE}/api/catalog/tracks/bulk-delete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(tok ? { Authorization: `Bearer ${tok}` } : {})
        },
        body: JSON.stringify({ subdomain: sub, isrcs: selectedTrackIsrcs, all: scopeAll })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        const selectedSet = new Set(selectedTrackIsrcs.map(String));
        const remaining = (!scopeAll && Array.isArray(data.tracks))
          ? data.tracks
          : tracks.filter(t => !selectedSet.has(String(t.isrc || t.id)));
        setTracks(remaining);
        try { localStorage.setItem('catalog_tracks', JSON.stringify(remaining)); } catch (_) {}
        setSelectedTrackIsrcs([]);
        try {
          window.dispatchEvent(new CustomEvent('tunestreamCatalogUpdated'));
          if (typeof BroadcastChannel !== 'undefined') {
            const ch = new BroadcastChannel('tunestream_catalog_sync');
            ch.postMessage({ type: 'catalog_updated', ts: Date.now() });
            ch.close();
          }
        } catch (_) {}
        addToast?.(
          'Tracks Deleted',
          data.message || `Permanently deleted ${selectedTrackIsrcs.length} selected track(s).`,
          'success'
        );
      } else {
        addToast?.('Delete Failed', data.detail || 'Could not delete the selected tracks.', 'error');
      }
    } catch (err) {
      addToast?.('Delete Failed', err?.message || 'Network error while deleting tracks.', 'error');
    } finally {
      setBulkDeletingTracks(false);
    }
  };

  // Single Track Uploader Form States
  const [newTitle, setNewTitle] = useState('');
  const [newArtist, setNewArtist] = useState(activeArtist?.name || sessionUser?.artist_name || sessionUser?.name || 'Ndufo');
  const [newGenre, setNewGenre] = useState('Afro-fusion');
  const [newAdvisory, setNewAdvisory] = useState('Clean');
  const [newIsrc, setNewIsrc] = useState('');
  const [newArtistSplit, setNewArtistSplit] = useState(50);
  const [newProducerSplit, setNewProducerSplit] = useState(30);
  const [newLabelSplit, setNewLabelSplit] = useState(20);
  const [newCoverBg, setNewCoverBg] = useState('linear-gradient(135deg, #a855f7 0%, #06b6d4 100%)');
  const [newCoverText, setNewCoverText] = useState('New Release');

  // File drag & drop states
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const fileInputRef = useRef(null);

  // Edit Track State
  const [editingTrack, setEditingTrack] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editArtist, setEditArtist] = useState('');
  const [editRelease, setEditRelease] = useState('');
  const [editGenre, setEditGenre] = useState('');
  const [editSplit, setEditSplit] = useState('');
  const [editCoverBg, setEditCoverBg] = useState('');
  const [editCoverText, setEditCoverText] = useState('');
  const [editFeatured, setEditFeatured] = useState(false);
  const [editConsumptionType, setEditConsumptionType] = useState('both'); // 'stream' | 'download' | 'both'
  const [editStreamPriceCredits, setEditStreamPriceCredits] = useState(50);
  const [editDownloadPriceCredits, setEditDownloadPriceCredits] = useState(150);

  // Entire Catalogue (All Creators) View & Sorting States
  const [viewAllCatalogue, setViewAllCatalogue] = useState(activeArtist?.subdomain === 'all');
  const [sortBy, setSortBy] = useState('default'); // 'default' | 'title_asc' | 'title_desc' | 'artist_asc' | 'artist_desc' | 'streams_desc' | 'year_desc'

  const filterTracksForLabelRoster = (trackList) => {
    if (sessionUser?.role !== 'label') return trackList;
    let rosterNames = ['Aisha Okoro', 'Brian Omondi', 'Ndufo'];
    try {
      const storedRoster = localStorage.getItem('tunemavens_label_roster');
      if (storedRoster) {
        const parsed = JSON.parse(storedRoster);
        if (Array.isArray(parsed) && parsed.length > 0) {
          rosterNames = parsed.map(p => p.name || p.artist_name || p.subdomain).filter(Boolean);
        }
      }
    } catch (_) {}
    return trackList.filter(t => 
      rosterNames.some(rn => (t.artist || '').toLowerCase().includes(rn.toLowerCase()))
    );
  };

  useEffect(() => {
    const isAdminUser = sessionUser?.role === 'admin' || sessionUser?.is_admin === true || sessionUser?.original_role === 'admin';
    if (activeArtist?.subdomain === 'all' || isAdminUser) {
      setViewAllCatalogue(true);
      const tok = tokenStore?.get?.();
      const headers = tok ? { Authorization: `Bearer ${tok}` } : {};
      fetch(`${BASE}/api/catalog/tracks?all=true&limit=500`, { credentials: 'include', headers })
        .then(res => {
          const ct = res.headers.get('content-type');
          return (res.ok && ct && ct.includes('application/json')) ? res.json() : null;
        })
        .then(data => {
          if (data) {
            const list = Array.isArray(data) ? data : (data.tracks || []);
            setTracks(filterTracksForLabelRoster(list));
          }
        })
        .catch(() => {});
    }
  }, [activeArtist?.subdomain, sessionUser?.role]);

  const handleToggleAllCatalogue = async () => {
    const next = !viewAllCatalogue;
    setViewAllCatalogue(next);
    setCurrentPage(1);
    setCurrentReleasesPage(1);
    const tok = tokenStore?.get?.();
    const headers = tok ? { Authorization: `Bearer ${tok}` } : {};
    try {
      if (next) {
        const res = await fetch(`${BASE}/api/catalog/tracks?all=true&limit=500`, { credentials: 'include', headers });
        if (res.ok) {
          const data = await res.json();
          const list = Array.isArray(data) ? data : (data.tracks || []);
          setTracks(filterTracksForLabelRoster(list));
        }
      } else {
        const sub = (activeArtist?.subdomain && activeArtist.subdomain !== 'all' ? activeArtist.subdomain : (sessionUser?.username || 'ndufo')).toLowerCase();
        const res = await fetch(`${BASE}/api/catalog/tracks?subdomain=${encodeURIComponent(sub)}&limit=500`, { credentials: 'include', headers });
        if (res.ok) {
          const data = await res.json();
          const list = Array.isArray(data) ? data : (data.tracks || []);
          setTracks(filterTracksForLabelRoster(list));
        }
      }
    } catch (err) {
      console.warn('Failed to toggle entire catalogue:', err);
    }
  };

  // Delete Track Modal State
  const [deletingTrack, setDeletingTrack] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // EDIT ALBUM ARTWORK & TRACKS STATE
  const [editingAlbum, setEditingAlbum] = useState(null);
  const [editingAlbumTracks, setEditingAlbumTracks] = useState([]);
  const [ingestSidebarCollapsed, setIngestSidebarCollapsed] = useState(false);
  const [editingAlbumModal, setEditingAlbumModal] = useState(null);
  const [artworkModalTab, setArtworkModalTab] = useState('upload'); // 'upload' | 'ai' | 'gradient'
  const [previewArtworkUrl, setPreviewArtworkUrl] = useState('');
  const [previewCoverBg, setPreviewCoverBg] = useState('');
  const [previewCoverText, setPreviewCoverText] = useState('');
  const [aiPrompt, setAiPrompt] = useState('');
  const [generatingAiArt, setGeneratingAiArt] = useState(false);
  const [savingArtwork, setSavingArtwork] = useState(false);
  const artworkFileInputRef = useRef(null);

  // Group Tracks into Releases / Albums / EPs / Singles
  const getReleases = (trackList) => {
    const map = new Map();
    trackList.forEach(t => {
      const relName = (t.release && t.release.trim()) ? t.release.trim() : 'Standalone Singles';
      if (!map.has(relName)) {
        map.set(relName, {
          title: relName,
          artist: t.artist || sessionUser?.artist_name || 'Ndufo',
          tracks: [],
          genre: t.genre || 'Afro-House',
          year: t.year || '2024',
          coverArt: t.coverArt || t.album_art_url || '',
          coverBg: t.coverBg || 'linear-gradient(135deg, #a855f7 0%, #06b6d4 100%)',
          coverText: t.coverText || relName.slice(0, 10),
          releaseType: t.releaseType || '',
          contentAdvisory: t.contentAdvisory || (t.isExplicit ? 'Explicit' : 'Clean'),
          isExplicit: isExplicit(t)
        });
      }
      const rel = map.get(relName);
      rel.tracks.push(t);
      if ((t.coverArt || t.album_art_url) && !rel.coverArt) {
        rel.coverArt = t.coverArt || t.album_art_url;
      }
      if (t.releaseType && !rel.releaseType) {
        rel.releaseType = t.releaseType;
      }
      if (isExplicit(t)) {
        rel.isExplicit = true;
        rel.contentAdvisory = 'Explicit';
      }
    });

    return Array.from(map.values()).map(r => {
      let deducedType = r.releaseType;
      if (!deducedType) {
        const lower = r.title.toLowerCase();
        if (r.tracks.length >= 7 || lower.includes('album') || lower.includes('dating')) {
          deducedType = 'Album';
        } else if (r.tracks.length >= 3 || lower.includes('ep')) {
          deducedType = 'EP';
        } else {
          deducedType = 'Single';
        }
      }
      const relIsExplicit = isReleaseExplicit(r);
      return {
        ...r,
        releaseType: deducedType,
        isExplicit: relIsExplicit,
        contentAdvisory: relIsExplicit ? 'Explicit' : (r.contentAdvisory || 'Clean')
      };
    });
  };

  const releases = getReleases(tracks);

  // Open Dedicated Album Editing Page (All Tracks & Artwork)
  const openAlbumEditor = (rel) => {
    setEditingAlbum({
      title: rel.title,
      artist: rel.artist || sessionUser?.artist_name || 'Ndufo',
      genre: rel.genre || 'Afro-House',
      year: rel.year || '2026',
      releaseType: rel.releaseType || 'Album',
      coverArt: rel.coverArt || rel.album_art_url || '',
      coverBg: rel.coverBg || 'linear-gradient(135deg, #a855f7 0%, #06b6d4 100%)',
      coverText: rel.coverText || rel.title,
      contentAdvisory: rel.contentAdvisory || (isReleaseExplicit(rel) ? 'Explicit' : 'Clean'),
      isExplicit: isReleaseExplicit(rel)
    });
    setPreviewArtworkUrl(rel.coverArt || rel.album_art_url || '');
    setPreviewCoverBg(rel.coverBg || 'linear-gradient(135deg, #a855f7 0%, #06b6d4 100%)');
    setPreviewCoverText(rel.coverText || rel.title || '');
    setAiPrompt(`Professional studio album artwork for "${rel.title}" by ${rel.artist || 'Ndufo'}, vivid, modern, high quality music cover art, 8k render`);
    setArtworkModalTab('upload');
    const relTracks = tracks.filter(t => {
      const tRel = (t.release && t.release.trim()) ? t.release.trim() : 'Standalone Singles';
      return tRel.toLowerCase() === rel.title.toLowerCase();
    });
    setEditingAlbumTracks(relTracks.length > 0 ? relTracks : [...rel.tracks]);
    setManagerSubView('album-edit');
  };

  const openArtworkModal = (rel) => {
    openAlbumEditor(rel);
  };

  // Upload Custom Artwork Handler
  const handleArtworkFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('media_type', 'image');
      formData.append('folder', 'artwork');
      const token = sessionStorage.getItem('tunemavens_token') || localStorage.getItem('tunemavens_token') || '';
      const res = await fetch(`${BASE}/api/storage/upload`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData
      });
      if (res.ok) {
        const data = await res.json();
        const uploadedUrl = data.url || data.asset?.media_url || '';
        if (uploadedUrl) {
          setPreviewArtworkUrl(uploadedUrl);
        } else {
          const reader = new FileReader();
          reader.onload = (ev) => setPreviewArtworkUrl(ev.target.result || '');
          reader.readAsDataURL(file);
        }
      } else {
        const reader = new FileReader();
        reader.onload = (ev) => setPreviewArtworkUrl(ev.target.result || '');
        reader.readAsDataURL(file);
      }
    } catch (err) {
      console.warn('Upload API fallback to data URL:', err);
      const reader = new FileReader();
      reader.onload = (ev) => setPreviewArtworkUrl(ev.target.result || '');
      reader.readAsDataURL(file);
    }
  };

  // Generate AI Artwork Handler
  const handleGenerateAiArtwork = async () => {
    if (!aiPrompt.trim()) return;
    setGeneratingAiArt(true);
    try {
      const token = sessionStorage.getItem('tunemavens_token') || localStorage.getItem('tunemavens_token') || '';
      const res = await fetch(`${BASE}/api/social-ai/generate-art`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ prompt: aiPrompt.trim(), aspect_ratio: '1:1' })
      });
      const data = await res.json();
      if (res.ok && (data?.asset?.media_url || data?.url)) {
        setPreviewArtworkUrl(data.asset?.media_url || data.url);
      } else {
        alert(data.detail || 'AI artwork generation failed.');
      }
    } catch (err) {
      alert('AI artwork generation error: ' + (err.message || 'Unknown error'));
    } finally {
      setGeneratingAiArt(false);
    }
  };

  // Save Album Artwork Handler (updates backend releases, tracks, and local state)
  const handleSaveAlbumArtwork = async () => {
    if (!editingAlbumModal) return;
    setSavingArtwork(true);
    try {
      const sub = sessionUser?.username || 'ndufo';
      const effectiveArt = previewArtworkUrl || editingAlbumModal.coverArt || '';
      const payload = {
        albumTitle: editingAlbumModal.title,
        release_title: editingAlbumModal.title,
        artworkUrl: effectiveArt,
        artwork_url: effectiveArt,
        bg_gradient: previewCoverBg || '',
        cover_text: previewCoverText || editingAlbumModal.title || '',
        subdomain: sub
      };

      const res = await fetch(`${BASE}/api/catalog/albums/artwork`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || `Server responded with status ${res.status}`);
      }

      // Update all matching tracks locally
      const updated = tracks.map(t => {
        const tRel = (t.release && t.release.trim()) ? t.release.trim() : 'Standalone Singles';
        if (tRel === editingAlbumModal.title) {
          return {
            ...t,
            coverArt: effectiveArt || t.coverArt,
            coverBg: previewCoverBg || t.coverBg,
            coverText: previewCoverText || t.coverText,
            album_art_url: effectiveArt || t.album_art_url
          };
        }
        return t;
      });

      setTracks(updated);
      try {
        localStorage.setItem('catalog_tracks', JSON.stringify(updated));
      } catch (_) {}

      setEditingAlbumModal(null);
      alert(`Artwork successfully updated for "${editingAlbumModal.title}"! All matching tracks and albums have been updated.`);
    } catch (err) {
      alert('Failed to save album artwork: ' + err.message);
    } finally {
      setSavingArtwork(false);
    }
  };

  // Full Album & Tracks Save Handler
  const handleSaveAlbumEditor = async () => {
    if (!editingAlbum) return;
    setSavingArtwork(true);
    try {
      const sub = activeArtist?.subdomain || sessionUser?.username || 'ndufo';
      const tok = tokenStore?.get?.();
      const effectiveArt = previewArtworkUrl || editingAlbum.coverArt || '';
      
      // 1. Update album artwork in backend
      const payload = {
        albumTitle: editingAlbum.title,
        release_title: editingAlbum.title,
        artworkUrl: effectiveArt,
        artwork_url: effectiveArt,
        bg_gradient: previewCoverBg || '',
        cover_text: previewCoverText || editingAlbum.title || '',
        subdomain: sub
      };

      try {
        await fetch(`${BASE}/api/catalog/albums/artwork`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(tok ? { Authorization: `Bearer ${tok}` } : {})
          },
          body: JSON.stringify(payload)
        });
      } catch (err) {
        console.warn('Backend artwork update warning:', err);
      }

      // 2. Map updated album tracks
      const updatedAlbumTracksMap = new Map();
      editingAlbumTracks.forEach(t => {
        updatedAlbumTracksMap.set(t.isrc, {
          ...t,
          release: editingAlbum.title,
          releaseType: editingAlbum.releaseType,
          year: editingAlbum.year,
          coverArt: effectiveArt || t.coverArt,
          coverBg: previewCoverBg || t.coverBg,
          coverText: previewCoverText || t.coverText,
          album_art_url: effectiveArt || t.album_art_url
        });
      });

      // Update full tracks list
      let updatedList = tracks.map(t => {
        if (updatedAlbumTracksMap.has(t.isrc)) {
          return updatedAlbumTracksMap.get(t.isrc);
        }
        const tRel = (t.release && t.release.trim()) ? t.release.trim() : 'Standalone Singles';
        if (tRel.toLowerCase() === editingAlbum.title.toLowerCase()) {
          return {
            ...t,
            release: editingAlbum.title,
            releaseType: editingAlbum.releaseType,
            coverArt: effectiveArt || t.coverArt,
            coverBg: previewCoverBg || t.coverBg,
            coverText: previewCoverText || t.coverText,
            album_art_url: effectiveArt || t.album_art_url
          };
        }
        return t;
      });

      // Add any newly created tracks that were added inside the editor
      editingAlbumTracks.forEach(t => {
        if (!updatedList.some(existing => existing.isrc === t.isrc)) {
          updatedList = [{
            ...t,
            release: editingAlbum.title,
            releaseType: editingAlbum.releaseType,
            year: editingAlbum.year,
            coverArt: effectiveArt,
            coverBg: previewCoverBg,
            coverText: previewCoverText,
            album_art_url: effectiveArt
          }, ...updatedList];
        }
      });

      setTracks(updatedList);
      try {
        localStorage.setItem('catalog_tracks', JSON.stringify(updatedList));
      } catch (_) {}

      // Push individual track updates to backend
      for (const t of editingAlbumTracks) {
        try {
          await fetch(`${BASE}/api/catalog/tracks/${encodeURIComponent(t.isrc)}?subdomain=${encodeURIComponent(sub)}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              ...(tok ? { Authorization: `Bearer ${tok}` } : {})
            },
            body: JSON.stringify({
              ...t,
              release: editingAlbum.title,
              releaseType: editingAlbum.releaseType,
              coverArt: effectiveArt || t.coverArt,
              coverBg: previewCoverBg || t.coverBg,
              album_art_url: effectiveArt || t.album_art_url
            })
          });
        } catch (e) {
          console.warn('Track update warning:', e);
        }
      }

      alert(`Successfully saved all changes for "${editingAlbum.title}"! All tracks and artwork have been updated.`);
      setManagerSubView('collections');
    } catch (err) {
      alert('Failed to save album changes: ' + (err.message || 'Unknown error'));
    } finally {
      setSavingArtwork(false);
    }
  };

  const handleAddTrackToEditingAlbum = () => {
    if (!editingAlbum) return;
    const seq = 1000 + tracks.length + editingAlbumTracks.length + 1;
    const newTrk = {
      id: Date.now(),
      isrc: `KE-TM1-26-${String(seq).padStart(5, '0')}`,
      title: `Track ${editingAlbumTracks.length + 1}`,
      artist: editingAlbum.artist || sessionUser?.artist_name || 'Ndufo',
      release: editingAlbum.title,
      releaseType: editingAlbum.releaseType || 'Album',
      year: editingAlbum.year || '2026',
      genre: editingAlbum.genre || 'Afro-House',
      duration: '3:30',
      split: 'Artist (60%) / Producer (25%) / Label (15%)',
      status: 'valid',
      coverArt: previewArtworkUrl || editingAlbum.coverArt,
      coverBg: previewCoverBg || editingAlbum.coverBg,
      coverText: previewCoverText || editingAlbum.coverText,
      syncCleared: true,
      contentAdvisory: editingAlbum.contentAdvisory || 'Clean',
      isExplicit: isExplicit(editingAlbum),
      isFeatured: false
    };
    setEditingAlbumTracks(prev => [...prev, newTrk]);
  };

  const handleDeleteTrackFromAlbum = (indexToDelete) => {
    setEditingAlbumTracks(prev => prev.filter((_, idx) => idx !== indexToDelete));
  };

  const handleUpdateAlbumTrack = (index, field, value) => {
    setEditingAlbumTracks(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };


  // Preset gradient choices
  const gradientPresets = [
    { name: 'Neon Cyber', bg: 'linear-gradient(135deg, #a855f7 0%, #06b6d4 100%)' },
    { name: 'Sunset Glow', bg: 'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)' },
    { name: 'Emerald Wave', bg: 'linear-gradient(135deg, #10b981 0%, #06b6d4 100%)' },
    { name: 'Hot Magenta', bg: 'linear-gradient(135deg, #ec4899 0%, #8b5cf6 100%)' },
    { name: 'Midnight Onyx', bg: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)' },
    { name: 'Electric Royal', bg: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)' }
  ];

  // Filtering & Sorting Logic
  const onlineGenres = Array.from(new Set(
    tracks
      .flatMap(t => String(t.genre || '').split(',').map(s => s.trim()))
      .filter(Boolean)
  )).sort();

  const filteredReleases = releases.filter(r => {
    const matchesType = releaseTypeFilter === 'all' || (r.releaseType || '').toLowerCase() === releaseTypeFilter.toLowerCase();
    const matchesGenre = genreFilter === 'all' || (r.genre || '').toLowerCase().includes(genreFilter.toLowerCase()) || r.tracks.some(t => (t.genre || '').toLowerCase().includes(genreFilter.toLowerCase()));
    const isRelFree = r.tracks.some(t => t.sale_locked || t.commercial_status === 'free_until_cleared');
    const matchesCommercial = commercialFilter === 'all' || (commercialFilter === 'free_until_cleared' ? isRelFree : !isRelFree);
    const q = searchQuery.toLowerCase();
    const matchesSearch = !searchQuery ||
      r.title.toLowerCase().includes(q) ||
      r.artist.toLowerCase().includes(q) ||
      r.genre.toLowerCase().includes(q) ||
      r.tracks.some(t => t.title.toLowerCase().includes(q));
    return matchesType && matchesGenre && matchesCommercial && matchesSearch;
  }).sort((a, b) => {
    if (sortBy === 'title_asc') return (a.title || '').localeCompare(b.title || '');
    if (sortBy === 'title_desc') return (b.title || '').localeCompare(a.title || '');
    if (sortBy === 'artist_asc') return (a.artist || '').localeCompare(b.artist || '');
    if (sortBy === 'artist_desc') return (b.artist || '').localeCompare(a.artist || '');
    if (sortBy === 'year_desc') return String(b.year || '').localeCompare(String(a.year || ''));
    if (sortBy === 'streams_desc') {
      const aS = a.tracks.reduce((sum, t) => sum + (parseInt(String(t.streams || '').replace(/\D/g, '')) || 0), 0);
      const bS = b.tracks.reduce((sum, t) => sum + (parseInt(String(t.streams || '').replace(/\D/g, '')) || 0), 0);
      return bS - aS;
    }
    return 0;
  });

  const totalReleases = filteredReleases.length;
  const paginatedReleases = filteredReleases.slice((currentReleasesPage - 1) * releasesPageSize, currentReleasesPage * releasesPageSize);

  const filteredTracks = tracks.filter(t => {
    if (releaseTypeFilter !== 'all') {
      const relObj = releases.find(r => r.title === ((t.release && t.release.trim()) ? t.release.trim() : 'Standalone Singles'));
      const relType = (relObj ? relObj.releaseType : (t.releaseType || 'Single')).toLowerCase();
      if (relType !== releaseTypeFilter.toLowerCase()) return false;
    }
    if (genreFilter !== 'all' && !(t.genre || '').toLowerCase().includes(genreFilter.toLowerCase())) {
      return false;
    }
    if (commercialFilter !== 'all') {
      const isFree = Boolean(t.sale_locked || t.commercial_status === 'free_until_cleared');
      if (commercialFilter === 'free_until_cleared' && !isFree) return false;
      if (commercialFilter === 'commercial' && isFree) return false;
    }
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      (t.title || '').toLowerCase().includes(q) ||
      (t.artist || '').toLowerCase().includes(q) ||
      (t.isrc || '').toLowerCase().includes(q) ||
      (t.release || '').toLowerCase().includes(q) ||
      (t.genre || '').toLowerCase().includes(q)
    );
  }).sort((a, b) => {
    if (sortBy === 'title_asc') return (a.title || '').localeCompare(b.title || '');
    if (sortBy === 'title_desc') return (b.title || '').localeCompare(a.title || '');
    if (sortBy === 'artist_asc') return (a.artist || '').localeCompare(b.artist || '');
    if (sortBy === 'artist_desc') return (b.artist || '').localeCompare(a.artist || '');
    if (sortBy === 'year_desc') return String(b.year || '').localeCompare(String(a.year || ''));
    if (sortBy === 'streams_desc') {
      const aS = parseInt(String(a.streams || '').replace(/\D/g, '')) || 0;
      const bS = parseInt(String(b.streams || '').replace(/\D/g, '')) || 0;
      return bS - aS;
    }
    return 0;
  });

  const paginatedTracks = filteredTracks.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const totalItems = filteredTracks.length;

  const startEdit = (tr) => {
    setEditingTrack(tr);
    setEditTitle(tr.title || '');
    setEditArtist(tr.artist || sessionUser?.artist_name || 'Ndufo');
    setEditRelease(tr.release || 'Standalone Master');
    setEditGenre(tr.genre || 'Afro-House');
    setEditSplit(tr.split || 'Artist (60%) / Producer (25%) / Label (15%)');
    setEditCoverBg(tr.coverBg || 'linear-gradient(135deg, #a855f7 0%, #06b6d4 100%)');
    setEditCoverText(tr.coverText || tr.title?.slice(0, 8) || 'Art');
    setEditFeatured(tr.isFeatured || false);
    setEditConsumptionType(tr.consumptionType || 'both');
    setEditStreamPriceCredits(tr.streamPriceCredits ?? (tr.priceCredits || 50));
    setEditDownloadPriceCredits(tr.downloadPriceCredits ?? 150);
  };

  const saveEdit = async () => {
    if (!editingTrack) return;
    if (!editTitle.trim() || !editArtist.trim()) {
      alert('Title and Artist fields cannot be empty.');
      return;
    }

    const updatedTrack = {
      ...editingTrack,
      title: editTitle.trim(),
      artist: editArtist.trim(),
      release: editRelease.trim(),
      genre: editGenre,
      split: editSplit.trim(),
      coverBg: editCoverBg,
      coverText: editCoverText,
      isFeatured: editFeatured,
      consumptionType: editConsumptionType,
      streamPriceCredits: Number(editStreamPriceCredits) || 50,
      downloadPriceCredits: Number(editDownloadPriceCredits) || 150,
      priceCredits: Number(editStreamPriceCredits) || 50
    };

    const updatedList = tracks.map(t => t.isrc === editingTrack.isrc ? updatedTrack : t);
    setTracks(updatedList);
    try {
      localStorage.setItem('catalog_tracks', JSON.stringify(updatedList));
    } catch (_) {}

    const sub = activeArtist?.subdomain || sessionUser?.username || 'ndufo';
    const tok = tokenStore?.get?.();
    try {
      const res = await fetch(`${BASE}/api/catalog/tracks/${encodeURIComponent(editingTrack.isrc)}?subdomain=${encodeURIComponent(sub)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(tok ? { Authorization: `Bearer ${tok}` } : {})
        },
        body: JSON.stringify(updatedTrack)
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        console.warn('Backend track update error:', err.detail || res.status);
      }
    } catch (e) {
      console.warn('Backend track update warning:', e);
    }

    setEditingTrack(null);
  };

  const confirmDeleteTrack = async () => {
    if (!deletingTrack) return;
    setIsDeleting(true);
    const targetIsrc = deletingTrack.isrc;

    const sub = activeArtist?.subdomain || sessionUser?.username || 'ndufo';
    const tok = tokenStore?.get?.();
    try {
      const res = await fetch(`${BASE}/api/catalog/tracks/${encodeURIComponent(targetIsrc)}?subdomain=${encodeURIComponent(sub)}`, {
        method: 'DELETE',
        headers: tok ? { Authorization: `Bearer ${tok}` } : {}
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        alert(err.detail || `Failed to delete track (${res.status})`);
        return;
      }
      const updatedList = tracks.filter(t => t.isrc !== targetIsrc);
      setTracks(updatedList);
      setSelectedTrackIsrcs(prev => prev.filter(id => id !== targetIsrc));
      try {
        localStorage.setItem('catalog_tracks', JSON.stringify(updatedList));
      } catch (_) {}
    } catch (e) {
      console.warn('Backend track delete warning:', e);
      alert(e.message || 'Failed to delete track.');
    } finally {
      setIsDeleting(false);
      setDeletingTrack(null);
    }
  };

  // Drag and Drop files
  const handleDragOver = (e) => { e.preventDefault(); setIsDragOver(true); };
  const handleDragLeave = () => { setIsDragOver(false); };
  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(Array.from(e.dataTransfer.files));
    }
  };
  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(Array.from(e.target.files));
    }
  };

  const handleFiles = async (files) => {
    setLoading(true);
    const grads = [
      'linear-gradient(135deg, #a855f7 0%, #06b6d4 100%)',
      'linear-gradient(135deg, #ec4899 0%, #3b82f6 100%)',
      'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)',
      'linear-gradient(135deg, #10b981 0%, #06b6d4 100%)'
    ];

    const newTracksList = files.map((file, index) => {
      const cleanName = file.name.replace(/\.[^/.]+$/, "").replace(/[_-]/g, " ");
      const words = cleanName.split(" ").filter(Boolean);
      const title = words.map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ") || 'Master Cue';
      const seq = 1000 + tracks.length + index + 1;
      const coverBg = grads[Math.floor(Math.random() * grads.length)];
      const coverText = title.split(' ')[0] || 'Single';

      return {
        id: Date.now() + index,
        isrc: `KE-TM1-26-${String(seq).padStart(5, '0')}`,
        title: title,
        artist: sessionUser?.artist_name || sessionUser?.name || 'Ndufo',
        release: 'Direct Master Ingest',
        releaseType: 'Single',
        year: '2026',
        split: 'Artist (60%) / Producer (25%) / Label (15%)',
        publishingSplit: 'Writer (50%) / Publisher (50%)',
        distributionSplit: 'Artist (60%) / Producer (25%) / Label (15%)',
        genre: 'Afro-House',
        duration: '3:30',
        status: 'valid',
        syncCleared: true,
        isFeatured: index === 0,
        coverBg,
        coverText
      };
    });

    const mergedTracks = [...newTracksList, ...tracks];
    setTracks(mergedTracks);
    setUploadedFiles(prev => [...files.map(f => f.name), ...prev]);
    setCurrentPage(1);

    try {
      localStorage.setItem('catalog_tracks', JSON.stringify(mergedTracks));
    } catch (_) {}

    const sub = sessionUser?.username || 'ndufo';
    for (const tr of newTracksList) {
      try {
        await fetch(`${BASE}/api/catalog/tracks?subdomain=${encodeURIComponent(sub)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(tr)
        });
      } catch (err) {}
    }

    setLoading(false);
    alert(`Successfully ingested ${files.length} audio file(s) into your catalogue!`);
  };

  const handleValidate = async () => {
    setLoading(true);
    setValidationResult(null);
    setErrors([]);

    if (selectedPreset === 'standard') {
      setValidationResult('pass');
      const standardTracks = [
        { id: Date.now() + 1, isrc: 'US-123-45678', title: 'Midnight Grooves', artist: 'Aisha Okoro', split: 'Artist (50%) / Producer (30%) / Label (20%)', genre: 'Afro-House', status: 'valid', coverBg: 'linear-gradient(135deg, #a855f7 0%, #06b6d4 100%)', coverText: 'Midnight', isFeatured: true },
        { id: Date.now() + 2, isrc: 'US-123-45679', title: 'Neon Shadows', artist: 'Aisha Okoro', split: 'Artist (50%) / Producer (50%)', genre: 'Deep-House', status: 'valid', coverBg: 'linear-gradient(135deg, #ec4899 0%, #3b82f6 100%)', coverText: 'Shadows', isFeatured: false },
        { id: Date.now() + 3, isrc: 'US-123-45680', title: 'Nairobi Sunset', artist: 'Aisha Okoro', split: 'Artist (40%) / Label (60%)', genre: 'Amapiano', status: 'valid', coverBg: 'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)', coverText: 'Sunset', isFeatured: true },
        { id: Date.now() + 4, isrc: 'US-123-45681', title: 'Kilimanjaro Vibe', artist: 'Aisha Okoro', split: 'Artist (50%) / Producer (50%)', genre: 'Afrobeats', status: 'valid', coverBg: 'linear-gradient(135deg, #10b981 0%, #06b6d4 100%)', coverText: 'Vibe', isFeatured: false }
      ];
      const existingIsrcs = tracks.map(t => t.isrc);
      const filteredNew = standardTracks.filter(t => !existingIsrcs.includes(t.isrc));
      const updatedList = [...filteredNew, ...tracks];
      setTracks(updatedList);
      try {
        localStorage.setItem('catalog_tracks', JSON.stringify(updatedList));
      } catch (_) {}

      const sub = sessionUser?.username || 'ndufo';
      for (const tr of filteredNew) {
        try {
          await fetch(`${BASE}/api/catalog/tracks?subdomain=${encodeURIComponent(sub)}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(tr)
          });
        } catch (_) {}
      }
      setCurrentPage(1);
    } else {
      setValidationResult('fail');
      setErrors([
        "Row 3: ISRC 'US- sunset-80' format invalid. Must match standard format (XX-XXX-XX-XXXXX).",
        "Row 2: Primary artist field cannot be blank for 'Neon Shadows'.",
        "Row 4: Split configuration total must sum to 100%. Currently sums to 80%."
      ]);
    }
    setLoading(false);
  };

  const handleAddTrack = async (e) => {
    e.preventDefault();
    if (!newTitle || !newArtist || !newIsrc) {
      alert('Title, Artist, and ISRC are required.');
      return;
    }

    const newTrack = {
      id: Date.now(),
      isrc: newIsrc.trim(),
      title: newTitle.trim(),
      artist: newArtist.trim(),
      release: 'Standalone Master',
      split: `Artist (${newArtistSplit}%) / Producer (${newProducerSplit}%) / Label (${newLabelSplit}%)`,
      publishingSplit: 'Writer (50%) / Publisher (50%)',
      distributionSplit: `Artist (${newArtistSplit}%) / Producer (${newProducerSplit}%) / Label (${newLabelSplit}%)`,
      genre: newGenre,
      status: 'valid',
      coverBg: newCoverBg || 'linear-gradient(135deg, #a855f7 0%, #06b6d4 100%)',
      coverText: newCoverText || 'Art',
      syncCleared: true,
      contentAdvisory: newAdvisory,
      isExplicit: newAdvisory === 'Explicit',
      isFeatured: false
    };

    const updatedList = [newTrack, ...tracks];
    setTracks(updatedList);
    try {
      localStorage.setItem('catalog_tracks', JSON.stringify(updatedList));
    } catch (_) {}

    const sub = sessionUser?.username || 'ndufo';
    try {
      await fetch(`${BASE}/api/catalog/tracks?subdomain=${encodeURIComponent(sub)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTrack)
      });
    } catch (err) {}

    setNewTitle('');
    setNewIsrc('');
    setNewCoverText('New Release');
    setCurrentPage(1);
    alert('Track manually added to catalogue successfully!');
  };

  return (
    <div>
      {/* Top Header Bar with Mode Toggles and Sidebar Collapse */}
      <div style={{
        background: '#0a0f1d',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: '6px',
        padding: '14px 20px',
        marginBottom: '20px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '14px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.3)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          {/* Sidebar Collapse Toggle Button within Catalogue Manager */}
          {onToggleSidebar && (
            <button
              type="button"
              onClick={onToggleSidebar}
              style={{
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                color: '#cbd5e1',
                padding: '7px 12px',
                borderRadius: '3px',
                fontWeight: 700,
                fontSize: '12px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                transition: 'all 0.2s ease'
              }}
              title={collapsed ? "Expand sidebar navigation" : "Collapse sidebar navigation"}
            >
              {collapsed ? <RiArrowRightSFill size={16} /> : <RiArrowLeftSFill size={16} />}
              <span>{collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}</span>
            </button>
          )}

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <RiDiscLine size={20} color="var(--cyan)" />
              <h2
                onClick={() => { setManagerSubView('collections'); setEditingAlbum(null); setEditingTrack(null); setViewMode('manager'); }}
                title="Click to return to Catalogue Overview"
                style={{ fontSize: '18px', fontWeight: 900, color: '#fff', margin: 0, cursor: 'pointer', transition: 'color 0.15s ease' }}
                onMouseEnter={e => e.currentTarget.style.color = '#00f0ff'}
                onMouseLeave={e => e.currentTarget.style.color = '#fff'}
              >
                Catalogue Manager
              </h2>
              <span style={{
                background: 'rgba(0, 240, 255, 0.15)',
                color: '#00f0ff',
                fontSize: '11px',
                fontWeight: 800,
                padding: '2px 8px',
                borderRadius: '3px'
              }}>
                {tracks.length} Tracks • {releases.length} Releases
              </span>
            </div>
            {/* Breadcrumb Navigation when inside track or album entry */}
            {(managerSubView === 'album-edit' || editingTrack) ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11.5px', marginTop: '3px', color: '#94a3b8' }}>
                <span
                  onClick={() => { setManagerSubView('collections'); setEditingAlbum(null); setEditingTrack(null); setViewMode('manager'); }}
                  style={{ color: '#00f0ff', cursor: 'pointer', fontWeight: 700, textDecoration: 'underline' }}
                  title="Return to Catalogue Overview"
                >
                  Catalogue Overview
                </span>
                <span>/</span>
                <span style={{ color: '#fff', fontWeight: 700 }}>
                  {editingAlbum ? editingAlbum.title : (editingTrack ? editingTrack.title : 'Entry Details')}
                </span>
              </div>
            ) : (
              <p style={{ margin: '3px 0 0', fontSize: '11.5px', color: '#94a3b8' }}>
                Select between albums, EPs, and singles, manage cover artwork, and stream full releases.
              </p>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          {/* Multi-Artist Roster Selector for Labels, Publishers & Managers */}
          <ArtistRosterSelector
            sessionUser={sessionUser}
            activeSubdomain={activeArtist?.subdomain || creatorEpk?.subdomain || 'ndufo'}
            onSelectArtist={onSelectArtist}
            compact={true}
          />

          {/* All Platform Artists Cross-Catalogue Toggle */}
          <button
            type="button"
            onClick={handleToggleAllCatalogue}
            style={{
              background: viewAllCatalogue ? '#00f0ff' : 'rgba(255,255,255,0.06)',
              color: viewAllCatalogue ? '#000' : '#cbd5e1',
              border: viewAllCatalogue ? 'none' : '1px solid rgba(255,255,255,0.18)',
              padding: '7px 12px',
              borderRadius: '3px',
              fontWeight: 800,
              fontSize: '12px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
            title={viewAllCatalogue ? "Switch to single artist roster view" : "View roster catalogue"}
          >
            <RiDatabase2Fill size={14} />
            <span>{viewAllCatalogue 
              ? (sessionUser?.role === 'label' ? 'Label Roster Catalog' : 'Entire Catalogue (All Artists)') 
              : (sessionUser?.role === 'label' ? 'View Label Roster Catalog' : 'View Entire Catalogue')}</span>
          </button>

          {/* Manage Genres Admin Action Button - Strictly Gated to Admin */}
          {sessionUser?.role === 'admin' && (
            <button
              type="button"
              onClick={() => setShowGenreManager(true)}
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.18)',
                color: '#cbd5e1',
                padding: '7px 12px',
                borderRadius: '3px',
                fontWeight: 700,
                fontSize: '12px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
              title="Add, edit, and delete authoritative genres (Admin Only)"
            >
              <RiPriceTag3Fill size={14} style={{ color: '#00f0ff' }} />
              <span>Manage Genres</span>
            </button>
          )}

          {/* Wizard vs Manager Switcher */}
          <div style={{ display: 'flex', background: 'rgba(0,0,0,0.5)', padding: '3px', borderRadius: '3px', border: '1px solid rgba(255,255,255,0.1)' }}>
            <button
              type="button"
              onClick={() => setViewMode('wizard')}
              style={{
                background: viewMode === 'wizard' ? '#00f0ff' : 'transparent',
                color: viewMode === 'wizard' ? '#000' : '#cbd5e1',
                border: 'none',
                padding: '7px 14px',
                borderRadius: '3px',
                fontWeight: 800,
                fontSize: '12px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <RiMagicLine size={14} />
              <span>Start Here</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('manager')}
              style={{
                background: viewMode === 'manager' ? '#00f0ff' : 'transparent',
                color: viewMode === 'manager' ? '#000' : '#cbd5e1',
                border: 'none',
                padding: '7px 14px',
                borderRadius: '3px',
                fontWeight: 800,
                fontSize: '12px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <RiFileList3Line size={14} />
              <span>Catalogue ({tracks.length})</span>
            </button>
          </div>
        </div>
      </div>

      {/* RENDER EITHER WIZARD OR MANAGER */}
      {viewMode === 'wizard' ? (
        <CatalogueWizard
          onSwitchToManager={() => setViewMode('manager')}
          onIngestComplete={(newTracks) => {
            setTracks(newTracks);
            setViewMode('manager');
          }}
          sessionUser={sessionUser}
          creatorEpk={creatorEpk}
          existingTracksCount={tracks.length}
        />
      ) : (
        /* MANAGER VIEW */
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Release Type Filter Pills & Sub-View Switcher Bar */}
          <div style={{
            background: 'rgba(15, 23, 42, 0.6)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '6px',
            padding: '12px 18px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px'
          }}>
            {/* Release Type Filter Pills */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '11px', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px', marginRight: '4px' }}>
                Filter By:
              </span>
              {[
                { id: 'all', label: `All Releases (${releases.length})` },
                { id: 'album', label: `Albums (${releases.filter(r => (r.releaseType || '').toLowerCase() === 'album').length})` },
                { id: 'ep', label: `EPs (${releases.filter(r => (r.releaseType || '').toLowerCase() === 'ep').length})` },
                { id: 'single', label: `Singles (${releases.filter(r => (r.releaseType || '').toLowerCase() === 'single').length})` },
                { id: 'dj mix', label: `DJ Mixes (${releases.filter(r => (r.releaseType || '').toLowerCase() === 'dj mix').length})` },
                { id: 'mixtape', label: `Mixtapes (${releases.filter(r => (r.releaseType || '').toLowerCase() === 'mixtape').length})` }
              ].map(f => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => { setReleaseTypeFilter(f.id); setCurrentPage(1); setCurrentReleasesPage(1); }}
                  style={{
                    background: releaseTypeFilter === f.id ? '#00f0ff' : 'rgba(255,255,255,0.05)',
                    color: releaseTypeFilter === f.id ? '#000' : '#cbd5e1',
                    border: releaseTypeFilter === f.id ? 'none' : '1px solid rgba(255,255,255,0.12)',
                    padding: '5px 14px',
                    borderRadius: '3px',
                    fontWeight: 700,
                    fontSize: '11.5px',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                >
                  {f.label}
                </button>
              ))}
              <select
                value={genreFilter}
                onChange={e => { setGenreFilter(e.target.value); setCurrentPage(1); setCurrentReleasesPage(1); }}
                style={{
                  background: '#0d1326',
                  border: '1px solid rgba(255,255,255,0.15)',
                  color: '#cbd5e1',
                  padding: '5px 10px',
                  borderRadius: '3px',
                  fontSize: '11.5px',
                  fontWeight: 700
                }}
              >
                <option value="all">All Genres ({onlineGenres.length})</option>
                {onlineGenres.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
              <select
                value={commercialFilter}
                onChange={e => { setCommercialFilter(e.target.value); setCurrentPage(1); setCurrentReleasesPage(1); }}
                style={{
                  background: '#0d1326',
                  border: '1px solid rgba(255,255,255,0.15)',
                  color: '#cbd5e1',
                  padding: '5px 10px',
                  borderRadius: '3px',
                  fontSize: '11.5px',
                  fontWeight: 700
                }}
              >
                <option value="all">All Statuses</option>
                <option value="commercial">Commercial Ready</option>
                <option value="free_until_cleared">Free / Clearance Pending</option>
              </select>
            </div>

            {/* Sub-view switcher: Collections vs Table */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ display: 'flex', background: 'rgba(0,0,0,0.4)', padding: '2px', borderRadius: '3px', border: '1px solid rgba(255,255,255,0.1)' }}>
                <button
                  type="button"
                  onClick={() => setManagerSubView('collections')}
                  style={{
                    background: managerSubView === 'collections' ? 'rgba(0,240,255,0.2)' : 'transparent',
                    color: managerSubView === 'collections' ? '#00f0ff' : '#94a3b8',
                    border: 'none',
                    padding: '6px 12px',
                    borderRadius: '3px',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px'
                  }}
                >
                  <RiFolderMusicLine size={13} />
                  <span>Albums & Collections</span>
                </button>
                <button
                  type="button"
                  onClick={() => setManagerSubView('table')}
                  style={{
                    background: managerSubView === 'table' ? 'rgba(0,240,255,0.2)' : 'transparent',
                    color: managerSubView === 'table' ? '#00f0ff' : '#94a3b8',
                    border: 'none',
                    padding: '6px 12px',
                    borderRadius: '3px',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px'
                  }}
                >
                  <RiTableLine size={13} />
                  <span>All Tracks Table</span>
                </button>
              </div>

              {/* Top Sorting Selector */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 700 }}>Sort:</span>
                <select
                  value={sortBy}
                  onChange={e => { setSortBy(e.target.value); setCurrentPage(1); }}
                  style={{
                    background: '#04060d',
                    border: '1px solid rgba(255,255,255,0.15)',
                    color: '#00f0ff',
                    padding: '6px 10px',
                    borderRadius: '3px',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    outline: 'none',
                    cursor: 'pointer'
                  }}
                  title="Sort catalogue releases and tracks"
                >
                  <option value="default">Default Order</option>
                  <option value="title_asc">Title (A-Z)</option>
                  <option value="title_desc">Title (Z-A)</option>
                  <option value="artist_asc">Artist (A-Z)</option>
                  <option value="artist_desc">Artist (Z-A)</option>
                  <option value="streams_desc">Streams (Highest First)</option>
                  <option value="year_desc">Year (Newest First)</option>
                </select>
              </div>

              <DashboardSearchBar 
                value={searchQuery} 
                onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }} 
                placeholder="Search releases & tracks..." 
              />
            </div>
          </div>

          {/* SUB-VIEW 0: DEDICATED ALBUM & TRACKS EDIT VIEW */}
          {managerSubView === 'album-edit' && editingAlbum ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Top Navigation & Action Bar */}
              <div style={{
                background: 'rgba(15, 23, 42, 0.7)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(0, 240, 255, 0.25)',
                borderRadius: '6px',
                padding: '14px 20px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '12px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <button
                    type="button"
                    onClick={() => setManagerSubView('collections')}
                    style={{
                      background: 'rgba(255, 255, 255, 0.06)',
                      border: '1px solid rgba(255, 255, 255, 0.15)',
                      color: '#cbd5e1',
                      padding: '7px 14px',
                      borderRadius: '3px',
                      fontWeight: 700,
                      fontSize: '12px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <RiArrowLeftLine size={14} />
                    <span>Back to Catalogue</span>
                  </button>

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 900, color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span>Editing Album: <span style={{ color: '#00f0ff' }}>{editingAlbum.title}</span></span>
                        {isReleaseExplicit(editingAlbum) && <ExplicitBadge size="sm" showLabel={true} />}
                      </h3>
                      <span style={{
                        background: 'rgba(0, 240, 255, 0.15)',
                        color: '#00f0ff',
                        fontSize: '10px',
                        fontWeight: 800,
                        padding: '2px 8px',
                        borderRadius: '3px',
                        textTransform: 'uppercase'
                      }}>
                        {editingAlbum.releaseType || 'Album'}
                      </span>
                    </div>
                    <p style={{ margin: '2px 0 0', fontSize: '11.5px', color: '#94a3b8' }}>
                      Modify track titles, audio playback cues, ISRCs, artist credits, revenue splits, and 1:1 cover artwork.
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {/* Stream Album Button */}
                  <button
                    type="button"
                    onClick={() => {
                      if (editingAlbumTracks.length > 0 && typeof onPlayTrack === 'function') {
                        onPlayTrack(editingAlbumTracks[0], editingAlbumTracks);
                      }
                    }}
                    style={{
                      background: 'rgba(255, 255, 255, 0.08)',
                      border: '1px solid rgba(255, 255, 255, 0.15)',
                      color: '#fff',
                      padding: '8px 16px',
                      borderRadius: '3px',
                      fontWeight: 700,
                      fontSize: '12px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                    title="Stream this album from beginning to end"
                  >
                    <RiPlayFill size={14} color="var(--cyan)" />
                    <span>Stream Album</span>
                  </button>

                  {/* Save Changes Button */}
                  <button
                    type="button"
                    disabled={savingArtwork}
                    onClick={handleSaveAlbumEditor}
                    style={{
                      background: '#00f0ff',
                      color: '#000',
                      border: 'none',
                      padding: '8px 18px',
                      borderRadius: '3px',
                      fontWeight: 800,
                      fontSize: '12px',
                      cursor: savingArtwork ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      opacity: savingArtwork ? 0.7 : 1,
                      boxShadow: '0 2px 10px rgba(0, 240, 255, 0.4)'
                    }}
                  >
                    <RiSaveLine size={14} />
                    <span>{savingArtwork ? 'Saving Changes...' : 'Save All Changes'}</span>
                  </button>
                </div>
              </div>

              {/* Two Column Layout: Left Artwork & Release Details, Right Tracklist Editor */}
              <div className="album-editor-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', gap: '24px', alignItems: 'start' }}>
                
                {/* LEFT: Artwork & Album Info */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {/* Artwork Preview Card */}
                  <div className="dashboard-card" style={{ padding: '18px', borderRadius: '6px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div style={{
                      width: '260px',
                      height: '260px',
                      borderRadius: '3px',
                      overflow: 'hidden',
                      background: previewCoverBg || 'linear-gradient(135deg, #a855f7 0%, #06b6d4 100%)',
                      boxShadow: '0 10px 30px rgba(0,0,0,0.6)',
                      border: '1px solid rgba(255,255,255,0.15)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      position: 'relative'
                    }}>
                      {previewArtworkUrl ? (
                        <img
                          src={previewArtworkUrl}
                          alt="Album Artwork Preview"
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      ) : (
                        <div style={{ textAlign: 'center', padding: '20px', color: '#fff', textShadow: '0 2px 8px rgba(0,0,0,0.8)' }}>
                          <RiDiscLine size={48} style={{ opacity: 0.8, marginBottom: '8px' }} />
                          <div style={{ fontSize: '18px', fontWeight: 900 }}>{previewCoverText || editingAlbum.title}</div>
                          <div style={{ fontSize: '11px', opacity: 0.8, marginTop: '4px' }}>{editingAlbum.artist}</div>
                        </div>
                      )}

                      {/* Quick Play Overlay on Artwork */}
                      {editingAlbumTracks.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            if (typeof onPlayTrack === 'function') {
                              onPlayTrack(editingAlbumTracks[0], editingAlbumTracks);
                            }
                          }}
                          style={{
                            position: 'absolute',
                            bottom: '12px',
                            right: '12px',
                            width: '42px',
                            height: '42px',
                            borderRadius: '3px',
                            background: '#00f0ff',
                            color: '#000',
                            border: 'none',
                            fontSize: '16px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            boxShadow: '0 4px 15px rgba(0,240,255,0.5)'
                          }}
                          title="Stream Album"
                        >
                          <RiPlayFill size={18} />
                        </button>
                      )}
                    </div>

                    {/* Artwork Tab Switcher */}
                    <div style={{ display: 'flex', width: '100%', marginTop: '14px', background: 'rgba(0,0,0,0.4)', padding: '2px', borderRadius: '3px', border: '1px solid rgba(255,255,255,0.1)' }}>
                      <button
                        type="button"
                        onClick={() => setArtworkModalTab('upload')}
                        style={{
                          flex: 1,
                          background: artworkModalTab === 'upload' ? 'rgba(0,240,255,0.2)' : 'transparent',
                          color: artworkModalTab === 'upload' ? '#00f0ff' : '#94a3b8',
                          border: 'none',
                          padding: '6px 8px',
                          borderRadius: '3px',
                          fontSize: '11px',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '4px'
                        }}
                      >
                        <RiUploadCloud2Line size={13} />
                        <span>Upload</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setArtworkModalTab('ai')}
                        style={{
                          flex: 1,
                          background: artworkModalTab === 'ai' ? 'rgba(0,240,255,0.2)' : 'transparent',
                          color: artworkModalTab === 'ai' ? '#00f0ff' : '#94a3b8',
                          border: 'none',
                          padding: '6px 8px',
                          borderRadius: '3px',
                          fontSize: '11px',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '4px'
                        }}
                      >
                        <RiSparklingLine size={13} />
                        <span>Social AI</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setArtworkModalTab('gradient')}
                        style={{
                          flex: 1,
                          background: artworkModalTab === 'gradient' ? 'rgba(0,240,255,0.2)' : 'transparent',
                          color: artworkModalTab === 'gradient' ? '#00f0ff' : '#94a3b8',
                          border: 'none',
                          padding: '6px 8px',
                          borderRadius: '3px',
                          fontSize: '11px',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '4px'
                        }}
                      >
                        <RiPaletteLine size={13} />
                        <span>Themes</span>
                      </button>
                    </div>

                    {/* Tab 1: Upload File */}
                    {artworkModalTab === 'upload' && (
                      <div style={{ width: '100%', marginTop: '12px' }}>
                        <input
                          type="file"
                          ref={artworkFileInputRef}
                          onChange={handleArtworkFileUpload}
                          accept="image/*"
                          style={{ display: 'none' }}
                        />
                        <button
                          type="button"
                          onClick={() => artworkFileInputRef.current?.click()}
                          style={{
                            width: '100%',
                            padding: '12px',
                            border: '1px dashed rgba(0, 240, 255, 0.4)',
                            background: 'rgba(0, 240, 255, 0.05)',
                            borderRadius: '3px',
                            color: '#00f0ff',
                            fontSize: '11.5px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '6px'
                          }}
                        >
                          <RiImageAddLine size={15} />
                          <span>Choose Artwork File (PNG, JPG, WebP)</span>
                        </button>
                      </div>
                    )}

                    {/* Tab 2: Social AI Artwork Generator */}
                    {artworkModalTab === 'ai' && (
                      <div style={{ width: '100%', marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <textarea
                          value={aiPrompt}
                          onChange={(e) => setAiPrompt(e.target.value)}
                          rows={2}
                          className="form-control"
                          placeholder="Describe your desired cover artwork style..."
                          style={{ fontSize: '11px', padding: '8px', borderRadius: '3px' }}
                        />
                        <button
                          type="button"
                          disabled={generatingAiArt}
                          onClick={handleGenerateAiArtwork}
                          style={{
                            width: '100%',
                            background: 'linear-gradient(135deg, #a855f7 0%, #06b6d4 100%)',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '3px',
                            padding: '8px',
                            fontSize: '11.5px',
                            fontWeight: 700,
                            cursor: generatingAiArt ? 'not-allowed' : 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '6px',
                            opacity: generatingAiArt ? 0.7 : 1
                          }}
                        >
                          <RiSparklingLine size={14} />
                          <span>{generatingAiArt ? 'Generating with AI...' : 'Generate AI Cover (1:1)'}</span>
                        </button>
                      </div>
                    )}

                    {/* Tab 3: Themes / Gradients */}
                    {artworkModalTab === 'gradient' && (
                      <div style={{ width: '100%', marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <input
                          type="text"
                          value={previewCoverText}
                          onChange={(e) => setPreviewCoverText(e.target.value)}
                          placeholder="Cover text label (e.g. Midnight)"
                          className="form-control"
                          style={{ fontSize: '11px', padding: '6px', borderRadius: '3px' }}
                        />
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
                          {gradientPresets.map(preset => (
                            <button
                              key={preset.name}
                              type="button"
                              onClick={() => {
                                setPreviewCoverBg(preset.bg);
                                setPreviewArtworkUrl('');
                              }}
                              style={{
                                background: preset.bg,
                                border: previewCoverBg === preset.bg ? '2px solid #fff' : '1px solid rgba(255,255,255,0.2)',
                                borderRadius: '3px',
                                height: '28px',
                                color: '#fff',
                                fontSize: '9px',
                                fontWeight: 'bold',
                                cursor: 'pointer',
                                textShadow: '0 1px 4px rgba(0,0,0,0.8)'
                              }}
                            >
                              {preset.name.split(' ')[0]}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Album Metadata Card */}
                  <div className="dashboard-card" style={{ padding: '16px', borderRadius: '6px' }}>
                    <h4 style={{ margin: '0 0 12px', fontSize: '13px', fontWeight: 800, color: '#fff' }}>
                      Release Information
                    </h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <div>
                        <label style={{ fontSize: '11px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Album / Release Title</label>
                        <input
                          type="text"
                          value={editingAlbum.title}
                          onChange={(e) => setEditingAlbum({ ...editingAlbum, title: e.target.value })}
                          className="form-control"
                          style={{ fontSize: '12px', padding: '7px', borderRadius: '3px' }}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: '11px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Primary Artist</label>
                        <input
                          type="text"
                          value={editingAlbum.artist}
                          onChange={(e) => setEditingAlbum({ ...editingAlbum, artist: e.target.value })}
                          className="form-control"
                          style={{ fontSize: '12px', padding: '7px', borderRadius: '3px' }}
                        />
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                        <div>
                          <label style={{ fontSize: '11px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Release Type</label>
                          <select
                            value={editingAlbum.releaseType || 'Album'}
                            onChange={(e) => setEditingAlbum({ ...editingAlbum, releaseType: e.target.value })}
                            className="form-control"
                            style={{ fontSize: '12px', padding: '7px', borderRadius: '3px' }}
                          >
                            <option value="Album">Album</option>
                            <option value="EP">EP</option>
                            <option value="Single">Single</option>
                          </select>
                        </div>
                        <div>
                          <label style={{ fontSize: '11px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Release Year</label>
                          <input
                            type="text"
                            value={editingAlbum.year || '2026'}
                            onChange={(e) => setEditingAlbum({ ...editingAlbum, year: e.target.value })}
                            className="form-control"
                            style={{ fontSize: '12px', padding: '7px', borderRadius: '3px' }}
                          />
                        </div>
                      </div>
                      <div>
                        <label style={{ fontSize: '11px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Primary Genre</label>
                        <input
                          type="text"
                          value={editingAlbum.genre || 'Afro-House'}
                          onChange={(e) => setEditingAlbum({ ...editingAlbum, genre: e.target.value })}
                          className="form-control"
                          style={{ fontSize: '12px', padding: '7px', borderRadius: '3px' }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* RIGHT: Album Tracks Editor with Inline Audio Playback */}
                <div className="dashboard-card" style={{ padding: '20px', borderRadius: '6px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
                    <div>
                      <h4 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: '#fff' }}>
                        Album Tracklist ({editingAlbumTracks.length} Tracks)
                      </h4>
                      <p style={{ margin: '2px 0 0', fontSize: '11.5px', color: '#94a3b8' }}>
                        Click the play button to preview any track directly. Edit titles, ISRCs, artists, and splits.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleAddTrackToEditingAlbum}
                      style={{
                        background: 'rgba(0, 240, 255, 0.1)',
                        border: '1px solid rgba(0, 240, 255, 0.3)',
                        color: '#00f0ff',
                        padding: '7px 12px',
                        borderRadius: '3px',
                        fontWeight: 700,
                        fontSize: '11.5px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px'
                      }}
                    >
                      <RiAddLine size={14} />
                      <span>Add Track to Album</span>
                    </button>
                  </div>

                  {/* Tracks List */}
                  {editingAlbumTracks.length === 0 ? (
                    <div style={{ padding: '40px 20px', textAlign: 'center', color: '#64748b' }}>
                      <RiMusic2Line size={32} style={{ marginBottom: '8px', opacity: 0.4 }} />
                      <p style={{ margin: 0, fontSize: '13px' }}>No tracks currently in this album.</p>
                      <button
                        type="button"
                        onClick={handleAddTrackToEditingAlbum}
                        className="btn-primary"
                        style={{ marginTop: '12px', padding: '6px 14px', fontSize: '11.5px', borderRadius: '3px' }}
                      >
                        Add First Track
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {editingAlbumTracks.map((trk, idx) => (
                        <div
                          key={trk.isrc || idx}
                          style={{
                            background: 'rgba(255, 255, 255, 0.02)',
                            border: '1px solid rgba(255, 255, 255, 0.08)',
                            borderRadius: '3px',
                            padding: '12px 14px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '10px',
                            transition: 'border-color 0.15s ease'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, minWidth: 0 }}>
                              {/* Inline Audio Play Button */}
                              <button
                                type="button"
                                onClick={() => {
                                  if (typeof onPlayTrack === 'function') {
                                    onPlayTrack(trk, editingAlbumTracks);
                                  }
                                }}
                                style={{
                                  width: '32px',
                                  height: '32px',
                                  borderRadius: '3px',
                                  background: '#00f0ff',
                                  color: '#000',
                                  border: 'none',
                                  fontSize: '13px',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  boxShadow: '0 2px 8px rgba(0, 240, 255, 0.3)',
                                  flexShrink: 0
                                }}
                                title={`Play "${trk.title}"`}
                              >
                                <RiPlayFill size={15} />
                              </button>

                              <span style={{ color: '#64748b', fontSize: '12px', fontWeight: 800, width: '20px' }}>
                                {idx + 1}.
                              </span>

                              {/* Title Input */}
                              <div style={{ flex: 1, minWidth: '160px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <input
                                  type="text"
                                  value={trk.title}
                                  onChange={(e) => handleUpdateAlbumTrack(idx, 'title', e.target.value)}
                                  placeholder="Track Title"
                                  className="form-control"
                                  style={{ fontSize: '12.5px', fontWeight: 700, color: '#fff', padding: '6px 10px', borderRadius: '3px', flex: 1 }}
                                />
                                {isExplicit(trk) && <ExplicitBadge size="xs" />}
                              </div>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              {/* ISRC Input */}
                              <input
                                type="text"
                                value={trk.isrc}
                                onChange={(e) => handleUpdateAlbumTrack(idx, 'isrc', e.target.value)}
                                placeholder="ISRC"
                                className="form-control"
                                style={{ width: '150px', fontSize: '11px', fontFamily: 'monospace', color: 'var(--cyan)', padding: '6px 8px', borderRadius: '3px' }}
                                title="ISRC Code"
                              />

                              {/* Duration Input */}
                              <input
                                type="text"
                                value={trk.duration || '3:30'}
                                onChange={(e) => handleUpdateAlbumTrack(idx, 'duration', e.target.value)}
                                placeholder="Duration"
                                className="form-control"
                                style={{ width: '60px', fontSize: '11px', textAlign: 'center', padding: '6px 4px', borderRadius: '3px' }}
                                title="Track Duration"
                              />

                              {/* Delete Track Button */}
                              <button
                                type="button"
                                onClick={() => handleDeleteTrackFromAlbum(idx)}
                                style={{
                                  background: 'rgba(239, 68, 68, 0.1)',
                                  border: '1px solid rgba(239, 68, 68, 0.25)',
                                  color: '#ef4444',
                                  width: '30px',
                                  height: '30px',
                                  borderRadius: '3px',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center'
                                }}
                                title="Remove track from this album"
                              >
                                <RiDeleteBin6Line size={13} />
                              </button>
                            </div>
                          </div>

                          {/* Secondary Track Row: Artist, Genre, Splits, Advisory */}
                          <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr 1.6fr 1.1fr', gap: '8px', alignItems: 'center' }}>
                            <input
                              type="text"
                              value={trk.artist}
                              onChange={(e) => handleUpdateAlbumTrack(idx, 'artist', e.target.value)}
                              placeholder="Artist / Feature"
                              className="form-control"
                              style={{ fontSize: '11px', padding: '5px 8px', borderRadius: '3px' }}
                            />
                            <select
                              value={trk.genre || 'Afro-House'}
                              onChange={(e) => handleUpdateAlbumTrack(idx, 'genre', e.target.value)}
                              className="form-control"
                              style={{ fontSize: '11px', padding: '5px 8px', borderRadius: '3px' }}
                            >
                              <option value="Afro-House">Afro-House</option>
                              <option value="Deep-House">Deep-House</option>
                              <option value="Amapiano">Amapiano</option>
                              <option value="Afrobeats">Afrobeats</option>
                            </select>
                            <input
                              type="text"
                              value={trk.split || 'Artist (60%) / Producer (25%) / Label (15%)'}
                              onChange={(e) => handleUpdateAlbumTrack(idx, 'split', e.target.value)}
                              placeholder="Publishing & Master Splits"
                              className="form-control"
                              style={{ fontSize: '11px', padding: '5px 8px', borderRadius: '3px' }}
                            />
                            {/* Advisory Selector with Explicit Badge Indicator */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <select
                                value={trk.contentAdvisory || (trk.isExplicit ? 'Explicit' : 'Clean')}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  handleUpdateAlbumTrack(idx, 'contentAdvisory', val);
                                  handleUpdateAlbumTrack(idx, 'isExplicit', val === 'Explicit');
                                }}
                                className="form-control"
                                style={{
                                  fontSize: '11px',
                                  padding: '5px 8px',
                                  borderRadius: '3px',
                                  color: (trk.contentAdvisory === 'Explicit' || trk.isExplicit) ? '#fca5a5' : '#cbd5e1',
                                  background: (trk.contentAdvisory === 'Explicit' || trk.isExplicit) ? 'rgba(239, 68, 68, 0.1)' : '#0d1326',
                                  border: (trk.contentAdvisory === 'Explicit' || trk.isExplicit) ? '1px solid rgba(239, 68, 68, 0.3)' : '1px solid rgba(255,255,255,0.1)'
                                }}
                                title="Content Advisory"
                              >
                                <option value="Clean">Clean / Radio</option>
                                <option value="Explicit">Explicit Lyrics</option>
                                <option value="Instrumental">Instrumental</option>
                              </select>
                              {isExplicit(trk) && <ExplicitBadge size="xs" />}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : managerSubView === 'collections' ? (
            /* SUB-VIEW 1: ALBUMS & COLLECTIONS VIEW */
            <div>
              {filteredReleases.length === 0 ? (
                <div className="dashboard-card" style={{ padding: '60px 20px', textAlign: 'center', color: '#64748b' }}>
                  <RiDatabase2Fill size={40} style={{ marginBottom: '12px', opacity: 0.3 }} />
                  <h4 style={{ color: '#fff', margin: '0 0 6px' }}>No Releases Found</h4>
                  <p style={{ margin: 0, fontSize: '13px' }}>Try switching release filters or click Start Here to add your first album.</p>
                  <button 
                    type="button" 
                    onClick={() => setViewMode('wizard')} 
                    className="btn-primary" 
                    style={{ marginTop: '16px', padding: '8px 16px', fontSize: '12px', borderRadius: '3px' }}
                  >
                    Start Here
                  </button>
                </div>
              ) : (
                <>
                {/* Bulk Selection & Actions Bar for Releases */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '10px',
                  marginBottom: '14px',
                  padding: '10px 14px',
                  background: 'rgba(15, 23, 42, 0.65)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: '6px'
                }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '12px', fontWeight: 700, color: '#cbd5e1' }}>
                    <input
                      type="checkbox"
                      checked={paginatedReleases.length > 0 && paginatedReleases.every(r => selectedReleaseTitles.includes(r.title))}
                      onChange={() => {
                        const allSelected = paginatedReleases.length > 0 && paginatedReleases.every(r => selectedReleaseTitles.includes(r.title));
                        const pageTitles = paginatedReleases.map(r => r.title);
                        if (allSelected) {
                          setSelectedReleaseTitles(prev => prev.filter(t => !pageTitles.includes(t)));
                        } else {
                          setSelectedReleaseTitles(prev => Array.from(new Set([...prev, ...pageTitles])));
                        }
                      }}
                      style={{ accentColor: '#00f0ff', width: '15px', height: '15px', cursor: 'pointer' }}
                    />
                    <span>Select All Releases on Page ({paginatedReleases.length})</span>
                  </label>

                  {selectedReleaseTitles.length > 0 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '11.5px', color: '#00f0ff', fontWeight: 800 }}>
                        {selectedReleaseTitles.length} selected
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedReleaseTitles([])}
                        style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.15)', color: '#94a3b8', padding: '4px 8px', borderRadius: '3px', fontSize: '11px', cursor: 'pointer' }}
                      >
                        Clear
                      </button>
                      <button
                        type="button"
                        disabled={bulkDeletingReleases}
                        onClick={handleBulkDeleteReleases}
                        style={{
                          background: 'rgba(239,68,68,0.16)',
                          border: '1px solid rgba(239,68,68,0.45)',
                          color: '#fca5a5',
                          padding: '4px 10px',
                          borderRadius: '3px',
                          fontSize: '11px',
                          fontWeight: 800,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                      >
                        <RiDeleteBin6Line size={12} />
                        <span>{bulkDeletingReleases ? 'Deleting...' : `Bulk Delete (${selectedReleaseTitles.length})`}</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="catalogue-collections-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))', gap: '20px' }}>
                  {paginatedReleases.map((rel) => {
                    const isExpanded = expandedReleaseTitle === rel.title;
                    const isRelSelected = selectedReleaseTitles.includes(rel.title);
                    const typeColor = rel.releaseType === 'Album' ? '#00f0ff' : rel.releaseType === 'EP' ? '#a855f7' : '#f59e0b';

                    return (
                      <div
                        key={rel.title}
                        className="glass-panel"
                        style={{
                          borderRadius: '8px',
                          overflow: 'hidden',
                          border: isRelSelected ? '1px solid #00f0ff' : '1px solid rgba(255,255,255,0.08)',
                          background: 'rgba(15, 23, 42, 0.5)',
                          display: 'flex',
                          flexDirection: 'column',
                          boxShadow: isRelSelected ? '0 0 0 1px rgba(0,240,255,0.45), 0 8px 24px rgba(0,0,0,0.3)' : '0 8px 24px rgba(0,0,0,0.3)',
                          transition: 'transform 0.2s ease, box-shadow 0.2s ease'
                        }}
                      >
                        {/* Artwork Cover Surface - Clicking brings up dedicated Album & Track Editing Page */}
                        <div 
                          onClick={() => openAlbumEditor(rel)}
                          style={{
                            position: 'relative',
                            width: '100%',
                            height: '240px',
                            background: rel.coverBg || 'linear-gradient(135deg, #a855f7 0%, #06b6d4 100%)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            overflow: 'hidden',
                            cursor: 'pointer'
                          }}
                          title={`Click artwork to edit "${rel.title}" tracks & cover artwork`}
                        >
                          <input
                            type="checkbox"
                            checked={isRelSelected}
                            onClick={(e) => e.stopPropagation()}
                            onChange={() => toggleReleaseSelection(rel.title)}
                            aria-label={`Select ${rel.title}`}
                            style={{
                              position: 'absolute',
                              top: '10px',
                              left: '10px',
                              zIndex: 6,
                              width: '17px',
                              height: '17px',
                              accentColor: '#00f0ff',
                              cursor: 'pointer'
                            }}
                          />
                          {rel.coverArt ? (
                            <img
                              src={normalizeMediaUrl(rel.coverArt) || rel.coverArt}
                              alt={rel.title}
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                          ) : (
                            <div style={{
                              textAlign: 'center',
                              padding: '20px',
                              color: '#fff',
                              textShadow: '0 2px 10px rgba(0,0,0,0.7)'
                            }}>
                              <RiDiscLine size={40} color="#00f0ff" style={{ marginBottom: '8px' }} />
                              <div style={{ fontSize: '18px', fontWeight: 900 }}>{rel.coverText || rel.title}</div>
                              <div style={{ fontSize: '11px', opacity: 0.8 }}>{rel.artist}</div>
                            </div>
                          )}

                          {/* Release Type & Explicit Badges (Industry Standard Cover Layout) */}
                          <div style={{
                            position: 'absolute',
                            top: '34px',
                            left: '10px',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'flex-start',
                            gap: '5px',
                            zIndex: 3
                          }}>
                            {rel.isExplicit && (
                              <ExplicitBadge variant="cover" size="sm" />
                            )}
                            <div style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '5px',
                              background: 'rgba(0,0,0,0.8)',
                              color: typeColor,
                              border: `1px solid ${typeColor}`,
                              padding: '3px 8px',
                              borderRadius: '3px',
                              fontSize: '10px',
                              fontWeight: 900,
                              letterSpacing: '0.5px',
                              textTransform: 'uppercase',
                              boxShadow: '0 2px 6px rgba(0,0,0,0.6)'
                            }}>
                              <RiDiscLine size={12} />
                              <span>{rel.releaseType}</span>
                            </div>
                          </div>

                          {/* Track count badge */}
                          <div style={{
                            position: 'absolute',
                            top: '10px',
                            right: '10px',
                            background: 'rgba(0,0,0,0.75)',
                            color: '#fff',
                            padding: '3px 8px',
                            borderRadius: '3px',
                            fontSize: '10px',
                            fontWeight: 700
                          }}>
                            {rel.tracks.length} Track{rel.tracks.length > 1 ? 's' : ''}
                          </div>

                          {/* Quick stream overlay button */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (rel.tracks.length > 0 && typeof onPlayTrack === 'function') {
                                onPlayTrack(rel.tracks[0], rel.tracks);
                              }
                            }}
                            style={{
                              position: 'absolute',
                              bottom: '12px',
                              right: '12px',
                              width: '44px',
                              height: '44px',
                              borderRadius: '3px',
                              background: '#00f0ff',
                              color: '#000',
                              border: 'none',
                              fontSize: '18px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                              boxShadow: '0 4px 15px rgba(0,240,255,0.4)',
                              transition: 'transform 0.15s ease'
                            }}
                            title={`Stream "${rel.title}"`}
                          >
                            <RiPlayFill size={20} />
                          </button>
                        </div>

                        {/* Release Metadata */}
                        <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px', flex: 1, justifyContent: 'space-between' }}>
                          <div>
                            <h3 style={{ margin: '0 0 4px', fontSize: '15px', fontWeight: 800, color: '#fff', display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <span>{rel.title}</span>
                              {rel.isExplicit && <ExplicitBadge size="xs" />}
                            </h3>
                            <p style={{ margin: '0 0 6px', fontSize: '12px', color: '#94a3b8' }}>
                              {rel.artist}
                            </p>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '10.5px', color: '#64748b' }}>
                              <span>{rel.genre}</span>
                              <span>•</span>
                              <span>{rel.year}</span>
                              <span>•</span>
                              <span style={{ color: 'var(--green)' }}>Sync Cleared</span>
                              {rel.isExplicit && (
                                <>
                                  <span>•</span>
                                  <span style={{ color: '#ef4444', fontWeight: 700 }}>Explicit</span>
                                </>
                              )}
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '12px' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '6px' }}>
                              {/* Edit Album & Tracks Button */}
                              <button
                                type="button"
                                onClick={() => openAlbumEditor(rel)}
                                style={{
                                  background: 'rgba(0, 240, 255, 0.1)',
                                  border: '1px solid rgba(0, 240, 255, 0.3)',
                                  color: '#00f0ff',
                                  padding: '7px 10px',
                                  borderRadius: '3px',
                                  fontWeight: 700,
                                  fontSize: '11px',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  gap: '5px'
                                }}
                                title="Edit album tracks, metadata, and custom artwork"
                              >
                                <RiEditLine size={13} />
                                <span>Edit</span>
                              </button>

                              {/* Stream Album Button */}
                              <button
                                type="button"
                                onClick={() => {
                                  if (rel.tracks.length > 0 && typeof onPlayTrack === 'function') {
                                    onPlayTrack(rel.tracks[0], rel.tracks);
                                  }
                                }}
                                style={{
                                  background: 'rgba(255, 255, 255, 0.08)',
                                  border: '1px solid rgba(255, 255, 255, 0.15)',
                                  color: '#fff',
                                  padding: '7px 10px',
                                  borderRadius: '3px',
                                  fontWeight: 700,
                                  fontSize: '11px',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  gap: '5px'
                                }}
                              >
                                <RiPlayFill size={13} color="var(--cyan)" />
                                <span>Stream Album</span>
                              </button>

                              {/* Delete Release Button */}
                              <button
                                type="button"
                                onClick={() => handleDeleteSingleRelease(rel)}
                                style={{
                                  background: 'rgba(239, 68, 68, 0.12)',
                                  border: '1px solid rgba(239, 68, 68, 0.35)',
                                  color: '#fca5a5',
                                  padding: '7px 10px',
                                  borderRadius: '3px',
                                  fontWeight: 700,
                                  fontSize: '11px',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center'
                                }}
                                title={`Delete release "${rel.title}"`}
                              >
                                <RiDeleteBin6Line size={13} />
                              </button>
                            </div>

                            {/* View Tracks Toggle Button */}
                            <button
                              type="button"
                              onClick={() => setExpandedReleaseTitle(isExpanded ? null : rel.title)}
                              style={{
                                background: isExpanded ? 'rgba(255,255,255,0.1)' : 'transparent',
                                border: '1px solid rgba(255,255,255,0.08)',
                                color: '#cbd5e1',
                                padding: '6px',
                                borderRadius: '3px',
                                fontSize: '11px',
                                fontWeight: 600,
                                cursor: 'pointer',
                                width: '100%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '4px'
                              }}
                            >
                              {isExpanded ? (
                                <>
                                  <RiArrowUpSLine size={14} />
                                  <span>Hide Tracklist</span>
                                </>
                              ) : (
                                <>
                                  <RiArrowDownSLine size={14} />
                                  <span>View Tracklist ({rel.tracks.length})</span>
                                </>
                              )}
                            </button>
                          </div>

                          {/* Expanded Tracklist Preview Accordion */}
                          {isExpanded && (
                            <div style={{
                              marginTop: '8px',
                              background: 'rgba(0,0,0,0.3)',
                              borderRadius: '3px',
                              padding: '8px',
                              maxHeight: '180px',
                              overflowY: 'auto'
                            }}>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                {rel.tracks.map((t, idx) => (
                                  <div
                                    key={t.isrc || idx}
                                    style={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'space-between',
                                      padding: '4px 6px',
                                      borderRadius: '3px',
                                      background: 'rgba(255,255,255,0.02)',
                                      fontSize: '11px'
                                    }}
                                  >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                                      <span style={{ color: '#64748b', fontSize: '10px', width: '16px' }}>{idx + 1}.</span>
                                      <span style={{ color: '#fff', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                        {t.title}
                                      </span>
                                      {isExplicit(t) && <ExplicitBadge size="xs" />}
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                      <span style={{ color: '#64748b', fontSize: '10px' }}>{t.duration || '3:30'}</span>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          if (typeof onPlayTrack === 'function') onPlayTrack(t, rel.tracks);
                                        }}
                                        style={{
                                          background: 'none',
                                          border: 'none',
                                          color: 'var(--cyan)',
                                          cursor: 'pointer',
                                          fontSize: '12px',
                                          padding: '2px 4px',
                                          borderRadius: '3px',
                                          display: 'flex',
                                          alignItems: 'center'
                                        }}
                                        title={`Play "${t.title}"`}
                                      >
                                        <RiPlayFill size={13} />
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Collections / Releases Pagination Bar */}
                {totalReleases > 0 && (
                  <div style={{
                    marginTop: '20px',
                    padding: '12px 18px',
                    background: 'rgba(255, 255, 255, 0.02)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: '4px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '12px'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11.5px', color: '#94a3b8' }}>
                      <span>Showing {(currentReleasesPage - 1) * releasesPageSize + 1}–{Math.min(currentReleasesPage * releasesPageSize, totalReleases)} of {totalReleases} releases</span>
                      <span>•</span>
                      <span>Per page:</span>
                      <select
                        value={releasesPageSize}
                        onChange={e => { setReleasesPageSize(Number(e.target.value)); setCurrentReleasesPage(1); }}
                        style={{ background: '#090d1a', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '3px', color: '#fff', fontSize: '11px', padding: '3px 8px', cursor: 'pointer' }}
                      >
                        <option value={6}>6</option>
                        <option value={12}>12</option>
                        <option value={24}>24</option>
                      </select>
                    </div>

                    <DashboardPagination 
                      currentPage={currentReleasesPage} 
                      totalItems={totalReleases} 
                      pageSize={releasesPageSize} 
                      onPageChange={(page) => setCurrentReleasesPage(page)} 
                    />
                  </div>
                )}
                </>
              )}
            </div>
          ) : (
            /* SUB-VIEW 2: FULL TRACKS TABLE VIEW */
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Ingestion Sidebar Collapse/Expand Toggle Bar */}
              <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center' }}>
                <button
                  type="button"
                  onClick={() => setIngestSidebarCollapsed(!ingestSidebarCollapsed)}
                  style={{
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                    color: '#cbd5e1',
                    padding: '6px 12px',
                    borderRadius: '3px',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    transition: 'all 0.15s ease'
                  }}
                  title={ingestSidebarCollapsed ? "Show Ingestion Sidebar" : "Collapse Ingestion Sidebar"}
                >
                  {ingestSidebarCollapsed ? <RiMenuUnfoldLine size={14} color="var(--cyan)" /> : <RiMenuFoldLine size={14} color="var(--cyan)" />}
                  <span>{ingestSidebarCollapsed ? 'Show Ingestion Tools' : 'Collapse Ingestion Sidebar'}</span>
                </button>
              </div>

              <div className="catalogue-table-layout" style={{ display: 'grid', gridTemplateColumns: ingestSidebarCollapsed ? '1fr' : 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '24px', alignItems: 'start' }}>
                {/* Collapsible Ingestion Sidebar */}
                {!ingestSidebarCollapsed && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    {/* Quick Ingest Card */}
                    <div style={{
                      background: 'linear-gradient(135deg, rgba(0, 240, 255, 0.1) 0%, rgba(255, 0, 127, 0.08) 100%)',
                      border: '1px solid rgba(0, 240, 255, 0.3)',
                      borderRadius: '6px',
                      padding: '16px',
                      textAlign: 'center'
                    }}>
                      <div style={{ marginBottom: '6px' }}>
                        <RiMagicLine size={26} color="var(--cyan)" />
                      </div>
                      <h4 style={{ color: '#fff', fontSize: '14px', fontWeight: 800, margin: '0 0 6px' }}>
                        Start Here (Album &amp; EP)
                      </h4>
                      <p style={{ color: '#94a3b8', fontSize: '11px', margin: '0 0 12px' }}>
                        Step-by-step assistant for full projects, publishing splits, and distribution.
                      </p>
                      <button
                        type="button"
                        onClick={() => setViewMode('wizard')}
                        style={{
                          background: '#00f0ff',
                          color: '#000',
                          border: 'none',
                          padding: '8px 16px',
                          borderRadius: '3px',
                          fontWeight: 800,
                          fontSize: '12px',
                          cursor: 'pointer',
                          width: '100%'
                        }}
                      >
                        Launch Release Wizard
                      </button>
                    </div>

                    {/* Multiple File Drag & Drop */}
                    <div className="dashboard-card">
                      <h3 style={{ fontSize: '14px', fontWeight: '800', marginBottom: '12px', color: '#fff' }}>Audio Ingestion (Multi-file)</h3>
                      <div 
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        onClick={() => fileInputRef.current?.click()}
                        style={{ 
                          border: isDragOver ? '2px dashed #00f0ff' : '1px dashed rgba(255,255,255,0.15)',
                          padding: '24px 14px', 
                          borderRadius: '6px', 
                          textAlign: 'center', 
                          background: isDragOver ? 'rgba(0, 240, 255, 0.04)' : 'rgba(255,255,255,0.01)',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease'
                        }}
                      >
                        <input 
                          type="file" 
                          multiple 
                          ref={fileInputRef} 
                          onChange={handleFileChange} 
                          accept="audio/*,.wav,.mp3,.flac,.aiff"
                          style={{ display: 'none' }} 
                        />
                        <span style={{ display: 'block', marginBottom: '8px' }}>
                          <RiUploadCloud2Line size={28} color="var(--cyan)" />
                        </span>
                        <span style={{ fontSize: '12px', color: '#fff', fontWeight: '600' }}>Drag & Drop Audio Files Here</span>
                        <span style={{ fontSize: '10px', color: 'var(--mu)', display: 'block', marginTop: '4px' }}>WAV, MP3, or FLAC files (Stored in Asset Vault)</span>
                      </div>

                      {uploadedFiles.length > 0 && (
                        <div style={{ marginTop: '12px', maxHeight: '100px', overflowY: 'auto', background: 'rgba(0,0,0,0.2)', padding: '8px', borderRadius: '3px' }}>
                          <span style={{ fontSize: '10px', color: 'var(--mu)', fontWeight: 'bold' }}>Uploaded Ingests:</span>
                          <ul style={{ listStyle: 'none', padding: 0, margin: '4px 0 0 0', fontSize: '10px', color: '#cbd5e1' }}>
                            {uploadedFiles.map((fn, idx) => (
                              <li key={idx} style={{ marginBottom: '2px', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>✓ {fn}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    {/* Manual Single Track Ingest */}
                    <div className="dashboard-card">
                      <h3 style={{ fontSize: '14px', fontWeight: '800', marginBottom: '14px', color: '#fff' }}>Add Track Manually</h3>
                      <form onSubmit={handleAddTrack} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <input type="text" placeholder="Track Title" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} className="form-control" style={{ fontSize: '12px', padding: '6px', borderRadius: '3px' }} required />
                        <input type="text" placeholder="Artist" value={newArtist} onChange={(e) => setNewArtist(e.target.value)} className="form-control" style={{ fontSize: '12px', padding: '6px', borderRadius: '3px' }} required />
                        <input type="text" placeholder="ISRC (e.g. KE-TM1-26-00049)" value={newIsrc} onChange={(e) => setNewIsrc(e.target.value)} className="form-control" style={{ fontSize: '12px', padding: '6px', borderRadius: '3px' }} required />
                        
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                          <input type="text" placeholder="Art Label" value={newCoverText} onChange={(e) => setNewCoverText(e.target.value)} className="form-control" style={{ fontSize: '11px', padding: '5px', borderRadius: '3px' }} />
                          <input type="text" placeholder="Art Gradient CSS" value={newCoverBg} onChange={(e) => setNewCoverBg(e.target.value)} className="form-control" style={{ fontSize: '11px', padding: '5px', borderRadius: '3px' }} />
                        </div>

                        <MultiGenreSelector
                          value={newGenre}
                          onChange={(val) => setNewGenre(val)}
                          label="Genres"
                          compact
                          maxHeight="88px"
                        />

                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <select
                            value={newAdvisory}
                            onChange={(e) => setNewAdvisory(e.target.value)}
                            className="form-control"
                            style={{
                              fontSize: '12px',
                              padding: '6px',
                              borderRadius: '3px',
                              flex: 1,
                              color: newAdvisory === 'Explicit' ? '#fca5a5' : '#fff'
                            }}
                          >
                            <option value="Clean">Clean / Radio Friendly</option>
                            <option value="Explicit">Explicit Lyrics</option>
                            <option value="Instrumental">Instrumental Only</option>
                          </select>
                          {newAdvisory === 'Explicit' && <ExplicitBadge size="sm" showLabel={true} />}
                        </div>

                        <button type="submit" className="btn-primary" style={{ padding: '8px', fontSize: '12px', marginTop: '6px', borderRadius: '3px' }}>Catalog Track</button>
                      </form>
                    </div>
                  </div>
                )}

                {/* Roster Table */}
                <div className="dashboard-card" style={{ minHeight: '400px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                      <h3 style={{ fontSize: '15px', fontWeight: '800', color: '#fff', margin: 0 }}>
                        Catalogue Machine Overview ({filteredTracks.length})
                      </h3>
                      {selectedTrackIsrcs.length > 0 && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontSize: '11.5px', color: '#22d3ee', fontWeight: 800 }}>
                            {selectedTrackIsrcs.length} selected
                          </span>
                          <button
                            type="button"
                            onClick={() => setSelectedTrackIsrcs([])}
                            style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.15)', color: '#94a3b8', padding: '4px 8px', borderRadius: '3px', fontSize: '11px', cursor: 'pointer' }}
                          >
                            Clear
                          </button>
                          <button
                            type="button"
                            disabled={bulkDeletingTracks}
                            onClick={handleBulkDeleteTracks}
                            style={{
                              background: 'rgba(239,68,68,0.16)',
                              border: '1px solid rgba(239,68,68,0.45)',
                              color: '#fca5a5',
                              padding: '4px 10px',
                              borderRadius: '3px',
                              fontSize: '11px',
                              fontWeight: 800,
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px'
                            }}
                          >
                            <RiDeleteBin6Line size={12} />
                            <span>{bulkDeletingTracks ? 'Deleting...' : `Bulk Delete (${selectedTrackIsrcs.length})`}</span>
                          </button>
                        </div>
                      )}
                    </div>
                    <DashboardSearchBar value={searchQuery} onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }} placeholder="Search catalogue tracks..." />
                  </div>

                  {filteredTracks.length === 0 ? (
                    <div style={{ padding: '80px 0', textAlign: 'center', color: '#64748b' }}>
                      <RiDatabase2Fill size={36} style={{ marginBottom: '12px', opacity: 0.4 }} />
                      <p style={{ margin: 0, fontSize: '13px' }}>No matching tracks found in your catalogue.</p>
                    </div>
                  ) : (
                    <div style={{ overflowX: 'auto' }}>
                      <table className="dashboard-table" style={{ fontSize: '12.5px' }}>
                        <thead>
                          <tr>
                            <th style={{ width: '32px' }}>
                              <input
                                type="checkbox"
                                checked={paginatedTracks.length > 0 && paginatedTracks.every(t => selectedTrackIsrcs.includes(t.isrc || t.id))}
                                onChange={() => {
                                  const allSelected = paginatedTracks.length > 0 && paginatedTracks.every(t => selectedTrackIsrcs.includes(t.isrc || t.id));
                                  const pageIds = paginatedTracks.map(t => t.isrc || t.id);
                                  if (allSelected) {
                                    setSelectedTrackIsrcs(prev => prev.filter(id => !pageIds.includes(id)));
                                  } else {
                                    setSelectedTrackIsrcs(prev => Array.from(new Set([...prev, ...pageIds])));
                                  }
                                }}
                                style={{ accentColor: '#00f0ff', cursor: 'pointer' }}
                                title="Select all tracks on this page"
                              />
                            </th>
                            <th>Play / Art</th>
                            <th>Featured</th>
                            <th>ISRC</th>
                            <th>Title</th>
                            <th>Artist & Release</th>
                            <th>Genre</th>
                            <th>Splits</th>
                            <th style={{ textAlign: 'right' }}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {paginatedTracks.map((tr, idx) => (
                            <tr key={tr.isrc || idx}>
                              <td>
                                <input
                                  type="checkbox"
                                  checked={selectedTrackIsrcs.includes(tr.isrc || tr.id)}
                                  onChange={() => toggleTrackSelection(tr.isrc || tr.id)}
                                  style={{ accentColor: '#00f0ff', cursor: 'pointer' }}
                                  aria-label={`Select ${tr.title}`}
                                />
                              </td>
                              <td>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (typeof onPlayTrack === 'function') onPlayTrack(tr, tracks);
                                    }}
                                    style={{
                                      width: '26px',
                                      height: '26px',
                                      borderRadius: '3px',
                                      background: '#00f0ff',
                                      color: '#000',
                                      border: 'none',
                                      cursor: 'pointer',
                                      fontSize: '11px',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      boxShadow: '0 2px 8px rgba(0,240,255,0.3)'
                                    }}
                                    title={`Play ${tr.title}`}
                                  >
                                    <RiPlayFill size={13} />
                                  </button>
                                  <div style={{
                                    width: '36px',
                                    height: '36px',
                                    borderRadius: '3px',
                                    background: (tr.coverArt || tr.album_art_url) ? `url(${normalizeMediaUrl(tr.coverArt || tr.album_art_url)}) center/cover no-repeat` : (tr.coverBg || 'linear-gradient(135deg, #a855f7 0%, #06b6d4 100%)'),
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '8px',
                                    color: '#fff',
                                    fontWeight: 'bold',
                                    overflow: 'hidden'
                                  }}>
                                    {!tr.coverArt && !tr.album_art_url && (tr.coverText || 'Art')}
                                  </div>
                                </div>
                              </td>
                              <td>
                                <button 
                                  type="button"
                                  onClick={() => {
                                    const updated = tracks.map(t => t.isrc === tr.isrc ? { ...t, isFeatured: !t.isFeatured } : t);
                                    setTracks(updated);
                                    try { localStorage.setItem('catalog_tracks', JSON.stringify(updated)); } catch (_) {}
                                  }}
                                  style={{
                                    background: 'none',
                                    border: 'none',
                                    cursor: 'pointer',
                                    fontSize: '14px',
                                    opacity: tr.isFeatured ? 1 : 0.4,
                                    transition: 'opacity 0.2s ease',
                                    outline: 'none',
                                    borderRadius: '3px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    padding: '2px'
                                  }}
                                  title={tr.isFeatured ? "Unmark as featured" : "Mark as featured"}
                                >
                                  {tr.isFeatured ? (
                                    <RiStarFill size={15} color="#f59e0b" />
                                  ) : (
                                    <RiStarLine size={15} color="#64748b" />
                                  )}
                                </button>
                              </td>
                              <td style={{ fontFamily: 'monospace', fontSize: '11px', color: 'var(--cyan)' }}>{tr.isrc}</td>
                              <td style={{ fontWeight: '700', color: '#fff' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                  <span>{tr.title}</span>
                                  {isExplicit(tr) && <ExplicitBadge size="xs" />}
                                </div>
                              </td>
                              <td>
                                <div>{tr.artist}</div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                  <span style={{ fontSize: '10px', color: '#94a3b8' }}>{tr.release || 'Standalone Master'}</span>
                                  {isExplicit(tr) && <span style={{ fontSize: '9px', color: '#ef4444', fontWeight: 800 }}>• EXPLICIT</span>}
                                </div>
                              </td>
                              <td>
                                <span style={{ fontSize: '10px', padding: '2px 6px', background: 'rgba(255,255,255,0.04)', borderRadius: '3px', border: '1px solid rgba(255,255,255,0.08)' }}>
                                  {tr.genre}
                                </span>
                              </td>
                              <td style={{ fontSize: '11px', color: '#cbd5e1' }}>
                                <div>{tr.split || 'Artist (60%) / Producer (25%) / Label (15%)'}</div>
                              </td>
                              <td>
                                <div style={{ display: 'flex', gap: '4px', justifyContent: 'flex-end' }}>
                                  {/* Edit Album Artwork & Tracks action directly on track */}
                                  <button
                                    type="button"
                                    className="plan-btn outline"
                                    style={{ padding: '2px 6px', fontSize: '10px', height: '22px', borderRadius: '3px', cursor: 'pointer', color: '#00f0ff', borderColor: 'rgba(0, 240, 255, 0.3)', display: 'flex', alignItems: 'center', gap: '3px' }}
                                    onClick={() => {
                                      const relName = (tr.release && tr.release.trim()) ? tr.release.trim() : 'Standalone Singles';
                                      const parentRel = releases.find(r => r.title.toLowerCase() === relName.toLowerCase()) || {
                                        title: relName,
                                        artist: tr.artist,
                                        coverArt: tr.coverArt || tr.album_art_url,
                                        coverBg: tr.coverBg,
                                        coverText: tr.coverText || tr.title,
                                        releaseType: tr.releaseType || 'Single',
                                        tracks: [tr]
                                      };
                                      openAlbumEditor(parentRel);
                                    }}
                                    title="Edit album, tracks, and artwork"
                                  >
                                    <RiEditLine size={11} />
                                    <span>Edit</span>
                                  </button>
                                  <button 
                                    type="button"
                                    className="plan-btn outline" 
                                    style={{ padding: '2px 6px', fontSize: '10px', height: '22px', borderRadius: '3px', cursor: 'pointer', color: 'var(--cyan)', borderColor: 'rgba(34, 211, 238, 0.3)', display: 'flex', alignItems: 'center', gap: '3px' }}
                                    onClick={() => startEdit(tr)}
                                    title="Edit track metadata"
                                  >
                                    <RiEditLine size={11} />
                                    <span>Track</span>
                                  </button>
                                  <button 
                                    type="button"
                                    className="plan-btn outline" 
                                    style={{ padding: '2px 6px', fontSize: '10px', height: '22px', borderRadius: '3px', cursor: 'pointer', color: '#ef4444', borderColor: 'rgba(239, 68, 68, 0.3)', display: 'flex', alignItems: 'center', gap: '3px' }}
                                    onClick={() => setDeletingTrack(tr)}
                                    title="Permanently delete track"
                                  >
                                    <RiDeleteBin6Line size={11} />
                                    <span>Delete</span>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>

                      <DashboardPagination 
                        currentPage={currentPage} 
                        totalItems={totalItems} 
                        pageSize={pageSize} 
                        onPageChange={(page) => setCurrentPage(page)} 
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================= EDIT ALBUM ARTWORK MODAL ================= */}
      {editingAlbumModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.85)',
          backdropFilter: 'blur(10px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10000,
          padding: '20px'
        }}>
          <div style={{
            background: '#0d1326',
            border: '1px solid rgba(0, 240, 255, 0.4)',
            borderRadius: '10px',
            padding: '28px',
            width: '100%',
            maxWidth: '680px',
            boxShadow: '0 15px 50px rgba(0,0,0,0.9)',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px'
          }}>
            {/* Modal Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <RiPaletteLine size={20} color="var(--cyan)" />
                  <h3 style={{ fontSize: '18px', fontWeight: 900, color: '#fff', margin: 0 }}>
                    Edit Album Artwork: <span style={{ color: '#00f0ff' }}>{editingAlbumModal.title}</span>
                  </h3>
                </div>
                <p style={{ margin: 0, fontSize: '12px', color: '#94a3b8' }}>
                  Apply new high-resolution cover artwork across all {editingAlbumModal.tracks?.length || ''} tracks and stream players.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingAlbumModal(null)}
                style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '20px', cursor: 'pointer', padding: '4px', borderRadius: '3px' }}
              >
                <RiCloseLine size={20} />
              </button>
            </div>

            {/* Modal Content: Preview on Left, Selector on Right */}
            <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: '22px', alignItems: 'start' }}>
              {/* Artwork Preview Box */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
                <div style={{
                  width: '220px',
                  height: '220px',
                  borderRadius: '3px',
                  overflow: 'hidden',
                  background: previewCoverBg || 'linear-gradient(135deg, #a855f7 0%, #06b6d4 100%)',
                  boxShadow: '0 8px 30px rgba(0,0,0,0.6)',
                  border: '1px solid rgba(255,255,255,0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative'
                }}>
                  {previewArtworkUrl ? (
                    <img
                      src={previewArtworkUrl}
                      alt="Album Artwork Preview"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <div style={{ textAlign: 'center', padding: '16px', color: '#fff' }}>
                      <RiDiscLine size={36} color="var(--cyan)" style={{ marginBottom: '6px' }} />
                      <div style={{ fontSize: '14px', fontWeight: 900 }}>{previewCoverText || editingAlbumModal.title}</div>
                      <div style={{ fontSize: '11px', opacity: 0.8 }}>{editingAlbumModal.artist}</div>
                    </div>
                  )}

                  {/* Top-left Explicit & Album Badge overlay */}
                  <div style={{
                    position: 'absolute',
                    top: '8px',
                    left: '8px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    gap: '4px',
                    zIndex: 3
                  }}>
                    {isReleaseExplicit(editingAlbumModal) && (
                      <ExplicitBadge variant="cover" size="xs" />
                    )}
                    <div style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      background: 'rgba(0,0,0,0.8)',
                      color: 'var(--cyan)',
                      border: '1px solid rgba(0,240,255,0.4)',
                      padding: '2px 6px',
                      borderRadius: '3px',
                      fontSize: '9px',
                      fontWeight: 900,
                      letterSpacing: '0.5px',
                      textTransform: 'uppercase'
                    }}>
                      <RiDiscLine size={10} />
                      <span>{editingAlbumModal?.releaseType || 'ALBUM'}</span>
                    </div>
                  </div>

                  <span style={{
                    position: 'absolute',
                    bottom: '8px',
                    left: '8px',
                    background: 'rgba(0,0,0,0.7)',
                    color: '#00f0ff',
                    fontSize: '9px',
                    fontWeight: 800,
                    padding: '2px 6px',
                    borderRadius: '3px'
                  }}>
                    LIVE PREVIEW
                  </span>
                </div>
                <span style={{ fontSize: '11px', color: '#64748b' }}>Square Aspect Ratio (1:1)</span>
              </div>

              {/* Artwork Controls */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {/* Mode Selector Tabs */}
                <div style={{ display: 'flex', background: 'rgba(0,0,0,0.4)', padding: '3px', borderRadius: '3px', border: '1px solid rgba(255,255,255,0.1)' }}>
                  {[
                    { id: 'upload', label: 'Upload File', icon: RiUploadCloud2Line },
                    { id: 'ai', label: 'Social AI Studio', icon: RiSparklingLine },
                    { id: 'gradient', label: 'EPK & Themes', icon: RiPaletteLine }
                  ].map(tab => {
                    const TabIcon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setArtworkModalTab(tab.id)}
                        style={{
                          flex: 1,
                          background: artworkModalTab === tab.id ? '#00f0ff' : 'transparent',
                          color: artworkModalTab === tab.id ? '#000' : '#cbd5e1',
                          border: 'none',
                          padding: '6px 10px',
                          borderRadius: '3px',
                          fontWeight: 700,
                          fontSize: '11.5px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '5px'
                        }}
                      >
                        <TabIcon size={14} />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Tab 1: Upload File */}
                {artworkModalTab === 'upload' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div
                      onClick={() => artworkFileInputRef.current?.click()}
                      style={{
                        border: '1.5px dashed rgba(0, 240, 255, 0.4)',
                        borderRadius: '3px',
                        padding: '24px 16px',
                        textAlign: 'center',
                        background: 'rgba(0, 240, 255, 0.03)',
                        cursor: 'pointer'
                      }}
                    >
                      <input
                        type="file"
                        ref={artworkFileInputRef}
                        onChange={handleArtworkFileUpload}
                        accept="image/png,image/jpeg,image/webp,image/jpg"
                        style={{ display: 'none' }}
                      />
                      <div style={{ marginBottom: '8px' }}>
                        <RiImageAddLine size={30} color="var(--cyan)" />
                      </div>
                      <span style={{ color: '#fff', fontSize: '13px', fontWeight: 700, display: 'block' }}>
                        Click to Choose Artwork Image
                      </span>
                      <span style={{ color: '#94a3b8', fontSize: '11px', display: 'block', marginTop: '4px' }}>
                        High-res PNG, JPG, or WEBP (Saved to Asset Vault)
                      </span>
                    </div>
                  </div>
                )}

                {/* Tab 2: AI Generation Studio */}
                {artworkModalTab === 'ai' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div>
                      <label style={{ fontSize: '11px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
                        AI Art Generation Prompt:
                      </label>
                      <textarea
                        rows={3}
                        value={aiPrompt}
                        onChange={(e) => setAiPrompt(e.target.value)}
                        style={{
                          width: '100%',
                          background: '#0a0f1d',
                          border: '1px solid rgba(255,255,255,0.15)',
                          color: '#fff',
                          padding: '8px',
                          fontSize: '12px',
                          borderRadius: '3px',
                          resize: 'none'
                        }}
                      />
                    </div>

                    <button
                      type="button"
                      onClick={handleGenerateAiArtwork}
                      disabled={generatingAiArt || !aiPrompt.trim()}
                      className="btn-primary"
                      style={{
                        padding: '10px',
                        fontSize: '12px',
                        borderRadius: '3px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px'
                      }}
                    >
                      <RiSparklingLine size={15} />
                      <span>{generatingAiArt ? 'Generating Artwork with AI...' : 'Generate Artwork with Social AI'}</span>
                    </button>
                    <span style={{ fontSize: '10.5px', color: '#64748b' }}>
                      Generates 1:1 square master artwork and saves directly to your Creative Asset Vault.
                    </span>
                  </div>
                )}

                {/* Tab 3: EPK Colors & Gradients */}
                {artworkModalTab === 'gradient' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {creatorEpk && (
                      <button
                        type="button"
                        onClick={() => {
                          const c1 = creatorEpk.accentColor || '#00f0ff';
                          const c2 = creatorEpk.secondaryColor || '#8b5cf6';
                          setPreviewCoverBg(`linear-gradient(135deg, ${c1} 0%, ${c2} 100%)`);
                          setPreviewArtworkUrl('');
                        }}
                        style={{
                          background: 'rgba(255,255,255,0.06)',
                          border: '1px solid rgba(255,255,255,0.15)',
                          color: '#fff',
                          padding: '8px 12px',
                          borderRadius: '3px',
                          fontSize: '12px',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px'
                        }}
                      >
                        <RiPaletteLine size={14} color="var(--cyan)" />
                        <span>Apply Artist EPK Theme Colors ({creatorEpk.accentColor || '#00f0ff'})</span>
                      </button>
                    )}

                    <label style={{ fontSize: '11px', color: '#94a3b8', display: 'block', marginTop: '4px' }}>
                      Or Pick a Dynamic Gradient Preset:
                    </label>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                      {gradientPresets.map(preset => (
                        <button
                          key={preset.name}
                          type="button"
                          onClick={() => {
                            setPreviewCoverBg(preset.bg);
                            setPreviewArtworkUrl('');
                          }}
                          style={{
                            background: preset.bg,
                            border: previewCoverBg === preset.bg ? '2px solid #fff' : '1px solid rgba(255,255,255,0.2)',
                            borderRadius: '3px',
                            height: '40px',
                            cursor: 'pointer',
                            color: '#fff',
                            fontSize: '10px',
                            fontWeight: 800,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            textShadow: '0 1px 3px rgba(0,0,0,0.8)'
                          }}
                        >
                          {preset.name}
                        </button>
                      ))}
                    </div>

                    <div style={{ marginTop: '6px' }}>
                      <label style={{ fontSize: '11px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
                        Overlay Artwork Label:
                      </label>
                      <input
                        type="text"
                        value={previewCoverText}
                        onChange={(e) => setPreviewCoverText(e.target.value)}
                        className="form-control"
                        style={{ width: '100%', background: '#0a0f1d', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', padding: '6px', fontSize: '12px', borderRadius: '3px' }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '16px' }}>
              <button
                type="button"
                onClick={() => setEditingAlbumModal(null)}
                style={{
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(255,255,255,0.15)',
                  color: '#fff',
                  padding: '9px 18px',
                  borderRadius: '3px',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: '12px'
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveAlbumArtwork}
                disabled={savingArtwork}
                style={{
                  background: '#00f0ff',
                  border: 'none',
                  color: '#000',
                  fontWeight: 800,
                  padding: '9px 24px',
                  borderRadius: '3px',
                  cursor: savingArtwork ? 'wait' : 'pointer',
                  fontSize: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  boxShadow: '0 4px 15px rgba(0,240,255,0.4)'
                }}
              >
                <RiSaveLine size={15} />
                <span>{savingArtwork ? 'Saving Album Artwork...' : 'Save Album Artwork Across Catalogue'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT TRACK MODAL */}
      {editingTrack && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.8)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '20px'
        }}>
          <div style={{
            background: '#0d1326',
            border: '1px solid rgba(0, 240, 255, 0.3)',
            borderRadius: '6px',
            padding: '24px',
            width: '100%',
            maxWidth: '540px',
            maxHeight: '90vh',
            overflowY: 'auto',
            boxShadow: '0 10px 40px rgba(0,0,0,0.8)'
          }}>
            {/* Top Breadcrumb Navigation */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', marginBottom: '8px', color: '#94a3b8' }}>
              <span
                onClick={() => { setEditingTrack(null); setManagerSubView('collections'); setEditingAlbum(null); }}
                style={{ color: '#00f0ff', cursor: 'pointer', fontWeight: 700, textDecoration: 'underline' }}
                title="Return to Catalogue Overview"
              >
                Catalogue Overview
              </span>
              <span>/</span>
              <span style={{ color: '#fff' }}>Track Entry: {editingTrack.isrc}</span>
            </div>

            <h3 style={{ fontSize: '16px', fontWeight: 900, color: '#fff', margin: '0 0 16px' }}>
              Edit Track Metadata: <span style={{ color: '#00f0ff' }}>{editingTrack.isrc}</span>
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '11px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Track Title</label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={e => setEditTitle(e.target.value)}
                  className="form-control"
                  style={{ width: '100%', background: '#0a0f1d', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', padding: '8px', fontSize: '12px', borderRadius: '3px' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '11px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Artist</label>
                <input
                  type="text"
                  value={editArtist}
                  onChange={e => setEditArtist(e.target.value)}
                  className="form-control"
                  style={{ width: '100%', background: '#0a0f1d', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', padding: '8px', fontSize: '12px', borderRadius: '3px' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '11px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Release / Album</label>
                  <input
                    type="text"
                    value={editRelease}
                    onChange={e => setEditRelease(e.target.value)}
                    className="form-control"
                    style={{ width: '100%', background: '#0a0f1d', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', padding: '8px', fontSize: '12px', borderRadius: '3px' }}
                  />
                </div>
                <div>
                  <MultiGenreSelector
                    value={editGenre || 'Afro-fusion'}
                    onChange={(val) => setEditGenre(val)}
                    label="Genres (Select one or more)"
                    compact
                    maxHeight="96px"
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '11px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Revenue Split Definition</label>
                <input
                  type="text"
                  value={editSplit}
                  onChange={e => setEditSplit(e.target.value)}
                  className="form-control"
                  style={{ width: '100%', background: '#0a0f1d', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', padding: '8px', fontSize: '12px', borderRadius: '3px' }}
                />
              </div>

              {/* Consumption Mode & Pricing Controls */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '11px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
                    Consumption Mode
                  </label>
                  <select
                    value={editConsumptionType}
                    onChange={e => setEditConsumptionType(e.target.value)}
                    className="form-control"
                    style={{ width: '100%', background: '#0a0f1d', border: '1px solid rgba(255,255,255,0.15)', color: '#00f0ff', padding: '8px', fontSize: '12px', borderRadius: '3px', fontWeight: 700 }}
                  >
                    <option value="both">Stream &amp; Download</option>
                    <option value="stream">Stream Only</option>
                    <option value="download">Download Only</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '11px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
                    Stream Rate (Credits)
                  </label>
                  <input
                    type="number"
                    value={editStreamPriceCredits}
                    onChange={e => setEditStreamPriceCredits(e.target.value)}
                    min="0"
                    placeholder="50"
                    className="form-control"
                    style={{ width: '100%', background: '#0a0f1d', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', padding: '8px', fontSize: '12px', borderRadius: '3px' }}
                  />
                  <span style={{ fontSize: '9.5px', color: '#64748b' }}>
                    Baseline: 50 credits (~$0.99)
                  </span>
                </div>
              </div>

              {editConsumptionType !== 'stream' && (
                <div>
                  <label style={{ fontSize: '11px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
                    Master Download Price (Credits)
                  </label>
                  <input
                    type="number"
                    value={editDownloadPriceCredits}
                    onChange={e => setEditDownloadPriceCredits(e.target.value)}
                    min="0"
                    placeholder="150"
                    className="form-control"
                    style={{ width: '100%', background: '#0a0f1d', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', padding: '8px', fontSize: '12px', borderRadius: '3px' }}
                  />
                  <span style={{ fontSize: '9.5px', color: '#64748b' }}>
                    Baseline: 150 credits (~$2.99) • Creator can customize freely
                  </span>
                </div>
              )}

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                <input
                  type="checkbox"
                  id="editFeatured"
                  checked={editFeatured}
                  onChange={e => setEditFeatured(e.target.checked)}
                  style={{ accentColor: '#00f0ff' }}
                />
                <label htmlFor="editFeatured" style={{ fontSize: '12px', color: '#fff', cursor: 'pointer' }}>
                  Mark as Featured Track (Starred in TuneStream Player)
                </label>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
              <button
                type="button"
                onClick={() => setEditingTrack(null)}
                style={{
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(255,255,255,0.15)',
                  color: '#fff',
                  padding: '8px 16px',
                  borderRadius: '3px',
                  cursor: 'pointer',
                  fontSize: '12px'
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveEdit}
                style={{
                  background: '#00f0ff',
                  border: 'none',
                  color: '#000',
                  fontWeight: 800,
                  padding: '8px 20px',
                  borderRadius: '3px',
                  cursor: 'pointer',
                  fontSize: '12px'
                }}
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deletingTrack && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.85)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '20px'
        }}>
          <div style={{
            background: '#1a0d13',
            border: '1px solid #ef4444',
            borderRadius: '6px',
            padding: '24px',
            width: '100%',
            maxWidth: '440px',
            textAlign: 'center',
            boxShadow: '0 10px 40px rgba(239, 68, 68, 0.2)'
          }}>
            <div style={{
              width: '54px',
              height: '54px',
              borderRadius: '3px',
              background: 'rgba(239, 68, 68, 0.15)',
              border: '1.5px solid #ef4444',
              color: '#ef4444',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px',
              fontSize: '24px'
            }}>
              <RiDeleteBin6Line size={24} color="#ef4444" />
            </div>

            <h3 style={{ fontSize: '18px', fontWeight: 900, color: '#fff', margin: '0 0 8px' }}>
              Delete Audio Track?
            </h3>
            <p style={{ color: '#94a3b8', fontSize: '13px', margin: '0 0 20px', lineHeight: 1.5 }}>
              Are you sure you want to permanently delete <strong>"{deletingTrack.title}"</strong> ({deletingTrack.isrc})? This track will be removed from your catalogue and audio player.
            </p>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button
                type="button"
                onClick={() => setDeletingTrack(null)}
                disabled={isDeleting}
                style={{
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(255,255,255,0.15)',
                  color: '#fff',
                  padding: '10px 18px',
                  borderRadius: '3px',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: '13px'
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteTrack}
                disabled={isDeleting}
                style={{
                  background: '#ef4444',
                  border: 'none',
                  color: '#fff',
                  padding: '10px 22px',
                  borderRadius: '3px',
                  cursor: isDeleting ? 'wait' : 'pointer',
                  fontWeight: 800,
                  fontSize: '13px'
                }}
              >
                {isDeleting ? 'Deleting...' : 'Yes, Delete Track'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Admin Genre Registry Management Modal - Strictly Gated to Admin */}
      <GenreManagerModal
        isOpen={showGenreManager && sessionUser?.role === 'admin'}
        onClose={() => setShowGenreManager(false)}
      />
    </div>
  );
}

// ================= SUB-PANEL: Split Cascade / TuneLedger Studio =================
// Implementation moved to src/components/splits/TuneLedgerSplitCascadePanel.jsx

// ================= SUB-PANEL: DJ Pool Engine (Phase 5) =================
// Implementation moved to src/components/dj/DJPoolPanel.jsx
function DjPoolPanel({ sessionUser }) {
  return <DJPoolPanel sessionUser={sessionUser} />;
}


// ================= SUB-PANEL: Sync Licensing Marketplace (Phase 6 / Master Revamp) =================
function SyncLicensingPanel({ sessionUser }) {
  return <SyncMarketplacePanel sessionUser={sessionUser} />;
}

function SyncBriefMatchPanel(props) {
  return <SyncLicensingPanel {...props} />;
}

// ================= SUB-PANEL: MyContracts & Escrow (Phase 8 & Intermaven Protocol) =================
function EscrowContractsPanel(props) {
  return <MyContractsPanel {...props} />;
}

// ================= Global Floating & Docked Audio Player =================
function GlobalAudioPlayer({
  globalTrack,
  setGlobalTrack,
  globalPlaying,
  setGlobalPlaying,
  globalProgress,
  setGlobalProgress,
  isUndocked,
  setIsUndocked,
  playerPos,
  setPlayerPos,
  catalogTracks = [],
  playlistQueue = [],
  setPlaylistQueue,
  userCredits = 600,
  setUserCredits
}) {
  const audioRef = useRef(null);
  const [duration, setDuration] = useState(180);
  const [volume, setVolume] = useState(0.85);
  const [isMuted, setIsMuted] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isMinimized, setIsMinimized] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  const [isRepeat, setIsRepeat] = useState('off'); // 'off' | 'track' | 'queue'
  const [showQueueDrawer, setShowQueueDrawer] = useState(false);
  const [showUnlockModal, setShowUnlockModal] = useState(false);

  // Unlocked tracks cache
  const [unlockedTracks, setUnlockedTracks] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('tm_unlocked_tracks') || '[]');
    } catch {
      if (sessionUser?.role === 'media_house' || sessionUser?.role === 'media') {
      return [
        {
          id: 'mh_notif_playout',
          title: 'Broadcast Playout & Rotation Queue Active',
          body: 'Manage live FM/TV rotation tiers, dayparting slots, and SHA-256 airplay certificates.',
          actionText: 'Open Playout',
          actionType: 'navigate',
          targetTab: 'media-house',
          targetSubTab: 'queue',
          read: false,
          at: 'Just now'
        },
        {
          id: 'mh_notif_cues',
          title: 'Statutory PRO Cue Sheets Ready',
          body: 'Generate and export certified MCSK, SAMRO, ASCAP, and BMI broadcast cue sheets.',
          actionText: 'Cue Sheets',
          actionType: 'navigate',
          targetTab: 'media-house',
          targetSubTab: 'cue_sheets',
          read: false,
          at: '5m ago'
        },
        {
          id: 'mh_notif_ads',
          title: 'Commercial Ad Flights & Sponsorships',
          body: 'Schedule brand audio flights and monitor broadcast ad pacing across channels.',
          actionText: 'Manage Ads',
          actionType: 'navigate',
          targetTab: 'corporate-ads',
          read: false,
          at: '20m ago'
        },
        {
          id: 'mh_notif_sync',
          title: 'Pre-Cleared Sync & Stems Vault',
          body: 'Browse 100% cleared broadcast stems and radio edits for immediate rotation.',
          actionText: 'Browse Sync',
          actionType: 'navigate',
          targetTab: 'sync',
          read: false,
          at: '1h ago'
        }
      ];
    }
    if (sessionUser?.role === 'supervisor' || sessionUser?.role === 'studio') {
      return [
        {
          id: 'sup_notif_brief',
          title: 'Post a Sync Brief (0 Credits)',
          body: 'Publish film, TV, or commercial briefs directly to pre-cleared creators.',
          actionText: 'Open Sync Hub',
          actionType: 'navigate',
          targetTab: 'sync',
          read: false,
          at: 'Just now'
        },
        {
          id: 'sup_notif_escrow',
          title: 'Escrow & 1-Stop License Vault',
          body: 'Review executed sync agreements and 90/10 TuneLedger split waterfalls.',
          actionText: 'View Contracts',
          actionType: 'navigate',
          targetTab: 'escrow',
          read: false,
          at: '15m ago'
        }
      ];
    }
    return [];
    }
  });

  const isTrackUnlocked = Boolean(
    globalTrack && (
      unlockedTracks.includes(globalTrack.isrc) ||
      globalTrack.isPurchased ||
      globalTrack.unlocked ||
      globalTrack.isrc === 'KE-TM1-UNLOCKED'
    )
  );

  // Active Playlist Queue
  const effectiveQueue = (playlistQueue && playlistQueue.length > 0)
    ? playlistQueue
    : (catalogTracks && catalogTracks.length > 0 ? catalogTracks : (globalTrack ? [globalTrack] : []));

  const currentTrackIndex = effectiveQueue.findIndex(t => t.isrc === globalTrack?.isrc);

  // Dragging handlers for undocked player
  const handleMouseDown = (e) => {
    if (e.target.closest('.drag-handle')) {
      setDragging(true);
      setDragOffset({
        x: e.clientX - playerPos.x,
        y: e.clientY - playerPos.y
      });
    }
  };

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!dragging) return;
      const x = Math.max(0, Math.min(e.clientX - dragOffset.x, window.innerWidth - 350));
      const y = Math.max(0, Math.min(e.clientY - dragOffset.y, window.innerHeight - 300));
      setPlayerPos({ x, y });
    };

    const handleMouseUp = () => {
      setDragging(false);
    };

    if (dragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [dragging, dragOffset, setPlayerPos]);

  // Resolve streaming audio source URL
  const getAudioUrl = (track) => {
    if (!track) return '';
    return resolveAudioStreamUrl(track);
  };

  // Sync audio element source when globalTrack changes
  useEffect(() => {
    if (!audioRef.current || !globalTrack) return;
    const targetSrc = getAudioUrl(globalTrack);
    if (audioRef.current.src !== targetSrc) {
      audioRef.current.src = targetSrc;
      audioRef.current.load();
      if (globalPlaying) {
        audioRef.current.play().catch((err) => console.warn('Audio play deferred:', err));
      }
    }
  }, [globalTrack]);

  // Sync play / pause state
  useEffect(() => {
    if (!audioRef.current) return;
    if (globalPlaying) {
      audioRef.current.play().catch((err) => {
        console.warn('Playback error:', err);
      });
    } else {
      audioRef.current.pause();
    }
  }, [globalPlaying]);

  // Smooth 60fps time tracker using requestAnimationFrame for non-choppy progress
  useEffect(() => {
    let animId;
    const updateProgress = () => {
      if (audioRef.current && !audioRef.current.paused) {
        const cur = audioRef.current.currentTime;
        setGlobalProgress(cur);
        // 30-Second Preview Limit for Unlocked/Non-Purchased Tracks
        if (!isTrackUnlocked && cur >= 30) {
          audioRef.current.pause();
          audioRef.current.currentTime = 30;
          setGlobalPlaying(false);
          setShowUnlockModal(true);
        }
      }
      animId = requestAnimationFrame(updateProgress);
    };
    if (globalPlaying) {
      animId = requestAnimationFrame(updateProgress);
    }
    return () => {
      if (animId) cancelAnimationFrame(animId);
    };
  }, [globalPlaying, isTrackUnlocked]);

  // Sync volume & mute
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  const togglePlay = (e) => {
    if (e && e.stopPropagation) e.stopPropagation();
    const audio = audioRef.current;
    if (!audio) return;
    if (globalPlaying) {
      audio.pause();
      setGlobalPlaying(false);
    } else {
      audio.play().catch(err => console.warn('Play error:', err));
      setGlobalPlaying(true);
    }
  };

  const handleNext = () => {
    if (!globalTrack || effectiveQueue.length === 0) return;
    if (isRepeat === 'track') {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        setGlobalProgress(0);
        audioRef.current.play().catch(() => {});
        setGlobalPlaying(true);
      }
      return;
    }
    if (effectiveQueue.length === 1) {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        setGlobalProgress(0);
        audioRef.current.play().catch(() => {});
      }
      return;
    }
    let nextIdx;
    if (isShuffle) {
      nextIdx = Math.floor(Math.random() * effectiveQueue.length);
    } else {
      const currentIdx = effectiveQueue.findIndex(t => t.isrc === globalTrack.isrc);
      nextIdx = (currentIdx + 1) % effectiveQueue.length;
    }
    const nextTrk = effectiveQueue[nextIdx];
    setGlobalTrack(nextTrk);
    setGlobalProgress(0);
    setGlobalPlaying(true);
  };

  const handlePrev = () => {
    if (!globalTrack || effectiveQueue.length === 0) return;
    if (globalProgress > 3 && audioRef.current) {
      audioRef.current.currentTime = 0;
      setGlobalProgress(0);
      return;
    }
    const currentIdx = effectiveQueue.findIndex(t => t.isrc === globalTrack.isrc);
    const prevIdx = (currentIdx - 1 + effectiveQueue.length) % effectiveQueue.length;
    const prevTrk = effectiveQueue[prevIdx];
    setGlobalTrack(prevTrk);
    setGlobalProgress(0);
    setGlobalPlaying(true);
  };

  const handleSeek = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const pct = Math.max(0, Math.min(1, clickX / rect.width));
    const newTime = pct * (duration || 180);
    if (!isTrackUnlocked && newTime >= 30) {
      setGlobalProgress(30);
      if (audioRef.current) {
        audioRef.current.currentTime = 30;
        audioRef.current.pause();
      }
      setGlobalPlaying(false);
      setShowUnlockModal(true);
      return;
    }
    setGlobalProgress(newTime);
    if (audioRef.current) {
      audioRef.current.currentTime = newTime;
    }
  };

  const formatTime = (secs) => {
    const sFloor = Math.floor(secs || 0);
    const m = Math.floor(sFloor / 60);
    const s = Math.floor(sFloor % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // Credit Unlock Handlers
  const handleUnlockStream = () => {
    const isCreditExempt = sessionUser?.role === 'vc' || sessionUser?.role === 'investor' || sessionUser?.role === 'admin';
    const cost = 5;
    if (!isCreditExempt && userCredits < cost) {
      alert(`Insufficient credits! You need ${cost} credits (current balance: ${userCredits}). Please top up your credits.`);
      return;
    }
    if (!isCreditExempt && typeof setUserCredits === 'function') {
      setUserCredits(prev => Math.max(0, prev - cost));
    }
    const updated = [...unlockedTracks, globalTrack.isrc];
    setUnlockedTracks(updated);
    try {
      localStorage.setItem('tm_unlocked_tracks', JSON.stringify(updated));
    } catch {}
    setShowUnlockModal(false);
    if (audioRef.current) {
      audioRef.current.play().catch(e => console.warn('Play error:', e));
      setGlobalPlaying(true);
    }
  };

  const handlePurchaseTrack = () => {
    const isCreditExempt = sessionUser?.role === 'vc' || sessionUser?.role === 'investor' || sessionUser?.role === 'admin';
    const cost = globalTrack.priceCredits || 50;
    if (!isCreditExempt && userCredits < cost) {
      alert(`Insufficient credits! You need ${cost} credits (current balance: ${userCredits}). Please top up your credits.`);
      return;
    }
    if (!isCreditExempt && typeof setUserCredits === 'function') {
      setUserCredits(prev => Math.max(0, prev - cost));
    }
    const updated = [...unlockedTracks, globalTrack.isrc];
    setUnlockedTracks(updated);
    try {
      localStorage.setItem('tm_unlocked_tracks', JSON.stringify(updated));
    } catch {}
    setShowUnlockModal(false);
    alert(`Successfully purchased "${globalTrack.title}"! Master track audio unlocked.`);
    if (audioRef.current) {
      audioRef.current.play().catch(e => console.warn('Play error:', e));
      setGlobalPlaying(true);
    }
  };

  const handleTopUpCredits = () => {
    setShowUnlockModal(false);
    window.dispatchEvent(new CustomEvent('tunemavens-prompt-credit-reload', {
      detail: { reason: 'Audio Master Track Unlock replenishment', suggestedPackageId: 'starter-floor' }
    }));
  };

  const handleReplayPreview = () => {
    setShowUnlockModal(false);
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      setGlobalProgress(0);
      audioRef.current.play().catch(e => console.warn('Play error:', e));
      setGlobalPlaying(true);
    }
  };

  const audioTag = (
    <audio
      id="tunestream-global-audio"
      ref={audioRef}
      onTimeUpdate={() => {
        if (audioRef.current) {
          if (audioRef.current.duration && !isNaN(audioRef.current.duration)) {
            setDuration(Math.floor(audioRef.current.duration));
          }
          if (!isTrackUnlocked && audioRef.current.currentTime >= 30) {
            audioRef.current.pause();
            audioRef.current.currentTime = 30;
            setGlobalPlaying(false);
            setShowUnlockModal(true);
          }
        }
      }}
      onLoadedMetadata={() => {
        if (audioRef.current && audioRef.current.duration && !isNaN(audioRef.current.duration)) {
          setDuration(Math.floor(audioRef.current.duration));
        }
      }}
      onEnded={handleNext}
      onError={() => {
        const fallback = 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3';
        if (audioRef.current && audioRef.current.src !== fallback && !audioRef.current.src.endsWith('SoundHelix-Song-1.mp3')) {
          console.warn('Portal stream fallback active');
          audioRef.current.src = fallback;
          audioRef.current.load();
          if (globalPlaying) {
            audioRef.current.play().catch(() => {});
          }
        }
      }}
      style={{ display: 'none' }}
    />
  );

  if (!globalTrack) return audioTag;

  // Render Credit Unlock Modal
  const unlockModal = showUnlockModal && (
    <div 
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(5, 8, 18, 0.85)',
        backdropFilter: 'blur(16px)',
        zIndex: 100000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px'
      }}
      onClick={() => setShowUnlockModal(false)}
    >
      <div 
        style={{
          width: '100%',
          maxWidth: '440px',
          background: 'rgba(13, 20, 36, 0.95)',
          border: '1px solid rgba(0, 240, 255, 0.3)',
          borderRadius: '3px',
          boxShadow: '0 25px 60px rgba(0,0,0,0.8), 0 0 30px rgba(0,240,255,0.15)',
          padding: '28px',
          color: '#fff',
          textAlign: 'center',
          position: 'relative'
        }}
        onClick={e => e.stopPropagation()}
      >
        <button 
          onClick={() => setShowUnlockModal(false)}
          style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', color: '#94a3b8', fontSize: '18px', cursor: 'pointer', borderRadius: '3px' }}
        >
          <RiCloseLine size={20} />
        </button>

        <div style={{
          width: '72px',
          height: '72px',
          borderRadius: '3px',
          margin: '0 auto 16px',
          background: globalTrack.coverBg || 'linear-gradient(135deg, #a855f7 0%, #06b6d4 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          boxShadow: '0 8px 20px rgba(0,0,0,0.5)'
        }}>
          {(globalTrack.coverArt || globalTrack.album_art_url) ? (
            <img src={normalizeMediaUrl(globalTrack.coverArt || globalTrack.album_art_url)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <span style={{ fontSize: '12px', fontWeight: 'bold' }}>{globalTrack.coverText || 'Art'}</span>
          )}
        </div>

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(0, 240, 255, 0.15)', color: '#00f0ff', border: '1px solid rgba(0, 240, 255, 0.3)', padding: '4px 10px', borderRadius: '3px', fontSize: '11px', fontWeight: 'bold', marginBottom: '10px' }}>
          <RiDiscLine size={14} /> Full Master Track Access
        </div>

        <h3 style={{ margin: '0 0 4px', fontSize: '18px', fontWeight: 'bold', color: '#fff' }}>
          {globalTrack.title}
        </h3>
        <p style={{ margin: '0 0 16px', fontSize: '13px', color: 'var(--mu)' }}>
          {globalTrack.artist} • {globalTrack.release || 'Release'}
        </p>

        <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: '3px', padding: '12px', marginBottom: '20px', border: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '2px' }}>Your Credit Balance</div>
          <div style={{ fontSize: '20px', fontWeight: '900', color: 'var(--cyan)' }}>
            {userCredits} Credits
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <button
            onClick={handleUnlockStream}
            style={{
              background: '#00f0ff',
              color: '#000',
              border: 'none',
              borderRadius: '3px',
              padding: '12px',
              fontSize: '13.5px',
              fontWeight: 'bold',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
          >
            <span>Unlock Master Stream</span>
            <span style={{ background: 'rgba(0,0,0,0.2)', padding: '2px 8px', borderRadius: '3px', fontSize: '11px' }}>5 Credits</span>
          </button>

          <button
            onClick={handlePurchaseTrack}
            style={{
              background: 'rgba(255, 255, 255, 0.08)',
              color: '#fff',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              borderRadius: '3px',
              padding: '11px',
              fontSize: '13px',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
          >
            <span>Purchase Master Track (Download & Sync)</span>
            <span style={{ background: 'rgba(255,255,255,0.1)', padding: '2px 8px', borderRadius: '3px', fontSize: '11px' }}>{globalTrack.priceCredits || 50} Credits</span>
          </button>

          <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
            <button
              onClick={handleTopUpCredits}
              style={{
                flex: 1,
                background: 'rgba(16, 185, 129, 0.12)',
                color: '#10b981',
                border: '1px solid rgba(16, 185, 129, 0.25)',
                borderRadius: '3px',
                padding: '9px',
                fontSize: '11.5px',
                fontWeight: 'bold',
                cursor: 'pointer'
              }}
            >
              Top Up (+250)
            </button>
            <button
              onClick={handleReplayPreview}
              style={{
                flex: 1,
                background: 'rgba(255,255,255,0.05)',
                color: '#cbd5e1',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '3px',
                padding: '9px',
                fontSize: '11.5px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              Replay Track
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  // Render Playlist Queue Slide-out Drawer
  const queueDrawer = showQueueDrawer && (
    <div
      style={{
        position: 'fixed',
        bottom: isUndocked ? `${playerPos.y + 300}px` : '80px',
        right: isUndocked ? 'auto' : '24px',
        left: isUndocked ? `${playerPos.x}px` : 'auto',
        width: '360px',
        maxHeight: '380px',
        background: 'rgba(9, 14, 28, 0.95)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(0, 240, 255, 0.3)',
        borderRadius: '3px',
        boxShadow: '0 16px 40px rgba(0,0,0,0.8)',
        zIndex: 99998,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        color: '#fff'
      }}
    >
      <div style={{
        padding: '12px 16px',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <RiPlayList2Line size={14} color="var(--cyan)" />
          <span style={{ fontSize: '13px', fontWeight: 'bold' }}>Up Next Queue</span>
          <span style={{ background: 'rgba(0,240,255,0.15)', color: 'var(--cyan)', padding: '2px 6px', borderRadius: '3px', fontSize: '10px', fontWeight: 'bold' }}>
            {effectiveQueue.length} Tracks
          </span>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <button
            onClick={() => setIsShuffle(!isShuffle)}
            style={{ background: 'none', border: 'none', color: isShuffle ? '#00f0ff' : '#64748b', fontSize: '14px', cursor: 'pointer', borderRadius: '3px', display: 'flex', alignItems: 'center', padding: '3px' }}
            title="Toggle Shuffle"
          >
            <RiShuffleLine size={14} />
          </button>
          <button
            onClick={() => setIsRepeat(isRepeat === 'off' ? 'queue' : isRepeat === 'queue' ? 'track' : 'off')}
            style={{ background: 'none', border: 'none', color: isRepeat !== 'off' ? '#00f0ff' : '#64748b', fontSize: '14px', cursor: 'pointer', borderRadius: '3px', display: 'flex', alignItems: 'center', padding: '3px' }}
            title={`Repeat: ${isRepeat}`}
          >
            {isRepeat === 'track' ? <RiRepeatOneLine size={14} /> : <RiRepeat2Line size={14} />}
          </button>
          <button
            onClick={() => setShowQueueDrawer(false)}
            style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '16px', cursor: 'pointer', padding: '0 4px', borderRadius: '3px', display: 'flex', alignItems: 'center' }}
          >
            <RiCloseLine size={16} />
          </button>
        </div>
      </div>

      <div style={{ overflowY: 'auto', flex: 1, padding: '8px' }}>
        {effectiveQueue.map((trk, idx) => {
          const isPlayingThis = globalTrack?.isrc === trk.isrc;
          const trkUnlocked = unlockedTracks.includes(trk.isrc);
          return (
            <div
              key={trk.isrc || idx}
              onClick={() => {
                setGlobalTrack(trk);
                setGlobalProgress(0);
                setGlobalPlaying(true);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '8px 10px',
                borderRadius: '3px',
                background: isPlayingThis ? 'rgba(0, 240, 255, 0.12)' : 'transparent',
                border: isPlayingThis ? '1px solid rgba(0, 240, 255, 0.3)' : '1px solid transparent',
                cursor: 'pointer',
                marginBottom: '4px',
                transition: 'background 0.15s'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                <span style={{ fontSize: '11px', color: isPlayingThis ? '#00f0ff' : '#64748b', width: '16px', fontWeight: 'bold', display: 'flex', alignItems: 'center' }}>
                  {isPlayingThis ? <RiPlayFill size={12} /> : `${idx + 1}`}
                </span>
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '3px',
                  background: trk.coverBg || 'linear-gradient(135deg, #a855f7 0%, #06b6d4 100%)',
                  overflow: 'hidden',
                  flexShrink: 0
                }}>
                  {(trk.coverArt || trk.album_art_url) && (
                    <img src={normalizeMediaUrl(trk.coverArt || trk.album_art_url)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  )}
                </div>
                <div style={{ minWidth: 0, textAlign: 'left' }}>
                  <div style={{ fontSize: '12px', fontWeight: isPlayingThis ? 'bold' : '500', color: isPlayingThis ? '#00f0ff' : '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '170px' }}>
                    {trk.title}
                  </div>
                  <div style={{ fontSize: '10px', color: 'var(--mu)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '170px' }}>
                    {trk.artist}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '10px', color: '#10b981', background: 'rgba(16,185,129,0.1)', padding: '1px 5px', borderRadius: '3px', fontWeight: 'bold' }}>
                  Stream
                </span>
                <span style={{ fontSize: '10px', color: '#64748b' }}>
                  {trk.duration || '3:30'}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  // Minimized state rendering
  if (isMinimized) {
    if (isUndocked) {
      return (
        <>
          {audioTag}
          {unlockModal}
          {queueDrawer}
          <div 
            className="drag-handle"
            onMouseDown={handleMouseDown}
            style={{
              position: 'fixed',
              left: `${playerPos.x}px`,
              top: `${playerPos.y}px`,
              width: '260px',
              height: '46px',
              background: 'rgba(10, 15, 30, 0.88)',
              backdropFilter: 'blur(12px)',
              borderRadius: '3px',
              border: '1px solid rgba(0,240,255,0.3)',
              boxShadow: '0 10px 25px rgba(0,0,0,0.6)',
              zIndex: 99999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0 10px 0 14px',
              color: '#fff',
              cursor: 'move',
              userSelect: 'none'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, flex: 1 }}>
              <RiDiscLine size={16} color="var(--cyan)" style={{ animation: globalPlaying ? 'spin 4s linear infinite' : 'none', display: 'inline-block' }} />
              <span style={{ fontSize: '11px', fontWeight: 'bold', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '100px' }}>
                {globalTrack.title}
              </span>
              <span style={{ fontSize: '9px', color: '#10b981', fontWeight: 'bold' }}>
                HD
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <button 
                onClick={togglePlay}
                style={{ background: 'none', border: 'none', color: '#00f0ff', cursor: 'pointer', fontSize: '14px', padding: '4px', borderRadius: '3px', display: 'flex', alignItems: 'center' }}
              >
                {globalPlaying ? <RiPauseFill size={15} /> : <RiPlayFill size={15} />}
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); setIsMinimized(false); }}
                style={{
                  background: 'rgba(255,255,255,0.1)',
                  border: 'none',
                  borderRadius: '3px',
                  color: '#fff',
                  fontSize: '11px',
                  cursor: 'pointer',
                  padding: '3px 7px',
                  fontWeight: 'bold',
                  display: 'flex',
                  alignItems: 'center'
                }}
                title="Expand player"
              >
                <RiArrowUpSLine size={13} />
              </button>
            </div>
          </div>
        </>
      );
    } else {
      return (
        <>
          {audioTag}
          {unlockModal}
          {queueDrawer}
          <div 
            style={{
              position: 'fixed',
              bottom: '16px',
              left: '50%',
              transform: 'translateX(-50%)',
              height: '44px',
              padding: '0 12px 0 16px',
              background: 'rgba(7, 14, 27, 0.88)',
              backdropFilter: 'blur(12px)',
              borderRadius: '3px',
              border: '1px solid rgba(0,240,255,0.3)',
              boxShadow: '0 8px 24px rgba(0,0,0,0.6)',
              zIndex: 99999,
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              color: '#fff'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11.5px' }}>
              <RiDiscLine size={15} color="var(--cyan)" style={{ animation: globalPlaying ? 'spin 4s linear infinite' : 'none', display: 'inline-block' }} />
              <strong style={{ color: '#fff' }}>{globalTrack.title}</strong>
              <span style={{ color: 'var(--mu)' }}>•</span>
              <span style={{ color: 'var(--mu)', maxWidth: '90px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{globalTrack.artist}</span>
              <span style={{ fontSize: '9px', color: '#10b981', background: 'rgba(16,185,129,0.1)', padding: '1px 5px', borderRadius: '3px', fontWeight: 'bold' }}>
                Playing
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <button 
                onClick={togglePlay}
                style={{ background: 'none', border: 'none', color: '#00f0ff', cursor: 'pointer', fontSize: '15px', borderRadius: '3px', display: 'flex', alignItems: 'center' }}
              >
                {globalPlaying ? <RiPauseFill size={15} /> : <RiPlayFill size={15} />}
              </button>
              <button 
                onClick={() => setIsMinimized(false)}
                style={{
                  background: '#00f0ff',
                  border: 'none',
                  borderRadius: '3px',
                  color: '#000',
                  fontSize: '11px',
                  cursor: 'pointer',
                  padding: '4px 8px',
                  fontWeight: 'bold',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '2px'
                }}
                title="Expand player"
              >
                <span>Expand</span>
                <RiArrowUpSLine size={13} />
              </button>
            </div>
          </div>
        </>
      );
    }
  }

  // Expanded Floating Player (Docked bottom bar disabled so only floating player runs)
  if (true || isUndocked) {
    return (
      <>
        {audioTag}
        {unlockModal}
        {queueDrawer}
        <div 
          style={{
            position: 'fixed',
            left: `${playerPos.x}px`,
            top: `${playerPos.y}px`,
            width: '350px',
            height: '315px',
            background: 'rgba(10, 15, 30, 0.9)',
            backdropFilter: 'blur(16px)',
            borderRadius: '3px',
            border: '1px solid rgba(0,240,255,0.3)',
            boxShadow: '0 20px 40px rgba(0,0,0,0.7)',
            zIndex: 99999,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            transition: dragging ? 'none' : 'box-shadow 0.2s ease',
            color: '#fff'
          }}
        >
          <div 
            className="drag-handle"
            onMouseDown={handleMouseDown}
            style={{
              padding: '8px 12px',
              background: 'rgba(255, 255, 255, 0.05)',
              borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
              cursor: 'move',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: '11px',
              fontWeight: 'bold',
              userSelect: 'none'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <RiDiscLine size={14} color="var(--cyan)" />
              <span>TuneStream Live Player</span>
            </div>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button 
                onClick={() => setShowQueueDrawer(!showQueueDrawer)}
                style={{
                  background: showQueueDrawer ? 'rgba(0,240,255,0.2)' : 'rgba(255,255,255,0.06)',
                  border: 'none',
                  borderRadius: '3px',
                  color: showQueueDrawer ? '#00f0ff' : '#fff',
                  fontSize: '10px',
                  cursor: 'pointer',
                  padding: '3px 7px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
                title="Toggle Queue"
              >
                <RiPlayList2Line size={12} />
                <span>Queue ({effectiveQueue.length})</span>
              </button>
              <button 
                onClick={() => setIsMinimized(true)}
                style={{
                  background: 'rgba(255,255,255,0.06)',
                  border: 'none',
                  borderRadius: '3px',
                  color: '#fff',
                  fontSize: '10px',
                  cursor: 'pointer',
                  padding: '3px 7px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '2px'
                }}
                title="Minimize player"
              >
                <RiSubtractLine size={12} />
                <span>Min</span>
              </button>
              <button 
                onClick={() => setIsUndocked(false)}
                style={{
                  background: 'rgba(255,255,255,0.06)',
                  border: 'none',
                  borderRadius: '3px',
                  color: '#fff',
                  fontSize: '10px',
                  cursor: 'pointer',
                  padding: '3px 7px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '2px'
                }}
                title="Dock to bottom"
              >
                <RiArrowDownSLine size={12} />
                <span>Dock</span>
              </button>
            </div>
          </div>

          <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px', flex: 1, justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <div style={{
                width: '64px',
                height: '64px',
                borderRadius: '3px',
                background: globalTrack.coverBg || 'linear-gradient(135deg, #a855f7 0%, #06b6d4 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '9px',
                fontWeight: 'bold',
                color: '#fff',
                flexShrink: 0,
                boxShadow: '0 4px 10px rgba(0,0,0,0.5)',
                overflow: 'hidden'
              }}>
                {(globalTrack.coverArt || globalTrack.album_art_url) ? (
                  <img src={globalTrack.coverArt || globalTrack.album_art_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <span>{globalTrack.coverText || 'Art'}</span>
                )}
              </div>

              <div style={{ textAlign: 'left', minWidth: 0, flex: 1 }}>
                <h4 style={{ margin: '0 0 2px 0', fontSize: '13.5px', fontWeight: 'bold', color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {globalTrack.title}
                </h4>
                <p style={{ margin: 0, fontSize: '11px', color: 'var(--mu)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {globalTrack.artist}
                </p>
                <div style={{ display: 'flex', gap: '6px', marginTop: '4px', alignItems: 'center' }}>
                  <span style={{ fontSize: '9px', color: '#10b981', background: 'rgba(16,185,129,0.1)', padding: '2px 6px', borderRadius: '3px', fontWeight: 'bold' }}>
                    Full Stream
                  </span>
                  <span style={{ fontSize: '9px', color: 'var(--cyan)' }}>
                    Track {currentTrackIndex >= 0 ? currentTrackIndex + 1 : 1}/{effectiveQueue.length}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <div 
                style={{ width: '100%', height: '5px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px', position: 'relative', cursor: 'pointer' }}
                onClick={handleSeek}
              >
                <div style={{ 
                  width: `${Math.min(100, ((globalProgress || 0) / (duration || 180)) * 100)}%`, 
                  height: '100%', 
                  background: '#00f0ff', 
                  borderRadius: '3px', 
                  boxShadow: '0 0 8px #00f0ff',
                  transition: 'width 0.05s linear'
                }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '9px', color: 'var(--mu)', marginTop: '4px' }}>
                <span>{formatTime(globalProgress)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <button
                  onClick={() => setIsMuted(!isMuted)}
                  style={{ background: 'none', border: 'none', color: isMuted ? '#ef4444' : '#00f0ff', cursor: 'pointer', fontSize: '14px', borderRadius: '3px', display: 'flex', alignItems: 'center', padding: '2px' }}
                >
                  {isMuted ? <RiVolumeMuteFill size={14} /> : <RiVolumeUpFill size={14} />}
                </button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={isMuted ? 0 : volume}
                  onChange={(e) => { setVolume(parseFloat(e.target.value)); if (isMuted) setIsMuted(false); }}
                  style={{ width: '45px', height: '3px', accentColor: '#00f0ff', cursor: 'pointer' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px' }}>
                <button 
                  className="plan-btn outline"
                  onClick={handlePrev}
                  style={{ width: '30px', height: '30px', borderRadius: '3px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', border: '1px solid rgba(255,255,255,0.15)' }}
                >
                  <RiSkipBackFill size={14} />
                </button>
                <button 
                  onClick={togglePlay}
                  className="btn-primary"
                  style={{ width: '38px', height: '38px', borderRadius: '3px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '15px', cursor: 'pointer', border: 'none', boxShadow: '0 4px 12px rgba(0,240,255,0.3)' }}
                >
                  {globalPlaying ? <RiPauseFill size={17} /> : <RiPlayFill size={17} />}
                </button>
                <button 
                  className="plan-btn outline"
                  onClick={handleNext}
                  style={{ width: '30px', height: '30px', borderRadius: '3px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', border: '1px solid rgba(255,255,255,0.15)' }}
                >
                  <RiSkipForwardFill size={14} />
                </button>
              </div>

              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  onClick={() => setIsShuffle(!isShuffle)}
                  style={{ background: 'none', border: 'none', color: isShuffle ? '#00f0ff' : '#64748b', fontSize: '14px', cursor: 'pointer', borderRadius: '3px', display: 'flex', alignItems: 'center', padding: '2px' }}
                  title="Shuffle"
                >
                  <RiShuffleLine size={14} />
                </button>
                <button
                  onClick={() => setIsRepeat(isRepeat === 'off' ? 'queue' : isRepeat === 'queue' ? 'track' : 'off')}
                  style={{ background: 'none', border: 'none', color: isRepeat !== 'off' ? '#00f0ff' : '#64748b', fontSize: '14px', cursor: 'pointer', borderRadius: '3px', display: 'flex', alignItems: 'center', padding: '2px' }}
                  title={`Repeat: ${isRepeat}`}
                >
                  {isRepeat === 'track' ? <RiRepeatOneLine size={14} /> : <RiRepeat2Line size={14} />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  // Docked Bottom Player
  return (
    <>
      {audioTag}
      {unlockModal}
      {queueDrawer}
      <div 
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          height: '76px',
          background: 'rgba(7, 14, 27, 0.92)',
          backdropFilter: 'blur(16px)',
          borderTop: '1px solid rgba(0, 240, 255, 0.25)',
          zIndex: 99999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 24px',
          color: '#fff'
        }}
      >

      {/* Left: Track Information & Cover Art */}
      <div style={{ display: 'flex', gap: '12px', alignItems: 'center', width: '28%', minWidth: '180px' }}>
        <div style={{
          width: '46px',
          height: '46px',
          borderRadius: '3px',
          background: globalTrack.coverBg || 'linear-gradient(135deg, #a855f7 0%, #06b6d4 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
          flexShrink: 0
        }}>
          {(globalTrack.coverArt || globalTrack.album_art_url) ? (
            <img src={normalizeMediaUrl(globalTrack.coverArt || globalTrack.album_art_url)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <span style={{ fontSize: '9px', fontWeight: 'bold', color: '#fff', textAlign: 'center', padding: '2px' }}>
              {globalTrack.coverText || 'Art'}
            </span>
          )}
        </div>
        <div style={{ textAlign: 'left', overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <h4 style={{ margin: 0, fontSize: '13px', fontWeight: 'bold', color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {globalTrack.title}
            </h4>
            <span style={{ fontSize: '9px', color: '#10b981', background: 'rgba(16,185,129,0.1)', padding: '1px 5px', borderRadius: '3px', fontWeight: 'bold' }}>
              Master Stream
            </span>
          </div>
          <p style={{ margin: '2px 0 0', fontSize: '11px', color: 'var(--mu)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {globalTrack.artist} • {globalTrack.release || 'Catalogue'}
          </p>
        </div>
      </div>

      {/* Center: Controls, Scrubber & Playlist Navigation */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', width: '44%', maxWidth: '520px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button
            onClick={() => setIsShuffle(!isShuffle)}
            style={{ background: 'none', border: 'none', color: isShuffle ? '#00f0ff' : 'var(--mu)', cursor: 'pointer', fontSize: '15px', borderRadius: '3px', display: 'flex', alignItems: 'center' }}
            title="Toggle Shuffle"
          >
            <RiShuffleLine size={15} />
          </button>
          <button 
            onClick={handlePrev}
            style={{ background: 'none', border: 'none', color: 'var(--mu)', cursor: 'pointer', fontSize: '16px', borderRadius: '3px', display: 'flex', alignItems: 'center' }}
            title="Previous track"
          >
            <RiSkipBackFill size={16} />
          </button>
          <button 
            onClick={togglePlay}
            className="btn-primary"
            style={{ width: '38px', height: '38px', borderRadius: '3px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', border: 'none', cursor: 'pointer', boxShadow: '0 2px 10px rgba(0,240,255,0.4)' }}
          >
            {globalPlaying ? <RiPauseFill size={18} /> : <RiPlayFill size={18} />}
          </button>
          <button 
            onClick={handleNext}
            style={{ background: 'none', border: 'none', color: 'var(--mu)', cursor: 'pointer', fontSize: '16px', borderRadius: '3px', display: 'flex', alignItems: 'center' }}
            title="Next track"
          >
            <RiSkipForwardFill size={16} />
          </button>
          <button
            onClick={() => setIsRepeat(isRepeat === 'off' ? 'queue' : isRepeat === 'queue' ? 'track' : 'off')}
            style={{ background: 'none', border: 'none', color: isRepeat !== 'off' ? '#00f0ff' : 'var(--mu)', cursor: 'pointer', fontSize: '15px', borderRadius: '3px', display: 'flex', alignItems: 'center' }}
            title={`Repeat: ${isRepeat}`}
          >
            {isRepeat === 'track' ? <RiRepeatOneLine size={15} /> : <RiRepeat2Line size={15} />}
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', width: '100%' }}>
          <span style={{ fontSize: '10px', color: 'var(--mu)', minWidth: '32px', textAlign: 'right' }}>
            {formatTime(globalProgress)}
          </span>
          <div 
            style={{ flex: 1, height: '5px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px', position: 'relative', cursor: 'pointer' }}
            onClick={handleSeek}
          >
            <div style={{ 
              width: `${Math.min(100, ((globalProgress || 0) / (duration || 180)) * 100)}%`, 
              height: '100%', 
              background: '#00f0ff', 
              borderRadius: '3px', 
              boxShadow: '0 0 6px #00f0ff',
              transition: 'width 0.05s linear'
            }} />
          </div>
          <span style={{ fontSize: '10px', color: 'var(--mu)', minWidth: '32px' }}>
            {formatTime(duration)}
          </span>
        </div>
      </div>

      {/* Right: Volume & Queue & Minimize / Undock */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', width: '28%', justifyContent: 'flex-end' }}>
        {/* Playlist Queue Button */}
        <button
          onClick={() => setShowQueueDrawer(!showQueueDrawer)}
          style={{
            background: showQueueDrawer ? 'rgba(0,240,255,0.2)' : 'rgba(255,255,255,0.06)',
            border: `1px solid ${showQueueDrawer ? '#00f0ff' : 'rgba(255,255,255,0.12)'}`,
            borderRadius: '3px',
            color: showQueueDrawer ? '#00f0ff' : '#cbd5e1',
            padding: '5px 9px',
            fontSize: '11px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            fontWeight: '600'
          }}
          title="Open Playlist Queue"
        >
          <RiPlayList2Line size={13} />
          <span>Queue</span>
          <span style={{ background: 'rgba(0,0,0,0.3)', padding: '1px 5px', borderRadius: '3px', fontSize: '9px' }}>
            {effectiveQueue.length}
          </span>
        </button>

        {/* Volume controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <button
            onClick={() => setIsMuted(!isMuted)}
            style={{ background: 'none', border: 'none', color: isMuted ? '#ef4444' : '#00f0ff', cursor: 'pointer', fontSize: '15px', borderRadius: '3px', display: 'flex', alignItems: 'center' }}
            title={isMuted ? "Unmute" : "Mute"}
          >
            {isMuted ? <RiVolumeMuteFill size={15} /> : <RiVolumeUpFill size={15} />}
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={isMuted ? 0 : volume}
            onChange={(e) => {
              setVolume(parseFloat(e.target.value));
              if (isMuted) setIsMuted(false);
            }}
            style={{ width: '55px', height: '3px', accentColor: '#00f0ff', cursor: 'pointer' }}
            title={`Volume: ${Math.round((isMuted ? 0 : volume) * 100)}%`}
          />
        </div>

        <button 
          className="plan-btn outline"
          onClick={() => setIsMinimized(true)}
          style={{ padding: '4px 8px', fontSize: '11px', height: '28px', borderRadius: '3px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '3px' }}
          title="Minimize player"
        >
          <RiSubtractLine size={12} />
          <span>Min</span>
        </button>
        <button 
          className="plan-btn outline"
          onClick={() => setIsUndocked(true)}
          style={{ padding: '4px 8px', fontSize: '11px', height: '28px', borderRadius: '3px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
          title="Undock into mini floating player"
        >
          <RiExternalLinkLine size={12} />
          <span>Undock</span>
        </button>
      </div>
    </div>
    </>
  );
}

// ================= Main App Content Component =================

function TuneStreamNativeWrapper({ sessionUser }) {
  const navigate = useNavigate();
  return (
    <div style={{ minHeight: "100vh", background: "#060813", position: "relative" }}>
      <TuneStreamNativeApp
        sessionUser={sessionUser}
        isOpen={true}
        onClose={() => navigate("/native-apps/tunestream")}
        initialMode="expanded"
      />
    </div>
  );
}

function EventsRouteGuard({ sessionUser }) {
  const loc = useLocation();
  if (!sessionUser) {
    return <EventsAppView sessionUser={sessionUser} />;
  }
  const sp = new URLSearchParams(loc.search || '');
  sp.set('tab', 'events');
  return <Navigate to={`/dashboard?${sp.toString()}`} replace />;
}

function AppContent({ 
  sessionUser, 
  handleLogin, 
  handleLogout, 
  getFooterLocation,
  catalogTracks,
  setCatalogTracks,
  ledgerRows,
  setLedgerRows,
  deductCredits,
  addLedgerRow,
  globalTrack,
  setGlobalTrack,
  globalPlaying,
  setGlobalPlaying,
  globalProgress,
  setGlobalProgress,
  isUndocked,
  setIsUndocked,
  playerPos,
  setPlayerPos,
  creatorEpk,
  setCreatorEpk,
  initialPanel = null,
}) {
  const [scrolled, setScrolled] = useState(false);
  const { country } = useRegion();
  const location = useLocation();
  const navigate = useNavigate();
  const [lastNonAuthPath, setLastNonAuthPath] = useState('/');
  const isDashboard = location.pathname.startsWith('/dashboard');

  const handleBackdropClose = (e) => {
    if (e.target === e.currentTarget) {
      if (window.history.state && window.history.state.idx > 0) {
        navigate(-1);
      } else {
        navigate('/');
      }
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (location.pathname !== '/login' && location.pathname !== '/register') {
      setLastNonAuthPath(location.pathname);
    }
  }, [location.pathname]);

  // Subdomain auto-routing inside React Router
  useEffect(() => {
    const sub = getSubdomain(null, location.search);
    if (!sub) return;
    const target = resolveSubdomainRoute(sub);
    if (!target) return;

    if (location.pathname === '/') {
      navigate(target.path, { replace: true });
    }
  }, [location.pathname, location.search, navigate]);

  const activePortal = resolveActivePortal(location.pathname, location.search);
  const isAuthModalActive = location.pathname === '/login' || location.pathname === '/register' || location.pathname === '/set-password' || location.pathname === '/verify-email';
  const backgroundLocation = isAuthModalActive ? { pathname: lastNonAuthPath } : location;

  return (
    <CmsProvider portal={activePortal}>
    <div style={{ position: 'relative', width: '100%', minHeight: '100vh' }}>
      <div 
        className={`app-landing-wrapper ${scrolled ? 'scrolled' : ''}`}
        style={{ 
          opacity: isAuthModalActive ? 0.8 : 1, 
          transition: 'opacity 0.3s ease',
          pointerEvents: isAuthModalActive ? 'none' : 'auto'
        }}
      >
        {!location.pathname.startsWith('/epk') && !isDashboard && <Navbar sessionUser={sessionUser} />}


        <Routes location={backgroundLocation}>
          <Route path="/" element={<HomeViewOrSubdomainRouter sessionUser={sessionUser} />} />
          <Route path="/tools" element={<ToolsView sessionUser={sessionUser} />} />
          <Route path="/apps" element={<AppsView sessionUser={sessionUser} />} />
          <Route path="/native-apps" element={<NativeAppsView />} />
          <Route path="/native" element={<TuneStreamNativeWrapper sessionUser={sessionUser} />} />
          <Route path="/native-app" element={<TuneStreamNativeWrapper sessionUser={sessionUser} />} />
          <Route path="/mobile" element={<TuneStreamNativeWrapper sessionUser={sessionUser} />} />
          <Route path="/app" element={<TuneStreamNativeWrapper sessionUser={sessionUser} />} />
          <Route path="/tunestream/about" element={<TuneStreamAboutView />} />
          <Route path="/tunestream/features" element={<TuneStreamFeaturesView />} />
          <Route path="/tunestream/creators" element={<TuneStreamCreatorsView />} />
          <Route path="/tunestream/help" element={<TuneStreamHelpView />} />
          <Route path="/native-apps/:slug" element={
            <NativeAppLandingView 
              creatorEpk={creatorEpk} 
              catalogTracks={catalogTracks} 
              sessionUser={sessionUser}
              userCredits={sessionUser?.credits ?? 150}
              setUserCredits={(c) => {
                if (sessionUser) setSessionUser(prev => prev ? ({ ...prev, credits: c }) : prev);
                try { localStorage.setItem('tunemavens_user_credits', String(c)); } catch (_) {}
              }}
              onOpenCreditReload={() => setShowCreditReloadModal(true)}
            />
          } />
          <Route path="/explore" element={<Navigate to="/native-apps/tunestream?view=explore" replace />} />
          <Route path="/for" element={<PerfectForPageView />} />
          <Route path="/for/:role" element={<RoleLandingView />} />
          <Route path="/for-creators" element={<Navigate to="/for/creator" replace />} />
          <Route path="/for-labels" element={<Navigate to="/for/label" replace />} />
          <Route path="/for-djs" element={<Navigate to="/for/dj" replace />} />
          <Route path="/for-mediahouses" element={<Navigate to="/for/media-house" replace />} />
          <Route path="/for-producers" element={<Navigate to="/for/creator" replace />} />
          <Route path="/for-supervisors" element={<Navigate to="/for/supervisor" replace />} />
          <Route path="/for-corporate" element={<Navigate to="/for/corporate" replace />} />
          <Route path="/pricing" element={<PricingView />} />
          <Route path="/publishing" element={<PublishingView sessionUser={sessionUser} />} />
          <Route path="/distribution" element={<DistributionView sessionUser={sessionUser} />} />
          <Route path="/tours" element={<ToursView sessionUser={sessionUser} />} />
          <Route path="/events" element={<ToursView sessionUser={sessionUser} initialTab="concerts" />} />
          <Route path="/events/past" element={<ToursView sessionUser={sessionUser} initialTab="past-events" initialStatusFilter="past" />} />
          <Route path="/past-events" element={<ToursView sessionUser={sessionUser} initialTab="past-events" initialStatusFilter="past" />} />
          <Route path="/concerts" element={<ToursView sessionUser={sessionUser} initialTab="concerts" />} />
          <Route path="/tour-capital" element={<TourCapitalView sessionUser={sessionUser} />} />
          <Route path="/tours/capital" element={<Navigate to="/tour-capital" replace />} />
          <Route path="/vc-capital" element={<Navigate to="/tour-capital" replace />} />
          <Route path="/tours-vault" element={<Navigate to="/tour-capital" replace />} />
          <Route path="/sync-placement" element={<SyncPlacementView sessionUser={sessionUser} />} />
          <Route path="/about" element={<AboutView />} />
          <Route path="/careers" element={<CareersPage />} />
          <Route path="/auth" element={<Navigate to="/login" replace />} />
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
          <Route path="/affiliates" element={<AffiliatesView sessionUser={sessionUser} />} />
          <Route path="/help" element={<HelpView sessionUser={sessionUser} />} />
          <Route path="/community/support" element={<SupportPageView sessionUser={sessionUser} catalogTracks={catalogTracks} />} />
          <Route path="/support" element={<SupportPageView sessionUser={sessionUser} catalogTracks={catalogTracks} />} />
          <Route path="/community/blog" element={<BlogPageView sessionUser={sessionUser} />} />
          <Route path="/community/blog/:slug" element={<BlogPageView sessionUser={sessionUser} />} />
          <Route path="/blog" element={<Navigate to="/community/blog" replace />} />
          <Route path="/blog/:slug" element={<BlogPageView sessionUser={sessionUser} />} />
          <Route path="/community" element={<CommunityView sessionUser={sessionUser} />} />
          <Route path="/community/wall-of-fame" element={<CommunityView sessionUser={sessionUser} initialTab="wall-of-fame" />} />
          <Route path="/community/feed" element={<CommunityView sessionUser={sessionUser} initialTab="feed" />} />
          <Route path="/community/network" element={<CommunityView sessionUser={sessionUser} initialTab="network" />} />
          <Route path="/community/inbox" element={<InboxView sessionUser={sessionUser} />} />
          <Route path="/inbox" element={<InboxView sessionUser={sessionUser} />} />
          <Route path="/reachout/:token" element={<ReachoutLandingView sessionUser={sessionUser} onLogin={handleLogin} />} />
          <Route path="/launch" element={<LaunchIntroView sessionUser={sessionUser} onLogin={handleLogin} />} />
          <Route path="/intro" element={<LaunchIntroView sessionUser={sessionUser} onLogin={handleLogin} />} />
          <Route path="/wall-of-fame/claim/:token" element={<WallOfFameClaimView sessionUser={sessionUser} />} />
          <Route path="/community/claim/:token" element={<WallOfFameClaimView sessionUser={sessionUser} />} />
          <Route path="/admin" element={<BackendAdminBridge />} />
          <Route path="/admin/seo" element={
            sessionUser ? (
              <DashboardView
                sessionUser={sessionUser}
                onLogout={handleLogout}
                onUpdateUser={handleLogin}
                catalogTracks={catalogTracks}
                setCatalogTracks={setCatalogTracks}
                ledgerRows={ledgerRows}
                setLedgerRows={setLedgerRows}
                creatorEpk={creatorEpk}
                setCreatorEpk={setCreatorEpk}
                initialPanel="seo"
              />
            ) : (
              <Navigate to="/login" replace />
            )
          } />
          <Route path="/admin/wall-of-fame" element={<BackendAdminBridge />} />
          <Route path="/community/admin" element={<BackendAdminBridge />} />
          <Route path="/epk" element={<CreatorEpkView sessionUser={sessionUser} />} />
          <Route path="/epk/:username" element={<CreatorEpkView sessionUser={sessionUser} />} />

          <Route path="/stream" element={
            <StreamView 
              catalogTracks={catalogTracks} 
              sessionUser={sessionUser} 
              deductCredits={deductCredits} 
              addLedgerRow={addLedgerRow}
              globalTrack={globalTrack}
              setGlobalTrack={setGlobalTrack}
              globalPlaying={globalPlaying}
              setGlobalPlaying={setGlobalPlaying}
              globalProgress={globalProgress}
              setGlobalProgress={setGlobalProgress}
            />
          } />
          <Route path="/login" element={<div style={{ minHeight: '80vh' }} />} />
          <Route path="/register" element={<div style={{ minHeight: '80vh' }} />} />
          <Route path="/dashboard/*" element={
            <DashboardView 
              sessionUser={sessionUser} 
              onLogout={handleLogout} 
              onUpdateUser={handleLogin} 
              catalogTracks={catalogTracks}
              setCatalogTracks={setCatalogTracks}
              ledgerRows={ledgerRows}
              setLedgerRows={setLedgerRows}
              creatorEpk={creatorEpk}
              setCreatorEpk={setCreatorEpk}
            />
          } />
        </Routes>

        {/* Detailed Footer - Hidden on EPK Web Worlds */}
        {!location.pathname.startsWith('/epk') && (
          <footer className="landing-footer">

          <div className="footer-inner-container">
            {location.pathname.startsWith('/native-apps/tunestream') ? (
              <div className="footer-grid">
                {/* Brand Column with TuneStream logo and tagline */}
                <div className="footer-brand">
                  <div className="footer-logo">
                    <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'flex-end', lineHeight: 1 }}>
                      <img 
                        src={ROLE_LOGOS['consumer']} 
                        alt="TuneStream Footer Logo" 
                        className="footer-logo-image" 
                        style={{ height: '38px', width: 'auto', display: 'block', margin: '0 auto' }} 
                      />
                      <BetaBadge fontSize="10px" letterSpacing="1.2px" marginTop="-3px" />
                    </div>
                  </div>
                  <div className="footer-desc">
                    Next-generation music streaming built on the shared Intermaven network.
                  </div>
                  <div className="footer-host-link" style={{ marginTop: '4px' }}>
                    streams.tunemavens.com
                  </div>
                  <div className="footer-host-link" style={{ marginTop: '0px' }}>
                    intermaven.io
                  </div>
                </div>

                {/* Product links */}
                <div className="footer-col">
                  <div style={{ display: 'inline-block', textAlign: 'left' }}>
                    <h4>TuneStream</h4>
                    <div className="footer-links">
                      <Link to="/native-apps/tunestream?view=listen" className="footer-link">Listen Now</Link>
                      <Link to="/stream" className="footer-link">Web Player</Link>
                      <Link to="/tunestream/features" className="footer-link">Features</Link>
                      <Link to="/native-apps/tunestream?view=premium" className="footer-link">Premium</Link>
                      <Link to="/tunestream/about" className="footer-link">About</Link>
                    </div>
                  </div>
                </div>

                {/* Company links */}
                <div className="footer-col">
                  <div style={{ display: 'inline-block', textAlign: 'left' }}>
                    <h4>Community</h4>
                    <div className="footer-links">
                      <Link to="/tunestream/creators" className="footer-link">For Creators</Link>
                      <Link to="/native-apps/tunestream?view=explore" className="footer-link">Discover Artists</Link>
                      <Link to="/native-apps/tunestream?view=playlists" className="footer-link">Playlists</Link>
                      <Link to="/help" className="footer-link">Knowledge Base &amp; Help</Link>
                      <Link to="/community/support" className="footer-link">Support Desk &amp; Claims</Link>
                      <Link to="/affiliates" className="footer-link">Affiliate Programme</Link>
                    </div>
                  </div>
                </div>

                {/* Follow Us links with SVGs and Copyright copy */}
                <div className="footer-col">
                  <div style={{ display: 'inline-block', textAlign: 'left' }}>
                    <h4>Follow us</h4>
                    <div className="footer-social">
                      <a className="sico instagram" href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
                      </a>
                      <a className="sico x" href="https://x.com" target="_blank" rel="noopener noreferrer" aria-label="X">
                        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"></path></svg>
                      </a>
                      <a className="sico linkedin" href="https://linkedin.com" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>
                      </a>
                      <a className="sico tiktok" href="https://tiktok.com" target="_blank" rel="noopener noreferrer" aria-label="TikTok">
                        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.17-2.86-.74-3.94-1.74-.22-.2-.43-.43-.64-.67-.07 3.26-.03 6.52-.05 9.77-.04 1.83-.56 3.73-1.88 5.02-1.5 1.54-3.83 2.19-5.94 1.86-2.52-.39-4.71-2.45-5.14-4.96-.58-3.08 1.21-6.38 4.23-7.21.94-.27 1.95-.31 2.91-.18V12.18c-1.28-.21-2.65-.05-3.79.62-1.89 1.12-2.73 3.52-2.12 5.62.58 2.09 2.74 3.59 4.9 3.32 1.76-.2 3.27-1.53 3.65-3.26.17-.75.14-1.53.15-2.3V4.08C13.06 2.76 12.89 1.38 12.525.02z"></path></svg>
                      </a>
                    </div>
                    <div className="footer-copy">
                      © 2026 TuneStream.{' '}
                      <a
                        href="/"
                        onClick={(e) => { e.preventDefault(); navigate(sessionStorage.getItem('tunemavens_last_page') || '/'); }}
                        style={{ color: 'inherit', textDecoration: 'underline', cursor: 'pointer' }}
                        data-testid="footer-back-to-tunemavens-inline"
                      >
                        A TuneMavens Utility.
                      </a><br />{getFooterLocation(country)}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="footer-grid">
                
                {/* Brand Column with second instance logo and tagline */}
                <div className="footer-brand">
                  <div className="footer-logo">
                    <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'flex-end', lineHeight: 1 }}>
                      <img 
                        src="/tunemavens-logo-white.png" 
                        alt="TuneMavens Footer Logo" 
                        className="footer-logo-image" 
                        style={{ height: '38px', width: 'auto', display: 'block', margin: '0 auto' }} 
                      />
                      <BetaBadge fontSize="10px" letterSpacing="1.2px" marginTop="-3px" />
                    </div>
                  </div>
                  <div className="footer-desc">
                    Next-generation tools built on the shared Intermaven network.
                  </div>
                  <div className="footer-host-link" style={{ marginTop: '4px' }}>
                    tunemavens.com
                  </div>
                  <div className="footer-host-link" style={{ marginTop: '0px' }}>
                    intermaven.io
                  </div>
                </div>

                {/* Product links */}
                <div className="footer-col">
                  <div style={{ display: 'inline-block', textAlign: 'left' }}>
                    <h4>TuneStream</h4>
                    <div className="footer-links">
                      <Link to="/native-apps/tunestream?view=listen" className="footer-link">Listen Now</Link>
                      <Link to="/stream" className="footer-link">Web Player</Link>
                      <Link to="/tunestream/features" className="footer-link">Features</Link>
                      <Link to="/native-apps/tunestream?view=premium" className="footer-link">Premium</Link>
                      <Link to="/tunestream/about" className="footer-link">About</Link>
                    </div>
                  </div>
                </div>

                {/* Company links */}
                <div className="footer-col">
                  <div style={{ display: 'inline-block', textAlign: 'left' }}>
                    <h4>Community</h4>
                    <div className="footer-links">
                      <Link to="/tunestream/creators" className="footer-link">For Creators</Link>
                      <Link to="/native-apps/tunestream?view=explore" className="footer-link">Discover Artists</Link>
                      <Link to="/native-apps/tunestream?view=playlists" className="footer-link">Playlists</Link>
                      <Link to="/help" className="footer-link">Knowledge Base &amp; Help</Link>
                      <Link to="/community/support" className="footer-link">Support Desk &amp; Claims</Link>
                      <Link to="/affiliates" className="footer-link">Affiliate Programme</Link>
                    </div>
                  </div>
                </div>

                {/* Follow Us links with SVGs and Copyright copy */}
                <div className="footer-col">
                  <div style={{ display: 'inline-block', textAlign: 'left' }}>
                    <h4>Follow us</h4>
                    <div className="footer-social">
                      <a className="sico instagram" href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
                      </a>
                      <a className="sico x" href="https://x.com" target="_blank" rel="noopener noreferrer" aria-label="X">
                        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"></path></svg>
                      </a>
                      <a className="sico linkedin" href="https://linkedin.com" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>
                      </a>
                      <a className="sico tiktok" href="https://tiktok.com" target="_blank" rel="noopener noreferrer" aria-label="TikTok">
                        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.17-2.86-.74-3.94-1.74-.22-.2-.43-.43-.64-.67-.07 3.26-.03 6.52-.05 9.77-.04 1.83-.56 3.73-1.88 5.02-1.5 1.54-3.83 2.19-5.94 1.86-2.52-.39-4.71-2.45-5.14-4.96-.58-3.08 1.21-6.38 4.23-7.21.94-.27 1.95-.31 2.91-.18V12.18c-1.28-.21-2.65-.05-3.79.62-1.89 1.12-2.73 3.52-2.12 5.62.58 2.09 2.74 3.59 4.9 3.32 1.76-.2 3.27-1.53 3.65-3.26.17-.75.14-1.53.15-2.3V4.08C13.06 2.76 12.89 1.38 12.525.02z"></path></svg>
                      </a>
                    </div>
                    <div className="footer-copy">
                      © 2026 TuneMavens Ltd.<br />{getFooterLocation(country)}
                    </div>
                  </div>
                </div>
              </div>
            )}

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
        )}


        {/* Floating audio player removed — streaming handled by TuneStream app */}
      </div>

      {/* Render modals on top, outside the wrapper so they aren't affected by its opacity */}
      {isAuthModalActive && (
        <div className="auth-modal-overlay-wrapper" onClick={handleBackdropClose}>
          <Routes>
            <Route path="/login" element={<LoginView onLogin={handleLogin} />} />
            <Route path="/register" element={<RegisterView onLogin={handleLogin} />} />
            <Route path="/set-password" element={<SetPasswordView onLogin={handleLogin} />} />
            <Route path="/verify-email" element={<VerifyEmailView />} />
          </Routes>
        </div>
      )}
    </div>
    </CmsProvider>
  );
}

// Platformwide Scroll-to-Top Component: Ensures all route navigations reset to the top of the viewport
function ScrollToTop() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname, search]);
  return null;
}

// ================= Main App Component =================
function App() {
  const [sessionUser, setSessionUser] = useState(() => {
    try {
      const saved = sessionStorage.getItem('tunemavens_session') || localStorage.getItem('tunemavens_saved_user');
      const activePersona = localStorage.getItem('tunemavens_active_persona');
      if (saved) {
        const parsed = JSON.parse(saved);
        const isActualAdmin = Boolean(
          parsed?.role === 'admin' ||
          parsed?.is_admin === true ||
          parsed?.original_role === 'admin' ||
          (Array.isArray(parsed?.roles) && parsed.roles.includes('admin')) ||
          localStorage.getItem('tunemavens_admin_verified') === 'true'
        );
        if (activePersona && isActualAdmin) {
          parsed.role = activePersona;
          parsed.apps = DEFAULT_ACTIVE_APPS_BY_ROLE[activePersona] || parsed.apps;
          parsed.admin_sandbox = true;
          parsed.simulated_role = activePersona !== 'admin' ? activePersona : null;
        } else if (!isActualAdmin) {
          delete parsed.admin_sandbox;
          delete parsed.simulated_role;
          parsed.is_admin = false;
        }
        return reconcileUserApps(parsed);
      }
      return null;
    } catch {
      return null;
    }
  });

  const [catalogTracks, setCatalogTracks] = useState(getUnifiedCatalog);

  // Cross-app catalog synchronization listener
  useEffect(() => {
    const handleCatUpdate = (e) => {
      if (e.detail && Array.isArray(e.detail)) {
        setCatalogTracks(e.detail);
      }
    };
    window.addEventListener('tunemavens:catalog_updated', handleCatUpdate);
    return () => window.removeEventListener('tunemavens:catalog_updated', handleCatUpdate);
  }, []);

  // Persistent catalogue track synchronization from backend API (scoped when signed into workspace)
  useEffect(() => {
    const token = tokenStore.get();
    const isAdmin = sessionUser?.role === 'admin' || sessionUser?.is_admin === true || sessionUser?.original_role === 'admin';
    const scopeParam = (sessionUser && !isAdmin) ? '&scope=workspace' : '';
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    fetch(`${BASE}/api/catalog/tracks?all=true&limit=500${scopeParam}`, { credentials: 'include', headers })
      .then(res => {
        const ct = res.headers.get('content-type');
        if (res.ok && ct && ct.includes('application/json')) {
          return res.json();
        }
        return null;
      })
      .then(data => {
        if (data && Array.isArray(data.tracks) && data.tracks.length > 0) {
          const mapped = data.tracks.map(t => ({
            ...t,
            cover: normalizeMediaUrl(t.coverArt || t.cover) || `https://picsum.photos/seed/${t.id}/500/500`,
            coverArt: normalizeMediaUrl(t.coverArt || t.cover) || `https://picsum.photos/seed/${t.id}/500/500`,
            album: t.release || t.album || 'Singles 2026',
            release: t.release || t.album || 'Singles 2026',
            releaseType: t.releaseType || (t.release && t.release.toLowerCase().includes('single') ? 'Single' : 'Album'),
            plays: t.streams || t.plays || '1.2M',
            streams: t.streams || t.plays || '1.2M',
            splits: t.splits || t.split || t.publishingSplit || 'Artist (60%) / Producer (25%) / Label (15%)',
            audioUrl: t.audioUrl || t.fileUrl || `/api/stream/track/${t.isrc || t.id}`
          }));
          setCatalogTracks(mapped);
          saveUnifiedCatalog(mapped);
        }
      })
      .catch(err => console.warn('Catalogue sync fallback to local cache:', err));
  }, [sessionUser?.id, sessionUser?.role, sessionUser?.is_admin]);

  // Keep localStorage and cross-app event updated whenever catalogTracks changes
  useEffect(() => {
    if (Array.isArray(catalogTracks) && catalogTracks.length > 0) {
      saveUnifiedCatalog(catalogTracks);
    }
  }, [catalogTracks]);

  const [creatorEpk, setCreatorEpk] = useState(() => {
    try {
      const activeSub = (typeof localStorage !== 'undefined' ? localStorage.getItem('last_saved_epk_subdomain') : null) || 'ndufo';
      const cached = localStorage.getItem(`epk_public_${activeSub}`) || localStorage.getItem(`epk_${activeSub}`) || localStorage.getItem('last_saved_epk_data');
      if (cached) {
        const parsed = JSON.parse(cached);
        return { subdomain: activeSub, artist_name: parsed.artist_name || (activeSub === 'ndufo' ? 'Ndufo' : activeSub), ...parsed };
      }
    } catch (_) {}
    return {
      subdomain: 'ndufo',
      artist_name: 'Ndufo',
      headline: 'Official Standalone Creator Web World',
      themeBg: 'linear-gradient(135deg, #0f0c20 0%, #1a0826 100%)',
      featuredTrackIsrc: 'KE-TM1-26-00042',
      world_standards: 'https://worldstandards.tunemavens.com',
      instagram: 'https://instagram.com/ndufo',
      soundcloud: 'https://soundcloud.com/ndufo',
      bookingEmail: 'booking@ndufo.com',
      pressOutlet: 'Billboard & SyncMavens',
      pressQuote: 'Redefining the sonic architecture of electronic soundscapes and rights ownership.',
      bio: 'Independent creator on the TuneMavens and Intermaven network.'
    };
  });

  const [ledgerRows, setLedgerRows] = useState([
    { id: 'tx_821', title: 'Midnight Grooves', gross: 2500.00, comm: 250.00, label: 675.00, artist: 787.50, manager: 157.50, net: 630.00, status: 'processed' },
    { id: 'tx_822', title: 'Neon Shadows', gross: 1800.00, comm: 180.00, label: 486.00, artist: 567.00, manager: 113.40, net: 453.60, status: 'processed' },
    { id: 'tx_823', title: 'Nairobi Sunset Sync', gross: 5000.00, comm: 500.00, label: 1350.00, artist: 1575.00, manager: 315.00, net: 1260.00, status: 'processed' },
    { id: 'tx_824', title: 'Kilimanjaro Vibe', gross: 1200.00, comm: 120.00, label: 324.00, artist: 378.00, manager: 75.60, net: 302.40, status: 'processed' },
    { id: 'tx_825', title: 'Sauti Live', gross: 3000.00, comm: 300.00, label: 810.00, artist: 945.00, manager: 189.00, net: 756.00, status: 'processed' },
    { id: 'tx_826', title: 'Amapiano Wave', gross: 4000.00, comm: 400.00, label: 1080.00, artist: 1260.00, manager: 252.00, net: 1008.00, status: 'processed' }
  ]);

  const deductCredits = (amount) => {
    if (!sessionUser) return false;
    const current = sessionUser.credits || 600;
    if (current < amount) return false;
    const updated = { ...sessionUser, credits: current - amount };
    setSessionUser(updated);
    sessionStorage.setItem('tunemavens_session', JSON.stringify(updated));
    localStorage.setItem('tunemavens_saved_user', JSON.stringify(updated));
    return true;
  };

  const addLedgerRow = (row) => {
    setLedgerRows(prev => [row, ...prev]);
  };

  const [globalTrack, setGlobalTrack] = useState(null);
  const [globalPlaying, setGlobalPlaying] = useState(false);
  const [globalProgress, setGlobalProgress] = useState(0);
  const [isUndocked, setIsUndocked] = useState(false);
  const [playerPos, setPlayerPos] = useState({ x: window.innerWidth - 380, y: window.innerHeight - 380 });

  useEffect(() => {
    if (catalogTracks.length > 0 && !globalTrack) {
      setGlobalTrack(catalogTracks[0]);
    }
  }, [catalogTracks, globalTrack]);

  const handleLogin = (user) => {
    const isActualAdmin = Boolean(
      user?.role === 'admin' ||
      user?.is_admin === true ||
      user?.original_role === 'admin' ||
      (Array.isArray(user?.roles) && user.roles.includes('admin')) ||
      localStorage.getItem('tunemavens_admin_verified') === 'true'
    );
    try {
      sessionStorage.removeItem('tunestream_active_backend');
      if (!isActualAdmin) {
        localStorage.removeItem('tunemavens_active_persona');
        localStorage.removeItem('tunemavens_admin_verified');
      } else {
        localStorage.setItem('tunemavens_admin_verified', 'true');
      }
    } catch (_) {}
    const activePersona = localStorage.getItem('tunemavens_active_persona');
    const userToReconcile = (activePersona && isActualAdmin) ? {
      ...user,
      role: activePersona,
      apps: DEFAULT_ACTIVE_APPS_BY_ROLE[activePersona] || user.apps,
      is_admin: true,
      admin_sandbox: true,
      simulated_role: activePersona !== 'admin' ? activePersona : null
    } : user;
    const reconciled = reconcileUserApps(userToReconcile);
    setSessionUser(reconciled);
    sessionStorage.setItem('tunemavens_session', JSON.stringify(reconciled));
    localStorage.setItem('tunemavens_saved_user', JSON.stringify(reconciled));
    if (reconciled?.email) {
      try {
        const clean = String(reconciled.email).trim().toLowerCase();
        const byEmail = JSON.parse(localStorage.getItem('tunemavens_persisted_profiles') || '{}');
        const snap = {
          name: reconciled.name || '',
          email: clean,
          brand_name: reconciled.brand_name || '',
          country: reconciled.country || 'KE',
          bio: reconciled.bio || '',
          role: reconciled.role || 'creator',
        };
        byEmail[clean] = { ...(byEmail[clean] || {}), ...snap };
        localStorage.setItem('tunemavens_persisted_profiles', JSON.stringify(byEmail));
        localStorage.setItem('tunemavens_last_persisted_profile', JSON.stringify(byEmail[clean]));
        localStorage.setItem('tunemavens_last_persisted_email', clean);
      } catch (_) {}
    }
    if (tokenStore.get() && Array.isArray(reconciled.apps) && reconciled.apps.length > 0) {
      usersApi.syncApps?.(reconciled.apps).catch(() => {});
    }
  };

  const handleLogout = async () => {
    // Capture token before clearing storage so POST /api/auth/logout can authenticate & set logged_out_at
    const currentToken = tokenStore.get();

    // 1. Synchronously wipe all auth tokens and storage entries across ecosystem
    tokenStore.clear();
    const authKeys = [
      'tunemavens_token', 'auth_token', 'token', 'tunemavens_user',
      'tunemavens_saved_user', 'tunemavens_active_persona', 'tunemavens_admin_verified',
      'tunemavens_session', 'tunestream_active_backend', 'preferred_dashboard_tab',
      'signup_roles', 'user', 'user_role', 'admin_token', 'active_role',
      'tunestream_session', 'intermaven_session', 'intermaven_jwt',
      'tunemavens_distro_persona', 'tunemavens_pending_artist_name'
    ];
    authKeys.forEach((key) => {
      try { localStorage.removeItem(key); } catch (_) {}
      try { sessionStorage.removeItem(key); } catch (_) {}
    });

    // 2. Clear state immediately
    setSessionUser(null);

    // 3. Revoke session on TuneMavens backend (wait briefly so browser doesn't cancel on redirect)
    try {
      await Promise.race([
        authApi.logout?.(currentToken) || Promise.resolve(),
        new Promise((resolve) => setTimeout(resolve, 800)),
      ]);
    } catch (_) {}

    // 4. Navigate to /login locally (intermaven.io does not expose /api/auth/sso/logout;
    //    authApi.logout() already revokes the shared session via logged_out_at in MongoDB).
    if (typeof window !== 'undefined') {
      window.location.hash = '/login';
      window.location.reload();
    }
  };

  // Re-verify session on window focus / visibility change and sync 401 unauthorized events
  useEffect(() => {
    let lastCheckedAt = 0;

    const clearAuthState = () => {
      tokenStore.clear();
      try { sessionStorage.removeItem('tunemavens_session'); } catch (_) {}
      try { localStorage.removeItem('tunemavens_saved_user'); } catch (_) {}
      setSessionUser(null);
    };

    const onUnauthorized = () => {
      clearAuthState();
    };

    const verifySession = () => {
      const token = tokenStore.get();
      if (!token && !sessionUser) return;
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

    window.addEventListener('tunemavens:unauthorized', onUnauthorized);
    window.addEventListener('focus', verifySession);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.removeEventListener('tunemavens:unauthorized', onUnauthorized);
      window.removeEventListener('focus', verifySession);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [Boolean(sessionUser)]);

  // Recognises your Intermaven session when you land on the TuneMavens app.
  useEffect(() => {
    let cancelled = false;
    const token = tokenStore.get();
    const isAuthRoute = location.pathname === '/login' || location.pathname === '/register';
    if (token || sessionUser || !isAuthRoute) {
      authApi.me(token).then((user) => {
        if (cancelled) return;
        const isActualAdmin = Boolean(
          user?.role === 'admin' ||
          user?.is_admin === true ||
          user?.original_role === 'admin' ||
          (Array.isArray(user?.roles) && user.roles.includes('admin')) ||
          localStorage.getItem('tunemavens_admin_verified') === 'true'
        );
        if (!isActualAdmin) {
          try {
            localStorage.removeItem('tunemavens_active_persona');
            localStorage.removeItem('tunemavens_admin_verified');
          } catch (_) {}
        } else {
          try {
            localStorage.setItem('tunemavens_admin_verified', 'true');
          } catch (_) {}
        }
        const activePersona = localStorage.getItem('tunemavens_active_persona');
        const userToReconcile = (activePersona && isActualAdmin) ? {
          ...user,
          role: activePersona,
          apps: DEFAULT_ACTIVE_APPS_BY_ROLE[activePersona] || user.apps,
          is_admin: true,
          admin_sandbox: true,
          simulated_role: activePersona !== 'admin' ? activePersona : null
        } : user;
        const reconciled = reconcileUserApps(userToReconcile);
        setSessionUser(reconciled);
        sessionStorage.setItem('tunemavens_session', JSON.stringify(reconciled));
        localStorage.setItem('tunemavens_saved_user', JSON.stringify(reconciled));
      }).catch((err) => {
        if (cancelled) return;
        if (err?.status === 401) {
          tokenStore.clear();
          try { sessionStorage.removeItem('tunemavens_session'); } catch (_) {}
          try { localStorage.removeItem('tunemavens_saved_user'); } catch (_) {}
          setSessionUser(null);
        }
      });
    }
    return () => { cancelled = true; };
  }, []);

  const getFooterLocation = (code) => {
    switch(code) {
      case 'US': return 'Atlanta, USA';
      case 'GB': return 'London, UK';
      case 'NG': return 'Lagos, Nigeria';
      case 'ZA': return 'Johannesburg, South Africa';
      case 'UG': return 'Kampala, Uganda';
      case 'TZ': return 'Dar es Salaam, Tanzania';
      default: return 'Nairobi, Kenya';
    }
  };

  return (
    <Router>
      <ScrollToTop />
      <SEORouteListener />
      <LocaleWelcomeBanner />
      <AppContent 
        sessionUser={sessionUser}
        handleLogin={handleLogin}
        handleLogout={handleLogout}
        getFooterLocation={getFooterLocation}
        catalogTracks={catalogTracks}
        setCatalogTracks={setCatalogTracks}
        ledgerRows={ledgerRows}
        setLedgerRows={setLedgerRows}
        deductCredits={deductCredits}
        addLedgerRow={addLedgerRow}
        globalTrack={globalTrack}
        setGlobalTrack={setGlobalTrack}
        globalPlaying={globalPlaying}
        setGlobalPlaying={setGlobalPlaying}
        globalProgress={globalProgress}
        setGlobalProgress={setGlobalProgress}
        isUndocked={isUndocked}
        setIsUndocked={setIsUndocked}
        playerPos={playerPos}
        setPlayerPos={setPlayerPos}
        creatorEpk={creatorEpk}
        setCreatorEpk={setCreatorEpk}
      />
      <MavenAssistantOverlay sessionUser={sessionUser} appName="TuneMavens Portal" />
    </Router>
  );
}

// ================= Track D: Social AI Panel =================
function SocialAiPanel({ setActiveTab, sessionUser, onPlayTrack }) {
  const [prompt, setPrompt] = React.useState('');
  const [mediaType, setMediaType] = React.useState('image'); // 'image' | 'video'
  const [aspectRatio, setAspectRatio] = React.useState('1:1');
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState('');
  const [result, setResult] = React.useState(null);
  
  // Asset Manager & Porting States
  const [assets, setAssets] = React.useState([]);
  const [assetFilter, setAssetFilter] = React.useState('all'); // 'all' | 'image' | 'video' | 'audio'
  const [editingAssetId, setEditingAssetId] = React.useState(null);
  const [editingPrompt, setEditingPrompt] = React.useState('');
  const [uploadingMedia, setUploadingMedia] = React.useState(false);
  const mediaFileInputRef = React.useRef(null);
  
  // Recommendations & Integration states
  const [onboarding, setOnboarding] = React.useState(null);
  const [manualGoal, setManualGoal] = React.useState('brand_awareness'); // 'brand_awareness' | 'viral_reach'
  const [isManual, setIsManual] = React.useState(false);
  const [selectedChannels, setSelectedChannels] = React.useState(['instagram', 'facebook']);

  const filteredAssets = React.useMemo(() => {
    if (!Array.isArray(assets)) return [];
    if (assetFilter === 'all') return assets;
    return assets.filter(a => a?.media_type === assetFilter);
  }, [assets, assetFilter]);

  const loadAssets = async () => {
    try {
      const list = await socialAiApi.listAssets();
      setAssets(list);
    } catch (err) {
      console.error('Failed to load assets', err);
    }
  };

  const handleMediaFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingMedia(true);
    try {
      let mType = 'image';
      const lower = file.name.toLowerCase();
      if (lower.endsWith('.mp3') || lower.endsWith('.wav') || lower.endsWith('.flac') || lower.endsWith('.ogg') || lower.endsWith('.m4a') || lower.endsWith('.aac')) {
        mType = 'audio';
      } else if (lower.endsWith('.mp4') || lower.endsWith('.mov') || lower.endsWith('.webm')) {
        mType = 'video';
      }

      const formData = new FormData();
      formData.append('file', file);
      formData.append('media_type', mType);
      const token = sessionStorage.getItem('tunemavens_token') || localStorage.getItem('tunemavens_token') || '';
      const res = await fetch(`${BASE}/api/storage/upload`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData
      });
      if (res.ok) {
        await loadAssets();
        setAssetFilter(mType);
        alert(`Media file "${file.name}" (${mType.toUpperCase()}) successfully uploaded and stored in your Creative Asset Vault!`);
      } else {
        const errJson = await res.json().catch(() => ({}));
        alert(errJson.detail || 'Media upload failed');
      }
    } catch (err) {
      alert('Upload error: ' + err.message);
    } finally {
      setUploadingMedia(false);
    }
  };

  React.useEffect(() => {
    usersApi.getOnboarding()
      .then((o) => {
        setOnboarding(o);
        // Auto-configure channels based on onboarding primary goal
        if (o && o.primary_goal && o.primary_goal.some(g => g.toLowerCase().includes('social') || g.toLowerCase().includes('audience') || g.toLowerCase().includes('reach'))) {
          setSelectedChannels(['instagram', 'tiktok']);
        }
      })
      .catch(() => {});
    loadAssets();
  }, []);

  const handleGenerate = async (e) => {
    if (e) e.preventDefault();
    if (!prompt.trim()) {
      setError('Please provide a prompt.');
      return;
    }
    setLoading(true);
    setError('');
    setResult(null);
    try {
      let res;
      if (mediaType === 'image') {
        res = await socialAiApi.generateArt(prompt, aspectRatio);
      } else {
        res = await socialAiApi.generateVideo(prompt, 5);
      }
      setResult(res.asset);
      loadAssets(); // Reload asset manager grid
    } catch (err) {
      setError(err.data?.detail || err.message || 'Generation failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateAsset = async (id) => {
    if (!editingPrompt.trim()) return;
    try {
      await socialAiApi.updateAsset(id, editingPrompt);
      setEditingAssetId(null);
      loadAssets();
    } catch (err) {
      alert(err.message || 'Failed to update asset');
    }
  };

  const handleDeleteAsset = async (id) => {
    if (!confirm('Are you sure you want to delete this asset from your manager?')) return;
    try {
      await socialAiApi.deleteAsset(id);
      loadAssets();
      if (result && result.id === id) {
        setResult(null);
      }
    } catch (err) {
      alert(err.message || 'Failed to delete asset');
    }
  };

  const handlePortAsset = (asset, targetApp) => {
    sessionStorage.setItem('ported_asset_url', asset.media_url);
    sessionStorage.setItem('ported_asset_type', asset.media_type);
    
    if (targetApp === 'epk') {
      if (setActiveTab) setActiveTab('epk-builder');
      alert('Cover artwork ported! Switched to EPK Builder tab. Apply the new background in the banner.');
    } else if (targetApp === 'cms') {
      if (setActiveTab) setActiveTab('cms');
      alert('Cover artwork ported! Switched to CMS Layouts tab. Apply the new hero background in the banner.');
    } else if (targetApp === 'sync') {
      if (setActiveTab) setActiveTab('sync');
      alert('Cover artwork ported! Switched to Sync Licensing tab. Apply the artwork cover in the new track pitch.');
    }
  };

  const toggleChannel = (ch) => {
    if (selectedChannels.includes(ch)) {
      setSelectedChannels(selectedChannels.filter(c => c !== ch));
    } else {
      setSelectedChannels([...selectedChannels, ch]);
    }
  };

  // Recommendations calculated based on selected channels and onboarding / goals
  const getAIRecommendations = () => {
    const isViral = isManual 
      ? manualGoal === 'viral_reach'
      : (onboarding && onboarding.primary_goal && onboarding.primary_goal.some(g => g.toLowerCase().includes('social') || g.toLowerCase().includes('reach')));

    const recommendations = [];
    
    if (selectedChannels.includes('instagram') || selectedChannels.includes('tiktok')) {
      recommendations.push({
        type: 'video',
        ratio: '9:16',
        label: 'Instagram Reels & TikTok Short',
        promptSuggestion: 'Vertical hyper-realistic promo teaser with neon particle streams, high energy vibe'
      });
    }
    if (selectedChannels.includes('facebook') || selectedChannels.includes('world_standards') || selectedChannels.includes('instagram')) {
      recommendations.push({
        type: 'image',
        ratio: '1:1',
        label: 'Facebook Post & World Standards Cover',
        promptSuggestion: 'Synthwave vinyl cover art, retro-futuristic grid with glowing sun background'
      });
    }
    if (selectedChannels.includes('youtube')) {
      recommendations.push({
        type: 'video',
        ratio: '16:9',
        label: 'YouTube Widescreen Teaser',
        promptSuggestion: 'Cinematic music video opening shot, drone overview of a cybernetic stadium at dusk'
      });
    }

    return { isViral, recommendations };
  };

  const { isViral, recommendations } = getAIRecommendations();

  const applySuggestion = (rec) => {
    setMediaType(rec.type);
    setAspectRatio(rec.ratio);
    setPrompt(rec.promptSuggestion);
  };

  return (
    <div className="dashboard-card" style={{ maxWidth: '850px', margin: '0 auto' }}>
      {/* Intermaven Social AI Linkage Alert */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(34, 211, 238, 0.06)', border: '1px solid rgba(34, 211, 238, 0.20)', padding: '12px 18px', borderRadius: '4px', marginBottom: '24px' }}>
        <RiCpuFill style={{ color: 'var(--cyan)', flexShrink: 0 }} size={20} />
        <div style={{ flex: 1, fontSize: '13px', color: '#cbd5e1' }}>
          <span style={{ color: 'var(--cyan)', fontWeight: 'bold' }}>🔍— Linked to Intermaven Social AI:</span> Auto-scheduling is active. Created assets sync directly with your Intermaven visual post calendar and automatic publishing queues.
        </div>
      </div>

      <div className="dashboard-card-header" style={{ marginBottom: '24px' }}>
        <h3 className="dashboard-card-title">Social AI Creative Studio</h3>
        <p className="dashboard-card-desc">Generate visual assets tailored to your recommended marketing channels.</p>
      </div>

      {/* Path Recommendation System */}
      <div className="glass-panel" style={{ padding: '20px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.06)', marginBottom: '28px', background: 'rgba(11,15,30,0.4)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h4 style={{ color: '#fff', fontSize: '14px', fontWeight: 'bold', margin: 0 }}>🎯 Recommended Path Suggestions</h4>
          <label style={{ fontSize: '12px', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
            <input 
              type="checkbox" 
              checked={isManual} 
              onChange={() => setIsManual(!isManual)} 
              style={{ accentColor: 'var(--cyan)' }} 
            />
            Manual Goal Planner
          </label>
        </div>

        {isManual ? (
          <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
            <button 
              type="button" 
              className={`btn-secondary ${manualGoal === 'brand_awareness' ? 'active' : ''}`}
              onClick={() => setManualGoal('brand_awareness')}
              style={{ flex: 1, fontSize: '12.5px', background: manualGoal === 'brand_awareness' ? 'var(--cyan)' : 'transparent', color: manualGoal === 'brand_awareness' ? '#000' : '#fff' }}
            >
              Brand Awareness Focus
            </button>
            <button 
              type="button" 
              className={`btn-secondary ${manualGoal === 'viral_reach' ? 'active' : ''}`}
              onClick={() => setManualGoal('viral_reach')}
              style={{ flex: 1, fontSize: '12.5px', background: manualGoal === 'viral_reach' ? 'var(--cyan)' : 'transparent', color: manualGoal === 'viral_reach' ? '#000' : '#fff' }}
            >
              Viral Reach Focus
            </button>
          </div>
        ) : (
          <div style={{ fontSize: '13px', color: '#94a3b8', padding: '10px', background: 'rgba(255,255,255,0.03)', borderRadius: '4px', marginBottom: '16px', borderLeft: '3px solid var(--purple)' }}>
            {isViral ? (
              <span>🚀 <strong style={{ color: '#fff' }}>Viral Audience Path Recommended:</strong> Your onboarding profile emphasizes social growth. Generating vertical clips (9:16) for TikTok/Reels is highly recommended.</span>
            ) : (
              <span>🎵 <strong style={{ color: '#fff' }}>Brand Awareness Path Recommended:</strong> Your profile emphasizes streaming/mechanical splits. Generating cover art (1:1) and widescreen teasers (16:9) is recommended.</span>
            )}
          </div>
        )}

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', fontSize: '12px', color: '#cbd5e1', marginBottom: '8px' }}>Active Channel Targets</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {['instagram', 'facebook', 'tiktok', 'youtube', 'world_standards'].map(ch => {
              const active = selectedChannels.includes(ch);
              return (
                <button
                  key={ch}
                  type="button"
                  onClick={() => toggleChannel(ch)}
                  style={{
                    padding: '6px 12px',
                    fontSize: '11.5px',
                    borderRadius: '20px',
                    border: '1px solid',
                    borderColor: active ? 'var(--cyan)' : 'rgba(255,255,255,0.1)',
                    background: active ? 'rgba(34,211,238,0.08)' : 'transparent',
                    color: active ? 'var(--cyan)' : '#94a3b8',
                    cursor: 'pointer',
                    textTransform: 'capitalize',
                    fontWeight: active ? 'bold' : 'normal'
                  }}
                >
                  {ch}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '12px', color: '#cbd5e1', marginBottom: '8px' }}>Propose Visual Assets:</label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '10px' }}>
            {recommendations.map((rec, index) => (
              <div key={index} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)', padding: '10px 14px', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.04)' }}>
                <div>
                  <span style={{ color: '#fff', fontSize: '13px', fontWeight: 'bold', display: 'block' }}>{rec.label} ({rec.ratio} {rec.type})</span>
                  <span style={{ color: '#64748b', fontSize: '11px', fontStyle: 'italic' }}>Preset prompt: "{rec.promptSuggestion}"</span>
                </div>
                <button 
                  type="button" 
                  onClick={() => applySuggestion(rec)}
                  className="btn-secondary" 
                  style={{ padding: '6px 12px', fontSize: '11px', whiteSpace: 'nowrap' }}
                >
                  Use Preset
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <form onSubmit={handleGenerate} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div>
          <label className="form-label" style={{ display: 'block', marginBottom: '8px' }}>Creative Prompt</label>
          <textarea 
            className="form-control" 
            rows="3" 
            placeholder="Describe what you want to generate (e.g. 'A retro vinyl spinning in a neon-lit cyber synthwave style')" 
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            style={{ width: '100%', resize: 'none', background: 'var(--bg2)', color: '#fff', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '4px', padding: '12px' }}
          />
        </div>

        <div className="social-ai-options-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: '16px' }}>
          <div>
            <label className="form-label" style={{ display: 'block', marginBottom: '8px' }}>Asset Type</label>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button 
                type="button" 
                className={`btn-secondary ${mediaType === 'image' ? 'active' : ''}`}
                onClick={() => setMediaType('image')}
                style={{ flex: 1, background: mediaType === 'image' ? 'var(--cyan)' : 'transparent', color: mediaType === 'image' ? '#000' : '#fff', fontWeight: 'bold' }}
              >
                Cover Art
              </button>
              <button 
                type="button" 
                className={`btn-secondary ${mediaType === 'video' ? 'active' : ''}`}
                onClick={() => setMediaType('video')}
                style={{ flex: 1, background: mediaType === 'video' ? 'var(--cyan)' : 'transparent', color: mediaType === 'video' ? '#000' : '#fff', fontWeight: 'bold' }}
              >
                Teaser Video
              </button>
            </div>
          </div>

          {mediaType === 'image' && (
            <div>
              <label className="form-label" style={{ display: 'block', marginBottom: '8px' }}>Aspect Ratio</label>
              <select 
                className="form-control"
                value={aspectRatio}
                onChange={(e) => setAspectRatio(e.target.value)}
                style={{ width: '100%', background: 'var(--bg2)', color: '#fff', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '4px', padding: '10px' }}
              >
                <option value="1:1">Square (1:1)</option>
                <option value="16:9">Widescreen (16:9)</option>
                <option value="9:16">Vertical Short (9:16)</option>
                <option value="profile">Facebook Profile Image (1:1 Circle Safe)</option>
              </select>
            </div>
          )}
        </div>

        {error && <div style={{ color: '#ef4444', fontSize: '13px' }}>{error}</div>}

        <button 
          type="submit" 
          className="btn-primary" 
          disabled={loading}
          style={{ alignSelf: 'flex-start', padding: '12px 32px' }}
        >
          {loading ? 'Generating Creative Assets...' : 'Generate Assets'}
        </button>
      </form>

      {result && (
        <div style={{ marginTop: '30px', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '20px' }}>
          <h4 style={{ color: '#fff', fontSize: '14px', fontWeight: 'bold', marginBottom: '14px' }}>✨ Generation Result</h4>
          <div style={{ maxWidth: '400px', margin: '0 auto', overflow: 'hidden', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.15)', background: '#000' }}>
            {result.media_type === 'image' ? (
              <img src={result.media_url} alt={result.prompt} style={{ width: '100%', display: 'block' }} />
            ) : (
              <video src={result.media_url} controls autoPlay loop style={{ width: '100%', display: 'block' }} />
            )}
          </div>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '14px', flexWrap: 'wrap' }}>
            <button 
              type="button" 
              onClick={() => handlePortAsset(result, 'epk')}
              className="btn-secondary" 
              style={{ fontSize: '11.5px', padding: '6px 14px' }}
            >
              🎨 Set as EPK Cover
            </button>
            <button 
              type="button" 
              onClick={() => handlePortAsset(result, 'cms')}
              className="btn-secondary" 
              style={{ fontSize: '11.5px', padding: '6px 14px' }}
            >
              🌐 Set as CMS Hero
            </button>
            {result.media_type === 'image' && (
              <button 
                type="button" 
                onClick={() => handlePortAsset(result, 'sync')}
                className="btn-secondary" 
                style={{ fontSize: '11.5px', padding: '6px 14px' }}
              >
                🎵 Send to Sync Pitch
              </button>
            )}
          </div>
        </div>
      )}

      {/* ================= SAVED CREATIVE ASSET MANAGER ================= */}
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', marginTop: '40px', paddingTop: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px', flexWrap: 'wrap', gap: '14px' }}>
          <div>
            <h4 style={{ color: '#fff', fontSize: '16px', fontWeight: '800', margin: 0 }}>
              📜 Saved Creative Asset Manager
            </h4>
            <p style={{ color: '#94a3b8', fontSize: '12px', margin: '4px 0 0' }}>
              Manage, stream, reference, and port your visual artwork, audio files, and promo videos.
            </p>
          </div>

          {/* Upload Media / Audio Button */}
          <div>
            <input
              type="file"
              ref={mediaFileInputRef}
              onChange={handleMediaFileUpload}
              accept="audio/*,image/*,video/*"
              style={{ display: 'none' }}
            />
            <button
              type="button"
              onClick={() => mediaFileInputRef.current?.click()}
              disabled={uploadingMedia}
              style={{
                background: '#00f0ff',
                color: '#000',
                border: 'none',
                borderRadius: '3px',
                padding: '8px 16px',
                fontSize: '12px',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                boxShadow: '0 2px 10px rgba(0,240,255,0.3)'
              }}
            >
              {uploadingMedia ? '⏳ Uploading Media...' : '🎵 Upload Audio / Media File'}
            </button>
          </div>
        </div>

        {/* Media Type Filter Pills */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
          {[
            { id: 'all', label: `All Assets (${assets.length})` },
            { id: 'image', label: `Images (${assets.filter(a => a.media_type === 'image').length})` },
            { id: 'video', label: `Videos (${assets.filter(a => a.media_type === 'video').length})` },
            { id: 'audio', label: `Audio Stems & Files (${assets.filter(a => a.media_type === 'audio').length})` }
          ].map(f => (
            <button
              key={f.id}
              type="button"
              onClick={() => setAssetFilter(f.id)}
              style={{
                background: assetFilter === f.id ? '#00f0ff' : 'rgba(255,255,255,0.05)',
                color: assetFilter === f.id ? '#000' : '#cbd5e1',
                border: assetFilter === f.id ? 'none' : '1px solid rgba(255,255,255,0.12)',
                padding: '5px 14px',
                borderRadius: '3px',
                fontWeight: 700,
                fontSize: '11px',
                cursor: 'pointer'
              }}
            >
              {f.label}
            </button>
          ))}
        </div>

        {filteredAssets.length === 0 ? (
          <div style={{ padding: '30px', textAlign: 'center', background: 'rgba(255,255,255,0.02)', border: '1px dashed rgba(255,255,255,0.08)', borderRadius: '3px' }}>
            <span style={{ color: '#64748b', fontSize: '13px', fontStyle: 'italic' }}>
              No {assetFilter !== 'all' ? assetFilter : ''} assets found in cloud vault. Use the generator above or click "Upload Audio / Media File" to store content.
            </span>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '20px' }}>
            {filteredAssets.map((asset) => (
              <div 
                key={asset.id} 
                className="glass-panel" 
                style={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  borderRadius: '3px', 
                  overflow: 'hidden', 
                  border: '1px solid rgba(255,255,255,0.06)',
                  background: 'rgba(15, 23, 42, 0.4)'
                }}
              >
                {/* Media Surface */}
                <div style={{ position: 'relative', width: '100%', height: '140px', background: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                  {asset.media_type === 'image' ? (
                    <img 
                      src={asset.media_url} 
                      alt={asset.prompt} 
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                    />
                  ) : asset.media_type === 'video' ? (
                    <video 
                      src={asset.media_url} 
                      controls
                      muted
                      preload="metadata"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                    />
                  ) : (
                    /* Audio file media surface */
                    <div style={{
                      width: '100%',
                      height: '100%',
                      background: 'linear-gradient(135deg, #091224 0%, #1e1b4b 100%)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '12px',
                      gap: '8px'
                    }}>
                      <div style={{ fontSize: '28px' }}>🎵</div>
                      <audio controls src={asset.media_url} style={{ width: '92%', height: '34px' }} />
                    </div>
                  )}

                  <span style={{ position: 'absolute', top: '8px', right: '8px', fontSize: '9px', fontWeight: 'bold', background: 'rgba(0,0,0,0.7)', color: 'var(--cyan)', padding: '2px 6px', borderRadius: '3px', textTransform: 'uppercase' }}>
                    {asset.media_type}
                  </span>
                </div>

                {/* Metadata & Actions */}
                <div style={{ padding: '14px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '10px' }}>
                  <div>
                    {editingAssetId === asset.id ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <textarea
                          value={editingPrompt}
                          onChange={(e) => setEditingPrompt(e.target.value)}
                          rows={2}
                          style={{ width: '100%', background: 'var(--bg)', color: '#fff', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '4px', fontSize: '11.5px', padding: '6px', resize: 'none' }}
                        />
                        <div style={{ display: 'flex', gap: '4px' }}>
                          <button 
                            type="button" 
                            onClick={() => handleUpdateAsset(asset.id)}
                            className="btn-primary" 
                            style={{ flex: 1, fontSize: '10px', padding: '4px' }}
                          >
                            Save
                          </button>
                          <button 
                            type="button" 
                            onClick={() => setEditingAssetId(null)}
                            className="btn-secondary" 
                            style={{ flex: 1, fontSize: '10px', padding: '4px' }}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <p style={{ color: '#e2e8f0', fontSize: '12px', margin: '0 0 6px 0', lineHeight: '1.4', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' }}>
                          "{asset.original_filename || asset.prompt}"
                        </p>
                        <div style={{ display: 'flex', gap: '8px', fontSize: '9.5px', color: '#64748b' }}>
                          <span>{new Date(asset.created_at).toLocaleDateString()}</span>
                          {asset.duration && <span>• {Math.round(asset.duration)}s</span>}
                          {asset.file_size && <span>• {Math.round(asset.file_size / 1024)} KB</span>}
                        </div>
                      </>
                    )}
                  </div>

                  {editingAssetId !== asset.id && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '10px' }}>
                      {/* Port or Stream Actions */}
                      {asset.media_type === 'audio' ? (
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px' }}>
                          <button
                            type="button"
                            onClick={() => {
                              if (typeof onPlayTrack === 'function') {
                                onPlayTrack({
                                  title: asset.original_filename || asset.prompt || 'Creator Audio Stem',
                                  artist: sessionUser?.artist_name || 'Ndufo',
                                  audioUrl: asset.media_url,
                                  coverBg: 'linear-gradient(135deg, #06b6d4, #3b82f6)',
                                  coverText: 'AUDIO'
                                });
                              }
                            }}
                            className="btn-primary"
                            style={{ fontSize: '9.5px', padding: '5px' }}
                          >
                            ▶ Stream
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(asset.media_url);
                              alert('Audio streaming URL copied to clipboard!');
                            }}
                            className="btn-secondary"
                            style={{ fontSize: '9.5px', padding: '5px' }}
                          >
                            📋 Copy Link
                          </button>
                        </div>
                      ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px' }}>
                          <button 
                            type="button" 
                            onClick={() => handlePortAsset(asset, 'epk')}
                            className="btn-secondary" 
                            style={{ fontSize: '9.5px', padding: '4px' }}
                          >
                            EPK Cover
                          </button>
                          <button 
                            type="button" 
                            onClick={() => handlePortAsset(asset, 'cms')}
                            className="btn-secondary" 
                            style={{ fontSize: '9.5px', padding: '4px' }}
                          >
                            CMS Hero
                          </button>
                        </div>
                      )}

                      {asset.media_type === 'image' && (
                        <button 
                          type="button" 
                          onClick={() => handlePortAsset(asset, 'sync')}
                          className="btn-secondary" 
                          style={{ fontSize: '9.5px', padding: '4px', width: '100%' }}
                        >
                          🎵 Send to Sync Pitch
                        </button>
                      )}

                      {/* CRUD Actions */}
                      <div style={{ display: 'flex', gap: '4px', marginTop: '4px' }}>
                        <button 
                          type="button" 
                          onClick={() => { setEditingAssetId(asset.id); setEditingPrompt(asset.prompt); }}
                          style={{ flex: 1, background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '3px', color: '#cbd5e1', fontSize: '10px', padding: '4px', cursor: 'pointer' }}
                        >
                          ✏️ Edit
                        </button>
                        <button 
                          type="button" 
                          onClick={() => handleDeleteAsset(asset.id)}
                          style={{ flex: 1, background: 'transparent', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '3px', color: '#ef4444', fontSize: '10px', padding: '4px', cursor: 'pointer' }}
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ================= Track D: CRM Campaigns Panel =================
function CrmPanel({ sessionUser, onNavigateTab }) {
  return (
    <div style={{ width: '100%', minHeight: 'calc(100vh - 120px)', background: '#04060f', borderRadius: '3px', overflow: 'hidden' }}>
      <SmartCrmStudioPanel sessionUser={sessionUser} />
    </div>
  );
}

// ================= Track D: CMS Layouts & Rollbacks Panel =================
function CmsPanel({ sessionUser, epk, setEpk, tracks, initialTab = 'music', onSwitchToWizard }) {
  return (
    <DashboardCmsStudio 
      sessionUser={sessionUser}
      epk={epk}
      setEpk={setEpk}
      tracks={tracks}
      initialTab={initialTab}
      onSwitchToWizard={onSwitchToWizard}
    />
  );
}

// ================= Track D: EPK Builder Panel (Dual Mode & Intermaven Protocol) =================
function EpkBuilderIframePanel({ tracks, epk, setEpk, sessionUser, setActiveTab }) {
  const [viewMode, setViewMode] = useState('native');
  const targetUrl = getIntermavenUrl('epk-builder');

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '14px' }}>
      {/* Protocol Control Header Bar */}
      <div style={{ background: '#0a0f1d', border: '1px solid rgba(255,255,255,0.08)', padding: '12px 18px', borderRadius: '4px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#00f0ff', boxShadow: '0 0 8px #00f0ff' }} />
          <strong style={{ color: '#fff', fontSize: '13px' }}>Intermaven EPK Builder Engine</strong>
          <span style={{ fontSize: '11px', color: '#94a3b8' }}>Syncing with intermaven.io</span>
        </div>

        <div style={{ display: 'flex', gap: '6px', background: 'rgba(0,0,0,0.4)', padding: '3px', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.1)' }}>
          <button 
            type="button"
            onClick={() => setViewMode('native')}
            style={{ background: viewMode === 'native' ? '#00f0ff' : 'transparent', color: viewMode === 'native' ? '#000' : '#cbd5e1', border: 'none', padding: '6px 14px', borderRadius: '3px', fontWeight: 800, fontSize: '11px', cursor: 'pointer' }}
          >
            Native Builder
          </button>
          <button 
            type="button"
            onClick={() => setViewMode('cloud')}
            style={{ background: viewMode === 'cloud' ? '#00f0ff' : 'transparent', color: viewMode === 'cloud' ? '#000' : '#cbd5e1', border: 'none', padding: '6px 14px', borderRadius: '3px', fontWeight: 800, fontSize: '11px', cursor: 'pointer' }}
          >
            🌎 intermaven.io Embed
          </button>
        </div>
      </div>

      {viewMode === 'native' ? (
        <EPKBuilderPanel tracks={tracks} epk={epk} setEpk={setEpk} sessionUser={sessionUser} setActiveTab={setActiveTab} />
      ) : (
        <div className="dashboard-card" style={{ width: '100%', height: 'calc(100vh - 230px)', padding: 0, overflow: 'hidden', background: '#0f172a', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '6px' }}>
          <iframe
            src={targetUrl}
            title="Intermaven EPK Builder Cloud Embed"
            style={{
              width: '100%',
              height: '100%',
              border: 'none',
              background: '#0f172a'
            }}
            allow="clipboard-write"
          />
        </div>
      )}
    </div>
  );
}

export default App;
