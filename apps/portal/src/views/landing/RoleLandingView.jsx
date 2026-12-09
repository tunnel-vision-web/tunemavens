import React from 'react'
import { useParams, useLocation, Link, Navigate } from 'react-router-dom'

import CreatorLandingPage from './role-pages/CreatorLandingPage.jsx'
import LabelLandingPage from './role-pages/LabelLandingPage.jsx'
import DjLandingPage from './role-pages/DjLandingPage.jsx'
import SupervisorLandingPage from './role-pages/SupervisorLandingPage.jsx'
import ConsumerLandingPage from './role-pages/ConsumerLandingPage.jsx'
import MediaHouseLandingPage from './role-pages/MediaHouseLandingPage.jsx'
import CorporateLandingPage from './role-pages/CorporateLandingPage.jsx'
import VcLandingPage from './role-pages/VcLandingPage.jsx'
import PodcasterLandingPage from './role-pages/PodcasterLandingPage.jsx'

import { CANONICAL_ROLES } from '../../data/landingPageRegistry.js'

function PersonaSwitcherToolbar({ activeRole, search, isScrolled }) {
  return (
    <nav
      className="role-switcher-bar"
      aria-label="Audience persona switcher"
      data-testid="role-switcher-toolbar"
      style={{
        position: 'sticky',
        top: isScrolled ? '70px' : '80px',
        zIndex: 99,
        background: 'rgba(6, 8, 19, 0.96)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        padding: '10px 0',
        fontSize: '12px',
        transition: 'top 0.25s ease',
      }}
    >
      <div
        className="container"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          overflowX: 'auto',
          whiteSpace: 'nowrap',
          scrollbarWidth: 'none',
        }}
      >
        <span style={{ color: 'var(--mu, #94a3b8)', fontWeight: 600, marginRight: '4px', fontSize: '12px' }}>
          I am a…
        </span>
        {CANONICAL_ROLES.map((r) => {
          const isActive = activeRole === r.key;
          return (
            <Link
              key={r.key}
              to={`${r.href}${search || ''}`}
              data-testid={`role-switch-${r.key}`}
              style={{
                padding: '6px 12px',
                borderRadius: 'var(--r, 4px)',
                textDecoration: 'none',
                fontWeight: isActive ? 700 : 500,
                color: isActive ? '#060813' : '#e6edf3',
                background: isActive ? (r.color || 'var(--cyan, #22d3ee)') : 'rgba(255, 255, 255, 0.05)',
                border: isActive ? `1px solid ${r.color || 'var(--cyan, #22d3ee)'}` : '1px solid rgba(255, 255, 255, 0.12)',
                transition: 'all 0.15s ease',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                cursor: 'pointer'
              }}
            >
              <span>{r.label}</span>
            </Link>
          );
        })}
        <Link
          to={`/for${search || ''}`}
          style={{
            marginLeft: 'auto',
            padding: '5px 12px',
            borderRadius: 'var(--r, 4px)',
            color: 'var(--cyan, #22d3ee)',
            border: '1px solid rgba(34, 211, 238, 0.25)',
            background: 'rgba(34, 211, 238, 0.06)',
            textDecoration: 'none',
            fontWeight: 600,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            transition: 'all 0.15s ease'
          }}
        >
          All roles →
        </Link>
      </div>
    </nav>
  );
}

export default function RoleLandingView() {
  const { role } = useParams();
  const location = useLocation();
  const normalized = (role || '').toLowerCase().trim();
  const [isScrolled, setIsScrolled] = React.useState(false);

  React.useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Normalize aliases to canonical role keys
  let canonicalKey = normalized;
  if (['artist', 'producer'].includes(normalized)) canonicalKey = 'creator';
  if (['podcast', 'podcasts', 'podcaster', 'podcasting'].includes(normalized)) canonicalKey = 'podcaster';

  if (['exec', 'manager'].includes(normalized)) canonicalKey = 'label';
  if (['booking-agent', 'booking'].includes(normalized)) canonicalKey = 'dj';
  if (['studio'].includes(normalized)) canonicalKey = 'supervisor';
  if (['listener', 'listeners'].includes(normalized)) canonicalKey = 'consumer';
  if (['media_house', 'media', 'broadcaster'].includes(normalized)) canonicalKey = 'media-house';
  if (['brand', 'brands'].includes(normalized)) canonicalKey = 'corporate';
  if (['vc', 'investor', 'venture', 'syndicate'].includes(normalized)) canonicalKey = 'vc';
  if (['affiliate', 'affiliates', 'partner', 'ambassador'].includes(normalized)) return <Navigate to={`/affiliates${location.search || ''}`} replace />;

  const switcher = (
    <PersonaSwitcherToolbar
      activeRole={canonicalKey}
      search={location.search}
      isScrolled={isScrolled}
    />
  );

  const renderContent = () => {
    switch (canonicalKey) {
      case 'creator':
        return <CreatorLandingPage switcher={switcher} />;

      case 'podcaster':
        return <PodcasterLandingPage switcher={switcher} />;

      case 'label':
        return <LabelLandingPage switcher={switcher} />;

      case 'dj':
        return <DjLandingPage switcher={switcher} />;

      case 'supervisor':
        return <SupervisorLandingPage switcher={switcher} />;

      case 'consumer':
        return <ConsumerLandingPage switcher={switcher} />;

      case 'media-house':
        return <MediaHouseLandingPage switcher={switcher} />;

      case 'corporate':
        return <CorporateLandingPage switcher={switcher} />;

      case 'vc':
        return <VcLandingPage switcher={switcher} />;

      default:
        return (
          <div className="landing-section landing-section-alt" data-testid="role-landing-not-found" style={{ minHeight: '80vh', display: 'flex', alignItems: 'center' }}>
            <div className="container" style={{ textAlign: 'center', padding: '80px 24px' }}>
              <span className="landing-section-eyebrow" style={{ color: 'var(--cyan)', fontFamily: "'Space Grotesk', sans-serif", fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>
                Role Not Found
              </span>
              <h1 className="landing-section-title" style={{ fontFamily: "'Sansation', sans-serif", fontSize: '32px', marginTop: 12, color: '#fff' }}>
                We don't have a dedicated page for "{role}".
              </h1>
              <p className="landing-lede" style={{ margin: '16px auto 32px', color: 'var(--mu)', fontSize: '16px', lineHeight: 1.6, maxWidth: '560px' }}>
                Explore our 9 roles to find the tools built for you.
              </p>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                <Link to={`/for${location.search}`} className="btn btn-primary" style={{ padding: '10px 24px', background: 'var(--cyan)', color: '#060813', borderRadius: 'var(--r, 4px)', textDecoration: 'none', fontWeight: 700 }}>
                  Browse All Roles
                </Link>
                <Link to={`/${location.search}`} className="btn btn-secondary" style={{ padding: '10px 24px', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', borderRadius: 'var(--r, 4px)', textDecoration: 'none', fontWeight: 600 }}>
                  Back to Home
                </Link>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="role-landing-container">
      {renderContent()}
    </div>
  );
}
