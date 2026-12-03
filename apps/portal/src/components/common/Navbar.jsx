import React, { useState, useEffect, useRef } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { RiArrowDownSFill, RiFileList3Line, RiStackFill, RiSmartphoneFill, RiQuestionFill, RiMessage2Fill, RiBookOpenFill, RiCloseFill, RiMenuFill, RiCpuFill, RiCalendarEventFill, RiVolumeUpFill, RiCustomerService2Fill, RiUserSharedFill, RiTicket2Fill, RiFundsBoxFill, RiTrophyLine, RiHeadphoneFill, RiDiscFill, RiEqualizerFill, RiRadioFill, RiMusicFill, RiMicFill, RiPlayFill, RiFolderAddFill, RiCoinsFill, RiShieldCheckFill } from 'react-icons/ri'
import { ROLE_LOGOS, getServiceUrl } from '../PerfectForSidebar.jsx'
import RegionSwitcher from '../../RegionSwitcher.jsx'
import { useRegion } from '../../RegionContext.jsx'
import BetaBadge from './BetaBadge.jsx'

// Sub-app paths that should NOT be stored as a "last tunemavens page"
const SUB_APP_PATHS = [
  '/native-apps/tunestream',
  '/native-apps/creator-companion',
  '/native-apps/tunepay',
  '/native-apps/sync-master',
];
const isSubAppPath = (path) =>
  SUB_APP_PATHS.some((p) => path.startsWith(p)) ||
  /^\/for\/[^/]+/.test(path);

const LAST_TM_PAGE_KEY = 'tunemavens_last_page';

export default function Navbar({ sessionUser, onOpenSignIn, onOpenAuth }) {
  const location = useLocation();
  const navigate = useNavigate();
  const currentPath = location.pathname;
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [appsDropdownOpen, setAppsDropdownOpen] = useState(false);
  const [aboutDropdownOpen, setAboutDropdownOpen] = useState(false);
  const [servicesDropdownOpen, setServicesDropdownOpen] = useState(false);
  const [libraryDropdownOpen, setLibraryDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const appsDropdownRef = useRef(null);
  const aboutDropdownRef = useRef(null);
  const servicesDropdownRef = useRef(null);
  const libraryDropdownRef = useRef(null);
  const [scrolled, setScrolled] = useState(false);

  // Track last visited TuneMavens page so sub-app utility links can navigate back
  useEffect(() => {
    if (!isSubAppPath(currentPath)) {
      sessionStorage.setItem(LAST_TM_PAGE_KEY, currentPath + location.search);
    }
    // Prevent accidental override of user's active persona or backend when navigating public stream routes
    if (currentPath === '/' || currentPath.startsWith('/for/') || currentPath === '/tools' || currentPath === '/apps') {
      try {
        sessionStorage.removeItem('tunestream_active_backend');
      } catch (_) {}
    }
  }, [currentPath, location.search]);

  const handleSignInClick = (e) => {
    e.preventDefault();
    setMobileOpen(false);
    if (typeof onOpenSignIn === 'function') {
      onOpenSignIn();
    } else {
      navigate('/auth?mode=signin');
    }
  };

  const handleAuthRegisterClick = (e) => {
    e.preventDefault();
    setMobileOpen(false);
    if (typeof onOpenAuth === 'function') {
      onOpenAuth();
    } else {
      navigate('/auth?mode=register');
    }
  };

  const handleBackToTuneMavens = (e) => {
    e.preventDefault();
    setMobileOpen(false);
    const saved = sessionStorage.getItem(LAST_TM_PAGE_KEY);
    navigate(saved || '/');
  };

  const getRoleLogoForPath = (pathname) => {
    const roleMatch = pathname.match(/^\/for\/([^/]+)/);
    if (roleMatch) {
      const roleKey = roleMatch[1];
      const logo = ROLE_LOGOS[roleKey];
      if (logo) return { logo, roleKey };
    }
    if (pathname === '/native-apps/creator-companion') {
      return { logo: ROLE_LOGOS['companion'], roleKey: 'companion' };
    }
    if (pathname === '/native-apps/tunestream') {
      return { logo: ROLE_LOGOS['consumer'], roleKey: 'consumer' };
    }
    if (pathname === '/native-apps/tunepay') {
      return { logo: ROLE_LOGOS['tunepay'], roleKey: 'tunepay' };
    }
    return null;
  };

  const activeRoleLogo = getRoleLogoForPath(currentPath);

  const isActive = (path) => currentPath === path;

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
    setMobileOpen(false);
  };

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
      if (appsDropdownRef.current && !appsDropdownRef.current.contains(e.target)) {
        setAppsDropdownOpen(false);
      }
      if (aboutDropdownRef.current && !aboutDropdownRef.current.contains(e.target)) {
        setAboutDropdownOpen(false);
      }
      if (servicesDropdownRef.current && !servicesDropdownRef.current.contains(e.target)) {
        setServicesDropdownOpen(false);
      }
      if (libraryDropdownRef.current && !libraryDropdownRef.current.contains(e.target)) {
        setLibraryDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Conditional Menu rendering
  const renderNavLinks = () => {
    if (currentPath === '/native-apps/tunestream') {
      return (
        <>
          <li
            className="dropdown-container"
            ref={servicesDropdownRef}
            onMouseEnter={() => { setAppsDropdownOpen(false); setLibraryDropdownOpen(false); setDropdownOpen(false); setServicesDropdownOpen(true); }}
            onMouseLeave={() => setServicesDropdownOpen(false)}
          >
            <button
              type="button"
              className={`nav-link dropdown-trigger ${location.search.includes('view=listen') || location.search.includes('view=explore') || location.search.includes('view=browse-podcasts') ? 'active' : ''}`}
              onClick={() => {
                setAppsDropdownOpen(false);
                setAboutDropdownOpen(false);
                setLibraryDropdownOpen(false);
                setDropdownOpen(false);
                setServicesDropdownOpen(!servicesDropdownOpen);
              }}
            >
              Discover &amp; Stream
              <RiArrowDownSFill size={14} />
            </button>
            <ul className={`dropdown-menu ${servicesDropdownOpen ? 'open' : ''}`} style={{ minWidth: '240px' }}>
              <li>
                <Link to="/native-apps/tunestream?view=listen" className="dropdown-link" onClick={() => { setServicesDropdownOpen(false); setMobileOpen(false); }}>
                  <RiHeadphoneFill size={16} /> Listen Home &amp; Featured
                </Link>
              </li>
              <li>
                <Link to="/native-apps/tunestream?view=explore&filter=all" className="dropdown-link" onClick={() => { setServicesDropdownOpen(false); setMobileOpen(false); }}>
                  <RiDiscFill size={16} /> Explore Full Catalog
                </Link>
              </li>
              <li>
                <Link to="/native-apps/tunestream?view=explore&filter=dj-mixes" className="dropdown-link" onClick={() => { setServicesDropdownOpen(false); setMobileOpen(false); }}>
                  <RiEqualizerFill size={16} /> Cleared DJ Mixes &amp; DJ EPKs
                </Link>
              </li>
              <li>
                <Link to="/native-apps/tunestream?view=explore&filter=creators" className="dropdown-link" onClick={() => { setServicesDropdownOpen(false); setMobileOpen(false); }}>
                  <RiRadioFill size={16} /> Signed Creators &amp; EPKs
                </Link>
              </li>
              <li>
                <Link to="/native-apps/tunestream?view=explore&filter=singles" className="dropdown-link" onClick={() => { setServicesDropdownOpen(false); setMobileOpen(false); }}>
                  <RiMusicFill size={16} /> Singles, Albums &amp; EPs
                </Link>
              </li>
              <li>
                <Link to="/native-apps/tunestream?view=browse-podcasts" className="dropdown-link" onClick={() => { setServicesDropdownOpen(false); setMobileOpen(false); }}>
                  <RiMicFill size={16} /> Podcasts &amp; Host EPKs
                </Link>
              </li>
              <li>
                <Link to="/stream" className="dropdown-link" onClick={() => { setServicesDropdownOpen(false); setMobileOpen(false); }}>
                  <RiPlayFill size={16} /> Full Hi-Fi Web Player
                </Link>
              </li>
            </ul>
          </li>

          <li
            className="dropdown-container"
            ref={libraryDropdownRef}
            onMouseEnter={() => { setServicesDropdownOpen(false); setAppsDropdownOpen(false); setDropdownOpen(false); setLibraryDropdownOpen(true); }}
            onMouseLeave={() => setLibraryDropdownOpen(false)}
          >
            <button
              type="button"
              className={`nav-link dropdown-trigger ${location.search.includes('view=playlists') || location.search.includes('view=create-playlist') || location.search.includes('view=tours') || location.search.includes('view=tour-capital') ? 'active' : ''}`}
              onClick={() => {
                setAppsDropdownOpen(false);
                setAboutDropdownOpen(false);
                setServicesDropdownOpen(false);
                setDropdownOpen(false);
                setLibraryDropdownOpen(!libraryDropdownOpen);
              }}
            >
              My Suite &amp; Live
              <RiArrowDownSFill size={14} />
            </button>
            <ul className={`dropdown-menu ${libraryDropdownOpen ? 'open' : ''}`} style={{ minWidth: '230px' }}>
              <li>
                <Link to="/native-apps/tunestream?view=playlists" className="dropdown-link" onClick={() => { setLibraryDropdownOpen(false); setMobileOpen(false); }}>
                  <RiMusicFill size={16} /> My Playlists
                </Link>
              </li>
              <li>
                <Link to="/native-apps/tunestream?view=create-playlist" className="dropdown-link" onClick={() => { setLibraryDropdownOpen(false); setMobileOpen(false); }}>
                  <RiFolderAddFill size={16} /> Create Playlist
                </Link>
              </li>
              <li>
                <Link to="/native-apps/tunestream?view=tours" className="dropdown-link" onClick={() => { setLibraryDropdownOpen(false); setMobileOpen(false); }}>
                  <RiTicket2Fill size={16} /> Tours, Concerts &amp; Events
                </Link>
              </li>
              <li>
                <Link to="/native-apps/tunestream?view=tour-capital" className="dropdown-link" onClick={() => { setLibraryDropdownOpen(false); setMobileOpen(false); }}>
                  <RiCoinsFill size={16} /> Tour Venture Capital Vault
                </Link>
              </li>
            </ul>
          </li>

          <li
            className="dropdown-container"
            ref={appsDropdownRef}
            onMouseEnter={() => { setServicesDropdownOpen(false); setLibraryDropdownOpen(false); setDropdownOpen(false); setAppsDropdownOpen(true); }}
            onMouseLeave={() => setAppsDropdownOpen(false)}
          >
            <button
              type="button"
              className={`nav-link dropdown-trigger ${location.search.includes('view=apps') || location.search.includes('view=plans') || location.search.includes('view=free') ? 'active' : ''}`}
              onClick={() => {
                setServicesDropdownOpen(false);
                setLibraryDropdownOpen(false);
                setDropdownOpen(false);
                setAppsDropdownOpen(!appsDropdownOpen);
              }}
            >
              Apps &amp; Plans
              <RiArrowDownSFill size={14} />
            </button>
            <ul className={`dropdown-menu ${appsDropdownOpen ? 'open' : ''}`} style={{ minWidth: '230px' }}>
              <li>
                <Link to="/native-apps/tunestream?view=apps" className="dropdown-link" onClick={() => { setAppsDropdownOpen(false); setMobileOpen(false); }}>
                  <RiSmartphoneFill size={16} /> TuneStream Device Apps
                </Link>
              </li>
              <li>
                <Link to="/native-apps/tunestream?view=plans" className="dropdown-link" onClick={() => { setAppsDropdownOpen(false); setMobileOpen(false); }}>
                  <RiCoinsFill size={16} /> Listener Credit Plans
                </Link>
              </li>
              <li>
                <Link to="/native-apps/tunestream?view=free" className="dropdown-link" onClick={() => { setAppsDropdownOpen(false); setMobileOpen(false); }}>
                  <RiHeadphoneFill size={16} /> Always-Free Listener Tier
                </Link>
              </li>
            </ul>
          </li>

          <li
            className="dropdown-container"
            ref={dropdownRef}
            onMouseEnter={() => { setServicesDropdownOpen(false); setLibraryDropdownOpen(false); setAppsDropdownOpen(false); setDropdownOpen(true); }}
            onMouseLeave={() => setDropdownOpen(false)}
          >
            <button
              type="button"
              className={`nav-link dropdown-trigger ${location.search.includes('view=blog') || location.search.includes('view=forum') || location.search.includes('view=help') || location.search.includes('view=docs') || location.search.includes('view=support') || location.search.includes('view=tickets') ? 'active' : ''}`}
              onClick={() => {
                setAppsDropdownOpen(false);
                setAboutDropdownOpen(false);
                setServicesDropdownOpen(false);
                setLibraryDropdownOpen(false);
                setDropdownOpen(!dropdownOpen);
              }}
            >
              Support &amp; Community
              <RiArrowDownSFill size={14} />
            </button>
            <ul className={`dropdown-menu ${dropdownOpen ? 'open' : ''}`}>
              <li>
                <Link
                  to="/native-apps/tunestream?view=blog"
                  className="dropdown-link"
                  onClick={() => {
                    setDropdownOpen(false);
                    setMobileOpen(false);
                  }}
                >
                  <RiFileList3Line size={16} /> Blog &amp; Forum
                </Link>
              </li>
              <li>
                <Link
                  to="/native-apps/tunestream?view=help"
                  className="dropdown-link"
                  onClick={() => {
                    setDropdownOpen(false);
                    setMobileOpen(false);
                  }}
                >
                  <RiBookOpenFill size={16} /> Help &amp; Documentation
                </Link>
              </li>
              <li>
                <Link
                  to="/native-apps/tunestream?view=support"
                  className="dropdown-link"
                  onClick={() => {
                    setDropdownOpen(false);
                    setMobileOpen(false);
                  }}
                >
                  <RiCustomerService2Fill size={16} /> Support Desk
                </Link>
              </li>
              <li>
                <Link
                  to="/legal"
                  className="dropdown-link"
                  onClick={() => {
                    setDropdownOpen(false);
                    setMobileOpen(false);
                  }}
                >
                  <RiShieldCheckFill size={16} /> Legal &amp; Policies
                </Link>
              </li>
            </ul>
          </li>
        </>
      );
    }
    
    if (currentPath === '/native-apps/creator-companion') {
      return (
        <>
          <li>
            <a href="#companion-features" className="nav-link" onClick={(e) => { e.preventDefault(); scrollToSection('companion-features'); }}>
              Capabilities
            </a>
          </li>
          <li>
            <a href="#live-splits" className="nav-link" onClick={(e) => { e.preventDefault(); scrollToSection('live-splits'); }}>
              Live Splits
            </a>
          </li>
          <li>
            <Link to={sessionUser ? "/dashboard" : "/apps"} className="nav-link" onClick={() => setMobileOpen(false)}>
              Web Console
            </Link>
          </li>
          <li>
            <Link to="/register" className="nav-link" onClick={() => setMobileOpen(false)}>
              Sign Up
            </Link>
          </li>
          <li>
            <a
              href="/"
              className="nav-link"
              style={{ border: '1px solid rgba(255,255,255,0.15)', padding: '6px 12px', borderRadius: '4px', color: '#a78bfa' }}
              onClick={handleBackToTuneMavens}
            >
              Return to TuneMavens
            </a>
          </li>
        </>
      );
    }

    // Default corporate links
    return (
      <>
        <li>
          <Link 
            to="/tools" 
            className={`nav-link ${isActive('/tools') ? 'active' : ''}`}
            onClick={() => setMobileOpen(false)}
          >
            AI Tools
          </Link>
        </li>
        <li className="dropdown-container" ref={appsDropdownRef}>
          <button
            className={`nav-link dropdown-trigger ${isActive('/apps') || isActive('/native-apps') ? 'active' : ''}`}
            onClick={() => { setDropdownOpen(false); setAboutDropdownOpen(false); setServicesDropdownOpen(false); setAppsDropdownOpen(!appsDropdownOpen); }}
            data-testid="nav-apps-dropdown-trigger"
          >
            Apps
            <RiArrowDownSFill size={14} />
          </button>
          <ul className={`dropdown-menu ${appsDropdownOpen ? 'open' : ''}`}>
            <li>
              <Link
                to="/apps"
                className="dropdown-link"
                onClick={() => { setAppsDropdownOpen(false); setMobileOpen(false); }}
                data-testid="nav-apps-dashboard-link"
              >
                <RiStackFill size={16} /> Dashboard Apps
              </Link>
            </li>
            <li>
              <Link
                to="/native-apps"
                className="dropdown-link"
                onClick={() => { setAppsDropdownOpen(false); setMobileOpen(false); }}
                data-testid="nav-apps-native-link"
              >
                <RiSmartphoneFill size={16} /> Native Apps
              </Link>
            </li>
          </ul>
        </li>
        <li className="dropdown-container" ref={servicesDropdownRef}>
          <button
            className={`nav-link dropdown-trigger ${isActive('/publishing') || isActive('/tours') || isActive('/concerts') || isActive('/events') || isActive('/distribution') || isActive('/sync-placement') || isActive('/tour-capital') ? 'active' : ''}`}
            onClick={() => { setDropdownOpen(false); setAboutDropdownOpen(false); setAppsDropdownOpen(false); setServicesDropdownOpen(!servicesDropdownOpen); }}
            data-testid="nav-services-dropdown-trigger"
          >
            Services
            <RiArrowDownSFill size={14} />
          </button>
          <ul className={`dropdown-menu ${servicesDropdownOpen ? 'open' : ''}`}>
            <li>
              <Link
                to="/publishing"
                className="dropdown-link"
                onClick={() => { setServicesDropdownOpen(false); setMobileOpen(false); }}
              >
                <RiBookOpenFill size={16} /> Publishing
              </Link>
            </li>
            <li>
              <Link
                to="/tours"
                className="dropdown-link"
                onClick={() => { setServicesDropdownOpen(false); setMobileOpen(false); }}
              >
                <RiCalendarEventFill size={16} /> Tours &amp; Masterclasses
              </Link>
            </li>
            <li>
              <Link
                to="/concerts"
                className="dropdown-link"
                onClick={() => { setServicesDropdownOpen(false); setMobileOpen(false); }}
                data-testid="nav-service-concerts"
              >
                <RiTicket2Fill size={16} /> Live Concerts &amp; Events
              </Link>
            </li>
            <li>
              <Link
                to="/tour-capital"
                className="dropdown-link"
                onClick={() => { setServicesDropdownOpen(false); setMobileOpen(false); }}
                data-testid="nav-service-tour-capital"
              >
                <RiFundsBoxFill size={16} /> Tour Venture Capital Vault
              </Link>
            </li>
            <li>
              <Link
                to="/distribution"
                className="dropdown-link"
                onClick={() => { setServicesDropdownOpen(false); setMobileOpen(false); }}
              >
                <RiVolumeUpFill size={16} /> Distribution
              </Link>
            </li>
            <li>
              <Link
                to="/sync-placement"
                className="dropdown-link"
                onClick={() => { setServicesDropdownOpen(false); setMobileOpen(false); }}
              >
                <RiVolumeUpFill size={16} /> Sync Placement
              </Link>
            </li>
          </ul>
        </li>
        <li>
          <Link 
            to="/pricing" 
            className={`nav-link ${isActive('/pricing') ? 'active' : ''}`}
            onClick={() => setMobileOpen(false)}
          >
            Pricing
          </Link>
        </li>
        <li className="dropdown-container" ref={aboutDropdownRef}>
          <button 
            className={`nav-link dropdown-trigger ${isActive('/about') || isActive('/for') || isActive('/careers') ? 'active' : ''}`} 
            onClick={() => { setDropdownOpen(false); setAppsDropdownOpen(false); setServicesDropdownOpen(false); setAboutDropdownOpen(!aboutDropdownOpen); }}
          >
            About
            <RiArrowDownSFill size={14} />
          </button>
          <ul className={`dropdown-menu ${aboutDropdownOpen ? 'open' : ''}`}>
            <li>
              <Link to="/about" className="dropdown-link" onClick={() => { setAboutDropdownOpen(false); setMobileOpen(false); }}>
                About Us
              </Link>
            </li>
            <li>
              <Link to="/for" className="dropdown-link" onClick={() => { setAboutDropdownOpen(false); setMobileOpen(false); }}>
                Perfect For
              </Link>
            </li>
            <li>
              <Link to="/careers" className="dropdown-link" data-testid="nav-careers-link" onClick={() => { setAboutDropdownOpen(false); setMobileOpen(false); }}>
                Careers
              </Link>
            </li>
          </ul>
        </li>
        <li className="dropdown-container" ref={dropdownRef}>
          <button 
            className={`nav-link dropdown-trigger ${isActive('/community/support') || isActive('/help') || isActive('/community/blog') || currentPath.startsWith('/community/blog') || currentPath.startsWith('/blog') ? 'active' : ''}`} 
            onClick={() => { setAppsDropdownOpen(false); setAboutDropdownOpen(false); setServicesDropdownOpen(false); setDropdownOpen(!dropdownOpen); }}
          >
            Support & Community
            <RiArrowDownSFill size={14} />
          </button>
          <ul className={`dropdown-menu ${dropdownOpen ? 'open' : ''}`}>
            <li>
              <Link 
                to="/community" 
                className={`dropdown-link ${isActive('/community') || currentPath.startsWith('/community/wall-of-fame') ? 'active' : ''}`} 
                onClick={() => { setDropdownOpen(false); setMobileOpen(false); }}
              >
                <RiTrophyLine size={16} /> Wall of Fame &amp; Community
              </Link>
            </li>
            <li>
              <Link 
                to="/community/blog" 
                className={`dropdown-link ${isActive('/community/blog') || isActive('/blog') || currentPath.startsWith('/community/blog') || currentPath.startsWith('/blog') ? 'active' : ''}`} 
                onClick={() => { setDropdownOpen(false); setMobileOpen(false); }}
              >
                <RiFileList3Line size={16} /> Blog &amp; Forum
              </Link>
            </li>
            <li>
              <Link to="/help" className="dropdown-link" onClick={() => { setDropdownOpen(false); setMobileOpen(false); }}>
                <RiBookOpenFill size={16} /> Help &amp; Documentation
              </Link>
            </li>
            <li>
              <Link to="/community/support" className="dropdown-link" onClick={() => { setDropdownOpen(false); setMobileOpen(false); }}>
                <RiCustomerService2Fill size={16} /> Support Desk
              </Link>
            </li>
            <li>
              <Link 
                to="/affiliates" 
                className={`dropdown-link ${isActive('/affiliates') ? 'active' : ''}`} 
                onClick={() => { setDropdownOpen(false); setMobileOpen(false); }}
              >
                <RiUserSharedFill size={16} /> Affiliate Programme
              </Link>
            </li>
            <li>
              <Link 
                to="/legal" 
                className={`dropdown-link ${isActive('/legal') || isActive('/privacy') || isActive('/terms') || isActive('/cookies') || isActive('/refund') ? 'active' : ''}`} 
                onClick={() => { setDropdownOpen(false); setMobileOpen(false); }}
              >
                <RiShieldCheckFill size={16} /> Legal &amp; Policies
              </Link>
            </li>
          </ul>
        </li>
      </>
    );
  };

  return (
    <nav className="navbar">
      <div className="nav-inner-container">
        {activeRoleLogo ? (
          <div className="nav-logo-container-role" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1px', padding: '6px 0' }}>
            <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'flex-end', lineHeight: 1 }}>
              <img 
                src={activeRoleLogo.logo} 
                alt={`${activeRoleLogo.roleKey} Logo`} 
                className="logo-image-role logo-image"
                style={{ display: 'block' }}
              />
              <BetaBadge fontSize="9px" letterSpacing="1px" marginTop="-3px" />
            </div>
            <a
              href="/"
              onClick={handleBackToTuneMavens}
              style={{ fontSize: '12px', color: '#fff', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px', whiteSpace: 'nowrap', textAlign: 'center', marginTop: '-12px' }}
              data-testid="navbar-back-to-tunemavens"
            >
              {"<< a tunemavens utility"}
            </a>
          </div>
        ) : (
          <Link to="/" className="nav-logo-container" onClick={() => setMobileOpen(false)}>
            <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'flex-end', lineHeight: 1 }}>
              <img 
                src={scrolled ? "/tunemavens-logo-teal.png" : "/tunemavens-logo-white.png"} 
                alt="TuneMavens Logo" 
                className="logo-image" 
              />
              <BetaBadge fontSize="10px" letterSpacing="1.2px" marginTop="-3px" />
            </div>
          </Link>
        )}

        {/* Mobile Menu Button */}
        <button className="mobile-toggle" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <RiCloseFill size={24} /> : <RiMenuFill size={24} />}
        </button>

        {/* Links */}
        <ul className={`nav-links ${mobileOpen ? 'mobile-open' : ''}`}>
          {renderNavLinks()}
          
          {/* Mobile Region Switcher & CTAs inside scroll flow */}
          {mobileOpen && (
            <li style={{ padding: '8px 0', width: '100%' }}>
              <div style={{ marginBottom: '16px' }}>
                <RegionSwitcher />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', width: '100%', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '16px' }}>
                {sessionUser ? (
                  <Link to={sessionUser?.role === 'consumer' ? "/dashboard?tab=home" : "/dashboard"} className="btn-primary" style={{ width: '100%', textAlign: 'center', display: 'block' }} onClick={() => setMobileOpen(false)}>Dashboard</Link>
                ) : (
                  <>
                    <button type="button" className="btn-secondary" style={{ width: '100%', textAlign: 'center', display: 'block' }} onClick={handleSignInClick}>Log In</button>
                    <button type="button" className="btn-primary" style={{ width: '100%', textAlign: 'center', display: 'block' }} onClick={handleAuthRegisterClick}>Start Free</button>
                  </>
                )}
              </div>
            </li>
          )}
        </ul>

        {/* Desktop Region Switcher & CTAs */}
        <div className="nav-desktop-actions-box">
          <div className="desktop-switcher">
            <RegionSwitcher />
          </div>
          <div className="nav-ctas">
            {sessionUser ? (
              <Link to={sessionUser?.role === 'consumer' ? "/dashboard?tab=home" : "/dashboard"}  className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <RiCpuFill size={14} /> Dashboard
              </Link>
            ) : (
              <>
                <button type="button" className="btn-secondary" onClick={handleSignInClick}>Log In</button>
                <button type="button" className="btn-primary" onClick={handleAuthRegisterClick}>Start Free</button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
