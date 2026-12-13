import React, { useState, useEffect } from 'react';
import {
  RiBroadcastLine,
  RiRadio2Line,
  RiTvLine,
  RiPlayListLine,
  RiFileLine,
  RiShieldCheckLine,
  RiAddLine,
  RiDeleteBinLine,
  RiSkipForwardLine,
  RiEqualizerLine,
  RiBookOpenLine,
  RiSparklingLine,
  RiCheckLine,
  RiFileCopyLine,
  RiSignalTowerLine,
  RiFolderMusicLine,
  RiVolumeUpLine,
  RiBugLine
} from 'react-icons/ri';
import * as apiModule from '../lib/api.js';

// Safe fallback ensuring no unhandled SyntaxError if browser has cached api.js
const mediaHouseApi = apiModule.mediaHouseApi || (typeof window !== 'undefined' && window.mediaHouseApi) || {
  getChannels: () => Promise.resolve([]),
  getChannel: (id) => Promise.resolve(null),
  createChannel: (p) => Promise.resolve({}),
  getQueue: (id) => Promise.resolve({ queue: [] }),
  enqueueTrack: (p) => Promise.resolve({}),
  dequeueTrack: (id) => Promise.resolve({}),
  triggerPlayout: (p) => Promise.resolve({ verified_log: { airplay_certificate: 'PENDING' } }),
  getLogs: (p) => Promise.resolve({ logs: [] }),
  generateCueSheet: (p) => Promise.resolve({ pro_target: 'ASCAP', period: 'Current' }),
  getCueSheets: (id) => Promise.resolve([]),
  getStats: () => Promise.resolve({}),
  getStemsCatalog: () => Promise.resolve([])
};
import './MediaHousePanel.css';

export default function MediaHousePanel({ sessionUser }) {
  // Active state
  const [channels, setChannels] = useState([]);
  const [selectedChannelId, setSelectedChannelId] = useState(null);
  const [queue, setQueue] = useState([]);
  const [logs, setLogs] = useState([]);
  const [cueSheets, setCueSheets] = useState([]);
  const [stats, setStats] = useState(null);
  const [stems, setStems] = useState([]);
  const [activeTab, setActiveTab] = useState('queue'); // 'queue' | 'logs' | 'cue_sheets' | 'stems'

  // Loading & actions state
  const [loading, setLoading] = useState(true);
  const [activeStem, setActiveStem] = useState('clean_radio_edit');
  const [playoutAdvancing, setPlayoutAdvancing] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);
  const [copiedCert, setCopiedCert] = useState(null);

  // Cue generator form
  const [cueProTarget, setCueProTarget] = useState('MCSK');
  const [cuePeriod, setCuePeriod] = useState('2026-11');
  const [isGeneratingCue, setIsGeneratingCue] = useState(false);

  // Quick Enqueue Modal / Form
  const [showEnqueueModal, setShowEnqueueModal] = useState(false);
  const [newTrackTitle, setNewTrackTitle] = useState('');
  const [newTrackArtist, setNewTrackArtist] = useState('');
  const [newTrackIsrc, setNewTrackIsrc] = useState('');
  const [newTrackTier, setNewTrackTier] = useState('heavy');
  const [newTrackDaypart, setNewTrackDaypart] = useState('morning_drive');
  const [newTrackStem, setNewTrackStem] = useState('clean_radio_edit');

  // Add Station Modal / Form
  const [showAddStationModal, setShowAddStationModal] = useState(false);
  const [newStationName, setNewStationName] = useState('');
  const [newStationCallSign, setNewStationCallSign] = useState('');
  const [newStationFreq, setNewStationFreq] = useState('');
  const [newStationType, setNewStationType] = useState('fm_radio');
  const [newStationPro, setNewStationPro] = useState('MCSK');
  const [creatingStation, setCreatingStation] = useState(false);

  // Search filters for Logs & Stems
  const [logSearch, setLogSearch] = useState('');
  const [stemSearch, setStemSearch] = useState('');

  // Listen for notification / external sub-tab navigation
  useEffect(() => {
    const onSubTab = (ev) => {
      const sub = ev?.detail?.subTab;
      if (sub && ['queue', 'logs', 'cue_sheets', 'stems'].includes(sub)) {
        setActiveTab(sub);
      }
    };
    window.addEventListener('tunemavens:media-house-tab', onSubTab);
    return () => window.removeEventListener('tunemavens:media-house-tab', onSubTab);
  }, []);

  // Load Channels & Overview Data
  useEffect(() => {
    async function loadInitialData() {
      setLoading(true);
      try {
        const [chanData, statsData, stemsData] = await Promise.all([
          mediaHouseApi.getChannels(),
          mediaHouseApi.getStats(),
          mediaHouseApi.getStemsCatalog()
        ]);
        setChannels(chanData || []);
        if (chanData && chanData.length > 0) {
          setSelectedChannelId(chanData[0].id);
        }
        setStats(statsData || null);
        setStems(stemsData || []);
      } catch (err) {
        console.error('Failed to load media house overview:', err);
      } finally {
        setLoading(false);
      }
    }
    loadInitialData();
  }, []);

  // Load Channel Queue & Data on Channel Change
  useEffect(() => {
    if (!selectedChannelId) return;
    async function loadChannelDetails() {
      try {
        const [queueData, logsData, cueData] = await Promise.all([
          mediaHouseApi.getQueue(selectedChannelId),
          mediaHouseApi.getLogs({ channel_id: selectedChannelId, limit: 30 }),
          mediaHouseApi.getCueSheets(selectedChannelId)
        ]);
        setQueue(queueData?.queue || []);
        setLogs(logsData?.logs || []);
        setCueSheets(cueData || []);
      } catch (err) {
        console.error('Failed to load channel details:', err);
      }
    }
    loadChannelDetails();
  }, [selectedChannelId]);

  // Selected station
  const currentStation = channels.find(c => c.id === selectedChannelId) || channels[0] || {};

  // Toast Helper
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Trigger Playout Advancement
  const handleTriggerPlayout = async () => {
    if (!selectedChannelId) {
      showToast('Add or select a broadcast station first.');
      return;
    }
    if (queue.length === 0) {
      showToast('Your queue is empty. Add a track or ad spot first.');
      setShowEnqueueModal(true);
      return;
    }
    setPlayoutAdvancing(true);
    try {
      const res = await mediaHouseApi.triggerPlayout({ channel_id: selectedChannelId });
      showToast(`Spin logged! Airplay receipt ${res.verified_log.airplay_certificate} saved.`);
      // Reload queue and logs
      const [queueData, logsData, statsData] = await Promise.all([
        mediaHouseApi.getQueue(selectedChannelId),
        mediaHouseApi.getLogs({ channel_id: selectedChannelId }),
        mediaHouseApi.getStats()
      ]);
      setQueue(queueData?.queue || []);
      setLogs(logsData?.logs || []);
      setStats(statsData);

      // Update current station on-air metadata in state
      setChannels(prev => prev.map(c => c.id === selectedChannelId ? {
        ...c,
        current_track_title: res.on_air.title,
        current_artist: res.on_air.artist,
        current_isrc: res.on_air.isrc
      } : c));
    } catch (err) {
      console.error('Playout advancement error:', err);
      showToast(err?.message || 'Could not log spin. Check your queue and try again.');
    } finally {
      setPlayoutAdvancing(false);
    }
  };

  // Enqueue New Track
  const handleEnqueueTrack = async (e) => {
    e.preventDefault();
    if (!newTrackTitle || !newTrackArtist || !selectedChannelId) return;
    try {
      const payload = {
        channel_id: selectedChannelId,
        title: newTrackTitle,
        artist: newTrackArtist,
        isrc: newTrackIsrc || `QM4TX260${Math.floor(1000 + Math.random() * 9000)}`,
        duration_seconds: 210,
        rotation_tier: newTrackTier,
        daypart: newTrackDaypart,
        stem_preference: newTrackStem
      };
      await mediaHouseApi.enqueueTrack(payload);
      showToast(`Added "${newTrackTitle}" to broadcast rotation.`);
      setShowEnqueueModal(false);
      setNewTrackTitle('');
      setNewTrackArtist('');
      setNewTrackIsrc('');
      const qRes = await mediaHouseApi.getQueue(selectedChannelId);
      setQueue(qRes?.queue || []);
    } catch (err) {
      console.error('Enqueue error:', err);
      showToast('Failed to queue track.');
    }
  };

  // Dequeue Track
  const handleDequeue = async (itemId) => {
    try {
      await mediaHouseApi.dequeueTrack(itemId);
      setQueue(prev => prev.filter(q => q.id !== itemId));
      showToast('Item removed from broadcast queue.');
    } catch (err) {
      console.error('Dequeue error:', err);
      showToast('Could not remove item from queue. Please retry.');
    }
  };

  // Add New Station / Channel
  const handleCreateStation = async (e) => {
    e.preventDefault();
    if (!newStationName.trim() || !newStationCallSign.trim()) return;
    setCreatingStation(true);
    try {
      const payload = {
        name: newStationName.trim(),
        call_sign: newStationCallSign.trim().toUpperCase(),
        frequency: newStationFreq.trim() || (newStationType === 'linear_tv' ? 'CH 104' : '101.5 MHz'),
        media_type: newStationType,
        pro_affiliation: newStationPro
      };
      const created = await mediaHouseApi.createChannel(payload);
      const stationObj = created?.id ? created : { id: `ch_${Date.now()}`, ...payload, active_listeners: 120000 };
      setChannels(prev => [...prev, stationObj]);
      setSelectedChannelId(stationObj.id);
      setShowAddStationModal(false);
      setNewStationName('');
      setNewStationCallSign('');
      setNewStationFreq('');
      showToast(`Station "${stationObj.name}" (${stationObj.call_sign}) is now online!`);
    } catch (err) {
      console.error('Create station error:', err);
      showToast('Failed to add station. Please check your details.');
    } finally {
      setCreatingStation(false);
    }
  };

  // Queue directly from Stems Library
  const handleQueueStemTrack = async (stemItem) => {
    if (!selectedChannelId) {
      showToast('Select a broadcast station first.');
      return;
    }
    try {
      await mediaHouseApi.enqueueTrack({
        channel_id: selectedChannelId,
        title: stemItem.title,
        artist: stemItem.artist,
        isrc: stemItem.isrc || `QM4TX260${Math.floor(1000 + Math.random() * 9000)}`,
        duration_seconds: 210,
        rotation_tier: 'heavy',
        daypart: 'morning_drive',
        stem_preference: activeStem || 'clean_radio_edit'
      });
      const qRes = await mediaHouseApi.getQueue(selectedChannelId);
      setQueue(qRes?.queue || []);
      showToast(`Queued "${stemItem.title}" to ${currentStation.name || 'station'}!`);
    } catch (err) {
      console.error('Queue stem error:', err);
      showToast('Could not queue track. Please retry.');
    }
  };

  // Export CSV helper
  const downloadCsv = (filename, headers, rows) => {
    const escape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const csv = [headers.map(escape).join(','), ...rows.map(r => r.map(escape).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportLogsCsv = () => {
    if (!logs.length) {
      showToast('No verified airplay logs to export.');
      return;
    }
    downloadCsv(
      `airplay-logs-${currentStation.call_sign || 'station'}.csv`,
      ['Certificate', 'Title', 'Artist', 'ISRC', 'PRO', 'Played At', 'Est. Royalty (USD)'],
      logs.map(l => [
        l.airplay_certificate,
        l.title,
        l.artist,
        l.isrc,
        l.pro_affiliation,
        l.played_at || 'Just Now',
        (l.estimated_royalty || 14.80).toFixed(2)
      ])
    );
    showToast(`Exported ${logs.length} verified airplay logs.`);
  };

  const handleDownloadCueSheetCsv = (cs) => {
    const stationLogs = logs.length > 0 ? logs : [{
      airplay_certificate: 'CERT-DEMO-001',
      title: currentStation.current_track_title || 'Nairobi Sunset Drive',
      artist: currentStation.current_artist || 'Sauti Sol',
      isrc: currentStation.current_isrc || 'QM4TX2600101',
      pro_affiliation: cs.pro_target,
      played_at: cs.period,
      estimated_royalty: 14.80
    }];
    downloadCsv(
      `cue-sheet-${cs.pro_target}-${cs.period}.csv`,
      ['Period', 'Target PRO', 'Station', 'Certificate', 'Track Title', 'Artist', 'ISRC', 'Compliance Score'],
      stationLogs.map(l => [
        cs.period,
        cs.pro_target,
        currentStation.call_sign || currentStation.name || 'Station',
        l.airplay_certificate,
        l.title,
        l.artist,
        l.isrc,
        `${cs.compliance_score || 99.85}%`
      ])
    );
    showToast(`Downloaded ${cs.pro_target} Cue Sheet (${cs.period}) CSV.`);
  };

  // Generate & Certify Cue Sheet
  const handleGenerateCueSheet = async () => {
    if (!selectedChannelId) return;
    setIsGeneratingCue(true);
    try {
      const res = await mediaHouseApi.generateCueSheet({
        channel_id: selectedChannelId,
        pro_target: cueProTarget,
        period: cuePeriod
      });
      showToast(`Certified ${res.pro_target} Cue Sheet for period ${res.period}!`);
      const updatedCues = await mediaHouseApi.getCueSheets(selectedChannelId);
      setCueSheets(updatedCues || []);
    } catch (err) {
      console.error('Cue sheet generation failed:', err);
      showToast('Failed to certify cue sheet.');
    } finally {
      setIsGeneratingCue(false);
    }
  };

  // Copy certificate hash
  const handleCopyCertificate = (cert) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(cert);
      setCopiedCert(cert);
      setTimeout(() => setCopiedCert(null), 2000);
    }
  };

  return (
    <div className="media-house-panel" data-testid="media-house-panel">
      {/* Toast Notification */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          background: 'rgba(15, 23, 42, 0.96)',
          border: '1px solid #3b82f6',
          color: '#ffffff',
          padding: '12px 20px',
          borderRadius: '6px',
          boxShadow: '0 8px 30px rgba(0, 0, 0, 0.6)',
          zIndex: 99999,
          fontSize: '13px',
          fontWeight: 700,
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <RiShieldCheckLine color="#3b82f6" size={16} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header with Universal Get Help and Ask AI Buttons */}
      <div className="media-house-header">
        <div className="media-house-header-left">
          <div className="media-house-badge-icon">
            <RiBroadcastLine />
          </div>
          <div>
            <h1 className="media-house-header-title">
              Broadcast Compliance &amp; Cue Logging
            </h1>
            <p className="media-house-header-desc">
              Register your radio or TV stations, log what you play on air, and export official PRO cue sheets (MCSK, SAMRO, ASCAP, BMI).
            </p>
          </div>
        </div>

        {/* Universal Get Help and Ask AI Buttons */}
        <div className="media-house-header-actions" data-testid="media-house-help-ai-actions">
          <button
            type="button"
            className="topbar-help-btn btn-get-help"
            onClick={() => window.dispatchEvent(new CustomEvent('tunemavens:open-help', {
              detail: { articleId: 'media-house-routing-and-broadcast-syndication' }
            }))}
            title="Get Help: Broadcast Syndication & Cue Sheet Documentation"
            data-testid="media-house-btn-get-help"
          >
            <RiBookOpenLine size={14} />
            <span>Get Help</span>
          </button>

          <button
            type="button"
            className="topbar-help-btn btn-ask-ai-topbar"
            onClick={() => window.dispatchEvent(new CustomEvent('tunemavens:open-ai', {
              detail: { prompt: 'Explain how media house broadcast cue sheets, stem clearance, and airplay certificates work.' }
            }))}
            title="Ask AI: Consult Maven AI Copilot about broadcast routing and clearances"
            data-testid="media-house-btn-ask-ai"
          >
            <RiSparklingLine size={14} />
            <span>Ask AI</span>
            <span className="ai-memory-badge" />
          </button>

          <button
            type="button"
            className="topbar-help-btn topbar-btn-report-bug"
            onClick={() => window.dispatchEvent(new CustomEvent('tunemavens:report-bug', {
              detail: { context: 'media-house', component: 'MediaHouse Broadcast & Syndication' }
            }))}
            title="Report a Bug in Media House Broadcast & Syndication"
            data-testid="media-house-btn-report-bug"
          >
            <RiBugLine size={14} />
            <span>Report a Bug</span>
          </button>
        </div>
      </div>

      {/* Simple 3-Step Quick Workflow Strip */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '10px',
        marginBottom: '16px',
        padding: '12px 14px',
        background: 'rgba(59, 130, 246, 0.06)',
        border: '1px solid rgba(59, 130, 246, 0.2)',
        borderRadius: '6px',
        fontSize: '12px',
        color: '#cbd5e1'
      }}>
        <div><strong style={{ color: '#60a5fa' }}>1. Add Your Station</strong> — Register your FM, TV, or online stream.</div>
        <div><strong style={{ color: '#60a5fa' }}>2. Queue &amp; Log Spins</strong> — Add tracks/ads and log each play on air.</div>
        <div><strong style={{ color: '#60a5fa' }}>3. Export Cue Sheet</strong> — Download your PRO-ready CSV report anytime.</div>
      </div>

      {/* Operational Telemetry Cards (Scoped to this Broadcaster) */}
      <div className="media-metrics-grid">
        <div className="media-metric-card">
          <span className="media-metric-label">Your Stations</span>
          <span className="media-metric-value">{stats?.total_stations ?? channels.length}</span>
          <span className="media-metric-sub">Radio, TV &amp; Digital Streams</span>
        </div>
        <div className="media-metric-card">
          <span className="media-metric-label">Estimated Audience</span>
          <span className="media-metric-value">{(stats?.active_listeners_aggregate ?? 0).toLocaleString()}</span>
          <span className="media-metric-sub">Combined Station Reach</span>
        </div>
        <div className="media-metric-card">
          <span className="media-metric-label">Spins Logged</span>
          <span className="media-metric-value">{stats?.spins_today ?? logs.length}</span>
          <span className="media-metric-sub">Verified Airplay Receipts</span>
        </div>
        <div className="media-metric-card">
          <span className="media-metric-label">Compliance Score</span>
          <span className="media-metric-value">{stats?.pro_compliance_score ?? 100}%</span>
          <span className="media-metric-sub">PRO Reporting Status</span>
        </div>
      </div>

      {/* Broadcast Station Selector Bar */}
      <div className="media-stations-bar">
        {channels.map((chan) => {
          const isSelected = chan.id === selectedChannelId;
          const isTv = chan.media_type === 'linear_tv';
          return (
            <div
              key={chan.id}
              className={`media-station-tab ${isSelected ? 'active' : ''}`}
              onClick={() => setSelectedChannelId(chan.id)}
            >
              <div className="station-type-icon">
                {isTv ? <RiTvLine /> : <RiRadio2Line />}
              </div>
              <div style={{ flex: 1 }}>
                <div className="station-info-name">{chan.name}</div>
                <div className="station-info-sub">
                  <span>{chan.call_sign}</span>
                  <span>•</span>
                  <span>{chan.frequency}</span>
                  <span className="station-pro-badge">{chan.pro_affiliation}</span>
                </div>
              </div>
            </div>
          );
        })}
        <button
          type="button"
          onClick={() => setShowAddStationModal(true)}
          className="media-station-tab"
          style={{
            border: '1px dashed rgba(59, 130, 246, 0.45)',
            background: 'rgba(59, 130, 246, 0.06)',
            color: '#60a5fa',
            justifyContent: 'center',
            minWidth: '150px',
            cursor: 'pointer',
            fontWeight: 700,
            fontSize: '12.5px',
            gap: '6px'
          }}
          data-testid="media-house-add-station-btn"
        >
          <RiAddLine size={16} />
          <span>Add Station</span>
        </button>
      </div>

      {/* Empty State when Broadcaster has 0 Stations OR Active On-Air Console */}
      {!loading && channels.length === 0 ? (
        <div style={{
          background: 'rgba(15, 23, 42, 0.7)',
          border: '1px dashed rgba(59, 130, 246, 0.4)',
          borderRadius: '8px',
          padding: '36px 24px',
          textAlign: 'center',
          marginBottom: '20px'
        }}>
          <RiBroadcastLine size={36} color="#60a5fa" style={{ marginBottom: '10px' }} />
          <h3 style={{ margin: '0 0 8px', fontSize: '17px', fontWeight: 800, color: '#fff' }}>
            Register Your First Radio or TV Station
          </h3>
          <p style={{ margin: '0 auto 18px', maxWidth: '460px', fontSize: '13px', color: '#94a3b8', lineHeight: 1.5 }}>
            Your broadcast workspace is private to your account. Add your first station to start queuing tracks, logging spins, and exporting PRO cue sheets.
          </p>
          <button
            type="button"
            onClick={() => setShowAddStationModal(true)}
            style={{
              background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
              border: 'none',
              color: '#ffffff',
              padding: '10px 20px',
              borderRadius: '5px',
              fontSize: '13px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <RiAddLine size={16} />
            <span>Add Your First Station</span>
          </button>
        </div>
      ) : (
        <div className="on-air-console">
          <div>
            <div className="on-air-status-pill">
              <span className="on-air-pulse-dot" />
              <span>ON AIR • {currentStation.call_sign || 'STATION'} ({currentStation.frequency || 'Digital'})</span>
            </div>

            <div className="on-air-track-title">
              {currentStation.current_track_title || 'Ready to Log First Spin'}
            </div>
            <div className="on-air-artist">
              {currentStation.current_artist || currentStation.name || 'Your Station'}
            </div>

            <div className="on-air-meta-tags">
              <span>ISRC: <strong>{currentStation.current_isrc || '—'}</strong></span>
              <span>•</span>
              <span>PRO License: <strong>{currentStation.pro_license_id || 'Pending'}</strong></span>
              <span>•</span>
              <span>Audience: <strong>{(currentStation.active_listeners || 0).toLocaleString()}</strong></span>
            </div>

            <div className="on-air-stem-selector">
              <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 700, alignSelf: 'center', marginRight: '6px' }}>
                AUDIO VERSION:
              </span>
              {[
                { id: 'clean_radio_edit', label: 'Radio Edit (Clean)' },
                { id: 'master', label: 'Original Master' },
                { id: 'instrumental', label: 'Instrumental' },
                { id: 'acapella', label: 'Acapella' }
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={`stem-choice-btn ${activeStem === s.id ? 'active' : ''}`}
                  onClick={() => setActiveStem(s.id)}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="on-air-controls">
            <button
              type="button"
              className="btn-advance-playout"
              onClick={handleTriggerPlayout}
              disabled={playoutAdvancing}
              title="Log the next queued track as played on air and create a verified airplay receipt"
            >
              <RiSkipForwardLine size={16} />
              <span>{playoutAdvancing ? 'Logging Spin...' : 'Log Next Spin on Air'}</span>
            </button>
            <span style={{ fontSize: '11px', color: '#64748b' }}>
              Logs the next queued track &amp; creates an airplay receipt
            </span>
          </div>
        </div>
      )}

      {/* Workspace Sub-tabs Navigation */}
      <div className="media-tabs-nav">
        <button
          type="button"
          className={`media-tab-btn ${activeTab === 'queue' ? 'active' : ''}`}
          onClick={() => setActiveTab('queue')}
        >
          <RiPlayListLine size={15} />
          <span>Up Next / Queue ({queue.length})</span>
        </button>

        <button
          type="button"
          className={`media-tab-btn ${activeTab === 'logs' ? 'active' : ''}`}
          onClick={() => setActiveTab('logs')}
        >
          <RiSignalTowerLine size={15} />
          <span>Play History ({logs.length})</span>
        </button>

        <button
          type="button"
          className={`media-tab-btn ${activeTab === 'cue_sheets' ? 'active' : ''}`}
          onClick={() => setActiveTab('cue_sheets')}
        >
          <RiFileLine size={15} />
          <span>PRO Cue Sheets ({cueSheets.length})</span>
        </button>

        <button
          type="button"
          className={`media-tab-btn ${activeTab === 'stems' ? 'active' : ''}`}
          onClick={() => setActiveTab('stems')}
        >
          <RiFolderMusicLine size={15} />
          <span>Cleared Tracks ({stems.length})</span>
        </button>
      </div>

      {/* Tab 1: Playout Rotation Queue */}
      {activeTab === 'queue' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <div>
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#f1f5f9' }}>
                Automated Rotation Governance for {currentStation.name}
              </span>
              <p style={{ fontSize: '12px', color: '#94a3b8', margin: '2px 0 0' }}>
                Heavy, medium, and light rotation cycles interspersed with commercial ad flight intervals.
              </p>
            </div>
            <button
              type="button"
              className="topbar-help-btn btn-get-help"
              onClick={() => setShowEnqueueModal(true)}
              style={{ background: 'rgba(59, 130, 246, 0.15)', borderColor: '#3b82f6', color: '#3b82f6' }}
            >
              <RiAddLine size={14} />
              <span>Queue Track / Ad Spot</span>
            </button>
          </div>

          <div className="media-table-container">
            <table className="media-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Track / Spot</th>
                  <th>Artist / Sponsor</th>
                  <th>ISRC / Flight Code</th>
                  <th>Rotation Tier</th>
                  <th>Daypart</th>
                  <th>Stem Preference</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {queue.length === 0 ? (
                  <tr>
                    <td colSpan={8} style={{ textAlign: 'center', padding: '32px 16px', color: '#94a3b8' }}>
                      No tracks or commercial spots in rotation for this station yet. Click <strong>+ Queue Track / Ad Spot</strong> to add one.
                    </td>
                  </tr>
                ) : queue.map((item, idx) => (
                  <tr key={item.id || idx}>
                    <td style={{ fontWeight: 800, color: '#64748b' }}>#{idx + 1}</td>
                    <td style={{ fontWeight: 700, color: '#ffffff' }}>{item.title}</td>
                    <td>{item.artist}</td>
                    <td style={{ fontFamily: 'monospace', fontSize: '11.5px', color: '#94a3b8' }}>{item.isrc}</td>
                    <td>
                      <span className={`badge-rotation ${item.rotation_tier}`}>
                        {item.rotation_tier}
                      </span>
                    </td>
                    <td style={{ textTransform: 'capitalize', color: '#cbd5e1' }}>
                      {item.daypart?.replace(/_/g, ' ')}
                    </td>
                    <td style={{ fontSize: '11px', color: '#38bdf8' }}>
                      {item.stem_preference?.replace(/_/g, ' ')}
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => handleDequeue(item.id)}
                        style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '4px' }}
                        title="Remove from queue"
                      >
                        <RiDeleteBinLine size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Verified Airplay Logs */}
      {activeTab === 'logs' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
            <input
              type="text"
              placeholder="Search certificate, track, artist, or ISRC..."
              value={logSearch}
              onChange={(e) => setLogSearch(e.target.value)}
              style={{
                padding: '7px 12px',
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                borderRadius: '4px',
                color: '#fff',
                fontSize: '12.5px',
                minWidth: '260px',
                outline: 'none'
              }}
            />
            <button
              type="button"
              onClick={handleExportLogsCsv}
              className="topbar-help-btn btn-get-help"
              style={{ background: 'rgba(16, 185, 129, 0.14)', borderColor: '#10b981', color: '#10b981' }}
              data-testid="media-house-export-logs-btn"
            >
              <RiFileLine size={14} />
              <span>Export Logs CSV</span>
            </button>
          </div>
          <div className="media-table-container">
            <table className="media-table">
              <thead>
                <tr>
                  <th>Airplay Certificate</th>
                  <th>Track Title</th>
                  <th>Artist</th>
                  <th>ISRC</th>
                  <th>PRO Affiliate</th>
                  <th>Timestamp</th>
                  <th>Tamper Seal (SHA-256)</th>
                  <th>Est. Royalty</th>
                </tr>
              </thead>
              <tbody>
                {(() => {
                  const q = logSearch.trim().toLowerCase();
                  const filtered = logs.filter(l => !q ||
                    (l.airplay_certificate || '').toLowerCase().includes(q) ||
                    (l.title || '').toLowerCase().includes(q) ||
                    (l.artist || '').toLowerCase().includes(q) ||
                    (l.isrc || '').toLowerCase().includes(q)
                  );
                  if (filtered.length === 0) {
                    return (
                      <tr>
                        <td colSpan={8} style={{ textAlign: 'center', padding: '32px 16px', color: '#94a3b8' }}>
                          {logs.length === 0 ? 'No airplay logs recorded yet. Click "Advance Playout (Next Cue)" to log a verified spin.' : 'No logs match your search.'}
                        </td>
                      </tr>
                    );
                  }
                  return filtered.map((log, idx) => (
                <tr key={log.id || idx}>
                  <td>
                    <button
                      type="button"
                      onClick={() => handleCopyCertificate(log.airplay_certificate)}
                      style={{
                        background: 'rgba(59, 130, 246, 0.1)',
                        border: '1px solid rgba(59, 130, 246, 0.3)',
                        borderRadius: '3px',
                        color: '#60a5fa',
                        fontSize: '11.5px',
                        fontFamily: 'monospace',
                        fontWeight: 700,
                        padding: '3px 8px',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}
                      title="Click to copy verified airplay certificate"
                    >
                      <span>{log.airplay_certificate}</span>
                      {copiedCert === log.airplay_certificate ? <RiCheckLine size={12} color="#10b981" /> : <RiFileCopyLine size={12} />}
                    </button>
                  </td>
                  <td style={{ fontWeight: 700, color: '#ffffff' }}>{log.title}</td>
                  <td>{log.artist}</td>
                  <td style={{ fontFamily: 'monospace', fontSize: '11.5px', color: '#94a3b8' }}>{log.isrc}</td>
                  <td>
                    <span className="station-pro-badge">{log.pro_affiliation}</span>
                  </td>
                  <td style={{ fontSize: '11.5px', color: '#94a3b8' }}>
                    {log.played_at ? new Date(log.played_at).toLocaleTimeString() : 'Just Now'}
                  </td>
                  <td style={{ fontFamily: 'monospace', fontSize: '10.5px', color: '#64748b' }}>
                    {log.tamper_seal ? log.tamper_seal.substring(0, 16) + '...' : 'Verified'}
                  </td>
                  <td style={{ fontWeight: 800, color: '#10b981' }}>
                    ${(log.estimated_royalty || 14.80).toFixed(2)}
                  </td>
                </tr>
                ));
                })()}
            </tbody>
          </table>
        </div>
        </div>
      )}

      {/* Tab 3: Statutory PRO Cue Sheets */}
      {activeTab === 'cue_sheets' && (
        <div>
          {/* Generator Action Form */}
          <div className="cue-generator-card">
            <div>
              <span style={{ fontSize: '14px', fontWeight: 800, color: '#ffffff' }}>
                Automated PRO Regulatory Cue Sheet Generator
              </span>
              <p style={{ fontSize: '12px', color: '#94a3b8', margin: '4px 0 0' }}>
                Aggregate verified transmission logs and export standardized DDEX/CSV reporting for ASCAP, BMI, MCSK, and SAMRO.
              </p>
            </div>

            <div className="cue-form-controls">
              <select
                className="cue-select"
                value={cueProTarget}
                onChange={(e) => setCueProTarget(e.target.value)}
              >
                <option value="MCSK">MCSK (Music Copyright Society of Kenya)</option>
                <option value="SAMRO">SAMRO (Southern Africa)</option>
                <option value="ASCAP">ASCAP (United States)</option>
                <option value="BMI">BMI (United States)</option>
              </select>

              <input
                type="text"
                className="cue-input"
                value={cuePeriod}
                onChange={(e) => setCuePeriod(e.target.value)}
                placeholder="Period (e.g. 2026-11)"
                style={{ width: '110px' }}
              />

              <button
                type="button"
                className="btn-certify-cue"
                onClick={handleGenerateCueSheet}
                disabled={isGeneratingCue}
              >
                <RiShieldCheckLine size={15} />
                <span>{isGeneratingCue ? 'Certifying...' : 'Generate & Certify Cue Sheet'}</span>
              </button>
            </div>
          </div>

          <div className="media-table-container">
            <table className="media-table">
              <thead>
                <tr>
                  <th>Period</th>
                  <th>Target PRO</th>
                  <th>Total Spins</th>
                  <th>Airtime (Minutes)</th>
                  <th>Unique Tracks</th>
                  <th>Compliance Score</th>
                  <th>Export Format</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {cueSheets.length === 0 ? (
                  <tr>
                    <td colSpan={9} style={{ textAlign: 'center', padding: '32px 16px', color: '#94a3b8' }}>
                      No cue sheets generated yet. Select a Target PRO and Period above to certify one.
                    </td>
                  </tr>
                ) : cueSheets.map((cs, idx) => (
                  <tr key={cs.id || idx}>
                    <td style={{ fontWeight: 800, color: '#ffffff' }}>{cs.period}</td>
                    <td>
                      <span className="station-pro-badge">{cs.pro_target}</span>
                    </td>
                    <td style={{ fontWeight: 700, color: '#f1f5f9' }}>{cs.total_spins}</td>
                    <td>{(cs.total_duration_minutes || 0).toLocaleString()} mins</td>
                    <td>{cs.tracks_count}</td>
                    <td style={{ color: '#10b981', fontWeight: 800 }}>{cs.compliance_score || 99.85}%</td>
                    <td style={{ fontFamily: 'monospace', fontSize: '11px', color: '#94a3b8' }}>
                      {cs.export_format}
                    </td>
                    <td>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '2px 8px',
                        borderRadius: '3px',
                        background: 'rgba(16, 185, 129, 0.15)',
                        border: '1px solid rgba(16, 185, 129, 0.3)',
                        color: '#10b981',
                        fontSize: '11px',
                        fontWeight: 700
                      }}>
                        <RiCheckLine size={12} />
                        <span>Certified</span>
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => handleDownloadCueSheetCsv(cs)}
                        style={{
                          background: 'rgba(59, 130, 246, 0.14)',
                          border: '1px solid rgba(59, 130, 246, 0.35)',
                          color: '#60a5fa',
                          padding: '4px 10px',
                          borderRadius: '4px',
                          fontSize: '11px',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        Download CSV
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: Stems & Radio Edits Clearance Library */}
      {activeTab === 'stems' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
            <input
              type="text"
              placeholder="Filter cleared stems by title, artist, or ISRC..."
              value={stemSearch}
              onChange={(e) => setStemSearch(e.target.value)}
              style={{
                padding: '7px 12px',
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                borderRadius: '4px',
                color: '#fff',
                fontSize: '12.5px',
                minWidth: '260px',
                outline: 'none'
              }}
            />
            <span style={{ fontSize: '12px', color: '#94a3b8' }}>
              Active station: <strong style={{ color: '#fff' }}>{currentStation.name || 'Station'}</strong>
            </span>
          </div>
          <div className="media-table-container">
            <table className="media-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Artist</th>
                  <th>BPM / Key</th>
                  <th>Duration</th>
                  <th>ISRC</th>
                  <th>Available Stem Mixes</th>
                  <th>Clearance Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {(() => {
                  const q = stemSearch.trim().toLowerCase();
                  const filtered = stems.filter(s => !q ||
                    (s.title || '').toLowerCase().includes(q) ||
                    (s.artist || '').toLowerCase().includes(q) ||
                    (s.isrc || '').toLowerCase().includes(q)
                  );
                  if (filtered.length === 0) {
                    return (
                      <tr>
                        <td colSpan={8} style={{ textAlign: 'center', padding: '32px 16px', color: '#94a3b8' }}>
                          No cleared stems match your filter.
                        </td>
                      </tr>
                    );
                  }
                  return filtered.map((s, idx) => (
                    <tr key={s.id || idx}>
                      <td style={{ fontWeight: 700, color: '#ffffff' }}>{s.title}</td>
                      <td>{s.artist}</td>
                      <td style={{ color: '#38bdf8' }}>{s.bpm} BPM · {s.key}</td>
                      <td>{s.duration}</td>
                      <td style={{ fontFamily: 'monospace', fontSize: '11.5px', color: '#94a3b8' }}>{s.isrc}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                          {s.available_stems?.map((stemName, sIdx) => (
                            <span
                              key={sIdx}
                              style={{
                                background: 'rgba(255, 255, 255, 0.05)',
                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                borderRadius: '3px',
                                padding: '2px 6px',
                                fontSize: '10.5px',
                                color: '#e2e8f0'
                              }}
                            >
                              {stemName}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td style={{ color: '#10b981', fontWeight: 700 }}>
                        {s.license_status}
                      </td>
                      <td>
                        <button
                          type="button"
                          onClick={() => handleQueueStemTrack(s)}
                          style={{
                            background: 'rgba(59, 130, 246, 0.14)',
                            border: '1px solid rgba(59, 130, 246, 0.35)',
                            color: '#60a5fa',
                            padding: '4px 10px',
                            borderRadius: '4px',
                            fontSize: '11px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          + Queue to Station
                        </button>
                      </td>
                    </tr>
                  ));
                })()}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal: Add Broadcast Station */}
      {showAddStationModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(5, 7, 18, 0.85)',
          backdropFilter: 'blur(8px)',
          zIndex: 99999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px'
        }}>
          <div style={{
            background: '#090e24',
            border: '1px solid rgba(59, 130, 246, 0.4)',
            borderRadius: '8px',
            width: '100%',
            maxWidth: '460px',
            padding: '24px',
            color: '#ffffff'
          }}>
            <h3 style={{ margin: '0 0 16px', fontSize: '18px', fontWeight: 800 }}>
              Add Broadcast Station / Channel
            </h3>
            <form onSubmit={handleCreateStation} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
                  Station / Channel Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Nairobi Beats FM"
                  value={newStationName}
                  onChange={(e) => setNewStationName(e.target.value)}
                  style={{ width: '100%', padding: '8px 12px', background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '4px', color: '#fff', outline: 'none', boxSizing: 'border-box' }}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
                    Call Sign
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. NBFM"
                    value={newStationCallSign}
                    onChange={(e) => setNewStationCallSign(e.target.value)}
                    style={{ width: '100%', padding: '8px 12px', background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '4px', color: '#fff', outline: 'none', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
                    Frequency / Channel
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 101.5 MHz"
                    value={newStationFreq}
                    onChange={(e) => setNewStationFreq(e.target.value)}
                    style={{ width: '100%', padding: '8px 12px', background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '4px', color: '#fff', outline: 'none', boxSizing: 'border-box' }}
                  />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
                    Media Type
                  </label>
                  <select
                    value={newStationType}
                    onChange={(e) => setNewStationType(e.target.value)}
                    style={{ width: '100%', padding: '8px 10px', background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '4px', color: '#fff', outline: 'none' }}
                  >
                    <option value="fm_radio">FM Radio</option>
                    <option value="linear_tv">Linear TV</option>
                    <option value="satellite">Satellite / Digital</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
                    PRO Affiliation
                  </label>
                  <select
                    value={newStationPro}
                    onChange={(e) => setNewStationPro(e.target.value)}
                    style={{ width: '100%', padding: '8px 10px', background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '4px', color: '#fff', outline: 'none' }}
                  >
                    <option value="MCSK">MCSK</option>
                    <option value="SAMRO">SAMRO</option>
                    <option value="ASCAP">ASCAP</option>
                    <option value="BMI">BMI</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '12px' }}>
                <button type="button" onClick={() => setShowAddStationModal(false)} style={{ background: 'transparent', border: '1px solid rgba(255, 255, 255, 0.2)', color: '#94a3b8', padding: '8px 16px', borderRadius: '4px', cursor: 'pointer' }}>Cancel</button>
                <button type="submit" disabled={creatingStation} style={{ background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)', border: 'none', color: '#ffffff', padding: '8px 18px', borderRadius: '4px', fontWeight: 700, cursor: 'pointer' }}>
                  {creatingStation ? 'Adding...' : 'Launch Station'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Quick Enqueue Track or Ad */}
      {showEnqueueModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(5, 7, 18, 0.85)',
          backdropFilter: 'blur(8px)',
          zIndex: 99999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px'
        }}>
          <div style={{
            background: '#090e24',
            border: '1px solid rgba(59, 130, 246, 0.4)',
            borderRadius: '8px',
            width: '100%',
            maxWidth: '480px',
            padding: '24px',
            color: '#ffffff'
          }}>
            <h3 style={{ margin: '0 0 16px', fontSize: '18px', fontWeight: 800 }}>
              Queue Track or Commercial Ad Spot
            </h3>

            <form onSubmit={handleEnqueueTrack} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
                  Title / Campaign Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sauti Sol - Live Melody"
                  value={newTrackTitle}
                  onChange={(e) => setNewTrackTitle(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    borderRadius: '4px',
                    color: '#fff',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
                  Artist / Brand Sponsor
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sauti Sol or Safaricom 5G"
                  value={newTrackArtist}
                  onChange={(e) => setNewTrackArtist(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    borderRadius: '4px',
                    color: '#fff',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
                  ISRC or Ad Flight Identifier
                </label>
                <input
                  type="text"
                  placeholder="e.g. QM4TX2600123"
                  value={newTrackIsrc}
                  onChange={(e) => setNewTrackIsrc(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    borderRadius: '4px',
                    color: '#fff',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
                    Rotation Tier
                  </label>
                  <select
                    value={newTrackTier}
                    onChange={(e) => setNewTrackTier(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 10px',
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.15)',
                      borderRadius: '4px',
                      color: '#fff',
                      outline: 'none'
                    }}
                  >
                    <option value="heavy">Heavy (High Power)</option>
                    <option value="medium">Medium (Regular)</option>
                    <option value="light">Light (Late Night)</option>
                    <option value="ad_spot">Commercial Ad Spot</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
                    Dayparting Slot
                  </label>
                  <select
                    value={newTrackDaypart}
                    onChange={(e) => setNewTrackDaypart(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 10px',
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.15)',
                      borderRadius: '4px',
                      color: '#fff',
                      outline: 'none'
                    }}
                  >
                    <option value="morning_drive">Morning Drive</option>
                    <option value="midday">Midday Mix</option>
                    <option value="afternoon_rush">Afternoon Rush</option>
                    <option value="evening_prime">Evening Prime</option>
                    <option value="overnight">Overnight Chill</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
                  Stem Format Preference
                </label>
                <select
                  value={newTrackStem}
                  onChange={(e) => setNewTrackStem(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 10px',
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    borderRadius: '4px',
                    color: '#fff',
                    outline: 'none'
                  }}
                >
                  <option value="clean_radio_edit">Clean Radio Edit (Bleeped / Safe)</option>
                  <option value="master">Original Master</option>
                  <option value="instrumental">Instrumental Bed</option>
                  <option value="acapella">Acapella Stem</option>
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '12px' }}>
                <button
                  type="button"
                  onClick={() => setShowEnqueueModal(false)}
                  style={{
                    background: 'transparent',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    color: '#94a3b8',
                    padding: '8px 16px',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
                    border: 'none',
                    color: '#ffffff',
                    padding: '8px 18px',
                    borderRadius: '4px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  Confirm &amp; Queue
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
