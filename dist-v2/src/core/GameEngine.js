import { COLORS, ENEMY_TYPES, GAME_STATE, PICKUP_TYPES, setWorldDimensions, WORLD_CONFIG } from '../config/constants.js?v=20261210-r5';
import { Boss } from '../entities/Boss.js';
import { Enemy } from '../entities/Enemy.js';
import { Particle } from '../entities/Particle.js';
import { Pickup } from '../entities/Pickup.js';
import { Player } from '../entities/Player.js';
import { Projectile } from '../entities/Projectile.js';
import { ArenaManager } from '../systems/ArenaManager.js';
import { CollisionSystem } from '../systems/CollisionSystem.js';
import { EventSystem } from '../systems/EventSystem.js';
import { MetaProgression } from '../systems/MetaProgression.js';
import { MissionSystem } from '../systems/MissionSystem.js';
import { SpawnSystem } from '../systems/SpawnSystem.js';
import { UpgradeSystem } from '../systems/UpgradeSystem.js';
import { WeaponSystem } from '../systems/WeaponSystem.js';

function acquireFromPool(pool, FactoryClass, maxPoolSize = 400) {
  for (let i = 0; i < pool.length; i++) {
    if (!pool[i].active) return pool[i];
  }
  if (pool.length < maxPoolSize) {
    const item = new FactoryClass();
    pool.push(item);
    return item;
  }
  return pool[0];
}

export class GameEngine {
  constructor({ renderer, input, audio, storage, ui, platform }) {
    this.renderer = renderer;
    this.input = input;
    this.audio = audio;
    this.storage = storage;
    this.ui = ui;
    this.platform = platform;

    this.state = GAME_STATE.TITLE;
    this.player = new Player();
    this.boss = new Boss();
    this.spawner = new SpawnSystem();
    this.weapons = new WeaponSystem();
    this.arenaManager = new ArenaManager();
    this.eventSystem = new EventSystem();

    this.enemies = [];
    this.projectiles = [];
    this.pickups = [];
    this.particles = [];

    this.camera = { x: WORLD_CONFIG.WIDTH / 2, y: WORLD_CONFIG.HEIGHT / 2 };
    this.shakeIntensity = 0;
    this.waveFlashTimer = 0;
    this.onboarding = { active: false, stage: 'DONE', moveTime: 0, shotsFired: 0, pickupsCollected: 0, isTouch: false };
    this.score = 0;
    this.survivalTime = 0;
    this.kills = 0;
    this.runCoinsCollected = 0;
    this.pendingUpgrades = [];

    this.savedData = this.storage.load();
    this.audio.applySettings(this.savedData.settings);

    this.rafId = null;
    this.loopRunning = false;
    this.lastTimestamp = 0;
    this.loopBound = this.loop.bind(this);
  }

  startLoop() {
    if (this.loopRunning) return;
    this.loopRunning = true;
    this.lastTimestamp = performance.now();
    this.rafId = requestAnimationFrame(this.loopBound);
  }

  stopLoop() {
    this.loopRunning = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  loop(timestamp) {
    if (!this.loopRunning) return;
    this.rafId = requestAnimationFrame(this.loopBound);

    const now = Number.isFinite(timestamp) ? timestamp : performance.now();
    if (!Number.isFinite(this.lastTimestamp) || this.lastTimestamp <= 0) {
      this.lastTimestamp = now;
    }
    const rawDt = (now - this.lastTimestamp) / 1000;
    this.lastTimestamp = now;
    const dt = Number.isFinite(rawDt)
      ? Math.min(WORLD_CONFIG.MAX_DELTA_TIME, Math.max(0, rawDt))
      : 0;

    try {
      if (this.state === GAME_STATE.PLAYING) {
        this.update(dt);
      }

      const shakeOffset = this.computeShakeOffset(dt);
      this.renderer.render({
        dt,
        camera: this.camera,
        player: this.player,
        enemies: this.enemies,
        boss: this.boss,
        projectiles: this.projectiles,
        pickups: this.pickups,
        particles: this.particles,
        weaponSystem: this.weapons,
        arenaManager: this.arenaManager,
        onboarding: this.onboarding,
        shakeOffset,
        isMenuBackground: this.state === GAME_STATE.MENU || this.state === GAME_STATE.TITLE,
        waveFlashTimer: this.waveFlashTimer,
        bossWarningActive: this.state === GAME_STATE.PLAYING && this.spawner.phase === 'BOSS_WARNING',
      });
    } catch (err) {
      console.error('[VOID RUNNER] Game loop recovered from error:', err);
    }
  }

  computeShakeOffset(dt) {
    if (!this.savedData.settings.screenShake || this.shakeIntensity <= 0.1) {
      this.shakeIntensity = 0;
      return { x: 0, y: 0 };
    }
    this.shakeIntensity = Math.max(0, this.shakeIntensity - dt * 28);
    return {
      x: (Math.random() - 0.5) * 2 * this.shakeIntensity,
      y: (Math.random() - 0.5) * 2 * this.shakeIntensity,
    };
  }

  startNewGame() {
    this.audio.unlock();
    this.arenaManager.reset();
    this.eventSystem.reset();
    this.player.reset();
    this.boss.reset();
    if (this.renderer.width > 0 && this.renderer.height > 0) {
      this.arenaManager.configureForWave(1, this.renderer.width, this.renderer.height, this.player);
      this.renderer.updateArenaTransform(this.camera);
    }

    const { data, buffs } = this.storage.consumeNextRunBuffs();
    this.savedData = data;
    this.player.applyShip(this.savedData.selectedShip);
    MetaProgression.applyPermanentBonuses(this.player, this.savedData);
    if (buffs.extraHp) {
      this.player.maxHp += buffs.extraHp;
      this.player.hp = this.player.maxHp;
    }
    if (buffs.extraShield) {
      this.player.maxShield += buffs.extraShield;
      this.player.shield = this.player.maxShield;
    }
    this.spawner.reset(this.savedData.difficulty);
    this.weapons.reset();
    this.input.clearInputs();
    this.input.gameplayActive = true;

    this.enemies.forEach((e) => (e.active = false));
    this.projectiles.forEach((p) => (p.active = false));
    this.pickups.forEach((p) => (p.active = false));
    this.particles.forEach((p) => (p.active = false));

    this.camera.x = this.player.x;
    this.camera.y = this.player.y;
    this.shakeIntensity = 0;
    this.waveFlashTimer = 0.45;
    this.score = 0;
    this.survivalTime = 0;
    this.kills = 0;
    this.runCoinsCollected = 0;
    this.pendingUpgrades = [];

    this.lastTimestamp = performance.now();
    this.setState(GAME_STATE.PLAYING);
    this.audio.playMusic('arcade');
    this.platform.onGameplayStart();
    this.ui.updateBossHud(null);
    this.ui.updatePowerupHud(this.player);
    this.ui.showBanner('WAVE 1 — PREPARE', 1600);
    const touchActive =
      this.savedData.settings.touchMode === 'on' ||
      (this.savedData.settings.touchMode === 'auto' &&
        ('ontouchstart' in window || navigator.maxTouchPoints > 0));
    if (!this.savedData.tutorialDone) {
      this.onboarding = {
        active: true,
        stage: 'MOVE',
        moveTime: 0,
        shotsFired: 0,
        pickupsCollected: 0,
        isTouch: touchActive,
      };
      this.ui.showOnboarding(touchActive, 'MOVE');
    } else {
      this.onboarding = { active: false, stage: 'DONE', moveTime: 0, shotsFired: 0, pickupsCollected: 0, isTouch: touchActive };
      this.ui.hideOnboarding();
    }
    this.ui.updateHud({
      player: this.player,
      score: this.score,
      highScore: this.savedData.highScore,
      wave: this.spawner.wave,
      survivalTime: this.survivalTime,
      bossActive: false,
    });
  }

  setState(newState) {
    this.state = newState;
    this.input.gameplayActive = newState === GAME_STATE.PLAYING;
    if (newState !== GAME_STATE.PLAYING) this.input.mouseFiring = false;
    this.ui.syncState(newState, this.savedData.settings.touchMode);
  }

  togglePause() {
    if (this.state === GAME_STATE.PLAYING) {
      this.input.clearInputs();
      this.audio.pauseMusic();
      this.audio.playPause();
      this.platform.onGameplayStop();
      this.setState(GAME_STATE.PAUSED);
    } else if (this.state === GAME_STATE.PAUSED) {
      this.audio.unlock();
      this.audio.playResume();
      this.audio.resumeMusic();
      this.platform.onGameplayStart();
      this.lastTimestamp = performance.now();
      this.setState(GAME_STATE.PLAYING);
    }
  }

  pauseIfActive() {
    if (this.state === GAME_STATE.PLAYING) {
      this.togglePause();
    }
  }

  openShipSelect() {
    this.input.clearInputs();
    this.savedData = this.storage.load();
    this.ui.updateRecords(this.savedData);
    this.audio.playMusic('menu');
    this.setState(GAME_STATE.MENU);
  }

  dismissOnboarding() {
    this.onboarding.active = false;
    this.onboarding.stage = 'DONE';
    this.ui.hideOnboarding();
    this.savedData = this.storage.markTutorialDone();
  }

  returnToTitle() {
    this.input.clearInputs();
    this.boss.reset();
    this.ui.updateBossHud(null);
    this.ui.updatePowerupHud(null);
    this.ui.hideBanner();
    this.ui.hideOnboarding();
    this.platform.onGameplayStop();
    this.savedData = this.storage.load();
    this.ui.updateRecords(this.savedData);
    this.audio.playMusic('menu');
    this.setState(GAME_STATE.TITLE);
  }

  returnToMenu() {
    this.input.clearInputs();
    this.boss.reset();
    this.ui.updateBossHud(null);
    this.ui.updatePowerupHud(null);
    this.ui.hideBanner();
    this.ui.hideOnboarding();
    this.platform.onGameplayStop();
    this.savedData = this.storage.load();
    this.ui.updateRecords(this.savedData);
    this.audio.playMusic('menu');
    this.setState(GAME_STATE.MENU);
  }

  selectUpgrade(index) {
    if (this.state !== GAME_STATE.UPGRADING) return;
    const choice = this.pendingUpgrades[index];
    if (!choice) return;

    UpgradeSystem.applyUpgrade(this.player, choice.id);
    if (this.onboarding?.active) {
      this.dismissOnboarding();
    }
    this.audio.playPowerup();
    this.pendingUpgrades = [];
    this.lastTimestamp = performance.now();
    this.setState(GAME_STATE.PLAYING);
    this.ui.showBanner(`${choice.title.toUpperCase()} UPGRADED!`);
    this.ui.updateHud({
      player: this.player,
      score: this.score,
      highScore: this.savedData.highScore,
      wave: this.spawner.wave,
      survivalTime: this.survivalTime,
    });
  }

  update(dt) {
    this.survivalTime += dt;
    this.score += dt * 4;
    if (this.waveFlashTimer > 0) {
      this.waveFlashTimer = Math.max(0, this.waveFlashTimer - dt);
    }

    const moveVec = this.input.getMoveVector();
    const boostPressed = this.input.consumeBoost();
    const skillPressed = this.input.consumeSkill();
    const playerScreenPos = this.renderer.worldToScreen(this.player.x, this.player.y);
    const aimVec = this.input.getAimVector(this.player, playerScreenPos);
    const isShooting = this.input.isShooting();

    if (this.onboarding?.active && this.onboarding.stage === 'MOVE') {
      if (Math.hypot(moveVec.x, moveVec.y) > 0.25) {
        this.onboarding.moveTime += dt;
        if (this.onboarding.moveTime >= 0.45) {
          this.onboarding.stage = 'SHOOT';
          this.ui.showOnboarding(this.onboarding.isTouch, 'SHOOT');
        }
      }
    }
    this.player.update(
      dt,
      moveVec,
      boostPressed,
      aimVec,
      isShooting,
      (shot) => {
        const proj = acquireFromPool(this.projectiles, Projectile, 320);
        proj.spawn({ ...shot, fromEnemy: false });
        this.audio.playShoot();
        if (this.onboarding?.active && this.onboarding.stage === 'SHOOT') {
          this.onboarding.shotsFired += 1;
          if (this.onboarding.shotsFired >= 2) {
            this.onboarding.stage = 'COLLECT';
            this.ui.showOnboarding(this.onboarding.isTouch, 'COLLECT');
          }
        }
      },
      () => {
        this.audio.playBoost();
        this.spawnRing(this.player.x, this.player.y, COLORS.GOLD, 42);
      }
    );

    const weaponCallbacks = {
      player: this.player,
      isShooting,
      enemies: this.enemies,
      boss: this.boss,
      projectiles: this.projectiles,
      onSpawnProjectile: (shot) => {
        const proj = acquireFromPool(this.projectiles, Projectile, 320);
        proj.spawn({ ...shot, fromEnemy: false });
      },
      onDamageEnemy: (enemy, dmg, hx, hy) => {
        const killed = enemy.takeDamage(dmg);
        if (killed) this.handleEnemyKilled(enemy);
        else {
          this.audio.playHit();
          this.spawnBurst(hx, hy, COLORS.CYAN, 4, 110);
        }
      },
      onDamageBoss: (boss, dmg, hx, hy) => {
        const defeated = boss.takeDamage(dmg);
        if (defeated) this.handleBossKilled(boss);
        else {
          this.audio.playHit();
          this.spawnBurst(hx, hy, COLORS.ORANGE, 4, 120);
        }
      },
      onShockwaveFx: (sx, sy, radius, color = '#00d8ff') => {
        this.spawnRing(sx, sy, color, radius);
        this.shakeIntensity = Math.max(this.shakeIntensity, 7);
      },
      onWeaponSfx: (kind) => {
        if (kind === 'rail') this.audio.playShoot();
        else if (kind === 'arc') this.audio.playCrystal();
        else if (kind === 'missile') this.audio.playBoost();
        else if (kind === 'shockwave') this.audio.playExplosion(false);
      },
    };

    if (skillPressed) {
      this.weapons.triggerActiveSkill(this.player, weaponCallbacks);
    }
    this.weapons.update(dt, weaponCallbacks);

    const camLerp = 1 - Math.exp(-8 * dt);
    this.camera.x += (this.player.x - this.camera.x) * camLerp;
    this.camera.y += (this.player.y - this.camera.y) * camLerp;

    let activeEnemies = 0;
    for (let i = 0; i < this.enemies.length; i++) {
      if (this.enemies[i].active) activeEnemies++;
    }

    this.spawner.update(dt, this.player, activeEnemies, {
      onWavePrep: (nextWave) => {
        this.waveFlashTimer = 0.45;
        const mode = this.arenaManager.configureForWave(
          nextWave,
          this.renderer.width,
          this.renderer.height,
          this.player,
          (newMode) => {
            if (newMode === 'SCROLLING') {
              this.ui.showBanner(`SECTOR WAVE ${nextWave} — EXPANSIVE ZONE`, 2000, 'default');
            }
          }
        );
        this.camera.x = this.player.x;
        this.camera.y = this.player.y;
        this.renderer.updateArenaTransform(this.camera);
        if (mode === 'FIXED' || nextWave % 5 === 0) {
          this.ui.showBanner(`WAVE ${nextWave} — PREPARE`, 1800);
        }
      },
      onWaveActive: (wave) => {
        this.waveFlashTimer = 0.35;
        this.ui.showBanner(`WAVE ${wave} — SURVIVE`, 1600);
        this.recordMissionProgress({ wave });
      },
      onBossWarning: (wave) => {
        const bossNum = Math.max(1, Math.floor(wave / 5));
        this.audio.playBossWarning(bossNum);
        this.ui.showBanner(`WARNING: BOSS ${bossNum} APPROACHING`, 2200, 'warning');
      },
      onSpawnBoss: (wave) => {
        if (this.boss.active) return;
        this.boss.spawn(wave, this.savedData.difficulty);
        this.audio.playBossEntrance(this.boss.bossNumber);
        this.audio.playMusic('boss');
        this.ui.updateBossHud(this.boss);
        this.ui.showBanner(`BOSS ${this.boss.bossNumber}: ${this.boss.name}`, 2400, 'boss');
      },
      onSpawnEnemy: (type, x, y, waveScale) => {
        const enemy = acquireFromPool(this.enemies, Enemy, 120);
        enemy.spawn(type, x, y, waveScale, this.savedData.difficulty);
      },
    });

    if (this.boss.active) {
      this.boss.update(dt, this.player, {
        onShoot: (shot) => {
          const proj = acquireFromPool(this.projectiles, Projectile, 320);
          proj.spawn({ ...shot, fromEnemy: true });
        },
        onAttack: (boss, pattern) => {
          this.audio.playBossAttack(boss.bossNumber, pattern);
        },
        onSpecialWarning: (boss, customMsg = null) => {
          this.audio.playBossWarning(boss.bossNumber);
          this.ui.showBanner(customMsg || 'WARNING: NOVA BARRAGE!', 1000, 'warning');
          this.spawnRing(boss.x, boss.y, '#ffe14a', boss.hitRadius * 1.8);
        },
        onPhaseChange: (boss) => {
          this.audio.playExplosion(true);
          this.shakeIntensity = Math.max(this.shakeIntensity, 12);
          this.spawnExplosion(boss.x, boss.y, 64, 0.45);
          this.ui.showBanner(`${boss.name} — PHASE 2!`, 1800, 'boss');
        },
        onBeamHitPlayer: (dmg) => {
          if (this.player.takeDamage(dmg)) {
            this.audio.playPlayerDamage(this.player.lastHitAbsorbedByShield);
            this.shakeIntensity = Math.max(this.shakeIntensity, 9);
            if (this.player.hp <= 0) {
              this.audio.playPlayerDeath();
              this.handleGameOver();
            }
          }
        },
        onSpawnMinion: (type, mx, my) => {
          const minion = acquireFromPool(this.enemies, Enemy, 120);
          minion.spawn(type, mx, my, this.spawner.wave, this.savedData.difficulty);
          this.spawnRing(mx, my, '#ffe14a', 26);
        },
        onDefeatTick: (boss) => {
          const rx = boss.x + (Math.random() - 0.5) * boss.hitRadius * 1.6;
          const ry = boss.y + (Math.random() - 0.5) * boss.hitRadius * 1.4;
          this.audio.playExplosion(true);
          this.shakeIntensity = Math.max(this.shakeIntensity, 8);
          this.spawnExplosion(rx, ry, 46, 0.42);
          this.spawnDebris(rx, ry, 'VOID_CRUISER', 7);
        },
        onDefeatComplete: (boss) => {
          this.handleBossVictoryComplete(boss);
        },
      });
    }

    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (!e.active) continue;
      e.update(
        dt,
        this.player,
        WORLD_CONFIG.WIDTH,
        WORLD_CONFIG.HEIGHT,
        (shot) => {
          const proj = acquireFromPool(this.projectiles, Projectile, 320);
          proj.spawn({ ...shot, fromEnemy: true });
          this.audio.playEnemyShoot(e.type);
        },
        (minionType, mx, my) => {
          const minion = acquireFromPool(this.enemies, Enemy, 120);
          minion.spawn(minionType, mx, my, this.spawner.wave, this.savedData.difficulty);
          this.spawnRing(mx, my, '#e879f9', 26);
        }
      );
    }

    for (let i = 0; i < this.projectiles.length; i++) {
      if (this.projectiles[i].active) {
        this.projectiles[i].update(dt, WORLD_CONFIG.WIDTH, WORLD_CONFIG.HEIGHT, this.enemies, this.boss);
      }
    }

    for (let i = 0; i < this.pickups.length; i++) {
      if (this.pickups[i].active) {
        this.pickups[i].update(dt, this.player);
      }
    }

    for (let i = 0; i < this.particles.length; i++) {
      if (this.particles[i].active) {
        this.particles[i].update(dt);
      }
    }

    this.arenaManager.update(dt, {
      player: this.player,
      projectiles: this.projectiles,
      onStationDestroyed: (st) => {
        this.audio.playExplosion(true);
        this.spawnExplosion(st.x, st.y, 58, 0.48);
        this.spawnFloatingText(st.x, st.y - 16, 'STATION SALVAGED!', '#00d8ff');
        for (let k = 0; k < 4; k++) {
          const salv = acquireFromPool(this.pickups, Pickup, 200);
          salv.spawn(PICKUP_TYPES.SALVAGE, st.x, st.y, 4);
        }
        for (let c = 0; c < 4; c++) {
          const crys = acquireFromPool(this.pickups, Pickup, 200);
          crys.spawn(PICKUP_TYPES.CRYSTAL, st.x, st.y, 4);
        }
      },
    });

    this.eventSystem.update(dt, {
      wave: this.spawner.wave,
      bossActive: Boolean(this.boss && this.boss.active),
      arenaManager: this.arenaManager,
      player: this.player,
      onBanner: (txt, dur, variant) => this.ui.showBanner(txt, dur, variant),
      onSpawnHazard: (type, hx, hy, ang) => {
        const hz = acquireFromPool(this.enemies, Enemy, 120);
        hz.spawn(type, hx, hy, this.spawner.wave, this.savedData.difficulty, ang);
      },
      onIonPulse: () => {
        this.spawnRing(this.player.x, this.player.y, '#00d8ff', 68);
        this.audio.playShieldPickup();
      },
    });

    CollisionSystem.resolve({
      player: this.player,
      enemies: this.enemies,
      boss: this.boss,
      projectiles: this.projectiles,
      pickups: this.pickups,
      onTurretDestroyed: (tx, ty) => {
        this.audio.playExplosion(true);
        this.spawnExplosion(tx, ty, 44, 0.4);
        this.spawnFloatingText(tx, ty - 14, 'TURRET DOWN!', '#ffe14a');
      },
      onEnemyHit: (enemy, hx, hy, deflected = false) => {
        this.audio.playHit();
        if (deflected) {
          this.spawnBurst(hx, hy, '#00d8ff', 6, 150);
          this.spawnRing(hx, hy, '#00d8ff', 14);
        } else {
          this.spawnBurst(hx, hy, '#ffffff', 3, 120);
          this.spawnBurst(hx, hy, COLORS.CYAN, 4, 100);
        }
      },
      onEnemyKilled: (enemy) => {
        this.handleEnemyKilled(enemy);
      },
      onBossHit: (boss, hx, hy) => {
        this.audio.playHit();
        this.spawnBurst(hx, hy, '#ffffff', 3, 130);
        this.spawnBurst(hx, hy, COLORS.ORANGE, 3, 110);
      },
      onBossKilled: (boss) => {
        this.handleBossKilled(boss);
      },
      onPlayerDamaged: () => {
        this.audio.playPlayerDamage(this.player.lastHitAbsorbedByShield);
        this.shakeIntensity = Math.max(this.shakeIntensity, 9);
        if (this.player.lastHitAbsorbedByShield) {
          this.spawnRing(this.player.x, this.player.y, '#00d8ff', this.player.radius * 2.1);
          this.spawnBurst(this.player.x, this.player.y, '#00d8ff', 10, 190);
          this.spawnBurst(this.player.x, this.player.y, '#ffffff', 4, 140);
        } else {
          this.spawnBurst(this.player.x, this.player.y, COLORS.RED, 10, 180);
          this.spawnBurst(this.player.x, this.player.y, COLORS.ORANGE, 5, 130);
        }
        if (this.player.hp <= 0) {
          this.audio.playPlayerDeath();
          this.handleGameOver();
        }
      },
      onPickupCollected: (item) => {
        this.handlePickupCollected(item);
      },
    });

    this.ui.updateBossHud(this.boss);
    this.ui.updatePowerupHud(this.player);
    this.ui.updateHud({
      player: this.player,
      score: this.score,
      highScore: this.savedData.highScore,
      wave: this.spawner.wave,
      survivalTime: this.survivalTime,
      bossActive: Boolean(this.boss && this.boss.active),
    });
  }

  handleBossKilled(boss) {
    // Immediately clear all active enemy projectiles so attacks cease on defeat
    for (let i = 0; i < this.projectiles.length; i++) {
      if (this.projectiles[i].active && this.projectiles[i].fromEnemy) {
        this.projectiles[i].active = false;
      }
    }
    this.spawner.onBossDefeated();
    this.audio.pauseMusic();
    this.audio.playBossDefeat(boss.bossNumber);
    this.shakeIntensity = Math.max(this.shakeIntensity, 14);
    this.spawnRing(boss.x, boss.y, '#ffe14a', boss.hitRadius * 2.2);
    this.ui.showBanner('BOSS DEFEATED!', 2300, 'victory');
  }

  recordMissionProgress(delta) {
    let anyCompleted = false;
    this.savedData = MissionSystem.recordProgress(this.storage, delta, (mission) => {
      anyCompleted = true;
      this.audio.playMissionComplete();
      this.ui.showBanner(
        `MISSION COMPLETE: ${mission.title} (+${mission.rewardCoins}C +${mission.rewardSalvage}S)`,
        2400,
        'victory'
      );
    });
    if (anyCompleted || delta.salvageDelta) {
      this.ui.updateRecords(this.savedData);
    }
  }

  handleBossVictoryComplete(boss) {
    if (this.spawner.phase !== 'BOSS_DEFEAT') return;

    this.kills += 1;
    this.score += boss.bonusScore;
    this.runCoinsCollected += boss.bonusCoins;
    this.savedData = this.storage.addCoins(boss.bonusCoins);
    this.recordMissionProgress({ killsDelta: 1, bossesDelta: 1 });
    this.ui.updateRecords(this.savedData);
    this.ui.updateBossHud(null);

    this.audio.playExplosion(true);
    this.shakeIntensity = Math.max(this.shakeIntensity, 16);
    this.spawnExplosion(boss.x, boss.y, 76, 0.56);
    this.spawnDebris(boss.x, boss.y, 'VOID_CRUISER', 24);
    this.spawnRing(boss.x, boss.y, '#00d8ff', 120);
    this.spawnFloatingText(boss.x, boss.y - 16, `+${boss.bonusCoins} COINS`, '#ffe14a');
    this.spawnFloatingText(boss.x, boss.y + 14, `+${boss.bonusScore.toLocaleString()} PTS`, '#00d8ff');

    // Reward shower: crystals, coins & field power-ups
    for (let c = 0; c < 8; c++) {
      const crystal = acquireFromPool(this.pickups, Pickup, 200);
      crystal.spawn(PICKUP_TYPES.CRYSTAL, boss.x, boss.y, 4);
    }
    for (let k = 0; k < 8; k++) {
      const coin = acquireFromPool(this.pickups, Pickup, 200);
      coin.spawn(PICKUP_TYPES.COIN, boss.x, boss.y, 10);
    }
    const timedPool = [PICKUP_TYPES.RAPID_FIRE, PICKUP_TYPES.DAMAGE_BOOST, PICKUP_TYPES.MAGNET];
    const bonusPowerup = timedPool[Math.floor(Math.random() * timedPool.length)];
    [PICKUP_TYPES.HEALTH, PICKUP_TYPES.SHIELD, bonusPowerup].forEach((type) => {
      const pUp = acquireFromPool(this.pickups, Pickup, 200);
      pUp.spawn(type, boss.x, boss.y, 1);
    });

    this.spawner.advanceToNextWave((nextWave) => {
      this.waveFlashTimer = 0.45;
      this.audio.playMusic('arcade');
      this.ui.showBanner(`WAVE ${nextWave} — PREPARE`, 1800);
    });
  }

  handleEnemyKilled(enemy) {
    this.kills += 1;
    this.score += enemy.score;
    this.recordMissionProgress({ killsDelta: 1 });

    const isLarge = enemy.type === 'ASTEROID_LARGE' || enemy.type === 'VOID_CRUISER';
    if (enemy.type.startsWith('ASTEROID')) {
      this.audio.playAsteroidDestroyed(enemy.type === 'ASTEROID_LARGE');
    } else {
      this.audio.playEnemyDestroyed(enemy.type);
    }
    if (isLarge) {
      this.shakeIntensity = Math.max(this.shakeIntensity, enemy.type === 'VOID_CRUISER' ? 12 : 6);
    }

    const burstColor =
      enemy.type === 'VOID_CRUISER'
        ? COLORS.RED
        : enemy.type === 'SHOOTER_DRONE'
          ? '#d946ef'
          : enemy.type.startsWith('ASTEROID')
            ? '#94a3b8'
            : '#ff2b9e';

    this.spawnExplosion(enemy.x, enemy.y, enemy.radius * 1.45, isLarge ? 0.46 : 0.34);
    this.spawnDebris(enemy.x, enemy.y, enemy.type, isLarge ? 16 : 10);
    this.spawnBurst(enemy.x, enemy.y, COLORS.GOLD, isLarge ? 10 : 6, isLarge ? 210 : 150);
    this.spawnRing(enemy.x, enemy.y, burstColor, enemy.radius * 1.9);

    const def = ENEMY_TYPES[enemy.type];
    if (def?.splitInto) {
      for (let i = 0; i < def.splitCount; i++) {
        const frag = acquireFromPool(this.enemies, Enemy, 120);
        frag.spawn(
          def.splitInto,
          enemy.x,
          enemy.y,
          this.spawner.wave,
          this.savedData.difficulty,
          Math.random() * Math.PI * 2
        );
      }
    }

    for (let c = 0; c < enemy.crystals; c++) {
      const crystal = acquireFromPool(this.pickups, Pickup, 200);
      crystal.spawn(PICKUP_TYPES.CRYSTAL, enemy.x, enemy.y, 3);
    }

    if (enemy.salvage > 0 && Math.random() < 0.55) {
      const salv = acquireFromPool(this.pickups, Pickup, 200);
      salv.spawn(PICKUP_TYPES.SALVAGE, enemy.x, enemy.y, enemy.salvage);
    }

    if (enemy.type === 'VOID_CRUISER') {
      for (let k = 0; k < 2; k++) {
        const coin = acquireFromPool(this.pickups, Pickup, 200);
        coin.spawn(PICKUP_TYPES.COIN, enemy.x, enemy.y, 15);
      }
    } else if (enemy.type === 'SHOOTER_DRONE' && Math.random() < 0.32) {
      const coin = acquireFromPool(this.pickups, Pickup, 200);
      coin.spawn(PICKUP_TYPES.COIN, enemy.x, enemy.y, 5);
    } else if (enemy.type === 'SCOUT_DRONE' && Math.random() < 0.24) {
      const coin = acquireFromPool(this.pickups, Pickup, 200);
      coin.spawn(PICKUP_TYPES.COIN, enemy.x, enemy.y, 3);
    } else if (enemy.type === 'ASTEROID_LARGE' && Math.random() < 0.14) {
      const coin = acquireFromPool(this.pickups, Pickup, 200);
      coin.spawn(PICKUP_TYPES.COIN, enemy.x, enemy.y, 2);
    }

    const dropRoll = Math.random();
    if (enemy.type === 'VOID_CRUISER' || dropRoll < 0.15) {
      const chosen = this.rollPowerupDrop();
      const pUp = acquireFromPool(this.pickups, Pickup, 200);
      pUp.spawn(chosen, enemy.x, enemy.y, 1);
    }
  }

  rollPowerupDrop() {
    const pool = [
      PICKUP_TYPES.HEALTH,
      PICKUP_TYPES.SHIELD,
      PICKUP_TYPES.RAPID_FIRE,
      PICKUP_TYPES.DAMAGE_BOOST,
      PICKUP_TYPES.MAGNET,
    ];
    if (this.player.hp < this.player.maxHp * 0.65 && Math.random() < 0.45) {
      return PICKUP_TYPES.HEALTH;
    }
    if (this.player.shield < this.player.maxShield * 0.5 && Math.random() < 0.4) {
      return PICKUP_TYPES.SHIELD;
    }
    return pool[Math.floor(Math.random() * pool.length)];
  }

  handlePickupCollected(item) {
    if (item.rewarded) return;
    item.rewarded = true;

    if (this.onboarding?.active) {
      this.onboarding.pickupsCollected += 1;
      if (this.onboarding.stage === 'MOVE' || this.onboarding.stage === 'SHOOT' || this.onboarding.stage === 'COLLECT') {
        this.onboarding.stage = 'UPGRADE';
        this.ui.showOnboarding(this.onboarding.isTouch, 'UPGRADE');
      }
    }

    if (item.type === PICKUP_TYPES.CRYSTAL) {
      this.audio.playCrystal();
      this.score += Math.round(10 * this.player.crystalScoreMult);
      const leveledUp = this.player.addXp(item.value);
      if (leveledUp) {
        this.audio.playLevelUp();
        this.pendingUpgrades = UpgradeSystem.getChoices(this.player, 3);
        this.ui.renderUpgradeChoices(this.pendingUpgrades, (idx) => this.selectUpgrade(idx));
        this.input.clearInputs();
        this.setState(GAME_STATE.UPGRADING);
      }
    } else if (item.type === PICKUP_TYPES.HEALTH) {
      this.audio.playHealthPickup();
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + 25);
      this.spawnRing(this.player.x, this.player.y, '#4ade80', 42);
      this.spawnBurst(this.player.x, this.player.y, '#4ade80', 8, 120);
      this.spawnFloatingText(this.player.x, this.player.y - 24, '+25 HULL', '#4ade80');
    } else if (item.type === PICKUP_TYPES.SHIELD) {
      this.audio.playShieldPickup();
      this.player.shield = Math.min(this.player.maxShield, this.player.shield + 25);
      this.player.shieldActivateTimer = 0.42;
      this.spawnRing(this.player.x, this.player.y, '#00d8ff', 48);
      this.spawnRing(this.player.x, this.player.y, '#ffffff', 34);
      this.spawnBurst(this.player.x, this.player.y, '#00d8ff', 10, 140);
      this.spawnFloatingText(this.player.x, this.player.y - 24, '+25 SHIELD', '#00d8ff');
    } else if (item.type === PICKUP_TYPES.RAPID_FIRE) {
      this.audio.playRapidFire();
      this.player.rapidFireTimer = 10;
      this.spawnRing(this.player.x, this.player.y, '#ffe14a', 48);
      this.spawnBurst(this.player.x, this.player.y, '#ffe14a', 10, 140);
      this.spawnFloatingText(this.player.x, this.player.y - 24, 'RAPID FIRE!', '#ffe14a');
      this.ui.showBanner('RAPID FIRE — 10S', 1600);
    } else if (item.type === PICKUP_TYPES.DAMAGE_BOOST) {
      this.audio.playDamageBoost();
      this.player.damageBoostTimer = 10;
      this.spawnRing(this.player.x, this.player.y, '#ff2a2a', 48);
      this.spawnBurst(this.player.x, this.player.y, '#ff2a2a', 10, 140);
      this.spawnFloatingText(this.player.x, this.player.y - 24, 'DAMAGE BOOST!', '#ff2a2a');
      this.ui.showBanner('DAMAGE BOOST — 10S', 1600, 'warning');
    } else if (item.type === PICKUP_TYPES.MAGNET) {
      this.audio.playMagnet();
      this.player.magnetTimer = 8;
      this.spawnRing(this.player.x, this.player.y, '#e879f9', 52);
      this.spawnBurst(this.player.x, this.player.y, '#e879f9', 10, 140);
      this.spawnFloatingText(this.player.x, this.player.y - 24, 'MAGNET ACTIVE!', '#e879f9');
      this.ui.showBanner('MAGNET ACTIVE — 8S', 1600, 'boss');
    } else if (item.type === PICKUP_TYPES.OVERDRIVE) {
      this.audio.playPowerup();
      this.player.overdriveTimer = 7.5;
      this.ui.showBanner('OVERDRIVE ACTIVATED', 1600);
      this.spawnRing(this.player.x, this.player.y, COLORS.GOLD, 48);
    } else if (item.type === PICKUP_TYPES.COIN) {
      this.audio.playCoin();
      this.runCoinsCollected += item.value;
      this.savedData = this.storage.addCoins(item.value);
      this.ui.updateRecords(this.savedData);
      this.spawnBurst(item.x, item.y, COLORS.GOLD, 8, 130);
      this.spawnRing(item.x, item.y, COLORS.GOLD, 24);
      this.spawnFloatingText(item.x, item.y - 12, `+${item.value} COIN`, '#ffe14a');
    } else if (item.type === PICKUP_TYPES.SALVAGE) {
      this.audio.playCoin();
      this.savedData = this.storage.addSalvage(item.value);
      this.recordMissionProgress({ salvageDelta: item.value });
      this.spawnBurst(item.x, item.y, '#00d8ff', 8, 130);
      this.spawnFloatingText(item.x, item.y - 12, `+${item.value} SALV`, '#00d8ff');
    }
  }

  handleGameOver() {
    this.input.clearInputs();
    this.audio.stopMusic();
    this.audio.playGameOver();
    this.boss.reset();
    this.ui.updateBossHud(null);
    this.ui.updatePowerupHud(null);
    this.ui.hideBanner();
    this.ui.hideOnboarding();
    this.platform.onGameplayStop();
    const { data, isNewHighScore, coinsEarned } = this.storage.updateRecords({
      score: this.score,
      survivalTime: this.survivalTime,
      wave: this.spawner.wave,
    });
    this.savedData = data;
    if (isNewHighScore) this.platform.onHappyTime();

    this.ui.updateRecords(data);
    this.ui.showGameOver({
      score: this.score,
      highScore: data.highScore,
      survivalTime: this.survivalTime,
      wave: this.spawner.wave,
      kills: this.kills,
      level: this.player.level,
      isNewHighScore,
      coinsEarned: coinsEarned + this.runCoinsCollected,
      spaceCoins: data.spaceCoins,
    });
    this.setState(GAME_STATE.GAME_OVER);
  }

  spawnFloatingText(x, y, text, color = '#ffe14a') {
    const pt = acquireFromPool(this.particles, Particle, 450);
    pt.spawn({
      x,
      y,
      vx: 0,
      vy: -36,
      color,
      life: 1.15,
      kind: 'text',
      text,
    });
  }

  spawnExplosion(x, y, maxRadius = 36, life = 0.36) {
    const pt = acquireFromPool(this.particles, Particle, 450);
    pt.spawn({
      x,
      y,
      color: COLORS.ORANGE,
      life,
      ringMaxRadius: maxRadius,
      kind: 'explosion',
    });
  }

  spawnDebris(x, y, enemyType, count = 10) {
    const paletteByType = {
      SCOUT_DRONE: ['#ff2b9e', '#ff2a2a', '#cbd5e1', '#ff922e'],
      SHOOTER_DRONE: ['#d946ef', '#9333ea', '#00d8ff', '#cbd5e1'],
      VOID_CRUISER: ['#ef4444', '#ff922e', '#ffe14a', '#94a3b8'],
      ASTEROID_LARGE: ['#94a3b8', '#64748b', '#475569'],
      ASTEROID_SMALL: ['#94a3b8', '#64748b', '#475569'],
    };
    const colors = paletteByType[enemyType] || ['#cbd5e1', '#ff922e'];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = 70 + Math.random() * 170;
      const pt = acquireFromPool(this.particles, Particle, 450);
      pt.spawn({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        size: 3 + Math.floor(Math.random() * 3),
        color: colors[i % colors.length],
        life: 0.35 + Math.random() * 0.32,
        kind: 'debris',
      });
    }
  }

  spawnBurst(x, y, color, count = 8, speed = 150) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = speed * (0.35 + Math.random() * 0.75);
      const pt = acquireFromPool(this.particles, Particle, 450);
      pt.spawn({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        size: 2 + Math.random() * 2.5,
        color,
        life: 0.28 + Math.random() * 0.25,
      });
    }
  }

  spawnRing(x, y, color, maxRadius = 44) {
    const pt = acquireFromPool(this.particles, Particle, 450);
    pt.spawn({
      x,
      y,
      color,
      life: 0.32,
      isRing: true,
      ringMaxRadius: maxRadius,
    });
  }

  updateSettings(partial) {
    this.savedData = this.storage.updateSettings(partial);
    this.audio.applySettings(this.savedData.settings);
    this.ui.syncSettingsInputs(this.savedData.settings);
    this.ui.syncState(this.state, this.savedData.settings.touchMode);
  }

  resetRecords() {
    this.savedData = this.storage.resetRecords();
    this.ui.updateRecords(this.savedData);
  }

  destroy() {
    this.stopLoop();
  }
}
