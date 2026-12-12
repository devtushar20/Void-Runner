import { WORLD_CONFIG } from '../config/constants.js?v=20261210-r5';

export class WeaponSystem {
  constructor() {
    this.reset();
  }

  reset() {
    this.railTimer = 0.5;
    this.arcTimer = 0.8;
    this.missileTimer = 1.0;
    this.shockwaveTimer = 2.0;
    this.orbitAngle = 0;
    this.orbitalZapCooldown = 0;
    this.orbitalBlockCooldown = 0;
    this.arcEffects = []; // { points: [{x,y}], life, maxLife, color }
  }

  getOrbitalPositions(player) {
    const count = Math.max(0, Math.min(3, player.weapons?.orbitalLevel || 0));
    const list = [];
    const orbitRadius = 56;
    for (let i = 0; i < count; i++) {
      const a = this.orbitAngle + (i / count) * Math.PI * 2;
      list.push({
        x: player.x + Math.cos(a) * orbitRadius,
        y: player.y + Math.sin(a) * orbitRadius,
      });
    }
    return list;
  }

  update(
    dt,
    {
      player,
      isShooting,
      enemies,
      boss,
      projectiles,
      onSpawnProjectile,
      onDamageEnemy,
      onDamageBoss,
      onShockwaveFx,
      onWeaponSfx,
    }
  ) {
    for (let i = this.arcEffects.length - 1; i >= 0; i--) {
      this.arcEffects[i].life -= dt;
      if (this.arcEffects[i].life <= 0) {
        this.arcEffects.splice(i, 1);
      }
    }

    if (!player || player.hp <= 0) return;

    const w = player.weapons || {};

    // 1. Piercing Rail (fires aligned with manual player aim while shooting)
    if (w.railLevel > 0) {
      this.railTimer = Math.max(0, this.railTimer - dt);
      if (isShooting && this.railTimer <= 0) {
        this.railTimer = Math.max(0.65, 1.7 - w.railLevel * 0.25);
        const speed = 1220;
        const angle = player.angle;
        const dmg = (26 + w.railLevel * 12) * player.effectiveDamageMult;
        onSpawnProjectile?.({
          x: player.x + Math.cos(angle) * (player.radius + 10),
          y: player.y + Math.sin(angle) * (player.radius + 10),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          damage: dmg,
          angle,
          radius: 6,
          life: 1.35,
          isRail: true,
          pierceRemaining: 2 + w.railLevel,
        });
        onWeaponSfx?.('rail');
      }
    }

    // 2. Chain Arc Lightning (bounces cleanly between nearest enemies / boss)
    if (w.arcLevel > 0) {
      this.arcTimer -= dt;
      if (this.arcTimer <= 0) {
        this.arcTimer = Math.max(0.9, 2.2 - w.arcLevel * 0.28);
        const maxBounces = 2 + w.arcLevel;
        const dmg = (20 + w.arcLevel * 10) * player.effectiveDamageMult;
        const hitSet = new Set();
        const points = [{ x: player.x, y: player.y }];
        let cx = player.x;
        let cy = player.y;

        for (let b = 0; b < maxBounces; b++) {
          let best = null;
          let bestDistSq = b === 0 ? 380 * 380 : 250 * 250;
          if (boss && boss.active && boss.isVulnerable?.() && !hitSet.has(boss)) {
            const dSq = (boss.x - cx) ** 2 + (boss.y - cy) ** 2;
            if (dSq < bestDistSq) {
              bestDistSq = dSq;
              best = boss;
            }
          }
          for (let i = 0; i < enemies.length; i++) {
            const e = enemies[i];
            if (!e.active || hitSet.has(e)) continue;
            const dSq = (e.x - cx) ** 2 + (e.y - cy) ** 2;
            if (dSq < bestDistSq) {
              bestDistSq = dSq;
              best = e;
            }
          }
          if (!best) break;
          hitSet.add(best);
          points.push({ x: best.x, y: best.y });
          cx = best.x;
          cy = best.y;
          if (best === boss) {
            onDamageBoss?.(boss, dmg, boss.x, boss.y);
          } else {
            onDamageEnemy?.(best, dmg, best.x, best.y);
          }
        }

        if (points.length > 1) {
          this.arcEffects.push({
            points,
            life: 0.18,
            maxLife: 0.18,
            color: '#00d8ff',
          });
          onWeaponSfx?.('arc');
        }
      }
    }

    // 3. Homing Micro-Missiles
    if (w.missileLevel > 0) {
      this.missileTimer -= dt;
      const hasTargets =
        (boss && boss.active && boss.isVulnerable?.()) || enemies.some((e) => e.active);
      if (this.missileTimer <= 0 && hasTargets) {
        this.missileTimer = Math.max(0.95, 2.35 - w.missileLevel * 0.3);
        const count = w.missileLevel >= 3 ? 2 : 1;
        const dmg = (24 + w.missileLevel * 9) * player.effectiveDamageMult;
        for (let m = 0; m < count; m++) {
          const offsetA = count === 1 ? 0 : m === 0 ? -0.45 : 0.45;
          const a = player.angle + offsetA;
          const spd = 450;
          onSpawnProjectile?.({
            x: player.x + Math.cos(a) * (player.radius + 8),
            y: player.y + Math.sin(a) * (player.radius + 8),
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            damage: dmg,
            angle: a,
            radius: 6,
            life: 2.6,
            isHoming: true,
          });
        }
        onWeaponSfx?.('missile');
      }
    }

    // 4. Orbital Defense Drones
    if (w.orbitalLevel > 0) {
      this.orbitAngle += dt * 3.1;
      this.orbitalZapCooldown = Math.max(0, this.orbitalZapCooldown - dt);
      this.orbitalBlockCooldown = Math.max(0, this.orbitalBlockCooldown - dt);
      const orbitals = this.getOrbitalPositions(player);

      if (this.orbitalZapCooldown <= 0) {
        const dmg = (14 + w.orbitalLevel * 6) * player.effectiveDamageMult;
        let hitAny = false;
        for (let k = 0; k < orbitals.length; k++) {
          const o = orbitals[k];
          for (let i = 0; i < enemies.length; i++) {
            const e = enemies[i];
            if (!e.active) continue;
            if ((e.x - o.x) ** 2 + (e.y - o.y) ** 2 <= (e.radius + 14) ** 2) {
              onDamageEnemy?.(e, dmg, o.x, o.y);
              hitAny = true;
              break;
            }
          }
        }
        if (hitAny) this.orbitalZapCooldown = 0.25;
      }

      if (this.orbitalBlockCooldown <= 0 && projectiles) {
        for (let k = 0; k < orbitals.length; k++) {
          const o = orbitals[k];
          for (let p = 0; p < projectiles.length; p++) {
            const pr = projectiles[p];
            if (!pr.active || !pr.fromEnemy) continue;
            if ((pr.x - o.x) ** 2 + (pr.y - o.y) ** 2 <= (pr.radius + 14) ** 2) {
              pr.active = false;
              this.orbitalBlockCooldown = 0.35;
              break;
            }
          }
        }
      }
    }

    // 5. Passive Shockwave Pulse Upgrade
    if (w.shockwaveLevel > 0) {
      this.shockwaveTimer -= dt;
      if (this.shockwaveTimer <= 0) {
        const nearby = enemies.some(
          (e) => e.active && (e.x - player.x) ** 2 + (e.y - player.y) ** 2 < 210 * 210
        );
        if (nearby) {
          this.shockwaveTimer = Math.max(4.2, 8.2 - w.shockwaveLevel * 1.1);
          this.emitShockwave(player, {
            radius: 175 + w.shockwaveLevel * 30,
            damage: (28 + w.shockwaveLevel * 14) * player.effectiveDamageMult,
            enemies,
            boss,
            projectiles,
            onDamageEnemy,
            onDamageBoss,
            onShockwaveFx,
            onWeaponSfx,
          });
        }
      }
    }
  }

  emitShockwave(
    player,
    { radius, damage, enemies, boss, projectiles, onDamageEnemy, onDamageBoss, onShockwaveFx, onWeaponSfx }
  ) {
    const rSq = radius * radius;
    if (projectiles) {
      for (let i = 0; i < projectiles.length; i++) {
        const p = projectiles[i];
        if (!p.active || !p.fromEnemy) continue;
        if ((p.x - player.x) ** 2 + (p.y - player.y) ** 2 <= rSq) {
          p.active = false;
        }
      }
    }
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (!e.active) continue;
      const dx = e.x - player.x;
      const dy = e.y - player.y;
      const dSq = dx * dx + dy * dy;
      if (dSq <= rSq) {
        const dist = Math.sqrt(dSq) || 1;
        e.x += (dx / dist) * 32;
        e.y += (dy / dist) * 32;
        onDamageEnemy?.(e, damage, e.x, e.y);
      }
    }
    if (boss && boss.active && boss.isVulnerable?.()) {
      const dSq = (boss.x - player.x) ** 2 + (boss.y - player.y) ** 2;
      if (dSq <= (radius + boss.hitRadius) ** 2) {
        onDamageBoss?.(boss, damage, boss.x, boss.y);
      }
    }
    onShockwaveFx?.(player.x, player.y, radius);
    onWeaponSfx?.('shockwave');
  }

  triggerActiveSkill(
    player,
    { enemies, boss, projectiles, onSpawnProjectile, onDamageEnemy, onDamageBoss, onShockwaveFx, onWeaponSfx }
  ) {
    if (!player || player.hp <= 0 || player.skillCooldownTimer > 0) return false;
    player.skillCooldownTimer = player.skillCooldownMax;

    if (player.shipId === 'NOVAWING') {
      // Phase Blink Nova: short dash + 10 radial piercing bolts
      const blinkDist = 115;
      const pad = WORLD_CONFIG.BOUNDARY_PADDING + player.radius;
      player.x = Math.max(pad, Math.min(WORLD_CONFIG.WIDTH - pad, player.x + Math.cos(player.angle) * blinkDist));
      player.y = Math.max(pad, Math.min(WORLD_CONFIG.HEIGHT - pad, player.y + Math.sin(player.angle) * blinkDist));
      player.invulnTimer = Math.max(player.invulnTimer, 0.45);
      const dmg = 22 * player.effectiveDamageMult;
      for (let i = 0; i < 10; i++) {
        const a = player.angle + (i / 10) * Math.PI * 2;
        onSpawnProjectile?.({
          x: player.x + Math.cos(a) * 14,
          y: player.y + Math.sin(a) * 14,
          vx: Math.cos(a) * 860,
          vy: Math.sin(a) * 860,
          damage: dmg,
          angle: a,
          radius: 5,
          life: 0.9,
          isRail: true,
          pierceRemaining: 2,
        });
      }
      onShockwaveFx?.(player.x, player.y, 90, '#ff2b9e');
      onWeaponSfx?.('rail');
      return true;
    }

    if (player.shipId === 'IRONCOMET') {
      // Aegis Shockwave: +25 shield restore + bullet-clearing pulse
      player.shield = Math.min(player.maxShield, player.shield + 25);
      player.shieldActivateTimer = 0.42;
      this.emitShockwave(player, {
        radius: 260,
        damage: 42 * player.effectiveDamageMult,
        enemies,
        boss,
        projectiles,
        onDamageEnemy,
        onDamageBoss,
        onShockwaveFx,
        onWeaponSfx,
      });
      return true;
    }

    if (player.shipId === 'SPECTRE_X') {
      // Phantom Barrage: fires 3 fast piercing rail lances forward
      const dmg = 34 * player.effectiveDamageMult;
      for (const off of [-0.14, 0, 0.14]) {
        const a = player.angle + off;
        onSpawnProjectile?.({
          x: player.x + Math.cos(a) * 16,
          y: player.y + Math.sin(a) * 16,
          vx: Math.cos(a) * 1240,
          vy: Math.sin(a) * 1240,
          damage: dmg,
          angle: a,
          radius: 6,
          life: 1.35,
          isRail: true,
          pierceRemaining: 4,
        });
      }
      onShockwaveFx?.(player.x, player.y, 70, '#e879f9');
      onWeaponSfx?.('rail');
      return true;
    }

    if (player.shipId === 'SOLARIS_PRIME') {
      // Solar Nova: radial shockwave + overdrive burst
      player.overdriveTimer = Math.max(player.overdriveTimer, 4.5);
      this.emitShockwave(player, {
        radius: 260,
        damage: 46 * player.effectiveDamageMult,
        enemies,
        boss,
        projectiles,
        onDamageEnemy,
        onDamageBoss,
        onShockwaveFx,
        onWeaponSfx,
      });
      return true;
    }

    // SHARKFIN: Overdrive Barrage (+fire rate & speed burst)
    player.overdriveTimer = Math.max(player.overdriveTimer, 4.5);
    onShockwaveFx?.(player.x, player.y, 75, '#ffe14a');
    onWeaponSfx?.('shockwave');
    return true;
  }
}
