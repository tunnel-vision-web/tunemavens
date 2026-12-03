import React, { useState, useEffect, useRef } from 'react';
import { BASE, tokenStore, affiliatesApi } from '../lib/api.js';
import { logAppError } from '../lib/errorLogger.js';
import {
  RiUserVoiceFill, RiArrowDownSLine, RiAddLine, RiCheckLine,
  RiEditLine, RiDeleteBin6Line, RiCloseLine, RiSearchLine,
  RiDiscFill, RiSparklingFill, RiImageAddFill
} from 'react-icons/ri';

export default function ArtistRosterSelector({
  activeSubdomain = 'ndufo',
  onSelectArtist,
  compact = false,
  sessionUser = null
}) {
  const currentRole = sessionUser?.role || (typeof localStorage !== 'undefined' ? localStorage.getItem('tunemavens_active_persona') : null) || 'creator';
  const isAdmin = currentRole === 'admin' || sessionUser?.is_admin === true;
  const isLabel = currentRole === 'label';
  const isAffiliate = currentRole === 'affiliate';
  const [artists, setArtists] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [modalMode, setModalMode] = useState(null); // 'add' | 'edit' | null
  const [targetArtist, setTargetArtist] = useState(null);

  // Form states
  const [formName, setFormName] = useState('');
  const [formSubdomain, setFormSubdomain] = useState('');
  const [formRole, setFormRole] = useState(isLabel ? 'Artist' : 'Primary Artist');
  const [formGenre, setFormGenre] = useState('Afro-fusion');
  const [formBio, setFormBio] = useState('');
  const [formAvatar, setFormAvatar] = useState('');
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const containerRef = useRef(null);
  const avatarInputRef = useRef(null);

  useEffect(() => {
    loadArtists();
    const handleUpdate = () => loadArtists();
    window.addEventListener('tunemavens-artists-updated', handleUpdate);
    return () => window.removeEventListener('tunemavens-artists-updated', handleUpdate);
  }, [isLabel, sessionUser?.id, sessionUser?.username]);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const loadArtists = async () => {
    const ownSub = (
      sessionUser?.username ||
      sessionUser?.subdomain ||
      (sessionUser?.name || sessionUser?.email?.split('@')[0] || 'artist').toLowerCase().replace(/[^a-z0-9_-]/g, '')
    ).toLowerCase();

    const ownFallback = [{
      id: `art_${ownSub}`,
      name: sessionUser?.brand_name || sessionUser?.name || ownSub,
      subdomain: ownSub,
      role: currentRole === 'affiliate' ? 'Affiliate Account' : (isLabel ? 'Label Roster' : 'Primary Account'),
      genre: 'Original IP',
      avatar: sessionUser?.avatar || ''
    }];

    // If Record Label persona, restrict strictly to label's signed roster
    if (isLabel) {
      try {
        const storedRoster = localStorage.getItem('tunemavens_label_roster');
        if (storedRoster) {
          const parsed = JSON.parse(storedRoster);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setArtists(parsed);
            return;
          }
        }
      } catch (_) {}
    }

    try {
      const token = tokenStore.get();
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await fetch(`${BASE}/api/catalog/artists?scope=${isAdmin ? 'public' : 'workspace'}`, {
        credentials: 'include',
        headers
      });
      let scopedArtists = [];
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.artists)) {
          scopedArtists = data.artists;
        }
      }

      if (isAdmin) {
        setArtists(scopedArtists);
        return;
      }

      if (isAffiliate) {
        // Merge affiliate's linked network personas so affiliate only pulls EPKs/Catalog for users under their account
        const refCode = sessionUser?.affiliate_ref_code || sessionUser?.ref_code || '';
        let linked = [];
        if (refCode) {
          try {
            const netRes = await affiliatesApi.getNetwork(refCode);
            if (Array.isArray(netRes?.users)) {
              linked = netRes.users.map(u => {
                const sub = (u.handle || u.email?.split('@')[0] || u.name || 'talent').replace(/^@/, '').toLowerCase().replace(/[^a-z0-9_-]/g, '');
                return {
                  id: u.id,
                  name: u.name,
                  subdomain: sub,
                  role: u.role_label || u.role || 'Linked Persona',
                  genre: u.region || 'Linked Account',
                  avatar: ''
                };
              });
            }
          } catch (_) {}
        }
        const merged = [...scopedArtists, ...linked];
        const unique = Array.from(new Map(merged.map(a => [String(a.subdomain || a.id).toLowerCase(), a])).values());
        setArtists(unique.length > 0 ? unique : ownFallback);
        return;
      }

      if (isLabel) {
        const filtered = scopedArtists.filter(a => String(a.owner_id || '') === String(sessionUser?.id || sessionUser?._id || '') || ['ndufo', 'aisha', 'brian-omondi'].includes((a.subdomain || '').toLowerCase()));
        setArtists(filtered.length > 0 ? filtered : ownFallback);
        return;
      }

      // Standard creator / DJ / podcaster / consumer / etc.: strictly own account EPK & catalog only
      const ownOnly = scopedArtists.filter(a => {
        const sub = (a.subdomain || '').toLowerCase();
        const ownerId = String(a.owner_id || '');
        const uid = String(sessionUser?.id || sessionUser?._id || '');
        return (uid && ownerId === uid) || sub === ownSub;
      });
      setArtists(ownOnly.length > 0 ? ownOnly : ownFallback);
    } catch (err) {
      console.warn('Failed to load roster artists:', err);
      setArtists(ownFallback);
    }
  };

  const activeArtist = (activeSubdomain === 'all' && (isAdmin || isLabel || isAffiliate)) ? {
    name: isLabel ? 'All Roster Artists (Label Catalogue)' : (isAffiliate ? 'All Linked Account Talent' : 'All Artists (Entire Catalogue)'),
    subdomain: 'all',
    role: isLabel ? 'Signed Label Roster' : (isAffiliate ? 'Affiliate Linked Roster' : 'Entire Platform Catalogue'),
    genre: 'All Genres',
    avatar: ''
  } : (artists.find(
    a => (a.subdomain || '').toLowerCase() === (activeSubdomain || '').toLowerCase()
  ) || artists[0] || {
    name: sessionUser?.name || 'My Account',
    subdomain: (sessionUser?.username || 'artist').toLowerCase(),
    role: isLabel ? 'Artist' : 'Primary Account',
    genre: 'Afro-House',
    avatar: '/heroes/ndufo_hero_slide1_retina.jpg'
  });

  const handleOpenAdd = () => {
    setFormName('');
    setFormSubdomain('');
    setFormRole('Primary Artist');
    setFormGenre('Afro-fusion');
    setFormBio('');
    setFormAvatar('');
    setErrorMsg(null);
    setModalMode('add');
    setIsOpen(false);
  };

  const handleOpenEdit = (artist, e) => {
    e.stopPropagation();
    setTargetArtist(artist);
    setFormName(artist.name || '');
    setFormSubdomain(artist.subdomain || '');
    setFormRole(artist.role || 'Primary Artist');
    setFormGenre(artist.genre || 'Afro-fusion');
    setFormBio(artist.bio || '');
    setFormAvatar(artist.avatar || '');
    setErrorMsg(null);
    setModalMode('edit');
    setIsOpen(false);
  };

  const handleAvatarFileUpload = async (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please select a valid image file (.jpg, .png, .webp).');
      return;
    }
    setAvatarUploading(true);
    setErrorMsg(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', 'avatars');
      formData.append('subdomain', formSubdomain.trim() || resolvedSubdomainFallback());
      formData.append('title', `${formName.trim() || 'Artist'} Profile Image`);

      const tok = tokenStore?.get?.();
      const res = await fetch(`${BASE}/api/storage/upload`, {
        method: 'POST',
        headers: tok ? { Authorization: `Bearer ${tok}` } : {},
        credentials: 'include',
        body: formData
      });
      if (!res.ok) {
        throw new Error(`Image upload failed (${res.status})`);
      }
      const data = await res.json();
      const uploadedUrl = data.url || data.public_url || data.asset?.media_url || '';
      if (!uploadedUrl) throw new Error('Storage did not return an image URL.');
      setFormAvatar(uploadedUrl);
    } catch (err) {
      logAppError('Artist Roster', 'ArtistRosterSelector.handleAvatarFileUpload', err);
      setErrorMsg(err.message || 'Failed to upload profile image.');
    } finally {
      setAvatarUploading(false);
    }
  };

  const resolvedSubdomainFallback = () =>
    (sessionUser?.username || formName || 'artist').toLowerCase().replace(/[^a-z0-9_-]/g, '');

  const handleSaveArtist = async (e) => {
    e.preventDefault();
    if (!formName.trim()) {
      setErrorMsg('Artist name is required');
      return;
    }
    if (avatarUploading) {
      setErrorMsg('Please wait for the profile image upload to finish.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    const payload = {
      name: formName.trim(),
      subdomain: formSubdomain.trim() || formName.toLowerCase().replace(/[^a-z0-9]/g, '-'),
      role: formRole,
      genre: formGenre,
      bio: formBio,
      avatar: formAvatar || ''
    };

    try {
      const url = modalMode === 'edit' && targetArtist
        ? `${BASE}/api/catalog/artists/${targetArtist.id || targetArtist.subdomain}`
        : `${BASE}/api/catalog/artists`;
      const method = modalMode === 'edit' ? 'PUT' : 'POST';
      const headers = { 'Content-Type': 'application/json' };
      const tok = tokenStore?.get?.();
      if (tok) headers['Authorization'] = `Bearer ${tok}`;

      const res = await fetch(url, {
        method,
        headers,
        credentials: 'include',
        body: JSON.stringify(payload)
      });

      const rawText = await res.text();
      let data = {};
      try { data = rawText ? JSON.parse(rawText) : {}; } catch (_) {}

      if (res.ok) {
        if (Array.isArray(data.artists)) {
          setArtists(data.artists);
        }
        window.dispatchEvent(new CustomEvent('tunemavens-artists-updated'));
        setModalMode(null);
        if (typeof onSelectArtist === 'function') {
          onSelectArtist(data.artist || payload);
        }
      } else {
        setErrorMsg(data?.detail || `Failed to save artist profile (${res.status})`);
      }
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteArtist = async (artist, e) => {
    e.stopPropagation();
    if (artist.subdomain === 'ndufo') {
      alert('Cannot delete default system artist Ndufo.');
      return;
    }
    if (!window.confirm(`Are you sure you want to remove artist "${artist.name}" from your roster?`)) return;

    try {
      const headers = {};
      const tok = tokenStore?.get?.();
      if (tok) headers['Authorization'] = `Bearer ${tok}`;
      const res = await fetch(`${BASE}/api/catalog/artists/${artist.id || artist.subdomain}`, {
        method: 'DELETE',
        headers,
        credentials: 'include',
      });
      if (res.ok) {
        loadArtists();
        window.dispatchEvent(new CustomEvent('tunemavens-artists-updated'));
        if (activeArtist.subdomain === artist.subdomain) {
          const fallback = artists.find(a => a.subdomain !== artist.subdomain) || { subdomain: 'ndufo', name: 'Ndufo' };
          if (typeof onSelectArtist === 'function') {
            onSelectArtist(fallback);
          }
        }
      } else {
        const errData = await res.json().catch(() => ({}));
        const msg = errData?.detail || `Failed to delete artist (${res.status})`;
        logAppError('Artist Roster', 'ArtistRosterSelector.handleDeleteArtist', new Error(msg));
        alert(msg);
      }
    } catch (err) {
      logAppError('Artist Roster', 'ArtistRosterSelector.handleDeleteArtist', err);
      alert(`Error deleting artist: ${err.message}`);
    }
  };

  const filteredArtists = artists.filter(a =>
    (a.name || '').toLowerCase().includes(search.toLowerCase()) ||
    (a.genre || '').toLowerCase().includes(search.toLowerCase()) ||
    (a.role || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div ref={containerRef} style={{ position: 'relative', display: 'inline-block' }}>
      {/* Active Artist Pill Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        style={{
          background: 'rgba(15, 23, 42, 0.85)',
          border: '1px solid rgba(34, 211, 238, 0.35)',
          borderRadius: '4px',
          padding: compact ? '4px 10px' : '6px 14px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          cursor: 'pointer',
          color: '#fff',
          boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
          transition: 'all 0.2s ease'
        }}
        title="Switch active artist roster profile"
      >
        {/* Avatar */}
        <div style={{
          width: compact ? '20px' : '26px',
          height: compact ? '20px' : '26px',
          borderRadius: '50%',
          overflow: 'hidden',
          border: '1.5px solid #22d3ee',
          flexShrink: 0,
          background: '#04060d'
        }}>
          <img
            src={activeArtist.avatar || '/heroes/ndufo_hero_slide1_retina.jpg'}
            alt={activeArtist.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            onError={(e) => { e.target.src = '/heroes/ndufo_hero_slide1_retina.jpg'; }}
          />
        </div>

        <div style={{ textAlign: 'left', lineHeight: 1.1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: compact ? '11.5px' : '13px', fontWeight: 800, color: '#fff' }}>
              {activeArtist.name || 'Ndufo'}
            </span>
            <span style={{
              fontSize: '9px',
              fontWeight: 700,
              color: '#22d3ee',
              background: 'rgba(34, 211, 238, 0.12)',
              padding: '1px 5px',
              borderRadius: '2px',
              textTransform: 'uppercase'
            }}>
              {activeArtist.genre || 'Afro-fusion'}
            </span>
          </div>
          {!compact && (
            <span style={{ fontSize: '10px', color: '#94a3b8' }}>
              {activeArtist.role || 'Roster Artist'} • {activeArtist.subdomain}.tunemavens.com
            </span>
          )}
        </div>

        <RiArrowDownSLine size={16} color="#22d3ee" style={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s ease' }} />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div style={{
          position: 'absolute',
          top: 'calc(100% + 6px)',
          left: 0,
          minWidth: '320px',
          background: '#0c101d',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          borderRadius: '6px',
          boxShadow: '0 16px 36px rgba(0,0,0,0.85)',
          zIndex: 9999,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}>
          {/* Search Header */}
          <div style={{ padding: '10px 12px', borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.02)' }}>
            <div style={{ position: 'relative' }}>
              <RiSearchLine size={13} style={{ position: 'absolute', left: '8px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
              <input
                type="text"
                placeholder="Search artists by name or genre..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{
                  width: '100%',
                  padding: '5px 8px 5px 28px',
                  background: '#04060d',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '3px',
                  color: '#fff',
                  fontSize: '11.5px'
                }}
                autoFocus
              />
            </div>
          </div>

          {/* Artists List */}
          <div style={{ maxHeight: '240px', overflowY: 'auto', padding: '6px' }}>
            {/* Scoped All Option (Admin = Entire Platform, Label = Signed Roster, Affiliate = Linked Account Talent) */}
            {(isAdmin || isLabel || isAffiliate) && (
              <div
                onClick={() => {
                  if (typeof onSelectArtist === 'function') {
                    onSelectArtist({
                      subdomain: 'all',
                      name: isLabel ? 'All Roster Artists (Label Catalog)' : (isAffiliate ? 'All Linked Account Talent' : 'All Artists (Entire Catalogue)'),
                      role: isLabel ? 'Signed Label Roster' : (isAffiliate ? 'Affiliate Linked Roster' : 'Full Platform Catalogue'),
                      genre: 'All Genres',
                      avatar: ''
                    });
                  }
                  setIsOpen(false);
                }}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '8px 10px',
                borderRadius: '3px',
                cursor: 'pointer',
                background: activeSubdomain === 'all' ? 'rgba(0, 240, 255, 0.12)' : 'rgba(255,255,255,0.03)',
                border: activeSubdomain === 'all' ? '1px solid #00f0ff' : '1px solid transparent',
                marginBottom: '4px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{
                  width: '24px',
                  height: '24px',
                  borderRadius: '3px',
                  background: isLabel ? '#a855f7' : '#00f0ff',
                  color: isLabel ? '#fff' : '#000',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 900,
                  fontSize: '10px'
                }}>
                  {isLabel ? 'LBL' : (isAffiliate ? 'AFF' : 'ALL')}
                </div>
                <div>
                  <div style={{ fontSize: '11.5px', fontWeight: 800, color: activeSubdomain === 'all' ? (isLabel ? '#c084fc' : '#00f0ff') : '#fff' }}>
                    {isLabel ? 'All Roster Artists (Label Catalog)' : (isAffiliate ? 'All Linked Account Talent' : 'All Artists (Entire Catalogue)')}
                  </div>
                  <div style={{ fontSize: '9.5px', color: '#94a3b8' }}>
                    {isLabel ? 'Aggregated catalogue across artists' : (isAffiliate ? 'EPKs & IP belonging to users under your affiliate account' : 'Full platform discography across all creators')}
                  </div>
                </div>
              </div>
              {activeSubdomain === 'all' && <RiCheckLine size={15} color={isLabel ? '#a855f7' : '#00f0ff'} />}
            </div>
            )}

            {filteredArtists.map(artist => {
              const isSelected = (artist.subdomain || '').toLowerCase() === (activeArtist.subdomain || '').toLowerCase();
              return (
                <div
                  key={artist.id || artist.subdomain}
                  onClick={() => {
                    if (typeof onSelectArtist === 'function') {
                      onSelectArtist(artist);
                    }
                    setIsOpen(false);
                  }}
                  style={{
                    padding: '8px 10px',
                    borderRadius: '3px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    background: isSelected ? 'rgba(34, 211, 238, 0.1)' : 'transparent',
                    border: isSelected ? '1px solid rgba(34, 211, 238, 0.25)' : '1px solid transparent',
                    marginBottom: '4px',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '26px', height: '26px', borderRadius: '50%', overflow: 'hidden', background: '#1e293b', flexShrink: 0 }}>
                      <img
                        src={artist.avatar || '/heroes/ndufo_hero_slide1_retina.jpg'}
                        alt={artist.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        onError={(e) => { e.target.src = '/heroes/ndufo_hero_slide1_retina.jpg'; }}
                      />
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <span style={{ fontSize: '12px', fontWeight: 700, color: isSelected ? '#22d3ee' : '#fff' }}>
                          {artist.name}
                        </span>
                        {isSelected && <RiCheckLine size={13} color="#22d3ee" />}
                      </div>
                      <div style={{ fontSize: '10px', color: '#94a3b8' }}>
                        {artist.role || 'Artist'} • <span style={{ color: '#cbd5e1' }}>{artist.genre || 'Afro-fusion'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions (Edit / Delete) */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <button
                      type="button"
                      title="Edit artist metadata"
                      onClick={(e) => handleOpenEdit(artist, e)}
                      style={{ background: 'transparent', border: 'none', color: '#64748b', cursor: 'pointer', padding: '4px' }}
                    >
                      <RiEditLine size={13} />
                    </button>
                    {artist.subdomain !== 'ndufo' && (
                      <button
                        type="button"
                        title="Remove artist"
                        onClick={(e) => handleDeleteArtist(artist, e)}
                        style={{ background: 'transparent', border: 'none', color: '#64748b', cursor: 'pointer', padding: '4px' }}
                      >
                        <RiDeleteBin6Line size={13} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Add Artist Footer Action */}
          <div style={{
            padding: '8px 12px',
            borderTop: '1px solid rgba(255,255,255,0.08)',
            background: 'rgba(255,255,255,0.02)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <span style={{ fontSize: '10.5px', color: '#64748b' }}>
              {artists.length} Artist(s) on Roster
            </span>
            <button
              type="button"
              onClick={handleOpenAdd}
              style={{
                background: '#22d3ee',
                color: '#0f172a',
                border: 'none',
                borderRadius: '3px',
                padding: '5px 10px',
                fontWeight: 800,
                fontSize: '11px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <RiAddLine size={14} /> Add Artist
            </button>
          </div>
        </div>
      )}

      {/* Add / Edit Artist Modal */}
      {modalMode && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.85)',
          backdropFilter: 'blur(10px)',
          zIndex: 99999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px'
        }}>
          <div style={{
            background: '#0c101d',
            border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: '6px',
            width: '100%',
            maxWidth: '520px',
            boxShadow: '0 25px 60px rgba(0,0,0,0.85)',
            overflow: 'hidden'
          }}>
            {/* Modal Header */}
            <div style={{
              padding: '14px 18px',
              borderBottom: '1px solid rgba(255,255,255,0.08)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: 'rgba(255,255,255,0.02)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <RiUserVoiceFill color="#22d3ee" size={16} />
                <h4 style={{ margin: 0, color: '#fff', fontSize: '14px', fontWeight: 800 }}>
                  {modalMode === 'add' ? 'Add New Artist to Roster' : `Edit Artist: ${targetArtist?.name}`}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                style={{ background: 'transparent', border: 'none', color: '#94a3b8', fontSize: '18px', cursor: 'pointer' }}
              >
                <RiCloseLine />
              </button>
            </div>

            {errorMsg && (
              <div style={{ padding: '8px 18px', background: 'rgba(239,68,68,0.2)', color: '#ef4444', fontSize: '11.5px', fontWeight: 700 }}>
                {errorMsg}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSaveArtist} style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '11px', color: '#94a3b8', fontWeight: 700, marginBottom: '4px' }}>
                  Artist / Act Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Aisha Wanjiku, Sauti Soul, Brian Omondi"
                  value={formName}
                  onChange={e => {
                    setFormName(e.target.value);
                    if (modalMode === 'add') {
                      setFormSubdomain(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, '-'));
                    }
                  }}
                  required
                  style={{ width: '100%', padding: '7px 10px', background: '#04060d', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '3px', color: '#fff', fontSize: '12px' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', color: '#94a3b8', fontWeight: 700, marginBottom: '4px' }}>
                    EPK Subdomain Slug *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. aisha"
                    value={formSubdomain}
                    onChange={e => setFormSubdomain(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''))}
                    required
                    style={{ width: '100%', padding: '7px 10px', background: '#04060d', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '3px', color: '#fff', fontSize: '12px' }}
                  />
                  <span style={{ fontSize: '9.5px', color: '#64748b' }}>.tunemavens.com</span>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '11px', color: '#94a3b8', fontWeight: 700, marginBottom: '4px' }}>
                    Primary Genre
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Afro-fusion, Amapiano"
                    value={formGenre}
                    onChange={e => setFormGenre(e.target.value)}
                    style={{ width: '100%', padding: '7px 10px', background: '#04060d', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '3px', color: '#fff', fontSize: '12px' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', color: '#94a3b8', fontWeight: 700, marginBottom: '4px' }}>
                    Role / Category
                  </label>
                  <select
                    value={formRole}
                    onChange={e => setFormRole(e.target.value)}
                    style={{ width: '100%', padding: '7px 10px', background: '#04060d', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '3px', color: '#fff', fontSize: '12px' }}
                  >
                    <option value="Primary Artist">Primary Artist</option>
                    <option value="Singer-Songwriter">Singer-Songwriter</option>
                    <option value="Producer / Composer">Producer / Composer</option>
                    <option value="Band / Group">Band / Group</option>
                    <option value="DJ / Remixer">DJ / Remixer</option>
                    <option value="Executive / Label Act">Executive / Label Act</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '11px', color: '#94a3b8', fontWeight: 700, marginBottom: '4px' }}>
                    Profile Image (Upload)
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {formAvatar ? (
                      <img
                        src={formAvatar}
                        alt="Profile preview"
                        style={{ width: '34px', height: '34px', borderRadius: '4px', objectFit: 'cover', border: '1px solid rgba(34,211,238,0.4)' }}
                      />
                    ) : (
                      <div style={{ width: '34px', height: '34px', borderRadius: '4px', background: '#04060d', border: '1px dashed rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
                        <RiImageAddFill size={16} />
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => avatarInputRef.current?.click()}
                      disabled={avatarUploading}
                      style={{
                        flex: 1,
                        padding: '7px 10px',
                        background: 'rgba(34,211,238,0.12)',
                        border: '1px solid rgba(34,211,238,0.35)',
                        borderRadius: '3px',
                        color: '#22d3ee',
                        fontSize: '11px',
                        fontWeight: 800,
                        cursor: avatarUploading ? 'wait' : 'pointer'
                      }}
                    >
                      {avatarUploading ? 'Uploading...' : (formAvatar ? 'Replace Image' : 'Upload Image')}
                    </button>
                    <input
                      ref={avatarInputRef}
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={e => handleAvatarFileUpload(e.target.files?.[0])}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', color: '#94a3b8', fontWeight: 700, marginBottom: '4px' }}>
                  Artist Bio / Synopsis
                </label>
                <textarea
                  rows={3}
                  placeholder="Brief synopsis of artist's sound, origins, and focus..."
                  value={formBio}
                  onChange={e => setFormBio(e.target.value)}
                  style={{ width: '100%', padding: '7px 10px', background: '#04060d', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '3px', color: '#fff', fontSize: '12px', resize: 'vertical' }}
                />
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '6px' }}>
                <button
                  type="button"
                  onClick={() => setModalMode(null)}
                  style={{ padding: '7px 14px', background: 'transparent', border: '1px solid rgba(255,255,255,0.15)', color: '#94a3b8', borderRadius: '3px', fontSize: '12px', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  style={{ padding: '7px 16px', background: '#22d3ee', color: '#0f172a', border: 'none', borderRadius: '3px', fontWeight: 800, fontSize: '12px', cursor: 'pointer' }}
                >
                  {loading ? 'Saving...' : modalMode === 'add' ? 'Add to Roster' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
