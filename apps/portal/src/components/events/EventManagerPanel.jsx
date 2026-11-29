import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  RiAddCircleFill,
  RiGroupFill,
  RiQrCodeFill,
  RiFundsBoxFill,
  RiLockFill,
  RiSendPlaneFill,
  RiCheckDoubleFill,
  RiShieldCheckFill,
  RiShareForwardFill,
  RiTicket2Fill,
  RiUserAddFill,
  RiTimeLine,
} from 'react-icons/ri';
import { tokenStore } from '../../lib/api.js';
import { AUTHORITATIVE_EVENTS } from '../../data/authoritativeEvents.js';

export default function EventManagerPanel({
  mode, // 'create-event' | 'guest-lists' | 'door-scanner' | 'tour-capital'
  sessionUser,
  persona,
  permissions,
  liveEvents = AUTHORITATIVE_EVENTS,
  liveTracks = [],
  liveAssets = [],
  onRefreshDb,
  onNotify,
  onNavigateTab,
  onOpenCrm,
}) {
  // ---------------- CREATE EVENT STATE ----------------
  const [form, setForm] = useState({
    title: '',
    artist: sessionUser?.name || '',
    hosts: 'TuneMavens Live',
    mc: '',
    entertainers: '',
    venue: '',
    city: 'Nairobi',
    country: 'Kenya',
    genre: 'Afro-Fusion / Live',
    date_display: 'Dec 12, 2026 · Doors 19:00 EAT',
    date_iso: '2026-12-12',
    time: '19:30 EAT',
    payment_mode: 'free_rsvp',
    seating_capacity: 120,
    standing_capacity: 200,
    guest_limit_policy: 'strict_plus_1',
    ticket_price_usd: 25,
    description: '',
  });
  const [creating, setCreating] = useState(false);

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    if (!permissions.canCreateEvent) return;
    setCreating(true);
    try {
      const headers = { 'Content-Type': 'application/json' };
      const tok = tokenStore?.get?.();
      if (tok) headers['Authorization'] = `Bearer ${tok}`;

      const payload = {
        title: form.title,
        artist: form.artist || sessionUser?.name || 'TuneMavens Creator',
        hosts: form.hosts,
        mc: form.mc,
        entertainers: form.entertainers,
        venue: form.venue,
        city: form.city,
        country: form.country,
        genre: form.genre,
        date_display: form.date_display,
        date_iso: form.date_iso,
        time: form.time,
        payment_mode: form.payment_mode,
        rsvp_enabled: form.payment_mode === 'free_rsvp',
        seating_capacity: Number(form.seating_capacity) || 0,
        standing_capacity: Number(form.standing_capacity) || 0,
        capacity: (Number(form.seating_capacity) || 0) + (Number(form.standing_capacity) || 0),
        guest_limit_policy: form.guest_limit_policy,
        description: form.description || 'Live TuneMavens ecosystem event.',
        tiers: form.payment_mode === 'paid'
          ? [{ tier_id: 'ga', name: 'General Admission', price_usd: Number(form.ticket_price_usd) || 25, available: Number(form.seating_capacity) + Number(form.standing_capacity), perks: ['Main stage entry', 'Instant QR pass'] }]
          : [],
      };

      const res = await fetch('/api/events', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        onNotify?.('Event published to MongoDB with Smart CRM routing & capacity guardrails.', 'success');
        onRefreshDb?.();
        onNavigateTab?.('discover');
      } else {
        const err = await res.json().catch(() => ({}));
        onNotify?.(err.detail || 'Could not create event. Verify required fields.', 'alert');
      }
    } catch (_) {
      onNotify?.('Network error while creating event.', 'alert');
    } finally {
      setCreating(false);
    }
  };

  // ---------------- GUEST LISTS & WAITLIST STATE ----------------
  const eventDirectory = (liveEvents && liveEvents.length > 0) ? liveEvents : AUTHORITATIVE_EVENTS;
  const [selectedEventId, setSelectedEventId] = useState(eventDirectory[1]?.id || eventDirectory[0]?.id || '');
  const [guestData, setGuestData] = useState({ invited: [], confirmed: [], waitlist: [] });
  const [loadingGuests, setLoadingGuests] = useState(false);
  const [inviteForm, setInviteForm] = useState({ name: '', email: '', role_tag: 'VIP Guest', plus_ones: 1 });
  const [sendingInvite, setSendingInvite] = useState(false);

  // Smart CRM Target Groups Bridge State
  const [targetGroups, setTargetGroups] = useState([]);
  const [selectedGroupId, setSelectedGroupId] = useState('');
  const [loadingGroups, setLoadingGroups] = useState(false);
  const [syncingGroupToEvent, setSyncingGroupToEvent] = useState(false);
  const [savingListToCrm, setSavingListToCrm] = useState(false);
  const [showNewGroupForm, setShowNewGroupForm] = useState(false);
  const [newGroupForm, setNewGroupForm] = useState({ name: '', description: '', contactsText: '' });
  const [creatingGroup, setCreatingGroup] = useState(false);

  const loadTargetGroups = useCallback(async () => {
    setLoadingGroups(true);
    try {
      const headers = { 'Content-Type': 'application/json' };
      const tok = tokenStore?.get?.();
      if (tok) headers['Authorization'] = `Bearer ${tok}`;
      const res = await fetch('/api/crm/target-groups', { headers, credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        const groups = Array.isArray(data?.groups) ? data.groups : [];
        setTargetGroups(groups);
        if (groups.length > 0 && !selectedGroupId) {
          setSelectedGroupId(groups[0].id || groups[0]._id || '');
        }
      }
    } catch (_) {
      // ignore
    } finally {
      setLoadingGroups(false);
    }
  }, [selectedGroupId]);

  const loadGuestList = useCallback(async (evtId) => {
    if (!evtId || !permissions.canManageGuestList) return;
    setLoadingGuests(true);
    try {
      const headers = { 'Content-Type': 'application/json' };
      const tok = tokenStore?.get?.();
      if (tok) headers['Authorization'] = `Bearer ${tok}`;

      const [glRes, wlRes] = await Promise.all([
        fetch(`/api/events/${encodeURIComponent(evtId)}/guest-list`, { headers, credentials: 'include' }),
        fetch(`/api/events/${encodeURIComponent(evtId)}/waitlist`, { headers, credentials: 'include' }),
      ]);
      const gl = glRes.ok ? await glRes.json() : {};
      const wl = wlRes.ok ? await wlRes.json() : {};
      setGuestData({
        invited: gl.invited_guests || gl.invited || [],
        confirmed: gl.confirmed_guests || gl.confirmed || [],
        waitlist: wl.waitlist || wl.entries || [],
      });
    } catch (_) {
      // ignore
    } finally {
      setLoadingGuests(false);
    }
  }, [permissions.canManageGuestList]);

  useEffect(() => {
    if (mode === 'guest-lists') {
      loadGuestList(selectedEventId);
      loadTargetGroups();
    }
  }, [mode, selectedEventId, loadGuestList, loadTargetGroups]);

  const selectedTargetGroup = targetGroups.find(g => (g.id || g._id) === selectedGroupId) || null;

  const handleInviteTargetGroup = async () => {
    if (!selectedEventId || !selectedTargetGroup) return;
    const entries = Array.isArray(selectedTargetGroup.entries) ? selectedTargetGroup.entries : [];
    if (entries.length === 0) {
      onNotify?.(`Target Group "${selectedTargetGroup.name}" has no contacts to invite.`, 'alert');
      return;
    }
    setSyncingGroupToEvent(true);
    try {
      const headers = { 'Content-Type': 'application/json' };
      const tok = tokenStore?.get?.();
      if (tok) headers['Authorization'] = `Bearer ${tok}`;

      const existingEmails = new Set([
        ...guestData.invited.map(g => (g.email || '').toLowerCase()),
        ...guestData.confirmed.map(g => (g.email || '').toLowerCase()),
      ]);
      const toInvite = entries.filter(e => e.email && !existingEmails.has(e.email.toLowerCase()));
      if (toInvite.length === 0) {
        onNotify?.(`All ${entries.length} contacts from "${selectedTargetGroup.name}" are already on this guest list.`, 'success');
        setSyncingGroupToEvent(false);
        return;
      }

      let invitedCount = 0;
      for (const entry of toInvite.slice(0, 50)) {
        const res = await fetch(`/api/events/${encodeURIComponent(selectedEventId)}/invitations`, {
          method: 'POST',
          headers,
          credentials: 'include',
          body: JSON.stringify({
            name: entry.name || entry.email.split('@')[0],
            email: entry.email,
            role_tag: `CRM: ${selectedTargetGroup.name}`,
            plus_ones: 1,
          }),
        });
        if (res.ok) invitedCount += 1;
      }
      onNotify?.(`Invited ${invitedCount} contact(s) from Smart CRM Target Group "${selectedTargetGroup.name}".`, 'success');
      loadGuestList(selectedEventId);
    } catch (_) {
      onNotify?.('Failed to sync Smart CRM Target Group to guest list.', 'alert');
    } finally {
      setSyncingGroupToEvent(false);
    }
  };

  const handleCreateNewTargetGroup = async (e) => {
    e.preventDefault();
    const cleanName = newGroupForm.name.trim();
    if (!cleanName) {
      onNotify?.('Please enter a Target Group name.', 'alert');
      return;
    }
    const entries = [];
    const seen = new Set();
    const lines = (newGroupForm.contactsText || '').split(/[\n,;]+/).map(s => s.trim()).filter(Boolean);
    for (const line of lines) {
      const angleMatch = line.match(/^(.*?)\s*<([^>\s]+@[^>\s]+)>$/);
      const rawEmail = angleMatch ? angleMatch[2].trim().toLowerCase() : (line.includes('@') ? line.trim().toLowerCase() : '');
      if (!rawEmail || seen.has(rawEmail)) continue;
      seen.add(rawEmail);
      const rawName = angleMatch && angleMatch[1].trim() ? angleMatch[1].trim() : rawEmail.split('@')[0];
      entries.push({ name: rawName, email: rawEmail });
    }
    setCreatingGroup(true);
    try {
      const headers = { 'Content-Type': 'application/json' };
      const tok = tokenStore?.get?.();
      if (tok) headers['Authorization'] = `Bearer ${tok}`;
      const res = await fetch('/api/crm/target-groups', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({
          name: cleanName,
          description: newGroupForm.description.trim() || 'Created from TuneEvents Guest List',
          entries,
        }),
      });
      if (res.ok) {
        const created = await res.json();
        const createdId = created.id || created._id || '';
        setTargetGroups(prev => [created, ...prev]);
        if (createdId) setSelectedGroupId(createdId);
        setShowNewGroupForm(false);
        setNewGroupForm({ name: '', description: '', contactsText: '' });
        onNotify?.(`Smart CRM Target Group "${cleanName}" created (${entries.length} contacts).`, 'success');
      } else {
        const err = await res.json().catch(() => ({}));
        onNotify?.(err.detail || 'Could not create Target Group.', 'alert');
      }
    } catch (_) {
      onNotify?.('Network error creating Target Group.', 'alert');
    } finally {
      setCreatingGroup(false);
    }
  };

  const handleSaveGuestListToCrm = async () => {
    const activeEvent = eventDirectory.find(ev => ev.id === selectedEventId);
    const combined = [...guestData.confirmed, ...guestData.invited];
    const seen = new Set();
    const entries = [];
    for (const g of combined) {
      const em = (g.email || '').trim().toLowerCase();
      if (!em || seen.has(em)) continue;
      seen.add(em);
      entries.push({ name: g.name || em.split('@')[0], email: em });
    }
    if (entries.length === 0) {
      onNotify?.('No invited or confirmed guests with emails to export to Smart CRM.', 'alert');
      return;
    }
    setSavingListToCrm(true);
    try {
      const headers = { 'Content-Type': 'application/json' };
      const tok = tokenStore?.get?.();
      if (tok) headers['Authorization'] = `Bearer ${tok}`;
      const groupName = `Event Guests: ${activeEvent?.title || selectedEventId}`;
      const res = await fetch('/api/crm/target-groups', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({
          name: groupName,
          description: `Synced from Event Guest List (${entries.length} guests)`,
          entries,
        }),
      });
      if (res.ok) {
        onNotify?.(`Created Smart CRM Target Group "${groupName}" with ${entries.length} contacts.`, 'success');
        loadTargetGroups();
      } else {
        const err = await res.json().catch(() => ({}));
        onNotify?.(err.detail || 'Could not create Smart CRM Target Group.', 'alert');
      }
    } catch (_) {
      onNotify?.('Network error saving guest list to Smart CRM.', 'alert');
    } finally {
      setSavingListToCrm(false);
    }
  };

  const handleSendInvite = async (e) => {
    e.preventDefault();
    if (!selectedEventId || !inviteForm.email) return;
    setSendingInvite(true);
    try {
      const headers = { 'Content-Type': 'application/json' };
      const tok = tokenStore?.get?.();
      if (tok) headers['Authorization'] = `Bearer ${tok}`;

      const res = await fetch(`/api/events/${encodeURIComponent(selectedEventId)}/invitations`, {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify(inviteForm),
      });
      if (res.ok) {
        onNotify?.(`Smart CRM invitation dispatched to ${inviteForm.email}.`, 'success');
        setInviteForm({ name: '', email: '', role_tag: 'VIP Guest', plus_ones: 1 });
        loadGuestList(selectedEventId);
      } else {
        const err = await res.json().catch(() => ({}));
        onNotify?.(err.detail || 'Could not dispatch invitation.', 'alert');
      }
    } catch (_) {
      onNotify?.('Network error while sending invitation.', 'alert');
    } finally {
      setSendingInvite(false);
    }
  };

  // ---------------- DOOR SCANNER STATE ----------------
  const [scanCode, setScanCode] = useState('');
  const [scanResult, setScanResult] = useState(null);
  const [scanning, setScanning] = useState(false);

  const handleScanPass = async (e) => {
    e.preventDefault();
    if (!scanCode.trim()) return;
    setScanning(true);
    setScanResult(null);
    try {
      const headers = { 'Content-Type': 'application/json' };
      const tok = tokenStore?.get?.();
      if (tok) headers['Authorization'] = `Bearer ${tok}`;

      const res = await fetch('/api/ticketing/scan', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({ ticket_code: scanCode.trim(), qr_code: scanCode.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setScanResult({ ok: true, message: data.message || 'Valid Pass — Guest Checked In!', detail: data });
        onNotify?.('Door QR Pass verified and checked in.', 'success');
      } else {
        setScanResult({ ok: false, message: data.detail || 'Invalid or already used QR pass.' });
        onNotify?.(data.detail || 'QR pass validation failed.', 'alert');
      }
    } catch (_) {
      setScanResult({ ok: false, message: 'Network error contacting ticketing scanner.' });
    } finally {
      setScanning(false);
    }
  };

  // ---------------- RENDER PER MODE ----------------
  const renderLocked = (title, allowedRolesText) => (
    <div className="events-panel" data-testid={`locked-${mode}`}>
      <div className="events-panel-header">
        <h2 className="events-panel-title">
          <RiLockFill style={{ color: '#f59e0b' }} /> {title}
        </h2>
      </div>
      <p style={{ color: '#94a3b8', fontSize: '14px', lineHeight: 1.6, marginBottom: '12px' }}>
        Your active persona (<strong style={{ color: '#f8fafc' }}>{persona?.label}</strong>) does not include permission for this module.
      </p>
      <p style={{ color: '#22d3ee', fontSize: '13px', marginBottom: '18px' }}>
        Authorized personas: {allowedRolesText}
      </p>
      <button className="events-btn-secondary" onClick={() => onNavigateTab?.('discover')}>
        Return to Live Events
      </button>
    </div>
  );

  if (mode === 'create-event') {
    if (!permissions.canCreateEvent) {
      return renderLocked('Event Creation Restricted', 'Creator / Artist, Podcaster, DJ / Curator, Record Label, Administrator');
    }
    return (
      <div className="events-panel" data-testid="create-event-panel">
        <div className="events-panel-header">
          <h2 className="events-panel-title">
            <RiAddCircleFill style={{ color: '#22d3ee' }} /> Create & Configure Live Event
          </h2>
          <span className="events-nav-badge">DUAL PAYMENT + CAPACITY PROTOCOL</span>
        </div>

        <form onSubmit={handleCreateEvent} className="events-grid-2">
          <div>
            <label className="events-field-label">Event Title *</label>
            <input className="events-input" required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="e.g., Nairobi Spatial Listening Session" />
          </div>
          <div>
            <label className="events-field-label">Headliner / Artist *</label>
            <input className="events-input" required value={form.artist} onChange={e => setForm({ ...form, artist: e.target.value })} placeholder="Artist or Collective name" />
          </div>
          <div>
            <label className="events-field-label">Hosts / Presenters</label>
            <input className="events-input" value={form.hosts} onChange={e => setForm({ ...form, hosts: e.target.value })} placeholder="e.g., TuneMavens Live & Wave Lab" />
          </div>
          <div>
            <label className="events-field-label">MC & Supporting Entertainers</label>
            <input className="events-input" value={form.entertainers} onChange={e => setForm({ ...form, entertainers: e.target.value })} placeholder="e.g., MC Jayden, DJ Kalonje" />
          </div>
          <div>
            <label className="events-field-label">Venue *</label>
            <input className="events-input" required value={form.venue} onChange={e => setForm({ ...form, venue: e.target.value })} placeholder="Venue name" />
          </div>
          <div>
            <label className="events-field-label">City & Country *</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input className="events-input" required value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} placeholder="City" />
              <input className="events-input" required value={form.country} onChange={e => setForm({ ...form, country: e.target.value })} placeholder="Country" />
            </div>
          </div>
          <div>
            <label className="events-field-label">Payment Mode Protocol</label>
            <select className="events-select" style={{ width: '100%' }} value={form.payment_mode} onChange={e => setForm({ ...form, payment_mode: e.target.value })}>
              <option value="free_rsvp">Free · RSVP (Smart CRM + Capacity Gated)</option>
              <option value="paid">Paid Ticketing (TunePay, M-Pesa STK, Card)</option>
            </select>
          </div>
          <div>
            <label className="events-field-label">Guest Limit Policy</label>
            <select className="events-select" style={{ width: '100%' }} value={form.guest_limit_policy} onChange={e => setForm({ ...form, guest_limit_policy: e.target.value })}>
              <option value="strict_plus_1">Strict +1 Guest Limit</option>
              <option value="strict_plus_2">Strict +2 Guest Limit</option>
              <option value="open">Open Guest Count</option>
            </select>
          </div>
          <div>
            <label className="events-field-label">Seating & Standing Capacity</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input type="number" min="0" className="events-input" value={form.seating_capacity} onChange={e => setForm({ ...form, seating_capacity: e.target.value })} placeholder="Seating" />
              <input type="number" min="0" className="events-input" value={form.standing_capacity} onChange={e => setForm({ ...form, standing_capacity: e.target.value })} placeholder="Standing" />
            </div>
          </div>
          {form.payment_mode === 'paid' && (
            <div>
              <label className="events-field-label">General Admission Price (USD)</label>
              <input type="number" min="1" className="events-input" value={form.ticket_price_usd} onChange={e => setForm({ ...form, ticket_price_usd: e.target.value })} />
            </div>
          )}
          <div style={{ gridColumn: '1 / -1' }}>
            <label className="events-field-label">Event Description & Show Notes</label>
            <textarea rows={3} className="events-textarea" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Describe lineup, soundstage specs, dress code, or livestream details..." />
          </div>
          <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <button type="submit" className="events-btn-primary" disabled={creating}>
              <RiAddCircleFill /> {creating ? 'Publishing Event...' : 'Publish Event to Directory'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  if (mode === 'guest-lists') {
    if (!permissions.canManageGuestList) {
      return renderLocked('Smart CRM Guest Lists Restricted', 'Creator / Artist, Podcaster, DJ / Curator, Record Label, Administrator');
    }
    return (
      <div data-testid="guest-lists-panel">
        <div className="events-panel">
          <div className="events-panel-header">
            <h2 className="events-panel-title">
              <RiGroupFill style={{ color: '#22d3ee' }} /> Smart CRM Guest Lists & FIFO Waitlist
            </h2>
            <select className="events-select" value={selectedEventId} onChange={e => setSelectedEventId(e.target.value)}>
              {eventDirectory.map(ev => (
                <option key={ev.id} value={ev.id}>{ev.title}</option>
              ))}
            </select>
          </div>

          {/* Smart CRM Target Groups Bidirectional Bridge */}
          <div className="events-card" style={{ marginBottom: '18px', borderColor: 'rgba(34, 211, 238, 0.3)', background: 'rgba(34, 211, 238, 0.04)' }} data-testid="crm-target-group-bridge">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
              <div>
                <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#22d3ee', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <RiGroupFill /> Connected Smart CRM Target Groups
                </div>
                <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>
                  Invite an entire Smart CRM Target Group to this event in one click, or push this guest list back to Smart CRM for Reachout campaigns.
                </div>
              </div>
              {onOpenCrm && (
                <button type="button" className="events-btn-secondary" onClick={onOpenCrm} data-testid="open-smart-crm-btn">
                  <RiShareForwardFill /> Open Smart CRM &amp; Reachout
                </button>
              )}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
              <select
                className="events-select"
                style={{ flex: '1 1 260px', minWidth: '220px' }}
                value={showNewGroupForm ? '__NEW_TARGET_GROUP__' : selectedGroupId}
                onChange={e => {
                  const val = e.target.value;
                  if (val === '__NEW_TARGET_GROUP__') {
                    setShowNewGroupForm(true);
                  } else {
                    setShowNewGroupForm(false);
                    setSelectedGroupId(val);
                  }
                }}
                disabled={loadingGroups}
                data-testid="crm-target-group-select"
              >
                <option value="__NEW_TARGET_GROUP__">+ New Target Group...</option>
                {targetGroups.length === 0 ? (
                  <option value="">{loadingGroups ? 'Loading Smart CRM Target Groups...' : 'No existing Target Groups'}</option>
                ) : (
                  targetGroups.map(g => {
                    const gid = g.id || g._id;
                    const count = Array.isArray(g.entries) ? g.entries.length : (g.member_count || 0);
                    return (
                      <option key={gid} value={gid}>
                        {g.name} ({count} contacts)
                      </option>
                    );
                  })
                )}
              </select>

              <button
                type="button"
                className="events-btn-primary"
                onClick={handleInviteTargetGroup}
                disabled={syncingGroupToEvent || !selectedTargetGroup}
                data-testid="invite-target-group-btn"
              >
                <RiSendPlaneFill /> {syncingGroupToEvent ? 'Inviting Group...' : 'Invite Target Group'}
              </button>

              <button
                type="button"
                className="events-btn-secondary"
                onClick={handleSaveGuestListToCrm}
                disabled={savingListToCrm}
                data-testid="save-guest-list-to-crm-btn"
              >
                <RiUserAddFill /> {savingListToCrm ? 'Saving...' : 'Save Guest List as CRM Target Group'}
              </button>
            </div>

            {showNewGroupForm && (
              <form
                onSubmit={handleCreateNewTargetGroup}
                style={{
                  marginTop: '14px',
                  padding: '14px',
                  background: '#060813',
                  border: '1px solid rgba(34, 211, 238, 0.35)',
                  borderRadius: '3px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                }}
                data-testid="new-target-group-form"
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontSize: '13px', color: '#22d3ee' }}>Create New Smart CRM Target Group</strong>
                  <button
                    type="button"
                    className="events-btn-secondary"
                    style={{ padding: '4px 10px', fontSize: '11.5px' }}
                    onClick={() => setShowNewGroupForm(false)}
                  >
                    Cancel
                  </button>
                </div>
                <div className="events-grid-2">
                  <div>
                    <label className="events-field-label">Target Group Name *</label>
                    <input
                      className="events-input"
                      required
                      placeholder="e.g., Nairobi VIP Press & Promoters"
                      value={newGroupForm.name}
                      onChange={e => setNewGroupForm(prev => ({ ...prev, name: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="events-field-label">Description</label>
                    <input
                      className="events-input"
                      placeholder="Optional description"
                      value={newGroupForm.description}
                      onChange={e => setNewGroupForm(prev => ({ ...prev, description: e.target.value }))}
                    />
                  </div>
                </div>
                <div>
                  <label className="events-field-label">Contacts (one per line: email or Name &lt;email&gt;)</label>
                  <textarea
                    rows={3}
                    className="events-textarea"
                    placeholder={"Aisha Mwangi <aisha@example.com>\nbooking@kenyalive.ke"}
                    value={newGroupForm.contactsText}
                    onChange={e => setNewGroupForm(prev => ({ ...prev, contactsText: e.target.value }))}
                  />
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                  <button type="submit" className="events-btn-primary" disabled={creatingGroup}>
                    <RiAddCircleFill /> {creatingGroup ? 'Creating Group...' : 'Create & Select Target Group'}
                  </button>
                </div>
              </form>
            )}
          </div>

          <form onSubmit={handleSendInvite} className="events-card" style={{ marginBottom: '18px' }}>
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#22d3ee', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <RiUserAddFill /> Dispatch Smart CRM VIP Invitation
            </div>
            <div className="events-grid-3">
              <input className="events-input" placeholder="Guest Name" value={inviteForm.name} onChange={e => setInviteForm({ ...inviteForm, name: e.target.value })} required />
              <input type="email" className="events-input" placeholder="Guest Email *" value={inviteForm.email} onChange={e => setInviteForm({ ...inviteForm, email: e.target.value })} required />
              <div style={{ display: 'flex', gap: '8px' }}>
                <input className="events-input" placeholder="Role Tag (e.g. Press)" value={inviteForm.role_tag} onChange={e => setInviteForm({ ...inviteForm, role_tag: e.target.value })} />
                <button type="submit" className="events-btn-primary" disabled={sendingInvite} style={{ whiteSpace: 'nowrap' }}>
                  <RiSendPlaneFill /> {sendingInvite ? 'Sending...' : 'Invite'}
                </button>
              </div>
            </div>
          </form>

          {loadingGuests ? (
            <p style={{ color: '#94a3b8', fontSize: '13.5px' }}>Loading Smart CRM guest telemetry...</p>
          ) : (
            <div className="events-grid-3">
              <div className="events-card">
                <h4 style={{ margin: '0 0 10px', color: '#22d3ee', fontSize: '14px' }}>Invited Guests ({guestData.invited.length})</h4>
                {guestData.invited.length === 0 ? <p style={{ fontSize: '12.5px', color: '#64748b' }}>No pending invitations.</p> : guestData.invited.map((g, i) => (
                  <div key={i} style={{ padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,0.05)', fontSize: '12.5px' }}>
                    <strong style={{ color: '#f8fafc' }}>{g.name || g.email}</strong>
                    <div style={{ color: '#94a3b8' }}>{g.role_tag || 'Invited'} · {g.email}</div>
                  </div>
                ))}
              </div>
              <div className="events-card">
                <h4 style={{ margin: '0 0 10px', color: '#10b981', fontSize: '14px' }}>Confirmed RSVPs ({guestData.confirmed.length})</h4>
                {guestData.confirmed.length === 0 ? <p style={{ fontSize: '12.5px', color: '#64748b' }}>No confirmed RSVPs yet.</p> : guestData.confirmed.map((g, i) => (
                  <div key={i} style={{ padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,0.05)', fontSize: '12.5px' }}>
                    <strong style={{ color: '#f8fafc' }}>{g.name || g.email}</strong>
                    <div style={{ color: '#94a3b8' }}>Party: {1 + (Number(g.additional_guests) || 0)} · {g.seating_preference || 'General'}</div>
                  </div>
                ))}
              </div>
              <div className="events-card">
                <h4 style={{ margin: '0 0 10px', color: '#f59e0b', fontSize: '14px' }}><RiTimeLine /> FIFO Waitlist ({guestData.waitlist.length})</h4>
                {guestData.waitlist.length === 0 ? <p style={{ fontSize: '12.5px', color: '#64748b' }}>Waitlist is empty.</p> : guestData.waitlist.map((w, i) => (
                  <div key={i} style={{ padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,0.05)', fontSize: '12.5px' }}>
                    <strong style={{ color: '#f8fafc' }}>#{i + 1} · {w.name || w.email}</strong>
                    <div style={{ color: '#94a3b8' }}>{w.status || 'waiting'}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (mode === 'door-scanner') {
    if (!permissions.canScanDoorPasses) {
      return renderLocked('Door QR Scanner Restricted', 'Administrator, Creator / Artist, Record Label, DJ / Curator');
    }
    return (
      <div className="events-panel" data-testid="door-scanner-panel">
        <div className="events-panel-header">
          <h2 className="events-panel-title">
            <RiQrCodeFill style={{ color: '#22d3ee' }} /> Door QR Pass Check-In Scanner
          </h2>
          <span className="events-nav-badge">LIVE GATE OPS</span>
        </div>
        <p style={{ color: '#94a3b8', fontSize: '13.5px', marginBottom: '16px' }}>
          Enter or scan a guest&apos;s QR ticket / RSVP pass code to verify authenticity and mark them checked in at the door.
        </p>
        <form onSubmit={handleScanPass} style={{ display: 'flex', gap: '10px', maxWidth: '560px', flexWrap: 'wrap' }}>
          <input
            className="events-input"
            style={{ flex: 1, minWidth: '220px' }}
            value={scanCode}
            onChange={e => setScanCode(e.target.value)}
            placeholder="Paste or scan QR pass code (e.g. TM-QR-88421)"
            required
          />
          <button type="submit" className="events-btn-primary" disabled={scanning}>
            <RiCheckDoubleFill /> {scanning ? 'Verifying...' : 'Verify & Check In'}
          </button>
        </form>
        {scanResult && (
          <div className="events-card" style={{
            marginTop: '16px',
            borderColor: scanResult.ok ? '#10b981' : '#ef4444',
            background: scanResult.ok ? 'rgba(16,185,129,0.08)' : 'rgba(239,68,68,0.08)',
          }}>
            <strong style={{ color: scanResult.ok ? '#10b981' : '#fca5a5' }}>{scanResult.message}</strong>
          </div>
        )}
      </div>
    );
  }

  // mode === 'tour-capital'
  if (!permissions.canSponsorOrUnderwrite && !permissions.canAccessAffiliateLinks) {
    return renderLocked('Tour Capital & Sponsorships Restricted', 'Tour VC / Investor, Corporate Brand, Media House, Affiliate Partner, Administrator');
  }

  const affiliateRefCode = sessionUser?.affiliate_code || sessionUser?.id || 'TM-PARTNER';
  const trackedEventUrl = `${typeof window !== 'undefined' ? window.location.origin : 'https://tunemavens.com'}/#/events?ref=${encodeURIComponent(affiliateRefCode)}`;

  return (
    <div data-testid="tour-capital-panel">
      <div className="events-panel">
        <div className="events-panel-header">
          <h2 className="events-panel-title">
            <RiFundsBoxFill style={{ color: '#22d3ee' }} /> Tour Capital, Sponsorships & Affiliate Attribution
          </h2>
          <span className="events-nav-badge">{persona?.badge}</span>
        </div>
        <div className="events-grid-2">
          {permissions.canSponsorOrUnderwrite && (
            <div className="events-card">
              <h3 style={{ margin: '0 0 8px', fontSize: '16px', color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <RiShieldCheckFill style={{ color: '#10b981' }} /> Tour Underwriting & Brand Flights
              </h3>
              <p style={{ fontSize: '13.5px', color: '#94a3b8', lineHeight: 1.55, marginBottom: '14px' }}>
                Underwrite verified artist tours with senior-secured Split Cascade recoupment liens, or deploy Corporate Brand & Media House sponsorships across live venues.
              </p>
              <Link to="/tour-capital" className="events-btn-primary" style={{ textDecoration: 'none' }}>
                Open Tour Capital Vault
              </Link>
            </div>
          )}
          {permissions.canAccessAffiliateLinks && (
            <div className="events-card">
              <h3 style={{ margin: '0 0 8px', fontSize: '16px', color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <RiShareForwardFill style={{ color: '#22d3ee' }} /> 90-Day Affiliate Event Link
              </h3>
              <p style={{ fontSize: '13.5px', color: '#94a3b8', lineHeight: 1.55, marginBottom: '10px' }}>
                Earn 3%–12% commission on every concert ticket, VIP pass, and creator onboarding attributed within 90 days.
              </p>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <input className="events-input" readOnly value={trackedEventUrl} />
                <button
                  className="events-btn-primary"
                  onClick={() => {
                    navigator.clipboard?.writeText(trackedEventUrl);
                    onNotify?.('Tracked affiliate event URL copied to clipboard.', 'success');
                  }}
                >
                  <RiTicket2Fill /> Copy
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
