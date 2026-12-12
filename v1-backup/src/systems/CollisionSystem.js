export class CollisionSystem {
  static circlesOverlap(ax, ay, ar, bx, by, br) {
    const dx = ax - bx;
    const dy = ay - by;
    const r = ar + br;
    return dx * dx + dy * dy <= r * r;
  }

  static segmentCircleOverlap(x1, y1, x2, y2, cx, cy, r) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq <= 0.0001) {
      return this.circlesOverlap(x2, y2, 0, cx, cy, r);
    }
    const t = Math.max(0, Math.min(1, ((cx - x1) * dx + (cy - y1) * dy) / lenSq));
    const nearX = x1 + t * dx;
    const nearY = y1 + t * dy;
    const ox = nearX - cx;
    const oy = nearY - cy;
    return ox * ox + oy * oy <= r * r;
  }

  static resolve({
    player,
    enemies,
    boss,
    projectiles,
    pickups,
    onEnemyKilled,
    onEnemyHit,
    onBossHit,
    onBossKilled,
    onPlayerDamaged,
    onPickupCollected,
  }) {
    // 1. Projectiles vs Enemies / Boss / Player
    for (let i = 0; i < projectiles.length; i++) {
      const p = projectiles[i];
      if (!p.active) continue;

      const x1 = Number.isFinite(p.prevX) ? p.prevX : p.x;
      const y1 = Number.isFinite(p.prevY) ? p.prevY : p.y;

      if (p.fromEnemy) {
        if (this.segmentCircleOverlap(x1, y1, p.x, p.y, player.x, player.y, p.radius + player.radius * 0.88)) {
          p.active = false;
          if (player.takeDamage(p.damage)) {
            onPlayerDamaged(p.damage);
          }
        }
      } else {
        if (
          boss &&
          boss.isVulnerable() &&
          this.segmentCircleOverlap(x1, y1, p.x, p.y, boss.x, boss.y, p.radius + boss.hitRadius)
        ) {
          p.active = false;
          const defeated = boss.takeDamage(p.damage);
          if (defeated) {
            onBossKilled?.(boss);
          } else {
            onBossHit?.(boss, p.x, p.y);
          }
          continue;
        }

        for (let j = 0; j < enemies.length; j++) {
          const e = enemies[j];
          if (!e.active) continue;
          if (this.segmentCircleOverlap(x1, y1, p.x, p.y, e.x, e.y, p.radius + e.radius)) {
            p.active = false;
            const killed = e.takeDamage(p.damage);
            if (killed) {
              onEnemyKilled(e);
            } else {
              onEnemyHit(e, p.x, p.y);
            }
            break;
          }
        }
      }
    }

    // 2. Boss vs Player
    if (boss && boss.active && boss.state === 'FIGHTING') {
      if (this.circlesOverlap(boss.x, boss.y, boss.hitRadius * 0.84, player.x, player.y, player.radius * 0.85)) {
        const dx = player.x - boss.x;
        const dy = player.y - boss.y;
        const dist = Math.hypot(dx, dy) || 1;
        const push = 220;
        player.vx += (dx / dist) * push;
        player.vy += (dy / dist) * push;

        if (player.takeDamage(boss.damage)) {
          onPlayerDamaged(boss.damage);
        }
      }
    }

    // 3. Enemies vs Player
    for (let j = 0; j < enemies.length; j++) {
      const e = enemies[j];
      if (!e.active) continue;
      if (this.circlesOverlap(e.x, e.y, e.radius * 0.9, player.x, player.y, player.radius * 0.85)) {
        const dx = player.x - e.x;
        const dy = player.y - e.y;
        const dist = Math.hypot(dx, dy) || 1;
        const push = 160;
        player.vx += (dx / dist) * push;
        player.vy += (dy / dist) * push;

        if (player.takeDamage(e.damage)) {
          onPlayerDamaged(e.damage);
        }
      }
    }

    // 4. Pickups vs Player
    for (let k = 0; k < pickups.length; k++) {
      const item = pickups[k];
      if (!item.active || item.collected) continue;
      if (this.circlesOverlap(item.x, item.y, item.radius + 6, player.x, player.y, player.radius + 6)) {
        item.collected = true;
        item.active = false;
        onPickupCollected(item);
      }
    }
  }
}
