import { setWorldDimensions, WORLD_CONFIG } from '../config/constants.js?v=20261210-r5';

export class ArenaManager {
  constructor() {
    this.mode = 'FIXED'; // 'FIXED' | 'SCROLLING'
    this.stations = [];
    this.wormholes = [];
    this.nebulaZones = [];
  }

  reset() {
    this.mode = 'FIXED';
    this.stations = [];
    this.wormholes = [];
    this.nebulaZones = [];
  }

  getModeForWave(wave) {
    if (wave <= 2 || wave % 5 === 0) return 'FIXED';
    return 'SCROLLING';
  }

  configureForWave(wave, viewportW, viewportH, player, onModeChanged) {
    const nextMode = this.getModeForWave(wave);
    const prevMode = this.mode;
    const oldW = WORLD_CONFIG.WIDTH;
    const oldH = WORLD_CONFIG.HEIGHT;

    this.mode = nextMode;
    setWorldDimensions(viewportW || 1200, viewportH || 720, nextMode);

    if (player && (oldW !== WORLD_CONFIG.WIDTH || oldH !== WORLD_CONFIG.HEIGHT)) {
      const rx = player.x / Math.max(1, oldW);
      const ry = player.y / Math.max(1, oldH);
      const pad = WORLD_CONFIG.BOUNDARY_PADDING + player.radius + 16;
      player.x = Math.max(pad, Math.min(WORLD_CONFIG.WIDTH - pad, rx * WORLD_CONFIG.WIDTH));
      player.y = Math.max(pad, Math.min(WORLD_CONFIG.HEIGHT - pad, ry * WORLD_CONFIG.HEIGHT));
    }

    if (nextMode === 'SCROLLING') {
      this.populateSectorFeatures(wave);
    } else {
      this.stations = [];
      this.wormholes = [];
      this.nebulaZones = [];
    }

    if (prevMode !== nextMode) {
      onModeChanged?.(nextMode);
    }
    return nextMode;
  }

  populateSectorFeatures(wave) {
    const w = WORLD_CONFIG.WIDTH;
    const h = WORLD_CONFIG.HEIGHT;

    this.stations = [
      { id: 1, x: w * 0.25, y: h * 0.28, radius: 34, hp: 90 + wave * 12, maxHp: 90 + wave * 12, active: true, hitFlash: 0 },
      { id: 2, x: w * 0.76, y: h * 0.72, radius: 34, hp: 90 + wave * 12, maxHp: 90 + wave * 12, active: true, hitFlash: 0 },
    ];

    this.wormholes = [
      { x: w * 0.78, y: h * 0.24, radius: 32, pulse: 0 },
      { x: w * 0.22, y: h * 0.74, radius: 32, pulse: Math.PI },
    ];

    this.nebulaZones = [
      { x: w * 0.5, y: h * 0.5, radius: 135, color: '#133b8c', accent: '#00d8ff' },
      { x: w * 0.34, y: h * 0.62, radius: 110, color: '#3b0764', accent: '#d946ef' },
    ];
  }

  update(dt, { player, projectiles, onStationDestroyed }) {
    if (this.mode !== 'SCROLLING') return;

    for (let i = 0; i < this.wormholes.length; i++) {
      this.wormholes[i].pulse += dt * 3.5;
    }

    // Check Nebula shield boost when inside
    if (player && player.hp > 0) {
      for (let i = 0; i < this.nebulaZones.length; i++) {
        const nz = this.nebulaZones[i];
        if ((player.x - nz.x) ** 2 + (player.y - nz.y) ** 2 <= nz.radius * nz.radius) {
          if (player.shield < player.maxShield) {
            player.shield = Math.min(player.maxShield, player.shield + 4.5 * dt);
          }
          break;
        }
      }
    }

    // Abandoned stations can be broken by player shots for Salvage & Crystals
    for (let s = 0; s < this.stations.length; s++) {
      const st = this.stations[s];
      if (!st.active) continue;
      if (st.hitFlash > 0) st.hitFlash = Math.max(0, st.hitFlash - dt);

      for (let p = 0; p < projectiles.length; p++) {
        const pr = projectiles[p];
        if (!pr.active || pr.fromEnemy) continue;
        if ((pr.x - st.x) ** 2 + (pr.y - st.y) ** 2 <= (st.radius + pr.radius) ** 2) {
          if (pr.pierceRemaining > 0) pr.pierceRemaining -= 1;
          else pr.active = false;
          st.hp -= pr.damage;
          st.hitFlash = 0.08;
          if (st.hp <= 0) {
            st.active = false;
            onStationDestroyed?.(st);
            break;
          }
        }
      }
    }
  }

  drawEnvironment(ctx, time) {
    if (this.mode === 'FIXED') {
      // Tactical fixed-arena corner markers
      const pad = WORLD_CONFIG.BOUNDARY_PADDING;
      const w = WORLD_CONFIG.WIDTH;
      const h = WORLD_CONFIG.HEIGHT;
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(pad + 6, pad + 6, 18, 4);
      ctx.fillRect(pad + 6, pad + 6, 4, 18);
      ctx.fillRect(w - pad - 24, pad + 6, 18, 4);
      ctx.fillRect(w - pad - 10, pad + 6, 4, 18);
      ctx.fillRect(pad + 6, h - pad - 10, 18, 4);
      ctx.fillRect(pad + 6, h - pad - 24, 4, 18);
      ctx.fillRect(w - pad - 24, h - pad - 10, 18, 4);
      ctx.fillRect(w - pad - 10, h - pad - 24, 4, 18);
      return;
    }

    // 1. Nebula pixel cloud zones
    for (let i = 0; i < this.nebulaZones.length; i++) {
      const nz = this.nebulaZones[i];
      const r = nz.radius;
      ctx.fillStyle = nz.color;
      ctx.fillRect(Math.floor(nz.x - r * 0.7), Math.floor(nz.y - r * 0.45), Math.floor(r * 1.4), Math.floor(r * 0.9));
      ctx.fillRect(Math.floor(nz.x - r * 0.45), Math.floor(nz.y - r * 0.7), Math.floor(r * 0.9), Math.floor(r * 1.4));
      ctx.strokeStyle = nz.accent;
      ctx.lineWidth = 2;
      ctx.strokeRect(Math.floor(nz.x - r * 0.7), Math.floor(nz.y - r * 0.45), Math.floor(r * 1.4), Math.floor(r * 0.9));
    }

    // 2. Wormholes
    for (let i = 0; i < this.wormholes.length; i++) {
      const wh = this.wormholes[i];
      const wx = Math.floor(wh.x);
      const wy = Math.floor(wh.y);
      const step = Math.floor(time * 8 + i) % 3;
      const rOuter = 28 - step * 4;
      ctx.strokeStyle = '#9333ea';
      ctx.lineWidth = 3;
      ctx.strokeRect(wx - rOuter, wy - rOuter, rOuter * 2, rOuter * 2);
      ctx.strokeStyle = '#00d8ff';
      ctx.lineWidth = 2;
      ctx.strokeRect(wx - 14 + step * 2, wy - 14 + step * 2, (14 - step * 2) * 2, (14 - step * 2) * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(wx - 3, wy - 3, 6, 6);
    }

    // 3. Abandoned Salvage Stations
    for (let i = 0; i < this.stations.length; i++) {
      const st = this.stations[i];
      if (!st.active) continue;
      const sx = Math.floor(st.x);
      const sy = Math.floor(st.y);
      ctx.fillStyle = st.hitFlash > 0 ? '#ffffff' : '#334155';
      ctx.fillRect(sx - 26, sy - 10, 52, 20);
      ctx.fillRect(sx - 10, sy - 26, 20, 52);
      ctx.fillStyle = st.hitFlash > 0 ? '#ffffff' : '#64748b';
      ctx.fillRect(sx - 16, sy - 16, 32, 32);
      ctx.fillStyle = '#ff922e';
      ctx.fillRect(sx - 6, sy - 6, 12, 12);
      ctx.fillStyle = '#ffe14a';
      ctx.fillRect(sx - 2, sy - 2, 4, 4);
    }
  }
}
