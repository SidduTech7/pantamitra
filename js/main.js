// PantaMitra — app shell: routing, layout, language, PWA.
import { initCloud } from './cloud.js';
import { t, getLang, setLang, L } from './i18n.js';
import { icon, esc, $, $$, store, reduced, toast } from './ui.js';
import { openProfile, getProfile } from './profile.js';
import { openVoice } from './voiceui.js';
import { status } from './api.js';

const ROUTES = {
  '/': { mod: './pages/home.js', hero: true },
  '/mitra': { mod: './pages/mitra.js', full: true },
  '/plant-doctor': { mod: './pages/doctor.js' },
  '/crops': { mod: './pages/crops.js' },
  '/plant-lab': { mod: './pages/lab.js' },
  '/weather': { mod: './pages/weather.js' },
  '/smart-farming': { mod: './pages/smart.js' },
  '/my-farm': { mod: './pages/farm.js' },
  '/knowledge': { mod: './pages/knowledge.js' },
  '/market': { mod: './pages/market.js' }
};
const NAV = [['/', 'nav.home', 'home'], ['/mitra', 'nav.mitra', 'spark'], ['/plant-doctor', 'nav.doctor', 'camera'], ['/crops', 'nav.crops', 'leaf'], ['/weather', 'nav.weather', 'cloud'], ['/my-farm', 'nav.farm', 'tractor'], ['/knowledge', 'nav.knowledge', 'book']];
const MORE = [['/plant-lab', 'nav.lab', 'cube'], ['/smart-farming', 'nav.smart', 'flask'], ['/market', 'nav.market', 'chart']];
const LOGO = `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><rect width="48" height="48" rx="14" fill="#123D2B"/><path d="M24 38V22" stroke="#B7E36B" stroke-width="3.2" stroke-linecap="round"/><path d="M24 25C15 25 11 20 10 12c9-1 14 3 14 13z" fill="#48A868"/><path d="M24 21c0-8 5-12 13-12 0 8-5 12-13 12z" fill="#B7E36B"/></svg>`;

let cleanup = null, cur = '/', ST = null;
const app = $('#app');

function layout() {
  app.innerHTML = `
  <header class="hdr" id="hdr"><div class="wrap">
    <a class="logo" href="/" data-link aria-label="PantaMitra">${LOGO}<span>Panta<em>Mitra</em></span></a>
    <nav class="nav" id="nav" aria-label="Main">${NAV.map(([h, k]) => `<a href="${h}" data-link>${esc(t(k))}</a>`).join('')}
      <div class="more"><button id="moreBtn" aria-haspopup="true" aria-expanded="false">${esc(t('nav.more'))} ${icon('chev')}</button><div class="menu" id="moreMenu">${MORE.map(([h, k, i]) => `<a href="${h}" data-link>${icon(i)} ${esc(t(k))}</a>`).join('')}</div></div>
      <i id="navInd"></i></nav>
    <div class="tools">
      <div class="lang" role="group" aria-label="${esc(t('nav.language'))}"><button data-l="te" aria-pressed="${getLang() === 'te'}">తెలుగు</button><button data-l="en" aria-pressed="${getLang() === 'en'}">English</button></div>
      <button class="pill hide-s" id="profBtn" aria-label="${esc(t('nav.profile'))}">${icon('user')}<span>${esc(profileLabel())}</span></button>
      <button class="burger iconbtn" id="burger" aria-label="${esc(t('nav.menu'))}" aria-expanded="false">${icon('menu')}</button>
    </div></div></header>
  <div class="drawer" id="drawer" aria-hidden="true"><button class="iconbtn x" id="drawerX" aria-label="${esc(t('common.close'))}">${icon('x')}</button>
    ${[...NAV, ...MORE].map(([h, k]) => `<a href="${h}" data-link>${esc(t(k))} ${icon('arrow')}</a>`).join('')}
    <button class="btn lime" id="drawerProf" style="margin-top:20px">${icon('user')} ${esc(t('nav.profile'))}</button></div>
  <main id="main" tabindex="-1"></main>
  <nav class="bnav" aria-label="Quick">
    <a href="/" data-link>${icon('home')}<span>${esc(t('nav.home'))}</span></a>
    <a href="/mitra" data-link>${icon('spark')}<span>Mitra</span></a>
    <a href="/plant-doctor" data-link class="mid" aria-label="${esc(t('nav.doctor'))}"><span>${icon('camera')}</span></a>
    <a href="/weather" data-link>${icon('cloud')}<span>${esc(t('nav.weather'))}</span></a>
    <a href="/my-farm" data-link>${icon('tractor')}<span>${esc(t('nav.farm'))}</span></a>
  </nav>
  <div class="installbar" id="installbar"><span>${icon('download')}</span><div style="flex:1"><b>${esc(t('pwa.title'))}</b><div style="font-size:.85rem;opacity:.8">${esc(t('pwa.sub'))}</div></div><button class="btn sm lime" id="installBtn">${esc(t('pwa.install'))}</button><button class="iconbtn" id="installX" aria-label="${esc(t('common.close'))}">${icon('x')}</button></div>`;
  bindLayout(); markActive();
}
function profileLabel() { const p = getProfile(); return p?.name ? p.name.split(' ')[0] : t('nav.login'); }

function bindLayout() {
  $$('.lang button').forEach((b) => b.onclick = () => setLang(b.dataset.l));
  $('#profBtn').onclick = openProfile; $('#drawerProf').onclick = () => { closeDrawer(); openProfile(); };
  const mb = $('#moreBtn'), mm = $('#moreMenu');
  mb.onclick = (e) => { e.stopPropagation(); const o = mm.classList.toggle('open'); mb.setAttribute('aria-expanded', o); };
  document.addEventListener('click', () => { mm.classList.remove('open'); mb.setAttribute('aria-expanded', 'false'); });
  const dr = $('#drawer'); const open = () => { dr.classList.add('open'); dr.setAttribute('aria-hidden', 'false'); $('#burger').setAttribute('aria-expanded', 'true'); document.body.style.overflow = 'hidden'; };
  $('#burger').onclick = open; $('#drawerX').onclick = closeDrawer;
  $('#installX').onclick = () => $('#installbar').classList.remove('show');
  $('#installBtn').onclick = async () => { if (!deferred) return; deferred.prompt(); await deferred.userChoice; deferred = null; $('#installbar').classList.remove('show'); };
}
function closeDrawer() { const dr = $('#drawer'); dr.classList.remove('open'); dr.setAttribute('aria-hidden', 'true'); $('#burger').setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; }

function markActive() {
  $$('[data-link]').forEach((a) => { const h = a.getAttribute('href'); if (h === cur) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  const act = $('#nav a[aria-current=page]'); const ind = $('#navInd');
  if (act && ind) { ind.style.opacity = 1; ind.style.left = act.offsetLeft + 14 + 'px'; ind.style.width = act.offsetWidth - 28 + 'px'; } else if (ind) ind.style.opacity = 0;
}

async function navigate(path, { push = true, scroll = true } = {}) {
  path = (path.replace(/\/+$/, '') || '/'); if (!ROUTES[path]) path = '/';
  if (push && path !== location.pathname) history.pushState({}, '', path);
  const route = ROUTES[path]; const main = $('#main'); const hdr = $('#hdr');
  closeDrawer();
  if (cleanup) { try { cleanup(); } catch {} cleanup = null; }
  const first = !cur || main.childElementCount === 0;
  if (!first && !reduced() && window.gsap) await gsap.to(main, { opacity: 0, y: 10, duration: 0.16, ease: 'power1.in' });
  cur = path; markActive();
  main.className = route.hero ? 'hero-page' : ''; hdr.classList.toggle('onhero', !!route.hero);
  main.innerHTML = `<div style="min-height:60vh;display:grid;place-items:center"><div class="typing"><i></i><i></i><i></i></div></div>`;
  try {
    const mod = await import(route.mod);
    main.innerHTML = '';
    cleanup = (await mod.render(main, { navigate, status: ST })) || null;
  } catch (e) { console.error(e); main.innerHTML = `<div class="wrap empty" style="padding-top:120px">${icon('alert')}<h2>${esc(t('err.page'))}</h2><p>${esc(t('err.offlineHint'))}</p><a class="btn" href="/" data-link style="margin-top:18px">${esc(t('nav.home'))}</a></div>`; }
  document.title = (path === '/' ? 'PantaMitra — ' + t('hero.h1') : t(Object.entries({ '/mitra': 'nav.mitra', '/plant-doctor': 'nav.doctor', '/crops': 'nav.crops', '/plant-lab': 'nav.lab', '/weather': 'nav.weather', '/smart-farming': 'nav.smart', '/my-farm': 'nav.farm', '/knowledge': 'nav.knowledge', '/market': 'nav.market' }).find(([p]) => p === path)?.[1] || 'nav.home') + ' · PantaMitra');
  if (scroll) window.scrollTo({ top: 0, behavior: 'instant' });
  if (!reduced() && window.gsap) gsap.fromTo(main, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.42, ease: 'power2.out', clearProps: 'all' });
  main.focus({ preventScroll: true }); setupHeader();
}
function setupHeader() { const h = $('#hdr'); if (!h) return; const on = () => h.classList.toggle('solid', scrollY > 40 || !h.classList.contains('onhero')); on(); if (!setupHeader.b) { setupHeader.b = true; addEventListener('scroll', () => { const hh = $('#hdr'); hh && hh.classList.toggle('solid', scrollY > 40 || !hh.classList.contains('onhero')); }, { passive: true }); } }

document.addEventListener('click', (e) => {
  const a = e.target.closest('a[data-link]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
  e.preventDefault(); navigate(a.getAttribute('href'));
});
addEventListener('popstate', () => navigate(location.pathname, { push: false }));
// language switch keeps current page (and conversation state, stored outside the DOM)
window.addEventListener('langchange', () => { layout(); navigate(location.pathname, { push: false, scroll: false }); });
window.addEventListener('profilechange', () => { const b = $('#profBtn span'); if (b) b.textContent = profileLabel(); });
window.addEventListener('open-voice', (e) => openVoice(e.detail || {}));
addEventListener('resize', () => markActive());

// PWA install prompt + service worker
let deferred = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; if (!store.get('installDismissed', false)) setTimeout(() => $('#installbar')?.classList.add('show'), 8000); });
if ('serviceWorker' in navigator && location.protocol !== 'file:') addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
addEventListener('offline', () => toast(t('pwa.offline'))); addEventListener('online', () => toast(t('pwa.online')));

// cursor glow (desktop only, cheap)
if (matchMedia('(pointer:fine)').matches && !reduced()) { const g = $('#glow'); addEventListener('pointermove', (e) => { g.style.left = e.clientX + 'px'; g.style.top = e.clientY + 'px'; }, { passive: true }); } else $('#glow')?.remove();

(async function boot() {
  cur = '';
  layout();
  status().then((s) => { ST = s; }); initCloud();
  await navigate(location.pathname, { push: false });
  setTimeout(() => $('#boot')?.classList.add('done'), 700);
  setTimeout(() => $('#boot')?.remove(), 1500);
  // footer shared
})();
