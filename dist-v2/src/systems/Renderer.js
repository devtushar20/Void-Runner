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

  updateArenaTransform(camera = null) {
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

    if (WORLD_CONFIG.ARENA_MODE === 'SCROLLING' && camera) {
      const refW = !isLandscape && this.width < 960 ? 560 : 1200;
      const refH = !isLandscape && this.width < 960 ? 880 : 720;
      const scale = Math.min(availW / refW, availH / refH);
      const viewW = availW / scale;
      const viewH = availH / scale;
      const maxCamX = Math.max(viewW * 0.5, WORLD_CONFIG.WIDTH - viewW * 0.5);
      const maxCamY = Math.max(viewH * 0.5, WORLD_CONFIG.HEIGHT - viewH * 0.5);
      const clampedX = Math.max(viewW * 0.5, Math.min(maxCamX, camera.x));
      const clampedY = Math.max(viewH * 0.5, Math.min(maxCamY, camera.y));
      this.arenaTransform.scale = scale;
      this.arenaTransform.offsetX = padLeft + availW * 0.5 - clampedX * scale;
      this.arenaTransform.offsetY = padTop + availH * 0.5 - clampedY * scale;
      this.arenaTransform.clipRect = { x: padLeft, y: padTop, w: availW, h: availH };
      return;
    }

    const scale = Math.min(availW / WORLD_CONFIG.WIDTH, availH / WORLD_CONFIG.HEIGHT);
    const drawnW = WORLD_CONFIG.WIDTH * scale;
    const drawnH = WORLD_CONFIG.HEIGHT * scale;
    this.arenaTransform.scale = scale;
    this.arenaTransform.offsetX = padLeft + (availW - drawnW) * 0.5;
    this.arenaTransform.offsetY = padTop + (availH - drawnH) * 0.5;
    this.arenaTransform.clipRect = null;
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
    weaponSystem = null,
    arenaManager = null,
    onboarding = null,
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

    this.updateArenaTransform(camera);
    const { scale, offsetX, offsetY, clipRect } = this.arenaTransform;

    ctx.save();
    if (clipRect) {
      ctx.beginPath();
      ctx.rect(clipRect.x, clipRect.y, clipRect.w, clipRect.h);
      ctx.clip();
    }
    ctx.translate(offsetX + shakeOffset.x, offsetY + shakeOffset.y);
    ctx.scale(scale, scale);

    this.drawArenaGridAndBounds(ctx, waveFlashTimer, bossWarningActive, arenaManager);
    if (arenaManager) {
      arenaManager.drawEnvironment(ctx, this.time);
    }
    this.drawPickups(ctx, pickups);
    this.drawProjectiles(ctx, projectiles);
    this.drawEnemies(ctx, enemies);
    if (boss && boss.active) {
      this.drawBoss(ctx, boss);
    }
    this.drawPlayer(ctx, player);
    if (weaponSystem) {
      this.drawWeaponEffects(ctx, player, weaponSystem);
    }
    this.drawParticles(ctx, particles);
    if (onboarding?.active) {
      this.drawOnboardingPrompts(ctx, player, pickups, enemies, onboarding);
    }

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
      const r = 37;
      ctx.fillStyle = blink ? '#ffffff' : '#00d8ff';
      ctx.fillRect(-r, -r, r * 2, 3);
      ctx.fillRect(-r, r - 3, r * 2, 3);
      ctx.fillRect(-r, -r, 3, r * 2);
      ctx.fillRect(r - 3, -r, 3, r * 2);
    } else if (player.shield > 0) {
      const auraCol =
        player.overdriveTimer > 0 || player.rapidFireTimer > 0
          ? '#ffe14a'
          : player.damageBoostTimer > 0
            ? '#ff2a2a'
            : '#00d8ff';
      this.drawPixelBrackets(ctx, 36, auraCol, 9, 2.5);
    }

    // Compact corner pips for active timed buffs instead of overlapping bracket boxes
    const buffPips = [];
    if (player.rapidFireTimer > 0 || player.overdriveTimer > 0) buffPips.push('#ffe14a');
    if (player.damageBoostTimer > 0) buffPips.push('#ff2a2a');
    if (player.magnetTimer > 0) buffPips.push('#e879f9');
    for (let i = 0; i < buffPips.length; i++) {
      ctx.fillStyle = buffPips[i];
      ctx.fillRect(-10 + i * 8, -42, 5, 4);
    }

    ctx.rotate(player.angle);

    // Animated pixel rocket flames behind player engines aligned to ship silhouette
    const exhaustMap = {
      SHARKFIN: { x: -33, sideY: 10 },
      NOVAWING: { x: -31, sideY: 11 },
      IRONCOMET: { x: -30, sideY: 12 },
      SPECTRE_X: { x: -31, sideY: 11 },
      SOLARIS_PRIME: { x: -30, sideY: 12 },
    };
    const ex = exhaustMap[player.shipId] || exhaustMap.SHARKFIN;
    const speedRatio = Math.min(1.4, Math.hypot(player.vx, player.vy) / 260);
    const frame = Math.floor(this.time * 14) % 4;
    const isThrusting = speedRatio > 0.08 || player.boostTimer > 0;
    const flameLen = player.boostTimer > 0 ? 15 + (frame % 2) * 5 : isThrusting ? 8 + (frame % 3) * 3 : 4 + (frame % 2) * 2;
    const exhaustColor = player.boostTimer > 0 ? '#ffe14a' : '#ff922e';

    ctx.fillStyle = '#ff2a2a';
    ctx.fillRect(ex.x - flameLen, -4, flameLen, 8);
    ctx.fillStyle = exhaustColor;
    ctx.fillRect(ex.x - Math.max(3, flameLen - 4), -3, Math.max(3, flameLen - 4), 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(ex.x, -2, 4, 4);

    if (isThrusting) {
      ctx.fillStyle = exhaustColor;
      ctx.fillRect(ex.x + 2 - Math.floor(flameLen * 0.65), -ex.sideY, Math.floor(flameLen * 0.65), 3);
      ctx.fillRect(ex.x + 2 - Math.floor(flameLen * 0.65), ex.sideY - 3, Math.floor(flameLen * 0.65), 3);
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
      } else if (p.isRail) {
        ctx.fillStyle = '#00d8ff';
        ctx.fillRect(-32, -3, 36, 6);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-26, -1, 34, 2);
      } else if (p.isHoming) {
        ctx.fillStyle = '#ff2a2a';
        ctx.fillRect(-14, -2, 6, 4);
        ctx.fillStyle = '#ff922e';
        ctx.fillRect(-8, -3, 12, 6);
        ctx.fillStyle = '#ffe14a';
        ctx.fillRect(2, -2, 5, 4);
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

  drawWeaponEffects(ctx, player, weaponSystem) {
    // 1. Orbital Defense Drones
    const orbitals = weaponSystem.getOrbitalPositions(player);
    for (let i = 0; i < orbitals.length; i++) {
      const o = orbitals[i];
      const ox = Math.floor(o.x);
      const oy = Math.floor(o.y);
      ctx.fillStyle = '#00d8ff';
      ctx.fillRect(ox - 6, oy - 6, 12, 12);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(ox - 3, oy - 3, 6, 6);
      ctx.fillStyle = '#ffe14a';
      ctx.fillRect(ox - 1, oy - 1, 2, 2);
    }

    // 2. Chain Arc Pixel Lightning
    const arcs = weaponSystem.arcEffects || [];
    for (let i = 0; i < arcs.length; i++) {
      const arc = arcs[i];
      ctx.strokeStyle = Math.floor(this.time * 30) % 2 === 0 ? '#00d8ff' : '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let p = 0; p < arc.points.length; p++) {
        const pt = arc.points[p];
        if (p === 0) ctx.moveTo(pt.x, pt.y);
        else {
          const prev = arc.points[p - 1];
          const midX = (prev.x + pt.x) * 0.5 + (Math.random() - 0.5) * 20;
          const midY = (prev.y + pt.y) * 0.5 + (Math.random() - 0.5) * 20;
          ctx.lineTo(midX, midY);
          ctx.lineTo(pt.x, pt.y);
        }
      }
      ctx.stroke();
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
        const fontPx = Math.round(Math.max(12, 11 / Math.max(0.35, this.arenaTransform.scale)));
        ctx.save();
        ctx.font = `bold ${fontPx}px "Press Start 2P", monospace`;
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

  drawOnboardingPrompts(ctx, player, pickups, enemies, onboarding) {
    const pulse = Math.floor(this.time * 4) % 2 === 0;
    const stage = onboarding.stage;

    if (stage === 'MOVE') {
      const r = 34 + (pulse ? 4 : 0);
      ctx.fillStyle = pulse ? '#00d8ff' : '#ffe14a';
      // 4 directional pixel chevrons around player
      ctx.fillRect(Math.floor(player.x - 4), Math.floor(player.y - r), 8, 4);
      ctx.fillRect(Math.floor(player.x - 2), Math.floor(player.y - r - 4), 4, 4);
      ctx.fillRect(Math.floor(player.x - 4), Math.floor(player.y + r), 8, 4);
      ctx.fillRect(Math.floor(player.x - 2), Math.floor(player.y + r + 4), 4, 4);
      ctx.fillRect(Math.floor(player.x - r - 4), Math.floor(player.y - 4), 4, 8);
      ctx.fillRect(Math.floor(player.x - r - 8), Math.floor(player.y - 2), 4, 4);
      ctx.fillRect(Math.floor(player.x + r), Math.floor(player.y - 4), 4, 8);
      ctx.fillRect(Math.floor(player.x + r + 4), Math.floor(player.y - 2), 4, 4);
      return;
    }

    if (stage === 'SHOOT') {
      // Visual aim reticle forward along facing angle + highlight nearest hostile
      const dist = 62;
      const rx = Math.floor(player.x + Math.cos(player.angle) * dist);
      const ry = Math.floor(player.y + Math.sin(player.angle) * dist);
      ctx.save();
      ctx.translate(rx, ry);
      this.drawPixelBrackets(ctx, pulse ? 10 : 8, '#ffe14a', 5, 2);
      ctx.restore();

      let nearest = null;
      let bestDist = Infinity;
      for (let i = 0; i < enemies.length; i++) {
        const e = enemies[i];
        if (!e.active) continue;
        const d = (e.x - player.x) ** 2 + (e.y - player.y) ** 2;
        if (d < bestDist) {
          bestDist = d;
          nearest = e;
        }
      }
      if (nearest) {
        ctx.save();
        ctx.translate(Math.floor(nearest.x), Math.floor(nearest.y));
        this.drawPixelBrackets(ctx, Math.max(18, nearest.radius + 8), pulse ? '#ff2a2a' : '#ffe14a', 6, 2);
        ctx.restore();
      }
      return;
    }

    if (stage === 'COLLECT') {
      let nearestPickup = null;
      let bestDist = Infinity;
      for (let i = 0; i < pickups.length; i++) {
        const p = pickups[i];
        if (!p.active) continue;
        const d = (p.x - player.x) ** 2 + (p.y - player.y) ** 2;
        if (d < bestDist) {
          bestDist = d;
          nearestPickup = p;
        }
      }
      if (nearestPickup) {
        ctx.save();
        ctx.translate(Math.floor(nearestPickup.x), Math.floor(nearestPickup.y));
        this.drawPixelBrackets(ctx, pulse ? 18 : 15, '#00d8ff', 6, 2.5);
        ctx.restore();

        const ang = Math.atan2(nearestPickup.y - player.y, nearestPickup.x - player.x);
        const ax = Math.floor(player.x + Math.cos(ang) * 42);
        const ay = Math.floor(player.y + Math.sin(ang) * 42);
        ctx.fillStyle = pulse ? '#00d8ff' : '#ffffff';
        ctx.fillRect(ax - 3, ay - 3, 6, 6);
      }
    }
  }
}
