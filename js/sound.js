/* Sound: a tiny chiptune step sequencer (one groove per mood) plus SFX. All synthesised, no files. */
const Sound = (() => {
  let ac, master, music, sfx, on = true, noiseBuf;
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);   // MIDI note -> Hz
  const now = () => ac.currentTime;

  function init() {
    if (ac) { ac.resume(); return; }
    ac = new (window.AudioContext || window.webkitAudioContext)();
    // a gentle compressor glues the beat together and stops peaks from clipping
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -16; comp.ratio.value = 4; comp.attack.value = .005; comp.release.value = .2;
    comp.connect(ac.destination);
    master = ac.createGain(); master.gain.value = on ? .8 : 0; master.connect(comp);
    music = ac.createGain(); music.gain.value = .42; music.connect(master);
    sfx = ac.createGain(); sfx.gain.value = .7; sfx.connect(master);
    M.bus = music;
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  function tone(type, f, t, dur, vol, { bus = sfx, to, cutoff = 6000, q = 1, attack = .006, detune = 0 } = {}) {
    const o = ac.createOscillator(), fl = ac.createBiquadFilter(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = detune;
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur * .9);
    fl.type = "lowpass"; fl.frequency.value = cutoff; fl.Q.value = q;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(.0005, t + dur);
    o.connect(fl).connect(g).connect(bus); o.start(t); o.stop(t + dur + .05);
    return o;
  }
  function noise(t, dur, vol, { bus = sfx, type = "bandpass", freq = 1000, q = 1, to } = {}) {
    const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; fl.type = type; fl.frequency.setValueAtTime(freq, t); fl.Q.value = q;
    if (to) fl.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0005, t + dur);
    s.connect(fl).connect(g).connect(bus); s.start(t); s.stop(t + dur + .05);
  }

  /* ---------- the band: NES-ish voices ---------- */
  const M = { bus: null };   // the band plays on the music bus, set once the context exists
  const kit = {
    kick(t, v = 1) { const o = tone("sine", 160, t, .3, .95 * v, { ...M, cutoff: 800 }); o.frequency.exponentialRampToValueAtTime(42, t + .13); },
    clap(t, v = 1) { [0, .012, .024].forEach(d => noise(t + d, .12, .4 * v, { ...M, freq: 1500, q: .9 })); },
    snare(t, v = 1) { noise(t, .14, .36 * v, { ...M, freq: 1900, q: .7 }); tone("triangle", 190, t, .08, .25 * v, M); },
    hat(t, v = 1, open = false) { noise(t, open ? .16 : .035, .1 * v, { ...M, type: "highpass", freq: 7500, q: .7 }); },
    snap(t, v = 1) { noise(t, .05, .28 * v, { ...M, type: "highpass", freq: 2600, q: 1.2 }); },
    tom(t, f = 120, v = 1) { const o = tone("triangle", f, t, .3, .6 * v, M); o.frequency.exponentialRampToValueAtTime(f * .55, t + .28); },
    crash(t, v = 1) { noise(t, 1.2, .16 * v, { ...M, type: "highpass", freq: 5000, q: .5 }); },
    riser(t, dur) { noise(t, dur, .2, { ...M, freq: 400, q: 2, to: 6000 }); },
    hey(t) { noise(t, .2, .32, { ...M, freq: 1100, q: 1.2 }); tone("square", 230, t, .16, .06, M); tone("square", 290, t, .16, .05, M); },
    bass(t, m, dur, v = 1) { tone("triangle", hz(m), t, dur, .42 * v, M); },
    stab(t, notes, dur = .2, v = 1) { notes.forEach(m => tone("square", hz(m), t, dur, .035 * v, { ...M, cutoff: 3200 })); },
    brass(t, notes, dur = .3, v = 1) { notes.forEach(m => [-7, 7].forEach(dt => tone("square", hz(m), t, dur, .03 * v, { ...M, cutoff: 2400, attack: .015, detune: dt }))); },
    pad(t, notes, dur, v = 1) { notes.forEach(m => tone("triangle", hz(m), t, dur, .05 * v, { ...M, attack: .25 })); },
    lead(t, m, dur, v = 1, type = "square") { tone(type, hz(m), t, dur, .085 * v, { ...M, cutoff: 5000 }); tone("triangle", hz(m + 12), t, dur * .7, .03 * v, M); },
  };

  /* ---------- the soundtrack ----------
     Every piece uses only C major / A minor notes and every melody note is checked against the chord under it,
     so pieces never clash with each other or with the sound effects (which are all in C too). */
  const CH = {
    C:   { root: 48, tri: [60, 64, 67] }, Am: { root: 45, tri: [60, 64, 69] }, F: { root: 41, tri: [60, 65, 69] },
    G:   { root: 43, tri: [59, 62, 67] }, Dm: { root: 38, tri: [62, 65, 69] }, Em: { root: 40, tri: [59, 64, 67] },
    Dm7: { root: 38, tri: [60, 65, 69] }, G7: { root: 43, tri: [59, 62, 65] }, Cmaj7: { root: 48, tri: [59, 64, 67] },
    Am7: { root: 45, tri: [60, 64, 67] }, Fmaj7: { root: 41, tri: [64, 65, 69] }, Em7: { root: 40, tri: [62, 64, 67] },
  };
  const bars = (list, st, len = 16) => list[Math.floor(st / len) % list.length];

  // party: bright 8-bit pop, C G Am F, an original hook for 8 bars then an arpeggio verse for 8
  const POP = [CH.C, CH.G, CH.Am, CH.F];
  const HOOK = [
    { 0: 72, 4: 76, 6: 79, 8: 76, 12: 74 }, { 0: 74, 4: 71, 8: 74, 10: 76, 12: 74 },
    { 0: 72, 4: 76, 8: 81, 12: 79 },        { 0: 77, 4: 76, 8: 72, 12: 74 },
    { 0: 79, 2: 79, 4: 76, 8: 72 },         { 0: 74, 4: 79, 8: 74, 12: 71 },
    { 0: 76, 2: 76, 4: 72, 8: 69 },         { 0: 72, 4: 74, 8: 76, 12: 79 },
  ];
  // cute: a strutting ii-V-I-vi for the comedy levels (paparazzi, the cookie, the cake heist)
  const STRUT = [CH.Dm7, CH.G7, CH.Cmaj7, CH.Am7];
  // stadium: Am F C G with a chant riff built only from each chord's own notes, so it always fits
  const ANTHEM = [CH.Am, CH.F, CH.C, CH.G];
  const CHANT = { 0: 0, 3: 1, 6: 2, 8: 3, 10: 2, 12: 1, 14: 2 };   // index into the chord; 3 = root an octave up
  // build: drums tighten over a held C, the harmony steps C, F/C, Am/C, F/C
  const BUILD = [CH.C, CH.F, CH.Am, CH.F];
  // feels and letter: Fmaj7 Em7 Dm7 Cmaj7, the gentle ones
  const LOFI = [CH.Fmaj7, CH.Em7, CH.Dm7, CH.Cmaj7];
  const LOFI_MEL = [{ 0: 76, 4: 72, 8: 69, 12: 72 }, { 0: 71, 6: 74, 10: 67 }, { 0: 72, 4: 69, 8: 65, 12: 69 }, { 0: 67, 6: 71, 8: 72 }];
  // Happy Birthday, properly in 3/4 (12 sixteenths a bar) with the pickup, for the wish and the credits.
  // [step, note, length]; the harmony per bar is chosen so every melody note sits on its chord
  const HB = [[8,67,3],[11,67,1],[12,69,4],[16,67,4],[20,72,4],[24,71,8],[32,67,3],[35,67,1],[36,69,4],[40,67,4],[44,74,4],
              [48,72,8],[56,67,3],[59,67,1],[60,79,4],[64,76,4],[68,72,4],[72,71,4],[76,69,4],[80,77,3],[83,77,1],
              [84,76,4],[88,72,4],[92,74,4],[96,72,12]];
  const HB_AT = new Map(HB.map(([s, m, l]) => [s, [m, l]]));
  const HB_LEN = 120;   // 10 bars: the song, then a bar to breathe
  const HB_CH = [CH.C, CH.C, CH.G, CH.G7, CH.C, CH.C, CH.G7, CH.C, CH.C, CH.C];
  const hbChord = pos => (pos >= 92 && pos < 96 ? CH.G : HB_CH[Math.floor(pos / 12)]);

  const MOODS = {
    title: { bpm: 132, play(st, t, sd) {
      const s16 = st % 16, ch = bars(POP, st);
      if (s16 % 8 === 0) kit.kick(t, .6);
      if (s16 % 8 === 4) kit.snare(t, .3);
      if (s16 % 2 === 0) kit.hat(t, .2);
      if (s16 % 4 === 0) kit.bass(t, ch.root, sd * 3, .7);
      kit.lead(t, ch.tri[s16 % 3] + (s16 >= 8 ? 24 : 12), sd * .9, .3, "triangle");
    } },
    party: { bpm: 118, play(st, t, sd) {
      const pos = st % 256, bar = pos >> 4, s16 = st % 16, ch = POP[bar % 4], hook = pos < 128;
      if (pos % 128 === 0) kit.crash(t, .5);
      if (s16 % 4 === 0) kit.kick(t, .85);
      if (s16 === 4 || s16 === 12) kit.clap(t, .7);
      if (s16 % 4 === 2) kit.hat(t, .6); else if (s16 % 2 === 1) kit.hat(t, .2);
      if (s16 % 4 === 2) kit.bass(t, ch.root + (s16 === 6 || s16 === 14 ? 12 : 0), sd * 1.8, .85);
      if (s16 % 4 === 2) kit.stab(t, ch.tri, .12, .45);
      if (hook) { const m = HOOK[bar][s16]; if (m) kit.lead(t, m, sd * 1.8, .75); }
      else if (s16 % 2 === 0) kit.lead(t, ch.tri[(s16 >> 1) % 3] + 12, sd * 1.4, .35, "triangle");
    } },
    cute: { bpm: 104, play(st, t, sd) {
      const s16 = st % 16, ch = bars(STRUT, st);
      if (s16 === 0 || s16 === 7 || s16 === 10) kit.kick(t, .7);
      if (s16 === 4 || s16 === 12) kit.snap(t, 1);
      if (s16 % 2 === 0) kit.hat(t, s16 % 4 === 2 ? .35 : .15);
      const B = { 0: 0, 3: 12, 6: 7, 10: 0, 12: 7, 14: 12 };   // root, octave and fifth: always in the chord
      if (B[s16] !== undefined) kit.bass(t, ch.root + B[s16], sd * 1.5, .8);
      if (s16 === 2 || s16 === 10) kit.stab(t, ch.tri, .14, .5);
      if (s16 === 14 && (st >> 4) % 2) kit.lead(t, ch.tri[2] + 12, sd * 1.2, .4, "triangle");
    } },
    stadium: { bpm: 126, play(st, t, sd) {
      const s16 = st % 16, bar = (st >> 4) % 4, ch = ANTHEM[bar];
      if (st % 64 === 0) kit.crash(t, .7);
      if (s16 === 0 || s16 === 8) kit.kick(t);
      if (s16 === 2 || s16 === 10) kit.tom(t, s16 === 2 ? 130 : 105, .8);
      if (s16 === 4 || s16 === 12) { kit.clap(t); kit.snare(t, .5); }
      if (s16 % 2 === 0) kit.hat(t, .4);
      if (s16 === 12 && bar % 2 === 1) kit.hey(t);
      if (s16 === 0 || s16 === 6) kit.brass(t, ch.tri, sd * 2.4, .8);
      if ([0, 3, 6, 8, 11, 14].includes(s16)) kit.bass(t, ch.root, sd * 2);
      if (Math.floor(st / 64) % 2 === 1) { const r = CHANT[s16]; if (r !== undefined) kit.lead(t, (r === 3 ? ch.tri[0] + 12 : ch.tri[r]) + 12, sd * 2, .8); }
    } },
    build: { bpm: 124, play(st, t, sd) {
      const s16 = st % 16, bar = (st >> 4) % 4, rise = (st % 64) / 64, ch = BUILD[bar];
      if (s16 % 4 === 0) kit.kick(t, .8);
      if (s16 % 2 === 0) kit.hat(t, .2 + rise * .4);
      if (bar === 3 ? s16 % 2 === 0 : s16 % 8 === 4) kit.snare(t, .3 + rise * .4);
      if (s16 % 2 === 0) kit.bass(t, 48, sd * 1.6, .7);
      if (st % 64 === 0) kit.riser(t, sd * 64);
      if (s16 === 0) kit.pad(t, ch.tri, sd * 16, .9);
      if (s16 % 4 === 2) kit.lead(t, ch.tri[(s16 >> 2) % 3] + 12, sd, .25, "triangle");
    } },
    // the wish: Happy Birthday on a music box, nothing else
    musicbox: { bpm: 100, bar: 12, play(st, t, sd) {
      const pos = st % HB_LEN, ch = hbChord(pos), n = HB_AT.get(pos);
      if (n) { tone("triangle", hz(n[0] + 12), t, n[1] * sd * 1.6, .1, { ...M, attack: .003 }); tone("sine", hz(n[0] + 24), t, .25, .025, M); }
      // tell the karaoke which note is playing, at the moment it actually sounds
      if (n && songCb) setTimeout(() => songCb && songCb(pos), Math.max(0, (t - now()) * 1000));
      if (pos % 12 === 0) { kit.pad(t, ch.tri, sd * 12, .55); kit.bass(t, ch.root + 12, sd * 10, .35); }
      if (pos % 12 === 4 || pos % 12 === 8) tone("triangle", hz(ch.tri[pos % 12 === 4 ? 1 : 2] + 12), t, sd * 3, .025, M);
    } },
    feels: { bpm: 90, play(st, t, sd) {
      const bar = (st >> 4) % 4, s16 = st % 16, ch = LOFI[bar], cycle = Math.floor(st / 64) % 2;
      if (s16 === 0 || s16 === 10) kit.kick(t, .55);
      if (s16 === 4 || s16 === 12) kit.snap(t, .7);
      if (s16 % 2 === 0) kit.hat(t, s16 % 4 === 2 ? .3 : .15);
      if (s16 === 0) { kit.pad(t, ch.tri, sd * 16, 1); kit.bass(t, ch.root, sd * 6, .6); }
      if (s16 === 8) kit.bass(t, ch.root + 7, sd * 4, .45);
      if (cycle === 1) { const m = LOFI_MEL[bar][s16]; if (m) kit.lead(t, m, sd * 3, .55, "triangle"); }
    } },
    // the letter: no drums and no melody, so her words (and the typing blips) carry it
    letter: { bpm: 72, play(st, t, sd) {
      const bar = (st >> 4) % 4, s16 = st % 16, ch = LOFI[bar];
      if (s16 === 0) { kit.pad(t, ch.tri, sd * 16, .9); kit.bass(t, ch.root, sd * 14, .4); }
      if (s16 % 4 === 0) tone("triangle", hz(ch.tri[(s16 >> 2) % 3] + 12), t, sd * 3.5, .03, M);
    } },
    // the credits: Happy Birthday as a full band waltz
    credits: { bpm: 112, bar: 12, play(st, t, sd) {
      const pos = st % HB_LEN, ch = hbChord(pos), n = HB_AT.get(pos), b = pos % 12;
      if (pos === 0) kit.crash(t, .5);
      if (b === 0) { kit.kick(t, .8); kit.bass(t, ch.root, sd * 4, .8); }
      if (b === 4 || b === 8) { kit.stab(t, ch.tri, .16, .55); kit.hat(t, .4); }
      if (b === 8) kit.bass(t, ch.root + 7, sd * 3, .5);
      if (n) kit.lead(t, n[0], n[1] * sd * .92, .85);
    } },
  };

  let mood = "party", pending = null, step = 0, nextT = 0, timer = null;
  let songCb = null;   // onSong(fn): fn(step) on every melody note of the music box
  function schedule() {
    while (nextT < now() + .12) {
      // change pieces only on a bar line, with a short dip so the old piece's tails don't ring into the new one
      if (pending && step % (MOODS[mood].bar || 16) === 0) { mood = pending; pending = null; step = 0; dip(nextT); }
      const sd = 60 / MOODS[mood].bpm / 4;
      MOODS[mood].play(step, nextT, sd);
      nextT += sd; step++;
    }
  }
  function startMusic(first = "party") {
    if (timer) return setMood(first);
    mood = first; step = 0; nextT = now() + .08;
    timer = setInterval(schedule, 25);
  }
  function dip(t) { const g = music.gain, v = g.value || .42; g.cancelScheduledValues(t); g.setValueAtTime(v, t - .15 > now() ? t - .15 : now()); g.linearRampToValueAtTime(.04, t); g.linearRampToValueAtTime(v, t + .5); }
  function setMood(m) { if (MOODS[m] && m !== mood) pending = m; }
  function duck(down) { if (music) music.gain.setTargetAtTime(down ? .22 : .42, ac.currentTime, .2); }

  const N = (notes, type = "square", gap = .07, len = .14, vol = .1) => { const t = now(); notes.forEach((m, i) => tone(type, hz(m), t + i * gap, len, vol)); };
  const fx = {
    pop()    { tone("square", 520 + Math.random() * 260, now(), .08, .08, { to: 1300 }); },
    hop()    { tone("square", 260, now(), .16, .1, { to: 720 }); },
    giggle() { const t = now(); [880, 1040, 930, 1100, 990].forEach((f, i) => tone("square", f, t + i * .075, .06, .06, { to: f * .82 })); },
    aww()    { tone("triangle", 700, now(), .6, .16, { to: 420 }); },
    whoosh() { noise(now(), .4, .5, { freq: 300, q: 1.2, to: 3200 }); },
    clink()  { N([91, 96, 100], "triangle", .06, .5, .12); },
    stamp()  { const t = now(); tone("sine", 160, t, .3, .7, { to: 40 }); noise(t, .12, .6, { freq: 900, q: .6 }); },
    chime()  { N([72, 76, 79, 84, 88], "triangle", .07, .6, .1); },
    gasp()   { const t = now(); noise(t, .25, .35, { freq: 1400, q: 2, to: 2600 }); tone("square", 500, t, .2, .05, { to: 900 }); },
    hmm()    { tone("square", 130, now(), .45, .04, { to: 165, cutoff: 900 }); },
    ding()   { const t = now(); tone("square", 1319, t, .12, .06); tone("square", 1976, t + .07, .3, .06); },
    clunk()  { const t = now(); tone("square", 70, t, .18, .3, { to: 45 }); noise(t, .08, .5, { freq: 2400, q: .7 }); },
    bleep()  { tone("square", 1000, now(), .5, .1); },
    crunch() { const t = now(); [0, .05, .11, .16].forEach((d, i) => noise(t + d + Math.random() * .02, .07, .55 - i * .1, { freq: 2200 + Math.random() * 1600, q: .8 })); tone("sine", 140, t, .08, .25, { to: 70 }); },
    tick()   { tone("square", 1800, now(), .03, .03); },
    blip()   { tone("square", 880 + Math.random() * 120, now(), .03, .025); },
    levelup(){ N([67, 72, 76, 79, 84], "square", .08, .25, .06); tone("triangle", hz(91), now() + .42, .9, .12); },
    coin()   { const t = now(); tone("square", hz(83), t, .08, .09); tone("square", hz(88), t + .08, .5, .09); },
    select() { N([76, 83], "square", .05, .08, .07); },
    powerup(){ N([60, 64, 67, 72, 76, 79, 84, 88], "square", .045, .1, .07); },
    oneup()  { N([76, 79, 88, 84, 86, 91], "square", .09, .12, .08); },
    hurt()   { tone("square", 440, now(), .45, .1, { to: 90 }); },
    bang()   { const t = now(); noise(t, .18, .9, { freq: 1800, q: .4, to: 300 }); tone("sine", 120, t, .25, .6, { to: 40 }); },
    blow()   { noise(now(), .5, .5, { freq: 700, q: .5, to: 250 }); },
    shutter(){ const t = now(); noise(t, .03, .5, { freq: 3200, q: 1.2 }); noise(t + .06, .05, .35, { freq: 2200 }); tone("square", 1800, t + .02, .03, .04); },
    kick()   { const t = now(); tone("sine", 160, t, .14, .55, { to: 55 }); noise(t, .05, .3, { freq: 1500 }); },
    cheer()  { const t = now(); noise(t, 2.2, .45, { freq: 900, q: .35, to: 1600 }); noise(t + .1, 2, .25, { freq: 2200, q: .5, to: 1400 }); },
    whistle(){ const t = now(), o = tone("sine", 2900, t, .5, .14), l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 28; lg.gain.value = 120; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + .55); },
    pageflip(){ noise(now(), .2, .3, { freq: 2400, q: .8, to: 900 }); },
    gift()   { noise(now(), .25, .35, { freq: 1200, q: .7 }); N([76, 79, 84, 88, 91], "triangle", .06, .5, .1); },
    write()  { noise(now(), .06, .12, { freq: 3500, q: 1.5 }); },
    meow() {
      const t = now(), o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain();
      o.type = "sawtooth"; o.frequency.setValueAtTime(520, t); o.frequency.linearRampToValueAtTime(820, t + .18); o.frequency.exponentialRampToValueAtTime(420, t + .6);
      f.type = "bandpass"; f.Q.value = 3; f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(2200, t + .2); f.frequency.linearRampToValueAtTime(800, t + .6);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.35, t + .05); g.gain.exponentialRampToValueAtTime(.001, t + .65);
      o.connect(f).connect(g).connect(sfx); o.start(t); o.stop(t + .7);
    },
    // a cartoon "3AAAAA": two detuned saws through "ah" vowel formants, with a shaky vibrato
    scream(dur = 4) {
      const t = now(), g = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain();
      lfo.frequency.value = 7; lg.gain.value = 18; lfo.connect(lg);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.32, t + .08);
      g.gain.setValueAtTime(.32, t + dur - .3); g.gain.linearRampToValueAtTime(0, t + dur);
      g.connect(sfx);
      const formants = [[800, 1.4], [1200, 1.8]].map(([fq, q]) => { const f = ac.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = fq; f.Q.value = q; f.connect(g); return f; });
      [1, 1.012].forEach(k => {
        const o = ac.createOscillator(); o.type = "sawtooth";
        o.frequency.setValueAtTime(470 * k, t); o.frequency.linearRampToValueAtTime(640 * k, t + .35); o.frequency.linearRampToValueAtTime(560 * k, t + dur);
        lg.connect(o.frequency); formants.forEach(f => o.connect(f));
        o.start(t); o.stop(t + dur + .05);
      });
      lfo.start(t); lfo.stop(t + dur + .05);
    },

    /* ---------- the little sounds for every action (all on C-major notes so they sit inside the music) ---------- */
    // a speech bubble: chirpy syllables, hers higher and bouncier, his lower and slower
    babble(who = "her", n = 5) {
      const t = now(), her = who === "her", scale = her ? [79, 81, 84, 86, 88] : [62, 64, 67, 69, 72];
      for (let k = 0; k < n; k++) tone(her ? "square" : "triangle", hz(scale[Math.floor(Math.random() * scale.length)]), t + k * (her ? .055 : .075), her ? .045 : .065, her ? .035 : .07, { cutoff: 3000 });
    },
    tap()      { tone("square", hz(84), now(), .025, .03, { cutoff: 2500 }); },
    hover()    { tone("triangle", hz(91), now(), .03, .035); },
    attention(){ N([79, 84], "triangle", .08, .14, .07); },
    levelstart(){ N([72, 76, 79], "square", .06, .1, .045); },
    thud()     { const t = now(); tone("sine", 90, t, .22, .5, { to: 45 }); noise(t, .08, .25, { type: "lowpass", freq: 400 }); },
    confetti() { const t = now(); for (let k = 0; k < 6; k++) noise(t + k * .03 + Math.random() * .02, .04, .12, { type: "highpass", freq: 3000 + Math.random() * 3000 }); },
    horn()     { const t = now(); [72, 76].forEach(m => tone("sawtooth", hz(m), t, .45, .05, { cutoff: 1800, to: hz(m) * 1.06, attack: .02 })); },
    step()     { noise(now(), .03, .08, { type: "lowpass", freq: 600 }); },
  };

  // sound is a garnish: a browser refusing an audio node must never stop the story
  function play(name, ...args) {
    if (!ac || !on) return;
    try { fx[name](...args); } catch (e) { console.warn("sound:", name, e); }
  }
  function toggle() {
    on = !on;
    if (master) master.gain.setTargetAtTime(on ? .8 : 0, ac.currentTime, .05);
    return on;
  }
  const onSong = fn => { songCb = fn; };
  return { init, startMusic, setMood, duck, play, toggle, onSong, get on() { return on; } };
})();
