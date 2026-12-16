import { t, getLang, L } from '../i18n.js';
import { icon, esc, $, $$, toast, store, fmtDate } from '../ui.js';
import { CROPS, CROP_BY_ID } from '../data/crops.js';
import { getForecast, codeKey, codeIcon, alerts, advice } from '../wx.js';
import { DEFAULT_PLACE, searchPlaces, myLocation } from '../geo.js';
import { getProfile } from '../profile.js';
import { footer } from '../footer.js';

export async function render(root) {
  let place = store.get('wxPlace', null) || getProfile()?.location || DEFAULT_PLACE; let cropId = getProfile()?.crops?.[0] || 'rice'; let w = null; let ctl;
  root.innerHTML = `<div class="phead"><div class="wrap"><span class="eyebrow" style="color:var(--lime)">${esc(t('wx.eyebrow'))}</span><h1 style="margin-top:12px">${esc(t('nav.weather'))}</h1><p>${esc(t('wx.page'))}</p></div></div>
  <div class="wrap pbody"><div class="toolbar"><div class="search"><span class="sr">${esc(t('wx.search'))}</span>${icon('map')}<input id="loc" placeholder="${esc(t('wx.search'))}" autocomplete="off"><div class="menu" id="locRes" style="left:0;right:0;top:100%"></div></div>
    <button class="btn sm ghost" id="gps" style="color:var(--forest)">${icon('map')} ${esc(t('profile.useGps'))}</button>
    <label class="f" style="display:flex;flex-direction:row;align-items:center;gap:8px">${esc(t('wx.crop'))}<select id="crop" style="width:auto">${CROPS.map((c) => `<option value="${c.id}" ${c.id === cropId ? 'selected' : ''}>${c.emoji} ${esc(L(c.name))}</option>`).join('')}</select></label></div>
    <div id="out"><div class="empty"><div class="typing" style="justify-content:center"><i></i><i></i><i></i></div></div></div></div>${footer()}`;
  async function load() {
    ctl && ctl.abort(); ctl = new AbortController(); const out = $('#out'); $('#loc').value = place.name + (place.admin ? ', ' + place.admin : '');
    try { w = await getForecast(place.lat, place.lon, ctl.signal); store.set('wxLast', { place, w }); paint(); }
    catch (e) { if (e.name === 'AbortError') return; const last = store.get('wxLast', null); out.innerHTML = `<div class="notice bad">${icon('wifi')}<div><b>${esc(t('wx.unavailable'))}</b>${last ? `<p>${esc(t('wx.cachedAt', { t: new Date(last.w.fetchedAt).toLocaleString(getLang() === 'te' ? 'te-IN' : 'en-IN') }))}</p>` : ''}<button class="btn sm" id="rt" style="margin-top:8px">${esc(t('common.retry'))}</button></div></div>`; $('#rt').onclick = load; }
  }
  function paint() {
    const c = w.current; const al = alerts(w); const adv = advice(w, cropId); const crop = CROP_BY_ID[cropId]; const maxRain = Math.max(10, ...w.days.map((d) => d.rain));
    const past = w.past.reduce((a, d) => a + (d.rain || 0), 0); const wk = w.days.reduce((a, d) => a + (d.rain || 0), 0);
    $('#out').innerHTML = `<div class="wxhero"><div><div class="row" style="gap:8px">${icon('map')} <b>${esc(place.name)}${place.admin ? ', ' + esc(place.admin) : ''}</b></div>
      <div class="wxtemp">${Math.round(c.temp)}°C</div><div style="font-size:1.3rem;font-weight:800">${icon(codeIcon(c.code))} ${esc(t('wx.c.' + codeKey(c.code)))}</div><p style="opacity:.85;margin-top:6px">${esc(t('wx.feels'))} ${Math.round(c.feels)}°C</p>
      <p style="opacity:.8;margin-top:16px;font-size:.88rem">${esc(t('wx.source'))}: <a href="https://open-meteo.com" target="_blank" rel="noopener" style="text-decoration:underline">Open-Meteo</a> · ${esc(t('wx.obs'))} ${esc(c.time || w.obsTime.replace('T', ' '))} · ${esc(t('wx.updated'))} ${new Date(w.fetchedAt).toLocaleTimeString(getLang() === 'te' ? 'te-IN' : 'en-IN', { hour: '2-digit', minute: '2-digit' })}</p></div>
      <div class="wxgrid"><div><small>${icon('drop')} ${esc(t('wx.humidity'))}</small><b>${c.rh}%</b></div><div><small>${icon('wind')} ${esc(t('wx.wind'))}</small><b>${Math.round(c.wind)} km/h</b></div><div><small>${icon('rain')} ${esc(t('wx.rainNow'))}</small><b>${c.rain} mm</b></div><div><small>${icon('wind')} ${esc(t('wx.gust'))}</small><b>${Math.round(c.gust)} km/h</b></div>
      <div><small>${icon('rain')} ${esc(t('wx.past3'))}</small><b>${Math.round(past)} mm</b></div><div><small>${icon('rain')} ${esc(t('wx.next7'))}</small><b>${Math.round(wk)} mm</b></div></div></div>
    <h2 style="font-size:1.6rem;margin:34px 0 14px">${icon('alert')} ${esc(t('wx.alerts'))}</h2><div class="grid" style="gap:12px">${al.length ? al.map((a) => `<div class="alert ${a.sev === 'high' ? 'sevHigh' : a.sev === 'med' ? 'sevMed' : 'sevLow'}">${icon(a.sev === 'high' ? 'alert' : 'cloud')}<div><b>${esc(t('sevlabel.' + a.sev))}${a.day ? ' · ' + esc(fmtDate(a.day, { weekday: 'long', day: 'numeric', month: 'short' })) : ''}</b>${esc(t(a.k, { v: a.v }))}</div></div>`).join('') : `<div class="alert sevOk">${icon('check')}<div><b>${esc(t('wx.noAlerts'))}</b></div></div>`}</div>
    <h2 style="font-size:1.6rem;margin:34px 0 14px">${icon('sprout')} ${esc(t('wx.advice'))} — ${crop.emoji} ${esc(L(crop.name))}</h2><div class="card"><ul style="padding-left:20px;display:grid;gap:10px">${adv.map((a) => `<li>${esc(t(a.k))}</li>`).join('')}</ul><p class="badge-note" style="margin-top:14px">${icon('shield')} ${esc(t('wx.adviceNote'))}</p></div>
    <h2 style="font-size:1.6rem;margin:34px 0 14px">${esc(t('wx.forecast'))}</h2><div class="fc">${w.days.map((d) => `<div class="d"><small>${esc(fmtDate(d.date, { weekday: 'short', day: 'numeric' }))}</small><div style="margin:6px 0">${icon(codeIcon(d.code))}</div><b>${Math.round(d.tmax)}° <span style="font-weight:600;color:var(--muted)">${Math.round(d.tmin)}°</span></b><div style="font-size:.82rem;margin-top:4px">${d.rain.toFixed(0)} mm · ${d.prob ?? '–'}%</div><div class="rain"><i style="width:${Math.min(100, (d.rain / maxRain) * 100)}%"></i></div><small style="color:var(--muted)">${icon('wind')} ${Math.round(d.wind)}</small></div>`).join('')}</div>
    <h2 style="font-size:1.6rem;margin:34px 0 14px">${esc(t('wx.rainChart'))}</h2><div class="card"><div class="bars">${w.days.map((d, i) => `<div><span>${d.rain.toFixed(0)}</span><i style="height:${Math.max(3, (d.rain / maxRain) * 100)}%;animation-delay:${i * 60}ms"></i><small style="color:var(--muted)">${esc(fmtDate(d.date, { weekday: 'short' }))}</small></div>`).join('')}</div><p class="badge-note" style="margin-top:12px">${esc(t('wx.rainNote'))}</p></div>`;
  }
  $('#crop').onchange = (e) => { cropId = e.target.value; w && paint(); };
  $('#gps').onclick = async () => { try { place = await myLocation(); store.set('wxPlace', place); load(); } catch { toast(t('err.gps')); } };
  let tm; const locIn = $('#loc'), res = $('#locRes');
  locIn.onfocus = () => locIn.select();
  locIn.oninput = (e) => { clearTimeout(tm); tm = setTimeout(async () => { try { const r = await searchPlaces(e.target.value); res.innerHTML = r.map((x, i) => `<button data-i="${i}">${icon('map')} ${esc(x.name)}${x.admin ? ', ' + esc(x.admin) : ''}</button>`).join(''); res.classList.toggle('open', r.length > 0); $$('button', res).forEach((b) => b.onclick = () => { place = r[+b.dataset.i]; store.set('wxPlace', place); res.classList.remove('open'); load(); }); } catch {} }, 350); };
  document.addEventListener('click', (e) => { if (!e.target.closest('.search')) res.classList.remove('open'); });
  load();
  return () => ctl && ctl.abort();
}
