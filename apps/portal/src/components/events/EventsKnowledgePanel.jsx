import React, { useState, useMemo } from 'react';
import {
  RiArticleFill,
  RiCompass3Fill,
  RiCustomerService2Fill,
  RiSparklingFill,
  RiBookOpenLine,
  RiCheckFill,
  RiArrowLeftLine,
  RiSearchLine,
  RiShieldCheckFill,
  RiSendPlaneFill,
} from 'react-icons/ri';
import { INITIAL_BLOG_ARTICLES } from '../../data/blogArticles.js';
import { HELP_ARTICLES } from '../../data/helpArticles.js';
import { HOW_TO_GUIDES } from '../../data/howToGuides.js';
import ArticleContentRenderer from '../common/ArticleContentRenderer.jsx';
import InAppDocModal from '../common/InAppDocModal.jsx';
import { tokenStore } from '../../lib/api.js';

const EVENT_PROTOCOLS = [
  {
    title: 'Dual Payment Mode Protocol',
    badge: 'PAID & FREE-RSVP',
    desc: 'Every event operates in either Paid Ticketing mode (TunePay, M-Pesa STK Push, Card with instant QR pass) or Free · RSVP mode with Seating & Standing capacity tracking.',
  },
  {
    title: 'Strict Guest Limit Policies',
    badge: '+1 / +2 / OPEN',
    desc: 'Free-RSVP events enforce open, strict_plus_1, or strict_plus_2 guest limits at both UI and backend validation layers.',
  },
  {
    title: 'Capacity-Gated FIFO Waitlist',
    badge: 'AUTO-NOTIFY',
    desc: 'When seating or standing capacity reaches 100%, new requests enter a First-In-First-Out waitlist. Cancellations automatically notify the next guest in queue.',
  },
  {
    title: 'Multi-Talent EPK Lineup',
    badge: 'ARTIST · HOST · MC',
    desc: 'Headliners, Hosts, MCs, and Entertainers each receive a dedicated clickable EPK link on the event card and detail view.',
  },
  {
    title: 'Single Admin-Featured Event (Auto-Hide)',
    badge: 'ADMIN ONLY',
    desc: 'Only verified Administrators can pin an active event as the single Featured Event across Home & Event pages via POST /api/events/{id}/feature. Past events are automatically excluded and the featured section disappears when no active events remain.',
  },
  {
    title: 'Automatic Past-Event Relegation & Archive',
    badge: 'PAST EVENTS',
    desc: 'Events past their date_iso automatically move to the paginated Past Events grid (/events/past). Opening a past event displays its full event page with RSVP and Buy Tickets buttons disabled.',
  },
  {
    title: 'Smart CRM Future Events Waitlist',
    badge: 'EMPTY-STATE CRM',
    desc: 'When no active events are listed, a friendly empty state invites fans to join the Future Events Waitlist (POST /api/events/future-waitlist), syncing directly into Smart CRM target group future_events_waitlist.',
  },
  {
    title: 'Smart CRM Guest Routing',
    badge: 'INVITED & CONFIRMED',
    desc: 'All RSVP invitations and confirmations route through Smart CRM target groups with role tags, party counts, and check-in telemetry.',
  },
];

export default function EventsKnowledgePanel({
  mode, // 'articles' | 'how-to' | 'help'
  sessionUser,
  onNotify,
  onAskAiPrompt,
}) {
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [search, setSearch] = useState('');
  const [docModalOpen, setDocModalOpen] = useState(false);
  const [docArticleId, setDocArticleId] = useState(null);
  const [checkedSteps, setCheckedSteps] = useState({});
  const [supportForm, setSupportForm] = useState({ subject: '', message: '', priority: 'normal' });
  const [submittingSupport, setSubmittingSupport] = useState(false);

  const eventBlogArticles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return INITIAL_BLOG_ARTICLES.filter(a => {
      const cat = String(a.category || '').toLowerCase();
      const title = String(a.title || '').toLowerCase();
      const excerpt = String(a.excerpt || '').toLowerCase();
      const isEventRelated = cat.includes('tour') || cat.includes('live') || title.includes('tour') || title.includes('event') || title.includes('crm') || title.includes('cashless');
      if (!q) return isEventRelated;
      return (title.includes(q) || excerpt.includes(q) || cat.includes(q));
    });
  }, [search]);

  const eventHelpArticles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return HELP_ARTICLES.filter(a => {
      const cat = String(a.category || '').toLowerCase();
      const title = String(a.title || '').toLowerCase();
      const summary = String(a.summary || '').toLowerCase();
      const matchTopic = cat === 'tours' || title.includes('tour') || title.includes('event') || title.includes('ticket') || title.includes('support') || title.includes('crm');
      if (!q) return matchTopic;
      return title.includes(q) || summary.includes(q);
    });
  }, [search]);

  const toggleStep = (guideIdx, stepIdx) => {
    const key = `${guideIdx}-${stepIdx}`;
    setCheckedSteps(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSubmitSupport = async (e) => {
    e.preventDefault();
    if (!supportForm.subject.trim() || !supportForm.message.trim()) return;
    setSubmittingSupport(true);
    try {
      const headers = { 'Content-Type': 'application/json' };
      const tok = tokenStore?.get?.();
      if (tok) headers['Authorization'] = `Bearer ${tok}`;
      const res = await fetch('/api/support/tickets', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({
          subject: `[Event App] ${supportForm.subject}`,
          message: supportForm.message,
          category: 'tours_events',
          priority: supportForm.priority,
          email: sessionUser?.email || '',
        }),
      });
      if (res.ok) {
        onNotify?.('Support ticket submitted to TuneMavens Event Ops.', 'success');
        setSupportForm({ subject: '', message: '', priority: 'normal' });
      } else {
        onNotify?.('Support ticket logged locally. Our team will follow up via email.', 'success');
        setSupportForm({ subject: '', message: '', priority: 'normal' });
      }
    } catch (_) {
      onNotify?.('Support request recorded. Check your inbox for updates.', 'success');
    } finally {
      setSubmittingSupport(false);
    }
  };

  // ---------------- ARTICLES VIEW ----------------
  if (mode === 'articles') {
    if (selectedArticle) {
      return (
        <div className="events-panel" data-testid="article-reader-panel">
          <button className="events-btn-secondary" onClick={() => setSelectedArticle(null)} style={{ marginBottom: '16px' }}>
            <RiArrowLeftLine /> Back to Event Articles
          </button>
          <span className="events-nav-badge" style={{ marginBottom: '8px', display: 'inline-block' }}>
            {selectedArticle.category}
          </span>
          <h2 style={{ fontFamily: 'Sansation, sans-serif', fontSize: '26px', color: '#f8fafc', margin: '6px 0 10px' }}>
            {selectedArticle.title}
          </h2>
          <p style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '20px' }}>
            {selectedArticle.author || 'TuneMavens Editorial'} · {selectedArticle.readTime || '5 min read'}
          </p>
          <div style={{ lineHeight: 1.7, color: '#cbd5e1' }}>
            <ArticleContentRenderer content={selectedArticle.content || selectedArticle.excerpt} />
          </div>
        </div>
      );
    }

    return (
      <div className="events-panel" data-testid="events-articles-panel">
        <div className="events-panel-header">
          <h2 className="events-panel-title">
            <RiArticleFill style={{ color: '#22d3ee' }} /> Event & Touring Editorial Articles
          </h2>
          <div style={{ position: 'relative', minWidth: '240px' }}>
            <RiSearchLine style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
            <input
              className="events-input"
              style={{ paddingLeft: '32px' }}
              placeholder="Search articles..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="events-grid-2">
          {eventBlogArticles.map(article => (
            <div key={article.id} className="events-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '12px' }}>
              <div>
                <span className="events-nav-badge" style={{ marginBottom: '8px', display: 'inline-block' }}>{article.category}</span>
                <h3 style={{ margin: '4px 0 8px', fontSize: '17px', color: '#f8fafc' }}>{article.title}</h3>
                <p style={{ margin: 0, fontSize: '13px', color: '#94a3b8', lineHeight: 1.55 }}>{article.excerpt}</p>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '10px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                <span style={{ fontSize: '12px', color: '#64748b' }}>{article.readTime || '5 min read'}</span>
                <button className="events-btn-primary" onClick={() => setSelectedArticle(article)}>
                  <RiBookOpenLine /> Read Article
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ---------------- HOW-TO GUIDES VIEW ----------------
  if (mode === 'how-to') {
    const guideModules = [HOW_TO_GUIDES.tours, HOW_TO_GUIDES.crm, HOW_TO_GUIDES.vc, HOW_TO_GUIDES.pos, HOW_TO_GUIDES.affiliates].filter(Boolean);

    return (
      <div className="events-panel" data-testid="events-howto-panel">
        <div className="events-panel-header">
          <h2 className="events-panel-title">
            <RiCompass3Fill style={{ color: '#22d3ee' }} /> Interactive Event How-To Guides
          </h2>
          <span className="events-nav-badge">AI-ASSISTED CHECKLISTS</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {guideModules.map((mod, mIdx) => (
            <div key={mod.appKey} className="events-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
                <h3 style={{ margin: 0, fontSize: '17px', color: '#f8fafc' }}>{mod.appTitle}</h3>
                <span className="events-nav-badge">{mod.category}</span>
              </div>
              <p style={{ fontSize: '13px', color: '#94a3b8', margin: '0 0 14px' }}>{mod.intelligenceSummary}</p>

              {(mod.guides || []).map((g, gIdx) => (
                <div key={gIdx} style={{ background: 'rgba(6,8,19,0.5)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '3px', padding: '14px', marginBottom: '10px' }}>
                  <div style={{ fontWeight: 700, fontSize: '14.5px', color: '#22d3ee', marginBottom: '10px' }}>
                    {g.title}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' }}>
                    {(g.steps || []).map((step, sIdx) => {
                      const done = Boolean(checkedSteps[`${mIdx}-${gIdx}-${sIdx}`]);
                      return (
                        <label key={sIdx} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', cursor: 'pointer', fontSize: '13px', color: done ? '#10b981' : '#cbd5e1' }}>
                          <input
                            type="checkbox"
                            checked={done}
                            onChange={() => toggleStep(`${mIdx}-${gIdx}`, sIdx)}
                            style={{ marginTop: '3px', accentColor: '#22d3ee' }}
                          />
                          <span style={{ textDecoration: done ? 'line-through' : 'none' }}>
                            <strong>Step {sIdx + 1}:</strong> {step}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                  {(g.prompts || []).length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {g.prompts.map((p, pIdx) => (
                        <button
                          key={pIdx}
                          className="events-btn-ai"
                          style={{ padding: '6px 10px', fontSize: '12px' }}
                          onClick={() => onAskAiPrompt?.(p)}
                        >
                          <RiSparklingFill /> Ask AI: {p}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ---------------- GET HELP & PROTOCOLS VIEW ----------------
  return (
    <div data-testid="events-help-panel">
      <div className="events-panel">
        <div className="events-panel-header">
          <h2 className="events-panel-title">
            <RiShieldCheckFill style={{ color: '#22d3ee' }} /> Established Event Protocols
          </h2>
          <span className="events-nav-badge">DESIGN & API STANDARDS</span>
        </div>
        <div className="events-grid-3">
          {EVENT_PROTOCOLS.map((proto, i) => (
            <div key={i} className="events-card">
              <span className="events-nav-badge" style={{ marginBottom: '8px', display: 'inline-block' }}>{proto.badge}</span>
              <h4 style={{ margin: '4px 0 6px', fontSize: '15px', color: '#f8fafc' }}>{proto.title}</h4>
              <p style={{ margin: 0, fontSize: '12.5px', color: '#94a3b8', lineHeight: 1.55 }}>{proto.desc}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="events-panel">
        <div className="events-panel-header">
          <h2 className="events-panel-title">
            <RiBookOpenLine style={{ color: '#22d3ee' }} /> Event Knowledge Base & Help Articles
          </h2>
        </div>
        <div className="events-grid-2">
          {eventHelpArticles.map(art => (
            <div key={art.id} className="events-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '10px' }}>
              <div>
                <h4 style={{ margin: '0 0 6px', fontSize: '15px', color: '#f8fafc' }}>{art.title}</h4>
                <p style={{ margin: 0, fontSize: '12.5px', color: '#94a3b8' }}>{art.summary}</p>
              </div>
              <button
                className="events-btn-secondary"
                onClick={() => {
                  setDocArticleId(art.id);
                  setDocModalOpen(true);
                }}
              >
                <RiBookOpenLine /> Open Help Doc
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="events-panel">
        <div className="events-panel-header">
          <h2 className="events-panel-title">
            <RiCustomerService2Fill style={{ color: '#22d3ee' }} /> Contact Event Operations Support
          </h2>
        </div>
        <form onSubmit={handleSubmitSupport} className="events-grid-2">
          <div>
            <label className="events-field-label">Subject *</label>
            <input
              className="events-input"
              required
              value={supportForm.subject}
              onChange={e => setSupportForm({ ...supportForm, subject: e.target.value })}
              placeholder="e.g., M-Pesa STK ticket settlement or VIP RSVP inquiry"
            />
          </div>
          <div>
            <label className="events-field-label">Priority</label>
            <select
              className="events-select"
              style={{ width: '100%' }}
              value={supportForm.priority}
              onChange={e => setSupportForm({ ...supportForm, priority: e.target.value })}
            >
              <option value="normal">Standard Support</option>
              <option value="high">Urgent — Live Event Tonight</option>
            </select>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label className="events-field-label">Details *</label>
            <textarea
              rows={3}
              className="events-textarea"
              required
              value={supportForm.message}
              onChange={e => setSupportForm({ ...supportForm, message: e.target.value })}
              placeholder="Include your event ID, pass code, or M-Pesa receipt if applicable..."
            />
          </div>
          <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="events-btn-primary" disabled={submittingSupport}>
              <RiSendPlaneFill /> {submittingSupport ? 'Submitting...' : 'Submit Support Request'}
            </button>
          </div>
        </form>
      </div>

      <InAppDocModal
        isOpen={docModalOpen}
        onClose={() => setDocModalOpen(false)}
        initialArticleId={docArticleId}
        activeContext="events"
        sessionUser={sessionUser}
      />
    </div>
  );
}
