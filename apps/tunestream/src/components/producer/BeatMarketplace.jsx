import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  RiMusic2Fill, RiPlayFill, RiPauseFill, RiUploadCloud2Fill, RiCloseLine,
  RiCheckDoubleFill, RiLockFill, RiDownloadLine, RiShieldCheckFill,
  RiSearchLine, RiCoinFill, RiDeleteBinLine, RiPaletteFill, RiUploadFill,
  RiSparklingFill, RiExternalLinkLine, RiFileTextFill, RiDiscFill
} from 'react-icons/ri';
import { beatsApi, getApiBase, normalizeMediaUrl, tokenStore } from '../../lib/api';
import { initPlaybackSync, broadcastPlaybackStart, broadcastPlaybackStop } from '../../lib/playbackSync.js';
import { useRegion } from '../../RegionContext';

const GENRES = ['All', 'Afro-Tech', 'Amapiano', 'Afrobeats', 'Afro-Soul', 'Hip-Hop / Drill', 'Trap', 'R&B', 'Electronic'];
const MUSICAL_KEYS = ['C Minor', 'C# Minor', 'D Minor', 'Eb Minor', 'E Minor', 'F Minor', 'F# Minor', 'G Minor', 'Ab Minor', 'A Minor', 'Bb Minor', 'B Minor', 'C Major', 'G Major', 'D Major', 'A Major'];

export default function BeatMarketplace({
  sessionUser,
  userCredits,
  setUserCredits,
  onPlayTrack,
  onOpenCreditReload,
  onRequireAuth,
  initialView = 'catalog',
  appMode = 'portal',
}) {
  const { formatPrice } = useRegion() || { formatPrice: (v) => `$${Number(v || 0).toFixed(2)}` };
  const [viewMode, setViewMode] = useState(initialView); // 'catalog' | 'upload' | 'purchases' | 'mine'
  const [beats, setBeats] = useState([]);
  const [myPurchases, setMyPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [genreFilter, setGenreFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [playingId, setPlayingId] = useState(null);
  const audioRef = useRef(null);

  // Checkout Modal State
  const [checkoutState, setCheckoutState] = useState(null); // { beat, tier, tierLabel, priceUsd }
  const [artistStageName, setArtistStageName] = useState(sessionUser?.artist_name || sessionUser?.name || '');
  const [projectTitle, setProjectTitle] = useState('');
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [checkoutResult, setCheckoutResult] = useState(null);
  const [notice, setNotice] = useState(null);

  // Upload Wizard State (with separated Artwork & Background Upload Tracker)
  const [title, setTitle] = useState('');
  const [bpm, setBpm] = useState(124);
  const [musicalKey, setMusicalKey] = useState('F# Minor');
  const [genre, setGenre] = useState('Afro-Tech');
  const [mood, setMood] = useState('Energetic / Club');
  const [tagsInput, setTagsInput] = useState('afro-tech, stems, 24-bit');
  const [description, setDescription] = useState('');
  const [leaseUsd, setLeaseUsd] = useState(45);
  const [stemsUsd, setStemsUsd] = useState(180);
  const [buyoutUsd, setBuyoutUsd] = useState(750);

  // Separated Artwork State
  const [artworkMode, setArtworkMode] = useState('gradient'); // 'gradient' | 'upload' | 'ai'
  const [artworkUrl, setArtworkUrl] = useState('');
  const [aiArtPrompt, setAiArtPrompt] = useState('');
  const [isGeneratingArt, setIsGeneratingArt] = useState(false);

  // Audio & Stems URLs (populated by background upload tracker)
  const [audioUrl, setAudioUrl] = useState('');
  const [wavUrl, setWavUrl] = useState('');
  const [stemsUrl, setStemsUrl] = useState('');
  const [submittingBeat, setSubmittingBeat] = useState(false);

  // Background Upload Tracker State
  const [uploadQueue, setUploadQueue] = useState([]);
  const [showTracker, setShowTracker] = useState(false);
  const uploadPromisesRef = useRef({});

  const loadBeats = async () => {
    setLoading(true);
    try {
      const res = await beatsApi.listBeats({
        genre: genreFilter !== 'All' ? genreFilter : undefined,
        q: searchQuery.trim() || undefined,
        mine: viewMode === 'mine',
      });
      setBeats(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      setNotice({ type: 'error', text: err.message || 'Failed to load Beat Marketplace.' });
    } finally {
      setLoading(false);
    }
  };

  const loadMyPurchases = async () => {
    if (!sessionUser) return;
    try {
      const res = await beatsApi.listMyPurchases();
      setMyPurchases(Array.isArray(res?.data) ? res.data : []);
    } catch (_) {}
  };

  useEffect(() => {
    loadBeats();
  }, [genreFilter, viewMode]);

  useEffect(() => {
    if (viewMode === 'purchases' && sessionUser) {
      loadMyPurchases();
    }
  }, [viewMode, sessionUser]);

  useEffect(() => {
    const cleanupSync = initPlaybackSync({
      isBackend: true,
      onStopRemotePlayback: () => {
        if (audioRef.current && !audioRef.current.paused) {
          audioRef.current.pause();
          setPlayingId(null);
        }
      },
    });
    return () => {
      cleanupSync();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const handleTogglePlay = (beat) => {
    const src = normalizeMediaUrl(beat.audio_url || beat.audioUrl);
    if (onPlayTrack) {
      onPlayTrack({
        id: beat.id,
        title: beat.title,
        artist: beat.producer_name || 'Verified Producer',
        album: `Beat Marketplace · ${beat.bpm} BPM · ${beat.musical_key || beat.key}`,
        genre: beat.genre,
        duration: beat.duration || '3:15',
        cover: normalizeMediaUrl(beat.artwork_url) || '/uploads/artwork/674a412e-1be4-44ba-8125-e7aa4190b437.jpg',
        coverArt: normalizeMediaUrl(beat.artwork_url) || '/uploads/artwork/674a412e-1be4-44ba-8125-e7aa4190b437.jpg',
        audioUrl: src,
      });
      setPlayingId(beat.id);
      return;
    }

    if (playingId === beat.id && audioRef.current) {
      audioRef.current.pause();
      broadcastPlaybackStop();
      setPlayingId(null);
      return;
    }
    if (audioRef.current) audioRef.current.pause();
    const audio = new Audio(src);
    audio.crossOrigin = 'anonymous';
    const isRegistered = Boolean(sessionUser && (sessionUser.id || sessionUser._id || sessionUser.email));
    const previewLimit = isRegistered ? 999999 : 30;
    audio.ontimeupdate = () => {
      if (!isRegistered && audio.currentTime >= previewLimit) {
        audio.pause();
        audio.currentTime = previewLimit;
        setPlayingId(null);
        broadcastPlaybackStop();
        setNotice({ type: 'error', text: '30s guest preview ended. Sign in for full lossless beat streaming.' });
      }
    };
    audio.onended = () => {
      setPlayingId(null);
      broadcastPlaybackStop();
    };
    audio.play().then(() => broadcastPlaybackStart('backend', beat)).catch(() => {});
    audioRef.current = audio;
    setPlayingId(beat.id);
  };

  const enqueueBackgroundUpload = ({ id, file, folder, kind, label, onComplete }) => {
    const uploadId = id || `beat_upl_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setUploadQueue((prev) => [
      ...prev.filter((u) => u.id !== uploadId),
      { id: uploadId, fileName: label || file.name, kind, progress: 0, status: 'uploading', url: '', error: null },
    ]);
    setShowTracker(true);

    const promise = new Promise((resolve) => {
      try {
        const xhr = new XMLHttpRequest();
        const formData = new FormData();
        formData.append('file', file);
        formData.append('folder', folder);
        formData.append('title', label || file.name);
        if (sessionUser?.subdomain) formData.append('subdomain', sessionUser.subdomain);

        xhr.upload.onprogress = (evt) => {
          if (evt.lengthComputable) {
            const pct = Math.min(99, Math.round((evt.loaded / evt.total) * 100));
            setUploadQueue((prev) => prev.map((u) => (u.id === uploadId ? { ...u, progress: pct } : u)));
          }
        };
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            let data = {};
            try { data = JSON.parse(xhr.responseText || '{}'); } catch (_) {}
            const finalUrl = data.url || data.public_url || data.asset?.media_url || '';
            setUploadQueue((prev) => prev.map((u) => (u.id === uploadId ? { ...u, progress: 100, status: 'completed', url: finalUrl } : u)));
            if (typeof onComplete === 'function' && finalUrl) onComplete(finalUrl);
            resolve(finalUrl);
          } else {
            setUploadQueue((prev) => prev.map((u) => (u.id === uploadId ? { ...u, status: 'failed', error: `HTTP ${xhr.status}` } : u)));
            resolve('');
          }
        };
        xhr.onerror = () => {
          setUploadQueue((prev) => prev.map((u) => (u.id === uploadId ? { ...u, status: 'failed', error: 'Network error' } : u)));
          resolve('');
        };

        xhr.open('POST', `${getApiBase()}/api/storage/upload`, true);
        const token = tokenStore.get();
        if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`);
        xhr.send(formData);
      } catch (err) {
        setUploadQueue((prev) => prev.map((u) => (u.id === uploadId ? { ...u, status: 'failed', error: err.message } : u)));
        resolve('');
      }
    });

    uploadPromisesRef.current[uploadId] = promise;
    return promise;
  };

  const handleGenerateAiArt = async () => {
    setIsGeneratingArt(true);
    try {
      const prompt = aiArtPrompt.trim() || `Futuristic ${genre} instrumental beat cover art for "${title || 'Studio Master'}", neon cyberpunk vinyl aesthetic`;
      const token = tokenStore.get();
      const res = await fetch(`${getApiBase()}/api/ai/generate-art`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ prompt, style: 'album_cover' }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.detail || 'AI art generation failed');
      const generated = data.url || data.image_url || data.artwork_url || '';
      if (generated) {
        setArtworkUrl(generated);
        setArtworkMode('ai');
        setNotice({ type: 'success', text: 'AI cover artwork generated and separated from audio uploads.' });
      }
    } catch (err) {
      setNotice({ type: 'error', text: err.message || 'AI artwork generation failed.' });
    } finally {
      setIsGeneratingArt(false);
    }
  };

  const handlePublishBeat = async (e) => {
    e.preventDefault();
    if (!sessionUser) {
      if (onRequireAuth) onRequireAuth();
      setNotice({ type: 'error', text: 'Sign in required to publish beats to the Beat Marketplace.' });
      return;
    }
    if (!title.trim()) {
      setNotice({ type: 'error', text: 'Please enter a beat title.' });
      return;
    }

    setSubmittingBeat(true);
    setNotice(null);
    try {
      const pending = Object.values(uploadPromisesRef.current || {});
      if (pending.length > 0) {
        await Promise.all(pending);
      }
      if (!audioUrl.trim()) {
        throw new Error('Please upload a preview/master audio file (or paste an audio URL) before publishing.');
      }

      const res = await beatsApi.createBeat({
        title: title.trim(),
        bpm: Number(bpm) || 120,
        musical_key: musicalKey,
        genre,
        mood,
        tags: tagsInput.split(',').map((t) => t.trim()).filter(Boolean),
        artwork_mode: artworkMode,
        artwork_url: artworkMode === 'gradient' ? '' : artworkUrl.trim(),
        audio_url: audioUrl.trim(),
        wav_url: wavUrl.trim() || audioUrl.trim(),
        stems_url: stemsUrl.trim() || wavUrl.trim() || audioUrl.trim(),
        lease_usd: Number(leaseUsd) || 45,
        stems_usd: Number(stemsUsd) || 180,
        buyout_usd: Number(buyoutUsd) || 750,
        description: description.trim(),
      });

      setNotice({
        type: 'success',
        text: res?.message || `Beat "${title}" published and reconciled with your Producer EPK!`,
      });
      setTitle('');
      setAudioUrl('');
      setWavUrl('');
      setStemsUrl('');
      setArtworkUrl('');
      setUploadQueue([]);
      uploadPromisesRef.current = {};
      setViewMode('catalog');
      await loadBeats();
    } catch (err) {
      setNotice({ type: 'error', text: err.message || 'Failed to publish beat.' });
    } finally {
      setSubmittingBeat(false);
    }
  };

  const openLicenseCheckout = (beat, tier, tierLabel, priceUsd) => {
    if (!sessionUser) {
      if (onRequireAuth) onRequireAuth();
      setNotice({ type: 'error', text: 'Sign in or register to license beats and download 24-bit WAV stems.' });
      return;
    }
    setCheckoutResult(null);
    setCheckoutState({ beat, tier, tierLabel, priceUsd });
  };

  const handleConfirmPurchase = async () => {
    if (!checkoutState) return;
    setCheckoutBusy(true);
    setNotice(null);
    try {
      const res = await beatsApi.purchaseBeat(checkoutState.beat.id, {
        tier: checkoutState.tier,
        payment_method: 'wallet',
        artist_stage_name: artistStageName,
        project_title: projectTitle,
      });
      setCheckoutResult(res);
      if (typeof res?.new_credits === 'number' && typeof setUserCredits === 'function') {
        setUserCredits(res.new_credits);
      }
      await loadBeats();
      await loadMyPurchases();
    } catch (err) {
      const msg = err?.message || 'Purchase failed.';
      setNotice({ type: 'error', text: msg });
      if ((err?.status === 402 || msg.toLowerCase().includes('credit')) && typeof onOpenCreditReload === 'function') {
        setCheckoutState(null);
        onOpenCreditReload();
      }
    } finally {
      setCheckoutBusy(false);
    }
  };

  const handleDeleteBeat = async (beatId) => {
    try {
      await beatsApi.deleteBeat(beatId);
      setNotice({ type: 'success', text: 'Beat removed from marketplace and synced with Producer EPK.' });
      await loadBeats();
    } catch (err) {
      setNotice({ type: 'error', text: err.message || 'Failed to delete beat.' });
    }
  };

  const epkHref = (sub) => {
    if (!sub) return '#/epk/brian-omondi?persona=producer';
    return appMode === 'tunestream' ? `#/epk/${sub}?persona=producer` : `/epk/${sub}?persona=producer`;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }} data-testid="beat-marketplace-root">
      {/* Header Banner */}
      <div style={{
        padding: '24px',
        background: 'linear-gradient(135deg, rgba(236,72,153,0.14) 0%, rgba(15,23,42,0.95) 100%)',
        border: '1px solid rgba(236,72,153,0.32)',
        borderRadius: '6px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '16px',
      }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(236,72,153,0.18)', color: '#f472b6', padding: '4px 10px', borderRadius: '4px', fontSize: '11px', fontWeight: 900, textTransform: 'uppercase', marginBottom: '8px' }}>
            <RiMusic2Fill size={13} /> Producer Beat Marketplace · TuneMavens &amp; TuneStream
          </div>
          <h1 style={{ fontSize: '24px', fontWeight: 900, color: '#fff', margin: '0 0 6px' }}>
            24-Bit Beat Store, Multitrack Stems &amp; Instant Split Cascade Licensing
          </h1>
          <p style={{ fontSize: '13px', color: '#cbd5e1', margin: 0, maxWidth: '720px' }}>
            Stream lossless producer instrumentals, license MP3 Leases, 24-Bit WAV Stems, or Exclusive Buyouts with automated SIG-SHA256 contracts and instant Producer EPK sync.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button type="button" onClick={() => setViewMode('catalog')} style={{ padding: '9px 14px', borderRadius: '4px', fontWeight: 800, fontSize: '12px', cursor: 'pointer', border: viewMode === 'catalog' ? '1px solid #ec4899' : '1px solid rgba(255,255,255,0.15)', background: viewMode === 'catalog' ? '#ec4899' : 'rgba(255,255,255,0.04)', color: '#fff' }}>
            🎹 Browse Beats
          </button>
          <button type="button" data-testid="beat-marketplace-upload-tab" onClick={() => setViewMode('upload')} style={{ padding: '9px 14px', borderRadius: '4px', fontWeight: 800, fontSize: '12px', cursor: 'pointer', border: viewMode === 'upload' ? '1px solid #00f2fe' : '1px solid rgba(255,255,255,0.15)', background: viewMode === 'upload' ? '#00f2fe' : 'rgba(255,255,255,0.04)', color: viewMode === 'upload' ? '#060813' : '#fff' }}>
            <RiUploadCloud2Fill style={{ verticalAlign: 'middle', marginRight: '4px' }} /> Upload Beat
          </button>
          {sessionUser && (
            <>
              <button type="button" onClick={() => setViewMode('mine')} style={{ padding: '9px 14px', borderRadius: '4px', fontWeight: 800, fontSize: '12px', cursor: 'pointer', border: viewMode === 'mine' ? '1px solid #a855f7' : '1px solid rgba(255,255,255,0.15)', background: viewMode === 'mine' ? '#a855f7' : 'rgba(255,255,255,0.04)', color: '#fff' }}>
                🎛️ My Beats
              </button>
              <button type="button" onClick={() => setViewMode('purchases')} style={{ padding: '9px 14px', borderRadius: '4px', fontWeight: 800, fontSize: '12px', cursor: 'pointer', border: viewMode === 'purchases' ? '1px solid #10b981' : '1px solid rgba(255,255,255,0.15)', background: viewMode === 'purchases' ? '#10b981' : 'rgba(255,255,255,0.04)', color: viewMode === 'purchases' ? '#060813' : '#fff' }}>
                📜 My Licenses ({myPurchases.length})
              </button>
            </>
          )}
        </div>
      </div>

      {notice && (
        <div style={{
          padding: '12px 16px',
          borderRadius: '4px',
          fontSize: '13px',
          fontWeight: 700,
          background: notice.type === 'error' ? 'rgba(239,68,68,0.14)' : 'rgba(16,185,129,0.14)',
          border: `1px solid ${notice.type === 'error' ? '#ef4444' : '#10b981'}`,
          color: notice.type === 'error' ? '#fecaca' : '#a7f3d0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <span>{notice.text}</span>
          <button type="button" onClick={() => setNotice(null)} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer' }}><RiCloseLine size={16} /></button>
        </div>
      )}

      {/* VIEW 1: UPLOAD BEAT WIZARD (Artwork Separated + Background Upload Tracker) */}
      {viewMode === 'upload' && (
        <form onSubmit={handlePublishBeat} style={{ background: '#0a0f1f', border: '1px solid rgba(0,242,254,0.28)', borderRadius: '6px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }} data-testid="beat-upload-wizard">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 900, color: '#fff' }}>Publish Beat to Marketplace &amp; Producer EPK</h2>
              <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#94a3b8' }}>
                Artwork selection is separated from audio &amp; stem uploads, which run in the background with live Upload Tracker progress.
              </p>
            </div>
            {!sessionUser && (
              <button type="button" onClick={() => onRequireAuth && onRequireAuth()} style={{ background: '#ec4899', color: '#fff', border: 'none', padding: '8px 14px', borderRadius: '4px', fontWeight: 800, fontSize: '12px', cursor: 'pointer' }}>
                Sign In to Publish
              </button>
            )}
          </div>

          {/* Step A: Separated Artwork Studio */}
          <div style={{ background: '#070b16', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', padding: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
              <div style={{ fontSize: '13px', fontWeight: 900, color: '#fff' }}>🎨 1. Beat Cover Artwork (Separated from Audio Uploads)</div>
              <div style={{ display: 'flex', gap: '6px' }}>
                {[
                  { id: 'gradient', label: 'EPK Gradient', icon: RiPaletteFill },
                  { id: 'upload', label: 'Upload Artwork', icon: RiUploadFill },
                  { id: 'ai', label: 'AI Cover Art', icon: RiSparklingFill },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setArtworkMode(m.id)}
                    style={{
                      padding: '6px 10px',
                      borderRadius: '4px',
                      fontSize: '11px',
                      fontWeight: 800,
                      cursor: 'pointer',
                      border: 'none',
                      background: artworkMode === m.id ? '#00f2fe' : 'rgba(255,255,255,0.06)',
                      color: artworkMode === m.id ? '#060813' : '#cbd5e1',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px',
                    }}
                  >
                    <m.icon size={13} /> {m.label}
                  </button>
                ))}
              </div>
            </div>

            {artworkMode === 'upload' && (
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    enqueueBackgroundUpload({
                      id: `art_${Date.now()}`,
                      file: f,
                      folder: 'artwork',
                      kind: 'Cover Artwork (Separated)',
                      label: f.name,
                      onComplete: (url) => setArtworkUrl(url),
                    });
                  }}
                  style={{ color: '#cbd5e1', fontSize: '12px' }}
                />
                {artworkUrl && <img src={normalizeMediaUrl(artworkUrl)} alt="Beat Artwork" style={{ width: '52px', height: '52px', borderRadius: '4px', objectFit: 'cover', border: '1px solid #00f2fe' }} />}
              </div>
            )}

            {artworkMode === 'ai' && (
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <input
                  type="text"
                  value={aiArtPrompt}
                  onChange={(e) => setAiArtPrompt(e.target.value)}
                  placeholder="Describe AI beat cover art (e.g. Neon Nairobi Afro-Tech studio)..."
                  style={{ flex: 1, minWidth: '220px', background: '#0d1326', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', padding: '8px 12px', borderRadius: '4px', fontSize: '12px' }}
                />
                <button type="button" disabled={isGeneratingArt} onClick={handleGenerateAiArt} style={{ background: '#a855f7', color: '#fff', border: 'none', padding: '8px 14px', borderRadius: '4px', fontWeight: 800, fontSize: '12px', cursor: 'pointer' }}>
                  {isGeneratingArt ? 'Generating...' : 'Generate AI Cover'}
                </button>
              </div>
            )}

            {artworkMode === 'gradient' && (
              <div style={{ fontSize: '12px', color: '#94a3b8' }}>
                Uses your Producer EPK ambient theme gradient automatically — no image upload required.
              </div>
            )}
          </div>

          {/* Step B: Background Audio & Stems Uploads */}
          <div style={{ background: '#070b16', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', padding: '16px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: '#00f2fe', marginBottom: '6px' }}>
                2A. Preview / Lease Audio (MP3/WAV) *
              </label>
              <input
                type="file"
                accept="audio/*"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  enqueueBackgroundUpload({
                    id: `beat_aud_${Date.now()}`,
                    file: f,
                    folder: 'audio',
                    kind: 'Beat Preview / Lease Audio',
                    label: f.name,
                    onComplete: (url) => setAudioUrl(url),
                  });
                }}
                style={{ color: '#cbd5e1', fontSize: '11.5px', width: '100%' }}
              />
              {audioUrl && <div style={{ fontSize: '11px', color: '#4ade80', marginTop: '4px' }}>✓ Ready: {audioUrl.split('/').pop()}</div>}
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: '#a855f7', marginBottom: '6px' }}>
                2B. 24-Bit WAV Master (Optional)
              </label>
              <input
                type="file"
                accept=".wav,.flac,.aiff,audio/*"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  enqueueBackgroundUpload({
                    id: `beat_wav_${Date.now()}`,
                    file: f,
                    folder: 'audio',
                    kind: '24-Bit WAV Master',
                    label: f.name,
                    onComplete: (url) => setWavUrl(url),
                  });
                }}
                style={{ color: '#cbd5e1', fontSize: '11.5px', width: '100%' }}
              />
              {wavUrl && <div style={{ fontSize: '11px', color: '#4ade80', marginTop: '4px' }}>✓ Ready: {wavUrl.split('/').pop()}</div>}
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: '#ec4899', marginBottom: '6px' }}>
                2C. Multitrack Stems Package (ZIP/WAV)
              </label>
              <input
                type="file"
                accept=".zip,.rar,.7z,.wav,audio/*"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  enqueueBackgroundUpload({
                    id: `beat_stems_${Date.now()}`,
                    file: f,
                    folder: 'stems',
                    kind: 'Multitrack Stems ZIP',
                    label: f.name,
                    onComplete: (url) => setStemsUrl(url),
                  });
                }}
                style={{ color: '#cbd5e1', fontSize: '11.5px', width: '100%' }}
              />
              {stemsUrl && <div style={{ fontSize: '11px', color: '#4ade80', marginTop: '4px' }}>✓ Ready: {stemsUrl.split('/').pop()}</div>}
            </div>
          </div>

          {/* Step C: Metadata & 3-Tier Licensing */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#cbd5e1', display: 'block', marginBottom: '4px' }}>Beat Title *</label>
              <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Kilimani Log Drum 124" style={{ width: '100%', background: '#0d1326', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', padding: '8px 10px', borderRadius: '4px', fontSize: '12.5px' }} />
            </div>
            <div>
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#cbd5e1', display: 'block', marginBottom: '4px' }}>BPM *</label>
              <input type="number" min="40" max="260" value={bpm} onChange={(e) => setBpm(e.target.value)} style={{ width: '100%', background: '#0d1326', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', padding: '8px 10px', borderRadius: '4px', fontSize: '12.5px' }} />
            </div>
            <div>
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#cbd5e1', display: 'block', marginBottom: '4px' }}>Musical Key</label>
              <select value={musicalKey} onChange={(e) => setMusicalKey(e.target.value)} style={{ width: '100%', background: '#0d1326', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', padding: '8px 10px', borderRadius: '4px', fontSize: '12.5px' }}>
                {MUSICAL_KEYS.map((k) => <option key={k} value={k}>{k}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#cbd5e1', display: 'block', marginBottom: '4px' }}>Genre</label>
              <select value={genre} onChange={(e) => setGenre(e.target.value)} style={{ width: '100%', background: '#0d1326', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', padding: '8px 10px', borderRadius: '4px', fontSize: '12.5px' }}>
                {GENRES.filter((g) => g !== 'All').map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#cbd5e1', display: 'block', marginBottom: '4px' }}>MP3 Lease (USD)</label>
              <input type="number" min="5" value={leaseUsd} onChange={(e) => setLeaseUsd(e.target.value)} style={{ width: '100%', background: '#0d1326', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', padding: '8px 10px', borderRadius: '4px', fontSize: '12.5px' }} />
            </div>
            <div>
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#cbd5e1', display: 'block', marginBottom: '4px' }}>WAV + Stems (USD)</label>
              <input type="number" min="10" value={stemsUsd} onChange={(e) => setStemsUsd(e.target.value)} style={{ width: '100%', background: '#0d1326', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', padding: '8px 10px', borderRadius: '4px', fontSize: '12.5px' }} />
            </div>
            <div>
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#cbd5e1', display: 'block', marginBottom: '4px' }}>Exclusive Buyout (USD)</label>
              <input type="number" min="25" value={buyoutUsd} onChange={(e) => setBuyoutUsd(e.target.value)} style={{ width: '100%', background: '#0d1326', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', padding: '8px 10px', borderRadius: '4px', fontSize: '12.5px' }} />
            </div>
            <div>
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#cbd5e1', display: 'block', marginBottom: '4px' }}>Mood / Tags</label>
              <input type="text" value={tagsInput} onChange={(e) => setTagsInput(e.target.value)} style={{ width: '100%', background: '#0d1326', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', padding: '8px 10px', borderRadius: '4px', fontSize: '12.5px' }} />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <button type="button" onClick={() => setViewMode('catalog')} style={{ padding: '10px 16px', background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', color: '#cbd5e1', borderRadius: '4px', fontWeight: 700, cursor: 'pointer' }}>
              Cancel
            </button>
            <button type="submit" disabled={submittingBeat} data-testid="beat-publish-submit" style={{ padding: '10px 20px', background: '#ec4899', border: 'none', color: '#fff', borderRadius: '4px', fontWeight: 900, cursor: 'pointer' }}>
              {submittingBeat ? 'Publishing & Syncing EPK...' : '🚀 Publish Beat to Marketplace & EPK'}
            </button>
          </div>
        </form>
      )}

      {/* VIEW 2: MY PURCHASES & LICENSES */}
      {viewMode === 'purchases' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }} data-testid="beat-my-purchases">
          {myPurchases.length === 0 ? (
            <div style={{ padding: '32px', textAlign: 'center', background: '#0a0f1f', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '6px', color: '#94a3b8' }}>
              No beat licenses purchased yet. Browse the Beat Marketplace to license 24-bit instrumentals &amp; stems.
            </div>
          ) : (
            myPurchases.map((p) => (
              <div key={p.id} style={{ background: '#0a0f1f', border: '1px solid rgba(16,185,129,0.28)', borderRadius: '6px', padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <div style={{ fontSize: '15px', fontWeight: 900, color: '#fff' }}>{p.beat_title}</div>
                  <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>
                    Producer: <strong style={{ color: '#cbd5e1' }}>{p.producer_name}</strong> · Tier: <strong style={{ color: '#10b981' }}>{p.tier_label}</strong> · Order: <code>{p.order_reference}</code>
                  </div>
                  <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>
                    <RiShieldCheckFill style={{ color: '#10b981', verticalAlign: 'middle' }} /> Contract Signature: <code>{p.signature_hash}</code>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {p.download_urls?.mp3 && (
                    <a href={normalizeMediaUrl(p.download_urls.mp3)} target="_blank" rel="noreferrer" style={{ padding: '7px 12px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.18)', borderRadius: '4px', color: '#fff', fontSize: '11.5px', fontWeight: 700, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                      <RiDownloadLine /> MP3
                    </a>
                  )}
                  {p.download_urls?.wav && (
                    <a href={normalizeMediaUrl(p.download_urls.wav)} target="_blank" rel="noreferrer" style={{ padding: '7px 12px', background: 'rgba(0,242,254,0.12)', border: '1px solid rgba(0,242,254,0.35)', borderRadius: '4px', color: '#00f2fe', fontSize: '11.5px', fontWeight: 800, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                      <RiDownloadLine /> 24-Bit WAV
                    </a>
                  )}
                  {p.download_urls?.stems && (
                    <a href={normalizeMediaUrl(p.download_urls.stems)} target="_blank" rel="noreferrer" style={{ padding: '7px 12px', background: 'rgba(236,72,153,0.16)', border: '1px solid rgba(236,72,153,0.4)', borderRadius: '4px', color: '#f472b6', fontSize: '11.5px', fontWeight: 800, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                      <RiDownloadLine /> Stems ZIP
                    </a>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* VIEW 3: CATALOG / MY BEATS */}
      {(viewMode === 'catalog' || viewMode === 'mine') && (
        <>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {GENRES.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGenreFilter(g)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '999px',
                    fontSize: '11.5px',
                    fontWeight: 800,
                    cursor: 'pointer',
                    border: genreFilter === g ? '1px solid #ec4899' : '1px solid rgba(255,255,255,0.12)',
                    background: genreFilter === g ? 'rgba(236,72,153,0.2)' : 'rgba(255,255,255,0.03)',
                    color: genreFilter === g ? '#f472b6' : '#cbd5e1',
                  }}
                >
                  {g}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <div style={{ position: 'relative' }}>
                <RiSearchLine style={{ position: 'absolute', left: '10px', top: '9px', color: '#64748b' }} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && loadBeats()}
                  placeholder="Search beats, BPM, producer..."
                  style={{ background: '#0a0f1f', border: '1px solid rgba(255,255,255,0.14)', color: '#fff', padding: '7px 12px 7px 32px', borderRadius: '4px', fontSize: '12px', minWidth: '220px' }}
                />
              </div>
              <button type="button" onClick={loadBeats} style={{ padding: '7px 12px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', borderRadius: '4px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}>
                Search
              </button>
            </div>
          </div>

          {loading ? (
            <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>Loading Beat Marketplace...</div>
          ) : beats.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', background: '#0a0f1f', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '6px', color: '#94a3b8' }}>
              No beats found matching your filter.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {beats.map((b) => (
                <div key={b.id} data-testid={`beat-card-${b.id}`} style={{ background: '#0a0f1f', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: '260px', flex: 1 }}>
                    <div style={{ position: 'relative', width: '56px', height: '56px', borderRadius: '4px', overflow: 'hidden', background: 'linear-gradient(135deg, #ec4899, #6366f1)', flexShrink: 0 }}>
                      {b.artwork_url ? (
                        <img src={normalizeMediaUrl(b.artwork_url)} alt={b.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}><RiDiscFill size={24} /></div>
                      )}
                      <button
                        type="button"
                        onClick={() => handleTogglePlay(b)}
                        style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.45)', border: 'none', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                        title="Play / Pause Beat Preview"
                      >
                        {playingId === b.id ? <RiPauseFill size={22} /> : <RiPlayFill size={22} />}
                      </button>
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 900, color: '#fff' }}>{b.title}</h3>
                        {b.exclusive_sold && (
                          <span style={{ fontSize: '10px', fontWeight: 900, background: 'rgba(239,68,68,0.2)', color: '#f87171', border: '1px solid rgba(239,68,68,0.4)', padding: '2px 7px', borderRadius: '3px' }}>
                            <RiLockFill style={{ verticalAlign: 'middle' }} /> EXCLUSIVE SOLD
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '3px' }}>
                        <strong style={{ color: '#f472b6' }}>{b.bpm} BPM</strong> · {b.musical_key || b.key} · {b.genre} ·{' '}
                        <a href={epkHref(b.producer_subdomain)} style={{ color: '#00f2fe', textDecoration: 'none', fontWeight: 700 }}>
                          {b.producer_name} <RiExternalLinkLine style={{ verticalAlign: 'middle' }} />
                        </a>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                    <Link
                      to={`/discography/${encodeURIComponent(b.id || b.title)}`}
                      state={{
                        collection: {
                          id: b.id,
                          title: b.title,
                          artist: b.producer_name,
                          type: 'Producer Beat',
                          genre: b.genre,
                          cover: b.artwork_url,
                          description: b.description || `Instrumental beat by ${b.producer_name} · ${b.bpm || 112} BPM · Key ${b.musical_key || 'Am'}.`,
                          tracks: [{
                            id: b.id,
                            title: b.title,
                            artist: b.producer_name,
                            duration: b.duration || '3:15',
                            audioUrl: b.preview_url || b.audio_url,
                            producers: [{ name: b.producer_name, role: 'Primary Producer' }],
                          }],
                        },
                      }}
                      style={{ padding: '8px 12px', background: 'rgba(34,211,238,0.12)', border: '1px solid rgba(34,211,238,0.38)', borderRadius: '4px', color: '#22d3ee', fontSize: '11.5px', fontWeight: 800, textDecoration: 'none' }}
                    >
                      Discography
                    </Link>
                    <button
                      type="button"
                      disabled={b.exclusive_sold}
                      onClick={() => openLicenseCheckout(b, 'lease', 'MP3 Lease', b.lease_usd)}
                      style={{ padding: '8px 12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.16)', borderRadius: '4px', color: '#fff', fontSize: '11.5px', fontWeight: 700, cursor: b.exclusive_sold ? 'not-allowed' : 'pointer', opacity: b.exclusive_sold ? 0.45 : 1 }}
                    >
                      MP3 Lease ({formatPrice(b.lease_usd)})
                    </button>
                    <button
                      type="button"
                      disabled={b.exclusive_sold}
                      onClick={() => openLicenseCheckout(b, 'stems', '24-Bit WAV + Stems', b.stems_usd)}
                      style={{ padding: '8px 12px', background: 'rgba(0,242,254,0.12)', border: '1px solid rgba(0,242,254,0.35)', borderRadius: '4px', color: '#00f2fe', fontSize: '11.5px', fontWeight: 800, cursor: b.exclusive_sold ? 'not-allowed' : 'pointer', opacity: b.exclusive_sold ? 0.45 : 1 }}
                    >
                      WAV + Stems ({formatPrice(b.stems_usd)})
                    </button>
                    <button
                      type="button"
                      disabled={b.exclusive_sold}
                      onClick={() => openLicenseCheckout(b, 'buyout', 'Exclusive Buyout', b.buyout_usd)}
                      style={{ padding: '8px 14px', background: '#ec4899', border: 'none', borderRadius: '4px', color: '#fff', fontSize: '11.5px', fontWeight: 900, cursor: b.exclusive_sold ? 'not-allowed' : 'pointer', opacity: b.exclusive_sold ? 0.45 : 1 }}
                    >
                      Exclusive ({formatPrice(b.buyout_usd)})
                    </button>
                    {b.is_owner && (
                      <button type="button" onClick={() => handleDeleteBeat(b.id)} title="Delete Beat" style={{ padding: '8px', background: 'rgba(239,68,68,0.14)', border: '1px solid rgba(239,68,68,0.35)', color: '#f87171', borderRadius: '4px', cursor: 'pointer' }}>
                        <RiDeleteBinLine size={15} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* CHECKOUT MODAL (Enforces Sign-On, TM Credits Wallet & Contract Generation) */}
      {checkoutState && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.78)', zIndex: 9998, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
          <div style={{ background: '#0a0f1f', border: '1px solid rgba(236,72,153,0.45)', borderRadius: '8px', maxWidth: '480px', width: '100%', padding: '24px', color: '#fff' }} data-testid="beat-checkout-modal">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 900 }}>License Beat — {checkoutState.tierLabel}</h3>
              <button type="button" onClick={() => setCheckoutState(null)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}><RiCloseLine size={20} /></button>
            </div>

            {!checkoutResult ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div style={{ background: 'rgba(255,255,255,0.04)', padding: '12px', borderRadius: '6px', fontSize: '13px' }}>
                  <div><strong>Beat:</strong> {checkoutState.beat.title}</div>
                  <div><strong>Producer:</strong> {checkoutState.beat.producer_name}</div>
                  <div><strong>Price:</strong> {formatPrice(checkoutState.priceUsd)} ({Math.round(checkoutState.priceUsd * 100)} TM Credits)</div>
                  <div style={{ color: '#94a3b8', fontSize: '11.5px', marginTop: '4px' }}>
                    Your Wallet: <strong style={{ color: '#00f2fe' }}>{userCredits ?? sessionUser?.credits ?? 0} TM Credits</strong>
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#cbd5e1', display: 'block', marginBottom: '4px' }}>Licensee / Stage Name</label>
                  <input type="text" value={artistStageName} onChange={(e) => setArtistStageName(e.target.value)} style={{ width: '100%', background: '#0d1326', border: '1px solid rgba(255,255,255,0.16)', color: '#fff', padding: '8px 10px', borderRadius: '4px', fontSize: '12.5px' }} />
                </div>
                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#cbd5e1', display: 'block', marginBottom: '4px' }}>Upcoming Release / Project Title (Optional)</label>
                  <input type="text" value={projectTitle} onChange={(e) => setProjectTitle(e.target.value)} placeholder="e.g. Nairobi Nights EP" style={{ width: '100%', background: '#0d1326', border: '1px solid rgba(255,255,255,0.16)', color: '#fff', padding: '8px 10px', borderRadius: '4px', fontSize: '12.5px' }} />
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '6px' }}>
                  {typeof onOpenCreditReload === 'function' && (
                    <button type="button" onClick={() => { setCheckoutState(null); onOpenCreditReload(); }} style={{ padding: '9px 12px', background: 'rgba(0,242,254,0.12)', border: '1px solid rgba(0,242,254,0.35)', color: '#00f2fe', borderRadius: '4px', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}>
                      <RiCoinFill style={{ verticalAlign: 'middle' }} /> Top Up Credits
                    </button>
                  )}
                  <button type="button" disabled={checkoutBusy} onClick={handleConfirmPurchase} data-testid="beat-checkout-confirm" style={{ padding: '9px 18px', background: '#ec4899', border: 'none', color: '#fff', borderRadius: '4px', fontSize: '12.5px', fontWeight: 900, cursor: 'pointer' }}>
                    {checkoutBusy ? 'Processing...' : 'Complete License & Sign Contract'}
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ background: 'rgba(16,185,129,0.14)', border: '1px solid #10b981', borderRadius: '6px', padding: '12px', fontSize: '13px', color: '#ecfdf5' }}>
                  <RiCheckDoubleFill style={{ color: '#10b981', verticalAlign: 'middle', marginRight: '6px' }} />
                  {checkoutResult.message}
                </div>
                <div style={{ fontSize: '12px', color: '#cbd5e1' }}>
                  <div><RiFileTextFill style={{ verticalAlign: 'middle', color: '#00f2fe' }} /> Contract Hash: <code>{checkoutResult.signature_hash}</code></div>
                  <div>Order Reference: <code>{checkoutResult.order_reference}</code></div>
                </div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {checkoutResult.download_urls?.mp3 && (
                    <a href={normalizeMediaUrl(checkoutResult.download_urls.mp3)} target="_blank" rel="noreferrer" style={{ padding: '8px 12px', background: '#1e293b', color: '#fff', borderRadius: '4px', fontSize: '12px', fontWeight: 700, textDecoration: 'none' }}>Download MP3</a>
                  )}
                  {checkoutResult.download_urls?.wav && (
                    <a href={normalizeMediaUrl(checkoutResult.download_urls.wav)} target="_blank" rel="noreferrer" style={{ padding: '8px 12px', background: '#00f2fe', color: '#060813', borderRadius: '4px', fontSize: '12px', fontWeight: 800, textDecoration: 'none' }}>Download 24-Bit WAV</a>
                  )}
                  {checkoutResult.download_urls?.stems && (
                    <a href={normalizeMediaUrl(checkoutResult.download_urls.stems)} target="_blank" rel="noreferrer" style={{ padding: '8px 12px', background: '#ec4899', color: '#fff', borderRadius: '4px', fontSize: '12px', fontWeight: 800, textDecoration: 'none' }}>Download Stems ZIP</a>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* BACKGROUND UPLOAD TRACKER PILL & OVERLAY */}
      {uploadQueue.length > 0 && (
        <>
          <button
            type="button"
            onClick={() => setShowTracker((prev) => !prev)}
            style={{ position: 'fixed', bottom: '24px', right: '24px', zIndex: 9999, background: '#0f172a', border: '1px solid rgba(0,242,254,0.55)', color: '#fff', padding: '10px 16px', borderRadius: '999px', fontSize: '12px', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 8px 24px rgba(0,0,0,0.55)' }}
          >
            <RiUploadCloud2Fill size={16} style={{ color: '#00f2fe' }} />
            <span>
              {uploadQueue.some((u) => u.status === 'uploading')
                ? `Beat Uploads (${uploadQueue.filter((u) => u.status === 'completed').length}/${uploadQueue.length})...`
                : `Beat Uploads Ready (${uploadQueue.filter((u) => u.status === 'completed').length}/${uploadQueue.length})`}
            </span>
          </button>

          {showTracker && (
            <div style={{ position: 'fixed', bottom: '74px', right: '24px', width: '340px', maxWidth: 'calc(100vw - 32px)', maxHeight: '380px', overflowY: 'auto', zIndex: 9999, background: '#0a0f1d', border: '1px solid rgba(0,242,254,0.35)', borderRadius: '8px', padding: '14px', boxShadow: '0 20px 50px rgba(0,0,0,0.75)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <span style={{ fontSize: '13px', fontWeight: 900, color: '#fff' }}>Beat &amp; Artwork Upload Tracker</span>
                <button type="button" onClick={() => setShowTracker(false)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}><RiCloseLine size={18} /></button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {uploadQueue.map((item) => (
                  <div key={item.id} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '6px', padding: '8px 10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '3px' }}>
                      <span style={{ color: '#fff', fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '200px' }}>{item.fileName}</span>
                      <span style={{ fontWeight: 800, color: item.status === 'completed' ? '#22c55e' : (item.status === 'failed' ? '#ef4444' : '#00f2fe') }}>
                        {item.status === 'completed' ? '100%' : (item.status === 'failed' ? 'Failed' : `${item.progress}%`)}
                      </span>
                    </div>
                    <div style={{ fontSize: '10px', color: '#64748b', marginBottom: '4px' }}>{item.kind}</div>
                    <div style={{ height: '4px', background: 'rgba(255,255,255,0.08)', borderRadius: '2px', overflow: 'hidden' }}>
                      <div style={{ width: `${item.status === 'completed' ? 100 : item.progress}%`, height: '100%', background: item.status === 'failed' ? '#ef4444' : (item.status === 'completed' ? '#22c55e' : '#00f2fe'), transition: 'width 0.2s ease' }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
