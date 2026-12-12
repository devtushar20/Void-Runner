import { WORLD_CONFIG } from '../config/constants.js?v=20261210-r5';

export class EventSystem {
  constructor() {
    this.reset();
  }

  reset() {
    this.cooldown = 12;
    this.activeEvent = null;
    this.eventTimer = 0;
  }

  update(dt, { wave, bossActive, arenaManager, player, onBanner, onSpawnHazard, onIonPulse }) {
    if (bossActive || wave < 3) return;

    if (this.eventTimer > 0) {
      this.eventTimer -= dt;
      if (this.eventTimer <= 0) {
        this.activeEvent = null;
      }
      return;
    }

    this.cooldown -= dt;
    if (this.cooldown > 0) return;

    this.cooldown = 16 + Math.random() * 6;
    const roll = Math.random();

    if (roll < 0.42) {
      this.activeEvent = 'METEOR_BELT';
      this.eventTimer = 4;
      onBanner?.('SECTOR EVENT: METEOR STORM!', 2000, 'warning');
      for (let i = 0; i < 3; i++) {
        const y = 80 + Math.random() * Math.max(120, WORLD_CONFIG.HEIGHT - 160);
        onSpawnHazard?.('ASTEROID_LARGE', 40, y, 0.15 - i * 0.12);
      }
    } else if (roll < 0.78 && arenaManager?.wormholes?.length > 0) {
      this.activeEvent = 'WORMHOLE_SURGE';
      this.eventTimer = 4;
      const wh = arenaManager.wormholes[Math.floor(Math.random() * arenaManager.wormholes.length)];
      onBanner?.('SECTOR EVENT: WORMHOLE SURGE!', 2000, 'boss');
      for (let i = 0; i < 3; i++) {
        onSpawnHazard?.('KAMIKAZE_SWARMER', wh.x + (i - 1) * 26, wh.y, null);
      }
    } else {
      this.activeEvent = 'ION_SURGE';
      this.eventTimer = 3.5;
      onBanner?.('SECTOR EVENT: ION RECHARGE!', 1800, 'default');
      if (player) {
        player.shield = Math.min(player.maxShield, player.shield + 20);
        player.shieldActivateTimer = 0.4;
      }
      onIonPulse?.();
    }
  }
}
