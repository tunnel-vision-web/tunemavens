import React, { useState, useEffect } from 'react';
import {
  RiCoinsFill, RiCloseLine, RiCheckLine, RiSmartphoneFill,
  RiBankCardFill, RiShieldCheckFill, RiArrowRightLine, RiAlertFill,
  RiRefreshFill, RiFlashlightFill, RiLockFill, RiGlobalFill
} from 'react-icons/ri';
import {
  CREDIT_LOAD_PACKAGES,
  CREDIT_EXCHANGE_RATE,
  formatCreditPrice
} from '../../lib/pricingPlans.js';
import { getApiBase } from '../../lib/api.js';

export { CREDIT_LOAD_PACKAGES, CREDIT_EXCHANGE_RATE, formatCreditPrice };

const HOMEPAGE_PACKAGE_IDS = ['listener-mini', 'listener-starter', 'listener-fan', 'listener-superfan'];
const MODAL_PACKAGES = CREDIT_LOAD_PACKAGES.filter((p) => HOMEPAGE_PACKAGE_IDS.includes(p.id));

export default function CreditReloadModal({
  isOpen,
  onClose,
  sessionUser,
  onUpdateUser,
  reason = null, // e.g. { action: 'Add Team Collaborator', required: 50, current: 10 }
  suggestedPackageId = null,
  onSuccess = null,
  onRequireAuth = null
}) {
  const [selectedPackage, setSelectedPackage] = useState(() => {
    if (suggestedPackageId) {
      const found = MODAL_PACKAGES.find(p => p.id === suggestedPackageId);
      if (found) return found;
    }
    return MODAL_PACKAGES[0] || CREDIT_LOAD_PACKAGES[0];
  });

  const [paymentMethod, setPaymentMethod] = useState('mpesa'); // 'mpesa' | 'card' | 'bank'
  const [phoneNumber, setPhoneNumber] = useState(() => {
    return sessionUser?.phone || (typeof localStorage !== 'undefined' ? localStorage.getItem('tunemavens_last_phone') : '') || '254712345678';
  });

  // Card form states
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvc, setCardCvc] = useState('123');
  const [cardName, setCardName] = useState(sessionUser?.name || 'Authorized Account Holder');

  // Custom credits input mode
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [customCredits, setCustomCredits] = useState(250);

  // Transaction execution states
  const [processingState, setProcessingState] = useState('idle'); // 'idle' | 'initiating' | 'awaiting_pin' | 'verifying' | 'success' | 'error'
  const [stkData, setStkData] = useState(null);
  const [receiptResult, setReceiptResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [claimingBeta, setClaimingBeta] = useState(false);

  // Polling for M-Pesa STK push completion on user's handset
  useEffect(() => {
    if (processingState !== 'awaiting_pin' || !stkData) return;

    const chkId = stkData.checkout_request_id || stkData.CheckoutRequestID;
    if (!chkId) return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch(`${getApiBase()}/api/payments/mpesa/status/${chkId}`);
        if (!res.ok) return;
        const data = await res.json();
        if (data.status === 'completed') {
          clearInterval(interval);
          finalizeReloadSuccess(data.mpesa_receipt || data.receipt_number, data.current_balance);
        } else if (data.status === 'failed') {
          clearInterval(interval);
          setProcessingState('idle');
          setErrorMessage('M-Pesa payment prompt was cancelled or expired on handset.');
        }
      } catch (_) {}
    }, 2500);

    return () => clearInterval(interval);
  }, [processingState, stkData]);

  useEffect(() => {
    if (suggestedPackageId) {
      const found = CREDIT_LOAD_PACKAGES.find(p => p.id === suggestedPackageId);
      if (found) setSelectedPackage(found);
    }
  }, [suggestedPackageId]);

  if (!isOpen) return null;

  const currentCredits = sessionUser?.credits ?? 0;

  // Resolved pricing calculations - strict 1:1 single source of truth
  const activeCredits = isCustomMode ? Math.max(49, parseInt(customCredits) || 49) : selectedPackage.credits;
  const activeUsd = isCustomMode ? (activeCredits * CREDIT_EXCHANGE_RATE.USD_PER_CREDIT) : selectedPackage.priceUsd;
  const activeKes = isCustomMode ? Math.round(activeCredits * CREDIT_EXCHANGE_RATE.KES_PER_CREDIT) : selectedPackage.priceKes;

  const handleSelectPackage = (pkg) => {
    setIsCustomMode(false);
    setSelectedPackage(pkg);
    setErrorMessage('');
  };

  // Execute payment reload protocol
  const handleInitiatePayment = async () => {
    setErrorMessage('');
    setProcessingState('initiating');

    const cleanPhone = phoneNumber.trim().replace(/\s+/g, '').replace('+', '');
    if (paymentMethod === 'mpesa') {
      if (!cleanPhone || cleanPhone.length < 9) {
        setErrorMessage('Please enter a valid M-Pesa phone number (e.g. 0712345678 or 254712345678).');
        setProcessingState('idle');
        return;
      }
      try {
        localStorage.setItem('tunemavens_last_phone', cleanPhone);
      } catch (_) {}
    }

    try {
      const token = sessionStorage.getItem('tunemavens_token') || localStorage.getItem('tunemavens_token') || '';
      
      if (paymentMethod === 'mpesa') {
        // Step 1: Initiate M-Pesa STK Push
        const res = await fetch(`${getApiBase()}/api/payments/mpesa/stk-push`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {})
          },
          body: JSON.stringify({
            phone_number: cleanPhone,
            amount: activeKes,
            credits: activeCredits,
            package_id: isCustomMode ? 'custom' : selectedPackage.id
          })
        });

        if (res.ok) {
          const data = await res.json();
          setStkData(data);
          setProcessingState('awaiting_pin');
        } else {
          const errData = await res.json().catch(() => ({}));
          setErrorMessage(errData.detail || 'Failed to dispatch M-Pesa prompt. Please verify phone number.');
          setProcessingState('idle');
        }
      } else {
        // Card rail settlement - charges card through backend
        const res = await fetch(`${getApiBase()}/api/payments/reload-credits`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {})
          },
          body: JSON.stringify({
            credits: activeCredits,
            amount: activeUsd,
            currency: 'USD',
            payment_method: 'card',
            card_number: cardNumber,
            card_expiry: cardExpiry,
            card_cvc: cardCvc,
            card_name: cardName,
            package_id: isCustomMode ? 'starter-floor' : selectedPackage.id
          })
        });

        if (res.ok) {
          const data = await res.json();
          finalizeReloadSuccess(data.receipt_number || data.provider_ref, data.new_balance);
        } else {
          const errData = await res.json().catch(() => ({}));
          setErrorMessage(errData.detail || 'Card authorization failed. Please check your card details.');
          setProcessingState('idle');
        }
      }
    } catch (err) {
      console.warn('Backend payment connection error:', err);
      setErrorMessage(paymentMethod === 'mpesa' 
        ? 'Unable to connect to M-Pesa STK push gateway. Please check phone number and retry.'
        : (err?.message || 'Unable to connect to card processing gateway. Please try again.'));
      setProcessingState('idle');
    }
  };

  // Check live M-Pesa STK payment completion on Safaricom Daraja
  const handleCheckMpesaStatus = async () => {
    setProcessingState('verifying');
    const chkId = stkData?.checkout_request_id || stkData?.CheckoutRequestID;
    if (!chkId) {
      setProcessingState('idle');
      return;
    }
    try {
      const res = await fetch(`${getApiBase()}/api/payments/mpesa/status/${chkId}`);
      if (res.ok) {
        const data = await res.json();
        if (data.status === 'completed') {
          finalizeReloadSuccess(data.mpesa_receipt || data.receipt_number, data.current_balance);
          return;
        } else if (data.status === 'failed') {
          setProcessingState('idle');
          setErrorMessage(data.result_desc || 'M-Pesa payment was cancelled or expired on handset.');
          return;
        }
      }
    } catch (_) {}
    setProcessingState('awaiting_pin');
  };

  const finalizeReloadSuccess = (receiptNo, verifiedBalance = null) => {
    const updatedCredits = (verifiedBalance !== null && verifiedBalance !== undefined)
      ? verifiedBalance
      : ((sessionUser?.credits ?? 0) + activeCredits);
    const updatedUser = {
      ...sessionUser,
      credits: updatedCredits
    };

    try {
      sessionStorage.setItem('tunemavens_session', JSON.stringify(updatedUser));
      localStorage.setItem('tunemavens_saved_user', JSON.stringify(updatedUser));
      localStorage.setItem('tunemavens_user', JSON.stringify(updatedUser));
    } catch (_) {}

    if (typeof onUpdateUser === 'function') {
      onUpdateUser(updatedUser);
    }

    try {
      window.dispatchEvent(new CustomEvent('tunemavens-credits-reloaded', {
        detail: { creditsAdded: activeCredits, newBalance: updatedCredits, receipt: receiptNo }
      }));
    } catch (_) {}

    setReceiptResult({
      receiptNumber: receiptNo,
      creditsAdded: activeCredits,
      newBalance: updatedCredits,
      amountFormatted: paymentMethod === 'mpesa' ? `KES ${activeKes.toLocaleString()}` : `$${activeUsd.toFixed(2)} USD`,
      timestamp: new Date().toLocaleTimeString()
    });

    setProcessingState('success');

    if (typeof onSuccess === 'function') {
      onSuccess(activeCredits, updatedCredits);
    }
  };

  const handleCloseAndReset = () => {
    setProcessingState('idle');
    setStkData(null);
    setReceiptResult(null);
    setErrorMessage('');
    onClose();
  };

  return (
    <div
      onClick={handleCloseAndReset}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(3, 7, 18, 0.85)',
        backdropFilter: 'blur(10px)',
        zIndex: 999999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px'
      }}
      data-testid="credit-reload-modal-overlay"
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: '#0a0f1d',
          border: '1px solid #1e293b',
          borderRadius: '3px',
          width: '100%',
          maxWidth: '780px',
          maxHeight: '92vh',
          overflowY: 'auto',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.8)',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column'
        }}
        data-testid="credit-reload-modal-dialog"
      >
        {/* Top Header */}
        <div style={{
          padding: '20px 24px',
          borderBottom: '1px solid #1e293b',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          background: '#0f172a'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <span style={{
                background: '#10b981',
                color: '#ffffff',
                fontSize: '10px',
                fontWeight: 900,
                padding: '2px 8px',
                borderRadius: '3px',
                letterSpacing: '0.8px',
                textTransform: 'uppercase'
              }}>
                100% Unified Credits Model
              </span>
              <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 700 }}>
                Zero Monthly Charges · Credits Never Expire
              </span>
            </div>
            <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#ffffff', margin: '2px 0 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <RiCoinsFill size={22} style={{ color: '#00f0ff' }} />
              <span>Load Unified Network Credits</span>
            </h2>
          </div>

          <button
            type="button"
            onClick={handleCloseAndReset}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#94a3b8',
              cursor: 'pointer',
              padding: '4px',
              borderRadius: '3px',
              display: 'flex'
            }}
            title="Close reload dialog"
          >
            <RiCloseLine size={24} />
          </button>
        </div>

        {/* Public Beta Creator Pricing Notice Badge */}
        <div
          className="beta-reload-modal-notice"
          data-testid="beta-reload-modal-notice"
          style={{
            background: 'linear-gradient(135deg, rgba(0, 240, 255, 0.12) 0%, rgba(168, 85, 247, 0.12) 100%)',
            border: '1px solid rgba(0, 240, 255, 0.35)',
            borderLeft: '4px solid #00f0ff',
            borderRadius: '3px',
            padding: '14px 18px',
            margin: '16px 24px 0 24px',
            display: 'flex',
            alignItems: 'center',
            gap: '14px'
          }}
        >
          <div style={{
            background: '#10b981',
            color: '#0b0f19',
            fontWeight: 900,
            fontSize: '10px',
            letterSpacing: '1px',
            padding: '4px 8px',
            borderRadius: '3px',
            textTransform: 'uppercase',
            whiteSpace: 'nowrap'
          }}>
            Instant Settlement
          </div>
          <div style={{ flex: 1, fontSize: '12.5px', lineHeight: 1.5, color: '#f1f5f9' }}>
            <strong style={{ color: '#00f0ff' }}>Unified Credit Checkout: </strong>
            Load credits instantly using <strong style={{ color: '#10b981' }}>M-Pesa STK Push</strong> (sent directly to your phone) or any major <strong style={{ color: '#0ea5e9' }}>Credit / Debit Card</strong>. All reloads post atomically to your network balance.
          </div>
        </div>

        {/* Beta Exemption Banner for Supervisors & Admins */}
        {(sessionUser?.role === 'supervisor' || sessionUser?.role === 'admin') && (
          <div style={{
            margin: '16px 24px 0 24px',
            padding: '12px 16px',
            background: 'rgba(236, 72, 153, 0.1)',
            border: '1px solid rgba(236, 72, 153, 0.35)',
            borderRadius: '4px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            color: '#f472b6',
            fontSize: '12.5px'
          }}>
            <RiShieldCheckFill size={18} style={{ color: '#ec4899', flexShrink: 0 }} />
            <div>
              <strong>{sessionUser?.role === 'supervisor' ? 'Music Supervisor Beta Exemption' : 'Administrator Sovereign Access'}:</strong> During the beta phase, Music Supervisors and Administrators are 100% exempt from credit fees and zero credits will ever be deducted from this account.
            </div>
          </div>
        )}

        {/* Corporate & VC Syndicate Notice */}
        {(sessionUser?.role === 'vc' || sessionUser?.role === 'corporate') && (
          <div style={{
            margin: '16px 24px 0 24px',
            padding: '12px 16px',
            background: 'rgba(0, 242, 254, 0.08)',
            border: '1px solid rgba(0, 242, 254, 0.3)',
            borderRadius: '4px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            color: '#38bdf8',
            fontSize: '12.5px'
          }}>
            <RiShieldCheckFill size={18} style={{ color: '#00f2fe', flexShrink: 0 }} />
            <div>
              <strong>{sessionUser?.role === 'vc' ? 'Institutional LP Account' : 'Corporate Brand Account'}:</strong> Billing, allocation, and investments operate as per your unique enterprise contract or syndicate deal selection.
            </div>
          </div>
        )}

        {/* Modal Body */}
        <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Reason Alert (If triggered automatically by insufficient credits for an action) */}
          {reason && (
            <div style={{
              background: '#451a03',
              border: '1px solid #f59e0b',
              borderRadius: '3px',
              padding: '12px 16px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}>
              <RiAlertFill size={20} style={{ color: '#fbbf24', flexShrink: 0 }} />
              <div style={{ fontSize: '12.5px', color: '#fef3c7' }}>
                <strong>Action Requires Additional Credits:</strong> You need <strong>{reason.required} credits</strong> to complete <em>"{reason.action}"</em>. Your current balance is <strong>{currentCredits} credits</strong>. Load credits below to proceed immediately.
              </div>
            </div>
          )}

          {/* Current Balance Bar */}
          <div style={{
            background: '#0f172a',
            border: '1px solid #1e293b',
            borderRadius: '3px',
            padding: '14px 20px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px'
          }}>
            <div>
              <span style={{ fontSize: '11.5px', color: '#94a3b8', display: 'block', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.6px' }}>
                Current Workspace Balance
              </span>
              <div style={{ fontSize: '24px', fontWeight: 900, color: '#00f0ff', display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                <span>{currentCredits.toLocaleString()}</span>
                <span style={{ fontSize: '13px', color: '#94a3b8', fontWeight: 600 }}>TM Credits</span>
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <span style={{ fontSize: '11.5px', color: '#64748b', display: 'block' }}>Account Persona</span>
              <span style={{ fontSize: '13px', color: '#f1f5f9', fontWeight: 700, textTransform: 'capitalize' }}>
                {sessionUser?.role || 'creator'} Tier
              </span>
            </div>
          </div>

          {/* SUCCESS SCREEN */}
          {processingState === 'success' && receiptResult && (
            <div style={{
              background: '#064e3b',
              border: '1.5px solid #10b981',
              borderRadius: '3px',
              padding: '28px',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '16px'
            }}>
              <div style={{
                width: '54px',
                height: '54px',
                borderRadius: '50%',
                background: '#10b981',
                color: '#064e3b',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <RiCheckLine size={32} />
              </div>

              <div>
                <h3 style={{ fontSize: '22px', fontWeight: 900, color: '#ffffff', margin: 0 }}>
                  +{receiptResult.creditsAdded.toLocaleString()} Credits Successfully Loaded!
                </h3>
                <p style={{ fontSize: '13.5px', color: '#a7f3d0', margin: '6px 0 0' }}>
                  Settlement verified on rail <strong>{receiptResult.receiptNumber}</strong> at {receiptResult.timestamp}.
                </p>
              </div>

              <div style={{
                background: '#022c22',
                border: '1px solid #059669',
                borderRadius: '3px',
                padding: '16px 24px',
                width: '100%',
                maxWidth: '420px',
                textAlign: 'left'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '12.5px', color: '#d1fae5' }}>
                  <span>Payment Amount:</span>
                  <strong>{receiptResult.amountFormatted}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '12.5px', color: '#d1fae5' }}>
                  <span>Credits Credited:</span>
                  <strong>+{receiptResult.creditsAdded.toLocaleString()} TM Credits</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #065f46', paddingTop: '8px', fontSize: '14px', color: '#ffffff' }}>
                  <span>New Balance:</span>
                  <strong style={{ color: '#34d399' }}>{receiptResult.newBalance.toLocaleString()} TM Credits</strong>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCloseAndReset}
                style={{
                  background: '#10b981',
                  color: '#ffffff',
                  border: 'none',
                  padding: '12px 30px',
                  borderRadius: '3px',
                  fontWeight: 900,
                  fontSize: '13px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <span>Continue to Workspace</span>
                <RiArrowRightLine size={16} />
              </button>
            </div>
          )}

          {/* AWAITING M-PESA PIN PROMPT SCREEN */}
          {processingState === 'awaiting_pin' && (
            <div style={{
              background: '#042f2e',
              border: '1.5px solid #00f0ff',
              borderRadius: '3px',
              padding: '24px',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '16px'
            }}>
              <RiSmartphoneFill size={40} style={{ color: '#00f0ff', animation: 'bounce 1s infinite alternate' }} />
              <div>
                <h3 style={{ fontSize: '19px', fontWeight: 800, color: '#ffffff', margin: 0 }}>
                  M-Pesa STK Push Sent to Your Phone!
                </h3>
                <p style={{ fontSize: '13px', color: '#99f6e4', margin: '6px 0 0', maxWidth: '500px', lineHeight: 1.5 }}>
                  {stkData?.CustomerMessage || `Please check your phone ${phoneNumber}. Enter your M-Pesa PIN on your mobile handset to authorize payment of KES ${activeKes.toLocaleString()} to TuneMavens.`}
                </p>
              </div>

              {/* Status Polling Indicator */}
              <div style={{
                background: '#0f172a',
                border: '1px solid #14b8a6',
                borderRadius: '3px',
                padding: '16px',
                maxWidth: '380px',
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                alignItems: 'center'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#00f0ff', fontSize: '12px', fontWeight: 700 }}>
                  <span style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background: '#10b981',
                    display: 'inline-block',
                    boxShadow: '0 0 8px #10b981'
                  }} />
                  <span>Awaiting PIN Authorization &amp; Bank Settlement</span>
                </div>
                <div style={{ fontSize: '12px', color: '#94a3b8', textAlign: 'center', lineHeight: 1.4 }}>
                  Enter your PIN on your Safaricom mobile handset. Credits will be automatically added to your balance once Safaricom confirms your transaction.
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
                <button
                  type="button"
                  onClick={handleCheckMpesaStatus}
                  style={{
                    background: '#00f0ff',
                    color: '#000000',
                    border: 'none',
                    padding: '11px 22px',
                    borderRadius: '3px',
                    fontWeight: 900,
                    fontSize: '13px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <RiRefreshFill size={16} />
                  <span>Check Payment Status</span>
                </button>
                <button
                  type="button"
                  onClick={() => setProcessingState('idle')}
                  style={{
                    background: 'transparent',
                    color: '#94a3b8',
                    border: '1px solid #334155',
                    padding: '11px 16px',
                    borderRadius: '3px',
                    fontSize: '12px',
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* RELOAD CONFIGURATOR (Rendered when idle or initiating) */}
          {(processingState === 'idle' || processingState === 'initiating' || processingState === 'verifying') && (
            <>
              {/* Step 1: Select Credit Load Bundle (4 homepage packages + 1 custom amount slot) */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <label style={{ fontSize: '12px', fontWeight: 800, color: '#f1f5f9', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                    1. Choose Credit Load Package
                  </label>
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                  gap: '10px'
                }}>
                  {MODAL_PACKAGES.map(pkg => {
                    const isSelected = !isCustomMode && selectedPackage.id === pkg.id;
                    return (
                      <div
                        key={pkg.id}
                        onClick={() => handleSelectPackage(pkg)}
                        style={{
                          background: isSelected ? '#1e293b' : '#0f172a',
                          border: `1.5px solid ${isSelected ? '#00f0ff' : '#1e293b'}`,
                          borderRadius: '3px',
                          padding: '14px',
                          cursor: 'pointer',
                          transition: 'all 0.15s ease',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between'
                        }}
                      >
                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '4px' }}>
                            <span style={{
                              fontSize: '9px',
                              fontWeight: 800,
                              textTransform: 'uppercase',
                              color: pkg.badgeColor,
                              background: `${pkg.badgeColor}22`,
                              padding: '2px 6px',
                              borderRadius: '3px'
                            }}>
                              {pkg.badge}
                            </span>
                            {isSelected && <RiCheckLine size={15} style={{ color: '#00f0ff' }} />}
                          </div>

                          <h4 style={{ fontSize: '14px', fontWeight: 800, color: '#ffffff', margin: '6px 0 2px' }}>
                            {pkg.name}
                          </h4>

                          <div style={{ fontSize: '18px', fontWeight: 900, color: '#00f0ff', margin: '4px 0' }}>
                            +{pkg.credits.toLocaleString()} <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 600 }}>Credits</span>
                          </div>

                          <p style={{ fontSize: '11.5px', color: '#94a3b8', margin: '4px 0 10px', lineHeight: 1.4 }}>
                            {pkg.desc}
                          </p>
                        </div>

                        <div style={{ borderTop: '1px solid #1e293b', paddingTop: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                          <span style={{ fontSize: '12.5px', fontWeight: 800, color: '#ffffff' }}>
                            KES {pkg.priceKes.toLocaleString()}
                          </span>
                          <span style={{ fontSize: '11px', color: '#64748b' }}>
                            ${pkg.priceUsd.toFixed(2)} USD
                          </span>
                        </div>
                      </div>
                    );
                  })}

                  {/* 5th slot: Custom Credit Amount */}
                  <div
                    onClick={() => setIsCustomMode(true)}
                    style={{
                      background: isCustomMode ? '#1e293b' : '#0f172a',
                      border: `1.5px solid ${isCustomMode ? '#00f0ff' : '#1e293b'}`,
                      borderRadius: '3px',
                      padding: '14px',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between'
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '4px' }}>
                        <span style={{
                          fontSize: '9px',
                          fontWeight: 800,
                          textTransform: 'uppercase',
                          color: '#a78bfa',
                          background: 'rgba(167, 139, 250, 0.16)',
                          padding: '2px 6px',
                          borderRadius: '3px'
                        }}>
                          Custom
                        </span>
                        {isCustomMode && <RiCheckLine size={15} style={{ color: '#00f0ff' }} />}
                      </div>

                      <h4 style={{ fontSize: '14px', fontWeight: 800, color: '#ffffff', margin: '6px 0 6px' }}>
                        Custom Amount
                      </h4>

                      <input
                        type="number"
                        min="49"
                        step="50"
                        value={customCredits}
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsCustomMode(true);
                        }}
                        onChange={(e) => {
                          setIsCustomMode(true);
                          setCustomCredits(Math.max(49, parseInt(e.target.value, 10) || 49));
                        }}
                        className="form-control"
                        style={{
                          width: '100%',
                          background: '#060813',
                          border: '1px solid #334155',
                          borderRadius: '3px',
                          color: '#00f0ff',
                          fontSize: '16px',
                          fontWeight: 800,
                          padding: '8px 10px',
                          marginBottom: '8px',
                          boxSizing: 'border-box'
                        }}
                      />

                      <p style={{ fontSize: '11.5px', color: '#94a3b8', margin: '0 0 10px', lineHeight: 1.4 }}>
                        Enter any amount from 49 credits (1 Credit = KES 1.00).
                      </p>
                    </div>

                    <div style={{ borderTop: '1px solid #1e293b', paddingTop: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                      <span style={{ fontSize: '12.5px', fontWeight: 800, color: '#ffffff' }}>
                        KES {Math.round((Math.max(49, parseInt(customCredits, 10) || 49)) * CREDIT_EXCHANGE_RATE.KES_PER_CREDIT).toLocaleString()}
                      </span>
                      <span style={{ fontSize: '11px', color: '#64748b' }}>
                        ${((Math.max(49, parseInt(customCredits, 10) || 49)) * CREDIT_EXCHANGE_RATE.USD_PER_CREDIT).toFixed(2)} USD
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Step 2: Select Reload Payment Protocol */}
              <div>
                <label style={{ fontSize: '12px', fontWeight: 800, color: '#f1f5f9', textTransform: 'uppercase', letterSpacing: '0.6px', display: 'block', marginBottom: '10px' }}>
                  2. Select Reload Payment Protocol
                </label>

                {/* Tabs */}
                <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('mpesa')}
                    style={{
                      flex: 1,
                      padding: '10px 14px',
                      background: paymentMethod === 'mpesa' ? '#10b981' : '#0f172a',
                      color: paymentMethod === 'mpesa' ? '#ffffff' : '#94a3b8',
                      border: `1px solid ${paymentMethod === 'mpesa' ? '#10b981' : '#1e293b'}`,
                      borderRadius: '3px',
                      fontSize: '12px',
                      fontWeight: 800,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px'
                    }}
                  >
                    <RiSmartphoneFill size={16} />
                    <span>M-Pesa Express (Kenya/East Africa)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    style={{
                      flex: 1,
                      padding: '10px 14px',
                      background: paymentMethod === 'card' ? '#0ea5e9' : '#0f172a',
                      color: paymentMethod === 'card' ? '#ffffff' : '#94a3b8',
                      border: `1px solid ${paymentMethod === 'card' ? '#0ea5e9' : '#1e293b'}`,
                      borderRadius: '3px',
                      fontSize: '12px',
                      fontWeight: 800,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px'
                    }}
                  >
                    <RiBankCardFill size={16} />
                    <span>Credit / Debit Card (USD Global)</span>
                  </button>
                </div>

                {/* Form Fields for Selected Method */}
                {paymentMethod === 'mpesa' ? (
                  <div style={{ background: '#0f172a', padding: '16px', borderRadius: '3px', border: '1px solid #1e293b' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '14px', alignItems: 'center' }}>
                      <div>
                        <label style={{ fontSize: '11.5px', color: '#94a3b8', display: 'block', marginBottom: '4px', fontWeight: 700 }}>
                          M-Pesa Registered Handset Number
                        </label>
                        <input
                          type="text"
                          value={phoneNumber}
                          onChange={e => setPhoneNumber(e.target.value)}
                          placeholder="e.g. 0712345678 or 254712345678"
                          className="form-control"
                          style={{
                            width: '100%',
                            background: '#090e24',
                            border: '1px solid #334155',
                            color: '#ffffff',
                            padding: '10px',
                            fontSize: '13px',
                            borderRadius: '3px'
                          }}
                        />
                        <span style={{ fontSize: '10.5px', color: '#64748b', marginTop: '4px', display: 'block' }}>
                          Will receive an instant Safaricom STK prompt to enter PIN.
                        </span>
                      </div>

                      <div style={{ background: '#090e24', padding: '12px', borderRadius: '3px', border: '1px solid #1e293b' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#94a3b8', marginBottom: '4px' }}>
                          <span>Paybill Business No:</span>
                          <span style={{ color: '#ffffff', fontWeight: 800 }}>891230</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#94a3b8', marginBottom: '4px' }}>
                          <span>Account Reference:</span>
                          <span style={{ color: '#00f0ff', fontWeight: 800 }}>TM-{sessionUser?.username || 'CREDITS'}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#ffffff', fontWeight: 800, borderTop: '1px solid #334155', paddingTop: '6px' }}>
                          <span>Total to Deduct:</span>
                          <span style={{ color: '#10b981', fontSize: '14px' }}>KES {activeKes.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Card Method */
                  <div style={{ background: '#0f172a', padding: '16px', borderRadius: '3px', border: '1px solid #1e293b' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '12px' }}>
                      <div>
                        <label style={{ fontSize: '11px', color: '#94a3b8', display: 'block', marginBottom: '4px', fontWeight: 700 }}>Card Number</label>
                        <input
                          type="text"
                          value={cardNumber}
                          onChange={e => setCardNumber(e.target.value)}
                          className="form-control"
                          style={{ width: '100%', background: '#090e24', border: '1px solid #334155', color: '#fff', padding: '8px', fontSize: '12.5px', borderRadius: '3px' }}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: '11px', color: '#94a3b8', display: 'block', marginBottom: '4px', fontWeight: 700 }}>Expiry</label>
                        <input
                          type="text"
                          value={cardExpiry}
                          onChange={e => setCardExpiry(e.target.value)}
                          className="form-control"
                          style={{ width: '100%', background: '#090e24', border: '1px solid #334155', color: '#fff', padding: '8px', fontSize: '12.5px', borderRadius: '3px' }}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: '11px', color: '#94a3b8', display: 'block', marginBottom: '4px', fontWeight: 700 }}>CVC</label>
                        <input
                          type="text"
                          value={cardCvc}
                          onChange={e => setCardCvc(e.target.value)}
                          className="form-control"
                          style={{ width: '100%', background: '#090e24', border: '1px solid #334155', color: '#fff', padding: '8px', fontSize: '12.5px', borderRadius: '3px' }}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Error Box if any */}
              {errorMessage && (
                <div style={{ background: '#450a0a', border: '1px solid #ef4444', color: '#fca5a5', padding: '10px 14px', borderRadius: '3px', fontSize: '12px' }}>
                  {errorMessage}
                </div>
              )}

              {/* Step 3: Trigger Payment Button or Registration Link */}
              <div>
                {!sessionUser ? (
                  <div style={{
                    background: 'rgba(0, 240, 255, 0.06)',
                    border: '1px solid rgba(0, 240, 255, 0.25)',
                    borderRadius: '3px',
                    padding: '14px',
                    marginBottom: '12px'
                  }}>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#ffffff', marginBottom: '4px' }}>
                      Create a free account to store your credits
                    </div>
                    <div style={{ fontSize: '12px', color: '#94a3b8', lineHeight: 1.45, marginBottom: '12px' }}>
                      Your {activeCredits.toLocaleString()} credits will be saved to your TuneStream wallet as soon as you register.
                    </div>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        onClick={() => {
                          const pending = {
                            suggestedPackageId: isCustomMode ? 'custom' : selectedPackage.id,
                            credits: activeCredits,
                            isCustomMode,
                            customCredits
                          };
                          try {
                            sessionStorage.setItem('tunestream_pending_topup', JSON.stringify(pending));
                          } catch (_) {}
                          if (onRequireAuth) {
                            onRequireAuth('register', pending);
                          } else {
                            onClose();
                            window.location.hash = '#/register?next=topup';
                          }
                        }}
                        style={{
                          flex: 1,
                          minWidth: '200px',
                          background: '#00f0ff',
                          color: '#060813',
                          border: 'none',
                          padding: '12px 16px',
                          borderRadius: '3px',
                          fontSize: '13.5px',
                          fontWeight: 900,
                          cursor: 'pointer'
                        }}
                        data-testid="topup-register-btn"
                      >
                        Create Free Account &amp; Continue (+{activeCredits.toLocaleString()} Credits)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const pending = {
                            suggestedPackageId: isCustomMode ? 'custom' : selectedPackage.id,
                            credits: activeCredits,
                            isCustomMode,
                            customCredits
                          };
                          try {
                            sessionStorage.setItem('tunestream_pending_topup', JSON.stringify(pending));
                          } catch (_) {}
                          if (onRequireAuth) {
                            onRequireAuth('login', pending);
                          } else {
                            onClose();
                            window.location.hash = '#/login?next=topup';
                          }
                        }}
                        style={{
                          background: 'rgba(255,255,255,0.06)',
                          color: '#cbd5e1',
                          border: '1px solid rgba(255,255,255,0.16)',
                          padding: '12px 16px',
                          borderRadius: '3px',
                          fontSize: '13px',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                        data-testid="topup-login-btn"
                      >
                        Log in
                      </button>
                    </div>
                  </div>
                ) : (
                <button
                  type="button"
                  onClick={handleInitiatePayment}
                  disabled={processingState === 'initiating' || processingState === 'verifying'}
                  style={{
                    width: '100%',
                    background: paymentMethod === 'mpesa' ? '#10b981' : '#00f0ff',
                    color: paymentMethod === 'mpesa' ? '#ffffff' : '#000000',
                    border: 'none',
                    padding: '14px',
                    borderRadius: '3px',
                    fontSize: '14px',
                    fontWeight: 900,
                    cursor: (processingState === 'initiating' || processingState === 'verifying') ? 'wait' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px'
                  }}
                  data-testid="execute-credit-reload-btn"
                >
                  {(processingState === 'initiating' || processingState === 'verifying') ? (
                    <>
                      <RiRefreshFill size={18} className="spin-animation" />
                      <span>Processing Reload Protocol...</span>
                    </>
                  ) : paymentMethod === 'mpesa' ? (
                    <>
                      <RiSmartphoneFill size={18} />
                      <span>Send M-Pesa STK Push (KES {activeKes.toLocaleString()} → +{activeCredits.toLocaleString()} Credits)</span>
                    </>
                  ) : (
                    <>
                      <RiBankCardFill size={18} />
                      <span>Authorize Card Payment (${activeUsd.toFixed(2)} USD → +{activeCredits.toLocaleString()} Credits)</span>
                    </>
                  )}
                </button>
                )}

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginTop: '10px', fontSize: '11px', color: '#64748b' }}>
                  <RiLockFill size={12} />
                  <span>Encrypted 256-bit bank rail · Zero monthly subscriptions · Instant workspace balance settlement</span>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
