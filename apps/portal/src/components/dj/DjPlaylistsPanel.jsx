import React, { useState, useEffect } from 'react';
import {
  RiPlayListAddFill, RiPlayFill, RiDeleteBin6Line, RiAddLine,
  RiArrowUpSLine, RiArrowDownSLine, RiEditLine, RiCloseFill, RiCheckFill
} from 'react-icons/ri';
import { playlistsApi, normalizeMediaUrl, resolveAudioStreamUrl } from '../../lib/api';
import ImageUploadControl from '../common/ImageUploadControl.jsx';

export function PlaylistPickerModal({ mix, isOpen, onClose, onNotify }) {
  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setLoading(true);
    playlistsApi.list({ mine_only: true })
      .then((res) => setPlaylists(Array.isArray(res) ? res : []))
      .catch(() => setPlaylists([]))
      .finally(() => setLoading(false));
  }, [isOpen]);

  if (!isOpen || !mix) return null;

  const mixItem = {
    id: mix.id,
    mix_id: mix.id,
    title: mix.title,
    artist: mix.dj_name || 'Verified DJ',
    genre: mix.genre || 'Afro-House',
    duration: mix.duration || `${Math.round((mix.duration_seconds || 2400) / 60)}:00`,
    cover: mix.artwork_url || '',
    audioUrl: mix.audio_url || '',
    source_type: 'dj_mix',
  };

  const handleAddTo = async (plId) => {
    try {
      const res = await playlistsApi.addItem(plId, mixItem);
      if (res?.playlist) {
        setPlaylists((prev) => prev.map((p) => (p.id === plId ? res.playlist : p)));
      }
      onNotify?.(res?.message || `Added "${mix.title}" to playlist.`);
    } catch (err) {
      onNotify?.(err?.message || 'Failed to add to playlist.', 'error');
    }
  };

  const handleCreateAndAdd = async (e) => {
    e.preventDefault();
    if (!newTitle.trim() || creating) return;
    setCreating(true);
    try {
      const res = await playlistsApi.create({
        title: newTitle.trim(),
        visibility: 'public',
        cover_url: mix.artwork_url || '',
        tracks: [mixItem],
      });
      if (res?.playlist) {
        setPlaylists((prev) => [res.playlist, ...prev]);
      }
      setNewTitle('');
      onNotify?.(`Created "${newTitle.trim()}" and added "${mix.title}".`);
    } catch (err) {
      onNotify?.(err?.message || 'Failed to create playlist.', 'error');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card card-glass" style={{ maxWidth: '460px', width: '92%' }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-wrap">
            <RiPlayListAddFill className="modal-icon" />
            <h3>Save to Playlist</h3>
          </div>
          <button type="button" className="btn-icon" onClick={onClose}><RiCloseFill /></button>
        </div>

        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ fontSize: '12px', color: '#94a3b8' }}>
            Mix: <strong style={{ color: '#fff' }}>{mix.title}</strong>
          </div>

          {loading ? (
            <div style={{ color: '#94a3b8', fontSize: '12px' }}>Loading your playlists...</div>
          ) : playlists.length === 0 ? (
            <div style={{ color: '#94a3b8', fontSize: '12px' }}>No playlists yet. Create one below.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '220px', overflowY: 'auto' }}>
              {playlists.map((pl) => {
                const already = (pl.tracks || []).some((t) => String(t.id || t.mix_id) === String(mix.id));
                return (
                  <button
                    key={pl.id}
                    type="button"
                    onClick={() => !already && handleAddTo(pl.id)}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '8px 12px',
                      borderRadius: '4px',
                      background: already ? 'rgba(16,185,129,0.12)' : 'rgba(255,255,255,0.04)',
                      border: already ? '1px solid rgba(16,185,129,0.4)' : '1px solid rgba(255,255,255,0.1)',
                      color: '#fff',
                      cursor: already ? 'default' : 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 700 }}>{pl.title}</div>
                      <div style={{ fontSize: '10.5px', color: '#94a3b8' }}>
                        {pl.track_count || 0} item(s) · {pl.visibility || 'public'}
                      </div>
                    </div>
                    <span style={{ fontSize: '11px', fontWeight: 800, color: already ? '#10b981' : '#22d3ee' }}>
                      {already ? <><RiCheckFill /> Added</> : '+ Add'}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          <form onSubmit={handleCreateAndAdd} style={{ display: 'flex', gap: '8px', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '12px' }}>
            <input
              type="text"
              className="input-dark"
              style={{ flex: 1 }}
              placeholder="New playlist title..."
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
            />
            <button type="submit" className="btn-primary" disabled={creating || !newTitle.trim()}>
              <RiAddLine />
              <span>{creating ? 'Creating...' : 'Create & Add'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function DjPlaylistsPanel({ mixes = [], onPlayTrack, onNotify }) {
  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [editingPl, setEditingPl] = useState(null);
  const [form, setForm] = useState({ title: '', description: '', visibility: 'public', cover_url: '' });
  const [selectedMixToAdd, setSelectedMixToAdd] = useState('');

  const loadPlaylists = async () => {
    setLoading(true);
    try {
      const res = await playlistsApi.list({ mine_only: true });
      setPlaylists(Array.isArray(res) ? res : []);
    } catch {
      setPlaylists([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPlaylists();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setCreating(true);
    try {
      const res = await playlistsApi.create(form);
      if (res?.playlist) {
        setPlaylists((prev) => [res.playlist, ...prev]);
        setExpandedId(res.playlist.id);
      }
      setForm({ title: '', description: '', visibility: 'public', cover_url: '' });
      setShowCreate(false);
      onNotify?.('Playlist created and synced to your DJ EPK.');
    } catch (err) {
      onNotify?.(err?.message || 'Failed to create playlist.', 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingPl) return;
    try {
      const res = await playlistsApi.update(editingPl.id, {
        title: editingPl.title,
        description: editingPl.description,
        visibility: editingPl.visibility,
        cover_url: editingPl.cover_url,
      });
      if (res?.playlist) {
        setPlaylists((prev) => prev.map((p) => (p.id === editingPl.id ? res.playlist : p)));
      }
      setEditingPl(null);
      onNotify?.('Playlist updated.');
    } catch (err) {
      onNotify?.(err?.message || 'Failed to update playlist.', 'error');
    }
  };

  const handleDelete = async (pl) => {
    if (!window.confirm(`Delete playlist "${pl.title}"?`)) return;
    try {
      await playlistsApi.delete(pl.id);
      setPlaylists((prev) => prev.filter((p) => p.id !== pl.id));
      onNotify?.(`Deleted "${pl.title}".`);
    } catch (err) {
      onNotify?.(err?.message || 'Failed to delete playlist.', 'error');
    }
  };

  const handleAddMixToPlaylist = async (plId) => {
    const mix = mixes.find((m) => String(m.id) === String(selectedMixToAdd));
    if (!mix) return;
    try {
      const res = await playlistsApi.addItem(plId, {
        id: mix.id,
        mix_id: mix.id,
        title: mix.title,
        artist: mix.dj_name || 'Verified DJ',
        genre: mix.genre || 'Afro-House',
        duration: mix.duration || `${Math.round((mix.duration_seconds || 2400) / 60)}:00`,
        cover: mix.artwork_url || '',
        audioUrl: mix.audio_url || '',
        source_type: 'dj_mix',
      });
      if (res?.playlist) {
        setPlaylists((prev) => prev.map((p) => (p.id === plId ? res.playlist : p)));
      }
      setSelectedMixToAdd('');
      onNotify?.(res?.message || 'Added mix to playlist.');
    } catch (err) {
      onNotify?.(err?.message || 'Could not add mix.', 'error');
    }
  };

  const handleRemoveItem = async (plId, itemId) => {
    try {
      const res = await playlistsApi.removeItem(plId, itemId);
      if (res?.playlist) {
        setPlaylists((prev) => prev.map((p) => (p.id === plId ? res.playlist : p)));
      }
    } catch (err) {
      onNotify?.(err?.message || 'Could not remove item.', 'error');
    }
  };

  const handleMoveItem = async (pl, idx, dir) => {
    const tracks = [...(pl.tracks || [])];
    const target = idx + dir;
    if (target < 0 || target >= tracks.length) return;
    const [moved] = tracks.splice(idx, 1);
    tracks.splice(target, 0, moved);
    const orderedIds = tracks.map((t) => String(t.id || t.mix_id));
    try {
      const res = await playlistsApi.reorder(pl.id, orderedIds);
      if (res?.playlist) {
        setPlaylists((prev) => prev.map((p) => (p.id === pl.id ? res.playlist : p)));
      }
    } catch (err) {
      onNotify?.(err?.message || 'Failed to reorder.', 'error');
    }
  };

  const playPlaylist = (pl, startIndex = 0) => {
    const queue = (pl.tracks || []).map((t) => ({
      ...t,
      coverArt: normalizeMediaUrl(t.cover || t.coverArt),
      audioUrl: resolveAudioStreamUrl(t.audioUrl || t.audio_url || t.id || t.title),
    }));
    if (queue.length > 0 && typeof onPlayTrack === 'function') {
      onPlayTrack(queue[startIndex] || queue[0], queue);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }} data-testid="dj-playlists-panel">
      <div className="card-glass" style={{ padding: '18px 22px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <RiPlayListAddFill style={{ color: '#22d3ee' }} />
            DJ Curated Playlists (YouTube-Style Queues &amp; EPK Sync)
          </h3>
          <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#94a3b8' }}>
            Organize your mixes and sets into ordered public, unlisted, or private playlists. Public playlists sync directly to your DJ EPK.
          </p>
        </div>
        <button type="button" className="btn-primary" onClick={() => setShowCreate(!showCreate)}>
          <RiAddLine />
          <span>{showCreate ? 'Close Form' : 'New Playlist'}</span>
        </button>
      </div>

      {showCreate && (
        <form onSubmit={handleCreate} className="card-glass" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label>Playlist Title *</label>
              <input
                type="text"
                className="input-dark"
                required
                placeholder="e.g. Friday Night Afro-Tech Warmup"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Visibility</label>
              <select
                className="input-dark"
                value={form.visibility}
                onChange={(e) => setForm({ ...form, visibility: e.target.value })}
              >
                <option value="public">Public (Shown on DJ EPK)</option>
                <option value="unlisted">Unlisted (Shareable Link)</option>
                <option value="private">Private (Only You)</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea
              rows={2}
              className="input-dark"
              placeholder="Curated continuous sets for late-night club warmups..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <ImageUploadControl
            value={form.cover_url}
            onChange={(url) => setForm({ ...form, cover_url: url })}
            label="Playlist Cover Artwork"
            folder="artwork"
            compact
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
            <button type="button" className="btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={creating}>
              <span>{creating ? 'Creating...' : 'Create Playlist'}</span>
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="card-glass" style={{ padding: '32px', textAlign: 'center', color: '#94a3b8' }}>Loading playlists...</div>
      ) : playlists.length === 0 ? (
        <div className="card-glass" style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>
          <RiPlayListAddFill size={32} style={{ color: '#22d3ee', marginBottom: '8px', opacity: 0.6 }} />
          <div style={{ color: '#fff', fontWeight: 700, marginBottom: '4px' }}>No Playlists Created Yet</div>
          <div style={{ fontSize: '12px' }}>Click <strong>New Playlist</strong> above or use <strong>+ Playlist</strong> on any DJ mix card.</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {playlists.map((pl) => {
            const isExp = expandedId === pl.id;
            const coverSrc = normalizeMediaUrl(pl.cover || pl.coverArt);
            return (
              <div key={pl.id} className="card-glass" style={{ padding: '16px 20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: 0 }}>
                    {coverSrc ? (
                      <img src={coverSrc} alt={pl.title} style={{ width: '56px', height: '56px', borderRadius: '4px', objectFit: 'cover', flexShrink: 0 }} />
                    ) : (
                      <div style={{ width: '56px', height: '56px', borderRadius: '4px', background: 'rgba(34,211,238,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#22d3ee', flexShrink: 0 }}>
                        <RiPlayListAddFill size={22} />
                      </div>
                    )}
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <strong style={{ color: '#fff', fontSize: '15px' }}>{pl.title}</strong>
                        <span style={{ fontSize: '10px', padding: '2px 7px', borderRadius: '999px', background: 'rgba(34,211,238,0.12)', color: '#22d3ee', textTransform: 'uppercase', fontWeight: 800 }}>
                          {pl.visibility || 'public'}
                        </span>
                        <span style={{ fontSize: '11px', color: '#94a3b8' }}>{pl.track_count || 0} item(s)</span>
                      </div>
                      {pl.description && <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '3px' }}>{pl.description}</div>}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                    {(pl.tracks || []).length > 0 && (
                      <button type="button" className="btn-primary mini" onClick={() => playPlaylist(pl, 0)}>
                        <RiPlayFill size={13} /> <span>Play All</span>
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn-secondary mini"
                      onClick={() => setExpandedId(isExp ? null : pl.id)}
                    >
                      <span>{isExp ? 'Hide Queue' : 'Manage Queue'}</span>
                    </button>
                    <button
                      type="button"
                      className="btn-secondary mini"
                      onClick={() => setEditingPl({
                        id: pl.id,
                        title: pl.title,
                        description: pl.description || '',
                        visibility: pl.visibility || 'public',
                        cover_url: pl.cover || '',
                      })}
                    >
                      <RiEditLine size={13} />
                    </button>
                    <button
                      type="button"
                      className="btn-secondary mini"
                      style={{ color: '#fca5a5', borderColor: 'rgba(239,68,68,0.3)' }}
                      onClick={() => handleDelete(pl)}
                    >
                      <RiDeleteBin6Line size={13} />
                    </button>
                  </div>
                </div>

                {isExp && (
                  <div style={{ marginTop: '14px', paddingTop: '14px', borderTop: '1px solid rgba(255,255,255,0.08)', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <select
                        className="input-dark"
                        style={{ flex: 1, minWidth: '200px' }}
                        value={selectedMixToAdd}
                        onChange={(e) => setSelectedMixToAdd(e.target.value)}
                      >
                        <option value="">Select a DJ mix to add...</option>
                        {mixes.map((m) => (
                          <option key={m.id} value={m.id}>{m.title} — {m.dj_name}</option>
                        ))}
                      </select>
                      <button type="button" className="btn-primary mini" disabled={!selectedMixToAdd} onClick={() => handleAddMixToPlaylist(pl.id)}>
                        <RiAddLine /> Add to Queue
                      </button>
                    </div>

                    {(pl.tracks || []).length === 0 ? (
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Queue is empty. Add a DJ mix above.</div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {pl.tracks.map((item, idx) => (
                          <div
                            key={item.id || idx}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '10px',
                              padding: '8px 12px',
                              borderRadius: '4px',
                              background: 'rgba(255,255,255,0.03)',
                              border: '1px solid rgba(255,255,255,0.06)',
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                              <span style={{ color: '#64748b', fontSize: '12px', width: '20px' }}>{idx + 1}.</span>
                              <div style={{ minWidth: 0 }}>
                                <div style={{ fontSize: '13px', fontWeight: 700, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.title}</div>
                                <div style={{ fontSize: '11px', color: '#94a3b8' }}>{item.artist} · {item.genre} · {item.duration}</div>
                              </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                              <button type="button" className="btn-secondary mini" onClick={() => playPlaylist(pl, idx)} title="Play"><RiPlayFill size={12} /></button>
                              <button type="button" className="btn-secondary mini" disabled={idx === 0} onClick={() => handleMoveItem(pl, idx, -1)} title="Move up"><RiArrowUpSLine size={13} /></button>
                              <button type="button" className="btn-secondary mini" disabled={idx === pl.tracks.length - 1} onClick={() => handleMoveItem(pl, idx, 1)} title="Move down"><RiArrowDownSLine size={13} /></button>
                              <button type="button" className="btn-secondary mini" style={{ color: '#fca5a5' }} onClick={() => handleRemoveItem(pl.id, String(item.id || item.mix_id))} title="Remove"><RiDeleteBin6Line size={12} /></button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {editingPl && (
        <div className="modal-backdrop" onClick={() => setEditingPl(null)}>
          <div className="modal-card card-glass" style={{ maxWidth: '480px', width: '92%' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-wrap">
                <RiEditLine className="modal-icon" />
                <h3>Edit Playlist</h3>
              </div>
              <button type="button" className="btn-icon" onClick={() => setEditingPl(null)}><RiCloseFill /></button>
            </div>
            <form onSubmit={handleSaveEdit}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div className="form-group">
                  <label>Title *</label>
                  <input type="text" className="input-dark" required value={editingPl.title} onChange={(e) => setEditingPl({ ...editingPl, title: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Visibility</label>
                  <select className="input-dark" value={editingPl.visibility} onChange={(e) => setEditingPl({ ...editingPl, visibility: e.target.value })}>
                    <option value="public">Public (Shown on DJ EPK)</option>
                    <option value="unlisted">Unlisted</option>
                    <option value="private">Private</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea rows={2} className="input-dark" value={editingPl.description} onChange={(e) => setEditingPl({ ...editingPl, description: e.target.value })} />
                </div>
                <ImageUploadControl
                  value={editingPl.cover_url}
                  onChange={(url) => setEditingPl({ ...editingPl, cover_url: url })}
                  label="Cover Artwork"
                  folder="artwork"
                  compact
                />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setEditingPl(null)}>Cancel</button>
                <button type="submit" className="btn-primary">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
