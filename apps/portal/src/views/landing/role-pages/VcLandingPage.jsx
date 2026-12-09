import React, { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import OneScreenPersonaPage from './OneScreenPersonaPage.jsx'
import bgImage from '../../../assets/images/vc_hero_1.png'
import { getApiBase } from '../../../lib/api.js'

export default function VcLandingPage({ switcher }) {
  const location = useLocation()
  const [showInquiry, setShowInquiry] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [organization, setOrganization] = useState('')
  const [ticketSize, setTicketSize] = useState('$10k - $50k')

  useEffect(() => {
    if (location.hash === '#inquiry') {
      setShowInquiry(true)
    }
  }, [location.hash])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!fullName.trim() || !email.trim() || submitting) return
    setSubmitting(true)
    setErrorMsg('')
    try {
      const base = getApiBase()
      const res = await fetch(`${base}/api/crm/investor-inquiry`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: fullName.trim(),
          email: email.trim(),
          organization: organization.trim(),
          ticket_size: ticketSize,
        }),
      })
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        throw new Error(errData.detail || 'Could not submit invite request.')
      }
      setSubmitted(true)
    } catch (err) {
      setErrorMsg(err.message || 'Could not submit invite request. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <OneScreenPersonaPage
      switcher={switcher}
      roleKey="vc"
      roleLabel="Investors"
      bgImage={bgImage}
      headline="Fund tours and artist projects."
      subheadline="Back verified live tours, releases, and creator projects with automated recoupment from ticket, streaming, and sync revenue."
      accent="#10b981"
      benefits={[
        {
          title: 'Verified creator performance',
          desc: 'Review listener growth, ticket history, and revenue projections before committing.',
        },
        {
          title: 'Automatic payouts and recoupment',
          desc: 'Repayments are routed automatically from incoming tour, streaming, and licensing revenue.',
        },
        {
          title: 'Direct project oversight',
          desc: 'Track milestones, budgets, and recoupment progress from one investor console.',
        },
      ]}
      steps={[
        {
          title: 'Request an invite',
          desc: 'Share your name, email, and fund or syndicate details below.',
        },
        {
          title: 'Review open projects',
          desc: 'Once approved, browse vetted tour and release financing opportunities.',
        },
        {
          title: 'Fund and track returns',
          desc: 'Back projects and monitor automated repayments in real time.',
        },
      ]}
      priceLine="Invite-only access · Platform fee 3.0% on funded projects (0 credits to apply)"
      ctaLabel="Request an invite"
      onCtaClick={() => setShowInquiry(true)}
    >
      {showInquiry && (
        <section
          id="inquiry"
          data-testid="vc-inquiry-form"
          style={{
            marginTop: '24px',
            background: 'rgba(13, 18, 36, 0.95)',
            border: '1px solid rgba(16, 185, 129, 0.35)',
            borderRadius: '4px',
            padding: '24px',
          }}
        >
          {submitted ? (
            <div>
              <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', color: '#10b981' }}>
                Invite request received
              </h3>
              <p style={{ margin: 0, fontSize: '14px', color: '#94a3b8' }}>
                Thanks, {fullName}. Our team will review your request and follow up at {email}.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0, fontSize: '18px', color: '#ffffff' }}>Request an investor invite</h3>
                <button
                  type="button"
                  onClick={() => setShowInquiry(false)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#94a3b8',
                    cursor: 'pointer',
                    fontSize: '13px',
                  }}
                >
                  Close
                </button>
              </div>
              {errorMsg && (
                <div style={{ fontSize: '13px', color: '#fca5a5', background: 'rgba(239, 68, 68, 0.12)', padding: '8px 12px', borderRadius: '4px', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
                  {errorMsg}
                </div>
              )}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
                <input
                  type="text"
                  required
                  placeholder="Full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  style={{
                    padding: '10px 12px',
                    borderRadius: '4px',
                    border: '1px solid rgba(255,255,255,0.14)',
                    background: 'rgba(255,255,255,0.04)',
                    color: '#fff',
                    fontSize: '14px',
                  }}
                />
                <input
                  type="email"
                  required
                  placeholder="Work email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{
                    padding: '10px 12px',
                    borderRadius: '4px',
                    border: '1px solid rgba(255,255,255,0.14)',
                    background: 'rgba(255,255,255,0.04)',
                    color: '#fff',
                    fontSize: '14px',
                  }}
                />
                <input
                  type="text"
                  placeholder="Fund or organization"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  style={{
                    padding: '10px 12px',
                    borderRadius: '4px',
                    border: '1px solid rgba(255,255,255,0.14)',
                    background: 'rgba(255,255,255,0.04)',
                    color: '#fff',
                    fontSize: '14px',
                  }}
                />
                <select
                  value={ticketSize}
                  onChange={(e) => setTicketSize(e.target.value)}
                  style={{
                    padding: '10px 12px',
                    borderRadius: '4px',
                    border: '1px solid rgba(255,255,255,0.14)',
                    background: '#0d1224',
                    color: '#fff',
                    fontSize: '14px',
                  }}
                >
                  <option value="$10k - $50k">$10k – $50k</option>
                  <option value="$50k - $250k">$50k – $250k</option>
                  <option value="$250k+">$250k+</option>
                </select>
              </div>
              <button
                type="submit"
                disabled={submitting}
                data-testid="vc-inquiry-submit"
                style={{
                  alignSelf: 'flex-start',
                  padding: '10px 20px',
                  borderRadius: '4px',
                  background: '#10b981',
                  color: '#060813',
                  fontWeight: 700,
                  fontSize: '14px',
                  border: 'none',
                  cursor: submitting ? 'wait' : 'pointer',
                  opacity: submitting ? 0.7 : 1,
                }}
              >
                {submitting ? 'Submitting...' : 'Submit request'}
              </button>
            </form>
          )}
        </section>
      )}
    </OneScreenPersonaPage>
  )
}
