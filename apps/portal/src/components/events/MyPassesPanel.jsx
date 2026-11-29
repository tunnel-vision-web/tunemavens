import React, { useState, useEffect, useCallback } from 'react';
import {
  RiTicket2Fill,
  RiQrCodeFill,
  RiCalendarEventFill,
  RiMapPin2Fill,
  RiCheckDoubleFill,
  RiCloseCircleLine,
  RiRefreshLine,
  RiLockFill,
} from 'react-icons/ri';
import { tokenStore } from '../../lib/api.js';
import { AUTHORITATIVE_EVENTS } from '../../data/authoritativeEvents.js';

export default function MyPassesPanel({ sessionUser, permissions, liveEvents = AUTHORITATIVE_EVENTS, onRefreshDb, onNotify, onNavigateTab }) {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [cancellingId, setCancellingId] = useState(null);

  const loadPasses = useCallback(async () => {
    setLoading(true);
    try {
      const headers = { 'Content-Type': 'application/json' };
      const tok = tokenStore?.get?.();
      if (tok) headers['Authorization'] = `Bearer ${tok}`;

      if (tok) {
        const res = await fetch('/api/ticketing/my-tickets', { headers, credentials: 'include' });
        if (res.ok) {
          const data = await res.json();
          const list = Array.isArray(data) ? data : (data.tickets || []);
          setTickets(list);
          setLoading(false);
          return;
        }
      }
      // Fallback: check localStorage saved passes
      const saved = localStorage.getItem('tunemavens_my_event_passes');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setTickets(parsed);
      }
    } catch (_) {
      // Keep graceful empty state
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPasses();
  }, [loadPasses]);

  const handleCancelPass = async (pass) => {
    const eventId = pass.event_id;
    const isRsvp = pass.pass_type === 'free_rsvp' || pass.payment_mode === 'free_rsvp';
    setCancellingId(pass.id || pass.booking_id || eventId);
    try {
      const headers = { 'Content-Type': 'application/json' };
      const tok = tokenStore?.get?.();
      if (tok) headers['Authorization'] = `Bearer ${tok}`;

      const endpoint = isRsvp
        ? `/api/events/${encodeURIComponent(eventId)}/rsvp/cancel`
        : `/api/events/${encodeURIComponent(eventId)}/tickets/cancel`;

      const res = await fetch(endpoint, {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({
          booking_id: pass.booking_id || pass.id,
          email: pass.email || sessionUser?.email || '',
        }),
      });
      if (res.ok) {
        onNotify?.('Pass cancelled. Next FIFO waitlist guest has been notified.', 'success');
        onRefreshDb?.();
        loadPasses();
      } else {
        const err = await res.json().catch(() => ({}));
        onNotify?.(err.detail || 'Could not cancel pass.', 'alert');
      }
    } catch (_) {
      onNotify?.('Network error while cancelling pass.', 'alert');
    } finally {
      setCancellingId(null);
    }
  };

  if (!permissions?.canViewMyPasses) {
    return (
      <div className="events-panel" data-testid="my-passes-locked">
        <div className="events-panel-header">
          <h2 className="events-panel-title">
            <RiLockFill style={{ color: '#f59e0b' }} /> Sign In Required for Personal Passes
          </h2>
        </div>
        <p style={{ color: '#94a3b8', fontSize: '14px', lineHeight: 1.6, marginBottom: '16px' }}>
          Sign in to your TuneMavens account to view your QR entry passes, Free-RSVP confirmations, and waitlist positions across all devices.
        </p>
        <button className="events-btn-primary" onClick={() => onNavigateTab?.('discover')}>
          <RiCalendarEventFill /> Browse Live Events
        </button>
      </div>
    );
  }

  return (
    <div data-testid="my-passes-panel">
      <div className="events-panel">
        <div className="events-panel-header">
          <h2 className="events-panel-title">
            <RiTicket2Fill style={{ color: '#22d3ee' }} /> My Tickets & Free-RSVP Passes
          </h2>
          <button className="events-btn-secondary" onClick={loadPasses} disabled={loading}>
            <RiRefreshLine /> {loading ? 'Refreshing...' : 'Refresh Passes'}
          </button>
        </div>

        {tickets.length === 0 ? (
          <div className="events-card" style={{ textAlign: 'center', padding: '36px 20px' }}>
            <RiQrCodeFill style={{ fontSize: '36px', color: '#22d3ee', marginBottom: '10px' }} />
            <h3 style={{ margin: '0 0 8px', fontSize: '17px', color: '#f8fafc' }}>No Active Passes Yet</h3>
            <p style={{ margin: '0 0 18px', fontSize: '13.5px', color: '#94a3b8' }}>
              Book a concert ticket via TunePay / M-Pesa / Card or confirm a Free-RSVP spot to generate your QR entry pass.
            </p>
            <button className="events-btn-primary" onClick={() => onNavigateTab?.('discover')}>
              <RiCalendarEventFill /> Explore Events
            </button>
          </div>
        ) : (
          <div className="events-grid-2">
            {tickets.map((pass, idx) => {
              const evt = (liveEvents || AUTHORITATIVE_EVENTS).find(e => e.id === pass.event_id);
              const passKey = pass.id || pass.booking_id || idx;
              const checkedIn = pass.checked_in || pass.status === 'checked_in';
              return (
                <div key={passKey} className="events-card" data-testid={`pass-card-${passKey}`}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px', marginBottom: '10px' }}>
                    <div>
                      <span className="events-nav-badge" style={{ marginBottom: '6px', display: 'inline-block' }}>
                        {pass.tier_name || (pass.payment_mode === 'free_rsvp' ? 'FREE RSVP PASS' : 'CONFIRMED PASS')}
                      </span>
                      <h3 style={{ margin: '4px 0', fontSize: '16px', color: '#f8fafc' }}>
                        {pass.event_title || evt?.title || pass.event_id}
                      </h3>
                    </div>
                    <span style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      padding: '4px 8px',
                      borderRadius: '3px',
                      background: checkedIn ? 'rgba(16,185,129,0.16)' : 'rgba(34,211,238,0.14)',
                      color: checkedIn ? '#10b981' : '#22d3ee',
                      border: `1px solid ${checkedIn ? 'rgba(16,185,129,0.4)' : 'rgba(34,211,238,0.35)'}`,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}>
                      <RiCheckDoubleFill /> {checkedIn ? 'CHECKED IN' : 'ACTIVE QR'}
                    </span>
                  </div>

                  <div style={{ fontSize: '13px', color: '#94a3b8', display: 'flex', flexDirection: 'column', gap: '5px', marginBottom: '14px' }}>
                    <span><RiCalendarEventFill style={{ color: '#22d3ee', marginRight: '6px' }} />{evt?.date_display || pass.date_display || 'Upcoming Date'}</span>
                    <span><RiMapPin2Fill style={{ color: '#22d3ee', marginRight: '6px' }} />{evt ? `${evt.venue}, ${evt.city}` : (pass.venue || 'TuneMavens Live Stage')}</span>
                    <span><RiQrCodeFill style={{ color: '#22d3ee', marginRight: '6px' }} />Pass Code: <code style={{ color: '#f8fafc' }}>{pass.qr_code || pass.ticket_code || pass.id || 'TM-PASS'}</code></span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '12px' }}>
                    <span style={{ fontSize: '12px', color: '#94a3b8' }}>
                      Qty: <strong style={{ color: '#f8fafc' }}>{pass.quantity || 1}</strong>
                    </span>
                    <button
                      className="events-btn-danger"
                      disabled={cancellingId === passKey}
                      onClick={() => handleCancelPass(pass)}
                    >
                      <RiCloseCircleLine /> {cancellingId === passKey ? 'Cancelling...' : 'Cancel Pass'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
