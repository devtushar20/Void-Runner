import { COLORS, PICKUP_TYPES, WORLD_CONFIG } from '../config/constants.js?v=20261210-r5';
import { drawBossSprite } from './BossArt.js';
import { drawEnemySprite, drawPixelCoin, drawPixelExplosion, drawPixelPickup } from './EnemyArt.js';
import { drawShipArt } from './ShipArt.js';

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.dpr = 1;
    this.width = 0;
    this.height = 0;
    this.stars = this.createStarfield(180);
    this.time = 0;
    this.arenaTransform = { scale: 1, offsetX: 0, offsetY: 0 };
  }

  createStarfield(count) {
    const stars = [];
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random(),
        y: Math.random(),
        size: i % 9 === 0 ? 3 : i % 4 === 0 ? 2 : 1,
        parallax: 0.15 + Math.random() * 0.45,
        tint: i % 7 === 0 ? COLORS.CYAN : i % 11 === 0 ? COLORS.GOLD : COLORS.WHITE,
      });
    }
    return stars;
  }

  resize(width, height, dpr) {
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    this.dpr = dpr;
    const targetW = Math.max(1, Math.floor(this.width * dpr));
    const targetH = Math.max(1, Math.floor(this.height * dpr));
    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
    }
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.ctx.imageSmoothingEnabled = false;
    this.updateArenaTransform();
  }

  updateArenaTransform() {
    const touchActive = document.body.classList.contains('touch-ui-active');
    const isLandscape = this.width > this.height;
    let padLeft = this.width < 560 ? 8 : 14;
    let padRight = padLeft;
    let padTop = padLeft;
    let padBottom = padLeft;

    if (touchActive) {
      if (isLandscape) {
        padLeft = 104;
        padRight = 166;
        padTop = 6;
        padBottom = 8;
      } else {
        padLeft = 8;
        padRight = 8;
        padTop = 6;
        padBottom = 108;
      }
    }

    const availW = Math.max(120, this.width - padLeft - padRight);
    const availH = Math.max(120, this.height - padTop - padBottom);
    const scale = Math.min(availW / WORLD_CONFIG.WIDTH, availH / WORLD_CONFIG.HEIGHT);
    const drawnW = WORLD_CONFIG.WIDTH * scale;
    const drawnH = WORLD_CONFIG.HEIGHT * scale;
    this.arenaTransform.scale = scale;
    this.arenaTransform.offsetX = padLeft + (availW - drawnW) * 0.5;
    this.arenaTransform.offsetY = padTop + (availH - drawnH) * 0.5;
  }

  worldToScreen(wx, wy) {
    const { scale, offsetX, offsetY } = this.arenaTransform;
    return {
      x: offsetX + wx * scale,
      y: offsetY + wy * scale,
    };
  }

  render({
    dt,
    camera,
    player,
    enemies,
    boss,
    projectiles,
    pickups,
    particles,
    shakeOffset,
    isMenuBackground,
    waveFlashTimer = 0,
    bossWarningActive = false,
  }) {
    this.time += dt;
    const ctx = this.ctx;

    ctx.fillStyle = COLORS.BG_DEEP;
    ctx.fillRect(0, 0, this.width, this.height);

    this.drawStarfield(ctx, camera.x, camera.y);

    if (isMenuBackground) {
      return;
    }

    this.updateArenaTransform();
    const { scale, offsetX, offsetY } = this.arenaTransform;

    ctx.save();
    ctx.translate(offsetX + shakeOffset.x, offsetY + shakeOffset.y);
    ctx.scale(scale, scale);

    this.drawArenaGridAndBounds(ctx, waveFlashTimer, bossWarningActive);
    this.drawPickups(ctx, pickups);
    this.drawProjectiles(ctx, projectiles);
    this.drawEnemies(ctx, enemies);
    if (boss && boss.active) {
      this.drawBoss(ctx, boss);
    }
    this.drawPlayer(ctx, player);
    this.drawParticles(ctx, particles);

    ctx.restore();

    // Brief retro pixel border flash when hull takes damage (no blur/gradients)
    if (player.hitFlashTimer > 0 && !player.lastHitAbsorbedByShield) {
      const b = 5;
      ctx.fillStyle = Math.floor(this.time * 40) % 2 === 0 ? '#ff2a2a' : '#ff922e';
      ctx.fillRect(0, 0, this.width, b);
      ctx.fillRect(0, this.height - b, this.width, b);
      ctx.fillRect(0, 0, b, this.height);
      ctx.fillRect(this.width - b, 0, b, this.height);
    }
  }

  drawStarfield(ctx, camX, camY) {
    for (let i = 0; i < this.stars.length; i++) {
      const s = this.stars[i];
      const sx = ((s.x * this.width - camX * s.parallax * 0.15) % this.width + this.width) % this.width;
      const sy = ((s.y * this.height - camY * s.parallax * 0.15) % this.height + this.height) % this.height;
      const on = Math.sin(this.time * 6 + i) > -0.35;
      ctx.fillStyle = on ? s.tint : '#3a3948';
      ctx.fillRect(Math.floor(sx), Math.floor(sy), s.size, s.size);
    }
  }

  drawArenaGridAndBounds(ctx, waveFlashTimer = 0, bossWarningActive = false) {
    const pad = WORLD_CONFIG.BOUNDARY_PADDING;
    const innerW = WORLD_CONFIG.WIDTH - pad * 2;
    const innerH = WORLD_CONFIG.HEIGHT - pad * 2;
    const grid = WORLD_CONFIG.GRID_SIZE;

    // Pure black arena interior
    ctx.fillStyle = '#000000';
    ctx.fillRect(pad, pad, innerW, innerH);

    ctx.strokeStyle = '#1b2033';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let x = pad + grid; x < WORLD_CONFIG.WIDTH - pad; x += grid) {
      ctx.moveTo(x, pad);
      ctx.lineTo(x, WORLD_CONFIG.HEIGHT - pad);
    }
    for (let y = pad + grid; y < WORLD_CONFIG.HEIGHT - pad; y += grid) {
      ctx.moveTo(pad, y);
      ctx.lineTo(WORLD_CONFIG.WIDTH - pad, y);
    }
    ctx.stroke();

    // Crisp cyan arena boundary (flashes on wave transition or boss warning)
    let borderColor = '#00d8ff';
    let borderWidth = 3;
    if (bossWarningActive) {
      borderColor = Math.floor(this.time * 10) % 2 === 0 ? '#ff2a2a' : '#ffe14a';
      borderWidth = 4;
    } else if (waveFlashTimer > 0) {
      borderColor = Math.floor(this.time * 24) % 2 === 0 ? '#ffffff' : '#ffe14a';
      borderWidth = 4;
    }
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = borderWidth;
    ctx.strokeRect(pad, pad, innerW, innerH);
  }

  drawPixelBrackets(ctx, halfSize, color, cornerLen = 9, thickness = 2.5) {
    const s = halfSize;
    ctx.fillStyle = color;
    ctx.fillRect(-s, -s, cornerLen, thickness);
    ctx.fillRect(-s, -s, thickness, cornerLen);
    ctx.fillRect(s - cornerLen, -s, cornerLen, thickness);
    ctx.fillRect(s - thickness, -s, thickness, cornerLen);
    ctx.fillRect(-s, s - thickness, cornerLen, thickness);
    ctx.fillRect(-s, s - cornerLen, thickness, cornerLen);
    ctx.fillRect(s - cornerLen, s - thickness, cornerLen, thickness);
    ctx.fillRect(s - thickness, s - cornerLen, thickness, cornerLen);
  }

  drawPlayer(ctx, player) {
    ctx.save();
    ctx.translate(Math.floor(player.x), Math.floor(player.y));

    if (player.shieldActivateTimer > 0) {
      const prog = 1 - player.shieldActivateTimer / 0.42;
      const r = Math.floor(32 + prog * 18);
      ctx.strokeStyle = Math.floor(this.time * 24) % 2 === 0 ? '#ffffff' : '#00d8ff';
      ctx.lineWidth = 3;
      ctx.strokeRect(-r, -r, r * 2, r * 2);
    }

    if (player.shieldHitTimer > 0) {
      const blink = Math.floor(this.time * 30) % 2 === 0;
      const r = 38;
      ctx.fillStyle = blink ? '#ffffff' : '#00d8ff';
      ctx.fillRect(-r, -r, r * 2, 3);
      ctx.fillRect(-r, r - 3, r * 2, 3);
      ctx.fillRect(-r, -r, 3, r * 2);
      ctx.fillRect(r - 3, -r, 3, r * 2);
    } else if (player.shield > 0) {
      this.drawPixelBrackets(ctx, 37, '#00d8ff', 10, 2.5);
    }

    if (player.magnetTimer > 0) {
      const mr = 46;
      const mCol = Math.floor(this.time * 10) % 2 === 0 ? '#e879f9' : '#9333ea';
      this.drawPixelBrackets(ctx, mr, mCol, 8, 2);
    }

    if (player.overdriveTimer > 0 || player.rapidFireTimer > 0) {
      this.drawPixelBrackets(ctx, 42, '#ffe14a', 11, 2.5);
    }
    if (player.damageBoostTimer > 0) {
      this.drawPixelBrackets(ctx, 44, '#ff2a2a', 9, 2);
    }

    ctx.rotate(player.angle);

    // Animated pixel rocket flames behind player engines (aligned to scale 2.6 ship)
    const speedRatio = Math.min(1.4, Math.hypot(player.vx, player.vy) / 260);
    const frame = Math.floor(this.time * 14) % 4;
    const isThrusting = speedRatio > 0.08 || player.boostTimer > 0;
    const flameLen = player.boostTimer > 0 ? 15 + (frame % 2) * 5 : isThrusting ? 8 + (frame % 3) * 3 : 4 + (frame % 2) * 2;
    const exhaustColor = player.boostTimer > 0 ? '#ffe14a' : '#ff922e';

    ctx.fillStyle = '#ff2a2a';
    ctx.fillRect(-33 - flameLen, -4, flameLen, 8);
    ctx.fillStyle = exhaustColor;
    ctx.fillRect(-33 - Math.max(3, flameLen - 4), -3, Math.max(3, flameLen - 4), 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-33, -2, 4, 4);

    if (isThrusting) {
      ctx.fillStyle = exhaustColor;
      ctx.fillRect(-31 - Math.floor(flameLen * 0.65), -12, Math.floor(flameLen * 0.65), 3);
      ctx.fillRect(-31 - Math.floor(flameLen * 0.65), 9, Math.floor(flameLen * 0.65), 3);
    }

    if (player.invulnTimer > 0 && Math.floor(this.time * 20) % 2 === 0) {
      ctx.globalAlpha = 0.55;
    }

    // +30% visual size: 26x24 sprite at scale 2.6 -> ~68x62px
    drawShipArt(ctx, player.shipId, { flash: player.hitFlashTimer > 0, scale: 2.6 });
    ctx.restore();
  }

  drawBoss(ctx, boss) {
    ctx.save();
    ctx.translate(Math.floor(boss.x), Math.floor(boss.y));
    drawBossSprite(ctx, boss, this.time);
    ctx.restore();
  }

  drawEnemies(ctx, enemies) {
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (!e.active) continue;

      ctx.save();
      ctx.translate(Math.floor(e.x), Math.floor(e.y));
      drawEnemySprite(ctx, e, this.time);
      ctx.restore();
    }
  }

  drawProjectiles(ctx, projectiles) {
    for (let i = 0; i < projectiles.length; i++) {
      const p = projectiles[i];
      if (!p.active) continue;

      const angle = Number.isFinite(p.angle) ? p.angle : Math.atan2(p.vy, p.vx);
      ctx.save();
      ctx.translate(Math.floor(p.x), Math.floor(p.y));
      ctx.rotate(angle);

      if (p.fromEnemy) {
        // Distinct visible orange/red/yellow enemy pixel projectiles with stepped trails
        if (p.variant === 'DESTROYER') {
          ctx.fillStyle = '#991b1b';
          ctx.fillRect(-20, -2, 6, 4);
          ctx.fillStyle = '#ff2a2a';
          ctx.fillRect(-14, -3, 7, 6);
          ctx.fillStyle = '#ff922e';
          ctx.fillRect(-7, -4, 14, 8);
          ctx.fillStyle = '#ffe14a';
          ctx.fillRect(0, -2, 7, 4);
        } else if (p.variant === 'FIGHTER') {
          ctx.fillStyle = '#9333ea';
          ctx.fillRect(-17, -2, 5, 4);
          ctx.fillStyle = '#ff2a2a';
          ctx.fillRect(-12, -3, 6, 6);
          ctx.fillStyle = '#ff922e';
          ctx.fillRect(-6, -3, 12, 6);
          ctx.fillStyle = '#ffe14a';
          ctx.fillRect(0, -1, 6, 2);
        } else {
          ctx.fillStyle = '#991b1b';
          ctx.fillRect(-15, -1, 4, 2);
          ctx.fillStyle = '#ff2a2a';
          ctx.fillRect(-10, -2, 6, 4);
          ctx.fillStyle = '#ff922e';
          ctx.fillRect(-4, -3, 10, 6);
          ctx.fillStyle = '#ffe14a';
          ctx.fillRect(1, -1, 5, 2);
        }
      } else {
        // Visible bright cyan player pixel projectiles with stepped blue/cyan trails
        const trailCol = p.isOverdrive ? '#ff922e' : '#266ef6';
        const mainCol = p.isOverdrive ? '#ffe14a' : '#00d8ff';
        ctx.fillStyle = trailCol;
        ctx.fillRect(-22, -1, 5, 2);
        ctx.fillRect(-16, -2, 6, 4);
        ctx.fillStyle = mainCol;
        ctx.fillRect(-10, -3, 18, 6);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-1, -1, 9, 2);
      }

      ctx.restore();
    }
  }

  drawPickups(ctx, pickups) {
    for (let i = 0; i < pickups.length; i++) {
      const item = pickups[i];
      if (!item.active) continue;
      if (item.life < 3 && Math.floor(this.time * 12) % 2 === 0) continue;

      ctx.save();
      ctx.translate(Math.floor(item.x), Math.floor(item.y));

      if (item.type === PICKUP_TYPES.COIN) {
        drawPixelCoin(ctx, this.time);
      } else if (item.type === PICKUP_TYPES.CRYSTAL) {
        ctx.fillStyle = COLORS.CYAN;
        ctx.fillRect(-4, -8, 8, 16);
        ctx.fillRect(-8, -4, 16, 8);
        ctx.fillStyle = COLORS.WHITE;
        ctx.fillRect(-2, -2, 4, 4);
      } else if (!drawPixelPickup(ctx, item.type, this.time)) {
        ctx.fillStyle = '#000000';
        ctx.fillRect(-10, -10, 20, 20);
        ctx.fillStyle = COLORS.GOLD;
        ctx.fillRect(-10, -10, 20, 4);
        ctx.fillRect(-10, 6, 20, 4);
        ctx.fillRect(-10, -10, 4, 20);
        ctx.fillRect(6, -10, 4, 20);
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('*', 0, 1);
      }

      ctx.restore();
    }
  }

  drawParticles(ctx, particles) {
    for (let i = 0; i < particles.length; i++) {
      const pt = particles[i];
      if (!pt.active) continue;
      const t = Math.max(0, pt.life / pt.maxLife);
      const progress = 1 - t;

      if (pt.kind === 'explosion') {
        drawPixelExplosion(ctx, pt.x, pt.y, progress, pt.ringMaxRadius);
        continue;
      }

      if (pt.kind === 'text') {
        ctx.save();
        ctx.font = 'bold 14px "Press Start 2P", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#000000';
        ctx.fillText(pt.text, Math.floor(pt.x) + 2, Math.floor(pt.y) + 2);
        ctx.fillStyle = pt.color;
        ctx.fillText(pt.text, Math.floor(pt.x), Math.floor(pt.y));
        ctx.restore();
        continue;
      }

      if (t < 0.2 && Math.floor(this.time * 20) % 2 === 0) continue;

      if (pt.kind === 'ring' || pt.isRing) {
        const radius = Math.floor(Math.max(2, pt.ringMaxRadius * progress));
        ctx.strokeStyle = pt.color;
        ctx.lineWidth = 2;
        ctx.strokeRect(Math.floor(pt.x - radius), Math.floor(pt.y - radius), radius * 2, radius * 2);
      } else if (pt.kind === 'debris') {
        ctx.fillStyle = pt.color;
        const size = Math.max(2, Math.floor(pt.size));
        ctx.fillRect(Math.floor(pt.x), Math.floor(pt.y), size, size);
      } else {
        ctx.fillStyle = pt.color;
        const size = Math.max(2, Math.floor(pt.size));
        ctx.fillRect(Math.floor(pt.x), Math.floor(pt.y), size, size);
      }
    }
  }
}
