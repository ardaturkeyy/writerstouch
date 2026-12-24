// Accounts for the public website: Google, Apple, or a one-time code by email or text. No passwords. Talks to Supabase directly.
{
const { $, esc, save, open, keep, menu, say } = window.__kit, cfg = window.ACI || {}, KEY = 'allcityink-session', PKCE = 'allcityink-pkce', on = !!(cfg.url && cfg.key && cfg.ways?.length) && !window.claude?.use;
const FIELDS = ['xp', 'learned', 'best', 'turf', 'streak', 'skin', 'days', 'missions', 'done', 'nightBest', 'school', 'name', 'how', 'bag', 'use', 'coat', 'pants'], copy = o => JSON.parse(JSON.stringify(o));
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } }, set(k, v) { try { v ? localStorage.setItem(k, JSON.stringify(v)) : localStorage.removeItem(k) } catch {} } };
let ses = store.get(KEY), state = '', fresh = null;

async function call(path, o = {}, token) {
  const r = await fetch(cfg.url.replace(/\/$/, '') + path, { method: o.method || (o.body ? 'POST' : 'GET'), headers: { apikey: cfg.key, 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}), ...o.headers }, body: o.body ? JSON.stringify(o.body) : undefined, keepalive: true, signal: AbortSignal.timeout?.(20000) });
  const t = await r.text(); let d = null; try { d = t ? JSON.parse(t) : null } catch {} if (!r.ok) throw { status: r.status, code: d?.error_code || d?.code || '' }; return d;
}
function setSes(d) { ses = d && d.access_token ? { at: d.access_token, rt: d.refresh_token, exp: Date.now() + (d.expires_in || 3600) * 1000, id: d.user?.id || ses?.id, who: d.user?.user_metadata?.username || d.user?.email || (d.user?.phone ? '+' + d.user.phone.replace(/^\+/, '') : '') || ses?.who || '' } : null; store.set(KEY, ses) }
// Another tab may have renewed the session already, so look there first
async function token() {
  const s = store.get(KEY); if (s) ses = s; if (!ses) throw { code: 'out' }; if (ses.exp - Date.now() > 60000) return ses.at;
  return fresh ||= call('/auth/v1/token?grant_type=refresh_token', { body: { refresh_token: ses.rt } }).then(d => { setSes(d); return ses.at }, e => { if (e.status === 400 || e.status === 401 || e.status === 403) { setSes(null); paint() } throw e }).finally(() => fresh = null);
}
const rest = async (path, o) => call('/rest/v1/saves' + path, o, await token());

/* ---------- progress ---------- */
const pack = () => copy(Object.fromEntries(FIELDS.map(k => [k, save[k] ?? null])));
function apply(o, both) { if (both) o = { ...o, ...Shop.merge(o, save) }; for (const k of FIELDS) if (o[k] != null) save[k] = copy(o[k]); else if (k !== 'name' && k !== 'how') delete save[k]; save.best ||= {}; Career.init(save); $('tagname').value = save.name; window.__game?.nameArt?.() }
// Progress on this device belongs to a guest or to one account. A guest's progress moves into the account, another account's never does.
async function sync() {
  const me = ses?.id; if (!me) return; state = 'Saving'; paint();
  try {
    const row = (await rest(`?user_id=eq.${me}&select=xp,data`))[0], mine = !save.owner || save.owner === me;
    if (ses?.id !== me) return; if (row && (!mine || row.xp > (save.xp || 0))) apply(row.data, save.owner === me); else if (!row && !mine) apply({}); else if (row && save.owner === me) Object.assign(save, Shop.merge(save, row.data));
    save.owner = me; keep(); menu(); await write(me, !!row); state = 'Saved';
  } catch (e) { state = e?.code === 'out' ? '' : 'Not saved yet. It tries again after your next spot' }
  paint();
}
// Never replace newer progress from another device with older progress from this one
async function write(me, has) {
  const body = { xp: Math.round(save.xp || 0), data: pack(), updated_at: new Date().toISOString() }, H = { Prefer: 'return=representation' };
  if (!has) { try { await rest('', { body: { user_id: me, ...body }, headers: { Prefer: 'return=minimal' } }); return } catch (e) { if (e.status !== 409) throw e } }
  const got = await rest(`?user_id=eq.${me}&xp=lte.${body.xp}&select=xp`, { method: 'PATCH', body, headers: H }); if (got?.length) return;
  const row = (await rest(`?user_id=eq.${me}&select=xp,data`))[0]; if (row) { apply(row.data, true); keep(); menu() } else await rest('', { body: { user_id: me, ...body }, headers: { Prefer: 'return=minimal' } });
}
document.addEventListener('visibilitychange', () => { if (document.hidden && ses && t) { clearTimeout(t); t = 0; sync() } });
let t = 0, busy = false; function push() { if (!on || !ses) return; clearTimeout(t); t = setTimeout(async () => { t = 0; if (busy) return push(); busy = true; await sync(); busy = false }, 1200) }

/* ---------- signing in ---------- */
const b64 = a => btoa(String.fromCharCode(...a)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function go(provider) {
  const v = b64(crypto.getRandomValues(new Uint8Array(48))), c = b64(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)))); store.set(PKCE, { v, at: Date.now() });
  location.href = `${cfg.url.replace(/\/$/, '')}/auth/v1/authorize?provider=${provider}&redirect_to=${encodeURIComponent(location.origin + location.pathname)}&code_challenge=${c}&code_challenge_method=s256`;
}
async function back() {
  const q = new URLSearchParams(location.search), code = q.get('code'), bad = q.get('error') || new URLSearchParams(location.hash.slice(1)).get('error'); if (!code && !bad) return; history.replaceState(null, '', location.pathname);
  const p = store.get(PKCE); store.set(PKCE, null); if (bad || !p || Date.now() - p.at > 6e5) return say('Sign-in did not finish. Try again', '', 4000);
  try { setSes(await call('/auth/v1/token?grant_type=pkce', { body: { auth_code: code, code_verifier: p.v } })); hello() } catch { say('Sign-in did not finish. Try again', '', 4000) }
}
function hello() { paint(); say('Signed in. Your progress is saved to your account', 'ok', 3600); return sync() }
const why = e => e?.status === 429 ? 'Too many tries. Wait a minute, then ask for a new code.' : /otp_expired|invalid/.test(e?.code) || e?.status === 403 ? 'That code is wrong or too old. Check it or ask for a new one.' : /provider|disabled|sms|email/.test(e?.code || '') ? 'This way to sign in is not available right now. Try another one.' : e?.status >= 400 && e.status < 500 ? 'That did not work. Check what you typed.' : 'No connection. Try again in a moment.';

const LOGO = {
  google: '<svg viewBox="0 0 18 18" aria-hidden="true"><path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62z"/><path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.7H.96v2.33A9 9 0 0 0 9 18z"/><path fill="#FBBC05" d="M3.97 10.72a5.4 5.4 0 0 1 0-3.44V4.95H.96a9 9 0 0 0 0 8.1l3.01-2.33z"/><path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.59A9 9 0 0 0 .96 4.95l3.01 2.33C4.68 5.16 6.66 3.58 9 3.58z"/></svg>',
  apple: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/></svg>' };
const has = w => (cfg.ways || []).includes(w);
// Username and password. The account works on every device.
function userForm(make) {
  open(`<header><div><h2>${make ? 'Create account' : 'Log in'}</h2><p>${make ? 'What you already earned comes along. Log in on any phone or computer to keep going.' : 'Your progress follows you to any phone or computer.'}</p></div></header><form id="uF" class="ways one"><label for="uN">Username</label><div><input id="uN" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" required minlength="3" maxlength="20"></div><label for="uP">Password</label><div><input id="uP" type="password" autocomplete="${make ? 'new-password' : 'current-password'}" required ${make ? 'minlength="8"' : ''} maxlength="72"></div><button class="red">${make ? 'Create account' : 'Log in'}</button></form><p class="note" id="accN" role="status"></p>${make ? '<p class="note"><b>Write your password down.</b> There is no email on the account, so a lost password cannot be reset.</p>' : ''}<div class="acts"><button id="uX">${make ? 'I have an account' : 'Create account'}</button></div><p class="note"><a href="privacy.html" target="_blank" rel="noopener">What gets saved, and how to delete it</a></p>`);
  $('uN').focus({ preventScroll: true }); $('uX').onclick = () => userForm(!make);
  $('uF').onsubmit = async e => { e.preventDefault(); const n = $('accN'), b = e.target.querySelector('button'), name = $('uN').value.trim(), password = $('uP').value;
    if (!/^[A-Za-z0-9_-]{3,20}$/.test(name)) return n.textContent = 'Usernames have 3 to 20 letters, numbers, dashes or underscores.'; if (make && password.length < 8) return n.textContent = 'Use at least 8 characters for the password.';
    b.disabled = true; n.textContent = make ? 'Creating your account' : 'Checking';
    try { if (make) await call('/functions/v1/signup', { body: { username: name, password } }); setSes(await call('/auth/v1/token?grant_type=password', { body: { email: name.toLowerCase() + '@players.allcityink.invalid', password } })); await hello(); if (n.isConnected) account() }
    catch (x) { b.disabled = false; n.textContent = { taken: 'That username is taken. Try another one.', bad_password: 'Use a stronger password with 8 to 72 characters.', invalid_credentials: 'Wrong username or password.' }[x?.code] || (x?.status === 429 ? 'Too many tries. Wait a while, then try again.' : x?.status ? 'That did not work. Try again in a moment.' : 'No connection. Try again in a moment.') } };
}
function signIn() {
  if (ses) return account(); if (has('username')) return userForm(false);
  open(`<header><div><h2>Save your progress</h2><p>Sign in and your level, unlocks and lessons follow you to any device. What you already earned here comes along.</p></div></header><div class="ways">${has('google') ? `<button class="way g" id="wG">${LOGO.google}Continue with Google</button>` : ''}${has('apple') ? `<button class="way a" id="wA">${LOGO.apple}Continue with Apple</button>` : ''}${has('email') ? '<form id="wE"><label for="inE">Email</label><div><input id="inE" type="email" autocomplete="email" required maxlength="200" placeholder="you@example.com"><button class="red">Send code</button></div></form>' : ''}${has('phone') ? '<form id="wP"><label for="inP">Phone, with country code</label><div><input id="inP" type="tel" autocomplete="tel" required maxlength="24" placeholder="+41 79 123 45 67"><button class="red">Text me a code</button></div></form>' : ''}</div><p class="note" id="accN" role="status"></p><p class="note"><a href="privacy.html" target="_blank" rel="noopener">What gets saved, and how to delete it</a></p>`);
  if ($('wG')) $('wG').onclick = () => go('google'); if ($('wA')) $('wA').onclick = () => go('apple');
  if ($('wE')) $('wE').onsubmit = e => { e.preventDefault(); send(e.target, { email: $('inE').value.trim() }) };
  if ($('wP')) $('wP').onsubmit = e => { e.preventDefault(); const p = $('inP').value.replace(/[\s().-]/g, '').replace(/^00/, '+'); if (!/^\+[1-9]\d{6,14}$/.test(p)) return $('accN').textContent = 'Start with + and your country code, like +41.'; send(e.target, { phone: p }) };
}
async function send(form, to) {
  const b = form.querySelector('button'), n = $('accN'); b.disabled = true; n.textContent = 'Sending your code';
  try { await call('/auth/v1/otp', { body: { ...to, create_user: true } }); code(to) } catch (e) { b.disabled = false; if (n.isConnected) n.textContent = why(e) }
}
function code(to) {
  open(`<header><div><h2>Enter your code</h2><p>Sent to ${esc(to.email || to.phone)}. ${to.email ? 'Not there after a minute? Look in spam.' : 'It can take a minute.'}</p></div></header><form id="wC" class="ways"><label for="inC">Code</label><div><input id="inC" inputmode="numeric" autocomplete="one-time-code" required maxlength="10" pattern="[0-9 ]{6,10}"><button class="red">Sign in</button></div></form><p class="note" id="accN" role="status"></p><div class="acts"><button id="wB">Use another way</button></div>`);
  $('inC').focus(); $('wB').onclick = signIn;
  $('wC').onsubmit = async e => { e.preventDefault(); const b = e.target.querySelector('button'), n = $('accN'); b.disabled = true; n.textContent = 'Checking'; try { setSes(await call('/auth/v1/verify', { body: { ...to, token: $('inC').value.replace(/\D/g, ''), type: to.email ? 'email' : 'sms' } })); await hello(); if (n.isConnected) account() } catch (x) { b.disabled = false; n.textContent = why(x) } };
}
function account() {
  open(`<header><div><h2>Your account</h2><p>Signed in${ses.who ? ` as ${esc(ses.who)}` : ''}.</p></div></header><p id="accS" role="status">${esc(state)}</p><div class="acts"><button id="aS">Save now</button><button id="aO">Log out</button><button id="aD">Delete account</button></div><p class="note" id="accN" role="status"></p>`); let sure = false;
  let force = false;
  $('aS').onclick = sync; $('aO').onclick = async e => { const b = e.currentTarget; b.disabled = true; clearTimeout(t); t = 0; await sync(); b.disabled = false; if (ses && state !== 'Saved' && !force) { force = true; b.textContent = 'Log out anyway'; return $('accN').textContent = 'Your latest progress is not saved online yet. If you log out now, it may be lost.' }
    const at = ses?.at; setSes(null); state = ''; apply({}); delete save.owner; keep(); menu(); paint(); if (at) call('/auth/v1/logout?scope=local', { method: 'POST' }, at).catch(() => {}); signIn() };
  $('aD').onclick = async e => { const b = e.currentTarget, n = $('accN'); if (!sure) { sure = true; b.textContent = 'Delete forever'; b.classList.add('red'); n.textContent = 'This deletes your account and the progress saved in it. It cannot be undone. Progress on this device stays. Press again to delete.'; return }
    b.disabled = true; n.textContent = 'Deleting'; try { await call('/rest/v1/rpc/delete_me', { body: {} }, await token()); setSes(null); delete save.owner; keep(); state = ''; paint(); open('<header><div><h2>Account deleted</h2><p>Your account and its saved progress are gone.</p></div></header>') } catch (x) { b.disabled = false; n.textContent = 'It was not deleted. Try again in a moment.' } };
}
function paint() { const b = $('goAcc'); b.hidden = !on; b.textContent = ses ? has('username') && ses.who ? ses.who : 'Account' : 'Log in'; if ($('accS')) $('accS').textContent = state }
window.Account = { on, push }; $('goAcc').onclick = signIn; paint(); if (on) back().then(() => ses && !busy && state === '' && sync());
}
