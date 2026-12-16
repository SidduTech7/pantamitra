import { t, getLang, L } from '../i18n.js';
import { icon, esc, $, fmtDate } from '../ui.js';
import { marketPrices, status } from '../api.js';
import { footer } from '../footer.js';

const COMM = [['Paddy(Dhan)(Common)', 'rice'], ['Chillies', 'chilli'], ['Cotton', 'cotton'], ['Maize', 'maize'], ['Groundnut', 'groundnut'], ['Banana', 'banana'], ['Mango', 'mango'], ['Tomato', 'tomato'], ['Turmeric', 'turmeric'], ['Sugarcane', 'sugarcane']];
export async function render(root) {
  root.innerHTML = `<div class="phead"><div class="wrap"><span class="eyebrow" style="color:var(--lime)">${esc(t('nav.market'))}</span><h1 style="margin-top:12px">${esc(t('nav.market'))}</h1><p>${esc(t('mkt.page'))}</p></div></div>
  <div class="wrap pbody"><div class="toolbar"><label class="f" style="display:flex;flex-direction:row;align-items:center;gap:10px">${esc(t('mkt.commodity'))}<select id="cm" style="width:auto">${COMM.map(([v, id]) => `<option value="${v}">${esc(L(t('mkt.c.' + id)))}</option>`).join('')}</select></label><button class="btn sm" id="go">${esc(t('mkt.show'))}</button></div><div id="out"></div>
  <p class="badge-note" style="margin-top:20px">${icon('alert')} ${esc(t('mkt.note'))}</p></div>${footer()}`;
  const out = $('#out');
  async function load() {
    out.innerHTML = `<div class="empty"><div class="typing" style="justify-content:center"><i></i><i></i><i></i></div></div>`;
    const st = await status(); if (st.offline) { out.innerHTML = `<div class="notice">${icon('wifi')}<span>${esc(t('pwa.needsNet'))}</span></div>`; return; }
    if (!st.market) { out.innerHTML = `<div class="notice info">${icon('alert')}<div><b>${esc(t('mkt.notConfigured'))}</b><p>${esc(t('mkt.notConfiguredP'))}</p><a style="text-decoration:underline" href="https://agmarknet.gov.in" target="_blank" rel="noopener">Agmarknet ↗</a></div></div>`; return; }
    try {
      const d = await marketPrices({ commodity: $('#cm').value, state: 'Andhra Pradesh' }); const rows = d.records || [];
      if (!rows.length) { out.innerHTML = `<div class="empty">${icon('chart')}<p>${esc(t('mkt.none'))}</p></div>`; return; }
      const newest = rows.map((r) => r.arrival_date).sort().pop();
      out.innerHTML = `<div class="tablewrap"><table class="t"><thead><tr><th>${esc(t('mkt.market'))}</th><th>${esc(t('mkt.district'))}</th><th>${esc(t('mkt.variety'))}</th><th>${esc(t('mkt.min'))}</th><th>${esc(t('mkt.max'))}</th><th>${esc(t('mkt.modal'))}</th><th>${esc(t('mkt.date'))}</th></tr></thead><tbody>${rows.map((r) => `<tr><td><b>${esc(r.market)}</b></td><td>${esc(r.district)}</td><td>${esc(r.variety || '')}</td><td>${esc(r.min_price)}</td><td>${esc(r.max_price)}</td><td><b>${esc(r.modal_price)}</b></td><td>${esc(r.arrival_date)}</td></tr>`).join('')}</tbody></table></div>
      <p class="badge-note" style="margin-top:12px">${esc(t('mkt.unit'))} · ${esc(t('mkt.source'))}: data.gov.in / Agmarknet · ${esc(t('mkt.latest'))}: ${esc(newest)}</p>`;
    } catch (e) { out.innerHTML = `<div class="notice bad">${icon('alert')}<span>${esc(t(e.code === 'rate_limited' ? 'err.rate' : 'mkt.fail'))}</span></div>`; }
  }
  $('#go').onclick = load; load();
}
