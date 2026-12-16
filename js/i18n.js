import en from './locales/en.js';
import te from './locales/te.js';
const dict = { en, te };
let lang = 'en';
try { const saved = localStorage.getItem('pm_lang'); lang = saved || ((navigator.language || '').toLowerCase().startsWith('te') ? 'te' : 'en'); } catch {}
document.documentElement.lang = lang;
export const getLang = () => lang;
export function setLang(l) {
  if (!dict[l] || l === lang) return;
  lang = l;
  try { localStorage.setItem('pm_lang', l); } catch {}
  document.documentElement.lang = l;
  window.dispatchEvent(new CustomEvent('langchange', { detail: l }));
}
export function t(key, vars) {
  let s = dict[lang][key] ?? dict.en[key] ?? key;
  if (vars) for (const k in vars) s = s.replaceAll('{' + k + '}', vars[k]);
  return s;
}
/** pick language from a {en,te} object (falls back to English) */
export const L = (o) => (o == null ? '' : typeof o === 'string' ? o : (o[lang] ?? o.en ?? ''));
export const hasKey = (k) => k in dict.en && k in dict.te;
export const dicts = dict;
