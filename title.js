// The snowy night scene behind the title, present-opening and ending screens.
XM.scene = (() => {
  'use strict';
  const { px, mk, frameOf, bobOf, SNOWMAN, shadow, paintTree, drawTreeLights, heart } = XM;

  const bg = mk(1, 1), bctx = bg.getContext('2d');
  let W = 0, H = 0, groundY = 0, cx = 0, portrait = false;
  let stars = [], tree = null, hearts = [];
  const SKY = ['#0f1433', '#141a42', '#1a2150', '#212a60', '#2a3470', '#343f80'];
  const rnd = n => Math.random() * n;

  function resize(w, h) {
    W = w; H = h;
    bg.width = W; bg.height = H;
    portrait = H > W * 1.3;
    groundY = portrait ? Math.round(H * 0.8) : H - Math.max(15, Math.round(H * 0.12));
    cx = Math.floor(W / 2);
    stars = Array.from({ length: Math.round((W * groundY) / 160) }, () => ({
      x: Math.floor(rnd(W)), y: Math.floor(rnd(groundY - 22)), ph: rnd(10), big: Math.random() < 0.12,
    }));
    paint();
  }

  // top of the characters' heads, so the UI can stay above them
  const charTop = () => groundY + 3 - 26;

  function paint() {
    const c = bctx;
    const bandH = Math.ceil(groundY / SKY.length);
    for (let y = 0; y < groundY; y++) {
      const i = Math.min(SKY.length - 1, Math.floor(y / bandH));
      px(c, 0, y, W, 1, SKY[i]);
      if (i > 0 && y % bandH < 2) for (let x = y % 2; x < W; x += 2) px(c, x, y, 1, 1, SKY[i - 1]);
    }

    // moon
    const mx = W - 15;
    const my = portrait ? 16 : Math.max(14, Math.round(groundY * 0.16));   // top-right corner, clear of the title and button
    const mr = 8;
    for (let y = -mr - 3; y <= mr + 3; y++) {
      for (let x = -mr - 3; x <= mr + 3; x++) {
        const d = Math.sqrt(x * x + y * y);
        if (d <= mr) px(c, mx + x, my + y, 1, 1, '#fff6d5');
        else if (d <= mr + 3 && (x + y) % 2 === 0) px(c, mx + x, my + y, 1, 1, '#3c4790');
      }
    }
    [[-3, -2, 2], [2, 2, 3], [-1, 4, 1], [3, -4, 1]].forEach(([x, y, s]) => px(c, mx + x, my + y, s, s, '#ece0b4'));

    // hills and distant pines
    const hill = x => groundY - 7 - Math.round(4 * Math.sin(x / 19) + 3 * Math.sin(x / 7 + 1));
    for (let x = 0; x < W; x++) {
      const hy = hill(x);
      px(c, x, hy, 1, groundY - hy + 1, '#c3d0ee');
      px(c, x, hy, 1, 1, '#e4ecfb');
    }
    for (let x = 6; x < W; x += 13 + Math.floor((x * 7) % 9)) {
      const base = hill(x) + 2, h = 9 + (x % 5);
      for (let y = 0; y < h; y++) {
        const half = Math.floor(y / 2.2);
        px(c, x - half, base - h + y, half * 2 + 1, 1, '#24524a');
        // lots of snow: a white band every 3 rows, plus snow on the left side of each tier
        if (y % 3 === 0 && y > 0) px(c, x - half, base - h + y, half * 2 + 1, 1, '#eef3fd');
        else if (y % 3 === 1 && half > 0) px(c, x - half, base - h + y, half, 1, '#d8e3f8');
      }
      px(c, x - 1, base - h, 3, 1, '#eef3fd');
      px(c, x, base - h - 1, 1, 1, '#ffffff');
    }

    // front snow
    px(c, 0, groundY, W, H - groundY, '#f4f8ff');
    for (let x = 0; x < W; x++) {
      const bump = Math.round(1.5 * Math.sin(x / 9));
      px(c, x, groundY + bump, 1, 2, '#ffffff');
      if ((x * 13) % 17 === 0) px(c, x, groundY + 6 + ((x * 7) % (H - groundY - 6 || 1)), 2, 1, '#dde6f6');
    }
    px(c, 0, groundY - 1, W, 1, '#dbe5f7');

    // snowman, the three of them, and the tree: centered as one group
    const sx = cx - 56;
    if (sx > -4) {
      shadow(c, sx + 5, groundY + 3, 6);
      c.drawImage(SNOWMAN, sx, groundY + 3 - SNOWMAN.height);
    }
    tree = null;
    const tx = cx + 44;
    if (tx + 12 < W + 4) tree = paintTree(c, tx, groundY + 3, 1, true);
  }

  function drawStars(c, t) {
    for (const s of stars) {
      const tw = Math.sin(t * 2 + s.ph);
      if (tw < -0.6) continue;
      px(c, s.x, s.y, 1, 1, tw > 0.5 ? '#ffffff' : '#9aa6e0');
      if (s.big && tw > 0.7) {
        px(c, s.x - 1, s.y, 1, 1, '#9aa6e0'); px(c, s.x + 1, s.y, 1, 1, '#9aa6e0');
        px(c, s.x, s.y - 1, 1, 1, '#9aa6e0'); px(c, s.x, s.y + 1, 1, 1, '#9aa6e0');
      }
    }
  }

  function drawCharacters(c, t) {
    const feet = groundY + 3;
    const spots = { boy: cx - 35, girl: cx - 16, dog: cx + 3 };
    for (const id of ['boy', 'girl', 'dog']) {
      const img = frameOf(id, t);
      const x = spots[id];
      px(c, x + 3, feet - 1, img.width - 6, 2, '#dbe5f7');
      c.drawImage(img, x, feet - img.height + bobOf(id, t));
    }
  }

  function drawHearts(c, dt) {
    if (Math.random() < dt * 3) {
      hearts.push({ x: cx - 34 + rnd(56), y: groundY - 22, vy: 8 + rnd(8), ph: rnd(6), life: 0 });
    }
    hearts = hearts.filter(h => h.y > -8);
    for (const h of hearts) {
      h.y -= h.vy * dt; h.life += dt;
      heart(c, Math.round(h.x + Math.sin(h.life * 3 + h.ph) * 3), Math.round(h.y), h.ph > 3 ? '#ff5a7a' : '#ff8fb1');
    }
  }

  function draw(c, t, dt, { characters = true, hearts: showHearts = false } = {}) {
    c.drawImage(bg, 0, 0);
    drawStars(c, t);
    if (tree) drawTreeLights(c, tree, 0, 0, t);
    if (characters) drawCharacters(c, t);
    if (showHearts) drawHearts(c, dt);
    else hearts = [];
  }

  return { resize, draw, charTop };
})();
