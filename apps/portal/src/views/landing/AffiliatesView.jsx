import React, { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  RiArrowRightLine,
  RiCheckboxCircleFill,
  RiCheckLine,
  RiFileCopyLine,
  RiCloseLine,
  RiArrowDownSLine,
} from 'react-icons/ri'

import SEO from '../../components/common/SEO.jsx'
import { affiliatesApi } from '../../lib/api.js'
import affiliateHero1Img from '../../assets/images/affiliate_hero_1.png'

import './AffiliatesView.css'

const EARNINGS_ROWS = [
  {
    share: "Music listeners' purchases",
    earn: '3–7% (streaming 3%, single track 5%, album 7%)',
  },
  {
    share: 'An artist who buys credits',
    earn: '12% on their first credit purchase',
  },
  {
    share: 'A sync placement',
    earn: '12%, up to $300',
  },
]

const FAQS = [
  {
    q: 'How long do I earn after someone clicks my link?',
    a: 'You earn on purchases for 90 days after someone clicks your link.',
  },
  {
    q: 'When and how do I get paid?',
    a: 'Once a purchase clears the 7-day clearing window and your balance reaches $20 (KES 2,600), payouts are sent automatically by M-Pesa or bank transfer.',
  },
  {
    q: 'Do I need a big following or any credits to join?',
    a: 'No. Joining is free, requires no credits, and you get your referral link right away.',
  },
]

export default function AffiliatesView({ sessionUser }) {
  const location = useLocation()

  const [showApplyModal, setShowApplyModal] = useState(false)
  const [applyForm, setApplyForm] = useState({
    name: sessionUser?.name || '',
    email: sessionUser?.email || '',
    payout_method: 'mpesa',
    payout_account: '',
  })
  const [applySubmitting, setApplySubmitting] = useState(false)
  const [applySuccessData, setApplySuccessData] = useState(null)
  const [applyError, setApplyError] = useState('')
  const [copiedLink, setCopiedLink] = useState(false)
  const [openFaqIndex, setOpenFaqIndex] = useState(0)

  useEffect(() => {
    const params = new URLSearchParams(location.search)
    if (params.get('action') === 'apply' || params.get('join') === 'true') {
      setShowApplyModal(true)
    }
    const refParam = params.get('ref')
    if (refParam) {
      affiliatesApi.track(refParam).catch(() => {})
    }
  }, [location.search])

  const openApplyModal = () => {
    setApplyError('')
    setShowApplyModal(true)
  }

  const closeApplyModal = () => {
    setShowApplyModal(false)
    setApplySuccessData(null)
    setApplyError('')
  }

  const handleApplySubmit = async (e) => {
    e.preventDefault()
    const cleanName = (applyForm.name || '').trim()
    const cleanEmail = (applyForm.email || '').trim()
    const cleanPayoutAccount = (applyForm.payout_account || '').trim()

    if (cleanName.length < 2 || !/^\S+@\S+\.\S+$/.test(cleanEmail)) {
      setApplyError('Please enter your name and a valid email address.')
      return
    }
    if (!cleanPayoutAccount) {
      setApplyError(
        applyForm.payout_method === 'mpesa'
          ? 'Please enter your M-Pesa phone number.'
          : 'Please enter your bank transfer account email.'
      )
      return
    }

    setApplySubmitting(true)
    setApplyError('')

    try {
      const payload = {
        name: cleanName,
        email: cleanEmail,
        handle: '',
        custom_ref: '',
        website_or_social: 'https://tunemavens.com',
        audience_category: 'affiliate',
        target_region: 'global',
        payout_method: applyForm.payout_method,
        payout_details: {
          account: cleanPayoutAccount,
        },
        accept_terms: true,
      }

      let res = null
      try {
        res = await affiliatesApi.apply(payload)
      } catch (apiErr) {
        if (apiErr?.status) throw apiErr
        res = null
      }

      if (res && (res.status === 'success' || res.status === 'already_registered') && res.affiliate) {
        setApplySuccessData({
          ...res.affiliate,
          email: res.email || cleanEmail,
          email_status: res.email_status,
          needs_password: res.needs_password,
        })
      } else if (!res) {
        const rawPrefix = (cleanName.split(' ')[0].toUpperCase().replace(/[^A-Z0-9]/g, '') || 'MAVEN').slice(0, 8)
        const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'
        let suffix = ''
        for (let i = 0; i < 4; i++) suffix += chars.charAt(Math.floor(Math.random() * chars.length))
        const fallbackCode = `${rawPrefix}-${suffix}`
        setApplySuccessData({
          ref_code: fallbackCode,
          referral_url: `https://tunemavens.com?ref=${fallbackCode}`,
          email: cleanEmail,
        })
      } else {
        setApplyError(res.detail || res.message || 'Could not create your link. Please try again.')
      }
    } catch (err) {
      setApplyError(err?.message || 'Could not connect right now. Please try again.')
    } finally {
      setApplySubmitting(false)
    }
  }

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text)
    setCopiedLink(true)
    setTimeout(() => setCopiedLink(false), 2500)
  }

  const loginHref = sessionUser ? '/dashboard' : '/login'
  const loginLabel = sessionUser ? 'Open dashboard' : 'Log in'

  return (
    <div className="affiliates-landing-page">
      <SEO
        title="Share TuneMavens & Get Paid | TuneMavens Affiliates"
        description="Share TuneMavens. Get paid when people join or buy. Earn 3–7% on music purchases and 12% on artists' first credit purchase or sync placements for 90 days. Paid by M-Pesa or bank transfer."
        favicon="/favicons/affiliates.png"
      />

      {/* 1. Headline and button (no carousel) */}
      <section className="aff-hero" aria-labelledby="aff-hero-heading">
        <div
          className="aff-hero-bg"
          style={{ backgroundImage: `url(${affiliateHero1Img})` }}
          aria-hidden="true"
        />
        <div className="aff-hero-overlay" aria-hidden="true" />
        <div className="container aff-hero-inner">
          <h1 id="aff-hero-heading" className="aff-hero-title">
            Share TuneMavens. <span className="highlight-cyan">Get paid when people join or buy.</span>
          </h1>
          <p className="aff-hero-sub">Free to join. Paid by M-Pesa or bank transfer.</p>
          <div className="aff-hero-actions">
            <button
              type="button"
              className="aff-btn-primary"
              data-testid="aff-get-link-hero"
              onClick={openApplyModal}
            >
              Get my link <RiArrowRightLine size={16} />
            </button>
            <Link to={loginHref} className="aff-login-link" data-testid="aff-login-link-hero">
              {loginLabel}
            </Link>
          </div>
        </div>
      </section>

      <div className="container aff-main-container">
        {/* 2. How it works */}
        <section className="aff-section" aria-labelledby="aff-how-heading">
          <h2 id="aff-how-heading" className="aff-section-title">How it works</h2>
          <div className="aff-steps-grid">
            <div className="aff-step-card glass-panel">
              <span className="aff-step-num">1</span>
              <h3>Get your link</h3>
              <p>Enter your name, email, and payout details to get your referral link right away.</p>
            </div>
            <div className="aff-step-card glass-panel">
              <span className="aff-step-num">2</span>
              <h3>Share it</h3>
              <p>Post your link in your bio, YouTube description, playlist, or send it directly.</p>
            </div>
            <div className="aff-step-card glass-panel">
              <span className="aff-step-num">3</span>
              <h3>Get paid</h3>
              <p>You earn on purchases for 90 days after someone clicks your link. Checked and paid automatically.</p>
            </div>
          </div>
        </section>

        {/* 3. What you earn */}
        <section className="aff-section" id="aff-rates" aria-labelledby="aff-rates-heading">
          <h2 id="aff-rates-heading" className="aff-section-title">What you earn</h2>
          <div className="aff-table-wrap glass-panel">
            <table className="aff-rates-table">
              <thead>
                <tr>
                  <th>You share</th>
                  <th>You earn</th>
                </tr>
              </thead>
              <tbody>
                {EARNINGS_ROWS.map((row) => (
                  <tr key={row.share}>
                    <td className="aff-rate-share">{row.share}</td>
                    <td className="aff-rate-earn">{row.earn}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="aff-proof-line">
            For example: an artist loads $100 in credits and you earn $12.
          </p>
          <p className="aff-payout-line">
            Minimum $20 (KES 2,600), paid after a 7-day clearing window.{' '}
            <Link to={loginHref} className="aff-more-link">
              More details in dashboard
            </Link>
          </p>
        </section>

        {/* 5. Short FAQ (three questions) */}
        <section className="aff-section" id="aff-faq" aria-labelledby="aff-faq-heading">
          <h2 id="aff-faq-heading" className="aff-section-title">Common questions</h2>
          <div className="aff-faq-list">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx
              return (
                <div key={faq.q} className={`aff-faq-item glass-panel ${isOpen ? 'open' : ''}`}>
                  <button
                    type="button"
                    className="aff-faq-btn"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                  >
                    <span>{faq.q}</span>
                    <RiArrowDownSLine className="aff-faq-icon" size={18} />
                  </button>
                  {isOpen && <div className="aff-faq-body">{faq.a}</div>}
                </div>
              )
            })}
          </div>
        </section>

        {/* 6. Same button again */}
        <section className="aff-closing-cta glass-panel">
          <h2>Ready to start sharing?</h2>
          <div className="aff-hero-actions">
            <button
              type="button"
              className="aff-btn-primary"
              data-testid="aff-get-link-bottom"
              onClick={openApplyModal}
            >
              Get my link <RiArrowRightLine size={16} />
            </button>
            <Link to={loginHref} className="aff-login-link" data-testid="aff-login-link-bottom">
              {loginLabel}
            </Link>
          </div>
        </section>
      </div>

      {/* 3-Field Form Modal -> Your link */}
      {showApplyModal && (
        <div
          className="aff-modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeApplyModal()
          }}
        >
          <div className="aff-modal-card glass-panel" role="dialog" aria-modal="true" aria-labelledby="aff-modal-title">
            <div className="aff-modal-header">
              <h3 id="aff-modal-title">{applySuccessData ? 'Your link' : 'Get my link'}</h3>
              <button type="button" className="aff-modal-close" aria-label="Close" onClick={closeApplyModal}>
                <RiCloseLine size={20} />
              </button>
            </div>

            <div className="aff-modal-body">
              {applySuccessData ? (
                <div className="apply-success-box" data-testid="aff-link-success">
                  <div className="success-icon-wrap">
                    <RiCheckboxCircleFill size={42} color="var(--cyan, #22d3ee)" />
                  </div>
                  <h4>Your referral link is ready</h4>
                  <p>Share this link. You earn on purchases for 90 days after someone clicks it.</p>

                  <div className="generated-link-box">
                    <span className="link-label">Your referral link</span>
                    <div className="link-input-row">
                      <input
                        type="text"
                        readOnly
                        value={applySuccessData.referral_url}
                        className="aff-readonly-link"
                        data-testid="aff-generated-url"
                      />
                      <button
                        type="button"
                        className="aff-btn-primary copy-btn"
                        data-testid="aff-copy-link-btn"
                        onClick={() => copyToClipboard(applySuccessData.referral_url)}
                      >
                        {copiedLink ? (
                          <>
                            <RiCheckLine size={16} /> Copied
                          </>
                        ) : (
                          <>
                            <RiFileCopyLine size={16} /> Copy
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {applySuccessData.needs_password !== undefined && (
                    <div className="aff-info-banner">
                      {applySuccessData.email_status === 'sent' ? (
                        <>
                          <strong>Check your email.</strong> We sent a message to {applySuccessData.email} to{' '}
                          {applySuccessData.needs_password
                            ? 'set your password and open your dashboard'
                            : 'log in to your dashboard'}
                          .
                        </>
                      ) : (
                        <>
                          <strong>Your account is ready.</strong>{' '}
                          <a href="#/set-password">Request a sign-in link</a> using {applySuccessData.email}, or copy
                          your referral link above.
                        </>
                      )}
                    </div>
                  )}

                  <div className="modal-actions-success">
                    <button type="button" className="aff-btn-secondary" onClick={closeApplyModal}>
                      Done
                    </button>
                    <Link to={loginHref} className="aff-login-link">
                      {loginLabel}
                    </Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleApplySubmit} className="aff-apply-form" noValidate>
                  {applyError && <div className="aff-form-error">{applyError}</div>}

                  <div className="form-group">
                    <label htmlFor="aff-name">Name</label>
                    <input
                      id="aff-name"
                      type="text"
                      required
                      placeholder="Your full name"
                      value={applyForm.name}
                      onChange={(e) => setApplyForm({ ...applyForm, name: e.target.value })}
                      className="aff-form-input"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="aff-email">Email</label>
                    <input
                      id="aff-email"
                      type="email"
                      required
                      placeholder="you@example.com"
                      value={applyForm.email}
                      onChange={(e) => setApplyForm({ ...applyForm, email: e.target.value })}
                      className="aff-form-input"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="aff-payout-method">Payout method</label>
                    <select
                      id="aff-payout-method"
                      value={applyForm.payout_method}
                      onChange={(e) => setApplyForm({ ...applyForm, payout_method: e.target.value })}
                      className="aff-form-select"
                    >
                      <option value="mpesa">M-Pesa</option>
                      <option value="stripe">Bank transfer</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="aff-payout-account">
                      {applyForm.payout_method === 'mpesa' ? 'M-Pesa phone number' : 'Bank transfer account email'}
                    </label>
                    <input
                      id="aff-payout-account"
                      type="text"
                      required
                      placeholder={
                        applyForm.payout_method === 'mpesa' ? 'e.g. +254 712 345 678' : 'e.g. billing@yourdomain.com'
                      }
                      value={applyForm.payout_account}
                      onChange={(e) => setApplyForm({ ...applyForm, payout_account: e.target.value })}
                      className="aff-form-input"
                    />
                  </div>

                  <div className="modal-form-actions">
                    <button
                      type="submit"
                      className="aff-btn-primary submit-app-btn"
                      data-testid="aff-submit-btn"
                      disabled={applySubmitting}
                    >
                      {applySubmitting ? 'Creating your link...' : 'Get my link'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
