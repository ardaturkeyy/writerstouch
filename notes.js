// Patch notes: pop up once after every update, and cannot be closed for the first four seconds.
// top: the headline of this update with its picture. now: the other news, each a heading and its points. old: earlier updates, newest first.
const NOTES = { v: '2.7', date: '24 December 2026', wait: 4, title: 'The Chase Update', line: 'A new look for the chase, you finally run in your own clothes, and the judge can tell a tag from a circle.',
  top: [
    ['New look', 'Street lamps, a wet road with reflections, a detailed runner and a detailed officer. The camera leans in while you write.'],
    ['Good letters pay off', 'The better you draw a letter, the harder you sprint after it and the more XP it brings. A few perfect ones in a row and the police are out of sight.'],
    ['A steadier hand', 'Your line is gently pulled towards the letter, so a small slip no longer trips you. A wrong letter still does.'],
    ['Your clothes', 'Hoodie, jacket, pants, sneakers, gloves and backpack: what you buy is what you run in.'],
    ['Your tag at the end', 'Get away and you stop to catch your breath, while all your letters come together on the wall as one tag.'],
  ],
  now: [
    ['The judge', ['Flow, speed and size only count when there is writing on the wall. A big circle or a scribble ends up near the bottom', 'One readable letter is enough, even a stretched or crooked one', 'In a piece the outline counts, not the fill']],
    ['Clothes store', ['The person in the mirror is now the same one that runs from the police']],
    ['Balance', ['Paint drips a lot less. Mops and cans still run when you really stay on one spot', 'Fewer drips are needed for goals and missions']],
  ],
  old: [
    ['2.6', 'Feel the tip', ['A fairer judge: everything you write gets paid, no more "that is no tag"', 'Pen pressure for graphic tablets and digital pens, different for every marker and can. No reaction? Switch on Windows Ink in the settings of your tablet', 'The music starts by itself. Some browsers wait for your first tap']],
    ['2.5', 'Writers Touch', ['All City Ink is now called Writers Touch', 'A solid fill with an outline in another color brings 200 to 450 XP, and up to 150 more if you are quick', 'Phones play sideways, and the whole menu fits on one screen. Swipe right for the stores, left for the free wall and style school', 'Your money shows in the menu, and both stores have new price tags']],
    ['Before', 'The big ones', ['City tour: six places, 18 spots, and a reward for finishing each place', 'Two stores: tape, gear and special markers in the corner store, clothes next door', 'Slow-mo: the marker, the city and the beat slow down while you draw', 'The judge rates flow, balance, unity and flair. Finish before the first patrol for extra XP', 'Letter chase: draw letters to get away. Clean ones make you faster and raise the multiplier, up to x6', 'Style school: real tag letters, stroke by stroke', 'Log in to keep your progress on every device']],
  ] };
window.showNotes = (open, shut, done) => {
  const first = !!done, li = l => `<ul>${l.map(t => `<li>${t}</li>`).join('')}</ul>`;
  open(`<header class="phero"><canvas id="nPic" aria-hidden="true"></canvas><div><p class="pver">Update ${NOTES.v}<span>${NOTES.date}</span></p><h2>${NOTES.title}</h2><p class="pline">${NOTES.line}</p></div></header>
    <div class="ptop">${NOTES.top.map(([h, t]) => `<section><h3>${h}</h3><p>${t}</p></section>`).join('')}</div>
    <div class="pnow">${NOTES.now.map(([h, l]) => `<section><h3>${h}</h3>${li(l)}</section>`).join('')}</div>
    <div class="pold"><h3>Earlier updates</h3>${NOTES.old.map(([v, h, l]) => `<section><h4>${v === 'Before' ? v : 'Update ' + v}<span>${h}</span></h4>${li(l)}</section>`).join('')}<p class="ea">Early access, things may still change</p></div>
    <div class="acts stay"><button class="red${first ? ' fillbar' : ''}" id="nGo"${first ? ' disabled aria-label="Close, ready in a moment"' : ''}><span>Close</span></button></div>`, first ? null : true);
  document.getElementById('card').classList.add('patch'); const cv = document.getElementById('nPic'), pic = () => { if (cv.isConnected && window.Chase?.poster) Chase.poster(cv) }; pic(); setTimeout(pic, 500); setTimeout(pic, 1500);
  const b = document.getElementById('nGo'); b.onclick = () => { shut(); done?.() }; if (!first) return;
  let was = performance.now(), seen = 0; const tick = setInterval(() => { if (!b.isConnected) return clearInterval(tick); const now = performance.now(); if (!document.body.classList.contains('turn')) seen += now - was; was = now; const p = Math.min(1, seen / 1000 / NOTES.wait); b.style.setProperty('--p', p); if (p < 1) return; clearInterval(tick); b.disabled = false; b.removeAttribute('aria-label'); b.classList.add('full'); b.focus({ preventScroll: true }) }, 50);
};
