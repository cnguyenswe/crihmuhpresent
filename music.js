// Gentle instrumental chiptune music (public-domain carols), made with WebAudio.
//   'jingle'  - Jingle Bells, while he walks around town
//   'silent'  - Silent Night, for the cozy ending
// Press M (or the music button) to turn it on/off.
XM.music = (() => {
  'use strict';

  // note name -> frequency ("C4" is middle C, "R" is a rest)
  function freq(n) {
    const m = /^([A-G])(#?)(\d)$/.exec(n);
    if (!m) return 0;
    const semi = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] ? 1 : 0);
    return 440 * Math.pow(2, ((+m[3] + 1) * 12 + semi - 69) / 12);
  }
  // "E5 1 G5 .5 | ..." -> [{ f, beats }]
  const parse = s => s.replace(/\|/g, ' ').trim().split(/\s+/).reduce((out, tok, i, arr) => {
    if (i % 2 === 0) out.push({ f: freq(tok), beats: parseFloat(arr[i + 1]) });
    return out;
  }, []);
  // bass: one arpeggio pattern per bar, from a list of chords
  const CHORD = {
    C: ['C3', 'G3', 'E4'], F: ['F2', 'C3', 'A3'], G: ['G2', 'D3', 'B3'],
  };
  function bassLine(chords, beatsPerBar) {
    const out = [];
    chords.split(' ').forEach(ch => {
      const [r, f5, t3] = CHORD[ch];
      const pattern = beatsPerBar === 4 ? [r, f5, t3, f5] : [r, f5, t3];
      pattern.forEach(n => out.push({ f: freq(n), beats: 1 }));
    });
    return out;
  }

  const SONGS = {
    jingle: {
      bpm: 150,
      voices: [
        { type: 'square', vol: 0.022, notes: parse(`
          E5 1 E5 1 E5 2 | E5 1 E5 1 E5 2 | E5 1 G5 1 C5 1.5 D5 .5 | E5 4 |
          F5 1 F5 1 F5 1.5 F5 .5 | F5 1 E5 1 E5 1 E5 .5 E5 .5 | E5 1 D5 1 D5 1 E5 1 | D5 2 G5 2 |
          E5 1 E5 1 E5 2 | E5 1 E5 1 E5 2 | E5 1 G5 1 C5 1.5 D5 .5 | E5 4 |
          F5 1 F5 1 F5 1.5 F5 .5 | F5 1 E5 1 E5 1 E5 .5 E5 .5 | G5 1 G5 1 F5 1 D5 1 | C5 4 |
          R 4 | R 4`) },
        { type: 'triangle', vol: 0.05, notes: bassLine('C C C C F C G G C C C C F C G C C C', 4) },
        // little sleigh-bell ticks on every beat
        { type: 'square', vol: 0.006, bell: true, notes: Array.from({ length: 72 }, () => ({ f: 2637, beats: 1 })) },
      ],
    },
    silent: {
      bpm: 84,
      voices: [
        { type: 'triangle', vol: 0.07, notes: parse(`
          G4 1.5 A4 .5 G4 1 | E4 3 | G4 1.5 A4 .5 G4 1 | E4 3 |
          D5 2 D5 1 | B4 3 | C5 2 C5 1 | G4 3 |
          A4 2 A4 1 | C5 1.5 B4 .5 A4 1 | G4 1.5 A4 .5 G4 1 | E4 3 |
          A4 2 A4 1 | C5 1.5 B4 .5 A4 1 | G4 1.5 A4 .5 G4 1 | E4 3 |
          D5 2 D5 1 | F5 1.5 D5 .5 B4 1 | C5 3 | E5 3 |
          C5 1 G4 1 E4 1 | G4 1.5 F4 .5 D4 1 | C4 3 | R 3`) },
        { type: 'triangle', vol: 0.04, notes: bassLine('C C C C G G C C F F C C F F C C G G C C C G C C', 3) },
      ],
    },
  };

  let ctx = null, master = null, timer = null, song = null, voices = [];
  let muted = localStorage.getItem('xmas-music-muted') === '1';

  function ensure() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 1;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
  }

  function playNote(v, f, t, dur) {
    if (!f) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = v.type;
    o.frequency.value = f;
    const len = v.bell ? 0.05 : dur * 0.9;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v.vol, t + 0.01);
    g.gain.setValueAtTime(v.vol * 0.7, t + Math.min(0.08, len * 0.5));
    g.gain.linearRampToValueAtTime(0, t + len);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + len + 0.02);
  }

  // schedule a little ahead of time so the music never stutters
  function tick() {
    if (!song) return;
    const beat = 60 / song.bpm;
    for (const v of voices) {
      while (v.next < ctx.currentTime + 0.2) {
        const n = v.def.notes[v.i];
        playNote(v.def, n.f, v.next, n.beats * beat);
        v.next += n.beats * beat;
        v.i = (v.i + 1) % v.def.notes.length;
      }
    }
  }

  function play(name) {
    ensure();
    if (song === SONGS[name]) return;
    song = SONGS[name];
    const start = ctx.currentTime + 0.1;
    voices = song.voices.map(def => ({ def, i: 0, next: start }));
    if (!timer) timer = setInterval(tick, 40);
  }
  function stop() { song = null; voices = []; }

  function setMuted(m) {
    muted = m;
    localStorage.setItem('xmas-music-muted', m ? '1' : '0');
    if (master) master.gain.setTargetAtTime(m ? 0 : 1, ctx.currentTime, 0.05);
  }
  return { play, stop, toggle: () => setMuted(!muted), get muted() { return muted; } };
})();
