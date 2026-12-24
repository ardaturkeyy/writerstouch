// Gallery: walls the player chose to keep. Pictures are stored with the page, the list in the viewer's own private rows.
{
const { $, esc, save, open: sheetUp, Sound: snd } = window.__kit;
var cvBlob = cv => new Promise((ok, no) => cv.toBlob(b => b ? ok(b) : no(new Error('no picture')), 'image/jpeg', .9));
var urlBlob = u => { const s = atob(u.split(',')[1]), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return new Blob([a], { type: 'image/jpeg' }) };
const within = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no({ code: 'timeout' }), ms))]);
let vaultP = null;
// On a public website there is no page storage, so kept walls live in this browser
const local = () => new Promise((ok, no) => { const r = indexedDB.open('allcityink-gallery', 1); r.onupgradeneeded = () => r.result.createObjectStore('walls', { keyPath: 'id' }); r.onerror = () => no(r.error); r.onsuccess = () => {
  const run = (m, f) => new Promise((y, n) => { const x = r.result.transaction('walls', m), q = f(x.objectStore('walls')); x.oncomplete = () => y(q.result); x.onerror = x.onabort = () => n({ code: x.error?.name === 'QuotaExceededError' ? 'quota_exceeded' : 'local' }) });
  const all = async () => ({ docs: (await run('readonly', s => s.getAll())).sort((a, b) => b.at - a.at).map(({ id, ...d }) => ({ id, data: () => d })) });
  ok({ rows: { doc: (id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8)) => ({ set: d => run('readwrite', s => s.put({ ...d, id })), delete: () => run('readwrite', s => s.delete(id)) }), orderBy: () => ({ limit: () => ({ get: all }) }) }, assets: { upload: async b => { navigator.storage?.persist?.().catch(() => {}); return { id: b } }, delete: async () => {} } }) } });
const vault = () => vaultP ||= (async () => {
  if (!window.claude?.use) return local();
  const [db, assets, user] = await Promise.all(['db', 'assets', 'user'].map(n => window.claude.use(n).catch(() => null))), id = user && await user.id();
  return db && id ? { rows: db.collection('data/users/' + id), prog: db.doc('data/users/' + id + '/save/career/main'), assets } : null;
})().catch(() => null).then(c => { if (!c) vaultP = null; return c });
const WHY = { off: 'The gallery is not available here. This browser may be in private mode.', timeout: 'No answer from the gallery. Try again in a moment.', quota_or_state: 'The gallery is full. Delete a wall to make room.', quota_exceeded: 'The gallery is full. Delete a wall to make room.', rate_limited: 'Too many saves at once. Wait a moment and try again.' };
const why = e => WHY[e?.code] || 'That did not work. Try again in a moment.';
const blobUrl = id => id instanceof Blob ? URL.createObjectURL(id) : /^[\w-]+$/.test(id || '') ? '/_blob/' + id : '';

async function keepWall(getBlob, meta) {
  const c = await within(vault(), 20000); if (!c || !c.assets) throw { code: 'off' };
  const pic = await within(c.assets.upload(await getBlob()), 60000), row = c.rows.doc(), data = { ...meta, name: save.name, img: pic.id, at: Date.now() };
  try { await row.set(data) } catch (e) {
    if (e?.code === 'unavailable') { await new Promise(r => setTimeout(r, 900)); await row.set(data) }
    else { c.assets.delete(pic.id).catch(() => {}); throw e }
  }
}
var wireKeep = function (getBlob, meta) {
  const b = $('keepIt'), n = $('keepNote'); b.textContent = 'Keep in gallery';
  b.onclick = async () => {
    b.disabled = true; b.textContent = 'Saving'; n.textContent = '';
    try { await keepWall(getBlob, meta); b.textContent = 'In your gallery'; n.textContent = 'Kept until you delete it.'; snd.fx('star') }
    catch (e) { b.disabled = false; b.textContent = 'Keep in gallery'; n.textContent = why(e) }
  };
}

// Progress follows the account too, so it survives a cleared browser
const FIELDS = ['xp', 'learned', 'best', 'turf', 'streak', 'skin', 'days', 'missions', 'done', 'nightBest', 'name', 'how', 'bag', 'use', 'coat', 'pants'];
const slot = async () => { const c = await vault(); return c && c.prog };
window.Cloud = { t: 0, busy: false, push(s) { if (window.Account?.on) return Account.push(); clearTimeout(this.t); this.t = setTimeout(async () => { if (this.busy) return this.push(s); this.busy = true; try { const d = await slot(); if (d) await d.set(JSON.parse(JSON.stringify(Object.fromEntries(FIELDS.map(k => [k, s[k] ?? null]))))) } catch {} this.busy = false }, 1200) } };
(async () => { try { const d = await slot(); if (!d) return; const q = await d.get(), v = q.exists && q.data(); if (v) { Object.assign(save, JSON.parse(JSON.stringify(Shop.merge(save, v)))); window.__kit.keep() } if (v && (v.xp || 0) > save.xp) { const o = JSON.parse(JSON.stringify(v)); for (const k of FIELDS) if (o[k] != null && k !== 'bag' && k !== 'use') save[k] = o[k]; Career.init(save); window.__kit.keep(); $('tagname').value = save.name; window.__kit.menu() } } catch {} })();

let galN = 0;
async function gallery() {
  const me = ++galN, here = () => me === galN && $('galBody')?.isConnected;
  sheetUp('<header><div><h2>Gallery</h2><p>Walls you chose to keep. They stay until you delete them.</p></div></header><div id="galBody" role="status"><p>Loading your walls</p></div>');
  let list; try {
    const c = await within(vault(), 20000); if (!c) throw { code: 'off' };
    const q = await within(c.rows.orderBy('at', 'desc').limit(1000).get(), 10000); list = q.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch (e) { if (here()) { $('galBody').innerHTML = `<p>${why(e)}</p><div class="acts"><button id="galTry">Try again</button></div>`; $('galTry').onclick = gallery } return }
  if (!here()) return;
  if (!list.length) return $('galBody').innerHTML = '<p>Nothing here yet. Paint a wall, press Photo, then Keep in gallery.</p>';
  $('galBody').innerHTML = `<div class="grid">${list.map((w, i) => `<button class="tile" data-g="${i}"><img loading="lazy" src="${blobUrl(w.img)}" alt="${esc(w.name)} on ${esc(w.wall)}"><b>${esc(w.title || w.wall)}</b><span>${esc(w.name)}, ${esc(new Date(w.at).toLocaleDateString())}</span>${w.score != null ? `<em>${esc(w.score)} style</em>` : ''}</button>`).join('')}</div>`;
  for (const b of $('galBody').querySelectorAll('.tile')) b.onclick = () => keptWall(list[b.dataset.g]);
}
function keptWall(w) {
  sheetUp(`<header><div><h2>${esc(w.title || w.wall)}</h2><p>${esc(w.name)} on ${esc(w.wall)}, ${esc(new Date(w.at).toLocaleDateString())}${w.score != null ? `. ${esc(w.score)} style` : ''}</p></div></header><img class="shot" src="${blobUrl(w.img)}" alt="${esc(w.name)} on ${esc(w.wall)}"><div class="acts"><button id="galBack">All walls</button><button id="galDel">Delete</button></div><p class="note" id="keepNote" role="status"></p>`);
  $('galBack').onclick = gallery; let sure = false;
  $('galDel').onclick = async e => {
    const b = e.currentTarget, n = $('keepNote'); if (!sure) { sure = true; b.textContent = 'Delete forever'; b.classList.add('red'); n.textContent = 'This cannot be undone. Press again to delete.'; return }
    b.disabled = true; n.textContent = 'Deleting';
    try { const c = await within(vault(), 20000); if (!c) throw { code: 'off' }; await c.rows.doc(w.id).delete(); if (c.assets) c.assets.delete(w.img).catch(() => {}); if (b.isConnected) gallery() }
    catch (x) { b.disabled = false; n.textContent = why(x) }
  };
}
$('goGallery').onclick = gallery;
}
