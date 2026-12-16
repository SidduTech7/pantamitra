// Thin client for the Netlify functions. API keys never live in the browser.
const BASE = '/api';
export class ApiError extends Error { constructor(code, msg, status) { super(msg || code); this.code = code; this.status = status; } }

async function j(path, opts = {}) {
  let r;
  try { r = await fetch(BASE + path, { ...opts, headers: { 'content-type': 'application/json', ...(opts.headers || {}) } }); }
  catch (e) { if (e.name === 'AbortError') throw e; throw new ApiError('network', 'network', 0); }
  if (!r.ok) {
    let d = {}; try { d = await r.json(); } catch {}
    throw new ApiError(d.code || (r.status === 429 ? 'rate_limited' : 'server'), d.error || r.statusText, r.status);
  }
  return r;
}

let _status;
export async function status(force = false) {
  if (_status && !force) return _status;
  try { _status = await (await j('/status')).json(); } catch { _status = { ai: false, stt: false, tts: false, market: false, offline: true }; }
  return _status;
}

/** Streams the assistant reply as plain text deltas. */
export async function chatStream(body, onDelta, signal) {
  const r = await j('/chat', { method: 'POST', body: JSON.stringify(body), signal });
  const reader = r.body.getReader(); const dec = new TextDecoder(); let full = '';
  for (;;) {
    const { done, value } = await reader.read(); if (done) break;
    const s = dec.decode(value, { stream: true }); full += s; onDelta(s, full);
  }
  return full;
}
export async function analyzePlant(body, signal) { return (await j('/analyze', { method: 'POST', body: JSON.stringify(body), signal })).json(); }
export async function transcribe(audioB64, lang, signal) { return (await j('/transcribe', { method: 'POST', body: JSON.stringify({ audio: audioB64, lang }), signal })).json(); }
export async function speakChunk(text, lang, signal) {
  const r = await j('/speak', { method: 'POST', body: JSON.stringify({ text, lang }), signal });
  return URL.createObjectURL(await r.blob());
}
export async function marketPrices(params, signal) {
  const q = new URLSearchParams(params).toString();
  return (await j('/market?' + q, { signal })).json();
}
