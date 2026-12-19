// The top-down town: map drawing, walking, collisions and things to interact with.
XM.world = (() => {
  'use strict';
  const { px, mk, BOY, BOY_PATCH, BOWIE, KISS, paintTree, drawTreeLights, frameOf, bobOf, sfx, LIGHT_COLORS, heart } = XM;

  let MAP, MW, MH;           // the area you're in right now (the town, or inside home)
  const TS = 16;
  // Lenny's spot (D) is walkable: he leaves it! Lower-case w v h | _ = c are inside home.
  const SOLID = new Set('`THWOFZf~rmlXGwvh|_ckKbodnpytagijszeqJMNBAUVYRLIEQC%P#&x+^123456789@!?*0>{};:[]()<-/');   // the door mat (=) is the way out
  const DECOR = 'bodnpytagijszeqJMNBAUVYRLIE%Px+^1234567890>{};:[]()<-';   // shop + home things (see map.js)
  // which shop things you can press F on (just a couple per shop, so it stays a little surprise)
  // the one or two things per shop that have a line: which tile [x, y] (spread around so they're not always in the
  // same corner), and i, which of that thing's lines it says (so the words stay the same wherever it sits)
  const LOOK_AT = {
    grocery: { i: [1, 6, 6], s: [8, 2, 10] }, bakery: { o: [10, 2, 12], L: [4, 5, 9] }, flowers: { n: [9, 5, 3] },
    cafe: { y: [8, 2, 3], t: [2, 7, 7] }, blindbox: { g: [8, 5, 9], a: [1, 6, 3] }, cards: { q: [4, 5, 9], e: [10, 3, 4] },
    games: { M: [10, 5, 4], J: [2, 2, 3] }, pets: { U: [10, 5, 13] }, music: { P: [10, 6, 4] }, movies: { R: [10, 5, 15], V: [9, 2, 3] }, home: {},
  };   // home: see story.homeLook
  const LOOKS = XM.CFG.story.look || {}, STORY = XM.CFG.story;   // what he says when he looks at them (config.js)
  const DOG_RUN = 105;       // how fast Lenny runs out to meet you
  const DOG_SPEED_HOME = 55;   // how fast he trots to his bed
  const DOG_GAP = 30;        // how far behind you he trots
  const SNIFF = 60;          // how close a present has to be for Lenny to smell it
  const SPEED = 64;          // walking speed (pixels per second)
  const REACH = 24;         // how close you need to be to press F

  const tile = (tx, ty) => (tx < 0 || ty < 0 || tx >= MW || ty >= MH ? 'T' : MAP[ty][tx]);
  const solid = (x, y) => SOLID.has(tile(Math.floor(x / TS), Math.floor(y / TS)));
  const isTopLeft = (tx, ty, c) => tile(tx, ty) === c && tile(tx - 1, ty) !== c && tile(tx, ty - 1) !== c;
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function flipped(c) {
    const o = mk(c.width, c.height), g = o.getContext('2d');
    g.scale(-1, 1); g.drawImage(c, -c.width, 0);
    return o;
  }

  // ---------- tiny 3x5 font for signs and key bubbles ----------
  const FONT = {
    A: '.X.X.XXXXX.XX.X', B: 'XX.X.XXX.X.XXX.', C: 'XXXX..X..X..XXX', D: 'XX.X.XX.XX.XXX.',
    E: 'XXXX..XX.X..XXX', F: 'XXXX..XX.X..X..', G: 'XXXX..X.XX.XXXX', H: 'X.XX.XXXXX.XX.X',
    I: 'XXX.X..X..X.XXX', J: '..X..X..XX.XXXX', K: 'X.XX.XXX.X.XX.X', L: 'X..X..X..X..XXX',
    M: 'X.XXXXXXXX.XX.X', N: 'XX.X.XX.XX.XX.X', O: 'XXXX.XX.XX.XXXX', P: 'XX.X.XXX.X..X..',
    Q: 'XXXX.XX.XXXX..X', R: 'XX.X.XXX.X.XX.X', S: 'XXXX..XXX..XXXX', T: 'XXX.X..X..X..X.',
    U: 'X.XX.XX.XX.XXXX', V: 'X.XX.XX.XX.X.X.', W: 'X.XX.XXXXXXXX.X', X: 'X.XX.X.X.X.XX.X',
    Y: 'X.XX.X.X..X..X.', Z: 'XXX..X.X.X..XXX',
  };
  // each letter is 15 cells: 3 wide x 5 tall, row by row
  function text(g, str, x, y, col) {
    [...str.toUpperCase()].forEach((ch, n) => [...(FONT[ch] || '')].forEach((v, k) => {
      if (v === 'X') px(g, x + n * 4 + (k % 3), y + Math.floor(k / 3), 1, 1, col);
    }));
  }

  // ---------- prop art ----------
  const INK = '#2b1d2a', SNOW = '#eaf0fa', SNOW_DOT = '#d8e1f1', WHITE = '#f4f8ff';

  function makePine() {
    const c = mk(16, 26), g = c.getContext('2d');
    const tiers = [[0, 6, 0, 3], [4, 12, 1, 5], [9, 19, 2, 6]];
    px(g, 2, 24, 12, 2, '#d3dcee');
    px(g, 6, 19, 3, 5, INK); px(g, 7, 19, 1, 4, '#6b4226');
    for (let y = 0; y <= 19; y++) {
      let half = -1, start = 0;
      for (const [s, e, h0, h1] of tiers) {
        if (y >= s && y <= e) {
          const h = Math.round(h0 + ((y - s) / (e - s)) * (h1 - h0));
          if (h > half) { half = h; start = s; }
        }
      }
      if (half < 0) continue;
      px(g, 7 - half - 1, y, half * 2 + 3, 1, '#173a2a');
      px(g, 7 - half, y, half * 2 + 1, 1, '#2f7d52');
      px(g, 8, y, half, 1, '#256845');
      // thick snow caps on every tier, drooping down in clumps
      const d = y - start, w = half * 2 + 1;
      if (d < 2) px(g, 7 - half - 1, y, w + 2, 1, WHITE);
      else if (d === 2) { px(g, 7 - half, y, w, 1, WHITE); px(g, 8, y, half, 1, '#dbe6f7'); }
      else if (d === 3) for (let x = 7 - half; x < 7 - half + w; x += 2) px(g, x, y, 1, 1, x > 7 ? '#dbe6f7' : WHITE);
    }
    // snow piled on the tips of each tier, and a dusting of flakes caught in the branches
    for (const [, e, , h1] of tiers) { px(g, 7 - h1 - 1, e, 2, 1, WHITE); px(g, 7 + h1, e, 2, 1, '#dbe6f7'); }
    for (const [x, y] of [[5, 8], [9, 11], [4, 15], [10, 16], [7, 17], [3, 18]]) px(g, x, y, 1, 1, WHITE);
    px(g, 6, 0, 3, 1, WHITE);   // a little snow cap on top
    return c;
  }

  // Every snowman is a little different: hat, scarf, arms and size change with i.
  const SNOWMEN = [
    { hat: 'top', band: '#d93b45', scarf: '#d93b45', arms: 'wave', size: 3 },
    { hat: 'reindeer', hatCol: '#8b5a2b', scarf: '#f7c948', arms: 'down', size: 2 },   // the one in a reindeer hat (durrr)
    { hat: 'santa', scarf: '#3f9d5d', arms: 'up', size: 3 },
    { hat: 'earmuffs', hatCol: '#f48fb1', scarf: '#b9a3e3', arms: 'down', size: 2 },
    { hat: 'beanie', hatCol: '#d93b45', scarf: '#4f7fd9', arms: 'wave', size: 3 },
    { hat: 'top', band: '#3f9d5d', scarf: '#f7c948', arms: 'up', size: 2 },
    { hat: 'none', scarf: '#d93b45', arms: 'wave', size: 3, bow: true },
    { hat: 'santa', scarf: '#b9a3e3', arms: 'down', size: 2 },
    { hat: 'beanie', hatCol: '#3f9d5d', scarf: '#d93b45', arms: 'up', size: 3 },
    { hat: 'earmuffs', hatCol: '#6cc6ff', scarf: '#f48fb1', arms: 'wave', size: 3 },
    { hat: 'top', band: '#f7c948', scarf: '#4f7fd9', arms: 'wave', size: 3 },
  ];
  function makeSnowman(i) {
    const v = SNOWMEN[i % SNOWMEN.length];
    const c = mk(18, 28), g = c.getContext('2d');
    const balls = v.size === 2 ? [[9, 21, 6], [9, 11, 4]] : [[9, 22, 5], [9, 15, 4], [9, 9, 3]];
    const inside = (x, y) => balls.some(([cx, cy, r]) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r + r * 0.6);
    px(g, 4, 27, 10, 1, '#d3dcee');
    for (let y = 0; y < 28; y++) {
      for (let x = 0; x < 18; x++) {
        if (!inside(x, y)) continue;
        const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
        const low = balls.some(([cx, cy, r]) => y > cy + r * 0.4 && (x - cx) ** 2 + (y - cy) ** 2 <= r * r + r);
        px(g, x, y, 1, 1, edge ? '#7f93ba' : low ? '#dbe4f4' : '#ffffff');
      }
    }
    const [hx, hy, hr] = balls[balls.length - 1];
    const [bx, by, br] = balls[balls.length - 2];
    // face
    px(g, hx - 1, hy - 1, 1, 1, INK); px(g, hx + 1, hy - 1, 1, 1, INK);
    px(g, hx, hy, 2, 1, '#f08a24');
    px(g, hx - 1, hy + 2, 1, 1, INK); px(g, hx, hy + 2, 1, 1, INK); px(g, hx + 1, hy + 2, 1, 1, INK);
    // buttons
    for (let k = -1; k <= 1; k += 2) px(g, bx, by + k * 2, 1, 1, INK);
    // stick arms
    const stick = '#6b4226', ay = by - 1;
    const arm = (dir, side) => {
      for (let k = 1; k <= 4; k++) {
        const ax = side < 0 ? bx - br - k + 1 : bx + br + k - 1;
        const dy = dir === 'up' ? -k : dir === 'down' ? Math.floor(k / 2) : -Math.floor(k / 2);
        px(g, ax, ay + dy, 1, 1, stick);
      }
    };
    arm(v.arms === 'wave' ? 'down' : v.arms, -1);
    arm(v.arms === 'wave' ? 'up' : v.arms, 1);
    // scarf
    const sy = hy + hr;
    px(g, hx - hr, sy - 1, hr * 2 + 1, 2, v.scarf);
    px(g, hx + 1, sy + 1, 2, 3, v.scarf);
    px(g, hx + 1, sy + 4, 1, 1, v.scarf);
    if (v.bow) { px(g, hx - 3, hy - hr - 1, 2, 2, '#d93b45'); px(g, hx, hy - hr - 1, 2, 2, '#d93b45'); px(g, hx - 1, hy - hr, 1, 1, '#a8283a'); }
    // hats
    const top = hy - hr;
    if (v.hat === 'top') {
      px(g, hx - 3, top, 7, 1, INK);
      px(g, hx - 2, top - 5, 5, 5, INK);
      px(g, hx - 2, top - 2, 5, 1, v.band);
    } else if (v.hat === 'beanie') {
      px(g, hx - hr, top, hr * 2 + 1, 2, v.hatCol);
      px(g, hx - hr + 1, top - 1, hr * 2 - 1, 1, v.hatCol);
      px(g, hx - hr, top + 1, hr * 2 + 1, 1, '#ffffff');
      px(g, hx - 1, top - 3, 2, 2, '#ffffff');
    } else if (v.hat === 'santa') {
      px(g, hx - hr, top, hr * 2 + 1, 1, '#ffffff');
      px(g, hx - hr + 1, top - 1, hr * 2 - 1, 1, '#d93b45');
      px(g, hx - hr + 2, top - 2, hr * 2 - 2, 1, '#d93b45');
      px(g, hx + 1, top - 3, 2, 1, '#d93b45');
      px(g, hx + 3, top - 3, 2, 2, '#ffffff');
    } else if (v.hat === 'reindeer') {   // a brown beanie with little ears and a pair of antlers
      const A = '#d8b070';
      px(g, hx - hr, top, hr * 2 + 1, 2, v.hatCol);
      px(g, hx - hr + 1, top - 1, hr * 2 - 1, 1, v.hatCol);
      px(g, hx - hr, top + 1, hr * 2 + 1, 1, '#6b4226');
      px(g, hx - hr - 1, top, 1, 2, v.hatCol); px(g, hx + hr + 1, top, 1, 2, v.hatCol);   // ears
      for (const s of [-1, 1]) {
        px(g, hx + s * 2, top - 5, 1, 4, A);           // the main branch
        px(g, hx + (s < 0 ? -4 : 3), top - 4, 2, 1, A);  // a side branch
        px(g, hx + s * 4, top - 6, 1, 2, A);
        px(g, hx + s * 1, top - 6, 1, 1, A);
      }
    } else if (v.hat === 'earmuffs') {
      px(g, hx - hr, top - 1, hr * 2 + 1, 1, '#3a3a4a');
      px(g, hx - hr - 1, hy - 1, 2, 3, v.hatCol);
      px(g, hx + hr, hy - 1, 2, 3, v.hatCol);
    }
    return c;
  }

  function makeLamp() {
    const c = mk(12, 30), g = c.getContext('2d');
    px(g, 3, 28, 6, 2, '#d3dcee');
    px(g, 4, 26, 4, 3, INK);
    px(g, 5, 8, 2, 19, '#3a3a4a'); px(g, 5, 8, 1, 19, '#56566a');
    px(g, 2, 1, 8, 8, INK);
    px(g, 3, 2, 6, 6, '#ffe08a'); px(g, 3, 2, 6, 1, '#fff4c4'); px(g, 5, 2, 2, 6, '#ffcf5a');
    px(g, 1, 0, 10, 2, WHITE);
    px(g, 3, 10, 2, 2, '#d93b45'); px(g, 7, 10, 2, 2, '#d93b45'); px(g, 5, 10, 2, 2, '#a8283a');
    px(g, 4, 12, 1, 2, '#d93b45'); px(g, 7, 12, 1, 2, '#d93b45');
    return c;
  }

  function makeFence(horizontal) {
    const c = mk(16, 16), g = c.getContext('2d');
    const wood = '#8b5a2b', dark = '#5b3a1e';
    if (horizontal) {
      for (const y of [6, 11]) { px(g, 0, y, 16, 2, dark); px(g, 0, y, 16, 1, wood); }
      px(g, 0, 5, 16, 1, WHITE);
      for (const x of [1, 12]) { px(g, x, 3, 3, 13, dark); px(g, x, 3, 2, 12, wood); px(g, x, 2, 3, 1, WHITE); }
    } else {
      px(g, 6, 0, 4, 16, dark); px(g, 6, 0, 3, 16, wood); px(g, 6, 0, 4, 1, WHITE);
    }
    return c;
  }

  // kind: 'house' | 'home' | 'work'
  function makeBuilding(kind, n, sign, signCol) {
    const c = mk(64, 60), g = c.getContext('2d');
    const palettes = [['#a3613d', '#8a4d2e'], ['#c98f5a', '#a8733f'], ['#6f8fb5', '#57759a']];
    const [wall, wallD] = kind === 'home' ? ['#9b78d6', '#7d5bb8'] : kind === 'work' ? ['#8f96a8', '#747b8e'] : palettes[n % 3];

    // walls
    px(g, 3, 26, 58, 33, INK);
    px(g, 4, 27, 56, 31, wall);
    for (let y = 30; y < 58; y += 4) {
      px(g, 4, y, 56, 1, wallD);
      if (kind === 'work') for (let x = 4 + ((y / 4) % 2) * 4; x < 60; x += 8) px(g, x, y - 3, 1, 3, wallD);
    }

    // windows
    const glass = kind === 'work' ? '#a9d0f0' : '#ffd56b', shine = kind === 'work' ? '#dff0ff' : '#fff0b0';
    for (const wx of [9, 43]) {
      px(g, wx - 1, 33, 14, 12, INK);
      px(g, wx, 34, 12, 10, glass); px(g, wx, 34, 12, 2, shine);
      px(g, wx + 5, 34, 2, 10, '#5a3220'); px(g, wx, 38, 12, 2, '#5a3220');
      px(g, wx - 2, 45, 16, 2, WHITE);
    }

    // door
    px(g, 25, 38, 14, 21, INK);
    px(g, 26, 39, 12, 20, kind === 'work' ? '#4a5168' : '#5a3220');
    px(g, 27, 40, 10, 18, kind === 'work' ? '#5c6480' : '#6e3d26');
    px(g, 35, 49, 2, 2, '#f7c948');
    if (kind !== 'work') {
      // wreath
      px(g, 29, 41, 6, 1, '#2f7d52'); px(g, 29, 46, 6, 1, '#2f7d52');
      px(g, 28, 42, 1, 4, '#2f7d52'); px(g, 35, 42, 1, 4, '#2f7d52');
      px(g, 30, 41, 1, 1, '#d93b45'); px(g, 34, 44, 1, 1, '#d93b45');
      px(g, 31, 46, 3, 2, '#d93b45');
    }
    px(g, 23, 58, 18, 2, '#c8d2e4');

    // roof
    const edge = kind === 'home' ? '#5a3a8a' : kind === 'work' ? '#5a6078' : '#8c3a3a';
    px(g, 0, 4, 64, 25, INK);
    px(g, 1, 5, 62, 23, WHITE);
    px(g, 1, 5, 62, 2, '#ffffff');
    px(g, 1, 19, 62, 5, '#dbe5f6');
    for (let i = 0; i < 9; i++) px(g, (i * 23) % 56 + 3, 9 + ((i * 7) % 9), 4, 1, '#e3eaf7');
    px(g, 1, 24, 62, 3, edge);
    px(g, 1, 27, 62, 1, INK);
    for (let x = 3; x < 61; x += 5) px(g, x, 28, 1, 1 + (x % 3), '#cfe8ff');
    if (kind !== 'work') {
      px(g, 44, 0, 10, 10, INK); px(g, 45, 1, 8, 8, '#a0483a'); px(g, 45, 4, 8, 1, '#7e3328');
      px(g, 44, 0, 10, 2, WHITE);
      for (let x = 4; x < 62; x += 4) px(g, x, 28, 1, 1, LIGHT_COLORS[(x / 4) % LIGHT_COLORS.length]);
    }

    // signs
    const word = (kind === 'work' ? XM.CFG.workSign || 'WORK' : kind === 'home' ? 'HOME' : sign || '').slice(0, 12);
    if (word) {
      const w = Math.max(30, word.length * 4 + 7), sx = 32 - Math.floor(w / 2);
      px(g, sx, 11, w, 11, INK);
      px(g, sx + 1, 12, w - 2, 9, kind === 'work' ? '#2e3a7a' : kind === 'home' ? '#6a3fa0' : signCol || '#3f7a5a');
      text(g, word, 32 - Math.floor((word.length * 4 - 1) / 2), 14, kind === 'work' ? '#ffd56b' : '#ffffff');
      if (kind === 'home') homeSign(g);
    }
    return c;
  }

  // the sign over our front door: a wood frame, a cream board, big bold red letters, two little hearts
  function homeSign(g) {
    const F = { H: ['X...X', 'X...X', 'X...X', 'XXXXX', 'X...X', 'X...X', 'X...X'], O: ['.XXX.', 'X...X', 'X...X', 'X...X', 'X...X', 'X...X', '.XXX.'],
                M: ['X...X', 'XX.XX', 'X.X.X', 'X.X.X', 'X...X', 'X...X', 'X...X'], E: ['XXXXX', 'X....', 'X....', 'XXXX.', 'X....', 'X....', 'XXXXX'] };
    const w = 41, sx = 32 - Math.floor(w / 2), y = 10;
    px(g, sx, y, w, 13, INK); px(g, sx + 1, y + 1, w - 2, 11, '#8b5a2b'); px(g, sx + 1, y + 1, w - 2, 1, '#a8733f');
    px(g, sx + 2, y + 2, w - 4, 9, '#fff3dc');
    [...'HOME'].forEach((ch, n) => F[ch].forEach((r, j) => { for (let i = 0; i < 5; i++) if (r[i] === 'X') px(g, sx + 9 + n * 6 + i, y + 3 + j, 1, 1, '#d93b45'); }));
    for (const hx of [sx + 4, sx + w - 7]) { px(g, hx, y + 5, 1, 1, '#ff5a8a'); px(g, hx + 2, y + 5, 1, 1, '#ff5a8a'); px(g, hx, y + 6, 3, 1, '#ff5a8a'); px(g, hx + 1, y + 7, 1, 1, '#ff5a8a'); }
    px(g, sx + 1, y - 1, 14, 1, WHITE); px(g, sx + 2, y - 2, 10, 1, WHITE);   // a little snow on top
  }
  // the barn at Tegridy Farms (closed for the holidays!)
  // a guy frozen solid in a snowdrift by the pond: frosty hair, icicles, intense stare
  function makeFrozenGuy() {
    const ROWS = [
      '......KKKKKKK',
      '....KKHWHHHWHKK',
      '...KHHWFFFFFWHHK',
      '..KHHKFWFFWFFKHHK',
      '..KHHFFWFFWFWFHHK',
      '..KHKBBBFFFBBBKHK',
      '.KHHKFEEFFFEEFKHHK',
      '.KHWKFWFFNFFWFKWHK',
      '.KHHKFFWFNFFFWKHHK',
      '..KHKFSSSSSSSFKHK',
      '..KHHKFMMMMMFKHHK',
      '...KHKFSFFFSFKHK',
      '...KHHKFSWSFKHHK',
      '.....KKKFFFKKK',
      '...KWWWCKKKKCWWWK',
      '..KWWCCcCWCCcWCWWK',
      '.KCWCcCCcAAAcCCcWCK',
      '.KCWWcCAAaaAACCWWCK',
      'KWWWWCcCCWCCcCWWWWK',
      'KWWWWWWWWWWWWWWWWWWK',
      'KWsWWWWWsWWWWWWsWWWK',
      '.KWWWWWWWWWWWWWWWWK.',
      '..KKKKKKKKKKKKKKKK..',
    ];
    const C = {
      K: INK, H: '#5d5560', W: '#f4f8ff', s: '#d4e0f2',   // frosted slicked-back hair, snow
      F: '#c9c6cc', B: '#3a3038', E: '#1d1822', N: '#a9a4b0', S: '#8d8794', M: '#3a2a32',   // frozen scowl, frost streaks, stubble
      C: '#5a2a30', c: '#3a171d', A: '#4a2028', a: '#c9c6cc',   // snow-caked coat, arms hugging himself
    };
    const c = mk(20, 23), g = c.getContext('2d');
    ROWS.forEach((r, j) => [...r].forEach((v, i) => { if (C[v]) px(g, i, j, 1, 1, C[v]); }));
    return c;
  }

  // a snowcat parked by the maze: a boxy cabin on caterpillar tracks, headlights on
  function makeSnowcat() {
    const c = mk(34, 27), g = c.getContext('2d');
    px(g, 2, 25, 31, 2, 'rgba(0,0,0,0.15)');
    px(g, 1, 17, 32, 8, INK); px(g, 2, 18, 30, 6, '#2a2a33');                                   // the tracks
    for (let k = 0; k < 10; k++) px(g, 3 + k * 3, 18, 1, 1, '#4a4a55');
    for (const x of [6, 12, 18, 24, 29]) { px(g, x - 2, 19, 4, 4, '#6a6a74'); px(g, x - 1, 20, 2, 2, '#9a9aa6'); }
    px(g, 2, 11, 30, 7, INK); px(g, 3, 12, 28, 5, '#c8ccd4'); px(g, 3, 14, 28, 1, '#d93b45');   // the body, a red stripe
    px(g, 5, 2, 22, 10, INK); px(g, 6, 3, 20, 9, '#dfe3ea'); px(g, 6, 3, 20, 1, '#ffffff');       // the cabin
    px(g, 5, 0, 22, 3, INK); px(g, 6, 1, 20, 2, '#ffffff');                                       // snow on the roof
    for (const x of [7, 15]) { px(g, x, 5, 7, 4, INK); px(g, x + 1, 6, 5, 2, '#3a4a6a'); px(g, x + 1, 6, 1, 1, '#9cc0ea'); }   // windows
    px(g, 23, 4, 1, 8, '#a8acb4'); px(g, 24, 7, 1, 1, INK);                                       // the door
    px(g, 2, 12, 2, 2, '#f7e04a'); px(g, 0, 12, 2, 2, 'rgba(247,224,74,0.35)');                  // headlight
    px(g, 29, 12, 2, 2, '#d93b45');                                                               // tail light
    return c;
  }
  function makeBarn() {
    const c = mk(64, 64), g = c.getContext('2d');
    const RED = '#b8353a', RED_D = '#962a30', TRIM = '#f4f0e6', ROOF = '#3a2f3a';
    // gambrel outline: shallow slope on top, steep below
    const half = y => y < 12 ? 10 + (y - 3) * 1.8 : y < 30 ? 26 + (y - 12) * 0.28 : 31;
    for (let y = 3; y < 64; y++) {
      const h = Math.round(half(y));
      px(g, 32 - h - 1, y, h * 2 + 2, 1, INK);
      if (y > 3) px(g, 32 - h, y, h * 2, 1, RED);
    }
    px(g, 1, 63, 62, 1, INK);
    // vertical boards
    for (let x = 6; x < 60; x += 5) for (let y = 4; y < 63; y++) if (Math.abs(x - 32) < half(y) - 1) px(g, x, y, 1, 1, RED_D);
    // dark roof edge with snow on top
    for (let y = 4; y < 31; y++) {
      const h = Math.round(half(y));
      px(g, 32 - h, y, 3, 1, ROOF); px(g, 32 + h - 3, y, 3, 1, ROOF);
    }
    px(g, 22, 4, 20, 2, ROOF);
    for (let y = 2; y < 9; y++) {
      const h = Math.round(half(y + 1)) + 1;
      if (y < 4) px(g, 32 - h, y, h * 2, 1, WHITE);
      else { px(g, 32 - h, y, 2, 1, WHITE); px(g, 32 + h - 2, y, 2, 1, WHITE); }
    }
    // hayloft window
    px(g, 26, 11, 12, 10, TRIM); px(g, 28, 13, 8, 6, '#2b1d2a');
    px(g, 28, 13, 8, 1, '#4a3a4a'); px(g, 31, 13, 1, 6, TRIM); px(g, 28, 16, 8, 1, TRIM);
    // TEGRIDY FARMS sign board
    // (odd width so both words sit dead center: TEGRIDY is 27px wide, FARMS 19px, both centered on x = 32)
    px(g, 13, 22, 39, 19, INK); px(g, 14, 23, 37, 17, '#f7f4ea');
    px(g, 15, 24, 35, 15, '#efe9d8'); px(g, 16, 24, 33, 1, '#c9a24a'); px(g, 16, 38, 33, 1, '#c9a24a');
    text(g, 'TEGRIDY', 32 - 13, 26, '#2b2b2b');
    text(g, 'FARMS', 32 - 9, 32, '#3f7a3a');
    // big white barn doors with X braces
    px(g, 17, 41, 30, 22, TRIM);
    px(g, 19, 43, 12, 20, RED); px(g, 33, 43, 12, 20, RED);
    for (let i = 0; i < 12; i++) {
      const y = 43 + Math.round(i * 20 / 12);
      px(g, 19 + i, y, 1, 2, TRIM); px(g, 30 - i, y, 1, 2, TRIM);
      px(g, 33 + i, y, 1, 2, TRIM); px(g, 44 - i, y, 1, 2, TRIM);
    }
    px(g, 31, 41, 2, 22, TRIM);
    // the note pinned to the door
    px(g, 35, 47, 8, 9, INK); px(g, 36, 48, 6, 7, '#fffbe8');
    px(g, 37, 50, 4, 1, '#8a7a6a'); px(g, 37, 52, 4, 1, '#8a7a6a'); px(g, 37, 54, 3, 1, '#8a7a6a');
    px(g, 38, 47, 2, 1, '#d93b45');
    // little snow piles
    px(g, 2, 61, 10, 2, WHITE); px(g, 52, 61, 10, 2, WHITE);
    return c;
  }

  function makeCouch() {
    // the couch seen from behind (it faces the TV over the fireplace): the tufted back, rolled arms,
    // two pillows peeking over the top and a striped throw tossed over the back
    const c = mk(48, 26), g = c.getContext('2d');
    const col = '#3f7a5a', dark = '#2e5c43', light = '#559a73', lighter = '#6cb088';
    px(g, 2, 24, 44, 2, 'rgba(0,0,0,0.18)');
    // pillows peeking over the top
    px(g, 9, 0, 10, 5, INK); px(g, 10, 1, 8, 4, '#d93b45'); px(g, 11, 2, 6, 1, '#f7c948');
    px(g, 30, 0, 10, 5, INK); px(g, 31, 1, 8, 4, '#b9a3e3'); px(g, 33, 2, 4, 1, '#ffffff');
    // rolled arms at each end
    for (const ax of [0, 40]) {
      px(g, ax, 8, 8, 16, INK); px(g, ax + 1, 9, 6, 14, col); px(g, ax + 1, 9, 6, 2, lighter); px(g, ax + 1, 11, 6, 1, light);
      px(g, ax + 1, 20, 6, 3, dark);
    }
    // the back
    px(g, 5, 3, 38, 21, INK); px(g, 6, 4, 36, 19, col); px(g, 6, 4, 36, 2, lighter); px(g, 6, 6, 36, 1, light);
    for (const x of [18, 30]) px(g, x, 7, 1, 13, dark);
    for (const x of [12, 24, 36]) { px(g, x, 10, 1, 1, dark); px(g, x, 15, 1, 1, dark); }
    px(g, 6, 20, 36, 3, dark);
    // a cozy red plaid blanket draped over the back, folded over the top, with a fringe
    px(g, 7, 3, 18, 16, INK);
    for (let y = 4; y < 18; y++) for (let x = 8; x < 24; x++) {
      const line = (x - 8) % 5 === 2 || (y - 4) % 5 === 2;
      px(g, x, y, 1, 1, line ? '#f3d9c8' : ((x - 8) >> 2) % 2 === ((y - 4) >> 2) % 2 ? '#c8404b' : '#a8323c');
    }
    px(g, 8, 4, 16, 2, '#e05a65'); px(g, 8, 6, 16, 1, '#7a2430');   // the fold over the top
    for (let x = 8; x < 24; x += 2) px(g, x, 19, 1, 2, '#f3d9c8');    // the fringe
    // base + little legs
    px(g, 2, 22, 44, 2, INK);
    px(g, 4, 24, 2, 2, '#5a3a22'); px(g, 42, 24, 2, 2, '#5a3a22');
    return c;
  }

  // ---------- the concert ----------
  // Oli's shirt, spinning through the air from the stage to Andy
  let toss = null, shirtGone = false, posterGiven = false;
  function drawToss(c) {
    const st = spots.stage, k = Math.min(1, toss.t / toss.dur);
    const sx = st.x + 60, sy = st.y - 71 + 53 - 12, ex = player.x, ey = player.y - 16;
    const x = Math.round(sx + (ex - sx) * k - cam.x), y = Math.round(sy + (ey - sy) * k - Math.sin(k * Math.PI) * 34 - cam.y);
    const flip = Math.floor(toss.t * 10) % 2;
    px(c, x - 5, y - 4, 10, 8, INK);                                                         // a black band tee
    px(c, x - 4, y - 3, 8, 6, '#1a1a22'); px(c, x - 6, y - 4, 2, 3, INK); px(c, x + 4, y - 4, 2, 3, INK);
    px(c, x - 1 + (flip ? 1 : 0), y - 1, 2, 2, '#ffffff');
  }
  // the Braveheart poster, up on the wall at home
  let posterArt = null;
  const POSTER = ['KKKKKKKKKKKK', 'KwwwwwwwwwwK', 'KwwwHHHHwwwK', 'KwgHHSSHHwwK', 'KwwgHSSHHwwK', 'KwwHgSSHHwwK', 'KwSAAPAAASwK', 'KwSAAAPAASwK', 'KwSAAAAPASwK', 'KwwBBBYBBwwK', 'KwwPpPpPPwwK', 'KwwpPpPpPwwK', 'KwwPpPpPPwwK', 'KZWZWZZWZWZK', 'KKKKKKKKKKKK'];
  const POSTER_PAL = { K: '#2b1d2a', w: '#dfe3ea', H: '#7a5232', S: '#e8b48a', g: '#b0b0bc', A: '#3a2a22', P: '#5a7a3a', p: '#7a5a3a', B: '#8b5a2b', Y: '#c8c8d0', Z: '#2b1d2a', W: '#ffffff' };
  function makeStage() {
    const c = mk(128, 72), g = c.getContext('2d');
    px(g, 2, 70, 124, 2, 'rgba(0,0,0,0.15)');
    px(g, 10, 7, 108, 38, '#1b1424');                                                         // dark backdrop
    for (let i = 0; i < 40; i++) px(g, 12 + Math.floor(hash(i, 3) * 104), 9 + Math.floor(hash(3, i) * 34), 1, 1, '#3a2a55');
    for (const x of [6, 118]) { px(g, x, 4, 4, 48, INK); px(g, x + 1, 5, 2, 46, '#8a8a96'); for (let y = 7; y < 50; y += 4) px(g, x + 1, y, 2, 1, INK); }   // truss legs
    px(g, 4, 2, 120, 6, INK); px(g, 5, 3, 118, 4, '#8a8a96');                                 // truss across the top
    for (let x = 6; x < 122; x += 4) { px(g, x, 4, 1, 1, INK); px(g, x + 2, 5, 1, 1, INK); }
    px(g, 4, 1, 120, 1, SNOW);
    for (const x of [22, 46, 82, 106]) { px(g, x - 2, 7, 5, 3, INK); px(g, x - 1, 9, 3, 1, '#f7c948'); }   // stage lights
    // the banner
    px(g, 30, 7, 1, 4, INK); px(g, 97, 7, 1, 4, INK);
    px(g, 26, 10, 76, 15, INK); px(g, 27, 11, 74, 13, '#5a2a6a'); px(g, 27, 11, 74, 1, '#7a3a8a');
    text(g, 'BRING ME', 49, 12, '#ffffff');
    text(g, 'THE HORIZON', 43, 18, '#ffffff');
    // speaker stacks
    for (const x of [0, 114]) {
      px(g, x, 22, 14, 31, INK); px(g, x + 1, 23, 12, 29, '#2a2a33');
      for (const cy of [29, 42]) for (let yy = -4; yy <= 4; yy++) { const w = Math.round(Math.sqrt(16 - yy * yy)); px(g, x + 7 - w, cy + yy, w * 2, 1, yy * yy + w * w > 9 ? '#4a4a55' : '#1a1a22'); }
    }
    // the deck and its front
    px(g, 0, 44, 128, 9, INK); px(g, 1, 45, 126, 7, '#6b4a3a'); px(g, 1, 48, 126, 1, '#5a3a2a');
    px(g, 0, 52, 128, 18, INK); px(g, 1, 53, 126, 16, '#2a2333');
    for (let x = 4; x < 124; x += 8) px(g, x, 55, 2, 2, LIGHT_COLORS[(x / 8) % LIGHT_COLORS.length]);
    for (let x = 8; x < 124; x += 16) px(g, x, 60, 8, 1, '#3a3245');
    return c;
  }
  // a little rocker, standing at (x, y) on screen
  function rocker(c, x, y, o) {
    const SK = o.skin || '#f2c9a0', bang = o.bang ? 1 : 0;
    if (!o.seated) {
      px(c, x - 3, y - 6, 2, 6, '#1a1a22'); px(c, x + 1, y - 6, 2, 6, '#1a1a22');
      px(c, x - 4, y - 1, 3, 1, INK); px(c, x + 1, y - 1, 3, 1, INK);
    }
    px(c, x - 4, y - 14, 8, 8, INK); px(c, x - 3, y - 13, 6, 7, o.shirt || '#1a1a22');
    if (o.print) px(c, x - 1, y - 11, 2, 2, o.print);
    if (o.bare) { px(c, x - 2, y - 12, 1, 2, '#3a5a8a'); px(c, x + 1, y - 11, 1, 2, '#3a5a8a'); px(c, x - 3, y - 7, 6, 1, '#1a1a22'); }   // shirt off: chest tattoos, and his pants are still on
    px(c, x - 5, y - 13, 1, 6, SK); px(c, x + 4, y - 13, 1, 6, SK);
    if (o.tattoo) { px(c, x - 5, y - 12, 1, 2, '#3a5a8a'); px(c, x + 4, y - 11, 1, 2, '#3a5a8a'); }
    const hy = y - 20 + bang;
    px(c, x - 3, hy, 6, 6, INK); px(c, x - 2, hy + 1, 4, 4, SK);
    if (o.bald) { px(c, x - 1, hy + 1, 1, 1, '#ffffff'); px(c, x - 2, hy + 3, 1, 1, INK); px(c, x + 1, hy + 3, 1, 1, INK); px(c, x - 2, hy + 2, 4, 1, o.brow || INK); return; }
    px(c, x - 2, hy + 3, 1, 1, INK); px(c, x + 1, hy + 3, 1, 1, INK);
    px(c, x - 3, hy - 1, 6, 2, o.hair); px(c, x - 4, hy, 1, 5 + bang * 2, o.hair); px(c, x + 3, hy, 1, 5 + bang * 2, o.hair);
    if (bang) px(c, x - 2, hy + 1, 4, 3, o.hair);
  }
  function guitar(c, x, y, col, strum) {
    px(c, x - 9, y - 13, 7, 1, '#8b5a2b'); px(c, x - 10, y - 14, 2, 2, INK);           // neck + head
    px(c, x - 2, y - 11, 6, 5, INK); px(c, x - 1, y - 10, 4, 3, col);                     // body
    px(c, x + 1, y - 9 - (strum ? 1 : 0), 2, 1, '#f2c9a0');                               // strumming hand
  }
  function drumKit(c, x, y, t, speed) {
    // the drummer's arms fly; sticks, then the kit in front of him
    const hit = Math.floor(t * speed) % 2;
    px(c, x - 7, y - 13 + (hit ? 0 : -3), 1, 4, '#d8b070'); px(c, x + 6, y - 13 + (hit ? -3 : 0), 1, 4, '#d8b070');
    px(c, x - 9, y - 12, 6, 1, INK); px(c, x - 8, y - 12, 4, 1, '#f7c948');                // cymbals
    px(c, x + 4, y - 11 + (hit ? 1 : 0), 6, 1, INK); px(c, x + 5, y - 11 + (hit ? 1 : 0), 4, 1, '#f7c948');
    px(c, x - 8, y - 11, 1, 10, '#9a9aa6'); px(c, x + 7, y - 10, 1, 9, '#9a9aa6');
    for (let yy = -5; yy <= 5; yy++) { const w = Math.round(Math.sqrt(30 - yy * yy)); px(c, x - w, y - 6 + yy, w * 2, 1, yy * yy + w * w > 22 ? INK : '#d93b45'); }   // bass drum
    px(c, x - 3, y - 8, 6, 4, '#f3eee6'); px(c, x - 3, y - 8, 6, 1, INK);
    px(c, x - 6, y - 10, 4, 3, INK); px(c, x - 5, y - 10, 2, 2, '#c8c8d0'); px(c, x + 2, y - 10, 4, 3, INK); px(c, x + 3, y - 10, 2, 2, '#c8c8d0');   // toms
  }
  function drawBand(c, t) {
    const st = spots.stage, ox = Math.round(st.x - cam.x), oy = Math.round(st.y - 71 - cam.y);
    const beat = Math.floor(t * 4) % 2;
    // light beams sweep across the stage
    c.save(); c.globalAlpha = 0.16;
    [[22, '#ff5a9a'], [46, '#6cc6ff'], [82, '#b9a3e3'], [106, '#f7c948']].forEach(([lx, col], i) => {
      const sw = Math.sin(t * 1.3 + i * 1.7) * 18;
      c.fillStyle = col; c.beginPath(); c.moveTo(ox + lx - 1, oy + 10); c.lineTo(ox + lx + 2, oy + 10); c.lineTo(ox + lx + sw + 10, oy + 50); c.lineTo(ox + lx + sw - 10, oy + 50); c.fill();
    });
    c.restore();
    // drummer at the back, then the guitarist, singer and bassist
    rocker(c, ox + 80, oy + 46, { hair: '#1a1a22', shirt: '#1a1a22', tattoo: true, seated: true, bang: beat });
    drumKit(c, ox + 80, oy + 47, t, 8);
    rocker(c, ox + 32, oy + 51, { hair: '#2b2b2b', shirt: '#1a1a22', tattoo: true, bang: beat });
    guitar(c, ox + 32, oy + 51, '#d93b45', beat);
    rocker(c, ox + 100, oy + 51, { hair: '#6b4226', shirt: '#2a2a3a', bang: 1 - beat });
    guitar(c, ox + 100, oy + 51, '#4f7fd9', 1 - beat);
    px(c, ox + 57, oy + 40, 1, 13, '#9a9aa6'); px(c, ox + 55, oy + 52, 5, 1, '#9a9aa6');   // mic stand
    rocker(c, ox + 60, oy + 53, { hair: '#1a1a22', shirt: shirtGone ? '#f2c9a0' : '#1a1a22', print: shirtGone ? null : '#ffffff', bare: shirtGone, tattoo: true, bang: Math.floor(t * 2) % 2 });
    px(c, ox + 56, oy + 39, 3, 2, INK);                                                      // the mic
    // music notes drift up
    c.save();
    for (let k = 0; k < 4; k++) {
      const ph = (t * 0.45 + k / 4) % 1, nx = ox + 20 + k * 28 + Math.round(Math.sin(t * 2 + k) * 4), ny = Math.round(oy + 34 - ph * 34);
      c.globalAlpha = 1 - ph;
      const col = LIGHT_COLORS[k % LIGHT_COLORS.length];
      px(c, nx, ny + 3, 3, 2, col); px(c, nx + 2, ny - 2, 1, 5, col); px(c, nx + 3, ny - 2, 2, 1, col);
    }
    c.restore();
  }
  function drawPractice(c, t) {
    // backstage: the next act's drummer drills, his teacher watches every single beat
    const p = spots.practice, x = Math.round(p.x - cam.x), y = Math.round(p.y - cam.y);
    px(c, x - 4, y - 7, 8, 2, '#4a4a55');                                                     // his stool
    rocker(c, x, y - 4, { hair: '#4a3222', shirt: '#ffffff', seated: true, bang: Math.floor(t * 6) % 2 });
    drumKit(c, x, y + 1, t, 11);
  }
  // the drum teacher: shaved head, black tee, arms crossed, not impressed
  let teacherArt = null;
  function makeTeacher() {
    const c = mk(16, 25), g = c.getContext('2d'), SK = '#e8b890', BL = '#1a1a22';
    px(g, 4, 18, 3, 6, INK); px(g, 9, 18, 3, 6, INK); px(g, 5, 18, 1, 5, '#2a2a33'); px(g, 10, 18, 1, 5, '#2a2a33');
    px(g, 3, 23, 4, 2, INK); px(g, 9, 23, 4, 2, INK);
    px(g, 2, 10, 12, 9, INK); px(g, 3, 11, 10, 7, BL);
    px(g, 1, 11, 2, 6, INK); px(g, 13, 11, 2, 6, INK); px(g, 1, 12, 1, 4, SK); px(g, 14, 12, 1, 4, SK);
    px(g, 3, 13, 10, 3, INK); px(g, 4, 14, 8, 1, SK); px(g, 3, 14, 1, 1, SK); px(g, 12, 14, 1, 1, SK);   // arms crossed
    px(g, 3, 1, 10, 10, INK); px(g, 4, 2, 8, 8, SK); px(g, 4, 2, 8, 1, '#d8a880'); px(g, 6, 2, 2, 1, '#ffffff');   // shaved head + shine
    px(g, 5, 5, 2, 1, INK); px(g, 9, 5, 2, 1, INK); px(g, 6, 4, 1, 1, INK); px(g, 9, 4, 1, 1, INK);      // angry brows
    px(g, 5, 6, 1, 1, INK); px(g, 10, 6, 1, 1, INK);
    px(g, 6, 8, 4, 1, '#8a4a3a'); px(g, 3, 5, 1, 2, SK); px(g, 12, 5, 1, 2, SK);
    return c;
  }
  function drawTeacher(c, t) {
    const p = spots.teacher, x = Math.round(p.x - cam.x), y = Math.round(p.y - cam.y);
    teacherArt = teacherArt || makeTeacher();
    px(c, x - 5, y - 2, 10, 2, 'rgba(0,0,0,0.12)');
    c.drawImage(teacherArt, x - 8, y - teacherArt.height);
    if (Math.floor(t * 1.5) % 4 === 0) px(c, x + 1, y - 1, 3, 1, INK);                       // tapping his foot to the tempo
  }
  // a fan going wild: jumping, both hands up, a glow stick
  // a fan with one arm thrown up in the air, glow stick in hand (the sprite's own arm on that side is tucked away)
  const fanArt = {};
  function fanFrame(look) {
    if (fanArt[look]) return fanArt[look];
    const src = keeperFrames(look).open, sg = src.getContext('2d');
    const rgb = (x, y) => { const d = sg.getImageData(x, y, 1, 1).data; return `rgb(${d[0]},${d[1]},${d[2]})`; };
    const coat = rgb(3, 16), skin = rgb(2, 18);
    const img = mk(src.width, src.height), g = img.getContext('2d');
    g.drawImage(src, 0, 0);
    g.clearRect(0, 15, 4, 4); g.clearRect(4, 15, 1, 1); g.clearRect(2, 19, 2, 1);
    return (fanArt[look] = { img, coat, skin });
  }
  function drawFan(c, f, t) {
    const { img, coat, skin } = fanFrame(f.look), flip = f.i % 2 === 1;
    const jump = Math.floor(t * 4 + f.i * 1.3) % 2 ? -2 : 0, wave = Math.floor(t * 3 + f.i * 0.7) % 2;
    const x = Math.round(f.x - cam.x), y = Math.round(f.y - cam.y) + jump, top = y - img.height, left = x - Math.floor(img.width / 2);
    px(c, x - 5, Math.round(f.y - cam.y) - 2, 10, 2, 'rgba(0,0,0,0.12)');
    c.save();
    if (flip) { c.translate(2 * x, 0); c.scale(-1, 1); }   // half of them throw up the other arm
    c.drawImage(img, left, top);
    const ax = left - 1, ay = top + 10 + wave;                // a short arm, up from the shoulder, hand by the ear
    px(c, ax, ay, 4, top + 16 - ay, INK); px(c, ax + 1, ay + 1, 2, top + 15 - ay, coat);
    px(c, ax + 2, top + 14, 2, 2, INK); px(c, ax + 3, top + 14, 1, 1, coat);
    px(c, ax, ay - 3, 4, 4, INK); px(c, ax + 1, ay - 2, 2, 2, skin);                                   // the hand
    const glow = LIGHT_COLORS[(f.i + Math.floor(t * 3)) % LIGHT_COLORS.length];
    px(c, ax + 1, ay - 8, 2, 6, INK); px(c, ax + 1, ay - 7, 1, 4, glow); px(c, ax + 2, ay - 7, 1, 4, '#ffffff');   // glow stick
    c.globalAlpha = 0.35; px(c, ax - 1, ay - 9, 6, 7, glow);
    c.restore();
  }

  // ---------- town decorations ----------
  function makeBench() {
    const c = mk(32, 18), g = c.getContext('2d'), W1 = '#a0683a', W2 = '#c48a52';
    px(g, 2, 16, 28, 2, 'rgba(0,0,0,0.12)');
    px(g, 4, 10, 2, 7, INK); px(g, 26, 10, 2, 7, INK);                       // legs
    px(g, 2, 1, 28, 8, INK); px(g, 3, 2, 26, 2, W2); px(g, 3, 4, 26, 1, W1); px(g, 3, 5, 26, 2, W2); px(g, 3, 7, 26, 1, W1);   // backrest
    px(g, 1, 9, 30, 4, INK); px(g, 2, 10, 28, 2, W2); px(g, 2, 11, 28, 1, W1);   // seat
    px(g, 2, 0, 28, 2, WHITE); px(g, 4, 2, 5, 1, WHITE); px(g, 18, 2, 7, 1, WHITE);   // snow on top
    px(g, 3, 9, 26, 1, WHITE); px(g, 8, 10, 6, 1, WHITE); px(g, 20, 10, 4, 1, WHITE);
    return c;
  }
  function makeCane() {
    const ROWS = [
      '..KKKK...', '.KRWWRK..', 'KWRKKWRK.', 'KRK..KWK.', 'KWK..KRK.', 'KRK...K..',
      'KWK......', 'KRK......', 'KRK......', 'KWK......', 'KWK......', 'KRK......', 'KRK......',
      'KWK......', 'KWK......', 'KRK......', 'KRK......', 'KWK......', '.K.......',
    ];
    const C = { K: INK, R: '#d93b45', W: '#ffffff' };
    const c = mk(12, 20), g = c.getContext('2d');
    px(g, 2, 18, 6, 2, 'rgba(0,0,0,0.12)');
    ROWS.forEach((r, j) => [...r].forEach((v, i) => { if (C[v]) px(g, 2 + i, j, 1, 1, C[v]); }));
    px(g, 5, 6, 3, 2, '#3f9d5d'); px(g, 6, 7, 1, 2, '#2f7d52');   // little green bow
    return c;
  }
  function makeReindeer() {
    // a glowing wire-frame reindeer, like the light-up yard ones
    const c = mk(22, 20), g = c.getContext('2d'), L = '#e8a93a', D = '#fff3c4';
    px(g, 7, 8, 12, 1, L); px(g, 7, 12, 12, 1, L); px(g, 7, 8, 1, 5, L); px(g, 18, 8, 1, 5, L);   // body
    for (const x of [8, 10, 16, 18]) px(g, x, 13, 1, 5, L);                                    // legs
    px(g, 6, 5, 1, 4, L); px(g, 5, 4, 2, 1, L);                                                // neck
    px(g, 1, 3, 5, 1, L); px(g, 1, 6, 5, 1, L); px(g, 1, 3, 1, 4, L); px(g, 5, 3, 1, 4, L);     // head
    px(g, 0, 5, 1, 1, '#ff5a5f');                                                              // red nose
    px(g, 2, 0, 1, 3, L); px(g, 1, 0, 1, 1, L); px(g, 4, 0, 1, 3, L); px(g, 5, 1, 1, 1, L);     // antlers
    px(g, 19, 7, 1, 2, L);                                                                     // tail
    for (const [x, y] of [[9, 8], [13, 8], [17, 12], [11, 12], [3, 3], [7, 10], [18, 10], [15, 8], [8, 15], [16, 16], [6, 6]]) px(g, x, y, 1, 1, D);
    inkOutline(c, [0x6b, 0x3e, 0x12]);
    const glow = mk(22, 20), gg = glow.getContext('2d');
    px(gg, 3, 18, 17, 2, 'rgba(255,214,120,0.35)'); gg.drawImage(c, 0, 0);
    return glow;
  }
  // a spiral light tree: a thin pole, warm bulbs winding up a cone, a gold star on top
  function makeSpiralTree(tall) {
    const h = tall ? 34 : 28, c = mk(16, h), g = c.getContext('2d'), top = 7, bot = h - 3, turns = tall ? 5 : 4;
    px(g, 2, h - 2, 12, 2, 'rgba(255,214,120,0.35)');
    px(g, 7, top, 1, bot - top + 1, '#9a8a6a');                                              // the pole
    const front = [];
    for (let i = 0; i <= 200; i++) {
      const t = i / 200, a = t * Math.PI * 2 * turns, y = Math.round(top + (bot - top) * t), x = Math.round(7.5 + (1 + t * 6) * Math.sin(a));
      if (Math.cos(a) < 0) px(g, x, y, 1, 1, '#c98a2a'); else front.push([x, y, i]);          // the back of the spiral is dimmer
    }
    for (const [x, y, i] of front) px(g, x, y, 1, 1, i % 7 === 0 ? '#fff6c8' : '#f2b630');
    const st = mk(16, 8), sg = st.getContext('2d');                                          // the star, outlined
    for (const [x, y, w] of [[7, 1, 1], [6, 2, 3], [4, 3, 7], [5, 4, 5], [5, 5, 2], [8, 5, 2]]) px(sg, x, y, w, 1, '#ffd56b');
    px(sg, 7, 3, 1, 1, '#fff6c8');
    inkOutline(st, [0x6b, 0x3e, 0x12]);
    g.drawImage(st, 0, -1);
    return c;
  }
  // a giant glowing ornament in the snow: red, green or warm white, gold cap and hanger
  function makeOrnament(k) {
    const c = mk(16, 18), g = c.getContext('2d');
    const [col, hi] = [['#e0344a', '#ff8a9a'], ['#3f9d5d', '#8fe0a0'], ['#f5e6b8', '#fffbe8']][k % 3];
    for (let dy = -6; dy <= 6; dy++) { const w = Math.round(Math.sqrt(42 - dy * dy)); px(g, 8 - w, 10 + dy, 2 * w, 1, col); }
    px(g, 4, 6, 3, 2, hi); px(g, 3, 8, 2, 2, hi);                                         // shine
    for (const [x, y] of [[9, 7], [12, 10], [6, 12], [10, 14], [4, 11], [11, 5]]) px(g, x, y, 1, 1, '#fff6c8');   // little lights
    px(g, 5, 2, 6, 3, '#e8c35a'); px(g, 5, 2, 6, 1, '#f7dc8a'); px(g, 7, 0, 2, 2, '#c9a24a');   // cap + hanger
    inkOutline(c);
    const out = mk(16, 18), o = out.getContext('2d');
    px(o, 1, 16, 14, 2, k % 3 === 0 ? 'rgba(255,90,110,0.3)' : k % 3 === 1 ? 'rgba(110,220,140,0.3)' : 'rgba(255,230,150,0.35)');
    o.drawImage(c, 0, 0);
    return out;
  }
  function makeGiftPile() {
    const c = mk(20, 16), g = c.getContext('2d');
    px(g, 1, 14, 18, 2, 'rgba(0,0,0,0.12)');
    const box = (x, y, w, h, col, rib) => {
      px(g, x, y, w, h, INK); px(g, x + 1, y + 1, w - 2, h - 2, col);
      px(g, x + Math.floor(w / 2) - 1, y + 1, 2, h - 2, rib); px(g, x + 1, y + Math.floor(h / 2), w - 2, 1, rib);
      px(g, x + 1, y + 1, w - 2, 1, WHITE);   // snow on the lid
    };
    box(1, 7, 10, 8, '#d93b45', '#f7c948');
    box(10, 9, 9, 6, '#3f9d5d', '#ffffff');
    box(5, 2, 8, 6, '#9b6bd6', '#f7c948');
    px(g, 7, 0, 2, 2, '#f7c948'); px(g, 10, 0, 2, 2, '#f7c948');   // bow on top
    return c;
  }

  // a snowy hedge block for the maze (16 wide, only sticks up a few pixels so Jack still shows)
  function makeHedge(seed) {
    const c = mk(16, 19), g = c.getContext('2d'), G1 = '#2c6544', G2 = '#3a7f56', G3 = '#204d33';
    px(g, 0, 3, 16, 16, G1);
    for (let i = 0; i < 12; i++) {
      const x = Math.floor(hash(i * 3 + seed, i * 7) * 15), y = 5 + Math.floor(hash(i + seed * 5, i * 11) * 11);
      px(g, x, y, 2, 1, G2);
    }
    px(g, 0, 16, 16, 3, G3);                                       // shady bottom
    px(g, 0, 0, 16, 3, WHITE); px(g, 0, 3, 16, 1, '#dbe6f7');      // snow on top
    for (const x of [1, 5, 10, 13]) px(g, x, 4, 2, 1 + ((x + seed) % 3), WHITE);   // drips
    return c;
  }

  const ART = {
    hedges: [makeHedge(1), makeHedge(2)],
    bench: makeBench(),
    cane: makeCane(),
    reindeer: makeReindeer(),
    gifts: makeGiftPile(),
    couch: makeCouch(),
    pines: [makePine(), flipped(makePine())],
    lamp: makeLamp(),
    fenceH: makeFence(true),
    fenceV: makeFence(false),
  };

  // ---------- ground tiles ----------
  function drawSnowTile(g, tx, ty) {
    const X = tx * TS, Y = ty * TS;
    px(g, X, Y, TS, TS, SNOW);
    for (let i = 0; i < 4; i++) {
      const h = hash(tx * 7 + i, ty * 13 - i);
      px(g, X + Math.floor(h * 15), Y + Math.floor(hash(tx + i * 3, ty - i * 5) * 15), h > 0.7 ? 2 : 1, 1, SNOW_DOT);
    }
    if (hash(tx, ty) > 0.88) {
      const sx = X + 4 + Math.floor(hash(ty, tx) * 8), sy = Y + 4 + Math.floor(hash(tx + 9, ty) * 8);
      px(g, sx, sy, 1, 1, '#ffffff'); px(g, sx - 1, sy, 3, 1, '#ffffff'); px(g, sx, sy - 1, 1, 3, '#ffffff');
    }
  }

  function drawPathTile(g, tx, ty) {
    const X = tx * TS, Y = ty * TS;
    px(g, X, Y, TS, TS, '#d0d8e8');
    for (let i = 0; i < 3; i++) {
      px(g, X + Math.floor(hash(tx * 3 + i, ty) * 14), Y + Math.floor(hash(tx, ty * 5 + i) * 14), 2, 1, '#bcc6da');
    }
    const edge = (nx, ny) => tile(nx, ny) !== ',';
    for (let i = 0; i < TS; i++) {
      for (let d = 0; d < 2; d++) {
        if ((i + d) % 2) continue;
        if (edge(tx, ty - 1)) px(g, X + i, Y + d, 1, 1, SNOW);
        if (edge(tx, ty + 1)) px(g, X + i, Y + TS - 1 - d, 1, 1, SNOW);
        if (edge(tx - 1, ty)) px(g, X + d, Y + i, 1, 1, SNOW);
        if (edge(tx + 1, ty)) px(g, X + TS - 1 - d, Y + i, 1, 1, SNOW);
      }
    }
  }

  function drawIceTile(g, tx, ty) {
    const X = tx * TS, Y = ty * TS;
    px(g, X, Y, TS, TS, '#a9d3ee');
    if (hash(tx, ty) > 0.4) {
      const sx = X + 3 + Math.floor(hash(ty, tx) * 6);
      for (let i = 0; i < 5; i++) px(g, sx + i, Y + 10 - i, 1, 1, '#d6effc');
    }
    const edge = (nx, ny) => tile(nx, ny) !== '~';
    if (edge(tx, ty - 1)) { px(g, X, Y, TS, 2, WHITE); px(g, X, Y + 2, TS, 1, '#7fb0d6'); }
    if (edge(tx, ty + 1)) { px(g, X, Y + TS - 2, TS, 2, WHITE); px(g, X, Y + TS - 3, TS, 1, '#7fb0d6'); }
    if (edge(tx - 1, ty)) { px(g, X, Y, 2, TS, WHITE); px(g, X + 2, Y, 1, TS, '#7fb0d6'); }
    if (edge(tx + 1, ty)) { px(g, X + TS - 2, Y, 2, TS, WHITE); px(g, X + TS - 3, Y, 1, TS, '#7fb0d6'); }
  }

  // ---------- inside home ----------
  const WOOD = '#5a3220';
  // each room has its own colors
  const THEMES = {
    home:     { wall: '#f1dcc0', stripe: '#e8cfab', panel: '#7a4a2a', floor: 'wood', fl: ['#c08a55', '#a3703f', '#cf9a64'], curtain: ['#b9a3e3', '#9b83c9'], sign: '#d93b45' },
    grocery:  { wall: '#eef3e6', stripe: '#e0e9d4', panel: '#3f7a5a', floor: 'tile', tile: ['#f4f4f0', '#dfe4dc'], curtain: ['#d93b45', '#b02a37'], sign: '#d93b45' },
    bakery:   { wall: '#f8e6c8', stripe: '#f0d8b0', panel: '#a0623a', floor: 'tile', tile: ['#f2ece0', '#dcd2c0'], curtain: ['#f48fb1', '#d9708f'], sign: '#a0623a' },
    flowers:  { wall: '#e2efdc', stripe: '#d2e4ca', panel: '#5f8a5a', floor: 'wood', fl: ['#d8b483', '#bf9763', '#e6c597'], curtain: ['#ffd56b', '#e8b94a'], sign: '#3f7a5a' },
    cafe:     { wall: '#ead7c6', stripe: '#dec5b0', panel: '#5a3220', floor: 'wood', fl: ['#8a5a3a', '#6e452b', '#9c6a47'], curtain: ['#3f7a5a', '#2e5c43'], sign: '#5a3220' },
    cards:    { wall: '#e6e1f5', stripe: '#d8d0ee', panel: '#4a3a7a', floor: 'tile', tile: ['#f0eef8', '#dcd6ee'], curtain: ['#3f4fa8', '#2f3c88'], sign: '#4a3a7a' },
    games:    { wall: '#dff0ff', stripe: '#cde4fa', panel: '#2f5fa8', floor: 'tile', tile: ['#f4f7ff', '#dde6f6'], curtain: ['#f7c948', '#e0a93a'], sign: '#2f5fa8' },
    pets:     { wall: '#e4f4ee', stripe: '#d2ebe1', panel: '#2f8a7a', floor: 'wood', fl: ['#d8b483', '#bf9763', '#e6c597'], curtain: ['#f08a24', '#d06a10'], sign: '#2f8a7a' },
    music:    { wall: '#efe4d6', stripe: '#e2d3c0', panel: '#2b2b3a', floor: 'tile', tile: ['#f2ebe0', '#ddd0bd'], curtain: ['#7d50b8', '#5a3a8a'], sign: '#2b2b3a' },
    movies:   { wall: '#e9e2f2', stripe: '#dcd2ea', panel: '#3a2f5a', floor: 'tile', tile: ['#efeaf6', '#ddd4ea'], curtain: ['#d93b45', '#a8283a'], sign: '#3a2f5a' },
    blindbox: { wall: '#fde4ef', stripe: '#f9d2e4', panel: '#b46aa0', floor: 'tile', tile: ['#ffffff', '#f1e6f7'], curtain: ['#9b6bd6', '#7d50b8'], sign: '#9b6bd6' },
  };
  let theme = THEMES.home;

  function makeCounter(th, end) {
    const c = mk(16, 20), g = c.getContext('2d');
    px(g, 0, 4, 16, 16, INK);
    px(g, 0, 5, 16, 4, '#a8733f'); px(g, 0, 5, 16, 1, '#c99a62');
    px(g, 0, 9, 16, 10, th.panel); px(g, 0, 9, 16, 1, 'rgba(0,0,0,0.25)');
    for (let x = 3; x < 16; x += 8) px(g, x, 11, 1, 6, 'rgba(0,0,0,0.2)');
    if (end) { px(g, 4, 0, 9, 6, INK); px(g, 5, 1, 7, 4, '#6b6b7a'); px(g, 6, 2, 3, 1, '#6fe08a'); }   // cash register
    return c;
  }

  // a little salted pretzel, 7x5, top-left at (x, y)
  function pretzel(g, x, y) {
    const rows = ['.XX.XX.', 'X..X..X', 'X.XXX.X', '.X...X.', '.......'];
    rows.forEach((r, j) => [...r].forEach((v, i) => { if (v === 'X') px(g, x + i, y + j, 1, 1, '#9a5a24'); }));
    px(g, x + 1, y, 1, 1, '#c07a3a'); px(g, x + 4, y, 1, 1, '#c07a3a');
    px(g, x + 2, y, 1, 1, '#ffffff'); px(g, x + 6, y + 2, 1, 1, '#ffffff');
  }

  // a little gacha machine full of capsules
  function makeGacha() {
    const c = mk(16, 30), g = c.getContext('2d');
    px(g, 2, 28, 12, 2, 'rgba(0,0,0,0.15)');
    // glass globe with capsules
    for (let y = -6; y <= 6; y++) for (let x = -7; x <= 7; x++) {
      const d = x * x + y * y * 1.3;
      if (d <= 56) px(g, 8 + x, 9 + y, 1, 1, d > 42 ? INK : '#d8efff');
    }
    const CAP = ['#ff6b78', '#6cc6ff', '#f7c948', '#6fe08a', '#b9a3e3'];
    [[4, 10], [7, 12], [10, 10], [5, 7], [9, 7], [12, 12], [7, 9]].forEach(([x, y], i) => { px(g, x, y, 2, 2, CAP[i % CAP.length]); px(g, x, y + 1, 2, 1, '#ffffff'); });
    px(g, 4, 5, 2, 2, '#ffffff');
    px(g, 6, 1, 4, 2, INK); px(g, 7, 1, 2, 1, '#d93b45');
    // red body
    px(g, 1, 15, 14, 14, INK); px(g, 2, 16, 12, 12, '#d93b45'); px(g, 2, 16, 12, 1, '#ff6b78');
    px(g, 4, 18, 3, 3, '#ffffff'); px(g, 5, 19, 1, 1, '#6b6b7a');                    // crank
    px(g, 10, 18, 2, 3, INK); px(g, 10, 19, 2, 1, '#6b6b7a');                       // coin slot
    px(g, 5, 23, 6, 4, INK); px(g, 6, 24, 4, 2, '#3a2458');                         // capsule chute
    px(g, 9, 22, 1, 1, '#f7c948');
    return c;
  }

  // every shop has its own rug: a shape (oval, round, rounded rectangle) over the rug tiles, a rim, a thin inner line,
  // and a pattern (r is how far out from the middle, 0 to 1)
  const SHOP_RUGS = {
    grocery:  { shape: 'rrect', rad: 4, rim: '#2f6f45', line: '#f7f0d8', base: '#3f9d5d', pat: (x, y) => (x % 6 < 3 ? '#5fb878' : null) },
    bakery:   { shape: 'oval', rim: '#a8733f', line: '#fff3dc', base: '#e9cfa0', pat: (x, y, r) => (Math.floor(r * 5) % 2 ? '#d9b27a' : null) },
    flowers:  { shape: 'round', rim: '#c9557d', line: '#fff0f4', base: '#f4b6c8',
                pat: (x, y, r, a) => (r < 0.3 ? '#f7c948' : Math.floor((a / (2 * Math.PI) + 0.5) * 10) % 2 ? '#ea8fb0' : null) },
    cafe:     { shape: 'oval', rim: '#6b4226', line: '#f3e6d0', base: '#c49a6c', pat: (x, y, r) => (r < 0.25 ? '#f3e6d0' : r < 0.5 ? '#8b5a3a' : null) },
    blindbox: { shape: 'oval', rim: '#7a5ab8', line: '#ffffff', base: '#c9b3ec', pat: (x, y) => (x % 8 === 3 && y % 6 === 2 ? '#f7c948' : x % 8 === 7 && y % 6 === 5 ? '#ffffff' : null) },
    cards:    { shape: 'oval', rim: '#f7c948', line: '#24305e', base: '#2f3f7a', pat: (x, y) => ((x + y) % 6 === 0 && y % 2 === 0 ? '#5a6fb8' : null) },
    games:    { shape: 'rrect', rad: 5, rim: '#1e2a52', line: '#6cc6ff', base: '#2f5fa8', pat: (x, y) => ((Math.floor(x / 4) + Math.floor(y / 4)) % 2 ? '#24305e' : null) },
    pets:     { shape: 'oval', rim: '#2f8a7a', line: '#e8fff8', base: '#5fbfa8', pat: (x, y, r) => (Math.floor(r * 4) % 2 ? '#52b09a' : null), paws: true },
    music:    { shape: 'round', rim: '#2b1d2a', line: '#3a3844', base: '#1e1c24',      // a giant vinyl record
                pat: (x, y, r) => (r < 0.1 ? '#1e1c24' : r < 0.32 ? '#d93b45' : Math.floor(r * 14) % 2 ? '#2e2c36' : null) },
    movies:   { shape: 'rrect', rad: 99, rim: '#f7c948', line: '#3a0f18', base: '#8a1e2e', pat: (x, y) => (x % 10 === 5 && y % 8 === 3 ? '#f7c948' : null) },   // red carpet, rounded ends
  };
  function drawShopRug(g, kind) {
    const R = SHOP_RUGS[kind];
    if (!R) return;
    let tx0 = 99, ty0 = 99, tx1 = -1, ty1 = -1;
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (tile(x, y) === 'u') { tx0 = Math.min(tx0, x); ty0 = Math.min(ty0, y); tx1 = Math.max(tx1, x); ty1 = Math.max(ty1, y); }
    if (tx1 < 0) return;
    const ext = ty1 === ty0 ? 4 : 0;   // a one-row rug spills a little past its row, so it's not a thin strip
    let x0 = tx0 * TS, y0 = ty0 * TS - ext, w = (tx1 - tx0 + 1) * TS, h = (ty1 - ty0 + 1) * TS + 2 * ext;
    if (R.shape === 'round') { const d = Math.min(w, h); x0 += Math.floor((w - d) / 2); y0 += Math.floor((h - d) / 2); w = h = d; }
    const cx = w / 2, cy = h / 2;
    const inside = (x, y, sh) => {
      const dx = Math.abs(x + 0.5 - cx), dy = Math.abs(y + 0.5 - cy);
      if (R.shape === 'rrect') {
        const hw = w / 2 - sh, hh = h / 2 - sh, r = Math.max(0, Math.min(R.rad, hh) - sh * 0.5);
        if (dx > hw || dy > hh) return false;
        if (dx > hw - r && dy > hh - r) return (dx - (hw - r)) ** 2 + (dy - (hh - r)) ** 2 <= r * r;
        return true;
      }
      return (dx / (w / 2 - sh)) ** 2 + (dy / (h / 2 - sh)) ** 2 <= 1;
    };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!inside(x, y, 0)) continue;
      let col;
      if (!inside(x, y, 1)) col = INK;
      else if (!inside(x, y, 3)) col = R.rim;
      else if (!inside(x, y, 4)) col = R.line;
      else {
        const nx = (x + 0.5 - cx) / (w / 2), ny = (y + 0.5 - cy) / (h / 2);
        col = R.pat(x, y, Math.hypot(nx, ny), Math.atan2(ny, nx)) || R.base;
      }
      px(g, x0 + x, y0 + y, 1, 1, col);
    }
    if (R.paws) for (const [px0, py0] of [[x0 + Math.round(cx) - 16, y0 + Math.round(cy) - 3], [x0 + Math.round(cx) + 11, y0 + Math.round(cy) - 1]]) {
      const pc = '#2f8a7a';
      px(g, px0, py0 + 3, 5, 3, pc); px(g, px0 + 1, py0 + 6, 3, 1, pc);           // the pad
      px(g, px0 - 1, py0 + 1, 1, 2, pc); px(g, px0 + 1, py0, 1, 2, pc); px(g, px0 + 3, py0, 1, 2, pc); px(g, px0 + 5, py0 + 1, 1, 2, pc);   // toes
    }
  }
  function onRug(x, y) {
    const t = tile(x, y);
    if (t === 'u' || t === '+' || t === '}') return true;
    return 'c-;0'.includes(t) && [[0, -1], [0, 1], [-1, 0], [1, 0]].some(([dx, dy]) => tile(x + dx, y + dy) === 'u');
  }
  // every piece of furniture gets a crisp dark outline: any empty pixel touching a light one is inked in
  // (sprites that already have their outline are left as they are)
  function inkOutline(c, rgb = [0x2b, 0x1d, 0x2a]) {
    if (!c || c.width < 3) return c;
    const w = c.width, h = c.height, g = c.getContext('2d'), im = g.getImageData(0, 0, w, h), d = im.data;
    const solid = i => d[i + 3] >= 200, light = i => solid(i) && 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2] >= 60;
    const add = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4; if (solid(i)) continue;
      if ((x > 0 && light(i - 4)) || (x < w - 1 && light(i + 4)) || (y > 0 && light(i - w * 4)) || (y < h - 1 && light(i + w * 4))) add.push(i);
    }
    for (const i of add) { d[i] = rgb[0]; d[i + 1] = rgb[1]; d[i + 2] = rgb[2]; d[i + 3] = 255; }
    g.putImageData(im, 0, 0);
    return c;
  }
  // Christine's desk and chair sit back to back with his, so they face the other way
  const hersDesk = (t, tx, ty) => (t === '1' && tile(tx - 1, ty) === '2') || (t === '2' && tile(tx + 1, ty) === '1');
  function makeDecor(t, tx, ty) { const d = makeDecorRaw(t, tx, ty); inkOutline(d.img); if (hersDesk(t, tx, ty)) d.img = flipped(d.img); return d; }
  function makeDecorRaw(t, tx, ty) {
    const FLOWER = ['#ff5a5f', '#f7c948', '#ff9ad5', '#b9a3e3', '#ffffff', '#ff8c42'];
    const pick = k => FLOWER[Math.floor(hash(tx * 3 + k, ty * 5 - k) * FLOWER.length)];
    let c, g, tree = null;
    const C = (w, h) => { c = mk(w, h); g = c.getContext('2d'); px(g, 1, h - 2, w - 2, 2, 'rgba(0,0,0,0.15)'); };
    if (t === 'b') {            // bread shelf: pretzels, Schwarzbrot loaves, Brötchen rolls
      C(16, 26);
      px(g, 0, 0, 16, 24, INK); px(g, 1, 1, 14, 22, '#8b5a2b');
      for (const sy of [7, 14, 21]) px(g, 1, sy, 14, 2, WOOD);
      [2, 9, 16].forEach((sy, row) => {
        const kind = (tx + row) % 3;
        if (kind === 0) { pretzel(g, 1, sy + 1); pretzel(g, 8, sy + 1); }
        else if (kind === 1) {
          for (const x of [2, 8]) { px(g, x, sy + 1, 6, 4, '#5a3a22'); px(g, x + 1, sy + 1, 4, 1, '#7a5236'); px(g, x + 1, sy + 2, 1, 1, '#d8c8b0'); px(g, x + 3, sy + 1, 1, 1, '#d8c8b0'); }
        } else {
          for (const x of [2, 6, 10]) { px(g, x, sy + 2, 4, 3, '#d9a060'); px(g, x + 1, sy + 2, 2, 1, '#f3c98d'); px(g, x + 1, sy + 3, 2, 1, '#a8703a'); }
        }
      });
    } else if (t === 'L') {     // pretzel stand
      C(16, 28);
      px(g, 7, 4, 2, 22, WOOD); px(g, 3, 25, 10, 2, WOOD);
      px(g, 2, 3, 12, 2, WOOD);
      pretzel(g, 0, 6); pretzel(g, 9, 6); pretzel(g, 0, 13); pretzel(g, 9, 13);
      px(g, 5, 0, 6, 3, '#d93b45'); px(g, 6, 1, 4, 1, '#ffffff');
    } else if (t === 'I') {     // basket of warm Brötchen
      C(16, 16);
      for (const [x, y] of [[3, 3], [7, 2], [10, 4], [5, 6], [9, 6]]) { px(g, x, y, 4, 3, '#d9a060'); px(g, x + 1, y, 2, 1, '#f3c98d'); px(g, x + 1, y + 1, 2, 1, '#a8703a'); }
      px(g, 1, 8, 14, 6, INK); px(g, 2, 9, 12, 4, '#c98a4a');
      for (let x = 3; x < 14; x += 3) px(g, x, 9, 1, 4, '#a0623a');
      px(g, 2, 8, 12, 1, '#f4f0e6');
    } else if (t === 'o') {     // oven
      C(16, 24);
      px(g, 0, 2, 16, 20, INK); px(g, 1, 3, 14, 18, '#a04a3a');
      for (let y = 6; y < 21; y += 4) px(g, 1, y, 14, 1, '#7e3328');
      px(g, 3, 10, 10, 8, INK); px(g, 4, 11, 8, 6, '#f08a24'); px(g, 5, 12, 6, 3, '#f7c948');
      px(g, 5, 0, 3, 3, '#6b6b7a');
    } else if (t === 'd') {     // cake case
      C(16, 20);
      px(g, 0, 6, 16, 12, INK); px(g, 1, 12, 14, 5, '#8b5a2b');
      px(g, 1, 7, 14, 5, '#d6efff'); px(g, 1, 7, 14, 1, '#ffffff');
      px(g, 3, 8, 5, 4, '#ffffff'); px(g, 3, 8, 5, 1, '#f48fb1'); px(g, 5, 7, 1, 1, '#d93b45');
      px(g, 10, 9, 3, 3, '#c98a4a'); px(g, 10, 8, 3, 1, '#ff9ad5');
    } else if (t === 'n') {     // bucket of flowers
      C(16, 22);
      for (let i = 0; i < 6; i++) {
        const fx = 3 + (i * 2) % 10, fy = 2 + (i % 3) * 3;
        px(g, fx + 1, fy + 2, 1, 13 - fy, '#3f9d5d');
        px(g, fx, fy, 3, 3, ['#d93b45', '#b02a37', '#ff5a5f'][(i + tx) % 3]); px(g, fx + 1, fy + 1, 1, 1, '#8a1f2c');   // red roses
      }
      px(g, 2, 12, 12, 8, INK); px(g, 3, 13, 10, 6, '#9aa3b5'); px(g, 3, 13, 10, 1, '#c6ccd8');
    } else if (t === 'p') {     // flower pot
      C(16, 20);
      px(g, 3, 6, 10, 7, '#2f7d52'); px(g, 5, 4, 6, 3, '#3f9d5d');
      px(g, 4, 5, 3, 3, pick(0)); px(g, 9, 4, 3, 3, pick(1)); px(g, 7, 8, 3, 3, pick(2));
      px(g, 4, 12, 8, 6, INK); px(g, 5, 13, 6, 4, '#c4643a'); px(g, 4, 12, 8, 2, '#d9784a');
    } else if (t === 'y') {     // coffee machine
      C(16, 26);
      px(g, 0, 12, 16, 12, INK); px(g, 1, 13, 14, 10, '#6b4226'); px(g, 1, 13, 14, 1, '#8b5a2b');
      px(g, 2, 2, 12, 11, INK); px(g, 3, 3, 10, 9, '#9aa3b5'); px(g, 3, 3, 10, 2, '#c6ccd8');
      px(g, 6, 8, 4, 2, INK); px(g, 7, 10, 2, 2, '#ffffff'); px(g, 11, 5, 1, 1, '#d93b45');
    } else if (t === 't' && theme === THEMES.cafe) {     // round cafe table on a pedestal, with two drinks
      C(16, 20);
      px(g, 4, 6, 8, 1, INK); px(g, 2, 7, 12, 1, INK); px(g, 1, 8, 14, 3, INK); px(g, 2, 11, 12, 1, INK); px(g, 4, 12, 8, 1, INK);
      px(g, 4, 7, 8, 1, '#c48a52'); px(g, 2, 8, 12, 2, '#a8733f'); px(g, 2, 10, 12, 1, '#8b5a2b'); px(g, 4, 11, 8, 1, '#8b5a2b');
      px(g, 7, 13, 2, 5, INK); px(g, 4, 17, 8, 2, INK); px(g, 5, 17, 6, 1, '#3a3a44');
      const left = (LOOK_AT.cafe || {}).t;
      if (left && tx === left[0] && ty === left[1]) {   // the one someone walked away from: a half-finished iced coffee, a crumpled napkin, a coffee ring
        px(g, 9, 9, 3, 1, '#6b4226'); px(g, 8, 8, 1, 1, '#6b4226'); px(g, 12, 8, 1, 1, '#6b4226');
        px(g, 4, 0, 5, 9, INK); px(g, 5, 1, 3, 7, '#dfefff'); px(g, 5, 5, 3, 3, '#8b5a2b'); px(g, 5, 5, 1, 1, '#ffffff'); px(g, 7, 4, 1, 1, '#ffffff');
        px(g, 7, 0, 1, 1, '#d93b45'); px(g, 8, 0, 1, 1, INK);                                          // straw, bent
        px(g, 10, 5, 4, 3, INK); px(g, 11, 5, 2, 2, '#f4f4f8'); px(g, 10, 6, 1, 1, '#f4f4f8');           // crumpled napkin
      } else {
        px(g, 3, 3, 5, 6, INK); px(g, 4, 4, 3, 4, '#ffffff'); px(g, 4, 4, 3, 1, '#6b4226');            // black coffee
        px(g, 9, 3, 5, 6, INK); px(g, 10, 4, 3, 4, '#ffffff'); px(g, 10, 4, 3, 1, '#7fbf5a');          // matcha
        px(g, 5, 0, 1, 2, '#e8eef8'); px(g, 11, 1, 1, 2, '#e8eef8');
      }
    } else if (t === 't') {     // little table with two candles
      C(16, 16);
      px(g, 2, 4, 12, 7, INK); px(g, 3, 5, 10, 5, '#8b5a2b'); px(g, 3, 5, 10, 1, '#a8733f');
      px(g, 7, 11, 2, 3, INK);
      px(g, 4, 3, 3, 3, '#ffffff'); px(g, 9, 3, 3, 3, '#d93b45');
      px(g, 5, 1, 1, 2, '#e8eef8'); px(g, 10, 0, 1, 2, '#e8eef8');
    } else if (t === 'a') {     // shelf of blind boxes
      C(16, 26);
      px(g, 0, 0, 16, 24, INK); px(g, 1, 1, 14, 22, '#f3e9f7');
      for (const sy of [7, 14, 21]) px(g, 1, sy, 14, 2, '#b46aa0');
      const BOX = ['#ff9ad5', '#6cc6ff', '#f7c948', '#6fe08a', '#b9a3e3', '#ff5a5f'];
      [2, 9, 16].forEach((sy, row) => {
        for (let i = 0; i < 3; i++) {
          px(g, 2 + i * 4, sy, 4, 5, INK);
          px(g, 3 + i * 4, sy + 1, 2, 3, BOX[(tx + row * 2 + i) % BOX.length]);
          px(g, 3 + i * 4, sy + 2, 1, 1, '#ffffff');
        }
      });
    } else if (t === 'g') {     // glass case with a tiny figure in lilac petals
      C(16, 22);
      px(g, 2, 14, 12, 6, INK); px(g, 3, 15, 10, 4, '#f3e9f7');
      px(g, 2, 1, 12, 1, INK); px(g, 3, 2, 10, 12, '#d8efff'); px(g, 3, 2, 10, 1, '#ffffff');
      px(g, 4, 9, 3, 4, '#8a6ac8'); px(g, 9, 9, 3, 4, '#8a6ac8');
      px(g, 6, 6, 4, 5, '#ece6f2'); px(g, 6, 8, 4, 3, '#f6e4dc'); px(g, 6, 9, 1, 1, '#7d50b8'); px(g, 9, 9, 1, 1, '#7d50b8');
      px(g, 6, 5, 4, 1, '#e8d6ff'); px(g, 7, 4, 2, 1, '#c9a8f0');
      px(g, 6, 11, 4, 3, '#b9a3e3');
    } else if (t === 'i') {     // produce crate
      C(16, 16);
      const FRUIT = ['#d93b45', '#f08a24', '#6fe08a', '#f7c948'];
      for (let i = 0; i < 6; i++) px(g, 2 + (i % 3) * 4, 3 + Math.floor(i / 3) * 3, 3, 3, FRUIT[(tx + i) % FRUIT.length]);
      px(g, 1, 8, 14, 6, INK); px(g, 2, 9, 12, 4, '#8b5a2b'); px(g, 2, 11, 12, 1, WOOD);
    } else if (t === 'j') {     // grocery shelf
      C(16, 26);
      px(g, 0, 0, 16, 24, INK); px(g, 1, 1, 14, 22, '#e6e9ef');
      for (const sy of [7, 14, 21]) px(g, 1, sy, 14, 2, '#9aa3b5');
      const CAN = ['#d93b45', '#4f7fd9', '#f7c948', '#3f9d5d', '#f08a24'];
      [2, 9, 16].forEach((sy, row) => {
        for (let i = 0; i < 4; i++) {
          px(g, 2 + i * 3, sy + (i % 2), 3, 5 - (i % 2), CAN[(tx + row + i) % CAN.length]);
          px(g, 2 + i * 3, sy + 2, 3, 1, '#ffffff');
        }
      });
    } else if (t === 's') {     // drinks fridge
      C(16, 26);
      px(g, 0, 0, 16, 24, INK); px(g, 1, 1, 14, 22, '#c6ccd8');
      px(g, 2, 3, 12, 18, '#bfe4ff'); px(g, 2, 3, 12, 1, '#ffffff');
      for (const sy of [5, 11, 17]) for (let i = 0; i < 4; i++) px(g, 3 + i * 3, sy, 2, 4, ['#d93b45', '#6fe08a', '#f7c948', '#ff9ad5'][(i + sy) % 4]);
      px(g, 12, 10, 1, 4, '#6b6b7a');
    } else if (t === 'z') {     // wall of booster packs
      C(16, 26);
      px(g, 0, 0, 16, 24, INK); px(g, 1, 1, 14, 22, '#ece8f6');
      for (const sy of [7, 14, 21]) px(g, 1, sy, 14, 2, '#4a3a7a');
      const PACK = ['#7d50b8', '#d93b45', '#2f5fa8', '#f7c948', '#3f9d5d'];
      [1, 8, 15].forEach((sy, row) => {
        for (let i = 0; i < 4; i++) {
          const col = PACK[(tx + row + i) % PACK.length];
          px(g, 2 + i * 3, sy, 3, 6, INK); px(g, 2 + i * 3, sy + 1, 2, 4, col);
          px(g, 2 + i * 3, sy + 1, 1, 1, '#ffffff');
        }
      });
    } else if (t === 'e') {     // glass case with cards fanned out
      C(16, 22);
      px(g, 1, 14, 14, 6, INK); px(g, 2, 15, 12, 4, '#4a3a7a');
      px(g, 1, 4, 14, 1, INK); px(g, 2, 5, 12, 9, '#d8efff'); px(g, 2, 5, 12, 1, '#ffffff');
      for (let i = 0; i < 4; i++) {
        px(g, 3 + i * 3, 7 + (i % 2), 3, 5, INK);
        px(g, 3 + i * 3, 8 + (i % 2), 2, 3, ['#f7c948', '#9b6bd6', '#6cc6ff', '#d93b45'][i]);
      }
    } else if (t === 'q') {     // play table with a mat and a game going on
      C(16, 14);
      px(g, 0, 2, 16, 6, INK); px(g, 0, 3, 16, 4, '#3f4fa8');
      px(g, 2, 3, 3, 3, '#f4f0e6'); px(g, 7, 4, 3, 2, '#f4f0e6'); px(g, 12, 3, 2, 3, '#9b6bd6');
      px(g, 1, 8, 2, 5, WOOD); px(g, 13, 8, 2, 5, WOOD);
    } else if (t === 'J') {     // shelf of video games
      C(16, 26);
      px(g, 0, 0, 16, 24, INK); px(g, 1, 1, 14, 22, '#e4ecf8');
      for (const sy of [7, 14, 21]) px(g, 1, sy, 14, 2, '#2f5fa8');
      const CASE = ['#d93b45', '#2f5fa8', '#3f9d5d', '#f08a24', '#9b6bd6', '#ffffff'];
      [1, 8, 15].forEach((sy, row) => {
        for (let i = 0; i < 6; i++) px(g, 2 + i * 2, sy + 1, 2, 5, CASE[(tx * 2 + row + i) % CASE.length]);
        px(g, 2, sy, 12, 1, 'rgba(0,0,0,0.15)');
      });
    } else if (t === 'M') {     // little arcade cabinet
      C(16, 28);
      px(g, 2, 0, 12, 26, INK); px(g, 3, 1, 10, 24, '#7d50b8');
      px(g, 3, 1, 10, 3, '#f7c948');
      px(g, 4, 5, 8, 7, INK); px(g, 5, 6, 6, 5, '#1e2a5a');
      px(g, 6, 8, 1, 1, '#6fe08a'); px(g, 8, 7, 1, 1, '#f7c948'); px(g, 9, 9, 1, 1, '#ff5a7a');
      px(g, 3, 13, 10, 3, '#5a3a90'); px(g, 5, 13, 1, 2, '#d93b45'); px(g, 9, 14, 1, 1, '#6cc6ff'); px(g, 11, 14, 1, 1, '#f7c948');
    } else if (t === 'N') {     // TV playing a game demo
      C(16, 24);
      px(g, 0, 2, 16, 12, INK); px(g, 1, 3, 14, 10, '#24305e');
      px(g, 3, 9, 10, 2, '#3f9d5d'); px(g, 6, 6, 3, 3, '#6fe08a'); px(g, 10, 4, 1, 1, '#f7c948'); px(g, 4, 5, 1, 1, '#ffffff');
      px(g, 6, 14, 4, 2, INK); px(g, 2, 16, 12, 6, INK); px(g, 3, 17, 10, 4, WOOD);
      px(g, 5, 18, 3, 1, '#ffffff'); px(g, 9, 18, 2, 1, '#6b6b7a');
    } else if (t === 'B') {     // shelf of dog food bags
      C(16, 26);
      px(g, 0, 0, 16, 24, INK); px(g, 1, 1, 14, 22, '#eef6f2');
      for (const sy of [11, 21]) px(g, 1, sy, 14, 2, '#2f8a7a');
      const BAG = ['#d93b45', '#2f5fa8', '#f08a24'];
      [3, 13].forEach((sy, row) => {
        for (let i = 0; i < 2; i++) {
          const x = 2 + i * 6, col = BAG[(tx + row + i) % BAG.length];
          px(g, x, sy - 1, 6, 9, INK); px(g, x + 1, sy, 4, 7, col);
          px(g, x + 1, sy, 4, 1, '#ffffff'); px(g, x + 2, sy + 3, 2, 2, '#ffffff');
        }
      });
    } else if (t === 'A') {     // fish tank
      C(16, 24);
      px(g, 0, 4, 16, 12, INK); px(g, 1, 5, 14, 10, '#6cc6ff'); px(g, 1, 5, 14, 2, '#bfe8ff');
      px(g, 1, 13, 14, 2, '#e3cfa8');
      px(g, 3, 9, 3, 2, '#f08a24'); px(g, 6, 9, 1, 1, '#f08a24'); px(g, 10, 7, 2, 2, '#ff9ad5'); px(g, 12, 7, 1, 1, '#ff9ad5');
      px(g, 13, 10, 1, 3, '#3f9d5d'); px(g, 2, 11, 1, 2, '#3f9d5d');
      px(g, 1, 16, 14, 6, INK); px(g, 2, 17, 12, 4, WOOD);
    } else if (t === 'E') {     // the florist's fluffy little dog, with a red bow
      C(16, 16);
      // a fluffy little pup: floppy ears, a snout with a big black nose, tongue out, tail up
      const DOG = [
        '....KKKKKKK....',
        '...KWWWWWWWK...',
        '.KKWWWWWWWWWKK.',
        'KCCKWWWWWWWKCCK',
        'KCCKWEWWWEWKCCK',
        'KCCKWWMMMWWKCCK',
        'KCCKWMMNMMWKCCK',
        'KCCKWMMKMMWKCCK',
        '.KKKWMKPKMWKKK.',
        '...KRRRYRRRK.KK',
        '..KWWWWWWWWWKWK',
        '.KWWWWWWWWWWWK.',
        '.KWWSWWWWWSWWK.',
        '.KKKKKKKKKKKKK.',
      ];
      const COL = { K: INK, W: '#f3e3c8', C: '#c98a4a', M: '#fffaf2', E: INK, N: '#1a1a22', P: '#ff8fa6', R: '#d93b45', Y: '#f7c948', S: '#d8c2a0' };
      DOG.forEach((r, j) => [...r].forEach((v, i) => { if (COL[v]) px(g, i, 2 + j, 1, 1, COL[v]); }));
      px(g, 6, 6, 1, 1, '#ffffff'); px(g, 10, 6, 1, 1, '#ffffff');   // a shine in each eye
      px(g, 4, 7, 1, 1, '#ffffff'); px(g, 9, 7, 1, 1, '#ffffff');   // eye shine
    } else if (t === 'U') {     // basket of dog toys
      C(16, 16);
      px(g, 4, 3, 4, 4, '#d93b45'); px(g, 9, 2, 3, 6, '#f7c948'); px(g, 3, 4, 1, 2, '#ffffff');
      px(g, 11, 4, 3, 2, '#f4f0e6'); px(g, 10, 3, 1, 1, '#f4f0e6'); px(g, 10, 6, 1, 1, '#f4f0e6');
      px(g, 1, 7, 14, 7, INK); px(g, 2, 8, 12, 5, '#c98a4a');
      for (let x = 3; x < 14; x += 3) px(g, x, 8, 1, 5, '#a0623a');
    } else if (t === '%') {     // wall rack of vinyl records
      C(16, 26);
      px(g, 0, 0, 16, 24, INK); px(g, 1, 1, 14, 22, '#3a2a22');
      for (const sy of [7, 14, 21]) px(g, 1, sy, 14, 2, '#6b4a32');
      const SLEEVE = ['#d93b45', '#2b2b2b', '#f7c948', '#4a7ad9', '#f4f0e6', '#7d50b8', '#3f9d5d', '#f08a24'];
      [1, 8, 15].forEach((sy, row) => {
        for (let i = 0; i < 6; i++) {
          const x = 2 + i * 2, col = SLEEVE[Math.floor(hash(tx * 7 + i, ty * 3 + row) * SLEEVE.length)];
          px(g, x, sy, 2, 6, col); px(g, x, sy, 1, 6, 'rgba(0,0,0,0.25)');
        }
      });
      px(g, 5, 2, 6, 4, INK); px(g, 6, 3, 4, 2, '#2b2b2b'); px(g, 7, 3, 2, 2, '#d93b45');   // one record on display
    } else if (t === 'P') {     // record player on a little stand
      C(16, 20);
      px(g, 1, 6, 14, 12, INK); px(g, 2, 7, 12, 10, '#8a5a3a'); px(g, 2, 12, 12, 1, '#6b4232');
      px(g, 4, 14, 3, 2, '#6b4232'); px(g, 9, 14, 3, 2, '#6b4232');
      px(g, 0, 2, 16, 5, INK); px(g, 1, 3, 14, 3, '#c98a4a');
      px(g, 2, 1, 9, 4, INK); px(g, 3, 2, 7, 2, '#1e1a22'); px(g, 6, 2, 1, 2, '#d93b45');   // spinning record
      px(g, 12, 0, 1, 4, '#d0d0d0'); px(g, 11, 3, 2, 1, '#d0d0d0');                        // tone arm
      tree = null;
    } else if (t === 'V') {     // shelf of movies
      C(16, 26);
      px(g, 0, 0, 16, 24, INK); px(g, 1, 1, 14, 22, '#e6e0f0');
      for (const sy of [7, 14, 21]) px(g, 1, sy, 14, 2, '#3a2f5a');
      const CASE = ['#24305e', '#d93b45', '#2b2b2b', '#3f9d5d', '#7d50b8', '#f08a24'];
      [1, 8, 15].forEach((sy, row) => {
        for (let i = 0; i < 4; i++) {
          const x = 2 + i * 3;
          px(g, x, sy, 3, 6, INK); px(g, x, sy + 1, 2, 4, CASE[(tx + row * 2 + i) % CASE.length]);
          px(g, x, sy + 2, 2, 1, '#ffffff');
        }
      });
    } else if (t === 'Y') {     // popcorn machine
      C(16, 28);
      px(g, 2, 2, 12, 15, INK); px(g, 3, 3, 10, 13, '#ffe9a8');
      px(g, 3, 3, 10, 2, '#d93b45');
      for (let i = 0; i < 14; i++) px(g, 3 + (i * 5) % 9, 9 + (i * 3) % 6, 2, 2, i % 3 ? '#ffffff' : '#f7c948');
      px(g, 4, 5, 2, 9, 'rgba(255,255,255,0.5)');
      px(g, 2, 17, 12, 8, INK); px(g, 3, 18, 10, 6, '#d93b45'); px(g, 3, 20, 10, 1, '#ffffff');
    } else if (t === 'R') {     // "movie night" stand with a clapperboard
      C(16, 28);
      px(g, 7, 18, 2, 8, WOOD);
      px(g, 1, 4, 14, 14, INK); px(g, 2, 5, 12, 12, '#2b2b2b');
      for (let x = 2; x < 14; x += 4) { px(g, x, 5, 2, 3, '#ffffff'); }
      px(g, 2, 8, 12, 1, '#6b6b7a');
      px(g, 4, 11, 8, 1, '#f7c948'); px(g, 4, 13, 6, 1, '#f7c948');
      px(g, 1, 1, 14, 4, INK); for (let x = 2; x < 14; x += 4) px(g, x, 2, 2, 2, '#ffffff');
    } else if (t === '+') {     // Lenny's bed: a big round plush bed (2 tiles wide); his blanket's on him (see tuckIn)
      if (tile(tx - 1, ty) === '+') { c = mk(1, 1); return { img: c, tree }; }   // the right half is drawn with the left
      C(32, 20);
      const oval = (cx, cy, rx, ry, col) => { for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(1 - (y * y) / (ry * ry))); px(g, cx - w, cy + y, 2 * w + 1, 1, col); } };
      oval(16, 10, 15, 8, INK); oval(16, 10, 14, 7, '#b8323f'); oval(16, 9, 14, 6, '#d94a55');      // the puffy red rim
      for (let x = 4; x < 29; x += 4) px(g, x, 4, 1, 2, '#f07a82');                                    // stitching on the rim
      oval(16, 11, 10, 4, INK); oval(16, 11, 9, 3, '#f3e6d0'); px(g, 8, 13, 17, 1, '#e0cdb0');       // the soft cushion
    } else if (t === '^') {     // an acoustic guitar leaning on the wall: pegs, fretted neck, rosette, bridge
      C(16, 31);
      g.drawImage(XM.rowsToCanvas([
        '......KKKK......',
        '.....PKHHKP.....',
        '.....KKHHKK.....',
        '.....PKHHKP.....',
        '......KHHK......',
        '......KNNK......',
        '......KFFK......',
        '......KNNK......',
        '......KNNK......',
        '......KFFK......',
        '......KNNK......',
        '......KNNK......',
        '......KFFK......',
        '....KKKNNKKK....',
        '...KrrrNNRRRK...',
        '..KrrRRNNRRRDK..',
        '..KrRRWWWWRRDK..',
        '..KrRWOOOOWRDK..',
        '...KRWOOOOWRK...',
        '...KRRWWWWRRK...',
        '..KrRRRSSRRRDK..',
        '.KrRRRRSSRRRRDK.',
        '.KrRRRRSSRRRRDK.',
        '.KrRRBBBBBBRRDK.',
        '.KrRRRRRRRRRRDK.',
        '.KrRRRRRRRRRRDK.',
        '..KRRRRRRRRRDK..',
        '..KDRRRRRRRDDK..',
        '...KKDDDDDDKK...',
        '.....KKKKKK.....',
      ], { K: INK, H: '#3a2418', P: '#d8dde6', N: '#8b5a2b', F: '#c9a06a', R: '#d93b45', r: '#f07a82', D: '#a8283a', O: '#1e1418', W: '#fff3c4', B: '#3a2418', S: '#e8eef8' }), 0, 0);
    } else if (t === '1') {     // PC desk from the side, against the wall: monitor glowing toward the chair, tower underneath
      C(16, 24);
      px(g, 1, 0, 6, 10, INK); px(g, 2, 1, 3, 8, '#2b2b33'); px(g, 5, 1, 1, 8, '#9ad0ff'); px(g, 5, 2, 1, 2, '#ffffff');   // monitor, side on
      px(g, 3, 9, 2, 3, INK); px(g, 1, 11, 6, 1, INK);                                                                    // its stand
      px(g, 6, 11, 3, 1, 'rgba(154,208,255,0.6)');                                                                          // screen glow on the desk
      px(g, 8, 10, 5, 2, INK); px(g, 9, 10, 3, 1, '#cfd6e0'); px(g, 14, 10, 2, 2, INK);                                   // keyboard, mouse
      px(g, 0, 12, 16, 3, INK); px(g, 1, 12, 14, 2, '#8b5a2b'); px(g, 1, 12, 14, 1, '#a8733f');                          // desktop
      px(g, 1, 15, 2, 8, INK); px(g, 13, 15, 2, 8, INK);                                                                  // legs
      const hers = hersDesk(t, tx, ty);
      px(g, 4, 15, 7, 8, INK); px(g, 5, 16, 5, 6, hers ? '#ece6f2' : '#2b2b33'); px(g, 9, 16, 1, 6, hers ? '#ff7ab8' : '#b04ad9'); px(g, 6, 17, 2, 2, hers ? '#b07ad9' : '#5bc0be');   // the tower, RGB and all (hers is white and pink)
    } else if (t === '2') {     // gaming chair from the side, turned toward the desk
      C(16, 24);
      const hers = hersDesk(t, tx, ty), body = hers ? '#ece6f2' : '#2b2b2b', trim = hers ? '#ff8fc7' : '#d93b45';   // hers: white and pink
      px(g, 10, 0, 5, 16, INK); px(g, 11, 1, 3, 14, body); px(g, 12, 1, 1, 14, trim); px(g, 11, 2, 3, 2, hers ? '#c9b3ec' : '#3a3a44');   // tall back + headrest
      px(g, 2, 13, 13, 4, INK); px(g, 3, 14, 11, 2, body); px(g, 3, 14, 11, 1, trim);                                 // seat
      px(g, 4, 9, 7, 2, INK); px(g, 5, 9, 5, 1, '#3a3a44'); px(g, 8, 11, 2, 2, INK);                                             // armrest
      px(g, 7, 17, 2, 4, '#55555f'); px(g, 2, 21, 12, 1, '#55555f');                                                             // gas lift + base
      px(g, 2, 22, 2, 2, INK); px(g, 7, 22, 2, 2, INK); px(g, 12, 22, 2, 2, INK);                                                // wheels
    } else if (t === '3') {     // fridge with magnets and a photo
      C(16, 30);
      px(g, 1, 0, 14, 29, INK); px(g, 2, 1, 12, 27, '#f0f2f6'); px(g, 2, 10, 12, 1, '#b8c0cc');
      px(g, 12, 4, 1, 4, '#8a94a6'); px(g, 12, 13, 1, 6, '#8a94a6');
      px(g, 4, 3, 2, 2, '#d93b45'); px(g, 7, 5, 2, 2, '#f7c948');
      px(g, 4, 13, 5, 6, '#ffffff'); px(g, 4, 13, 5, 1, '#cfd6e0'); px(g, 5, 15, 3, 2, '#ff8fb1');
    } else if (t === '4') {     // stove with a pot on it
      C(16, 22);
      px(g, 0, 5, 16, 16, INK); px(g, 1, 6, 14, 14, '#e8e8ee'); px(g, 1, 6, 14, 4, '#3a3a44');
      px(g, 3, 7, 3, 2, '#6a6a74'); px(g, 2, 11, 1, 1, INK); px(g, 4, 11, 1, 1, INK); px(g, 11, 11, 1, 1, INK); px(g, 13, 11, 1, 1, INK);
      px(g, 3, 13, 10, 6, '#2b2b33'); px(g, 4, 14, 8, 3, '#5a4030');
      px(g, 8, 1, 7, 6, INK); px(g, 9, 2, 5, 4, '#d93b45'); px(g, 9, 2, 5, 1, '#ff7a85'); px(g, 7, 3, 1, 1, INK);
    } else if (t === '5') {     // kitchen counter: a sink on one, a cutting board with tomato + basil on the other
      C(16, 22);
      px(g, 0, 6, 16, 15, INK); px(g, 0, 7, 16, 13, '#c98a4a'); px(g, 0, 4, 16, 3, '#e0e0e6'); px(g, 0, 4, 16, 1, '#ffffff');
      px(g, 7, 9, 1, 10, '#8b5a2b'); px(g, 5, 13, 1, 1, INK); px(g, 9, 13, 1, 1, INK);
      if (tx % 2) { px(g, 3, 4, 9, 2, '#8a94a6'); px(g, 6, 0, 1, 4, '#8a94a6'); px(g, 6, 0, 3, 1, '#8a94a6'); }
      else { px(g, 3, 2, 9, 2, '#a8743a'); px(g, 5, 0, 3, 2, '#d93b45'); px(g, 9, 1, 2, 1, '#4a9a3a'); }
    } else if (t === '6' && tile(tx, ty + 1) === '6') { c = mk(1, 1); return { img: c, tree };   // the rack is drawn from its bottom tile
    } else if (t === '6') {     // dumbbell rack: a tall frame with three shelves, bigger dumbbells further down
      C(16, 34);
      px(g, 1, 0, 14, 2, INK); px(g, 1, 0, 3, 32, INK); px(g, 12, 0, 3, 32, INK);
      px(g, 2, 1, 1, 30, '#8a8a96'); px(g, 13, 1, 1, 30, '#8a8a96'); px(g, 3, 1, 10, 1, '#5a5a66');
      px(g, 0, 31, 6, 3, INK); px(g, 10, 31, 6, 3, INK);
      for (const [sy, h, col, hi] of [[11, 4, '#4a8fd9', '#8cc4ff'], [20, 5, '#d93b45', '#f07a82'], [29, 6, '#3a3a44', '#6a6a76']]) {
        px(g, 1, sy, 14, 2, INK); px(g, 2, sy, 12, 1, '#5a5a66');
        const top = sy - h, mid = top + (h >> 1) - 1;
        px(g, 5, mid, 6, 2, INK); px(g, 5, mid, 6, 1, '#d8dde6');                // the handle
        for (const x of [1, 10]) { px(g, x, top, 5, h, INK); px(g, x + 1, top + 1, 3, h - 2, col); px(g, x + 1, top + 1, 3, 1, hi); }
      }
    } else if (t === '7') {     // pull-up tower
      C(16, 34);
      px(g, 1, 2, 2, 30, INK); px(g, 13, 2, 2, 30, INK); px(g, 2, 3, 1, 28, '#6a6a76'); px(g, 13, 3, 1, 28, '#6a6a76');
      px(g, 0, 1, 16, 2, INK); px(g, 1, 1, 14, 1, '#b8c0cc'); px(g, 0, 3, 2, 3, '#2b2b2b'); px(g, 14, 3, 2, 3, '#2b2b2b');
      px(g, 0, 18, 4, 2, INK); px(g, 12, 18, 4, 2, INK); px(g, 4, 15, 8, 7, INK); px(g, 5, 16, 6, 5, '#d93b45');
      px(g, 0, 31, 5, 2, INK); px(g, 11, 31, 5, 2, INK);
    } else if (t === '8') {     // cable machine with its weight stack
      C(16, 36);
      px(g, 2, 0, 12, 34, INK); px(g, 3, 1, 10, 32, '#3a3a44'); px(g, 4, 2, 1, 30, '#b8c0cc'); px(g, 11, 2, 1, 30, '#b8c0cc');
      px(g, 5, 18, 6, 14, '#141418'); for (let y = 19; y < 32; y += 2) px(g, 5, y, 6, 1, '#5a5a66');
      px(g, 6, 1, 4, 3, '#8a94a6'); px(g, 7, 4, 1, 13, '#1a1a1f'); px(g, 5, 16, 6, 1, '#d93b45');
      px(g, 0, 33, 16, 2, INK);
    } else if (t === '0') {     // Lenny's food bowl
      C(16, 12);
      px(g, 2, 4, 12, 6, INK); px(g, 3, 5, 10, 4, '#d93b45'); px(g, 3, 5, 10, 1, '#f07a82'); px(g, 4, 4, 8, 1, '#5a2a2a');
      px(g, 6, 7, 4, 1, '#ffffff'); px(g, 5, 6, 1, 1, '#ffffff'); px(g, 5, 8, 1, 1, '#ffffff'); px(g, 10, 6, 1, 1, '#ffffff'); px(g, 10, 8, 1, 1, '#ffffff');   // little bone
    } else if (t === ':') {     // dining chair, turned toward the table
      C(16, 24);
      const backLeft = '{t'.includes(tile(tx + 1, ty));
      const bx = backLeft ? 2 : 11;
      px(g, bx, 1, 4, 16, INK); px(g, bx + 1, 2, 2, 14, '#8b5a2b'); px(g, bx + 1, 4, 2, 1, '#a8733f'); px(g, bx + 1, 8, 2, 1, '#a8733f');
      px(g, 2, 13, 12, 4, INK); px(g, 3, 14, 10, 2, '#a8733f'); px(g, 4, 13, 8, 1, '#d93b45');            // seat with a red cushion
      px(g, 3, 17, 2, 6, INK); px(g, 11, 17, 2, 6, INK);
    } else if (t === '[') {     // floor lamp with a warm shade
      C(16, 32);
      px(g, 3, 1, 10, 8, INK); px(g, 4, 2, 8, 6, '#f7d48a'); px(g, 5, 2, 6, 1, '#fff3c4'); px(g, 3, 8, 10, 1, '#c8a050');
      px(g, 7, 9, 2, 19, INK); px(g, 8, 9, 1, 18, '#8a8a96');
      px(g, 4, 27, 8, 3, INK); px(g, 5, 27, 6, 2, '#5a5a66');
    } else if (t === ']' && tile(tx - 1, ty) === ']') { c = mk(1, 1); return { img: c, tree };
    } else if (t === ']') {     // bench press from the side: padded bench, rack at the head, a loaded bar (the plate is the big disc)
      C(32, 24);
      px(g, 23, 3, 3, 20, INK); px(g, 24, 4, 1, 18, '#8a8a96'); px(g, 20, 6, 4, 2, INK);
      for (let dy = -6; dy <= 6; dy++) { const w = Math.round(Math.sqrt(36.5 - dy * dy)); px(g, 24 - w, 7 + dy, 2 * w + 1, 1, INK); }
      for (let dy = -5; dy <= 5; dy++) { const w = Math.round(Math.sqrt(25.5 - dy * dy)); px(g, 24 - w, 7 + dy, 2 * w + 1, 1, '#3a3a44'); }
      px(g, 21, 3, 2, 1, '#5a5a66'); px(g, 23, 6, 3, 3, '#8a8a96'); px(g, 24, 7, 1, 1, '#e8eef8');
      px(g, 1, 12, 22, 5, INK); px(g, 2, 13, 20, 3, '#d93b45'); px(g, 2, 13, 20, 1, '#f07a82');
      px(g, 4, 17, 2, 5, INK); px(g, 17, 17, 2, 5, INK); px(g, 2, 21, 6, 2, INK); px(g, 15, 21, 6, 2, INK); px(g, 21, 21, 8, 2, INK);
      return { img: c, tree };
    } else if (t === 'OLD_BENCH') {
      C(16, 24);
      px(g, 2, 3, 2, 11, INK); px(g, 12, 3, 2, 11, INK);                                                    // rack uprights
      px(g, 0, 4, 16, 1, '#c8c8d0');                                                                          // the bar
      px(g, 0, 1, 2, 7, INK); px(g, 14, 1, 2, 7, INK); px(g, 1, 2, 1, 5, '#4a4a55'); px(g, 14, 2, 1, 5, '#4a4a55');   // plates
      px(g, 1, 12, 14, 5, INK); px(g, 2, 13, 12, 3, '#d93b45'); px(g, 2, 13, 12, 1, '#f07a82');              // padded bench
      px(g, 3, 17, 2, 6, INK); px(g, 11, 17, 2, 6, INK); px(g, 3, 21, 10, 1, INK);
    } else if (t === '(') {     // a comfy armchair
      C(16, 22);
      px(g, 2, 1, 12, 11, INK); px(g, 3, 2, 10, 9, '#b0563a'); px(g, 3, 2, 10, 2, '#c8704f');
      px(g, 0, 7, 4, 12, INK); px(g, 1, 8, 2, 10, '#b0563a'); px(g, 12, 7, 4, 12, INK); px(g, 13, 8, 2, 10, '#b0563a');
      px(g, 3, 11, 10, 7, INK); px(g, 4, 11, 8, 3, '#d08a6a'); px(g, 4, 14, 8, 3, '#b0563a');
      px(g, 2, 18, 2, 3, '#5a3a22'); px(g, 12, 18, 2, 3, '#5a3a22');
      const pair = tile(tx + 1, ty) === '[';   // the second chair, on the other side of the lamp, has a pink heart pillow
      px(g, 5, 5, 6, 5, INK); px(g, 6, 6, 4, 3, pair ? '#ffd0e4' : '#f3eee6'); px(g, 7, 7, 2, 1, pair ? '#e0457a' : '#3f9d5d');   // a little pillow
    } else if (t === '<') {     // coat rack: his coat, a red scarf and a beanie
      C(16, 32);
      px(g, 7, 3, 2, 26, INK); px(g, 8, 4, 1, 24, '#8b5a2b');
      px(g, 4, 28, 8, 2, INK);
      px(g, 4, 4, 8, 1, INK);
      px(g, 2, 5, 6, 14, INK); px(g, 3, 6, 4, 12, '#3a3a4a'); px(g, 3, 6, 1, 12, '#4a4a5e');               // coat
      px(g, 9, 5, 3, 12, '#d93b45'); px(g, 9, 7, 3, 1, '#ffffff'); px(g, 9, 11, 3, 1, '#ffffff');           // scarf
      px(g, 5, 0, 6, 4, INK); px(g, 6, 1, 4, 3, '#3f9d5d'); px(g, 7, 0, 2, 1, '#ffffff');                    // beanie
    } else if (t === '-') {     // Lenny's toy basket
      C(16, 16);
      px(g, 2, 2, 4, 4, INK); px(g, 3, 3, 2, 2, '#f7c948');                                                  // tennis ball
      px(g, 8, 0, 2, 7, INK); px(g, 8, 1, 1, 5, '#d93b45'); px(g, 9, 1, 1, 5, '#ffffff');                    // rope toy
      px(g, 11, 2, 4, 5, INK); px(g, 12, 3, 2, 3, '#b9a3e3');                                                 // plushie
      px(g, 1, 6, 14, 8, INK); px(g, 2, 7, 12, 6, '#c98a4a');
      for (let x = 2; x < 14; x += 3) px(g, x, 7, 1, 6, '#a8733f');
      px(g, 2, 9, 12, 1, '#a8733f');
    } else if (t === '/') {     // a snowy little crop
      C(16, 16);
      const ROWS = [   // the classic seven-leaflet fan leaf, snow on every tip
        '.......S.......',
        '......GVG......',
        '..S...GVG...S..',
        '..GG..GVG..GG..',
        '...GG.GVG.GG...',
        'S..GGG.V.GGG..S',
        '.GG..GGVGG..GG.',
        '...GGGGVGGGG...',
        '..GG...D...GG..',
        '.G.....D.....G.',
        '.......D.......',
        '.......D.......',
      ];
      const COL = { G: hash(tx, ty) > 0.5 ? '#3f9d5d' : '#4aa865', V: '#2e7a45', D: '#2e7a45', S: '#ffffff' };
      const at = (x, y) => (ROWS[y] || '')[x] || '.';
      ROWS.forEach((r, y) => [...r].forEach((v, x) => {
        if (v !== '.') return;
        if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => at(x + dx, y + dy) !== '.')) px(g, x, 1 + y, 1, 1, INK);
      }));
      ROWS.forEach((r, y) => [...r].forEach((v, x) => { if (COL[v]) px(g, x, 1 + y, 1, 1, COL[v]); }));
      px(g, 4, 13, 7, 1, SNOW); px(g, 2, 14, 11, 2, SNOW); px(g, 3, 14, 3, 1, WHITE);   // snow piled at its feet
    } else if (t === '{') {     // a proper dinner table (3x2): chairs, a table runner, plates and a candle
      if (tile(tx - 1, ty) === '{' || tile(tx, ty - 1) === '{') { c = mk(1, 1); return { img: c, tree }; }
      C(48, 42);
      for (const cx of [9, 31]) { px(g, cx, 0, 9, 16, INK); px(g, cx + 1, 1, 7, 14, '#8b5a2b'); px(g, cx + 2, 3, 5, 1, '#a8733f'); px(g, cx + 2, 7, 5, 1, '#a8733f'); }   // chair backs
      px(g, 1, 12, 46, 18, INK); px(g, 2, 13, 44, 15, '#a8733f'); px(g, 2, 13, 44, 1, '#c48a52');
      px(g, 2, 18, 44, 5, '#d93b45'); px(g, 2, 19, 44, 1, '#f3eee6'); px(g, 2, 21, 44, 1, '#f3eee6');                     // table runner
      for (const cx of [13, 35]) { px(g, cx - 4, 15, 9, 3, '#ffffff'); px(g, cx - 3, 14, 7, 1, '#ffffff'); px(g, cx - 2, 16, 5, 1, '#e8e8ee'); }   // plates
      px(g, 23, 14, 2, 5, '#f3eee6'); px(g, 23, 12, 2, 2, '#f7c948'); px(g, 23, 11, 1, 1, '#ffffff');                     // candle
      px(g, 1, 28, 46, 3, INK); px(g, 2, 28, 44, 2, '#6b4226');                                                            // apron
      for (const lx of [3, 41]) { px(g, lx, 30, 4, 10, INK); px(g, lx + 1, 30, 2, 9, '#8b5a2b'); }                     // legs
    } else if (t === '}') {     // the coffee table in front of the couch, with popcorn for movie night
      if (tile(tx - 1, ty) === '}') { c = mk(1, 1); return { img: c, tree }; }
      C(44, 20);   // (44 wide, centered on its two tiles)
      px(g, 1, 5, 42, 9, INK); px(g, 2, 6, 40, 7, '#8b5a2b'); px(g, 2, 6, 40, 1, '#a8733f'); px(g, 2, 12, 40, 1, '#6b4226');
      px(g, 3, 14, 3, 5, INK); px(g, 38, 14, 3, 5, INK);
      px(g, 7, 2, 11, 6, INK); px(g, 8, 3, 9, 4, '#ffffff'); px(g, 10, 3, 1, 4, '#d93b45'); px(g, 14, 3, 1, 4, '#d93b45');   // popcorn bowl
      px(g, 8, 1, 9, 2, '#fff3c4'); px(g, 9, 0, 3, 1, '#fff3c4'); px(g, 13, 1, 1, 1, '#f7d48a');
      px(g, 23, 8, 7, 2, INK); px(g, 24, 8, 1, 1, '#d93b45'); px(g, 26, 8, 1, 1, '#6cc6ff');                               // the remote
      px(g, 34, 4, 5, 5, INK); px(g, 35, 5, 3, 3, '#d93b45'); px(g, 35, 5, 3, 1, '#6b4226'); px(g, 39, 5, 1, 2, INK);      // a mug of cocoa
    } else if (t === ';') {     // Lenny's water bowl
      C(16, 12);
      px(g, 2, 4, 12, 6, INK); px(g, 3, 5, 10, 4, '#4f7fd9'); px(g, 3, 5, 10, 1, '#8aa6e8'); px(g, 4, 4, 8, 1, '#3a5aa8');
      px(g, 4, 5, 8, 1, '#9fdcff'); px(g, 5, 5, 2, 1, '#ffffff');
    } else if (t === '>') {     // TV on a low wooden stand (2 wide)
      if (tile(tx - 1, ty) === '>') { c = mk(1, 1); return { img: c, tree }; }
      C(32, 28);
      px(g, 2, 18, 28, 9, INK); px(g, 3, 19, 26, 7, '#8b5a2b'); px(g, 3, 19, 26, 1, '#a8733f'); px(g, 15, 20, 1, 6, '#6b4226');
      px(g, 6, 22, 3, 2, '#2b2b33'); px(g, 23, 22, 3, 2, '#2b2b33');
      px(g, 4, 1, 24, 16, INK); px(g, 5, 2, 22, 13, '#1a2030'); px(g, 6, 3, 4, 1, '#2e3850');
      px(g, 14, 16, 4, 2, INK);
      px(g, 25, 15, 1, 1, '#d93b45');
    } else if (t === '9') {     // bookshelf full of colorful books
      C(16, 30);
      px(g, 0, 0, 16, 29, INK); px(g, 1, 1, 14, 27, '#8b5a2b');
      const BOOK = ['#d93b45', '#3f6fb5', '#f7c948', '#3f9d5d', '#b9a3e3', '#f08a24', '#ffffff', '#5bc0be'];
      for (const y of [2, 11, 20]) {
        px(g, 1, y + 7, 14, 2, '#5a3a1e');
        for (let x = 2, k = 0; x < 14; k++) { const wd = 1 + Math.floor(hash(tx * 7 + k, y) * 2), ht = 5 + Math.floor(hash(k, tx + y) * 3); if (x + wd > 14) break; px(g, x, y + 7 - ht, wd, ht, BOOK[Math.floor(hash(tx + k * 3, y * 2) * BOOK.length)]); x += wd + (hash(k, y) > 0.8 ? 1 : 0); }
      }
    } else if (t === 'x') {     // little Christmas tree
      c = mk(16, 28); g = c.getContext('2d');
      tree = paintTree(g, 8, 27, 0.6);
    }
    return { img: c, tree };
  }

  // shopkeepers: dressed-up versions of the boy and girl sprites
  const KEEPER_LOOKS = {
    grocery:  { base: 'boy',  pal: { H: '#7a4a2a', F: '#7a4a2a', G: '#d93b45', R: '#3f9d5d' } },
    bakery:   { base: 'girl', pal: { A: '#c9a36a', Q: '#f4f4f4', M: '#ffffff' } },
    flowers:  { base: 'girl', pal: { A: '#a4462c', Q: '#5fa86a', M: '#ff9ad5' } },
    cafe:     { base: 'boy',  pal: { H: '#1e1a1a', F: '#1e1a1a', G: '#7a4a2a', R: '#3f7a5a' } },
    blindbox: { base: 'girl', pal: { A: '#2b2b2b', Q: '#9b6bd6', M: '#f7c948' } },
    music:    { base: 'boy',  pal: { H: '#2b2b2b', F: '#2b2b2b', G: '#2b2b3a', R: '#d93b45' } },
    movies:   { base: 'boy',  pal: { H: '#3a2a20', F: '#3a2a20', G: '#3a2f5a', R: '#f7c948' } },
    pets:     { base: 'girl', pal: { A: '#e0a93a', Q: '#2f8a7a', M: '#f08a24' } },
    cards:    { base: 'boy',  pal: { H: '#2b2b2b', F: '#2b2b2b', G: '#4a3a7a', R: '#f7c948' } },
    games:    { base: 'girl', pal: { A: '#d96a3a', Q: '#2f5fa8', M: '#6cc6ff' } },
  };
  const keeperArt = {};
  // the first 7 people wear their own outfits (sprites.js); after that, the same 7 shapes in new color mixes
  const NPC_HAIR = ['#2b1d1a', '#7a4a2a', '#f2d16b', '#c0392b', '#9a9aa6', '#5a3a8a', '#e8b4a0', '#1e3a5a', '#d97a2a', '#4a2e1e', '#f5f0e6'];
  const NPC_SKIN = ['#f5d5b8', '#d9a066', '#8d5a3b', '#f2c9a0', '#b97a4a'];
  const NPC_COAT = ['#3f6fb5', '#2f8a7a', '#8a3a6a', '#c96a3a', '#4a7a3a', '#6a4ab0', '#b03a3a', '#2b5a8a', '#d9a03a', '#3a3a4a', '#e07a9a', '#5a8ab0', '#7a5a3a'];
  const NPC_ACC = ['#f7c948', '#ffffff', '#d93b45', '#5bc0be', '#f08a24', '#b9a3e3', '#3f9d5d', '#ff8fb1', '#2b2b3a'];
  const NPC_PANTS = ['#2b2b3a', '#4a4a5e', '#3a2a40', '#4a3a2a', '#2a3a5a'];
  function npcColors(n) {
    if (n < 7) return {};
    return { H: NPC_HAIR[(n * 5) % NPC_HAIR.length], S: NPC_SKIN[(n * 3) % NPC_SKIN.length], C: NPC_COAT[(n * 7) % NPC_COAT.length],
             X: NPC_ACC[(n * 4) % NPC_ACC.length], Y: NPC_ACC[(n * 4 + 3) % NPC_ACC.length], B: NPC_PANTS[n % NPC_PANTS.length] };
  }
  // a big cuddly card-game nerd: messy hair, thick glasses, a stained anime tee, a hand of cards
  function makeNerd() {
    const c = mk(22, 27), g = c.getContext('2d');
    const SKIN = '#f2c9a0', HAIR = '#4a3222', SHIRT = '#e8743a', SHIRT2 = '#f5955f';
    // body: round and wide
    for (let y = 14; y < 27; y++) {
      const half = y < 17 ? 7 + (y - 14) : y < 23 ? 10 : 9;
      px(g, 11 - half, y, half * 2, 1, INK);
      if (y < 26) px(g, 12 - half, y, half * 2 - 2, 1, y > 23 ? '#3a3a4a' : SHIRT);
    }
    for (let y = 18; y < 23; y++) { const w = 6 - Math.abs(y - 20); px(g, 11 - w, y, w * 2, 1, SHIRT2); }   // the belly
    px(g, 9, 15, 4, 1, '#f7c948'); px(g, 10, 14, 2, 3, '#f7c948');                                       // a little star on his tee
    px(g, 15, 19, 2, 1, '#9a5a2a'); px(g, 16, 20, 1, 1, '#9a5a2a');                                      // a mystery stain
    // his hand of cards, held up close
    px(g, 7, 16, 4, 5, INK); px(g, 8, 17, 2, 3, '#ffffff'); px(g, 8, 17, 2, 1, '#d93b45');
    px(g, 10, 15, 4, 5, INK); px(g, 11, 16, 2, 3, '#ffffff'); px(g, 11, 16, 2, 1, '#4f7fd9');
    px(g, 13, 16, 4, 5, INK); px(g, 14, 17, 2, 3, '#ffffff'); px(g, 14, 17, 2, 1, '#f7c948');
    px(g, 8, 21, 7, 2, INK); px(g, 9, 21, 5, 1, SKIN);
    // head
    px(g, 4, 3, 14, 12, INK); px(g, 5, 4, 12, 10, SKIN);
    px(g, 6, 14, 10, 1, '#e0b48a');                                                                     // double chin
    // messy hair
    px(g, 4, 0, 14, 4, INK); px(g, 5, 1, 12, 4, HAIR); px(g, 5, 5, 3, 1, HAIR); px(g, 10, 5, 2, 1, HAIR); px(g, 15, 5, 2, 1, HAIR);
    px(g, 7, 0, 1, 1, HAIR); px(g, 12, 0, 2, 1, HAIR); px(g, 3, 2, 1, 2, INK); px(g, 18, 2, 1, 2, INK);
    // thick glasses
    px(g, 5, 7, 5, 4, INK); px(g, 12, 7, 5, 4, INK); px(g, 10, 8, 2, 1, INK);
    px(g, 6, 8, 3, 2, '#cfe8ff'); px(g, 13, 8, 3, 2, '#cfe8ff');
    px(g, 6, 8, 1, 1, '#ffffff'); px(g, 13, 8, 1, 1, '#ffffff'); px(g, 8, 9, 1, 1, INK); px(g, 15, 9, 1, 1, INK);
    px(g, 5, 11, 2, 1, '#f4a3a8'); px(g, 15, 11, 2, 1, '#f4a3a8');                                    // flushed cheeks
    px(g, 9, 12, 4, 1, '#8a4a3a');                                                                       // concentrating
    px(g, 7, 13, 1, 1, '#c9a080'); px(g, 10, 13, 1, 1, '#c9a080'); px(g, 13, 13, 1, 1, '#c9a080');     // stubble
    return c;
  }
  // a little old man: bald on top with white tufts, a big white mustache, glasses, a cardigan and a cane
  function makeGrandpa(blink) {
    const c = mk(18, 25), g = c.getContext('2d');
    const SKIN = '#f2c9a0', WH = '#f4f4f4', KNIT = '#8a5a3a', KNIT2 = '#a8733f';
    // legs, shoes
    px(g, 5, 19, 3, 5, INK); px(g, 9, 19, 3, 5, INK); px(g, 6, 19, 1, 4, '#6a6a74'); px(g, 10, 19, 1, 4, '#6a6a74');
    px(g, 4, 23, 4, 2, INK); px(g, 9, 23, 4, 2, INK);
    // cardigan, a little hunched
    px(g, 3, 11, 11, 9, INK); px(g, 4, 12, 9, 7, KNIT); px(g, 8, 12, 1, 7, KNIT2);
    for (const y of [13, 15, 17]) px(g, 9, y, 1, 1, '#f7c948');                       // buttons
    px(g, 7, 12, 3, 1, '#ffffff');                                                     // shirt collar
    px(g, 2, 12, 2, 6, INK); px(g, 2, 13, 1, 4, KNIT); px(g, 13, 12, 2, 6, INK); px(g, 14, 13, 1, 4, KNIT);
    px(g, 14, 17, 2, 2, SKIN);                                                         // hand on the cane
    px(g, 15, 14, 1, 11, '#6b4226'); px(g, 14, 13, 3, 1, '#6b4226'); px(g, 15, 24, 1, 1, INK);
    // head: bald and shiny, white tufts at the sides
    px(g, 3, 1, 11, 11, INK); px(g, 4, 2, 9, 9, SKIN);
    px(g, 6, 2, 2, 1, '#ffffff');                                                      // shine
    px(g, 2, 4, 3, 4, INK); px(g, 3, 4, 2, 3, WH); px(g, 12, 4, 3, 4, INK); px(g, 12, 4, 2, 3, WH);
    px(g, 5, 4, 3, 1, WH); px(g, 9, 4, 3, 1, WH);                                     // bushy eyebrows
    // round glasses
    px(g, 4, 5, 4, 3, INK); px(g, 9, 5, 4, 3, INK); px(g, 8, 6, 1, 1, INK);
    px(g, 5, 6, 2, 1, blink ? '#e0b48a' : '#dff0ff'); px(g, 10, 6, 2, 1, blink ? '#e0b48a' : '#dff0ff');
    if (!blink) { px(g, 6, 6, 1, 1, INK); px(g, 11, 6, 1, 1, INK); }
    px(g, 8, 8, 1, 1, '#e0a080');                                                      // nose
    px(g, 5, 9, 7, 2, WH); px(g, 4, 10, 2, 1, WH); px(g, 11, 10, 2, 1, WH);          // big white mustache
    px(g, 4, 8, 1, 1, '#f4a3a8'); px(g, 12, 8, 1, 1, '#f4a3a8');
    return c;
  }
  // townsfolk with a look all their own (drawn here, like Grandpa Joe); E is an eye, which shuts on a blink
  const FOLK = {
    grandma: { pal: { K: INK, H: '#eceaf2', S: '#f2c9a0', s: '#d9a880', E: INK, P: '#f4a3a8', M: '#c9636b', R: '#e88fb0', N: '#c9a06a', Y: '#d93b45', W: '#ffffff', L: '#6a4a8a', B: '#4a8fd9' },
      rows: ['......KKKK......', '.....KHHHHK.....', '......KHHK......', '....KKKKKKKK....', '...KHHHHHHHHK...', '...KHSSSSSSHK...', '...KHSESSESHK...', '...KHPSSSSPHK...', '...KHSSMMSSHK...', '....KKSSSSKK....', '...KKRRRRRRKK...', '..KRRRRRRRRRRK..', '..KRRRRRRRRRRK..', '..KRSNYYYYNSRK..', '..KRKNYWWYNKRK..', '..KKKKYYYYKKKK..', '...KLLLYYLLLK...', '...KLLLLLLLLK...', '...KLLLLLLLLK...', '...KLLLLLLLLK.KK', '...KLLLLLLLLKKBK', '...KKKKKKKKKKKBK', '....KK....KK.KK.', '....KK....KK....'],
      extra: g => {  } },
    snowkid: { pal: { K: INK, W: '#ffffff', B: '#3fb8a8', H: '#6b4226', S: '#e8b48a', s: '#c99a72', E: INK, P: '#f4a3a8', M: '#c9636b', O: '#f08a24', G: '#d93b45', D: '#3a3a44' },
      rows: ['................', '................', '................', '.......KK.......', '......KWWK......', '.....KKKKKK.....', '....KBBBBBBK....', '...KBWBWBWBWK...', '...KKKKKKKKKK...', '...KHSSSSSSHK...', '...KHSESSESHK...', '...KHPSSSSPHK...', '....KSSMMSSK....', '....KKKKKKKK....', '...KOOOOOOOOK...', '..KOOOKWWKOOOK..', '..KOOKWWWWKOOK..', '..KOOGKWWKGOOK..', '..KOOOOKKOOOOK..', '...KOOOOOOOOK...', '...KOOOKKOOOK...', '...KOOK..KOOK...', '...KDDK..KDDK...', '...KKKK..KKKK...'],
      extra: g => {  } },
    mailman: { pal: { K: INK, C: '#2f4a8a', Y: '#f7c948', S: '#e0a878', s: '#c08a5c', E: INK, M: '#6b4226', U: '#4a6fb8', A: '#8b5a2b', N: '#24305e' },
      rows: ['................', '....KKKKKKKK....', '...KCCCCCCCCK...', '...KCCCYYCCCK...', '...KKKKKKKKKKKK.', '...KSSSSSSSSK...', '...KSSESSESSK...', '...KSSSSSSSSK...', '...KSSMMMMSSK...', '....KSSSSSSK....', '...KKUUUUUUKK...', '..KUUUAUUUUUUK..', '..KUUUUAUUUUUK..', '..KUUUUUAUUUUK..', '..KSUUUUUAUUSK..', '...KUUUUUUUUK...', '...KNNNNNNNNK...', '...KNNNKKNNNK...', '...KNNK..KNNK...', '...KNNK..KNNK...', '...KNNK..KNNK...', '..KKKKK..KKKKK..', '................', '................'],
      extra: g => { px(g, 10, 9, 3, 4, INK); px(g, 11, 10, 1, 2, '#ffffff'); px(g, 12, 8, 3, 5, INK); px(g, 13, 9, 1, 3, '#ff8fb1');
        px(g, 9, 12, 7, 8, INK); px(g, 10, 13, 5, 6, '#a8733f'); px(g, 10, 13, 5, 1, '#c98a4a'); px(g, 12, 15, 1, 2, '#6b4226'); } },
    caroler: { pal: { K: INK, H: '#c8642e', S: '#f2c9a0', s: '#d9a880', E: INK, P: '#f4a3a8', M: '#ff8fb1', O: '#8a1f2c', W: '#ffffff', R: '#d93b45', G: '#3f9d5d', Y: '#f7c948', D: '#3a3a44' },
      rows: ['................', '.....KKKKKK.....', '....KHHHHHHK....', '...KHHHHHHHHK...', '...KHSSSSSSHK...', '...KHSESSESHK...', '..KMHPSSSSPHMK..', '...KHSSOOSSHK...', '...KHKSSSSKHK...', '..KWWWWWWWWWWK..', '..KRRRRRRRRRRK..', '..KRRKKKKKKRRK..', '..KRSKGGGGKSRK..', '..KRRKGYYGKRRK..', '..KRRKKKKKKRRK..', '..KRRRRRRRRRRK..', '..KRRRRRRRRRRK..', '..KWWWWWWWWWWK..', '....KDDK.KDDK...', '....KDDK.KDDK...', '...KKKKK.KKKKK..', '................', '................', '................'],
      extra: g => { px(g, 14, 0, 1, 4, INK); px(g, 13, 3, 2, 2, INK); px(g, 14, 0, 2, 1, INK); } },
    nick: { pal: { K: INK, R: '#d93b45', W: '#f4f4f8', S: '#f2c9a0', G: '#1e1e24', P: '#e8707a', M: '#c9636b', H: '#3fb8a8', F: '#ff8fb1' },
      rows: ['................', '....KKKKKKKK....', '...KRRRRRRRRK...', '..KWWWWWWWWWWK..', '...KSSSSSSSSK...', '...KGWGGKGWGGK..', '..KWSSSSSSSSWK..', '..KWWSSPPSSWWK..', '..KWWWWWWWWWWK..', '..KWWWWMMWWWWK..', '.KHKWWWWWWWWKHK.', '.KHHKWWWWWWKHHK.', '.KHFHKWWWWKHFHK.', '.KHHHFKKKKHHFHK.', '.KSHFHHHHHHHHSK.', '..KHHHHHHHFHHK..', '..KRRRRRRRRRRK..', '..KRRRRKKRRRRK..', '..KRRRK..KRRRK..', '..KRRRK..KRRRK..', '.KKKKKK..KKKKKK.', '.KKKKKK..KKKKKK.', '................', '................'],
      extra: g => { px(g, 12, 10, 4, 6, INK); px(g, 13, 11, 2, 4, '#ffffff'); px(g, 13, 11, 2, 1, '#4a8fd9'); } },
    jogger: { pal: { K: INK, H: '#6b4226', B: '#4a8fd9', S: '#f2c9a0', s: '#d9a880', E: INK, P: '#f4a3a8', M: '#c9636b', T: '#9be15d', O: '#d93b45', W: '#ffffff', Z: '#e8eef8' },
      rows: ['................', '....KKKKKKKK....', '...KHHHHHHHHK...', '...KBBBBBBBBK...', '...KSSSSSSSSK...', '...KSSESSESSK...', '...KSPSSSSPSK...', '...KSSSMMSSSK...', '....KSSSSSSK....', '...KKTTTTTTKK...', '..KSTTTTTTTTSK..', '..KSTTTTTTTTSK..', '..KSTTTTTTTTSK..', '..KKKTTTTTTKKK..', '...KOOOOOOOOK...', '...KOOOKKOOOK...', '...KSSK..KSSK...', '...KSSK..KSSK...', '...KSSK..KSSK...', '...KWWK..KWWK...', '..KZZZK..KZZZK..', '..KKKKK..KKKKK..', '................', '................'],
      extra: g => {  } },
    tangle: { pal: { K: INK, H: '#6b4226', S: '#f2c9a0', s: '#d9a880', E: INK, M: '#8a4a3a', B: '#8b5a2b', R: '#d93b45', D: '#5a1e24', G: '#2e7d4f', Y: '#f7c948', N: '#4a6fb8' },
      rows: ['................', '....KKKKKKKK....', '...KHHHHHHHHK...', '...KHSSSSSSHK...', '...KSSESSESSK...', '...KSSSSSSSSK...', '...KBSSMMSSBK...', '...KBBBBBBBBK...', '....KBBBBBBK....', '...KKRRRRRRKK...', '..KRDRDRDRDRDK..', '..KRRKKKKKKRRK..', '..KRKGYGGRGKRK..', '..KSKGGBGGYKSK..', '..KKKRGGYGBKKK..', '...KNKKKKKKNK...', '...KNNNNNNNNK...', '...KNNNKKNNNK...', '...KNNK..KNNK...', '...KNNK..KNNK...', '..KKKKK..KKKKK..', '................', '................', '................'],
      extra: g => { px(g, 13, 15, 1, 5, '#2e7d4f'); px(g, 13, 17, 1, 1, '#ff5a5f'); px(g, 13, 19, 1, 1, '#f7c948'); } },
    // the guy at the concert who thought this was America, and the two officers holding him up
    randy: { pal: { K: INK, H: '#1e1418', S: '#f2c9a0', h: '#a07a5a', W: '#ffffff', E: INK, P: '#9b4a8a', M: '#1e1418', R: '#d93b45', G: '#5a5a64' },
      rows: ['................', '................', '....KKKKKKK.....', '...KHHHHHHHHK...', '..KHHHHHHHHHHK..', '..KHSRSSSSSHHK..', '..KHWWWSSPPPHK..', '..KSWEWSSPKPSK..', '..KSSSSSSPPPSK..', '..KSSMMMMMMSSK..', '...KSKWKWKSK....', '....KSSMSSK.....', '...KKSSSSSSKK...', '..KSSSSSSSSSSK..', '..KSShShhShSSK..', '..KSSSShhSSSSK..', '..KSSSSSSSSSSK..', '...KSSSSSSSSK...', '...KWWWWWWWWK...', '....KWWKKWWK....', '....KSSK.KSSK...', '....KSSK.KSSK...', '...KGGGGKGGGGK..', '...KKKKKKKKKKK..'],
      extra: g => {  } },
    // a concert-goer who got in Randy's way: black eye, a bandage, a torn band tee
    bruised: { pal: { K: INK, H: '#7a4a2a', S: '#f2c9a0', W: '#ffffff', E: INK, P: '#9b4a8a', B: '#f4e2c0', R: '#d93b45', T: '#3a3a44', Y: '#f7c948', L: '#4a6fb8', D: '#2b1d2a' },
      rows: ['................', '................', '....KKKKKKKK....', '...KHHHHHHHHK...', '..KHHKHHHHKHHK..', '...KHSSSSSSHK...', '...KSWWSSPPPK...', '...KSWESSPKPK...', '...KSBBSSSSSK...', '...KSSSRSSSSK...', '...KSSKKKKSSK...', '....KSSSSSSK....', '...KKTTTTTTKK...', '..KTTTTTTTTTTK..', '..KTTTYYTTTTTK..', '..KTTTTYYTTSTK..', '..KSTTTTTTTTSK..', '...KTTTTSTTTK...', '...KLLLLLLLLK...', '...KLLLKKLLLK...', '...KLLK..KLLK...', '...KLLK..KLLK...', '..KDDDK..KDDDK..', '................'],
      blink: ['................', '................', '....KKKKKKKK....', '...KHHHHHHHHK...', '..KHHKHHHHKHHK..', '...KHSSSSSSHK...', '...KSSSSSPPPK...', '...KSKKSSPKPK...', '...KSBBSSSSSK...', '...KSSSRSSSSK...', '...KSSKKKKSSK...', '....KSSSSSSK....', '...KKTTTTTTKK...', '..KTTTTTTTTTTK..', '..KTTTYYTTTTTK..', '..KTTTTYYTTSTK..', '..KSTTTTTTTTSK..', '...KTTTTSTTTK...', '...KLLLLLLLLK...', '...KLLLKKLLLK...', '...KLLK..KLLK...', '...KLLK..KLLK...', '..KDDDK..KDDDK..', '................'],
      extra: g => {  } },
    copL: { pal: { K: INK, N: '#2a3550', Y: '#f7c948', H: '#7a4a2a', S: '#f2c9a0', W: '#ffffff', E: INK },
      rows: ['................', '...KKKKKKKKKK...', '..KNNNNNNNNNNK..', '..KNNNNYYNNNNK..', '.KKKKKKKKKKKKKK.', '...KHSSSSSSHK...', '...KWWWSSWWWK...', '...KWEWSSWEWK...', '...KSWWSSWWSK...', '...KSSSSSSSSK...', '...KSSSKKSSSK...', '....KSSSSSSK....', '...KKNNKKNNKK...', '..KNNNNKKNNNNK..', '..KNYNNKKNNNNNKK', '..KNNNNKKNNNNNSK', '..KSNNNNNNNNNK..', '...KKKKYKKKKK...', '...KNNNNNNNNK...', '...KNNNKKNNNK...', '...KNNK..KNNK...', '...KNNK..KNNK...', '..KKKKK..KKKKK..', '................'],
      blink: ['................', '...KKKKKKKKKK...', '..KNNNNNNNNNNK..', '..KNNNNYYNNNNK..', '.KKKKKKKKKKKKKK.', '...KHSSSSSSHK...', '...KSSSSSSSSK...', '...KKKKSSKKKK...', '...KSSSSSSSSK...', '...KSSSSSSSSK...', '...KSSSKKSSSK...', '....KSSSSSSK....', '...KKNNKKNNKK...', '..KNNNNKKNNNNK..', '..KNYNNKKNNNNNKK', '..KNNNNKKNNNNNSK', '..KSNNNNNNNNNK..', '...KKKKYKKKKK...', '...KNNNNNNNNK...', '...KNNNKKNNNK...', '...KNNK..KNNK...', '...KNNK..KNNK...', '..KKKKK..KKKKK..', '................'],
      extra: g => {  } },
    skater: { pal: { K: INK, W: '#ffffff', H: '#2b1d2a', S: '#e8b48a', s: '#c99a72', E: '#4a3a5a', P: '#f4a3a8', M: '#c9636b', T: '#3fa8b8', Z: '#ffffff', L: '#3a3a44', B: '#8b5a2b' },
      rows: ['.......KK.......', '......KWWK......', '....KKKKKKKK....', '...KWWWWWWWWK...', '...KHHHHHHHHK...', '...KHSESSESHK...', '...KHPSSSSPHK...', '...KHSSMMSSHK...', '...KHHSSSSHHK...', '...KHKTTTTKHK...', '..KKTTTTTTTTKK..', '..KTTTTZTTTTTK..', '..KTTTTZTTTTTK..', '..KSTTTZTTTTSK..', '...KTTTTTTTTK...', '...KLLLLLLLLK...', '...KLLLKKLLLK...', '...KLLK..KLLK...', '...KLLK..KLLK...', '..KBBBK..KBBBK..', '..KKKKK..KKKKK..', '................', '................', '................'],
      extra: g => { px(g, 12, 9, 4, 6, INK); px(g, 13, 10, 2, 3, '#ffffff'); px(g, 12, 14, 4, 1, '#cfd6e0'); px(g, 12, 15, 4, 1, INK); } },
  };
  FOLK.copR = { ...FOLK.copL, flip: true };   // his partner, on the other side, mirrored
  function makeFolk(kind, blink) {
    const f = FOLK[kind], rows = !blink ? f.rows : f.blink || f.rows.map(r => r.replace(/E/g, 's'));   // some have their own eyes-shut rows
    const c = XM.rowsToCanvas(f.flip ? rows.map(r => [...r].reverse().join('')) : rows, f.pal);
    f.extra(c.getContext('2d'));
    return c;
  }
  function keeperFrames(kind) {
    if (keeperArt[kind]) return keeperArt[kind];
    if (FOLK[kind]) return (keeperArt[kind] = { open: makeFolk(kind, false), blink: makeFolk(kind, true) });
    if (kind === 'nerd') { const n = makeNerd(); return (keeperArt[kind] = { open: n, blink: n }); }
    if (kind === 'grandpa') return (keeperArt[kind] = { open: makeGrandpa(false), blink: makeGrandpa(true) });
    const own = kind.startsWith('npc') ? XM.SPR.townsfolk[+kind.slice(3) % XM.SPR.townsfolk.length] : (XM.SPR.keepers || {})[kind];
    if (own) {   // townsfolk and shopkeepers have their own looks (sprites.js), not ours
      // the little shine in each eye (the W right after an E) is always white, whatever color their hat is
      const rows = own.rows.map(r => r.replace(/EW/g, 'E@'));
      const extra = kind.startsWith('npc') ? npcColors(+kind.slice(3)) : {};
      const pal = { ...XM.PAL.boy, K: INK, P: '#f4a3a8', E: '#2b1d2a', W: '#ffffff', ...own.pal, ...extra, '@': '#ffffff' };
      return (keeperArt[kind] = { open: XM.rowsToCanvas(rows, pal), blink: XM.rowsToCanvas(XM.applyRows(rows, own.blink), pal) });
    }
    const look = KEEPER_LOOKS[kind] || KEEPER_LOOKS.bakery, s = XM.SPR[look.base];
    const pal = { ...XM.PAL[look.base], ...look.pal };
    return (keeperArt[kind] = { open: XM.rowsToCanvas(s.rows, pal), blink: XM.rowsToCanvas(XM.applyRows(s.rows, s.blink), pal) });
  }
  const WALLISH = 'wvh';
  function drawFloorTile(g, tx, ty) {
    const X = tx * TS, Y = ty * TS;
    if (theme.floor === 'tile') {
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) px(g, X + i * 8, Y + j * 8, 8, 8, theme.tile[(i + j) % 2]);
      return;
    }
    if (theme.floor === 'rubber') {
      px(g, X, Y, TS, TS, '#4d5260');
      for (let i = 0; i < 6; i++) px(g, X + Math.floor(hash(tx * 7 + i, ty) * 15), Y + Math.floor(hash(tx, ty * 9 + i) * 15), 1, 1, '#61677a');
      return;
    }
    const [base, dark, light] = theme.fl;
    px(g, X, Y, TS, TS, base);
    for (let r = 0; r < 4; r++) {
      px(g, X, Y + r * 4, TS, 1, light);
      px(g, X, Y + r * 4 + 3, TS, 1, dark);
      px(g, X + Math.floor(hash(tx * 5 + r, ty * 3) * 16), Y + r * 4, 1, 3, dark);
    }
  }
  function drawIndoorTile(g, tx, ty, t) {
    const X = tx * TS, Y = ty * TS;
    if (WALLISH.includes(t)) {
      px(g, X, Y, TS, TS, theme.wall);
      for (let x = 2; x < TS; x += 6) px(g, X + x, Y, 2, TS, theme.stripe);
      if (!WALLISH.includes(tile(tx, ty + 1))) {        // wood panelling along the bottom
        px(g, X, Y + 5, TS, 11, theme.panel); px(g, X, Y + 5, TS, 2, 'rgba(0,0,0,0.3)');
        for (let x = 3; x < TS; x += 8) px(g, X + x, Y + 9, 1, 4, '#6a3f22');
        px(g, X, Y + TS - 2, TS, 2, '#4a2a18');
      }
      if (ty === 0) {                                    // garland with little lights
        for (let x = 0; x < TS; x++) px(g, X + x, Y + 3 + Math.round(Math.sin((X + x) / 5) * 1.5), 1, 2, '#2f7d52');
        px(g, X + 4, Y + 6, 1, 1, LIGHT_COLORS[tx % LIGHT_COLORS.length]);
        px(g, X + 12, Y + 6, 1, 1, LIGHT_COLORS[(tx + 2) % LIGHT_COLORS.length]);
      }
    } else if (t === '|') {
      px(g, X, Y, TS, TS, '#4a2e22');
      px(g, tx === 0 ? X + TS - 3 : X, Y, 3, TS, '#6b4430');
    } else if (t === '_') {
      px(g, X, Y, TS, TS, '#4a2e22');
      px(g, X, Y, TS, 3, '#6b4430');
    } else if (t === '=') {
      drawFloorTile(g, tx, ty);
      px(g, X, Y + 1, TS, 11, '#a8323f');
      px(g, X, Y + 3, TS, 1, '#d9566a'); px(g, X, Y + 9, TS, 1, '#d9566a');
      if (tile(tx - 1, ty) !== '=') px(g, X, Y, 2, TS, '#3a2420');
      if (tile(tx + 1, ty) !== '=') px(g, X + TS - 2, Y, 2, TS, '#3a2420');
    } else if (onRug(tx, ty) && theme === THEMES.home) {   // the rug, plus whatever sits on it (Lenny's bed, the couch, the coffee table); shop rugs: see drawShopRug
      const e = (dx, dy) => !onRug(tx + dx, ty + dy), gold = '#f7c948';
      px(g, X, Y, TS, TS, '#a8323f');
      for (let i = 0; i < TS; i += 4) for (let j = 0; j < TS; j += 4) {
        if ((i + j) % 8 === 0) px(g, X + i + 1, Y + j + 1, 2, 2, '#bf4453');
      }
      // a thick outer border and a thin inner line that meets itself at the corners (a neat double frame)
      const T = e(0, -1), B = e(0, 1), L = e(-1, 0), R = e(1, 0);
      const ix0 = L ? 3 : 0, ix1 = R ? TS - 3 : TS, iy0 = T ? 3 : 0, iy1 = B ? TS - 3 : TS;
      if (T) { px(g, X, Y, TS, 2, gold); px(g, X + ix0, Y + 3, ix1 - ix0, 1, gold); }
      if (B) { px(g, X, Y + TS - 2, TS, 2, gold); px(g, X + ix0, Y + TS - 4, ix1 - ix0, 1, gold); }
      if (L) { px(g, X, Y, 2, TS, gold); px(g, X + 3, Y + iy0, 1, iy1 - iy0, gold); }
      if (R) { px(g, X + TS - 2, Y, 2, TS, gold); px(g, X + TS - 4, Y + iy0, 1, iy1 - iy0, gold); }
    } else {
      drawFloorTile(g, tx, ty);
    }
  }
  // a stocking with a fluffy white cuff, a white heel and toe, and an initial stitched on the leg
  const STOCKING = ['KKKKKKKK..', 'KWWWWWWK..', 'KwwwwwwK..', 'KKKKKKKK..', '.KCCCCCK..', '.KCCCCCK..', '.KCCCCCK..',
                    '.KCCCCCK..', '.KCCCCCK..', '.KCCCCCK..', '.KCCCCCCK.', '.KCCCCCCCK', '.KHCCCCTTK', '..KHHKKKK.', '...KK.....'];
  const LETTERS = { A: ['.W.', 'W.W', 'WWW', 'W.W', 'W.W'], C: ['.WW', 'W..', 'W..', 'W..', '.WW'], L: ['W..', 'W..', 'W..', 'W..', 'WWW'] };
  function initialStocking(g, x, y, col, ch) {
    const pal = { K: INK, W: '#ffffff', w: '#dfe6f0', C: col, H: '#ffffff', T: '#ffffff' };
    STOCKING.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (pal[r[i]]) px(g, x + i, y + j, 1, 1, pal[r[i]]); });
    px(g, x + 6, y + 4, 1, 7, 'rgba(0,0,0,0.18)');   // a little shade down the leg
    (LETTERS[ch] || []).forEach((r, j) => { for (let i = 0; i < 3; i++) if (r[i] === 'W') px(g, x + 3 + i, y + 5 + j, 1, 1, '#ffffff'); });
  }
  function stocking(g, x, y, col) {
    px(g, x, y + 2, 4, 6, col); px(g, x, y + 7, 6, 3, col);
    px(g, x, y, 4, 2, '#ffffff');
  }
  // windows and the fireplace span 2x2 tiles, so they're painted after the tiles
  function paintRoom(g) {
    for (let ty = 0; ty < MH; ty++) for (let tx = 0; tx < MW; tx++) {
      const X = tx * TS, Y = ty * TS;
      if (isTopLeft(tx, ty, 'v')) {
        (spots.windows = spots.windows || []).push({ x: X + 5, y: Y + 7 });
        px(g, X + 3, Y + 5, 26, 21, WOOD);
        px(g, X + 5, Y + 7, 22, 17, '#1c2a5a');
        for (let i = 0; i < 12; i++) px(g, X + 5 + Math.floor(hash(tx + i, ty * 7) * 22), Y + 7 + Math.floor(hash(i, tx * 3) * 14), 1, 1, '#ffffff');
        px(g, X + 5, Y + 21, 22, 3, '#f4f8ff');
        px(g, X + 15, Y + 7, 2, 17, WOOD); px(g, X + 5, Y + 14, 22, 2, WOOD);
        px(g, X + 1, Y + 26, 30, 3, WOOD); px(g, X + 1, Y + 26, 30, 1, '#8b5a2b');
        px(g, X + 1, Y + 3, 5, 22, theme.curtain[0]); px(g, X + 26, Y + 3, 5, 22, theme.curtain[0]);
        px(g, X + 1, Y + 3, 30, 3, theme.curtain[1]);
      } else if (isTopLeft(tx, ty, 'h')) {
        // a big brick fireplace (4 wide), with the TV mounted on the chimney above the mantel
        const W = 64;
        px(g, X, Y, W, 45, INK); px(g, X + 1, Y + 1, W - 2, 44, '#a04a3a');
        for (let y = 4; y < 45; y += 4) {
          px(g, X + 1, Y + y, W - 2, 1, '#7e3328');
          for (let x = 2 + ((y / 4) % 2) * 4; x < W - 1; x += 8) px(g, X + x, Y + y - 3, 1, 3, '#7e3328');
        }
        px(g, X + 13, Y + 2, 38, 20, INK); px(g, X + 15, Y + 4, 34, 16, '#1a2030'); px(g, X + 16, Y + 5, 6, 1, '#2e3850'); px(g, X + 47, Y + 20, 1, 1, '#d93b45');
        px(g, X - 2, Y + 23, W + 4, 4, WOOD); px(g, X - 2, Y + 23, W + 4, 1, '#8b5a2b'); px(g, X - 2, Y + 26, W + 4, 1, INK);
        for (let x = -2; x < W + 2; x += 2) px(g, X + x, Y + 27, 2, 1, '#2f7d52');
        px(g, X + 3, Y + 19, 2, 4, '#f4f8ff'); px(g, X + 3, Y + 18, 2, 1, '#f7c948');
        px(g, X + 59, Y + 19, 2, 4, '#f4f8ff'); px(g, X + 59, Y + 18, 2, 1, '#f7c948');
        initialStocking(g, X + 0, Y + 26, '#d93b45', 'A'); initialStocking(g, X + 10, Y + 26, '#b07ad9', 'C'); initialStocking(g, X + 53, Y + 26, '#3f9d5d', 'L');
        px(g, X + 21, Y + 29, 22, 16, INK); px(g, X + 22, Y + 30, 20, 15, '#1e1418');
        px(g, X - 2, Y + 44, W + 4, 4, '#8a8a96'); px(g, X - 2, Y + 44, W + 4, 1, '#b0b0bc'); px(g, X - 2, Y + 47, W + 4, 1, INK);   // stone hearth
        // warm glow on the floor in front of it
        for (let dy = -8; dy <= 8; dy++) for (let dx = -26; dx <= 26; dx++) {
          if ((dx / 26) ** 2 + (dy / 8) ** 2 < 1 && (dx + dy) % 2 === 0) px(g, X + 32 + dx, Y + 56 + dy, 1, 1, 'rgba(255,170,80,0.16)');
        }
        spots.fire = { x: X + 16, y: Y + 13 };
        // the movie goes in the TV up here
        if (spots.put) {
          spots.put.tv = { x: X + 16, y: Y + 14 };
          spots.things.push({ type: 'putaway', spot: 'tv', x: X + 32, y: Y + 3 * TS + 6, bubbleY: Y + 24, box: [X, Y, X + W, Y + 3 * TS] });
        }
      }
    }
  }
  function drawFire(c, f, t) {
    const x = Math.round(f.x - cam.x) + 9, y = Math.round(f.y - cam.y) + 31;
    for (let i = 0; i < 14; i++) {
      const h = 4 + Math.round((Math.sin(t * 9 + i * 1.7) + 1) * 2.5) + (i > 3 && i < 10 ? 3 : 0);
      px(c, x + i, y - h, 1, h, '#d93b45');
      px(c, x + i, y - Math.round(h * 0.7), 1, Math.round(h * 0.7), '#f08a24');
      px(c, x + i, y - Math.round(h * 0.35), 1, Math.round(h * 0.35), '#f7c948');
    }
    px(c, x + 1, y - 1, 12, 2, WOOD);
  }

  // ---------- build each area once (the town, and inside every building) ----------
  let ground, props, spots;
  const SHOPS = XM.CFG.story.shops || [];
  const doors = {};   // area name -> its front door in town
  let npcLookN = 0;   // every townsperson and shopper gets their own number, so nobody looks the same
  // every F / ! bubble floats just above whatever it belongs to, measured from the real art
  function fitBubbles(spots, props) {
    const tops = [];   // [x0, x1, bottom, top]
    for (const p of props) tops.push([p.x, p.x + p.img.width, p.y, p.y - p.img.height]);
    const people = [...spots.npcs, ...(spots.fans || [])];
    if (spots.keeper) people.push(spots.keeper);
    for (const n of people) { const img = keeperFrames(n.look).open; tops.push([n.x - img.width / 2, n.x + img.width / 2, n.y, n.y - img.height]); }
    if (spots.teacher) tops.push([spots.teacher.x - 10, spots.teacher.x + 10, spots.teacher.y, spots.teacher.y - 25]);
    const SKIP = new Set(['door', 'work', 'tegridy', 'stage']);
    for (const s of spots.things) {
      if (SKIP.has(s.type)) continue;
      const b = s.type === 'keeper' ? [0, spots.keeper.y - 4, 0, spots.keeper.y - 2] : s.box || [s.x - 8, s.y - 20, s.x + 8, s.y - 4];
      let top = Infinity;
      for (const [x0, x1, bot, tp] of tops) if (s.x >= x0 && s.x <= x1 && bot > b[1] + 2 && bot <= b[3] + 4) top = Math.min(top, tp);
      if (top < Infinity) s.bubbleY = top - (s.type === 'fan' ? 7 : s.type === 'keeper' ? 4 : 3);   // fans wave glow sticks; keepers bob
      s.bubbleY = Math.max(s.bubbleY, 13);   // never off the top of the room (the tree reaches the ceiling)
    }
    const gt = spots.things.find(s => s.type === 'gacha');
    if (gt) spots.gacha.bubbleY = gt.bubbleY - 4;   // its idle ! is drawn 4px lower
    const kt = spots.things.find(s => s.type === 'keeper');
    if (kt) spots.keeper.bubbleY = kt.bubbleY;
  }
  function buildArea(map, indoor, kind, key, sign) {
    MAP = map; MW = map[0].length; MH = map.length;
    theme = THEMES[kind] || THEMES.home;
    const a = { key, kind, map, MW, MH, indoor, ground: mk(MW * TS, MH * TS), props: [], spots: { presents: [], start: null, girl: null, dog: null, fire: null, keeper: null, things: [], npcs: [], put: {} } };
    ground = a.ground; props = a.props; spots = a.spots;
    const g = ground.getContext('2d');
    const lamps = [];
    let houseN = 0, snowmanN = 0, shopN = 0, npcN = 0;
    const looked = new Set();
    for (let ty = 0; ty < MH; ty++) {
      for (let tx = 0; tx < MW; tx++) {
        const t = tile(tx, ty), X = tx * TS, Y = ty * TS;
        if (indoor) drawIndoorTile(g, tx, ty, t);
        else if (t === ',') drawPathTile(g, tx, ty);
        else if (t === '~') drawIceTile(g, tx, ty);
        else if (t === '/') {   // tilled soil under the crop, rows of furrows dusted with snow
          px(g, X, Y, TS, TS, '#6b4a32');
          for (let r = 2; r < TS; r += 5) { px(g, X, Y + r, TS, 2, '#563a26'); px(g, X, Y + r - 1, TS, 1, '#7d5a3e'); }
          for (let k = 0; k < 5; k++) px(g, X + Math.floor(hash(tx * 7 + k, ty) * 15), Y + Math.floor(hash(tx, ty * 5 + k) * 15), 2, 1, k % 2 ? '#eaf0fa' : '#ffffff');
          if (tile(tx, ty - 1) !== '/') px(g, X, Y, TS, 1, '#4a3020');
          if (tile(tx - 1, ty) !== '/') px(g, X, Y, 1, TS, '#4a3020');
          if (tile(tx + 1, ty) !== '/') px(g, X + TS - 1, Y, 1, TS, '#4a3020');
          if (tile(tx, ty + 1) !== '/') px(g, X, Y + TS - 1, TS, 1, '#4a3020');
        }
        else drawSnowTile(g, tx, ty);
        if (indoor && kind !== 'home' && tx === MW - 1 && ty === MH - 1) drawShopRug(g, kind);   // after the whole floor is down

        if (t === 'T') props.push({ img: ART.pines[hash(tx, ty) > 0.5 ? 1 : 0], x: X, y: Y + TS });
        else if (t === 'l') { props.push({ img: ART.lamp, x: X + 2, y: Y + TS - 1 }); lamps.push([X + 8, Y + 12]); }
        else if (t === 'm' || t === 'r') {
          const i = snowmanN++;
          props.push({ img: makeSnowman(i), x: X - 1, y: Y + TS - 1 });
          if ((i % 2 === 0 || SNOWMEN[i % SNOWMEN.length].hat === 'reindeer') && (STORY.snowman || [])[i]) spots.things.push({ type: 'snowman', i, x: X + 8, y: Y + TS + 4, bubbleY: Y - 4, box: tileBox(tx, ty) });
        } else if (t === 'f') {
          const horiz = tile(tx - 1, ty) === 'f' || tile(tx + 1, ty) === 'f';
          props.push({ img: horiz ? ART.fenceH : ART.fenceV, x: X, y: Y + TS - 1 });
        } else if (isTopLeft(tx, ty, 'H') || isTopLeft(tx, ty, 'W') || isTopLeft(tx, ty, 'O')) {
          const bk = t === 'W' ? 'work' : t === 'O' ? 'home' : 'house';
          const shop = bk === 'house' ? SHOPS[shopN] : null;
          const to = bk === 'home' ? 'home' : shop ? 'shop' + shopN++ : null;   // the gym stays closed
          props.push({ img: makeBuilding(bk, houseN++, shop && shop.sign, shop && (THEMES[shop.kind] || {}).sign), x: X, y: Y + 3 * TS });
          if (to) {
            const d = { type: 'door', to, x: X + 32, y: Y + 3 * TS + 6, bubbleY: Y + 2 * TS };
            spots.things.push(d);
            doors[to] = d;
          }
          if (bk === 'work') spots.things.push({ type: 'work', x: X + 32, y: Y + 3 * TS + 6, bubbleY: Y + 2 * TS });
        } else if (t === 'Z') {
          props.push({ img: makeGacha(), x: X, y: Y + TS - 1 });
          spots.gacha = { x: X + 8, y: Y + TS + 8, bubbleY: Y - 16 };
          spots.things.push({ type: 'gacha', ...spots.gacha });
        } else if (!indoor && t === '#') {
          props.push({ img: ART.hedges[hash(tx, ty) > 0.5 ? 1 : 0], x: X, y: Y + TS });
        } else if (!indoor && t === 'B') {
          if (tile(tx - 1, ty) !== 'B') props.push({ img: ART.bench, x: X, y: Y + TS + 1 });
        } else if (!indoor && t === 'C') {
          props.push({ img: ART.cane, x: X + 2, y: Y + TS });
        } else if (!indoor && t === 'R') {
          props.push({ img: ART.reindeer, x: X - 3, y: Y + TS + 1 });
        } else if (!indoor && t === 'V') {   // spiral light tree
          props.push({ img: makeSpiralTree(hash(tx, ty) > 0.5), x: X, y: Y + TS });
        } else if (!indoor && t === 'U') {   // giant glowing ornament
          props.push({ img: makeOrnament(tx + ty), x: X, y: Y + TS + 1 });
        } else if (!indoor && t === 'Y') {
          props.push({ img: ART.gifts, x: X - 2, y: Y + TS });
        } else if (!indoor && t === 'N') {
          const i = npcN++;
          spots.npcs.push({ x: X + 8, y: Y + 14, look: ((STORY.npcs || [])[i] || {}).look || 'npc' + npcLookN++, i });
          if (((STORY.npcs || [])[i] || {}).text) spots.things.push({ type: 'npc', i, x: X + 8, y: Y + TS + 6, bubbleY: Y - 14, box: tileBox(tx, ty) });
        } else if (!indoor && isTopLeft(tx, ty, '!')) {
          // the concert stage
          props.push({ img: makeStage(), x: X, y: Y + 3 * TS - 1 });
          spots.stage = { x: X, y: Y + 3 * TS - 1 };
          spots.things.push({ type: 'stage', x: X + 60, y: Y + 3 * TS + 6, bubbleY: Y + 3 * TS - 1 - 71 + 53 - 22, pen: -8, close: 16, box: [X + 48, Y, X + 68, Y + 3 * TS] });   // over Oli's head; only when you're in the gap right in front of him
        } else if (!indoor && t === '?' && tile(tx - 1, ty) !== '?') {
          spots.practice = { x: X + 16, y: Y + 13 };
        } else if (!indoor && t === '*') {
          spots.teacher = { x: X + 8, y: Y + 14 };
          spots.things.push({ type: 'practice', x: X, y: Y + 2 * TS + 6, bubbleY: Y - 14, box: [X - TS, Y, X + TS, Y + 2 * TS] });
        } else if (!indoor && t === ')') {
          // a fan cheering at the concert (story.fans: some of them talk)
          const i = (spots.fans = spots.fans || []).length;
          spots.fans.push({ x: X + 8, y: Y + 14, look: 'npc' + npcLookN++, i });
          if ((STORY.fans || [])[i]) spots.things.push({ type: 'fan', i, x: X + 8, y: Y + TS + 6, bubbleY: Y - 18, box: tileBox(tx, ty) });
          if (tile(tx + 1, ty) === ')' && hash(tx, ty) > 0.35) spots.fans.push({ x: X + 16, y: Y + 8, look: 'npc' + npcLookN++, i: 100 + i });   // squeezed in behind
        } else if (indoor && t === '@') {
          // the card shop regular, glued to his table (it hides his legs)
          spots.npcs.push({ x: X + 8, y: Y + 22, look: 'nerd' });
          spots.things.push({ type: 'nerd', x: X + 8, y: Y + TS + 6, bubbleY: Y - 18, box: tileBox(tx, ty) });
        } else if (indoor && t === '&') {
          // a shopper browsing inside (their lines are story.shoppers in config.js, per shop)
          const i = npcN++, look = ((((STORY.shoppers || {})[kind] || [])[i]) || {}).look || 'npc' + npcLookN++;
          spots.npcs.push({ x: X + 8, y: Y + 14, look, i });
          if (((STORY.shoppers || {})[kind] || [])[i]) spots.things.push({ type: 'shopper', kind, i, x: X + 8, y: Y + TS + 6, bubbleY: Y - 14, box: tileBox(tx, ty) });
        } else if (t === 'Q' && !indoor) {
          props.push({ img: makeFrozenGuy(), x: X - 2, y: Y + TS + 1 });
          spots.things.push({ type: 'frozen', x: X + 8, y: Y + TS + 6, bubbleY: Y - 8 });
        } else if (!indoor && t === '`' && tile(tx - 1, ty) !== '`') {   // the snowcat (2 tiles wide)
          props.push({ img: makeSnowcat(), x: X - 1, y: Y + TS + 1 });
          spots.things.push({ type: 'look', look: '`', i: 0, x: X + TS, y: Y + TS + 6, bubbleY: Y - 14, box: [X, Y, X + 2 * TS, Y + TS] });
        } else if (isTopLeft(tx, ty, 'F')) {
          props.push({ img: makeBarn(), x: X, y: Y + 3 * TS });
          spots.things.push({ type: 'tegridy', x: X + 37, y: Y + 3 * TS + 6, bubbleY: Y + 2 * TS + 2 });
        } else if (isTopLeft(tx, ty, 'X')) {
          const c = mk(48, 64);
          const info = paintTree(c.getContext('2d'), 24, 62, 1.5, !indoor);
          props.push({ img: c, x: X, y: Y + 2 * TS, tree: info });
        } else if (t === 'c' && tile(tx - 1, ty) !== 'c') { let n = 1; while (tile(tx + n, ty) === 'c') n++; props.push({ img: ART.couch, x: X + (n * TS - ART.couch.width) / 2, y: Y + TS - 1 }); }   // centered on its tiles
        else if (t === 'k') props.push({ img: makeCounter(theme, !'kE'.includes(tile(tx + 1, ty))), x: X, y: Y + TS - 1 });
        else if (indoor && t === 'E' && tile(tx - 1, ty) === 'k') {
          // the florist's dog, sitting up on the end of the counter
          const c = mk(16, 32), g2 = c.getContext('2d');
          g2.drawImage(makeCounter(theme, false), 0, 12);
          g2.drawImage(makeDecor('E', tx, ty).img, 0, 2);
          props.push({ img: c, x: X, y: Y + TS - 1 });
        }
        else if (t === 'K') {
          // the shopkeeper stands behind the counter; you talk to them from the front
          spots.keeper = { x: X + 8, y: Y + TS + 4, sortY: Y + TS + 10, look: kind };
          spots.things.push({ type: 'keeper', x: X + 8, y: Y + 2 * TS + 10, bubbleY: Y - 6 });
        } else if (!indoor && t === '/') {
          props.push({ img: makeDecor(t, tx, ty).img, x: X, y: Y + TS - 1 });
          if (tile(tx - 1, ty) !== '/' && tile(tx, ty - 1) !== '/') {   // one look for the whole field (its box takes in the fence in front)
            let w = 1, h = 1; while (tile(tx + w, ty) === '/') w++; while (tile(tx, ty + h) === '/') h++;
            const box = [X, Y, X + w * TS, Y + (h + 1) * TS];
            spots.things.push({ type: 'look', look: '/', i: 0, x: (box[0] + box[2]) / 2, y: box[3] + 4, bubbleY: Y - 18, box });
          }
        } else if (indoor && DECOR.includes(t)) {
          const lift = 'wvh'.includes(tile(tx, ty - 1)) ? 8 : 0;   // right under the wall: pushed back flat against it
          if (kind === 'home') {
            // spots where things from town get put away (any order)
            const put = (spot, box, more) => { spots.put[spot] = { x: X, y: Y - lift }; spots.things.push({ type: 'putaway', spot, x: (box[0] + box[2]) / 2, y: Y + TS + 6, bubbleY: Y - 16, box, ...more }); };
            if (t === '0') put('bowl', [X - TS, Y, X + TS, Y + TS]);
            else if (t === '4') put('kitchen', [X, Y, X + 3 * TS, Y + TS]);
            else if (t === '>' && tile(tx - 1, ty) !== '>') put('tv', [X, Y, X + 2 * TS, Y + TS]);
            else if (t === '1' && !hersDesk(t, tx, ty)) put('pc', tileBox(tx, ty));   // the deck goes on his desk
            else if (t === '{' && tile(tx - 1, ty) !== '{' && tile(tx, ty - 1) !== '{') put('table', [X, Y, X + 3 * TS, Y + 2 * TS]);
            else if (t === 'P') put('music', [X, Y - TS, X + 2 * TS, Y + TS]);
            else if (t === 'p' && 'wvh'.includes(tile(tx, ty - 1))) {
              put('poster', [X - 4, Y - TS, X + TS + 4, Y + TS], { pen: -10, close: 14 });   // (wins over the tree next to it while he's holding the poster)
              spots.things.push({ type: 'pray', x: X + 8, y: Y + TS + 6, bubbleY: Y - 6, box: [X - 4, Y - TS, X + TS + 4, Y + TS], pen: -10, close: 14 });   // once it's up: kneel before it (only right in front of it, so the tree keeps its own F)   // the plant against the wall by the kitchen: the poster goes up above it
            }
            if (t === '+' && tile(tx - 1, ty) !== '+') spots.bed = { x: X + 12, y: Y + 9, sortY: Y + TS };
          }
          const d = makeDecor(t, tx, ty);
          props.push({ img: d.img, x: X + (t === '}' ? -6 : 0), y: Y + TS - 1 + (t === '{' ? TS : 0) - lift, tree: d.tree, bed: t === '+' && tile(tx - 1, ty) !== '+' });
          // things in a shop have a little line when he looks at it (story.look); the clerk wins ties.
          // (the florist's dog gets his hello in her shop dialog, so he has no F of his own)
          // only one or two things per shop have a line (the spots in LOOK_AT)
          const at = (LOOK_AT[kind] || {})[t];
          if (t !== 'E' && LOOKS[t] && (LOOK_AT[kind] == null || (at && at[0] === tx && at[1] === ty))) {
            spots.things.push({ type: 'look', look: t, i: at ? at[2] : tx + ty, x: X + 8, y: Y + TS + 4, bubbleY: Y + TS - d.img.height - 4, pen: 6, box: blobBox(tx, ty, t) });
          }
        }
        else if (t === 'P') spots.presents.push({ x: X + 8, y: Y + 12 });
        else if (t === 'S') spots.start = { x: X + 8, y: Y + 14 };
        else if (t === 'G') spots.girl = { x: X + 8, y: Y + 14 };
        else if (t === 'D') spots.dog = { x: X + 8, y: Y + 14 };
      }
    }
    // warm lamp glow on the snow
    for (const [lx, ly] of lamps) {
      for (let dy = -12; dy <= 12; dy++) {
        for (let dx = -20; dx <= 20; dx++) {
          if ((dx / 20) ** 2 + (dy / 12) ** 2 < 1 && (dx + dy) % 2 === 0) px(g, lx + dx, ly + 6 + dy, 1, 1, 'rgba(255,236,170,0.45)');
        }
      }
    }
    // at home, nearly everything has a line when he looks at it (story.homeLook, then story.look)
    if (kind === 'home') {
      const HL = STORY.homeLook || {}, done = new Set();
      for (let ty = 0; ty < MH; ty++) for (let tx = 0; tx < MW; tx++) {
        const t = tile(tx, ty);
        if (done.has(tx + ',' + ty) || !HL[t] || !SOLID.has(t) || t === 'G') continue;
        const box = blobBox(tx, ty, t);   // each separate thing gets its own line (every plant, lamp, chair...)
        for (let y = box[1] / TS; y < box[3] / TS; y++) for (let x = box[0] / TS; x < box[2] / TS; x++) done.add(x + ',' + y);
        const tall = t === 'X' ? 2 : t === 'h' ? -24 : 16;   // the tree reaches the ceiling: its F sits on its top branches
        spots.things.push({ type: 'look', look: t, home: true, i: tx + ty, x: (box[0] + box[2]) / 2, y: box[3] + 4, bubbleY: box[1] - tall, pen: t === '^' ? -20 : 1, box, close: t === 'c' ? 8 : t === '^' ? 14 : null });   // the couch is wide: only when you're right by it; the guitar wins over her when you're right at it
      }
    }
    fitBubbles(spots, props);
    if (indoor) paintRoom(g);
    // shop sign on the wall above the counter
    if (indoor && spots.keeper && sign) {
      const w = sign.length * 4 + 5, sx = spots.keeper.x - Math.floor(w / 2);
      px(g, sx, 3, w, 9, INK); px(g, sx + 1, 4, w - 2, 7, theme.sign);
      text(g, sign, sx + 3, 5, '#ffffff');
    }
    return a;
  }
  const INT = window.INTERIORS;
  const areas = { town: buildArea(window.GAME_MAP, false, 'town', 'town') };
  areas.home = buildArea(INT.home, true, 'home', 'home');
  SHOPS.forEach((s, i) => {
    if (doors['shop' + i]) areas['shop' + i] = buildArea(INT[s.kind] || INT.bakery, true, s.kind, 'shop' + i, s.sign);
  });
  for (const k in areas) areas[k].door = doors[k];
  let area;
  function useArea(a) { area = a; MAP = a.map; MW = a.MW; MH = a.MH; ground = a.ground; props = a.props; spots = a.spots; }
  useArea(areas.town);

  // ---------- state ----------
  const PRESENT_COLORS = [['#d93b45', '#f7c948'], ['#4f7fd9', '#ffffff'], ['#3f9d5d', '#d93b45'], ['#f48fb1', '#ffffff'], ['#9b6bd6', '#f7c948']];
  let player, presents, found, dog, given, gachaDone = false, secret = null, secretDone = false, holes = [], cam = { x: 0, y: 0 }, target = null, viewW = 0, viewH = 0;
  // little presents outside + one errand from every shopkeeper
  const api = { on: {}, total: areas.town.spots.presents.length + (areas.town.spots.gacha ? 1 : 0) + (areas.town.spots.stage ? 1 : 0) + Object.values(areas).filter(a => a.spots.keeper).length, found: 0 };
  Object.defineProperty(api, 'indoors', { get: () => area.indoor });
  Object.defineProperty(api, 'tossing', { get: () => !!toss });
  api.praying = false;
  api.pray = on => { api.praying = on; if (on) player.dir = 'up'; };
  api.throwShirt = done => { shirtGone = true; toss = { t: 0, dur: 0.9, done }; };

  // ---------- putting things away at home ----------
  const PUT = { bowl: 'dogfood', kitchen: 'pizza', tv: 'movie', pc: 'deck', table: 'bread', music: 'vinyl', poster: 'poster' };
  const putSortY = (spot, p) => p.y + (spot === 'table' ? 2 * TS + 1 : spot === 'poster' ? -TS : TS);   // the poster hangs on the wall, behind everything
  api.PUT = PUT;
  api.placed = new Set();
  api.inv = [];
  const canPut = spot => !api.placed.has(spot) && api.inv.includes(PUT[spot]);
  api.allPut = () => Object.keys(PUT).every(k => api.placed.has(k) || !api.inv.includes(PUT[k]));
  api.place = spot => api.placed.add(spot);
  // his blue blanket pulled up over his back, so just his head pokes out
  // fast asleep on his cushion: his body tucked under the blue blanket, his head resting on the edge, eyes shut
  let sleepyHead = null;
  function tuckIn(c, x, y) {
    const BODY = ['...KKKKKKKKKKKK.....', '..KLLLLLLLLLLLLKK...', '.KLBBBBBBBBBBBBBBK..', '.KBBBbBBBBBbBBBBBBK.', 'KBBBBBbBBBBBbBBBBBK.', 'KBBbBBBBBBBBBBBBBBBK', 'KWWWWWWWWWWWWWWWWWWK', '.KKKKKKKKKKKKKKKKKK.'];
    const COL = { K: INK, B: '#5b7fd6', b: '#3f5fb0', L: '#8aa6e8', W: '#f4f4f8' };
    if (!sleepyHead) sleepyHead = XM.rowsToCanvas(['....L...L....', '...LL..LL....', '....L...L....', '..KKKKKKKK...', '.KdDDDhhhDK..', 'KddKDDhhhhDK.', 'KddKDDhKKhgNN', 'KddKDDDhhgggK', '.KdKDDDDgKKK.'], XM.PAL.dog);   // his head from his sprite, eyes closed
    const sx = Math.round(x - cam.x) - 13, by = Math.round(y - cam.y) - 1 - BODY.length + 1;
    const paint = (rows, ox, oy) => rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (COL[r[i]]) px(c, ox + i, oy + j, 1, 1, COL[r[i]]); });
    paint(BODY, sx, by);
    c.drawImage(sleepyHead, sx + 13, by - 3);
    paint(['K', 'BK', 'BWK', 'BWK', 'BWK', 'BWK', 'WWK', 'KK'].map(r => r.padEnd(3, '.')), sx + 12, by - 1 + 1);   // the blanket pulled up to his neck
  }

  function sleepyZ(c, x, y, t) {
    for (let k = 0; k < 3; k++) {
      const ph = (t * 0.5 + k / 3) % 1, zx = Math.round(x + 6 + ph * 8 - cam.x), zy = Math.round(y - 22 - ph * 14 - cam.y);
      c.save(); c.globalAlpha = 1 - ph;
      px(c, zx, zy, 4, 1, '#ffffff'); px(c, zx + 2, zy + 1, 1, 1, '#ffffff'); px(c, zx + 1, zy + 2, 1, 1, '#ffffff'); px(c, zx, zy + 3, 4, 1, '#ffffff');
      c.restore();
    }
  }
  function drawPutAway(c, t, spot, p) {
    const X = Math.round(p.x - cam.x), Y = Math.round(p.y - cam.y), flick = Math.floor(t * 6) % 2;
    if (spot === 'bowl') {             // kibble, heaped up
      px(c, X + 4, Y + 7, 8, 2, '#a0602a'); px(c, X + 5, Y + 6, 6, 1, '#c07a3a'); px(c, X + 6, Y + 5, 2, 1, '#8a4a1a'); px(c, X + 9, Y + 6, 1, 1, '#8a4a1a');
      // and his candy cane chew, lying right by the bowls
      const cx = X - 6, cy = Y + 18, cane = [];
      for (let k = 0; k < 9; k++) cane.push([cx + 3 + k, cy, k], [cx + 3 + k, cy + 1, k]);                         // the straight bit
      cane.push([cx + 2, cy, 9], [cx + 1, cy - 1, 10], [cx + 1, cy - 2, 11], [cx + 2, cy - 3, 12], [cx + 3, cy - 3, 13], [cx + 4, cy - 2, 14]);   // the hook
      for (const [x, y] of cane) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px(c, x + dx, y + dy, 1, 1, INK);
      for (const [x, y, k] of cane) px(c, x, y, 1, 1, k % 2 ? '#ffffff' : '#d93b45');
      px(c, cx, cy + 3, 12, 1, 'rgba(0,0,0,0.15)');
    } else if (spot === 'kitchen') {   // the pizza is in the oven: a warm glowing window, and a wisp of steam
      px(c, X + 2, Y + 5, 12, 6, INK); px(c, X + 3, Y + 6, 10, 4, flick ? '#f08a24' : '#f7a948');
      px(c, X + 5, Y + 8, 6, 2, '#f7d48a'); px(c, X + 6, Y + 8, 1, 1, '#d93b45'); px(c, X + 9, Y + 8, 1, 1, '#d93b45'); px(c, X + 8, Y + 9, 1, 1, '#3f9d5d');
      for (let k = 0; k < 2; k++) { const ph = (t * 0.8 + k * 0.5) % 1; c.save(); c.globalAlpha = 0.7 * (1 - ph); px(c, X + 5 + k * 5 + Math.round(Math.sin(t * 3 + k) * 1.5), Y - 12 - Math.round(ph * 10), 1, 3, '#ffffff'); c.restore(); }
    } else if (spot === 'tv') {        // the Grinch, grinning on the screen
      const sx = X + 5, sy = Y - 11 + 2;
      px(c, sx, sy, 22, 13, flick ? '#1d3a2a' : '#1f402e');
      // the Grinch with his Santa hat on properly: white brim over his brow, the floppy tip and pom-pom hanging off to the side
      const GR = ['......KKKKKK..........', '.....KRRRRRRKK........', '.....KRRRRRRRRKK......', '....KRRRRRRRRRRRKK....', '...KWWWWWWWWWWKRRKKK..', '...KWWWWWWWWWWK.KRKWW.', '...KGGGGGGGGGGK...KWWK', '..KGGKKGGGGKKGGK......', '..KGGYKGGGGKYGGK......', '...KGGGGGGGGGGK.......', '...KGGKKKKKGKGK.......', '....KGGGGGGGGK........', '.....KKKKKKKK.........'];
      const GC = { K: '#2b1d2a', R: '#d93b45', W: '#ffffff', G: '#7cbf3a', Y: '#f7e04a' };
      GR.forEach((r, j) => { for (let i = 0; i < 22; i++) if (GC[r[i]]) px(c, sx + i, sy + j, 1, 1, GC[r[i]]); });
      px(c, sx, sy + (Math.floor(t * 10) % 13), 22, 1, 'rgba(255,255,255,0.08)');                              // scanline
    } else if (spot === 'pc') {        // the Orcust deck, next to the keyboard
      px(c, X + 8, Y - 3, 5, 7, INK); px(c, X + 9, Y - 2, 3, 5, '#5a2a8a'); px(c, X + 9, Y - 2, 3, 1, '#f7c948'); px(c, X + 10, Y, 1, 1, '#f7c948');   // standing on the desktop
    } else if (spot === 'table') {     // fresh bread for breakfast
      const bx = X + 9, by = Y + 4;
      px(c, bx, by, 9, 5, INK); px(c, bx + 1, by, 7, 4, '#c98a4a'); px(c, bx + 2, by, 1, 1, '#f5d29a'); px(c, bx + 4, by, 1, 1, '#f5d29a'); px(c, bx + 6, by, 1, 1, '#f5d29a');   // a loaf
      px(c, X + 32, Y + 5, 7, 4, INK); px(c, X + 33, Y + 5, 5, 3, '#a8733f'); px(c, X + 34, Y + 5, 1, 1, '#f5d29a'); px(c, X + 36, Y + 5, 1, 1, '#f5d29a');   // rolls in a basket
    } else if (spot === 'poster') {    // FREEDOM: Braveheart, on the wall over the plant
      if (!posterArt) posterArt = XM.rowsToCanvas(POSTER, POSTER_PAL);
      if (api.praying) {   // a holy glow while he prays
        c.save(); c.globalCompositeOperation = 'lighter';
        const gr = c.createRadialGradient(X + 8, Y - 11, 0, X + 8, Y - 11, 22 + Math.sin(t * 3) * 2);
        gr.addColorStop(0, 'rgba(255,230,140,0.55)'); gr.addColorStop(1, 'rgba(255,230,140,0)');
        c.fillStyle = gr; c.fillRect(X - 16, Y - 35, 48, 48); c.restore();
        for (let k = 0; k < 4; k++) { const a = t * 1.5 + k * Math.PI / 2; px(c, Math.round(X + 8 + Math.cos(a) * 13), Math.round(Y - 11 + Math.sin(a) * 11), 1, 1, '#fff6c8'); }
      }
      px(c, X + 2, Y - 18, 13, 16, 'rgba(0,0,0,0.12)');
      c.drawImage(posterArt, X + 2, Y - 19);
      px(c, X + 7, Y - 20, 2, 1, '#9a9aa6');   // a pin
    } else if (spot === 'music') {     // Ziggy spinning on the record player, the Dir En Grey CD propped beside it
      px(c, X + 2, Y - 1, 10, 4, INK); px(c, X + 3, Y, 8, 2, '#1a1a22'); px(c, X + 6, Y, 2, 2, '#d93b45');
      px(c, X + (flick ? 4 : 9), Y, 1, 1, '#6a6a74');
      px(c, X + 12, Y - 4, 4, 6, INK); px(c, X + 13, Y - 3, 2, 4, '#c8c8d0'); px(c, X + 13, Y - 2, 2, 1, '#d93b45');
      // little music notes drifting up while it plays
      for (let k = 0; k < 3; k++) {
        const ph = (t * 0.45 + k / 3) % 1, nx = X + 4 + k * 4 + Math.round(Math.sin(t * 2.2 + k * 2) * 3), ny = Math.round(Y - 6 - ph * 22);
        c.save(); c.globalAlpha = 1 - ph;
        const col = LIGHT_COLORS[k % LIGHT_COLORS.length];
        px(c, nx, ny + 3, 2, 2, col); px(c, nx + 1, ny - 1, 1, 4, col); px(c, nx + 2, ny - 1, 2, 1, col);
        c.restore();
      }
    }
  }

  api.reset = () => {
    api.placed.clear();
    useArea(areas.town);
    given = new Set();   // shops that already handed him their errand
    secret = null; secretDone = false; holes = []; gachaDone = false; toss = null; shirtGone = false; posterGiven = false; api.praying = false;
    ghost = null; bowieDone = false; api.bowieReady = false; api.eyepatch = false;
    player = { x: spots.start.x, y: spots.start.y, dir: 'down', walkT: 0, moving: false, idleT: 0 };
    presents = spots.presents.map((p, i) => ({ ...p, i, got: false }));
    found = 0;
    api.found = 0;
    // Lenny waits at home until he has 3 presents, then runs out to find him
    dog = { area: 'town', x: spots.dog.x, y: spots.dog.y, mode: 'home', faceLeft: true, moving: false, path: [], repath: 0, trail: [], sniff: null, pets: 0 };
  };

  function blocked(x, y) {
    const l = x - 5, r = x + 4, t = y - 5, b = y - 1;
    return solid(l, t) || solid(r, t) || solid(l, b) || solid(r, b);
  }

  function move(dx, dy, assist) {
    if (!blocked(player.x + dx, player.y + dy)) { player.x += dx; player.y += dy; return; }
    if (!assist) return;
    // slide around corners: nudge sideways if a small shift frees the way
    for (let n = 1; n <= 5; n++) {
      for (const s of [n, -n]) {
        const ox = dy ? s : 0, oy = dx ? s : 0;
        if (!blocked(player.x + ox, player.y + oy) && !blocked(player.x + ox + dx, player.y + oy + dy)) {
          player.x += Math.sign(ox) * Math.min(Math.abs(ox), Math.abs(dx || dy));
          player.y += Math.sign(oy) * Math.min(Math.abs(oy), Math.abs(dx || dy));
          return;
        }
      }
    }
  }

  // nearest thing you can press F on
  // a solid thing's footprint, so you can reach it from any side (not just the front)
  function tileBox(tx, ty) { return [tx * TS, ty * TS, (tx + 1) * TS, (ty + 1) * TS]; }
  function blobBox(tx, ty, t) {   // the whole shelf / stack of tanks this tile is part of
    let x0 = tx, x1 = tx, y0 = ty, y1 = ty;
    const seen = new Set([tx + ',' + ty]), q = [[tx, ty]];
    while (q.length) {
      const [x, y] = q.pop();
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const k = (x + dx) + ',' + (y + dy);
        if (!seen.has(k) && tile(x + dx, y + dy) === t) { seen.add(k); q.push([x + dx, y + dy]); }
      }
    }
    return [x0 * TS, y0 * TS, (x1 + 1) * TS, (y1 + 1) * TS];
  }
  function findTarget() {
    const list = [];
    if (area.key === 'town') for (const p of presents) if (!p.got) list.push({ type: 'present', ref: p, x: p.x, y: p.y + 2, bubbleY: p.y - 16 });
    // she's always up for a chat (the gift exchange waits until everything's put away)
    if (spots.girl) list.push({ type: 'girl', pen: -16, x: spots.girl.x, y: spots.girl.y, bubbleY: spots.girl.y - frameOf('girl', 0, false).height - 3 });
    // while he trots behind you, petting him comes last, and never while he's smelling a present
    const dogBox = [dog.x - 11, dog.y - 12, dog.x + 11, dog.y + 2];   // his whole body, so you can pet him from any side
    if (dog.area !== area.key) { /* not here */ }
    else if (dog.mode === 'home') list.push({ type: 'dog', x: dog.x, y: dog.y, bubbleY: dog.y - 26, box: dogBox, close: 5 });
    else if (dog.mode === 'follow' && !dog.sniff) list.push({ type: 'dog', x: dog.x, y: dog.y, bubbleY: dog.y - 26, box: dogBox, close: 5, last: true });   // only if nothing else is in reach
    for (const s of spots.things) if (s.type === 'pray' ? api.placed.has('poster') : s.type !== 'putaway' || canPut(s.spot)) list.push(s);
    if (dog.area === area.key && dog.mode === 'asleep') list.push({ type: 'dogSleep', x: dog.x, y: dog.y, bubbleY: dog.y - 22, box: dogBox, pen: 6 });
    let best = null, bestD = REACH, lastPick = null;
    for (const it of list) {
      let d;
      if (it.box) {
        const [x0, y0, x1, y1] = it.box;
        const dx = Math.max(x0 - player.x, 0, player.x - x1), dy = Math.max(y0 - player.y, 0, player.y - y1);
        if (it.close != null && Math.hypot(dx, dy) > it.close) continue;   // Lenny: only when you're right next to him
        d = 4 + Math.hypot(dx, dy) * 1.2 + (it.pen || 0);
      } else d = Math.hypot(it.x - player.x, (it.y - player.y) * 1.2) + (it.pen || 0);
      if (d < bestD && !it.last) { best = it; bestD = d; }
      else if (d < REACH && it.last && !best) lastPick = it;
    }
    return best || lastPick;
  }

  api.update = (dt, input, paused) => {
    if (toss) { toss.t += dt; if (toss.t >= toss.dur) { const done = toss.done; toss = null; done(); } }
    player.moving = false;
    if (ghost) {
      if (ghost.state === 'in') ghost.a = Math.min(1, ghost.a + dt * 1.5);
      else { ghost.a -= dt * 0.8; ghost.rise += dt * 18; if (ghost.a <= 0) ghost = null; }
    }
    const lennyComing = dog.mode === 'run' && dog.area === area.key;   // Lenny's running over: Andy stops and waits for him
    if (lennyComing && !secret) {
      const dx = dog.x - player.x, dy = dog.y - player.y;
      player.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    }
    if (secret) updateSecret(dt);
    else if (!paused && !lennyComing) {
      let vx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      let vy = (input.down ? 1 : 0) - (input.up ? 1 : 0);
      if (vx || vy) {
        const len = Math.hypot(vx, vy);
        const step = (SPEED * dt) / len;
        // corner-sliding only helps when walking straight; on diagonals it fights the other axis
        const straight = !(vx && vy);
        move(vx * step, 0, straight);
        move(0, vy * step, straight);
        if (vx && !vy) player.dir = vx > 0 ? 'right' : 'left';
        else if (vy && !vx) player.dir = vy > 0 ? 'down' : 'up';
        else if (!((vx > 0 && player.dir === 'right') || (vx < 0 && player.dir === 'left') || (vy > 0 && player.dir === 'down') || (vy < 0 && player.dir === 'up'))) {
          player.dir = vx > 0 ? 'right' : 'left';
        }
        player.moving = true;
        player.walkT += dt;
      }
    }
    if (!player.moving) player.walkT = 0;
    // stepping onto the door mat takes you back outside
    if (area.indoor && !paused && !secret && !player.leaving && tile(Math.floor(player.x / TS), Math.floor((player.y - 2) / TS)) === '=') {
      player.leaving = true;
      if (api.on.leave) api.on.leave();
    }
    if (!secret) updateDog(dt, paused);
    target = paused || secret ? null : findTarget();

    // camera follows the boy
    const mapW = MW * TS, mapH = MH * TS;
    // round once so the boy and the world move in the same whole-pixel steps (no jitter)
    const rx = Math.round(player.x), ry = Math.round(player.y);
    cam.x = mapW <= viewW ? -Math.floor((viewW - mapW) / 2) : Math.max(0, Math.min(mapW - viewW, rx - Math.floor(viewW / 2)));
    cam.y = mapH <= viewH ? -Math.floor((viewH - mapH) / 2) : Math.max(0, Math.min(mapH - viewH, ry - 12 - Math.floor(viewH / 2)));
  };

  // ---------- Lenny ----------
  const dogTile = (x, y) => [Math.floor(x / TS), Math.floor((y - 3) / TS)];
  // shortest way along open tiles (so he runs down the paths, not through trees)
  function findPath(from, to) {
    const key = (x, y) => y * MW + x, prev = new Map([[key(...from), null]]), q = [from];
    let close = from, closeD = Infinity;   // if he can't reach the exact tile, get as close as possible
    while (q.length) {
      const [x, y] = q.shift();
      const d = Math.abs(x - to[0]) + Math.abs(y - to[1]);
      if (d < closeD) { closeD = d; close = [x, y]; }
      if (!d) break;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy, k = key(nx, ny);
        if (prev.has(k) || SOLID.has(tile(nx, ny))) continue;
        prev.set(k, [x, y]); q.push([nx, ny]);
      }
    }
    const path = [];
    for (let c = close; c; c = prev.get(key(...c))) path.unshift({ x: c[0] * TS + 8, y: c[1] * TS + 13 });
    return path.slice(1);
  }
  function stepDog(tx, ty, dist) {
    const d = Math.hypot(tx - dog.x, ty - dog.y);
    if (Math.abs(tx - dog.x) > 0.5) dog.faceLeft = tx < dog.x;
    if (d <= dist) { dog.x = tx; dog.y = ty; return dist - d; }
    dog.x += (tx - dog.x) / d * dist; dog.y += (ty - dog.y) / d * dist;
    return 0;
  }
  function updateDog(dt, paused) {
    dog.moving = false;
    if (dog.heartT > 0 && !paused) dog.heartT -= dt;
    if (dog.area !== area.key) { dog.sniff = null; return; }   // he's waiting outside
    if (dog.mode === 'toBed' && spots.bed) {
      if (!dog.path.length && !dog.onBed) { dog.path = findPath(dogTile(dog.x, dog.y), dogTile(spots.bed.x, spots.bed.y + TS)); dog.onBed = true; dog.path.push({ x: spots.bed.x, y: spots.bed.y }); }
      let left = DOG_SPEED_HOME * dt;
      while (left > 0 && dog.path.length) { left = stepDog(dog.path[0].x, dog.path[0].y, left); if (left > 0) dog.path.shift(); }
      dog.moving = dog.path.length > 0;
      if (!dog.path.length) { dog.mode = 'asleep'; dog.faceLeft = false; }
      return;
    }
    if (dog.mode === 'asleep') return;
    const toBoy = Math.hypot(player.x - dog.x, player.y - dog.y);
    if (dog.mode === 'home') {
      // once he's picked up the dog food (Lenny smells it as soon as he steps outside)
      const petShop = SHOPS.findIndex(s => s.kind === 'pets');
      const ready = petShop >= 0 ? given.has('shop' + petShop) : found >= 3;
      if (!paused && ready) {
        // he pops up a little way down the street and comes running
        const [bx, by] = dogTile(player.x, player.y);
        for (const [dx, dy] of [[7, 0], [-7, 0], [6, 0], [-6, 0], [5, 1], [-5, 1], [0, 4], [0, -4], [4, 0], [-4, 0], [3, 2], [-3, 2]]) {
          const x = bx + dx, y = by + dy;
          if (SOLID.has(tile(x, y)) || !findPath([x, y], [bx, by]).length) continue;
          Object.assign(dog, { x: x * TS + 8, y: y * TS + 14, path: [], repath: 0, faceLeft: dx > 0 });
          break;
        }
        dog.mode = 'run';
        sfx.bark();
        if (api.on.dogRun) api.on.dogRun();
      }
      return;
    }
    if (dog.mode === 'run') {
      dog.runT = (dog.runT || 0) + dt;
      if (dog.runT > 6 && !paused) { dog.x = player.x + 14; dog.y = player.y; dog.path = []; }   // safety: never leave Andy frozen
      dog.repath -= dt;
      if (dog.repath <= 0 || !dog.path.length) {
        dog.path = findPath(dogTile(dog.x, dog.y), dogTile(player.x, player.y));
        dog.repath = 0.4;
      }
      let left = DOG_RUN * dt;
      while (left > 0 && dog.path.length) {
        left = stepDog(dog.path[0].x, dog.path[0].y, left);
        if (left > 0) dog.path.shift();
      }
      dog.moving = true;
      if (toBoy < 32 && !paused) {
        dog.mode = 'follow';
        dog.trail = [];
        dog.heartT = 2.5;   // a little heart pops up over his head
        sfx.bark();
        if (api.on.dogMeet) api.on.dogMeet();
      }
      return;
    }
    // follow: trot along the exact steps he walked, a little behind him
    const last = dog.trail[dog.trail.length - 1] || dog;
    if (Math.hypot(player.x - last.x, player.y - last.y) >= 2) dog.trail.push({ x: player.x, y: player.y });
    let len = 0, prev = dog;
    for (const p of dog.trail) { len += Math.hypot(p.x - prev.x, p.y - prev.y); prev = p; }
    let left = Math.min(len - DOG_GAP, SPEED * dt * (len > 50 ? 1.7 : 1.05));
    if (left > 0.01) {
      dog.moving = true;
      while (left > 0 && dog.trail.length > 1) {
        left = stepDog(dog.trail[0].x, dog.trail[0].y, left);
        if (left > 0) dog.trail.shift();
      }
    }
    // sniff out presents he hasn't picked up yet
    dog.sniff = null;
    let best = SNIFF;
    for (const p of area.key === 'town' ? presents : []) {
      if (p.got) continue;
      const d = Math.hypot(p.x - dog.x, p.y - dog.y);
      if (d < best && !(target && target.ref === p)) { best = d; dog.sniff = p; }
    }
    if (dog.sniff && !dog.sniff.sniffed && !paused) { dog.sniff.sniffed = true; sfx.bark(); }
  }

  // ---------- Lenny's secret ----------
  // a snowy spot a few steps away that both of them can reach
  const STASH = (() => {
    const map = areas.town.map;
    for (let y = 0; y < map.length; y++) { const x = map[y].indexOf('$'); if (x >= 0) return [x, y]; }
    return null;
  })();
  function findDigSpot() {
    if (STASH) return STASH;   // the $ on the town map
    const key = (x, y) => y * MW + x, start = dogTile(dog.x, dog.y);
    const dist = new Map([[key(...start), 0]]), q = [start];
    const open = (x, y) => !SOLID.has(tile(x, y));
    while (q.length) {
      const [x, y] = q.shift(), d = dist.get(key(x, y));
      if (d >= 5 && tile(x, y) === '.' && open(x - 1, y) && open(x - 2, y) && open(x, y + 1)) return [x, y];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy, k = key(nx, ny);
        if (dist.has(k) || !open(nx, ny)) continue;
        dist.set(k, d + 1); q.push([nx, ny]);
      }
    }
    return null;
  }
  // move `who` along a list of points, keeping `gap` pixels behind the end of it
  function followPoints(who, pts, gap, max) {
    let len = 0, prev = who;
    for (const p of pts) { len += Math.hypot(p.x - prev.x, p.y - prev.y); prev = p; }
    let left = Math.min(len - gap, max);
    const sx = who.x, sy = who.y;
    while (left > 0.01 && pts.length) {
      const p = pts[0], d = Math.hypot(p.x - who.x, p.y - who.y);
      if (d <= left) { who.x = p.x; who.y = p.y; left -= d; pts.shift(); }
      else { who.x += (p.x - who.x) / d * left; who.y += (p.y - who.y) / d * left; left = 0; }
    }
    return [who.x - sx, who.y - sy];
  }
  api.startSecret = () => {
    const spot = findDigSpot();
    if (!spot) { secretDone = true; return; }
    secret = { phase: 'run', t: 0, path: findPath(dogTile(dog.x, dog.y), spot), trail: [{ x: player.x, y: player.y }] };
  };
  function updateSecret(dt) {
    const s = secret;
    s.t += dt;
    if (s.phase === 'run') {
      let left = SPEED * 1.05 * dt;
      while (left > 0 && s.path.length) {
        left = stepDog(s.path[0].x, s.path[0].y, left);
        if (left > 0) s.path.shift();
      }
      dog.moving = true;
      if (!s.path.length) {
        s.phase = 'dig'; s.t = 0; dog.faceLeft = false;
        // he stops beside Lenny to watch: on his left if he can stand there, otherwise below, above or on the far side
        const spots = [[-20, 1], [2, 18], [2, -16], [34, 1]].map(([dx, dy]) => ({ x: dog.x + dx, y: dog.y + dy }));
        s.trail = [spots.find(p => !blocked(p.x, p.y)) || { x: player.x, y: player.y }];
      }
    } else if (s.phase === 'dig') {
      dog.moving = false;
      if (s.t > 2.2) {
        s.phase = 'found';
        holes.push({ x: dog.x + 9, y: dog.y });
        sfx.pickup();
        if (api.on.secretFound) api.on.secretFound();
      }
    }
    // he follows Lenny automatically, then stops beside him to watch
    if (s.phase === 'run') s.trail.push({ x: dog.x, y: dog.y });
    const [mx, my] = followPoints(player, s.trail, s.phase === 'run' ? 18 : 0, SPEED * 1.15 * dt);
    if (Math.abs(mx) + Math.abs(my) > 0.05) {
      player.moving = true;
      player.walkT += dt;
      player.dir = Math.abs(mx) > Math.abs(my) ? (mx > 0 ? 'right' : 'left') : (my > 0 ? 'down' : 'up');
    } else if (s.phase !== 'run') {
      player.dir = dog.x > player.x + 4 ? 'right' : dog.x < player.x - 4 ? 'left' : 'down';
    }
  }
  api.endSecret = () => {
    secret = null;
    secretDone = true;
    dog.trail = [];
    dog.pets = 0; dog.petsAll = 0;
  };

  // returns what happened so main.js can show the right dialog
  // the dog food comes first: other doors and the gacha wait until he's been to the pet shop
  const needPets = to => {
    const p = SHOPS.findIndex(s => s.kind === 'pets');
    return p >= 0 && !given.has('shop' + p) && to !== 'shop' + p;
  };
  api.interact = () => {
    if (!target) return null;
    if ((target.type === 'door' && needPets(target.to)) || (target.type === 'gacha' && !gachaDone && needPets('gacha'))) {
      sfx.bump();
      return { type: 'needPets' };
    }
    if (target.type === 'present') {
      target.ref.got = true;
      found++;
      api.found = found;
      sfx.pickup();
      return { type: 'present', n: found, k: presents.filter(p => p.got).length };
    }
    if (target.type === 'gacha') {
      if (gachaDone) return { type: 'gachaAgain' };
      gachaDone = true;
      found++;
      api.found = found;
      return { type: 'gacha', n: found };
    }
    if (target.type === 'dog') {
      sfx.bark();
      if (dog.mode !== 'follow') return { type: 'dog' };
      // SECRET: pet him 5 times and he leads you to something
      // (only pets outside count toward it, so he never runs you out of a shop)
      dog.petsAll = (dog.petsAll || 0) + 1;
      if (area.key === 'town') {
        dog.pets++;
        if (dog.pets >= 5 && !secretDone && findDigSpot()) return { type: 'dogSecret' };
      }
      return { type: 'dogFollow', n: dog.petsAll };
    }
    if (target.type === 'door') {
      if (target.to === 'home' && found < api.total) return { type: 'doorLocked' };
      return { type: 'enter', to: target.to };
    }
    if (target.type === 'keeper') {
      const first = !given.has(area.key);
      if (first) { given.add(area.key); found++; api.found = found; sfx.pickup(); }
      return { type: 'shop', place: area.key, first, n: found };
    }
    if (target.type === 'stage' && !posterGiven) {   // the first time: Oli throws his shirt into the crowd
      posterGiven = true; found++; api.found = found;
      return { type: 'stage', first: true, n: found };
    }
    if (target.type === 'girl') return { type: found >= api.total && api.allPut() ? 'home' : 'notYet' };
    return { type: target.type, i: target.i, look: target.look, kind: target.kind, spot: target.spot, home: target.home };
  };

  // ---------- drawing ----------
  function drawPresent(c, p, t) {
    const [col, rib] = PRESENT_COLORS[p.i % PRESENT_COLORS.length];
    const bob = Math.round(Math.sin(t * 3 + p.i) * 1.2);
    const x = Math.round(p.x - cam.x) - 5, y = Math.round(p.y - cam.y) - 9 + bob;
    px(c, x + 1, Math.round(p.y - cam.y) + 1, 8, 2, '#cfd9ec');
    px(c, x, y, 10, 9, INK);
    px(c, x + 1, y + 1, 8, 7, col);
    px(c, x + 1, y + 1, 8, 2, rib); px(c, x + 4, y + 1, 2, 7, rib);
    px(c, x + 2, y - 2, 2, 2, rib); px(c, x + 6, y - 2, 2, 2, rib);
    if (Math.floor(t * 2 + p.i) % 3 === 0) {
      const sx = x + 10, sy = y - 3;
      px(c, sx, sy - 1, 1, 3, '#ffffff'); px(c, sx - 1, sy, 3, 1, '#ffffff');
    }
  }

  function drawBoy(c, t) {
    const ART_ = api.eyepatch ? BOY_PATCH : BOY;
    const set = ART_[player.dir];
    let img = set[0];
    if (player.moving) {
      const seq = set.length === 3 ? [1, 0, 2, 0] : [1, 0];
      img = set[seq[Math.floor(player.walkT * 8) % seq.length]];
    } else if (player.dir === 'down' && t % 3.3 < 0.15) {
      img = ART_.blink;
    }
    const x = Math.round(player.x - cam.x), y = Math.round(player.y - cam.y);
    px(c, x - 5, y - 2, 10, 2, '#cfd9ec');
    if (api.praying) {   // on his knees before the poster: legs tucked under, the soles of his shoes showing
      const up = ART_.up[0], cut = 6;
      c.drawImage(up, 0, 0, up.width, up.height - cut, x - 8, y - up.height + cut - 1, up.width, up.height - cut);
      px(c, x - 5, y - 3, 4, 2, INK); px(c, x + 1, y - 3, 4, 2, INK); px(c, x - 4, y - 3, 2, 1, '#5a4a4a'); px(c, x + 2, y - 3, 2, 1, '#5a4a4a');
      return;
    }
    c.drawImage(img, x - 8, y - img.height);
  }

  function drawNpc(c, id, spot, t, flip, excited) {
    const img = frameOf(id, t, flip);
    const x = Math.round(spot.x - cam.x), y = Math.round(spot.y - cam.y);
    const lift = excited ? (Math.floor(t * 6) % 2 ? -2 : 0) : bobOf(id, t);
    px(c, x - 6, y - 2, 12, 2, '#cfd9ec');
    c.drawImage(img, x - Math.floor(img.width / 2), y - img.height + lift);
  }

  function bubble(c, x, y, t, kind) {
    const bx = Math.round(x - cam.x) - 5, by = Math.round(y - cam.y) - 11 + (Math.floor(t * 3) % 2 ? -1 : 0);
    px(c, bx, by, 11, 10, INK);
    px(c, bx + 1, by + 1, 9, 8, '#ffffff');
    px(c, bx + 4, by + 10, 3, 1, INK); px(c, bx + 5, by + 11, 1, 1, INK);
    px(c, bx + 4, by + 9, 3, 1, '#ffffff');
    if (kind === 'F') text(c, 'F', bx + 4, by + 2, '#d93b45');
    else if (kind === '!') { px(c, bx + 5, by + 2, 1, 4, '#d93b45'); px(c, bx + 5, by + 7, 1, 1, '#d93b45'); }
    else heart(c, bx + 3, by + 2);
  }

  function drawKeeper(c, k, t) {
    const f = keeperFrames(k.look), img = (t + k.x * 0.01) % 3.6 < 0.15 ? f.blink : f.open;
    const x = Math.round(k.x - cam.x), y = Math.round(k.y - cam.y) + (Math.floor(t * 2 + 0.3) % 2 ? -1 : 0);
    c.drawImage(img, x - Math.floor(img.width / 2), y - img.height);
    if (k.look === 'nerd') {
      // wavy green stink lines... and one very loyal fly
      const top = y - img.height;
      for (let s = 0; s < 3; s++) {
        const sx = x - 7 + s * 7, rise = (t * 5 + s * 1.7) % 6;
        for (let j = 0; j < 5; j++) px(c, sx + Math.round(Math.sin(t * 4 + j * 0.9 + s) * 1.4), Math.round(top - 1 - j - rise), 1, 1, j < 3 ? '#8fbf3a' : '#b7d97a');
      }
      px(c, x + Math.round(Math.cos(t * 5) * 11), top + 6 + Math.round(Math.sin(t * 8) * 4), 1, 1, INK);
    }
  }

  api.resize = (w, h) => { viewW = w; viewH = h; };
  // he walks in a front door; if Lenny is following, he trots in right beside him
  api.enter = key => {
    const follow = dog.mode === 'follow' && dog.area === area.key;
    useArea(areas[key]);
    Object.assign(player, { x: spots.start.x, y: spots.start.y, dir: 'up', moving: false, leaving: false });
    if (key === 'home' && dog.mode !== 'asleep' && spots.bed) Object.assign(dog, { area: key, mode: 'toBed', onBed: false, path: [], x: player.x + 24, y: player.y, trail: [], sniff: null, faceLeft: true });
    else if (follow) Object.assign(dog, { area: key, x: player.x + 24, y: player.y, trail: [], sniff: null, faceLeft: true });
  };
  // back out the front door
  // Bowie's ghost: shows up outside the music store once he has the records
  let ghost = null, bowieDone = false;
  function drawGhost(c, t) {
    const x = Math.round(ghost.x - cam.x), y = Math.round(ghost.y - cam.y) - 6 + Math.round(Math.sin(t * 2.2) * 2) - ghost.rise;
    c.save();
    c.globalAlpha = ghost.a * 0.35;
    c.fillStyle = '#cfe2ff';
    c.beginPath(); c.ellipse(x, y - 15, 15, 19, 0, 0, Math.PI * 2); c.fill();
    c.globalAlpha = ghost.a * (0.72 + Math.sin(t * 7) * 0.08);
    c.drawImage(BOWIE, x - 10, y - BOWIE.height);
    c.globalAlpha = ghost.a;
    for (let i = 0; i < 5; i++) {   // glitter drifting off him
      const k = (t * 0.7 + i / 5) % 1, sx = x - 12 + ((i * 37) % 24), sy = y - 4 - k * 34;
      px(c, sx, sy, 1, 1, i % 2 ? '#ffffff' : '#ffd6f0');
    }
    c.restore();
  }
  api.ghostAway = () => { if (ghost) ghost.state = 'out'; };

  api.leave = () => {
    const from = area.key, follow = dog.mode === 'follow' && dog.area === from;
    const music = SHOPS.findIndex(s => s.kind === 'music');
    useArea(areas.town);
    const d = areas[from].door;
    Object.assign(player, { x: d.x, y: d.y + 4, dir: 'down', moving: false, leaving: false });
    if (follow) Object.assign(dog, { area: 'town', x: player.x + 24, y: player.y - 2, trail: [], sniff: null, faceLeft: true });
    if (music >= 0 && from === 'shop' + music && given.has(from) && !bowieDone) {
      bowieDone = true;
      api.bowieReady = true;
      ghost = { x: player.x - 26, y: player.y + 14, a: 0, rise: 0, state: 'in' };
    }
  };
  api.draw = (c, t) => {
    c.fillStyle = area.indoor ? '#24161c' : SNOW;
    c.fillRect(0, 0, viewW, viewH);
    c.drawImage(ground, -cam.x, -cam.y);
    if (spots.fire) drawFire(c, spots.fire, t);

    const items = [];
    const inView = (x0, x1, y0, y1) => x1 >= cam.x && x0 <= cam.x + viewW && y1 >= cam.y && y0 <= cam.y + viewH;
    for (const p of props) {
      if (!inView(p.x, p.x + p.img.width, p.y - p.img.height, p.y)) continue;
      items.push({
        y: p.y,
        draw: () => {
          const dx = p.x - cam.x, dy = p.y - p.img.height - cam.y;
          c.drawImage(p.img, dx, dy);
          if (p.tree) drawTreeLights(c, p.tree, dx, dy, t);
        },
      });
    }
    if (area.key === 'town') for (const h of holes) {
      const hx = Math.round(h.x - cam.x), hy = Math.round(h.y - cam.y);
      px(c, hx - 5, hy - 3, 10, 4, '#9fb0cc'); px(c, hx - 4, hy - 2, 8, 2, '#7f93ba');
      px(c, hx - 7, hy - 4, 2, 1, '#ffffff'); px(c, hx + 5, hy - 4, 2, 1, '#ffffff');
      // the big mound of treats he dug up
      const bones = [[-9, -1, '#e8b878'], [-3, -1, '#c98a4a'], [3, -1, '#f5d29a'], [-6, -4, '#f2a7b3'], [0, -4, '#e8b878'], [-3, -7, '#f5d29a'], [6, -3, '#c98a4a']];
      for (const [bx, by, col] of bones) {
        const x = hx + bx, y = hy + by - 3;
        px(c, x - 1, y - 1, 8, 4, '#2b1d2a');
        px(c, x, y, 6, 2, col); px(c, x - 1, y - 1, 2, 1, col); px(c, x - 1, y + 2, 2, 1, col); px(c, x + 5, y - 1, 2, 1, col); px(c, x + 5, y + 2, 2, 1, col);
      }
    }
    if (area.key === 'town') for (const p of presents) if (!p.got) items.push({ y: p.y, draw: () => drawPresent(c, p, t) });
    if (spots.keeper) items.push({ y: spots.keeper.sortY, draw: () => drawKeeper(c, spots.keeper, t) });
    for (const n of spots.npcs) items.push({ y: n.y, draw: () => drawKeeper(c, n, t) });
    if (spots.stage) items.push({ y: spots.stage.y + 0.5, draw: () => drawBand(c, t) });
    if (spots.practice) items.push({ y: spots.practice.y, draw: () => drawPractice(c, t) });
    if (spots.teacher) items.push({ y: spots.teacher.y, draw: () => drawTeacher(c, t) });
    for (const f of spots.fans || []) items.push({ y: f.y, draw: () => drawFan(c, f, t) });
    if (ghost && area.key === 'town') items.push({ y: ghost.y, draw: () => drawGhost(c, t) });
    if (spots.girl) items.push({ y: spots.girl.y, draw: () => drawNpc(c, 'girl', spots.girl, t, false, false) });
    const hop = dog.moving || (dog.mode !== 'home' && dog.sniff) || (dog.mode === 'home' && Math.hypot(player.x - dog.x, player.y - dog.y) < 70);
    if (dog.area === area.key && dog.mode === 'asleep' && spots.bed) items.push({ y: spots.bed.sortY, draw: () => {
      // curled up in his bed, paws tucked into the cushion, with little z's
      tuckIn(c, spots.bed.x + 4, spots.bed.y + 2);   // centered on the cushion
      sleepyZ(c, dog.x, dog.y, t);
    } });
    else if (dog.area === area.key) items.push({ y: dog.y, draw: () => drawNpc(c, 'dog', dog, t, dog.faceLeft, hop) });
    if (spots.put) for (const [spot, p] of Object.entries(spots.put)) if (api.placed.has(spot)) items.push({ y: putSortY(spot, p), draw: () => drawPutAway(c, t, spot, p) });
    items.push({ y: player.y, draw: () => drawBoy(c, t) });
    items.sort((a, b) => a.y - b.y).forEach(it => it.draw());

    // snow flying while Lenny digs
    if (secret && secret.phase === 'dig') {
      for (let i = 0; i < 7; i++) {
        const ph = (secret.t * 2.5 + i / 7) % 1;
        const sx = Math.round(dog.x + 8 - cam.x + ph * 12 + (i % 3)), sy = Math.round(dog.y - 4 - cam.y - Math.sin(ph * Math.PI) * 12);
        px(c, sx, sy, i % 2 ? 2 : 1, i % 2 ? 2 : 1, '#ffffff');
      }
    }
    if (toss && area.key === 'town') drawToss(c);
    // bubbles on top
    if (secret && secret.phase === 'run' && secret.t < 1.6) bubble(c, dog.x, dog.y - 24, t, '!');
    if (target) bubble(c, target.x, target.bubbleY, t, 'F');
    for (const s of spots.things) if (s.type === 'putaway' && canPut(s.spot) && target !== s) bubble(c, s.x, s.bubbleY, t, '!');
    if (dog.heartT > 0 && dog.area === area.key) bubble(c, dog.x, dog.y - 24, t, 'heart');
    else if (dog.sniff && !(target && target.type === 'dog')) bubble(c, dog.x, dog.y - 24, t, '!');
    // shopkeepers with an errand waiting for him
    if (spots.keeper && !given.has(area.key) && !(target && target.type === 'keeper')) bubble(c, spots.keeper.x, spots.keeper.bubbleY ?? spots.keeper.y - 25, t, '!');
    if (spots.gacha && !gachaDone && !(target && target.type === 'gacha')) bubble(c, spots.gacha.x, spots.gacha.bubbleY + 4, t, '!');
    if (spots.girl && found >= api.total && api.allPut() && !(target && target.type === 'girl')) bubble(c, spots.girl.x, spots.girl.y - frameOf('girl', 0, false).height - 3, t, '!');
  };

  // Christine from behind: her long hair down her back, under the Santa hat
  const GIRL_BACK = (() => {
    const r = XM.SPR.girl.rows.slice();
    for (let y = 6; y <= 13; y++) r[y] = '.KAAAAAAAAAAAAK.';
    r[14] = '.KKAAAAAAAAAAKK.';
    return XM.rowsToCanvas(r, XM.PAL.girl);
  })();
  // ---------- the cozy ending: by the fire, waiting for midnight ----------
  // fw = seconds since midnight (or -1 before it)
  api.drawCozy = (c, t, fw, band, onCouch) => {
    const a = areas.home;
    if (band === 'bottom') band = Math.max(6, viewH - a.ground.height);   // tall screens: room sits at the bottom
    const CX = a.MW * TS / 2, OX = CX - 128;   // the room is centered on the fireplace
    cam.x = Math.round(CX - viewW / 2);
    cam.y = -band;
    c.fillStyle = '#24161c';
    c.fillRect(0, 0, viewW, viewH);
    c.drawImage(a.ground, -cam.x, -cam.y);
    if (fw >= 0) for (const [wi, w] of (a.spots.windows || []).entries()) drawFireworks(c, w, fw, wi);
    drawFire(c, a.spots.fire, t);
    const items = a.props.map(p => ({
      y: p.y,
      draw: () => {
        const dx = p.x - cam.x, dy = p.y - p.img.height - cam.y;
        c.drawImage(p.img, dx, dy);
        if (p.tree) drawTreeLights(c, p.tree, dx, dy, t);
      },
    }));
    // everything he put away stays where he put it
    for (const [spot, p] of Object.entries(a.spots.put || {})) if (api.placed.has(spot)) items.push({ y: putSortY(spot, p), draw: () => drawPutAway(c, t, spot, p) });
    // at midnight they turn to each other, step in and kiss
    const turned = fw >= 0.6, step = fw < 0 ? 0 : Math.max(0, Math.min(1, (fw - 0.6) / 0.8)), kissing = step >= 1;
    // the ending: the two of them on the couch and Lenny curled up in his bed; the presents: standing by the fire
    const couchP = onCouch && a.props.find(p => p.img === ART.couch), bedP = onCouch && a.props.find(p => p.bed);
    // (on the couch they face the TV, so we see the backs of their heads over the back of the couch)
    const sitCX = couchP ? couchP.x + 24 : 128 + OX, feetY = couchP ? couchP.y - 14 : 62, gap = couchP ? 17 : 19, move = couchP ? 3 : 4;
    const boy = { x: sitCX - Math.floor(gap / 2) + Math.round(step * move), y: feetY }, girl = { x: sitCX + Math.ceil(gap / 2) - Math.round(step * move), y: feetY };
    const pup = bedP ? { x: bedP.x + 12, y: bedP.y - 6 } : { x: 128 + OX, y: 76 };
    // sitting: only the part above the cushion shows, with little legs hanging over the front
    // (their legs are their own front-facing feet, tucked right under them, even while they turn to kiss)
    const seated = draw => draw();
    const sortY = couchP ? couchP.y - 1 : null;   // drawn before the couch, which covers them from the shoulders down
    items.push({ y: sortY || boy.y, draw: () => seated(() => {
      const A = api.eyepatch ? BOY_PATCH : BOY;
      const img = turned ? (kissing && !api.eyepatch ? KISS.boyShut : A.right[0]) : couchP ? A.up[0] : (t % 3.3 < 0.15 ? A.blink : A.down[0]);
      const x = Math.round(boy.x - cam.x), y = Math.round(boy.y - cam.y);
      if (!couchP) px(c, x - 5, y - 2, 10, 2, 'rgba(0,0,0,0.15)');
      c.drawImage(img, x - 8, y - img.height);
    }, boy.x, (api.eyepatch ? BOY_PATCH : BOY).down[0]) });
    items.push({ y: sortY || girl.y, draw: () => seated(() => {
      if (!turned && couchP) { const x = Math.round(girl.x - cam.x), y = Math.round(girl.y - cam.y); return c.drawImage(GIRL_BACK, x - 8, y - GIRL_BACK.height); }
      if (!turned) return drawNpc(c, 'girl', girl, t, false, false);
      const img = kissing ? KISS.girlShut : KISS.girl;
      const x = Math.round(girl.x - cam.x), y = Math.round(girl.y - cam.y);
      if (!couchP) px(c, x - 6, y - 2, 12, 2, '#cfd9ec');
      c.drawImage(img, x - 8, y - img.height);
    }, girl.x, frameOf('girl', 0, false)) });
    items.push({ y: bedP ? bedP.y + 1 : pup.y, draw: () => {
      if (!bedP) return drawNpc(c, 'dog', pup, t, false, fw >= 0 && fw < 3);
      // snuggled into the cushion, so his paws are hidden
      // he sleeps right through the fireworks
      tuckIn(c, bedP.x + 16, bedP.y - 4);   // centered on the cushion
      sleepyZ(c, pup.x, pup.y, t);
    } });
    items.sort((p, q) => p.y - q.y).forEach(it => it.draw());
    if (onCouch) dimRoom(c, a, t);
    // a big heart pops between them while they kiss
    if (kissing) {
      const hx = Math.round(sitCX + 0.5 - cam.x), hy = Math.round(feetY - 32 - cam.y) + (Math.floor(t * 2) % 2 ? -1 : 0);
      for (const [x, y, w] of [[-4, 0, 3], [1, 0, 3], [-5, 1, 11], [-5, 2, 11], [-4, 3, 9], [-3, 4, 7], [-2, 5, 5], [-1, 6, 3], [0, 7, 1]]) px(c, hx + x, hy + y, w, 1, '#ff4f7a');
      px(c, hx - 3, hy + 1, 2, 1, '#ffd0dc');
    }
    // hearts float up after midnight
    if (fw >= 0) {
      for (let k = 0; k < 4; k++) {
        const ph = (fw * 0.35 + k / 4) % 1;
        const hx = Math.round(sitCX + Math.sin(k * 2.3 + fw) * 12 - cam.x), hy = Math.round(feetY - 26 - ph * 40 - cam.y);
        heart(c, hx - 3, hy, k % 2 ? '#ff5a7a' : '#ff8fb1');
      }
    }
  };
  // the ending: the house lights are off, so the tree, the fire, the TV, the string lights and the windows glow
  let darkC = null;
  function dimRoom(c, a, t) {
    if (!darkC || darkC.width !== viewW || darkC.height !== viewH) darkC = mk(viewW, viewH);
    const g = darkC.getContext('2d');
    g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, viewW, viewH);
    g.fillStyle = 'rgba(34, 14, 10, 0.36)';   // a warm, cozy dark
    g.fillRect(0, 0, viewW, viewH);
    const lights = [];   // [x, y, how far it cuts through the dark, how far its glow spreads, glow color]
    const tree = a.props.find(p => p.tree);
    if (tree) { lights.push([tree.x + tree.img.width / 2, tree.y - tree.img.height * 0.45, 34, 52, 'rgba(255,175,100,0.2)']); lights.push([tree.x + tree.img.width / 2, tree.y - 4, 0, 34, 'rgba(255,160,90,0.14)']); }   // and on the floor around it
    const f0 = a.spots.fire, f = f0 && { x: f0.x + 16, y: f0.y + 26 };   // the middle of the flames (drawFire draws them at +9..+23, +31 up)
    if (f) {   // the firebox shines, the hearth bricks catch a warm orange glow, and light pools on the floor in front
      lights.push([f.x, f.y + 4, 26, 0, null]);
      lights.push([f.x, f.y - 2, 0, 40, 'rgba(255,130,60,0.22)']);
      lights.push([f.x, f.y + 14, 0, 62, 'rgba(255,140,70,0.32)']);
      lights.push([f.x, f.y + 3, 0, 22, 'rgba(255,170,90,0.38)']);
    }
    const tv = (a.spots.put || {}).tv;   // the TV screen (drawPutAway draws it at +5..+27, -9..+4)
    if (tv) lights.push([tv.x + 16, tv.y - 3, 15, 30, 'rgba(150,225,170,0.24)']);
    const bulbs = [];   // the garland bulbs
    for (let tx = 0; tx < a.MW; tx++) if ('wv'.includes(a.map[0][tx])) for (const lx of [4, 12]) { bulbs.push([tx * TS + lx, 6]); lights.push([tx * TS + lx + 0.5, 6.5, 4, 0, null]); }   // same spots drawIndoorTile puts them
    const flick = 1 + Math.sin(t * 9) * 0.04;   // a little firelight flicker
    const blob = (ctx, x, y, r, mid, col) => {
      const X = x - cam.x, Y = y - cam.y, R = r * flick, gr = ctx.createRadialGradient(X, Y, 0, X, Y, R);
      gr.addColorStop(0, col(1)); gr.addColorStop(0.5, col(mid)); gr.addColorStop(1, col(0));
      ctx.fillStyle = gr; ctx.fillRect(X - R, Y - R, 2 * R, 2 * R);
    };
    g.globalCompositeOperation = 'destination-out';   // the lights cut through the dark
    for (const [x, y, r] of lights) if (r > 0) blob(g, x, y, r, 0.45, k => `rgba(0,0,0,${(k * 0.85).toFixed(3)})`);   // soft edges, no hard bright circles
    c.drawImage(darkC, -cam.x, -cam.y, a.ground.width, a.ground.height, -cam.x, -cam.y, a.ground.width, a.ground.height);   // only over the room
    c.save();
    c.beginPath(); c.rect(-cam.x, -cam.y, a.ground.width, a.ground.height); c.clip();   // the glow stays inside the house
    c.globalCompositeOperation = 'lighter';           // and give off a soft colored glow
    for (const [x, y, , r, col] of lights) if (col && r > 0) blob(c, x, y, r, 0.35, k => col.replace(/[\d.]+\)$/, m => (parseFloat(m) * k).toFixed(3) + ')'));
    // the string lights: every bulb a bright color, twinkling, with its own little glow
    const BULB = [[255, 70, 90], [80, 230, 120], [90, 170, 255], [255, 215, 70], [255, 110, 220]];
    bulbs.forEach(([x, y], i) => {
      const [r, gg, b] = BULB[i % BULB.length], tw = 0.55 + 0.45 * Math.abs(Math.sin(t * 2.2 + i * 1.7));
      blob(c, x + 0.5, y + 0.5, 8, 0.35, k => `rgba(${r},${gg},${b},${(0.45 * tw * k).toFixed(3)})`);
    });
    c.restore();
    bulbs.forEach(([x, y], i) => { const [r, gg, b] = BULB[i % BULB.length]; px(c, Math.round(x - cam.x), Math.round(y - cam.y), 1, 2, `rgb(${r},${gg},${b})`); });
  }
  // little bursts of light inside a window
  function drawFireworks(c, w, fw, wi) {
    const x0 = w.x - cam.x, y0 = w.y - cam.y;
    c.save();
    c.beginPath(); c.rect(x0, y0, 22, 14); c.clip();
    c.fillStyle = '#121a3d'; c.fillRect(x0, y0, 22, 14);
    for (let j = Math.floor(fw / 0.8 + wi * 0.5) - 1; j <= Math.floor(fw / 0.8 + wi * 0.5); j++) {
      const age = fw + wi * 0.4 - j * 0.8;
      if (j < 0 || age < 0 || age > 1.1) continue;
      const cx = x0 + 4 + Math.floor(hash(j, wi) * 14), cy = y0 + 3 + Math.floor(hash(wi, j) * 6);
      const col = LIGHT_COLORS[(j + wi) % LIGHT_COLORS.length], r = 1 + age * 5;
      for (let k = 0; k < 8; k++) {
        const ang = (k / 8) * Math.PI * 2;
        if (age < 0.9 || k % 2) px(c, Math.round(cx + Math.cos(ang) * r), Math.round(cy + Math.sin(ang) * r + age * 2), 1, 1, col);
      }
      if (age < 0.25) px(c, cx, cy, 1, 1, '#ffffff');
    }
    c.restore();
    // window frame back on top
    px(c, x0 + 10, y0, 2, 17, WOOD); px(c, x0, y0 + 7, 22, 2, WOOD);
  }

  api.reset();
  return api;
})();
