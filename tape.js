// Masking tape over the numbers and markings on trains, containers and ships. You paint across it, and when you dip it comes off strip by strip.
const Tape = (() => {
  // strips per wall: [x, y, width, height] in wall units
  const AT = {
    boxcar: [[234, 246, 300, 56], [226, 300, 318, 56], [238, 354, 306, 56], [858, 530, 204, 62], [1596, 642, 156, 52], [1602, 694, 150, 54]],
    tanker: [[216, 392, 166, 54], [208, 446, 180, 54], [218, 500, 164, 54], [874, 392, 172, 58], [880, 450, 164, 58], [1154, 246, 232, 50]],
    metrocar: [[914, 188, 92, 46], [1534, 530, 134, 58]],
    container: [[750, 528, 200, 64], [1006, 272, 590, 60], [1014, 332, 574, 60], [1222, 680, 218, 54], [1226, 734, 212, 54]],
    hull: [[746, 350, 308, 60], [1232, 186, 398, 52], [1226, 238, 400, 52]],
    trafo: [[438, 222, 204, 56], [1246, 246, 188, 56], [1238, 302, 204, 54], [1250, 356, 182, 54]], relay: [[468, 332, 230, 56], [1274, 366, 124, 48], [1268, 414, 136, 52]], dumpster: [[680, 400, 330, 60]], hut: [[468, 262, 184, 40], [476, 302, 172, 38]],
    van: [[886, 570, 188, 60], [1404, 672, 312, 56]],
    freight: [[134, 80, 310, 64], [126, 144, 318, 64], [136, 208, 306, 66], [1426, 772, 390, 50], [1432, 822, 378, 50], [1422, 872, 392, 50], [1430, 922, 384, 50]],
    wholecar: [[836, 522, 110, 56], [1146, 512, 90, 44], [1144, 556, 92, 44]],
  };
  const rn = (n, k) => { const v = Math.sin(n * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v) };
  // one strip, drawn into the color and the relief of the wall
  function strip(c, d, [x, y, w, h], n) {
    c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 7; c.shadowOffsetY = 3; c.fillStyle = ['#dcc78f', '#d8c188', '#e0cc97'][n % 3]; c.fillRect(x, y, w, h); c.restore(); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    for (let i = 0; i < w / 5; i++) { c.globalAlpha = .05 + rn(i, n) * .1; c.fillStyle = rn(i, n + 9) > .5 ? '#fff4d0' : '#8d7440'; c.fillRect(x + rn(i, n + 3) * w, y, 1 + rn(i, n + 5) * 3, h) } c.globalAlpha = .4; c.fillStyle = '#fff3cd'; c.fillRect(x, y, w, 2); c.globalAlpha = .3; c.fillStyle = '#6d5528'; c.fillRect(x, y + h - 2, w, 2); c.restore();
    if (d) { d.fillStyle = 'rgb(168,54,0)'; d.fillRect(x, y, w, h) }
  }
  const back = (x, w, h) => { const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#8f7c4e'); g.addColorStop(.12, '#efe2b8'); g.addColorStop(.3, '#d9c792'); g.addColorStop(1, '#eadcae'); x.fillStyle = g; x.fillRect(0, -h / 2, w, h); x.fillStyle = 'rgba(255,255,255,.28)'; x.fillRect(0, -h / 2, w, h * .16); x.fillStyle = 'rgba(60,40,10,.16)'; x.fillRect(0, h * .32, w, h * .18) };
  const PEEL = 430, GAP = 260, FLY = 800; let run = 0, cv = null;
  const stop = () => { run++; if (cv) cv.hidden = true };
  // shot: what is on the screen now, tape and paint included. to(x, y): wall units to screen pixels, k: their scale. Returns how long it takes.
  function peel(list, shot, to, k, rip) {
    const W = innerWidth, H = innerHeight, q = shot.width / W, P = list.map(r => { const [x, y] = to(r[0], r[1]); return { x, y, w: r[2] * k, h: r[3] * k } }).filter(p => p.x < W - 8 && p.y < H - 8 && p.x + p.w > 8 && p.y + p.h > 8); if (!P.length) return 0;
    if (!cv) { cv = document.createElement('canvas'); cv.id = 'peel'; document.body.append(cv) } const me = ++run, d = Math.min(2, devicePixelRatio || 1), x = cv.getContext('2d'); cv.hidden = false; cv.width = W * d; cv.height = H * d;
    P.forEach((p, i) => { const c = p.img = document.createElement('canvas'); c.width = Math.max(1, p.w * q); c.height = Math.max(1, p.h * q); c.getContext('2d').drawImage(shot, -p.x * q, -p.y * q); p.t = 120 + i * GAP; p.vx = 170 + rn(i, 1) * 240; p.r = 2.2 + rn(i, 2) * 3; p.tilt = -.16 - rn(i, 4) * .2 });
    const t0 = performance.now(), all = 120 + (P.length - 1) * GAP + PEEL + FLY, draw = now => { if (me !== run) return; const t = now - t0; x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H);
      for (const p of P) { const u0 = Math.min(1, Math.max(0, (t - p.t) / PEEL)), u = u0 * u0 * (3 - 2 * u0), f = p.w * u, fly = Math.max(0, t - p.t - PEEL) / 1000; if (u0 > 0 && !p.rip) { p.rip = 1; rip() }
        if (u < 1) { x.save(); x.beginPath(); x.rect(p.x + f, p.y - 1, p.w - f + 1, p.h + 2); x.clip(); x.drawImage(p.img, p.x, p.y, p.w, p.h); if (f > 1) { const g = x.createLinearGradient(p.x + f, 0, p.x + f + Math.min(90, f), 0); g.addColorStop(0, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(p.x + f, p.y, 90, p.h) } x.restore() }
        if (f > 1 && fly * 1000 < FLY) { x.save(); x.translate(p.x + f + p.vx * fly, p.y + p.h / 2 - 150 * fly + 1150 * fly * fly); x.rotate(p.tilt * u + p.r * fly); x.globalAlpha = Math.min(1, (FLY / 1000 - fly) * 5); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 14; x.shadowOffsetY = 9; back(x, f * .82, p.h * (1 + u * .08)); x.restore() } }
      if (t < all) requestAnimationFrame(draw); else stop() }; draw(t0); setTimeout(() => me === run && stop(), all + 400); return 120 + (P.length - 1) * GAP + PEEL + 330;
  }
  return { AT, strip, peel, stop };
})();
