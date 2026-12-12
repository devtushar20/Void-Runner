import { PLAYER_DEFAULTS, SHIPS, WORLD_CONFIG } from '../config/constants.js?v=20261210-r5';

export class Player {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = WORLD_CONFIG.WIDTH / 2;
    this.y = WORLD_CONFIG.HEIGHT / 2;
    this.vx = 0;
    this.vy = 0;
    this.angle = -Math.PI / 2;
    this.radius = PLAYER_DEFAULTS.RADIUS;

    this.maxHp = PLAYER_DEFAULTS.MAX_HP;
    this.hp = this.maxHp;
    this.maxShield = PLAYER_DEFAULTS.MAX_SHIELD;
    this.shield = this.maxShield;
    this.shieldRegenRate = PLAYER_DEFAULTS.SHIELD_REGEN_RATE;
    this.timeSinceDamage = PLAYER_DEFAULTS.SHIELD_REGEN_DELAY;

    this.baseSpeed = PLAYER_DEFAULTS.BASE_SPEED;
    this.speedLevel = 1;
    this.weaponLevel = 1;
    this.damageMult = 1;
    this.projectileSpeedMult = 1;
    this.fireRateMult = 1;
    this.magnetRadius = PLAYER_DEFAULTS.MAGNET_RADIUS;
    this.crystalScoreMult = 1;
    this.damageTakenMult = 1;
    this.xpMult = 1;
    this.basePierce = 0;

    this.level = 1;
    this.xp = 0;
    this.xpToNext = 12;

    this.fireTimer = 0;
    this.invulnTimer = 0;
    this.hitFlashTimer = 0;
    this.shieldHitTimer = 0;
    this.shieldActivateTimer = 0;
    this.lastHitAbsorbedByShield = false;
    this.overdriveTimer = 0;
    this.rapidFireTimer = 0;
    this.damageBoostTimer = 0;
    this.magnetTimer = 0;

    this.boostTimer = 0;
    this.boostCooldownTimer = 0;
    this.boostCooldownMax = PLAYER_DEFAULTS.BOOST_COOLDOWN;
    this.boostDirX = 0;
    this.boostDirY = -1;

    this.skillCooldownTimer = 0;
    this.skillCooldownMax = 11;

    this.weapons = {
      railLevel: 0,
      arcLevel: 0,
      missileLevel: 0,
      orbitalLevel: 0,
      shockwaveLevel: 0,
    };

    this.upgradeLevels = {};
    this.shipId = 'SHARKFIN';
    this.projectileDamage = PLAYER_DEFAULTS.PROJECTILE_DAMAGE;
  }

  applyShip(shipId) {
    const ship = SHIPS[shipId] || SHIPS.SHARKFIN;
    this.shipId = ship.id;
    this.maxHp = ship.maxHp;
    this.hp = this.maxHp;
    this.maxShield = ship.maxShield;
    this.shield = this.maxShield;
    this.baseSpeed = ship.baseSpeed;
    this.projectileDamage = ship.projectileDamage;
    this.fireRateMult = ship.fireRate / PLAYER_DEFAULTS.FIRE_RATE;
    this.damageMult = 1;
    this.weaponLevel = ship.id === 'NOVAWING' || ship.id === 'SOLARIS_PRIME' ? 2 : 1;
    this.skillCooldownMax = ship.skillCooldown || 11;
    this.skillCooldownTimer = 0;
    this.xpMult = ship.id === 'SHARKFIN' ? 1.15 : 1;
    this.boostCooldownMax = ship.id === 'SHARKFIN' ? PLAYER_DEFAULTS.BOOST_COOLDOWN * 0.85 : PLAYER_DEFAULTS.BOOST_COOLDOWN;
    this.basePierce = ship.id === 'SPECTRE_X' ? 2 : ship.id === 'NOVAWING' ? 1 : 0;
    this.damageTakenMult = ship.id === 'IRONCOMET' ? 0.8 : 1;
    if (ship.id === 'IRONCOMET') {
      this.shieldRegenRate = PLAYER_DEFAULTS.SHIELD_REGEN_RATE * 1.25;
    }
    if (ship.id === 'SOLARIS_PRIME') {
      this.weapons.orbitalLevel = Math.max(1, this.weapons.orbitalLevel);
    }
  }

  get moveSpeed() {
    const overdriveBonus = this.overdriveTimer > 0 ? 1.25 : 1;
    return this.baseSpeed * overdriveBonus;
  }

  get effectiveFireRate() {
    const overdriveBonus = this.overdriveTimer > 0 ? 1.45 : 1;
    const rapidBonus = this.rapidFireTimer > 0 ? 1.65 : 1;
    return PLAYER_DEFAULTS.FIRE_RATE * this.fireRateMult * overdriveBonus * rapidBonus;
  }

  get effectiveDamageMult() {
    const boostBonus = this.damageBoostTimer > 0 ? 1.6 : 1;
    return this.damageMult * boostBonus;
  }

  get boostReadyRatio() {
    if (this.boostCooldownTimer <= 0) return 1;
    return Math.max(0, 1 - this.boostCooldownTimer / this.boostCooldownMax);
  }

  get skillReadyRatio() {
    if (this.skillCooldownTimer <= 0) return 1;
    return Math.max(0, 1 - this.skillCooldownTimer / Math.max(1, this.skillCooldownMax));
  }

  update(dt, moveVec, boostPressed, aimVec, isShooting, onShoot, onBoost) {
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    if (this.hitFlashTimer > 0) this.hitFlashTimer = Math.max(0, this.hitFlashTimer - dt);
    if (this.shieldHitTimer > 0) this.shieldHitTimer = Math.max(0, this.shieldHitTimer - dt);
    if (this.shieldActivateTimer > 0) this.shieldActivateTimer = Math.max(0, this.shieldActivateTimer - dt);
    if (this.overdriveTimer > 0) this.overdriveTimer = Math.max(0, this.overdriveTimer - dt);
    if (this.rapidFireTimer > 0) this.rapidFireTimer = Math.max(0, this.rapidFireTimer - dt);
    if (this.damageBoostTimer > 0) this.damageBoostTimer = Math.max(0, this.damageBoostTimer - dt);
    if (this.magnetTimer > 0) this.magnetTimer = Math.max(0, this.magnetTimer - dt);
    if (this.skillCooldownTimer > 0) {
      this.skillCooldownTimer = Math.max(0, this.skillCooldownTimer - dt);
    }
    if (this.boostCooldownTimer > 0) {
      this.boostCooldownTimer = Math.max(0, this.boostCooldownTimer - dt);
    }

    // Shield regeneration
    this.timeSinceDamage += dt;
    if (this.timeSinceDamage >= PLAYER_DEFAULTS.SHIELD_REGEN_DELAY && this.shield < this.maxShield) {
      this.shield = Math.min(this.maxShield, this.shield + this.shieldRegenRate * dt);
    }

    // Trigger boost dash
    if (boostPressed && this.boostCooldownTimer <= 0 && this.boostTimer <= 0) {
      this.boostTimer = PLAYER_DEFAULTS.BOOST_DURATION;
      this.boostCooldownTimer = this.boostCooldownMax;
      this.invulnTimer = Math.max(this.invulnTimer, PLAYER_DEFAULTS.BOOST_DURATION * 0.85);
      if (Math.hypot(moveVec.x, moveVec.y) > 0.1) {
        const len = Math.hypot(moveVec.x, moveVec.y);
        this.boostDirX = moveVec.x / len;
        this.boostDirY = moveVec.y / len;
      } else {
        this.boostDirX = Math.cos(this.angle);
        this.boostDirY = Math.sin(this.angle);
      }
      onBoost?.();
    }

    // Movement physics
    if (this.boostTimer > 0) {
      this.boostTimer = Math.max(0, this.boostTimer - dt);
      const speed = this.moveSpeed * PLAYER_DEFAULTS.BOOST_SPEED_MULT;
      this.vx = this.boostDirX * speed;
      this.vy = this.boostDirY * speed;
    } else {
      const targetVx = moveVec.x * this.moveSpeed;
      const targetVy = moveVec.y * this.moveSpeed;
      const blend = 1 - Math.exp(-PLAYER_DEFAULTS.DAMPING * dt);
      this.vx += (targetVx - this.vx) * blend;
      this.vy += (targetVy - this.vy) * blend;
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Arena boundary clamp
    const pad = WORLD_CONFIG.BOUNDARY_PADDING + this.radius;
    if (this.x < pad) {
      this.x = pad;
      this.vx = Math.max(0, this.vx);
    } else if (this.x > WORLD_CONFIG.WIDTH - pad) {
      this.x = WORLD_CONFIG.WIDTH - pad;
      this.vx = Math.min(0, this.vx);
    }
    if (this.y < pad) {
      this.y = pad;
      this.vy = Math.max(0, this.vy);
    } else if (this.y > WORLD_CONFIG.HEIGHT - pad) {
      this.y = WORLD_CONFIG.HEIGHT - pad;
      this.vy = Math.min(0, this.vy);
    }

    if (aimVec?.active) {
      const desiredAngle = Math.atan2(aimVec.y, aimVec.x);
      let diff = desiredAngle - this.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.angle += diff * Math.min(1, dt * 16);
    }

    this.fireTimer -= dt;
    if (isShooting && this.fireTimer <= 0) {
      this.fireTimer = 1 / this.effectiveFireRate;
      this.fireWeapons(onShoot);
    }
  }

  fireWeapons(onShoot) {
    const baseAngle = this.angle;
    const speed = PLAYER_DEFAULTS.PROJECTILE_SPEED * this.projectileSpeedMult;
    const dmg = (this.projectileDamage || PLAYER_DEFAULTS.PROJECTILE_DAMAGE) * this.effectiveDamageMult;
    const muzzleDist = this.radius + 8;

    const shots = [];
    const tier = Math.min(6, this.weaponLevel);

    if (tier === 1) {
      shots.push({ offset: 0, angleOffset: 0 });
    } else if (tier === 2) {
      shots.push({ offset: -7, angleOffset: 0 }, { offset: 7, angleOffset: 0 });
    } else if (tier === 3) {
      shots.push(
        { offset: 0, angleOffset: 0 },
        { offset: -6, angleOffset: -0.11 },
        { offset: 6, angleOffset: 0.11 }
      );
    } else if (tier === 4) {
      shots.push(
        { offset: -6, angleOffset: -0.02 },
        { offset: 6, angleOffset: 0.02 },
        { offset: -10, angleOffset: -0.16 },
        { offset: 10, angleOffset: 0.16 }
      );
    } else if (tier === 5) {
      shots.push(
        { offset: 0, angleOffset: 0 },
        { offset: -7, angleOffset: -0.09 },
        { offset: 7, angleOffset: 0.09 },
        { offset: -11, angleOffset: -0.2 },
        { offset: 11, angleOffset: 0.2 }
      );
    } else {
      shots.push(
        { offset: -5, angleOffset: -0.03 },
        { offset: 5, angleOffset: 0.03 },
        { offset: -9, angleOffset: -0.13 },
        { offset: 9, angleOffset: 0.13 },
        { offset: -13, angleOffset: -0.24 },
        { offset: 13, angleOffset: 0.24 }
      );
    }

    const perpX = -Math.sin(baseAngle);
    const perpY = Math.cos(baseAngle);

    for (let i = 0; i < shots.length; i++) {
      const s = shots[i];
      const fireAngle = baseAngle + s.angleOffset;
      const sx = this.x + Math.cos(baseAngle) * muzzleDist + perpX * s.offset;
      const sy = this.y + Math.sin(baseAngle) * muzzleDist + perpY * s.offset;
      onShoot({
        x: sx,
        y: sy,
        vx: Math.cos(fireAngle) * speed,
        vy: Math.sin(fireAngle) * speed,
        damage: dmg,
        angle: fireAngle,
        isOverdrive: this.overdriveTimer > 0,
        pierceRemaining: this.basePierce,
      });
    }
  }

  takeDamage(amount) {
    if (this.invulnTimer > 0) return false;

    this.timeSinceDamage = 0;
    this.invulnTimer = PLAYER_DEFAULTS.INVULN_TIME;
    this.hitFlashTimer = 0.16;

    let remaining = Math.max(1, Math.round(amount * (this.damageTakenMult || 1)));
    let absorbed = 0;
    if (this.shield > 0) {
      absorbed = Math.min(this.shield, remaining);
      this.shield -= absorbed;
      remaining -= absorbed;
    }
    this.lastHitAbsorbedByShield = absorbed > 0;
    if (absorbed > 0) {
      this.shieldHitTimer = 0.26;
    }
    if (remaining > 0) {
      this.hp = Math.max(0, this.hp - remaining);
    }
    return true;
  }

  addXp(amount) {
    this.xp += amount * (this.xpMult || 1);
    let leveledUp = false;
    if (this.xp >= this.xpToNext) {
      this.xp -= this.xpToNext;
      this.level += 1;
      this.xpToNext = Math.floor(12 + this.level * 9 + Math.pow(this.level, 1.25));
      leveledUp = true;
    }
    return leveledUp;
  }
}
