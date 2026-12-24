// Neural Japanese MP3 Audio Player + Web Audio API Pentatonic SFX Engine

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = localStorage.getItem('kanji_quest_muted') === '1';
    this.jaVoice = null;
    this.manifest = {};
    this.currentAudio = null;
    this.audioCache = new Map();
    this._manifestReady = this._loadManifest();
    this._initVoices();
    this._unlockAudioOnGesture();
  }

  async _loadManifest() {
    try {
      const res = await fetch('assets/audio/manifest.json?v=1');
      if (res.ok) {
        this.manifest = await res.json();
      }
    } catch {
      this.manifest = {};
    }
  }

  _unlockAudioOnGesture() {
    const unlock = () => {
      this._ensureCtx();
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
  }

  _initVoices() {
    if (!('speechSynthesis' in window)) return;
    const pickVoice = () => {
      const voices = window.speechSynthesis.getVoices();
      this.jaVoice =
        voices.find((v) => v.lang === 'ja-JP' && /google|kyoko|haruka|nanami|otoya/i.test(v.name)) ||
        voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('ja')) ||
        null;
    };
    pickVoice();
    window.speechSynthesis.onvoiceschanged = pickVoice;
  }

  _ensureCtx() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(val) {
    this.muted = !!val;
    localStorage.setItem('kanji_quest_muted', this.muted ? '1' : '0');
  }

  toggleMute() {
    this.setMuted(!this.muted);
    if (!this.muted) this.playTap();
    return this.muted;
  }

  // Japanese pentatonic (Yo scale) pluck
  _pluck(freq, delay = 0, duration = 0.35, gainPeak = 0.14, type = 'triangle') {
    if (this.muted) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playTap() {
    this._pluck(587.33, 0, 0.09, 0.08, 'sine');
  }

  playFlip() {
    this._pluck(440, 0, 0.12, 0.08, 'triangle');
    this._pluck(659.25, 0.04, 0.14, 0.07, 'triangle');
  }

  playCorrect(combo = 1) {
    const boost = Math.min(combo - 1, 6) * 28;
    this._pluck(523.25 + boost, 0, 0.25, 0.13, 'triangle');
    this._pluck(659.25 + boost, 0.06, 0.28, 0.13, 'triangle');
    this._pluck(783.99 + boost, 0.12, 0.38, 0.14, 'sine');
  }

  playWrong() {
    this._pluck(220, 0, 0.18, 0.12, 'sawtooth');
    this._pluck(185, 0.09, 0.25, 0.1, 'triangle');
  }

  playStamp() {
    this._pluck(110, 0, 0.26, 0.24, 'sine');
    this._pluck(880, 0.05, 0.3, 0.1, 'triangle');
    this._pluck(1174.66, 0.11, 0.38, 0.1, 'sine');
  }

  playFanfare() {
    const notes = [523.25, 587.33, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => this._pluck(n, i * 0.08, 0.5, 0.12, 'triangle'));
  }

  async speakJa(text, rate = 0.92) {
    if (!text) return;
    await this._manifestReady;
    const key = text.trim();
    const url =
      this.manifest[key] ||
      this.manifest[key.replace(/-/g, '')] ||
      this.manifest[key.split('/')[0]?.trim()];

    if (url) {
      try {
        if (this.currentAudio) {
          this.currentAudio.pause();
          this.currentAudio.currentTime = 0;
        }
        let audio = this.audioCache.get(url);
        if (!audio) {
          audio = new Audio(url);
          audio.preload = 'auto';
          this.audioCache.set(url, audio);
        }
        audio.currentTime = 0;
        this.currentAudio = audio;
        await audio.play();
        return;
      } catch {
        // Fallback below if playback was interrupted
      }
    }

    // Fallback to browser SpeechSynthesis only if MP3 is missing
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(key.replace(/-/g, ''));
        utter.lang = 'ja-JP';
        if (this.jaVoice) utter.voice = this.jaVoice;
        utter.rate = rate;
        utter.pitch = 1.05;
        window.speechSynthesis.speak(utter);
      } catch {
        // No browser TTS available
      }
    }
  }
}

export const sound = new SoundEngine();
