import { BOSS_TIERS, DIFFICULTIES, WORLD_CONFIG } from '../config/constants.js?v=20261210-r5';

const ATTACK_SEQUENCE = ['TARGETED', 'SPREAD', 'BURST', 'SPECIAL'];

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
    this.attackCooldown = 1.1 * profile.bossCooldownMult;
  }

  isVulnerable() {
    if (!this.active) return false;
    if (this.state === 'FIGHTING') return true;
    // Accept hits as soon as the boss visibly enters the playable arena during entrance glide
    return this.state === 'ENTERING' && this.y >= WORLD_CONFIG.BOUNDARY_PADDING + 24;
  }

  takeDamage(amount) {
    if (!this.isVulnerable()) return false;
    const dmg = Number.isFinite(amount) ? Math.max(0, amount) : 0;
    if (dmg <= 0) return false;
    this.hp = Math.max(0, Math.min(this.maxHp, this.hp - dmg));
    this.hitFlashTimer = 0.08;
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
    this.defeatTimer = 2.1;
    this.defeatExplosionTimer = 0;
  }

  update(dt, player, { onShoot, onAttack, onSpecialWarning, onDefeatTick, onDefeatComplete } = {}) {
    if (!this.active) return;
    if (this.hitFlashTimer > 0) this.hitFlashTimer = Math.max(0, this.hitFlashTimer - dt);

    if (this.state === 'ENTERING') {
      const enterSpeed = 240;
      this.y = Math.min(this.targetY, this.y + enterSpeed * dt);
      if (player) {
        this.angle = Math.atan2(player.y - this.y, player.x - this.x);
      }
      if (this.y >= this.targetY) {
        this.state = 'FIGHTING';
      }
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

    // FIGHTING state
    if (!player || player.hp <= 0) return;

    const profile = DIFFICULTIES[this.difficulty] || DIFFICULTIES.MEDIUM;
    const minX = WORLD_CONFIG.BOUNDARY_PADDING + this.hitRadius + 24;
    const maxX = Math.max(minX + 20, WORLD_CONFIG.WIDTH - WORLD_CONFIG.BOUNDARY_PADDING - this.hitRadius - 24);

    // Smooth patrol across the upper-mid arena
    this.patrolPhase += dt * 1.4;
    const speedMult = this.specialWarningTimer > 0 ? 0.35 : 1;
    this.x += this.patrolDir * this.speed * speedMult * dt;
    if (this.x <= minX) {
      this.x = minX;
      this.patrolDir = 1;
    } else if (this.x >= maxX) {
      this.x = maxX;
      this.patrolDir = -1;
    }
    this.y = this.targetY + Math.sin(this.patrolPhase) * 26;

    // Aim smoothly toward player's current position
    const desiredAngle = Math.atan2(player.y - this.y, player.x - this.x);
    let diff = desiredAngle - this.angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    this.angle += diff * Math.min(1, dt * 6);

    // 1. Handle active SPECIAL telegraph countdown
    if (this.specialWarningTimer > 0) {
      this.specialWarningTimer -= dt;
      if (this.specialWarningTimer <= 0) {
        this.executeSpecialAttack(player, profile, onShoot);
        onAttack?.(this, 'SPECIAL');
        this.attackCooldown = 2.1 * profile.bossCooldownMult;
      }
      return;
    }

    // 2. Handle active BURST sequence
    if (this.burstRemaining > 0) {
      this.burstIntervalTimer -= dt;
      if (this.burstIntervalTimer <= 0) {
        this.burstIntervalTimer = this.difficulty === 'HARD' ? 0.14 : 0.18;
        this.burstRemaining -= 1;
        this.fireTargetedBolt(player, profile, onShoot, 0);
        onAttack?.(this, 'BURST');
        if (this.burstRemaining <= 0) {
          this.attackCooldown = 1.65 * profile.bossCooldownMult;
        }
      }
      return;
    }

    // 3. Cooldown between attacks
    this.attackCooldown -= dt;
    if (this.attackCooldown <= 0) {
      const pattern = ATTACK_SEQUENCE[this.attackIndex % ATTACK_SEQUENCE.length];
      this.attackIndex += 1;
      this.startPattern(pattern, player, profile, onShoot, onAttack, onSpecialWarning);
    }
  }

  startPattern(pattern, player, profile, onShoot, onAttack, onSpecialWarning) {
    if (pattern === 'SPREAD') {
      const count = this.difficulty === 'EASY' ? 5 : this.difficulty === 'HARD' ? 9 : 7;
      const arc = this.difficulty === 'HARD' ? 1.4 : 1.15;
      const baseAngle = Math.atan2(player.y - this.y, player.x - this.x);
      for (let i = 0; i < count; i++) {
        const offset = count === 1 ? 0 : (i / (count - 1) - 0.5) * arc;
        this.spawnBossBolt(baseAngle + offset, 265 * profile.bossProjSpeedMult, 14, 6, 3.0, onShoot);
      }
      onAttack?.(this, 'SPREAD');
      this.attackCooldown = 1.75 * profile.bossCooldownMult;
    } else if (pattern === 'TARGETED') {
      const offsets = this.difficulty === 'EASY' ? [-0.07, 0.07] : this.difficulty === 'HARD' ? [-0.14, -0.05, 0.05, 0.14] : [-0.1, 0, 0.1];
      for (const off of offsets) {
        this.fireTargetedBolt(player, profile, onShoot, off);
      }
      onAttack?.(this, 'TARGETED');
      this.attackCooldown = 1.55 * profile.bossCooldownMult;
    } else if (pattern === 'BURST') {
      this.burstRemaining = this.difficulty === 'EASY' ? 4 : this.difficulty === 'HARD' ? 8 : 6;
      this.burstIntervalTimer = 0;
    } else if (pattern === 'SPECIAL') {
      this.specialWarningTimer = this.difficulty === 'HARD' ? 0.9 : 1.1;
      onSpecialWarning?.(this);
    }
  }

  fireTargetedBolt(player, profile, onShoot, angleOffset = 0) {
    const aim = Math.atan2(player.y - this.y, player.x - this.x) + angleOffset;
    this.spawnBossBolt(aim, 325 * profile.bossProjSpeedMult, 14, 6, 2.8, onShoot);
  }

  executeSpecialAttack(player, profile, onShoot) {
    // 1. Radial Nova ring with generous gaps
    const ringCount = this.difficulty === 'EASY' ? 10 : this.difficulty === 'HARD' ? 16 : 12;
    const baseAim = Math.atan2(player.y - this.y, player.x - this.x);
    for (let i = 0; i < ringCount; i++) {
      const a = baseAim + (i / ringCount) * Math.PI * 2;
      this.spawnBossBolt(a, 230 * profile.bossProjSpeedMult, 16, 7, 3.3, onShoot);
    }
    // 2. Center aimed triple lance
    for (const off of [-0.12, 0, 0.12]) {
      this.spawnBossBolt(baseAim + off, 315 * profile.bossProjSpeedMult, 18, 7, 3.0, onShoot);
    }
  }

  spawnBossBolt(angle, speed, baseDamage, radius, life, onShoot) {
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
      variant: 'DESTROYER',
    });
  }
}

