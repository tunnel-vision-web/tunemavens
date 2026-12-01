import React, { useState, useEffect } from 'react';
import {
  RiPaletteLine,
  RiSparklingLine,
  RiCheckLine,
  RiArrowLeftLine,
  RiImageLine,
  RiFolder3Line,
  RiAddLine,
  RiDeleteBinLine,
} from 'react-icons/ri';
import WizardShell from './wizard/WizardShell.jsx';
import { socialAiApi, normalizeMediaUrl } from '../lib/api.js';

const PURPLE = '#a78bfa';

const LOGO_STYLES = [
  { id: 'minimal_monogram', label: 'Minimalist Monogram', suffix: 'minimalist vector monogram logo mark, clean geometric shapes, flat studio design, centered' },
  { id: 'afro_futurist', label: 'Afro-Futurist Crest', suffix: 'Afro-futurist emblem logo, metallic gold and cyan geometric crest, high contrast, centered icon' },
  { id: 'neon_synth', label: 'Neon Synth Emblem', suffix: 'retro synthwave neon emblem logo, crisp glowing edges, centered badge' },
  { id: 'editorial_wordmark', label: 'Editorial Wordmark', suffix: 'luxury editorial record label emblem, bold typography aesthetic, minimalist seal, centered' },
  { id: '3d_metallic', label: '3D Metallic Badge', suffix: '3D brushed chrome and obsidian emblem logo, studio rim lighting, ultra crisp, centered' },
];

const CANVAS_PRESETS = [
  { id: '2048x2048', label: '2048 × 2048 (Retina Square)', w: 2048, h: 2048, ratio: '1:1' },
  { id: '1024x1024', label: '1024 × 1024 (Standard Square)', w: 1024, h: 1024, ratio: '1:1' },
  { id: '512x512', label: '512 × 512 (Icon / Avatar)', w: 512, h: 512, ratio: '1:1' },
  { id: '1200x630', label: '1200 × 630 (Social Banner)', w: 1200, h: 630, ratio: '16:9' },
  { id: '1920x1080', label: '1920 × 1080 (Widescreen HD)', w: 1920, h: 1080, ratio: '16:9' },
  { id: 'custom', label: 'Custom Dimensions', w: 1024, h: 1024, ratio: '1:1' },
];

const CHECKERBOARD_BG =
  'repeating-conic-gradient(#1e293b 0% 25%, #0f172a 0% 50%) 50% / 20px 20px';

const FONT_STYLE_GROUPS = {
  'Modern Sans': [
    'Inter', 'Roboto', 'Open Sans', 'Lato', 'Montserrat', 'Poppins',
    'Plus Jakarta Sans', 'DM Sans', 'Work Sans', 'Nunito', 'Raleway',
    'Manrope', 'Outfit', 'Space Grotesk', 'Segoe UI Bold', 'Arial Bold',
  ],
  'Editorial Serif': [
    'Playfair Display', 'Merriweather', 'Lora', 'Cormorant Garamond',
    'Libre Baskerville', 'PT Serif', 'EB Garamond', 'Crimson Pro',
    'Bitter', 'Cinzel', 'Georgia Bold', 'Times New Roman Bold',
  ],
  'Bold Display': [
    'Bebas Neue', 'Oswald', 'Anton', 'Archivo Black', 'Righteous',
    'Bungee', 'Syne', 'Rubik', 'Teko', 'Barlow Condensed', 'Impact',
  ],
  'Geometric Tech': [
    'Orbitron', 'Rajdhani', 'Exo 2', 'Audiowide', 'Chakra Petch',
    'Sora', 'Syncopate', 'Michroma', 'Verdana Bold',
  ],
  'Monospace / Cyber': [
    'JetBrains Mono', 'Fira Code', 'Space Mono', 'IBM Plex Mono',
    'Roboto Mono', 'Source Code Pro', 'Consolas Bold', 'Courier New Bold',
  ],
  'Script / Signature': [
    'Pacifico', 'Lobster', 'Dancing Script', 'Great Vibes',
    'Satisfy', 'Permanent Marker', 'Caveat',
  ],
};

const COMP_COUNTS = [1, 2, 3, 4, 6];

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
  const userKey = String(sessionUser?.id || sessionUser?._id || sessionUser?.email || 'guest').replace(/[^a-zA-Z0-9_-]/g, '_');
  const stateStorageKey = `tunemavens_brandkit_state_${userKey}`;
  const historyStorageKey = `tunemavens_brandkit_history_${userKey}`;

  const savedInitial = (() => {
    try {
      const raw = localStorage.getItem(stateStorageKey);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  })();

  const [tab, setTab] = useState('generator');
  const [brandName, setBrandName] = useState(savedInitial?.brandName ?? sessionUser?.brand_name ?? sessionUser?.name ?? '');
  const [tagline, setTagline] = useState(savedInitial?.tagline ?? '');
  const [styleId, setStyleId] = useState(savedInitial?.styleId ?? 'minimal_monogram');
  const [primaryColor, setPrimaryColor] = useState(savedInitial?.primaryColor ?? '#a78bfa');
  const [accentColor, setAccentColor] = useState(savedInitial?.accentColor ?? '#22d3ee');
  const [backgroundMode, setBackgroundMode] = useState(savedInitial?.backgroundMode ?? 'solid'); // 'solid' | 'transparent'
  const [backgroundColor, setBackgroundColor] = useState(savedInitial?.backgroundColor ?? '#080c18');
  const [canvasPreset, setCanvasPreset] = useState(savedInitial?.canvasPreset ?? '2048x2048');
  const [canvasWidth, setCanvasWidth] = useState(savedInitial?.canvasWidth ?? 2048);
  const [canvasHeight, setCanvasHeight] = useState(savedInitial?.canvasHeight ?? 2048);
  const [fontGroups, setFontGroups] = useState(FONT_STYLE_GROUPS);
  const [fontStyle, setFontStyle] = useState(savedInitial?.fontStyle ?? 'Modern Sans');
  const [fontFamily, setFontFamily] = useState(savedInitial?.fontFamily ?? 'Montserrat');
  const [fontRationale, setFontRationale] = useState('');
  const [assessingFont, setAssessingFont] = useState(false);
  const [fontSearchQuery, setFontSearchQuery] = useState('');
  const [searchingFonts, setSearchingFonts] = useState(false);
  const [fontSearchResult, setFontSearchResult] = useState(null);
  const [addingFont, setAddingFont] = useState(false);
  const [compsCount, setCompsCount] = useState(savedInitial?.compsCount ?? 1);
  const [logoPrompt, setLogoPrompt] = useState(savedInitial?.logoPrompt ?? '');
  const [generating, setGenerating] = useState(false);
  const [removingBg, setRemovingBg] = useState(false);
  const [assisting, setAssisting] = useState(false);
  const [error, setError] = useState('');
  const [generatedAsset, setGeneratedAsset] = useState(savedInitial?.generatedComps?.[0] || null);
  const [generatedComps, setGeneratedComps] = useState(Array.isArray(savedInitial?.generatedComps) ? savedInitial.generatedComps : []);
  const [attemptHistory, setAttemptHistory] = useState(() => {
    try {
      const raw = localStorage.getItem(historyStorageKey);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [libraryAssets, setLibraryAssets] = useState([]);
  const [loadingLibrary, setLoadingLibrary] = useState(false);
  const [selectedLibraryIds, setSelectedLibraryIds] = useState([]);
  const [bulkDeleting, setBulkDeleting] = useState(false);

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

  const toggleSelectLibraryAsset = (id) => {
    setSelectedLibraryIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleSelectAllLibrary = () => {
    if (selectedLibraryIds.length === libraryAssets.length && libraryAssets.length > 0) {
      setSelectedLibraryIds([]);
    } else {
      setSelectedLibraryIds(libraryAssets.map((a) => a.id).filter(Boolean));
    }
  };

  const handleBulkDeleteLibrary = async () => {
    if (selectedLibraryIds.length === 0) return;
    if (!window.confirm(`Delete ${selectedLibraryIds.length} selected asset(s) from Brand Assets Library?`)) return;
    setBulkDeleting(true);
    try {
      await socialAiApi.bulkDeleteAssets(selectedLibraryIds);
      setSelectedLibraryIds([]);
      await loadLibrary();
    } catch (err) {
      setError(err?.data?.detail || err?.message || 'Bulk delete failed.');
    } finally {
      setBulkDeleting(false);
    }
  };

  useEffect(() => {
    loadLibrary();
    socialAiApi.listFonts()
      .then((res) => {
        if (res?.catalog && typeof res.catalog === 'object') {
          setFontGroups(res.catalog);
        }
      })
      .catch(() => {});
    socialAiApi.getBrandkitHistory()
      .then((res) => {
        if (Array.isArray(res?.history) && res.history.length > 0) {
          setAttemptHistory(res.history);
          try {
            localStorage.setItem(historyStorageKey, JSON.stringify(res.history.slice(0, 20)));
          } catch {}
        }
      })
      .catch(() => {});
  }, []);

  // Auto-save current workspace inputs & comps so user picks up where they left off
  useEffect(() => {
    try {
      localStorage.setItem(
        stateStorageKey,
        JSON.stringify({
          brandName,
          tagline,
          styleId,
          primaryColor,
          accentColor,
          backgroundMode,
          backgroundColor,
          canvasPreset,
          canvasWidth,
          canvasHeight,
          fontStyle,
          fontFamily,
          compsCount,
          logoPrompt,
          generatedComps: generatedComps.slice(0, 6),
        })
      );
    } catch {}
  }, [brandName, tagline, styleId, primaryColor, accentColor, backgroundMode, backgroundColor, canvasPreset, canvasWidth, canvasHeight, fontStyle, fontFamily, compsCount, logoPrompt, generatedComps]);

  useEffect(() => {
    if (!fontFamily || fontFamily.includes('Bold') || fontFamily === 'Impact' || fontFamily === 'Lucida Console') return;
    const id = 'brandkit-gfont-link';
    let link = document.getElementById(id);
    if (!link) {
      link = document.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      document.head.appendChild(link);
    }
    link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(fontFamily)}:wght@400;700&display=swap`;
  }, [fontFamily]);

  const handleAiAssistPrompt = async () => {
    setAssisting(true);
    try {
      const styleObj = LOGO_STYLES.find((s) => s.id === styleId);
      const res = await socialAiApi.assistField({
        field: 'logo_prompt',
        persona: sessionUser?.persona || sessionUser?.role || 'creator',
        goal: 'brand_awareness',
        brand_name: brandName || 'TuneMavens',
        topic: `${brandName || 'Music Brand'} logo mark${tagline ? ` (${tagline})` : ''}`,
        current_value: logoPrompt.trim(),
        aspect_ratio: `${canvasWidth}x${canvasHeight}`,
        style_name: styleObj?.label || 'Minimalist Monogram',
        font_style: fontStyle,
        background_mode: backgroundMode,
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
    const userConcept = logoPrompt.trim();
    const fullPrompt = userConcept
      ? `${userConcept}${brandName.trim() ? `, for brand '${brandName.trim()}'` : ''}, ${styleObj.suffix}`
      : `${brandName.trim() || 'TuneMavens'} official brand logo mark, ${styleObj.suffix}`;

    setGenerating(true);
    setError('');
    try {
      const presetObj = CANVAS_PRESETS.find((p) => p.id === canvasPreset);
      const ratio = presetObj?.ratio || (canvasWidth === canvasHeight ? '1:1' : canvasWidth > canvasHeight ? '16:9' : '9:16');
      // Generates logo comps at requested canvas dimensions, font & background mode, saved to db.assets (no watermarks)
      const res = await socialAiApi.generateArt(fullPrompt, ratio, 'logo', {
        brand_name: brandName.trim(),
        style_id: styleId,
        primary_color: primaryColor,
        accent_color: accentColor,
        width: Number(canvasWidth) || 2048,
        height: Number(canvasHeight) || 2048,
        background_mode: backgroundMode,
        background_color: backgroundColor,
        font_style: fontStyle,
        font_family: fontFamily,
        comps: Number(compsCount) || 1,
      });
      const list = Array.isArray(res?.assets) && res.assets.length > 0 ? res.assets : (res?.asset ? [res.asset] : []);
      if (list.length > 0) {
        setGeneratedAsset(list[0]);
        setGeneratedComps(list);
        await loadLibrary();

        const historyEntry = {
          id: `bk_${Date.now()}`,
          brand_name: brandName.trim(),
          style_id: styleId,
          primary_color: primaryColor,
          accent_color: accentColor,
          background_mode: backgroundMode,
          background_color: backgroundColor,
          canvas_preset: canvasPreset,
          canvas_width: Number(canvasWidth) || 2048,
          canvas_height: Number(canvasHeight) || 2048,
          font_style: fontStyle,
          font_family: fontFamily,
          comps: Number(compsCount) || 1,
          prompt: logoPrompt.trim() || fullPrompt,
          assets: list,
          created_at: Date.now() / 1000,
        };
        setAttemptHistory((prev) => {
          const next = [historyEntry, ...prev].slice(0, 20);
          try {
            localStorage.setItem(historyStorageKey, JSON.stringify(next));
          } catch {}
          return next;
        });
        socialAiApi.saveBrandkitHistory(historyEntry).catch(() => {});
      }
    } catch (err) {
      setError(err?.data?.detail || err?.message || 'Logo generation failed.');
    } finally {
      setGenerating(false);
    }
  };

  const handleAssessFont = async () => {
    setAssessingFont(true);
    setError('');
    try {
      const styleObj = LOGO_STYLES.find((s) => s.id === styleId);
      const res = await socialAiApi.assistField({
        field: 'font_assessment',
        style_id: styleId,
        style_name: styleObj?.label || '',
        brand_name: brandName.trim() || 'TuneMavens',
        topic: logoPrompt.trim() || brandName.trim(),
      });
      const fa = res?.output?.font_assessment;
      if (fa?.font_style && fontGroups[fa.font_style]) {
        setFontStyle(fa.font_style);
        setFontFamily(fa.font_family || fontGroups[fa.font_style][0]);
        setFontRationale(fa.rationale || '');
      }
    } catch (err) {
      setError(err?.data?.detail || err?.message || 'Font assessment failed.');
    } finally {
      setAssessingFont(false);
    }
  };

  const handleSearchFonts = async () => {
    if (!fontSearchQuery.trim()) return;
    setSearchingFonts(true);
    setError('');
    try {
      const res = await socialAiApi.searchFonts(fontSearchQuery.trim());
      setFontSearchResult(res);
    } catch (err) {
      setError(err?.data?.detail || err?.message || 'Font search failed.');
    } finally {
      setSearchingFonts(false);
    }
  };

  const handleAddAndUseFont = async (name, style = 'Modern Sans') => {
    setAddingFont(true);
    setError('');
    try {
      const res = await socialAiApi.addFont(name, style);
      const added = res?.font || { name, style };
      setFontGroups((prev) => {
        const current = prev[added.style] || [];
        if (current.includes(added.name)) return prev;
        return { ...prev, [added.style]: [added.name, ...current] };
      });
      setFontStyle(added.style);
      setFontFamily(added.name);
      setFontSearchResult(null);
      setFontSearchQuery('');
    } catch (err) {
      setError(err?.data?.detail || err?.message || 'Failed to add Google Font.');
    } finally {
      setAddingFont(false);
    }
  };

  const handleRemoveBg = async (asset) => {
    if (!asset) return;
    setRemovingBg(true);
    setError('');
    try {
      const res = await socialAiApi.removeBackground({
        asset_id: asset.id,
        media_url: asset.media_url,
      });
      if (res?.asset) {
        setGeneratedAsset(res.asset);
        setGeneratedComps((prev) => prev.map((c) => (c.id === asset.id ? res.asset : c)));
        await loadLibrary();
      }
    } catch (err) {
      setError(err?.data?.detail || err?.message || 'Background removal failed.');
    } finally {
      setRemovingBg(false);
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

            {/* Canvas Size Dimensions & Background Controls */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 190px), 1fr))', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#cbd5e1', marginBottom: '6px' }}>
                  Canvas Size Preset
                </label>
                <select
                  value={canvasPreset}
                  onChange={(e) => {
                    const id = e.target.value;
                    setCanvasPreset(id);
                    const found = CANVAS_PRESETS.find((p) => p.id === id);
                    if (found && id !== 'custom') {
                      setCanvasWidth(found.w);
                      setCanvasHeight(found.h);
                    }
                  }}
                  style={inputStyle}
                >
                  {CANVAS_PRESETS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#cbd5e1', marginBottom: '6px' }}>
                    Width (px)
                  </label>
                  <input
                    type="number"
                    min={128}
                    max={4096}
                    value={canvasWidth}
                    onChange={(e) => {
                      setCanvasPreset('custom');
                      setCanvasWidth(Number(e.target.value));
                    }}
                    style={inputStyle}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#cbd5e1', marginBottom: '6px' }}>
                    Height (px)
                  </label>
                  <input
                    type="number"
                    min={128}
                    max={4096}
                    value={canvasHeight}
                    onChange={(e) => {
                      setCanvasPreset('custom');
                      setCanvasHeight(Number(e.target.value));
                    }}
                    style={inputStyle}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#cbd5e1', marginBottom: '6px' }}>
                  Background
                </label>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <select
                    value={backgroundMode}
                    onChange={(e) => setBackgroundMode(e.target.value)}
                    style={{ ...inputStyle, flex: 1 }}
                  >
                    <option value="solid">Solid Color</option>
                    <option value="transparent">Transparent (PNG)</option>
                  </select>
                  {backgroundMode === 'solid' && (
                    <input
                      type="color"
                      title="Background color"
                      value={backgroundColor}
                      onChange={(e) => setBackgroundColor(e.target.value)}
                      style={{ ...inputStyle, width: '44px', padding: '3px', height: '38px', flexShrink: 0 }}
                    />
                  )}
                </div>
              </div>
            </div>

            {/* Font Style, Specific Font, AI Assessment & Comps Count */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 190px), 1fr))', gap: '12px' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px', gap: '6px' }}>
                  <label style={{ fontSize: '12px', fontWeight: 700, color: '#cbd5e1' }}>
                    Font Style
                  </label>
                  <button
                    type="button"
                    onClick={handleAssessFont}
                    disabled={assessingFont}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '2px 7px',
                      borderRadius: '3px',
                      border: `1px solid ${PURPLE}55`,
                      background: `${PURPLE}18`,
                      color: '#ddd6fe',
                      fontSize: '11px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    <RiSparklingLine size={11} />
                    <span>{assessingFont ? 'Assessing...' : 'Suggest Font'}</span>
                  </button>
                </div>
                <select
                  value={fontStyle}
                  onChange={(e) => {
                    const nextStyle = e.target.value;
                    setFontStyle(nextStyle);
                    const list = fontGroups[nextStyle] || [];
                    if (list.length > 0) setFontFamily(list[0]);
                  }}
                  style={inputStyle}
                >
                  {Object.keys(fontGroups).map((fs) => (
                    <option key={fs} value={fs}>
                      {fs}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#cbd5e1', marginBottom: '6px' }}>
                  Specific Font (Google Fonts)
                </label>
                <select value={fontFamily} onChange={(e) => setFontFamily(e.target.value)} style={{ ...inputStyle, fontFamily: fontFamily }}>
                  {(fontGroups[fontStyle] || []).map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#cbd5e1', marginBottom: '6px' }}>
                  Number of Comps
                </label>
                <select value={compsCount} onChange={(e) => setCompsCount(Number(e.target.value))} style={inputStyle}>
                  {COMP_COUNTS.map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? 'Comp' : 'Comps'}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Search Google Fonts / Propose Similar */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '10px 12px', background: 'rgba(2, 6, 23, 0.45)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '3px' }}>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                <input
                  type="text"
                  value={fontSearchQuery}
                  onChange={(e) => setFontSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleSearchFonts();
                    }
                  }}
                  placeholder="Search any font (e.g. Syne, Cinzel, or Gotham / Helvetica for Google Font equivalents)..."
                  style={{ ...inputStyle, flex: '1 1 240px' }}
                />
                <button
                  type="button"
                  onClick={handleSearchFonts}
                  disabled={searchingFonts}
                  style={secondaryBtnStyle}
                >
                  <span>{searchingFonts ? 'Searching...' : 'Search Fonts'}</span>
                </button>
              </div>

              {fontSearchResult && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12px' }}>
                  {fontSearchResult.exact_match ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <span style={{ color: '#34d399', fontWeight: 700 }}>
                        Found Google Font: {fontSearchResult.exact_match.name} ({fontSearchResult.exact_match.style})
                      </span>
                      <button
                        type="button"
                        disabled={addingFont}
                        onClick={() => handleAddAndUseFont(fontSearchResult.exact_match.name, fontSearchResult.exact_match.style)}
                        style={{ ...primaryBtnStyle, padding: '4px 10px', fontSize: '11px' }}
                      >
                        <RiAddLine size={13} />
                        <span>{addingFont ? 'Adding...' : `Add & Use "${fontSearchResult.exact_match.name}"`}</span>
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <span style={{ color: '#fbbf24' }}>
                        No exact Google Font for &ldquo;{fontSearchResult.query}&rdquo;. Similar Google Fonts:
                      </span>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {(fontSearchResult.similar_suggestions || []).map((sug) => (
                          <button
                            key={sug.name}
                            type="button"
                            disabled={addingFont}
                            onClick={() => handleAddAndUseFont(sug.name, sug.style)}
                            style={{ ...secondaryBtnStyle, padding: '5px 10px', fontSize: '11px' }}
                          >
                            <RiAddLine size={12} color={PURPLE} />
                            <span>{sug.name}</span>
                            {sug.reason && <span style={{ color: '#94a3b8' }}>({sug.reason})</span>}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {fontRationale && (
              <div style={{ fontSize: '12px', color: '#c4b5fd', background: 'rgba(167, 139, 250, 0.08)', border: '1px solid rgba(167, 139, 250, 0.25)', padding: '8px 10px', borderRadius: '3px' }}>
                <strong>Font Assessment:</strong> {fontRationale}
              </div>
            )}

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

          {generatedComps.length > 0 && (
            <div style={{ ...cardStyle, display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                <div style={{ fontSize: '14px', fontWeight: 700, color: '#34d399' }}>
                  {generatedComps.length > 1
                    ? `Generated ${generatedComps.length} Comps (${canvasWidth}×${canvasHeight} · ${fontFamily})`
                    : `Saved to Creative Assets Library (${generatedAsset?.width || canvasWidth}×${generatedAsset?.height || canvasHeight} · ${generatedAsset?.background_mode === 'transparent' ? 'Transparent PNG' : 'No Watermark'})`}
                </div>
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: generatedComps.length > 1 ? 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))' : '1fr',
                  gap: '12px',
                }}
              >
                {generatedComps.map((comp, idx) => (
                  <div
                    key={comp.id || idx}
                    style={{
                      background: 'rgba(2, 6, 23, 0.55)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      borderRadius: '3px',
                      padding: '10px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px',
                    }}
                  >
                    <img
                      src={normalizeMediaUrl(comp.media_url)}
                      alt={comp.prompt}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = buildLogoFallbackSrc(brandName);
                      }}
                      style={{
                        width: '100%',
                        maxHeight: generatedComps.length > 1 ? '220px' : '320px',
                        objectFit: 'contain',
                        borderRadius: '3px',
                        background: comp.background_mode === 'transparent' ? CHECKERBOARD_BG : '#020617',
                      }}
                    />
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '6px' }}>
                      <div style={{ minWidth: 0, flex: '1 1 140px' }}>
                        <div style={{ fontSize: '12px', fontWeight: 700, color: '#ddd6fe' }}>
                          Comp #{comp.comp_index || idx + 1} · {comp.comp_label || 'Core Concept'}
                        </div>
                        <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                          {comp.font_family || fontFamily}{comp.comp_rationale ? ` — ${comp.comp_rationale}` : ''}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {comp.background_mode !== 'transparent' && (
                          <button
                            type="button"
                            onClick={() => handleRemoveBg(comp)}
                            disabled={removingBg}
                            style={{ ...secondaryBtnStyle, padding: '6px 10px', fontSize: '12px' }}
                          >
                            <span>{removingBg ? 'Removing...' : 'Remove Bg'}</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleUseAssetAndReturn(comp)}
                          style={{ ...primaryBtnStyle, padding: '6px 12px', fontSize: '12px' }}
                        >
                          <RiCheckLine size={14} />
                          <span>{activeReturn?.returnTab ? 'Use & Return' : 'Use Logo'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Previous Attempts & Prompts */}
          {attemptHistory.length > 0 && (
            <div style={{ ...cardStyle, display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ fontSize: '15px', fontWeight: 800, color: '#f8fafc' }}>
                Previous Attempts &amp; Prompts ({attemptHistory.length})
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {attemptHistory.slice(0, 8).map((entry, idx) => (
                  <div
                    key={entry.id || idx}
                    style={{
                      padding: '10px 12px',
                      borderRadius: '3px',
                      background: 'rgba(2, 6, 23, 0.55)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '10px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: '1 1 260px', minWidth: 0 }}>
                      {entry.assets?.[0]?.media_url && (
                        <img
                          src={normalizeMediaUrl(entry.assets[0].media_url)}
                          alt={entry.prompt}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = buildLogoFallbackSrc(entry.brand_name);
                          }}
                          style={{ width: '44px', height: '44px', objectFit: 'cover', borderRadius: '3px', flexShrink: 0, background: '#0f172a' }}
                        />
                      )}
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: '12px', fontWeight: 700, color: '#f8fafc' }}>
                          {entry.brand_name || 'Brand'} · {entry.style_id} · {entry.font_family} · {entry.comps || 1} comp(s)
                        </div>
                        <div style={{ fontSize: '12px', color: '#94a3b8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {entry.prompt}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setBrandName(entry.brand_name || '');
                        setStyleId(entry.style_id || 'minimal_monogram');
                        setPrimaryColor(entry.primary_color || '#a78bfa');
                        setAccentColor(entry.accent_color || '#22d3ee');
                        setBackgroundMode(entry.background_mode || 'solid');
                        setBackgroundColor(entry.background_color || '#080c18');
                        setCanvasPreset(entry.canvas_preset || '2048x2048');
                        setCanvasWidth(entry.canvas_width || 2048);
                        setCanvasHeight(entry.canvas_height || 2048);
                        if (entry.font_style && fontGroups[entry.font_style]) setFontStyle(entry.font_style);
                        if (entry.font_family) setFontFamily(entry.font_family);
                        setCompsCount(entry.comps || 1);
                        setLogoPrompt(entry.prompt || '');
                        if (Array.isArray(entry.assets) && entry.assets.length > 0) {
                          setGeneratedComps(entry.assets);
                          setGeneratedAsset(entry.assets[0]);
                        }
                      }}
                      style={{ ...secondaryBtnStyle, padding: '6px 12px', fontSize: '12px' }}
                    >
                      Restore Prompt &amp; Comps
                    </button>
                  </div>
                ))}
              </div>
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
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
              {libraryAssets.length > 0 && (
                <button type="button" onClick={toggleSelectAllLibrary} style={secondaryBtnStyle}>
                  <span>{selectedLibraryIds.length === libraryAssets.length ? 'Deselect All' : 'Select All'}</span>
                </button>
              )}
              {selectedLibraryIds.length > 0 && (
                <button
                  type="button"
                  onClick={handleBulkDeleteLibrary}
                  disabled={bulkDeleting}
                  style={{ ...secondaryBtnStyle, borderColor: 'rgba(244,63,94,0.5)', color: '#fda4af', background: 'rgba(244,63,94,0.14)' }}
                >
                  <RiDeleteBinLine size={14} />
                  <span>{bulkDeleting ? 'Deleting...' : `Delete Selected (${selectedLibraryIds.length})`}</span>
                </button>
              )}
              <button type="button" onClick={() => setTab('generator')} style={secondaryBtnStyle}>
                <RiAddLine size={14} /> Create New Logo
              </button>
            </div>
          </div>

          {loadingLibrary ? (
            <div style={{ color: '#94a3b8', fontSize: '13px' }}>Loading brand assets...</div>
          ) : libraryAssets.length === 0 ? (
            <div style={{ color: '#94a3b8', fontSize: '13px' }}>No brand assets yet. Generate your first logo in the Generator tab.</div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '12px' }}>
              {libraryAssets.map((asset) => {
                const isSelected = selectedLibraryIds.includes(asset.id);
                return (
                  <div
                    key={asset.id}
                    style={{
                      background: 'rgba(2, 6, 23, 0.55)',
                      border: isSelected ? `1px solid ${PURPLE}` : '1px solid rgba(255,255,255,0.08)',
                      borderRadius: '3px',
                      padding: '10px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                    }}
                  >
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: isSelected ? '#ddd6fe' : '#94a3b8', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelectLibraryAsset(asset.id)}
                      />
                      <span>{isSelected ? 'Selected' : 'Select'}</span>
                    </label>
                    <img
                      src={normalizeMediaUrl(asset.media_url)}
                      alt={asset.prompt}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = buildLogoFallbackSrc(brandName);
                      }}
                      style={{ width: '100%', height: '140px', objectFit: 'cover', borderRadius: '3px', background: asset.background_mode === 'transparent' ? CHECKERBOARD_BG : '#0f172a' }}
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
                );
              })}
            </div>
          )}
        </div>
      )}
    </WizardShell>
  );
}
