// Every beat is played live by this little sampler-style band: drums, bass, keys, lead, vinyl. No audio files.
// Patterns are 16 steps a bar. Chords/bass/lead loop over 4 bars; sections switch parts on and off over 16.
const TRACKS = [
  // dark, dusty soul: a chopped-up old record (made by the game itself, see press()), heavy drums, a sub that growls
  { name: 'Yard dust', by: 'dusty soul, 84 bpm', bpm: 84, swing: .2, tone: 9500, crackle: .55, kit: 'dust',
    kick: ['x.....xx..x.....', 'x..x......x..x..', 'x.....xx..x.....', 'x..x...x..x...x.'], snare: ['....x.......x...', '....x..o....x..o', '....x.......x...', '....x..o.o..x.o.'], hat: ['x.x.x.x.x.x.x.x.', 'x.x.x.xxx.x.x.O.', 'x.x.x.x.x.x.x3x.', 'x.x.xxx.x.x.x.x.'],
    chop: [[[0, 0, 0, 6, 1], [6, 0, 0, 4, .9], [10, 0, 8, 6, 1]], [[0, 1, 0, 6, 1], [6, 1, 4, 3, .9], [9, 1, 4, 3, .8], [12, 1, 12, 4, .95]], [[0, 2, 0, 7, 1], [7, 2, 8, 3, .9], [10, 2, 8, 6, 1]], [[0, 3, 0, 4, 1], [4, 3, 0, 4, .85], [8, 3, 8, 5, 1], [13, 3, 13, 3, .85]]],
    chords: [[53, 57, 60, 64], [53, 57, 58, 62], [53, 58, 62, 69], [55, 58, 61, 64]], comp: ['x..x......x.....', 'x..x....x.......'],
    bass: [[[0, 38, 5], [7, 38, 2], [10, 41, 3], [14, 36, 2]], [[0, 34, 5], [6, 34, 3], [10, 41, 2], [13, 33, 3]], [[0, 31, 6], [7, 31, 2], [10, 38, 3], [14, 34, 2]], [[0, 33, 6], [8, 33, 3], [12, 37, 4]]],
    lead: [[[4, 74, 3], [7, 77, 2], [10, 76, 5]], [[2, 74, 3], [6, 69, 6]], [[4, 70, 3], [7, 74, 2], [10, 77, 5]], [[2, 76, 3], [6, 73, 7]]], voice: 'piano', key: 'rhodes' },
  { name: 'Last train home', by: 'lo-fi, 76 bpm', bpm: 76, swing: .2, tone: 5200, crackle: .8, kit: 'dust',
    kick: ['x......x..x.....', 'x..x...x..x.....'], snare: ['....x.......x...', '....x..o....x...'], hat: ['x.x.x.x.x.x.x.x.', 'x.xxx.x.x.x.xxx.'],
    chords: [[57, 62, 65, 69], [55, 60, 64, 67], [57, 58, 62, 65], [58, 62, 64, 69]], comp: ['x.....x.........', 'x.....x....x....'],
    bass: [[[0, 34, 6], [7, 41, 2], [10, 34, 5]], [[0, 33, 6], [7, 40, 2], [10, 33, 5]], [[0, 31, 6], [7, 38, 2], [10, 31, 5]], [[0, 36, 6], [7, 43, 2], [10, 40, 3], [14, 36, 2]]],
    lead: [[[2, 81, 2], [4, 77, 3], [8, 74, 6]], [[2, 79, 2], [4, 76, 3], [8, 72, 4], [13, 74, 3]], [[0, 77, 4], [6, 74, 2], [8, 70, 7]], [[2, 74, 2], [4, 76, 2], [6, 81, 8]]], voice: 'vibes', key: 'rhodes' },
  { name: 'Third rail', by: 'dark half-time, 140 bpm', bpm: 140, swing: 0, tone: 12000, crackle: .1, kit: 'club',
    kick: ['x.........x.....', 'x.....x.........', 'x.........x...x.', 'x.....x...x.....'], snare: ['........x.......', '........x.......', '........x.......', '........x....o.o'], hat: ['x.x.x.x.x.x.x.x.', 'x.x.xxx.x.x.r.x.', 'x.x.x.x.x.xxx.x.', 'x.r.x.x.x.x.x.r.'],
    chords: [[60, 63, 67], [60, 63, 68], [60, 65, 68], [59, 62, 67]], comp: ['x...............'],
    bass: [[[0, 36, 8], [10, 36, 5]], [[0, 32, 6], [6, 32, 9]], [[0, 29, 8], [10, 29, 4], [14, 32, 2]], [[0, 31, 6], [6, 31, 4], [10, 35, 5]]],
    lead: [[[0, 79, 3], [3, 75, 3], [6, 72, 2], [8, 74, 3], [11, 75, 5]], [[0, 80, 3], [3, 75, 3], [6, 72, 8]], [[0, 77, 3], [3, 80, 3], [6, 77, 2], [8, 75, 3], [11, 74, 5]], [[0, 74, 3], [3, 71, 3], [6, 67, 8]]], voice: 'bell', key: 'pad' },
  { name: 'Break room', by: 'electro funk, 112 bpm', bpm: 112, swing: .08, tone: 12000, crackle: .12, kit: 'club',
    kick: ['x..x..x...x.....', 'x..x..x..x....x.'], snare: ['....x.......x...', '....x.......x..o'], hat: ['x.xxx.xxx.xxx.xO', 'x.xxx.xxx.xxx.xx'], bell: ['x..x..x.x..x.x..', '................'],
    chords: [[55, 59, 62, 66], [55, 59, 61, 64], [55, 59, 62, 66], [57, 60, 64, 67]], comp: ['..x..x....x..x..', '..x..x....x.....'],
    bass: [[[0, 40, 1], [3, 40, 1], [4, 52, 1], [6, 40, 1], [8, 43, 1], [10, 45, 2], [14, 47, 1]], [[0, 33, 1], [3, 33, 1], [4, 45, 1], [6, 33, 1], [8, 37, 1], [10, 40, 2], [14, 43, 1]], [[0, 40, 1], [3, 40, 1], [4, 52, 1], [6, 40, 1], [8, 43, 1], [10, 45, 2], [14, 47, 1]], [[0, 36, 1], [3, 36, 1], [6, 36, 1], [8, 38, 2], [11, 38, 1], [12, 39, 2], [14, 39, 2]]],
    lead: [[[0, 76, 2], [3, 79, 1], [4, 78, 2], [7, 74, 3]], [[8, 71, 1], [10, 73, 1], [11, 76, 4]], [[0, 76, 2], [3, 79, 1], [4, 81, 2], [7, 83, 4]], [[4, 81, 2], [6, 79, 2], [8, 76, 5]]], voice: 'synth', key: 'stab' },
];

// While you run from the police: dark trap. Long 808s, rolling hats, a clap on three and a cold bell. 3 = three quick hits, r = a roll over two steps.
const RUN = { bpm: 150,
  kick: ['x......x..x.....', 'x.....x...x.....', 'x......x....x...', 'x.....x...x..x..'], hat: ['x.xxx.xxx.x3x.xx', 'x.xxr.x.x.xxr.x3', 'xxx.x3x.x.xxx.r.', 'x.x3x.x3r.x.r.r.'],
  sub: [[[0, 36, 6], [7, 36, 2], [10, 36, 5]], [[0, 36, 5], [6, 39, 3], [10, 37, 6]], [[0, 32, 6], [7, 32, 3], [12, 44, 1], [13, 32, 3]], [[0, 31, 5], [6, 31, 3], [10, 35, 3], [13, 37, 3]]],
  pad: [[48, 51, 55], null, [44, 51, 56], [43, 47, 50]],
  bell: [[[0, 84, 2], [3, 80, 2], [6, 79, 3], [10, 75, 2], [12, 72, 4]], [[0, 84, 2], [3, 80, 2], [6, 79, 3], [10, 73, 5]], [[0, 84, 2], [3, 80, 2], [6, 75, 3], [10, 77, 2], [12, 75, 4]], [[0, 79, 3], [4, 77, 3], [8, 73, 3], [12, 71, 4]]] };

const Sound = (() => {
  let ac, out, bus, duck, drums, rev, nbuf, timer, step = 0, next = 0, ti = 0, on = false, vol = .75, crack, scr, hs, fxb, tone, wide, echo, low, KIT = null, REC = null, kit = 'dust';
  const mt = m => 440 * 2 ** ((m - 69) / 12);
  const G = (v, to) => { const g = ac.createGain(); g.gain.value = v; if (to) g.connect(to); return g };
  const Fl = (type, f, q, to) => { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; if (to) b.connect(to); return b };
  const env = (g, t, a, v, d) => { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d) };
  const osc = (type, f, t, d, to) => { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.connect(to); o.start(t); o.stop(t + d); return o };
  // somebody shouts "Hey!": breath first, then a voice whose mouth closes from "eh" to "ee", and one echo off the street
  const hey = (t, deep = 1) => {
    const o = G(0, fxb), lag = ac.createDelay(.5), v = G(1), crush = ac.createWaveShaper(), cur = new Float32Array(257); for (let i = 0; i < 257; i++) cur[i] = Math.tanh((i / 128 - 1) * 2.2); crush.curve = cur; o.connect(lag); lag.delayTime.value = .13; lag.connect(G(.2, fxb));
    o.gain.setValueAtTime(.0001, t); o.gain.linearRampToValueAtTime(.5, t + .03); o.gain.linearRampToValueAtTime(1, t + .1); o.gain.setValueAtTime(1, t + .24); o.gain.exponentialRampToValueAtTime(.0001, t + .5);
    for (const [f0, f1, q, a] of [[610, 390, 5, 1.5], [1720, 2150, 9, 1.25], [2520, 2880, 10, .7], [3500, 3650, 10, .3]]) { const f = Fl('bandpass', f0, q, G(a, o)); f.frequency.setValueAtTime(f0, t + .12); f.frequency.linearRampToValueAtTime(f1, t + .34); v.connect(f) }
    crush.connect(v); const g = G(0, crush), s = osc('sawtooth', 178 * deep, t + .05, .5, g); s.frequency.linearRampToValueAtTime(248 * deep, t + .13); s.frequency.setValueAtTime(248 * deep, t + .18); s.frequency.exponentialRampToValueAtTime(150 * deep, t + .46); g.gain.setValueAtTime(0, t + .05); g.gain.linearRampToValueAtTime(.8, t + .085);
    const h = G(.9, v); nz(t, .5, h); h.gain.setValueAtTime(.9, t); h.gain.linearRampToValueAtTime(.12, t + .1);
  };
  const nz = (t, d, to, rate = 1) => { const s = ac.createBufferSource(); s.buffer = nbuf; s.loop = true; s.playbackRate.value = rate; s.connect(to); s.start(t, Math.random()); s.stop(t + d); return s };
  const curve = k => { const c = new Float32Array(1025); for (let i = 0; i < 1025; i++) { const x = i / 512 - 1; c[i] = Math.tanh(x * k) / Math.tanh(k) } return c };

  function build(ctx) {
    ac = ctx; nbuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const n = nbuf.getChannelData(0); for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
    // the desk: every group has its own channel, then glue, a little EQ, and a limiter at the very end
    const pan = (p, to) => { if (!ac.createStereoPanner) return G(1, to); const n = ac.createStereoPanner(); n.pan.value = p; n.connect(to); return n }, dly = (s, to) => { const d = ac.createDelay(1.5); d.delayTime.value = s; if (to) d.connect(to); return d }, shelf = (type, f, g, to, q = .8) => { const b = Fl(type, f, q, to); b.gain.value = g; return b };
    out = G(.8, ac.destination); const lim = ac.createDynamicsCompressor(); lim.threshold.value = -4; lim.knee.value = 3; lim.ratio.value = 18; lim.attack.value = .0015; lim.release.value = .11; lim.connect(out);
    bus = G(vol * 1.05, lim); const eq = shelf('lowshelf', 90, -2.5, shelf('peaking', 330, -2.6, shelf('peaking', 3200, 1.4, shelf('highshelf', 8800, 3.2, bus)))), glue = ac.createDynamicsCompressor(); glue.threshold.value = -19; glue.knee.value = 8; glue.ratio.value = 2.4; glue.attack.value = .028; glue.release.value = .2; glue.connect(eq);
    const sat = ac.createWaveShaper(); sat.curve = curve(1.35); sat.oversample = '2x'; sat.connect(glue); tone = Fl('lowpass', 5200, .4, sat); duck = G(1, tone);
    const ds = ac.createWaveShaper(); ds.curve = curve(1.7); ds.oversample = '2x'; ds.connect(glue); drums = G(.74, ds); // plus a squashed copy underneath, for weight
    const sq = ac.createDynamicsCompressor(); sq.threshold.value = -34; sq.ratio.value = 9; sq.attack.value = .004; sq.release.value = .09; drums.connect(Fl('highpass', 150, .6, sq)); sq.connect(G(.42, glue));
    // bass: mono, growls a little so small phone speakers can still play it
    const bs = ac.createWaveShaper(); bs.curve = curve(2.6); bs.oversample = '2x'; bs.connect(Fl('lowpass', 1900, .5, duck)); low = Fl('highpass', 30, .7, bs);
    // width: two slowly drifting copies left and right. Echo: bounces from ear to ear, darker every time
    wide = G(1); wide.connect(G(.78, duck)); for (const [s, p, r] of [[.012, -.9, .53], [.019, .9, .71]]) { const d = dly(s, pan(p, G(.5, duck))); wide.connect(d); const l = ac.createOscillator(); l.frequency.value = r; l.connect(G(.0016, d.delayTime)); l.start() }
    echo = Fl('lowpass', 2700, .5); echo.L = dly(.4, pan(-.65, G(.5, duck))); echo.R = dly(.4, pan(.65, G(.5, duck))); echo.connect(echo.L); echo.L.connect(echo.R); echo.R.connect(G(.36, echo));
    // the room: a short gap, first reflections, then a tail that loses its top end
    const len = ac.sampleRate * 2.1 | 0, ib = ac.createBuffer(2, len, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = ib.getChannelData(c); let lp = 0; for (let i = 0; i < len; i++) { const u = i / len; lp += (Math.random() * 2 - 1 - lp) * (.62 - u * .5); d[i] = lp * (1 - u) ** 3.6 } for (let k = 0; k < 7; k++) d[(.007 + k * .0087 + c * .0031) * ac.sampleRate | 0] += (k & 1 ? -.5 : .55) / (1 + k * .4) }
    const cv = ac.createConvolver(); cv.buffer = ib; cv.connect(G(.5, glue)); rev = dly(.017, Fl('highpass', 240, .6, cv)); fxb = G(.78, lim);
    crack = G(0, glue); const cb = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate), cd = cb.getChannelData(0); let l = 0; for (let i = 0; i < cd.length; i++) { l += (Math.random() * 2 - 1 - l) * .08; cd[i] = l * .05; if (Math.random() < .00018) { const a = Math.random() * .5; for (let j = 0; j < 40 && i + j < cd.length; j++) cd[i + j] += (Math.random() * 2 - 1) * a * (1 - j / 40) } }
    const cs = ac.createBufferSource(); cs.buffer = cb; cs.loop = true; cs.connect(crack); cs.start();
    // marker scrub: filtered noise whose level follows the stroke
    scr = { g: G(0, fxb) }; scr.f = Fl('bandpass', 2400, 1.1, scr.g); const sn = ac.createBufferSource(); sn.buffer = nbuf; sn.loop = true; sn.connect(scr.f); sn.start();
    hs = { g: G(0, fxb) }; hs.f = Fl('highpass', 4500, .7, hs.g); const hn = ac.createBufferSource(); hn.buffer = nbuf; hn.loop = true; hn.connect(hs.f); hn.start();
  }
  // ---- the kit: every hit is built once from several layers, printed to a sample, then played back like on a sampler ----
  const crush = (k, to) => { const w = ac.createWaveShaper(); w.curve = curve(k); w.connect(to); return w };
  const print = (sec, ch, f) => { const was = ac, o = ac = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(ch, was.sampleRate * sec | 0, was.sampleRate); try { f(o.destination) } finally { ac = was } return o.startRendering().then(b => { let m = 0; for (let c = 0; c < ch; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) m = Math.max(m, Math.abs(d[i])) } for (let c = 0; c < ch; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] /= m || 1 } return b }) };
  const boom = (len, f0, f1, dirt) => to => { const x = crush(dirt, to), g = G(0, x); env(g, 0, .001, 1, len); const o = osc('sine', f0, 0, len + .1, g); o.frequency.exponentialRampToValueAtTime(f1 * 1.5, .028); o.frequency.exponentialRampToValueAtTime(f1, .13); const c = G(0, x); env(c, 0, .0005, .5, .009); nz(0, .02, Fl('bandpass', 3300, .6, c)); const k = G(0, x); env(k, 0, .001, .32, .035); nz(0, .06, Fl('lowpass', 520, .7, k)) };
  const crackS = (len, body, dirt, top) => to => { const x = crush(dirt, to), a = G(0, x); env(a, 0, .001, .62, len); nz(0, len + .1, Fl('highpass', 1100, .5, Fl('peaking', 4300, .9, a))); const s = G(0, x); env(s, 0, .0005, .8, .016); nz(0, .03, Fl('highpass', 4800, .7, s)); for (const [f, v, d] of [[body, .85, .085], [body * 1.78, .4, .05]]) { const g = G(0, x); env(g, 0, .001, v, d); const o = osc('sine', f * 1.35, 0, d + .1, g); o.frequency.exponentialRampToValueAtTime(f, .022) } const r = G(0, to); env(r, .012, .004, top, len * 2.1); nz(.012, len * 2.3, Fl('bandpass', 1900, .5, r)) };
  const metal = (len, v) => to => { const g = G(0, to); env(g, 0, .0008, 1, len); const h = Fl('highpass', 7200, .8, g), b = Fl('bandpass', 9800, .7, h); for (const f of [263, 400, 421, 474, 587, 845]) osc('square', f * 1.52, 0, len + .1, G(.17, b)); nz(0, len + .1, G(v, h)) };
  const claps = to => { for (const [a, v] of [[0, .55], [.011, .7], [.024, 1]]) { const g = G(0, to); env(g, a, .0008, v, a > .02 ? .16 : .016); nz(a, .25, Fl('bandpass', 1650, .75, g)); nz(a, .25, Fl('highpass', 5200, .6, G(.25, g))) } };
  // ---- the record: four bars of slow soul nobody ever pressed. Strings, a small choir, one singer, an old piano. Played back a third too fast and cut to pieces ----
  const UP = 2 ** (4 / 12), SEG = 60 / 84 * 4 * UP;
  const press = to => {
    const wow = ac.createDelay(.1); wow.delayTime.value = .012; wow.connect(to); osc('sine', .47, 0, SEG * 4 + 1, G(.0011, wow.delayTime)); osc('sine', 4.1, 0, SEG * 4 + 1, G(.00012, wow.delayTime));
    const tape = Fl('highpass', 130, .6, Fl('peaking', 900, .7, Fl('lowpass', 3700, .5, crush(1.9, wow)))), ir = ac.createBuffer(2, ac.sampleRate * 1.6 | 0, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3 * .3 } const hall = ac.createConvolver(); hall.buffer = ir; hall.connect(G(.55, tape));
    const side = (p, v) => { const g = G(v, tape); if (!ac.createStereoPanner) return g; const n = ac.createStereoPanner(); n.pan.value = p; n.connect(g); n.connect(G(.5, hall)); return n };
    const mouth = (o, a) => { const v = G(1); for (const [f, q, g] of a) v.connect(Fl('bandpass', f, q, G(g, o))); return v }, low4 = m => mt(m - 4), beat = SEG / 4, len = SEG * 4 + .5;
    const L = side(-.6, .17), Rr = side(.6, .17), choir = mouth(side(0, .5), [[620, 5, 1], [1060, 7, .55], [2600, 9, .18]]), Pn = side(-.2, .3);
    [[50, 57, 60, 64, 65], [46, 53, 57, 62, 65], [43, 50, 58, 62, 69], [45, 55, 61, 64, 70]].forEach((ch, b) => { const t = b * SEG;
      ch.forEach((m, k) => { const f = low4(m); for (const [o, d] of [[L, .9965], [Rr, 1.0038]]) { const g = G(0, o); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.8, t + .16 + k * .03); g.gain.linearRampToValueAtTime(.5, t + SEG * .5); g.gain.linearRampToValueAtTime(.75, t + SEG * .85); g.gain.linearRampToValueAtTime(.0001, t + SEG + .06); const l = Fl('lowpass', 700, .6, g); l.frequency.setValueAtTime(700, t); l.frequency.linearRampToValueAtTime(1900, t + SEG * .3); l.frequency.linearRampToValueAtTime(1000, t + SEG); osc('sawtooth', f * d, t, SEG + .1, l) }
        if (k > 1) { const g = G(0, choir); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.2, t + .22); g.gain.linearRampToValueAtTime(.0001, t + SEG); const o = osc('sawtooth', f * (1 + (k - 3) * .003), t, SEG + .05, g); osc('sine', 5 + k * .2, t, SEG, G(f * .007, o.frequency)) }
        for (const q of [0, 1.5, 2.5]) { const g = G(0, Pn); env(g, t + q * beat + k * .012, .004, q ? .2 : .34, 1.1); const c = osc('sine', f * 2, t + q * beat, 1.4, g), mg = G(0, c.frequency); mg.gain.setValueAtTime(f * 1.6, t + q * beat); mg.gain.exponentialRampToValueAtTime(f * .05, t + q * beat + .3); osc('sine', f * 2, t + q * beat, 1.4, mg) } }) });
    // the singer slides from note to note and shakes more the longer a note lasts
    const oo = side(.08, .95), v1 = Fl('bandpass', 480, 4, G(1, oo)), v2 = Fl('bandpass', 1150, 7, G(.8, oo)), v3 = Fl('bandpass', 2750, 9, G(.32, oo)), am = G(0); [v1, v2, v3].forEach(q => am.connect(q)); const s = osc('sawtooth', low4(69), 0, len, am), vib = G(0, s.frequency); osc('sine', 5.4, 0, len, vib); nz(0, len, G(.035, am));
    let t = .04; for (const [m, d] of [[69, 1.5], [72, .5], [74, 2], [74, 1], [77, 1], [76, .5], [74, 1.5], [70, 1.5], [74, .5], [77, 1], [74, 1], [73, 2.5], [70, .5], [69, 1]]) { const f = low4(m), e = t + d * beat; s.frequency.setTargetAtTime(f, t, .028); vib.gain.setValueAtTime(0, t); vib.gain.linearRampToValueAtTime(f * (d > .9 ? .016 : .004), e); am.gain.setTargetAtTime(d > .9 ? .62 : .45, t, .05); am.gain.setTargetAtTime(.1, e - .13, .05); v1.frequency.setTargetAtTime(d > .9 ? 690 : 430, t, .12); v2.frequency.setTargetAtTime(d > .9 ? 1180 : 860, t, .12); t = e } am.gain.setTargetAtTime(.0001, t, .05);
  };
  async function cook() { if (KIT) return; KIT = {}; const jobs = { kdust: [.55, 1, boom(.3, 210, 49, 2.6)], kclub: [.75, 1, boom(.42, 240, 43, 1.9)], sdust: [.7, 1, crackS(.15, 186, 3, .1)], sclub: [.7, 1, crackS(.19, 205, 1.9, .13)], hat: [.12, 1, metal(.034, .5)], open: [.5, 1, metal(.24, .5)], crash: [2.4, 1, to => { metal(1.7, .9)(to) }], clap: [.4, 1, claps] };
    try { await Promise.all(Object.entries(jobs).map(async ([k, a]) => { KIT[k] = await print(...a) })); REC = await print(SEG * 4 + .4, 2, press) } catch (e) { } }
  const shot = (k, t, v, p = 0, rate = 1, to = drums) => { const b = KIT?.[k]; if (!b) return false; const s = ac.createBufferSource(), g = G(v); s.buffer = b; s.playbackRate.value = rate; s.connect(g); if (p && ac.createStereoPanner) { const n = ac.createStereoPanner(); n.pan.value = p; g.connect(n); n.connect(to) } else g.connect(to); s.start(t); return true };
  const chop = (t, c, from, d, v, dark) => { const s = ac.createBufferSource(), g = G(0, wide), f = Fl('lowpass', dark || 6500, .7, g); s.buffer = REC; s.playbackRate.value = UP; s.connect(f); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * .7, t + .006); g.gain.setValueAtTime(v * .7, Math.max(t + .007, t + d - .02)); g.gain.linearRampToValueAtTime(0, t + d); g.connect(G(.16, rev)); s.start(t, c * SEG + from * UP, (d + .02) * UP) };
  const dip = (t, k = .5) => { duck.gain.cancelScheduledValues(t); duck.gain.setValueAtTime(k, t); duck.gain.setTargetAtTime(1, t + .035, .055) };
  const kick = (t, v) => { dip(t); if (shot('k' + kit, t, v * (kit === 'dust' ? .74 : .5))) return; const g = G(0, drums); env(g, t, .002, v, .3); osc('sine', 150, t, .4, g).frequency.exponentialRampToValueAtTime(48, t + .085) };
  const snare = (t, v) => { const r = G(0, rev); env(r, t, .001, v * .16, .12); nz(t, .15, Fl('bandpass', 2600, .7, r)); if (shot('s' + kit, t, v * .95, 0, v < .5 ? 1.06 : 1)) return; const g = G(0, drums); env(g, t, .001, v * .62, .16); nz(t, .22, Fl('highpass', 1500, .6, g), .9) };
  const hat = (t, v, d = .035) => { v *= .86 + Math.random() * .28; if (shot(d > .1 ? 'open' : 'hat', t, v * .4, .26, .97 + Math.random() * .06)) return; const g = G(0, drums); env(g, t, .001, v * .24, d); nz(t, d + .05, Fl('highpass', 7500, .8, g), 1.3) };
  const cow = (t, v) => { const g = G(0, drums); env(g, t, .001, v * .12, .16); const f = Fl('bandpass', 1100, 1.4, g); osc('square', 562, t, .25, f); osc('square', 845, t, .25, f) };
  const bass = (t, m, d, tr) => { const syn = tr.voice === 'synth', g = G(0, low), f = Fl('lowpass', syn ? 900 : 480, syn ? 6 : 1, g), L = tr.voice === 'bell' ? .1 : tr.chop ? .25 : tr.voice === 'vibes' ? .11 : .17; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(L, t + .01); g.gain.setTargetAtTime(L * .72, t + .05, .2); g.gain.setTargetAtTime(.0001, t + d, .03); if (syn) { f.frequency.setValueAtTime(1700, t); f.frequency.exponentialRampToValueAtTime(260, t + .16) } const o = osc('sine', mt(m) * (tr.chop ? 1.5 : 1), t, d + .3, g); if (tr.chop) o.frequency.exponentialRampToValueAtTime(mt(m), t + .035); osc(syn ? 'sawtooth' : 'triangle', mt(m), t, d + .3, tr.chop ? G(.5, f) : f) };
  const key = (t, m, d, v, type) => {
    const f = mt(m) * (1 + (Math.random() - .5) * .002), g = G(0, wide); g.connect(G(.24, rev));
    if (type === 'pad') { env(g, t, .25, v * .24, d * 1.2); const l = Fl('lowpass', 1100, .5, g); osc('sawtooth', f * .997, t, d * 1.5 + .4, l); osc('sawtooth', f * 1.005, t, d * 1.5 + .4, l); return }
    if (type === 'stab') { env(g, t, .004, v * .16, .16); const l = Fl('lowpass', 3200, 2, g); l.frequency.exponentialRampToValueAtTime(600, t + .15); osc('sawtooth', f, t, .3, l); osc('square', f * 1.004, t, .3, l); return }
    env(g, t, .006, v * .4, d + .5); const c = osc('sine', f, t, d + .7, g), mg = ac.createGain(); mg.connect(c.frequency); mg.gain.setValueAtTime(f * 1.25 * v, t); mg.gain.exponentialRampToValueAtTime(f * .06, t + .5); osc('sine', f, t, d + .7, mg); const tg = G(0, g); env(tg, t, .001, .15, .06); osc('sine', f * 7, t, .1, tg);
  };
  const lead = (t, m, d, v) => {
    const f = mt(m), g = G(0, duck); g.connect(G(.34, rev)); g.connect(G(.42, echo));
    if (v === 'piano') { env(g, t, .003, .21, .5 + d * 1.5); const l = Fl('lowpass', 2600, .5, g); l.frequency.setTargetAtTime(700, t + .02, .25); for (const [k, a, z] of [[1, 1, 0], [2.002, .5, 0], [3.006, .24, 0], [4.02, .12, 0], [.999, .6, 1]]) osc(z ? 'triangle' : 'sine', f * k, t, d * 1.6 + .7, G(a * .5, l)); const h = G(0, g); env(h, t, .0006, .5, .014); nz(t, .03, Fl('bandpass', 1500, .8, h)) }
    else if (v === 'vibes') { env(g, t, .003, .3, 1.1); osc('sine', f, t, 1.3, g); const h = G(0, g); env(h, t, .001, .28, .22); osc('sine', f * 4, t, .3, h) }
    else if (v === 'bell') { env(g, t, .002, .23, .8); const c = osc('sine', f, t, 1, g), mg = ac.createGain(); mg.connect(c.frequency); mg.gain.setValueAtTime(f * 2.4, t); mg.gain.exponentialRampToValueAtTime(f * .05, t + .4); osc('sine', f * 3.5, t, 1, mg) }
    else { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.09, t + .01); g.gain.setTargetAtTime(.0001, t + d * .8, .04); const l = Fl('lowpass', 2200, 3, g); osc('square', f, t, d + .3, l); osc('sawtooth', f * 1.005, t, d + .3, l) }
  };
  // air rushing in before a new part, a cymbal when it lands
  const rise = (t, d) => { const g = G(0, wide), f = Fl('bandpass', 500, .8, g); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.11, t + d); g.gain.linearRampToValueAtTime(0, t + d + .03); f.frequency.setValueAtTime(500, t); f.frequency.exponentialRampToValueAtTime(6500, t + d); nz(t, d + .05, f) };
  function play16(tr, s, t, sp) {
    const i = s % 16, bar = s / 16 | 0, sec = bar % 16, p4 = bar % 4, pk = a => a[bar % a.length][i], hum = () => (Math.random() - .5) * .006, intro = bar < 2, brk = sec === 15 && i >= 8;
    kit = tr.kit; t = Math.max(t + (i & 1 ? tr.swing * sp : 0), ac.currentTime); const soul = tr.chop && REC, calm = soul && sec >= 8 && sec < 10;
    if (!i && (bar === 2 || sec === 4 || sec === 10)) shot('crash', t, .16, -.3); if (!i && (sec === 3 || sec === 9)) rise(t + sp * 8, sp * 8);
    if (soul) for (const [a, c, from, n, v] of calm ? [[0, p4, 0, 16, 1]] : tr.chop[p4]) if (a === i) chop(t, c, from * sp / drag2, n * sp * .985, v, intro ? 700 + bar * 700 + i * 60 : calm ? 1500 : 0);
    if (!intro && !brk && !(calm && sec === 9)) { if (pk(tr.kick) === 'x') kick(t, .95); }
    if (!intro) { const c = pk(tr.snare); if (c === 'x') snare(t + .006, .9); else if (c === 'o') snare(t, .28); if (brk && i > 11) snare(t, .3 + (i - 11) * .12) }
    const h = pk(tr.hat); if (bar > 0) { if (h === 'O') hat(t, .8, .22); else if (h === 'r') for (let k = 0; k < 3; k++) hat(t + k * sp * .66, .55 - k * .1); else if (h === '3') for (let k = 0; k < 3; k++) hat(t + k * sp / 3, .3 + k * .1); else if (h === 'x') hat(t + Math.abs(hum()), i % 4 ? .5 : .85) }
    if (tr.bell && sec > 3 && pk(tr.bell) === 'x') cow(t, .8);
    if (!soul && pk(tr.comp) === 'x') tr.chords[p4].forEach((m, k) => key(t + k * .008, m, tr.key === 'pad' ? sp * 14 : sp * 4, i ? .6 : .85, tr.key));
    if (!intro) for (const n of tr.bass[p4]) if (n[0] === i) bass(t, n[1], n[2] * sp * .92, tr);
    if ((sec >= 4 && sec < 8) || sec >= 10) for (const n of tr.lead[p4]) if (n[0] === i) lead(t + Math.abs(hum()), n[1], n[2] * sp, tr.voice);
  }
  let chasing = false, back = 0;
  // a long, dirty sub that slides a little when it starts
  const sub = (t, m, d) => { const f = mt(m), g = G(0, low); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.15, t + .008); g.gain.setTargetAtTime(.105, t + .06, .15); g.gain.setTargetAtTime(.0001, t + d, .05); const o = osc('sine', f * 1.9, t, d + .35, g); o.frequency.exponentialRampToValueAtTime(f, t + .05); const h = G(.2, g), l = Fl('lowpass', 520, .7, h); osc('sawtooth', f, t, d + .35, l) };
  const clap = t => { const r = G(0, rev); env(r, t, .001, .26, .14); nz(t, .2, Fl('bandpass', 2100, .7, r)); shot('clap', t, .62); snare(t, .5) };
  function run16(s, t, sp) {
    const i = s % 16, bar = s / 16 | 0, p = bar % 4, hot = bar % 8 > 3; kit = 'club'; t = Math.max(t, ac.currentTime); if (s === 0) { const g = G(0, drums); env(g, t, .002, .7, 1.1); nz(t, 1.3, Fl('lowpass', 900, .6, g)) }
    if (RUN.kick[p][i] === 'x') kick(t, .9); if (i === 8) clap(t); if (p === 3 && i === 15) clap(t + sp * .4);
    const h = RUN.hat[p][i]; if (h === 'x') hat(t, i % 4 ? .5 : .8); else if (h === '3') for (let k = 0; k < 3; k++) hat(t + k * sp / 3, .4 + k * .12, .022); else if (h === 'r') for (let k = 0; k < 6; k++) hat(t + k * sp / 3, .7 - k * .07, .022); if (hot && i % 8 === 4) hat(t, .55, .16);
    for (const n of RUN.sub[p]) if (n[0] === i) sub(t, n[1], n[2] * sp * .95); if (!i && RUN.pad[p]) RUN.pad[p].forEach(m => key(t, m + 12, sp * (p ? 15 : 30), 1.15, 'pad'));
    for (const n of RUN.bell[p]) if (n[0] === i) { lead(t, n[1], n[2] * sp, 'bell'); if (hot) lead(t + sp * .5, n[1] - 12, n[2] * sp, 'bell') }
  }
  const beatEcho = bpm => { for (const d of [echo.L, echo.R]) d.delayTime.value = 45 / bpm };
  let slowT = 0, drag2 = 1; // slow-mo drags the beat along
  function tick() { if (!on) return; if (chasing) { const sp = 60 / RUN.bpm / 4; if (next < ac.currentTime - .3) next = ac.currentTime + .05; while (next < ac.currentTime + .18) { run16(step, next, sp); step++; next += sp } return } const tr = TRACKS[ti], sp = 60 / tr.bpm / 4 * drag2; if (next < ac.currentTime - .3) next = ac.currentTime + .05; while (next < ac.currentTime + .18) { play16(tr, step, next, sp); step++; next += sp } if (step >= 16 * 48) api.track(ti + 1) }
  const api = {
    TRACKS, cook, get rec() { return REC }, get kit() { return KIT }, get track_i() { return ti }, get on() { return on }, get live() { return on && ac?.state === 'running' }, get vol() { return vol },
    count: 0, wake() { if (!ac) { try { build(new (window.AudioContext || window.webkitAudioContext)()); cook() } catch (e) { return } timer = setInterval(tick, 40) } ac.resume() },
    start() { if (!ac) { try { build(new (window.AudioContext || window.webkitAudioContext)()); cook() } catch (e) { return } timer = setInterval(tick, 40) } ac.resume(); if (!on) { on = true; api.track(ti) } },
    sleep(h) { if (ac) h ? ac.suspend() : ac.resume() },
    track(i) { chasing = false; ti = (i + TRACKS.length) % TRACKS.length; step = 0; if (ac) { next = ac.currentTime + .12; tone.frequency.setTargetAtTime(TRACKS[ti].tone, ac.currentTime, .1); beatEcho(TRACKS[ti].bpm); crack.gain.setTargetAtTime(on ? TRACKS[ti].crackle : 0, ac.currentTime, .1) } api.onchange && api.onchange() },
    setVol(v) { vol = v; if (ac) bus.gain.setTargetAtTime(v * 1.05, ac.currentTime, .03) },
    // the music for a police chase, and back to where the song was
    chase(b) { if (chasing === b) return; chasing = b; if (b) { back = step; step = 0 } else step = back - back % 16; if (!ac) return; next = ac.currentTime + (b ? .03 : .35); tone.frequency.cancelScheduledValues(ac.currentTime); tone.frequency.setTargetAtTime(b ? 12000 : TRACKS[ti].tone, ac.currentTime, .05); beatEcho(b ? RUN.bpm : TRACKS[ti].bpm); crack.gain.setTargetAtTime(on && !b ? TRACKS[ti].crackle : 0, ac.currentTime, .1) },
    slow(b) { if (b) slowT = performance.now(); drag2 = performance.now() - slowT < 700 && slowT ? 1.7 : 1 },
    muffle(b) { if (ac && !chasing) tone.frequency.setTargetAtTime(b ? 420 : TRACKS[ti].tone, ac.currentTime, .15) },
    hiss(on, wide, out) { if (!ac) return; const t = ac.currentTime; hs.g.gain.setTargetAtTime(on ? .035 + out * .035 + wide * .03 : 0, t, on ? .012 : .03); hs.f.frequency.setTargetAtTime(6200 - wide * 3400, t, .04) },
    scrub(speed, wet, rough) { if (!ac) return; const t = ac.currentTime; scr.g.gain.setTargetAtTime(Math.min(.16, speed * .05) * (1.25 - wet * .75), t, .025); scr.f.frequency.setTargetAtTime(1200 + Math.min(speed, 3) * 1100 + (1 - rough) * 900, t, .04) },
    fx(n) {
      api.count++; if (!ac) return; const t = ac.currentTime, b = (type, f, a, d, f2) => { const g = G(0, fxb); env(g, t + a, .002, .16, d); const o = osc(type, f, t + a, d + .05, g); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + a + d) }, ns = (f, q, a, d, v) => { const g = G(0, fxb); env(g, t + a, .002, v, d); nz(t + a, d + .05, Fl('bandpass', f, q, g)) };
      if (n === 'rattle') for (let i = 0; i < 9; i++) { const a = i * .085 + Math.random() * .02; ns(i & 1 ? 2300 : 2900, 14, a, .035, .9); ns(5200, 6, a, .015, .25) } else
      if (n === 'stamp') { ns(180, 1, 0, .09, 1); ns(1200, 1.5, 0, .03, .5) } else if (n === 'level') [523, 659, 784, 1046, 1318].forEach((f, i) => { b('triangle', f, i * .08, .45); b('sawtooth', f / 2, i * .08, .3) }); else if (n === 'cap') { ns(2600, 3, 0, .03, .5); ns(1500, 3, .05, .03, .35) } else if (n === 'pump') { ns(900, 2, 0, .05, .5); ns(2200, 3, .06, .03, .25) } else if (n === 'squeeze') { ns(500, 2, 0, .14, .35); ns(1300, 4, .05, .1, .2) }
      else if (n === 'shake') for (let i = 0; i < 4; i++) ns(3200, 7, i * .075, .025, .5); else if (n === 'photo') { ns(3800, 1, 0, .03, .5); ns(2000, 1, .09, .05, .4) } else if (n === 'buff') { ns(700, .8, 0, .5, .3); ns(900, .8, .3, .45, .25) }
      else if (n === 'steps') for (let i = 0; i < 5; i++) { ns(260, 1.6, i * .3, .06, .5 + i * .1); ns(1400, 2, i * .3 + .03, .03, .12) } else if (n === 'spot') { b('square', 740, 0, .12, 720); b('square', 988, .14, .22, 960) } else if (n === 'bust') { for (let i = 0; i < 3; i++) { b('sawtooth', 520, i * .5, .25, 860); b('sawtooth', 860, i * .5 + .25, .25, 520) } }
      else if (n === 'star') { b('triangle', 880, 0, .12); b('triangle', 1318, .09, .3) } else if (n === 'win') [523, 659, 784, 1046].forEach((f, i) => b('triangle', f, i * .1, .35)); else if (n === 'click') ns(1800, 4, 0, .02, .3); else if (n === 'hey') hey(t + .01, .9 + Math.random() * .2); else if (n === 'tap') { const k = .94 + Math.random() * .12; ns(1150 * k, 5, 0, .028, .75); ns(320 * k, 2, 0, .045, .6) } else if (n === 'slap') { ns(1900, 1.2, 0, .035, .55); ns(420, 1.4, .006, .07, .6) } else if (n === 'psst') { ns(6200, .9, 0, .16, .34); ns(3600, 1.2, .01, .1, .2); ns(240, 1.6, 0, .05, .6) } else if (n === 'bell') { b('sine', 2349, 0, .5); b('sine', 4700, 0, .2); b('sine', 1865, .13, .7); b('sine', 3730, .13, .25); ns(300, 1.4, 0, .08, .4) } else if (n === 'walk') { for (const [a, v] of [[0, .6], [.2, .5]]) { ns(230 + Math.random() * 50, 1.6, a, .06, v); ns(1300, 2, a + .025, .03, .13) } } else if (n === 'swish') { ns(1500, .7, 0, .13, .22); ns(2800, .8, .06, .16, .18) } else if (n === 'clink') { b('sine', 2650, 0, .16); b('sine', 3980, .004, .1); ns(1000, 4, 0, .03, .5) } else if (n === 'can') { ns(2600, 14, 0, .04, .9); ns(2300, 14, .09, .04, .7); ns(700, 3, 0, .04, .5) } else if (n === 'shut') { ns(210, 1.3, 0, .1, .8); ns(900, 2, .012, .03, .35) } else if (n === 'knob') { ns(2100, 7, 0, .018, .8); ns(800, 5, .035, .025, .6) } else if (n === 'till') { ns(2600, 3, 0, .03, .5); ns(900, 2, .05, .05, .5); b('triangle', 1568, .1, .5); b('triangle', 2093, .17, .7); b('sine', 4186, .17, .4) } else if (n === 'peel') { for (let i = 0; i < 9; i++) ns(2100 + i * 330, 2.2, i * .042, .05, .3 + i * .035); ns(700, 1.5, .4, .05, .4) } else if (n === 'lamp') { ns(380, 2, 0, .07, .9); ns(1900, 4, .02, .03, .45); b('sine', 118, .05, .5, 104) }
    },
    async takeRun(sec = 14) { const o = new OfflineAudioContext(2, 44100 * sec, 44100), keep = [ac, out, bus, duck, drums, rev, nbuf, crack, scr, fxb, tone, hs, wide, echo, low]; build(o); tone.frequency.value = 12000; beatEcho(RUN.bpm); const sp = 60 / RUN.bpm / 4; for (let s = 0; s * sp < sec - 1; s++) run16(s, .1 + s * sp, sp); const r = o.startRendering(); [ac, out, bus, duck, drums, rev, nbuf, crack, scr, fxb, tone, hs, wide, echo, low] = keep; return r },
    async take(n, sec = 1.4) { const o = new OfflineAudioContext(2, 44100 * sec, 44100), keep = [ac, out, bus, duck, drums, rev, nbuf, crack, scr, fxb, tone, hs, wide, echo, low]; build(o); api.fx(n); const r = o.startRendering(); [ac, out, bus, duck, drums, rev, nbuf, crack, scr, fxb, tone, hs, wide, echo, low] = keep; return r },
    async probe(i, sec = 24) { const o = new OfflineAudioContext(2, 44100 * sec, 44100), keep = [ac, out, bus, duck, drums, rev, nbuf, crack, scr, fxb, tone, hs, wide, echo, low]; build(o); const tr = TRACKS[i], sp = 60 / tr.bpm / 4; tone.frequency.value = tr.tone; beatEcho(tr.bpm); crack.gain.value = tr.crackle; for (let s = 0; s * sp < sec - 1; s++) play16(tr, s, .1 + s * sp, sp); const r = o.startRendering(); [ac, out, bus, duck, drums, rev, nbuf, crack, scr, fxb, tone, hs, wide, echo, low] = keep; return r },
  };
  return api;
})();
