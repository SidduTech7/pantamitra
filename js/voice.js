// Voice engine: microphone capture (with silence detection) → 16 kHz WAV → server STT,
// and a chunked server-TTS player with pause / resume / stop / replay.
// Browser SpeechRecognition / speechSynthesis are used ONLY as a clearly-labelled fallback when server voice isn't configured.
import { transcribe, speakChunk, status, ApiError } from './api.js';
import { plainForSpeech } from './ui.js';

const BCP = { te: 'te-IN', en: 'en-IN' };

/* ---------------- audio helpers ---------------- */
const SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAESsAACJWAAACABAAZGF0YQAAAAA=';
let unlocked = false;
export function unlockAudio() {
  if (unlocked) return; unlocked = true;
  try { const a = new Audio(SILENT); a.play().catch(() => {}); } catch {}
  try { speechSynthesis.getVoices(); } catch {}
}
function decode(ctx, buf) {
  return new Promise((res, rej) => { const p = ctx.decodeAudioData(buf, res, rej); if (p && p.then) p.then(res, rej); });
}
async function toWav16k(blob) {
  const AC = window.AudioContext || window.webkitAudioContext; const ctx = new AC();
  const ab = await decode(ctx, await blob.arrayBuffer()); ctx.close?.();
  const len = Math.max(1, Math.ceil(ab.duration * 16000));
  const off = new OfflineAudioContext(1, len, 16000); const src = off.createBufferSource(); src.buffer = ab; src.connect(off.destination); src.start();
  const rend = await off.startRendering(); const f = rend.getChannelData(0);
  const pcm = new DataView(new ArrayBuffer(44 + f.length * 2));
  const w = (o, s) => { for (let i = 0; i < s.length; i++) pcm.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); pcm.setUint32(4, 36 + f.length * 2, true); w(8, 'WAVE'); w(12, 'fmt '); pcm.setUint32(16, 16, true); pcm.setUint16(20, 1, true); pcm.setUint16(22, 1, true);
  pcm.setUint32(24, 16000, true); pcm.setUint32(28, 32000, true); pcm.setUint16(32, 2, true); pcm.setUint16(34, 16, true); w(36, 'data'); pcm.setUint32(40, f.length * 2, true);
  for (let i = 0; i < f.length; i++) { const s = Math.max(-1, Math.min(1, f[i])); pcm.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true); }
  const bytes = new Uint8Array(pcm.buffer); let bin = ''; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

/* ---------------- recording with voice-activity detection ---------------- */
export function micSupported() { return !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder); }
export function record({ onLevel, maxMs = 30000, silenceMs = 1500, noSpeechMs = 9000 } = {}) {
  let stopFn; let cancelled = false;
  const promise = (async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 } });
    const AC = window.AudioContext || window.webkitAudioContext; const ctx = new AC();
    const an = ctx.createAnalyser(); an.fftSize = 512; ctx.createMediaStreamSource(stream).connect(an);
    const data = new Uint8Array(an.fftSize);
    const mr = new MediaRecorder(stream); const chunks = [];
    mr.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    let heard = false, lastVoice = performance.now(); const t0 = performance.now(); let base = 0, n = 0, raf;
    const done = new Promise((res) => { mr.onstop = res; });
    stopFn = () => { if (mr.state !== 'inactive') mr.stop(); };
    mr.start(250);
    const tick = () => {
      an.getByteTimeDomainData(data); let sum = 0; for (let i = 0; i < data.length; i++) { const v = (data[i] - 128) / 128; sum += v * v; }
      const rms = Math.sqrt(sum / data.length); onLevel && onLevel(Math.min(1, rms * 5));
      if (n < 12) { base = Math.max(base, rms); n++; } // calibrate to room noise
      const thr = Math.max(0.03, base * 2.2); const now = performance.now();
      if (rms > thr) { heard = true; lastVoice = now; }
      if ((heard && now - lastVoice > silenceMs) || now - t0 > maxMs || (!heard && now - t0 > noSpeechMs)) { stopFn(); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    await done; cancelAnimationFrame(raf); stream.getTracks().forEach((t) => t.stop()); ctx.close?.();
    if (cancelled) return { cancelled: true };
    if (!heard) return { heard: false };
    const blob = new Blob(chunks, { type: mr.mimeType || 'audio/webm' });
    return { heard: true, wav: await toWav16k(blob) };
  })();
  return { promise, stop: () => stopFn && stopFn(), cancel: () => { cancelled = true; stopFn && stopFn(); } };
}

export const browserSTTSupported = () => !!(window.SpeechRecognition || window.webkitSpeechRecognition);
export function browserSTT(lang, onLevel) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; const r = new SR();
  r.lang = BCP[lang] || 'en-IN'; r.interimResults = false; r.maxAlternatives = 1;
  const pulse = setInterval(() => onLevel && onLevel(0.25 + Math.random() * 0.5), 90);
  const promise = new Promise((res, rej) => {
    r.onresult = (e) => res({ text: e.results[0][0].transcript });
    r.onerror = (e) => rej(new ApiError(e.error === 'not-allowed' ? 'mic_denied' : e.error === 'no-speech' ? 'no_speech' : 'stt_failed'));
    r.onend = () => res({ text: '' });
  }).finally(() => clearInterval(pulse));
  r.start();
  return { promise, stop: () => r.stop(), cancel: () => r.abort() };
}
export async function listen({ lang, onLevel }) {
  const st = await status();
  if (st.stt && micSupported()) {
    const rec = record({ onLevel });
    return { stop: rec.stop, cancel: rec.cancel, mode: 'server', promise: rec.promise.then(async (r) => {
      if (r.cancelled) return { text: '', cancelled: true };
      if (!r.heard) return { text: '' };
      const out = await transcribe(r.wav, lang); return { text: (out.text || '').trim(), confidence: out.confidence };
    }) };
  }
  if (browserSTTSupported()) { const b = browserSTT(lang, onLevel); return { ...b, mode: 'browser' }; }
  throw new ApiError('no_stt', 'no speech recognition available');
}

/* ---------------- text-to-speech player ---------------- */
function chunkText(text, max = 380) {
  const sents = text.split(/(?<=[.!?।॥])\s+/); const out = []; let cur = '';
  for (const s of sents) {
    if ((cur + ' ' + s).trim().length > max && cur) { out.push(cur.trim()); cur = s; } else cur = (cur + ' ' + s).trim();
    while (cur.length > max * 1.5) { const cut = cur.lastIndexOf(' ', max); out.push(cur.slice(0, cut > 0 ? cut : max)); cur = cur.slice(cut > 0 ? cut : max); }
  }
  if (cur.trim()) out.push(cur.trim()); return out;
}
class Speaker {
  constructor() { this.audio = new Audio(); this.audio.preload = 'auto'; this.state = 'idle'; this.cache = new Map(); this.token = 0; this.on = () => {}; this.mode = 'server'; this.last = null; }
  _set(s) { this.state = s; try { this.on(s); } catch {} window.dispatchEvent(new CustomEvent('speaker', { detail: s })); }
  async speak(text, lang, { onState } = {}) {
    this.stop(true); if (onState) this.on = onState; const tok = ++this.token; this.last = { text, lang };
    const clean = plainForSpeech(text); if (!clean) return; this._set('loading');
    const st = await status();
    if (!st.tts) return this._browserSpeak(clean, lang, tok);
    this.mode = 'server';
    const chunks = chunkText(clean); const fetchOne = (i) => {
      const key = lang + '|' + chunks[i]; if (!this.cache.has(key)) this.cache.set(key, speakChunk(chunks[i], lang).catch((e) => { this.cache.delete(key); throw e; }));
      return this.cache.get(key);
    };
    try {
      let next = fetchOne(0);
      for (let i = 0; i < chunks.length; i++) {
        const url = await next; if (tok !== this.token) return;
        if (i + 1 < chunks.length) next = fetchOne(i + 1);
        await this._play(url, tok); if (tok !== this.token) return;
      }
      if (tok === this.token) this._set('idle');
    } catch (e) { if (tok === this.token) { this._set('idle'); throw e; } }
  }
  _play(url, tok) {
    return new Promise((res, rej) => {
      const a = this.audio; a.src = url;
      a.onended = () => res(); a.onerror = () => rej(new ApiError('playback', 'playback failed'));
      a.onplaying = () => tok === this.token && this._set('playing');
      a.play().catch((e) => rej(new ApiError(e.name === 'NotAllowedError' ? 'autoplay' : 'playback', e.message)));
    });
  }
  _browserSpeak(text, lang, tok) {
    if (!('speechSynthesis' in window)) { this._set('idle'); throw new ApiError('no_tts', 'no tts'); }
    this.mode = 'browser';
    const voices = speechSynthesis.getVoices(); const want = BCP[lang];
    const v = voices.find((x) => x.lang === want) || voices.find((x) => x.lang.startsWith(lang));
    if (!v) { this._set('idle'); throw new ApiError('no_voice', 'no voice for ' + lang); }
    return new Promise((res) => {
      const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = 0.95;
      u.onstart = () => tok === this.token && this._set('playing'); u.onend = () => { if (tok === this.token) this._set('idle'); res(); }; u.onerror = () => { this._set('idle'); res(); };
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    });
  }
  pause() { if (this.state !== 'playing') return; this.mode === 'browser' ? speechSynthesis.pause() : this.audio.pause(); this._set('paused'); }
  resume() { if (this.state !== 'paused') return; this.mode === 'browser' ? speechSynthesis.resume() : this.audio.play(); this._set('playing'); }
  stop(silent) { this.token++; try { this.audio.pause(); this.audio.removeAttribute('src'); this.audio.load(); } catch {} try { speechSynthesis.cancel(); } catch {} if (!silent || this.state !== 'idle') this._set('idle'); }
  replay() { return this.last ? this.speak(this.last.text, this.last.lang, { onState: this.on }) : Promise.resolve(); }
}
export const speaker = new Speaker();
