// Screens, controls, dialog boxes and the main loop.
(() => {
  'use strict';
  const { CFG, sfx, snow, px, mk } = XM;
  const ch = CFG.characters, story = CFG.story;
  const $ = id => document.getElementById(id);

  const cv = $('scene'), ctx = cv.getContext('2d');
  let P = 4, W = 0, H = 0;
  const state = { screen: 'title', busy: false };
  const world = XM.world;

  // ============ sizing ============
  let endBand = 60, endMode = false;
  function resize() {
    // the ending: the words get the top ~third, and the whole room is drawn as big as it fits below them
    // (in quarter steps, so it can fill the screen instead of jumping between x3 and x4)
    const endHead = Math.max(170, Math.min(innerHeight * 0.32, 320));
    P = endMode ? Math.max(2, Math.floor(Math.min(innerWidth / 400, (innerHeight - endHead - 12) / 176) * 4) / 4)
                : Math.max(2, Math.floor(Math.min(innerWidth / 115, innerHeight / 125)));
    W = Math.ceil(innerWidth / P);
    H = Math.ceil(innerHeight / P);
    cv.width = W; cv.height = H;
    cv.style.width = W * P + 'px';
    cv.style.height = H * P + 'px';
    ctx.imageSmoothingEnabled = false;
    XM.scene.resize(W, H);
    world.resize(W, H);
    snow.reset(W, H);
    // the title text lives only in the space above the characters' heads
    document.documentElement.style.setProperty('--top-h', Math.max(80, (XM.scene.charTop() - 4) * P) + 'px');
    // the ending: text in the dark band on top, the cozy room below it
    endBand = endMode ? Math.ceil(endHead / P) : Math.max(26, Math.min(H - 190, 100));
    document.documentElement.style.setProperty('--end-h', endBand * P + 'px');
  }

  // ============ titles with waving candy-cane letters ============
  function wavy(el, text) {
    el.textContent = '';
    let n = 0;
    text.split(' ').forEach((word, wi) => {
      if (wi) el.appendChild(document.createTextNode(' '));
      const w = document.createElement('span');
      w.className = 'word';
      for (const letter of word) {
        const s = document.createElement('span');
        s.className = `ch outlined c${n % 3}`;
        s.style.animationDelay = `${(n * 0.09).toFixed(2)}s`;
        s.textContent = letter;
        w.appendChild(s);
        n++;
      }
      el.appendChild(w);
    });
  }
  document.title = CFG.title;
  wavy($('game-title'), CFG.title);
  wavy($('end-title'), CFG.endTitle);
  $('end-text').textContent = CFG.endText;

  // ============ screens ============
  function show(screen, after, mid) {
    if (screen === 'title') { XM.music.play('silent'); playTitleSong(); }
    if (state.busy) return;
    state.busy = true;
    $('wipe').classList.add('on');
    setTimeout(() => {
      if (mid) mid();
      document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
      $(`${screen}-screen`).classList.add('active');
      state.screen = screen;
      if ((screen === 'end') !== endMode) { endMode = screen === 'end'; resize(); }
      $('wipe').classList.remove('on');
      setTimeout(() => { state.busy = false; if (after) after(); }, 240);
    }, 240);
  }

  // ============ dialog ============
  const dlg = { open: false, queue: [], done: null, full: '', shown: 0, lastBlip: 0 };
  const fill = s => s.replace(/\{(\w+)\}/g, (m, k) => {
    const v = { boy: ch.boy.name, girl: ch.girl.name, dog: ch.dog.name, total: world.total, found: world.found, left: world.total - world.found }[k];
    return v === undefined ? m : v;
  });
  function say(lines, done) {
    dlg.queue = lines.slice();
    dlg.done = done || null;
    dlg.open = true;
    $('dialog').classList.remove('hidden');
    $('game-screen').classList.add('talking');
    nextLine();
  }
  // the pixel picture that pops up when he gets something
  const itemCtx = $('item-canvas').getContext('2d');
  function showItem(key) {
    const pop = $('item-pop');
    if (!key) { pop.classList.add('hidden'); return; }
    itemCtx.clearRect(0, 0, 32, 32);
    itemCtx.drawImage(XM.ITEMS.canvas(key), 0, 0);
    $('item-name').textContent = XM.ITEMS.nameOf(key);
    pop.classList.add('hidden');
    void pop.offsetWidth;               // restart the pop animation
    pop.classList.remove('hidden');
  }
  function nextLine() {
    if (!dlg.queue.length) {
      dlg.open = false;
      showItem(null);
      $('dialog').classList.add('hidden');
      $('game-screen').classList.remove('talking');
      const d = dlg.done; dlg.done = null;
      if (d) d();
      return;
    }
    const line = dlg.queue.shift();
    const who = $('dlg-who');
    const label = line.label || (line.who ? ch[line.who].name : '');
    who.textContent = fill(label);
    who.className = 'who ' + (line.who || 'gift');
    who.style.display = label ? '' : 'none';
    showItem(line.item);
    if (line.inv) addToInv(line.inv);
    dlg.full = fill(line.text);
    dlg.shown = 0;
    $('dlg-text').textContent = '';
    $('dialog').classList.remove('done');
  }
  function advance() {
    if (dlg.shown < dlg.full.length) {
      // first press: show the whole line right away (don't leave it half typed)
      dlg.shown = dlg.full.length;
      $('dlg-text').textContent = dlg.full;
      $('dialog').classList.add('done');
      return;
    }
    sfx.next();
    nextLine();
  }
  function tickDialog(dt) {
    if (!dlg.open || dlg.shown >= dlg.full.length) return;
    dlg.shown = Math.min(dlg.full.length, dlg.shown + dt * 48);
    $('dlg-text').textContent = dlg.full.slice(0, Math.floor(dlg.shown));
    if (dlg.shown - dlg.lastBlip > 3 || dlg.shown < dlg.lastBlip) { dlg.lastBlip = dlg.shown; sfx.blip(); }
    if (dlg.shown >= dlg.full.length) $('dialog').classList.add('done');
  }

  // ============ game flow ============
  function updateHud() { $('count').textContent = `${world.found}/${world.total}`; }

  // the inventory bar: one slot per thing to pick up, filled in as he gets them
  const inv = [];
  world.inv = inv;   // so the world knows what's left to put away at home
  // highlight a slot (hover, tap, or I on the keyboard) to see what it is
  let invSel = -1;
  function showInvSel(i) {
    invSel = i;
    const el = $('inventory');
    el.querySelectorAll('.inv-slot').forEach((s, k) => s.classList.toggle('sel', k === i));
    const label = el.querySelector('.inv-label');
    if (label) { label.textContent = i >= 0 && inv[i] ? XM.ITEMS.nameOf(inv[i]) : ''; label.classList.toggle('on', i >= 0 && !!inv[i]); }
  }
  function renderInv(popLast) {
    const el = $('inventory');
    el.innerHTML = '';
    const label = document.createElement('div');
    label.className = 'inv-label';
    el.appendChild(label);
    for (let i = 0; i < world.total; i++) {
      const slot = document.createElement('div');
      slot.className = 'inv-slot';
      if (inv[i]) {
        slot.classList.add('full');
        slot.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') showInvSel(i); });
        slot.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && invSel === i) showInvSel(-1); });
        slot.addEventListener('click', e => { e.stopPropagation(); showInvSel(invSel === i ? -1 : i); });
        // pop once: drop the class when it's done, or it replays every time the bar reappears after talking
        if (popLast && i === inv.length - 1) {
          slot.classList.add('new');
          slot.addEventListener('animationend', () => slot.classList.remove('new'), { once: true });
        }
        const c = document.createElement('canvas');
        c.width = c.height = 32;
        c.getContext('2d').drawImage(XM.ITEMS.canvas(inv[i]), 0, 0);
        slot.appendChild(c);
      }
      el.appendChild(slot);
    }
    if (invSel >= inv.length) invSel = -1;
    showInvSel(invSel);
  }
  function addToInv(key) { inv.push(key); renderInv(true); }

  // shops: the H buildings are 'shop0', 'shop1', ... in map order
  const placeOf = key => (key && key.startsWith('shop') ? story.shops[+key.slice(4)] : null);
  const keeperLines = (lines, place) => (lines || []).map(l => (l.who === 'keeper' ? { ...l, label: place.keeper } : l));
  world.on.secretFound = () => say(story.secretFound, () => world.endSecret());
  world.on.leave = () => {
    sfx.open();
    show('game', () => {
      if (!world.bowieReady) return;
      world.bowieReady = false;
      sfx.blip();
      say(story.bowie, () => askPatch());
    }, () => world.leave());
  };

  // the funky eye-patch: pick whether to wear it, then toggle it any time
  let patchAsk = false;
  function setPatch(on) {
    world.eyepatch = on;
    $('patch-label').textContent = on ? 'ON' : 'OFF';
    $('patch-btn').classList.toggle('off', !on);
  }
  let patchSel = 0;   // 0 = WEAR IT, 1 = NOT NOW
  function showPatchSel() {
    $('patch-yes').classList.toggle('sel', patchSel === 0);
    $('patch-no').classList.toggle('sel', patchSel === 1);
  }
  function askPatch() {
    patchAsk = true; patchSel = 0; showPatchSel();
    $('patch-choice').classList.remove('hidden');
  }
  function answerPatch(on) {
    if (!patchAsk) return;
    patchAsk = false;
    $('patch-choice').classList.add('hidden');
    setPatch(on);
    $('patch-btn').classList.remove('hidden');
    on ? sfx.pickup() : sfx.blip();
    world.ghostAway();
    say(story.bowieBye || []);
  }
  $('patch-yes').addEventListener('click', e => { e.stopPropagation(); answerPatch(true); });
  $('patch-no').addEventListener('click', e => { e.stopPropagation(); answerPatch(false); });
  $('patch-btn').addEventListener('click', e => { e.stopPropagation(); setPatch(!world.eyepatch); sfx.blip(); $('patch-btn').blur(); });

  // Lenny runs out to meet him after 3 presents
  world.on.dogRun = () => { if (story.dogRun && story.dogRun.length) say(story.dogRun); };
  world.on.dogMeet = () => say(story.dogMeet);

  // the Spotify song on the title screen: loaded on the title, unloaded (which stops it) on START
  // ============ the title song (YouTube) ============
  const song = { player: null, ready: false, want: false };
  // our own volume slider under the TV (YouTube's own one hides as soon as the mouse leaves its speaker icon)
  const songVol = () => { const v = parseInt(localStorage.getItem('xmas-title-vol'), 10); return isNaN(v) ? (CFG.titleSongVolume ?? 25) : v; };
  $('title-vol').value = songVol();
  $('title-vol').addEventListener('input', e => {
    const v = +e.target.value;
    localStorage.setItem('xmas-title-vol', String(v));
    if (song.ready) { song.player.setVolume(v); if (v > 0 && song.player.isMuted()) song.player.unMute(); }
  });
  for (const ev of ['click', 'pointerdown', 'keydown']) $('title-vol').addEventListener(ev, e => e.stopPropagation());   // (so it doesn't start the game)
  $('title-vol').addEventListener('change', e => e.target.blur());
  // backup: Spotify's own player, for when YouTube won't play the video here
  function useSpotify() {
    song.ready = false;
    if (!CFG.titleSongSpotify) { $('title-song').classList.add('hidden'); return; }
    $('title-song').classList.add('spotify');
    $('title-song').querySelector('.title-song-label').innerHTML = '&#9834; press play!';
    $('title-song').querySelector('.title-song-screen').innerHTML =
      `<iframe src="${CFG.titleSongSpotify}" height="80" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" title="Song on Spotify"></iframe>`;
  }
  // YouTube won't play in a page opened straight from a file, so skip it there
  if (!location.protocol.startsWith('http')) useSpotify();
  else if (CFG.titleSongYouTube) {
    window.onYouTubeIframeAPIReady = () => {
      song.player = new YT.Player('title-song-player', {
        videoId: CFG.titleSongYouTube,
        width: '100%', height: '100%',
        playerVars: { playsinline: 1, rel: 0, loop: 1, playlist: CFG.titleSongYouTube, origin: location.origin },
        events: {
          onReady: () => { song.ready = true; song.player.setVolume(songVol()); if (song.want) song.player.playVideo(); },
          // the video refused to play here: hide the TV instead of showing a broken box
          onError: useSpotify,
        },
      });
    };
    const api = document.createElement('script');
    api.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(api);
  } else useSpotify();
  $('title-song').addEventListener('click', e => e.stopPropagation());   // clicking the player shouldn't start the game
  function playTitleSong() {
    song.want = true;
    if (song.ready) { song.player.setVolume(songVol()); song.player.seekTo(0, true); song.player.playVideo(); }
  }
  function stopTitleSong() {
    song.want = false;
    if (song.ready) song.player.pauseVideo();
  }

  // the first "tap to open" screen: that tap is what lets the song play
  let splashOn = true;
  {
    const g = $('splash-gift').getContext('2d');
    g.drawImage(XM.ITEMS.canvas('present'), 0, 0);
  }
  function openSplash() {
    if (!splashOn) return;
    splashOn = false;
    $('splash').classList.add('gone');
    sfx.open();
    playTitleSong();
  }
  $('splash').addEventListener('click', e => { e.stopPropagation(); openSplash(); });

  function startGame() {
    sfx.start();
    stopTitleSong();
    XM.music.play('town');
    world.reset();
    homeSeen = false;
    updateHud();
    inv.length = 0;
    renderInv();
    patchAsk = false;
    $('patch-choice').classList.add('hidden');
    $('patch-btn').classList.add('hidden');
    setPatch(false);
    show('game', () => say(story.intro));
  }

  let homeSeen = false;   // been through the front door yet this game?
  function interact() {
    const r = world.interact();
    if (!r) return;
    if (r.type === 'present') {
      updateHud();
      const msg = story.smallPresents[r.k - 1] || 'A little present!';
      const lines = [{ label: `ITEM ${r.n}/${world.total}`, text: msg, item: 'present', inv: 'present' }];
      if (world.found >= world.total) lines.push(...story.allFound);
      say(lines);
    } else if (r.type === 'enter') {
      sfx.open();
      const place = placeOf(r.to);
      const lines = r.to === 'home' ? (homeSeen ? null : story.enterHome) : place && place.enter;   // the "I'm home!" bit only plays the first time
      if (r.to === 'home') homeSeen = true;
      show('game', () => { if (lines) say(keeperLines(lines, place)); }, () => world.enter(r.to));
    } else if (r.type === 'shop') {
      const place = placeOf(r.place);
      if (r.first) {
        updateHud();
        const lines = [
          ...keeperLines(place.lines, place),
          { label: `ITEM ${r.n}/${world.total}`, text: place.gift, item: place.item || 'present', inv: place.item || 'present' },
          ...keeperLines(place.got || [], place),
        ];
        if (world.found >= world.total) lines.push(...story.allFound);
        say(lines);
      } else {
        say(keeperLines(place.after || [], place));
      }
    } else if (r.type === 'notYet') {
      say(story.notYet);
    } else if (r.type === 'home') {
      say(story.home, () => { sfx.win(); openGifts(); });
    } else if (r.type === 'dogFollow') {
      // a new reaction the first few times, then the rest take turns
      const sets = story.dogPets || [], first = 4, n = (r.n || 1) - 1;
      const set = n < sets.length ? sets[n] : sets[first + ((n - first) % Math.max(1, sets.length - first))];
      if (set) say(set);
    } else if (r.type === 'look') {
      const lines = (r.home && (story.homeLook || {})[r.look]) || (story.look || {})[r.look] || [];
      if (lines.length) say([lines[r.i % lines.length]]);
    } else if (r.type === 'putaway') {
      // put it in its spot at home (any order); once everything's away, she's ready
      const lines = ((story.putaway || {})[r.spot]) || [];
      world.place(r.spot);
      const k = inv.indexOf(world.PUT[r.spot]);
      if (k >= 0) inv.splice(k, 1);
      renderInv();
      sfx.pickup();
      say(world.allPut() ? [...lines, ...((story.putaway || {}).done || [])] : lines);
    } else if (r.type === 'dogSleep') {
      say(story.dogSleep || []);
    } else if (r.type === 'pray') {   // on his knees before Braveheart
      world.pray(true);
      say(story.pray || [], () => world.pray(false));
    } else if (r.type === 'stage') {
      const con = story.concert || {};
      if (r.first) {   // he throws his shirt into the crowd... and there's a poster rolled up in it
        say([...(con.stage || []), ...(con.toss || [])], () => world.throwShirt(() => {
          updateHud(); sfx.pickup();
          const lines = [{ label: `ITEM ${r.n}/${world.total}`, text: con.poster, item: 'poster', inv: 'poster' }, ...(con.posterGot || [])];
          if (world.found >= world.total) lines.push(...story.allFound);
          say(lines);
        }));
      } else say(con.stage || []);
    } else if (r.type === 'fan') {
      const line = (story.fans || [])[r.i];
      if (line) say([line]);
    } else if (r.type === 'practice') {
      say(((story.concert || {}).practice) || []);
    } else if (r.type === 'nerd') {
      say(story.nerd || []);
    } else if (r.type === 'shopper') {
      const line = ((story.shoppers || {})[r.kind] || [])[r.i];
      if (line) say([line]);
    } else if (r.type === 'npc') {
      const line = (story.npcs || [])[r.i];
      if (line) say([line]);
    } else if (r.type === 'snowman') {
      const line = (story.snowman || [])[r.i];
      if (line) say([line]);
    } else if (r.type === 'gacha') {
      updateHud();
      sfx.blip();
      say(story.gachaStart, () => dropCapsule(r.n));
    } else if (r.type === 'dogSecret') {
      say(story.secretStart, () => world.startSecret());
    } else if (story[r.type]) {
      say(story[r.type]);
    }
  }

  // ============ the gacha capsule ============
  const capsule = { open: false, busy: false, n: 0 };   // busy: from the drop until the prize text is up (no walking off mid-animation)
  const capCtx = $('capsule-canvas').getContext('2d');
  function drawCapsule(key) { capCtx.clearRect(0, 0, 32, 32); capCtx.drawImage(XM.ITEMS.canvas(key), 0, 0); }
  function dropCapsule(n) {
    Object.assign(capsule, { open: true, busy: true, n });
    drawCapsule('capsule');
    $('capsule').classList.remove('opened', 'hidden');
    sfx.bump();
  }
  function crackCapsule() {
    if (!capsule.open) return;
    capsule.open = false;
    sfx.open();
    drawCapsule('capsuleOpen');
    $('capsule').classList.add('opened');
    setTimeout(() => {
      $('capsule').classList.add('hidden');
      capsule.busy = false;
      const lines = [
        { label: `ITEM ${capsule.n}/${world.total}`, text: story.gachaPrize, item: 'luckybun', inv: 'luckybun' },
        ...story.gachaGot,
      ];
      if (world.found >= world.total) lines.push(...story.allFound);
      say(lines);
    }, 550);
  }
  $('capsule').addEventListener('click', e => { e.stopPropagation(); crackCapsule(); });

  // ============ opening the real presents (by the fire, in any order) ============
  const gifts = { sel: 0, opened: [], card: false, last: -1, t: 0, age: 0, landed: 0 };
  const giftCanvas = $('gift-canvas'), gctx = giftCanvas.getContext('2d');
  const GW = 120, GH = 44, FLOOR = 40;
  const BOX_COLORS = [['#d93b45', '#f7c948'], ['#3f9d5d', '#ffffff'], ['#9b6bd6', '#f7c948'], ['#4f7fd9', '#ffffff']];   // red, green, purple, blue (left to right)
  const BOX_SIZE = { small: [12, 11], medium: [20, 14], big: [26, 19], long: [32, 11], tall: [20, 27], square: [26, 19] };   // [width, height]
  const boxX = i => {   // center of each box: side by side by their real widths (the lids stick out 1px each side), 4px apart
    const ws = CFG.realPresents.map(g => (BOX_SIZE[g.size] || BOX_SIZE.medium)[0] + 2), gap = 4;
    let x = Math.floor((GW - ws.reduce((a, b) => a + b, 0) - gap * (ws.length - 1)) / 2);
    for (let k = 0; k < i; k++) x += ws[k] + gap;
    return x + Math.floor(ws[i] / 2);
  };

  function openGifts() {
    Object.assign(gifts, { sel: 0, opened: CFG.realPresents.map(() => false), card: false, last: -1, t: 0, age: 0, landed: 0, readyAt: performance.now() + 700 + CFG.realPresents.length * 450 });
    show('gifts', updateGiftText);
  }
  function updateGiftText() {
    const n = gifts.opened.filter(Boolean).length, total = gifts.opened.length;
    $('gift-count').textContent = `${n} / ${total} opened`;
    if (!gifts.card) $('gift-card').classList.add('hidden');
    $('gift-hint').textContent = gifts.card
      ? (n === total ? 'SPACE to finish' : 'SPACE to pick the next one')
      : (n === 0 ? 'pick a present! (click it, or A/D + SPACE)' : 'pick another one!');
  }
  function openBox(i) {
    const list = CFG.realPresents;
    if (gifts.opened[i]) { sfx.bump(); return; }
    gifts.sel = i;
    gifts.opened[i] = true;
    gifts.last = i;
    gifts.t = 0;
    gifts.card = true;
    sfx.open();
    const g = list[i];
    $('gift-name').textContent = fill(g.name);
    $('gift-note').textContent = fill(g.note);
    $('gift-value').textContent = g.value || '';
    $('gift-fine').textContent = fill(g.fine || '');
    $('gift-serial').textContent = `No. 1225-0${i + 1}`;
    $('gift-card').dataset.theme = g.theme || g.icon || 'food';
    const icon = $('voucher-icon').getContext('2d');
    icon.clearRect(0, 0, 32, 32);
    icon.drawImage(XM.ITEMS.canvas(g.icon || 'present'), 0, 0);
    $('gift-card').classList.remove('hidden');
    for (let k = 0; k < 40; k++) confetti.push({ x: boxX(i), y: FLOOR - 12, vx: (Math.random() - 0.5) * 50, vy: -20 - Math.random() * 40, c: XM.LIGHT_COLORS[k % 5], life: 1.6 });
    updateGiftText();
  }
  // SPACE / click: put the voucher away, or open the selected present
  function giftAction(i) {
    if (performance.now() < gifts.readyAt) return;   // wait until they've all popped in
    if (gifts.card) {
      gifts.card = false;
      if (gifts.opened.every(Boolean)) { sfx.win(); show('end', null, startEnding); return; }
      sfx.next();
      gifts.sel = gifts.opened.findIndex(o => !o);
      updateGiftText();
      return;
    }
    openBox(i === undefined ? gifts.sel : i);
  }
  function moveGiftSel(d) {
    if (gifts.card) return;
    const n = gifts.opened.length;
    gifts.sel = (gifts.sel + d + n) % n;
    sfx.blip();
  }
  // clicking a box opens that one
  giftCanvas.addEventListener('click', e => {
    e.stopPropagation();
    if (state.busy) return;
    if (gifts.card) { giftAction(); return; }
    const r = giftCanvas.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width * GW;
    let best = 0;
    CFG.realPresents.forEach((_, i) => { if (Math.abs(boxX(i) - x) < Math.abs(boxX(best) - x)) best = i; });
    giftAction(best);
  });

  // the presents, all different sizes; the selected one bobs, opened ones sit open with a glow
  const confetti = [];
  function drawGift(dt) {
    const c = gctx;
    gifts.t += dt;
    gifts.age += dt;
    c.clearRect(0, 0, GW, GH);
    CFG.realPresents.forEach((g, i) => {
      // the boxes pop in one at a time, dropping in with a little bounce
      const start = 0.3 + i * 0.45, k = (gifts.age - start) / 0.35;
      if (k < 0) return;
      if (k >= 1 && gifts.landed <= i) { gifts.landed = i + 1; sfx.blip(); }
      const drop = k < 1 ? -Math.round((1 - k) * (1 - k) * 34) : (k < 1.5 ? -Math.round(Math.sin((k - 1) * 2 * Math.PI) * 2) : 0);
      const [w, h] = BOX_SIZE[g.size] || BOX_SIZE.medium;
      const [col, rib] = BOX_COLORS[i % BOX_COLORS.length];
      const sel = i === gifts.sel && !gifts.card && gifts.landed >= CFG.realPresents.length;
      const open = gifts.opened[i];
      const hop = sel && !open ? Math.round(Math.abs(Math.sin(gifts.t * 5)) * -2) : 0;
      const x = boxX(i) - Math.floor(w / 2), y = FLOOR - h + hop + drop;
      px(c, x - 1, FLOOR + 1, w + 2, 2, 'rgba(0,0,0,0.25)');
      // box
      px(c, x, y, w, h, '#2b1d2a');
      px(c, x + 1, y + 1, w - 2, h - 2, col);
      px(c, x + 1, y + h - 4, w - 2, 3, 'rgba(0,0,0,0.15)');
      px(c, x + Math.floor(w / 2) - 1, y + 1, 2, h - 2, rib);
      if (!open) {
        // lid + bow
        const ly = y - 4;
        px(c, x - 1, ly, w + 2, 5, '#2b1d2a');
        px(c, x, ly + 1, w, 3, col);
        px(c, x + Math.floor(w / 2) - 1, ly + 1, 2, 3, rib);
        const bx = x + Math.floor(w / 2);
        px(c, bx - 5, ly - 3, 4, 3, rib); px(c, bx + 1, ly - 3, 4, 3, rib);
        px(c, bx - 4, ly - 2, 2, 1, '#2b1d2a'); px(c, bx + 2, ly - 2, 2, 1, '#2b1d2a');
      } else {
        // lid tipped over beside the box, and a little glow
        const lx = x + w - 2, ly = FLOOR - 4;
        px(c, lx, ly, 8, 4, '#2b1d2a'); px(c, lx + 1, ly + 1, 6, 2, col);
        px(c, x + 1, y + 1, w - 2, 2, '#3a2a30');
        for (let k = 0; k < 3; k++) px(c, x + 2 + k * Math.floor((w - 4) / 2), y - 2 - ((Math.floor(gifts.t * 6) + k) % 3), 1, 1, '#fff3b0');
      }
      // gold arrow over the one he's choosing
      if (sel && !open) {
        const ax = boxX(i), ay = y - 12 + Math.round(Math.sin(gifts.t * 6));
        px(c, ax - 4, ay - 1, 9, 2, '#2b1d2a'); px(c, ax - 3, ay + 1, 7, 1, '#2b1d2a'); px(c, ax - 2, ay + 2, 5, 1, '#2b1d2a'); px(c, ax - 1, ay + 3, 3, 1, '#2b1d2a'); px(c, ax, ay + 4, 1, 1, '#2b1d2a');
        px(c, ax - 3, ay, 7, 1, '#f7c948'); px(c, ax - 2, ay + 1, 5, 1, '#f7c948'); px(c, ax - 1, ay + 2, 3, 1, '#f7c948'); px(c, ax, ay + 3, 1, 1, '#f7c948');
      }
    });
    for (let i = confetti.length - 1; i >= 0; i--) {
      const p = confetti[i];
      p.vy += 60 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
      if (p.life <= 0) { confetti.splice(i, 1); continue; }
      px(c, Math.round(p.x), Math.round(p.y), 1, 1, p.c);
    }
  }

  // ============ input ============
  const input = { up: false, down: false, left: false, right: false };
  const KEYS = { w: 'up', a: 'left', s: 'down', d: 'right', arrowup: 'up', arrowleft: 'left', arrowdown: 'down', arrowright: 'right' };

  addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if (splashOn) { if (!e.repeat) { e.preventDefault(); openSplash(); } return; }
    if (k === 'm' && !e.repeat) toggleMusic();
    if (KEYS[k]) { input[KEYS[k]] = true; if (k.startsWith('arrow')) e.preventDefault(); }
    if (state.busy || e.repeat) return;
    if (patchAsk) {
      if (KEYS[k] === 'left' || KEYS[k] === 'right' || KEYS[k] === 'up' || KEYS[k] === 'down' || k === 'tab') { e.preventDefault(); patchSel = 1 - patchSel; showPatchSel(); sfx.blip(); }
      else if (k === 'enter' || k === ' ' || k === 'f') { e.preventDefault(); answerPatch(patchSel === 0); }
      else if (k === 'y') answerPatch(true);
      else if (k === 'n' || k === 'escape') answerPatch(false);
      return;
    }
    if (state.screen === 'game' && !dlg.open && inv.length && k === 'i') { showInvSel(invSel + 1 < inv.length ? invSel + 1 : -1); sfx.blip(); return; }
    if (state.screen === 'game' && k === 'escape' && invSel >= 0) { showInvSel(-1); return; }
    if (state.screen === 'game' && k === 'e' && !dlg.open && !$('patch-btn').classList.contains('hidden')) { setPatch(!world.eyepatch); sfx.blip(); return; }
    if (state.screen === 'title' && (k === 'enter' || k === ' ' || k === 'f')) { e.preventDefault(); startGame(); }
    else if (state.screen === 'game') {
      if (capsule.open && (k === ' ' || k === 'f' || k === 'enter')) { e.preventDefault(); crackCapsule(); }
      else if (k === ' ') { e.preventDefault(); if (dlg.open) advance(); }
      else if (k === 'f' && !dlg.open && !capsule.busy && !world.tossing) interact();
    } else if (state.screen === 'gifts') {
      if (k === ' ' || k === 'enter' || k === 'f') { e.preventDefault(); giftAction(); }
      else if (k === 'a' || k === 'arrowleft') moveGiftSel(-1);
      else if (k === 'd' || k === 'arrowright') moveGiftSel(1);
    }
    else if (state.screen === 'end' && !ending.midnight) { /* wait for midnight */ }
    else if (state.screen === 'end' && (k === 'enter' || k === ' ')) { e.preventDefault(); show('title'); }
  });
  addEventListener('keyup', e => { const k = e.key.toLowerCase(); if (KEYS[k]) input[KEYS[k]] = false; });
  addEventListener('blur', () => Object.keys(input).forEach(k => (input[k] = false)));

  // touch / mouse buttons
  document.querySelectorAll('#dpad [data-dir]').forEach(b => {
    const dir = b.dataset.dir;
    const on = e => { e.preventDefault(); input[dir] = true; b.classList.add('down'); };
    const off = () => { input[dir] = false; b.classList.remove('down'); };
    b.addEventListener('pointerdown', on);
    b.addEventListener('pointerup', off);
    b.addEventListener('pointerleave', off);
    b.addEventListener('pointercancel', off);
  });
  $('f-btn').addEventListener('pointerdown', e => { e.preventDefault(); if (!dlg.open && !state.busy) interact(); });
  $('dialog').addEventListener('pointerdown', e => { e.preventDefault(); if (dlg.open) advance(); });
  addEventListener('touchstart', () => document.body.classList.add('touch'), { once: true, passive: true });

  $('start-btn').addEventListener('click', e => { e.stopPropagation(); if (!state.busy) startGame(); });
  $('title-screen').addEventListener('click', () => { if (!state.busy) startGame(); });
  $('gifts-screen').addEventListener('click', () => { if (!state.busy) giftAction(); });   // anywhere else: open the selected one / continue
  $('again-btn').addEventListener('click', () => show('title'));

  // ============ music ============
  function updateMusicBtn() {
    $('music-btn').classList.toggle('off', XM.music.muted);
    $('music-label').textContent = XM.music.muted ? 'OFF' : 'ON';
  }
  function toggleMusic() {
    XM.music.toggle();
    if (!XM.music.muted) XM.music.play(state.screen === 'end' || state.screen === 'title' ? 'silent' : 'town');
    updateMusicBtn();
  }
  $('music-btn').addEventListener('click', e => { e.stopPropagation(); toggleMusic(); $('music-btn').blur(); });
  updateMusicBtn();
  // the volume slider: drag it to set how loud the music is (all the way left is silent)
  const vol = $('music-vol');
  vol.value = Math.round(XM.music.volume * 100);
  vol.addEventListener('input', () => {
    XM.music.setVolume(vol.value / 100);
    if (XM.music.muted && vol.value > 0) toggleMusic();   // turning it up switches the music back on
  });
  for (const ev of ['click', 'pointerdown', 'keydown']) vol.addEventListener(ev, e => e.stopPropagation());   // (so it doesn't also skip dialog or move him)
  vol.addEventListener('change', () => vol.blur());

  // ============ the cozy ending ============
  const ending = { t: 0, midnight: false, booms: 0 };
  const START_SEC = 50;   // the clock starts at 11:59:50, a 10 second countdown
  function startEnding() {
    Object.assign(ending, { t: 0, midnight: false, booms: 0 });
    $('end-screen').classList.add('waiting');
    $('end-clock').textContent = `11:59:${START_SEC} PM`;
    XM.music.play('silent');
  }
  function tickEnding(dt) {
    ending.t += dt;
    const sec = START_SEC + Math.floor(ending.t);
    if (!ending.midnight) {
      if (sec < 60) $('end-clock').textContent = `11:59:${sec} PM`;
      else {
        ending.midnight = true;
        $('end-clock').textContent = '12:00 AM';
        $('end-screen').classList.remove('waiting');
        sfx.win();
      }
    }
    const fw = ending.midnight ? ending.t - (60 - START_SEC) : -1;
    if (fw >= 0 && fw < 10 && Math.floor(fw / 0.8) >= ending.booms) { ending.booms++; sfx.boom(); }
    return fw;
  }

  // ============ main loop ============
  let last = performance.now(), T = 0;
  function loop(now) {
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));   // the first frame's timestamp can be a hair before 'last'
    last = now; T += dt;

    if (state.screen === 'game') {
      world.update(dt, input, dlg.open || state.busy || capsule.open || capsule.busy || patchAsk || world.tossing);
      world.draw(ctx, T);
      tickDialog(dt);
    } else if (state.screen === 'end') {
      world.drawCozy(ctx, T, tickEnding(dt), endBand + 3, true);   // waiting for midnight on the couch (a little gap under the button)
    } else if (state.screen === 'gifts') {
      world.drawCozy(ctx, T, -1, 'bottom');   // presents sit on the floor in front of everyone
    } else {
      XM.scene.draw(ctx, T, dt, { characters: state.screen !== 'gifts', hearts: false });
    }
    const inside = (state.screen === 'game' && world.indoors) || state.screen === 'end' || state.screen === 'gifts';
    if (!inside) snow.draw(ctx, dt, T);   // no snow inside!
    if (state.screen === 'gifts') drawGift(dt);

    requestAnimationFrame(loop);
  }

  addEventListener('resize', resize);
  resize();
  requestAnimationFrame(loop);
})();
