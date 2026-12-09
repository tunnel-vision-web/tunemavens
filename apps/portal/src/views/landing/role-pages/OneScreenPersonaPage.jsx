import React from 'react'
import { Link } from 'react-router-dom'
import { RiArrowRightLine, RiCheckFill } from 'react-icons/ri'
import PageHeader from '../../../components/common/PageHeader.jsx'
import SEO from '../../../components/common/SEO.jsx'
import perfectForHeaderImg from '../../../assets/images/perfect_for_header.png'
import perfectForHeaderWesternImg from '../../../assets/images/perfect_for_header_western.png'

/**
 * Shared one-screen persona landing page layout adhering strictly to docs/DESIGN_STANDARDS.md:
 * - PageHeader hero banner (+40% luminance boost, breadcrumb)
 * - Sticky persona switcher ("I am a…")
 * - Strict .container (max-width: 1240px, padding: 0 24px)
 * - Glassmorphism cards with 4px border-radius (--r)
 * - Sansation headings, Outfit body/buttons, Space Grotesk eyebrows
 */
export default function OneScreenPersonaPage({
  switcher,
  roleKey,
  seoTitle,
  seoDescription,
  roleLabel,
  headline,
  subheadline,
  bgImage,
  bgImageWestern,
  accent = '#22d3ee',
  benefits = [],
  steps = [],
  priceLine,
  ctaLabel,
  ctaTo,
  onCtaClick,
  children,
}) {
  const renderCta = (testId) => {
    const style = {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
      padding: '11px 22px',
      borderRadius: 'var(--r, 4px)',
      background: accent,
      color: '#060813',
      fontFamily: "'Outfit', sans-serif",
      fontWeight: 700,
      fontSize: '14px',
      textDecoration: 'none',
      border: 'none',
      cursor: 'pointer',
    }

    if (onCtaClick) {
      return (
        <button type="button" onClick={onCtaClick} data-testid={testId} className="btn" style={style}>
          <span>{ctaLabel}</span>
          <RiArrowRightLine size={16} />
        </button>
      )
    }

    return (
      <Link to={ctaTo} data-testid={testId} className="btn" style={style}>
        <span>{ctaLabel}</span>
        <RiArrowRightLine size={16} />
      </Link>
    )
  }

  return (
    <div style={{ minHeight: '85vh', background: 'var(--bg, #060813)', color: 'var(--tx, #f8fafc)' }}>
      <SEO title={seoTitle || `${roleLabel} — TuneMavens`} description={seoDescription || subheadline || headline} />
      <PageHeader
        title={headline}
        subtitle={subheadline}
        badge={roleLabel}
        bgImage={bgImage || perfectForHeaderImg}
        bgImageWestern={bgImageWestern || perfectForHeaderWesternImg}
        breadcrumb={roleLabel}
      />
      {switcher}

      <main className="container" style={{ paddingTop: '36px', paddingBottom: '80px' }} data-testid={`persona-page-${roleKey}`}>
        {/* Top CTA bar */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '16px', marginBottom: '32px' }}>
          {renderCta(`persona-cta-top-${roleKey}`)}
          <Link
            to="/for"
            style={{
              fontSize: '14px',
              color: 'var(--mu, #94a3b8)',
              textDecoration: 'underline',
              textUnderlineOffset: '3px',
            }}
          >
            Back to all roles
          </Link>
        </div>

        {/* Three benefits */}
        <section style={{ marginBottom: '28px' }}>
          <h2
            style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: '11px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: 'var(--mu, #94a3b8)',
              margin: '0 0 12px 0',
            }}
          >
            What you get
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
            {benefits.slice(0, 3).map((b, idx) => (
              <div
                key={idx}
                className="glass-panel"
                style={{
                  borderRadius: 'var(--r, 4px)',
                  padding: '20px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', marginBottom: '8px' }}>
                  <RiCheckFill size={17} style={{ color: accent, flexShrink: 0, marginTop: '2px' }} />
                  <h3 style={{ fontFamily: "'Outfit', sans-serif", margin: 0, fontSize: '16px', fontWeight: 700, color: '#ffffff' }}>
                    {b.title}
                  </h3>
                </div>
                <p style={{ margin: 0, fontSize: '14px', color: 'var(--mu, #94a3b8)', lineHeight: 1.5 }}>{b.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Three "how it works" steps */}
        <section style={{ marginBottom: '28px' }}>
          <h2
            style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: '11px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: 'var(--mu, #94a3b8)',
              margin: '0 0 12px 0',
            }}
          >
            How it works
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
            {steps.slice(0, 3).map((s, idx) => (
              <div
                key={idx}
                className="glass-panel"
                style={{
                  borderRadius: 'var(--r, 4px)',
                  padding: '20px',
                }}
              >
                <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: '11px', fontWeight: 700, color: accent, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' }}>
                  Step {idx + 1}
                </div>
                <h3 style={{ fontFamily: "'Outfit', sans-serif", margin: '0 0 6px 0', fontSize: '16px', fontWeight: 700, color: '#ffffff' }}>
                  {s.title}
                </h3>
                <p style={{ margin: 0, fontSize: '14px', color: 'var(--mu, #94a3b8)', lineHeight: 1.5 }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* One price line in credits + repeated CTA */}
        <section
          className="glass-panel"
          style={{
            border: `1px solid ${accent}40`,
            borderRadius: 'var(--r, 4px)',
            padding: '22px 24px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
          }}
        >
          <div>
            <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: accent, marginBottom: '4px' }}>
              Pricing
            </div>
            <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: '15px', fontWeight: 600, color: '#ffffff' }}>{priceLine}</div>
          </div>
          {renderCta(`persona-cta-bottom-${roleKey}`)}
        </section>

        {children}
      </main>
    </div>
  )
}
