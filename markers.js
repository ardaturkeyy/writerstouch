// Marker rack. Nib sizes, ink types and color names follow maker and shop listings; hex values are matched by eye.
// nib: 'round' | 'chisel'; w/h in mm. ink: solid | paint | dye.
// flow = how wet, drip = how readily it runs, dry = how fast a quick stroke streaks, op = opacity.
const KINDS = [['solid', 'Solid sticks'], ['paint', 'Paint markers'], ['mop', 'Mops'], ['ink', 'Ink markers']];

const MARKERS = [
  { id: 'sakura', kind: 'solid', brand: 'Sakura', name: 'Solid Marker', body: 'stick', nib: 'round', w: 13, h: 13, ink: 'solid', flow: .3, drip: 0, dry: .16, op: .97, pump: 'Twist',
    note: 'Solidified paint in a twist-up stick. Waxy, never drips, grabs rust and damp walls.',
    colors: [['White', '#f3f1e8'], ['Black', '#17171a'], ['Red', '#cf2027'], ['Blue', '#1c4fb0'], ['Green', '#12805a'], ['Yellow', '#f7c91c'], ['Purple', '#6b3a94'], ['Fluo lemon', '#e8ff2b'], ['Fluo orange', '#ff7a1a'], ['Fluo pink', '#ff3f93'], ['Fluo green', '#46f060']] },
  { id: 'streak', kind: 'solid', brand: 'Sanford', name: 'Mean Streak', body: 'stick', nib: 'round', w: 13, h: 13, ink: 'solid', flow: .22, drip: 0, dry: .24, op: .93, pump: 'Twist',
    note: 'The old-school streaker. Drier and chalkier, so the wall shows through.',
    colors: [['White', '#eeece2'], ['Yellow', '#f2c522'], ['Red', '#c42a2c'], ['Blue', '#2456a6'], ['Black', '#1d1c1e']] },
  { id: 'markal', kind: 'solid', brand: 'Markal', name: 'B Paintstik', body: 'crayon', nib: 'round', w: 17, h: 17, ink: 'solid', flow: .27, drip: 0, dry: .2, op: .95, pump: 'Peel',
    note: 'Industrial paint crayon from the rail yard. Fat, rough and made for steel.',
    colors: [['White', '#f0eee4'], ['Yellow', '#f5bf13'], ['Orange', '#ee6a1f'], ['Red', '#bf2424'], ['Blue', '#235aa8'], ['Green', '#1f7a48'], ['Black', '#1b1b1c']] },

  { id: 'molotow', kind: 'paint', brand: 'Molotow', name: 'ONE4ALL 627HS', body: 'pump', nib: 'chisel', w: 15, h: 6, ink: 'paint', flow: .62, drip: .32, dry: .13, op: .98, pump: 'Pump',
    note: 'High-solid acrylic with a pump valve. Flat, opaque, razor-clean edges.',
    colors: [['160 Signal white', '#f6f6f1'], ['180 Signal black', '#141416'], ['006 Zinc yellow', '#fbd400'], ['085 DARE orange', '#f5821f'], ['013 Traffic red', '#cf1721'], ['086 Burgundy', '#6d1a2c'], ['200 Neon pink', '#ff3d8b'], ['043 Violet dark', '#4a2a7b'], ['161 Shock blue middle', '#1583cf'], ['206 Lagoon blue', '#0a9fae'], ['020 Lago blue pastel', '#9ed5dc'], ['096 Mister green', '#0f6d43'], ['221 Grasshopper', '#97c81f'], ['092 Hazelnut brown', '#6a432b']] },
  { id: 'posca', kind: 'paint', brand: 'Uni', name: 'Posca PC-17K', body: 'posca', nib: 'chisel', w: 15, h: 5, ink: 'paint', flow: .5, drip: .2, dry: .19, op: .94, pump: 'Pump',
    note: 'Water-based poster paint, extra broad. Bright and matte, a bit streaky at speed.',
    colors: [['White', '#f7f7f4'], ['Black', '#19191b'], ['Yellow', '#ffd60a'], ['Red', '#e22a2e'], ['Pink', '#f56fa5'], ['Blue', '#1657b8'], ['Light blue', '#57b9e6'], ['Green', '#119a55'], ['Gold', '#b9964a', 1], ['Silver', '#b9bec4', 1]] },
  { id: 'otr060', kind: 'paint', brand: 'On The Run', name: 'OTR.060 Calligraffiti', body: 'pump', nib: 'chisel', w: 20, h: 4, ink: 'paint', flow: .66, drip: .45, dry: .11, op: .98, pump: 'Pump',
    note: 'Angled 20 mm blade developed with Niels Shoe Meulman. Thick to thin in one stroke.',
    colors: [['Black', '#121214'], ['White', '#f5f5f2'], ['Blazing red', '#d81e27'], ['Chrome silver', '#c3c8ce', 1], ['Chrome gold', '#c9a24a', 1], ['Copper', '#b36a42', 1], ['Chrome blue', '#4a7fc0', 1], ['Chrome red', '#b83a48', 1], ['Chrome violet', '#7d5aa8', 1]] },
  { id: 'px30', kind: 'paint', brand: 'Uni', name: 'Paint PX-30', body: 'posca', nib: 'chisel', w: 8, h: 4, ink: 'paint', flow: .6, drip: .36, dry: .12, op: .96, pump: 'Pump',
    note: 'Oil-based classic. The chrome silver one is a street staple.',
    colors: [['Silver', '#c2c7cc', 1], ['Gold', '#c0994a', 1], ['White', '#f4f4ef'], ['Black', '#151517'], ['Red', '#cc2229'], ['Blue', '#1b4fa3'], ['Yellow', '#f8cb18'], ['Green', '#137a4a'], ['Pink', '#ee6d9f']] },

  { id: 'krink', kind: 'mop', brand: 'Krink', name: 'K-60', body: 'mop', nib: 'round', w: 15, h: 15, ink: 'paint', flow: .92, drip: 1.0, dry: .05, op: .97, pump: 'Squeeze',
    note: 'Squeezable dabber full of alcohol paint. New York drips in a 60 ml bottle.',
    colors: [['Silver', '#c4c8cd', 1], ['Black', '#111113'], ['White', '#f4f4f0'], ['Red', '#d2232a'], ['Pink', '#ef4c93'], ['Light pink', '#f7b3cd'], ['Orange', '#f36f21'], ['Yellow', '#fdd017'], ['Light green', '#8fce5a'], ['Green', '#0d8a4e'], ['Light blue', '#5cbce8'], ['Purple', '#6a3795']] },
  { id: 'grog', kind: 'mop', brand: 'Grog', name: 'Squeezer 25 FMP', body: 'mop', nib: 'round', w: 25, h: 25, ink: 'paint', flow: 1, drip: 1.25, dry: .04, op: .98, pump: 'Squeeze',
    note: 'Huge 25 mm mop with glossy Full Metal Paint. Linger and it pours.',
    colors: [['Death black', '#0e0e10'], ['Bogota white', '#f6f5f0'], ['Ferrari red', '#d5121e'], ['Flash yellow', '#ffd900'], ['Miami green', '#17b890'], ['Iceberg blue', '#8fd3ea'], ['Diving blue', '#12439c'], ['Burning chrome', '#cbd0d5', 1], ['Klondike gold', '#c79a3b', 1]] },
  { id: 'grog10', kind: 'mop', brand: 'Grog', name: 'Squeezer 10 FMP', body: 'mop', nib: 'round', w: 10, h: 10, ink: 'paint', flow: .95, drip: 1.0, dry: .05, op: .98, pump: 'Squeeze',
    note: 'Same paint, 10 mm nib. Easier to control, still very wet.',
    colors: [['Bogota white', '#f6f5f0'], ['Death black', '#0e0e10'], ['Ferrari red', '#d5121e'], ['Flash yellow', '#ffd900'], ['Miami green', '#17b890'], ['Iceberg blue', '#8fd3ea'], ['Diving blue', '#12439c'], ['Burning chrome', '#cbd0d5', 1], ['Klondike gold', '#c79a3b', 1]] },

  { id: 'pilot', kind: 'ink', brand: 'Pilot', name: 'Jumbo', body: 'jumbo', nib: 'chisel', w: 12, h: 10, ink: 'dye', flow: .72, drip: .42, dry: .1, op: .93, pump: 'Tap',
    note: 'Fat square felt soaked in permanent ink. See-through on light walls, lost on dark ones.',
    colors: [['Black', '#15131c'], ['Red', '#c8102e'], ['Blue', '#1b2f9b'], ['Green', '#0b6b45']] },
  { id: 'magic', kind: 'ink', brand: 'Teranishi', name: 'Magic Ink', body: 'glass', nib: 'chisel', w: 8, h: 6, ink: 'dye', flow: .66, drip: .34, dry: .1, op: .92, pump: 'Tap',
    note: 'The Japanese glass-bodied original. Oil-based, deep and slightly glossy.',
    colors: [['Black', '#17141d'], ['Red', '#d01f35'], ['Sky blue', '#2a9fdc'], ['Yellow green', '#86bf26'], ['Pink', '#ee5a97'], ['Violet', '#5a2d91']] },
  { id: 'flowpen', kind: 'ink', brand: 'On The Run', name: 'OTR.084 Flowpen', body: 'pump', nib: 'chisel', w: 15, h: 6, ink: 'dye', flow: .88, drip: .85, dry: .06, op: .94, pump: 'Pump',
    note: 'Wide pump marker with staining ink. Runs like a tap on tile and steel.',
    colors: [['Black', '#131119'], ['Blazing red', '#cf1a2b'], ['Royal blue', '#1c35b0'], ['Violet', '#542a96'], ['Pink', '#ec4b90'], ['Grass green', '#2f9a35']] },
  { id: 'magnum', kind: 'ink', brand: 'Sharpie', name: 'Magnum 44', body: 'jumbo', nib: 'chisel', w: 16, h: 6, ink: 'dye', flow: .5, drip: .1, dry: .2, op: .88, pump: 'Tap',
    note: 'Oversized chisel from the hardware aisle. Dries fast and streaks nicely.',
    colors: [['Black', '#201d28'], ['Red', '#cc2936'], ['Blue', '#26409f']] },
  { id: 'edding', kind: 'ink', brand: 'Edding', name: '850', body: 'jumbo', nib: 'chisel', w: 16, h: 5, ink: 'dye', flow: .78, drip: .4, dry: .07, op: .95, pump: 'Tap',
    note: 'The big German chisel. Wide enough to fill a wagon panel in a few swings.',
    colors: [['Black', '#15131a'], ['Red', '#c81e2c'], ['Blue', '#1b3fa6'], ['Green', '#1c7a45']] },

  // Only the shop sells these: the Fat Cap house line, made up for this game
  { id: 'prism', shop: 600, fx: 1, kind: 'mop', brand: 'Fat Cap', name: 'Prism', body: 'shop', nib: 'round', w: 16, h: 16, ink: 'paint', flow: .9, drip: .9, dry: .05, op: .98, pump: 'Squeeze',
    note: 'A mop that writes in every color at once. The rainbow runs across the wall and into the drips.',
    colors: [['Rainbow', '#ff3f7a']] },
  { id: 'fade', shop: 500, fx: 2, kind: 'paint', brand: 'Fat Cap', name: 'Fade', body: 'shop', nib: 'chisel', w: 18, h: 7, ink: 'paint', flow: .64, drip: .35, dry: .1, op: .98, pump: 'Pump',
    note: 'Two paints in one barrel. Your letters fade from one color into the other, top to bottom.',
    colors: [['Sunset', '#ffcf33', 0, '#f0263f'], ['Deep sea', '#49e6d0', 0, '#2036b8'], ['Candy', '#ff9ad2', 0, '#8a35e0'], ['Toxic', '#e8ff3a', 0, '#0a9a4c'], ['Ice', '#ffffff', 0, '#2a9df0'], ['Fire', '#ff8a1f', 0, '#3a0a12']] },
  { id: 'mirror', shop: 800, fx: 3, kind: 'mop', brand: 'Fat Cap', name: 'Mirror', body: 'shop', nib: 'round', w: 18, h: 18, ink: 'paint', flow: .95, drip: 1, dry: .04, op: .99, pump: 'Squeeze',
    note: 'Liquid chrome with an oil slick on top. Counts as silver or gold for your goals.',
    colors: [['Oil chrome', '#d3d8de', 1], ['Rose chrome', '#e6b0b4', 1], ['Black chrome', '#6b7079', 1]] },
  { id: 'twin', shop: 450, twin: 1, kind: 'paint', brand: 'Fat Cap', name: 'Twin Tip', body: 'shop', nib: 'chisel', w: 26, h: 5, ink: 'paint', flow: .6, drip: .3, dry: .1, op: .98, pump: 'Pump',
    note: 'Two tips side by side. Every stroke becomes a double line that crosses itself in the curves.',
    colors: [['White', '#f6f6f1'], ['Black', '#141416'], ['Hot pink', '#ff3d8b'], ['Yellow', '#ffd21a'], ['Mint', '#3fe0b0'], ['Red', '#d81e27']] },
  { id: 'flood', shop: 700, kind: 'mop', brand: 'Fat Cap', name: 'Flood 40', body: 'shop', nib: 'round', w: 40, h: 40, ink: 'paint', flow: 1, drip: 1.7, dry: .02, op: .99, pump: 'Squeeze',
    note: 'A 40 mm mop, the fattest line in town. It pours, so keep moving.',
    colors: [['White', '#f7f6f1'], ['Black', '#0e0e10'], ['Red', '#d5121e'], ['Pink', '#ff4f9a'], ['Yellow', '#ffd900'], ['Turquoise', '#17c0b8'], ['Blue', '#1f4fd0']] },
  { id: 'blade', shop: 400, kind: 'ink', brand: 'Fat Cap', name: 'Blade 30', body: 'shop', nib: 'chisel', w: 30, h: 3, ink: 'paint', flow: .72, drip: .4, dry: .08, op: .98, pump: 'Pump',
    note: 'A 30 mm blade, thin as a coin. Hair lines one way, huge strokes the other.',
    colors: [['Black', '#121214'], ['White', '#f5f5f2'], ['Oxblood', '#7a1220'], ['Gold', '#c9a24a', 1], ['Royal', '#2440b8']] },
];

const lum = h => { const n = parseInt(h.slice(1), 16); return ((n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11) / 255 };

// What a color looks like on screen: a rainbow, a fade or chrome for the special inks. As an SVG fill with its definition, and as CSS.
let fxN = 0; const RAIN = ['#ff3b3b', '#ff9a1f', '#ffe93b', '#3fdc5a', '#28b8ff', '#7a4bff', '#ff3fb4'];
const stopsOf = (m, hex) => m.fx === 1 ? RAIN : m.fx === 2 ? [hex, (m.colors.find(c => c[1] === hex) || m.colors[0])[3]] : m.fx === 3 ? [hex, '#b9f3ff', hex, '#ffc4ea', hex, '#fff6b8', hex] : null;
function paintOf(m, hex) { const l = stopsOf(m, hex); if (!l) return ['', hex]; const id = 'fx' + ++fxN; return [`<defs><linearGradient id="${id}" x1="0" y1="0" x2="${m.fx === 2 ? 0 : 1}" y2="1">${l.map((c, i) => `<stop offset="${i / (l.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient></defs>`, `url(#${id})`] }
const cssOf = (m, hex) => { const l = stopsOf(m, hex); return l ? `linear-gradient(${m.fx === 2 ? 180 : 120}deg,${l.join(',')})` : hex };
// Marker artwork, nib up at y=0. open=false puts the cap on.
function markerSVG(m, hex, open) {
  const on = lum(hex) > .55 ? '#17151a' : '#fff', w = Math.max(16, Math.min(30, m.w * 1.35)), k = '#1b1a1e';
  const box = (x, y, W, H, r, f, e = '') => `<rect x="${x}" y="${y}" width="${W}" height="${H}" rx="${r}" fill="${f}" ${e}/>`;
  const word = (t, y, size, f, len) => `<text transform="translate(0 ${y}) rotate(90)" font-size="${size}" fill="${f}" dominant-baseline="central" text-anchor="middle" font-weight="800" font-family="Archivo,Arial,sans-serif" ${len ? `textLength="${len}" lengthAdjust="spacingAndGlyphs"` : ''}>${t}</text>`;
  const chisel = `<path d="M${-w / 2} 40V${m.h < 5 ? 14 : 8}L${w / 2} 0V40Z" fill="${hex}"/>`;
  const dab = `<path d="M${-w / 2} 42V${w * .42}Q${-w / 2} 0 0 0T${w / 2} ${w * .42}V42Z" fill="${hex}"/>`;
  const sh = (x, y, W, H, r) => box(x, y, W, H, r, 'url(#cyl)');
  let s = '', bw = 40;
  if (m.body === 'shop') {
    const [d, f] = paintOf(m, hex), q = m.nib === 'round' ? `<path d="M${-w / 2} 42V${w * .42}Q${-w / 2} 0 0 0T${w / 2} ${w * .42}V42Z" fill="${f}"/>` : m.twin ? box(-15, 0, 9, 40, 2, f) + box(6, 0, 9, 40, 2, f) : `<path d="M${-w / 2} 40V${m.h < 5 ? 14 : 8}L${w / 2} 0V40Z" fill="${f}"/>`, b = m.nib === 'round' ? 27 : 21;
    s = d + (open ? q + box(-w / 2 - 4, 34, w + 8, 22, 3, '#ff2f7d') : box(-b + 3, -6, b * 2 - 6, 64, 7, f)) + box(-b, 52, b * 2, 218, 9, '#121015') + box(-b, 74, b * 2, 8, 0, '#ff2f7d') + box(-b, 214, b * 2, 40, 0, f) + `<text transform="translate(${-b * .28} 146) rotate(90)" font-size="${b * 1.12}" fill="#fff" dominant-baseline="central" text-anchor="middle" font-weight="900" font-family="Archivo,Arial,sans-serif" textLength="112" lengthAdjust="spacingAndGlyphs">${m.name.toUpperCase()}</text><text transform="translate(${b * .56} 146) rotate(90)" font-size="${b * .52}" fill="#ff5b9a" dominant-baseline="central" text-anchor="middle" font-weight="800" font-family="Archivo,Arial,sans-serif" textLength="60" lengthAdjust="spacingAndGlyphs">FAT CAP</text>` + sh(-b, 52, b * 2, 218, 9) + (open ? sh(-w / 2, 8, w, 28, 5) : sh(-b + 3, -6, b * 2 - 6, 64, 7));
  } else if (m.body === 'stick') {
    s = (open ? `<path d="M-13 44V10Q-13 0 0 0T13 10V44Z" fill="${hex}"/>` : box(-19, -4, 38, 62, 7, hex)) +
      box(-17, 40, 34, 18, 3, '#e9e7df') + box(-20, 54, 40, 186, 4, '#f3f1ea') + box(-20, 78, 40, 104, 0, hex) + word(m.brand, 130, 21, on) + word(m.name, 211, 7.5, k, 50) +
      box(-20, 238, 40, 44, 5, hex) + [0, 1, 2, 3, 4].map(i => box(-15 + i * 7, 242, 2, 36, 1, 'rgba(0,0,0,.22)')).join('') + sh(-20, 54, 40, 228, 4) + (open ? sh(-13, 6, 26, 36, 4) : sh(-19, -4, 38, 62, 7));
  } else if (m.body === 'crayon') {
    s = `<path d="M-17 60V14L-11 0H11L17 14V60Z" fill="${hex}"/>` + box(-18, 46, 36, 232, 2, '#e8dcc0') + box(-18, 70, 36, 120, 0, k) + word(m.brand, 130, 22, '#fff') + word('B', 214, 20, k) + box(-18, 236, 36, 12, 0, hex) + sh(-18, 0, 36, 278, 2);
  } else if (m.body === 'mop') {
    bw = 58;
    s = (open ? dab + box(-w / 2 - 4, 34, w + 8, 22, 3, k) : box(-19, -6, 38, 62, 6, k)) + `<path d="M-14 54H14L29 84V252Q29 264 17 264H-17Q-29 264-29 252V84Z" fill="${m.brand === 'Krink' ? '#d9dcdf' : hex}"/>` +
      box(-29, 100, 58, 130, 0, m.brand === 'Krink' ? hex : k) + word(m.brand, 165, 31, m.brand === 'Krink' ? on : '#fff') + sh(-29, 84, 58, 180, 10) + (open ? sh(-w / 2, 6, w, 30, 5) : sh(-19, -6, 38, 62, 6));
  } else if (m.body === 'jumbo') {
    bw = 54;
    s = (open ? chisel + box(-w / 2 - 5, 34, w + 10, 20, 3, k) : box(-24, -4, 48, 66, 6, hex)) + box(-27, 52, 54, 176, 6, m.brand === 'Pilot' ? '#d8d5cc' : '#2a292e') + box(-27, 84, 54, 104, 0, hex) + word(m.brand, 136, 27, on, 90) +
      word(m.name, 208, 8, m.brand === 'Pilot' ? k : '#fff') + sh(-27, 52, 54, 176, 6) + (open ? sh(-w / 2, 8, w, 28, 0) : sh(-24, -4, 48, 66, 6));
  } else if (m.body === 'glass') {
    bw = 44;
    s = (open ? chisel + box(-15, 34, 30, 24, 3, '#e8e6df') : box(-18, -4, 36, 62, 5, hex)) + box(-22, 56, 44, 160, 8, '#7a4a22') + box(-22, 92, 44, 96, 0, '#f1d23c') + word('Magic Ink', 140, 17, '#b3141c', 84) + box(-22, 214, 44, 14, 3, hex) + sh(-22, 56, 44, 172, 8) + (open ? '' : sh(-18, -4, 36, 62, 5));
  } else {
    const white = m.body === 'posca';
    s = (open ? chisel + `<path d="M${-w / 2 - 4} 34H${w / 2 + 4}L20 62H-20Z" fill="${white ? '#f4f2ec' : k}"/>` : box(-20, -6, 40, 70, 5, hex)) + box(-20, 60, 40, 200, 4, white ? '#f4f2ec' : '#dfe3e4') +
      (white ? '' : box(-15, 176, 30, 74, 3, hex, 'opacity=".9"')) + box(-20, 80, 40, 92, 0, white ? hex : k) + word(m.id === 'posca' ? 'POSCA' : m.brand === 'Uni' ? 'PAINT' : m.brand === 'Molotow' ? 'MOLOTOW' : 'OTR', 126, 19, white ? on : '#fff', m.brand === 'On The Run' ? 0 : 78) +
      (white ? word(m.w + ' mm', 206, 10, k) : '') + box(-20, 254, 40, 16, 4, hex) + sh(-20, 60, 40, 210, 4) + (open ? sh(-w / 2, 12, w, 24, 0) : sh(-20, -6, 40, 70, 5));
  }
  return `<svg viewBox="-34 -8 68 296" aria-hidden="true">${s}</svg>`;
}

// First color of each marker, so the rack is not a row of black and white. A color you picked yourself always wins.
const FIRST = { sakura: 5, streak: 2, markal: 2, molotow: 6, posca: 6, otr060: 2, krink: 8, grog: 2, grog10: 4, pilot: 2, magic: 5, flowpen: 4, magnum: 1 };

// Big rack artwork: the cap and the top of the body, 100 wide, y=0 is the top of the cap. The rest hides below the screen.
function capTop(m, hex) {
  const pale = lum(hex) > .55, on = pale ? '#17151a' : '#fff', k = '#242228';
  const box = (x, y, w, h, r, f, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e}/>`;
  const lit = (x, y, w, h, r) => box(x, y, w, h, r, 'url(#cyl)') + box(x + w * .2, y + 7, w * .09, h - 16, w * .045, '#fff', 'opacity=".5"') + box(x + w - 3.5, y + 5, 2, h - 10, 1, '#fff', 'opacity=".3"');
  const ribs = (x, y, w, h, n) => Array.from({ length: n }, (_, i) => box(x + (i + .5) * w / n - 1.3, y, 2.6, h, 1.3, 'rgba(0,0,0,.24)')).join('');
  const lip = (x, y, w) => box(x, y, w, 5, 2.5, 'rgba(0,0,0,.3)') + box(x, y + 4, w, 2, 1, 'rgba(255,255,255,.35)');
  const word = (t, y, size, f, w = 0) => `<text x="50" y="${y}" font-size="${size}" fill="${f}" text-anchor="middle" dominant-baseline="central" font-weight="900" font-family="Archivo,Arial,sans-serif" ${w ? `textLength="${w}" lengthAdjust="spacingAndGlyphs"` : ''}>${t}</text>`;
  const end = (x, w, f) => box(x, 84, w, 250, 6, f); let s;
  if (m.body === 'shop') {
    const [d, f] = paintOf(m, hex);
    s = d + end(10, 80, '#121015') + box(10, 104, 80, 7, 0, '#ff2f7d') + word(m.name.toUpperCase(), 134, 21, '#fff', 66) + word('FAT CAP', 156, 12, '#ff5b9a', 52) + lit(10, 84, 80, 250, 6) + box(15, 3, 70, 88, 13, f) + lit(15, 3, 70, 88, 13) + lip(15, 78, 70);
  } else if (m.can) {
    const [bg, fg, a, b] = m.skin, body = bg === 'paint' ? hex : bg, ink = bg === 'paint' ? on : fg;
    s = `<path d="M5 330V104Q5 86 20 84H80Q95 86 95 104V330Z" fill="${body}"/>` + box(5, 112, 90, 9, 0, hex) + word(a, 139, 19, ink, a.length > 3 ? 76 : 44) + (b ? word(b, 160, 13, ink, b.length > 3 ? 62 : 24) : '') + `<path d="M5 330V104Q5 86 20 84H80Q95 86 95 104V330Z" fill="url(#cyl)"/>` + box(8, 80, 84, 9, 4.5, '#d7dadd') + box(8, 80, 84, 9, 4.5, 'url(#cyl)') +
      `<path d="M13 82V20Q13 4 30 3H70Q87 4 87 20V82Z" fill="${hex}"/>` + `<path d="M13 82V20Q13 4 30 3H70Q87 4 87 20V82Z" fill="url(#cyl)"/>` + box(28, 12, 7, 60, 3.5, '#fff', 'opacity=".5"') + `<ellipse cx="50" cy="11" rx="24" ry="4" fill="#fff" opacity=".22"/>` + lip(13, 72, 74);
  } else if (m.body === 'stick') {
    s = end(14, 72, '#f3f1ea') + box(14, 116, 72, 60, 0, hex) + word(m.brand, 134, 17, on, 60) + lit(14, 84, 72, 250, 6) + box(11, 3, 78, 88, 15, hex) + ribs(16, 46, 68, 36, 9) + lit(11, 3, 78, 88, 15);
  } else if (m.body === 'crayon') {
    s = `<path d="M18 110V30L31 5Q34 2 38 2H62Q66 2 69 5L82 30V110Z" fill="${hex}"/><path d="M18 30H82" stroke="rgba(0,0,0,.22)" stroke-width="2"/>` + `<path d="M16 78L24 72L32 79L41 71L50 78L59 72L67 79L76 72L84 77V334H16Z" fill="#e8dcc0"/>` + box(16, 98, 68, 80, 0, k) + word(m.brand, 118, 18, '#fff', 56) + word('Paintstik', 137, 10, hex) + lit(16, 26, 68, 308, 3);
  } else if (m.body === 'mop') {
    const kr = m.brand === 'Krink', col = kr ? '#d9dcdf' : hex;
    s = `<path d="M30 80H70L93 112V334H7V112Z" fill="${col}"/>` + box(7, 122, 86, 90, 0, kr ? hex : k) + word(m.brand.toUpperCase(), 143, 24, kr ? on : '#fff', 70) + `<path d="M30 80H70L93 112V334H7V112Z" fill="url(#cyl)"/>` + box(19, 3, 62, 82, 10, k) + ribs(22, 24, 56, 54, 10) + box(19, 12, 62, 8, 0, hex) + lit(19, 3, 62, 82, 10) + (m.id === 'grog10' ? word('10', 52, 22, '#fff') : m.id === 'grog' ? word('25', 52, 22, '#fff') : '');
  } else if (m.body === 'jumbo') {
    const p = m.brand === 'Pilot'; s = end(7, 86, p ? '#d8d5cc' : '#2a292e') + box(7, 112, 86, 70, 0, hex) + word(m.brand, 134, 21, on, 68) + lit(7, 84, 86, 250, 6) + box(9, 3, 82, 88, 9, hex) + box(9, 66, 82, 8, 0, 'rgba(0,0,0,.18)') + lit(9, 3, 82, 88, 9) + (p ? box(62, 10, 13, 68, 5, hex) + box(62, 10, 13, 68, 5, 'url(#cyl)') : word(m.id === 'edding' ? '850' : '44', 40, 26, on));
  } else if (m.body === 'glass') {
    s = `<path d="M28 82H72Q90 88 90 108V334H10V108Q10 88 28 82Z" fill="#7a4a22"/>` + box(10, 114, 80, 70, 0, '#f1d23c') + word('Magic Ink', 134, 17, '#b3141c', 68) + `<path d="M28 82H72Q90 88 90 108V334H10V108Q10 88 28 82Z" fill="url(#cyl)"/>` + box(18, 3, 64, 84, 8, hex) + ribs(22, 14, 56, 62, 11) + lit(18, 3, 64, 84, 8);
  } else {
    const w = m.body === 'posca', t = m.id === 'posca' ? 'POSCA' : m.brand === 'Uni' ? 'PAINT' : m.brand === 'Molotow' ? 'MOLOTOW' : 'OTR';
    s = end(13, 74, w ? '#f4f2ec' : '#dfe3e4') + box(13, 114, 74, 70, 0, w ? hex : k) + word(t, 134, 18, w ? on : '#fff', t === 'OTR' ? 40 : 60) + lit(13, 84, 74, 250, 6) + `<path d="M12 90V14Q12 3 24 3H76Q88 3 88 14V90Z" fill="${hex}"/>` + (w ? box(12, 62, 76, 6, 0, 'rgba(255,255,255,.5)') : ribs(18, 56, 64, 26, 8)) + lit(12, 3, 76, 88, 11) + (m.brand === 'On The Run' ? word(m.w, 34, 24, on) : '');
  }
  return `<svg viewBox="0 0 100 310" aria-hidden="true">${s}</svg>`;
}
