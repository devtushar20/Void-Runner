import { PICKUP_TYPES } from '../config/constants.js?v=20261210-r5';

export class Pickup {
  constructor() {
    this.active = false;
    this.collected = false;
    this.rewarded = false;
    this.type = PICKUP_TYPES.CRYSTAL;
    this.x = 0;
    this.y = 0;
    this.vx = 0;
    this.vy = 0;
    this.radius = 10;
    this.value = 1;
    this.life = 18;
    this.phase = 0;
  }

  spawn(type, x, y, value = 1) {
    this.active = true;
    this.collected = false;
    this.rewarded = false;
    this.type = type;
    this.x = x;
    this.y = y;
    const angle = Math.random() * Math.PI * 2;
    const burst = 45 + Math.random() * 55;
    this.vx = Math.cos(angle) * burst;
    this.vy = Math.sin(angle) * burst;
    this.radius = type === PICKUP_TYPES.CRYSTAL ? 9 : type === PICKUP_TYPES.COIN ? 11 : 13;
    this.value = value;
    this.life = type === PICKUP_TYPES.CRYSTAL ? 20 : 18;
    this.phase = Math.random() * Math.PI * 2;
  }

  update(dt, player) {
    if (!this.active) return;
    this.life -= dt;
    this.phase += dt * 4.5;
    if (this.life <= 0) {
      this.active = false;
      return;
    }

    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const dist = Math.hypot(dx, dy) || 1;
    const magnetOn = player.magnetTimer > 0;

    let pullRadius = 0;
    if (this.type === PICKUP_TYPES.COIN) {
      pullRadius = magnetOn ? 480 : 0;
    } else if (this.type === PICKUP_TYPES.CRYSTAL) {
      pullRadius = magnetOn ? Math.max(480, player.magnetRadius) : player.magnetRadius;
    } else {
      pullRadius = 48;
    }

    if (dist < pullRadius) {
      const pullSpeed = magnetOn && (this.type === PICKUP_TYPES.COIN || this.type === PICKUP_TYPES.CRYSTAL) ? 620 : 480;
      const accel = pullSpeed * (1 - dist / (pullRadius * 1.35));
      this.vx += (dx / dist) * accel * dt * 9;
      this.vy += (dy / dist) * accel * dt * 9;
      const maxSpd = magnetOn ? 640 : 560;
      const spd = Math.hypot(this.vx, this.vy);
      if (spd > maxSpd) {
        this.vx = (this.vx / spd) * maxSpd;
        this.vy = (this.vy / spd) * maxSpd;
      }
    } else {
      const damp = Math.exp(-4.5 * dt);
      this.vx *= damp;
      this.vy *= damp;
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;
  }
}
