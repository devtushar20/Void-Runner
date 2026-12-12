const NOTE_FREQ = {
  A2: 110.0,
  Bb2: 116.54,
  B2: 123.47,
  C3: 130.81,
  D3: 146.83,
  Eb3: 155.56,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  Ab3: 207.65,
  A3: 220.0,
  Bb3: 233.08,
  B3: 246.94,
  C4: 261.63,
  Db4: 277.18,
  D4: 293.66,
  Eb4: 311.13,
  E4: 329.63,
  F4: 349.23,
  Fs4: 369.99,
  G4: 392.0,
  Ab4: 415.3,
  A4: 440.0,
  Bb4: 466.16,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  Eb5: 622.25,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
  C6: 1046.5,
};

// 64-step multi-phrase retro arcade space theme (138 BPM)
const ARCADE_TRACK = {
  stepMs: 108,
  bass: [
    'A2', null, 'A3', null, 'A2', null, 'E3', 'G3',
    'A2', null, 'A3', null, 'C3', null, 'E3', null,
    'F3', null, 'F3', null, 'G3', null, 'G3', null,
    'E3', null, 'E3', null, 'G3', null, 'E3', null,
    'A2', null, 'A3', null, 'G3', null, 'E3', 'G3',
    'F3', null, 'F3', null, 'D3', null, 'F3', null,
    'G3', null, 'G3', null, 'E3', null, 'B2', null,
    'A2', null, 'C3', 'E3', 'G3', null, 'E3', null,
  ],
  lead: [
    'E5', null, 'C5', null, 'A4', null, 'C5', 'E5',
    'A5', null, 'G5', null, 'E5', null, 'D5', null,
    'C5', null, 'A4', 'C5', 'D5', null, 'G4', 'B4',
    'E5', null, 'D5', null, 'B4', null, 'G4', null,
    'C5', null, 'E5', null, 'G5', null, 'E5', 'D5',
    'C5', null, 'A4', null, 'F4', 'A4', 'C5', null,
    'D5', null, 'B4', null, 'G4', null, 'E5', null,
    'A5', null, 'E5', null, 'C5', null, 'A4', null,
  ],
  drums: [
    'K', 'H', 'S', 'H', 'K', 'H', 'S', 'H',
    'K', 'H', 'S', 'H', 'K', 'K', 'S', 'H',
    'K', 'H', 'S', 'H', 'K', 'H', 'S', 'H',
    'K', 'H', 'S', 'H', 'K', 'S', 'S', 'H',
    'K', 'H', 'S', 'H', 'K', 'H', 'S', 'H',
    'K', 'H', 'S', 'H', 'K', 'K', 'S', 'H',
    'K', 'H', 'S', 'H', 'K', 'H', 'S', 'H',
    'K', 'S', 'S', 'H', 'K', 'K', 'S', 'S',
  ],
};

// 64-step urgent multi-phrase boss battle theme (156 BPM)
const BOSS_TRACK = {
  stepMs: 96,
  bass: [
    'D3', 'D3', 'A3', 'D3', 'D3', 'D3', 'C3', 'D3',
    'Eb3', 'Eb3', 'Bb3', 'Eb3', 'C3', 'C3', 'G3', 'C3',
    'D3', 'D3', 'A3', 'D3', 'F3', 'F3', 'E3', 'D3',
    'A2', 'A2', 'E3', 'A2', 'Bb2', 'C3', 'Db4', 'A3',
    'D3', 'D3', 'A3', 'F3', 'D3', 'D3', 'C3', 'D3',
    'G3', 'G3', 'D4', 'G3', 'F3', 'F3', 'C3', 'F3',
    'Eb3', 'Eb3', 'Bb3', 'Eb3', 'D3', 'D3', 'A3', 'D3',
    'A2', 'A2', 'Db4', 'E3', 'A3', 'G3', 'F3', 'E3',
  ],
  lead: [
    'D5', null, 'F5', 'D5', 'A5', null, 'G5', 'F5',
    'Eb5', null, 'G5', 'Eb5', 'C5', 'D5', 'Eb5', 'C5',
    'D5', null, 'F5', 'A5', 'C6', null, 'A5', 'G5',
    'A5', null, 'G5', 'F5', 'E5', 'D5', 'Db4', 'E5',
    'F5', null, 'D5', 'A4', 'F5', 'G5', 'A5', null,
    'Bb5', null, 'G5', 'D5', 'A5', null, 'F5', 'C5',
    'G5', null, 'Eb5', 'Bb4', 'F5', null, 'D5', 'A4',
    'E5', 'G5', 'A5', null, 'Db4', 'E5', 'A5', null,
  ],
  drums: [
    'K', 'H', 'S', 'K', 'K', 'H', 'S', 'H',
    'K', 'K', 'S', 'H', 'K', 'H', 'S', 'S',
    'K', 'H', 'S', 'K', 'K', 'H', 'S', 'H',
    'K', 'K', 'S', 'K', 'S', 'H', 'S', 'S',
    'K', 'H', 'S', 'K', 'K', 'H', 'S', 'H',
    'K', 'K', 'S', 'H', 'K', 'H', 'S', 'S',
    'K', 'H', 'S', 'K', 'K', 'H', 'S', 'H',
    'K', 'K', 'S', 'S', 'K', 'S', 'S', 'S',
  ],
};

// Gentle retro space lobby/title theme
const MENU_TRACK = {
  stepMs: 145,
  bass: [
    'A2', null, 'E3', null, 'A3', null, 'E3', null,
    'F3', null, 'C4', null, 'G3', null, 'D4', null,
  ],
  lead: [
    'E5', null, null, 'C5', null, 'A4', null, null,
    'C5', null, null, 'A4', 'B4', null, 'G4', null,
  ],
  drums: [
    'K', null, 'H', null, 'S', null, 'H', null,
    'K', null, 'H', null, 'S', null, 'H', 'H',
  ],
};

function clamp01(value, fallback = 1) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.min(1, n));
}

export class AudioSystem {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.noiseBuffer = null;

    this.enabled = true;
    this.muted = false;
    this.masterVolume = 0.85;
    this.musicVolume = 0.65;
    this.sfxVolume = 0.85;

    this.desiredTrack = 'none'; // 'none' | 'arcade' | 'boss'
    this.activeTrack = 'none';
    this.musicPaused = false;
    this.musicTimerId = null;
    this.musicStepIndex = 0;
    this.nextStepTime = 0;

    this.activeSfxVoices = 0;
    this.maxSfxVoices = 20;
    this.cooldowns = new Map();

    // Lightweight diagnostic counters for verification & debugging
    this.eventCounts = {};
  }

  recordEvent(name) {
    this.eventCounts[name] = (this.eventCounts[name] || 0) + 1;
  }

  setEnabled(enabled) {
    this.setMuted(!enabled);
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    this.enabled = !this.muted;
    this.applyVolumes();
    if (this.muted) {
      this.stopSequencerOnly();
    } else if (this.desiredTrack !== 'none' && !this.musicPaused) {
      this.ensureSequencerRunning();
    }
  }

  applySettings(settings = {}) {
    if (typeof settings.muted === 'boolean') {
      this.muted = settings.muted;
      this.enabled = !this.muted;
    } else if (typeof settings.soundEnabled === 'boolean') {
      this.muted = !settings.soundEnabled;
      this.enabled = settings.soundEnabled;
    }
    if (settings.masterVolume !== undefined) {
      this.masterVolume = clamp01(settings.masterVolume, this.masterVolume);
    }
    if (settings.musicVolume !== undefined) {
      this.musicVolume = clamp01(settings.musicVolume, this.musicVolume);
    }
    if (settings.sfxVolume !== undefined) {
      this.sfxVolume = clamp01(settings.sfxVolume, this.sfxVolume);
    }

    this.applyVolumes();
    if (this.muted) {
      this.stopSequencerOnly();
    } else if (this.desiredTrack !== 'none' && !this.musicPaused) {
      this.ensureSequencerRunning();
    }
  }

  applyVolumes() {
    if (!this.ctx || !this.masterGain || !this.musicGain || !this.sfxGain) return;
    try {
      const now = this.ctx.currentTime;
      const effMaster = this.muted ? 0 : this.masterVolume;
      this.masterGain.gain.setTargetAtTime(effMaster, now, 0.015);
      this.musicGain.gain.setTargetAtTime(this.musicVolume, now, 0.015);
      this.sfxGain.gain.setTargetAtTime(this.sfxVolume, now, 0.015);
    } catch {
      // Ignore Web Audio state errors gracefully
    }
  }

  ensureContext() {
    if (this.ctx) return this.ctx;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      this.musicGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.noiseBuffer = this.createNoiseBuffer(this.ctx);
      this.applyVolumes();
      return this.ctx;
    } catch {
      this.ctx = null;
      return null;
    }
  }

  createNoiseBuffer(ctx) {
    try {
      const length = Math.max(1, Math.floor(ctx.sampleRate * 1.0));
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      return buffer;
    } catch {
      return null;
    }
  }

  unlock() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.applyVolumes();
    if (ctx.state === 'suspended') {
      ctx
        .resume()
        .then(() => {
          if (!this.muted && this.desiredTrack !== 'none' && !this.musicPaused) {
            this.ensureSequencerRunning();
          }
        })
        .catch(() => {});
    } else if (ctx.state === 'running') {
      if (!this.muted && this.desiredTrack !== 'none' && !this.musicPaused) {
        this.ensureSequencerRunning();
      }
    }
  }

  isAudioReady() {
    if (this.muted || !this.enabled || this.masterVolume <= 0.001) return false;
    return Boolean(this.ctx && this.ctx.state === 'running');
  }

  canPlaySfx(key, cooldownMs = 0) {
    if (!this.isAudioReady() || this.sfxVolume <= 0.001) return false;
    if (this.activeSfxVoices >= this.maxSfxVoices) return false;
    if (cooldownMs > 0) {
      const nowMs = performance.now();
      const prev = this.cooldowns.get(key) || 0;
      if (nowMs - prev < cooldownMs) return false;
      this.cooldowns.set(key, nowMs);
    }
    return true;
  }

  scheduleOsc({
    freqStart,
    freqEnd,
    duration = 0.08,
    type = 'square',
    gain = 0.08,
    delay = 0,
    bus = 'sfx',
  }) {
    const ctx = this.ctx;
    const dest = bus === 'music' ? this.musicGain : this.sfxGain;
    if (!ctx || ctx.state !== 'running' || !dest) return;
    if (bus === 'sfx' && this.activeSfxVoices >= this.maxSfxVoices) return;

    try {
      const t0 = Math.max(ctx.currentTime, ctx.currentTime + delay);
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      const safeStart = Math.max(24, Number(freqStart) || 220);
      const safeEnd = Math.max(24, Number(freqEnd || safeStart));

      osc.type = type;
      osc.frequency.setValueAtTime(safeStart, t0);
      if (safeEnd !== safeStart) {
        osc.frequency.exponentialRampToValueAtTime(safeEnd, t0 + Math.max(0.015, duration));
      }

      const safeGain = Math.max(0.0005, gain);
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(safeGain, t0 + 0.005);
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + Math.max(0.02, duration));

      osc.connect(env);
      env.connect(dest);

      if (bus === 'sfx') {
        this.activeSfxVoices += 1;
        osc.onended = () => {
          this.activeSfxVoices = Math.max(0, this.activeSfxVoices - 1);
          try {
            osc.disconnect();
            env.disconnect();
          } catch {}
        };
      } else {
        osc.onended = () => {
          try {
            osc.disconnect();
            env.disconnect();
          } catch {}
        };
      }

      osc.start(t0);
      osc.stop(t0 + Math.max(0.025, duration) + 0.01);
    } catch {
      // Never break gameplay on audio scheduling error
    }
  }

  scheduleNoise({
    duration = 0.14,
    gain = 0.09,
    filterType = 'lowpass',
    freqStart = 1200,
    freqEnd = 240,
    delay = 0,
    bus = 'sfx',
  }) {
    const ctx = this.ctx;
    const dest = bus === 'music' ? this.musicGain : this.sfxGain;
    if (!ctx || ctx.state !== 'running' || !dest || !this.noiseBuffer) return;
    if (bus === 'sfx' && this.activeSfxVoices >= this.maxSfxVoices) return;

    try {
      const t0 = Math.max(ctx.currentTime, ctx.currentTime + delay);
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(Math.max(40, freqStart), t0);
      if (freqEnd && freqEnd !== freqStart) {
        filter.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t0 + duration);
      }

      const env = ctx.createGain();
      env.gain.setValueAtTime(Math.max(0.0005, gain), t0);
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + Math.max(0.02, duration));

      src.connect(filter);
      filter.connect(env);
      env.connect(dest);

      if (bus === 'sfx') {
        this.activeSfxVoices += 1;
        src.onended = () => {
          this.activeSfxVoices = Math.max(0, this.activeSfxVoices - 1);
          try {
            src.disconnect();
            filter.disconnect();
            env.disconnect();
          } catch {}
        };
      } else {
        src.onended = () => {
          try {
            src.disconnect();
            filter.disconnect();
            env.disconnect();
          } catch {}
        };
      }

      src.start(t0);
      src.stop(t0 + Math.max(0.025, duration) + 0.01);
    } catch {
      // Guard noise scheduling errors
    }
  }

  // ==================== BACKGROUND MUSIC ====================
  playMusic(trackName = 'arcade') {
    const nextTrack =
      trackName === 'boss' ? 'boss' : trackName === 'arcade' ? 'arcade' : trackName === 'menu' ? 'menu' : 'none';
    if (nextTrack === 'none') {
      this.stopMusic();
      return;
    }

    const trackChanged = this.desiredTrack !== nextTrack;
    this.desiredTrack = nextTrack;
    this.musicPaused = false;

    if (trackChanged) {
      this.musicStepIndex = 0;
      this.stopSequencerOnly();
    }

    this.unlock();
    this.ensureSequencerRunning();
  }

  pauseMusic() {
    this.musicPaused = true;
    this.stopSequencerOnly();
  }

  resumeMusic() {
    this.musicPaused = false;
    this.unlock();
    if (!this.muted && this.desiredTrack !== 'none') {
      this.ensureSequencerRunning();
    }
  }

  stopMusic() {
    this.desiredTrack = 'none';
    this.activeTrack = 'none';
    this.musicPaused = false;
    this.musicStepIndex = 0;
    this.stopSequencerOnly();
  }

  stopSequencerOnly() {
    if (this.musicTimerId !== null) {
      clearInterval(this.musicTimerId);
      this.musicTimerId = null;
    }
    this.activeTrack = 'none';
  }

  ensureSequencerRunning() {
    if (this.muted || !this.enabled || this.musicPaused || this.desiredTrack === 'none') return;
    if (!this.ctx || this.ctx.state !== 'running') return;
    if (this.musicTimerId !== null && this.activeTrack === this.desiredTrack) return;

    this.stopSequencerOnly();
    this.activeTrack = this.desiredTrack;
    this.nextStepTime = this.ctx.currentTime + 0.03;
    this.scheduleMusicLookahead();
    this.musicTimerId = setInterval(() => this.scheduleMusicLookahead(), 25);
  }

  scheduleMusicLookahead() {
    if (
      this.muted ||
      !this.enabled ||
      this.musicPaused ||
      this.activeTrack === 'none' ||
      !this.ctx ||
      this.ctx.state !== 'running'
    ) {
      return;
    }
    if (this.masterVolume <= 0.001 || this.musicVolume <= 0.001) return;

    const track =
      this.activeTrack === 'boss' ? BOSS_TRACK : this.activeTrack === 'menu' ? MENU_TRACK : ARCADE_TRACK;
    const stepSec = track.stepMs / 1000;
    const lookaheadEnd = this.ctx.currentTime + 0.11;

    if (this.nextStepTime < this.ctx.currentTime - 0.15) {
      this.nextStepTime = this.ctx.currentTime + 0.02;
    }

    while (this.nextStepTime < lookaheadEnd) {
      const idx = this.musicStepIndex % track.bass.length;
      const delay = Math.max(0, this.nextStepTime - this.ctx.currentTime);
      this.triggerMusicStep(track, idx, delay, stepSec);
      this.nextStepTime += stepSec;
      this.musicStepIndex = (idx + 1) % track.bass.length;
      this.recordEvent('musicStep');
    }
  }

  triggerMusicStep(track, idx, delay, stepSec) {
    const bassNote = track.bass[idx];
    if (bassNote && NOTE_FREQ[bassNote]) {
      this.scheduleOsc({
        freqStart: NOTE_FREQ[bassNote],
        freqEnd: NOTE_FREQ[bassNote],
        duration: stepSec * 0.78,
        type: 'triangle',
        gain: 0.11,
        delay,
        bus: 'music',
      });
    }

    const leadNote = track.lead[idx];
    if (leadNote && NOTE_FREQ[leadNote]) {
      this.scheduleOsc({
        freqStart: NOTE_FREQ[leadNote],
        freqEnd: NOTE_FREQ[leadNote],
        duration: stepSec * 0.72,
        type: 'square',
        gain: 0.042,
        delay,
        bus: 'music',
      });
    }

    const drum = track.drums[idx];
    if (drum === 'K') {
      this.scheduleOsc({
        freqStart: 125,
        freqEnd: 42,
        duration: 0.065,
        type: 'sine',
        gain: 0.1,
        delay,
        bus: 'music',
      });
    } else if (drum === 'S') {
      this.scheduleNoise({
        duration: 0.065,
        gain: 0.055,
        filterType: 'bandpass',
        freqStart: 1800,
        freqEnd: 900,
        delay,
        bus: 'music',
      });
    } else if (drum === 'H') {
      this.scheduleNoise({
        duration: 0.028,
        gain: 0.022,
        filterType: 'highpass',
        freqStart: 4800,
        freqEnd: 5600,
        delay,
        bus: 'music',
      });
    }
  }

  // ==================== PLAYER & COMBAT SFX ====================
  playShoot() {
    this.recordEvent('shoot');
    if (!this.canPlaySfx('shoot', 32)) return;
    this.scheduleOsc({ freqStart: 860, freqEnd: 260, duration: 0.065, type: 'triangle', gain: 0.065 });
    this.scheduleOsc({ freqStart: 1240, freqEnd: 520, duration: 0.035, type: 'square', gain: 0.025 });
  }

  playEnemyShoot(enemyType = 'SCOUT_DRONE') {
    this.recordEvent('enemyShoot');
    if (!this.canPlaySfx('enemyShoot', 75)) return;
    const isCruiser = enemyType === 'VOID_CRUISER';
    this.scheduleOsc({
      freqStart: isCruiser ? 330 : 480,
      freqEnd: isCruiser ? 110 : 170,
      duration: isCruiser ? 0.11 : 0.08,
      type: 'sawtooth',
      gain: isCruiser ? 0.05 : 0.038,
    });
  }

  playHit() {
    this.recordEvent('hit');
    if (!this.canPlaySfx('hit', 42)) return;
    this.scheduleOsc({ freqStart: 240, freqEnd: 105, duration: 0.055, type: 'sawtooth', gain: 0.055 });
  }

  playEnemyDestroyed(enemyType = 'SCOUT_DRONE') {
    this.recordEvent('enemyDestroy');
    if (!this.canPlaySfx('explosion', 55)) return;
    const isCruiser = enemyType === 'VOID_CRUISER';
    const isShooter = enemyType === 'SHOOTER_DRONE';
    const dur = isCruiser ? 0.28 : isShooter ? 0.2 : 0.15;
    this.scheduleNoise({
      duration: dur,
      gain: isCruiser ? 0.13 : 0.095,
      filterType: 'lowpass',
      freqStart: isCruiser ? 1600 : 2100,
      freqEnd: 160,
    });
    this.scheduleOsc({
      freqStart: isCruiser ? 170 : 260,
      freqEnd: 42,
      duration: dur * 0.9,
      type: 'sawtooth',
      gain: isCruiser ? 0.11 : 0.075,
    });
  }

  playAsteroidDestroyed(large = false) {
    this.recordEvent('asteroidDestroy');
    if (!this.canPlaySfx('explosion', 55)) return;
    const dur = large ? 0.24 : 0.15;
    this.scheduleNoise({
      duration: dur,
      gain: large ? 0.11 : 0.08,
      filterType: 'bandpass',
      freqStart: large ? 620 : 880,
      freqEnd: 120,
    });
    this.scheduleOsc({
      freqStart: large ? 105 : 145,
      freqEnd: 34,
      duration: dur * 0.85,
      type: 'triangle',
      gain: large ? 0.1 : 0.07,
    });
  }

  playExplosion(large = false) {
    this.recordEvent('explosion');
    if (!this.canPlaySfx('explosion', 50)) return;
    this.scheduleNoise({
      duration: large ? 0.26 : 0.16,
      gain: large ? 0.12 : 0.085,
      filterType: 'lowpass',
      freqStart: 1800,
      freqEnd: 180,
    });
    this.scheduleOsc({
      freqStart: large ? 140 : 190,
      freqEnd: 36,
      duration: large ? 0.26 : 0.16,
      type: 'sawtooth',
      gain: large ? 0.1 : 0.075,
    });
  }

  playPlayerDamage(shieldAbsorbed = false) {
    this.recordEvent('damage');
    if (!this.canPlaySfx('playerDamage', 90)) return;
    if (shieldAbsorbed) {
      this.scheduleOsc({ freqStart: 540, freqEnd: 190, duration: 0.11, type: 'triangle', gain: 0.085 });
      this.scheduleOsc({ freqStart: 880, freqEnd: 340, duration: 0.08, type: 'sine', gain: 0.06 });
    } else {
      this.scheduleNoise({
        duration: 0.16,
        gain: 0.11,
        filterType: 'lowpass',
        freqStart: 1200,
        freqEnd: 220,
      });
      this.scheduleOsc({ freqStart: 185, freqEnd: 52, duration: 0.18, type: 'square', gain: 0.095 });
    }
  }

  playPlayerDeath() {
    this.recordEvent('playerDeath');
    if (!this.canPlaySfx('playerDeath', 150)) return;
    this.scheduleNoise({
      duration: 0.45,
      gain: 0.16,
      filterType: 'lowpass',
      freqStart: 2200,
      freqEnd: 90,
    });
    this.scheduleOsc({ freqStart: 320, freqEnd: 38, duration: 0.42, type: 'sawtooth', gain: 0.13 });
    this.scheduleOsc({ freqStart: 210, freqEnd: 32, duration: 0.45, type: 'square', gain: 0.09, delay: 0.05 });
  }

  playGameOver() {
    this.recordEvent('gameOver');
    if (!this.canPlaySfx('gameOver', 200)) return;
    const notes = [
      { f: 392.0, d: 0.16, t: 0.32 },
      { f: 349.23, d: 0.16, t: 0.5 },
      { f: 329.63, d: 0.18, t: 0.68 },
      { f: 261.63, d: 0.42, t: 0.88 },
    ];
    notes.forEach((n) => {
      this.scheduleOsc({
        freqStart: n.f,
        freqEnd: n.f * 0.94,
        duration: n.d,
        type: 'square',
        gain: 0.085,
        delay: n.t,
      });
    });
  }

  // ==================== PICKUPS & POWER-UPS ====================
  playCrystal() {
    this.recordEvent('crystal');
    if (!this.canPlaySfx('crystal', 30)) return;
    this.scheduleOsc({ freqStart: 680, freqEnd: 1220, duration: 0.075, type: 'sine', gain: 0.065 });
  }

  playCoin() {
    this.recordEvent('coin');
    if (!this.canPlaySfx('coin', 35)) return;
    this.scheduleOsc({ freqStart: 987.77, freqEnd: 987.77, duration: 0.055, type: 'square', gain: 0.06 });
    this.scheduleOsc({
      freqStart: 1318.51,
      freqEnd: 1318.51,
      duration: 0.1,
      type: 'square',
      gain: 0.065,
      delay: 0.055,
    });
  }

  playHealthPickup() {
    this.recordEvent('health');
    if (!this.canPlaySfx('pickup', 40)) return;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      this.scheduleOsc({
        freqStart: freq,
        freqEnd: freq * 1.03,
        duration: 0.1,
        type: 'triangle',
        gain: 0.085,
        delay: idx * 0.055,
      });
    });
  }

  playShieldPickup() {
    this.recordEvent('shield');
    if (!this.canPlaySfx('pickup', 40)) return;
    this.scheduleOsc({ freqStart: 360, freqEnd: 740, duration: 0.16, type: 'sine', gain: 0.08 });
    this.scheduleOsc({ freqStart: 540, freqEnd: 1080, duration: 0.18, type: 'triangle', gain: 0.06, delay: 0.04 });
  }

  playRapidFire() {
    this.recordEvent('rapidFire');
    if (!this.canPlaySfx('pickup', 40)) return;
    [520, 740, 980, 1180].forEach((freq, idx) => {
      this.scheduleOsc({
        freqStart: freq,
        freqEnd: freq * 1.12,
        duration: 0.06,
        type: 'square',
        gain: 0.065,
        delay: idx * 0.04,
      });
    });
  }

  playDamageBoost() {
    this.recordEvent('damageBoost');
    if (!this.canPlaySfx('pickup', 40)) return;
    this.scheduleOsc({ freqStart: 220, freqEnd: 440, duration: 0.18, type: 'sawtooth', gain: 0.085 });
    this.scheduleOsc({ freqStart: 329.63, freqEnd: 659.25, duration: 0.18, type: 'square', gain: 0.065, delay: 0.04 });
  }

  playMagnet() {
    this.recordEvent('magnet');
    if (!this.canPlaySfx('pickup', 40)) return;
    [440, 660, 520, 880].forEach((freq, idx) => {
      this.scheduleOsc({
        freqStart: freq,
        freqEnd: freq * 1.06,
        duration: 0.075,
        type: 'triangle',
        gain: 0.075,
        delay: idx * 0.045,
      });
    });
  }

  playPowerup() {
    this.recordEvent('powerup');
    if (!this.canPlaySfx('pickup', 40)) return;
    this.scheduleOsc({ freqStart: 440, freqEnd: 880, duration: 0.14, type: 'triangle', gain: 0.075 });
  }

  playBoost() {
    this.recordEvent('boost');
    if (!this.canPlaySfx('boost', 90)) return;
    this.scheduleOsc({ freqStart: 250, freqEnd: 590, duration: 0.12, type: 'sine', gain: 0.07 });
    this.scheduleNoise({
      duration: 0.1,
      gain: 0.045,
      filterType: 'bandpass',
      freqStart: 1400,
      freqEnd: 600,
    });
  }

  playLevelUp() {
    this.recordEvent('levelUp');
    if (!this.canPlaySfx('levelUp', 60)) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      this.scheduleOsc({
        freqStart: freq,
        freqEnd: freq * 1.04,
        duration: 0.12,
        type: 'triangle',
        gain: 0.08,
        delay: idx * 0.055,
      });
    });
  }

  // ==================== PAUSE / RESUME & BOSS AUDIO ====================
  playPause() {
    this.recordEvent('pause');
    if (!this.canPlaySfx('pauseResume', 40)) return;
    this.scheduleOsc({ freqStart: 660, freqEnd: 660, duration: 0.055, type: 'square', gain: 0.065 });
    this.scheduleOsc({ freqStart: 440, freqEnd: 440, duration: 0.09, type: 'square', gain: 0.065, delay: 0.055 });
  }

  playResume() {
    this.recordEvent('resume');
    if (!this.canPlaySfx('pauseResume', 40)) return;
    this.scheduleOsc({ freqStart: 440, freqEnd: 440, duration: 0.055, type: 'square', gain: 0.065 });
    this.scheduleOsc({ freqStart: 660, freqEnd: 660, duration: 0.09, type: 'square', gain: 0.065, delay: 0.055 });
  }

  playBossWarning(bossNumber = 1) {
    this.recordEvent('bossWarning');
    if (!this.canPlaySfx('warning', 250)) return;
    const baseHi = bossNumber % 3 === 0 ? 640 : bossNumber % 3 === 2 ? 590 : 540;
    const baseLo = Math.round(baseHi * 0.55);
    [0, 0.22, 0.44].forEach((delay) => {
      this.scheduleOsc({ freqStart: baseHi, freqEnd: baseLo, duration: 0.16, type: 'square', gain: 0.08, delay });
      this.scheduleOsc({
        freqStart: baseHi * 1.25,
        freqEnd: baseLo * 1.15,
        duration: 0.16,
        type: 'sawtooth',
        gain: 0.045,
        delay,
      });
    });
  }

  playWarning() {
    this.playBossWarning(1);
  }

  playBossEntrance(bossNumber = 1) {
    this.recordEvent('bossEntrance');
    if (!this.canPlaySfx('bossEntrance', 200)) return;
    const tier = ((Math.max(1, bossNumber) - 1) % 3) + 1;
    if (tier === 1) {
      // Crimson Dreadnought: heavy low horn + rumble
      this.scheduleOsc({ freqStart: 130.81, freqEnd: 98.0, duration: 0.42, type: 'sawtooth', gain: 0.11 });
      this.scheduleOsc({ freqStart: 196.0, freqEnd: 146.83, duration: 0.4, type: 'square', gain: 0.075, delay: 0.08 });
      this.scheduleNoise({ duration: 0.35, gain: 0.075, filterType: 'lowpass', freqStart: 480, freqEnd: 120 });
    } else if (tier === 2) {
      // Obsidian Valkyrie: sleek fast alien arpeggio
      [330, 440, 587.33, 880].forEach((f, idx) => {
        this.scheduleOsc({
          freqStart: f,
          freqEnd: f * 0.92,
          duration: 0.11,
          type: 'square',
          gain: 0.08,
          delay: idx * 0.075,
        });
      });
    } else {
      // Omega Titan: deep sub drop + colossal brass triad
      this.scheduleOsc({ freqStart: 92.5, freqEnd: 46.25, duration: 0.55, type: 'sawtooth', gain: 0.12 });
      [220, 277.18, 329.63].forEach((f) => {
        this.scheduleOsc({ freqStart: f, freqEnd: f * 0.85, duration: 0.48, type: 'square', gain: 0.055, delay: 0.08 });
      });
    }
  }

  playBossAttack(bossNumber = 1, pattern = 'TARGETED') {
    this.recordEvent('bossAttack');
    if (!this.canPlaySfx('bossAttack', 65)) return;
    const tier = ((Math.max(1, bossNumber) - 1) % 3) + 1;
    const isSpecial = pattern === 'SPECIAL';
    const isSpread = pattern === 'SPREAD';

    if (tier === 1) {
      this.scheduleOsc({
        freqStart: isSpecial ? 320 : isSpread ? 280 : 390,
        freqEnd: 95,
        duration: isSpecial ? 0.22 : 0.13,
        type: 'sawtooth',
        gain: isSpecial ? 0.095 : 0.07,
      });
    } else if (tier === 2) {
      this.scheduleOsc({
        freqStart: isSpecial ? 780 : isSpread ? 620 : 690,
        freqEnd: 210,
        duration: isSpecial ? 0.18 : 0.1,
        type: 'square',
        gain: isSpecial ? 0.08 : 0.06,
      });
    } else {
      this.scheduleOsc({
        freqStart: isSpecial ? 210 : 260,
        freqEnd: 62,
        duration: isSpecial ? 0.26 : 0.15,
        type: 'sawtooth',
        gain: isSpecial ? 0.1 : 0.075,
      });
      if (isSpecial) {
        this.scheduleOsc({ freqStart: 520, freqEnd: 160, duration: 0.22, type: 'square', gain: 0.055, delay: 0.03 });
      }
    }
  }

  playBossDefeat(bossNumber = 1) {
    this.recordEvent('bossDefeat');
    if (!this.canPlaySfx('bossDefeat', 180)) return;
    const tier = ((Math.max(1, bossNumber) - 1) % 3) + 1;
    this.scheduleNoise({ duration: 0.45, gain: 0.14, filterType: 'lowpass', freqStart: 2000, freqEnd: 110 });
    const fanfare =
      tier === 1
        ? [392.0, 523.25, 659.25, 783.99, 1046.5]
        : tier === 2
          ? [440.0, 587.33, 698.46, 880.0, 1174.66]
          : [349.23, 440.0, 523.25, 698.46, 1046.5];
    fanfare.forEach((freq, idx) => {
      this.scheduleOsc({
        freqStart: freq,
        freqEnd: freq * 1.03,
        duration: idx === fanfare.length - 1 ? 0.26 : 0.14,
        type: 'square',
        gain: 0.085,
        delay: 0.08 + idx * 0.08,
      });
    });
  }

  playUiClick() {
    this.recordEvent('uiClick');
    if (!this.canPlaySfx('uiClick', 35)) return;
    this.scheduleOsc({ freqStart: 740, freqEnd: 980, duration: 0.045, type: 'square', gain: 0.045 });
  }

  playMissionComplete() {
    this.recordEvent('missionComplete');
    if (!this.canPlaySfx('mission', 120)) return;
    [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((freq, idx) => {
      this.scheduleOsc({
        freqStart: freq,
        freqEnd: freq * 1.03,
        duration: idx === 4 ? 0.22 : 0.09,
        type: 'square',
        gain: 0.07,
        delay: idx * 0.055,
      });
    });
  }

  getStatus() {
    return {
      state: this.ctx ? this.ctx.state : 'uninitialized',
      enabled: this.enabled,
      muted: this.muted,
      masterVolume: this.masterVolume,
      musicVolume: this.musicVolume,
      sfxVolume: this.sfxVolume,
      desiredTrack: this.desiredTrack,
      activeTrack: this.activeTrack,
      musicPlaying: this.musicTimerId !== null,
      musicPaused: this.musicPaused,
      activeSfxVoices: this.activeSfxVoices,
      eventCounts: { ...this.eventCounts },
    };
  }

  destroy() {
    this.stopMusic();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.noiseBuffer = null;
  }
}
