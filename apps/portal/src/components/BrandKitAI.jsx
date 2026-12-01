import React, { useState, useEffect } from 'react';
import {
  RiPaletteLine,
  RiSparklingLine,
  RiCheckLine,
  RiArrowLeftLine,
  RiImageLine,
  RiFolder3Line,
  RiAddLine,
} from 'react-icons/ri';
import WizardShell from './wizard/WizardShell.jsx';
import { socialAiApi, normalizeMediaUrl } from '../lib/api.js';

const PURPLE = '#a78bfa';

const LOGO_STYLES = [
  { id: 'minimal_monogram', label: 'Minimalist Monogram', suffix: 'minimalist vector monogram logo mark, clean geometric shapes, flat studio design, centered on dark background' },
  { id: 'afro_futurist', label: 'Afro-Futurist Crest', suffix: 'Afro-futurist emblem logo, metallic gold and cyan geometric crest, high contrast, centered icon' },
  { id: 'neon_synth', label: 'Neon Synth Emblem', suffix: 'retro synthwave neon emblem logo, crisp glowing edges, dark obsidian backdrop, centered badge' },
  { id: 'editorial_wordmark', label: 'Editorial Wordmark', suffix: 'luxury editorial record label emblem, bold typography aesthetic, minimalist seal, centered' },
  { id: '3d_metallic', label: '3D Metallic Badge', suffix: '3D brushed chrome and obsidian emblem logo, studio rim lighting, ultra crisp, centered' },
];

const cardStyle = {
  background: 'rgba(15, 23, 42, 0.65)',
  border: '1px solid rgba(255, 255, 255, 0.08)',
  borderRadius: '3px',
  padding: '18px',
  minWidth: 0,
  maxWidth: '100%',
  boxSizing: 'border-box',
};

const inputStyle = {
  width: '100%',
  boxSizing: 'border-box',
  padding: '10px 12px',
  borderRadius: '3px',
  border: '1px solid rgba(255, 255, 255, 0.14)',
  background: 'rgba(2, 6, 23, 0.72)',
  color: '#f8fafc',
  fontSize: '13px',
  outline: 'none',
};

const primaryBtnStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '7px',
  padding: '10px 16px',
  borderRadius: '3px',
  border: 'none',
  background: PURPLE,
  color: '#0f172a',
  fontSize: '13px',
  fontWeight: 800,
  cursor: 'pointer',
};

const secondaryBtnStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '7px',
  padding: '9px 14px',
  borderRadius: '3px',
  border: '1px solid rgba(255, 255, 255, 0.15)',
  background: 'rgba(255, 255, 255, 0.05)',
  color: '#e2e8f0',
  fontSize: '13px',
  fontWeight: 600,
  cursor: 'pointer',
};

function buildLogoFallbackSrc(name = 'Brand Logo') {
  const safe = String(name || 'Brand Logo').slice(0, 24).replace(/[<>&"']/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><rect width="400" height="400" fill="#0f172a"/><rect x="20" y="20" width="360" height="360" fill="none" stroke="#a78bfa" stroke-width="3"/><text x="200" y="195" text-anchor="middle" fill="#a78bfa" font-family="sans-serif" font-size="22" font-weight="800">${safe}</text><text x="200" y="225" text-anchor="middle" fill="#94a3b8" font-family="sans-serif" font-size="12">BRANDKIT AI ASSET</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export default function BrandKitAI({ sessionUser, setActiveTab, returnTarget = null, onInsertLogo }) {
  const [tab, setTab] = useState('generator');
  const [brandName, setBrandName] = useState(sessionUser?.brand_name || sessionUser?.name || '');
  const [tagline, setTagline] = useState('');
  const [styleId, setStyleId] = useState('minimal_monogram');
  const [primaryColor, setPrimaryColor] = useState('#a78bfa');
  const [accentColor, setAccentColor] = useState('#22d3ee');
  const [logoPrompt, setLogoPrompt] = useState('');
  const [generating, setGenerating] = useState(false);
  const [assisting, setAssisting] = useState(false);
  const [error, setError] = useState('');
  const [generatedAsset, setGeneratedAsset] = useState(null);
  const [libraryAssets, setLibraryAssets] = useState([]);
  const [loadingLibrary, setLoadingLibrary] = useState(false);

  const activeReturn = returnTarget || (() => {
    try {
      const raw = sessionStorage.getItem('brandkit_return_target');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  })();

  const loadLibrary = async () => {
    setLoadingLibrary(true);
    try {
      const list = await socialAiApi.listAssets();
      const images = Array.isArray(list) ? list.filter((a) => a?.media_type !== 'video' && a?.media_type !== 'audio') : [];
      setLibraryAssets(images);
    } catch {
      setLibraryAssets([]);
    } finally {
      setLoadingLibrary(false);
    }
  };

  useEffect(() => {
    loadLibrary();
  }, []);

  const handleAiAssistPrompt = async () => {
    setAssisting(true);
    try {
      const styleObj = LOGO_STYLES.find((s) => s.id === styleId);
      const res = await socialAiApi.assistField({
        field: 'visual_prompt',
        persona: sessionUser?.persona || sessionUser?.role || 'creator',
        goal: 'brand_awareness',
        topic: `${brandName || 'Music Brand'} logo mark${tagline ? ` (${tagline})` : ''}`,
        aspect_ratio: '1:1',
        style_name: styleObj?.label || 'Minimalist Monogram',
      });
      if (res?.output?.suggestion) {
        setLogoPrompt(res.output.suggestion);
      }
    } catch (err) {
      setError(err?.data?.detail || err?.message || 'AI Assist failed');
    } finally {
      setAssisting(false);
    }
  };

  const handleGenerateLogo = async (e) => {
    e.preventDefault();
    const styleObj = LOGO_STYLES.find((s) => s.id === styleId) || LOGO_STYLES[0];
    const baseDesc = logoPrompt.trim() || `${brandName || 'TuneMavens Artist'} official brand logo mark`;
    const fullPrompt = `${baseDesc}, colors ${primaryColor} and ${accentColor}, ${styleObj.suffix}`;

    setGenerating(true);
    setError('');
    try {
      // Generates 1:1 Retina logo and automatically saves into db.assets (Creative Assets Library)
      const res = await socialAiApi.generateArt(fullPrompt, '1:1');
      if (res?.asset) {
        setGeneratedAsset(res.asset);
        await loadLibrary();
      }
    } catch (err) {
      setError(err?.data?.detail || err?.message || 'Logo generation failed.');
    } finally {
      setGenerating(false);
    }
  };

  const handleUseAssetAndReturn = (asset) => {
    if (!asset?.media_url) return;
    const url = normalizeMediaUrl(asset.media_url);
    const name = asset.filename || `${(brandName || 'brandkit').toLowerCase().replace(/\s+/g, '_')}_logo.jpg`;

    sessionStorage.setItem('brandkit_logo_url', url);
    sessionStorage.setItem('ported_asset_url', url);
    sessionStorage.setItem(
      'brandkit_pending_insert',
      JSON.stringify({
        url,
        name,
        target: activeReturn || null,
        insertedAt: Date.now(),
      })
    );
    window.dispatchEvent(
      new CustomEvent('brandkit:logo-selected', {
        detail: { url, name, target: activeReturn || null },
      })
    );

    if (onInsertLogo) {
      onInsertLogo({ url, name, target: activeReturn });
      return;
    }

    if (activeReturn?.returnTab && setActiveTab) {
      sessionStorage.removeItem('brandkit_return_target');
      setActiveTab(activeReturn.returnTab);
    }
  };

  const handleCancelReturn = () => {
    if (activeReturn?.returnTab && setActiveTab) {
      sessionStorage.removeItem('brandkit_return_target');
      setActiveTab(activeReturn.returnTab);
    }
  };

  const studioTabs = [
    { id: 'generator', label: 'Logo & Identity Generator', icon: RiPaletteLine },
    { id: 'library', label: 'Brand Assets Library', icon: RiFolder3Line, badge: libraryAssets.length },
  ];

  return (
    <WizardShell
      appId="brandkit"
      appName="BrandKit AI"
      subtitle="Generate brand logos, visual identity marks, and palettes synced directly to your Creative Assets Library"
      color={PURPLE}
      tabs={studioTabs}
      activeTab={tab}
      onTabChange={setTab}
      headerRight={
        activeReturn?.returnTab ? (
          <button type="button" onClick={handleCancelReturn} style={secondaryBtnStyle}>
            <RiArrowLeftLine size={14} />
            <span>Back to {activeReturn.label || activeReturn.returnTab}</span>
          </button>
        ) : null
      }
    >
      {activeReturn?.returnTab && (
        <div
          style={{
            ...cardStyle,
            borderLeft: `3px solid ${PURPLE}`,
            marginBottom: '14px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
          }}
        >
          <div style={{ fontSize: '13px', color: '#e2e8f0' }}>
            Creating brand logo for <strong style={{ color: PURPLE }}>{activeReturn.label || activeReturn.returnTab}</strong>. Generate or pick an asset below, then click <strong>Use This Logo &amp; Return</strong>.
          </div>
        </div>
      )}

      {tab === 'generator' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <form onSubmit={handleGenerateLogo} style={{ ...cardStyle, display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ fontSize: '15px', fontWeight: 800, color: '#f8fafc' }}>
              Create Brand Logo &amp; Identity Mark
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#cbd5e1', marginBottom: '6px' }}>
                  Brand / Artist / Label Name
                </label>
                <input
                  type="text"
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="e.g., TuneMavens Records"
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#cbd5e1', marginBottom: '6px' }}>
                  Logo Style
                </label>
                <select value={styleId} onChange={(e) => setStyleId(e.target.value)} style={inputStyle}>
                  {LOGO_STYLES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#cbd5e1', marginBottom: '6px' }}>
                    Primary Color
                  </label>
                  <input type="color" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} style={{ ...inputStyle, padding: '4px', height: '38px' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#cbd5e1', marginBottom: '6px' }}>
                    Accent Color
                  </label>
                  <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} style={{ ...inputStyle, padding: '4px', height: '38px' }} />
                </div>
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <label style={{ fontSize: '12px', fontWeight: 700, color: '#cbd5e1' }}>
                  Logo Concept &amp; Iconography Prompt
                </label>
                <button
                  type="button"
                  onClick={handleAiAssistPrompt}
                  disabled={assisting}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    padding: '4px 9px',
                    borderRadius: '3px',
                    border: `1px solid ${PURPLE}55`,
                    background: `${PURPLE}18`,
                    color: '#ddd6fe',
                    fontSize: '11px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  <RiSparklingLine size={12} />
                  <span>{assisting ? 'Thinking...' : 'AI Assist Prompt'}</span>
                </button>
              </div>
              <textarea
                rows={3}
                value={logoPrompt}
                onChange={(e) => setLogoPrompt(e.target.value)}
                placeholder="Describe your symbol, monogram initials, vinyl motif, or emblem..."
                style={inputStyle}
              />
            </div>

            {error && <div style={{ color: '#fda4af', fontSize: '13px' }}>{error}</div>}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', flexWrap: 'wrap' }}>
              <button type="submit" disabled={generating} style={primaryBtnStyle}>
                <RiImageLine size={15} />
                <span>{generating ? 'Generating & Saving to Assets...' : 'Generate Brand Logo'}</span>
              </button>
            </div>
          </form>

          {generatedAsset && (
            <div style={{ ...cardStyle, display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                <div style={{ fontSize: '14px', fontWeight: 700, color: '#34d399' }}>
                  Saved to Creative Assets Library
                </div>
                <button type="button" onClick={() => handleUseAssetAndReturn(generatedAsset)} style={primaryBtnStyle}>
                  <RiCheckLine size={15} />
                  <span>{activeReturn?.returnTab ? 'Use This Logo & Return' : 'Set as Active Brand Logo'}</span>
                </button>
              </div>
              <img
                src={normalizeMediaUrl(generatedAsset.media_url)}
                alt={generatedAsset.prompt}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = buildLogoFallbackSrc(brandName);
                }}
                style={{ width: '100%', maxHeight: '320px', objectFit: 'contain', borderRadius: '3px', background: '#020617' }}
              />
            </div>
          )}
        </div>
      )}

      {tab === 'library' && (
        <div style={cardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
            <div style={{ fontSize: '15px', fontWeight: 800, color: '#f8fafc' }}>
              Brand Assets Library ({libraryAssets.length})
            </div>
            <button type="button" onClick={() => setTab('generator')} style={secondaryBtnStyle}>
              <RiAddLine size={14} /> Create New Logo
            </button>
          </div>

          {loadingLibrary ? (
            <div style={{ color: '#94a3b8', fontSize: '13px' }}>Loading brand assets...</div>
          ) : libraryAssets.length === 0 ? (
            <div style={{ color: '#94a3b8', fontSize: '13px' }}>No brand assets yet. Generate your first logo in the Generator tab.</div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '12px' }}>
              {libraryAssets.map((asset) => (
                <div
                  key={asset.id}
                  style={{
                    background: 'rgba(2, 6, 23, 0.55)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: '3px',
                    padding: '10px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                  }}
                >
                  <img
                    src={normalizeMediaUrl(asset.media_url)}
                    alt={asset.prompt}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = buildLogoFallbackSrc(brandName);
                    }}
                    style={{ width: '100%', height: '140px', objectFit: 'cover', borderRadius: '3px', background: '#0f172a' }}
                  />
                  <div style={{ fontSize: '12px', color: '#cbd5e1', lineHeight: 1.35 }}>{asset.prompt}</div>
                  <button
                    type="button"
                    onClick={() => handleUseAssetAndReturn(asset)}
                    style={{ ...primaryBtnStyle, width: '100%', marginTop: 'auto', padding: '8px 10px', fontSize: '12px' }}
                  >
                    <RiCheckLine size={14} />
                    <span>{activeReturn?.returnTab ? 'Insert & Return' : 'Use as Logo'}</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </WizardShell>
  );
}
