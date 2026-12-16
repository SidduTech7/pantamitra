// Full-screen Voice Mode: READY → LISTENING → PROCESSING → THINKING → SPEAKING (+ ERROR with retry / typing fallback)
import { t, getLang, setLang, L } from './i18n.js';
import { icon, esc, $, $$, md } from './ui.js';
import { listen, speaker, unlockAudio } from './voice.js';
import { ask, current, Convs } from './mitra-core.js';
import { status } from './api.js';

let root, state = 'ready', session = null, abort = null, bars = [], started = false;
const SUG = { en: ['Why are my rice leaves turning yellow?', 'How can I control pests in chilli?', 'How much water does my crop need?'], te: ['నా వరి ఆకులు పసుపు రంగులోకి మారుతున్నాయి. ఎందుకు?', 'మిరప పంటలో పురుగులను ఎలా నియంత్రించాలి?', 'నా పంటకు ఎంత నీరు అవసరం?'] };

function build() {
  root = document.createElement('div'); root.className = 'voice'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', t('voice.title'));
  document.body.appendChild(root); render();
}
function render() {
  const lang = getLang();
  root.innerHTML = `
  <div class="vtop"><div class="logo" style="font-size:1.2rem">${icon('mic')} ${esc(t('voice.title'))}</div>
    <div class="row"><div class="lang" role="group" aria-label="${esc(t('nav.language'))}"><button data-l="te" aria-pressed="${lang === 'te'}">తెలుగు</button><button data-l="en" aria-pressed="${lang === 'en'}">English</button></div>
    <button class="iconbtn" id="vClose" aria-label="${esc(t('voice.close'))}">${icon('x')}</button></div></div>
  <div class="vcenter">
    <div class="vstate" id="vState" aria-live="polite"></div>
    <div class="micwrap"><span class="ring"></span><span class="ring"></span><span class="ring"></span>
      <button class="micbtn" id="vMic" aria-label="${esc(t('voice.tapToSpeak'))}">${icon('mic')}</button></div>
    <div class="vwave" id="vWave" aria-hidden="true">${'<i></i>'.repeat(27)}</div>
    <div id="vHint" style="opacity:.8;font-weight:700"></div>
    <div class="vtrans" id="vTrans" hidden aria-live="polite"></div>
    <div id="vSug" class="sugg" style="justify-content:center"></div>
    <div id="vErr" class="notice bad" hidden></div>
    <form id="vType" class="row" style="width:100%;max-width:520px;display:none"><input id="vTypeIn" placeholder="${esc(t('voice.typeHere'))}" aria-label="${esc(t('voice.typeHere'))}" style="flex:1"><button class="btn sm" type="submit">${icon('send')}</button></form>
  </div>
  <div class="vctl">
    <button id="vStop">${icon('stop')} ${esc(t('voice.stop'))}</button>
    <button id="vPause">${icon('pause')} <span>${esc(t('voice.pause'))}</span></button>
    <button id="vReplay">${icon('replay')} ${esc(t('voice.replay'))}</button>
    <button id="vKbd">${icon('send')} ${esc(t('voice.type'))}</button>
  </div>`;
  bars = $$('#vWave i', root);
  $$('.lang button', root).forEach((b) => b.onclick = () => { setLang(b.dataset.l); });
  $('#vClose', root).onclick = close; $('#vMic', root).onclick = onMic;
  $('#vStop', root).onclick = stopAll; $('#vReplay', root).onclick = () => speakNow(lastAnswer);
  $('#vPause', root).onclick = () => { speaker.state === 'paused' ? speaker.resume() : speaker.pause(); };
  $('#vKbd', root).onclick = () => { const f = $('#vType', root); f.style.display = 'flex'; $('#vTypeIn', root).focus(); };
  $('#vType', root).onsubmit = (e) => { e.preventDefault(); const v = $('#vTypeIn', root).value.trim(); if (v) { $('#vTypeIn', root).value = ''; handleQuestion(v); } };
  setState(state, true);
}
let lastAnswer = '', lastQ = '', transcriptHTML = '';
function setState(s, silent) {
  state = s; root.dataset.state = s;
  const map = { ready: 'voice.ready', listening: 'voice.listening', processing: 'voice.processing', thinking: 'voice.thinking', speaking: 'voice.speaking', error: 'voice.error' };
  $('#vState', root).textContent = t(map[s]);
  $('#vHint', root).textContent = s === 'ready' ? t('voice.tapToSpeak') : s === 'listening' ? t('voice.tapToStop') : s === 'speaking' ? t('voice.tapToInterrupt') : '';
  $('#vSug', root).innerHTML = s === 'ready' && !lastQ ? SUG[getLang()].map((q) => `<button>${esc(q)}</button>`).join('') : '';
  $$('#vSug button', root).forEach((b) => b.onclick = () => handleQuestion(b.textContent));
  $('#vStop', root).hidden = !['listening', 'speaking', 'thinking', 'processing'].includes(s);
  $('#vPause', root).hidden = s !== 'speaking'; $('#vReplay', root).hidden = !lastAnswer || s === 'listening' || s === 'thinking' || s === 'processing';
  if (s !== 'listening') level(0);
  if (s !== 'error') $('#vErr', root).hidden = true;
  const tr = $('#vTrans', root); tr.hidden = !transcriptHTML; tr.innerHTML = transcriptHTML;
}
let lvT = 0;
function level(v) {
  const now = performance.now(); if (now - lvT < 40 && v) return; lvT = now;
  bars.forEach((b, i) => { const k = v ? (0.18 + v * (0.4 + 0.6 * Math.abs(Math.sin(now / 160 + i * 0.7)))) : (state === 'speaking' ? 0.2 + 0.7 * Math.abs(Math.sin(now / 200 + i)) : 0.08); b.style.height = Math.max(8, Math.min(70, k * 70)) + 'px'; });
}
let speakAnim;
function startSpeakAnim() { cancelAnimationFrame(speakAnim); const f = () => { if (state !== 'speaking') return; level(0); bars.forEach((b, i) => { const a = speaker.state === 'paused' ? 0.1 : 0.2 + 0.7 * Math.abs(Math.sin(performance.now() / 190 + i * 0.6)); b.style.height = Math.max(8, a * 60) + 'px'; }); speakAnim = requestAnimationFrame(f); }; f(); }

function showError(code) {
  const key = { mic_denied: 'voice.micDenied', no_speech: 'voice.noSpeech', no_stt: 'voice.noStt', rate_limited: 'err.rate', network: 'err.network', no_voice: 'voice.noVoice', no_tts: 'voice.noVoice', autoplay: 'voice.autoplay', ai_not_configured: 'err.aiNotConfigured', stt_not_configured: 'voice.sttNotConfigured', tts_not_configured: 'voice.ttsNotConfigured' }[code] || 'err.generic';
  setState('error'); const e = $('#vErr', root); e.hidden = false;
  e.innerHTML = `${icon('alert')}<div><b>${esc(t(key))}</b><div style="margin-top:10px" class="row"><button class="btn sm" id="vRetry">${esc(t('common.retry'))}</button></div></div>`;
  $('#vRetry', root).onclick = () => { $('#vErr', root).hidden = true; code === 'autoplay' ? speakNow(lastAnswer) : setState('ready'); };
  if (['mic_denied', 'no_stt', 'stt_not_configured'].includes(code)) { $('#vType', root).style.display = 'flex'; }
}
async function onMic() {
  unlockAudio();
  if (state === 'listening') { session && session.stop(); return; }
  if (state === 'thinking' || state === 'processing') return;
  if (state === 'speaking') speaker.stop();
  await startListening();
}
async function startListening() {
  const lang = getLang(); setState('listening');
  try {
    session = await listen({ lang, onLevel: level });
    if (session.mode === 'browser') $('#vHint', root).textContent = t('voice.browserMode');
    const my = session; const res = await session.promise; if (session !== my || state !== 'listening') return;
    if (res.cancelled) return;
    if (!res.text) return showError('no_speech');
    handleQuestion(res.text);
  } catch (e) { showError(e.name === 'NotAllowedError' ? 'mic_denied' : e.code || 'generic'); }
}
async function handleQuestion(text) {
  lastQ = text; transcriptHTML = `<div class="q">${esc(t('voice.heard'))}</div><div>${esc(text)}</div>`; setState('thinking');
  abort = new AbortController(); const conv = current();
  try {
    const full = await ask({ conv, text, voice: true, lang: getLang(), signal: abort.signal, onDelta: (f) => { transcriptHTML = `<div class="q">${esc(t('voice.heard'))}</div><div>${esc(text)}</div><div class="q" style="margin-top:12px">Mitra</div><div>${md(f)}</div>`; const tr = $('#vTrans', root); tr.hidden = false; tr.innerHTML = transcriptHTML; tr.scrollTop = tr.scrollHeight; } });
    lastAnswer = full; window.dispatchEvent(new CustomEvent('convchanged')); await speakNow(full);
  } catch (e) { if (e.name !== 'AbortError') showError(e.code || 'generic'); else setState('ready'); }
}
async function speakNow(text) {
  if (!text) return; setState('speaking'); startSpeakAnim();
  const pb = $('#vPause span', root);
  speaker.on = (s) => { if (pb) pb.textContent = s === 'paused' ? t('voice.resume') : t('voice.pause'); if (s === 'idle' && state === 'speaking') setState('ready'); };
  try { await speaker.speak(text, getLang(), { onState: speaker.on }); if (state === 'speaking') setState('ready'); }
  catch (e) { showError(e.code || 'generic'); }
}
function stopAll() { abort && abort.abort(); session && session.cancel && session.cancel(); speaker.stop(); setState('ready'); }
export async function openVoice({ question } = {}) {
  if (!root) build(); else render();
  root.classList.add('open'); document.body.style.overflow = 'hidden'; $('#vMic', root).focus();
  const st = await status();
  if (!st.stt && !st.tts && !(window.SpeechRecognition || window.webkitSpeechRecognition)) { /* still allow typing */ }
  if (!st.stt || !st.tts) { const e = $('#vHint', root); e.textContent = t('voice.fallbackNotice'); }
  if (question) handleQuestion(question);
}
export function close() { stopAll(); root && root.classList.remove('open'); document.body.style.overflow = ''; window.dispatchEvent(new CustomEvent('convchanged')); }
window.addEventListener('langchange', () => { if (root && root.classList.contains('open')) { stopAll(); lastQ = ''; transcriptHTML = ''; render(); } });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && root && root.classList.contains('open')) close(); });
