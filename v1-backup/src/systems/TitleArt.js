// Authentic 1980s retro arcade pixel-art assets for the VOID RUNNER Title Screen.
// Zero gradients, zero blur — strictly solid pixel blocks and integer coordinates.

const LOGO_GLYPHS = {
  V: [
    '11...11',
    '11...11',
    '11...11',
    '11...11',
    '11...11',
    '.11.11.',
    '..111..',
    '...1...',
  ],
  O: [
    '.11111.',
    '11...11',
    '11...11',
    '11...11',
    '11...11',
    '11...11',
    '11...11',
    '.11111.',
  ],
  I: [
    '111111',
    '..11..',
    '..11..',
    '..11..',
    '..11..',
    '..11..',
    '..11..',
    '111111',
  ],
  D: [
    '11111..',
    '11..11.',
    '11...11',
    '11...11',
    '11...11',
    '11...11',
    '11..11.',
    '11111..',
  ],
  R: [
    '111111.',
    '11...11',
    '11...11',
    '111111.',
    '11.11..',
    '11..11.',
    '11...11',
    '11...11',
  ],
  U: [
    '11...11',
    '11...11',
    '11...11',
    '11...11',
    '11...11',
    '11...11',
    '11...11',
    '.11111.',
  ],
  N: [
    '11...11',
    '111..11',
    '1111.11',
    '11.1111',
    '11..111',
    '11...11',
    '11...11',
    '11...11',
  ],
  E: [
    '1111111',
    '11.....',
    '11.....',
    '111111.',
    '11.....',
    '11.....',
    '11.....',
    '1111111',
  ],
};

const VOID_ROW_COLORS = [
  '#ffffff',
  '#ffffff',
  '#ffe14a',
  '#ffe14a',
  '#ff922e',
  '#ff922e',
  '#ff3b1f',
  '#e11d48',
];

const RUNNER_ROW_COLORS = [
  '#ffffff',
  '#ffffff',
  '#ffe14a',
  '#ffe14a',
  '#ff922e',
  '#ff922e',
  '#ff3b1f',
  '#e11d48',
];

function drawBitmapWord(ctx, word, startX, startY, pxSize, rowColors, shadowColor, depthColor) {
  let cursorX = startX;
  const gap = 2;

  for (let idx = 0; idx < word.length; idx++) {
    const glyph = LOGO_GLYPHS[word[idx]];
    if (!glyph) continue;
    const cols = glyph[0].length;
    const rows = glyph.length;

    // Deep 3D solid block shadow (offset +2, +2 pixel blocks)
    ctx.fillStyle = depthColor;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (glyph[r][c] === '1') {
          ctx.fillRect((cursorX + c + 2) * pxSize, (startY + r + 2) * pxSize, pxSize, pxSize);
        }
      }
    }

    // Mid 3D solid block shadow (offset +1, +1 pixel blocks)
    ctx.fillStyle = shadowColor;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (glyph[r][c] === '1') {
          ctx.fillRect((cursorX + c + 1) * pxSize, (startY + r + 1) * pxSize, pxSize, pxSize);
        }
      }
    }

    // Foreground solid-band pixel blocks
    for (let r = 0; r < rows; r++) {
      ctx.fillStyle = rowColors[r] || '#ffffff';
      for (let c = 0; c < cols; c++) {
        if (glyph[r][c] === '1') {
          ctx.fillRect((cursorX + c) * pxSize, (startY + r) * pxSize, pxSize, pxSize);
        }
      }
    }

    cursorX += cols + gap;
  }
}

function measureBitmapWord(word) {
  let totalCols = 0;
  for (let i = 0; i < word.length; i++) {
    const g = LOGO_GLYPHS[word[i]];
    if (!g) continue;
    totalCols += g[0].length + (i < word.length - 1 ? 2 : 0);
  }
  return totalCols;
}

export function drawTitleLogo(canvas) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const pxSize = 7;
  const cols = Math.floor(canvas.width / pxSize);
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const voidCols = measureBitmapWord('VOID');
  const runnerCols = measureBitmapWord('RUNNER');

  const voidStartX = Math.floor((cols - voidCols) / 2);
  const runnerStartX = Math.floor((cols - runnerCols) / 2);

  // Decorative solid arcade pixel rules flanking "VOID"
  ctx.fillStyle = '#00e5ff';
  ctx.fillRect(runnerStartX * pxSize, 3 * pxSize, Math.max(2, voidStartX - runnerStartX - 2) * pxSize, pxSize);
  ctx.fillRect((voidStartX + voidCols + 2) * pxSize, 3 * pxSize, Math.max(2, voidStartX - runnerStartX - 2) * pxSize, pxSize);
  ctx.fillStyle = '#266ef6';
  ctx.fillRect(runnerStartX * pxSize, 5 * pxSize, Math.max(2, voidStartX - runnerStartX - 2) * pxSize, pxSize);
  ctx.fillRect((voidStartX + voidCols + 2) * pxSize, 5 * pxSize, Math.max(2, voidStartX - runnerStartX - 2) * pxSize, pxSize);

  drawBitmapWord(ctx, 'VOID', voidStartX, 1, pxSize, VOID_ROW_COLORS, '#991b1b', '#450a0a');
  drawBitmapWord(ctx, 'RUNNER', runnerStartX, 12, pxSize, RUNNER_ROW_COLORS, '#991b1b', '#450a0a');
}

// Detailed 84x84 diagonal pixel-art hero spaceship (facing diagonally upper-right).
// Diagonal coordinates:
//   u = c - r            (along ship spine: + = nose, - = tail)
//   d = (r + c) - 82     (perpendicular across wings: - = upper-left, + = lower-right)
const HERO_SIZE = 84;
const CENTER_SUM = 82;

const HERO_PALETTE = {
  O: '#091836', // deep blue hull outline / shadow border
  D: '#12367c', // deep blue armor shadow
  B: '#266ef6', // classic arcade blue mid-shadow
  C: '#00d8ff', // bright cyan armor
  S: '#6ee7ff', // pale cyan highlight
  W: '#ffffff', // crisp white armor & specular edge
  G: '#3b485e', // dark mechanical grey
  M: '#64748b', // mid mechanical grey
  L: '#cbd5e1', // bright metallic grey
  V: '#0a1f4a', // cockpit dark glass interior
  Y: '#ffe14a', // intake / engine accent yellow
};

function buildHeroShipGrid() {
  const grid = Array.from({ length: HERO_SIZE }, () => Array(HERO_SIZE).fill('.'));

  const put = (r, c, ch) => {
    if (r >= 0 && r < HERO_SIZE && c >= 0 && c < HERO_SIZE) {
      grid[r][c] = ch;
    }
  };

  for (let r = 0; r < HERO_SIZE; r++) {
    for (let c = 0; c < HERO_SIZE; c++) {
      const u = c - r;
      const d = r + c - CENTER_SUM;
      const ad = Math.abs(d);

      // 1. Long sleek forward nose cone & armored lance (u from +22 to +60)
      if (u >= 22 && u <= 60) {
        const halfW =
          u >= 56 ? 0 :
          u >= 49 ? 1 :
          u >= 42 ? 2 :
          u >= 35 ? 3 :
          u >= 28 ? 4 : 5;
        if (ad <= halfW) {
          if (u >= 55) put(r, c, 'W');
          else if (u >= 48 && ad === 0) put(r, c, 'W');
          else if (d < 0) put(r, c, ad === halfW ? 'W' : 'S');
          else if (d === 0) put(r, c, u >= 36 ? 'W' : 'C');
          else put(r, c, ad === halfW ? 'D' : 'B');
        }
      }

      // 2. Main armored fuselage (u from -20 to +24)
      if (u >= -20 && u <= 24) {
        const bodyW =
          u >= 18 ? 6 :
          u >= 10 ? 7 :
          u >= -4 ? 8 :
          u >= -14 ? 7 : 6;
        if (ad <= bodyW) {
          if (d < -1) {
            put(r, c, ad === bodyW ? 'W' : ad >= bodyW - 2 ? 'S' : 'C');
          } else if (d <= 1) {
            put(r, c, 'C');
          } else {
            put(r, c, ad === bodyW ? 'D' : ad >= bodyW - 2 ? 'D' : 'B');
          }
        }

        // Fuselage panel seams & armor ridges
        if (ad === 5 && u >= -14 && u <= 16) {
          put(r, c, d < 0 ? 'L' : 'G');
        }
        if ((u === -2 || u === -10) && ad <= 6) {
          put(r, c, d < 0 ? 'B' : 'D');
        }

        // Prominent visible cockpit canopy (u from +6 to +24, ad <= 4)
        if (u >= 6 && u <= 24 && ad <= 4) {
          const capW = u >= 22 ? 1 : u >= 19 ? 2 : u >= 9 ? 3 : 2;
          if (ad <= capW) {
            const onRim = ad === capW || u === 6 || u === 24;
            if (onRim) {
              put(r, c, 'O');
            } else if (d === -1 && u >= 13 && u <= 20) {
              put(r, c, 'W'); // crisp specular glass glint
            } else if (d === -1 && u >= 9 && u <= 12) {
              put(r, c, 'C');
            } else {
              put(r, c, 'V'); // deep dark sapphire cockpit visor
            }
          }
        }
      }

      // 3. Large sweeping multi-layered delta wings (u from -24 to +12)
      if (u >= -24 && u <= 12) {
        const wingReach = Math.floor(8 + (12 - u) * 0.94);
        if (ad >= 6 && ad <= wingReach && ad <= 35) {
          // Swept trailing notch on outer rear wing
          if (u < -17 && ad > 23) continue;
          if (u < -20 && ad > 17) continue;

          const onLeadingEdge = ad >= wingReach - 1;
          const onTrailingEdge = u <= -22 || (u <= -17 && ad >= 18);

          if (d < 0) {
            // Lit upper-left wing: crisp white leading edge, cyan armor, blue accents
            if (onLeadingEdge) put(r, c, 'W');
            else if (onTrailingEdge) put(r, c, 'B');
            else if (ad >= 13 && ad <= 16 && u >= -16 && u <= 2) put(r, c, 'W'); // white wing armor stripe
            else if (ad >= 24 && ad <= 26 && u >= -15 && u <= -4) put(r, c, 'B'); // structural rib
            else if (ad === 10 && u >= -16 && u <= 4) put(r, c, 'L');
            else if (ad <= 12) put(r, c, 'S');
            else put(r, c, 'C');
          } else {
            // Shaded lower-right wing: cyan edge, blue armor, deep blue shadow pixels
            if (onLeadingEdge) put(r, c, 'C');
            else if (onTrailingEdge) put(r, c, 'D');
            else if (ad >= 13 && ad <= 16 && u >= -16 && u <= 2) put(r, c, 'C'); // cyan wing armor stripe
            else if (ad >= 24 && ad <= 26 && u >= -15 && u <= -4) put(r, c, 'D'); // structural shadow rib
            else if (ad === 10 && u >= -16 && u <= 4) put(r, c, 'M');
            else if (ad <= 12) put(r, c, 'B');
            else put(r, c, 'D');
          }
        }
      }

      // 4. Heavy wing-mounted twin laser cannons (ad 20..22, u -14 to +20)
      if (ad >= 20 && ad <= 22 && u >= -14 && u <= 20) {
        if (u >= 17 && ad === 21) put(r, c, 'W');
        else if (u >= 12 && ad === 21) put(r, c, 'C');
        else if (u >= 9 && ad === 21) put(r, c, 'L');
        else if (u <= 8) {
          if (ad === 21) put(r, c, d < 0 ? 'W' : 'L');
          else put(r, c, d < 0 ? 'M' : 'G');
        }
      }

      // 5. Outer swept wingtip fins & stabilizers (ad 32..35, u -20 to -6)
      if (ad >= 32 && ad <= 35 && u >= -20 && u <= -6) {
        if (u >= -9 && (ad === 33 || ad === 34)) put(r, c, 'W');
        else if (ad === 35) put(r, c, d < 0 ? 'S' : 'B');
        else put(r, c, d < 0 ? 'C' : 'D');
      }

      // 6. Detailed mechanical engine assembly & triple thruster pods (u -28 to -13)
      if (u >= -28 && u <= -13) {
        // Center main engine cowling & exhaust ring
        if (ad <= 6) {
          if (u <= -26) put(r, c, ad <= 4 ? 'G' : 'O');
          else if (u <= -24) put(r, c, ad <= 3 ? 'Y' : 'M');
          else if (u <= -19) put(r, c, d < 0 ? 'L' : ad % 2 === 0 ? 'M' : 'G');
          else put(r, c, d < 0 ? 'L' : 'M');
        }

        // Flanking twin side thruster pods (ad 10..15)
        if (ad >= 10 && ad <= 15 && u >= -26 && u <= -14) {
          if (u <= -24) put(r, c, ad >= 11 && ad <= 14 ? 'G' : 'O');
          else if (u <= -22) put(r, c, ad === 12 || ad === 13 ? 'Y' : 'M');
          else if (ad === 10 || ad === 15) put(r, c, d < 0 ? 'B' : 'D');
          else put(r, c, d < 0 ? 'L' : 'M');
        }
      }

      // 7. Dorsal spine cooling vents along rear fuselage (u -14 to +2, ad <= 2)
      if (u >= -14 && u <= 2 && ad <= 2) {
        if (ad === 0) put(r, c, u % 3 === 0 ? 'W' : 'L');
        else put(r, c, d < 0 ? 'M' : 'G');
      }
    }
  }

  // Crisp 1px deep-blue arcade outline around the hull
  const outlined = grid.map((row) => row.slice());
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  for (let r = 1; r < HERO_SIZE - 1; r++) {
    for (let c = 1; c < HERO_SIZE - 1; c++) {
      if (grid[r][c] !== '.') continue;
      for (const [dr, dc] of dirs) {
        if (grid[r + dr][c + dc] !== '.') {
          outlined[r][c] = 'O';
          break;
        }
      }
    }
  }

  return outlined;
}

const HERO_SHIP_GRID = buildHeroShipGrid();

function drawHeroFlames(ctx, ox, oy, frame) {
  // 4-frame animated yellow/orange rocket flames shooting diagonally down-left
  const centerReach = [44, 49, 41, 52][frame % 4];
  const sideReach = [37, 41, 35, 43][frame % 4];

  for (let r = 0; r < HERO_SIZE + 14; r++) {
    for (let c = -14; c < HERO_SIZE; c++) {
      const u = c - r;
      const d = r + c - CENTER_SUM;
      const ad = Math.abs(d);

      // Center primary rocket exhaust (starts at u = -29)
      if (u <= -29 && u >= -centerReach) {
        const dist = -29 - u;
        const maxW = dist < 4 ? 4 : dist < 9 ? 3 : dist < 14 ? 2 : dist < 19 ? 1 : 0;
        if (ad <= maxW) {
          if (dist <= 3 && ad <= 2) ctx.fillStyle = '#ffffff';
          else if (dist <= 9 && ad <= 2) ctx.fillStyle = '#ffe14a';
          else if (dist <= 15) ctx.fillStyle = '#ff922e';
          else ctx.fillStyle = '#ff2a2a';
          ctx.fillRect(ox + c, oy + r, 1, 1);
        }
      }

      // Twin side thruster rocket plumes (ad = 11..14, starts at u = -27)
      if (u <= -27 && u >= -sideReach && ad >= 11 && ad <= 14) {
        const dist = -27 - u;
        const wingW = dist < 4 ? 14 : 13;
        const innerW = dist < 4 ? 11 : 12;
        if (ad >= innerW && ad <= wingW) {
          if (dist <= 2 && (ad === 12 || ad === 13)) ctx.fillStyle = '#ffffff';
          else if (dist <= 6) ctx.fillStyle = '#ffe14a';
          else if (dist <= 11) ctx.fillStyle = '#ff922e';
          else ctx.fillStyle = '#ff2a2a';
          ctx.fillRect(ox + c, oy + r, 1, 1);
        }
      }
    }
  }

  // Frame-by-frame detached exhaust embers
  const sparks = [
    [[-48, 0, '#ffe14a'], [-51, -2, '#ff922e'], [-43, 12, '#ff922e'], [-41, -13, '#ffe14a']],
    [[-54, 1, '#ff922e'], [-46, -12, '#ffe14a'], [-55, -1, '#ff2a2a'], [-44, 13, '#ff2a2a']],
    [[-45, 2, '#ffe14a'], [-49, 0, '#ff2a2a'], [-39, -13, '#ff922e'], [-42, 12, '#ffe14a']],
    [[-56, 0, '#ffe14a'], [-52, 2, '#ff922e'], [-47, 13, '#ff2a2a'], [-45, -12, '#ff922e']],
  ][frame % 4];

  for (const [u, d, col] of sparks) {
    const c = Math.floor((CENTER_SUM + d + u) / 2);
    const r = Math.floor((CENTER_SUM + d - u) / 2);
    ctx.fillStyle = col;
    ctx.fillRect(ox + c, oy + r, 1, 1);
  }
}

export class TitleHeroScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.time = 0;
    this.particles = Array.from({ length: 36 }, (_, i) => ({
      x: (i * 23) % 98,
      y: (i * 29) % 98,
      speed: 16 + (i % 5) * 7,
      size: i % 6 === 0 ? 2 : 1,
      color: i % 4 === 0 ? '#00d8ff' : i % 3 === 0 ? '#ffe14a' : i % 7 === 0 ? '#ff922e' : '#ffffff',
    }));
  }

  update(dt) {
    if (!this.canvas) return;
    this.time += dt;

    // Tight 96x96 logical canvas at scale 5 -> 480x480 canvas so ship fills ~88% of canvas
    const logicalW = 96;
    const logicalH = 96;
    const scale = Math.max(2, Math.floor(this.canvas.width / logicalW));

    const ctx = this.ctx;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    ctx.save();
    ctx.scale(scale, scale);

    // 1. Small animated pixel space particles streaming diagonally past the ship
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      p.x -= p.speed * dt;
      p.y += p.speed * dt;
      if (p.x < 0 || p.y >= logicalH) {
        if (i % 2 === 0) {
          p.x = 24 + ((i * 19) % (logicalW - 24));
          p.y = -2;
        } else {
          p.x = logicalW + 1;
          p.y = (i * 17) % (logicalH - 24);
        }
      }
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.floor(p.x), Math.floor(p.y), p.size, p.size);
    }

    // 2. Gentle stepped floating motion on integer pixel grid
    const floatY = Math.round(Math.sin(this.time * 2.4) * 2.5);
    const ox = 9;
    const oy = 4 + floatY;

    // 3. Animated yellow/orange rocket flames
    const flameFrame = Math.floor(this.time * 10) % 4;
    drawHeroFlames(ctx, ox, oy, flameFrame);

    // 4. Detailed original pixel-art ship
    for (let r = 0; r < HERO_SIZE; r++) {
      const row = HERO_SHIP_GRID[r];
      for (let c = 0; c < HERO_SIZE; c++) {
        const ch = row[c];
        if (ch === '.') continue;
        ctx.fillStyle = HERO_PALETTE[ch];
        ctx.fillRect(ox + c, oy + r, 1, 1);
      }
    }

    // 5. Twinkling pixel cross-stars around the ship
    const twinklePhase = Math.floor(this.time * 4) % 4;
    const glints = [
      [12, 24, '#ffffff'],
      [82, 12, '#00d8ff'],
      [84, 68, '#ffe14a'],
      [20, 82, '#ffffff'],
    ];
    const [gx, gy, gcol] = glints[twinklePhase];
    ctx.fillStyle = gcol;
    ctx.fillRect(gx, gy, 1, 1);
    if (Math.floor(this.time * 8) % 2 === 0) {
      ctx.fillRect(gx - 1, gy, 3, 1);
      ctx.fillRect(gx, gy - 1, 1, 3);
    }

    ctx.restore();
  }
}
