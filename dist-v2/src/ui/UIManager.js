import {
  GAME_STATE,
  SHIPS,
  TECH_TREE,
  EQUIPMENT_MODULES,
  MISSIONS_LIST,
} from '../config/constants.js?v=20261210-r5';
import { InputManager } from '../core/InputManager.js';
import { MetaProgression } from '../systems/MetaProgression.js';

export function formatTime(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export class UIManager {
  constructor() {
    this.hud = document.getElementById('hud');
    this.touchControls = document.getElementById('touch-controls');

    this.screens = {
      title: document.getElementById('screen-title'),
      menu: document.getElementById('screen-menu'),
      controls: document.getElementById('screen-controls'),
      settings: document.getElementById('screen-settings'),
      shop: document.getElementById('screen-shop'),
      upgrade: document.getElementById('screen-upgrade'),
      pause: document.getElementById('screen-pause'),
      gameover: document.getElementById('screen-gameover'),
    };
    this.activeOverlay = 'title';

    // HUD elements
    this.hpFill = document.getElementById('hud-hp-fill');
    this.hpText = document.getElementById('hud-hp-text');
    this.shieldFill = document.getElementById('hud-shield-fill');
    this.shieldText = document.getElementById('hud-shield-text');
    this.xpFill = document.getElementById('hud-xp-fill');
    this.xpText = document.getElementById('hud-xp-text');
    this.levelText = document.getElementById('hud-level');
    this.scoreText = document.getElementById('hud-score');
    this.waveText = document.getElementById('hud-wave');
    this.timerText = document.getElementById('hud-timer');
    this.highscoreText = document.getElementById('hud-highscore');
    this.weaponLvlText = document.getElementById('hud-weapon-lvl');
    this.speedLvlText = document.getElementById('hud-speed-lvl');
    this.boostFill = document.getElementById('hud-boost-fill');
    this.skillFill = document.getElementById('hud-skill-fill');
    this.objectiveText = document.getElementById('hud-objective');
    this.btnHudMute = document.getElementById('btn-hud-mute');
    this.hudMuteGlyph = document.getElementById('hud-mute-glyph');

    this.banner = document.getElementById('hud-banner');
    this.bannerText = document.getElementById('hud-banner-text');
    this.bannerTimeout = null;
    this.onboardingEl = document.getElementById('hud-onboarding');
    this.onboardingText = document.getElementById('hud-onboarding-text');

    // Boss & Powerup HUD elements
    this.bossHud = document.getElementById('boss-hud');
    this.bossTag = document.getElementById('boss-hud-tag');
    this.bossName = document.getElementById('boss-hud-name');
    this.bossHpText = document.getElementById('boss-hud-hp-text');
    this.bossHpFill = document.getElementById('boss-hp-fill');
    this.powerupHud = document.getElementById('powerup-hud');
    this._lastPowerupKey = '';

    // Title & Menu records
    this.titleHighScore = document.getElementById('title-highscore');
    this.titleCoins = document.getElementById('title-coins');
    this.menuHighScore = document.getElementById('menu-highscore');
    this.menuBestTime = document.getElementById('menu-besttime');
    this.menuBestWave = document.getElementById('menu-bestwave');
    this.menuCoins = document.getElementById('menu-coins');
    this.menuSalvage = document.getElementById('menu-salvage');
    this.shopCoins = document.getElementById('shop-coins');
    this.shopSalvage = document.getElementById('shop-salvage');
    this.hangarContent = document.getElementById('hangar-content');
    this.shopStatus = document.getElementById('shop-status');
    this.goCoins = document.getElementById('go-coins');

    // Settings inputs
    this.settingMute = document.getElementById('setting-mute');
    this.settingMasterVol = document.getElementById('setting-master-vol');
    this.settingMusicVol = document.getElementById('setting-music-vol');
    this.settingSfxVol = document.getElementById('setting-sfx-vol');
    this.valMasterVol = document.getElementById('val-master-vol');
    this.valMusicVol = document.getElementById('val-music-vol');
    this.valSfxVol = document.getElementById('val-sfx-vol');
    this.settingShake = document.getElementById('setting-shake');
    this.settingTouch = document.getElementById('setting-touch');

    // Upgrade container
    this.upgradeCardsEl = document.getElementById('upgrade-cards');

    // Game Over elements
    this.goBadge = document.getElementById('gameover-badge');
    this.goScore = document.getElementById('go-score');
    this.goHighScore = document.getElementById('go-highscore');
    this.goTime = document.getElementById('go-time');
    this.goWave = document.getElementById('go-wave');
    this.goKills = document.getElementById('go-kills');
    this.goLevel = document.getElementById('go-level');
  }

  hideAllOverlays() {
    this.activeOverlay = null;
    Object.values(this.screens).forEach((el) => {
      el?.classList.add('hidden');
      el?.setAttribute('aria-hidden', 'true');
    });
  }

  showOverlay(key) {
    this.hideAllOverlays();
    const target = this.screens[key];
    if (target) {
      this.activeOverlay = key;
      target.classList.remove('hidden');
      target.setAttribute('aria-hidden', 'false');
    }
  }

  syncState(state, touchMode) {
    const showHud =
      state === GAME_STATE.PLAYING || state === GAME_STATE.PAUSED || state === GAME_STATE.UPGRADING;
    this.hud.classList.toggle('hidden', !showHud);
    this.hud.setAttribute('aria-hidden', String(!showHud));

    const shouldShowTouch =
      state === GAME_STATE.PLAYING &&
      (touchMode === 'on' || (touchMode === 'auto' && InputManager.isTouchDevice()));
    this.touchControls.classList.toggle('hidden', !shouldShowTouch);
    this.touchControls.setAttribute('aria-hidden', String(!shouldShowTouch));
    document.body.classList.toggle('touch-ui-active', shouldShowTouch);

    if (state === GAME_STATE.TITLE) this.showOverlay('title');
    else if (state === GAME_STATE.MENU) this.showOverlay('menu');
    else if (state === GAME_STATE.PAUSED) this.showOverlay('pause');
    else if (state === GAME_STATE.UPGRADING) this.showOverlay('upgrade');
    else if (state === GAME_STATE.GAME_OVER) this.showOverlay('gameover');
    else if (state === GAME_STATE.PLAYING) this.hideAllOverlays();
  }

  updateRecords(data) {
    const bestFormatted = data.highScore.toLocaleString();
    const coinsFormatted = (data.spaceCoins || 0).toLocaleString();
    const salvageFormatted = (data.salvage || 0).toLocaleString();
    if (this.titleHighScore) this.titleHighScore.textContent = bestFormatted;
    if (this.titleCoins) this.titleCoins.textContent = coinsFormatted;
    this.menuHighScore.textContent = bestFormatted;
    this.menuBestTime.textContent = formatTime(data.bestTime);
    this.menuBestWave.textContent = String(data.bestWave);
    this.highscoreText.textContent = bestFormatted;
    if (this.menuCoins) this.menuCoins.textContent = coinsFormatted;
    if (this.menuSalvage) this.menuSalvage.textContent = salvageFormatted;
    if (this.shopCoins) this.shopCoins.textContent = coinsFormatted;
    if (this.shopSalvage) this.shopSalvage.textContent = salvageFormatted;
  }

  syncSettingsInputs(settings) {
    const muted = typeof settings.muted === 'boolean' ? settings.muted : !settings.soundEnabled;
    const masterPct = Math.round((settings.masterVolume ?? 0.85) * 100);
    const musicPct = Math.round((settings.musicVolume ?? 0.65) * 100);
    const sfxPct = Math.round((settings.sfxVolume ?? 0.85) * 100);

    if (this.settingMute) this.settingMute.checked = muted;
    if (this.settingMasterVol) this.settingMasterVol.value = String(masterPct);
    if (this.settingMusicVol) this.settingMusicVol.value = String(musicPct);
    if (this.settingSfxVol) this.settingSfxVol.value = String(sfxPct);
    if (this.valMasterVol) this.valMasterVol.textContent = `${masterPct}%`;
    if (this.valMusicVol) this.valMusicVol.textContent = `${musicPct}%`;
    if (this.valSfxVol) this.valSfxVol.textContent = `${sfxPct}%`;
    if (this.settingShake) this.settingShake.checked = settings.screenShake;
    if (this.settingTouch) this.settingTouch.value = settings.touchMode;
    this.updateMuteButton(muted);
  }

  updateMuteButton(muted) {
    if (this.btnHudMute) {
      this.btnHudMute.classList.toggle('is-muted', Boolean(muted));
      this.btnHudMute.setAttribute('aria-pressed', String(Boolean(muted)));
    }
    if (this.hudMuteGlyph) {
      this.hudMuteGlyph.textContent = muted ? 'MUTE' : 'SFX';
    }
  }

  showOnboarding(isTouch, stage = 'MOVE') {
    if (!this.onboardingEl) return;
    if (this.onboardingText) {
      const stages = {
        MOVE: isTouch
          ? '<span class="kbd-chip">L-STICK</span><span class="onboarding-action">MOVE</span>'
          : '<span class="kbd-chip">W</span><span class="kbd-chip">A</span><span class="kbd-chip">S</span><span class="kbd-chip">D</span><span class="onboarding-action">MOVE</span><span class="kbd-chip kbd-gold">SPACE</span><span class="onboarding-action">BOOST</span>',
        SHOOT: isTouch
          ? '<span class="kbd-chip kbd-pink">R-STICK</span><span class="kbd-chip kbd-gold">FIRE</span><span class="onboarding-action">AIM &amp; FIRE</span>'
          : '<span class="kbd-chip kbd-pink">MOUSE</span><span class="kbd-chip kbd-gold">CLICK</span><span class="onboarding-action">AIM &amp; FIRE</span>',
        COLLECT:
          '<span class="kbd-chip kbd-cyan">&#9670;</span><span class="onboarding-action">COLLECT DROPS</span>',
        UPGRADE:
          '<span class="kbd-chip kbd-gold">&#9650; LVL UP</span><span class="onboarding-action">PICK UPGRADE</span>',
      };
      this.onboardingText.innerHTML = stages[stage] || stages.MOVE;
    }
    this.onboardingEl.classList.remove('hidden');
  }

  hideOnboarding() {
    this.onboardingEl?.classList.add('hidden');
  }

  updateHud({ player, score, highScore, wave, survivalTime, bossActive = false }) {
    const hpPct = Math.max(0, Math.min(100, (player.hp / player.maxHp) * 100));
    this.hpFill.style.width = `${hpPct}%`;
    this.hpText.textContent = `${Math.ceil(player.hp)}/${player.maxHp}`;

    const shPct = Math.max(0, Math.min(100, (player.shield / Math.max(1, player.maxShield)) * 100));
    this.shieldFill.style.width = `${shPct}%`;
    this.shieldText.textContent = `${Math.floor(player.shield)}/${player.maxShield}`;

    const xpPct = Math.max(0, Math.min(100, (player.xp / Math.max(1, player.xpToNext)) * 100));
    this.xpFill.style.width = `${xpPct}%`;
    this.xpText.textContent = `${Math.floor(xpPct)}%`;
    this.levelText.textContent = String(player.level);

    this.scoreText.textContent = Math.floor(score).toLocaleString();
    this.highscoreText.textContent = Math.max(highScore, Math.floor(score)).toLocaleString();
    this.waveText.textContent = String(wave);
    this.timerText.textContent = formatTime(survivalTime);
    if (this.objectiveText) {
      const nextBossWave = Math.ceil(Math.max(1, wave) / 5) * 5;
      this.objectiveText.textContent = bossActive
        ? 'GOAL: DEFEAT BOSS!'
        : `GOAL: BOSS W${nextBossWave}`;
    }

    this.weaponLvlText.textContent = String(player.weaponLevel);
    this.speedLvlText.textContent = String(player.speedLevel);
    this.boostFill.style.width = `${Math.round(player.boostReadyRatio * 100)}%`;
    if (this.skillFill) {
      this.skillFill.style.width = `${Math.round((player.skillReadyRatio ?? 1) * 100)}%`;
    }
  }

  showBanner(text, durationMs = 2000, variant = 'default') {
    if (this.bannerTimeout) clearTimeout(this.bannerTimeout);
    this.bannerText.textContent = text;
    this.banner.classList.remove('hidden', 'banner-warning', 'banner-boss', 'banner-victory');
    if (variant === 'warning') this.banner.classList.add('banner-warning');
    else if (variant === 'boss') this.banner.classList.add('banner-boss');
    else if (variant === 'victory') this.banner.classList.add('banner-victory');
    this.bannerTimeout = setTimeout(() => {
      this.banner.classList.add('hidden');
    }, durationMs);
  }

  hideBanner() {
    if (this.bannerTimeout) {
      clearTimeout(this.bannerTimeout);
      this.bannerTimeout = null;
    }
    this.banner?.classList.add('hidden');
  }

  updateBossHud(boss) {
    if (!this.bossHud) return;
    const show = Boolean(boss && boss.active);
    this.bossHud.classList.toggle('hidden', !show);
    this.bossHud.setAttribute('aria-hidden', String(!show));
    if (!show) return;

    const clampedHp = Math.max(0, Math.min(boss.maxHp, boss.hp));
    const pct = Math.max(0, Math.min(100, (clampedHp / Math.max(1, boss.maxHp)) * 100));
    if (this.bossTag) this.bossTag.textContent = `BOSS ${boss.bossNumber}`;
    if (this.bossName) this.bossName.textContent = boss.name;
    if (this.bossHpText) this.bossHpText.textContent = `${Math.ceil(clampedHp)}/${boss.maxHp}`;
    if (this.bossHpFill) this.bossHpFill.style.width = `${pct}%`;
  }

  updatePowerupHud(player) {
    if (!this.powerupHud) return;
    const entries = [];
    if (player?.rapidFireTimer > 0) {
      entries.push({ cls: 'rapid', label: 'RAPID FIRE', time: player.rapidFireTimer });
    }
    if (player?.damageBoostTimer > 0) {
      entries.push({ cls: 'damage', label: 'DAMAGE BOOST', time: player.damageBoostTimer });
    }
    if (player?.magnetTimer > 0) {
      entries.push({ cls: 'magnet', label: 'MAGNET', time: player.magnetTimer });
    }
    if (player?.overdriveTimer > 0) {
      entries.push({ cls: 'overdrive', label: 'OVERDRIVE', time: player.overdriveTimer });
    }

    const show = entries.length > 0;
    this.powerupHud.classList.toggle('hidden', !show);
    this.powerupHud.setAttribute('aria-hidden', String(!show));
    if (!show) {
      if (this._lastPowerupKey !== '') {
        this._lastPowerupKey = '';
        this.powerupHud.innerHTML = '';
      }
      return;
    }

    const key = entries.map((e) => `${e.cls}:${e.time.toFixed(1)}`).join('|');
    if (key === this._lastPowerupKey) return;
    this._lastPowerupKey = key;

    this.powerupHud.innerHTML = entries
      .map(
        (e) =>
          `<span class="powerup-pill ${e.cls}"><span>${e.label}</span><strong>${e.time.toFixed(1)}s</strong></span>`
      )
      .join('');
  }

  renderUpgradeChoices(choices, onSelect) {
    this.upgradeCardsEl.innerHTML = '';
    choices.forEach((choice, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'upgrade-card';
      btn.innerHTML = `
        <span class="upgrade-key">[${index + 1}] LVL ${choice.nextLevel}</span>
        <span class="upgrade-title">${choice.title}</span>
        <span class="upgrade-desc">${choice.description}</span>
      `;
      btn.addEventListener('click', () => onSelect(index));
      this.upgradeCardsEl.appendChild(btn);
    });
  }

  showGameOver({ score, highScore, survivalTime, wave, kills, level, isNewHighScore, coinsEarned = 0, spaceCoins = 0 }) {
    this.goBadge.classList.toggle('hidden', !isNewHighScore);
    this.goScore.textContent = Math.floor(score).toLocaleString();
    this.goHighScore.textContent = highScore.toLocaleString();
    this.goTime.textContent = formatTime(survivalTime);
    this.goWave.textContent = String(wave);
    this.goKills.textContent = String(kills);
    this.goLevel.textContent = String(level);
    if (this.goCoins) this.goCoins.textContent = `+${coinsEarned}  (${spaceCoins.toLocaleString()})`;
  }

  renderHangar(activeTab, data, handlers = {}) {
    if (!this.hangarContent) return;
    this.hangarContent.innerHTML = '';

    const meta = data.meta || { tech: {}, equip: {} };
    const unlockedShips = data.unlockedShips || ['SHARKFIN', 'NOVAWING', 'IRONCOMET'];
    const missions = data.missions || { stats: {}, completed: {} };

    const addCard = (title, desc, footer, done, onClick, testId = '') => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `hangar-card${done ? ' done' : ''}`;
      if (testId) btn.dataset.hangarId = testId;
      btn.innerHTML = `<strong>${title}</strong><span>${desc}</span><em>${footer}</em>`;
      if (onClick) btn.addEventListener('click', onClick);
      this.hangarContent.appendChild(btn);
    };

    const formatCost = (coins, salvage) => {
      const parts = [];
      if (coins > 0) parts.push(`${coins}C`);
      if (salvage > 0) parts.push(`${salvage}S`);
      return parts.join(' + ') || 'FREE';
    };

    if (activeTab === 'tech') {
      TECH_TREE.forEach((item) => {
        const rank = meta.tech?.[item.id] || 0;
        const maxed = rank >= item.maxRank;
        const cost = MetaProgression.getUpgradeCost(item, rank);
        addCard(
          `${item.title} [${rank}/${item.maxRank}]`,
          item.desc,
          maxed ? 'MAXED' : `UPGRADE • ${cost} COINS`,
          maxed,
          () => handlers.onBuyTech?.(item.id),
          item.id
        );
      });
    } else if (activeTab === 'equip') {
      EQUIPMENT_MODULES.forEach((item) => {
        const rank = meta.equip?.[item.id] || 0;
        const maxed = rank >= item.maxRank;
        const cost = MetaProgression.getUpgradeCost(item, rank);
        addCard(
          `${item.title} [${rank}/${item.maxRank}]`,
          item.desc,
          maxed ? 'EQUIPPED MAX' : `CRAFT • ${cost} SALVAGE`,
          maxed,
          () => handlers.onBuyEquip?.(item.id),
          item.id
        );
      });
    } else if (activeTab === 'ships') {
      Object.values(SHIPS).forEach((ship) => {
        const isUnlocked = unlockedShips.includes(ship.id);
        const isSelected = data.selectedShip === ship.id;
        const cCost = ship.unlockCost?.coins || 0;
        const sCost = ship.unlockCost?.salvage || 0;
        let footer = `UNLOCK • ${formatCost(cCost, sCost)}`;
        if (isUnlocked) footer = isSelected ? 'SELECTED' : 'SELECT SHIP';
        addCard(
          ship.name,
          `${ship.subtitle} • ${ship.ability}`,
          footer,
          isSelected,
          () => (isUnlocked ? handlers.onSelectShip?.(ship.id) : handlers.onUnlockShip?.(ship.id)),
          ship.id
        );
      });
    } else if (activeTab === 'missions') {
      const doneList = Array.isArray(missions.completed) ? missions.completed : [];
      MISSIONS_LIST.forEach((m) => {
        const done = doneList.includes(m.id);
        const cur = Math.min(m.target, missions.stats?.[m.metric] || 0);
        addCard(
          m.title,
          `${m.desc} (${cur}/${m.target})`,
          done ? 'COMPLETED • REWARDED' : `REWARD: +${m.rewardCoins}C +${m.rewardSalvage}S`,
          done,
          null,
          m.id
        );
      });
    }
  }
}
