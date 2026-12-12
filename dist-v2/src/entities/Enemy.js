import { DIFFICULTIES, ENEMY_TYPES } from '../config/constants.js?v=20261210-r5';

export class Enemy {
  constructor() {
    this.active = false;
    this.type = 'SCOUT_DRONE';
    this.x = 0;
    this.y = 0;
    this.vx = 0;
    this.vy = 0;
    this.angle = 0;
    this.rotSpeed = 0;
    this.radius = 18;
    this.hp = 20;
    this.maxHp = 20;
    this.speed = 100;
    this.damage = 15;
    this.score = 20;
    this.crystals = 1;
    this.salvage = 0;
    this.hasFrontShield = false;
    this.fireTimer = 1.5;
    this.hitFlashTimer = 0;
    this.telegraphTimer = 0;
    this.sniperChargeTimer = 0;
    this.sniperAimAngle = 0;
    this.swarmDashTimer = 0;
    this.hatchTimer = 0;
    this.strafeDir = 1;
    this.vertices = [];
  }

  spawn(typeKey, x, y, waveScale = 1, difficulty = 'MEDIUM', customAngle = null) {
    const def = ENEMY_TYPES[typeKey] || ENEMY_TYPES.SCOUT_DRONE;
    const profile = DIFFICULTIES[difficulty] || DIFFICULTIES.MEDIUM;
    this.active = true;
    this.type = typeKey;
    this.x = x;
    this.y = y;
    this.radius = def.radius;
    const hpSlope = profile.waveHpSlope ?? 0.14;
    const speedSlope = profile.waveSpeedSlope ?? 0.035;
    this.maxHp = Math.round(def.hp * profile.enemyHealth * (1 + (waveScale - 1) * hpSlope));
    this.hp = this.maxHp;
    this.speed = def.speed * profile.enemySpeed * (1 + Math.min(0.45, (waveScale - 1) * speedSlope));
    this.damage = Math.round(def.damage * profile.enemyDamage * (1 + (waveScale - 1) * 0.025));
    this.score = Math.round(def.score * (1 + (waveScale - 1) * 0.1));
    this.crystals = def.crystals;
    this.salvage = def.salvage || 0;
    this.hasFrontShield = Boolean(def.hasFrontShield);
    this.hitFlashTimer = 0;
    this.telegraphTimer = 0;
    this.sniperChargeTimer = 0;
    this.sniperAimAngle = 0;
    this.swarmDashTimer = 0;
    this.hatchTimer = typeKey === 'CARRIER_DRONE' ? 2.4 : 0;
    this.strafeDir = Math.random() < 0.5 ? -1 : 1;
    this.difficulty = difficulty;
    this.fireTimer = def.fireCooldown
      ? def.fireCooldown * profile.fireCooldownMult * (0.65 + Math.random() * 0.65)
      : 0;

    if (typeKey === 'ASTEROID_LARGE' || typeKey === 'ASTEROID_SMALL') {
      const driftAngle = customAngle !== null ? customAngle : Math.random() * Math.PI * 2;
      const spd = this.speed * (0.75 + Math.random() * 0.5);
      this.vx = Math.cos(driftAngle) * spd;
      this.vy = Math.sin(driftAngle) * spd;
      this.angle = Math.random() * Math.PI * 2;
      this.rotSpeed = (Math.random() - 0.5) * 1.8;
      this.generateAsteroidShape();
    } else {
      this.vx = 0;
      this.vy = 0;
      this.angle = 0;
      this.rotSpeed = 0;
    }
  }

  generateAsteroidShape() {
    const count = this.type === 'ASTEROID_LARGE' ? 11 : 8;
    this.vertices.length = 0;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const r = this.radius * (0.76 + Math.random() * 0.34);
      this.vertices.push({ x: Math.cos(a) * r, y: Math.sin(a) * r });
    }
  }

  getAttackPattern() {
    const isHard = this.difficulty === 'HARD';
    const isEasy = this.difficulty === 'EASY';

    if (this.type === 'VOID_CRUISER') {
      return {
        spread: isEasy ? [-0.12, 0.12] : isHard ? [-0.34, -0.17, 0, 0.17, 0.34] : [-0.22, 0, 0.22],
        speed: 320,
        damage: 16,
        radius: 6,
        life: 2.35,
        variant: 'DESTROYER',
      };
    }
    if (this.type === 'SHIELDED_VANGUARD') {
      return {
        spread: [-0.14, 0.14],
        speed: 280,
        damage: 13,
        radius: 5,
        life: 2.0,
        variant: 'FIGHTER',
      };
    }
    if (this.type === 'SNIPER_DRONE') {
      return {
        spread: [0],
        speed: 640,
        damage: 22,
        radius: 6,
        life: 1.85,
        variant: 'DESTROYER',
      };
    }
    if (this.type === 'SHOOTER_DRONE') {
      return {
        spread: isHard ? [-0.15, 0, 0.15] : [0],
        speed: 310,
        damage: 12,
        radius: 5,
        life: 2.15,
        variant: 'FIGHTER',
      };
    }
    return {
      spread: isHard ? [-0.08, 0.08] : [0],
      speed: 295,
      damage: 10,
      radius: 4,
      life: 1.9,
      variant: 'SCOUT',
    };
  }

  tryFireAtPlayer(dt, player, dist, onEnemyShoot) {
    if (!onEnemyShoot || !player || player.hp <= 0) return;
    const def = ENEMY_TYPES[this.type];
    if (!def?.fireCooldown) return;

    const profile = DIFFICULTIES[this.difficulty] || DIFFICULTIES.MEDIUM;
    const rangeMult = this.difficulty === 'HARD' ? 1.15 : 1;
    const maxRange = (def.attackRange || 640) * rangeMult;

    if (this.type === 'SNIPER_DRONE' && this.sniperChargeTimer > 0) {
      this.sniperChargeTimer -= dt;
      this.angle = this.sniperAimAngle;
      if (this.sniperChargeTimer <= 0) {
        const pattern = this.getAttackPattern();
        const a = this.sniperAimAngle;
        const spd = pattern.speed * profile.projectileSpeed;
        onEnemyShoot({
          x: this.x + Math.cos(a) * (this.radius + 6),
          y: this.y + Math.sin(a) * (this.radius + 6),
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          angle: a,
          damage: Math.round(pattern.damage * profile.enemyDamage),
          radius: pattern.radius,
          life: pattern.life,
          variant: pattern.variant,
        });
        this.fireTimer = def.fireCooldown * profile.fireCooldownMult;
      }
      return;
    }

    if (this.telegraphTimer > 0) {
      this.telegraphTimer -= dt;
      if (this.telegraphTimer <= 0) {
        const aimAngle = Math.atan2(player.y - this.y, player.x - this.x);
        const pattern = this.getAttackPattern();
        for (let i = 0; i < pattern.spread.length; i++) {
          const a = aimAngle + pattern.spread[i];
          const spd = pattern.speed * profile.projectileSpeed;
          onEnemyShoot({
            x: this.x + Math.cos(a) * (this.radius + 5),
            y: this.y + Math.sin(a) * (this.radius + 5),
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            angle: a,
            damage: Math.round(pattern.damage * profile.enemyDamage),
            radius: pattern.radius,
            life: pattern.life,
            variant: pattern.variant,
          });
        }
        this.fireTimer = def.fireCooldown * profile.fireCooldownMult * (0.85 + Math.random() * 0.3);
      }
      return;
    }

    this.fireTimer -= dt;
    if (this.fireTimer > 0 || dist > maxRange) return;

    if (this.type === 'SNIPER_DRONE') {
      this.sniperChargeTimer = this.difficulty === 'HARD' ? 0.65 : 0.85;
      this.sniperAimAngle = Math.atan2(player.y - this.y, player.x - this.x);
    } else {
      this.telegraphTimer = 0.24;
    }
  }

  update(dt, player, worldWidth, worldHeight, onEnemyShoot, onSpawnMinion = null) {
    if (!this.active) return;
    if (this.hitFlashTimer > 0) this.hitFlashTimer = Math.max(0, this.hitFlashTimer - dt);

    // Pure physical hazard: asteroids drift, rotate, bounce — no shooting projectiles
    if (this.type === 'ASTEROID_LARGE' || this.type === 'ASTEROID_SMALL') {
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.angle += this.rotSpeed * dt;

      const pad = 14 + this.radius;
      if (this.x < pad) {
        this.x = pad;
        this.vx = Math.abs(this.vx);
      } else if (this.x > worldWidth - pad) {
        this.x = worldWidth - pad;
        this.vx = -Math.abs(this.vx);
      }
      if (this.y < pad) {
        this.y = pad;
        this.vy = Math.abs(this.vy);
      } else if (this.y > worldHeight - pad) {
        this.y = worldHeight - pad;
        this.vy = -Math.abs(this.vy);
      }
      return;
    }

    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const dist = Math.hypot(dx, dy) || 1;
    const nx = dx / dist;
    const ny = dy / dist;

    if (this.type === 'SNIPER_DRONE' && this.sniperChargeTimer > 0) {
      // Hold steady while charging laser telegraph
      this.vx *= Math.exp(-8 * dt);
      this.vy *= Math.exp(-8 * dt);
      this.tryFireAtPlayer(dt, player, dist, onEnemyShoot);
      return;
    }

    this.angle = Math.atan2(dy, dx);

    if (this.type === 'KAMIKAZE_SWARMER') {
      if (dist < 220 && this.swarmDashTimer <= 0) {
        this.swarmDashTimer = 0.35;
      } else if (this.swarmDashTimer > 0) {
        this.swarmDashTimer = Math.max(0, this.swarmDashTimer - dt);
      }
      const dashBoost = dist < 210 ? 1.55 : 1;
      this.vx = nx * this.speed * dashBoost;
      this.vy = ny * this.speed * dashBoost;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      return;
    }

    if (this.type === 'CARRIER_DRONE') {
      this.hatchTimer -= dt;
      if (this.hatchTimer <= 0 && onSpawnMinion) {
        this.hatchTimer = this.difficulty === 'HARD' ? 3.4 : 4.5;
        onSpawnMinion('KAMIKAZE_SWARMER', this.x + nx * 24, this.y + ny * 24);
      }
    }

    if (this.type === 'SCOUT_DRONE') {
      const weave = this.difficulty === 'HARD' ? Math.sin(this.fireTimer * 4) * 0.28 : 0;
      this.vx = (nx - ny * weave) * this.speed;
      this.vy = (ny + nx * weave) * this.speed;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.tryFireAtPlayer(dt, player, dist, onEnemyShoot);
      return;
    }

    const def = ENEMY_TYPES[this.type];
    const preferred = (def.preferredRange || 300) * (this.difficulty === 'HARD' ? 0.85 : 1);
    let moveX = 0;
    let moveY = 0;

    if (dist > preferred + 35) {
      moveX = nx;
      moveY = ny;
    } else if (dist < preferred - 45) {
      moveX = -nx * 0.7;
      moveY = -ny * 0.7;
    } else {
      moveX = -ny * this.strafeDir * 0.85;
      moveY = nx * this.strafeDir * 0.85;
    }

    this.vx = moveX * this.speed;
    this.vy = moveY * this.speed;
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    if (this.type !== 'CARRIER_DRONE') {
      this.tryFireAtPlayer(dt, player, dist, onEnemyShoot);
    }
  }

  takeDamage(amount) {
    this.hp -= amount;
    this.hitFlashTimer = 0.08;
    if (this.hp <= 0) {
      this.active = false;
      return true;
    }
    return false;
  }
}
