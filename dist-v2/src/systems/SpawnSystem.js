import { BOSS_INTERVAL, DIFFICULTIES, WORLD_CONFIG } from '../config/constants.js?v=20261210-r5';

export class SpawnSystem {
  constructor() {
    this.reset();
  }

  reset(difficulty = 'MEDIUM') {
    this.wave = 1;
    this.difficulty = DIFFICULTIES[difficulty] ? difficulty : 'MEDIUM';
    this.profile = DIFFICULTIES[this.difficulty];
    this.phase = 'PREP'; // 'PREP' | 'BOSS_WARNING' | 'ACTIVE' | 'BOSS_DEFEAT'
    this.phaseTimer = 0.7;
    this.spawnTimer = 0.2;
    this.waveSpawned = 0;
    this.waveQuota = this.computeWaveQuota(1);
    this.bossSpawnedForWave = false;
    this.initialBurstPending = true;
    this.initialCount = this.rollInitialCount();
  }

  isBossWave(wave = this.wave) {
    return wave > 0 && wave % BOSS_INTERVAL === 0;
  }

  computeWaveQuota(wave) {
    if (this.isBossWave(wave)) return 0;
    const base = this.profile.waveQuotaBase ?? 7;
    const perWave = this.profile.waveQuotaPerWave ?? 3;
    return Math.min(44, base + (wave - 1) * perWave);
  }

  rollInitialCount() {
    const min = this.profile.initialMin;
    const max = this.profile.initialMax;
    const waveBonus = Math.floor((this.wave - 1) * (this.profile.id === 'HARD' ? 1.5 : 0.8));
    return min + Math.floor(Math.random() * (max - min + 1)) + waveBonus;
  }

  getMaxActive() {
    return Math.min(
      this.profile.id === 'HARD' ? 28 : 20,
      Math.round(this.profile.maxActiveBase + Math.max(0, this.wave - 1) * this.profile.maxActiveScale)
    );
  }

  getSpawnInterval() {
    return Math.max(0.28, this.profile.spawnInterval - (this.wave - 1) * this.profile.intervalScale);
  }

  onBossDefeated() {
    if (this.phase === 'BOSS_DEFEAT') return;
    this.phase = 'BOSS_DEFEAT';
  }

  advanceToNextWave(onWavePrep) {
    this.wave += 1;
    this.waveSpawned = 0;
    this.waveQuota = this.computeWaveQuota(this.wave);
    this.bossSpawnedForWave = false;
    this.initialBurstPending = true;
    this.initialCount = Math.min(this.getMaxActive(), this.rollInitialCount());
    this.phase = 'PREP';
    this.phaseTimer = this.isBossWave(this.wave) ? 1.6 : 2.1;
    onWavePrep?.(this.wave);
  }

  update(dt, player, activeEnemyCount, callbacks = {}) {
    const {
      onWavePrep,
      onWaveActive,
      onBossWarning,
      onSpawnBoss,
      onSpawnEnemy,
    } = callbacks;

    if (this.phase === 'PREP') {
      this.phaseTimer -= dt;
      if (this.phaseTimer <= 0) {
        if (this.isBossWave(this.wave)) {
          this.phase = 'BOSS_WARNING';
          this.phaseTimer = 2.3;
          this.bossSpawnedForWave = false;
          onBossWarning?.(this.wave);
        } else {
          this.phase = 'ACTIVE';
          this.initialBurstPending = true;
          this.spawnTimer = 0.12;
          onWaveActive?.(this.wave);
        }
      }
      return;
    }

    if (this.phase === 'BOSS_WARNING') {
      this.phaseTimer -= dt;
      if (this.phaseTimer <= 0) {
        this.phase = 'ACTIVE';
        if (!this.bossSpawnedForWave) {
          this.bossSpawnedForWave = true;
          onSpawnBoss?.(this.wave);
        }
      }
      return;
    }

    if (this.phase === 'BOSS_DEFEAT') {
      return;
    }

    // ACTIVE phase
    if (this.isBossWave(this.wave)) {
      return;
    }

    const remainingToSpawn = Math.max(0, this.waveQuota - this.waveSpawned);
    if (remainingToSpawn === 0) {
      if (activeEnemyCount === 0) {
        this.advanceToNextWave(onWavePrep);
      }
      return;
    }

    const maxActive = this.getMaxActive();
    if (activeEnemyCount >= maxActive) return;

    if (this.initialBurstPending) {
      this.initialBurstPending = false;
      const burst = Math.min(this.initialCount, remainingToSpawn, maxActive - activeEnemyCount);
      for (let i = 0; i < burst; i++) {
        const type = this.pickEnemyType();
        const pos = this.getSpawnPosition(player);
        onSpawnEnemy?.(type, pos.x, pos.y, this.getWaveScale());
        this.waveSpawned++;
      }
      return;
    }

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = this.getSpawnInterval();
      if (activeEnemyCount >= maxActive || this.waveSpawned >= this.waveQuota) return;
      const type = this.pickEnemyType();
      const pos = this.getSpawnPosition(player);
      onSpawnEnemy?.(type, pos.x, pos.y, this.getWaveScale());
      this.waveSpawned++;
    }
  }

  getWaveScale() {
    return this.wave;
  }

  pickEnemyType() {
    const r = Math.random();
    const shooterChance = Math.min(
      0.62,
      this.profile.shooterChance + Math.max(0, this.wave - 2) * 0.05
    );

    if (this.wave === 1) {
      if (r < 0.42) return 'ASTEROID_LARGE';
      if (r < 0.68) return 'ASTEROID_SMALL';
      return 'SCOUT_DRONE';
    }

    if (this.wave >= 3 && r < 0.14) return 'KAMIKAZE_SWARMER';
    if (this.wave >= 3 && r < 0.25) return 'SHIELDED_VANGUARD';
    if (this.wave >= 4 && r < 0.34) return 'SNIPER_DRONE';
    if (this.wave >= 6 && r < 0.4) return 'CARRIER_DRONE';

    if (this.wave >= this.profile.eliteFromWave && r < Math.min(0.5, 0.41 + (this.wave - 2) * 0.02)) {
      return 'VOID_CRUISER';
    }

    if (r < shooterChance + 0.35 && (this.wave >= 2 || this.profile.id === 'HARD')) {
      return 'SHOOTER_DRONE';
    }
    if (r < shooterChance + 0.58) return 'SCOUT_DRONE';
    if (r < shooterChance + 0.8) return 'ASTEROID_LARGE';
    return 'ASTEROID_SMALL';
  }

  getSpawnPosition(player) {
    const pad = WORLD_CONFIG.BOUNDARY_PADDING + 34;
    const minX = pad;
    const maxX = Math.max(pad + 40, WORLD_CONFIG.WIDTH - pad);
    const minY = pad;
    const maxY = Math.max(pad + 40, WORLD_CONFIG.HEIGHT - pad);

    let bestPos = { x: minX, y: minY };
    let bestDist = -1;

    for (let attempt = 0; attempt < 16; attempt++) {
      const side = Math.floor(Math.random() * 4);
      let x;
      let y;
      if (side === 0) {
        x = minX + Math.random() * (maxX - minX);
        y = minY + Math.random() * 28;
      } else if (side === 1) {
        x = minX + Math.random() * (maxX - minX);
        y = maxY - Math.random() * 28;
      } else if (side === 2) {
        x = minX + Math.random() * 28;
        y = minY + Math.random() * (maxY - minY);
      } else {
        x = maxX - Math.random() * 28;
        y = minY + Math.random() * (maxY - minY);
      }

      const d = Math.hypot(x - player.x, y - player.y);
      if (d >= 210) {
        return { x, y };
      }
      if (d > bestDist) {
        bestDist = d;
        bestPos = { x, y };
      }
    }

    return bestPos;
  }
}
