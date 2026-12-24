// The chase: caught writing, so run. Letters pop up on the way; each one you draw decides if you clear the next obstacle.
// Everything is drawn in a virtual space at least 620 wide and 540 high, scaled to the window.
{
const $ = id => document.getElementById(id), box = $('chase'), cv = $('run'); let c = cv.getContext('2d');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), rnd = (a, b) => a + Math.random() * (b - a), INK = '#17151a';
const LOW = { cone: [28, 36], bin: [42, 54], hydrant: [30, 42], crate: [58, 48] }, BAR = 46;
let R = null, k = 1, VW = 900, VH = 540, tiles = null, raf = 0, last = 0;

function size() { const d = Math.min(devicePixelRatio || 1, 2), w = innerWidth, h = innerHeight; cv.width = w * d; cv.height = h * d; const s = Math.min(h / 540, w / 620); VW = w / s; VH = h / s; k = s * d }
const gy = () => VH - Math.max(120, VH * .3), px = () => Math.max(235, VW * .34);

// ---------- scenery, drawn once ----------
function wallTile(n, name, col) {
  const t = document.createElement('canvas'); t.width = 1000; t.height = 270; const g = t.getContext('2d'), base = ['#4d2f2c', '#3d3a42'][n]; g.fillStyle = base; g.fillRect(0, 0, 1000, 270);
  for (let y = 0, r = 0; y < 270; y += 15, r++) for (let x = r % 2 ? -20 : 0; x < 1000; x += 40) { g.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,190,150'},${Math.random() * .13})`; g.fillRect(x + 1, y + 1, 38, 13) }
  g.fillStyle = 'rgba(0,0,0,.34)'; for (let y = 0; y < 270; y += 15) g.fillRect(0, y, 1000, 1.5);
  g.fillStyle = '#26232b'; g.fillRect(0, 0, 1000, 12);
  const sx = n ? 610 : 90; g.fillStyle = '#1d1b21'; g.fillRect(sx - 9, 62, 238, 208); g.fillStyle = '#5f646d'; g.fillRect(sx, 70, 220, 200); for (let y = 70; y < 270; y += 12) { g.fillStyle = 'rgba(0,0,0,.34)'; g.fillRect(sx, y, 220, 4); g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(sx, y + 4, 220, 2) }
  const dx = n ? 120 : 700; g.fillStyle = '#1d1b21'; g.fillRect(dx - 7, 93, 104, 177); g.fillStyle = n ? '#27483f' : '#23344f'; g.fillRect(dx, 100, 90, 170); g.fillStyle = 'rgba(255,214,140,.75)'; g.fillRect(dx + 16, 116, 58, 34); g.fillStyle = '#1d1b21'; g.fillRect(dx + 43, 116, 4, 34);
  const own = (Guide.chars(name) || []).join(''); if (own.trim() && Guide.lesson(own)) { const L = Guide.lesson(own); oldTag(g, own, sx + 110, 172, Math.min(205, 120 * L.a), col, -.06, .95) } else { g.save(); g.translate(sx + 110, 200); g.rotate(-.06); g.font = '84px "Sedgwick Ave Display", cursive'; g.fillStyle = col; g.textAlign = 'center'; g.fillText(name, 0, 0, 210); g.restore() }
  oldTag(g, n ? 'STOKA' : 'HAYAT', n ? 450 : 520, 105, 185, '#d9d4c8', .03, .6); oldTag(g, n ? '1UP' : 'NOUR', n ? 915 : 895, 175, 135, '#e8b81f', -.08, .65); oldTag(g, n ? 'PABLO' : '1UP', dx + 45, 205, 78, '#f7f5ef', -.1, .85);
  if (Math.random() < .15) { if (Math.random() < .3) oldSign(g, Math.random() < .5 ? '+' : '*', n ? 480 : 560, 212, 52, '#d3222b', .06, .75); else { const t = ['FREE GAZA', '187', 'UFO', 'FCZ', 'FCA', 'FCB'][Math.random() * 6 | 0]; oldWord(g, t, n ? 480 : 560, 208, t.length > 3 ? 150 : 88, '#d9d4c8', -.04, .55) } }
  g.fillStyle = '#ddd6c4'; g.fillRect(n ? 300 : 380, 150, 46, 62); g.fillStyle = '#d3222b'; g.fillRect(n ? 300 : 380, 150, 46, 18); return t;
}
function skyTile() {
  const t = document.createElement('canvas'); t.width = 1200; t.height = 340; const g = t.getContext('2d');
  for (let x = 0; x < 1200;) { const w = rnd(60, 130), h = rnd(110, 320); g.fillStyle = '#1d2036'; g.fillRect(x, 340 - h, w, h); if (Math.random() < .4) { g.fillRect(x + w * .3, 340 - h - 20, w * .3, 20) } g.fillStyle = '#e9b862'; for (let yy = 340 - h + 14; yy < 330; yy += 20) for (let xx = x + 9; xx < x + w - 12; xx += 17) if (Math.random() < .2) { g.globalAlpha = rnd(.25, .8); g.fillRect(xx, yy, 7, 10) } g.globalAlpha = 1; x += w } return t;
}

// ---------- the run ----------
// Every clean letter makes you faster. The faster you go, the less time a letter gives you and the more it is worth.
const mult = () => Math.min(6, 1 + Math.floor(R.fast + .001)), pace = () => 1 + Math.min(6, R.fast) * .11;
const tally = up => { $('runPts').innerHTML = `<b>${R.pts}</b><i class="m${mult()} ${up || ''}">x${mult()}</i>` };
// You run by yourself. Shortly before each obstacle time slows down and a letter pops up: the ring is the time left, and the obstacle keeps coming.
const HOW = { bar: 'Slide', fence: 'Climb' };
// Every chase spells a tag, and each one gets its turn before any comes back. Short tags and later levels get a second word.
const TAGGED = ['HAYAT', '1UP', 'NOUR', 'STOKA', 'PABLO'], SECOND = ['CREW', 'KING', 'INK', '1UP', 'NOUR']; let bag = [], was = '';
function spell(lv) {
  if (!bag.length) { bag = [...TAGGED]; for (let i = bag.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [bag[i], bag[j]] = [bag[j], bag[i]] } if (bag[bag.length - 1] === was) bag.reverse() } const a = was = bag.pop(); if (a.length >= 4 + lv) return [a];
  const fit = SECOND.filter(b => b !== a && a.length + b.length <= 9); return [a, fit[Math.random() * fit.length | 0]];
}
function plan(words) { // obstacle positions in seconds of running, the last one is always the fence
  const L = words.flatMap((w, k) => [...w].map((c, i) => [c, k && !i])), n = L.length; let t = 2.3; const out = [];
  for (let i = 0; i < n; i++) { const [c, gap] = L[i], last = i === n - 1, r = Math.random(), kind = last || i && r > .84 ? 'fence' : r < .34 ? 'bar' : Object.keys(LOW)[Math.random() * 4 | 0]; out.push({ t, c, gap, kind, bar: kind === 'bar', last }); t += rnd(1.75, 2.6) }
  return out;
}
const reach = q => q.kind === 'fence' ? [430, 215] : q.bar ? [380, 130] : [390, 175]; // the letter pops up this far before it, and time is up this far before it
function start(o) {
  cancelAnimationFrame(raf); size(); const lv = o.level || 1, v = 385 + lv * 25, words = spell(lv), out = plan(words);
  R = { o, lv, v, tag: words.join(' '), x: 0, t: 0, alt: 0, vy: 0, slide: 0, fast: 0, pts: 0, top: 1, lead: Math.max(.55, .85 - (lv - 1) * .1) + (o.ahead || 0), show: 0, trips: 0, clean: 0, stun: 0, ph: 0, end: '', et: 0, dust: [], step: 0, n: 0, draw: null, marks: [], obs: out.map(q => ({ ...q, x: q.t * v, w: q.bar ? 50 : q.kind === 'fence' ? 30 : LOW[q.kind][0], h: q.bar ? BAR : q.kind === 'fence' ? 104 : LOW[q.kind][1] })) }; R.show = R.lead;
  tiles = { sky: skyTile(), a: wallTile(0, o.name, o.color), b: wallTile(1, o.name, o.color) }; box.hidden = false; box.className = ''; msg('Run!', `Write ${R.tag} on the way. Clean letters make you faster and are worth more`); word(); tally(); document.activeElement?.blur(); last = performance.now(); raf = requestAnimationFrame(loop);
}
function msg(a, b = '', c = '') { $('runMsg').textContent = a; $('runTip').textContent = b; $('runMsg').className = c; if (R) R.msgT = R.t }
const word = () => { $('runWord').innerHTML = R.obs.map((q, i) => `<span class="${q.g || (i === R.n && R.draw ? '' : 'next')} ${i === R.n && R.draw ? 'now' : ''} ${q.gap ? 'gap' : ''}">${q.c}</span>`).join('') };
function finish(kind) { if (R.end) return; R.end = kind; R.et = 0; R.draw = null; box.className = kind; msg(kind === 'away' ? R.trips ? 'You got away' : `${R.tag} is up` : 'They got you', kind === 'away' ? (R.trips && !R.o.keep ? `But you dropped your ${R.o.tool}` : R.trips ? `And your bag held on to the ${R.o.tool}` : `${R.clean} clean ${R.clean === 1 ? 'letter' : 'letters'}, up to x${R.top}: ${R.pts} XP`) : 'That is a bust'); word(); R.o.fx(kind === 'away' ? 'win' : 'bust') }

// ---------- the letter ----------
// Where it stands on the screen. A letter lives on a grid 100 high; u is the size of one grid step.
function pane() { const g = gy(), tall = VW < VH * 1.15, s = tall ? Math.min(VW * .62, g * .46) : Math.min(g * .66, VW * .36); return { cx: tall ? VW / 2 : Math.max(VW * .67, px() + s * .75 + 60), cy: tall ? g * .43 : g * .53, s, u: s / 128 } }
function popUp(q) {
  const L = Guide.letter(q.c), dots = []; for (const s of L.s) { let d = 9; s.forEach((p, i) => { if (i) d += Math.hypot(p[0] - s[i - 1][0], p[1] - s[i - 1][1]); if (d >= 5) { dots.push(p); d = 0 } }) }
  const T0 = Math.max(2.9, 4.5 - (R.lv - 1) * .35) + (L.s.length - 1) * .45 + clamp((L.s.reduce((n, s) => n + s.reduce((m, p, i) => i ? m + Math.hypot(p[0] - s[i - 1][0], p[1] - s[i - 1][1]) : m, 0), 0) - 200) / 260, 0, 1.4), T = Math.max(2, T0 / (1 + Math.min(6, R.fast) * .075)); R.draw = { q, L, dots, T, t: 0, ink: [], on: false, idle: 0 }; msg(''); word(); R.o.fx('cap');
}
// how much of the letter has ink on it, minus the ink that is somewhere else
function grade(d) {
  const P = []; for (const s of d.ink) s.forEach((p, i) => { P.push(p); const a = s[i - 1]; if (a) { const n = Math.hypot(p[0] - a[0], p[1] - a[1]) / 3 | 0; for (let k = 1; k <= n; k++) P.push([a[0] + (p[0] - a[0]) * k / (n + 1), a[1] + (p[1] - a[1]) * k / (n + 1)]) } });
  if (P.length < 4) return { q: 0, cover: 0 }; const near = (p, A, r) => A.some(a => Math.hypot(a[0] - p[0], a[1] - p[1]) < r), cover = d.dots.filter(p => near(p, P, 10)).length / d.dots.length, off = P.filter(p => !near(p, d.dots, 12)).length / P.length, len = A => A.reduce((n, s) => n + s.reduce((m, p, i) => i ? m + Math.hypot(p[0] - s[i - 1][0], p[1] - s[i - 1][1]) : m, 0), 0), extra = Math.max(0, len(d.ink) / len(d.L.s) - 1.5); return { q: clamp(cover - off - extra * .5), cover };
}
function judge() {
  const d = R.draw; if (!d) return; const { q } = grade(d), left = 1 - d.t / d.T, g = q >= .84 ? 'clean' : q >= .62 ? 'okay' : 'bad'; d.q.g = g; d.q.score = q; R.draw = null; const p = pane();
  if (d.ink.length) R.marks.push({ ink: d.ink, w: d.L.w, x: (R.x - px()) * .86 + p.cx, tx: (R.x - px()) * .86 + px() + 150, y: p.cy, u: p.u, t: R.t, bad: g === 'bad' });
  const m = mult(), won = g === 'clean' ? (left > .4 ? 6 : 4) * m : g === 'okay' ? 2 * m : 0; R.pts += won; if (g === 'clean') R.fast = Math.min(6, R.fast + (left > .4 ? 1 : .7)); if (g === 'bad') R.fast = Math.max(0, Math.floor(R.fast) - 2); const m2 = mult(), tip = won ? `+${won} XP${m2 > m ? `, now x${m2}` : ''}` : m2 < m ? `Back to x${m2}` : ''; R.top = Math.max(R.top, m2); tally(m2 > m ? 'up' : m2 < m ? 'down' : '');
  if (g === 'clean') { R.clean++; R.lead = Math.min(1.15, R.lead + (left > .4 ? .16 : .1)); msg(left > .4 ? 'Fast and clean' : 'Clean', tip, 'good'); R.o.fx(m2 > m ? 'win' : 'star') } else if (g === 'okay') { R.lead -= .04; msg('Close enough', tip, ''); R.o.fx('stamp') } else { msg(d.ink.length ? 'Unreadable' : 'Too slow', tip, 'bad'); R.o.fx('spot') }
  R.n++; word();
}
function trip(q) {
  R.trips++; R.lead -= (q.score < .25 ? .42 : .31) + R.lv * .03; R.stun = .8; R.slide = 0; box.classList.remove('hit'); void box.offsetWidth; box.classList.add('hit'); R.o.fx('spot');
  if (R.lead <= 0) return finish('nicked'); msg(R.trips === 1 ? R.o.keep ? 'You tripped!' : 'You dropped it!' : 'They are close!', R.trips === 1 ? R.o.keep ? `The ${R.o.tool} is safe in your bag. Keep running` : `Your ${R.o.tool} is gone. Keep running` : 'One more bad letter and they have you', 'bad');
}
function step(dt) {
  const r = R; r.t += dt; r.stun = Math.max(0, r.stun - dt); r.show += (r.lead - r.show) * Math.min(1, dt * 3);
  if (r.end) { r.et += dt; if (r.end === 'away') { r.x += r.v * dt * Math.max(0, 1 - r.et * .25); r.ph += dt * 13; fly(dt) } if (r.et > 2.1) { const cb = r.o.done, res = { away: r.end === 'away', trips: r.trips, clean: r.clean, pts: r.pts, top: r.top }; stop(); cb(res) } return }
  const q = r.obs[r.n]; let sp = r.v * pace() * (1 - r.stun * .4), slow = 1;
  if (q && !r.draw && r.alt <= 0 && q.x - r.x < reach(q)[0]) popUp(q);
  const d = r.draw; if (d) { const [a, b] = reach(d.q); d.t += dt; sp = (a - b) / d.T; slow = .22; if (!d.on && d.ink.length) { d.idle += dt; if (d.idle > .12 && !d.seen) { d.seen = 1; const g = grade(d); d.part = g.cover < .7; if (g.cover > .93 || d.ink.length >= d.L.s.length && g.cover > .8) d.go = 1 } if (d.go && d.idle > .22 || d.idle > (d.part ? 2 : 1.1) && d.ink.length >= d.L.s.length) judge() } if (r.draw && d.t >= d.T) judge() }
  r.x += sp * dt; r.ph += dt * (d ? 13 * slow : sp / 31); r.cph = (r.cph || 0) + dt * 13 * slow;
  // the next move is already decided by the letter
  for (const o of r.obs) if (o.g && !o.done) { const far = o.x - r.x; if (o.g === 'bad') { if (far < 24) { o.done = 1; o.hit = r.t; if (o.kind === 'fence') { r.vy = 760; r.alt = .01 } trip(o); if (r.end) return } } else if (o.bar) { if (far < 105 * pace()) { o.done = 1; r.slide = .62; r.o.fx('buff') } } else if (far < (o.kind === 'fence' ? 185 : 142) * pace()) { o.done = 1; r.vy = o.kind === 'fence' ? 980 : 760; r.alt = .01; r.o.fx('click') } }
  fly(dt); if (r.slide > 0) { r.slide -= dt; if (Math.random() < dt * 40) r.dust.push({ x: r.x - 20, y: 2, vx: rnd(-40, 0), vy: rnd(10, 50), a: 1 }) }
  if (r.t - r.step > 1.4) { r.step = r.t; r.o.fx('steps') } if ($('runMsg').textContent && r.t - r.msgT > (r.trips && r.stun ? 1.4 : 1)) { $('runMsg').textContent = ''; if (r.t > 3 || r.n) $('runTip').textContent = '' }
  for (const p of r.dust) { p.x += p.vx * dt; p.y += p.vy * dt; p.a -= dt * 2.2 } r.dust = r.dust.filter(p => p.a > 0);
  const e = r.obs[r.obs.length - 1]; if (r.n >= r.obs.length && r.x > e.x + 150 && r.alt <= 0) finish('away');
}
function fly(dt) { const r = R; if (r.alt <= 0) return; r.vy -= 2100 * dt; r.alt += r.vy * dt; if (r.alt <= 0) { r.alt = 0; r.vy = 0; for (let i = 0; i < 5; i++) r.dust.push({ x: r.x + rnd(-14, 8), y: 0, vx: rnd(-60, 20), vy: rnd(10, 60), a: 1 }) } }
function loop(t) { if (!R) return; if (document.body.classList.contains('turn')) { last = t; raf = requestAnimationFrame(loop); return } const dt = Math.min(.05, Math.max(0, (t - last) / 1000)); last = t; for (let n = Math.max(1, Math.ceil(dt / .012)), i = 0; i < n && R; i++) step(dt / n); if (R) { draw(); raf = requestAnimationFrame(loop) } }
function stop() { cancelAnimationFrame(raf); R = null; box.hidden = true; tiles = null }

// ---------- drawing ----------
const line = (w, col, ...p) => { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke() };
function person(x, y, ph, pose, o) { // o: coat, legs, skin, cop, can
  c.save(); c.translate(x, y); c.lineCap = c.lineJoin = 'round'; if (pose === 'slide') { c.translate(20, 5); c.rotate(-1.22) }
  const hip = -46, limb = (hx, hy, a, b, l1, l2, w, col, foot, bare) => { const kx = hx + Math.sin(a) * l1, ky = hy + Math.cos(a) * l1, fx = kx + Math.sin(b) * l2, fy = ky + Math.cos(b) * l2; line(w, col, hx, hy, kx, ky, fx, fy); if (bare) { line(w * .8, bare, kx, ky, fx, fy); line(w, col, hx, hy, hx + (kx - hx) * 1.15, hy + (ky - hy) * 1.15) } if (foot) line(w * .8, foot, fx, fy, fx + Math.cos(b) * 9, fy - Math.sin(b) * 9); return [fx, fy] };
  const leg = (p, col) => { let a = Math.sin(p) * .95 + .2, b = a - .25 - Math.max(0, Math.cos(p)) * 1.35; if (pose === 'jump') { a = p > 0 ? 1.25 : -.35; b = p > 0 ? .1 : -1.35 } if (pose === 'slide') { a = p > 0 ? .5 : .12; b = p > 0 ? .1 : .02 } limb(0, hip, a, b, 23, 23, 11, col, o.shoe, o.shorts && o.skin) };
  const arm = (p, col) => { let a = -Math.sin(p) * 1.05, b = a + 1.35; if (pose === 'jump') { a = p > 0 ? -1.5 : 1.9; b = p > 0 ? -.9 : 2.4 } if (pose === 'slide') { a = p > 0 ? -.9 : 2.2; b = a + .3 } return limb(11, -79, a, b, 17, 17, 8.5, col, null, o.short && o.skin) };
  const s = pose === 'run' ? 0 : 1, p1 = s ? 1 : ph, p2 = s ? -1 : ph + Math.PI, lean = 13;
  arm(p2, o.sleeveD || o.dark); leg(p2, o.legsD); leg(p1, o.legs); line(23, o.coat, 1, hip - 5, lean, -80); if (o.mark) line(6, o.mark, 9, -66, 14, -67);
  if (o.cop) { line(5, '#0c0f1a', -9, hip - 1, 11, hip - 1); c.fillStyle = '#e8c04a'; c.fillRect(17, -78, 5, 6) } else line(2, 'rgba(255,255,255,.16)', 12, hip + 2, 21, -72);
  c.fillStyle = o.skin; c.beginPath(); c.arc(21, -101, 10.5, 0, 7); c.fill();
  if (o.cop) { c.fillStyle = '#141a33'; c.beginPath(); c.arc(20, -105, 11.5, Math.PI, 0); c.fill(); line(4, '#0c0f1a', 22, -104, 36, -103); c.fillStyle = '#e8c04a'; c.fillRect(25, -113, 4, 4) }
  else { c.fillStyle = o.coat; c.beginPath(); c.arc(18, -102, 13.5, .9, 5.35); c.lineTo(20, -96); c.fill(); c.beginPath(); c.arc(17, -101, 12, 1.2, 5); c.fill() }
  const h = arm(p1, o.sleeve || o.coat); if (o.can) { c.save(); c.translate(...h); c.rotate(-.5); c.fillStyle = o.can; c.fillRect(-4.5, -15, 9, 20); c.fillStyle = '#e9e6df'; c.fillRect(-3, -20, 6, 5); c.restore() }
  if (o.cop) line(6, '#0c0f1a', h[0], h[1], h[0] + 13, h[1] - 1); c.restore(); return [x + h[0] + 13, y + h[1]];
}
function thing(q, x, y) {
  c.save(); c.translate(x, y); if (q.hit && !q.bar) { const u = Math.min(1, (R.t - q.hit) * 3); c.translate(u * 46, 0); c.rotate(u * 1.45) } const [w, h] = q.bar ? [50, 0] : LOW[q.kind];
  if (q.kind === 'cone') { c.fillStyle = '#e8641c'; c.beginPath(); c.moveTo(-10, -4); c.lineTo(-3, -h); c.lineTo(3, -h); c.lineTo(10, -4); c.fill(); c.fillStyle = '#f7f5ef'; c.fillRect(-7, -18, 14, 7); c.fillStyle = '#c2500f'; c.fillRect(-w / 2, -5, w, 5) }
  else if (q.kind === 'bin') { c.fillStyle = '#737b86'; c.beginPath(); c.moveTo(-17, 0); c.lineTo(-20, -h + 8); c.lineTo(20, -h + 8); c.lineTo(17, 0); c.fill(); for (let i = -12; i <= 12; i += 8) line(2, 'rgba(0,0,0,.3)', i, -4, i * 1.12, -h + 12); c.fillStyle = '#98a0ab'; c.fillRect(-23, -h + 2, 46, 8); c.fillRect(-7, -h - 3, 14, 5) }
  else if (q.kind === 'hydrant') { c.fillStyle = '#d3222b'; c.fillRect(-9, -h + 9, 18, h - 9); c.beginPath(); c.arc(0, -h + 10, 10, Math.PI, 0); c.fill(); c.fillRect(-15, -h + 15, 30, 9); c.fillStyle = '#8f1219'; c.fillRect(-13, -5, 26, 5); c.fillStyle = '#f1b3a8'; c.fillRect(-6, -h + 9, 3, h - 16) }
  else if (q.kind === 'crate') { c.fillStyle = '#a06d37'; c.fillRect(-w / 2, -h, w, h); line(4, '#6d4620', -w / 2 + 3, -3, w / 2 - 3, -h + 3); for (const yy of [-h + 3, -h / 2, -3]) line(5, '#7f5327', -w / 2 + 2, yy, w / 2 - 2, yy) }
  else { const top = -VH; c.fillStyle = '#3a3e47'; c.fillRect(-23, top, 6, VH); c.fillRect(17, top, 6, VH); c.fillStyle = '#8a6236'; c.fillRect(-34, -250, 68, 250 - BAR - 24); for (let yy = -250; yy < -BAR - 24; yy += 34) { c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(-34, yy, 68, 3) } c.save(); c.beginPath(); c.rect(-38, -BAR - 26, 76, 26); c.clip(); c.fillStyle = '#f3c81f'; c.fillRect(-38, -BAR - 26, 76, 26); for (let i = -80; i < 80; i += 26) line(10, INK, i, -BAR + 4, i + 34, -BAR - 30); c.restore() }
  c.restore();
}
const near2 = (r, gap) => r.obs.some(q => q.kind === 'fence' && Math.abs(q.x - (r.x - gap)) < 70) ? 112 : 58;
function fence(x, y) { c.save(); c.translate(x, y); c.strokeStyle = 'rgba(200,210,220,.55)'; c.lineWidth = 1.6; c.beginPath(); for (let i = -96; i < 40; i += 12) { c.moveTo(Math.max(-14, i), -Math.max(0, -14 - i)); c.lineTo(Math.min(14, i + 96), -Math.min(96, 14 - i)) } c.stroke(); for (const i of [-14, 14]) line(5, '#aab2bc', i, 0, i, -104); line(4, '#aab2bc', -14, -98, 14, -98); c.restore() }
// your ink: a chisel tip held at a slant, so lines go thick and thin, filled with wet mop ink: smooth and even, soft corners,
// a little darker where the tip rests and where strokes cross
const NIB = [Math.cos(-.72) * 4.1, Math.sin(-.72) * 4.1];
const ink = (list, u, w, col = inkCol()) => {
  const [a, b] = NIB, X = v => (v - w / 2) * u, Y = v => (v - 50) * u, old = []; c.save(); c.lineCap = c.lineJoin = 'round';
  for (let p of list) {
    if (p.length === 1) p = [p[0], [p[0][0] + .5, p[0][1] + .5]]; for (let k = 0; k < 2; k++) p = p.map((v, i) => i && i < p.length - 1 ? [(p[i - 1][0] + 2 * v[0] + p[i + 1][0]) / 4, (p[i - 1][1] + 2 * v[1] + p[i + 1][1]) / 4, v[2]] : v);
    const P = new Path2D; for (let i = 1; i < p.length; i++) { const [q, r] = p[i - 1], [s, t] = p[i], k = (s - q) * b - (t - r) * a > 0 ? 1 : -1, f = .62 + (p[i][2] ?? .5) * .76, m = a * k * f, n = b * k * f; P.moveTo(X(q - m), Y(r - n)); P.lineTo(X(s - m), Y(t - n)); P.lineTo(X(s + m), Y(t + n)); P.lineTo(X(q + m), Y(r + n)); P.closePath() }
    c.fillStyle = c.strokeStyle = col; c.lineWidth = 3 * u; c.stroke(P); c.fill(P);
    for (const o of old) { c.save(); c.clip(o); c.fillStyle = 'rgba(0,0,0,.13)'; c.fill(P); c.restore() } old.push(P);
    c.save(); c.clip(P); for (const [x, y] of [p[0], p[p.length - 1]]) { const g = c.createRadialGradient(X(x), Y(y), 0, X(x), Y(y), 7 * u); g.addColorStop(0, 'rgba(0,0,0,.2)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(X(x), Y(y), 7 * u, 0, 7); c.fill() } c.restore();
  } c.restore();
};
const curve = (p, u, w) => { c.beginPath(); p.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo']((a - w / 2) * u, (b - 50) * u)); if (p.length === 1) c.lineTo((p[0][0] - w / 2) * u + .1, (p[0][1] - 50) * u); c.stroke() };
const inkCol = () => { const n = parseInt((R.o.color || '#ffffff').slice(1), 16) || 0; return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 < 90 ? '#f7f5ef' : R.o.color };
function letterPane() {
  const d = R.draw; if (!d) return; const { cx, cy, s, u } = pane(), left = clamp(1 - d.t / d.T), pop = Math.min(1, d.t / .16), k = .7 + .3 * pop + Math.sin(pop * Math.PI) * .12, w = d.L.w, h = s / 2, col = left < .3 ? '#ff5147' : '#ffd83a';
  c.save(); c.translate(cx, cy); c.scale(k, k); c.rotate((1 - pop) * -.12); c.lineCap = c.lineJoin = 'round'; c.fillStyle = 'rgba(16,14,21,.84)'; c.beginPath(); c.roundRect(-h, -h, s, s, 18); c.fill();
  // the time left runs around the edge
  c.lineWidth = 8; c.strokeStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.roundRect(-h, -h, s, s, 18); c.stroke(); const len = s * 4 - 36 * 4 + Math.PI * 36; c.save(); c.setLineDash([len * left, len]); c.strokeStyle = col; c.beginPath(); c.roundRect(-h, -h, s, s, 18); c.stroke(); c.restore();
  const fade = R.lv > 2 ? clamp(1.5 - d.t, .3, 1) : 1; d.L.P ||= new Path2D(d.L.o); c.save(); c.translate(-w / 2 * u, (d.L.y - 50) * u); c.scale(d.L.k * u, d.L.k * u); c.fillStyle = c.strokeStyle = `rgb(${[16, 14, 21].map(v => Math.round(v + (255 - v) * .3 * fade)).join()})`; c.lineWidth = 5 / d.L.k; c.stroke(d.L.P); c.fill(d.L.P, 'evenodd'); c.restore();
  c.setLineDash([5, 9]); c.lineWidth = 2.4; c.strokeStyle = `rgba(255,255,255,${.75 * fade})`; for (const p of d.L.s) curve(p, u, w); c.setLineDash([]);
  if (R.lv < 3 || d.t < 1.2) d.L.s.forEach((p, i) => { if (i < d.ink.length) return; const x = (p[0][0] - w / 2) * u, y = (p[0][1] - 50) * u, r = Math.max(10, 4.6 * u); c.fillStyle = '#d3222b'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = `800 ${r * 1.3}px Archivo, Arial`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(i + 1, x, y + 1) });
  ink(d.ink, u, w);
  c.fillStyle = '#f7f5ef'; c.font = `800 ${Math.max(17, s * .062)}px Archivo, Arial`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(`Draw ${d.q.c} to ${(HOW[d.q.kind] || 'Jump').toLowerCase()}`, 0, -h - 16); c.restore();
}
// every letter you drew lands on the wall behind you
function marks(cam) { for (const m of R.marks) { const a = clamp((R.t - m.t) / .38), e = 1 - (1 - a) ** 3, u = m.u + (1.05 - m.u) * e, x = m.x + (m.tx - m.x) * e - cam * .86, y = m.y + (gy() - 170 - m.y) * e; if (x < -200 || x > VW + 400) continue; c.save(); c.translate(x, y); c.rotate(-.06 * e); c.lineCap = c.lineJoin = 'round'; ink(m.ink, u, m.w, m.bad ? '#77727f' : inkCol()); c.restore() } }
function draw() {
  const r = R, g = gy(), P = px(), cam = r.x - P; c.setTransform(k, 0, 0, k, 0, 0);
  let s = c.createLinearGradient(0, 0, 0, g); s.addColorStop(0, '#0f1226'); s.addColorStop(.6, '#2a2646'); s.addColorStop(1, '#69405a'); c.fillStyle = s; c.fillRect(0, 0, VW, g);
  c.fillStyle = '#f3e6c4'; c.beginPath(); c.arc(VW * .78, Math.min(90, VH * .12) + 24, 24, 0, 7); c.fill(); c.fillStyle = 'rgba(243,230,196,.1)'; c.beginPath(); c.arc(VW * .78, Math.min(90, VH * .12) + 24, 46, 0, 7); c.fill();
  const strip = (im, f, w, y) => { let x = -((cam * f) % w + w) % w; for (; x < VW; x += w) c.drawImage(im, x, y) }; strip(tiles.sky, .12, 1200, g - 520);
  c.save(); c.translate(0, g - 390); c.scale(1.3, 1.1); strip(tiles.sky, .3 / 1.3, 1200, 0); c.restore();
  const wx = cam * .86, n0 = Math.floor(wx / 1000); for (let n = n0; n * 1000 - wx < VW; n++) c.drawImage(n % 2 ? tiles.b : tiles.a, n * 1000 - wx, g - 292); marks(cam);
  s = c.createLinearGradient(0, g - 22, 0, VH); s.addColorStop(0, '#57535e'); s.addColorStop(.26, '#403d48'); s.addColorStop(.27, '#24232b'); s.addColorStop(1, '#141319'); c.fillStyle = s; c.fillRect(0, g - 22, VW, VH - g + 22);
  for (let x = -((cam % 90 + 90) % 90); x < VW; x += 90) line(2, 'rgba(0,0,0,.3)', x + 14, g - 22, x, g + 12); c.fillStyle = '#d9c98a'; for (let x = -((cam * 1.25 % 220 + 220) % 220); x < VW; x += 220) c.fillRect(x, VH - Math.min(50, (VH - g) * .4), 100, 7);
  for (let x = -((cam % 560 + 560) % 560); x < VW + 200; x += 560) { line(7, '#25232b', x, g - 6, x, g - 318); line(6, '#25232b', x, g - 316, x + 46, g - 324); const l = c.createLinearGradient(0, g - 320, 0, g); l.addColorStop(0, 'rgba(255,196,96,.42)'); l.addColorStop(1, 'rgba(255,196,96,.05)'); c.fillStyle = l; c.beginPath(); c.moveTo(x + 32, g - 320); c.lineTo(x + 60, g - 320); c.lineTo(x + 165, g); c.lineTo(x - 72, g); c.fill(); c.fillStyle = '#ffe2a6'; c.fillRect(x + 30, g - 324, 32, 7) }
  const at = x => x - cam; for (const q of r.obs) { const x = at(q.x); if (x > -120 && x < VW + 120) q.kind === 'fence' ? fence(x, g) : thing(q, x, g) }
  c.fillStyle = '#cfc6ba'; for (const d of r.dust) { c.globalAlpha = d.a * .6; c.beginPath(); c.arc(at(d.x), g - d.y, 5 - d.a * 2, 0, 7); c.fill() } c.globalAlpha = 1;
  // the cop, further back the bigger your lead; stops dead at the fence
  const end = r.obs[r.obs.length - 1].x; let gap = 62 + Math.max(0, r.show) * 165, pose = 'run'; if (r.end === 'away') gap = Math.max(gap, r.x - end + 50); if (r.end === 'nicked') gap = Math.max(30, 62 - r.et * 90); const cxp = P - gap, near = !r.end && r.obs.some(q => !q.bar && Math.abs(q.x - (r.x - gap)) < 70), cAlt = near ? near2(r, gap) : 0, stopd = r.end && r.et > .5;
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(cxp + 4, g + 2, 26, 5, 0, 0, 7); c.ellipse(P + 4, g + 2, Math.max(8, 26 - r.alt * .1), 5, 0, 0, 7); c.fill(); r.ca = (r.ca || 0) + (cAlt - (r.ca || 0)) * .16;
  const hand = person(cxp, g - r.ca, stopd ? .4 : r.end ? r.t * 13 : r.cph || 0, near && r.ca > 25 ? 'jump' : pose, { cop: 1, coat: '#24305c', dark: '#192247', legs: '#1b2342', legsD: '#131a33', skin: '#c99674', shoe: '#0c0f1a' });
  c.save(); c.globalCompositeOperation = 'lighter'; const L = c.createRadialGradient(...hand, 4, ...hand, 460); L.addColorStop(0, 'rgba(255,244,205,.62)'); L.addColorStop(1, 'rgba(255,244,205,0)'); c.fillStyle = L; const w = Math.sin(r.t * 9) * 9; c.beginPath(); c.moveTo(...hand); c.lineTo(hand[0] + 460, hand[1] - 95 + w); c.lineTo(hand[0] + 460, hand[1] + 85 + w); c.fill(); c.restore();
  if (!(r.stun && Math.floor(r.t * 16) % 2)) person(P, g - r.alt, r.end === 'nicked' ? .4 : r.ph, r.alt > 0 ? 'jump' : r.slide > 0 ? 'slide' : 'run', { coat: '#d3222b', dark: '#93141b', legs: '#34313d', legsD: '#211f28', skin: '#d8a27e', shoe: '#f7f5ef', ...r.o.coat, can: r.trips && !r.o.keep ? null : r.o.color });
  if (!r.end && !r.draw && pace() > 1.2) { const a = (pace() - 1.2) * .7, n = 7 + mult() * 2; for (let i = 0; i < n; i++) { const y = 60 + (i * 97.3 % (VH - 150)), z = 1.6 + i % 3 * .7, len = 120 + i % 4 * 60, X = VW + 200 - ((r.x * z + i * 311) % (VW + 600)); line(2 + i % 2, `rgba(255,255,255,${a})`, X, y, X + len * pace(), y) } }
  const q = Math.sin(r.t * 7) > 0, sr = c.createLinearGradient(0, 0, VW * .42, 0), al = .16 + (1 - clamp(r.show)) * .3; sr.addColorStop(0, q ? `rgba(230,20,45,${al})` : `rgba(40,90,255,${al})`); sr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = sr; c.fillRect(0, 0, VW, VH); letterPane();
}

// ---------- controls ----------
const at = e => { const s = innerHeight / VH, p = pane(), w = R.draw.L.w; return [(e.clientX / s - p.cx) / p.u + w / 2, (e.clientY / s - p.cy) / p.u + 50, e.pointerType === 'pen' && e.pressure > 0 ? e.pressure : .5] };
cv.addEventListener('pointerdown', e => { const d = R?.draw; if (!d || d.on || e.button > 0) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId) } catch {} d.on = true; d.id = e.pointerId; d.idle = 0; d.seen = d.go = 0; d.ink.push([at(e)]) });
cv.addEventListener('pointermove', e => { const d = R?.draw; if (!d?.on || e.pointerId !== d.id) return; const l = e.getCoalescedEvents?.() || []; for (const q of l.length ? l : [e]) d.ink[d.ink.length - 1].push(at(q)) });
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => { const d = R?.draw; if (d && e.pointerId === d.id) d.on = false });
addEventListener('keydown', e => { if (!R) return; e.stopImmediatePropagation(); if (e.key === ' ') e.preventDefault() }, true);
$('runQuit').onclick = () => { if (R) finish('nicked') }; addEventListener('resize', () => { if (R) size() });
const COP = { cop: 1, coat: '#24305c', dark: '#192247', legs: '#1b2342', legsD: '#131a33', skin: '#c99674', shoe: '#0c0f1a' }, WRITER = { coat: '#d3222b', dark: '#93141b', legs: '#34313d', legsD: '#211f28', skin: '#d8a27e', shoe: '#f7f5ef' };
// a runner for other screens: x is the feet, s the size, o a cop or a writer with their own coat
function figure(ctx, x, y, s, ph, o) { const was = c; c = ctx; c.save(); c.translate(x, y); c.scale(s * (o.back ? -1 : 1), s); const h = person(0, 0, ph, o.pose || 'run', { ...(o.cop ? COP : WRITER), ...o }); if (o.cop) { const g = c.createLinearGradient(h[0], 0, h[0] + 300, 0); g.addColorStop(0, 'rgba(255,240,200,.5)'); g.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(h[0], h[1]); c.lineTo(h[0] + 300, h[1] - 62); c.lineTo(h[0] + 300, h[1] + 66); c.closePath(); c.fill() } c.restore(); c = was }
// The same two people close up, for the menu: real proportions (seven heads tall), a face, folds, shoes, gear. 116 units tall like figure().
const dk = (h, f) => { const n = parseInt(h.slice(1), 16); return `rgb(${[n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(Math.min(255, v * f))).join()})` };
const hx = (h, f) => '#' + h.slice(1).match(/../g).map(v => Math.round(Math.min(255, parseInt(v, 16) * f)).toString(16).padStart(2, '0')).join('');
const tube = (p, r) => { const o = new Path2D; for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], [q, w] = p[i], t = Math.atan2(w - b, q - a); o.moveTo(a + Math.cos(t + Math.PI / 2) * r[i - 1], b + Math.sin(t + Math.PI / 2) * r[i - 1]); o.arc(a, b, r[i - 1], t + Math.PI / 2, t + Math.PI * 1.5); o.arc(q, w, r[i], t - Math.PI / 2, t + Math.PI / 2); o.closePath() } return o };
function runner(ctx, x, y, s, ph, o) {
  const q = { ...(o.cop ? COP : WRITER), ...o, ...(o.coat ? { dark: hx(o.coat, .7) } : {}) }, F = ctx, P = d => new Path2D(d), put = (d, col) => { F.fillStyle = col; F.fill(typeof d === 'string' ? P(d) : d) }, ln = (d, col, w) => { F.strokeStyle = col; F.lineWidth = w; F.stroke(P(d)) };
  // lit from the front and above, a darker edge behind and below
  const cel = (p, col, f = .68, dx = 1.7, dy = -1.1) => { put(p, dk(col, f)); F.save(); F.clip(p); F.translate(dx, dy); put(p, col); F.restore() }, lim = (a, b, l1, l2, X, Y) => { const k = [X + Math.sin(a) * l1, Y + Math.cos(a) * l1]; return [[X, Y], k, [k[0] + Math.sin(b) * l2, k[1] + Math.cos(b) * l2]] };
  const jump = q.pose === 'jump', leg = p => { let a = Math.sin(p) * .78 + .2, b = a - .22 - Math.max(0, Math.cos(p)) * 1.45; if (jump) { a = p === 1 ? 1.2 : -.45; b = p === 1 ? .1 : -1.3 } return [a, b] }, arm = p => { let a = -Math.sin(p) * .95 - .1, b = a + 1.5; if (jump) { a = p === 1 ? -1.1 : 1.3; b = a + 1.2 } return [a, b] };
  const p1 = jump ? 1 : ph, p2 = jump ? -1 : ph + Math.PI, hip = [0, 0], L1 = lim(...leg(p1), 26, 25, 1, 0), L2 = lim(...leg(p2), 26, 25, -1, 0), low = Math.max(L1[2][1], L2[2][1]), up = -7.4 - low - (jump ? 0 : 3.2 * Math.sin(ph) ** 4), hy = jump ? -54 : up;
  F.save(); F.translate(x, y); F.scale(s * (o.back ? -1 : 1), s); F.lineCap = F.lineJoin = 'round'; F.translate(0, hy);
  const foot = (L, b, dark) => { const [X, Y] = L[2], near = jump ? 0 : Math.max(0, Math.min(1, 1 - (-7.4 - hy - Y) / 9)), t = Math.atan2(-Math.sin(b), Math.cos(b)) * (1 - near * .85), k = dark ? .6 : 1; F.save(); F.translate(X, Y); F.rotate(t); const up = P(q.cop ? 'M-5.4-7L4.4-7 5.2-1.5C9-.6 13 .8 13.6 4.8L-5.8 4.8C-6.4 1-6-3-5.4-7Z' : 'M-5.4-4L3.6-4.6 6.4-1.2C10-.6 13.6 1 14 4.8L-6 4.8C-6.6 2-6.4-1-5.4-4Z'); cel(up, dark ? hx(q.shoe, k) : q.shoe, .8, .8, -.7); put('M-6.3 4H14.2Q14.6 7.4 12.6 7.4H-5.2Q-6.8 7.2-6.3 4Z', q.cop ? '#050609' : dk('#e4e0d6', k)); if (!q.cop) { put('M-5.8-1.5L-1-2.2 1 3.8-6 3.8Z', dk(q.coat, .9 * k)); ln('M3.4-3.2L5.6-4.2M5.2-1.7L7.2-2.8M7.2-.5L8.9-1.7', dk('#8b877e', k), .7); ln('M-6.2 5.3H14', 'rgba(0,0,0,.25)', .5) } else ln('M2.2-4.8H4.7M2.5-2.8H5.3M3.8-.8H7.2', 'rgba(255,255,255,.16)', .6); F.restore() };
  const legs = (L, a, col, dark) => { foot(L, a[1], dark); const r = q.cop ? [9.2, 7, 5.6] : [9.6, 8, 7], t = tube(L, r); if (q.shorts) { cel(tube([L[1], L[2]], [5.4, 3.6]), dark ? hx(q.skin, .7) : q.skin, .8); cel(tube([L[0], [L[0][0] + (L[1][0] - L[0][0]) * 1.08, L[0][1] + (L[1][1] - L[0][1]) * 1.08]], [9.6, 9]), col) } else cel(t, col); const [k, f] = [L[1], L[2]], n = [Math.cos(a[1]), -Math.sin(a[1])]; F.strokeStyle = 'rgba(0,0,0,.3)'; F.lineWidth = .8; F.beginPath(); for (const e of [-1.5, 1.2, 4]) { F.moveTo(k[0] - n[0] * 6, k[1] - n[1] * 6 + e); F.quadraticCurveTo(k[0], k[1] + e + 1.6, k[0] + n[0] * 2.5, k[1] + n[1] * 2.5 + e * .4) } if (!q.shorts) for (const u of [.82, .92]) { const X = k[0] + (f[0] - k[0]) * u, Y = k[1] + (f[1] - k[1]) * u; F.moveTo(X - n[0] * 5.5, Y - n[1] * 5.5); F.quadraticCurveTo(X, Y + 1.8, X + n[0] * 5, Y + n[1] * 5) } F.stroke(); if (!q.cop && !dark && !q.shorts) { const X = L[0][0] * .35 + k[0] * .65, Y = L[0][1] * .35 + k[1] * .65; F.save(); F.translate(X, Y); F.rotate(-a[0]); F.fillStyle = dk(q.legs, .8); F.beginPath(); F.roundRect(-5, -6, 9, 11, 1.2); F.fill(); F.fillStyle = dk(q.legs, 1.35); F.fillRect(-5.4, -6.4, 9.8, 3); F.restore() } };
  const sh = [9.5, -35], arms = (p, dark) => { const [a, b] = arm(p), A = lim(a, b, 17, 15.5, ...sh), col = dark ? q.sleeveD || q.dark : q.sleeve || q.coat, H = [A[2][0] + Math.sin(b) * 4.2, A[2][1] + Math.cos(b) * 4.2], skin = dark ? dk(q.skin, .72) : q.skin; if (q.can && !dark) { F.save(); F.translate(...H); F.rotate(-b + 1.75); put('M-3.4-11.5H3.4V9H-3.4Z', q.can); put('M-3.4-11.5H-1.4V9H-3.4Z', 'rgba(255,255,255,.35)'); put('M1.9-11.5H3.4V9H1.9Z', 'rgba(0,0,0,.22)'); put('M-3.4-4H3.4V3.5H-3.4Z', 'rgba(20,18,24,.75)'); put('M-3-13.3Q0-15 3-13.3V-11.5H-3Z', '#c9ced4'); put('M-1.5-17H1.5V-14H-1.5Z', '#f2f2ee'); F.restore() } if (q.cop && !dark) { F.save(); F.translate(...H); F.rotate(-.06); put('M-6-2.3H9L11-3.4H15V3.4H11L9 2.3H-6Z', '#15161c'); put('M14.2-3H15.4V3H14.2Z', '#fff3c4'); ln('M-3-1.2H8', 'rgba(255,255,255,.25)', .6); F.restore() }
    F.fillStyle = skin; F.beginPath(); F.arc(...H, 4.1, 0, 7); F.fill(); F.strokeStyle = 'rgba(60,25,15,.4)'; F.lineWidth = .6; F.beginPath(); for (const e of [-1.7, 0, 1.7]) { F.moveTo(H[0] + e - .4, H[1] + .4); F.lineTo(H[0] + e + 1.2, H[1] + 3.2) } F.stroke(); if (q.short) cel(tube([A[1], A[2]], [4.3, 3.2]), dark ? '#8d6248' : q.skin, .82); cel(q.short ? tube([A[0], A[1]], [6.8, 6.3]) : tube(A, q.cop ? [6.6, 5.4, 4.5] : [7, 6, 5.2]), col); if (!q.short) { const k = A[1]; F.strokeStyle = 'rgba(0,0,0,.28)'; F.lineWidth = .7; F.beginPath(); for (const e of [0, 2.4, 4.8]) { F.moveTo(k[0] + 4 - e * .3, k[1] - 4 + e * .3); F.quadraticCurveTo(k[0] + 1 + e * .4, k[1] - 1, k[0] - 1 + e, k[1] + 3.5) } const c1 = Math.sin(b), c2 = Math.cos(b); F.moveTo(A[2][0] - c1 * 1.2 + c2 * 4.8, A[2][1] - c2 * 1.2 - c1 * 4.8); F.lineTo(A[2][0] - c1 * 1.2 - c2 * 4.8, A[2][1] - c2 * 1.2 + c1 * 4.8); F.stroke() } return [H, A] };
  arms(p2, 1); legs(L2, leg(p2), q.legsD, 1); legs(L1, leg(p1), q.legs, 0);
  const lean = Math.atan2(sh[0], -sh[1]);
  if (!q.cop) { F.save(); F.translate(3, -22); F.rotate(lean); const b = P('M-22-14Q-22-19-16-19H-7V10H-18Q-23 10-23 4Z'); cel(b, '#3b3a44', .7); ln('M-21-6H-8M-22 1H-12Q-10 1-10 4V9', 'rgba(0,0,0,.45)', .9); put('M-17.5-7.5H-14V-3.5H-17.5Z', '#e8b81f'); F.restore() }
  cel(tube([[0, 1], [2.5, -12], [7, -28], [9.5, -35]], [9.8, 9.6, 11.2, 8.2]), q.coat, .7, 2.2, -.8);
  F.save(); F.translate(1, -3); F.rotate(lean * .8);
  if (q.cop) { put('M-10.4-1.5H10.4V3H-10.4Z', '#0c0d13'); put('M6.5-2.2H10.8V3.7H6.5Z', '#c9b46a'); for (const X of [-9, -3.5, 1.5]) { F.fillStyle = '#1a1b22'; F.beginPath(); F.roundRect(X, -2, 4.4, 8, 1); F.fill(); ln(`M${X} 1H${X + 4.4}`, 'rgba(255,255,255,.16)', .6) } ln('M8.5-6C9.5-14 10-22 9-30', 'rgba(0,0,0,.4)', .8); put('M4-24.5L6.5-25.5 9-24.5 8.7-20.8 6.5-18.8 4.3-20.8Z', '#f0cf5a'); ln('M-8-12Q-3-9 0-10M-9-19Q-4-17-2-18', 'rgba(0,0,0,.3)', .8) }
  else { ln('M-10 1.5H10.2', 'rgba(0,0,0,.32)', 1); ln('M-8 1.7V4M-5 1.7V4.2M-2 1.7V4.3M1 1.7V4.3M4 1.7V4.2M7 1.7V4', 'rgba(0,0,0,.22)', .6); ln('M10-1.5H3.5L1-9.5H9.5', 'rgba(0,0,0,.34)', .9); ln('M-9-13Q-4-10 0-11.5M-9-20Q-3-17 1-19', 'rgba(0,0,0,.24)', .8); ln('M3.5-37C9-33 8-22-6-15', '#26252d', 3) }
  F.restore();
  if (q.mark) { F.fillStyle = q.mark; F.fillRect(11, -27, 5, 4) }
  // the head: neck, profile, then a cap or a hood
  F.save(); F.translate(15.5, -48.5); F.rotate(.06); cel(P('M-7.5-1C-8-7-4-10 1-9.8 5-9.6 7-7 7-4L7.2-2.5 9.7 1C9.9 1.9 8.6 2 8 2L8.5 3.4 7.7 4.4 8.2 5.4C8 8 6 9 3.5 8.8L.5 7.6-1 14-8 12C-5.5 6-7 3-7.5-1Z'), q.skin, .74, 1.6, -1);
  put('M4.2-2.1Q5.6-3 6.9-2V-.6Q5.6-.2 4.2-1Z', '#fbf7f0'); put('M5.7-2.4H6.9V-.5H5.7Z', '#1a1416'); ln(q.cop ? 'M3.3-3.3L7.1-2.9' : 'M3.3-4L7-3.9', '#2a1a16', 1.1); ln(q.cop ? 'M5.2 4.7Q6.6 3.9 8 4.3' : 'M5.3 4.6L7.9 4.2', '#6b2f28', .9); ln('M7.4 1.3Q8 .9 8.5 1.4', 'rgba(90,40,30,.6)', .6);
  if (q.cop) { put('M-8-4C-8.5 1-7.6 4-6 6L-4 5C-4.4 2-3.6 0-2.6-1L-1.8-4Z', '#2b1d18'); put('M-2.6-1.5C-.6-2.4.6-1 .1.8-.2 2.2-1.6 2.8-2.2 1.8Z', dk(q.skin, .84)); put('M1.5 8.4C4 9.2 7.6 8.4 8.2 5.6L5.5 6.6 1 5Z', 'rgba(40,25,20,.22)'); cel(P('M-8.8-3.8C-10-10-5.5-14.4 1.5-14.2 8-14 10.5-10.6 8.3-5Z'), '#1c2444', .7); put('M-8.9-5.6L8.5-6.7 8.3-3.9-8.7-3.2Z', '#0b0e1c'); put('M6-6.2L14.6-3.6C14.2-2 10-2.5 6-3.3Z', '#07080e'); ln('M8-5L13.5-3.4', 'rgba(255,255,255,.3)', .5); put('M4.2-11.6L6-12.3 7.7-11.3 7.4-8.7 5.8-7.5 4.4-8.7Z', '#f0cf5a') }
  else { put('M4.8-10.8C1-6 .8 2 4.2 8.8L-3 12-6-8Z', 'rgba(15,8,12,.72)'); cel(P('M4.8-11.8C-5-14.6-11.8-8.5-11.3 0-11 5.5-10.5 9-9 13.5L3.5 14.5C6.8 13.5 7 11 4.3 9.3 1.2 5.5 1-4.8 5.3-9.6 6.2-10.8 5.9-11.5 4.8-11.8Z'), q.hood || q.coat, .7, 1.8, -1.2); ln('M3.6-9.8C-.6-4.8-.4 5 2.8 9.6', 'rgba(0,0,0,.28)', .8); ln('M-8-6Q-6.5-1-8.5 4M-5.5 9Q-3 11 0 10.5', 'rgba(0,0,0,.25)', .8); ln('M3.2 11.5Q5 14 4.2 18.5', '#f2ede2', .9) }
  F.restore();
  const [H] = arms(p1, 0); if (q.cop) { put('M9-41L13.5-40 12.7-33.5 8.3-34.5Z', '#101218'); ln('M12.5-40.5L13.5-45', '#101218', 1) }
  if (q.cop) { const g = F.createLinearGradient(H[0] + 15, 0, H[0] + 260, 0); g.addColorStop(0, 'rgba(255,240,200,.55)'); g.addColorStop(1, 'rgba(255,240,200,0)'); F.fillStyle = g; F.beginPath(); F.moveTo(H[0] + 15, H[1] - 3); F.lineTo(H[0] + 260, H[1] - 56); F.lineTo(H[0] + 260, H[1] + 52); F.lineTo(H[0] + 15, H[1] + 2); F.closePath(); F.fill() }
  F.restore();
}
window.Chase = { start, figure, runner,
 get on() { return !!R }, get state() { return R }, pane, step(dt) { if (R) step(dt); if (R) draw() }, pause() { cancelAnimationFrame(raf) } };
}
