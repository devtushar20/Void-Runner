// Original 1980s pixel-art sprites for Void Runner enemies, asteroids, pickups, and explosions.
// Strictly solid pixel blocks, integer coordinates, zero gradients or blur.

function blit(ctx, originX, originY, grid, palette) {
  for (let row = 0; row < grid.length; row++) {
    const line = grid[row];
    for (let col = 0; col < line.length; col++) {
      const ch = line[col];
      if (ch === '.' || ch === ' ') continue;
      ctx.fillStyle = palette[ch] || '#ffffff';
      ctx.fillRect(originX + col, originY + row, 1, 1);
    }
  }
}

// 1. SCOUT (SCOUT_DRONE): 22x22 sleek crimson-red & hot-pink twin-winged dart with orange engine flames (facing +X)
const SCOUT_GRID = [
  '......................',
  '......WW..............',
  '.....WPPW.............',
  '....WPRRRW............',
  '...GGPRRRRW...........',
  '....GPRRRPPW..........',
  '...GGDRRRRPPW.........',
  '..GGLDDRRRPPPW........',
  '.GGLGDDRRVVPPPW.......',
  'GGLOGDDRVVWWPPWW......',
  'GGLOGDDRVVWWPPPWWWW...',
  'GGLOGDDRVVWWPPPWWWW...',
  'GGLOGDDRVVWWPPWW......',
  '.GGLGDDRRVVPPPW.......',
  '..GGLDDRRRPPPW........',
  '...GGDRRRRPPW.........',
  '....GPRRRPPW..........',
  '...GGPRRRRW...........',
  '....WPRRRW............',
  '.....WPPW.............',
  '......WW..............',
  '......................',
];

const SCOUT_PALETTE = {
  W: '#ffffff',
  P: '#ff2b9e',
  R: '#ff2a2a',
  D: '#991b1b',
  V: '#1e1b4b',
  G: '#475569',
  L: '#cbd5e1',
  O: '#ff922e',
};

// 2. FIGHTER (SHOOTER_DRONE): 28x28 electric purple & violet twin-pronged heavy interceptor (facing +X)
const FIGHTER_GRID = [
  '............................',
  '..............LLWW..........',
  '.............GGMMWW.........',
  '.......WW....GGMMBBW........',
  '......WFFW..GGMMBBBW........',
  '.....WFMMBW.GGMMBBW.........',
  '....GGMMBBBWGGMBBW..........',
  '....GGUMMBBBBBMMW...........',
  '...GGLUMMMBBBBBBW...........',
  '...GGLUDMMMFCCBBWW..........',
  '..GGGLUDDDMFVVCCMMW.........',
  '.GGLLGUDDDMVVWWCCMMMW.......',
  'GGLLOGUDDDCCVVWWCCMMMWW.....',
  'GGLLOGUDDDCCVVWWCCMMMMWW....',
  'GGLLOGUDDDCCVVWWCCMMMMWW....',
  'GGLLOGUDDDCCVVWWCCMMMWW.....',
  '.GGLLGUDDDMVVWWCCMMMW.......',
  '..GGGLUDDDMFVVCCMMW.........',
  '...GGLUDMMMFCCBBWW..........',
  '...GGLUMMMBBBBBBW...........',
  '....GGUMMBBBBBMMW...........',
  '....GGMMBBBWGGMBBW..........',
  '.....WFMMBW.GGMMBBW.........',
  '......WFFW..GGMMBBBW........',
  '.......WW....GGMMBBW........',
  '.............GGMMWW.........',
  '..............LLWW..........',
  '............................',
];

const FIGHTER_PALETTE = {
  W: '#ffffff',
  F: '#f5d0fe',
  M: '#d946ef',
  B: '#9333ea',
  D: '#581c87',
  U: '#3b0764',
  C: '#00d8ff',
  V: '#0f172a',
  G: '#475569',
  L: '#cbd5e1',
  O: '#ff922e',
};

// 3. DESTROYER (VOID_CRUISER): 40x40 large amber-orange & crimson heavy armored warship with 3 engines (facing +X)
const DESTROYER_GRID = [
  '........................................',
  '................GGLLWW..................',
  '...............GGOORRRW.................',
  '..............GGOORRRRRW................',
  '.........GG..GGOOORRRRRRW...............',
  '........GLLGGGOOORRRDDDRRW..............',
  '.......GGGLGGGOOORRRDDDORRW.............',
  '......GGLOGGGOOORRRDDDDORRRW............',
  '......GGGDGGGOOORRRDDDDORRRRW...........',
  '.....GGGLDDGGGOORRRDDDDDRROORW..........',
  '....GGLOGDDGGGOORRRDDDDDRROORRW.........',
  '....GGGLDDDDGGOORRRDDDDDROOOORRW........',
  '...GGLLGDDDDGGOORRRDDDDDROOORRRWW.......',
  '...GGLOGDDDDGGGOORRRDDDDRROOORRRWW......',
  '..GGGLDDDDDDDGGOORRRDDDDRROOORRRRWW.....',
  '..GLLGDDLLLLDGGOORRRDDDDRRYYYYORRRWW....',
  '.GGLOGDDLLLLDDGORRRDDDDDRRYWWYORRRRWW...',
  '.GGGLDDDGGGGDDGORRRDDVVVDRYWWYORRRRRWW..',
  'GGLLGDDDGGGGDDGORRRDDVVVVRYWWYOOORRRRWW.',
  'GGLOGDDDOOOODDGORRRDDVWWVROOOYOOORRRRRWW',
  'GGLOGDDDOOOODDGORRRDDVWWVROOOYOOORRRRRWW',
  'GGLLGDDDGGGGDDGORRRDDVVVVRYWWYOOORRRRWW.',
  '.GGGLDDDGGGGDDGORRRDDVVVDRYWWYORRRRRWW..',
  '.GGLOGDDLLLLDDGORRRDDDDDRRYWWYORRRRWW...',
  '..GLLGDDLLLLDGGOORRRDDDDRRYYYYORRRWW....',
  '..GGGLDDDDDDDGGOORRRDDDDRROOORRRRWW.....',
  '...GGLOGDDDDGGGOORRRDDDDRROOORRRWW......',
  '...GGLLGDDDDGGOORRRDDDDDROOORRRWW.......',
  '....GGGLDDDDGGOORRRDDDDDROOOORRW........',
  '....GGLOGDDGGGOORRRDDDDDRROORRW.........',
  '.....GGGLDDGGGOORRRDDDDDRROORW..........',
  '......GGGDGGGOOORRRDDDDORRRRW...........',
  '......GGLOGGGOOORRRDDDDORRRW............',
  '.......GGGLGGGOOORRRDDDORRW.............',
  '........GLLGGGOOORRRDDDRRW..............',
  '.........GG..GGOOORRRRRRW...............',
  '..............GGOORRRRRW................',
  '...............GGOORRRW.................',
  '................GGLLWW..................',
  '........................................',
];

const DESTROYER_PALETTE = {
  W: '#ffffff',
  R: '#ef4444',
  D: '#991b1b',
  O: '#ff922e',
  Y: '#ffe14a',
  G: '#475569',
  L: '#cbd5e1',
  V: '#1e1b4b',
};

// Pixel-art asteroids (large 28x24 and small 14x13)
const ASTEROID_LARGE_GRID = [
  '.........GGGGGGGGG..........',
  '.......GGLLLLLLLLLGG........',
  '.....GGLLLLLLMMMLLLLGG......',
  '....GLLLLMMMMMMMLLLLLLG.....',
  '...GLLLMMDDDDMMMLLLLLLLG....',
  '..GLLLMMMDDDDMMMLLMMMLLLG...',
  '.GLLLLLMMMMMMMMLLLMMMLLLLG..',
  '.GLLLLLLLLLLLLLLLLMMMLLLLG..',
  'GLLLMMMLLLLLLLLLLLLLLLLLLLG.',
  'GLLMMMMMLLLLMMMMMMLLLLLLLLG.',
  'GLLDDDDMLLLMMMMMMMMLLLLLLLG.',
  'GLLDDDDMLLLMMMDDDDMLLLLLLLG.',
  'GLLLMMMLLLLMMMDDDDMLLLLMMMG.',
  'GLLLLLLLLLLMMMMMMMMLLLLMMMG.',
  '.GLLLLLLLLLLMMMMMMLLLLLLLLG.',
  '.GLLLLMMMLLLLLLLLLLLLLLLLG..',
  '..GLLMMMMMLLLLLLLMMMLLLLLG..',
  '..GLLDDDDMLLLLLLMMMMMLLLLG..',
  '...GLLMMMLLLLLLLDDDDMLLLG...',
  '...GLLLLLLLLLLLLLMMMLLLLG...',
  '....GLLLLLMMMMMLLLLLLLLG....',
  '.....GGLLLMMMMMLLLLLLGG.....',
  '.......GGGGLLLLGGGGGG.......',
  '...........GGGG.............',
];

const ASTEROID_SMALL_GRID = [
  '....GGGGGG....',
  '..GGLLLLLLGG..',
  '.GLLLMMMMLLLG.',
  '.GLLMDDDDMLLG.',
  'GLLLMDDDDMLLLG',
  'GLLLLMMMMLLLLG',
  'GLLLLLLLLLLLLG',
  'GLLMMMLLLLMMMG',
  'GLLDDMLLLLMMMG',
  '.GLLLLLLLLLLG.',
  '.GLLLMMMMLLLG.',
  '..GGLLLLLLGG..',
  '....GGGGGG....',
];

const ASTEROID_PALETTE = {
  G: '#334155',
  D: '#475569',
  M: '#64748b',
  L: '#94a3b8',
};

// 4. KAMIKAZE_SWARMER: 16x16 volatile lime/yellow razor dart (facing +X)
const SWARMER_GRID = [
  '................',
  '....YY..........',
  '...YGGW.........',
  '..YGGGGW........',
  '.YGGYYGGW.......',
  '..GGYYYGGWW.....',
  '.GGOYYYGGGGWW...',
  'GGOOYYYYWWGGGWW.',
  'GGOOYYYYWWGGGWW.',
  '.GGOYYYGGGGWW...',
  '..GGYYYGGWW.....',
  '.YGGYYGGW.......',
  '..YGGGGW........',
  '...YGGW.........',
  '....YY..........',
  '................',
];
const SWARMER_PALETTE = {
  Y: '#ffe14a',
  G: '#4ade80',
  O: '#ff2a2a',
  W: '#ffffff',
};

// 5. SHIELDED_VANGUARD: 26x26 heavy steel-blue armored prow (facing +X)
const VANGUARD_GRID = [
  '..........................',
  '..........CCWW............',
  '.........GBBCCW...........',
  '........GBBBCCCW..........',
  '.......GGDBBBCCBW.........',
  '......GGDDBBBCCBBW........',
  '.....GGLDDBBBCCBBW........',
  '....GGGLDDDBBCCBBBW.......',
  '...GGLLGDDDBVCCBBBW.......',
  '..GGLOGGDDBVVCCBBCCW......',
  '.GGLLOGGDDBVWCCBBCCWW.....',
  'GGLLOGGDDDBVWCCBBCCWWW....',
  'GGLOGGGDDDBVWCCBBCCWWW....',
  'GGLOGGGDDDBVWCCBBCCWWW....',
  'GGLLOGGDDDBVWCCBBCCWWW....',
  '.GGLLOGGDDBVWCCBBCCWW.....',
  '..GGLOGGDDBVVCCBBCCW......',
  '...GGLLGDDDBVCCBBBW.......',
  '....GGGLDDDBBCCBBBW.......',
  '.....GGLDDBBBCCBBW........',
  '......GGDDBBBCCBBW........',
  '.......GGDBBBCCBW.........',
  '........GBBBCCCW..........',
  '.........GBBCCW...........',
  '..........CCWW............',
  '..........................',
];
const VANGUARD_PALETTE = {
  W: '#ffffff',
  C: '#00d8ff',
  B: '#266ef6',
  D: '#1e3a8a',
  G: '#475569',
  L: '#cbd5e1',
  V: '#0f172a',
  O: '#ff922e',
};

// 6. SNIPER_DRONE: 24x20 sleek crimson-white long-barrel rail sniper (facing +X)
const SNIPER_GRID = [
  '........................',
  '......WW................',
  '.....WRRW...............',
  '....WRDDRW..............',
  '...GGRDDDRW.............',
  '..GGLRDDDDRWW...........',
  '..GGLDDVVDRRWWWW........',
  '.GGLODDVVWWRRRRWWWW.....',
  'GGLOGDDVVWWCCCCWWWWWWWW.',
  'GGLOGDDVVWWCCCCWWWWWWWW.',
  '.GGLODDVVWWRRRRWWWW.....',
  '..GGLDDVVDRRWWWW........',
  '..GGLRDDDDRWW...........',
  '...GGRDDDRW.............',
  '....WRDDRW..............',
  '.....WRRW...............',
  '......WW................',
  '........................',
  '........................',
  '........................',
];
const SNIPER_PALETTE = {
  W: '#ffffff',
  R: '#ff2a2a',
  D: '#7f1d1d',
  C: '#ffe14a',
  V: '#090d24',
  G: '#334155',
  L: '#cbd5e1',
  O: '#ff922e',
};

// 7. CARRIER_DRONE: 32x32 purple-amber drone bay mothership (facing +X)
const CARRIER_GRID = [
  '................................',
  '........GGGGLLWWWW..............',
  '.......GGPPPPPMMMWW.............',
  '......GGPPDDPPPMMMBW............',
  '.....GGPPDDDDPPMMMBBW...........',
  '....GGLPPDDDDPPMMMBBBW..........',
  '...GGLGPPDDDDPPMMMBBBW..........',
  '..GGLOGPPDDDDPPPMMBBBWW.........',
  '..GGLGGPPDDDDPPPMMBBBWW.........',
  '.GGLLGGPPDDYYPPPMMBBBBWW........',
  '.GGLOGGPPDDYYPPVVBBBBWWW........',
  'GGLLOGGPPDDYYPPVVWWBBYYWW.......',
  'GGLOGGGPPDDGGPPVVWWBBYYWWW......',
  'GGLOGGGPPDDGGPPVVWWYYYYWWW......',
  'GGLOGGGPPDDGGPPVVWWYYYYWWW......',
  'GGLOGGGPPDDGGPPVVWWBBYYWWW......',
  'GGLLOGGPPDDYYPPVVWWBBYYWW.......',
  '.GGLOGGPPDDYYPPVVBBBBWWW........',
  '.GGLLGGPPDDYYPPPMMBBBBWW........',
  '..GGLGGPPDDDDPPPMMBBBWW.........',
  '..GGLOGPPDDDDPPPMMBBBWW.........',
  '...GGLGPPDDDDPPMMMBBBW..........',
  '....GGLPPDDDDPPMMMBBBW..........',
  '.....GGPPDDDDPPMMMBBW...........',
  '......GGPPDDPPPMMMBW............',
  '.......GGPPPPPMMMWW.............',
  '........GGGGLLWWWW..............',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
];
const CARRIER_PALETTE = {
  W: '#ffffff',
  M: '#e879f9',
  P: '#9333ea',
  B: '#581c87',
  D: '#2e1065',
  Y: '#ffe14a',
  G: '#334155',
  L: '#cbd5e1',
  O: '#ff922e',
  V: '#090d24',
};

function makeFlashPalette(palette) {
  const out = {};
  Object.keys(palette).forEach((k) => {
    out[k] = '#ffffff';
  });
  return out;
}

function drawEngineFlame(ctx, x, y, halfH, frame, phaseOffset = 0, colors = ['#ffffff', '#ffe14a', '#ff922e', '#ff2a2a']) {
  const f = (frame + phaseOffset) % 4;
  const len = [3, 5, 2, 6][f];
  for (let dx = 0; dx < len; dx++) {
    const col = dx === 0 ? colors[0] : dx <= 1 ? colors[1] : dx <= 3 ? colors[2] : colors[3];
    ctx.fillStyle = col;
    const h = dx >= len - 1 ? Math.max(1, halfH - 1) : halfH;
    ctx.fillRect(x - dx, y - h, 1, h * 2);
  }
  if (f % 2 === 1) {
    ctx.fillStyle = colors[1];
    ctx.fillRect(x - len - 1, y - 1, 1, 1);
  }
}

export function drawEnemySprite(ctx, enemy, time) {
  const flash = enemy.hitFlashTimer > 0;
  const frame = Math.floor(time * 12) % 4;

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  if (enemy.type === 'ASTEROID_LARGE') {
    ctx.rotate(enemy.angle);
    ctx.scale(3.1, 3.1);
    blit(ctx, -14, -12, ASTEROID_LARGE_GRID, flash ? makeFlashPalette(ASTEROID_PALETTE) : ASTEROID_PALETTE);
  } else if (enemy.type === 'ASTEROID_SMALL') {
    ctx.rotate(enemy.angle);
    ctx.scale(3, 3);
    blit(ctx, -7, -6, ASTEROID_SMALL_GRID, flash ? makeFlashPalette(ASTEROID_PALETTE) : ASTEROID_PALETTE);
  } else if (enemy.type === 'SCOUT_DRONE') {
    ctx.rotate(enemy.angle);
    ctx.scale(2.1, 2.1);
    drawEngineFlame(ctx, -12, 0, 1, frame, 0);
    blit(ctx, -11, -11, SCOUT_GRID, flash ? makeFlashPalette(SCOUT_PALETTE) : SCOUT_PALETTE);
  } else if (enemy.type === 'KAMIKAZE_SWARMER') {
    ctx.rotate(enemy.angle);
    ctx.scale(2.1, 2.1);
    drawEngineFlame(ctx, -9, 0, 1, frame, 1, ['#ffffff', '#ffe14a', '#4ade80', '#16a34a']);
    blit(ctx, -8, -8, SWARMER_GRID, flash ? makeFlashPalette(SWARMER_PALETTE) : SWARMER_PALETTE);
  } else if (enemy.type === 'SHIELDED_VANGUARD') {
    ctx.rotate(enemy.angle);
    ctx.scale(2.2, 2.2);
    drawEngineFlame(ctx, -14, -3, 1, frame, 0);
    drawEngineFlame(ctx, -14, 3, 1, frame, 2);
    blit(ctx, -13, -13, VANGUARD_GRID, flash ? makeFlashPalette(VANGUARD_PALETTE) : VANGUARD_PALETTE);
    // Active frontal deflector barrier
    ctx.fillStyle = frame % 2 === 0 ? '#00d8ff' : '#ffffff';
    ctx.fillRect(12, -10, 2, 20);
    ctx.fillRect(10, -12, 2, 3);
    ctx.fillRect(10, 9, 2, 3);
  } else if (enemy.type === 'SNIPER_DRONE') {
    ctx.rotate(enemy.angle);
    if (enemy.sniperChargeTimer > 0) {
      const blink = Math.floor(time * 24) % 2 === 0;
      ctx.fillStyle = blink ? '#ff2a2a' : '#ffe14a';
      ctx.fillRect(24, -1, 780, 2);
    }
    ctx.scale(2.1, 2.1);
    drawEngineFlame(ctx, -13, 0, 1, frame, 0);
    blit(ctx, -12, -10, SNIPER_GRID, flash ? makeFlashPalette(SNIPER_PALETTE) : SNIPER_PALETTE);
  } else if (enemy.type === 'CARRIER_DRONE') {
    ctx.rotate(enemy.angle);
    ctx.scale(2.4, 2.4);
    drawEngineFlame(ctx, -17, -6, 1, frame, 0, ['#ffffff', '#ffe14a', '#e879f9', '#581c87']);
    drawEngineFlame(ctx, -17, 6, 1, frame, 2, ['#ffffff', '#ffe14a', '#e879f9', '#581c87']);
    blit(ctx, -16, -15, CARRIER_GRID, flash ? makeFlashPalette(CARRIER_PALETTE) : CARRIER_PALETTE);
  } else if (enemy.type === 'SHOOTER_DRONE') {
    ctx.rotate(enemy.angle);
    ctx.scale(2.5, 2.5);
    drawEngineFlame(ctx, -15, -2, 1, frame, 0, ['#ffffff', '#ffe14a', '#ff922e', '#d946ef']);
    drawEngineFlame(ctx, -15, 2, 1, frame, 2, ['#ffffff', '#ffe14a', '#ff922e', '#d946ef']);
    blit(ctx, -14, -14, FIGHTER_GRID, flash ? makeFlashPalette(FIGHTER_PALETTE) : FIGHTER_PALETTE);
  } else if (enemy.type === 'VOID_CRUISER') {
    ctx.rotate(enemy.angle);
    ctx.scale(2.75, 2.75);
    drawEngineFlame(ctx, -21, -9, 1, frame, 1);
    drawEngineFlame(ctx, -21, 0, 2, frame, 0);
    drawEngineFlame(ctx, -21, 9, 1, frame, 2);
    blit(ctx, -20, -20, DESTROYER_GRID, flash ? makeFlashPalette(DESTROYER_PALETTE) : DESTROYER_PALETTE);
  }

  // Brief muzzle charge flash right before shooting
  if (enemy.telegraphTimer > 0) {
    ctx.fillStyle = Math.floor(time * 28) % 2 === 0 ? '#ffffff' : '#ffe14a';
    ctx.fillRect(enemy.radius * 0.4, -3, 6, 6);
  }

  ctx.restore();

  // Destroyer (VOID_CRUISER) pixel-art HP bar above ship (unrotated, already at enemy origin)
  if (enemy.type === 'VOID_CRUISER') {
    ctx.save();
    const bw = 74;
    const barY = -66;
    ctx.fillStyle = '#000000';
    ctx.fillRect(-bw / 2 - 2, barY - 2, bw + 4, 10);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-bw / 2 - 1, barY - 1, bw + 2, 8);
    ctx.fillStyle = '#000000';
    ctx.fillRect(-bw / 2, barY, bw, 6);
    ctx.fillStyle = '#ff2a2a';
    ctx.fillRect(-bw / 2, barY, Math.round(bw * Math.max(0, enemy.hp / enemy.maxHp)), 6);
    ctx.restore();
  }
}

export function drawPixelExplosion(ctx, x, y, progress, maxRadius) {
  const px = Math.floor(x);
  const py = Math.floor(y);
  const safeRadius = Number.isFinite(maxRadius) ? maxRadius : 32;
  const scale = Math.max(2, Math.round(safeRadius / 16));

  ctx.save();
  ctx.translate(px, py);
  ctx.scale(scale, scale);

  if (progress < 0.16) {
    // Stage 1: blinding white/yellow cross flash
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-3, -3, 6, 6);
    ctx.fillStyle = '#ffe14a';
    ctx.fillRect(-6, -1, 12, 2);
    ctx.fillRect(-1, -6, 2, 12);
  } else if (progress < 0.34) {
    // Stage 2: intense yellow core + diagonal orange puffs
    ctx.fillStyle = '#ff922e';
    ctx.fillRect(-6, -6, 4, 4);
    ctx.fillRect(2, -6, 4, 4);
    ctx.fillRect(-6, 2, 4, 4);
    ctx.fillRect(2, 2, 4, 4);
    ctx.fillStyle = '#ffe14a';
    ctx.fillRect(-4, -4, 8, 8);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-2, -2, 4, 4);
  } else if (progress < 0.54) {
    // Stage 3: fiery orange/red fragmented fireball ring
    ctx.fillStyle = '#ff2a2a';
    ctx.fillRect(-9, -4, 4, 4);
    ctx.fillRect(5, -5, 4, 4);
    ctx.fillRect(-4, -9, 4, 4);
    ctx.fillRect(0, 5, 4, 4);
    ctx.fillStyle = '#ff922e';
    ctx.fillRect(-6, -6, 5, 5);
    ctx.fillRect(1, -5, 5, 5);
    ctx.fillRect(-5, 1, 5, 5);
    ctx.fillRect(2, 2, 4, 4);
    ctx.fillStyle = '#ffe14a';
    ctx.fillRect(-2, -2, 4, 4);
  } else if (progress < 0.76) {
    // Stage 4: billowing crimson/orange pixel smoke puffs
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(-10, -8, 4, 4);
    ctx.fillRect(6, -9, 4, 4);
    ctx.fillRect(-9, 4, 4, 4);
    ctx.fillRect(5, 5, 4, 4);
    ctx.fillStyle = '#ff2a2a';
    ctx.fillRect(-6, -7, 3, 3);
    ctx.fillRect(3, -5, 3, 3);
    ctx.fillRect(-5, 3, 3, 3);
    ctx.fillRect(2, 2, 3, 3);
    ctx.fillStyle = '#ff922e';
    ctx.fillRect(-2, -2, 3, 3);
  } else {
    // Stage 5: dispersing smoke blocks & cooling embers
    ctx.fillStyle = '#475569';
    ctx.fillRect(-11, -9, 3, 3);
    ctx.fillRect(8, -10, 3, 3);
    ctx.fillRect(-10, 7, 3, 3);
    ctx.fillRect(7, 8, 3, 3);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(-7, -2, 2, 2);
    ctx.fillRect(6, 1, 2, 2);
    ctx.fillRect(0, -8, 2, 2);
    ctx.fillRect(-1, 7, 2, 2);
  }

  ctx.restore();
}

export function drawPixelCoin(ctx, time) {
  const frame = Math.floor(time * 8) % 4;
  ctx.save();
  ctx.scale(2, 2);

  if (frame === 1 || frame === 3) {
    ctx.fillStyle = '#ff922e';
    ctx.fillRect(-2, -5, 4, 10);
    ctx.fillStyle = '#ffe14a';
    ctx.fillRect(-1, -4, 2, 8);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-1, -3, 1, 2);
  } else {
    ctx.fillStyle = '#ff922e';
    ctx.fillRect(-4, -5, 8, 10);
    ctx.fillRect(-5, -4, 10, 8);
    ctx.fillStyle = '#ffe14a';
    ctx.fillRect(-3, -4, 6, 8);
    ctx.fillRect(-4, -3, 8, 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-3, -3, 2, 2);
    ctx.fillStyle = '#9a3412';
    ctx.fillRect(-1, -2, 2, 4);
  }

  ctx.restore();
}

const PICKUP_SPRITES = {
  HEALTH: {
    grid: [
      '..GGGGGGGG..',
      '.GLGGGGGGWG.',
      'GLGLLWWLLGGG',
      'GLGLWWWWLGGG',
      'GGWWWWWGGGG.',
      'GGWWWWWWGGGG',
      'GGWWWWWWGGGG',
      'GGWWWWWGGGG.',
      'GLGLWWWWLGGG',
      'GLGLLWWLLGGG',
      '.GGGGGGGGGG.',
      '..GGGGGGGG..',
    ],
    // Wait: let's draw crisp centered pixel cross inside 12x12 green box
    palette: {
      G: '#16a34a',
      L: '#4ade80',
      W: '#ffffff',
    },
  },
  SHIELD: {
    grid: [
      '.BBBBBBBBBB.',
      'BCCCCCCCCCCB',
      'BCCWWCCCCCCB',
      'BCCWWCCCCCCB',
      'BCCCCCCCCCCB',
      'BCCCWWWWCCCB',
      'BCCCWWWWCCCB',
      '.BCCCCCCCCB.',
      '.BCCCCCCCCB.',
      '..BCCCCCCB..',
      '...BCCCCB...',
      '....BBBB....',
    ],
    palette: {
      B: '#1d4ed8',
      C: '#00d8ff',
      W: '#ffffff',
    },
  },
  RAPID_FIRE: {
    grid: [
      '..YYYYYYYY..',
      '.YOOYYYYYYO.',
      'YOYYWWYYWWYO',
      'YOYYWWYYWWYO',
      'YOYYWWYYWWYO',
      'YYYYOOYYOOYY',
      'YYYYWWYYWWYY',
      'YOYYWWYYWWYO',
      'YOYYWWYYWWYO',
      'YOYYOOYYOOYO',
      '.YOOYYYYYYO.',
      '..YYYYYYYY..',
    ],
    palette: {
      Y: '#ffe14a',
      O: '#ff922e',
      W: '#ffffff',
    },
  },
  DAMAGE_BOOST: {
    grid: [
      '.....WW.....',
      '....WRRW....',
      '..R.WRRW.R..',
      '.RRRWWWWWRR.',
      '..RRRRRRRR..',
      'WRRWWOOOWWRW',
      'WRRWWOOOWWRW',
      '..RRRRRRRR..',
      '.RRRWWWWWRR.',
      '..R.WRRW.R..',
      '....WRRW....',
      '.....WW.....',
    ],
    palette: {
      R: '#ff2a2a',
      O: '#ff922e',
      W: '#ffffff',
    },
  },
  MAGNET: {
    grid: [
      '.LLL....LLL.',
      '.LWL....LWL.',
      '.PPP....PPP.',
      '.PMP....PMP.',
      '.PMP....PMP.',
      '.PMP....PMP.',
      '.PMMP..PMMP.',
      '..PMMPPPMMP.',
      '..PPPPPPPP..',
      '...PPPPPP...',
      '............',
      '............',
    ],
    palette: {
      P: '#9333ea',
      M: '#e879f9',
      L: '#cbd5e1',
      W: '#ffffff',
    },
  },
  SALVAGE: {
    grid: [
      '....LLLL....',
      '..LLGGGGLL..',
      '.LGCCCCCCGL.',
      '.LGCWWWWCGL.',
      'LGCWWOOOWCGL',
      'LGCWOOOOOCGL',
      'LGCWOOOOOCGL',
      'LGCWWOOOWCGL',
      '.LGCWWWWCGL.',
      '.LGCCCCCCGL.',
      '..LLGGGGLL..',
      '....LLLL....',
    ],
    palette: {
      L: '#cbd5e1',
      G: '#475569',
      C: '#00d8ff',
      O: '#ff922e',
      W: '#ffffff',
    },
  },
};

// Clean symmetrical green medkit cross override for HEALTH
PICKUP_SPRITES.HEALTH.grid = [
  '.GGGGGGGGGG.',
  'GLLLLLLLLLLG',
  'GLGGGWWGGGLG',
  'GLGGGWWGGGLG',
  'GLGWWWWWWGLG',
  'GLGWWWWWWGLG',
  'GLGGGWWGGGLG',
  'GLGGGWWGGGLG',
  'GLLLLLLLLLLG',
  '.GGGGGGGGGG.',
  '............',
  '............',
];

export function drawPixelPickup(ctx, type, time) {
  const spec = PICKUP_SPRITES[type];
  if (!spec) return false;

  const bob = Math.round(Math.sin(time * 6) * 1.2);
  const pulse = Math.floor(time * 8) % 2 === 0;
  ctx.save();
  ctx.scale(2, 2);
  // Crisp dark backing outline for contrast against grid/stars
  ctx.fillStyle = '#000000';
  ctx.fillRect(-7, -7 + bob, 14, 14);
  if (pulse) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 0.7;
    ctx.strokeRect(-7, -7 + bob, 14, 14);
  }
  blit(ctx, -6, -6 + bob, spec.grid, spec.palette);
  ctx.restore();
  return true;
}
