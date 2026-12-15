import React, { useEffect, useState } from 'react';
import { RiBankCardFill, RiCheckboxCircleFill, RiExternalLinkLine, RiRefreshLine, RiShieldCheckFill } from 'react-icons/ri';

const SUPPORTED_COUNTRIES = [
  { code: 'US', label: 'United States (US)' },
  { code: 'KE', label: 'Kenya (KE)' },
  { code: 'GB', label: 'United Kingdom (GB)' },
  { code: 'CA', label: 'Canada (CA)' },
  { code: 'NG', label: 'Nigeria (NG)' },
  { code: 'ZA', label: 'South Africa (ZA)' },
];

export default function ConnectPayoutsCard({ apiBase = '' }) {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [country, setCountry] = useState('US');
  const [withdrawCredits, setWithdrawCredits] = useState('500');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const getToken = () =>
    sessionStorage.getItem('tunemavens_token') || localStorage.getItem('tunemavens_token') || '';

  const fetchStatus = async () => {
    const token = getToken();
    if (!token) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${apiBase}/api/connect/account-status`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setStatus(await res.json());
      }
    } catch (_) {
      // Non-fatal if user is offline or unauthenticated
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const handleSetupConnect = async () => {
    const token = getToken();
    if (!token) {
      setError('Please sign in to set up Stripe Connect payouts.');
      return;
    }
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const createRes = await fetch(`${apiBase}/api/connect/accounts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ country, business_type: 'individual' }),
      });
      if (!createRes.ok) {
        const errData = await createRes.json().catch(() => ({}));
        throw new Error(errData.detail || 'Failed to create Connect account.');
      }

      const linkRes = await fetch(`${apiBase}/api/connect/onboarding-link`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!linkRes.ok) {
        const errData = await linkRes.json().catch(() => ({}));
        throw new Error(errData.detail || 'Failed to generate onboarding link.');
      }
      const linkData = await linkRes.json();
      if (linkData.url) {
        window.location.href = linkData.url;
        return;
      }
      await fetchStatus();
    } catch (err) {
      setError(err.message || 'Unable to start Stripe Connect onboarding.');
    } finally {
      setBusy(false);
    }
  };

  const handleOpenDashboard = async () => {
    const token = getToken();
    setBusy(true);
    setError('');
    try {
      const res = await fetch(`${apiBase}/api/connect/login-link`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || 'Unable to open Stripe Express Dashboard.');
      }
      const data = await res.json();
      if (data.url) window.open(data.url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setError(err.message || 'Failed to open Express Dashboard.');
    } finally {
      setBusy(false);
    }
  };

  const handleWithdraw = async () => {
    const creditsNum = parseInt(withdrawCredits, 10);
    if (!creditsNum || creditsNum < 500) {
      setError('Minimum withdrawal is 500 credits ($5.00 USD).');
      return;
    }
    const token = getToken();
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const res = await fetch(`${apiBase}/api/connect/payouts/withdraw`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ credits: creditsNum }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || 'Payout withdrawal failed.');
      setMessage(
        `Transferred $${Number(data.amount_usd).toFixed(2)} USD (${data.credits_withdrawn} credits) to your Stripe Connect account.`
      );
    } catch (err) {
      setError(err.message || 'Unable to process payout withdrawal.');
    } finally {
      setBusy(false);
    }
  };

  const isConnected = Boolean(status?.connected);
  const isReady = Boolean(status?.transfers_active && status?.payouts_enabled);

  return (
    <div
      style={{
        background: '#0f172a',
        border: '1px solid rgba(56, 189, 248, 0.25)',
        borderRadius: '10px',
        padding: '14px 16px',
        marginBottom: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <RiBankCardFill size={20} color="#38bdf8" />
          <div>
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>Stripe Connect Creator Payouts</span>
              {isReady && (
                <span style={{ fontSize: '11px', color: '#10b981', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <RiCheckboxCircleFill size={13} /> Active
                </span>
              )}
              {isConnected && !isReady && (
                <span style={{ fontSize: '11px', color: '#f59e0b', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <RiShieldCheckFill size={13} /> Verification Pending
                </span>
              )}
            </div>
            <div style={{ fontSize: '11.5px', color: '#94a3b8' }}>
              Receive TuneStream tips, SyncMavens licensing splits, and credit cash-outs via Stripe Express.
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {!isConnected && !loading && (
            <>
              <select
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                style={{
                  background: '#1e293b',
                  color: '#f8fafc',
                  border: '1px solid rgba(255,255,255,0.15)',
                  borderRadius: '6px',
                  padding: '6px 8px',
                  fontSize: '12px',
                }}
              >
                {SUPPORTED_COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code}>{c.label}</option>
                ))}
              </select>
              <button
                type="button"
                disabled={busy}
                onClick={handleSetupConnect}
                style={{
                  background: '#0ea5e9',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
                  padding: '7px 12px',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: busy ? 'not-allowed' : 'pointer',
                }}
              >
                {busy ? 'Starting...' : 'Set Up Stripe Payouts'}
              </button>
            </>
          )}

          {isConnected && !isReady && (
            <button
              type="button"
              disabled={busy}
              onClick={handleSetupConnect}
              style={{
                background: '#f59e0b',
                color: '#0f172a',
                border: 'none',
                borderRadius: '6px',
                padding: '7px 12px',
                fontSize: '12px',
                fontWeight: 700,
                cursor: busy ? 'not-allowed' : 'pointer',
              }}
            >
              {busy ? 'Opening...' : 'Complete Onboarding'}
            </button>
          )}

          {isConnected && (
            <button
              type="button"
              disabled={busy}
              onClick={handleOpenDashboard}
              style={{
                background: '#1e293b',
                color: '#e2e8f0',
                border: '1px solid rgba(255,255,255,0.15)',
                borderRadius: '6px',
                padding: '7px 12px',
                fontSize: '12px',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                cursor: busy ? 'not-allowed' : 'pointer',
              }}
            >
              <span>Express Dashboard</span>
              <RiExternalLinkLine size={13} />
            </button>
          )}

          <button
            type="button"
            disabled={loading || busy}
            onClick={fetchStatus}
            title="Refresh Connect status"
            style={{
              background: 'transparent',
              color: '#94a3b8',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '6px',
              padding: '7px',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
            }}
          >
            <RiRefreshLine size={14} />
          </button>
        </div>
      </div>

      {isReady && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', paddingTop: '6px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <span style={{ fontSize: '12px', color: '#cbd5e1', fontWeight: 600 }}>Withdraw Credits:</span>
          <input
            type="number"
            min="500"
            step="100"
            value={withdrawCredits}
            onChange={(e) => setWithdrawCredits(e.target.value)}
            style={{
              width: '100px',
              background: '#1e293b',
              color: '#f8fafc',
              border: '1px solid rgba(255,255,255,0.15)',
              borderRadius: '6px',
              padding: '5px 8px',
              fontSize: '12px',
            }}
          />
          <span style={{ fontSize: '11.5px', color: '#94a3b8' }}>
            (${((parseInt(withdrawCredits, 10) || 0) * 0.01).toFixed(2)} USD)
          </span>
          <button
            type="button"
            disabled={busy}
            onClick={handleWithdraw}
            style={{
              background: '#10b981',
              color: '#052e16',
              border: 'none',
              borderRadius: '6px',
              padding: '6px 12px',
              fontSize: '12px',
              fontWeight: 700,
              cursor: busy ? 'not-allowed' : 'pointer',
            }}
          >
            {busy ? 'Transferring...' : 'Transfer to Stripe'}
          </button>
        </div>
      )}

      {message && <div style={{ fontSize: '12px', color: '#34d399' }}>{message}</div>}
      {error && <div style={{ fontSize: '12px', color: '#f87171' }}>{error}</div>}
    </div>
  );
}
