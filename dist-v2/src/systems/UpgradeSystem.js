import { UPGRADE_POOL } from '../config/constants.js?v=20261210-r5';

export class UpgradeSystem {
  static getChoices(player, count = 3) {
    const available = UPGRADE_POOL.filter((upg) => {
      const lvl = player.upgradeLevels[upg.id] || 0;
      return lvl < upg.maxLevel;
    });

    const pool = available.length > 0 ? [...available] : [...UPGRADE_POOL];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }

    return pool.slice(0, count).map((upg) => ({
      ...upg,
      nextLevel: (player.upgradeLevels[upg.id] || 0) + 1,
    }));
  }

  static applyUpgrade(player, upgradeId) {
    player.upgradeLevels[upgradeId] = (player.upgradeLevels[upgradeId] || 0) + 1;

    switch (upgradeId) {
      case 'WEAPON_TIER':
        player.weaponLevel = Math.min(6, player.weaponLevel + 1);
        player.fireRateMult *= 1.15;
        break;
      case 'PIERCING_RAIL':
        player.weapons.railLevel = Math.min(4, (player.weapons.railLevel || 0) + 1);
        break;
      case 'CHAIN_ARC':
        player.weapons.arcLevel = Math.min(4, (player.weapons.arcLevel || 0) + 1);
        break;
      case 'HOMING_MISSILES':
        player.weapons.missileLevel = Math.min(4, (player.weapons.missileLevel || 0) + 1);
        break;
      case 'ORBITAL_DRONES':
        player.weapons.orbitalLevel = Math.min(3, (player.weapons.orbitalLevel || 0) + 1);
        break;
      case 'SHOCKWAVE_NOVA':
        player.weapons.shockwaveLevel = Math.min(3, (player.weapons.shockwaveLevel || 0) + 1);
        player.skillCooldownMax = Math.max(5.5, player.skillCooldownMax * 0.85);
        break;
      case 'WEAPON_DAMAGE':
        player.damageMult *= 1.25;
        player.projectileSpeedMult *= 1.1;
        break;
      case 'THRUSTER_SPEED':
        player.speedLevel += 1;
        player.baseSpeed *= 1.12;
        player.boostCooldownMax = Math.max(0.95, player.boostCooldownMax * 0.85);
        break;
      case 'SHIELD_CAP':
        player.maxShield += 25;
        player.shield = player.maxShield;
        player.shieldRegenRate += 2.5;
        break;
      case 'HULL_PLATING':
        player.maxHp += 30;
        player.hp = Math.min(player.maxHp, player.hp + 40);
        break;
      case 'MAGNET_CORE':
        player.magnetRadius *= 1.45;
        player.crystalScoreMult *= 1.2;
        break;
      default:
        break;
    }
  }
}
