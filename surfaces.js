// Walls. Each paints a color map (c) and a data map (d: red = height, green = gloss, blue = metal) at 1920x1080.
// The engine adds grain, grime and light on top. mm = pixels per millimetre, so nib sizes stay true to scale.
const W = 1920, H = 1080;
let _s = 1;
const seed = n => { _s = n }, R = (a = 1, b = 0) => { _s = (_s * 16807) % 2147483647; return b + (_s / 2147483647) * (a - b) };
const dat = (h, g, m = 0) => `rgb(${h * 255 | 0},${g * 255 | 0},${m * 255 | 0})`;
const fill = (x, s, a, b, w, h, r) => { x.fillStyle = s; if (r) { x.beginPath(); x.roundRect(a, b, w, h, r); x.fill() } else x.fillRect(a, b, w, h) };
const text = (x, t, px, py, font, col, al = 'left', rot = 0) => { x.save(); x.translate(px, py); x.rotate(rot); x.font = font; x.fillStyle = col; x.textAlign = al; x.textBaseline = 'middle'; x.fillText(t, 0, 0); x.restore() };
const F = '"Archivo","Arial Narrow",Arial,sans-serif';

function slap(c, d, x, y, w, h, rot, bg, draw) { // an old sticker, slightly raised
  for (const [k, s] of [[c, bg], [d, dat(.62, .5)]]) {
    k.save(); k.translate(x, y); k.rotate(rot);
    if (k === c) { k.shadowColor = 'rgba(0,0,0,.45)'; k.shadowBlur = 5; k.shadowOffsetY = 2 }
    fill(k, s, -w / 2, -h / 2, w, h, 6); k.shadowColor = 'transparent'; if (k === c) draw(k, w, h); k.restore();
  }
}
// a word in the tag alphabet, w wide, with its middle at x, y
// quota: which of the small tags a wall may show. Solid ones (a = 1) sit on stickers and signs and always stay.
const _old = {}; let quota = null; const oldTag = (c, t, x, y, w, col, rot = 0, a = .8) => { if (quota && a < 1 && !quota.keep.includes(quota.n++)) return; const L = _old[t] ||= (T => ({ T, p: new Path2D(T.o) }))(Guide.lesson(t)), W1 = L.T.a >= 1 ? 1000 : 1000 * L.T.a, k = w / W1; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot); c.scale(k, k); c.translate(-W1 / 2, -W1 / L.T.a / 2); c.fillStyle = c.strokeStyle = col; c.lineWidth = 15; c.lineJoin = "round"; c.fill(L.p, 'evenodd'); c.stroke(L.p); c.restore() };

const SURFACES = [
  { id: 'brick', name: 'Brick alley', mm: 1.6, grain: .34, gscale: .5, grime: .5, stain: .35, brush: 0, absorb: .5, drip: .7, bleed: .8, tone: [1.05, .96, .86], hint: 'Rough. Solids skip over the mortar, mops fill it.',
    paint(c, d) {
      seed(41); fill(c, '#8d8478', 0, 0, W, H); fill(d, dat(.3, .05), 0, 0, W, H);
      for (let r = -1; r < 10; r++) for (let i = -1; i < 7; i++) {
        const x = i * 344 + (r & 1 ? 172 : 0), y = r * 120 + 8, t = R(), l = R(8, -8);
        const col = t < .1 ? [70, 48, 46] : t < .28 ? [148, 76, 56] : t < .8 ? [130, 60, 46] : [160, 92, 68];
        c.fillStyle = `rgb(${col.map(v => v + l).join()})`; d.fillStyle = dat(R(.82, .68), .12);
        for (const k of [c, d]) { k.beginPath(); k.roundRect(x + R(3), y + R(3), 326 + R(3), 102 + R(3), 7); k.fill() }
      }
      c.globalAlpha = .82; fill(c, '#b3a998', 520, 190, 830, 452); c.globalAlpha = .75; fill(c, '#a59c8f', 1180, 330, 420, 330); c.globalAlpha = 1; // the buff
      slap(c, d, 172, 250, 236, 330, -.03, '#e6dcc4', (k, w, h) => { fill(k, '#c5281f', -w / 2, -h / 2, w, 92); text(k, 'LIVE', 0, -h / 2 + 48, `900 72px ${F}`, '#f6ecd6', 'center'); text(k, 'FRIDAY', 0, -18, `900 54px ${F}`, '#1c1a1b', 'center'); text(k, 'BASEMENT', 0, 36, `800 34px ${F}`, '#1c1a1b', 'center'); text(k, 'doors at ten', 0, 92, `600 25px ${F}`, '#1c1a1b', 'center') });
      oldTag(c, 'HAYAT', 1680, 830, 330, '#20242e', -.08, .75); oldTag(c, '1UP', 240, 640, 230, '#e9e6df', -.06, .6); oldTag(c, 'NOUR', 960, 905, 210, '#20242e', .03, .45);
    } },
  { id: 'train', name: 'Subway car', mm: 1.6, grain: .03, gscale: .8, grime: .16, stain: .3, brush: .5, absorb: 0, drip: 1.15, bleed: 0, tone: [.95, 1, 1.06], hint: 'Brushed steel. Everything slides and drips fast.',
    paint(c, d) {
      fill(c, '#a9adb1', 0, 0, W, H); fill(d, dat(.5, .62, 1), 0, 0, W, H);
      fill(c, '#23468f', 0, 96, W, 44); fill(d, dat(.52, .5), 0, 96, W, 44); fill(c, '#c9302c', 0, 140, W, 14); fill(d, dat(.52, .5), 0, 140, W, 14);
      for (let y = 800; y < H; y += 40) { fill(c, '#8f9397', 0, y, W, 9); fill(c, '#c3c7ca', 0, y + 9, W, 5); fill(d, dat(.36, .5, 1), 0, y, W, 9) }
      for (const x of [70, 1310]) { fill(c, '#55585c', x, 0, 8, H); fill(d, dat(.3, .3, .6), x, 0, 8, H); for (let y = 30; y < H; y += 62) for (const k of [c, d]) { k.fillStyle = k === c ? '#bfc3c6' : dat(.66, .7, 1); k.beginPath(); k.arc(x + 30, y, 6, 0, 7); k.fill() } }
      for (const k of [c, d]) { fill(k, k === c ? '#2c2e31' : dat(.42, .35, 0), 1420, 210, 440, 500, 46); if (k === c) { const g = k.createLinearGradient(1420, 210, 1860, 710); g.addColorStop(0, '#2e3f4a'); g.addColorStop(.45, '#141a20'); g.addColorStop(1, '#3a3229'); fill(k, g, 1444, 234, 392, 452, 28) } else fill(k, dat(.36, .98, 0), 1444, 234, 392, 452, 28) }
      c.save(); c.globalAlpha = .13; c.fillStyle = '#fff'; c.beginPath(); c.moveTo(1500, 234); c.lineTo(1600, 234); c.lineTo(1500, 686); c.lineTo(1444, 686); c.lineTo(1444, 480); c.fill(); c.restore();
      c.fillStyle = '#c9302c'; c.beginPath(); c.arc(210, 268, 58, 0, 7); c.fill(); text(c, '7', 210, 274, `800 84px ${F}`, '#fff', 'center'); text(c, '4182', 1190, 268, `700 52px ${F}`, '#23262a', 'center');
      seed(9); c.globalAlpha = .13; c.strokeStyle = '#fff'; for (let i = 0; i < 26; i++) { c.lineWidth = R(2, .5); c.beginPath(); const x = R(1300), y = R(800, 170); c.moveTo(x, y); c.quadraticCurveTo(x + R(80, -80), y + R(60, -60), x + R(180, -180), y + R(90, -90)); c.stroke() } c.globalAlpha = 1;
      oldTag(c, '1UP', 1600, 560, 230, '#d5dde2', -.05, .5); oldTag(c, 'STOKA', 1640, 850, 300, '#1c1f24', -.04, .7); oldTag(c, 'NOUR', 250, 700, 220, '#1f3f8c', -.08, .65); oldTag(c, 'PABLO', 960, 900, 200, '#1c1f24', .03, .4);
    } },
  { id: 'tile', name: 'Metro tiles', mm: 1.6, grain: .025, gscale: .3, grime: .16, stain: .2, brush: 0, absorb: 0, drip: 1.3, bleed: 0, tone: [.98, 1.02, .94], hint: 'Glazed ceramic. Inks pour, lines jump at the grout.',
    paint(c, d) {
      seed(77); fill(c, '#7f7c72', 0, 0, W, H); fill(d, dat(.3, .08), 0, 0, W, H);
      for (let r = 0; r < 9; r++) for (let i = -1; i < 9; i++) {
        const x = i * 240 + (r & 1 ? 120 : 0), y = 232 + r * 120, l = R(10, -10), chip = R() < .03;
        fill(c, `rgb(${226 + l},${223 + l},${208 + l})`, x + 3, y + 3, 234, 114, 7); fill(d, dat(.62, .95), x + 3, y + 3, 234, 114, 7); fill(d, dat(.7, .95), x + 13, y + 13, 214, 94, 5);
        if (chip) { c.fillStyle = '#a89c86'; d.fillStyle = dat(.4, .1); for (const k of [c, d]) { k.beginPath(); k.moveTo(x + 3, y + 3); k.lineTo(x + 50, y + 3); k.lineTo(x + 30, y + 22); k.lineTo(x + 3, y + 36); k.fill() } }
      }
      const cols = ['#1d5f6e', '#246f7e', '#17505e', '#2b7f8a'];
      for (let y = 0; y < 232; y += 29) for (let x = 0; x < W; x += 29) { const e = y < 29 || y > 174; fill(c, e ? ['#b5552f', '#c9693c', '#9d4526'][R(3) | 0] : cols[R(4) | 0], x + 2, y + 2, 25, 25, 3); fill(d, dat(.62, .9), x + 2, y + 2, 25, 25, 3) }
      fill(c, '#efe8d3', 560, 40, 800, 124, 4); fill(d, dat(.62, .9), 560, 40, 800, 124); text(c, 'DEPOT ST', 960, 106, `800 104px ${F}`, '#17303a', 'center');
      oldTag(c, 'PABLO', 1670, 620, 300, '#1c2a63', -.06, .75); oldTag(c, '1UP', 240, 460, 210, '#b3202a', -.08, .75); oldTag(c, 'HAYAT', 960, 910, 220, '#17151a', .02, .45);
    } },
  { id: 'shutter', name: 'Shop shutter', mm: 1.6, grain: .06, gscale: .7, grime: .4, stain: .55, brush: .12, absorb: .1, drip: 1, bleed: .1, tone: [1.08, .97, .84], hint: 'Ribbed steel. Your line bumps on every slat.',
    paint(c, d) {
      fill(c, '#c3b79c', 0, 0, W, H);
      for (let y = -40; y < 980; y += 116) {
        let g = c.createLinearGradient(0, y, 0, y + 116); g.addColorStop(0, '#6d6454'); g.addColorStop(.07, '#d8cdb3'); g.addColorStop(.5, '#c6ba9f'); g.addColorStop(.9, '#a2977e'); g.addColorStop(1, '#5b5344'); fill(c, g, 0, y, W, 117);
        g = d.createLinearGradient(0, y, 0, y + 116); g.addColorStop(0, dat(.28, .3, .1)); g.addColorStop(.12, dat(.62, .42, .1)); g.addColorStop(.5, dat(.68, .42, .1)); g.addColorStop(.88, dat(.62, .42, .1)); g.addColorStop(1, dat(.28, .2, .1)); fill(d, g, 0, y, W, 117);
      }
      fill(c, '#4a4d52', 0, 985, W, 95); fill(d, dat(.75, .5, .8), 0, 985, W, 95); fill(c, '#6d7177', 0, 985, W, 8);
      for (const x of [0, 1868]) { fill(c, '#3c3f44', x, 0, 52, H); fill(d, dat(.8, .4, .6), x, 0, 52, H) }
      for (const k of [c, d]) { k.strokeStyle = k === c ? '#b9bcc0' : dat(.95, .8, 1); k.lineWidth = 12; k.beginPath(); k.arc(960, 978, 26, Math.PI, 0); k.stroke(); fill(k, k === c ? '#b58a35' : dat(.95, .7, 1), 922, 978, 76, 60, 8); fill(k, k === c ? '#2b2210' : dat(.6, .2), 955, 996, 10, 24, 5) }
      oldTag(c, 'STOKA', 270, 800, 340, '#2b4f86', -.08, .65); oldTag(c, 'NOUR', 1660, 540, 270, '#17151a', -.05, .6); oldTag(c, '1UP', 960, 890, 150, '#8f1d24', .04, .5); slap(c, d, 1700, 850, 150, 100, .08, '#f1efe8', (k, w, h) => { fill(k, '#1f3f8c', -w / 2, -h / 2, w, 34); text(k, 'NO PARKING', 0, -h / 2 + 18, `800 20px ${F}`, '#fff', 'center'); text(k, 'IN USE', 0, 10, `900 34px ${F}`, '#1a1a1a', 'center'); text(k, '24 HOURS', 0, 38, `700 15px ${F}`, '#1a1a1a', 'center') });
    } },
  { id: 'cabinet', name: 'Utility box', mm: 1.6, grain: .1, gscale: 1.1, grime: .35, stain: .5, brush: 0, absorb: .05, drip: 1, bleed: .05, tone: [1, 1.02, .96], hint: 'Painted sheet metal. Smooth, a favourite for quick hits.',
    paint(c, d) {
      fill(c, '#6b4a3a', 0, 0, W, H); fill(d, dat(.2, .05), 0, 0, W, H);
      fill(c, '#77938a', 60, -20, 1800, 1030, 12); fill(d, dat(.6, .35), 60, -20, 1800, 1030, 12);
      for (const x of [96, 972]) { for (const [o, a, b] of [[0, '#4a5f59', dat(.4, .2)], [6, '#83a097', dat(.66, .4)]]) { fill(c, a, x + o, 28 + o, 852 - o * 2, 930 - o * 2, 10); fill(d, b, x + o, 28 + o, 852 - o * 2, 930 - o * 2, 10) } }
      for (const x of [230, 1106]) for (let i = 0; i < 6; i++) { const y = 74 + i * 24; fill(c, '#33443f', x, y, 584, 9, 4); fill(c, '#a2bbb3', x, y + 9, 584, 3); fill(d, dat(.3, .1), x, y, 584, 9, 4); fill(d, dat(.8, .4), x, y + 9, 584, 4) }
      for (const k of [c, d]) { fill(k, k === c ? '#2b2d30' : dat(.85, .5, .5), 992, 470, 40, 150, 10); fill(k, k === c ? '#a7abae' : dat(.95, .8, 1), 1000, 486, 24, 70, 8); for (const y of [120, 860]) for (const x of [84, 1836]) fill(k, k === c ? '#5b7069' : dat(.8, .4), x - 10, y, 20, 70, 5) }
      for (const k of [c]) { k.save(); k.translate(1650, 380); k.fillStyle = '#f3c81f'; k.strokeStyle = '#17171a'; k.lineWidth = 9; k.lineJoin = 'round'; k.beginPath(); k.moveTo(0, -76); k.lineTo(86, 70); k.lineTo(-86, 70); k.closePath(); k.fill(); k.stroke(); k.fillStyle = '#17171a'; k.beginPath(); k.moveTo(14, -38); k.lineTo(-24, 18); k.lineTo(0, 18); k.lineTo(-10, 56); k.lineTo(28, 2); k.lineTo(4, 2); k.closePath(); k.fill(); k.restore() }
      slap(c, d, 230, 850, 170, 110, -.1, '#f4f1ea', (k, w, h) => { fill(k, '#2351a5', -w / 2, -h / 2, w, 36); text(k, 'HELLO', 0, -h / 2 + 19, `900 26px ${F}`, '#fff', 'center'); oldTag(k, 'NOUR', 0, 18, 128, '#18181a', 0, 1) }); oldTag(c, '1UP', 1640, 700, 230, '#17151a', -.06, .75); oldTag(c, 'HAYAT', 270, 600, 260, '#efeae0', -.07, .65); oldTag(c, 'PABLO', 960, 900, 190, '#17151a', .02, .4);
      slap(c, d, 390, 890, 96, 96, .15, '#e8482f', (k) => text(k, 'FX', 0, 2, `900 54px ${F}`, '#fff', 'center')); text(c, 'EB 0417', 1398, 915, `700 30px ${F}`, '#2b3a36', 'center');
    } },
  { id: 'glass', name: 'Bus shelter glass', mm: 1.6, grain: 0, gscale: .1, grime: .08, stain: .15, brush: 0, absorb: 0, drip: 1.35, bleed: 0, tone: [1, 1, 1.05], hint: 'Slick glass over a wet street. Paint pops, ink glows.',
    paint(c, d) {
      seed(23); let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1d2f47'); g.addColorStop(.5, '#5b5268'); g.addColorStop(.62, '#8d6257'); g.addColorStop(.68, '#2b2a35'); g.addColorStop(1, '#17171f'); fill(c, g, 0, 0, W, H); fill(d, dat(.5, 1), 0, 0, W, H);
      const soft = (x, y, r, col, a) => { const q = c.createRadialGradient(x, y, r * .55, x, y, r); q.addColorStop(0, col); q.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = a; c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); c.globalAlpha = 1 };
      for (let x = -60; x < W; x += R(230, 120)) { const h = R(460, 160), w = R(240, 120), q = c.createLinearGradient(x, 0, x + w, 0); q.addColorStop(0, 'rgba(24,27,40,0)'); q.addColorStop(.15, 'rgba(24,27,40,.9)'); q.addColorStop(.85, 'rgba(24,27,40,.9)'); q.addColorStop(1, 'rgba(24,27,40,0)'); fill(c, q, x, 700 - h, w, h + 40) }
      for (let i = 0; i < 70; i++) soft(R(W), R(700, 260), R(34, 12), ['#ffd18a', '#ffb45e', '#fff0cf', '#9fd4ff'][R(4) | 0], R(.6, .2));
      for (const [x, col] of [[260, '#ff4d40'], [340, '#ff4d40'], [780, '#ffe7b0'], [900, '#ffe7b0'], [1420, '#46e0b4'], [1610, '#ff9d3c'], [1100, '#ff5a48']]) { soft(x, 720, 74, col, .75); for (let i = 0; i < 9; i++) soft(x + R(20, -20), 800 + i * 32, 46 - i * 2, col, .16) }
      for (const k of [c, d]) { fill(k, k === c ? '#2e3236' : dat(.8, .5, .7), 0, 0, W, 60); fill(k, k === c ? '#2e3236' : dat(.8, .5, .7), 0, 0, 44, H); fill(k, k === c ? '#2e3236' : dat(.8, .5, .7), 1876, 0, 44, H) }
      c.fillStyle = 'rgba(235,240,245,.5)'; for (let y = 120; y < 170; y += 24) for (let x = 90; x < 1850; x += 24) { c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill() }
      text(c, 'Route 48  Night service', 960, 31, `700 30px ${F}`, '#e9edf0', 'center');
      oldTag(c, 'HAYAT', 1650, 850, 300, '#e9edf0', -.05, .5); oldTag(c, 'STOKA', 230, 640, 260, '#e9edf0', -.08, .45); oldTag(c, '1UP', 960, 900, 150, '#e9edf0', .03, .35);
    } },
  { id: 'freight', name: 'Freight car', mm: 1.6, grain: .2, gscale: .8, grime: .5, stain: .28, brush: 0, absorb: .2, drip: .9, bleed: .2, tone: [1.08, .97, .86], hint: 'Rust and rivets. Paint sticks were made for this.',
    paint(c, d) {
      seed(5); fill(c, '#7c3b2c', 0, 0, W, H); fill(d, dat(.5, .14), 0, 0, W, H);
      for (const x of [0, 640, 1280, 1900]) { let g = c.createLinearGradient(x - 40, 0, x + 60, 0); g.addColorStop(0, '#5a281e'); g.addColorStop(.3, '#94503c'); g.addColorStop(.7, '#83402f'); g.addColorStop(1, '#4e221a'); fill(c, g, x - 40, 0, 100, H); g = d.createLinearGradient(x - 40, 0, x + 60, 0); g.addColorStop(0, dat(.42, .1)); g.addColorStop(.2, dat(.85, .2)); g.addColorStop(.8, dat(.85, .2)); g.addColorStop(1, dat(.42, .1)); fill(d, g, x - 40, 0, 100, H) }
      for (const x of [-24, 90, 616, 730, 1256, 1370, 1876]) for (let y = 26; y < H; y += 74) { c.fillStyle = '#95523e'; d.fillStyle = dat(.8, .3); for (const k of [c, d]) { k.beginPath(); k.arc(x, y, 9, 0, 7); k.fill() } c.fillStyle = 'rgba(20,6,3,.45)'; c.fillRect(x - 6, y + 8, 12, 5) }
      const st = `800 92px ${F}`; c.globalAlpha = .86; text(c, 'TRNX', 150, 130, st, '#ece6d8'); text(c, '48217', 150, 226, st, '#ece6d8');
      ['LD LMT 220400 LB', 'LT WT    65600 LB', 'IL  60 FT 9 IN', 'CU FT  6260'].forEach((t, i) => text(c, t, 1440, 800 + i * 48, `700 36px ${F}`, '#ece6d8')); c.globalAlpha = 1;
      for (let i = 0; i < 46; i++) { const x = R(W), y = R(H), r = R(46, 8), g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(168,88,34,.7)'); g.addColorStop(1, 'rgba(120,55,20,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2) }
      oldTag(c, 'NOUR', 1610, 560, 290, '#ece6d8', -.05, .65); oldTag(c, '1UP', 270, 640, 250, '#ece6d8', -.07, .6); oldTag(c, 'STOKA', 960, 905, 210, '#ece6d8', .02, .4);
    } },
  { id: 'concrete', name: 'Underpass', mm: 1.6, grain: .24, gscale: .28, grime: .6, stain: .45, brush: 0, absorb: .8, drip: .6, bleed: 1, tone: [1.04, 1, .88], hint: 'Porous concrete. Ink soaks in and the edges feather.',
    paint(c, d) {
      seed(13); fill(c, '#9c988e', 0, 0, W, H); fill(d, dat(.62, .08), 0, 0, W, H);
      const t = ['#a29d92', '#969187', '#a8a398', '#9a958a', '#a09c93', '#938f86']; let n = 0;
      for (let y = 0; y < H; y += 540) for (let x = 0; x < W; x += 640) fill(c, t[n++], x, y, 640, 540);
      for (const x of [640, 1280]) { fill(c, '#5f5b53', x - 3, 0, 6, H); fill(d, dat(.3, .05), x - 3, 0, 6, H); fill(c, '#bab5a9', x + 3, 0, 3, H) } fill(c, '#5f5b53', 0, 537, W, 6); fill(d, dat(.3, .05), 0, 537, W, 6); fill(c, '#bab5a9', 0, 543, W, 3);
      for (const x of [130, 510, 770, 1150, 1410, 1790]) for (const y of [110, 430, 650, 970]) { c.fillStyle = '#4b4841'; d.fillStyle = dat(.15, .05); for (const k of [c, d]) { k.beginPath(); k.arc(x, y, 15, 0, 7); k.fill() } c.strokeStyle = '#bcb7ab'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 17, .3, 2.6); c.stroke() }
      for (let i = 0; i < 260; i++) { const x = R(W), y = R(H), r = R(5, 1); c.fillStyle = 'rgba(60,56,50,.6)'; d.fillStyle = dat(.35, .05); for (const k of [c, d]) { k.beginPath(); k.ellipse(x, y, r, r * .7, 0, 0, 7); k.fill() } }
      c.globalAlpha = .5; fill(c, '#c9b83a', 0, 1000, W, 80); for (let x = -80; x < W; x += 160) { c.fillStyle = '#1d1c1a'; c.beginPath(); c.moveTo(x, 1080); c.lineTo(x + 80, 1000); c.lineTo(x + 160, 1000); c.lineTo(x + 80, 1080); c.fill() } c.globalAlpha = 1;
      oldTag(c, 'PABLO', 1590, 800, 380, '#34333a', -.06, .55); oldTag(c, 'STOKA', 290, 700, 300, '#24457a', -.06, .5); oldTag(c, '1UP', 960, 900, 150, '#8f1d24', .03, .4);
    } },
  { id: 'sticker', name: 'Hello sticker', mm: 4.4, grain: .03, gscale: .4, grime: .04, stain: .06, brush: 0, absorb: .35, drip: .5, bleed: .15, tone: [1, 1, .98], hint: 'Jumbo vinyl slap on a steel door. Small moves, one take.',
    paint(c, d) {
      fill(c, '#33424c', 0, 0, W, H); fill(d, dat(.35, .4, .1), 0, 0, W, H);
      for (const x of [150, 1770]) { fill(c, '#25313a', x, 0, 8, H); fill(d, dat(.2, .2), x, 0, 8, H) }
      slap(c, d, 130, 860, 300, 210, .2, '#e9b92f', (k) => text(k, 'KOIL', 0, 4, `900 104px ${F}`, '#1a1a1a', 'center')); slap(c, d, 1810, 260, 260, 260, -.14, '#efeae0', (k) => { k.fillStyle = '#d63a2c'; k.beginPath(); k.arc(0, 0, 104, 0, 7); k.fill(); oldTag(k, '1UP', 0, 0, 168, '#fff', 0, 1) }); slap(c, d, 1790, 900, 330, 200, .1, '#2a62c4', (k) => oldTag(k, 'STOKA', -22, 0, 240, '#fff', 0, 1));
      for (const k of [c, d]) { if (k === c) { k.shadowColor = 'rgba(0,0,0,.5)'; k.shadowBlur = 16; k.shadowOffsetY = 7 } fill(k, k === c ? '#d3222b' : dat(.7, .6), 330, 60, 1260, 900, 56); k.shadowColor = 'transparent'; fill(k, k === c ? '#f7f5ef' : dat(.7, .5), 330, 318, 1260, 540) }
      text(c, 'HELLO', 960, 158, `900 158px ${F}`, '#fff', 'center'); text(c, 'my name is', 960, 268, `700 66px ${F}`, '#fff', 'center');
    } },
  { id: 'book', name: 'Black book', mm: 3.4, grain: .1, gscale: .7, grime: .05, stain: 0, brush: 0, absorb: 1, drip: .15, bleed: .7, tone: [1.05, 1, .92], hint: 'Sketch paper on a desk. Practice your hand, no heat.',
    paint(c, d) {
      seed(3); for (let y = 0; y < H; y += 216) { const v = R(14); fill(c, `rgb(${112 + v},${72 + v},${46 + v})`, 0, y, W, 214); fill(c, '#3c2416', 0, y + 212, W, 4); fill(d, dat(.3, .4), 0, y, W, 212); fill(d, dat(.2, .1), 0, y + 212, W, 4); c.globalAlpha = .16; c.strokeStyle = '#2a150a'; for (let i = 0; i < 16; i++) { c.lineWidth = R(4, 1); c.beginPath(); const q = y + R(210); c.moveTo(0, q); c.bezierCurveTo(600, q + R(30, -30), 1200, q + R(30, -30), W, q + R(20, -20)); c.stroke() } c.globalAlpha = 1 }
      c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 40; c.shadowOffsetY = 16; fill(c, '#161518', 120, 30, 1680, 960, 16); c.shadowColor = 'transparent'; fill(d, dat(.5, .3), 120, 30, 1680, 960, 16);
      for (const x of [140, 960]) { const g = c.createLinearGradient(x, 0, x + 820, 0); x < 900 ? (g.addColorStop(0, '#f1ecdf'), g.addColorStop(.86, '#ece6d8'), g.addColorStop(1, '#aba493')) : (g.addColorStop(0, '#a59e8d'), g.addColorStop(.12, '#ebe5d6'), g.addColorStop(1, '#f3eee2')); fill(c, g, x, 46, 820, 922, 6) } fill(d, dat(.62, .04), 140, 46, 1640, 922, 6); fill(d, dat(.4, .04), 957, 46, 6, 922);
    } },
];
