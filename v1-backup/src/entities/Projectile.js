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
    this.variant = variant;
  }

  update(dt, worldWidth, worldHeight) {
    if (!this.active) return;
    this.prevX = this.x;
    this.prevY = this.y;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.life -= dt;

    if (
      this.life <= 0 ||
      this.x < -40 ||
      this.x > worldWidth + 40 ||
      this.y < -40 ||
      this.y > worldHeight + 40
    ) {
      this.active = false;
    }
  }
}
