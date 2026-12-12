import { MISSIONS_LIST } from '../config/constants.js?v=20261210-r5';

export class MissionSystem {
  static recordProgress(storage, patch = {}, onCompleted = null) {
    const data = storage.load();
    const stats = data.missions?.stats || { kills: 0, bossesDefeated: 0, salvageCollected: 0, maxWave: 1 };
    const completed = new Set(data.missions?.completed || []);

    if (patch.killsDelta) stats.kills = (stats.kills || 0) + patch.killsDelta;
    if (patch.bossesDelta) stats.bossesDefeated = (stats.bossesDefeated || 0) + patch.bossesDelta;
    if (patch.salvageDelta) stats.salvageCollected = (stats.salvageCollected || 0) + patch.salvageDelta;
    if (patch.wave) stats.maxWave = Math.max(stats.maxWave || 1, patch.wave);

    const newlyCompleted = [];
    for (let i = 0; i < MISSIONS_LIST.length; i++) {
      const m = MISSIONS_LIST[i];
      if (completed.has(m.id)) continue;
      if ((stats[m.metric] || 0) >= m.target) {
        completed.add(m.id);
        data.spaceCoins = (data.spaceCoins || 0) + m.rewardCoins;
        data.salvage = (data.salvage || 0) + m.rewardSalvage;
        newlyCompleted.push(m);
      }
    }

    data.missions = { stats, completed: Array.from(completed) };
    storage.save(data);

    for (let i = 0; i < newlyCompleted.length; i++) {
      onCompleted?.(newlyCompleted[i], data);
    }
    return data;
  }
}
