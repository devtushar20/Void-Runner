import { BOSS_TIERS, DIFFICULTIES, WORLD_CONFIG } from '../config/constants.js?v=20261210-r5';
import { CollisionSystem } from '../systems/CollisionSystem.js';

export class Boss {
  constructor() {
    this.reset();
  }

  reset() {
    this.active = false;
    this.state = 'INACTIVE'; // 'INACTIVE' | 'ENTERING' | 'FIGHTING' | 'DEFEATING'
    this.bossNumber = 1;
    this.variant = 'DREADNOUGHT';
    this.name = 'CRIMSON DREADNOUGHT';
    this.phase = 1;
    this.x = 0;
    this.y = 0;
    this.targetY = 140;
    this.vx = 0;
    this.vy = 0;
    this.angle = Math.PI / 2;
    this.hitRadius = 52;
    this.hp = 760;
    this.maxHp = 760;
    this.speed = 110;
    this.damage = 28;
    this.bonusScore = 1500;
    this.bonusCoins = 120;
    this.difficulty = 'MEDIUM';
    this.hitFlashTimer = 0;

    this.patrolDir = 1;
    this.patrolPhase = 0;

    this.attackIndex = 0;
    this.attackCooldown = 1.4;
    this.burstRemaining = 0;
    this.burstIntervalTimer = 0;
    this.specialWarningTimer = 0;
    this.defeatTimer = 0;
    this.defeatExplosionTimer = 0;

    // Boss 1 Dreadnought: Twin Sweeping Lasers
    this.laserWarningTimer = 0;
    this.laserFireTimer = 0;
    this.laserSweepBaseAngle = Math.PI / 2;
    this.laserSweepDir = 1;
    this.laserAngles = [];

    // Boss 2 Valkyrie: Teleportation
    this.teleportWarningTimer = 0;
    this.teleportX = 0;
    this.teleportY = 0;

    // Boss 3 Titan: Destructible Shoulder Turrets & Bullet Curtain
    this.turrets = [];
    this.curtainRemaining = 0;
    this.curtainTickTimer = 0;
    this.curtainAngle = 0;
    this.summonCooldown = 5;
  }

  spawn(wave, difficulty = 'MEDIUM') {
    const profile = DIFFICULTIES[difficulty] || DIFFICULTIES.MEDIUM;
    const bossNumber = Math.max(1, Math.floor(wave / 5));
    const tierIndex = (bossNumber - 1) % BOSS_TIERS.length;
    const cycle = Math.floor((bossNumber - 1) / BOSS_TIERS.length);
    const tier = BOSS_TIERS[tierIndex];

    this.reset();
    this.active = true;
    this.state = 'ENTERING';
    this.bossNumber = bossNumber;
    this.variant = tier.variant;
    const suffix = cycle > 0 ? ` MK-${cycle + 1}` : '';
    this.name = `${tier.name}${suffix}`;
    this.difficulty = difficulty;

    this.hitRadius = tier.hitRadius;
    const cycleHpBonus = 1 + cycle * 0.55;
    this.maxHp = Math.round(tier.baseHp * cycleHpBonus * profile.bossHpMult);
    this.hp = this.maxHp;
    this.speed = tier.speed * (difficulty === 'HARD' ? 1.18 : difficulty === 'EASY' ? 0.82 : 1);
    this.damage = Math.round(tier.contactDamage * profile.enemyDamage);
    this.bonusScore = Math.round((tier.bonusScore + cycle * 1200) * profile.bossRewardMult);
    this.bonusCoins = Math.round((tier.bonusCoins + cycle * 90) * profile.bossRewardMult);

    this.x = WORLD_CONFIG.WIDTH * 0.5;
    this.y = -40;
    this.targetY = Math.min(180, Math.max(115, WORLD_CONFIG.HEIGHT * 0.22));
    this.angle = Math.PI / 2;
    this.attackCooldown = 1.05 * profile.bossCooldownMult;

    if (this.variant === 'TITAN') {
      const tHp = Math.round(this.maxHp * 0.16);
      this.turrets = [
        { id: 'LEFT', ox: -68, oy: 12, radius: 20, hp: tHp, maxHp: tHp, alive: true, flash: 0 },
        { id: 'RIGHT', ox: 68, oy: 12, radius: 20, hp: tHp, maxHp: tHp, alive: true, flash: 0 },
      ];
    }
  }

  isVulnerable() {
    if (!this.active) return false;
    if (this.state === 'FIGHTING') return true;
    return this.state === 'ENTERING' && this.y >= WORLD_CONFIG.BOUNDARY_PADDING + 24;
  }

  resolveTurretHit(x1, y1, px, py, pr, damage, onTurretDestroyed) {
    if (!this.active || this.variant !== 'TITAN' || !this.isVulnerable()) return false;
    for (let i = 0; i < this.turrets.length; i++) {
      const t = this.turrets[i];
      if (!t.alive) continue;
      const tx = this.x + t.ox;
      const ty = this.y + t.oy;
      if (CollisionSystem.segmentCircleOverlap(x1, y1, px, py, tx, ty, pr + t.radius)) {
        t.hp -= damage;
        t.flash = 0.08;
        if (t.hp <= 0) {
          t.alive = false;
          this.takeDamage(Math.round(this.maxHp * 0.08));
          onTurretDestroyed?.(tx, ty, t);
        }
        return true;
      }
    }
    return false;
  }

  takeDamage(amount, onPhaseChange = null) {
    if (!this.isVulnerable()) return false;
    const dmg = Number.isFinite(amount) ? Math.max(0, amount) : 0;
    if (dmg <= 0) return false;
    this.hp = Math.max(0, Math.min(this.maxHp, this.hp - dmg));
    this.hitFlashTimer = 0.08;

    if (this.phase === 1 && this.hp > 0 && this.hp <= this.maxHp * 0.5) {
      this.phase = 2;
      this.speed *= 1.24;
      onPhaseChange?.(this);
    }

    if (this.hp <= 0) {
      this.startDefeat();
      return true;
    }
    return false;
  }

  startDefeat() {
    this.state = 'DEFEATING';
    this.burstRemaining = 0;
    this.specialWarningTimer = 0;
    this.laserWarningTimer = 0;
    this.laserFireTimer = 0;
    this.teleportWarningTimer = 0;
    this.curtainRemaining = 0;
    this.defeatTimer = 2.1;
    this.defeatExplosionTimer = 0;
  }

  update(
    dt,
    player,
    { onShoot, onAttack, onSpecialWarning, onPhaseChange, onBeamHitPlayer, onSpawnMinion, onDefeatTick, onDefeatComplete } = {}
  ) {
    if (!this.active) return;
    if (this.hitFlashTimer > 0) this.hitFlashTimer = Math.max(0, this.hitFlashTimer - dt);
    for (let i = 0; i < this.turrets.length; i++) {
      if (this.turrets[i].flash > 0) this.turrets[i].flash = Math.max(0, this.turrets[i].flash - dt);
    }

    if (this.state === 'ENTERING') {
      this.y = Math.min(this.targetY, this.y + 240 * dt);
      if (player) this.angle = Math.atan2(player.y - this.y, player.x - this.x);
      if (this.y >= this.targetY) this.state = 'FIGHTING';
      return;
    }

    if (this.state === 'DEFEATING') {
      this.defeatTimer -= dt;
      this.defeatExplosionTimer -= dt;
      if (this.defeatExplosionTimer <= 0) {
        this.defeatExplosionTimer = 0.19;
        onDefeatTick?.(this);
      }
      if (this.defeatTimer <= 0) {
        this.active = false;
        this.state = 'INACTIVE';
        onDefeatComplete?.(this);
      }
      return;
    }

    if (!player || player.hp <= 0) return;

    const profile = DIFFICULTIES[this.difficulty] || DIFFICULTIES.MEDIUM;
    const phaseCdMult = this.phase === 2 ? 0.78 : 1;
    const minX = WORLD_CONFIG.BOUNDARY_PADDING + this.hitRadius + 24;
    const maxX = Math.max(minX + 20, WORLD_CONFIG.WIDTH - WORLD_CONFIG.BOUNDARY_PADDING - this.hitRadius - 24);

    // Patrol movement
    this.patrolPhase += dt * (this.variant === 'VALKYRIE' ? 2.1 : 1.4);
    const speedMult = this.specialWarningTimer > 0 || this.laserWarningTimer > 0 ? 0.25 : 1;
    this.x += this.patrolDir * this.speed * speedMult * dt;
    if (this.x <= minX) {
      this.x = minX;
      this.patrolDir = 1;
    } else if (this.x >= maxX) {
      this.x = maxX;
      this.patrolDir = -1;
    }
    if (this.teleportWarningTimer <= 0) {
      this.y = this.targetY + Math.sin(this.patrolPhase) * (this.variant === 'VALKYRIE' ? 38 : 24);
    }

    const desiredAngle = Math.atan2(player.y - this.y, player.x - this.x);
    let diff = desiredAngle - this.angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    this.angle += diff * Math.min(1, dt * 6);

    // Trigger Phase 2 transition if HP dropped externally (e.g. direct turret loss)
    if (this.phase === 1 && this.hp <= this.maxHp * 0.5) {
      this.phase = 2;
      this.speed *= 1.24;
      onPhaseChange?.(this);
    }

    // ---- BOSS 1: CRIMSON DREADNOUGHT TWIN SWEEPING LASERS ----
    if (this.laserWarningTimer > 0) {
      this.laserWarningTimer -= dt;
      if (this.laserWarningTimer <= 0) {
        this.laserFireTimer = this.phase === 2 ? 1.25 : 1.0;
        onAttack?.(this, 'SPECIAL');
      }
      return;
    }
    if (this.laserFireTimer > 0) {
      this.laserFireTimer -= dt;
      const sweepSpeed = (this.phase === 2 ? 1.25 : 0.88) * this.laserSweepDir;
      for (let k = 0; k < this.laserAngles.length; k++) {
        this.laserAngles[k] += sweepSpeed * dt;
        const a = this.laserAngles[k];
        const bx = this.x + Math.cos(a) * 1100;
        const by = this.y + Math.sin(a) * 1100;
        if (CollisionSystem.segmentCircleOverlap(this.x, this.y, bx, by, player.x, player.y, player.radius + 5)) {
          onBeamHitPlayer?.(Math.round(18 * profile.enemyDamage));
        }
      }
      if (this.laserFireTimer <= 0) {
        this.attackCooldown = 1.65 * profile.bossCooldownMult * phaseCdMult;
      }
      return;
    }

    // ---- BOSS 2: OBSIDIAN VALKYRIE TELEPORTATION ----
    if (this.teleportWarningTimer > 0) {
      this.teleportWarningTimer -= dt;
      if (this.teleportWarningTimer <= 0) {
        this.x = this.teleportX;
        this.y = this.teleportY;
        this.executeValkyrieBlades(player, profile, onShoot);
        onAttack?.(this, 'SPREAD');
        this.attackCooldown = 1.45 * profile.bossCooldownMult * phaseCdMult;
      }
      return;
    }

    // ---- BOSS 3: OMEGA TITAN ROTATING CURTAIN & DRONES ----
    if (this.variant === 'TITAN') {
      this.summonCooldown -= dt;
      if (this.summonCooldown <= 0 && onSpawnMinion) {
        this.summonCooldown = this.phase === 2 ? 5.2 : 6.8;
        onSpawnMinion('KAMIKAZE_SWARMER', this.x - 42, this.y + 36);
        onSpawnMinion('KAMIKAZE_SWARMER', this.x + 42, this.y + 36);
      }
    }

    if (this.curtainRemaining > 0) {
      this.curtainTickTimer -= dt;
      if (this.curtainTickTimer <= 0) {
        this.curtainTickTimer = this.phase === 2 ? 0.12 : 0.16;
        this.curtainRemaining -= 1;
        this.curtainAngle += 0.36;
        const arms = this.phase === 2 ? 4 : 3;
        for (let k = 0; k < arms; k++) {
          const a = this.curtainAngle + (k / arms) * Math.PI * 2;
          this.spawnBossBolt(a, 240 * profile.bossProjSpeedMult, 14, 6, 3.2, onShoot);
        }
        if (this.curtainRemaining % 3 === 0) onAttack?.(this, 'BURST');
        if (this.curtainRemaining <= 0) {
          this.attackCooldown = 1.6 * profile.bossCooldownMult * phaseCdMult;
        }
      }
      return;
    }

    // ---- SHARED SPECIAL WARNING ----
    if (this.specialWarningTimer > 0) {
      this.specialWarningTimer -= dt;
      if (this.specialWarningTimer <= 0) {
        this.executeSpecialAttack(player, profile, onShoot);
        onAttack?.(this, 'SPECIAL');
        this.attackCooldown = 1.85 * profile.bossCooldownMult * phaseCdMult;
      }
      return;
    }

    // ---- ACTIVE BURST ----
    if (this.burstRemaining > 0) {
      this.burstIntervalTimer -= dt;
      if (this.burstIntervalTimer <= 0) {
        this.burstIntervalTimer = this.difficulty === 'HARD' ? 0.14 : 0.18;
        this.burstRemaining -= 1;
        this.fireTargetedBolt(player, profile, onShoot, 0);
        onAttack?.(this, 'BURST');
        if (this.burstRemaining <= 0) {
          this.attackCooldown = 1.5 * profile.bossCooldownMult * phaseCdMult;
        }
      }
      return;
    }

    this.attackCooldown -= dt;
    if (this.attackCooldown <= 0) {
      this.chooseNextBossPattern(player, profile, onShoot, onAttack, onSpecialWarning);
    }
  }

  chooseNextBossPattern(player, profile, onShoot, onAttack, onSpecialWarning) {
    const idx = this.attackIndex++;
    if (this.variant === 'DREADNOUGHT') {
      const seq = ['MISSILES', 'LASER_SWEEP', 'SPREAD', 'SPECIAL'];
      const p = seq[idx % seq.length];
      if (p === 'LASER_SWEEP') {
        const base = Math.atan2(player.y - this.y, player.x - this.x);
        this.laserSweepDir = idx % 2 === 0 ? 1 : -1;
        this.laserAngles = [base - 0.55 * this.laserSweepDir, base + 0.15 * this.laserSweepDir];
        this.laserWarningTimer = this.difficulty === 'HARD' ? 0.55 : 0.72;
        onSpecialWarning?.(this, 'TWIN LASER SWEEP!');
      } else if (p === 'MISSILES') {
        const count = this.phase === 2 ? 5 : 3;
        const base = Math.atan2(player.y - this.y, player.x - this.x);
        for (let i = 0; i < count; i++) {
          const off = (i - (count - 1) / 2) * 0.28;
          this.spawnBossBolt(base + off, 250 * profile.bossProjSpeedMult, 15, 7, 3.2, onShoot);
        }
        onAttack?.(this, 'BURST');
        this.attackCooldown = 1.55 * profile.bossCooldownMult;
      } else if (p === 'SPREAD') {
        this.fireSpreadSalvo(player, profile, onShoot, onAttack);
      } else {
        this.specialWarningTimer = this.difficulty === 'HARD' ? 0.85 : 1.05;
        onSpecialWarning?.(this);
      }
      return;
    }

    if (this.variant === 'VALKYRIE') {
      const seq = ['TELEPORT_BLADES', 'BURST', 'SPREAD', 'SPECIAL'];
      const p = seq[idx % seq.length];
      if (p === 'TELEPORT_BLADES') {
        const minX = WORLD_CONFIG.BOUNDARY_PADDING + this.hitRadius + 30;
        const maxX = Math.max(minX + 40, WORLD_CONFIG.WIDTH - minX);
        this.teleportX = minX + Math.random() * (maxX - minX);
        this.teleportY = Math.max(100, Math.min(WORLD_CONFIG.HEIGHT * 0.42, 110 + Math.random() * 140));
        this.teleportWarningTimer = this.phase === 2 ? 0.42 : 0.58;
        onSpecialWarning?.(this, 'VALKYRIE BLINK!');
      } else if (p === 'BURST') {
        this.burstRemaining = this.phase === 2 ? 7 : 5;
        this.burstIntervalTimer = 0;
      } else if (p === 'SPREAD') {
        this.fireSpreadSalvo(player, profile, onShoot, onAttack);
      } else {
        this.specialWarningTimer = this.difficulty === 'HARD' ? 0.85 : 1.0;
        onSpecialWarning?.(this);
      }
      return;
    }

    // TITAN
    const seq = ['CURTAIN', 'TURRET_VOLLEY', 'SPREAD', 'SPECIAL'];
    const p = seq[idx % seq.length];
    if (p === 'CURTAIN') {
      this.curtainRemaining = this.phase === 2 ? 12 : 8;
      this.curtainTickTimer = 0;
    } else if (p === 'TURRET_VOLLEY') {
      const base = Math.atan2(player.y - this.y, player.x - this.x);
      for (let i = 0; i < this.turrets.length; i++) {
        const t = this.turrets[i];
        if (!t.alive) continue;
        for (const off of [-0.14, 0, 0.14]) {
          onShoot?.({
            x: this.x + t.ox,
            y: this.y + t.oy,
            vx: Math.cos(base + off) * 305 * profile.bossProjSpeedMult,
            vy: Math.sin(base + off) * 305 * profile.bossProjSpeedMult,
            angle: base + off,
            damage: Math.round(14 * profile.enemyDamage),
            radius: 6,
            life: 2.8,
            variant: 'DESTROYER',
          });
        }
      }
      onAttack?.(this, 'TARGETED');
      this.attackCooldown = 1.4 * profile.bossCooldownMult;
    } else if (p === 'SPREAD') {
      this.fireSpreadSalvo(player, profile, onShoot, onAttack);
    } else {
      this.specialWarningTimer = this.difficulty === 'HARD' ? 0.85 : 1.05;
      onSpecialWarning?.(this);
    }
  }

  fireSpreadSalvo(player, profile, onShoot, onAttack) {
    const count = this.difficulty === 'EASY' ? 5 : this.difficulty === 'HARD' ? 9 : 7;
    const arc = this.difficulty === 'HARD' ? 1.4 : 1.15;
    const baseAngle = Math.atan2(player.y - this.y, player.x - this.x);
    for (let i = 0; i < count; i++) {
      const offset = count === 1 ? 0 : (i / (count - 1) - 0.5) * arc;
      this.spawnBossBolt(baseAngle + offset, 265 * profile.bossProjSpeedMult, 14, 6, 3.0, onShoot);
    }
    onAttack?.(this, 'SPREAD');
    this.attackCooldown = 1.65 * profile.bossCooldownMult;
  }

  executeValkyrieBlades(player, profile, onShoot) {
    const base = Math.atan2(player.y - this.y, player.x - this.x);
    const arcs = this.phase === 2 ? [-0.45, -0.22, 0, 0.22, 0.45] : [-0.28, 0, 0.28];
    for (const off of arcs) {
      this.spawnBossBolt(base + off, 330 * profile.bossProjSpeedMult, 15, 7, 2.8, onShoot, 'FIGHTER');
    }
  }

  fireTargetedBolt(player, profile, onShoot, angleOffset = 0) {
    const aim = Math.atan2(player.y - this.y, player.x - this.x) + angleOffset;
    this.spawnBossBolt(aim, 325 * profile.bossProjSpeedMult, 14, 6, 2.8, onShoot);
  }

  executeSpecialAttack(player, profile, onShoot) {
    const ringCount = (this.difficulty === 'EASY' ? 10 : this.difficulty === 'HARD' ? 16 : 12) + (this.phase === 2 ? 4 : 0);
    const baseAim = Math.atan2(player.y - this.y, player.x - this.x);
    for (let i = 0; i < ringCount; i++) {
      const a = baseAim + (i / ringCount) * Math.PI * 2;
      this.spawnBossBolt(a, 235 * profile.bossProjSpeedMult, 16, 7, 3.3, onShoot);
    }
    for (const off of [-0.12, 0, 0.12]) {
      this.spawnBossBolt(baseAim + off, 315 * profile.bossProjSpeedMult, 18, 7, 3.0, onShoot);
    }
  }

  spawnBossBolt(angle, speed, baseDamage, radius, life, onShoot, variant = 'DESTROYER') {
    if (!onShoot) return;
    const profile = DIFFICULTIES[this.difficulty] || DIFFICULTIES.MEDIUM;
    onShoot({
      x: this.x + Math.cos(angle) * (this.hitRadius * 0.72),
      y: this.y + Math.sin(angle) * (this.hitRadius * 0.72),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      angle,
      damage: Math.round(baseDamage * profile.enemyDamage),
      radius,
      life,
      variant,
    });
  }
}
