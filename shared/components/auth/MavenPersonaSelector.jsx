import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import {
  TUNEMAVENS_PERSONAS,
  getPersonaMeta,
  normalizeClientRole,
} from '../../data/personasCatalog.js';

export function resolvePendingPersona(search = '', defaultPersona = 'creator') {
  const params = new URLSearchParams(search || '');
  const raw =
    (typeof window !== 'undefined' &&
      (params.get('persona') ||
        params.get('role') ||
        localStorage.getItem('tunemavens_pending_persona'))) ||
    defaultPersona;
  const normalized = normalizeClientRole(raw);
  if (TUNEMAVENS_PERSONAS.some((p) => p.key === normalized)) {
    return normalized;
  }
  return TUNEMAVENS_PERSONAS.some((p) => p.key === defaultPersona) ? defaultPersona : 'creator';
}

export function sanitizeRolesForSubmit(selectedRoles, currentPersona, fallback = 'creator') {
  const validSelectedRoles = (Array.isArray(selectedRoles) ? selectedRoles : []).filter(
    (r) => r && r !== 'guide_me'
  );
  const resolvedPrimaryPersona =
    validSelectedRoles[0] ||
    (currentPersona && currentPersona !== 'guide_me' ? currentPersona : fallback);
  return {
    persona: resolvedPrimaryPersona,
    roles: validSelectedRoles.length > 0 ? validSelectedRoles : [resolvedPrimaryPersona],
  };
}

export default function MavenPersonaSelector({
  persona,
  selectedRoles = [],
  onSelectChange,
  onRolesChange,
  detectPersonasFn,
  label = 'Your Seat / Persona',
  compact = false,
}) {
  const [aiGoalText, setAiGoalText] = useState('');
  const [aiDetectLoading, setAiDetectLoading] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState([]);
  const [aiGuideMessage, setAiGuideMessage] = useState('');

  const isGuideMe = persona === 'guide_me';

  const handleSelectChange = (e) => {
    const value = e.target.value;
    if (value === 'guide_me') {
      if (onSelectChange) onSelectChange('guide_me', 'music');
      if (onRolesChange) {
        onRolesChange((prev) => (Array.isArray(prev) ? prev : []).filter((r) => r !== 'guide_me'));
      }
    } else {
      const meta = getPersonaMeta(value);
      if (onSelectChange) onSelectChange(value, meta.portal || 'music');
      if (onRolesChange) {
        onRolesChange((prev) => [
          value,
          ...(Array.isArray(prev) ? prev : []).filter((r) => r !== value && r !== 'guide_me'),
        ]);
      }
    }
  };

  const handleDetect = async () => {
    if (!aiGoalText.trim() || aiDetectLoading) return;
    setAiDetectLoading(true);
    setAiGuideMessage('');
    const payload = {
      text: aiGoalText.trim(),
      current_roles: selectedRoles.filter((r) => r !== 'guide_me'),
      context: isGuideMe ? 'guided_onboarding' : 'onboarding',
      scope: 'tunemavens',
    };
    try {
      let data;
      if (detectPersonasFn) {
        data = await detectPersonasFn(payload);
      } else {
        const res = await fetch('/api/ai/detect-personas', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(payload),
        });
        data = await res.json();
      }
      const sug = Array.isArray(data?.suggestions) ? data.suggestions : [];
      setAiSuggestions(sug);
      if (sug.length > 0) {
        const recommendedKeys = sug
          .map((s) => normalizeClientRole(s.role))
          .filter((k) => TUNEMAVENS_PERSONAS.some((p) => p.key === k));
        if (onRolesChange && recommendedKeys.length > 0) {
          onRolesChange((prev) => [
            ...new Set([
              ...(Array.isArray(prev) ? prev : []).filter((r) => r !== 'guide_me'),
              ...recommendedKeys,
            ]),
          ]);
        }
        if (isGuideMe && recommendedKeys.length > 0) {
          setAiGuideMessage(
            `Maven AI recommends ${getPersonaMeta(recommendedKeys[0]).label} as your primary persona. You can adjust below or continue.`
          );
        } else if (recommendedKeys.length > 0) {
          setAiGuideMessage(
            `Maven AI detected: ${recommendedKeys.map((k) => getPersonaMeta(k).shortLabel).join(', ')}.`
          );
        }
      } else {
        setAiGuideMessage(
          'Maven AI could not match a specific persona yet — try mentioning if you are an artist/creator, podcaster, record label, DJ, music supervisor, media house, or listener.'
        );
      }
    } catch (err) {
      console.error('AI persona detection failed:', err);
      setAiGuideMessage(
        'Maven AI is temporarily unavailable. You can pick a persona above or continue with Creators & Artists.'
      );
    } finally {
      setAiDetectLoading(false);
    }
  };

  return (
    <div style={{ textAlign: 'left', marginBottom: compact ? '10px' : '14px' }}>
      <div className="form-group" style={{ marginBottom: '10px' }}>
        <label
          className="form-label"
          style={{
            display: 'block',
            fontSize: '12px',
            fontWeight: 600,
            color: '#cbd5e1',
            marginBottom: '6px',
          }}
        >
          {label}
        </label>
        <select
          name="persona"
          className="form-input"
          value={persona}
          onChange={handleSelectChange}
          data-testid="persona-select"
          style={{
            width: '100%',
            padding: '9px 12px',
            borderRadius: '6px',
            background: '#0d1117',
            color: '#e6edf3',
            border: '1px solid rgba(255,255,255,0.14)',
            fontSize: '13px',
            cursor: 'pointer',
          }}
        >
          <optgroup label="Creative & Media (TuneMavens)">
            {TUNEMAVENS_PERSONAS.map((p) => (
              <option key={p.key} value={p.key}>
                {p.label} — {p.subtitle}
              </option>
            ))}
          </optgroup>
          <option value="guide_me">
            ✦ Guide me — Let Maven AI recommend my persona
          </option>
        </select>
      </div>

      {/* Maven AI Persona Guide / Multi-Persona Detection Assistant */}
      <div
        data-testid="maven-ai-guide-panel"
        style={{
          padding: '10px',
          borderRadius: '8px',
          background: isGuideMe ? 'rgba(34,211,238,0.12)' : 'rgba(34,211,238,0.06)',
          border: isGuideMe
            ? '1px solid rgba(34,211,238,0.55)'
            : '1px solid rgba(34,211,238,0.25)',
          transition: 'all 0.2s ease',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '12px',
            fontWeight: 600,
            color: '#22d3ee',
            marginBottom: '6px',
          }}
        >
          <Sparkles size={13} style={{ flexShrink: 0 }} />
          <span>
            {isGuideMe
              ? 'Maven AI Guide — Tell me what you do and I will pick for you'
              : 'Do you wear multiple hats? (Optional AI Assist)'}
          </span>
        </div>
        {isGuideMe && (
          <div style={{ fontSize: '11px', color: '#cbd5e1', marginBottom: '8px', lineHeight: 1.4 }}>
            Share your music, shows, or goals below — Maven AI will recommend your best-fit
            TuneMavens persona(s) and workspace tools.
          </div>
        )}
        <div style={{ display: 'flex', gap: '6px' }}>
          <input
            type="text"
            className="form-input"
            data-testid="maven-ai-guide-input"
            placeholder={
              isGuideMe
                ? 'e.g. I DJ club nights, release singles, and run a small label...'
                : 'e.g. I produce beats, host a podcast, or license music for film...'
            }
            value={aiGoalText}
            onChange={(e) => setAiGoalText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleDetect();
              }
            }}
            style={{
              fontSize: '12px',
              flex: 1,
              padding: '7px 10px',
              borderRadius: '6px',
              background: '#060813',
              color: '#e6edf3',
              border: '1px solid rgba(255,255,255,0.12)',
            }}
          />
          <button
            type="button"
            data-testid="maven-ai-guide-btn"
            disabled={aiDetectLoading || !aiGoalText.trim()}
            onClick={handleDetect}
            style={{
              padding: '6px 12px',
              borderRadius: '6px',
              border: 'none',
              background: '#06b6d4',
              color: '#060813',
              fontSize: '11px',
              fontWeight: 700,
              cursor: aiDetectLoading || !aiGoalText.trim() ? 'not-allowed' : 'pointer',
              opacity: aiDetectLoading || !aiGoalText.trim() ? 0.6 : 1,
              whiteSpace: 'nowrap',
            }}
          >
            {aiDetectLoading ? '...' : isGuideMe ? 'Ask Maven' : 'Detect'}
          </button>
        </div>
        {aiGuideMessage && (
          <div
            data-testid="maven-ai-guide-message"
            style={{ marginTop: '8px', fontSize: '11px', color: '#67e8f9', lineHeight: 1.4 }}
          >
            {aiGuideMessage}
          </div>
        )}
        {aiSuggestions.length > 0 && (
          <div style={{ marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {aiSuggestions.map((s) => {
              const normRole = normalizeClientRole(s.role);
              const checked = selectedRoles.includes(normRole);
              return (
                <label
                  key={s.role}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '6px',
                    fontSize: '11px',
                    color: '#cbd5e1',
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => {
                      if (!onRolesChange) return;
                      onRolesChange((prev) =>
                        checked
                          ? prev.filter((r) => r !== normRole)
                          : [...prev.filter((r) => r !== 'guide_me'), normRole]
                      );
                    }}
                  />
                  <span>
                    <strong>{getPersonaMeta(normRole).shortLabel}</strong>: {s.reason}
                  </span>
                </label>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
