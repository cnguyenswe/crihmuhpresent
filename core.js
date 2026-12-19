// Shared pieces: palettes, sprite baking, little drawing helpers, snow and sound.
window.XM = (() => {
  'use strict';

  const CFG = window.GAME_CONFIG;
  const SPR = window.SPRITES;
  const ch = CFG.characters;

  // ============ palettes ============
  const BASE_PAL = {
    K: '#2b1d2a', E: '#2b1d2a', N: '#2b1d2a', W: '#ffffff',
    S: '#f6cfae', P: '#f59aa8', R: '#d93b45', B: '#4561b0', b: '#5b3a29',
    M: '#f48fb1', T: '#6b3b5e', C: '#d93b45', Y: '#f7c948', L: '#8b5a2b',
    w: '#f5e6c8', k: '#3a3a4a', O: '#f08a24',
  };
  // blend two hex colors (t = 0..1 toward b)
  function mix(a, b, t) {
    const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const [x, y] = [p(a), p(b)];
    return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
  }
  const PAL = {
    boy: {
      ...BASE_PAL, H: ch.boy.hair, G: ch.boy.sweater, F: ch.boy.beard || ch.boy.hair,
      B: ch.boy.pants || BASE_PAL.B, b: ch.boy.shoes || BASE_PAL.b,
      I: mix(ch.boy.hair, '#ffffff', 0.2),   // hair shine
      J: mix(ch.boy.hair, '#000000', 0.35),  // hair strands
    },
    girl: { ...BASE_PAL, A: ch.girl.hair, Q: ch.girl.sweater },
    dog: {
      ...BASE_PAL, K: '#140f18', E: '#0b080d', N: '#0b080d',
      D: ch.dog.fur, d: ch.dog.furDark, h: ch.dog.furLight || ch.dog.fur, g: ch.dog.muzzle || ch.dog.fur,
    },
  };

  // ============ helpers ============
  function px(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }
  function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

  function rowsToCanvas(rows, pal, flip) {
    const w = rows[0].length, h = rows.length;
    const c = mk(w, h), x = c.getContext('2d');
    rows.forEach((row, y) => {
      for (let i = 0; i < w; i++) {
        const col = pal[row[i]];
        if (col) px(x, flip ? w - 1 - i : i, y, 1, 1, col);
      }
    });
    return c;
  }
  const applyRows = (rows, over) => rows.map((r, i) => (over && over[i] !== undefined ? over[i] : r));

  // ============ character frames ============
  const FRONT = {}, FRONT_FLIP = {};
  for (const id of ['boy', 'girl', 'dog']) {
    const s = SPR[id];
    const bake = flip => {
      const open = [], blink = [];
      (s.wag || [{}]).forEach(v => {
        const base = applyRows(s.rows, v);
        open.push(rowsToCanvas(base, PAL[id], flip));
        blink.push(rowsToCanvas(applyRows(base, s.blink), PAL[id], flip));
      });
      return { open, blink };
    };
    FRONT[id] = bake(false);
    FRONT_FLIP[id] = bake(true);
  }

  const ANIM = {
    boy: { blinkOff: 0.4, period: 3.3, bob: 0 },
    girl: { blinkOff: 1.9, period: 3.9, bob: 0.5 },
    dog: { blinkOff: 1.1, period: 2.7, bob: 0.25 },
  };
  function frameOf(id, t, flip) {
    const a = ANIM[id], f = (flip ? FRONT_FLIP : FRONT)[id];
    const blinking = (t + a.blinkOff) % a.period < 0.15;
    const n = f.open.length, wag = n > 1 ? ((Math.floor(t * 6) % n) + n) % n : 0;   // never negative
    return (blinking ? f.blink : f.open)[wag];
  }
  const bobOf = (id, t, amp = 1) => (Math.floor(t * 2 + ANIM[id].bob * 2) % 2 ? -amp : 0);

  // Boy walking in 4 directions: [standing, step A, step B]
  const BOY = (() => {
    const pal = PAL.boy, wk = SPR.boyWalk;
    const set = (rows, steps, flip) => [{}, ...steps].map(o => rowsToCanvas(applyRows(rows, o), pal, flip));
    return {
      down: set(SPR.boy.rows, wk.front, false),
      up: set(SPR.boyBack.rows, wk.front, false),
      right: set(SPR.boySide.rows, wk.side, false),
      left: set(SPR.boySide.rows, wk.side, true),
      blink: rowsToCanvas(applyRows(SPR.boy.rows, SPR.boy.blink), pal),
    };
  })();

  // ...and the same frames wearing the eye-patch (X black patch, Y shine, K strap)
  const BOY_PATCH = (() => {
    const pal = { ...PAL.boy, X: '#141018', Y: '#4a4252' };   // black pirate patch with a little shine
    const put = (rows, marks) => rows.map((r, y) => {
      const m = marks[y];
      if (!m) return r;
      const a = [...r];
      for (const [x, v] of m) a[x] = v;
      return a.join('');
    });
    const FRONT = { 6: [[11, 'K'], [12, 'K'], [13, 'K']], 7: [[4, 'K'], [5, 'K'], [6, 'K'], [7, 'K'], [8, 'K'], [9, 'K'], [10, 'K']],
                    8: [[4, 'K'], [5, 'X'], [6, 'Y'], [7, 'K']], 9: [[4, 'K'], [5, 'X'], [6, 'X'], [7, 'K']], 10: [[5, 'K'], [6, 'K']] };
    const SIDE = { 7: [[4, 'K'], [5, 'K'], [6, 'K'], [7, 'K'], [8, 'K'], [9, 'K'], [10, 'K'], [11, 'K']],
                   8: [[10, 'K'], [11, 'X'], [12, 'Y'], [13, 'K']], 9: [[10, 'K'], [11, 'X'], [12, 'X'], [13, 'K']], 10: [[11, 'K'], [12, 'K']] };
    const BACK = { 8: [[1, 'K'], [2, 'K'], [3, 'K'], [4, 'K'], [5, 'K'], [6, 'K'], [7, 'K'], [8, 'K'], [9, 'K'], [10, 'K'], [11, 'K'], [12, 'K'], [13, 'K'], [14, 'K']] };
    const wk = SPR.boyWalk;
    const set = (rows, steps, flip, marks) => [{}, ...steps].map(o => rowsToCanvas(put(applyRows(rows, o), marks), pal, flip));
    return {
      down: set(SPR.boy.rows, wk.front, false, FRONT),
      up: set(SPR.boyBack.rows, wk.front, false, BACK),
      right: set(SPR.boySide.rows, wk.side, false, SIDE),
      left: set(SPR.boySide.rows, wk.side, true, SIDE),
      blink: rowsToCanvas(put(applyRows(SPR.boy.rows, SPR.boy.blink), FRONT), pal),
    };
  })();
  const BOWIE = rowsToCanvas(SPR.bowie.rows, SPR.bowie.pal);

  const SNOWMAN = rowsToCanvas(SPR.snowman.rows, BASE_PAL);

  // ============ christmas bits ============
  const LIGHT_COLORS = ['#ff5a5f', '#f7c948', '#6fe08a', '#6cc6ff', '#ff9ad5'];

  function shadow(c, x, y, half, col = '#dbe5f7') {
    px(c, x - half, y - 1, half * 2, 2, col);
    px(c, x - half + 2, y - 2, Math.max(1, half * 2 - 4), 1, col);
  }

  function present(c, x, y, w, h, col, ribbon) {
    px(c, x - 1, y - 1, w + 2, h + 2, '#2b1d2a');
    px(c, x, y, w, h, col);
    px(c, x + Math.floor(w / 2), y, 1, h, ribbon);
    px(c, x, y + 1, w, 1, ribbon);
    px(c, x + Math.floor(w / 2) - 1, y - 2, 1, 1, ribbon);
    px(c, x + Math.floor(w / 2) + 1, y - 2, 1, 1, ribbon);
  }

  // Draws a decorated tree with its base centered at (tx, baseY). k scales its size.
  // Returns light positions so they can blink every frame.
  function paintTree(c, tx, baseY, k = 1, snowy = false) {
    // four droopy layers, a gold garland swooping across each, shiny baubles, a tree skirt and presents
    const R = v => Math.round(v * k);
    const tiers = [[0, 6, 0, 4], [4, 13, 2, 7], [10, 20, 4, 10], [16, 28, 6, 14]].map(t => t.map(R));
    const rows = R(28), trunkH = Math.max(3, R(4));
    const top = baseY - rows - trunkH;
    const lights = [];
    const OUT = '#173b27', LITE = '#43a568', MID = '#2f8050', DARK = '#226440', TIP = '#5cbf7c';
    shadow(c, tx, baseY, R(12), snowy ? '#dbe5f7' : 'rgba(0,0,0,0.18)');
    px(c, tx - 2, baseY - trunkH - 1, 5, trunkH + 1, '#2b1d2a');
    px(c, tx - 1, baseY - trunkH - 1, 3, trunkH, '#6b4226');
    const widths = [];
    for (let y = 0; y <= rows; y++) {
      let half = -1, tier = -1, edge = false;
      tiers.forEach(([s0, e, h0, h1], i) => {
        if (y >= s0 && y <= e) {
          const h = Math.round(h0 + ((y - s0) / Math.max(1, e - s0)) * (h1 - h0));
          if (h > half) { half = h; tier = i; edge = y === e; }
        }
      });
      widths[y] = half;
      if (half < 0) continue;
      const yy = top + y;
      if (edge) {
        // the bottom of each layer droops into little points
        for (let x = -half - 1; x <= half + 1; x++) {
          const tipCol = ((x + half + tier) % 4) < 2;
          if (!tipCol) continue;
          px(c, tx + x, yy, 1, 1, Math.abs(x) > half ? OUT : (snowy ? '#e8f0ff' : TIP));
          px(c, tx + x, yy + 1, 1, 1, OUT);
        }
        continue;
      }
      px(c, tx - half - 1, yy, half * 2 + 3, 1, OUT);
      px(c, tx - half, yy, half * 2 + 1, 1, MID);
      px(c, tx - half, yy, Math.max(1, Math.round(half * 0.6)), 1, LITE);
      px(c, tx + Math.round(half * 0.45), yy, Math.max(1, half - Math.round(half * 0.45) + 1), 1, DARK);
      if (snowy && y === tiers[tier][0] + 1) px(c, tx - Math.max(0, half - 1), yy, Math.max(1, half), 1, '#e8f0ff');
      if (y > 2 && y % 3 === 0) for (let lx = -half + 1 + (y % 2); lx < half; lx += 4) lights.push({ x: tx + lx, y: yy, i: lights.length });
    }
    // gold garland: one sagging swoop across each of the lower three layers
    tiers.slice(1).forEach(([s0, e], i) => {
      const mid = s0 + Math.round((e - s0) * 0.45);
      for (let x = -20; x <= 20; x++) {
        const t01 = (x + 20) / 40;
        const y = mid + Math.round((i % 2 ? -1 : 1) * (t01 - 0.5) * (e - s0) * 0.5 + Math.sin(t01 * Math.PI) * 2 * k);
        const w = widths[y];
        if (w == null || w < 0 || Math.abs(x) > w) continue;
        px(c, tx + x, top + y, 1, 1, (x & 1) ? '#f7c948' : '#fff3b0');
      }
    });
    // shiny baubles
    const BAUBLE = ['#e2364a', '#4f7fd9', '#b9a3e3', '#f7c948', '#ff8fb1'];
    const size = k >= 1 ? 2 : 1;
    let n = 0;
    for (let y = R(5); y < rows - 2; y += Math.max(3, R(4))) {
      const w = widths[y];
      if (w < 3) continue;
      for (let x = -w + 2 + ((y * 3) % 5); x < w - 1; x += Math.max(5, R(6))) {
        const col = BAUBLE[n++ % BAUBLE.length];
        px(c, tx + x, top + y, size, size, col);
        if (size > 1) { px(c, tx + x, top + y, 1, 1, '#ffffff'); px(c, tx + x + 1, top + y + 1, 1, 1, 'rgba(0,0,0,0.25)'); }
        if (size > 1) px(c, tx + x, top + y - 1, 1, 1, '#9a9aa6');   // tiny hook
      }
    }
    // a red tree skirt with white trim, and presents
    const sk = R(9);
    px(c, tx - sk, baseY - 3, sk * 2 + 1, 3, '#2b1d2a');
    px(c, tx - sk + 1, baseY - 3, sk * 2 - 1, 2, '#c8323f');
    px(c, tx - sk + 1, baseY - 2, sk * 2 - 1, 1, '#f3eee6');
    present(c, tx - R(10), baseY - 5, Math.max(4, R(6)), Math.max(4, R(5)), '#d93b45', '#f7c948');
    present(c, tx + R(5), baseY - 4, Math.max(3, R(5)), Math.max(3, R(4)), '#4f7fd9', '#ffffff');
    if (k >= 1) present(c, tx - R(3), baseY - 3, R(4), R(3), '#3f9d5d', '#ff8fb1');
    return { x: tx, top, lights, k };
  }

  function drawTreeLights(c, tree, ox, oy, t) {
    const step = Math.floor(t * 2.5);
    for (const l of tree.lights) px(c, l.x + ox, l.y + oy, 1, 1, LIGHT_COLORS[(l.i + step) % LIGHT_COLORS.length]);
    const glow = step % 2 ? '#fff3b0' : '#f7c948';
    const sx = tree.x + ox, sy = tree.top - 2 + oy;
    if ((tree.k || 1) >= 1) {
      // a proper 5-point star
      const STAR = ['..X..', '.XXX.', 'XXXXX', '.XXX.', 'X...X'];
      STAR.forEach((r, j) => [...r].forEach((v, i) => { if (v === 'X') px(c, sx - 2 + i, sy - 3 + j, 1, 1, '#f7c948'); }));
      px(c, sx, sy - 1, 1, 1, '#ffffff');
      if (step % 2) { px(c, sx - 4, sy - 1, 1, 1, glow); px(c, sx + 4, sy - 1, 1, 1, glow); px(c, sx, sy - 5, 1, 1, glow); }
      return;
    }
    px(c, sx - 1, sy, 3, 1, glow); px(c, sx, sy - 1, 1, 3, glow);
    px(c, sx, sy, 1, 1, '#ffffff');
    if (step % 2) { px(c, sx - 2, sy, 1, 1, glow); px(c, sx + 2, sy, 1, 1, glow); px(c, sx, sy - 2, 1, 1, glow); }
  }

  const HEART = ['XX.XX', 'XXXXX', 'XXXXX', '.XXX.', '..X..'];
  function heart(c, x, y, col = '#ff5a7a') {
    HEART.forEach((r, j) => [...r].forEach((v, i) => { if (v === 'X') px(c, x + i, y + j, 1, 1, col); }));
    px(c, x + 1, y + 1, 1, 1, '#ffc2d1');
  }

  // ============ falling snow (screen space) ============
  const snow = (() => {
    let flakes = [], W = 0, H = 0;
    const make = anyY => {
      const big = Math.random() < 0.18;
      return { x: Math.random() * W, y: anyY ? Math.random() * H : -2, vy: (big ? 10 : 5) + Math.random() * 6, sway: 2 + Math.random() * 4, ph: Math.random() * 6.28, big };
    };
    return {
      reset(w, h) { W = w; H = h; flakes = Array.from({ length: Math.round((W * H) / 110) }, () => make(true)); },
      draw(c, dt, t) {
        for (const f of flakes) {
          f.y += f.vy * dt;
          f.x += Math.sin(t * 1.3 + f.ph) * f.sway * dt;
          if (f.y > H + 2) Object.assign(f, make(false));
          if (f.x < -2) f.x += W + 4;
          if (f.x > W + 2) f.x -= W + 4;
          const x = Math.round(f.x), y = Math.round(f.y);
          if (f.big) px(c, x, y, 2, 2, '#ffffff');
          else px(c, x, y, 1, 1, 'rgba(255,255,255,0.85)');
        }
      },
    };
  })();

  // ============ sound ============
  let actx = null;
  function tone(freq, start, dur, vol = 0.05, type = 'square') {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      const o = actx.createOscillator(), g = actx.createGain();
      const t0 = actx.currentTime + start;
      o.type = type; o.frequency.value = freq;
      g.gain.setValueAtTime(vol, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g).connect(actx.destination);
      o.start(t0); o.stop(t0 + dur + 0.02);
    } catch (e) { /* audio not available */ }
  }
  const sfx = {
    start: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.08, 0.16)),
    back: () => { tone(440, 0, 0.07); tone(330, 0.06, 0.1); },
    blip: () => tone(1250, 0, 0.025, 0.012),
    next: () => tone(700, 0, 0.05, 0.03),
    pickup: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * 0.06, 0.12, 0.045)),
    bark: () => { tone(320, 0, 0.07, 0.06); tone(250, 0.11, 0.08, 0.06); },
    bump: () => tone(110, 0, 0.06, 0.03),
    open: () => { [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.05, 0.1, 0.04)); tone(1568, 0.3, 0.3, 0.04, 'triangle'); },
    win: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.12, 0.22, 0.05, 'triangle')),
    boom: () => { tone(90, 0, 0.25, 0.05, 'triangle'); [1800, 2300, 1600, 2600, 2000].forEach((f, i) => tone(f, 0.12 + i * 0.05, 0.03, 0.012)); },
  };

  // for the midnight kiss: Christine from the side (facing left, toward Andy), and both with eyes closed
  const KISS = (() => {
    const girl = [
      "......KKKKK.....",
      ".KK.KKRRRRRK....",
      "KWWKRRRRRRRRK...",
      "KWKRRRRRRRRRK...",
      ".KKWWWWWWWWWWK..",
      ".KAWWWWWWWWWWK..",
      "KAAAAAAAASSSSK..",
      "KAAAAAAASSSSSK..",
      "KAAAAAAASSSEWK..",
      "KAAAAAAASSSEESK.",
      "KAAAAAAASPSSSK..",
      "KAAAAAAAASSPK...",
      "KAAAAAAAAKSSK...",
      "KAAAAAAAKQQQK...",
      "KAAAAAKQQQQQK...",
      ".KAAAKQQQQQQK...",
      "..KKKQQQQQQQK...",
      "....KQSKQQQQK...",
      "....KQQQQQQQK...",
      "....KQQQQQQK....",
      ".....KTTKTTK....",
      ".....KbbKbbbK...",
      ".....KKKKKKKK...",
    ];
    const shut = rows => rows.map((r, y) => y === 8 ? r.replace('EW', 'SS') : y === 9 ? r.replace('EE', 'KK') : r);
    return {
      girl: rowsToCanvas(girl, PAL.girl, true),
      girlShut: rowsToCanvas(shut(girl), PAL.girl, true),
      boyShut: rowsToCanvas(shut(SPR.boySide.rows), PAL.boy, false),
    };
  })();

  return {
    CFG, SPR, PAL, BASE_PAL, px, mk, rowsToCanvas, applyRows, BOY_PATCH, BOWIE, KISS,
    frameOf, bobOf, BOY, SNOWMAN, LIGHT_COLORS,
    shadow, present, paintTree, drawTreeLights, heart, snow, sfx,
  };
})();
