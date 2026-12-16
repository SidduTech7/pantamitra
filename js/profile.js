import { t, getLang, setLang, L } from './i18n.js';
import { icon, esc, $, $$, store, toast } from './ui.js';
import { CROPS } from './data/crops.js';
import { searchPlaces, myLocation } from './geo.js';
import { initCloud, cloudEnabled, cloudStatus, signIn, signOut, syncNow, onCloud } from './cloud.js';

export const getProfile = () => store.get('profile', null);
export function openProfile() {
  let m = $('#profileModal'); if (m) m.remove();
  const p = getProfile() || { name: '', crops: [], location: null, lang: getLang() };
  m = document.createElement('div'); m.id = 'profileModal'; m.className = 'modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', t('profile.title'));
  const chosen = new Set(p.crops || []); let loc = p.location || null;
  m.innerHTML = `<div class="sheet" style="max-width:640px"><button class="iconbtn xbtn" aria-label="${esc(t('common.close'))}">${icon('x')}</button>
   <h2 style="font-size:2rem">${esc(t('profile.title'))}</h2><p class="lead" style="margin:8px 0 22px;font-size:1rem">${esc(t('profile.sub'))}</p>
   <form class="grid" style="gap:18px" id="pf">
    <label class="f">${esc(t('profile.name'))}<input name="name" autocomplete="name" value="${esc(p.name)}" placeholder="${esc(t('profile.namePh'))}"></label>
    <div class="f"><span>${esc(t('profile.lang'))}</span><div class="seg" id="pLang"><button type="button" data-l="te" aria-pressed="${getLang() === 'te'}">తెలుగు</button><button type="button" data-l="en" aria-pressed="${getLang() === 'en'}">English</button></div></div>
    <div class="f"><span>${esc(t('profile.location'))}</span>
      <div class="row"><input id="pLoc" style="flex:1" value="${esc(loc ? loc.name + (loc.admin ? ', ' + loc.admin : '') : '')}" placeholder="${esc(t('profile.locPh'))}" autocomplete="off"><button type="button" class="btn sm ghost" id="pGps">${icon('map')} ${esc(t('profile.useGps'))}</button></div>
      <div id="pRes" class="seg"></div></div>
    <div class="f"><span>${esc(t('profile.crops'))}</span><div class="seg" id="pCrops">${CROPS.map((c) => `<button type="button" data-c="${c.id}" aria-pressed="${chosen.has(c.id)}">${c.emoji} ${esc(L(c.name))}</button>`).join('')}</div></div>
    <div class="f" id="acct"></div>
    <button class="btn" type="submit">${icon('check')} ${esc(t('common.save'))}</button>
    <p class="badge-note">${icon('shield')} <span>${esc(t('profile.privacy'))}</span></p>
   </form></div>`;
  document.body.appendChild(m); requestAnimationFrame(() => m.classList.add('open'));
  const close = () => { m.classList.remove('open'); setTimeout(() => m.remove(), 300); };
  m.onclick = (e) => { if (e.target === m) close(); }; $('.xbtn', m).onclick = close;
  $$('#pLang button', m).forEach((b) => b.onclick = () => { setLang(b.dataset.l); close(); setTimeout(openProfile, 320); });
  $$('#pCrops button', m).forEach((b) => b.onclick = () => { const id = b.dataset.c; chosen.has(id) ? chosen.delete(id) : chosen.add(id); b.setAttribute('aria-pressed', chosen.has(id)); });
  let tm; $('#pLoc', m).oninput = (e) => { clearTimeout(tm); tm = setTimeout(async () => { try { const r = await searchPlaces(e.target.value); $('#pRes', m).innerHTML = r.map((x, i) => `<button type="button" data-i="${i}">${esc(x.name)}${x.admin ? ', ' + esc(x.admin) : ''}</button>`).join(''); $$('#pRes button', m).forEach((b) => b.onclick = () => { loc = r[+b.dataset.i]; $('#pLoc', m).value = b.textContent; $('#pRes', m).innerHTML = ''; }); } catch {} }, 350); };
  $('#pGps', m).onclick = async () => { try { loc = await myLocation(); $('#pLoc', m).value = t('profile.gpsSet'); } catch { toast(t('err.gps')); } };
  const acct = $('#acct', m);
  const drawAcct = () => {
    const s = cloudStatus();
    if (!cloudEnabled()) { acct.innerHTML = `<span>${esc(t('acct.title'))}</span><p class="badge-note">${icon('shield')} <span>${esc(t('acct.off'))}</span></p>`; return; }
    if (s.email) { acct.innerHTML = `<span>${esc(t('acct.title'))}</span><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:10px"><b>${esc(s.email)}</b><span class="badge-note">${esc(t(s.state === 'syncing' ? 'acct.syncing' : s.state === 'error' ? 'acct.error' : 'acct.synced'))}</span></div><div class="row" style="gap:10px;margin-top:8px"><button type="button" class="btn sm ghost" id="aSync" style="color:var(--forest)">${esc(t('acct.syncNow'))}</button><button type="button" class="btn sm ghost" id="aOut" style="color:var(--forest)">${esc(t('acct.out'))}</button></div>`; $('#aSync', m).onclick = () => syncNow(); $('#aOut', m).onclick = async () => { await signOut(); toast(t('acct.outDone')); };
    } else { acct.innerHTML = `<span>${esc(t('acct.title'))}</span><p style="color:var(--muted);font-size:.95rem;margin:4px 0 8px">${esc(t('acct.sub'))}</p><div class="row"><input id="aMail" type="email" inputmode="email" autocomplete="email" style="flex:1" placeholder="${esc(t('acct.email'))}"><button type="button" class="btn sm" id="aSend">${esc(t('acct.send'))}</button></div>`;
      $('#aSend', m).onclick = async () => { const v = $('#aMail', m).value.trim(); if (!/^\S+@\S+\.\S+$/.test(v)) return toast(t('acct.badEmail')); try { await signIn(v); toast(t('acct.sent')); } catch (e) { toast(t('acct.fail')); } }; }
  };
  drawAcct(); initCloud().then(drawAcct); const off = onCloud(() => m.isConnected && drawAcct()); const _close = close; 
  $('#pf', m).onsubmit = (e) => { e.preventDefault(); const name = new FormData(e.target).get('name').toString().trim().slice(0, 60); store.set('profile', { name, crops: [...chosen], location: loc, lang: getLang() }); window.dispatchEvent(new CustomEvent('profilechange')); toast(t('profile.saved')); close(); };
}
