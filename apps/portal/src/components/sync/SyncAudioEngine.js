// =====================================================================
// TuneMavens Sync Audio Engine
// 30-Second Precision Audio Preview for Licensed Sync Masters
// =====================================================================

class SyncAudioEngine {
  constructor() {
    this.audioElement = null;
    this.progressTimer = null;
    this.currentTrackId = null;
    this.elapsedSeconds = 0;
    this.maxDuration = 30; // 30-second preview limit
    this.onProgressCallback = null;
    this.onEndedCallback = null;
    this.isPlaying = false;
  }

  play(track, onProgress, onEnded) {
    if (this.currentTrackId === track.id && this.isPlaying) {
      this.pause();
      return;
    }

    this.stop();

    const candidateUrl = track.audioUrl || track.audio_url || track.fileUrl || '';
    if (!candidateUrl || candidateUrl.includes('soundhelix.com')) {
      console.warn('[SyncAudioEngine] No playable audio URL for track:', track.title || track.id);
      if (onEnded) onEnded(track.id);
      return;
    }

    this.currentTrackId = track.id;
    this.isPlaying = true;
    this.onProgressCallback = onProgress;
    this.onEndedCallback = onEnded;
    this.elapsedSeconds = 0;

    try {
      this.audioElement = new Audio(candidateUrl);
      this.audioElement.volume = 0.85;
      this.audioElement.onerror = () => {
        console.warn('[SyncAudioEngine] Failed to load audio stream:', candidateUrl);
        const endedCb = this.onEndedCallback;
        const tid = this.currentTrackId;
        this.stop();
        if (endedCb) endedCb(tid);
      };

      const playPromise = this.audioElement.play();
      if (playPromise !== undefined) {
        playPromise.catch((err) => {
          console.warn('[SyncAudioEngine] Playback rejected:', err?.message || err);
          const endedCb = this.onEndedCallback;
          const tid = this.currentTrackId;
          this.stop();
          if (endedCb) endedCb(tid);
        });
      }
    } catch (e) {
      console.warn('[SyncAudioEngine] Exception starting playback:', e?.message || e);
      this.stop();
      if (onEnded) onEnded(track.id);
      return;
    }

    // Track 30-second countdown and fire progress updates
    this.progressTimer = setInterval(() => {
      if (!this.isPlaying) return;

      if (this.audioElement && !this.audioElement.paused && this.audioElement.currentTime > 0) {
        this.elapsedSeconds = Math.min(this.maxDuration, this.audioElement.currentTime);
      }

      if (this.onProgressCallback) {
        this.onProgressCallback({
          trackId: this.currentTrackId,
          currentTime: this.elapsedSeconds,
          duration: this.maxDuration,
          percent: Math.min(100, (this.elapsedSeconds / this.maxDuration) * 100)
        });
      }

      if (this.elapsedSeconds >= this.maxDuration) {
        const endedCb = this.onEndedCallback;
        this.stop();
        if (endedCb) endedCb(track.id);
      }
    }, 200);
  }

  pause() {
    this.isPlaying = false;
    if (this.audioElement) {
      this.audioElement.pause();
    }
    if (this.progressTimer) {
      clearInterval(this.progressTimer);
      this.progressTimer = null;
    }
  }

  stop() {
    this.pause();
    if (this.audioElement) {
      this.audioElement.pause();
      this.audioElement.currentTime = 0;
      this.audioElement = null;
    }
    this.currentTrackId = null;
    this.elapsedSeconds = 0;
  }
}

export const syncAudioEngine = new SyncAudioEngine();
