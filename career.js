// The career: XP, levels, what each level hands you, missions, the daily wall and rival crews. Pure bookkeeping; game.js shows it.
const Career = (() => {
  const need = l => 90 + l * 50;
  const at = xp => { let l = 1; while (xp >= need(l)) { xp -= need(l); l++ } return { level: l, into: Math.floor(xp), need: need(l) } };
  // type: mark, can, cap, spot (index in JOBS), mode, skin
  const UNLOCK = [
    [2, 'cap', 'l4'], [2, 'mark', 'posca'], [3, 'can', 'gold'], [3, 'mode', 'nighter'], [3, 'spot', 3], [4, 'cap', 'pink'], [4, 'mark', 'krink'], [4, 'spot', 11], [5, 'can', 'hardcore'], [5, 'spot', 10], [5, 'spot', 4], [6, 'mark', 'streak'], [6, 'skin', 'blue'], [6, 'spot', 5],
    [7, 'cap', 'astro'], [7, 'can', 'belton'], [8, 'spot', 12], [8, 'mark', 'otr060'], [9, 'cap', 'l1'], [9, 'spot', 6], [9, 'skin', 'black'], [10, 'can', 'rusto'], [10, 'mark', 'flowpen'], [11, 'spot', 7], [11, 'mark', 'magic'], [12, 'cap', 'calli'], [12, 'skin', 'green'],
    [13, 'can', 'krylon'], [13, 'mark', 'px30'], [14, 'mark', 'grog10'], [15, 'mark', 'magnum'], [16, 'mark', 'markal'], [17, 'skin', 'gold'], [20, 'skin', 'chrome'],
  ];
  const levelOf = (type, id) => (UNLOCK.find(u => u[1] === type && u[2] === id) || [1])[0];
  const TITLES = [[1, 'Toy'], [3, 'Writer'], [5, 'Bomber'], [8, 'Style writer'], [11, 'All city'], [14, 'King'], [17, 'Old school king'], [20, 'Legend']];
  const title = l => TITLES.filter(t => l >= t[0]).pop()[1];
  const MISSIONS = {
    spots: ['Finish 4 spots', 4, 90], stars: ['Meet 6 goals', 6, 100], perfect: ['Meet all 3 goals on one spot', 1, 90], drips: ['Leave 40 drips', 40, 80], escape: ['Outrun the patrol twice', 2, 110], clean: ['Win a chase with no bad letter', 1, 90], still: ['Stand still for 5 patrols', 5, 80], unseen: ['Finish 3 spots unseen', 3, 100],
    fills: ['Paint 15% of a wall twice, with cans', 2, 110], quick: ['Beat the fast time twice', 2, 100], colors: ['Use 8 colors, all spots together', 8, 80], ninety: ['Score 85 style or more', 1, 100], trace: ['Get 2 stars in Style school twice', 2, 110], rival: ['Take a wall back from a rival', 1, 100], daily: ['Finish the daily wall', 1, 90], long: ['Reach spot 3 of an All-nighter', 1, 140],
  };
  const RIVALS = ['KIRA', 'ZEPH', 'OHNO', 'MOB7'];
  const pickFrom = (a, r = Math.random) => a[Math.min(a.length - 1, r() * a.length | 0)];
  const fresh = (s, lv) => { const has = s.missions.map(m => m.id), ok = Object.keys(MISSIONS).filter(id => !has.includes(id) && id !== s.lastM && !(id === 'long' && lv < 3) && !(id === 'rival' && !Object.values(s.turf).some(v => v !== 1))); return { id: pickFrom(ok), have: 0 } };
  function init(s) {
    s.xp ||= 0; s.turf ||= {}; s.streak ||= 0; s.skin ||= 'red'; s.days ||= { last: '', n: 0 }; s.missions ||= []; s.done ||= { spots: 0, night: 0 };
    s.missions = s.missions.filter(m => MISSIONS[m.id]); while (s.missions.length < 3) s.missions.push(fresh(s, at(s.xp).level));
  }
  // counts: {spots: 1, stars: 2, ...}; returns finished missions
  function bump(s, counts) { const out = []; s.missions = s.missions.map(m => { const [t, n, xp] = MISSIONS[m.id]; m.have = Math.min(n, m.have + (counts[m.id] || 0)); if (m.have < n) return m; out.push({ t, xp }); return { id: m.id, dead: 1 } }); for (let i = 0; i < 3; i++) if (s.missions[i].dead) { s.lastM = s.missions[i].id; s.missions[i] = fresh(s, at(s.xp).level) } return out }
  function gain(s, xp) { const a = at(s.xp); s.xp += Math.round(xp); const b = at(s.xp); return { from: a, to: b, got: UNLOCK.filter(u => u[0] > a.level && u[0] <= b.level) } }
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}` };
  const rng = str => { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ h >>> 15, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296 } };
  function dailyDone(s) { const d = today(), y = new Date(); if (s.days.last === d) return false; y.setDate(y.getDate() - 1); const yd = `${y.getFullYear()}-${y.getMonth() + 1}-${y.getDate()}`; s.days = { last: d, n: s.days.last === yd ? s.days.n + 1 : 1 }; return true }
  function rivals(s, i) { const back = s.turf[i] && s.turf[i] !== 1 ? s.turf[i] : null; s.turf[i] = 1; const mine = Object.keys(s.turf).filter(k => s.turf[k] === 1 && +k !== i); let lost = null; if (mine.length > 1 && Object.values(s.turf).filter(v => v !== 1).length < 3 && Math.random() < .3) { lost = +pickFrom(mine); s.turf[lost] = pickFrom(RIVALS) } return { back, lost } }
  const EVENTS = { rain: ['Rain', 'Wet wall. Everything drips more', 1.25], dark: ['Blackout', 'The lights are out. You only see your own lamp', 1.35], busy: ['Busy street', 'Patrols come by twice as often', 1.4], low: ['Nearly empty', 'Your paint runs out fast. Keep shaking', 1.25] };
  return { at, need, levelOf, title, MISSIONS, UNLOCK, init, bump, gain, today, rng, dailyDone, rivals, EVENTS, pickFrom };
})();
