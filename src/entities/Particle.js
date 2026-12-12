export class Particle {
  constructor() {
    this.active = false;
    this.x = 0;
    this.y = 0;
    this.vx = 0;
    this.vy = 0;
    this.size = 3;
    this.color = '#00f3ff';
    this.life = 0;
    this.maxLife = 0.5;
    this.isRing = false;
    this.ringMaxRadius = 40;
    this.kind = 'pixel';
    this.text = '';
  }

  spawn({
    x,
    y,
    vx = 0,
    vy = 0,
    size = 3,
    color = '#00f3ff',
    life = 0.4,
    isRing = false,
    ringMaxRadius = 45,
    kind = null,
    text = '',
  }) {
    this.active = true;
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.size = size;
    this.color = color;
    this.life = life;
    this.maxLife = life;
    this.isRing = isRing;
    this.ringMaxRadius = ringMaxRadius;
    this.kind = kind || (isRing ? 'ring' : 'pixel');
    this.text = text;
  }

  update(dt) {
    if (!this.active) return;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (this.kind !== 'text') {
      this.vx *= Math.exp(-2.8 * dt);
      this.vy *= Math.exp(-2.8 * dt);
    }
    this.life -= dt;
    if (this.life <= 0) {
      this.active = false;
    }
  }
}
