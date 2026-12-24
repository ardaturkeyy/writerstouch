// Spray cans and caps. Names and codes follow maker and shop listings; MTN hex values marked * are the maker's own, the rest are by eye.
// out = pressure (how fast paint lands), drip = how readily it runs.
const CANS = [
  { id: 'black', brand: 'Montana', name: 'BLACK 400 ml', press: 'High pressure, matte', out: 1.3, drip: 1, skin: ['#161518', '#fff', 'MONTANA', 'BLACK'], note: 'German Montana Cans. Fast, loud and covers in one pass.',
    colors: [['BLK 2093 Code red', '#c8171f'], ['Black', '#111113'], ['White', '#f5f4ef'], ['Silverchrome', '#c6cacf', 1], ['BLK 1030 Yellow', '#ffd21a'], ['BLK 1025 Kicking yellow', '#ffe01f'], ['BLK 2075 Pure orange', '#f4661b'], ['BLK 3120 Pink cadillac', '#f08fb4'], ['BLK 4155 Royal purple', '#5b2a86'], ['BLK 5077 Royal blue', '#1e4ba8'], ['BLK 5030 Light blue', '#6cb7e2'], ['BLK 6045 Irish green', '#128a48'], ['BLK 1070 Pecan nut', '#7a4c2d'], ['BLK 6510 Fog', '#a9adab']] },
  { id: 'gold', brand: 'Montana', name: 'GOLD 400 ml', press: 'Low pressure, semi-matte', out: .85, drip: .7, skin: ['#f1efe8', '#a9802c', 'MONTANA', 'GOLD'], note: 'The controlled one. Slower paint for clean lines and fades.',
    colors: [['S5010 Shock blue', '#0f62b8'], ['S9100 Shock white', '#f8f8f5'], ['S9000 Shock black', '#121214'], ['S1010 Shock yellow', '#ffdd00'], ['S2010 Shock orange', '#f36b16'], ['S3000 Shock red', '#d4141f'], ['S4010 Shock pink', '#e8418f'], ['S4220 Shock lilac', '#8d5bb0'], ['S6010 Shock green', '#1ba548'], ['M1000 Silverchrome', '#ccd0d5', 1], ['M3000 Goldchrome', '#c9a044', 1]] },
  { id: 'mtn94', brand: 'MTN', name: '94', press: 'Low pressure, matte', out: .9, drip: .75, skin: ['paint', '#fff', 'MTN', '94'], note: 'Barcelona standard from Montana Colors. Matte, soft valve, great for detail.',
    colors: [['RV-3001 Vivid red', '#b3061e'], ['RV-1021 Light yellow', '#fedf00'], ['RV-2004 Kalani orange', '#ee5a1c'], ['RV-4010 Magenta', '#c81f6d'], ['RV-225 Geisha violet', '#7a55a3'], ['RV-30 Electric blue', '#0d6fc4'], ['RV-16 Pistachio green', '#a5cf4c'], ['R-9010 White', '#f6f5f0'], ['R-9011 Black', '#131315']] },
  { id: 'hardcore', brand: 'MTN', name: 'Hardcore', press: 'High pressure, gloss', out: 1.35, drip: 1.25, skin: ['#d9dcdf', '#17161a', 'MTN', 'HARDCORE'], note: 'The Spanish bomber. Glossy, very fast, happy to drip.',
    colors: [['Silver chrome', '#cdd1d6', 1], ['RV-3001 Vivid red', '#c90019'], ['Luxor yellow', '#fab700'], ['RV-1021 Light yellow', '#fedf00'], ['RV-5005 Dark blue', '#123a7a'], ['RV-30 Electric blue', '#0d6fc4'], ['RV-16 Pistachio green', '#a5cf4c'], ['R-9010 White', '#f6f5f0'], ['R-9011 Black', '#0f0f11']] },
  { id: 'belton', brand: 'Molotow', name: 'Belton Premium', press: 'Dual pressure, semi-gloss', out: 1.08, drip: .85, skin: ['#2b2b30', '#f36b16', 'BELTON', 'PREMIUM'], note: 'Press soft for lines, hard for fills. Thick, creamy paint.',
    colors: [['126 Lagoon blue', '#0b98ae'], ['001 Jasmine yellow', '#f8e58a'], ['004 Signal yellow', '#fccb00'], ['014 DARE orange', '#f5821f'], ['033 Signal red', '#c4161c'], ['018 Ruby red', '#8e1226'], ["022 LOOMIT's aubergine", '#4a2140'], ['090 Azure blue', '#1f6fb5'], ['117 Baby blue', '#9fd0ea'], ['208 Chocolate brown', '#4d2f22'], ['210 Tar black', '#17171a'], ['005 Nature white', '#f3f0e6']] },
  { id: 'rusto', brand: 'Rust-Oleum', name: "Painter's Touch 2X", press: 'Medium pressure, gloss', out: 1, drip: 1.3, skin: ['#f4f2ec', '#c81f28', 'RUST', 'OLEUM'], note: 'Hardware store classic. Runny gloss, so keep your hand moving.',
    colors: [['Real orange', '#ef6322'], ['Meadow green', '#1f8a43'], ['Deep blue', '#1b3472'], ['Brilliant blue', '#1a5fc0'], ['Grape', '#5c2e73'], ['Colonial red', '#7f1d24'], ['White', '#f7f6f2'], ['Black', '#121214']] },
  { id: 'krylon', brand: 'Krylon', name: 'Old school', press: 'Medium pressure, gloss', out: .95, drip: 1.1, skin: ['#ece9e0', '#1d3c8f', 'KRYLON', ''], note: 'A nod to the cans of the New York subway years.',
    colors: [['Icy grape', '#8a76b8'], ['Baby blue', '#8cc6e4'], ['Jungle green', '#0f6a52'], ['Cherry red', '#b81a2a'], ['Hot pink', '#f0458f'], ['Pumpkin', '#ec7424'], ['Sun yellow', '#fccf1c'], ['Chrome', '#c4c8cd', 1], ['Black', '#131315'], ['White', '#f5f4ef']] },
  { id: 'mega', brand: 'MTN', name: 'Mega 600 ml', press: 'Very high pressure, gloss', out: 1.55, drip: 1.1, skin: ['#17161a', '#f3c81f', 'MTN', 'MEGA'], note: 'The oversized one. Fills a whole panel before the others get warm.',
    colors: [['Silver', '#c9cdd2', 1], ['Yellow', '#fcc400'], ['Red', '#c8102e'], ['Electric blue', '#0d6fc4'], ['Violet', '#5b2a86'], ['Green', '#1f8a43'], ['White', '#f6f5f0'], ['Black', '#0f0f11']] },
];
for (const c of CANS) Object.assign(c, { can: 1, kind: 'can', ink: 'paint', nib: 'round', w: 40, h: 40, flow: .85, dry: 0, op: .98, pump: 'Shake' });

// Line widths in mm from close up to far away, after published cap guides. hard = edge, mist = overspray.
const CAPS = [
  { id: 'l1', name: 'Ultra skinny', w: [4, 15], out: .95, hard: 3.4, mist: .025, spat: .3, dot: '#f4f2ec', base: '#1b1a1e', skinny: 1 },
  { id: 'l2', name: 'Skinny', w: [6, 25], out: 1, hard: 3, mist: .035, spat: .4, dot: '#8f9399', base: '#f4f2ec', skinny: 1 },
  { id: 'l4', name: 'Soft fat', w: [30, 100], out: .85, hard: 1.9, mist: .1, spat: .7, dot: '#f3a11b', base: '#f4f2ec' },
  { id: 'ny', name: 'NY fat', w: [30, 130], out: 1.05, hard: 2.6, mist: .06, spat: 1, dot: '#f4f2ec', base: '#d3222b' },
  { id: 'pink', name: 'Pink dot', w: [50, 200], out: 1.1, hard: 2.8, mist: .07, spat: 1.2, dot: '#ff5fa2', base: '#1b1a1e' },
  { id: 'astro', name: 'Astro fat', w: [50, 250], out: 1.25, hard: 2.5, mist: .08, spat: 1.5, dot: '#ff8a1f', base: '#8f9399' },
  { id: 'calli', name: 'Calli', w: [30, 120], out: .95, hard: 3.6, mist: .03, spat: .6, dot: '#2f7fd6', base: '#f4f2ec', flat: 1 },
  { id: 'flare', name: 'Flare fat', w: [60, 260], out: 1.05, hard: 1.35, mist: .16, spat: 1, dot: '#35d0c0', base: '#6b3df0' },
];

function capSVG(c) {
  return `<svg viewBox="-24 0 48 46" aria-hidden="true"><path d="M-15 44V20Q-15 8 0 8T15 20V44Z" fill="${c.base}"/><path d="M-15 44V20Q-15 8 0 8T15 20V44Z" fill="url(#cyl)"/>${c.flat ? `<rect x="-9" y="22" width="18" height="6" rx="2" fill="${c.dot}"/>` : `<circle cy="26" r="${c.skinny ? 4.5 : 7}" fill="${c.dot}"/>`}<circle cy="${c.flat ? 25 : 26}" r="1.7" fill="#111"/></svg>`;
}
// Can artwork in the proportions of a real 400 ml can. y=0 is the top of the nozzle when open, the top of the lid when closed.
let canN = 0; function canSVG(m, hex, open, cap) {
  const [bg, fg, a, b] = m.skin, body = bg === 'paint' ? hex : bg, ink = bg === 'paint' ? (lum(hex) > .55 ? '#17151a' : '#fff') : fg, c = cap || CAPS[1], id = 'cn' + ++canN;
  const word = (t, x, max, len) => { const size = Math.min(max, len / t.length / .7); return t ? `<text transform="translate(${x} 137) rotate(-90)" font-size="${size}" fill="${ink}" text-anchor="middle" dominant-baseline="central" font-weight="900" font-family="Archivo,Arial,sans-serif" textLength="${t.length * size * .7}" lengthAdjust="spacingAndGlyphs">${t}</text>` : '' };
  const steel = `<linearGradient id="${id}s"><stop offset="0" stop-color="#6d7277"/><stop offset=".16" stop-color="#c3c8cc"/><stop offset=".3" stop-color="#fbfcfc"/><stop offset=".5" stop-color="#b9bec3"/><stop offset=".78" stop-color="#7d8388"/><stop offset=".93" stop-color="#a9aeb3"/><stop offset="1" stop-color="#565b60"/></linearGradient>`;
  const round = `<linearGradient id="${id}r"><stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset=".1" stop-color="#000" stop-opacity=".16"/><stop offset=".2" stop-color="#fff" stop-opacity=".12"/><stop offset=".27" stop-color="#fff" stop-opacity=".62"/><stop offset=".34" stop-color="#fff" stop-opacity=".1"/><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset=".84" stop-color="#000" stop-opacity=".34"/><stop offset=".94" stop-color="#000" stop-opacity=".48"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>`;
  const S = `url(#${id}s)`, R = `url(#${id}r)`, top = open ? `<rect x="-3.5" y="17" width="7" height="10" fill="${S}"/><path d="M-9.5 20V6Q-9.5 0 -3 0H4Q9.5 0 9.5 6V20Q0 23 -9.5 20Z" fill="${c.base}"/><path d="M-9.5 20V6Q-9.5 0 -3 0H4Q9.5 0 9.5 6V20Q0 23 -9.5 20Z" fill="${R}"/><circle cx="-2.5" cy="10" r="4" fill="${c.dot}"/><circle cx="-2.5" cy="10" r="1.2" fill="#111"/><path d="M-12 30Q-12 24 0 24T12 30Z" fill="${S}"/><path d="M-28 51C-28 38 -17 29 0 29S28 38 28 51Z" fill="${S}"/><path d="M-20 41Q0 33 20 41" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.2"/>`
    : `<rect x="-27" y="4" width="54" height="48" rx="6" fill="${hex}"/><rect x="-27" y="4" width="54" height="48" rx="6" fill="${R}"/>`;
  return `<svg viewBox="-34 -8 68 232" aria-hidden="true"><defs>${steel}${round}</defs>${top}<path d="M-30 55V212Q0 220 30 212V55Q0 49 -30 55Z" fill="${body}"/><path d="M-30 62Q0 56 30 62V76Q0 70 -30 76Z" fill="${hex}"/><path d="M-30 196Q0 203 30 196V204Q0 211 -30 204Z" fill="${hex}"/>${b ? word(a, -12, 27, 116) + word(b, 13, 22, 110) : word(a, 0, 36, 118)}<path d="M-30 55V212Q0 220 30 212V55Q0 49 -30 55Z" fill="${R}"/><path d="M-31 51Q0 44 31 51V57Q0 50 -31 57Z" fill="${S}"/><path d="M-31 210Q0 218 31 210V215Q0 224 -31 215Z" fill="${S}"/></svg>`;
}

// Two big walls seen from a few steps back, scaled for cans.
SURFACES.push(
  { id: 'hall', name: 'Hall of fame', mm: .5, grain: .16, gscale: 1.3, grime: .3, stain: .16, brush: 0, absorb: .4, drip: .9, bleed: .3, tone: [1.06, 1, .92], big: 1, hint: 'Almost four meters of legal wall. Room for a whole piece.',
    paint(c, d) {
      seed(88); fill(c, '#8f897c', 0, 0, W, H); fill(d, dat(.4, .05), 0, 0, W, H);
      for (let r = 0; r < 30; r++) for (let i = -1; i < 19; i++) { const x = i * 108 + (r & 1 ? 54 : 0), y = r * 37, l = R(9, -9); fill(c, `rgb(${206 + l},${199 + l},${184 + l})`, x + 2, y + 2, 104, 33, 3); fill(d, dat(R(.7, .62), .12), x + 2, y + 2, 104, 33, 3) }
      for (const [x, y, w, h, col, a] of [[80, 120, 560, 300, '#c9c3b2', .75], [700, 60, 520, 260, '#b7bdbd', .6], [1240, 150, 600, 420, '#d8cfbb', .75], [330, 470, 820, 330, '#cfc8b8', .7]]) { c.globalAlpha = a; fill(c, col, x, y, w, h) }
      c.globalAlpha = .13; text(c, 'STOKA', 560, 420, '400px "Modak",cursive', '#2d5fa8', 'center', -.03); text(c, '1UP', 1510, 520, '400px "Modak",cursive', '#c23a5a', 'center', .04); c.globalAlpha = 1;
      oldTag(c, 'HAYAT', 250, 860, 250, '#23262e', -.05, .7); oldTag(c, 'NOUR', 1690, 850, 210, '#24457a', -.06, .7); oldTag(c, 'PABLO', 960, 900, 190, '#8f1d24', .02, .5);
      const g = c.createLinearGradient(0, 960, 0, H); g.addColorStop(0, '#3a3733'); g.addColorStop(1, '#5a554d'); fill(c, g, 0, 985, W, 95); fill(d, dat(.3, .05), 0, 985, W, 95);
      for (let i = 0; i < 240; i++) { const x = R(W), y = 985 + R(12, -14), h = R(38, 10); c.strokeStyle = ['#4d5f33', '#6b7a3d', '#38482a'][R(3) | 0]; c.lineWidth = R(3, 1); c.beginPath(); c.moveTo(x, y + 14); c.quadraticCurveTo(x + R(6, -6), y - h / 2, x + R(18, -18), y - h); c.stroke() }
    } },
  { id: 'wholecar', name: 'Whole car', mm: .36, grain: .02, gscale: 1.4, grime: .2, stain: .3, brush: .35, absorb: 0, drip: 1.1, bleed: 0, tone: [.97, 1, 1.05], big: 1, hint: 'A full steel side with doors and windows. End to end if you dare.',
    paint(c, d) {
      fill(c, '#16171b', 0, 0, W, H); fill(d, dat(.2, .1), 0, 0, W, H);
      for (const k of [c, d]) { fill(k, k === c ? '#a6abb0' : dat(.5, .6, 1), 0, 50, W, 860); fill(k, k === c ? '#7b8085' : dat(.6, .5, 1), 0, 50, W, 34); fill(k, k === c ? '#b9302b' : dat(.5, .5), 0, 118, W, 26) }
      for (let y = 640; y < 890; y += 22) { fill(c, '#868b90', 0, y, W, 6); fill(c, '#c6cacd', 0, y + 6, W, 3); fill(d, dat(.38, .5, 1), 0, y, W, 6) }
      const win = (x, y, w, h) => { for (const k of [c, d]) fill(k, k === c ? '#33373b' : dat(.42, .3, .2), x - 9, y - 9, w + 18, h + 18, 20); const g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, '#37505e'); g.addColorStop(.5, '#141b22'); g.addColorStop(1, '#2d3438'); fill(c, g, x, y, w, h, 13); fill(d, dat(.4, .97), x, y, w, h, 13); c.globalAlpha = .12; c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x + w * .2, y); c.lineTo(x + w * .45, y); c.lineTo(x + w * .2, y + h); c.lineTo(x, y + h); c.lineTo(x, y + h * .7); c.fill(); c.globalAlpha = 1 };
      for (const x of [60, 780, 1010, 1650]) win(x, 220, 210, 230);
      for (const x of [370, 1310]) { for (const k of [c, d]) { fill(k, k === c ? '#979ca1' : dat(.44, .6, 1), x, 160, 300, 740, 8); for (const q of [x, x + 148, x + 294]) fill(k, k === c ? '#4a4e52' : dat(.25, .3, .4), q, 160, 6, 740) } win(x + 36, 220, 78, 230); win(x + 186, 220, 78, 230) }
      text(c, '4182', 890, 550, `700 38px ${F}`, '#25282c', 'center'); c.fillStyle = '#b9302b'; c.beginPath(); c.arc(1190, 555, 34, 0, 7); c.fill(); text(c, '7', 1190, 559, `800 48px ${F}`, '#fff', 'center');
      oldTag(c, 'NOUR', 200, 560, 170, '#1c1f24', -.06, .75); oldTag(c, '1UP', 1750, 560, 140, '#23468f', -.05, .8); oldTag(c, 'HAYAT', 960, 840, 170, '#1c1f24', .02, .5); oldTag(c, 'PABLO', 459, 700, 118, '#8f1d24', -.05, .7);
      fill(c, '#2b2d31', 0, 910, W, 40); fill(d, dat(.7, .3, .5), 0, 910, W, 40); for (const x of [240, 420, 1480, 1660]) for (const k of [c, d]) { k.fillStyle = k === c ? '#3a3633' : dat(.6, .4, .6); k.beginPath(); k.arc(x, 990, 62, 0, 7); k.fill(); k.fillStyle = k === c ? '#6a625b' : dat(.8, .6, .8); k.beginPath(); k.arc(x, 990, 24, 0, 7); k.fill() }
    } });
