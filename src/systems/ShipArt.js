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

// Detailed 26x24 combat sprites (facing +X right for manual aim rotation).
// Rendered at scale 2 => 52x48px (~40%+ larger than original 36x32px).
const SHARKFIN = [
  '..........................',
  '......WW..................',
  '.....WCCW.................',
  '....WCCBBW................',
  '...GGLCBBBW...............',
  '....GGCBBBBW..............',
  '...GGGCCCCBBW.............',
  '..GGLLCCCCSSBW............',
  '.GLLGGCCCCSSCCWW..........',
  '.GGGDDCCCCVVSSCCWW........',
  'GGGADDCCCCVVVVSSCCWW......',
  'GLLADDCCSSVVWWVVSSCCWWWW..',
  'GLLADDCCSSVVWWVVSSCCWWWW..',
  'GGGADDCCCCVVVVSSCCWW......',
  '.GGGDDCCCCVVSSCCWW........',
  '.GLLGGCCCCSSCCWW..........',
  '..GGLLCCCCSSBW............',
  '...GGGCCCCBBW.............',
  '....GGCBBBBW..............',
  '...GGLCBBBW...............',
  '....WCCBBW................',
  '.....WCCW.................',
  '......WW..................',
  '..........................',
];

const NOVAWING = [
  '............LLWW..........',
  '......WW...GGCCWW.........',
  '.....WCCW..GGCCBW.........',
  '....WCCBBWGGCCBBW.........',
  '...WCCCBBBWCCBBW..........',
  '..GGLCCBBBBCCBW...........',
  '..GGCCCBBBBCCW............',
  '..GGLCCSSSSCCW............',
  '.GLLGGCSSVVSSCCW..........',
  '.GGGDDCCVVWWVVCCWW........',
  'GGGADDCCVVWWVVSSCCWW......',
  'GLLADDCCSSVVSSCCSSCCWWWW..',
  'GLLADDCCSSVVSSCCSSCCWWWW..',
  'GGGADDCCVVWWVVSSCCWW......',
  '.GGGDDCCVVWWVVCCWW........',
  '.GLLGGCSSVVSSCCW..........',
  '..GGLCCSSSSCCW............',
  '..GGCCCBBBBCCW............',
  '..GGLCCBBBBCCBW...........',
  '...WCCCBBBWCCBBW..........',
  '....WCCBBWGGCCBBW.........',
  '.....WCCW..GGCCBW.........',
  '......WW...GGCCWW.........',
  '............LLWW..........',
];

const IRONCOMET = [
  '..........................',
  '......GGWW................',
  '.....GGAACW...............',
  '....GGAAACCW..............',
  '...GGAAABCCCW.............',
  '..GGAAAABBCCBW............',
  '..GLLAAABBBCCBW...........',
  '.GLLGAAABBBCCBBW..........',
  '.GGGDDAAVVVSSCCWW.........',
  'GGGADDAAVVWWWSSCCWW.......',
  'GLLADDAAVVWWWVVSSCCWW.....',
  'GLLADDAACCVVVCCSSCCWWWW...',
  'GLLADDAACCVVVCCSSCCWWWW...',
  'GLLADDAAVVWWWVVSSCCWW.....',
  'GGGADDAAVVWWWSSCCWW.......',
  '.GGGDDAAVVVSSCCWW.........',
  '.GLLGAAABBBCCBBW..........',
  '..GLLAAABBBCCBW...........',
  '..GGAAAABBCCBW............',
  '...GGAAABCCCW.............',
  '....GGAAACCW..............',
  '.....GGAACW...............',
  '......GGWW................',
  '..........................',
];

const COMBAT_PALETTES = {
  SHARKFIN: {
    W: '#ffffff',
    S: '#7cf0ff',
    C: '#00d8ff',
    B: '#266ef6',
    D: '#12367c',
    A: '#ff922e',
    V: '#081b42',
    G: '#475569',
    L: '#cbd5e1',
  },
  NOVAWING: {
    W: '#ffffff',
    S: '#ff8cd4',
    C: '#ff2b9e',
    B: '#d00082',
    D: '#8b0058',
    A: '#00d8ff',
    V: '#1b3b6f',
    G: '#526075',
    L: '#b0bec5',
  },
  IRONCOMET: {
    W: '#ffffff',
    S: '#ffe14a',
    C: '#ff922e',
    B: '#c45e12',
    D: '#7c2d12',
    A: '#ffe14a',
    V: '#1e293b',
    G: '#526075',
    L: '#cbd5e1',
  },
  SPECTRE_X: {
    W: '#ffffff',
    S: '#e879f9',
    C: '#00d8ff',
    B: '#9333ea',
    D: '#3b0764',
    A: '#00d8ff',
    V: '#090d24',
    G: '#475569',
    L: '#cbd5e1',
  },
  SOLARIS_PRIME: {
    W: '#ffffff',
    S: '#ffffff',
    C: '#ffe14a',
    B: '#ff922e',
    D: '#991b1b',
    A: '#ff2a2a',
    V: '#1e1b4b',
    G: '#475569',
    L: '#e2e8f0',
  },
};

// High-detail 28x28 showcase sprites (facing UP) for Ship Selection screen
const SHOWCASE_SHARKFIN = [
  '.............WW.............',
  '............WCCW............',
  '............WCCW............',
  '...........WCCCCW...........',
  '...........WCBBCW...........',
  '..........WCCWWCCW..........',
  '..........WCBWWBCW..........',
  '.........WCCBBBBCCW.........',
  '.........WCBDDDDCCW.........',
  '........WCCBBDDDBCCW........',
  '.......WCCCBBGGGBCCCW.......',
  '......WC..CBBGGGBC..CW......',
  '.....WCC..CBBBBBBC..CCW.....',
  '....WCCC..WCCCCCCW..CCCW....',
  '....WCCB.WCCBBBBCCW.BCCW....',
  '...WCCBB.WCBBDDDBCW.BBCCW...',
  '..WCCBBBWCBBDDDDDBCWBbbCCW..'.replace(/b/g, 'B'),
  '..WCBBBBWCBBDDDDDBCBBBBBCW..',
  '.WCCBBBBBCBBGGGGGBCBBBBBCWW.',
  '.WCBBBBBCCGGGGGGGGCCBBBBBCW.',
  '.WBBGGGGCCGGGGGGGGCCGGGGBBW.',
  '.MBBGGGG.CGGLLLLGGC.GGGGBBM.',
  '.MBB.....CGGLLLLGGC.....BBM.',
  '.M.......DGG....GGD.......M.',
  '.........GGG....GGG.........',
  '.........GGG....GGG.........',
  '............................',
  '............................',
];

const SHOWCASE_NOVAWING = [
  '.....W................W.....',
  '.....W................W.....',
  '....WCW..............WCW....',
  '....WMW..............WMW....',
  '....LGL..............LGL....',
  '....LGL......WW......LGL....',
  '...PMMP.....WMMW.....PMMP...',
  '...PMMP....WMMMMW....PMMP...',
  '..PMMMP...WMMWWMMW...PMMMP..',
  '..PMMMP..WMMWWWWMMW..PMMMP..',
  '.PMMMMP..WMMPPPPMMW..PMMMMP.',
  '.PMMMMP.WMMPPPPPPMMW.PMMMMP.',
  '.PMMMPPPMMPPPPPPPPMMPPPMMMP.',
  'PMMMPPPPMMPPGLLGPPMMPPPPMMMP',
  'PMMPPPPPMPPPGLLGPPMPPPPPMMMP',
  'PMPPPPPPMMPPGGGGPPMMPPPPPMP.',
  'PMPPPPPPMMPPPPPPPPMMPPPPPMP.',
  'PP......MMPPPPPPPPMM......PP',
  '........MMPPGLLGPPMM........',
  '........MPPPGGGGPPPM........',
  '.......MMPPPGGGGPPPMM.......',
  '......MMMP..GGGG..PMMM......',
  '......MMP...GGGG...PMM......',
  '.....MMP....L..L....PMM.....',
  '.....PP.....G..G.....PP.....',
  '............G..G............',
  '............................',
  '............................',
];

const SHOWCASE_IRONCOMET = [
  '............LLLL............',
  '...........LOOOOL...........',
  '..........LOOOOOOL..........',
  '.........LOOYYYYOOL.........',
  '........LOOYYWWYYOOL........',
  '........LOOYWWWWYOOL........',
  '.......LOOYYWWWWYYOOL.......',
  '......LOOOYYYYYYYYOOOL......',
  '.....LOOORROOOOOORROOOL.....',
  '....LOOORROOOGGOOORROOOL....',
  '...LOOORROOOGLLGOOORROOOL...',
  '..WOOORROOOOGLLGOOOORROOOW..',
  '..LOORROOOOOGGGGOOOOORROOL..',
  '.LLORROOOOOOYYYYOOOOOORROLL.',
  '.LLORROOORROYYYYORROOORROLL.',
  '.GGRROOORROOYYYYOORROOORRGG.',
  '.GGRROOORROOOOOOOORROOORRGG.',
  '.GGRRRRRROOOGGGGOOORRRRRRGG.',
  '.GGGRRRRROOOGLLGOOORRRRRGGG.',
  '..GGGRRRROOOGGGGOOORRRRGGG..',
  '..GG..RRROO......OORRR..GG..',
  '......GGGOO......OOGGG......',
  '......GGGG........GGGG......',
  '......GLLG........GLLG......',
  '......GGGG........GGGG......',
  '............................',
  '............................',
  '............................',
];

const SHOWCASE_PALETTE = {
  W: '#ffffff',
  C: '#00d8ff',
  B: '#266ef6',
  D: '#133b8c',
  G: '#526075',
  L: '#b0bec5',
  M: '#ff2b9e',
  P: '#8b0058',
  O: '#ff922e',
  R: '#c45e12',
  Y: '#ffe14a',
};

const THRUSTER_NOZZLES = {
  SHARKFIN: [10, 17],
  NOVAWING: [12, 15],
  IRONCOMET: [7, 20],
  SPECTRE_X: [11, 16],
  SOLARIS_PRIME: [8, 19],
};

export function getShipPalette(shipId) {
  return COMBAT_PALETTES[shipId] || COMBAT_PALETTES.SHARKFIN;
}

export function drawShipArt(ctx, shipId, { flash = false, scale = 2 } = {}) {
  const grids = {
    SHARKFIN,
    NOVAWING,
    IRONCOMET,
    SPECTRE_X: NOVAWING,
    SOLARIS_PRIME: IRONCOMET,
  };
  const grid = grids[shipId] || SHARKFIN;
  const palette = { ...getShipPalette(shipId) };
  if (flash) {
    Object.keys(palette).forEach((key) => {
      palette[key] = '#ffffff';
    });
  }

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.scale(scale, scale);
  blit(ctx, -13, -12, grid, palette);
  ctx.restore();
}

export function drawShipShowcase(ctx, shipId, width, height, time, particles) {
  const grids = {
    SHARKFIN: SHOWCASE_SHARKFIN,
    NOVAWING: SHOWCASE_NOVAWING,
    IRONCOMET: SHOWCASE_IRONCOMET,
    SPECTRE_X: SHOWCASE_NOVAWING,
    SOLARIS_PRIME: SHOWCASE_IRONCOMET,
  };
  const grid = grids[shipId] || SHOWCASE_SHARKFIN;
  const showcasePalette = { ...SHOWCASE_PALETTE };
  if (shipId === 'SPECTRE_X') {
    showcasePalette.M = '#00d8ff';
    showcasePalette.P = '#9333ea';
    showcasePalette.C = '#e879f9';
  } else if (shipId === 'SOLARIS_PRIME') {
    showcasePalette.O = '#ffe14a';
    showcasePalette.R = '#ff2a2a';
    showcasePalette.Y = '#ffffff';
  }
  const scale = 6;
  const logicalW = Math.floor(width / scale);
  const logicalH = Math.floor(height / scale);

  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, width, height);

  ctx.save();
  ctx.scale(scale, scale);

  if (particles) {
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.floor(p.x * logicalW), Math.floor(p.y * logicalH), 1, p.size);
    }
  }

  const floatY = Math.round(Math.sin(time * 2.5) * 1.2);
  const ox = Math.floor((logicalW - 28) / 2);
  const oy = Math.floor((logicalH - 28) / 2) - 2 + floatY;

  const nozzles = THRUSTER_NOZZLES[shipId] || THRUSTER_NOZZLES.SHARKFIN;
  const frame = Math.floor(time * 10) % 4;
  const flameLens = [4, 6, 3, 7];
  const flameLen = flameLens[frame];

  for (const nx of nozzles) {
    for (let dy = 0; dy < flameLen; dy++) {
      const py = oy + 25 + dy;
      if (dy === 0) ctx.fillStyle = '#ffffff';
      else if (dy <= 2) ctx.fillStyle = '#ffe14a';
      else if (dy <= 4) ctx.fillStyle = '#ff922e';
      else ctx.fillStyle = '#ff2a2a';
      ctx.fillRect(ox + nx, py, 2, 1);
    }
    if (frame % 2 === 0) {
      ctx.fillStyle = '#ffe14a';
      ctx.fillRect(ox + nx, oy + 26 + flameLen, 1, 1);
    }
  }

  blit(ctx, ox, oy, grid, showcasePalette);
  ctx.restore();
}
