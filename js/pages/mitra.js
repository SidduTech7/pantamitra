import { t, getLang, L } from '../i18n.js';
import { icon, esc, $, $$, md, dosageGuard, toast, compressImage, validImage, fmtDate } from '../ui.js';
import { Convs, current, setCurrent, ask } from '../mitra-core.js';
import { speaker, unlockAudio } from '../voice.js';
import { status } from '../api.js';

const SUG = () => [t('sug.1'), t('sug.2'), t('sug.3'), t('sug.4')];
const detectLang = (s) => ((s.match(/[ఀ-౿]/g) || []).length > s.length * 0.2 ? 'te' : 'en');

export async function render(root) {
  let conv = current(); let pending = []; let busy = false; let abort = null; const imgMem = new Map(); // images kept in memory only
  root.innerHTML = `<div class="chatapp"><aside class="chatside" id="side" aria-label="${esc(t('chat.history'))}">
      <div class="top"><button class="btn" id="newConv" style="width:100%">${icon('plus')} ${esc(t('chat.new'))}</button></div>
      <div class="convlist" id="convList"></div></aside>
    <section class="chatmain"><div class="chathead"><button class="iconbtn sidebtn" id="sideBtn" aria-label="${esc(t('chat.history'))}">${icon('menu')}</button>
      <div class="mitra-avatar">${icon('spark')}</div><div style="flex:1"><h1 style="font:inherit;font-weight:800;font-size:1.05rem;margin:0;line-height:1.3">Mitra AI</h1><div style="font-size:.85rem;color:var(--muted)" id="mStatus">${esc(t('chat.tag'))}</div></div>
      <button class="iconbtn" id="clearBtn" aria-label="${esc(t('chat.clear'))}" title="${esc(t('chat.clear'))}">${icon('trash')}</button></div>
      <div id="notice"></div>
      <div class="msgs" id="msgs" aria-live="polite"></div>
      <div class="composer"><div class="attprev" id="attprev"></div>
        <div class="cbox"><button class="iconbtn" id="btnAttach" aria-label="${esc(t('chat.attach'))}" title="${esc(t('chat.attach'))}">${icon('image')}</button>
          <button class="iconbtn" id="btnCam" aria-label="${esc(t('chat.camera'))}" title="${esc(t('chat.camera'))}">${icon('camera')}</button>
          <textarea id="input" rows="1" placeholder="${esc(t('chat.ph'))}" aria-label="${esc(t('chat.ph'))}" maxlength="2000"></textarea>
          <button class="iconbtn" id="btnMic" aria-label="${esc(t('chat.mic'))}" title="${esc(t('chat.mic'))}">${icon('mic')}</button>
          <button class="btn sm" id="btnSend" aria-label="${esc(t('chat.send'))}" style="padding:0 18px">${icon('send')}</button></div>
        <input type="file" id="fileA" accept="image/*" multiple hidden><input type="file" id="fileC" accept="image/*" capture="environment" hidden>
        <p style="font-size:.78rem;color:var(--muted);margin-top:8px;text-align:center">${esc(t('chat.disclaimer'))}</p></div></section></div>`;

  const msgsEl = $('#msgs'), input = $('#input');
  const scroll = () => { msgsEl.scrollTop = msgsEl.scrollHeight; };

  function renderList() {
    const list = Convs.list().filter((c) => c.msgs.length || c.id === conv.id);
    $('#convList').innerHTML = list.map((c) => `<button data-id="${c.id}" aria-current="${c.id === conv.id}"><span>${esc(c.title || t('chat.untitled'))}</span><small style="color:var(--muted)">${esc(fmtDate(c.ts))}</small></button>`).join('') || `<p class="empty">${esc(t('chat.noHistory'))}</p>`;
    $$('#convList button').forEach((b) => b.onclick = () => { conv = Convs.get(b.dataset.id); setCurrent(conv.id); renderMsgs(); renderList(); $('#side').classList.remove('open'); });
  }
  const msgHTML = (m, i) => {
    if (m.role === 'user') return `<div class="msg user"><div class="bubble">${(imgMem.get(m) || []).map((s) => `<img class="att" src="${s}" alt="">`).join('')}${m.hadImage && !imgMem.get(m) ? `<span class="chip" style="margin-bottom:6px">${icon('image')} ${esc(t('chat.photoSent'))}</span><br>` : ''}${esc(m.content)}</div></div>`;
    const g = dosageGuard(m.content);
    return `<div class="msg ai" data-i="${i}"><div class="mitra-avatar" style="width:36px;height:36px;flex:none">${icon('spark')}</div><div style="min-width:0"><div class="bubble">${md(g.text)}${g.hit ? `<p class="chip warn" style="margin-top:8px">${icon('alert')} ${esc(t('safety.doseNote'))}</p>` : ''}</div>
      <div class="msgtools"><button data-a="listen">${icon('vol')} <span>${esc(t('chat.listen'))}</span></button><button data-a="pause" hidden>${icon('pause')} <span>${esc(t('voice.pause'))}</span></button><button data-a="replay" hidden>${icon('replay')} ${esc(t('voice.replay'))}</button><button data-a="copy">${icon('copy')} ${esc(t('chat.copy'))}</button></div></div></div>`;
  };
  function renderMsgs() {
    if (!conv.msgs.length) {
      msgsEl.innerHTML = `<div class="welcome"><div class="mitra-avatar">${icon('spark')}</div><h2 style="font-size:2.2rem">${esc(t('chat.hello'))}</h2><p class="lead" style="margin:10px auto">${esc(t('chat.helloP'))}</p>
        <div class="row" style="justify-content:center;margin:18px 0"><button class="btn" id="welMic">${icon('mic')} ${esc(t('hero.cta1'))}</button><button class="btn ghost" id="welCam" style="color:var(--forest)">${icon('camera')} ${esc(t('hero.cta3'))}</button></div>
        <div class="sugg" style="justify-content:center">${SUG().map((s) => `<button>${esc(s)}</button>`).join('')}</div></div>`;
      $$('.sugg button', msgsEl).forEach((b) => b.onclick = () => send(b.textContent));
      $('#welMic').onclick = openVoice; $('#welCam').onclick = () => $('#fileC').click();
    } else { msgsEl.innerHTML = conv.msgs.map(msgHTML).join(''); bindTools(); }
    scroll();
  }
  const openVoice = () => { unlockAudio(); window.dispatchEvent(new CustomEvent('open-voice')); };
  const idx = (el) => +el.closest('.msg').dataset.i;
  function bindTools() {
    $$('.msg.ai .msgtools button', msgsEl).forEach((b) => b.onclick = async () => {
      const m = conv.msgs[idx(b)]; const a = b.dataset.a; unlockAudio();
      if (a === 'copy') { try { await navigator.clipboard.writeText(m.content); toast(t('chat.copied')); } catch { toast(t('err.generic')); } }
      else if (a === 'listen') { if (speaker.last?.text === m.content && speaker.state !== 'idle') speaker.stop(); else speak(m); }
      else if (a === 'pause') speaker.state === 'paused' ? speaker.resume() : speaker.pause();
      else if (a === 'replay') speak(m);
    });
    paintSpeaker();
  }
  async function speak(m) { try { await speaker.speak(m.content, detectLang(m.content), {}); } catch (e) { toast(t(e.code === 'no_voice' || e.code === 'no_tts' ? 'voice.noVoice' : e.code === 'tts_not_configured' ? 'voice.ttsNotConfigured' : e.code === 'autoplay' ? 'voice.autoplay' : 'err.generic')); } }
  function paintSpeaker() {
    $$('.msg.ai', msgsEl).forEach((el) => {
      const m = conv.msgs[+el.dataset.i]; if (!m) return; const mine = speaker.last?.text === m.content; const st = mine ? speaker.state : 'idle';
      const [l, p, r] = $$('.msgtools button', el); const lbl = $('span', l);
      lbl.textContent = st === 'idle' ? t('chat.listen') : st === 'loading' ? t('chat.loading') : t('voice.stop'); l.classList.toggle('on', st !== 'idle');
      l.querySelector('svg').outerHTML = icon(st === 'idle' ? 'vol' : 'stop');
      p.hidden = !(st === 'playing' || st === 'paused'); $('span', p).textContent = st === 'paused' ? t('voice.resume') : t('voice.pause'); r.hidden = !(mine && speaker.last);
    });
  }
  const onSp = () => paintSpeaker(); window.addEventListener('speaker', onSp);
  const onConv = () => { conv = current(); renderMsgs(); renderList(); }; window.addEventListener('convchanged', onConv);

  function renderPending() {
    $('#attprev').innerHTML = pending.map((p, i) => `<div class="p"><img src="${p}" alt="${esc(t('chat.photoSent'))}"><button data-i="${i}" aria-label="${esc(t('common.remove'))}">${icon('x')}</button></div>`).join('');
    $$('#attprev button').forEach((b) => b.onclick = () => { pending.splice(+b.dataset.i, 1); renderPending(); });
  }
  async function addFiles(files) {
    for (const f of files) { if (pending.length >= 3) { toast(t('chat.max3')); break; } const e = validImage(f); if (e) { toast(e); continue; } try { pending.push(await compressImage(f)); } catch { toast(t('err.imgType')); } }
    renderPending();
  }
  $('#btnAttach').onclick = () => $('#fileA').click(); $('#btnCam').onclick = () => $('#fileC').click();
  $('#fileA').onchange = (e) => { addFiles([...e.target.files]); e.target.value = ''; }; $('#fileC').onchange = (e) => { addFiles([...e.target.files]); e.target.value = ''; };
  $('#btnMic').onclick = openVoice;
  input.oninput = () => { input.style.height = 'auto'; input.style.height = Math.min(150, input.scrollHeight) + 'px'; };
  input.onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(); } };
  $('#btnSend').onclick = () => (busy ? stop() : send());
  $('#newConv').onclick = () => { conv = Convs.create(); setCurrent(conv.id); renderMsgs(); renderList(); $('#side').classList.remove('open'); input.focus(); };
  $('#sideBtn').onclick = () => $('#side').classList.toggle('open');
  $('#clearBtn').onclick = () => { if (!conv.msgs.length) return; if (confirm(t('chat.clearConfirm'))) { Convs.clear(conv.id); renderMsgs(); renderList(); } };

  function stop() { abort && abort.abort(); }
  function setBusy(v) { busy = v; const b = $('#btnSend'); b.innerHTML = icon(v ? 'stop' : 'send'); b.setAttribute('aria-label', t(v ? 'chat.stop' : 'chat.send')); $('#mStatus').textContent = v ? t('chat.thinking') : t('chat.tag'); }
  async function send(textArg) {
    if (busy) return; const text = (textArg ?? input.value).trim(); if (!text && !pending.length) return;
    const q = text || t('chat.analysePhoto'); const imgs = pending.slice(); pending = []; renderPending(); input.value = ''; input.style.height = 'auto';
    $('#notice').innerHTML = ''; unlockAudio(); setBusy(true); abort = new AbortController();
    if (!conv.msgs.length) msgsEl.innerHTML = '';
    const before = conv.msgs.length;
    const holder = document.createElement('div'); holder.className = 'msg ai'; holder.innerHTML = `<div class="mitra-avatar" style="width:36px;height:36px;flex:none">${icon('spark')}</div><div class="bubble"><div class="typing"><i></i><i></i><i></i></div></div>`;
    const userHolder = document.createElement('div'); userHolder.className = 'msg user'; userHolder.innerHTML = `<div class="bubble">${imgs.map((s) => `<img class="att" src="${s}" alt="">`).join('')}${esc(q)}</div>`;
    msgsEl.append(userHolder, holder); scroll();
    try {
      const full = await ask({ conv, text: q, images: imgs, lang: getLang(), signal: abort.signal, onDelta: (f) => { const b = $('.bubble', holder); b.innerHTML = md(f); scroll(); } });
      const um = conv.msgs[conv.msgs.length - 2]; if (imgs.length) imgMem.set(um, imgs);
    } catch (e) {
      holder.remove(); if (e.name === 'AbortError') { /* keep partial */ } else {
        const code = e.code || 'generic'; const key = { ai_not_configured: 'err.aiNotConfigured', rate_limited: 'err.rate', network: 'err.network', image_too_large: 'err.imgSize' }[code] || 'err.generic';
        $('#notice').innerHTML = `<div class="notice bad" style="margin:12px 18px">${icon('alert')}<div><b>${esc(t(key))}</b><div class="row" style="margin-top:8px"><button class="btn sm" id="retry">${esc(t('common.retry'))}</button></div></div></div>`;
        conv.msgs.pop(); Convs.save(); $('#retry').onclick = () => { $('#notice').innerHTML = ''; userHolder.remove(); input.value = q; pending = imgs; renderPending(); send(); };
      }
    } finally { setBusy(false); abort = null; renderMsgs(); renderList(); }
  }
  const pre = sessionStorage.getItem('pm_prefill'); if (pre) { sessionStorage.removeItem('pm_prefill'); input.value = pre; }
  renderList(); renderMsgs();
  const st = await status(); if (!st.ai && !st.offline) $('#notice').innerHTML = `<div class="notice info" style="margin:12px 18px">${icon('alert')}<span>${esc(t('err.aiNotConfigured'))}</span></div>`;
  if (!navigator.onLine) $('#notice').innerHTML = `<div class="notice" style="margin:12px 18px">${icon('wifi')}<span>${esc(t('pwa.needsNet'))}</span></div>`;
  return () => { window.removeEventListener('speaker', onSp); window.removeEventListener('convchanged', onConv); abort && abort.abort(); };
}
