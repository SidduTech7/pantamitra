import { t, getLang, L } from '../i18n.js';
import { icon, esc, $, $$, toast, store, uid, fmtDate } from '../ui.js';
import { CROPS, CROP_BY_ID } from '../data/crops.js';
import { getForecast } from '../wx.js';
import { DEFAULT_PLACE } from '../geo.js';
import { getProfile } from '../profile.js';
import { footer } from '../footer.js';

// Standard Indian soil-fertility rating classes (as used on Soil Health Cards). Values in the units of a typical lab report.
const RATE = {
  oc: (v) => (v < 0.5 ? 'low' : v <= 0.75 ? 'med' : 'high'),
  n: (v) => (v < 280 ? 'low' : v <= 560 ? 'med' : 'high'),
  p: (v) => (v < 11 ? 'low' : v <= 25 ? 'med' : 'high'),
  k: (v) => (v < 110 ? 'low' : v <= 280 ? 'med' : 'high'),
  ph: (v) => (v < 5.5 ? 'acidS' : v < 6.5 ? 'acid' : v <= 7.5 ? 'neutral' : v <= 8.5 ? 'alk' : 'alkS'),
  ec: (v) => (v < 1 ? 'normal' : v < 2 ? 'slight' : v < 4 ? 'saline' : 'highSaline')
};
const num = (v) => (v === '' || v == null ? null : Number(v));
const KC_PHASE = ['ini', 'dev', 'mid', 'late'];
function kcFor(c, phase) { const [a, m, e] = c.kc; return phase === 'ini' ? a : phase === 'dev' ? (a + m) / 2 : phase === 'mid' ? m : e; }
const stageCat = (i) => (i <= 2 ? 'basal' : i === 3 ? 'veg' : i <= 5 ? 'repro' : 'late');

export async function render(root) {
  const prof = getProfile(); const place = prof?.location || DEFAULT_PLACE; let cropId = prof?.crops?.[0] || 'rice';
  const cropOpts = (sel) => CROPS.map((c) => `<option value="${c.id}" ${c.id === sel ? 'selected' : ''}>${c.emoji} ${esc(L(c.name))}</option>`).join('');
  root.innerHTML = `<div class="phead"><div class="wrap"><span class="eyebrow" style="color:var(--lime)">${esc(t('smart.eyebrow'))}</span><h1 style="margin-top:12px">${esc(t('nav.smart'))}</h1><p>${esc(t('smart.page'))}</p></div></div>
  <div class="wrap pbody"><div class="tabs" id="tt" role="tablist">${['soil', 'irrigation', 'fertilizer', 'calendar'].map((k) => `<button role="tab" data-t="${k}" aria-selected="false">${esc(t('smart.' + ({ soil: 'soil', irrigation: 'irr', fertilizer: 'fert', calendar: 'cal' }[k])))}</button>`).join('')}</div><div id="pane" style="margin-top:20px"></div></div>${footer()}`;
  const panes = {
    soil() {
      $('#pane').innerHTML = `<div class="grid g2"><form class="card grid" style="gap:14px" id="sf"><h3>${icon('flask')} ${esc(t('soil.h'))}</h3><p style="color:var(--muted)">${esc(t('soil.p'))}</p>
        <div class="grid" style="grid-template-columns:1fr 1fr;gap:12px"><label class="f">pH<input name="ph" type="number" step="0.1" min="0" max="14" inputmode="decimal"></label><label class="f">${esc(t('soil.oc'))} (%)<input name="oc" type="number" step="0.01" min="0" max="10" inputmode="decimal"></label>
        <label class="f">${esc(t('soil.n'))} (kg/ha)<input name="n" type="number" step="1" min="0" inputmode="decimal"></label><label class="f">${esc(t('soil.p2'))} (kg/ha)<input name="p" type="number" step="0.1" min="0" inputmode="decimal"></label>
        <label class="f">${esc(t('soil.k'))} (kg/ha)<input name="k" type="number" step="1" min="0" inputmode="decimal"></label><label class="f">EC (dS/m)<input name="ec" type="number" step="0.01" min="0" inputmode="decimal"></label></div>
        <button class="btn" type="submit">${esc(t('soil.go'))}</button><p class="badge-note">${icon('alert')} ${esc(t('soil.units'))}</p></form><div id="sres"><div class="card empty">${icon('flask')}<p>${esc(t('soil.empty'))}</p></div></div></div>`;
      $('#sf').onsubmit = (e) => {
        e.preventDefault(); const f = new FormData(e.target); const v = Object.fromEntries(['ph', 'oc', 'n', 'p', 'k', 'ec'].map((k) => [k, num(f.get(k))])); const rows = [];
        for (const k of ['ph', 'oc', 'n', 'p', 'k', 'ec']) { if (v[k] == null || Number.isNaN(v[k])) continue; const r = RATE[k](v[k]); rows.push({ k, val: v[k], r }); }
        if (!rows.length) { $('#sres').innerHTML = `<div class="card empty">${icon('flask')}<p>${esc(t('soil.none'))}</p></div>`; return; }
        store.set('soil', { ...v, ts: Date.now() });
        $('#sres').innerHTML = `<div class="card"><h3>${esc(t('soil.result'))}</h3><div class="grid" style="gap:12px;margin-top:12px">${rows.map((x) => `<div style="background:var(--cream);border-radius:16px;padding:14px 16px"><div class="row" style="justify-content:space-between"><b>${esc(t('soil.name.' + x.k))}: ${x.val}</b><span class="chip ${['low', 'acidS', 'alkS', 'highSaline', 'saline'].includes(x.r) ? 'warn' : ''}">${esc(t('soil.r.' + x.r))}</span></div><p style="margin-top:6px;color:var(--muted)">${esc(t('soil.m.' + x.k + '.' + x.r))}</p></div>`).join('')}</div>
          <div class="notice" style="margin-top:16px">${icon('shield')}<span>${esc(t('soil.next'))} <a href="https://soilhealth.dac.gov.in" target="_blank" rel="noopener" style="text-decoration:underline">Soil Health Card ↗</a></span></div></div>`;
      };
    },
    async irrigation() {
      $('#pane').innerHTML = `<div class="grid g2"><form class="card grid" style="gap:14px" id="if"><h3>${icon('drop')} ${esc(t('irr.h'))}</h3><label class="f">${esc(t('wx.crop'))}<select name="crop">${cropOpts(cropId)}</select></label>
        <label class="f">${esc(t('irr.phase'))}<select name="phase">${KC_PHASE.map((p) => `<option value="${p}" ${p === 'mid' ? 'selected' : ''}>${esc(t('irr.ph.' + p))}</option>`).join('')}</select></label>
        <label class="f">${esc(t('irr.soil'))}<select name="soil"><option value="sandy">${esc(t('irr.sandy'))}</option><option value="loam" selected>${esc(t('irr.loam'))}</option><option value="clay">${esc(t('irr.clay'))}</option></select></label>
        <label class="f">${esc(t('irr.area'))}<input name="area" type="number" min="0" step="0.1" inputmode="decimal" placeholder="1"></label>
        <button class="btn" type="submit">${esc(t('irr.go'))}</button><p class="badge-note">${icon('map')} ${esc(place.name)} · Open-Meteo</p></form><div id="ires"><div class="card empty">${icon('drop')}<p>${esc(t('irr.empty'))}</p></div></div></div>`;
      $('#if').onsubmit = async (e) => {
        e.preventDefault(); const f = new FormData(e.target); const c = CROP_BY_ID[f.get('crop')]; const kc = kcFor(c, f.get('phase')); const area = num(f.get('area')); const soil = f.get('soil'); const out = $('#ires'); out.innerHTML = `<div class="card empty"><div class="typing" style="justify-content:center"><i></i><i></i><i></i></div></div>`;
        try {
          const w = await getForecast(place.lat, place.lon); const days = w.days.slice(0, 7);
          const rows = days.map((d) => { const etc = d.et0 * kc; const eff = d.rain >= 5 ? d.rain * 0.8 : 0; return { date: d.date, et0: d.et0, etc, rain: d.rain, eff, need: Math.max(0, etc - eff) }; });
          const tot = rows.reduce((a, r) => a + r.need, 0), totEtc = rows.reduce((a, r) => a + r.etc, 0); const lpa = 4047;
          out.innerHTML = `<div class="card"><h3>${esc(L(c.name))} · Kc ${kc.toFixed(2)}</h3><div class="grid g3" style="margin:14px 0"><div style="background:var(--cream);padding:14px;border-radius:16px"><small>${esc(t('irr.etc'))}</small><div class="display" style="font-size:2rem">${(totEtc / 7).toFixed(1)} mm/${esc(t('irr.day'))}</div></div><div style="background:var(--cream);padding:14px;border-radius:16px"><small>${esc(t('irr.net7'))}</small><div class="display" style="font-size:2rem">${tot.toFixed(0)} mm</div></div>${area ? `<div style="background:var(--cream);padding:14px;border-radius:16px"><small>${esc(t('irr.litres'))}</small><div class="display" style="font-size:2rem">${Math.round(tot * lpa * area).toLocaleString('en-IN')} L</div></div>` : ''}</div>
          <div class="tablewrap"><table class="t"><thead><tr><th>${esc(t('irr.date'))}</th><th>ET₀</th><th>ETc</th><th>${esc(t('irr.rain'))}</th><th>${esc(t('irr.need'))}</th></tr></thead><tbody>${rows.map((r) => `<tr><td>${esc(fmtDate(r.date, { weekday: 'short', day: 'numeric', month: 'short' }))}</td><td>${r.et0.toFixed(1)}</td><td>${r.etc.toFixed(1)}</td><td>${r.rain.toFixed(0)}</td><td><b>${r.need.toFixed(1)}</b></td></tr>`).join('')}</tbody></table></div>
          <div class="notice info" style="margin-top:16px">${icon('drop')}<div><b>${esc(t('irr.soilTip.' + soil))}</b><p>${esc(c.id === 'rice' ? t('irr.paddy') : t('irr.general'))}</p></div></div><p class="badge-note" style="margin-top:12px">${esc(t('irr.method'))}</p></div>`;
        } catch { out.innerHTML = `<div class="notice bad">${icon('wifi')}<span>${esc(t('wx.unavailable'))}</span></div>`; }
      };
    },
    fertilizer() {
      const soil = store.get('soil', null);
      $('#pane').innerHTML = `<div class="grid g2"><form class="card grid" style="gap:14px" id="ff"><h3>${icon('sprout')} ${esc(t('fert.h'))}</h3><label class="f">${esc(t('wx.crop'))}<select name="crop">${cropOpts(cropId)}</select></label>
        <label class="f">${esc(t('fert.stage'))}<select name="stage">${[0, 1, 2, 3, 4, 5, 6].map((i) => `<option value="${i}" ${i === 3 ? 'selected' : ''}>${esc(t('stage.' + i))}</option>`).join('')}</select></label>
        <button class="btn" type="submit">${esc(t('fert.go'))}</button><p class="badge-note">${icon('flask')} ${esc(soil ? t('fert.usingSoil') : t('fert.noSoil'))}</p></form><div id="fres"><div class="card empty">${icon('sprout')}<p>${esc(t('fert.empty'))}</p></div></div></div>`;
      $('#ff').onsubmit = (e) => {
        e.preventDefault(); const f = new FormData(e.target); const c = CROP_BY_ID[f.get('crop')]; const i = +f.get('stage'); const txt = c[getLang()] || c.en; const flags = [];
        if (soil) { for (const k of ['n', 'p', 'k', 'oc']) if (soil[k] != null) { const r = RATE[k](soil[k]); if (r === 'low') flags.push(t('fert.low.' + k)); } if (soil.ph != null) { const r = RATE.ph(soil.ph); if (r === 'acidS' || r === 'alkS') flags.push(t('fert.ph.' + r)); } }
        $('#fres').innerHTML = `<div class="card"><h3>${c.emoji} ${esc(L(c.name))} · ${esc(t('stage.' + i))}</h3><p style="margin:12px 0">${esc(txt.nutrients)}</p><div class="notice ok">${icon('sprout')}<span>${esc(t('fert.tip.' + stageCat(i)))}</span></div>
        ${flags.length ? `<h3 style="margin:18px 0 8px">${esc(t('fert.fromSoil'))}</h3><ul style="padding-left:20px;display:grid;gap:8px">${flags.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
        <div class="notice bad" style="margin-top:18px">${icon('shield')}<div><b>${esc(t('fert.noDoseH'))}</b><p>${esc(t('fert.noDose'))}</p><p style="margin-top:8px"><a style="text-decoration:underline" href="https://soilhealth.dac.gov.in" target="_blank" rel="noopener">Soil Health Card ↗</a> · <a style="text-decoration:underline" href="https://angrau.ac.in" target="_blank" rel="noopener">ANGRAU ↗</a> · <a style="text-decoration:underline" href="https://kvk.icar.gov.in" target="_blank" rel="noopener">KVK ↗</a></p></div></div></div>`;
      };
    },
    calendar() {
      const today = new Date().toISOString().slice(0, 10);
      $('#pane').innerHTML = `<div class="grid g2"><form class="card grid" style="gap:14px" id="cf"><h3>${icon('cal')} ${esc(t('cal.h'))}</h3><label class="f">${esc(t('wx.crop'))}<select name="crop">${cropOpts(cropId)}</select></label><label class="f">${esc(t('cal.sowDate'))}<input type="date" name="date" value="${today}"></label><button class="btn" type="submit">${esc(t('cal.go'))}</button><p class="badge-note">${icon('alert')} ${esc(t('crops.daysNote'))}</p></form><div id="cres"><div class="card empty">${icon('cal')}<p>${esc(t('cal.empty'))}</p></div></div></div>`;
      $('#cf').onsubmit = (e) => {
        e.preventDefault(); const f = new FormData(e.target); const c = CROP_BY_ID[f.get('crop')]; const d0 = new Date(f.get('date')); if (isNaN(d0)) return; const prev = [0, ...c.days];
        const add = (n) => new Date(d0.getTime() + n * 864e5); const rows = prev.slice(0, 7).map((s, i) => ({ i, from: add(s), to: add(c.days[i]) }));
        $('#cres').innerHTML = `<div class="card"><h3>${c.emoji} ${esc(L(c.name))}</h3><div class="tablewrap" style="margin-top:12px"><table class="t"><thead><tr><th>${esc(t('cal.stage'))}</th><th>${esc(t('cal.when'))}</th><th>${esc(t('cal.todo'))}</th></tr></thead><tbody>${rows.map((r) => `<tr><td><b>${esc(t('stage.' + r.i))}</b></td><td>${esc(fmtDate(r.from))} – ${esc(fmtDate(r.to))}</td><td style="font-size:.92rem">${esc(t('cal.do.' + stageCat(r.i)))}</td></tr>`).join('')}</tbody></table></div><button class="btn" id="saveTasks" style="margin-top:16px">${icon('bell')} ${esc(t('cal.save'))}</button></div>`;
        $('#saveTasks').onclick = () => { const tasks = store.get('tasks', []); rows.slice(1).forEach((r) => tasks.push({ id: uid(), crop: c.id, due: r.from.toISOString().slice(0, 10), stage: r.i, done: false })); store.set('tasks', tasks); toast(t('cal.saved')); };
      };
    }
  };
  const open = (k) => { $$('#tt button').forEach((b) => b.setAttribute('aria-selected', b.dataset.t === k)); history.replaceState({}, '', '#' + k); panes[k](); };
  $$('#tt button').forEach((b) => b.onclick = () => open(b.dataset.t));
  open(['soil', 'irrigation', 'fertilizer', 'calendar'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'soil');
}
