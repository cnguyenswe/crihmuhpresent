// Little pixel pictures of the things he picks up (they pop up when he gets one).
// Each picture is drawn on a 32x32 grid. In config.js, a shop's `item` picks one.
XM.ITEMS = (() => {
  'use strict';
  const { px, mk } = XM;
  const INK = '#2b1d2a';

  // filled circle helper
  function dot(g, cx, cy, r, col) {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      if (x * x + y * y <= r * r + r * 0.5) px(g, cx + x, cy + y, 1, 1, col);
    }
  }
  function outlinedDot(g, cx, cy, r, col) { dot(g, cx, cy, r + 1, INK); dot(g, cx, cy, r, col); }

  // a crisp dark outline around everything drawn so far (empty pixels touching a drawn one)
  function outline(g) {
    const c = g.canvas, w = c.width, h = c.height, im = g.getImageData(0, 0, w, h), d = im.data, add = [];
    const on = i => d[i + 3] > 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4; if (on(i)) continue;
      if ((x > 0 && on(i - 4)) || (x < w - 1 && on(i + 4)) || (y > 0 && on(i - w * 4)) || (y < h - 1 && on(i + w * 4))) add.push(i);
    }
    for (const i of add) { d[i] = 0x2b; d[i + 1] = 0x1d; d[i + 2] = 0x2a; d[i + 3] = 255; }
    g.putImageData(im, 0, 0);
  }
  const ART = {
    // a wrapped little present
    present: { name: 'LITTLE PRESENT', draw(g) {
      px(g, 5, 12, 22, 17, INK); px(g, 6, 13, 20, 15, '#d93b45');
      px(g, 6, 13, 20, 4, '#e8606a');
      px(g, 14, 13, 4, 15, '#f7c948'); px(g, 6, 17, 20, 3, '#f7c948');
      px(g, 8, 6, 6, 6, INK); px(g, 9, 7, 4, 4, '#f7c948');
      px(g, 18, 6, 6, 6, INK); px(g, 19, 7, 4, 4, '#f7c948');
      px(g, 14, 9, 4, 4, INK); px(g, 15, 10, 2, 3, '#e0a93a');
      px(g, 8, 20, 2, 6, '#e8606a');
    } },

    // black coffee for him, matcha for her
    drinks: { name: 'COFFEE + MATCHA', draw(g) {
      const cup = (x, top, fill, sleeve) => {
        px(g, x, 9, 12, 3, INK); px(g, x + 1, 10, 10, 1, '#f4f8ff');       // lid
        px(g, x + 1, 12, 10, 16, INK); px(g, x + 2, 12, 8, 15, '#ffffff');  // cup
        px(g, x + 2, 12, 8, 2, fill);                                      // drink peeking out
        px(g, x + 2, 17, 8, 5, sleeve); px(g, x + 2, 17, 8, 1, 'rgba(0,0,0,0.15)');
        px(g, x + 3, 13, 1, 12, '#e6ecf6');
        for (let i = 0; i < 3; i++) px(g, x + 4 + i * 2, top - (i % 2), 1, 3, '#e8eef8');   // steam
      };
      cup(3, 4, '#3a2418', '#2b2b2b');     // black coffee
      cup(17, 4, '#7fbf5a', '#5fa83a');    // matcha
    } },

    // a bouquet of red roses
    roses: { name: 'RED ROSES', draw(g) {
      // paper cone
      for (let y = 15; y < 31; y++) {
        const half = Math.max(1, Math.round(11 - (y - 15) * 0.62));
        px(g, 16 - half - 1, y, half * 2 + 2, 1, INK);
        px(g, 16 - half, y, half * 2, 1, y % 4 === 0 ? '#c9ad84' : '#e3cfa8');
      }
      px(g, 12, 22, 8, 2, '#d93b45');   // ribbon
      // leaves
      px(g, 4, 12, 4, 3, '#2f7d52'); px(g, 24, 12, 4, 3, '#2f7d52'); px(g, 6, 16, 3, 2, '#3f9d5d'); px(g, 23, 16, 3, 2, '#3f9d5d');
      // roses
      for (const [x, y] of [[10, 10], [16, 7], [22, 10], [13, 14], [19, 14]]) {
        outlinedDot(g, x, y, 3, '#d93b45');
        px(g, x - 1, y - 1, 2, 2, '#a8283a'); px(g, x, y, 1, 1, '#7d1c2b'); px(g, x - 2, y - 2, 1, 1, '#ff6b78');
      }
    } },

    // a warm loaf of bread
    bread: { name: 'FRESH BREAD', draw(g) {
      const oval = (cx, cy, rx, ry, col) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x * x) / (rx * rx) + (y * y) / (ry * ry) <= 1) px(g, cx + x, cy + y, 1, 1, col); };
      px(g, 3, 29, 26, 2, 'rgba(0,0,0,0.12)');
      // Schwarzbrot loaf (back left), dusted with flour and scored
      oval(11, 14, 9, 7, INK); oval(11, 14, 8, 6, '#5a3a22'); oval(10, 12, 6, 3, '#7a5236');
      for (const [x, y] of [[6, 13], [9, 10], [13, 11], [15, 14], [8, 16], [12, 17]]) px(g, x, y, 1, 1, '#e3d6c0');
      for (const x of [7, 11, 15]) { px(g, x, 12, 1, 1, '#3e2716'); px(g, x + 1, 13, 1, 1, '#3e2716'); }
      // Brötchen roll (back right), split down the middle
      oval(24, 15, 6, 5, INK); oval(24, 15, 5, 4, '#d9a060'); oval(23, 13, 3, 2, '#f3c98d');
      px(g, 20, 15, 9, 1, '#a8703a'); px(g, 21, 14, 7, 1, '#e8b878');
      // big soft pretzel in front
      const P = [
        '.XXX...XXX.',
        'X...X.X...X',
        'X....X....X',
        'X...X.X...X',
        '.X.X...X.X.',
        '..X.....X..',
        '...XXXXX...',
      ];
      // drawn at 2x so the dough strokes are thick and the holes stay open
      const x0 = 5, y0 = 16;
      P.forEach((r, j) => [...r].forEach((v, i) => { if (v === 'X') px(g, x0 + i * 2 - 1, y0 + j * 2 - 1, 4, 4, INK); }));
      P.forEach((r, j) => [...r].forEach((v, i) => { if (v === 'X') px(g, x0 + i * 2, y0 + j * 2, 2, 2, j < 2 ? '#c88a40' : '#b06a26'); }));
      P.forEach((r, j) => [...r].forEach((v, i) => { if (v === 'X' && (i + j) % 3 === 0) px(g, x0 + i * 2, y0 + j * 2, 1, 1, '#ffffff'); }));
      // a little warm steam
      for (const x of [8, 12, 16]) { px(g, x, 3, 1, 2, '#e8eef8'); px(g, x + 1, 1, 1, 2, '#e8eef8'); }
    } },

    // pizza ingredients: dough, tomato, cheese, basil
    pizza: { name: 'MARGHERITA', draw(g) {
      // dough ball
      outlinedDot(g, 10, 21, 7, '#f0dcb4'); px(g, 6, 17, 3, 2, '#fff3d8');
      // tomato
      outlinedDot(g, 22, 12, 6, '#e0412f'); px(g, 19, 9, 2, 2, '#ff8a6a');
      px(g, 21, 5, 3, 2, '#2f7d52'); px(g, 20, 6, 5, 1, '#3f9d5d');
      // cheese wedge
      px(g, 17, 20, 13, 9, INK);
      for (let y = 0; y < 7; y++) px(g, 18 + y, 21 + y, 11 - y, 1, '#f7c948');
      px(g, 18, 21, 11, 1, '#ffe08a');
      px(g, 22, 23, 2, 2, '#e0a93a'); px(g, 26, 22, 1, 1, '#e0a93a');
      // basil
      px(g, 4, 6, 5, 3, '#2f7d52'); px(g, 5, 5, 3, 1, '#3f9d5d'); px(g, 9, 9, 4, 3, '#3f9d5d');
    } },

    // the Skullpanda blind box pull: the Kuromi one, a plush keychain in a little Kuromi hoodie
    skullpanda: { name: 'KUROMI SKULLPANDA', draw(g) {
      const HOOD = '#2e2a3a', HOOD2 = '#46405a', LILAC = '#b9a3e3', SILVER = '#a8a6b8';
      // silver wings behind
      dot(g, 7, 21, 3, SILVER); dot(g, 25, 21, 3, SILVER); px(g, 6, 19, 2, 1, '#d4d2e0'); px(g, 24, 19, 2, 1, '#d4d2e0');
      // the hood: a round black head with Kuromi's two horn ears (round tips)
      px(g, 9, 10, 15, 12, HOOD); px(g, 8, 12, 1, 8, HOOD); px(g, 24, 12, 1, 8, HOOD);
      px(g, 6, 7, 3, 5, HOOD); px(g, 7, 9, 3, 3, HOOD); dot(g, 6, 6, 1, HOOD);
      px(g, 24, 7, 3, 5, HOOD); px(g, 23, 9, 3, 3, HOOD); dot(g, 27, 6, 1, HOOD);
      px(g, 10, 10, 6, 1, HOOD2); px(g, 7, 8, 1, 2, HOOD2);
      px(g, 14, 11, 5, 2, '#c86aa8'); px(g, 15, 12, 1, 1, HOOD); px(g, 17, 12, 1, 1, HOOD);   // the pink skull
      px(g, 10, 12, 2, 2, '#d4d2e0');                                                           // silver Kuromi pin
      px(g, 26, 10, 1, 3, LILAC); px(g, 25, 11, 3, 1, LILAC);                                   // lilac star
      // her face, with pink-to-purple hair
      px(g, 12, 15, 9, 6, '#f8e8e4');
      px(g, 12, 13, 9, 1, '#d93b7a'); px(g, 11, 14, 11, 1, '#d93b7a');                                   // wavy bangs, pink fading to purple
      px(g, 11, 15, 4, 1, '#b45aa8'); px(g, 16, 15, 2, 1, '#b45aa8'); px(g, 19, 15, 3, 1, '#b45aa8');
      px(g, 11, 16, 2, 3, '#9b6bd6'); px(g, 20, 16, 2, 3, '#9b6bd6'); px(g, 12, 16, 1, 1, '#9b6bd6'); px(g, 14, 16, 1, 1, '#9b6bd6'); px(g, 19, 16, 1, 1, '#9b6bd6');
      px(g, 13, 17, 2, 2, '#7d50b8'); px(g, 18, 17, 2, 2, '#7d50b8'); px(g, 13, 17, 1, 1, '#ffffff'); px(g, 18, 17, 1, 1, '#ffffff');   // big purple eyes
      px(g, 12, 19, 1, 1, '#f0a0b0'); px(g, 20, 19, 1, 1, '#f0a0b0'); px(g, 16, 20, 1, 1, '#d9566a');
      // black body, lilac petal collar, pink pom-poms
      px(g, 11, 21, 11, 6, HOOD);
      px(g, 10, 21, 13, 2, LILAC); px(g, 11, 23, 2, 1, LILAC); px(g, 15, 23, 3, 1, LILAC); px(g, 20, 23, 2, 1, LILAC);
      dot(g, 9, 24, 1, '#c86aa8'); dot(g, 23, 24, 1, '#c86aa8');
      // fluffy legs (one white, one lilac) and black feet
      px(g, 10, 26, 6, 3, '#f4f4f8'); px(g, 17, 26, 6, 3, LILAC);
      px(g, 10, 28, 6, 3, HOOD); px(g, 17, 28, 6, 3, HOOD); px(g, 11, 28, 2, 1, HOOD2); px(g, 18, 28, 2, 1, HOOD2);
      outline(g);
      // key ring and the purple strap (after the outline, so the ring stays hollow)
      px(g, 14, 0, 5, 1, INK); px(g, 13, 1, 1, 3, INK); px(g, 19, 1, 1, 3, INK); px(g, 14, 4, 5, 1, INK); px(g, 14, 1, 1, 1, '#5a5468');
      px(g, 14, 5, 5, 5, INK); px(g, 15, 5, 3, 5, '#7d5ad6'); px(g, 16, 5, 1, 5, '#9b7ae8');
      px(g, 4, 14, 1, 3, '#ffffff'); px(g, 3, 15, 3, 1, '#ffffff'); px(g, 29, 26, 1, 1, LILAC);   // sparkles
    } },

    // the Orcust deck: Galatea, Dingirsu and Longirsu fanned out behind a purple-and-gold deck box
    deck: { name: 'ORCUST DECK', draw(g) {
      const card = (x, y, frame, bg) => {
        px(g, x, y, 11, 17, INK); px(g, x + 1, y + 1, 9, 15, frame);
        px(g, x + 2, y + 2, 7, 1, '#ece8f6');                         // name bar
        px(g, x + 1, y + 4, 9, 8, INK); px(g, x + 2, y + 5, 7, 6, bg);   // art window
        px(g, x + 2, y + 13, 7, 2, '#ece8f6');                        // text box
      };
      // Galatea, the Orcust Automaton (Link, blue): the white-haired doll with a gold gear
      card(1, 2, '#2f5fa8', '#24305e');
      px(g, 4, 7, 5, 2, '#f4f4f8'); px(g, 4, 9, 1, 3, '#f4f4f8'); px(g, 8, 9, 1, 3, '#f4f4f8');   // white hair
      px(g, 5, 9, 3, 3, '#f3c9a8'); px(g, 5, 9, 1, 1, '#6cc6ff'); px(g, 7, 9, 1, 1, '#6cc6ff');     // face, blue eyes
      px(g, 3, 11, 1, 1, '#f7c948'); px(g, 9, 7, 1, 1, '#f7c948');                                    // little gold gears
      // Dingirsu, the Orcust of the Evening Star (Xyz, black): the dark dragon knight, red eyes, wings spread
      card(10, 0, '#1e1c24', '#5a1e3a');
      px(g, 12, 3, 1, 1, '#f7c948'); px(g, 14, 3, 1, 1, '#f7c948'); px(g, 16, 3, 1, 1, '#f7c948');  // rank stars
      px(g, 12, 6, 2, 3, '#141418'); px(g, 17, 6, 2, 3, '#141418');                                   // wings
      px(g, 14, 5, 3, 6, '#141418'); px(g, 14, 6, 1, 1, '#ff4a4a'); px(g, 16, 6, 1, 1, '#ff4a4a'); px(g, 15, 9, 1, 1, '#9b6bd6');
      // Longirsu, the Orcust Orchestrator (Link, blue): the black knight with a glowing cyan visor and gold horns
      card(20, 2, '#2f5fa8', '#3a2458');
      px(g, 23, 8, 5, 3, '#141418'); px(g, 24, 7, 3, 1, '#141418'); px(g, 24, 8, 3, 1, '#6cc6ff');
      px(g, 23, 6, 1, 2, '#f7c948'); px(g, 27, 6, 1, 2, '#f7c948');
      // deck box in front
      px(g, 7, 13, 19, 19, INK); px(g, 8, 14, 17, 17, '#3a2458');
      px(g, 8, 14, 17, 3, '#5a3a90'); px(g, 8, 17, 17, 1, '#c9a24a'); px(g, 8, 29, 17, 1, '#c9a24a');
      // a gold gear emblem
      const cx = 16, cy = 23;
      for (let a = 0; a < 8; a++) { const t = a / 8 * Math.PI * 2; px(g, cx + Math.round(Math.cos(t) * 4) - 1, cy + Math.round(Math.sin(t) * 4) - 1, 2, 2, '#f7c948'); }
      for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (x * x + y * y <= 5) px(g, cx + x, cy + y, 1, 1, '#c9a24a');
      px(g, cx - 1, cy - 1, 2, 2, '#6cc6ff');
      px(g, 9, 18, 1, 10, '#7d5aa8');
      px(g, 29, 18, 1, 3, '#ffffff'); px(g, 28, 19, 3, 1, '#ffffff');   // sparkle
    } },

    // a copy of Petit Planet: a game case with a tiny planet on a starry night
    game: { name: 'PETIT PLANET', draw(g) {
      px(g, 6, 2, 21, 28, INK); px(g, 7, 3, 19, 26, '#2b3a8a');
      px(g, 7, 3, 2, 26, '#d93b45');                       // case spine
      for (let y = 4; y < 20; y++) px(g, 10, y, 15, 1, y < 10 ? '#3a2f8a' : y < 15 ? '#4a3aa0' : '#5a4ab8');
      for (const [x, y] of [[12, 6], [21, 5], [23, 11], [14, 12], [18, 8]]) px(g, x, y, 1, 1, '#f7c948');
      px(g, 22, 7, 1, 3, '#fff3b0'); px(g, 21, 8, 3, 1, '#fff3b0');
      // the tiny planet with a tree on it
      for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) {
        const d = x * x + y * y;
        if (d <= 30) px(g, 17 + x, 20 + y, 1, 1, d > 20 ? '#2f7d52' : y < 0 ? '#6fe08a' : '#3f9d5d');
      }
      px(g, 15, 18, 2, 2, '#6cc6ff');
      px(g, 18, 11, 1, 4, '#8a5a2b'); px(g, 16, 10, 5, 2, '#3f9d5d'); px(g, 17, 9, 3, 1, '#6fe08a');
      // title strip
      px(g, 10, 24, 15, 4, '#ffffff'); px(g, 11, 25, 6, 2, '#2b3a8a'); px(g, 18, 25, 6, 2, '#2b3a8a');
    } },

    // a big bag of dog food for Lenny (and a free candy cane chew)
    dogfood: { name: 'DOG FOOD', draw(g) {
      // the bag
      px(g, 5, 4, 20, 26, INK); px(g, 6, 5, 18, 24, '#d93b45');
      px(g, 6, 5, 18, 4, '#f4f0e6'); for (let x = 7; x < 24; x += 3) px(g, x, 5, 1, 4, '#d0c8b8');
      px(g, 6, 25, 18, 4, '#a8283a');
      // label with a paw print
      px(g, 9, 12, 12, 11, '#fffbe8');
      px(g, 13, 17, 5, 4, '#5a3220'); px(g, 12, 14, 2, 2, '#5a3220'); px(g, 15, 13, 2, 2, '#5a3220'); px(g, 18, 14, 2, 2, '#5a3220');
      px(g, 7, 10, 1, 14, '#ff6b78');
      // kibble spilling out
      for (const [x, y] of [[22, 28], [25, 29], [27, 27], [24, 26]]) { px(g, x, y, 3, 2, INK); px(g, x, y, 2, 1, '#8a5a2b'); }
      // candy cane chew
      for (let i = 0; i < 9; i++) px(g, 26, 14 + i, 2, 1, i % 3 ? '#ffffff' : '#d93b45');
      px(g, 27, 12, 2, 2, '#d93b45'); px(g, 29, 13, 1, 2, '#ffffff');
    } },

    vinyl: { name: 'ZIGGY + DIR EN GREY', draw(g) {
      // the record sliding out of the sleeve, orange label
      dot(g, 21, 12, 10, INK); dot(g, 21, 12, 9, '#141216');
      for (const r of [7, 5]) for (let a = 0; a < 6.28; a += 0.35) px(g, Math.round(21 + Math.cos(a) * r), Math.round(12 + Math.sin(a) * r), 1, 1, '#2e2a33');
      dot(g, 21, 12, 3, '#f08a24'); px(g, 21, 12, 1, 1, INK); px(g, 19, 11, 2, 1, '#ffd08a');
      // Ziggy Stardust sleeve: purple night sky, brick street, yellow lamp, Ziggy with his guitar
      px(g, 1, 3, 21, 21, INK); px(g, 2, 4, 19, 19, '#5a4f6e');
      for (let y = 4; y < 10; y++) px(g, 2, y, 19, 1, y < 7 ? '#6d6384' : '#5f5676');
      px(g, 2, 9, 6, 14, '#4a3a34'); px(g, 3, 11, 1, 1, '#f7e08a'); px(g, 5, 11, 1, 1, '#f7e08a'); px(g, 3, 14, 1, 1, '#f7e08a');   // left houses + lit windows
      px(g, 13, 7, 8, 16, '#6b4a3a'); for (let y = 9; y < 22; y += 2) px(g, 13, y, 8, 1, '#5a3c30');                           // brick building
      px(g, 14, 6, 4, 3, '#f7d948'); px(g, 15, 5, 2, 1, '#2b2b2b');                                                              // the lamp
      px(g, 14, 11, 5, 2, '#f4f0e6'); px(g, 15, 11, 3, 1, '#2b2b2b');                                                            // K. WEST sign
      px(g, 2, 20, 19, 3, '#3a3440'); px(g, 3, 21, 4, 1, '#6d6384');                                                            // wet street
      px(g, 10, 13, 2, 2, '#e0a93a'); px(g, 9, 15, 4, 4, '#4a7ad9'); px(g, 9, 19, 1, 2, '#4a7ad9'); px(g, 12, 19, 1, 2, '#4a7ad9');   // Ziggy
      px(g, 11, 16, 4, 1, '#c98a4a');                                                                                            // guitar
      px(g, 3, 5, 7, 1, '#f7d948'); px(g, 3, 7, 9, 1, '#d0c0e0');                                                                // DAVID BOWIE / ZIGGY STARDUST
      // Dir En Grey CD single in its jewel case
      px(g, 15, 17, 15, 14, INK); px(g, 16, 18, 13, 12, '#cfd6e0'); px(g, 17, 19, 11, 10, '#1a1418');
      px(g, 16, 18, 1, 12, '#8a94a6');                                                                                           // case hinge
      for (let y = 20; y < 28; y++) px(g, 18 + ((y * 3) % 7), y, 2, 1, '#6a1520');                                              // red smears
      dot(g, 23, 24, 2, '#a4202e'); px(g, 22, 23, 2, 2, '#1a1418');
      px(g, 18, 27, 8, 1, '#d0c8cc'); px(g, 19, 27, 1, 1, '#1a1418'); px(g, 22, 27, 1, 1, '#1a1418');                           // title
      px(g, 27, 18, 1, 5, 'rgba(255,255,255,0.5)');                                                                              // shine on the case
    } },
    eyepatch: { name: 'FUNKY EYE-PATCH', draw(g) {
      // the strap
      for (let x = 0; x < 32; x++) { const y = Math.round(11 + Math.pow((x - 16) / 16, 2) * 4); px(g, x, y, 1, 2, INK); px(g, x, y, 1, 1, '#3a3442'); }
      // the patch: black, like a pirate's, with a leathery shine
      dot(g, 16, 18, 9, INK); dot(g, 16, 18, 8, '#141018'); px(g, 8, 11, 17, 4, '#141018'); px(g, 7, 11, 1, 4, INK); px(g, 25, 11, 1, 4, INK);
      dot(g, 12, 15, 2, '#3a3442'); px(g, 11, 14, 2, 1, '#5a5266');
      for (let a = 0.4; a < 2.6; a += 0.25) px(g, Math.round(16 + Math.cos(a) * 6), Math.round(18 + Math.sin(a) * 6), 1, 1, '#2a2430');   // stitching
    } },
    // a DVD of How the Grinch Stole Christmas (my own little cover: snowy mountain, a sleigh piled with stolen presents)
    movie: { name: 'MOVIE NIGHT DVD', draw(g) {
      const GREEN = '#7cbf3a', DGREEN = '#4a8a24';
      px(g, 5, 1, 22, 30, INK); px(g, 6, 2, 20, 28, '#16285a');
      px(g, 6, 2, 2, 28, '#2b2b2b');                                   // spine
      // night sky
      for (let y = 3; y < 22; y++) px(g, 8, y, 18, 1, y < 10 ? '#1a2f6e' : '#24408a');
      // the tall twisty snowy mountain
      for (let y = 9; y < 24; y++) { const w = Math.round((y - 9) * 0.75), x0 = Math.max(8, 17 - w), x1 = Math.min(26, 18 + w); px(g, x0, y, x1 - x0, 1, y < 13 ? '#ffffff' : '#dbe6f7'); }   // stays inside the cover
      px(g, 13, 18, 3, 1, '#a9bde0'); px(g, 20, 20, 3, 1, '#a9bde0');
      // the sleigh at the very top, piled high with presents
      px(g, 13, 8, 9, 2, INK); px(g, 14, 8, 7, 1, '#d93b45'); px(g, 12, 7, 1, 2, INK); px(g, 21, 10, 2, 1, INK);
      px(g, 14, 5, 3, 3, '#f7c948'); px(g, 17, 4, 3, 4, '#d93b45'); px(g, 15, 3, 3, 2, '#5bc0be'); px(g, 18, 6, 1, 1, '#ffffff'); px(g, 15, 6, 3, 1, '#d93b45');
      // snowflakes
      for (const [x, y] of [[9, 4], [24, 3], [10, 11], [24, 12], [22, 7], [11, 7]]) px(g, x, y, 1, 1, '#ffffff');
      // green title with a red ornament
      px(g, 8, 24, 18, 5, '#d93b45');
      px(g, 9, 25, 16, 3, DGREEN); px(g, 10, 25, 2, 2, GREEN); px(g, 13, 25, 2, 2, GREEN); px(g, 16, 25, 2, 2, GREEN); px(g, 19, 25, 2, 2, GREEN);
      px(g, 22, 25, 2, 2, '#f7c948'); px(g, 22, 25, 1, 1, '#ffffff');
    } },

    // the gacha capsule (closed, then popped open)
    // Oli's shirt had this rolled up inside: Braveheart. FREEDOM.
    poster: { name: 'BRAVEHEART POSTER', draw(g) {
      px(g, 5, 1, 22, 30, INK); px(g, 6, 2, 20, 28, '#dfe3ea'); px(g, 6, 2, 20, 6, '#cdd5e0');   // a cloudy sky
      px(g, 12, 4, 8, 4, '#7a5232'); px(g, 11, 6, 10, 9, '#7a5232');                              // long, wild hair
      px(g, 13, 6, 6, 7, '#e8b48a'); px(g, 14, 8, 1, 1, INK); px(g, 17, 8, 1, 1, INK); px(g, 15, 11, 2, 1, '#b07a5a');
      px(g, 8, 4, 1, 1, '#d0d0dc'); px(g, 9, 5, 1, 1, '#b0b0bc'); px(g, 10, 6, 1, 1, '#b0b0bc'); px(g, 11, 7, 1, 1, '#8a8a96'); px(g, 8, 6, 3, 1, '#8a8a96');   // a sword hilt over his shoulder
      px(g, 8, 15, 16, 10, '#3a2a22'); px(g, 8, 15, 3, 9, '#e8b48a'); px(g, 21, 15, 3, 9, '#e8b48a');   // leather armor, bare arms
      for (let k = 0; k < 9; k++) px(g, 11 + k, 15 + k, 2, 1, k % 2 ? '#5a7a3a' : '#7a5a3a');     // the plaid sash
      px(g, 11, 22, 10, 1, '#8b5a2b'); px(g, 15, 22, 2, 1, '#c8c8d0');                             // belt
      for (let y = 23; y < 27; y++) for (let x = 11; x < 21; x++) px(g, x, y, 1, 1, (x + y) % 2 ? '#5a7a3a' : '#7a5a3a');   // the kilt
      px(g, 6, 27, 20, 3, '#2b1d2a');
      for (let x = 8; x < 24; x += 2) px(g, x, 28, 1, 1, '#ffffff');                               // the title
    } },

    // a shopping bag with a heart on it: anything he wants
    wish: { name: 'ANYTHING YOU WANT', draw(g) {
      px(g, 11, 3, 10, 2, INK); px(g, 10, 4, 2, 7, INK); px(g, 20, 4, 2, 7, INK);     // the handles
      px(g, 5, 9, 22, 20, INK); px(g, 6, 10, 20, 18, '#ff8fc7'); px(g, 6, 10, 20, 3, '#ffb3dc'); px(g, 6, 25, 20, 3, '#e86aa8');
      px(g, 11, 15, 4, 3, '#ffffff'); px(g, 17, 15, 4, 3, '#ffffff'); px(g, 10, 16, 12, 3, '#ffffff');   // a heart
      px(g, 11, 19, 10, 1, '#ffffff'); px(g, 12, 20, 8, 1, '#ffffff'); px(g, 13, 21, 6, 1, '#ffffff'); px(g, 14, 22, 4, 1, '#ffffff'); px(g, 15, 23, 2, 1, '#ffffff');
      px(g, 24, 5, 1, 3, '#f7c948'); px(g, 23, 6, 3, 1, '#f7c948');                    // a sparkle
    } },

    capsule: { name: 'CAPSULE', draw(g) {
      // clear top half (you can see the gold inside), pastel yellow bottom half
      for (let y = -11; y <= 11; y++) for (let x = -11; x <= 11; x++) {
        const d = x * x + y * y;
        if (d > 132) continue;
        let col = d > 110 ? INK : y < 0 ? '#dff3ff' : '#ffe08a';
        if (d <= 110 && y >= 0 && y < 2) col = '#f3c74f';           // soft seam, no dark band
        if (d <= 110 && y < 0 && (x - 1) * (x - 1) + (y + 3) * (y + 3) <= 14) col = '#f7c948';   // gold peeking through
        px(g, 16 + x, 16 + y, 1, 1, col);
      }
      px(g, 9, 9, 3, 2, '#ffffff'); px(g, 9, 11, 2, 1, '#ffffff');
      px(g, 22, 21, 3, 2, '#fff3c0');
      px(g, 25, 6, 1, 3, '#ffffff'); px(g, 24, 7, 3, 1, '#ffffff');
    } },
    capsuleOpen: { name: 'CAPSULE', draw(g) {
      for (let y = -9; y <= 0; y++) for (let x = -9; x <= 9; x++) if (x * x + y * y <= 81) px(g, 10 + x + Math.round(y * 0.3), 10 + y, 1, 1, x * x + y * y > 64 ? INK : '#dff3ff');
      for (let y = 0; y <= 9; y++) for (let x = -9; x <= 9; x++) if (x * x + y * y <= 81) px(g, 18 + x, 21 + y, 1, 1, x * x + y * y > 64 ? INK : '#ffe08a');
      for (const [x, y] of [[16, 14], [24, 10], [27, 16], [14, 18]]) { px(g, x, y - 1, 1, 3, '#f7c948'); px(g, x - 1, y, 3, 1, '#f7c948'); }
    } },

    // the gacha prize: a tiny, very round golden Bangbun seen from behind (look at that little butt)
    luckybun: { name: 'GOLDEN BANGBUN', draw(g) {
      const GOLD = '#e8b240', LIGHT = '#f7d36b', SHINE = '#fff6c0', DARK = '#b07a1c';
      const blob = (cx, cy, rx, ry, col) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x * x) / (rx * rx) + (y * y) / (ry * ry) <= 1) px(g, cx + x, cy + y, 1, 1, col); };
      // two tiny round ears peeking over the top
      blob(10, 5, 3, 3, INK); blob(22, 5, 3, 3, INK); blob(10, 5, 2, 2, GOLD); blob(22, 5, 2, 2, GOLD);
      // pudgy little arms poking out the sides (drawn first so the body overlaps them)
      blob(3, 19, 3, 3, INK); blob(29, 19, 3, 3, INK); blob(3, 19, 2, 2, GOLD); blob(29, 19, 2, 2, GOLD);
      px(g, 2, 18, 1, 1, LIGHT); px(g, 28, 18, 1, 1, LIGHT);
      // one big fat round blob of a body
      blob(16, 17, 14, 13, INK); blob(16, 17, 13, 12, GOLD);
      blob(10, 11, 5, 4, LIGHT); px(g, 7, 9, 3, 2, SHINE); px(g, 8, 8, 1, 1, SHINE);       // shiny highlight
      // the butt: two big round outlined cheeks with a crease down the middle
      blob(11, 23, 6, 5, INK); blob(21, 23, 6, 5, INK);
      blob(11, 23, 5, 4, GOLD); blob(21, 23, 5, 4, GOLD);
      px(g, 16, 18, 1, 10, INK);                                      // the crease
      blob(9, 21, 2, 1, LIGHT); blob(19, 21, 2, 1, LIGHT);            // shine on each cheek
      px(g, 8, 21, 1, 1, SHINE); px(g, 18, 21, 1, 1, SHINE);
      // a tiny round tail right on top
      blob(16, 16, 2, 2, INK); blob(16, 16, 1, 1, SHINE);
      // sparkles
      px(g, 2, 3, 1, 3, '#ffffff'); px(g, 1, 4, 3, 1, '#ffffff');
      px(g, 29, 6, 1, 3, SHINE); px(g, 28, 7, 3, 1, SHINE);
    } },

    // voucher icons
    food: { name: 'FOOD', draw(g) {
      // a big juicy burger, steam rising (outlined at the end)
      [6, 8, 9, 10, 10, 10].forEach((w, i) => px(g, 16 - w, 6 + i, 2 * w, 1, '#e8973a'));                 // top bun
      px(g, 11, 7, 7, 1, '#f5b45e'); px(g, 9, 8, 3, 1, '#f5b45e');
      for (const [x, y] of [[12, 8], [16, 7], [20, 9], [14, 10], [22, 11], [9, 11], [18, 11]]) px(g, x, y, 2, 1, '#fff3c4');   // sesame
      px(g, 5, 12, 22, 2, '#6fcf5a'); for (let x = 5; x < 27; x += 3) px(g, x, 14, 2, 1, '#6fcf5a');   // lettuce
      px(g, 6, 15, 20, 1, '#f7c948'); for (const x of [9, 17, 22]) { px(g, x, 16, 3, 1, '#f7c948'); px(g, x + 1, 17, 1, 1, '#f7c948'); }   // cheese
      px(g, 6, 16, 20, 4, '#6b3a22'); px(g, 8, 17, 6, 1, '#8b5032'); px(g, 17, 18, 5, 1, '#8b5032');   // patty
      for (const x of [9, 17, 22]) { px(g, x, 16, 3, 1, '#f7c948'); px(g, x + 1, 17, 1, 1, '#f7c948'); }
      px(g, 6, 20, 20, 2, '#e8973a'); px(g, 7, 22, 18, 1, '#e8973a'); px(g, 8, 20, 10, 1, '#f5b45e');   // bottom bun
      outline(g);
      for (const [x, y] of [[11, 0], [12, 1], [11, 2], [12, 3], [16, 0], [17, 1], [16, 2], [17, 3], [21, 0], [22, 1], [21, 2], [22, 3]]) px(g, x, y, 1, 1, '#b8c0cc');   // wisps of steam
    } },
    gamepad: { name: 'GAMES', draw(g) {
      // a chunky controller: grips, d-pad, four colored buttons (outlined at the end)
      px(g, 5, 10, 22, 10, '#5a3a90'); px(g, 4, 11, 24, 8, '#5a3a90');
      px(g, 3, 16, 9, 7, '#5a3a90'); px(g, 4, 23, 7, 1, '#5a3a90'); px(g, 20, 16, 9, 7, '#5a3a90'); px(g, 21, 23, 7, 1, '#5a3a90');
      px(g, 6, 10, 20, 1, '#7d5ab0'); px(g, 5, 11, 4, 1, '#7d5ab0');                                    // shine
      px(g, 6, 13, 8, 2, '#2b1d2a'); px(g, 9, 10, 2, 8, '#2b1d2a'); px(g, 7, 13, 6, 1, '#e8e0f8'); px(g, 9, 11, 1, 6, '#e8e0f8');   // d-pad
      px(g, 21, 11, 2, 2, '#6fe08a'); px(g, 24, 13, 2, 2, '#ff5a5f'); px(g, 21, 15, 2, 2, '#6cc6ff'); px(g, 18, 13, 2, 2, '#f7c948');   // buttons
      px(g, 13, 16, 2, 1, '#c9a8f0'); px(g, 17, 16, 2, 1, '#c9a8f0');                                     // select / start
      px(g, 11, 18, 3, 3, '#2b1d2a'); px(g, 12, 19, 1, 1, '#9a9ab0'); px(g, 18, 18, 3, 3, '#2b1d2a'); px(g, 19, 19, 1, 1, '#9a9ab0');   // sticks
      outline(g);
    } },
    kiss: { name: 'SMOOCHES', draw(g) {
      // big red lips and a couple of hearts floating up (outlined at the end)
      const L = ['....RRR......RRR....', '..RRRRRRR..RRRRRRR..', '.RRHHRRRRRRRRRRRRRR.', 'RRRRRRRRRRRRRRRRRRRR', 'RDDDDDDDDDDDDDDDDDDR',
                 'RRRRRRRRRRRRRRRRRRRR', '.RRRRRRRRRRRRRHHRRR.', '..RRRRRRRRRRRRRRRR..', '....RRRRRRRRRRRR....', '......RRRRRRRR......'];
      const H = ['.P.P.', 'PPPPP', 'PPPPP', '.PPP.', '..P..'], h = ['P.P', 'PPP', '.P.'];
      const C = { R: '#e0344a', D: '#8a1f2c', H: '#ff9aa8', P: '#ff5a8a' };
      const put = (rows, ox, oy) => rows.forEach((r, j) => [...r].forEach((v, i) => { if (C[v]) px(g, ox + i, oy + j, 1, 1, C[v]); }));
      put(L, 6, 15); put(H, 21, 3); put(h, 26, 9); put(h, 9, 7);
      outline(g);
    } },

    // Lenny's secret stash: a HUGE pile of dog treats
    treats: { name: 'SECRET TREAT STASH', draw(g) {
      // bone-shaped biscuit at (x, y), horizontal or tilted
      const bone = (x, y, col, tilt) => {
        const o = tilt ? 1 : 0;
        px(g, x - 1, y - 1, 10, 5, INK);
        px(g, x - 2, y - 2 + o, 4, 4, INK); px(g, x - 2, y + 1 - o, 4, 4, INK);
        px(g, x + 6, y - 2 - o, 4, 4, INK); px(g, x + 6, y + 1 + o, 4, 4, INK);
        px(g, x, y, 8, 3, col);
        px(g, x - 1, y - 1 + o, 2, 2, col); px(g, x - 1, y + 2 - o, 2, 2, col);
        px(g, x + 7, y - 1 - o, 2, 2, col); px(g, x + 7, y + 2 + o, 2, 2, col);
        px(g, x + 1, y, 5, 1, 'rgba(255,255,255,0.35)');
      };
      // snow dug out around it
      px(g, 1, 27, 30, 4, '#cfdaf0'); px(g, 3, 26, 26, 2, '#e8eef8');
      // a mountain of treats, back to front
      const T1 = '#e8b878', T2 = '#f5d29a', T3 = '#c98a4a', PINK = '#f2a7b3';
      [[3, 23, T1, 0], [12, 24, T3, 1], [21, 23, T2, 0],
       [6, 19, T2, 1], [15, 19, PINK, 0], [22, 18, T1, 1],
       [9, 14, T3, 0], [17, 13, T2, 1],
       [12, 8, T1, 0]].forEach(([x, y, c, t]) => bone(x, y, c, t));
      // little round kibble bits
      for (const [x, y] of [[2, 20], [28, 21], [5, 15], [26, 14], [10, 26], [24, 27], [20, 8]]) {
        px(g, x, y, 3, 3, INK); px(g, x, y, 2, 2, '#8a5a2b');
      }
      // sparkles
      px(g, 4, 6, 1, 3, '#ffffff'); px(g, 3, 7, 3, 1, '#ffffff');
      px(g, 27, 4, 1, 3, '#f7c948'); px(g, 26, 5, 3, 1, '#f7c948');
    } },
  };

  const cache = {};
  function canvas(key) {
    if (!cache[key]) {
      const a = ART[key] || ART.present, c = mk(32, 32);
      a.draw(c.getContext('2d'));
      cache[key] = c;
    }
    return cache[key];
  }
  const nameOf = key => (ART[key] || ART.present).name;
  return { canvas, nameOf, keys: Object.keys(ART) };
})();
