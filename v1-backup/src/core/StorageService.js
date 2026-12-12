const STORAGE_KEY = 'void_runner_space_survival_v1';

const DEFAULT_DATA = {
  highScore: 0,
  bestTime: 0,
  bestWave: 1,
  spaceCoins: 0,
  selectedShip: 'SHARKFIN',
  difficulty: 'MEDIUM',
  nextRun: { extraHp: 0, extraShield: 0 },
  settings: {
    soundEnabled: true,
    muted: false,
    masterVolume: 0.85,
    musicVolume: 0.65,
    sfxVolume: 0.85,
    screenShake: true,
    touchMode: 'auto', // 'auto' | 'on' | 'off'
  },
};

export class StorageService {
  constructor() {
    this.memoryFallback = structuredClone(DEFAULT_DATA);
  }

  load() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_DATA);
      const parsed = JSON.parse(raw);
      return {
        highScore: Number.isFinite(parsed.highScore) ? Math.max(0, Math.floor(parsed.highScore)) : 0,
        bestTime: Number.isFinite(parsed.bestTime) ? Math.max(0, parsed.bestTime) : 0,
        bestWave: Number.isFinite(parsed.bestWave) ? Math.max(1, Math.floor(parsed.bestWave)) : 1,
        spaceCoins: Number.isFinite(parsed.spaceCoins) ? Math.max(0, Math.floor(parsed.spaceCoins)) : 0,
        selectedShip: ['SHARKFIN', 'NOVAWING', 'IRONCOMET'].includes(parsed.selectedShip)
          ? parsed.selectedShip
          : 'SHARKFIN',
        difficulty: ['EASY', 'MEDIUM', 'HARD'].includes(parsed.difficulty)
          ? parsed.difficulty
          : 'MEDIUM',
        nextRun: {
          extraHp: Number.isFinite(parsed.nextRun?.extraHp) ? Math.max(0, parsed.nextRun.extraHp) : 0,
          extraShield: Number.isFinite(parsed.nextRun?.extraShield) ? Math.max(0, parsed.nextRun.extraShield) : 0,
        },
        settings: (() => {
          const soundEnabled =
            typeof parsed.settings?.soundEnabled === 'boolean'
              ? parsed.settings.soundEnabled
              : DEFAULT_DATA.settings.soundEnabled;
          const muted =
            typeof parsed.settings?.muted === 'boolean' ? parsed.settings.muted : !soundEnabled;
          const clampVol = (v, fb) =>
            Number.isFinite(Number(v)) ? Math.max(0, Math.min(1, Number(v))) : fb;
          return {
            soundEnabled: !muted,
            muted,
            masterVolume: clampVol(parsed.settings?.masterVolume, DEFAULT_DATA.settings.masterVolume),
            musicVolume: clampVol(parsed.settings?.musicVolume, DEFAULT_DATA.settings.musicVolume),
            sfxVolume: clampVol(parsed.settings?.sfxVolume, DEFAULT_DATA.settings.sfxVolume),
            screenShake:
              typeof parsed.settings?.screenShake === 'boolean'
                ? parsed.settings.screenShake
                : DEFAULT_DATA.settings.screenShake,
            touchMode: ['auto', 'on', 'off'].includes(parsed.settings?.touchMode)
              ? parsed.settings.touchMode
              : DEFAULT_DATA.settings.touchMode,
          };
        })(),
      };
    } catch {
      return structuredClone(this.memoryFallback);
    }
  }

  save(data) {
    this.memoryFallback = structuredClone(data);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Storage unavailable (e.g., restricted sandbox); keep in-memory fallback.
    }
  }

  updateRecords({ score, survivalTime, wave }) {
    const data = this.load();
    const isNewHighScore = score > data.highScore;
    if (isNewHighScore) data.highScore = Math.floor(score);
    if (survivalTime > data.bestTime) data.bestTime = Math.floor(survivalTime);
    if (wave > data.bestWave) data.bestWave = Math.floor(wave);
    const earned = Math.max(1, Math.floor(score / 22) + Math.floor(wave * 6));
    data.spaceCoins = (data.spaceCoins || 0) + earned;
    this.save(data);
    return { data, isNewHighScore, coinsEarned: earned };
  }

  spendCoins(cost, nextRunPatch) {
    const data = this.load();
    if ((data.spaceCoins || 0) < cost) return { ok: false, data };
    data.spaceCoins -= cost;
    data.nextRun = { ...data.nextRun, ...nextRunPatch };
    this.save(data);
    return { ok: true, data };
  }

  addCoins(amount) {
    const data = this.load();
    const delta = Math.max(0, Math.floor(amount));
    data.spaceCoins = (data.spaceCoins || 0) + delta;
    this.save(data);
    return data;
  }

  consumeNextRunBuffs() {
    const data = this.load();
    const buffs = { extraHp: data.nextRun?.extraHp || 0, extraShield: data.nextRun?.extraShield || 0 };
    data.nextRun = { extraHp: 0, extraShield: 0 };
    this.save(data);
    return { data, buffs };
  }

  updateSettings(partialSettings) {
    const data = this.load();
    const next = { ...data.settings, ...partialSettings };
    if (typeof partialSettings.muted === 'boolean') {
      next.soundEnabled = !partialSettings.muted;
    } else if (typeof partialSettings.soundEnabled === 'boolean') {
      next.muted = !partialSettings.soundEnabled;
    }
    data.settings = next;
    this.save(data);
    return data;
  }

  updateLobbySelection({ selectedShip, difficulty }) {
    const data = this.load();
    if (selectedShip) data.selectedShip = selectedShip;
    if (difficulty) data.difficulty = difficulty;
    this.save(data);
    return data;
  }

  resetRecords() {
    const data = this.load();
    data.highScore = 0;
    data.bestTime = 0;
    data.bestWave = 1;
    this.save(data);
    return data;
  }
}
