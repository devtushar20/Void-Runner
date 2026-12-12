import { EQUIPMENT_MODULES, SHIPS, TECH_TREE } from '../config/constants.js?v=20261210-r5';

export class MetaProgression {
  static getUpgradeCost(item, currentRank) {
    return item.baseCost + currentRank * item.costStep;
  }

  static buyTech(storage, techId) {
    const item = TECH_TREE.find((t) => t.id === techId);
    if (!item) return { ok: false, data: storage.load(), msg: 'Invalid tech node.' };
    const data = storage.load();
    const rank = data.meta?.tech?.[techId] || 0;
    if (rank >= item.maxRank) return { ok: false, data, msg: `${item.title} maxed.` };
    const cost = this.getUpgradeCost(item, rank);
    if ((data.spaceCoins || 0) < cost) {
      return { ok: false, data, msg: `Need ${cost} COINS.` };
    }
    data.spaceCoins -= cost;
    data.meta.tech[techId] = rank + 1;
    storage.save(data);
    return { ok: true, data, msg: `${item.title} Rank ${rank + 1} installed!` };
  }

  static buyEquipment(storage, equipId) {
    const item = EQUIPMENT_MODULES.find((e) => e.id === equipId);
    if (!item) return { ok: false, data: storage.load(), msg: 'Invalid module.' };
    const data = storage.load();
    const rank = data.meta?.equip?.[equipId] || 0;
    if (rank >= item.maxRank) return { ok: false, data, msg: `${item.title} maxed.` };
    const cost = this.getUpgradeCost(item, rank);
    if ((data.salvage || 0) < cost) {
      return { ok: false, data, msg: `Need ${cost} SALVAGE.` };
    }
    data.salvage -= cost;
    data.meta.equip[equipId] = rank + 1;
    storage.save(data);
    return { ok: true, data, msg: `${item.title} Rank ${rank + 1} crafted!` };
  }

  static unlockShip(storage, shipId) {
    const ship = SHIPS[shipId];
    if (!ship) return { ok: false, data: storage.load(), msg: 'Unknown ship.' };
    const data = storage.load();
    if (data.unlockedShips?.includes(shipId)) {
      data.selectedShip = shipId;
      storage.save(data);
      return { ok: true, data, msg: `${ship.name} selected!` };
    }
    const coinsNeeded = ship.unlockCost?.coins || 0;
    const salvageNeeded = ship.unlockCost?.salvage || 0;
    if ((data.spaceCoins || 0) < coinsNeeded || (data.salvage || 0) < salvageNeeded) {
      return {
        ok: false,
        data,
        msg: `Need ${coinsNeeded} COINS${salvageNeeded ? ` + ${salvageNeeded} SALVAGE` : ''}.`,
      };
    }
    data.spaceCoins -= coinsNeeded;
    data.salvage -= salvageNeeded;
    data.unlockedShips = [...(data.unlockedShips || []), shipId];
    data.selectedShip = shipId;
    storage.save(data);
    return { ok: true, data, msg: `${ship.name} UNLOCKED & EQUIPPED!` };
  }

  static applyPermanentBonuses(player, savedData) {
    const tech = savedData?.meta?.tech || {};
    const equip = savedData?.meta?.equip || {};

    const frameRank = tech.REINFORCED_FRAME || 0;
    if (frameRank > 0) {
      player.maxHp += frameRank * 12;
      player.hp = player.maxHp;
    }

    const capRank = tech.PLASMA_CAPACITOR || 0;
    if (capRank > 0) {
      player.damageMult *= 1 + capRank * 0.08;
    }

    const driveRank = tech.ION_DRIVE || 0;
    if (driveRank > 0) {
      player.baseSpeed *= 1 + driveRank * 0.05;
    }

    const scavRank = tech.SCAVENGER_UNIT || 0;
    if (scavRank > 0) {
      player.xpMult *= 1 + scavRank * 0.12;
      player.crystalScoreMult *= 1 + scavRank * 0.12;
    }

    const plateRank = equip.REACTIVE_PLATING || 0;
    if (plateRank > 0) {
      player.maxShield += plateRank * 10;
      player.shield = player.maxShield;
      player.shieldRegenRate *= 1 + plateRank * 0.1;
    }

    const coilRank = equip.OVERCLOCK_COIL || 0;
    if (coilRank > 0) {
      player.skillCooldownMax = Math.max(4.5, player.skillCooldownMax * (1 - coilRank * 0.08));
    }

    const magRank = equip.SALVAGE_MAGNET || 0;
    if (magRank > 0) {
      player.magnetRadius *= 1 + magRank * 0.2;
    }
  }
}
