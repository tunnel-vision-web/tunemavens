import React, { useState, useEffect, useMemo } from 'react';
import { Link, useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  RiPlayFill,
  RiPauseFill,
  RiDownload2Fill,
  RiCoinsFill,
  RiShareForwardFill,
  RiMailSendFill,
  RiChat3Fill,
  RiShieldCheckFill,
  RiDiscFill,
  RiUserStarFill,
  RiBuilding4Fill,
  RiFileList3Fill,
  RiArrowLeftLine,
  RiCheckFill,
  RiExternalLinkLine,
  RiSendPlaneFill,
  RiLockLine,
  RiHeadphoneFill,
} from 'react-icons/ri';
import {
  AUTHORITATIVE_CATALOG_ALBUMS,
  AUTHORITATIVE_CATALOG_ARTISTS,
  AUTHORITATIVE_CATALOG_TRACKS,
} from '../../data/authoritativeCatalog.js';
import { AUTHORITATIVE_PODCAST_SHOWS } from '../../components/podcasts/PodcastStreamingHub.jsx';
import { API_BASE, normalizeMediaUrl, tokenStore } from '../../lib/api.js';
import { useRegion } from '../../RegionContext.jsx';

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function buildFallbackCollection(albumId, stateCollection = null) {
  const target = decodeURIComponent(String(albumId || '')).toLowerCase();
  let found = stateCollection || null;

  if (!found) {
    found = AUTHORITATIVE_CATALOG_ALBUMS.find((a) => {
      const id = String(a.id || '').toLowerCase();
      const slug = slugify(a.title);
      return id === target || slug === target || String(a.title || '').toLowerCase() === target;
    }) || null;
  }

  if (!found) {
    const pod = (AUTHORITATIVE_PODCAST_SHOWS || []).find((p) => {
      const id = String(p.id || p.slug || '').toLowerCase();
      const slug = slugify(p.title);
      return id === target || slug === target || String(p.title || '').toLowerCase() === target;
    });
    if (pod) {
      found = {
        id: pod.id || pod.slug,
        title: pod.title,
        artist: pod.host,
        type: 'Podcast Show',
        year: '2026',
        genre: pod.category || 'Podcast',
        cover: pod.cover || pod.cover_url || '/heroes/ndufo_hero_slide2_retina.jpg',
        description: pod.description,
        recordLabel: pod.network || 'TuneMavens Broadcast Network',
        tracks: (pod.episodes || []).map((ep, i) => ({
          id: ep.id || `${pod.id}-ep-${i + 1}`,
          title: ep.title,
          artist: pod.host,
          duration: ep.duration || '35:00',
          isrc: `POD-EP-${i + 1}`,
          audioUrl: ep.audioUrl || ep.audio_url,
          producers: [{ name: pod.host, role: 'Host & Executive Producer' }],
        })),
      };
    }
  }

  if (!found) {
    const matchedArt = AUTHORITATIVE_CATALOG_ARTISTS.find((art) => {
      const id = String(art.id || '').toLowerCase();
      const sd = String(art.subdomain || '').toLowerCase();
      const slug = slugify(art.name);
      return target === id || target === sd || target === slug;
    });
    if (matchedArt) {
      const artTracks = AUTHORITATIVE_CATALOG_TRACKS.filter(
        (t) => String(t.artist || '').toLowerCase() === matchedArt.name.toLowerCase()
      );
      found = {
        id: matchedArt.subdomain || matchedArt.id,
        title: `${matchedArt.name} — Complete Works`,
        artist: matchedArt.name,
        type: matchedArt.creator_type === 'dj' ? 'DJ Discography' : matchedArt.creator_type === 'producer' ? 'Producer Catalogue' : 'Artist Discography',
        year: '2026',
        genre: matchedArt.genre || 'Afrobeats',
        cover: matchedArt.avatar || matchedArt.headerImageUrl,
        description: matchedArt.bio,
        tracks: artTracks.length ? artTracks : AUTHORITATIVE_CATALOG_TRACKS.slice(0, 4),
      };
    }
  }

  if (!found) {
    found = AUTHORITATIVE_CATALOG_ALBUMS[0];
  }

  if (!found) return null;
  const rawTracks = found.tracks || found.tracklist || found.episodes || [];
  const tracks = rawTracks.length > 0 ? rawTracks : [{
    id: found.id || slugify(found.title),
    title: found.title,
    artist: found.artist || found.dj_name || found.producer_name || found.host || 'TuneMavens Creator',
    duration: found.duration || '3:30',
    isrc: found.isrc || 'TM-WORK-001',
    audioUrl: found.audioUrl || found.audio_url || found.preview_url,
    producers: [{ name: found.artist || found.dj_name || found.producer_name || 'Creator', role: found.type || 'Primary Creator' }],
  }];
  const mainArtistName = found.artist || found.dj_name || found.producer_name || found.host || tracks[0]?.artist || 'Ndufo';
  const artistMeta = AUTHORITATIVE_CATALOG_ARTISTS.find(
    (art) => art.name.toLowerCase() === mainArtistName.toLowerCase()
  ) || AUTHORITATIVE_CATALOG_ARTISTS[0];

  const writersMap = {};
  const producersMap = {};
  const featuredArtists = [];
  const pros = new Set();
  let pubSplit = null;
  let distSplit = null;
  let syncCleared = true;

  tracks.forEach((t) => {
    (t.writers || []).forEach((w) => {
      if (w?.name) {
        if (w.pro) pros.add(w.pro);
        writersMap[w.name.toLowerCase()] = {
          name: w.name,
          pro: w.pro || 'MCSK',
          share: w.share || '50',
          role: 'Songwriter / Composer',
        };
      }
    });
    (t.producers || []).forEach((p) => {
      if (p?.name) {
        producersMap[p.name.toLowerCase()] = {
          name: p.name,
          role: p.role || 'Producer',
        };
      }
    });
    if (t.featuredArtist) {
      String(t.featuredArtist).split(',').forEach((fa) => {
        const c = fa.trim();
        if (c && !featuredArtists.includes(c)) featuredArtists.push(c);
      });
    }
    pubSplit = pubSplit || t.publishingSplit;
    distSplit = distSplit || t.distributionSplit || t.split;
    if (t.syncCleared === false) syncCleared = false;
  });

  return {
    ...found,
    slug: slugify(found.title || found.id),
    description:
      found.description ||
      `${found.title} is a ${found.year || '2026'} ${found.type || 'Album'} by ${mainArtistName}, featuring ${tracks.length} mastered tracks in ${found.genre || 'Afrobeats'}. Released with transparent split accounting and lossless 24-bit TuneStream playback.`,
    main_artist: {
      name: mainArtistName,
      subdomain: artistMeta?.subdomain || slugify(mainArtistName),
      bio: artistMeta?.bio || `${mainArtistName} is a verified TuneMavens & TuneStream creator.`,
      location: artistMeta?.location || 'Nairobi, Kenya',
      avatar: artistMeta?.avatar || found.cover,
      epk_url: `/epk/${artistMeta?.subdomain || slugify(mainArtistName)}`,
    },
    collaborators: {
      writers: Object.values(writersMap),
      producers: Object.values(producersMap),
      featured_artists: featuredArtists,
    },
    record_label: found.recordLabel || 'TuneMavens Sovereign Records',
    publishing: {
      publishing_split: pubSplit || 'Writer (50%) / Publisher (50%)',
      distribution_split: distSplit || 'Artist (60%) / Producer (25%) / Label (15%)',
      pros: Array.from(pros).length ? Array.from(pros) : ['MCSK', 'ASCAP'],
      sync_cleared: syncCleared,
    },
  };
}

export default function DiscographyView({
  sessionUser,
  onPlayTrack,
  currentTrack,
  isPlaying,
}) {
  const { albumId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { currencyInfo } = useRegion();

  const stateCollection = location.state?.collection || null;
  const [collection, setCollection] = useState(() => buildFallbackCollection(albumId, stateCollection));
  const [loading, setLoading] = useState(true);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [commentError, setCommentError] = useState('');

  const [contactOpen, setContactOpen] = useState(false);
  const [contactForm, setContactForm] = useState({
    name: sessionUser?.name || '',
    email: sessionUser?.email || '',
    inquiry_type: 'Sync Licensing',
    subject: '',
    message: '',
  });
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [contactSuccess, setContactSuccess] = useState('');
  const [contactError, setContactError] = useState('');
  const [copiedShare, setCopiedShare] = useState(false);

  const isRegistered = Boolean(
    sessionUser && (sessionUser.id || sessionUser._id || sessionUser.email)
  );

  useEffect(() => {
    let active = true;
    setLoading(true);
    const fallback = buildFallbackCollection(albumId, stateCollection);
    if (fallback) setCollection(fallback);

    fetch(`${API_BASE}/api/catalog/discography/${encodeURIComponent(albumId || '')}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (active && d?.collection) {
          setCollection(d.collection);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    fetch(`${API_BASE}/api/catalog/discography/${encodeURIComponent(albumId || '')}/comments`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (active && Array.isArray(d?.comments)) {
          setComments(d.comments);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [albumId]);

  const tracks = useMemo(() => collection?.tracks || [], [collection]);

  const formatPrice = (usdVal) => {
    const rate = currencyInfo?.rate || 1;
    const symbol = currencyInfo?.symbol || '$';
    return `${symbol} ${Math.round(usdVal * rate).toLocaleString()}`;
  };

  const handlePlayCollection = (trackOverride = null) => {
    const target = trackOverride || tracks[0];
    if (!target) return;
    if (typeof onPlayTrack === 'function') {
      onPlayTrack(target);
    } else {
      navigate('/stream');
    }
  };

  const handleTipCreator = (trackOverride = null) => {
    const target = trackOverride || tracks[0] || {
      id: collection?.id,
      title: collection?.title,
      artist: collection?.main_artist?.name || 'Creator',
      coverArt: collection?.cover,
    };
    window.dispatchEvent(new CustomEvent('tunestreamQuickTip', { detail: { track: target } }));
  };

  const handleBuyCollection = () => {
    const target = tracks[0];
    if (target) {
      window.dispatchEvent(new CustomEvent('tunestreamQuickDownload', { detail: { track: target } }));
    }
  };

  const handleShare = () => {
    const url = window.location.href;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2500);
  };

  const handlePostComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim() || !isRegistered) return;
    setCommentSubmitting(true);
    setCommentError('');
    try {
      const tok = tokenStore?.get?.();
      const res = await fetch(
        `${API_BASE}/api/catalog/discography/${encodeURIComponent(collection?.id || albumId)}/comments`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(tok ? { Authorization: `Bearer ${tok}` } : {}),
          },
          credentials: 'include',
          body: JSON.stringify({ text: commentText.trim() }),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.detail || 'Unable to post comment.');
      }
      if (data.comment) {
        setComments((prev) => [data.comment, ...prev]);
      }
      setCommentText('');
    } catch (err) {
      setCommentError(err.message || 'Could not post comment.');
    } finally {
      setCommentSubmitting(false);
    }
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    if (!contactForm.email.trim() || !contactForm.message.trim()) return;
    setContactSubmitting(true);
    setContactError('');
    setContactSuccess('');
    try {
      const res = await fetch(
        `${API_BASE}/api/catalog/discography/${encodeURIComponent(collection?.id || albumId)}/contact`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(contactForm),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.detail || 'Could not send message.');
      }
      setContactSuccess(data.message || 'Message sent directly to the creator!');
      setContactForm((prev) => ({ ...prev, subject: '', message: '' }));
    } catch (err) {
      setContactError(err.message || 'Unable to send message.');
    } finally {
      setContactSubmitting(false);
    }
  };

  if (!collection && !loading) {
    return (
      <div style={{ minHeight: '75vh', background: '#060813', color: '#f8fafc', padding: '120px 24px 60px', textAlign: 'center' }}>
        <h2 style={{ fontFamily: "'Sansation', sans-serif", fontSize: '26px' }}>Discography Collection Not Found</h2>
        <p style={{ color: '#94a3b8', marginBottom: '20px' }}>The requested album or collection could not be located.</p>
        <Link to="/stream" style={{ color: '#22d3ee', fontWeight: 700, textDecoration: 'none' }}>
          Return to TuneStream Catalogue
        </Link>
      </div>
    );
  }

  const coverSrc = normalizeMediaUrl(collection?.cover || collection?.coverArt || collection?.artwork_url || collection?.cover_url) || '/heroes/ndufo_hero_slide1_retina.jpg';
  const mainArtist = collection?.main_artist || {};
  const collaborators = collection?.collaborators || { writers: [], producers: [], featured_artists: [] };
  const publishing = collection?.publishing || {};

  return (
    <div
      data-testid="discography-page"
      style={{
        minHeight: '100vh',
        background: 'radial-gradient(circle at top right, rgba(34,211,238,0.08), transparent 40%), radial-gradient(circle at top left, rgba(139,92,246,0.08), transparent 45%), #060813',
        color: '#f8fafc',
        fontFamily: "'Outfit', 'Space Grotesk', system-ui, sans-serif",
        padding: '104px 20px 80px',
      }}
    >
      <div style={{ maxWidth: '1160px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '28px' }}>
        {/* Breadcrumb Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <button
            type="button"
            onClick={() => navigate(-1)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 14px',
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '4px',
              color: '#e2e8f0',
              fontSize: '13px',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            <RiArrowLeftLine size={15} /> Back to Catalogue
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.8px', textTransform: 'uppercase', color: '#22d3ee', padding: '4px 10px', borderRadius: '3px', border: '1px solid rgba(34,211,238,0.3)', background: 'rgba(34,211,238,0.08)' }}>
              Official Discography Page
            </span>
            {publishing.sync_cleared && (
              <span style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.6px', textTransform: 'uppercase', color: '#10b981', padding: '4px 10px', borderRadius: '3px', border: '1px solid rgba(16,185,129,0.35)', background: 'rgba(16,185,129,0.1)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <RiShieldCheckFill size={13} /> Sync Cleared
              </span>
            )}
          </div>
        </div>

        {/* HERO: Artwork + Release Details + Industry-Standard CTAs */}
        <section
          style={{
            background: '#0c0f20',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '4px',
            padding: '28px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '28px',
            alignItems: 'center',
          }}
        >
          <div style={{ maxWidth: '340px', width: '100%', margin: '0 auto' }}>
            <div style={{ position: 'relative', borderRadius: '4px', overflow: 'hidden', border: '1px solid rgba(34,211,238,0.28)', boxShadow: '0 20px 45px rgba(0,0,0,0.55)' }}>
              <img
                src={coverSrc}
                alt={collection?.title}
                onError={(e) => { e.currentTarget.src = '/heroes/ndufo_hero_slide1_retina.jpg'; }}
                style={{ width: '100%', aspectRatio: '1 / 1', objectFit: 'cover', display: 'block' }}
              />
              <span
                style={{
                  position: 'absolute',
                  top: '10px',
                  left: '10px',
                  background: 'rgba(6,8,19,0.88)',
                  border: '1px solid rgba(34,211,238,0.4)',
                  color: '#22d3ee',
                  fontSize: '10.5px',
                  fontWeight: 800,
                  padding: '4px 8px',
                  borderRadius: '3px',
                  textTransform: 'uppercase',
                }}
              >
                {collection?.type || 'Album'} · {collection?.year || '2026'}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#22d3ee', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                {collection?.genre || 'Afrobeats'}
              </span>
              <span style={{ color: '#475569' }}>•</span>
              <span style={{ fontSize: '12px', color: '#94a3b8' }}>
                {tracks.length} {tracks.length === 1 ? 'Track' : 'Tracks'}
              </span>
              {collection?.isExplicit && (
                <span style={{ fontSize: '10px', fontWeight: 800, padding: '2px 6px', borderRadius: '2px', background: 'rgba(239,68,68,0.16)', color: '#f87171', border: '1px solid rgba(239,68,68,0.35)' }}>
                  EXPLICIT
                </span>
              )}
            </div>

            <h1 style={{ fontFamily: "'Sansation', sans-serif", fontSize: 'clamp(28px, 3.8vw, 42px)', fontWeight: 800, lineHeight: 1.15, margin: 0, color: '#f8fafc' }}>
              {collection?.title}
            </h1>

            <div style={{ fontSize: '15px', color: '#cbd5e1' }}>
              By{' '}
              <Link to={mainArtist.epk_url || '/epk/ndufo'} style={{ color: '#22d3ee', fontWeight: 700, textDecoration: 'none' }}>
                {mainArtist.name}
              </Link>
              {' · '}
              <span style={{ color: '#94a3b8' }}>{collection?.record_label}</span>
            </div>

            <p style={{ fontSize: '14.5px', lineHeight: 1.65, color: '#cbd5e1', margin: 0 }}>
              {collection?.description}
            </p>

            {/* Industry-Standard CTAs */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '6px' }}>
              <button
                type="button"
                onClick={() => handlePlayCollection()}
                data-testid="discog-play-btn"
                style={{
                  background: '#22d3ee',
                  color: '#060813',
                  border: 'none',
                  borderRadius: '4px',
                  padding: '10px 20px',
                  fontSize: '13px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  boxShadow: '0 4px 14px rgba(34,211,238,0.3)',
                }}
              >
                <RiPlayFill size={16} /> Play Collection
              </button>

              <button
                type="button"
                onClick={handleBuyCollection}
                data-testid="discog-buy-btn"
                style={{
                  background: 'rgba(139,92,246,0.16)',
                  color: '#e9d5ff',
                  border: '1px solid rgba(139,92,246,0.45)',
                  borderRadius: '4px',
                  padding: '10px 16px',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <RiDownload2Fill size={15} /> Buy Lossless ({formatPrice(9.99)})
              </button>

              <button
                type="button"
                onClick={() => handleTipCreator()}
                data-testid="discog-tip-btn"
                style={{
                  background: 'rgba(16,185,129,0.16)',
                  color: '#34d399',
                  border: '1px solid rgba(16,185,129,0.45)',
                  borderRadius: '4px',
                  padding: '10px 16px',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <RiCoinsFill size={15} /> Tip Creator (No Sign-Up)
              </button>

              <Link
                to="/sync-marketplace"
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  color: '#f8fafc',
                  border: '1px solid rgba(255,255,255,0.14)',
                  borderRadius: '4px',
                  padding: '10px 16px',
                  fontSize: '13px',
                  fontWeight: 700,
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <RiFileList3Fill size={15} /> License / Sync
              </Link>

              <button
                type="button"
                onClick={() => {
                  setContactOpen(true);
                  document.getElementById('discog-contact-section')?.scrollIntoView({ behavior: 'smooth' });
                }}
                data-testid="discog-contact-btn"
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  color: '#f8fafc',
                  border: '1px solid rgba(255,255,255,0.14)',
                  borderRadius: '4px',
                  padding: '10px 16px',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <RiMailSendFill size={15} /> Contact Creator
              </button>

              <button
                type="button"
                onClick={handleShare}
                style={{
                  background: 'rgba(255,255,255,0.04)',
                  color: copiedShare ? '#10b981' : '#94a3b8',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '4px',
                  padding: '10px 14px',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                {copiedShare ? <RiCheckFill size={15} /> : <RiShareForwardFill size={15} />}
                {copiedShare ? 'Link Copied' : 'Share'}
              </button>
            </div>
          </div>
        </section>

        {/* TRACKLIST */}
        <section
          style={{
            background: '#0c0f20',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '4px',
            padding: '24px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2 style={{ fontFamily: "'Sansation', sans-serif", fontSize: '20px', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <RiDiscFill size={20} color="#22d3ee" /> Official Tracklist ({tracks.length})
            </h2>
            <span style={{ fontSize: '12px', color: '#94a3b8' }}>24-Bit Lossless · ISRC Verified</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {tracks.map((t, idx) => {
              const isActive = currentTrack && String(currentTrack.id) === String(t.id);
              return (
                <div
                  key={t.id || t.isrc || idx}
                  data-testid={`discog-track-row-${idx}`}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '38px 1fr auto auto',
                    alignItems: 'center',
                    gap: '14px',
                    padding: '12px 14px',
                    borderRadius: '4px',
                    background: isActive ? 'rgba(34,211,238,0.08)' : 'rgba(255,255,255,0.03)',
                    border: isActive ? '1px solid rgba(34,211,238,0.35)' : '1px solid rgba(255,255,255,0.06)',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => handlePlayCollection(t)}
                    aria-label={`Play ${t.title}`}
                    style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '4px',
                      border: 'none',
                      background: isActive && isPlaying ? '#22d3ee' : 'rgba(34,211,238,0.14)',
                      color: isActive && isPlaying ? '#060813' : '#22d3ee',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    {isActive && isPlaying ? <RiPauseFill size={16} /> : <RiPlayFill size={16} />}
                  </button>

                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '14.5px', fontWeight: 700, color: '#f8fafc', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {idx + 1}. {t.title}
                    </div>
                    <div style={{ fontSize: '12px', color: '#94a3b8' }}>
                      {t.artist} {t.isrc ? `· ${t.isrc}` : ''}
                    </div>
                  </div>

                  <span style={{ fontSize: '12.5px', color: '#94a3b8', fontFamily: 'monospace' }}>
                    {t.duration || '3:30'}
                  </span>

                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      type="button"
                      onClick={() => handleTipCreator(t)}
                      style={{
                        padding: '6px 10px',
                        borderRadius: '3px',
                        border: '1px solid rgba(16,185,129,0.35)',
                        background: 'rgba(16,185,129,0.1)',
                        color: '#34d399',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      Tip
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* CREDITS: Main Artist, Collaborators, Record Label & Publishing */}
        <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
          {/* Main Artist */}
          <div style={{ background: '#0c0f20', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '4px', padding: '22px' }}>
            <h3 style={{ fontFamily: "'Sansation', sans-serif", fontSize: '17px', fontWeight: 800, margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: '8px', color: '#22d3ee' }}>
              <RiUserStarFill size={18} /> Main Artist
            </h3>
            <div style={{ fontSize: '16px', fontWeight: 800, color: '#f8fafc', marginBottom: '4px' }}>{mainArtist.name}</div>
            <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '10px' }}>{mainArtist.location}</div>
            <p style={{ fontSize: '13.5px', lineHeight: 1.6, color: '#cbd5e1', margin: '0 0 14px' }}>{mainArtist.bio}</p>
            <Link
              to={mainArtist.epk_url || '/epk/ndufo'}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#22d3ee', fontSize: '13px', fontWeight: 700, textDecoration: 'none' }}
            >
              View Full Creator EPK <RiExternalLinkLine size={14} />
            </Link>
          </div>

          {/* Collaborators */}
          <div style={{ background: '#0c0f20', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '4px', padding: '22px' }}>
            <h3 style={{ fontFamily: "'Sansation', sans-serif", fontSize: '17px', fontWeight: 800, margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: '8px', color: '#8b5cf6' }}>
              <RiHeadphoneFill size={18} /> Collaborators &amp; Credits
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' }}>
              <div>
                <div style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', marginBottom: '4px' }}>Songwriters &amp; Composers</div>
                {collaborators.writers?.length ? collaborators.writers.map((w, i) => (
                  <div key={i} style={{ color: '#e2e8f0' }}>
                    {w.name} <span style={{ color: '#94a3b8' }}>({w.pro} · {w.share}%)</span>
                  </div>
                )) : <div style={{ color: '#cbd5e1' }}>{mainArtist.name} (100%)</div>}
              </div>
              <div>
                <div style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', marginBottom: '4px' }}>Producers &amp; Engineering</div>
                {collaborators.producers?.length ? collaborators.producers.map((p, i) => (
                  <div key={i} style={{ color: '#e2e8f0' }}>
                    {p.name} <span style={{ color: '#94a3b8' }}>({p.role})</span>
                  </div>
                )) : <div style={{ color: '#cbd5e1' }}>TuneMavens Studio Production</div>}
              </div>
              {collaborators.featured_artists?.length > 0 && (
                <div>
                  <div style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', marginBottom: '4px' }}>Featured Artists</div>
                  <div style={{ color: '#e2e8f0' }}>{collaborators.featured_artists.join(', ')}</div>
                </div>
              )}
            </div>
          </div>

          {/* Record Label & Publishing */}
          <div style={{ background: '#0c0f20', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '4px', padding: '22px' }}>
            <h3 style={{ fontFamily: "'Sansation', sans-serif", fontSize: '17px', fontWeight: 800, margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: '8px', color: '#10b981' }}>
              <RiBuilding4Fill size={18} /> Label, Publishing &amp; Rights
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', color: '#cbd5e1' }}>
              <div><strong>Record Label:</strong> {collection?.record_label}</div>
              <div><strong>Publishing Split:</strong> {publishing.publishing_split}</div>
              <div><strong>Distribution Split:</strong> {publishing.distribution_split}</div>
              <div><strong>PRO / CMO Societies:</strong> {(publishing.pros || []).join(', ')}</div>
              <div><strong>Sync Licensing:</strong> {publishing.sync_cleared ? 'Pre-Cleared for Film, TV & Brand Briefs' : 'Inquire via Contact'}</div>
            </div>
          </div>
        </section>

        {/* CONTACT CREATOR + REGISTERED USER COMMENTS */}
        <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
          {/* Contact Creator */}
          <div
            id="discog-contact-section"
            style={{ background: '#0c0f20', border: contactOpen ? '1px solid rgba(34,211,238,0.45)' : '1px solid rgba(255,255,255,0.08)', borderRadius: '4px', padding: '22px' }}
          >
            <h3 style={{ fontFamily: "'Sansation', sans-serif", fontSize: '18px', fontWeight: 800, margin: '0 0 8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <RiMailSendFill size={18} color="#22d3ee" /> Contact {mainArtist.name}
            </h3>
            <p style={{ fontSize: '13px', color: '#94a3b8', margin: '0 0 14px' }}>
              Reach out directly for bookings, sync licensing, press, or collaborations. Logged automatically in Smart CRM.
            </p>
            {contactSuccess ? (
              <div data-testid="discog-contact-success" style={{ padding: '14px', borderRadius: '4px', background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.35)', color: '#10b981', fontSize: '13px', fontWeight: 700 }}>
                {contactSuccess}
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <input
                    type="text"
                    required
                    placeholder="Your Name *"
                    value={contactForm.name}
                    onChange={(e) => setContactForm((p) => ({ ...p, name: e.target.value }))}
                    style={{ background: '#060813', border: '1px solid rgba(255,255,255,0.12)', color: '#f8fafc', padding: '9px 12px', borderRadius: '4px', fontSize: '13px' }}
                  />
                  <input
                    type="email"
                    required
                    placeholder="Your Email *"
                    value={contactForm.email}
                    onChange={(e) => setContactForm((p) => ({ ...p, email: e.target.value }))}
                    style={{ background: '#060813', border: '1px solid rgba(255,255,255,0.12)', color: '#f8fafc', padding: '9px 12px', borderRadius: '4px', fontSize: '13px' }}
                  />
                </div>
                <select
                  value={contactForm.inquiry_type}
                  onChange={(e) => setContactForm((p) => ({ ...p, inquiry_type: e.target.value }))}
                  style={{ background: '#060813', border: '1px solid rgba(255,255,255,0.12)', color: '#f8fafc', padding: '9px 12px', borderRadius: '4px', fontSize: '13px' }}
                >
                  <option value="Sync Licensing">Sync &amp; Licensing Inquiry</option>
                  <option value="Booking">Live Booking &amp; Appearance</option>
                  <option value="Collaboration">Feature / Production Collaboration</option>
                  <option value="Press">Press &amp; Interview</option>
                  <option value="General">General Fan Message</option>
                </select>
                <textarea
                  required
                  rows={3}
                  placeholder="Write your message to the creator..."
                  value={contactForm.message}
                  onChange={(e) => setContactForm((p) => ({ ...p, message: e.target.value }))}
                  style={{ background: '#060813', border: '1px solid rgba(255,255,255,0.12)', color: '#f8fafc', padding: '9px 12px', borderRadius: '4px', fontSize: '13px', resize: 'vertical' }}
                />
                {contactError && <div style={{ color: '#f87171', fontSize: '12px' }}>{contactError}</div>}
                <button
                  type="submit"
                  disabled={contactSubmitting}
                  data-testid="discog-contact-submit"
                  style={{
                    background: '#22d3ee',
                    color: '#060813',
                    border: 'none',
                    borderRadius: '4px',
                    padding: '10px 16px',
                    fontSize: '13px',
                    fontWeight: 800,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                  }}
                >
                  <RiSendPlaneFill size={14} /> {contactSubmitting ? 'Sending...' : 'Send Message to Creator'}
                </button>
              </form>
            )}
          </div>

          {/* Registered User Comments */}
          <div style={{ background: '#0c0f20', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '4px', padding: '22px' }}>
            <h3 style={{ fontFamily: "'Sansation', sans-serif", fontSize: '18px', fontWeight: 800, margin: '0 0 8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <RiChat3Fill size={18} color="#8b5cf6" /> Listener &amp; Member Comments ({comments.length})
            </h3>
            {isRegistered ? (
              <form onSubmit={handlePostComment} style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
                <textarea
                  rows={2}
                  required
                  placeholder={`Share your thoughts on ${collection?.title}...`}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  data-testid="discog-comment-input"
                  style={{ background: '#060813', border: '1px solid rgba(255,255,255,0.12)', color: '#f8fafc', padding: '9px 12px', borderRadius: '4px', fontSize: '13px', resize: 'vertical' }}
                />
                {commentError && <div style={{ color: '#f87171', fontSize: '12px' }}>{commentError}</div>}
                <button
                  type="submit"
                  disabled={commentSubmitting}
                  data-testid="discog-comment-submit"
                  style={{
                    alignSelf: 'flex-end',
                    background: '#8b5cf6',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '4px',
                    padding: '8px 16px',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {commentSubmitting ? 'Posting...' : 'Post Comment'}
                </button>
              </form>
            ) : (
              <div
                data-testid="discog-comment-auth-prompt"
                style={{
                  padding: '12px 14px',
                  borderRadius: '4px',
                  background: 'rgba(139,92,246,0.08)',
                  border: '1px solid rgba(139,92,246,0.28)',
                  marginBottom: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '10px',
                }}
              >
                <span style={{ fontSize: '12.5px', color: '#cbd5e1', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <RiLockLine size={14} color="#a78bfa" /> Sign in or register to post a comment on this release.
                </span>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <Link to="/login" style={{ padding: '5px 12px', borderRadius: '3px', background: 'rgba(255,255,255,0.08)', color: '#f8fafc', fontSize: '12px', fontWeight: 700, textDecoration: 'none' }}>
                    Sign In
                  </Link>
                  <Link to="/register" style={{ padding: '5px 12px', borderRadius: '3px', background: '#8b5cf6', color: '#fff', fontSize: '12px', fontWeight: 700, textDecoration: 'none' }}>
                    Register Free
                  </Link>
                </div>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '260px', overflowY: 'auto' }}>
              {comments.length === 0 ? (
                <div style={{ fontSize: '13px', color: '#94a3b8' }}>No comments yet. Be the first registered member to share feedback!</div>
              ) : (
                comments.map((c) => (
                  <div
                    key={c.id}
                    style={{
                      padding: '10px 12px',
                      borderRadius: '4px',
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.06)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                      <span style={{ fontSize: '12.5px', fontWeight: 700, color: '#22d3ee' }}>
                        {c.user_name}{' '}
                        <span style={{ fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase' }}>({c.user_role})</span>
                      </span>
                      <span style={{ fontSize: '11px', color: '#64748b' }}>
                        {c.created_at ? new Date(c.created_at).toLocaleDateString() : ''}
                      </span>
                    </div>
                    <p style={{ fontSize: '13px', color: '#e2e8f0', margin: 0, lineHeight: 1.5 }}>{c.text}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
