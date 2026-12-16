import { getLang } from './i18n.js';
export const DEFAULT_PLACE = { name: 'Guntur', lat: 16.3067, lon: 80.4365, admin: 'Andhra Pradesh' };
export async function searchPlaces(q) {
  if (!q || q.trim().length < 2) return [];
  const lang = getLang();
  const u = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q.trim())}&count=8&language=${lang}&format=json&countryCode=IN`;
  const r = await fetch(u); if (!r.ok) throw new Error('geo');
  const d = await r.json();
  return (d.results || []).map((x) => ({ name: x.name, admin: [x.admin2, x.admin1].filter(Boolean).join(', '), lat: x.latitude, lon: x.longitude }));
}
export function myLocation() {
  return new Promise((res, rej) => {
    if (!navigator.geolocation) return rej(new Error('unsupported'));
    navigator.geolocation.getCurrentPosition((p) => res({ name: 'My location', admin: '', lat: +p.coords.latitude.toFixed(4), lon: +p.coords.longitude.toFixed(4) }), (e) => rej(e), { enableHighAccuracy: false, timeout: 12000, maximumAge: 600000 });
  });
}
