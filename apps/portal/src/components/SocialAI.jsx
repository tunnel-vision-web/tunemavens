import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  RiSparklingLine,
  RiImageLine,
  RiCalendarLine,
  RiFolder3Line,
  RiBarChartBoxLine,
  RiCheckLine,
  RiFileCopyLine,
  RiDeleteBinLine,
  RiEditLine,
  RiAddLine,
  RiArrowRightLine,
  RiArrowLeftLine,
  RiRefreshLine,
  RiUploadCloud2Line,
  RiYoutubeLine,
  RiTimeLine,
  RiHashtag,
  RiMegaphoneLine,
  RiLinksLine,
  RiSendPlaneLine,
  RiFacebookCircleFill,
  RiInstagramLine,
} from 'react-icons/ri';
import WizardShell from './wizard/WizardShell.jsx';
import { useWizard } from './wizard/WizardContext.jsx';
import { socialAiApi, BASE, normalizeMediaUrl } from '../lib/api.js';

export const PLATFORMS = [
  {
    id: 'instagram',
    name: 'Instagram',
    color: '#E1306C',
    formats: [
      { id: 'feed_post', label: 'Feed Post' },
      { id: 'reel', label: 'Reel' },
      { id: 'story', label: 'Story' },
      { id: 'carousel', label: 'Carousel' },
      { id: 'ig_live', label: 'IG Live' },
    ],
  },
  {
    id: 'facebook',
    name: 'Facebook',
    color: '#1877F2',
    formats: [
      { id: 'fb_post', label: 'FB Post' },
      { id: 'fb_reel', label: 'FB Reel' },
      { id: 'fb_story', label: 'FB Story' },
      { id: 'fb_event', label: 'FB Event' },
      { id: 'fb_group', label: 'FB Group' },
      { id: 'fb_ad', label: 'FB Ad' },
    ],
  },
  {
    id: 'threads',
    name: 'Threads',
    color: '#a855f7',
    formats: [
      { id: 'threads_post', label: 'Threads Post' },
      { id: 'threads_reply', label: 'Threads Reply' },
    ],
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    color: '#22d3ee',
    formats: [
      { id: 'tiktok_video', label: 'TikTok Video' },
      { id: 'tiktok_stitch', label: 'TikTok Stitch' },
      { id: 'tiktok_bio', label: 'TikTok Bio' },
    ],
  },
  {
    id: 'twitter',
    name: 'X (Twitter)',
    color: '#94a3b8',
    formats: [
      { id: 'tweet', label: 'Tweet / Post' },
      { id: 'thread', label: 'Thread' },
      { id: 'x_space', label: 'X Space' },
    ],
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    color: '#0A66C2',
    formats: [
      { id: 'li_post', label: 'LinkedIn Post' },
      { id: 'li_article', label: 'LinkedIn Article' },
      { id: 'li_event', label: 'LinkedIn Event' },
    ],
  },
  {
    id: 'youtube',
    name: 'YouTube',
    color: '#FF0000',
    formats: [
      { id: 'yt_title', label: 'Video Title & Desc' },
      { id: 'yt_short', label: 'YouTube Short' },
      { id: 'yt_community', label: 'Community Post' },
    ],
  },
];

export const CONTENT_GOALS = [
  { id: 'announce_release', label: 'Announce Release' },
  { id: 'drive_streams', label: 'Drive Streams' },
  { id: 'event_promo', label: 'Event / Tour Promo' },
  { id: 'build_hype', label: 'Build Pre-Save Hype' },
  { id: 'behind_scenes', label: 'Behind the Scenes' },
  { id: 'fan_engagement', label: 'Fan Engagement' },
  { id: 'collab_announce', label: 'Collab Announcement' },
  { id: 'brand_awareness', label: 'Brand Awareness' },
  { id: 'merch_sale', label: 'Merch / VIP Sale' },
  { id: 'milestone', label: 'Celebrate Milestone' },
];

export const TONES = [
  { id: 'hype', label: 'Hype & Bold' },
  { id: 'warm', label: 'Warm & Personal' },
  { id: 'pro', label: 'Professional' },
  { id: 'story', label: 'Storytelling' },
  { id: 'witty', label: 'Witty & Playful' },
  { id: 'urgent', label: 'Urgent / FOMO' },
];

const ASPECT_RATIOS = [
  { id: '1:1', label: '1:1 Square (2048×2048)' },
  { id: '16:9', label: '16:9 Landscape (2560×1440)' },
  { id: '4:5', label: '4:5 Portrait (1600×2000)' },
  { id: '9:16', label: '9:16 Vertical Reels/TikTok (1440×2560)' },
  { id: '3:1', label: '3:1 Banner / Header (2560×854)' },
];

const ROSE = '#f43f5e';

function buildAssetFallbackSrc(label = 'Creative Asset') {
  const safe = String(label || 'Creative Asset').slice(0, 42).replace(/[<>&"']/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="#0f172a"/><rect x="16" y="16" width="568" height="368" fill="none" stroke="#f43f5e" stroke-opacity="0.45" stroke-width="2"/><text x="300" y="192" text-anchor="middle" fill="#f43f5e" font-family="sans-serif" font-size="14" font-weight="700">TUNEMAVENS CREATIVE VAULT</text><text x="300" y="220" text-anchor="middle" fill="#94a3b8" font-family="sans-serif" font-size="13">${safe}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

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
  background: ROSE,
  color: '#ffffff',
  fontSize: '13px',
  fontWeight: 700,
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

function SocialOutputBlock({ block, topic, onSchedule, scheduling }) {
  const [copied, setCopied] = useState(false);
  const [scheduledDone, setScheduledDone] = useState(false);
  const platformMeta = PLATFORMS.find((p) => p.id === block.platform) || { name: block.platform, color: ROSE, formats: [] };
  const formatMeta = platformMeta.formats?.find((f) => f.id === block.format);
  const formatLabel = formatMeta?.label || block.format?.replace(/_/g, ' ') || 'Post';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(block.caption || '');
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleScheduleClick = async () => {
    await onSchedule(block, topic);
    setScheduledDone(true);
  };

  return (
    <div
      style={{
        ...cardStyle,
        borderLeft: `3px solid ${platformMeta.color}`,
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
      }}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span
            style={{
              fontSize: '12px',
              fontWeight: 800,
              color: platformMeta.color,
              background: `${platformMeta.color}18`,
              border: `1px solid ${platformMeta.color}44`,
              padding: '3px 9px',
              borderRadius: '3px',
            }}
          >
            {platformMeta.name}
          </span>
          <span style={{ fontSize: '13px', fontWeight: 700, color: '#f1f5f9' }}>{formatLabel}</span>
          {block.best_time && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: '#94a3b8' }}>
              <RiTimeLine size={12} /> {block.best_time}
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button type="button" onClick={handleCopy} style={secondaryBtnStyle}>
            {copied ? <RiCheckLine size={14} color="#10b981" /> : <RiFileCopyLine size={14} />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
          <button
            type="button"
            onClick={handleScheduleClick}
            disabled={scheduling || scheduledDone}
            style={{
              ...primaryBtnStyle,
              background: scheduledDone ? '#10b981' : ROSE,
              opacity: scheduling ? 0.7 : 1,
            }}
          >
            <RiCalendarLine size={14} />
            <span>{scheduledDone ? 'Scheduled' : 'Schedule'}</span>
          </button>
        </div>
      </div>

      <pre
        style={{
          margin: 0,
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
          fontFamily: 'inherit',
          fontSize: '13px',
          lineHeight: 1.6,
          color: '#e2e8f0',
          background: 'rgba(2, 6, 23, 0.5)',
          padding: '12px 14px',
          borderRadius: '3px',
          border: '1px solid rgba(255, 255, 255, 0.06)',
        }}
      >
        {block.caption}
      </pre>

      {Array.isArray(block.variations) && block.variations.length > 1 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>
            Alternative Variations
          </div>
          {block.variations.slice(1).map((v, i) => (
            <div
              key={i}
              style={{
                fontSize: '12px',
                color: '#cbd5e1',
                background: 'rgba(255, 255, 255, 0.03)',
                padding: '9px 12px',
                borderRadius: '3px',
                whiteSpace: 'pre-wrap',
              }}
            >
              {v}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function SocialAI({ sessionUser, setActiveTab, onNavigateTab }) {
  const user = sessionUser;
  const navigateTab = onNavigateTab || setActiveTab;
  const { wizard } = useWizard();

  // Studio Tab State
  const [studioTab, setStudioTab] = useState('wizard');

  // Wizard Step State (1 | 2 | 3)
  const [wizardStep, setWizardStep] = useState(1);
  const [selectedFormats, setSelectedFormats] = useState({
    instagram: ['feed_post', 'reel'],
    tiktok: ['tiktok_video'],
  });
  const [goal, setGoal] = useState('announce_release');
  const [selectedTones, setSelectedTones] = useState(['hype']);
  const [captionLength, setCaptionLength] = useState('medium');
  const [variations, setVariations] = useState(1);
  const [includeHashtags, setIncludeHashtags] = useState(true);
  const [includeTiming, setIncludeTiming] = useState(true);
  const [includeHooks, setIncludeHooks] = useState(true);
  const [topic, setTopic] = useState('');
  const [context, setContext] = useState('');
  const [links, setLinks] = useState('');
  const [generatingCopy, setGeneratingCopy] = useState(false);
  const [copyError, setCopyError] = useState('');
  const [generatedBlocks, setGeneratedBlocks] = useState([]);
  const [remainingCredits, setRemainingCredits] = useState(null);

  // Visuals Studio State
  const [artPrompt, setArtPrompt] = useState('');
  const [artMediaType, setArtMediaType] = useState('image');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [selectedStyleId, setSelectedStyleId] = useState('none');
  const [generatingArt, setGeneratingArt] = useState(false);
  const [artError, setArtError] = useState('');
  const [latestAsset, setLatestAsset] = useState(null);

  // Content Calendar State
  const [scheduledPosts, setScheduledPosts] = useState([]);
  const [loadingSchedule, setLoadingSchedule] = useState(false);
  const [schedulingPost, setSchedulingPost] = useState(false);
  const [newPostForm, setNewPostForm] = useState({
    platform: 'instagram',
    format: 'reel',
    title: '',
    caption: '',
    scheduled_for: new Date(Date.now() + 86400000).toISOString().slice(0, 16),
  });

  // Assets & Brand Styles State
  const [assets, setAssets] = useState([]);
  const [assetFilter, setAssetFilter] = useState('all');
  const [selectedAssetIds, setSelectedAssetIds] = useState([]);
  const [bulkDeletingAssets, setBulkDeletingAssets] = useState(false);
  const [editingAssetId, setEditingAssetId] = useState(null);
  const [editingPrompt, setEditingPrompt] = useState('');
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const mediaInputRef = useRef(null);

  const [styles, setStyles] = useState([]);
  const [newStyleName, setNewStyleName] = useState('');
  const [newStyleSuffix, setNewStyleSuffix] = useState('');
  const [newStyleDesc, setNewStyleDesc] = useState('');

  // AI Recommendations & YouTube Insights State
  const [recPersona, setRecPersona] = useState(user?.persona || user?.role || 'creator');
  const [recGoal, setRecGoal] = useState('announce_release');
  const [recLoading, setRecLoading] = useState(false);
  const [recommendations, setRecommendations] = useState([]);
  const [ytQuery, setYtQuery] = useState('');
  const [ytStats, setYtStats] = useState(null);
  const [ytLoading, setYtLoading] = useState(false);

  // Central Intelligence Field Assist & Suggested Content Calendar State
  const [assistLoadingField, setAssistLoadingField] = useState('');
  const [suggestedCalendar, setSuggestedCalendar] = useState([]);
  const [suggestingCalendar, setSuggestingCalendar] = useState(false);

  // Connected Social OAuth Accounts & Live Publishing State
  const [oauthConnections, setOauthConnections] = useState([]);
  const [oauthStatus, setOauthStatus] = useState(null);
  const [oauthLoading, setOauthLoading] = useState(false);
  const [oauthNotice, setOauthNotice] = useState('');
  const [selectedFbPageId, setSelectedFbPageId] = useState('');
  const [selectedIgAccountId, setSelectedIgAccountId] = useState('');
  const [metaInsights, setMetaInsights] = useState(null);
  const [loadingInsights, setLoadingInsights] = useState(false);
  const [publishingId, setPublishingId] = useState('');
  const [directPublishForm, setDirectPublishForm] = useState({
    platform: 'facebook',
    caption: '',
    media_url: '',
  });

  // Hydrate from WizardContext on mount
  useEffect(() => {
    if (wizard?.appliedFromWizard && wizard?.state) {
      if (wizard.state.topic) setTopic(wizard.state.topic);
      if (wizard.state.goal) setGoal(wizard.state.goal);
    }
  }, [wizard]);

  const loadAssets = async () => {
    try {
      const list = await socialAiApi.listAssets();
      setAssets(Array.isArray(list) ? list : []);
    } catch {
      // ignore if unauthenticated
    }
  };

  const loadStyles = async () => {
    try {
      const data = await socialAiApi.listStyles();
      setStyles(Array.isArray(data?.styles) ? data.styles : []);
    } catch {
      // ignore
    }
  };

  const loadScheduled = async () => {
    setLoadingSchedule(true);
    try {
      const data = await socialAiApi.listScheduled();
      setScheduledPosts(Array.isArray(data?.posts) ? data.posts : []);
    } catch {
      setScheduledPosts([]);
    } finally {
      setLoadingSchedule(false);
    }
  };

  const loadOAuthConnections = async () => {
    setOauthLoading(true);
    try {
      const [statusData, connData] = await Promise.all([
        socialAiApi.getOAuthStatus().catch(() => null),
        socialAiApi.listOAuthConnections().catch(() => ({ connections: [] })),
      ]);
      if (statusData) setOauthStatus(statusData);
      const list = Array.isArray(connData?.connections) ? connData.connections : [];
      setOauthConnections(list);
      const metaConn = list.find((c) => c.provider === 'meta');
      if (metaConn?.pages?.length && !selectedFbPageId) {
        setSelectedFbPageId(metaConn.pages[0].id);
      }
      if (metaConn?.ig_accounts?.length && !selectedIgAccountId) {
        setSelectedIgAccountId(metaConn.ig_accounts[0].id);
      }
    } finally {
      setOauthLoading(false);
    }
  };

  useEffect(() => {
    loadAssets();
    loadStyles();
    loadScheduled();
    loadOAuthConnections();

    try {
      const params = new URLSearchParams(window.location.search);
      const connected = params.get('oauth_connected');
      const oauthErr = params.get('oauth_error');
      if (connected) {
        setOauthNotice(`Successfully connected ${connected.toUpperCase()} account.`);
        setStudioTab('connections');
        params.delete('oauth_connected');
        const nextUrl = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ''}`;
        window.history.replaceState({}, '', nextUrl);
      } else if (oauthErr) {
        setOauthNotice(`OAuth error: ${oauthErr}`);
        setStudioTab('connections');
        params.delete('oauth_error');
        params.delete('provider');
        const nextUrl = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ''}`;
        window.history.replaceState({}, '', nextUrl);
      }
    } catch {
      // ignore URL parsing errors
    }
  }, []);

  const handleConnectProvider = async (provider) => {
    setOauthNotice('');
    try {
      const data = await socialAiApi.connectOAuth(provider, window.location.href);
      if (data?.auth_url) {
        window.location.href = data.auth_url;
      }
    } catch (err) {
      setOauthNotice(err?.data?.detail || err?.message || `Failed to start ${provider} OAuth.`);
    }
  };

  const handleDisconnectProvider = async (provider) => {
    try {
      await socialAiApi.disconnectOAuth(provider);
      setOauthNotice(`Disconnected ${provider.toUpperCase()} account.`);
      if (provider === 'meta') {
        setSelectedFbPageId('');
        setSelectedIgAccountId('');
        setMetaInsights(null);
      }
      await loadOAuthConnections();
    } catch (err) {
      setOauthNotice(err?.data?.detail || err?.message || `Failed to disconnect ${provider}.`);
    }
  };

  const handleLoadMetaInsights = async (pageId) => {
    setLoadingInsights(true);
    try {
      const data = await socialAiApi.getMetaInsights(pageId || selectedFbPageId);
      setMetaInsights(data);
    } catch (err) {
      setOauthNotice(err?.data?.detail || err?.message || 'Failed to fetch Meta insights.');
    } finally {
      setLoadingInsights(false);
    }
  };

  const handlePublishPostNow = async ({ platform, caption, media_url, scheduled_post_id }) => {
    const key = scheduled_post_id || 'direct';
    setPublishingId(key);
    setOauthNotice('');
    try {
      const target_id =
        platform === 'facebook'
          ? selectedFbPageId || undefined
          : platform === 'instagram'
          ? selectedIgAccountId || undefined
          : undefined;
      const res = await socialAiApi.publishToMeta({
        platform,
        caption,
        media_url: media_url || undefined,
        target_id,
        scheduled_post_id: scheduled_post_id || undefined,
      });
      setOauthNotice(`Published to ${platform.toUpperCase()} (Post ID: ${res?.external_post_id || 'ok'}).`);
      if (scheduled_post_id) {
        await loadScheduled();
      }
    } catch (err) {
      setOauthNotice(err?.data?.detail || err?.message || `Failed to publish to ${platform}.`);
      alert(err?.data?.detail || err?.message || `Failed to publish to ${platform}.`);
    } finally {
      setPublishingId('');
    }
  };

  const selectedPairsCount = useMemo(
    () => Object.values(selectedFormats).reduce((sum, arr) => sum + (arr?.length || 0), 0),
    [selectedFormats]
  );

  const selectedPlatformIds = useMemo(
    () => Object.keys(selectedFormats).filter((pid) => (selectedFormats[pid]?.length || 0) > 0),
    [selectedFormats]
  );

  const toggleFormat = (platformId, formatId) => {
    setSelectedFormats((prev) => {
      const current = prev[platformId] || [];
      const exists = current.includes(formatId);
      const next = exists ? current.filter((f) => f !== formatId) : [...current, formatId];
      return { ...prev, [platformId]: next };
    });
  };

  const applyPreset = (presetKey) => {
    if (presetKey === 'meta') {
      setSelectedFormats({
        instagram: ['feed_post', 'reel', 'story'],
        facebook: ['fb_post', 'fb_reel'],
        threads: ['threads_post'],
      });
    } else if (presetKey === 'video') {
      setSelectedFormats({
        tiktok: ['tiktok_video'],
        instagram: ['reel'],
        youtube: ['yt_short'],
      });
    } else if (presetKey === 'persona') {
      const side = user?.side || (['label', 'studio', 'corporate', 'admin'].includes(user?.role) ? 'business' : 'creator');
      if (side !== 'business') {
        setSelectedFormats({
          instagram: ['reel', 'story'],
          tiktok: ['tiktok_video'],
          youtube: ['yt_short', 'yt_community'],
        });
      } else {
        setSelectedFormats({
          linkedin: ['li_post'],
          instagram: ['feed_post', 'carousel'],
          twitter: ['tweet', 'thread'],
        });
      }
    }
  };

  const toggleTone = (toneId) => {
    setSelectedTones((prev) =>
      prev.includes(toneId) ? (prev.length > 1 ? prev.filter((t) => t !== toneId) : prev) : [...prev, toneId]
    );
  };

  const handleGenerateCaptions = async () => {
    if (!topic.trim()) {
      setCopyError('Please enter a topic, release title, or announcement.');
      return;
    }
    if (selectedPairsCount === 0) {
      setCopyError('Select at least one platform format in Step 1.');
      return;
    }
    setGeneratingCopy(true);
    setCopyError('');
    setWizardStep(3);
    try {
      const res = await socialAiApi.generateCopy({
        tool_id: 'social',
        inputs: {
          topic: topic.trim(),
          goal,
          tones: selectedTones,
          platforms: selectedPlatformIds,
          formats: selectedFormats,
          caption_length: captionLength,
          variations,
          include_hashtags: includeHashtags,
          include_timing: includeTiming,
          include_hooks: includeHooks,
          context: context.trim(),
          links: links.trim(),
        },
      });
      const blocks = res?.output?.blocks || [];
      setGeneratedBlocks(blocks);
      if (typeof res?.remaining_credits === 'number') {
        setRemainingCredits(res.remaining_credits);
      }
    } catch (err) {
      setCopyError(err?.data?.detail || err?.message || 'Failed to generate captions.');
    } finally {
      setGeneratingCopy(false);
    }
  };

  const handleOneClickSchedule = async (block, postTopic) => {
    setSchedulingPost(true);
    try {
      const tomorrowIso = new Date(Date.now() + 86400000).toISOString().slice(0, 16);
      await socialAiApi.createScheduled({
        platform: block.platform,
        format: block.format,
        title: postTopic || `${block.platform} post`,
        caption: block.caption,
        scheduled_for: tomorrowIso,
        persona: user?.persona || user?.role || 'creator',
      });
      await loadScheduled();
    } catch (err) {
      alert(err?.data?.detail || err?.message || 'Sign in to schedule posts.');
    } finally {
      setSchedulingPost(false);
    }
  };

  const handleGenerateArt = async (e) => {
    e.preventDefault();
    if (!artPrompt.trim()) {
      setArtError('Please enter a visual prompt.');
      return;
    }
    setGeneratingArt(true);
    setArtError('');
    try {
      const styleObj = styles.find((s) => s.id === selectedStyleId);
      const finalPrompt =
        styleObj && styleObj.prompt_suffix
          ? `${artPrompt.trim()}, ${styleObj.prompt_suffix}`
          : artPrompt.trim();

      const res =
        artMediaType === 'image'
          ? await socialAiApi.generateArt(finalPrompt, aspectRatio)
          : await socialAiApi.generateVideo(finalPrompt, 5);
      setLatestAsset(res?.asset || null);
      await loadAssets();
    } catch (err) {
      setArtError(err?.data?.detail || err?.message || 'Visual generation failed.');
    } finally {
      setGeneratingArt(false);
    }
  };

  const handleCreateManualSchedule = async (e) => {
    e.preventDefault();
    if (!newPostForm.caption.trim()) return;
    setSchedulingPost(true);
    try {
      await socialAiApi.createScheduled({
        ...newPostForm,
        persona: user?.persona || user?.role || 'creator',
      });
      setNewPostForm((p) => ({ ...p, title: '', caption: '' }));
      await loadScheduled();
    } catch (err) {
      alert(err?.data?.detail || err?.message || 'Failed to schedule post.');
    } finally {
      setSchedulingPost(false);
    }
  };

  const handleTogglePostStatus = async (post) => {
    const nextStatus = post.status === 'published' ? 'scheduled' : 'published';
    try {
      await socialAiApi.updateScheduled(post.id, { status: nextStatus });
      await loadScheduled();
    } catch (err) {
      alert(err?.message || 'Failed to update status');
    }
  };

  const handleDeleteScheduled = async (postId) => {
    try {
      await socialAiApi.deleteScheduled(postId);
      await loadScheduled();
    } catch (err) {
      alert(err?.message || 'Failed to delete scheduled post');
    }
  };

  const handleUpdateAsset = async (assetId) => {
    if (!editingPrompt.trim()) return;
    try {
      await socialAiApi.updateAsset(assetId, editingPrompt.trim());
      setEditingAssetId(null);
      await loadAssets();
    } catch (err) {
      alert(err?.message || 'Failed to update asset');
    }
  };

  const handleDeleteAsset = async (assetId) => {
    try {
      await socialAiApi.deleteAsset(assetId);
      if (latestAsset?.id === assetId) setLatestAsset(null);
      setSelectedAssetIds((prev) => prev.filter((id) => id !== assetId));
      await loadAssets();
    } catch (err) {
      alert(err?.message || 'Failed to delete asset');
    }
  };

  const toggleSelectAsset = (assetId) => {
    setSelectedAssetIds((prev) => (prev.includes(assetId) ? prev.filter((id) => id !== assetId) : [...prev, assetId]));
  };

  const toggleSelectAllAssets = () => {
    if (selectedAssetIds.length === filteredAssets.length && filteredAssets.length > 0) {
      setSelectedAssetIds([]);
    } else {
      setSelectedAssetIds(filteredAssets.map((a) => a.id).filter(Boolean));
    }
  };

  const handleBulkDeleteAssets = async () => {
    if (selectedAssetIds.length === 0) return;
    if (!window.confirm(`Delete ${selectedAssetIds.length} selected asset(s) from Creative Asset Vault?`)) return;
    setBulkDeletingAssets(true);
    try {
      await socialAiApi.bulkDeleteAssets(selectedAssetIds);
      if (latestAsset && selectedAssetIds.includes(latestAsset.id)) setLatestAsset(null);
      setSelectedAssetIds([]);
      await loadAssets();
    } catch (err) {
      alert(err?.data?.detail || err?.message || 'Bulk delete failed');
    } finally {
      setBulkDeletingAssets(false);
    }
  };

  const handleUploadMedia = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingMedia(true);
    try {
      const lower = file.name.toLowerCase();
      let mType = 'image';
      if (/\.(mp3|wav|flac|ogg|m4a|aac)$/.test(lower)) mType = 'audio';
      else if (/\.(mp4|mov|webm)$/.test(lower)) mType = 'video';

      const formData = new FormData();
      formData.append('file', file);
      formData.append('media_type', mType);
      const token = sessionStorage.getItem('tunemavens_token') || localStorage.getItem('tunemavens_token') || '';
      const res = await fetch(`${BASE}/api/storage/upload`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      });
      if (res.ok) {
        await loadAssets();
        setAssetFilter(mType);
      } else {
        const errJson = await res.json().catch(() => ({}));
        alert(errJson.detail || 'Upload failed');
      }
    } catch (err) {
      alert(err?.message || 'Upload error');
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleCreateStyle = async (e) => {
    e.preventDefault();
    if (!newStyleName.trim()) return;
    try {
      await socialAiApi.createStyle({
        name: newStyleName.trim(),
        label: newStyleName.trim(),
        desc: newStyleDesc.trim() || 'Custom brand style preset',
        prompt_suffix: newStyleSuffix.trim(),
      });
      setNewStyleName('');
      setNewStyleSuffix('');
      setNewStyleDesc('');
      await loadStyles();
    } catch (err) {
      alert(err?.data?.detail || err?.message || 'Failed to create style');
    }
  };

  const handleDeleteStyle = async (styleId) => {
    try {
      await socialAiApi.deleteStyle(styleId);
      await loadStyles();
    } catch (err) {
      alert(err?.data?.detail || err?.message || 'Cannot delete style');
    }
  };

  const handleFetchRecommendations = async () => {
    setRecLoading(true);
    try {
      const res = await socialAiApi.getRecommendations({
        persona: recPersona,
        goal: recGoal,
        platforms: selectedPlatformIds.length > 0 ? selectedPlatformIds : ['instagram', 'tiktok', 'youtube'],
      });
      setRecommendations(Array.isArray(res?.recommendations) ? res.recommendations : []);
    } catch (err) {
      alert(err?.message || 'Failed to load recommendations');
    } finally {
      setRecLoading(false);
    }
  };

  const handleLookupYoutube = async (e) => {
    e.preventDefault();
    if (!ytQuery.trim()) return;
    setYtLoading(true);
    try {
      const data = await socialAiApi.getYoutubeStats(ytQuery.trim());
      setYtStats(data);
    } catch (err) {
      alert(err?.data?.detail || err?.message || 'YouTube lookup failed');
    } finally {
      setYtLoading(false);
    }
  };

  const handleFieldAssist = async (fieldKey, extraInputs = {}, onApply) => {
    setAssistLoadingField(fieldKey);
    try {
      const res = await socialAiApi.assistField({
        field: fieldKey,
        persona: recPersona || user?.persona || user?.role || 'creator',
        goal,
        tones: selectedTones,
        platforms: selectedPlatformIds.length > 0 ? selectedPlatformIds : ['instagram', 'tiktok'],
        topic: topic.trim(),
        context: context.trim(),
        links: links.trim(),
        aspect_ratio: aspectRatio,
        ...extraInputs,
      });
      const output = res?.output || {};
      if (onApply) onApply(output);
    } catch (err) {
      alert(err?.data?.detail || err?.message || 'AI Assist failed');
    } finally {
      setAssistLoadingField('');
    }
  };

  const handleSuggestCalendar = async () => {
    setSuggestingCalendar(true);
    try {
      const res = await socialAiApi.suggestCalendar({
        persona: recPersona || user?.persona || user?.role || 'creator',
        goal,
        platforms: selectedPlatformIds.length > 0 ? selectedPlatformIds : ['instagram', 'tiktok', 'youtube'],
        topic: topic.trim(),
        days: 5,
      });
      setSuggestedCalendar(Array.isArray(res?.posts) ? res.posts : []);
    } catch (err) {
      alert(err?.data?.detail || err?.message || 'Failed to suggest calendar');
    } finally {
      setSuggestingCalendar(false);
    }
  };

  const handleScheduleSuggestedPost = async (item) => {
    setSchedulingPost(true);
    try {
      await socialAiApi.createScheduled({
        platform: item.platform,
        format: item.format,
        title: item.title,
        caption: item.caption,
        scheduled_for: item.scheduled_for,
        persona: item.persona || recPersona || 'creator',
      });
      setSuggestedCalendar((prev) => prev.filter((p) => p !== item));
      await loadScheduled();
    } catch (err) {
      alert(err?.data?.detail || err?.message || 'Sign in to schedule posts.');
    } finally {
      setSchedulingPost(false);
    }
  };

  const handleScheduleAllSuggested = async () => {
    if (suggestedCalendar.length === 0) return;
    setSchedulingPost(true);
    try {
      for (const item of suggestedCalendar) {
        await socialAiApi.createScheduled({
          platform: item.platform,
          format: item.format,
          title: item.title,
          caption: item.caption,
          scheduled_for: item.scheduled_for,
          persona: item.persona || recPersona || 'creator',
        });
      }
      setSuggestedCalendar([]);
      await loadScheduled();
    } catch (err) {
      alert(err?.data?.detail || err?.message || 'Sign in to schedule posts.');
    } finally {
      setSchedulingPost(false);
    }
  };

  const renderFieldAssistBtn = (fieldKey, label, onClick) => (
    <button
      type="button"
      onClick={onClick}
      disabled={assistLoadingField === fieldKey}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '5px',
        padding: '4px 9px',
        borderRadius: '3px',
        border: `1px solid ${ROSE}55`,
        background: `${ROSE}18`,
        color: '#fda4af',
        fontSize: '11px',
        fontWeight: 700,
        cursor: 'pointer',
      }}
    >
      <RiSparklingLine size={12} />
      <span>{assistLoadingField === fieldKey ? 'Thinking...' : label}</span>
    </button>
  );

  const filteredAssets = useMemo(() => {
    if (assetFilter === 'all') return assets;
    return assets.filter((a) => a?.media_type === assetFilter);
  }, [assets, assetFilter]);

  const studioTabs = [
    { id: 'wizard', label: 'Campaign Wizard', icon: RiSparklingLine },
    { id: 'visuals', label: 'AI Visuals Studio', icon: RiImageLine },
    { id: 'calendar', label: 'Content Calendar', icon: RiCalendarLine, badge: scheduledPosts.length },
    { id: 'assets', label: 'Assets & Styles', icon: RiFolder3Line, badge: assets.length },
    { id: 'insights', label: 'AI Recommendations', icon: RiBarChartBoxLine },
    { id: 'connections', label: 'Connected Accounts', icon: RiLinksLine, badge: oauthConnections.length },
  ];

  return (
    <WizardShell
      appId="social"
      appName="Social AI"
      color={ROSE}
      tabs={studioTabs}
      activeTab={studioTab}
      onTabChange={setStudioTab}
      headerRight={
        remainingCredits !== null ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <span
              style={{
                fontSize: '12px',
                fontWeight: 700,
                padding: '6px 10px',
                borderRadius: '3px',
                background: 'rgba(16, 185, 129, 0.14)',
                color: '#34d399',
                border: '1px solid rgba(16, 185, 129, 0.35)',
              }}
            >
              Credits: {remainingCredits}
            </span>
          </div>
        ) : null
      }
    >
      {/* ── TAB 1: GUIDED 3-STEP CAMPAIGN WIZARD ────────────────────────────── */}
      {studioTab === 'wizard' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', minWidth: 0 }}>
          {/* Stepper Header */}
          <div style={{ ...cardStyle, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {[
                { n: 1, title: '1. Platforms & Formats' },
                { n: 2, title: '2. Goal, Tone & Topic' },
                { n: 3, title: '3. Generate & Schedule' },
              ].map((s) => (
                <button
                  key={s.n}
                  type="button"
                  onClick={() => setWizardStep(s.n)}
                  style={{
                    padding: '8px 14px',
                    borderRadius: '3px',
                    border: wizardStep === s.n ? `1px solid ${ROSE}` : '1px solid rgba(255,255,255,0.1)',
                    background: wizardStep === s.n ? `${ROSE}22` : 'transparent',
                    color: wizardStep === s.n ? '#fff' : '#94a3b8',
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {s.title}
                </button>
              ))}
            </div>
            <div style={{ fontSize: '12px', color: '#94a3b8' }}>
              {selectedPairsCount} format{selectedPairsCount === 1 ? '' : 's'} selected across {selectedPlatformIds.length} platform{selectedPlatformIds.length === 1 ? '' : 's'}
            </div>
          </div>

          {/* STEP 1: PLATFORMS & FORMATS */}
          {wizardStep === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* 1-Click Presets */}
              <div style={{ ...cardStyle, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 700, color: '#f8fafc' }}>1-Click Campaign Presets</div>
                  <div style={{ fontSize: '12px', color: '#94a3b8' }}>Quickly select proven multi-platform format bundles.</div>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  <button type="button" onClick={() => applyPreset('meta')} style={secondaryBtnStyle}>
                    Meta Suite
                  </button>
                  <button type="button" onClick={() => applyPreset('video')} style={secondaryBtnStyle}>
                    Short-Form Video
                  </button>
                  <button type="button" onClick={() => applyPreset('persona')} style={secondaryBtnStyle}>
                    Persona-Matched
                  </button>
                </div>
              </div>

              {/* 7 Platforms Grid */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
                  gap: '14px',
                }}
              >
                {PLATFORMS.map((plat) => {
                  const chosen = selectedFormats[plat.id] || [];
                  return (
                    <div key={plat.id} style={{ ...cardStyle, borderTop: `3px solid ${plat.color}` }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                        <span style={{ fontSize: '15px', fontWeight: 800, color: '#f8fafc' }}>{plat.name}</span>
                        <span style={{ fontSize: '11px', fontWeight: 700, color: plat.color }}>
                          {chosen.length} / {plat.formats.length}
                        </span>
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '7px' }}>
                        {plat.formats.map((fmt) => {
                          const active = chosen.includes(fmt.id);
                          return (
                            <button
                              key={fmt.id}
                              type="button"
                              onClick={() => toggleFormat(plat.id, fmt.id)}
                              style={{
                                padding: '6px 10px',
                                borderRadius: '3px',
                                border: active ? `1px solid ${plat.color}` : '1px solid rgba(255,255,255,0.12)',
                                background: active ? `${plat.color}24` : 'rgba(255,255,255,0.03)',
                                color: active ? '#fff' : '#cbd5e1',
                                fontSize: '12px',
                                fontWeight: active ? 700 : 500,
                                cursor: 'pointer',
                              }}
                            >
                              {fmt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setWizardStep(2)} style={primaryBtnStyle}>
                  <span>Next: Goal & Topic</span>
                  <RiArrowRightLine size={15} />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: GOAL, TONES, TOPIC & SETTINGS */}
          {wizardStep === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={cardStyle}>
                <div style={{ fontSize: '14px', fontWeight: 700, color: '#f8fafc', marginBottom: '10px' }}>
                  Content Goal
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {CONTENT_GOALS.map((g) => {
                    const active = goal === g.id;
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => setGoal(g.id)}
                        style={{
                          padding: '7px 12px',
                          borderRadius: '3px',
                          border: active ? `1px solid ${ROSE}` : '1px solid rgba(255,255,255,0.12)',
                          background: active ? ROSE : 'rgba(255,255,255,0.04)',
                          color: '#fff',
                          fontSize: '12px',
                          fontWeight: active ? 700 : 500,
                          cursor: 'pointer',
                        }}
                      >
                        {g.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div style={cardStyle}>
                <div style={{ fontSize: '14px', fontWeight: 700, color: '#f8fafc', marginBottom: '10px' }}>
                  Voice & Tones
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {TONES.map((t) => {
                    const active = selectedTones.includes(t.id);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => toggleTone(t.id)}
                        style={{
                          padding: '7px 12px',
                          borderRadius: '3px',
                          border: active ? `1px solid ${ROSE}` : '1px solid rgba(255,255,255,0.12)',
                          background: active ? `${ROSE}28` : 'rgba(255,255,255,0.04)',
                          color: active ? '#fff' : '#cbd5e1',
                          fontSize: '12px',
                          fontWeight: active ? 700 : 500,
                          cursor: 'pointer',
                        }}
                      >
                        {t.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div
                style={{
                  ...cardStyle,
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))',
                  gap: '14px',
                }}
              >
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#cbd5e1', marginBottom: '6px' }}>
                    Caption Length
                  </label>
                  <select value={captionLength} onChange={(e) => setCaptionLength(e.target.value)} style={inputStyle}>
                    <option value="short">Short & Punchy</option>
                    <option value="medium">Medium (Balanced)</option>
                    <option value="long">Long-Form Storytelling</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#cbd5e1', marginBottom: '6px' }}>
                    Variations per Format
                  </label>
                  <select value={variations} onChange={(e) => setVariations(Number(e.target.value))} style={inputStyle}>
                    <option value={1}>1 Variation</option>
                    <option value={2}>2 Variations</option>
                    <option value={3}>3 Variations</option>
                  </select>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', justifyContent: 'center' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#e2e8f0', cursor: 'pointer' }}>
                    <input type="checkbox" checked={includeHashtags} onChange={(e) => setIncludeHashtags(e.target.checked)} />
                    <RiHashtag size={14} /> Include Hashtags
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#e2e8f0', cursor: 'pointer' }}>
                    <input type="checkbox" checked={includeTiming} onChange={(e) => setIncludeTiming(e.target.checked)} />
                    <RiTimeLine size={14} /> Include Best Posting Time
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#e2e8f0', cursor: 'pointer' }}>
                    <input type="checkbox" checked={includeHooks} onChange={(e) => setIncludeHooks(e.target.checked)} />
                    <RiMegaphoneLine size={14} /> Scroll-Stopping Hooks
                  </label>
                </div>
              </div>

              <div style={{ ...cardStyle, display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                    <label style={{ fontSize: '12px', fontWeight: 700, color: '#cbd5e1' }}>
                      Topic / Release / Campaign Headline *
                    </label>
                    {renderFieldAssistBtn('topic', 'AI Assist', () =>
                      handleFieldAssist('topic', {}, (out) => out?.suggestion && setTopic(out.suggestion))
                    )}
                  </div>
                  <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="e.g., New single 'Nairobi Midnight' dropping Friday on TuneStream"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                    <label style={{ fontSize: '12px', fontWeight: 700, color: '#cbd5e1' }}>
                      Additional Context (optional)
                    </label>
                    {renderFieldAssistBtn('context', 'AI Assist', () =>
                      handleFieldAssist('context', {}, (out) => out?.suggestion && setContext(out.suggestion))
                    )}
                  </div>
                  <textarea
                    rows={3}
                    value={context}
                    onChange={(e) => setContext(e.target.value)}
                    placeholder="Key collaborators, tour cities, sync clearance notes, or fan callout..."
                    style={inputStyle}
                  />
                </div>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                    <label style={{ fontSize: '12px', fontWeight: 700, color: '#cbd5e1' }}>
                      Smart Links / Pre-Save URL (optional)
                    </label>
                    {renderFieldAssistBtn('links', 'AI Suggest Link', () =>
                      handleFieldAssist('links', {}, (out) => out?.suggestion && setLinks(out.suggestion))
                    )}
                  </div>
                  <input
                    type="text"
                    value={links}
                    onChange={(e) => setLinks(e.target.value)}
                    placeholder="https://tunemavens.com/epk/..."
                    style={inputStyle}
                  />
                </div>
              </div>

              {copyError && (
                <div style={{ color: '#fda4af', fontSize: '13px', fontWeight: 600 }}>{copyError}</div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
                <button type="button" onClick={() => setWizardStep(1)} style={secondaryBtnStyle}>
                  <RiArrowLeftLine size={15} />
                  <span>Back to Platforms</span>
                </button>
                <button type="button" onClick={handleGenerateCaptions} disabled={generatingCopy} style={primaryBtnStyle}>
                  <RiSparklingLine size={15} />
                  <span>{generatingCopy ? 'Generating Copy...' : `Generate ${selectedPairsCount} Post(s)`}</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: GENERATED OUTPUT CARDS */}
          {wizardStep === 3 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ ...cardStyle, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
                <div>
                  <div style={{ fontSize: '15px', fontWeight: 800, color: '#f8fafc' }}>
                    Generated Campaign Copy
                  </div>
                  <div style={{ fontSize: '12px', color: '#94a3b8' }}>
                    Topic: {topic || 'Untitled Campaign'} · {generatedBlocks.length} output block(s)
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button type="button" onClick={() => setWizardStep(2)} style={secondaryBtnStyle}>
                    <RiArrowLeftLine size={14} /> Edit Brief
                  </button>
                  <button type="button" onClick={handleGenerateCaptions} disabled={generatingCopy} style={primaryBtnStyle}>
                    <RiRefreshLine size={14} /> {generatingCopy ? 'Regenerating...' : 'Regenerate'}
                  </button>
                </div>
              </div>

              {copyError && <div style={{ color: '#fda4af', fontSize: '13px' }}>{copyError}</div>}

              {generatingCopy ? (
                <div style={{ ...cardStyle, textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                  Crafting platform-native copy across {selectedPlatformIds.length} platform(s)...
                </div>
              ) : generatedBlocks.length === 0 ? (
                <div style={{ ...cardStyle, textAlign: 'center', padding: '36px', color: '#94a3b8' }}>
                  No copy generated yet. Complete Step 2 and click Generate.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {generatedBlocks.map((block, idx) => (
                    <SocialOutputBlock
                      key={`${block.platform}-${block.format}-${idx}`}
                      block={block}
                      topic={topic}
                      onSchedule={handleOneClickSchedule}
                      scheduling={schedulingPost}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ── TAB 2: AI VISUALS STUDIO ────────────────────────────────────────── */}
      {studioTab === 'visuals' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <form onSubmit={handleGenerateArt} style={{ ...cardStyle, display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ fontSize: '15px', fontWeight: 800, color: '#f8fafc' }}>
              Retina AI Visuals & Teaser Generator
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#cbd5e1', marginBottom: '6px' }}>
                  Media Type
                </label>
                <select value={artMediaType} onChange={(e) => setArtMediaType(e.target.value)} style={inputStyle}>
                  <option value="image">Retina Artwork (96 DPI JPEG)</option>
                  <option value="video">Promo Video Teaser (5s)</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#cbd5e1', marginBottom: '6px' }}>
                  Aspect Ratio
                </label>
                <select value={aspectRatio} onChange={(e) => setAspectRatio(e.target.value)} style={inputStyle}>
                  {ASPECT_RATIOS.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#cbd5e1', marginBottom: '6px' }}>
                  Brand Style Preset
                </label>
                <select value={selectedStyleId} onChange={(e) => setSelectedStyleId(e.target.value)} style={inputStyle}>
                  <option value="none">None / Raw Prompt</option>
                  {styles
                    .filter((s) => s.id !== 'none')
                    .map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name || s.label}
                      </option>
                    ))}
                </select>
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <label style={{ fontSize: '12px', fontWeight: 700, color: '#cbd5e1' }}>
                  Visual Prompt
                </label>
                {renderFieldAssistBtn('visual_prompt', 'AI Assist Prompt', () => {
                  const styleObj = styles.find((s) => s.id === selectedStyleId);
                  handleFieldAssist(
                    'visual_prompt',
                    { style_name: styleObj?.name || styleObj?.label || '' },
                    (out) => out?.suggestion && setArtPrompt(out.suggestion)
                  );
                })}
              </div>
              <textarea
                rows={3}
                value={artPrompt}
                onChange={(e) => setArtPrompt(e.target.value)}
                placeholder="Describe your cover art, tour poster, or social promo frame..."
                style={inputStyle}
              />
            </div>

            {artError && <div style={{ color: '#fda4af', fontSize: '13px' }}>{artError}</div>}

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" disabled={generatingArt} style={primaryBtnStyle}>
                <RiImageLine size={15} />
                <span>{generatingArt ? 'Rendering Retina Asset...' : 'Generate Visual'}</span>
              </button>
            </div>
          </form>

          {latestAsset && (
            <div style={{ ...cardStyle, display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ fontSize: '14px', fontWeight: 700, color: '#34d399' }}>
                Generated Asset Ready ({latestAsset.aspect_ratio || aspectRatio})
              </div>
              {latestAsset.media_type === 'video' ? (
                <video src={normalizeMediaUrl(latestAsset.media_url)} controls style={{ width: '100%', maxHeight: '360px', borderRadius: '3px' }} />
              ) : (
                <img
                  src={normalizeMediaUrl(latestAsset.media_url)}
                  alt={latestAsset.prompt}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = buildAssetFallbackSrc(latestAsset.prompt);
                  }}
                  style={{ width: '100%', maxHeight: '420px', objectFit: 'contain', borderRadius: '3px', background: '#020617' }}
                />
              )}
              <div style={{ fontSize: '12px', color: '#94a3b8' }}>{latestAsset.prompt}</div>
            </div>
          )}
        </div>
      )}

      {/* ── TAB 3: CONTENT CALENDAR ─────────────────────────────────────────── */}
      {studioTab === 'calendar' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Suggest AI Content Calendar based on Goal & Persona/Path */}
          <div style={{ ...cardStyle, display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
              <div>
                <div style={{ fontSize: '15px', fontWeight: 800, color: '#f8fafc' }}>
                  AI Suggested Content Calendar
                </div>
                <div style={{ fontSize: '12px', color: '#94a3b8' }}>
                  Tailored to your active goal ({CONTENT_GOALS.find((g) => g.id === goal)?.label || goal}) and path ({recPersona}).
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button type="button" onClick={handleSuggestCalendar} disabled={suggestingCalendar} style={primaryBtnStyle}>
                  <RiSparklingLine size={15} />
                  <span>{suggestingCalendar ? 'Building Calendar...' : 'Suggest 5-Day Calendar'}</span>
                </button>
                {suggestedCalendar.length > 0 && (
                  <button type="button" onClick={handleScheduleAllSuggested} disabled={schedulingPost} style={secondaryBtnStyle}>
                    <RiCheckLine size={15} color="#34d399" />
                    <span>Add All ({suggestedCalendar.length}) to Calendar</span>
                  </button>
                )}
              </div>
            </div>

            {suggestedCalendar.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {suggestedCalendar.map((item, idx) => (
                  <div
                    key={`${item.platform}-${idx}`}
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
                    <div style={{ flex: '1 1 280px', minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '3px' }}>
                        <span style={{ fontSize: '11px', fontWeight: 800, color: '#38bdf8', textTransform: 'uppercase' }}>
                          {item.day_label}
                        </span>
                        <span style={{ fontSize: '11px', fontWeight: 800, color: ROSE, textTransform: 'uppercase' }}>
                          {item.platform}
                        </span>
                        <span style={{ fontSize: '13px', fontWeight: 700, color: '#f8fafc' }}>{item.title}</span>
                        <span style={{ fontSize: '11px', color: '#94a3b8' }}>{item.scheduled_for}</span>
                      </div>
                      <div style={{ fontSize: '12px', color: '#cbd5e1', whiteSpace: 'pre-wrap' }}>{item.caption}</div>
                      {item.rationale && (
                        <div style={{ fontSize: '11px', color: '#64748b', marginTop: '3px' }}>{item.rationale}</div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleScheduleSuggestedPost(item)}
                      disabled={schedulingPost}
                      style={primaryBtnStyle}
                    >
                      <RiCalendarLine size={14} /> Schedule
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={handleCreateManualSchedule} style={{ ...cardStyle, display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <div style={{ fontSize: '15px', fontWeight: 800, color: '#f8fafc' }}>Schedule New Post</div>
              {renderFieldAssistBtn('calendar_post', 'AI Draft Post', () =>
                handleFieldAssist(
                  'calendar_post',
                  { platforms: [newPostForm.platform], format: newPostForm.format },
                  (out) =>
                    setNewPostForm((p) => ({
                      ...p,
                      title: out?.title || p.title,
                      caption: out?.suggestion || p.caption,
                    }))
                )
              )}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 180px), 1fr))', gap: '10px' }}>
              <select
                value={newPostForm.platform}
                onChange={(e) => setNewPostForm((p) => ({ ...p, platform: e.target.value }))}
                style={inputStyle}
              >
                {PLATFORMS.map((pl) => (
                  <option key={pl.id} value={pl.id}>
                    {pl.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={newPostForm.title}
                onChange={(e) => setNewPostForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="Post title"
                style={inputStyle}
              />
              <input
                type="datetime-local"
                value={newPostForm.scheduled_for}
                onChange={(e) => setNewPostForm((p) => ({ ...p, scheduled_for: e.target.value }))}
                style={inputStyle}
              />
            </div>
            <textarea
              rows={2}
              value={newPostForm.caption}
              onChange={(e) => setNewPostForm((p) => ({ ...p, caption: e.target.value }))}
              placeholder="Write or paste post caption..."
              style={inputStyle}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" disabled={schedulingPost} style={primaryBtnStyle}>
                <RiAddLine size={15} />
                <span>{schedulingPost ? 'Saving...' : 'Add to Calendar'}</span>
              </button>
            </div>
          </form>

          <div style={cardStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div style={{ fontSize: '15px', fontWeight: 800, color: '#f8fafc' }}>
                Scheduled Queue ({scheduledPosts.length})
              </div>
              <button type="button" onClick={loadScheduled} style={secondaryBtnStyle}>
                <RiRefreshLine size={14} /> Refresh
              </button>
            </div>

            {loadingSchedule ? (
              <div style={{ color: '#94a3b8', fontSize: '13px', padding: '16px 0' }}>Loading calendar...</div>
            ) : scheduledPosts.length === 0 ? (
              <div style={{ color: '#94a3b8', fontSize: '13px', padding: '16px 0' }}>
                No posts scheduled yet. Generate copy in Campaign Wizard and click Schedule, or add one above.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {scheduledPosts.map((post) => (
                  <div
                    key={post.id}
                    style={{
                      padding: '12px 14px',
                      borderRadius: '3px',
                      background: 'rgba(2, 6, 23, 0.55)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'space-between',
                      gap: '10px',
                    }}
                  >
                    <div style={{ flex: '1 1 280px', minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
                        <span style={{ fontSize: '12px', fontWeight: 700, color: ROSE, textTransform: 'uppercase' }}>
                          {post.platform}
                        </span>
                        <span style={{ fontSize: '13px', fontWeight: 700, color: '#f8fafc' }}>{post.title}</span>
                        <span style={{ fontSize: '11px', color: '#94a3b8' }}>{post.scheduled_for}</span>
                      </div>
                      <div style={{ fontSize: '12px', color: '#cbd5e1', whiteSpace: 'pre-wrap' }}>{post.caption}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      {['facebook', 'instagram', 'threads'].includes((post.platform || '').toLowerCase()) &&
                        post.status !== 'published' && (
                          <button
                            type="button"
                            disabled={publishingId === post.id}
                            onClick={() =>
                              handlePublishPostNow({
                                platform: post.platform.toLowerCase(),
                                caption: post.caption,
                                scheduled_post_id: post.id,
                              })
                            }
                            style={primaryBtnStyle}
                          >
                            <RiSendPlaneLine size={14} />
                            <span>{publishingId === post.id ? 'Publishing...' : 'Publish Now'}</span>
                          </button>
                        )}
                      <button
                        type="button"
                        onClick={() => handleTogglePostStatus(post)}
                        style={{
                          ...secondaryBtnStyle,
                          color: post.status === 'published' ? '#34d399' : '#fbbf24',
                        }}
                      >
                        {post.status === 'published' ? 'Published' : 'Scheduled'}
                      </button>
                      <button type="button" onClick={() => handleDeleteScheduled(post.id)} style={secondaryBtnStyle}>
                        <RiDeleteBinLine size={14} color="#fda4af" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── TAB 4: ASSETS & BRAND STYLES ────────────────────────────────────── */}
      {studioTab === 'assets' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Visual Assets */}
          <div style={cardStyle}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
              <div style={{ fontSize: '15px', fontWeight: 800, color: '#f8fafc' }}>
                Creative Asset Vault ({filteredAssets.length})
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                {['all', 'image', 'video', 'audio'].map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setAssetFilter(f)}
                    style={{
                      ...secondaryBtnStyle,
                      background: assetFilter === f ? ROSE : 'rgba(255,255,255,0.05)',
                      color: '#fff',
                    }}
                  >
                    {f.toUpperCase()}
                  </button>
                ))}
                {filteredAssets.length > 0 && (
                  <button type="button" onClick={toggleSelectAllAssets} style={secondaryBtnStyle}>
                    <span>{selectedAssetIds.length === filteredAssets.length ? 'Deselect All' : 'Select All'}</span>
                  </button>
                )}
                {selectedAssetIds.length > 0 && (
                  <button
                    type="button"
                    onClick={handleBulkDeleteAssets}
                    disabled={bulkDeletingAssets}
                    style={{ ...secondaryBtnStyle, borderColor: 'rgba(244,63,94,0.5)', color: '#fda4af', background: 'rgba(244,63,94,0.14)' }}
                  >
                    <RiDeleteBinLine size={14} />
                    <span>{bulkDeletingAssets ? 'Deleting...' : `Delete Selected (${selectedAssetIds.length})`}</span>
                  </button>
                )}
                <input ref={mediaInputRef} type="file" onChange={handleUploadMedia} style={{ display: 'none' }} />
                <button
                  type="button"
                  onClick={() => mediaInputRef.current?.click()}
                  disabled={uploadingMedia}
                  style={secondaryBtnStyle}
                >
                  <RiUploadCloud2Line size={14} />
                  <span>{uploadingMedia ? 'Uploading...' : 'Upload'}</span>
                </button>
              </div>
            </div>

            {filteredAssets.length === 0 ? (
              <div style={{ color: '#94a3b8', fontSize: '13px' }}>No assets yet. Generate artwork in AI Visuals Studio.</div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: '12px' }}>
                {filteredAssets.map((asset) => {
                  const isSelected = selectedAssetIds.includes(asset.id);
                  return (
                  <div
                    key={asset.id}
                    style={{
                      background: 'rgba(2, 6, 23, 0.55)',
                      border: isSelected ? `1px solid ${ROSE}` : '1px solid rgba(255,255,255,0.08)',
                      borderRadius: '3px',
                      padding: '10px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                    }}
                  >
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: isSelected ? '#fda4af' : '#94a3b8', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelectAsset(asset.id)}
                      />
                      <span>{isSelected ? 'Selected' : 'Select'}</span>
                    </label>
                    {asset.media_type === 'video' ? (
                      <video src={normalizeMediaUrl(asset.media_url)} controls style={{ width: '100%', height: '140px', borderRadius: '3px', objectFit: 'cover' }} />
                    ) : asset.media_type === 'audio' ? (
                      <div style={{ width: '100%', height: '140px', borderRadius: '3px', background: '#0f172a', border: '1px solid rgba(255,255,255,0.08)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '10px', gap: '8px', boxSizing: 'border-box' }}>
                        <span style={{ fontSize: '11px', fontWeight: 700, color: ROSE, textTransform: 'uppercase' }}>Audio Asset</span>
                        <audio src={normalizeMediaUrl(asset.media_url)} controls style={{ width: '100%' }} />
                      </div>
                    ) : (
                      <img
                        src={normalizeMediaUrl(asset.media_url)}
                        alt={asset.prompt}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = buildAssetFallbackSrc(asset.prompt);
                        }}
                        style={{ width: '100%', height: '140px', borderRadius: '3px', objectFit: 'cover', background: '#0f172a' }}
                      />
                    )}

                    {editingAssetId === asset.id ? (
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <input
                          type="text"
                          value={editingPrompt}
                          onChange={(e) => setEditingPrompt(e.target.value)}
                          style={inputStyle}
                        />
                        <button type="button" onClick={() => handleUpdateAsset(asset.id)} style={primaryBtnStyle}>
                          Save
                        </button>
                      </div>
                    ) : (
                      <div style={{ fontSize: '12px', color: '#cbd5e1', lineHeight: 1.4 }}>{asset.prompt}</div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                      <span style={{ fontSize: '11px', color: '#64748b' }}>{asset.aspect_ratio || asset.media_type}</span>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingAssetId(asset.id);
                            setEditingPrompt(asset.prompt || '');
                          }}
                          style={secondaryBtnStyle}
                        >
                          <RiEditLine size={13} />
                        </button>
                        <button type="button" onClick={() => handleDeleteAsset(asset.id)} style={secondaryBtnStyle}>
                          <RiDeleteBinLine size={13} color="#fda4af" />
                        </button>
                      </div>
                    </div>
                  </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Brand Style Presets */}
          <div style={cardStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' }}>
              <div style={{ fontSize: '15px', fontWeight: 800, color: '#f8fafc' }}>
                Brand Style Presets ({styles.length})
              </div>
              {renderFieldAssistBtn('style_suffix', 'AI Suggest Tokens', () =>
                handleFieldAssist(
                  'style_suffix',
                  { style_name: newStyleName.trim() || 'Modern Afro-Futurism' },
                  (out) => out?.suggestion && setNewStyleSuffix(out.suggestion)
                )
              )}
            </div>
            <form onSubmit={handleCreateStyle} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 180px), 1fr))', gap: '10px', marginBottom: '14px' }}>
              <input
                type="text"
                value={newStyleName}
                onChange={(e) => setNewStyleName(e.target.value)}
                placeholder="Style name (e.g. Neon Nairobi)"
                style={inputStyle}
              />
              <input
                type="text"
                value={newStyleDesc}
                onChange={(e) => setNewStyleDesc(e.target.value)}
                placeholder="Short description"
                style={inputStyle}
              />
              <input
                type="text"
                value={newStyleSuffix}
                onChange={(e) => setNewStyleSuffix(e.target.value)}
                placeholder="Prompt suffix tokens..."
                style={inputStyle}
              />
              <button type="submit" style={primaryBtnStyle}>
                <RiAddLine size={15} /> Add Style
              </button>
            </form>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: '10px' }}>
              {styles.map((st) => (
                <div
                  key={st.id}
                  style={{
                    padding: '10px 12px',
                    borderRadius: '3px',
                    background: 'rgba(2, 6, 23, 0.55)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: '8px',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#f8fafc' }}>{st.name || st.label}</div>
                    <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>{st.desc}</div>
                    {st.prompt_suffix && (
                      <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>{st.prompt_suffix}</div>
                    )}
                  </div>
                  {st.id !== 'none' && !st.is_default && (
                    <button type="button" onClick={() => handleDeleteStyle(st.id)} style={secondaryBtnStyle}>
                      <RiDeleteBinLine size={13} color="#fda4af" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── TAB 5: AI RECOMMENDATIONS & YOUTUBE INSIGHTS ────────────────────── */}
      {studioTab === 'insights' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={cardStyle}>
            <div style={{ fontSize: '15px', fontWeight: 800, color: '#f8fafc', marginBottom: '12px' }}>
              Persona & Platform Strategy Recommendations
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '10px', marginBottom: '12px' }}>
              <select value={recPersona} onChange={(e) => setRecPersona(e.target.value)} style={inputStyle}>
                <option value="creator">Creator / Artist</option>
                <option value="dj">DJ / Curator</option>
                <option value="label">Record Label</option>
                <option value="podcaster">Podcaster</option>
                <option value="business">Business / Brand</option>
              </select>
              <select value={recGoal} onChange={(e) => setRecGoal(e.target.value)} style={inputStyle}>
                {CONTENT_GOALS.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.label}
                  </option>
                ))}
              </select>
              <button type="button" onClick={handleFetchRecommendations} disabled={recLoading} style={primaryBtnStyle}>
                <RiBarChartBoxLine size={15} />
                <span>{recLoading ? 'Analyzing...' : 'Get AI Recommendations'}</span>
              </button>
            </div>

            {recommendations.length > 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 250px), 1fr))', gap: '12px' }}>
                {recommendations.map((rec, i) => (
                  <div
                    key={i}
                    style={{
                      padding: '12px 14px',
                      borderRadius: '3px',
                      background: 'rgba(2, 6, 23, 0.55)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '13px', fontWeight: 800, color: ROSE, textTransform: 'uppercase' }}>{rec.platform}</span>
                      <span style={{ fontSize: '11px', color: '#94a3b8' }}>{rec.recommended_aspect_ratio}</span>
                    </div>
                    <div style={{ fontSize: '12px', color: '#e2e8f0' }}>{rec.rationale}</div>
                    <div style={{ fontSize: '12px', color: '#38bdf8' }}>Hook: {rec.hook_idea}</div>
                    <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                      Best times: {(rec.best_times || []).join(' · ')}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={cardStyle}>
            <div style={{ fontSize: '15px', fontWeight: 800, color: '#f8fafc', marginBottom: '10px' }}>
              YouTube Video Stats Lookup
            </div>
            <form onSubmit={handleLookupYoutube} style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              <input
                type="text"
                value={ytQuery}
                onChange={(e) => setYtQuery(e.target.value)}
                placeholder="Paste YouTube video URL or ID..."
                style={{ ...inputStyle, flex: '1 1 240px' }}
              />
              <button type="submit" disabled={ytLoading} style={primaryBtnStyle}>
                <RiYoutubeLine size={15} />
                <span>{ytLoading ? 'Fetching...' : 'Fetch Stats'}</span>
              </button>
            </form>
            {ytStats && (
              <pre
                style={{
                  marginTop: '12px',
                  padding: '12px',
                  borderRadius: '3px',
                  background: 'rgba(2, 6, 23, 0.6)',
                  color: '#cbd5e1',
                  fontSize: '12px',
                  overflowX: 'auto',
                }}
              >
                {JSON.stringify(ytStats, null, 2)}
              </pre>
            )}
          </div>
        </div>
      )}

      {/* ── TAB 6: CONNECTED ACCOUNTS & LIVE META PUBLISHING ────────────────── */}
      {studioTab === 'connections' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {oauthNotice && (
            <div
              style={{
                padding: '10px 14px',
                borderRadius: '3px',
                background: 'rgba(16, 185, 129, 0.14)',
                border: '1px solid rgba(16, 185, 129, 0.35)',
                color: '#a7f3d0',
                fontSize: '13px',
                fontWeight: 600,
              }}
            >
              {oauthNotice}
            </div>
          )}

          <div style={cardStyle}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
              <div>
                <div style={{ fontSize: '15px', fontWeight: 800, color: '#f8fafc' }}>
                  Meta Social Connections (Facebook Pages, Instagram & Threads)
                </div>
                <div style={{ fontSize: '12px', color: '#94a3b8' }}>
                  Authorize TuneMavens Social AI via official OAuth 2.0 to list Pages, publish content, and view engagement insights.
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button type="button" onClick={() => handleConnectProvider('meta')} style={{ ...primaryBtnStyle, background: '#1877F2' }}>
                  <RiFacebookCircleFill size={16} />
                  <span>Connect Facebook & Instagram</span>
                </button>
                <button type="button" onClick={() => handleConnectProvider('threads')} style={{ ...primaryBtnStyle, background: '#7c3aed' }}>
                  <RiInstagramLine size={16} />
                  <span>Connect Threads</span>
                </button>
              </div>
            </div>

            {oauthLoading ? (
              <div style={{ fontSize: '13px', color: '#94a3b8' }}>Loading connected accounts...</div>
            ) : oauthConnections.length === 0 ? (
              <div style={{ fontSize: '13px', color: '#94a3b8' }}>
                No Meta or Threads accounts connected yet. Click a connect button above to authorize access.
                {oauthStatus && !oauthStatus.meta?.configured && (
                  <div style={{ marginTop: '6px', color: '#fbbf24', fontSize: '12px' }}>
                    Note: Backend META_APP_ID / META_APP_SECRET are not set in this environment yet.
                  </div>
                )}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {oauthConnections.map((conn) => (
                  <div
                    key={conn.provider}
                    style={{
                      padding: '12px',
                      borderRadius: '3px',
                      background: 'rgba(2, 6, 23, 0.55)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                      <div>
                        <span style={{ fontSize: '12px', fontWeight: 800, color: '#38bdf8', textTransform: 'uppercase', marginRight: '8px' }}>
                          {conn.provider}
                        </span>
                        <span style={{ fontSize: '14px', fontWeight: 700, color: '#f8fafc' }}>
                          {conn.account_name || conn.username || conn.provider_user_id}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDisconnectProvider(conn.provider)}
                        style={{ ...secondaryBtnStyle, color: '#fda4af', borderColor: 'rgba(244,63,94,0.4)' }}
                      >
                        Disconnect
                      </button>
                    </div>

                    {conn.pages?.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
                        <label style={{ fontSize: '12px', color: '#cbd5e1', fontWeight: 600 }}>Active Facebook Page:</label>
                        <select
                          value={selectedFbPageId}
                          onChange={(e) => setSelectedFbPageId(e.target.value)}
                          style={{ ...inputStyle, width: 'auto', minWidth: '220px' }}
                        >
                          {conn.pages.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} ({p.category || 'Page'})
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => handleLoadMetaInsights(selectedFbPageId)}
                          disabled={loadingInsights}
                          style={secondaryBtnStyle}
                        >
                          <RiBarChartBoxLine size={14} />
                          <span>{loadingInsights ? 'Loading...' : 'Fetch Page Insights'}</span>
                        </button>
                      </div>
                    )}

                    {conn.ig_accounts?.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
                        <label style={{ fontSize: '12px', color: '#cbd5e1', fontWeight: 600 }}>Active Instagram Business:</label>
                        <select
                          value={selectedIgAccountId}
                          onChange={(e) => setSelectedIgAccountId(e.target.value)}
                          style={{ ...inputStyle, width: 'auto', minWidth: '220px' }}
                        >
                          {conn.ig_accounts.map((ig) => (
                            <option key={ig.id} value={ig.id}>
                              @{ig.username || ig.id} (via {ig.page_name})
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={cardStyle}>
            <div style={{ fontSize: '15px', fontWeight: 800, color: '#f8fafc', marginBottom: '10px' }}>
              Publish Directly to Connected Meta Account
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {['facebook', 'instagram', 'threads'].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setDirectPublishForm((prev) => ({ ...prev, platform: p }))}
                    style={{
                      ...secondaryBtnStyle,
                      background: directPublishForm.platform === p ? ROSE : 'rgba(255,255,255,0.05)',
                      color: '#fff',
                      textTransform: 'capitalize',
                    }}
                  >
                    {p}
                  </button>
                ))}
              </div>
              <textarea
                rows={3}
                value={directPublishForm.caption}
                onChange={(e) => setDirectPublishForm((prev) => ({ ...prev, caption: e.target.value }))}
                placeholder="Write post caption for your connected Facebook Page, Instagram Business account, or Threads..."
                style={inputStyle}
              />
              <input
                type="url"
                value={directPublishForm.media_url}
                onChange={(e) => setDirectPublishForm((prev) => ({ ...prev, media_url: e.target.value }))}
                placeholder="Public HTTPS Image URL (required for Instagram; optional for Facebook/Threads)"
                style={inputStyle}
              />
              <div>
                <button
                  type="button"
                  disabled={publishingId === 'direct' || !directPublishForm.caption.trim()}
                  onClick={() =>
                    handlePublishPostNow({
                      platform: directPublishForm.platform,
                      caption: directPublishForm.caption,
                      media_url: directPublishForm.media_url,
                    })
                  }
                  style={primaryBtnStyle}
                >
                  <RiSendPlaneLine size={15} />
                  <span>{publishingId === 'direct' ? 'Publishing...' : `Publish to ${directPublishForm.platform}`}</span>
                </button>
              </div>
            </div>
          </div>

          {metaInsights && (
            <div style={cardStyle}>
              <div style={{ fontSize: '15px', fontWeight: 800, color: '#f8fafc', marginBottom: '10px' }}>
                Live Meta Page & Instagram Engagement Insights
              </div>
              <pre
                style={{
                  padding: '12px',
                  borderRadius: '3px',
                  background: 'rgba(2, 6, 23, 0.6)',
                  color: '#cbd5e1',
                  fontSize: '12px',
                  overflowX: 'auto',
                }}
              >
                {JSON.stringify(metaInsights, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}
    </WizardShell>
  );
}
