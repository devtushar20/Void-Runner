export class Projectile {
  constructor() {
    this.active = false;
    this.x = 0;
    this.y = 0;
    this.prevX = 0;
    this.prevY = 0;
    this.vx = 0;
    this.vy = 0;
    this.radius = 4;
    this.damage = 10;
    this.angle = 0;
    this.life = 0;
    this.fromEnemy = false;
    this.isOverdrive = false;
    this.isRail = false;
    this.isHoming = false;
    this.pierceRemaining = 0;
    this.hitTargets = new Set();
    this.variant = 'DEFAULT';
  }

  spawn({
    x,
    y,
    vx,
    vy,
    damage,
    angle = null,
    radius = 4,
    life = 1.4,
    fromEnemy = false,
    isOverdrive = false,
    isRail = false,
    isHoming = false,
    pierceRemaining = 0,
    variant = 'DEFAULT',
  }) {
    this.active = true;
    this.x = x;
    this.y = y;
    this.prevX = x;
    this.prevY = y;
    this.vx = vx;
    this.vy = vy;
    this.damage = damage;
    this.angle = angle !== null ? angle : Math.atan2(vy, vx);
    this.radius = radius;
    this.life = life;
    this.fromEnemy = fromEnemy;
    this.isOverdrive = isOverdrive;
    this.isRail = isRail;
    this.isHoming = isHoming;
    this.pierceRemaining = pierceRemaining;
    this.hitTargets.clear();
    this.variant = variant;
  }

  update(dt, worldWidth, worldHeight, enemies = null, boss = null) {
    if (!this.active) return;

    if (this.isHoming && !this.fromEnemy) {
      let bestTarget = null;
      let bestDistSq = 680 * 680;
      if (boss && boss.active && boss.isVulnerable?.()) {
        const dx = boss.x - this.x;
        const dy = boss.y - this.y;
        const dSq = dx * dx + dy * dy;
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          bestTarget = boss;
        }
      }
      if (enemies) {
        for (let i = 0; i < enemies.length; i++) {
          const e = enemies[i];
          if (!e.active) continue;
          const dx = e.x - this.x;
          const dy = e.y - this.y;
          const dSq = dx * dx + dy * dy;
          if (dSq < bestDistSq) {
            bestDistSq = dSq;
            bestTarget = e;
          }
        }
      }
      if (bestTarget) {
        const desired = Math.atan2(bestTarget.y - this.y, bestTarget.x - this.x);
        let diff = desired - this.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        const turnRate = 7.5;
        this.angle += Math.max(-turnRate * dt, Math.min(turnRate * dt, diff));
        const spd = Math.hypot(this.vx, this.vy) || 440;
        this.vx = Math.cos(this.angle) * spd;
        this.vy = Math.sin(this.angle) * spd;
      }
    }

    this.prevX = this.x;
    this.prevY = this.y;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.life -= dt;

    if (
      this.life <= 0 ||
      this.x < -60 ||
      this.x > worldWidth + 60 ||
      this.y < -60 ||
      this.y > worldHeight + 60
    ) {
      this.active = false;
    }
  }
}
