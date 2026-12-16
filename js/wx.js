// Real weather via Open-Meteo (no API key). Never fabricates data: failures are surfaced to the UI.
import { CROP_BY_ID } from './data/crops.js';
const GROUP = { rice: 'paddy', cotton: 'field', groundnut: 'field', maize: 'field', wheat: 'field', turmeric: 'field', chilli: 'veg', tomato: 'veg', sugarcane: 'tall', banana: 'tall', mango: 'orchard' };
export const groupOf = (id) => GROUP[id] || 'field';
export async function getForecast(lat, lon, signal) {
  const u = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_gusts_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,et0_fao_evapotranspiration&timezone=auto&forecast_days=7&past_days=3`;
  const r = await fetch(u, { signal }); if (!r.ok) throw new Error('weather ' + r.status); const d = await r.json();
  const D = d.daily; const rows = D.time.map((date, i) => ({ date, code: D.weather_code[i], tmax: D.temperature_2m_max[i], tmin: D.temperature_2m_min[i], rain: D.precipitation_sum[i] ?? 0, prob: D.precipitation_probability_max[i], wind: D.wind_speed_10m_max[i], gust: D.wind_gusts_10m_max[i], et0: D.et0_fao_evapotranspiration[i] }));
  const todayIdx = Math.max(0, rows.findIndex((x) => x.date >= d.current.time.slice(0, 10)));
  return { source: 'Open-Meteo', fetchedAt: Date.now(), obsTime: d.current.time, tz: d.timezone, current: { temp: d.current.temperature_2m, feels: d.current.apparent_temperature, rh: d.current.relative_humidity_2m, rain: d.current.precipitation, code: d.current.weather_code, wind: d.current.wind_speed_10m, gust: d.current.wind_gusts_10m }, past: rows.slice(0, todayIdx), days: rows.slice(todayIdx) };
}
export function codeKey(c) { if (c === 0) return 'clear'; if (c <= 3) return 'cloudy'; if (c <= 48) return 'fog'; if (c <= 57) return 'drizzle'; if (c <= 67) return 'rain'; if (c <= 77) return 'snow'; if (c <= 82) return 'showers'; return 'storm'; }
export const codeIcon = (c) => { const k = codeKey(c); return k === 'clear' ? 'sun' : k === 'cloudy' || k === 'fog' ? 'cloud' : 'rain'; };
/** Weather risk alerts (thresholds: IMD rainfall classes; simple wind/heat/cold rules). */
export function alerts(w) {
  const out = []; const next = w.days.slice(0, 5);
  const heavy = next.find((d) => d.rain >= 64.5); const mod = next.find((d) => d.rain >= 15.6);
  if (heavy) out.push({ sev: 'high', k: 'wx.a.heavyRain', day: heavy.date, v: Math.round(heavy.rain) });
  else if (mod) out.push({ sev: 'med', k: 'wx.a.modRain', day: mod.date, v: Math.round(mod.rain) });
  const gust = next.reduce((a, d) => (d.gust > (a?.gust || 0) ? d : a), null);
  if (gust && gust.gust >= 60) out.push({ sev: 'high', k: 'wx.a.wind', day: gust.date, v: Math.round(gust.gust) });
  else if (gust && gust.gust >= 40) out.push({ sev: 'med', k: 'wx.a.wind', day: gust.date, v: Math.round(gust.gust) });
  const hot = next.reduce((a, d) => (d.tmax > (a?.tmax || -99) ? d : a), null);
  if (hot && hot.tmax >= 40) out.push({ sev: 'high', k: 'wx.a.heat', day: hot.date, v: Math.round(hot.tmax) });
  else if (hot && hot.tmax >= 37) out.push({ sev: 'med', k: 'wx.a.heatMed', day: hot.date, v: Math.round(hot.tmax) });
  const cold = next.reduce((a, d) => (d.tmin < (a?.tmin ?? 99) ? d : a), null);
  if (cold && cold.tmin <= 5) out.push({ sev: 'high', k: 'wx.a.cold', day: cold.date, v: Math.round(cold.tmin) });
  else if (cold && cold.tmin <= 10) out.push({ sev: 'med', k: 'wx.a.cold', day: cold.date, v: Math.round(cold.tmin) });
  if (next.filter((d) => d.rain >= 2).length >= 3) out.push({ sev: 'low', k: 'wx.a.disease' });
  if (next.every((d) => d.rain < 1) && next.some((d) => d.et0 >= 5)) out.push({ sev: 'low', k: 'wx.a.dry' });
  return out;
}
/** Crop-aware lines (keys resolved by the caller) */
export function advice(w, cropId) {
  const g = groupOf(cropId); const next = w.days.slice(0, 3); const out = [];
  if (next.some((d) => d.rain >= 15.6)) out.push({ k: `wx.adv.${g}.rain` });
  if (next.some((d) => d.gust >= 40)) out.push({ k: `wx.adv.${g}.wind` });
  if (next.some((d) => d.tmax >= 37)) out.push({ k: `wx.adv.${g}.heat` });
  const spray = next.slice(0, 2).every((d) => d.wind < 15 && (d.prob ?? 0) < 40);
  out.push({ k: spray ? 'wx.adv.sprayOk' : 'wx.adv.sprayNo' });
  if (next.every((d) => d.rain < 1) && next.some((d) => d.et0 >= 4.5)) out.push({ k: `wx.adv.${g}.dry` });
  return out;
}
export const cropName = (id) => CROP_BY_ID[id]?.name;
