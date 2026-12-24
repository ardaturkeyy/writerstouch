// "Add to home screen" for phones on the public website. Android can open its own install window, iPhones need the steps shown.
{
const { $, open } = window.__kit, b = $('goApp'), ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), phone = ios || /Android/.test(ua);
const inApp = () => navigator.standalone === true || ['fullscreen', 'standalone', 'minimal-ui'].some(m => matchMedia(`(display-mode: ${m})`).matches && !document.fullscreenElement), off = !!window.claude?.use || window.top !== window; let ask = null;
const paint = () => { b.hidden = off || inApp() || !(phone || ask) }; paint();
addEventListener('beforeinstallprompt', e => { if (off) return; e.preventDefault(); ask = e; paint() }); addEventListener('appinstalled', () => { ask = null; b.hidden = true });
b.onclick = async () => {
  if (ask) { const a = ask; ask = null; a.prompt(); await a.userChoice.catch(() => {}); return paint() }
  open(`<header><div><h2>Add to home screen</h2><p>The game gets its own icon and opens without the browser bars.</p></div></header><ol class="how">${ios ? '<li>Tap the <b>Share</b> button of your browser, the square with an arrow pointing up. You may find it behind the three dots.</li><li>Scroll down and tap <b>Add to Home Screen</b>.</li><li>Tap <b>Add</b>, then start the game from its new icon.</li>' : '<li>Open the <b>menu</b> of your browser, usually three dots.</li><li>Tap <b>Add to Home screen</b> or <b>Install app</b>.</li><li>Confirm, then start the game from its new icon.</li>'}</ol>${ios ? '<p class="note">On iPhone the icon version starts fresh. Log in to your account there to get your progress.</p>' : ''}`);
};
}
