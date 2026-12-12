// Original 1980s pixel-art Boss warship sprites for VOID RUNNER.
// Zero gradients, zero blur — strictly solid pixel blocks.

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

// BOSS 1: CRIMSON DREADNOUGHT (44x40, heavy siege warship facing +X)
const DREADNOUGHT_GRID = [
  '......................LLWW..................',
  '.....................GGRRRW.................',
  '................GG..GGOORRRW................',
  '...............GLLGGGOORRRRRW...............',
  '..............GGGLGGOOORRRDDDRW.............',
  '.............GGLOGGOOORRRDDDDORW............',
  '..........GG.GGGDDGOOORRRDDDDORRW...........',
  '.........GLLGGGLDDGGOORRRDDDDDRRRW..........',
  '........GGGLGGGLDDGGOORRRDDDDDRROOW.........',
  '.......GGLOGGGLDDDGGOORRRDDDDDROOORW........',
  '......GGLLGGGGLDDDGGOORRRDDDDDROOORRW.......',
  '.....GGGLGGGGGLDDDDGGOORRRDDDDRROOORRW......',
  '....GGLOGGLLLLGDDDDGGOORRRDDDDRRYYYYRRWW....',
  '...GGLLGGGLLLLGDDDDGGORRRDDDDDRRYWWYORRRW...',
  '..GGGLGGGDDDDDGDDDDGGORRRDDDDDRRYWWYORRRRW..',
  '..GGLOGGGDDDDDDDDDDGGORRRDDVVVDRYWWYORRRRRW.',
  '.GGLLGGGGDOOOODDDDDGGORRRDDVVVVROOOYOORRRWWW',
  'GGLLGGGGDDGGGGDDDDDGGORRRDDVWWVRYYYYOORRRWWW',
  'GGLOGGGGDDGLLGDDDDDGGORRRDDVWWVRYYYYOORRRRWW',
  'GGLOGGGGDDGLLGDDDDDGGORRRDDVWWVROOOYOORRRRWW',
  'GGLOGGGGDDGLLGDDDDDGGORRRDDVWWVROOOYOORRRRWW',
  'GGLOGGGGDDGLLGDDDDDGGORRRDDVWWVRYYYYOORRRRWW',
  'GGLLGGGGDDGGGGDDDDDGGORRRDDVWWVRYYYYOORRRWWW',
  '.GGLLGGGGDOOOODDDDDGGORRRDDVVVVROOOYOORRRWWW',
  '..GGLOGGGDDDDDDDDDDGGORRRDDVVVDRYWWYORRRRRW.',
  '..GGGLGGGDDDDDGDDDDGGORRRDDDDDRRYWWYORRRRW..',
  '...GGLLGGGLLLLGDDDDGGORRRDDDDDRRYWWYORRRW...',
  '....GGLOGGLLLLGDDDDGGOORRRDDDDRRYYYYRRWW....',
  '.....GGGLGGGGGLDDDDGGOORRRDDDDRROOORRW......',
  '......GGLLGGGGLDDDGGOORRRDDDDDROOORRW.......',
  '.......GGLOGGGLDDDGGOORRRDDDDDROOORW........',
  '........GGGLGGGLDDGGOORRRDDDDDRROOW.........',
  '.........GLLGGGLDDGGOORRRDDDDDRRRW..........',
  '..........GG.GGGDDGOOORRRDDDDORRW...........',
  '.............GGLOGGOOORRRDDDDORW............',
  '..............GGGLGGOOORRRDDDRW.............',
  '...............GLLGGGOORRRRRW...............',
  '................GG..GGOORRRW................',
  '.....................GGRRRW.................',
  '......................LLWW..................',
];

// BOSS 2: OBSIDIAN VALKYRIE (44x40, twin-scythe violet/cyan carrier facing +X)
const VALKYRIE_GRID = [
  '...........................CCWWWW...........',
  '..........................GGMMMCWW..........',
  '.........................GGMMMBBCWW.........',
  '.................LLWW...GGMMMBBBBCW.........',
  '................GGMMW..GGMMMBBDDDMW.........',
  '...............GGMMBW.GGMMMBBDDDDMW.........',
  '..............GGMMBBWGGMMMBBDDDDMMW.........',
  '.............GGMMMBBGGMMMBBDDDDMMW..........',
  '............GGUMMBBGGMMMBBDDDDMMW...........',
  '...........GGUUMMBBBMMMMBDDDDMMW............',
  '..........GGLUUMMBBBMMMBDDDDMMW.............',
  '.........GGLLUMMMBBMMMBDDDDMMW..............',
  '........GGLOGUMMMMMMMBDDDDMMCCW.............',
  '.......GGLLOGUMMMMMMMDDDDMMCCWW.............',
  '......GGGLGDDUMMMMMDDDDDMMCCWWW.............',
  '.....GGLOGGDDUMMMMDDDDDDMVCWW...............',
  '....GGLLGGGDDUMMMDDDDVVVVCCWWW..............',
  '...GGLLGGGGDDUMMDDDDVVWWVCCMMWW.............',
  '..GGLOGGGGGCCUMMDDDDVWWWWCCMMMWW............',
  '.GGLLOGGGGGCCUMMDDDDVWWWWCCMMMMWWW..........',
  '.GGLLOGGGGGCCUMMDDDDVWWWWCCMMMMWWW..........',
  '..GGLOGGGGGCCUMMDDDDVWWWWCCMMMWW............',
  '...GGLLGGGGDDUMMDDDDVVWWVCCMMWW.............',
  '....GGLLGGGDDUMMMDDDDVVVVCCWWW..............',
  '.....GGLOGGDDUMMMMDDDDDDMVCWW...............',
  '......GGGLGDDUMMMMMDDDDDMMCCWWW.............',
  '.......GGLLOGUMMMMMMMDDDDMMCCWW.............',
  '........GGLOGUMMMMMMMBDDDDMMCCW.............',
  '.........GGLLUMMMBBMMMBDDDDMMW..............',
  '..........GGLUUMMBBBMMMBDDDDMMW.............',
  '...........GGUUMMBBBMMMMBDDDDMMW............',
  '............GGUMMBBGGMMMBBDDDDMMW...........',
  '.............GGMMMBBGGMMMBBDDDDMMW..........',
  '..............GGMMBBWGGMMMBBDDDDMMW.........',
  '...............GGMMBW.GGMMMBBDDDDMW.........',
  '................GGMMW..GGMMMBBDDDMW.........',
  '.................LLWW...GGMMMBBBBCW.........',
  '.........................GGMMMBBCWW.........',
  '..........................GGMMMCWW..........',
  '...........................CCWWWW...........',
];

// BOSS 3: OMEGA TITAN (44x40, gold/crimson/white armored fortress facing +X)
const TITAN_GRID = [
  '.............GGLLWWWW.......................',
  '............GGYYRRRRWW......................',
  '...........GGYYYRRRRRRW.....................',
  '..........GGYYYYRRRRDDDRW....GGLLWW.........',
  '.........GGLYYYYRRRRDDDRRW..GGYYRRWW........',
  '........GGGLYYYRRRRRDDDORRWGGYYRRRRW........',
  '.......GGLOGYYYRRRRRDDDDORRGYYRRRDRW........',
  '......GGLLGGYYYRRRRRDDDDORYYYRRDDRRW........',
  '.....GGGLGGGYYYRRRRRDDDDDYYYRRDDORRW........',
  '....GGLOGGGGYYYYRRRRDDDDDYYRRDDORRRW........',
  '...GGLLGGGGGYYYYRRRRDDDDDYRRDDORRRWW........',
  '..GGGLGGGGLLYYYYRRRRDDDDDRRDDORRRWW.........',
  '..GGLOGGGGLLYYYYRRRRDDDDDRRDORRRWW..........',
  '.GGLLGGGGGLLYYYYRRRRDDDDDRROORRRWWW.........',
  '.GGLOGGDDDDDYYYYRRRRDDDDDRROOORRRWW.........',
  'GGLLGGGDDDDDYYYYRRRRDDVVVROOYYORRRWW........',
  'GGLOGGGDOOOODYYYRRRRDDVVVROYYWORRRRWW.......',
  'GGLOGGGDOYYODYYYRRRRDVWWVRYYWWORRRRRWWW.....',
  'GGLOGGGDOYYODYYYRRRRDVWWVRYYWWOOORRRRRWWW...',
  'GGLOGGGDOYYODYYYRRRRDVWWVRYYWWOOORRRRRWWWW..',
  'GGLOGGGDOYYODYYYRRRRDVWWVRYYWWOOORRRRRWWWW..',
  'GGLOGGGDOYYODYYYRRRRDVWWVRYYWWOOORRRRRWWW...',
  'GGLOGGGDOYYODYYYRRRRDVWWVRYYWWORRRRRWWW.....',
  'GGLOGGGDOOOODYYYRRRRDDVVVROYYWORRRRWW.......',
  'GGLLGGGDDDDDYYYYRRRRDDVVVROOYYORRRWW........',
  '.GGLOGGDDDDDYYYYRRRRDDDDDRROOORRRWW.........',
  '.GGLLGGGGGLLYYYYRRRRDDDDDRROORRRWWW.........',
  '..GGLOGGGGLLYYYYRRRRDDDDDRRDORRRWW..........',
  '..GGGLGGGGLLYYYYRRRRDDDDDRRDDORRRWW.........',
  '...GGLLGGGGGYYYYRRRRDDDDDYRRDDORRRWW........',
  '....GGLOGGGGYYYYRRRRDDDDDYYRRDDORRRW........',
  '.....GGGLGGGYYYRRRRRDDDDDYYYRRDDORRW........',
  '......GGLLGGYYYRRRRRDDDDORYYYRRDDRRW........',
  '.......GGLOGYYYRRRRRDDDDORRGYYRRRDRW........',
  '........GGGLYYYRRRRRDDDORRWGGYYRRRRW........',
  '.........GGLYYYYRRRRDDDRRW..GGYYRRWW........',
  '..........GGYYYYRRRRDDDRW....GGLLWW.........',
  '...........GGYYYRRRRRRW.....................',
  '............GGYYRRRRWW......................',
  '.............GGLLWWWW.......................',
];

const BOSS_PALETTES = {
  DREADNOUGHT: {
    W: '#ffffff',
    R: '#ef4444',
    D: '#7f1d1d',
    O: '#ff922e',
    Y: '#ffe14a',
    G: '#334155',
    L: '#cbd5e1',
    V: '#0f172a',
  },
  VALKYRIE: {
    W: '#ffffff',
    M: '#e879f9',
    B: '#9333ea',
    D: '#581c87',
    U: '#2e1065',
    C: '#00d8ff',
    G: '#334155',
    L: '#cbd5e1',
    O: '#ff922e',
    V: '#090d24',
  },
  TITAN: {
    W: '#ffffff',
    Y: '#ffe14a',
    O: '#ff922e',
    R: '#dc2626',
    D: '#7f1d1d',
    G: '#334155',
    L: '#e2e8f0',
    V: '#0f172a',
  },
};

function makeFlashPalette(palette) {
  const out = {};
  Object.keys(palette).forEach((k) => {
    out[k] = '#ffffff';
  });
  return out;
}

function drawBossFlame(ctx, x, y, halfH, frame, phaseOffset, colors) {
  const f = (frame + phaseOffset) % 4;
  const len = [5, 8, 4, 9][f];
  for (let dx = 0; dx < len; dx++) {
    const col = dx === 0 ? colors[0] : dx <= 2 ? colors[1] : dx <= 5 ? colors[2] : colors[3];
    ctx.fillStyle = col;
    const h = dx >= len - 2 ? Math.max(1, halfH - 1) : halfH;
    ctx.fillRect(x - dx, y - h, 1, h * 2);
  }
  if (f % 2 === 0) {
    ctx.fillStyle = colors[1];
    ctx.fillRect(x - len - 2, y - 1, 2, 2);
  }
}

export function drawBossSprite(ctx, boss, time) {
  const grids = {
    DREADNOUGHT: DREADNOUGHT_GRID,
    VALKYRIE: VALKYRIE_GRID,
    TITAN: TITAN_GRID,
  };
  const grid = grids[boss.variant] || DREADNOUGHT_GRID;
  const basePalette = BOSS_PALETTES[boss.variant] || BOSS_PALETTES.DREADNOUGHT;
  const flash = boss.hitFlashTimer > 0 || (boss.state === 'DEFEATING' && Math.floor(time * 24) % 2 === 0);
  const palette = flash ? makeFlashPalette(basePalette) : basePalette;
  const frame = Math.floor(time * 14) % 4;

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  // Special attack telegraph warning ring & laser sightlines before execution
  if (boss.state === 'FIGHTING' && boss.specialWarningTimer > 0) {
    const warnBlink = Math.floor(time * 18) % 2 === 0;
    const r = boss.hitRadius + 14;
    ctx.strokeStyle = warnBlink ? '#ffe14a' : '#ff2a2a';
    ctx.lineWidth = 3;
    ctx.strokeRect(-r, -r, r * 2, r * 2);

    // 8-way pixel telegraph rays
    ctx.fillStyle = warnBlink ? '#ffe14a' : '#ff922e';
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      for (let d = r + 6; d <= r + 32; d += 8) {
        ctx.fillRect(Math.floor(Math.cos(a) * d) - 2, Math.floor(Math.sin(a) * d) - 2, 4, 4);
      }
    }
  }

  ctx.rotate(boss.angle);
  ctx.scale(2.8, 2.8);

  const flameColors =
    boss.variant === 'VALKYRIE'
      ? ['#ffffff', '#00d8ff', '#d946ef', '#581c87']
      : ['#ffffff', '#ffe14a', '#ff922e', '#ff2a2a'];

  // Multiple visible rear engines
  drawBossFlame(ctx, -23, -10, 2, frame, 0, flameColors);
  drawBossFlame(ctx, -23, -3, 2, frame, 1, flameColors);
  drawBossFlame(ctx, -23, 3, 2, frame, 2, flameColors);
  drawBossFlame(ctx, -23, 10, 2, frame, 3, flameColors);

  blit(ctx, -22, -20, grid, palette);
  ctx.restore();
}

