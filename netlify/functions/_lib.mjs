// Shared helpers for PantaMitra functions. Secrets are read from environment variables only.
export const env = (k) => (typeof Netlify !== 'undefined' && Netlify.env ? Netlify.env.get(k) : process.env[k]) || '';
export const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers } });
export const err = (status, code, error) => json({ code, error: error || code }, status);

const hits = new Map(); // per warm instance; use an edge/WAF rate limit for hard guarantees
export function limited(req, name, max, windowMs = 60_000) {
  const ip = req.headers.get('x-nf-client-connection-ip') || req.headers.get('x-forwarded-for') || 'anon';
  const key = name + '|' + ip; const now = Date.now(); const arr = (hits.get(key) || []).filter((t) => now - t < windowMs);
  arr.push(now); hits.set(key, arr); if (hits.size > 5000) for (const [k, v] of hits) if (!v.length || now - v[v.length - 1] > windowMs) hits.delete(k);
  return arr.length > max;
}
/** Same-origin only: browsers send Origin on POST; block other websites from spending your API quota. */
export function sameOrigin(req) {
  const o = req.headers.get('origin'); if (!o) return true;
  try { const u = new URL(o); const host = req.headers.get('x-forwarded-host') || req.headers.get('host') || new URL(req.url).host; return u.host === host || u.hostname === 'localhost'; } catch { return false; }
}
export async function readJson(req, maxBytes) {
  const len = +req.headers.get('content-length') || 0; if (len > maxBytes) return { error: err(413, 'too_large') };
  const text = await req.text(); if (text.length > maxBytes) return { error: err(413, 'too_large') };
  try { return { data: JSON.parse(text) }; } catch { return { error: err(400, 'bad_json') }; }
}
export const clip = (s, n) => String(s ?? '').slice(0, n);
const IMG = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/;
export function parseImages(arr, maxCount = 3, maxEach = 2_200_000) {
  if (!Array.isArray(arr)) return { images: [] }; const out = [];
  for (const u of arr.slice(0, maxCount)) { const m = typeof u === 'string' && u.length < maxEach * 1.4 && IMG.exec(u); if (!m) return { error: err(400, 'bad_image') }; out.push({ type: 'image', source: { type: 'base64', media_type: 'image/' + m[1], data: m[2] } }); }
  return { images: out };
}
/** Remove invented-looking dosage strings from model text (defence in depth; the model is also told not to give doses). */
const DOSE = /\b\d+(?:[.,]\d+)?\s?(?:ml|mL|g|gm|gms|kg|l|L|lit|litre|liter|cc)\s?(?:\/|per)\s?(?:l|L|lit|litre|liter|acre|ac|ha|hectare|plant|pump|tank|100\s?l)\b/gi;
export const scrub = (s) => String(s ?? '').replace(DOSE, '[dose removed — confirm with your KVK / label]');
export const MODEL = () => env('ANTHROPIC_MODEL') || 'claude-sonnet-5-5';
export const LANG_NAME = { te: 'Telugu (తెలుగు, Telugu script)', en: 'English' };

export const GEMINI_MODEL = () => env('GEMINI_MODEL') || 'gemini-2.5-flash';
// Gemini (free) is used whenever GEMINI_API_KEY is set, unless AI_PROVIDER=anthropic forces Claude.
export const aiProvider = () => { const f = env('AI_PROVIDER'); if (f === 'anthropic' && env('ANTHROPIC_API_KEY')) return 'anthropic'; if (f === 'gemini' && env('GEMINI_API_KEY')) return 'gemini'; return env('GEMINI_API_KEY') ? 'gemini' : env('ANTHROPIC_API_KEY') ? 'anthropic' : null; };
// Anthropic-style image block -> Gemini inlineData part
export const gemImg = (im) => ({ inlineData: { mimeType: im.source.media_type, data: im.source.data } });

// Try the configured model first, then stable aliases, so a retired model name never breaks the site.
export const GEMINI_MODELS = () => [...new Set([env('GEMINI_MODEL'), 'gemini-flash-latest', 'gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-flash-lite-latest'].filter(Boolean))];
export async function gemFetch(path, key, body, signal) { // path: 'generateContent' | 'streamGenerateContent?alt=sse'
  let last;
  for (const m of GEMINI_MODELS()) {
    last = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:${path}`, { method: 'POST', signal, headers: { 'x-goog-api-key': key, 'content-type': 'application/json' }, body: JSON.stringify(body) });
    if (last.ok || ![404, 400, 503].includes(last.status)) { last.model = m; return last; }
    console.error('gemini model failed', m, last.status, (await last.clone().text()).slice(0, 200));
  }
  return last;
}
