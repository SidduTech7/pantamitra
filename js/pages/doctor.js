import { t, getLang, L } from '../i18n.js';
import { icon, esc, $, $$, toast, store, compressImage, validImage, dosageGuard, uid, fmtDate } from '../ui.js';
import { CROPS, CROP_BY_ID, REFS } from '../data/crops.js';
import { analyzePlant, status } from '../api.js';
import { speaker, unlockAudio } from '../voice.js';
import { getProfile } from '../profile.js';
import { footer } from '../footer.js';

const PARTS = [['leaf', '🍃'], ['stem', '🌿'], ['root', '🌱'], ['fruit', '🍅'], ['flower', '🌼'], ['whole', '🪴'], ['unsure', '❓']];

export async function render(root) {
  const S = { step: 1, crop: getProfile()?.crops?.[0] || '', photos: [], part: '', details: { age: '', symptoms: '', duration: '', irrigation: '', inputs: '', place: getProfile()?.location?.name || '' }, busy: false, report: null };
  root.innerHTML = `<div class="phead"><div class="wrap"><span class="eyebrow" style="color:var(--lime)">${esc(t('doc.eyebrow'))}</span><h1 style="margin-top:12px">${esc(t('nav.doctor'))}</h1><p>${esc(t('doc.page'))}</p></div></div>
  <div class="wrap pbody"><div id="notice"></div><div class="stepper" id="stepper"></div><div id="stage"></div><div id="history" style="margin-top:50px"></div></div>${footer()}`;
  const stage = $('#stage');
  const stepper = () => { $('#stepper').innerHTML = [1, 2, 3, 4].map((n) => `<div class="s ${S.step === n ? 'on' : S.step > n || S.report ? 'done' : ''}"><b>${S.step > n || S.report ? '✓' : n}</b>${esc(t('doc.step' + n))}</div>`).join(''); };
  const nav = (back, next, nextLabel, nextOK = true) => `<div class="row" style="margin-top:28px;justify-content:space-between">${back ? `<button class="btn ghost" id="bBack" style="color:var(--forest)">${esc(t('common.back'))}</button>` : '<span></span>'}<button class="btn" id="bNext" ${nextOK ? '' : 'disabled'}>${esc(nextLabel || t('common.next'))} ${icon('arrow')}</button></div>`;

  function draw() {
    stepper(); if (S.report) return drawReport();
    if (S.step === 1) {
      stage.innerHTML = `<h2 style="font-size:1.8rem;margin-bottom:18px">${esc(t('doc.pickCrop'))}</h2><div class="parts" style="grid-template-columns:repeat(auto-fill,minmax(130px,1fr))">${CROPS.map((c) => `<button data-c="${c.id}" aria-pressed="${S.crop === c.id}"><span>${c.emoji}</span>${esc(L(c.name))}</button>`).join('')}<button data-c="other" aria-pressed="${S.crop === 'other'}"><span>❓</span>${esc(t('doc.otherCrop'))}</button></div>${nav(false, true, t('common.next'), !!S.crop)}`;
      $$('[data-c]', stage).forEach((b) => b.onclick = () => { S.crop = b.dataset.c; draw(); });
    } else if (S.step === 2) {
      stage.innerHTML = `<h2 style="font-size:1.8rem;margin-bottom:6px">${esc(t('doc.uploadH'))}</h2><p style="color:var(--muted);margin-bottom:18px">${esc(t('doc.tips'))}</p>
        <div class="grid g2"><div><label class="drop" id="drop" tabindex="0" role="button"><input type="file" id="fU" accept="image/*" multiple hidden>${icon('image', 'big')}<h3 style="margin-top:10px">${esc(t('doc.upload'))}</h3><p style="color:var(--muted)">${esc(t('doc.dragHint'))}</p></label>
          <div class="row" style="margin-top:14px"><button class="btn" id="bCam">${icon('camera')} ${esc(t('doc.takePhoto'))}</button><input type="file" id="fC" accept="image/*" capture="environment" hidden></div></div>
        <div id="prev" class="grid" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">${S.photos.map((p, i) => `<div class="imgprev" style="max-height:200px"><img src="${p}" alt="${esc(t('doc.photo'))} ${i + 1}" style="max-height:200px"><button class="iconbtn" data-rm="${i}" style="position:absolute;top:6px;right:6px;background:rgba(0,0,0,.65);color:#fff;width:36px;height:36px" aria-label="${esc(t('common.remove'))}">${icon('x')}</button></div>`).join('') || `<div class="empty" style="grid-column:1/-1">${icon('leaf')}<p>${esc(t('doc.noPhoto'))}</p></div>`}</div></div>${nav(true, true, t('common.next'), S.photos.length > 0)}`;
      const add = async (files) => { for (const f of files) { if (S.photos.length >= 3) { toast(t('doc.max3')); break; } const e = validImage(f); if (e) { toast(e); continue; } try { S.photos.push(await compressImage(f, 1280, 0.85)); } catch { toast(t('err.imgType')); } } draw(); };
      $('#fU').onchange = (e) => add([...e.target.files]); $('#fC').onchange = (e) => add([...e.target.files]); $('#bCam').onclick = () => $('#fC').click();
      const drop = $('#drop'); drop.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('#fU').click(); } };
      ['dragover', 'dragenter'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('over'); })); ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, () => drop.classList.remove('over')));
      drop.addEventListener('drop', (e) => { e.preventDefault(); add([...e.dataTransfer.files]); });
      $$('[data-rm]', stage).forEach((b) => b.onclick = () => { S.photos.splice(+b.dataset.rm, 1); draw(); });
    } else if (S.step === 3) {
      stage.innerHTML = `<h2 style="font-size:1.8rem;margin-bottom:18px">${esc(t('doc.partH'))}</h2><div class="parts">${PARTS.map(([k, e]) => `<button data-p="${k}" aria-pressed="${S.part === k}"><span>${e}</span>${esc(t('part.' + k))}</button>`).join('')}</div>${nav(true, true, t('common.next'), !!S.part)}`;
      $$('[data-p]', stage).forEach((b) => b.onclick = () => { S.part = b.dataset.p; draw(); });
    } else {
      const d = S.details;
      stage.innerHTML = `<h2 style="font-size:1.8rem;margin-bottom:6px">${esc(t('doc.detailsH'))}</h2><p style="color:var(--muted);margin-bottom:18px">${esc(t('doc.optional'))}</p>
        <div class="grid g2"><label class="f">${esc(t('doc.place'))}<input id="dPlace" value="${esc(d.place)}" maxlength="80"></label><label class="f">${esc(t('doc.age'))}<input id="dAge" value="${esc(d.age)}" maxlength="40" placeholder="${esc(t('doc.agePh'))}"></label>
        <label class="f">${esc(t('doc.symptoms'))}<textarea id="dSym" maxlength="500">${esc(d.symptoms)}</textarea></label><label class="f">${esc(t('doc.duration'))}<input id="dDur" value="${esc(d.duration)}" maxlength="60" placeholder="${esc(t('doc.durPh'))}"></label>
        <label class="f">${esc(t('doc.irrigation'))}<input id="dIrr" value="${esc(d.irrigation)}" maxlength="120"></label><label class="f">${esc(t('doc.inputs'))}<input id="dInp" value="${esc(d.inputs)}" maxlength="200"></label></div>
        <div class="notice" style="margin-top:20px">${icon('shield')}<span>${esc(t('doc.disclaimer'))}</span></div>
        <div class="row" style="margin-top:24px;justify-content:space-between"><button class="btn ghost" id="bBack" style="color:var(--forest)">${esc(t('common.back'))}</button><button class="btn" id="bGo">${icon('spark')} ${esc(t('doc.analyze'))}</button></div>`;
      const keep = () => { Object.assign(S.details, { place: $('#dPlace').value, age: $('#dAge').value, symptoms: $('#dSym').value, duration: $('#dDur').value, irrigation: $('#dIrr').value, inputs: $('#dInp').value }); };
      $('#bBack').onclick = () => { keep(); S.step = 3; draw(); }; $('#bGo').onclick = () => { keep(); analyze(); }; return;
    }
    const b = $('#bBack'); if (b) b.onclick = () => { S.step--; draw(); }; const n = $('#bNext'); if (n) n.onclick = () => { S.step++; draw(); };
  }

  async function analyze() {
    const st = await status(); S.busy = true; unlockAudio();
    stage.innerHTML = `<div class="grid g2"><div><div class="imgprev scanning"><img src="${S.photos[0]}" alt=""></div></div><div class="card"><h3 id="scanMsg">${esc(t('doc.scan1'))}</h3><div class="meter" style="margin:18px 0"><i id="scanBar" style="width:8%"></i></div><p style="color:var(--muted)">${esc(t('doc.scanNote'))}</p></div></div>`;
    const msgs = ['doc.scan1', 'doc.scan2', 'doc.scan3']; let i = 0; const iv = setInterval(() => { i = Math.min(i + 1, 2); const m = $('#scanMsg'); if (m) m.textContent = t(msgs[i]); const bar = $('#scanBar'); if (bar) bar.style.width = Math.min(90, 20 + i * 30 + Math.random() * 8) + '%'; }, 4500);
    try {
      const cropObj = CROP_BY_ID[S.crop];
      const res = await analyzePlant({ lang: getLang(), crop: cropObj ? cropObj.name.en : 'unknown', cropId: S.crop, part: S.part, details: S.details, images: S.photos, date: new Date().toISOString().slice(0, 10) });
      clearInterval(iv); S.report = res; saveHistory(res); draw(); window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) {
      clearInterval(iv); const key = { ai_not_configured: 'err.aiNotConfigured', rate_limited: 'err.rate', network: 'err.network', image_too_large: 'err.imgSize', bad_image: 'err.imgType' }[e.code] || 'err.generic';
      stage.innerHTML = `<div class="notice bad">${icon('alert')}<div><b>${esc(t(key))}</b><p style="margin-top:6px">${esc(t('doc.noFakeResult'))}</p></div></div><div class="row" style="margin-top:20px"><button class="btn" id="retry">${esc(t('common.retry'))}</button><button class="btn ghost" id="back" style="color:var(--forest)">${esc(t('common.back'))}</button></div>`;
      $('#retry').onclick = analyze; $('#back').onclick = () => { S.step = 4; draw(); };
    } finally { S.busy = false; }
  }

  const G = (s) => dosageGuard(String(s ?? '')).text;
  const list = (a) => (Array.isArray(a) && a.length ? `<ul>${a.map((x) => `<li>${esc(G(x))}</li>`).join('')}</ul>` : `<p style="color:var(--muted)">${esc(t('doc.none'))}</p>`);
  function reportSpeech(r) {
    return [`${r.problem?.name || ''}.`, r.safety_notes?.length ? t('doc.safety') + ': ' + r.safety_notes.join('. ') : '', t('doc.nextSteps') + ': ' + (r.next_steps || []).slice(0, 5).join('. '), t('doc.avoid') + ': ' + (r.avoid || []).slice(0, 4).join('. '), r.need_expert ? t('doc.expertSpeak') : ''].filter(Boolean).join(' ');
  }
  function drawReport() {
    const r = S.report; const sev = Math.max(0, Math.min(4, +r.severity || 0)); const conf = Math.max(0, Math.min(100, Math.round(+r.confidence || 0))); const cat = r.problem?.category || 'unclear';
    const crop = CROP_BY_ID[S.crop];
    stage.innerHTML = `<div class="report"><div class="grid g2" style="align-items:start">
      <div><div class="imgprev rv"><img src="${S.photos[0]}" alt="${esc(t('doc.photo'))}"></div>${S.photos.length > 1 ? `<div class="row" style="margin-top:10px">${S.photos.slice(1).map((p) => `<img src="${p}" alt="" style="height:80px;border-radius:12px">`).join('')}</div>` : ''}</div>
      <div class="card rv" style="animation-delay:.1s"><span class="chip ${cat === 'healthy' ? '' : cat === 'unclear' ? 'info' : 'warn'}">${esc(t('cat.p.' + cat))}</span>
        <h2 style="font-size:2.1rem;margin:12px 0 4px">${esc(G(r.problem?.name || t('doc.unclear')))}</h2>
        ${r.problem?.scientific_name ? `<p style="color:var(--muted)"><i>${esc(r.problem.scientific_name)}</i></p>` : ''}
        <p style="margin-top:8px"><b>${esc(t('doc.cropId'))}:</b> ${esc(G(r.crop?.name || (crop ? crop.name.en : '—')))}${r.crop?.confident === false ? ` <span class="chip info">${esc(t('doc.notSure'))}</span>` : ''}</p>
        <div style="margin-top:18px"><div class="row" style="justify-content:space-between"><b>${esc(t('doc.confidence'))}</b><b>${conf}% · ${esc(t('lvl.' + (r.confidence_label || 'low')))}</b></div><div class="meter" role="meter" aria-valuenow="${conf}" aria-valuemin="0" aria-valuemax="100"><i id="confBar"></i></div></div>
        <div style="margin-top:18px"><div class="row" style="justify-content:space-between"><b>${esc(t('doc.severity'))}</b><b>${icon(sev >= 3 ? 'alert' : 'check')} ${esc(t('sev.' + sev))}</b></div><div class="sev l${sev}" aria-hidden="true"><i></i><i></i><i></i><i></i></div></div>
        <div class="row" style="margin-top:20px"><button class="btn" id="rListen">${icon('vol')} <span>${esc(t('chat.listen'))}</span></button><button class="btn ghost sm" id="rSave" style="color:var(--forest)">${icon('check')} ${esc(t('doc.save'))}</button></div></div></div>
      ${r.request_better_photo || (r.photo_quality && r.photo_quality.ok === false) ? `<div class="notice" style="margin-top:20px">${icon('camera')}<div><b>${esc(t('doc.betterPhoto'))}</b>${list(r.better_photo_tips)}${r.photo_quality?.note ? `<p>${esc(G(r.photo_quality.note))}</p>` : ''}</div></div>` : ''}
      ${r.safety_notes?.length ? `<div class="notice bad" style="margin-top:20px">${icon('alert')}<div><b>${esc(t('doc.safety'))}</b>${list(r.safety_notes)}</div></div>` : ''}
      ${r.need_expert ? `<div class="notice info" style="margin-top:20px">${icon('phone')}<div><b>${esc(t('doc.expert'))}</b><p>${esc(G(r.expert_reason || t('doc.expertDefault')))}</p></div></div>` : ''}
      <div class="grid g3" style="margin-top:26px"><div class="card"><h3>${icon('check')} ${esc(t('doc.confirmed'))}</h3>${list(r.confirmed)}</div><div class="card"><h3>${icon('spark')} ${esc(t('doc.likely'))}</h3>${list(r.likely)}</div><div class="card"><h3>${icon('alert')} ${esc(t('doc.uncertain'))}</h3>${list(r.uncertain)}</div></div>
      <div class="grid g2" style="margin-top:6px"><div><h3>${icon('leaf')} ${esc(t('doc.symptomsSeen'))}</h3>${list(r.visible_symptoms)}<h3>${icon('flask')} ${esc(t('doc.causes'))}</h3>${list(r.possible_causes)}${r.alternatives?.length ? `<h3>${icon('search')} ${esc(t('doc.alts'))}</h3>${list(r.alternatives.map((a) => `${a.name}${a.likelihood ? ' — ' + a.likelihood : ''}`))}` : ''}</div>
        <div><h3>${icon('check')} ${esc(t('doc.nextSteps'))}</h3>${list(r.next_steps)}<h3>${icon('x')} ${esc(t('doc.avoid'))}</h3>${list(r.avoid)}<h3>${icon('shield')} ${esc(t('doc.prevent'))}</h3>${list(r.prevention)}<h3>${icon('cal')} ${esc(t('doc.monitor'))}</h3>${list(r.monitoring)}</div></div>
      <div class="notice info" style="margin-top:26px">${icon('book')}<div><b>${esc(t('doc.sources'))}</b><p>${esc(t('doc.verifNote', { d: fmtDate(new Date(), { day: 'numeric', month: 'short', year: 'numeric' }) }))}</p><p style="margin-top:6px">${REFS.slice(0, 3).map((x) => `<a href="${x.url}" target="_blank" rel="noopener" style="text-decoration:underline;margin-right:12px">${esc(x.name.split('—')[0].trim())} ↗</a>`).join('')}</p></div></div>
      <div class="row" style="margin-top:26px"><button class="btn" id="again">${icon('camera')} ${esc(t('doc.again'))}</button><a class="btn ghost" style="color:var(--forest)" href="/mitra" data-link>${icon('spark')} ${esc(t('doc.askMitra'))}</a></div></div>`;
    requestAnimationFrame(() => { const b = $('#confBar'); if (b) b.style.width = conf + '%'; });
    $('#again').onclick = () => { S.report = null; S.photos = []; S.step = 1; draw(); window.scrollTo({ top: 0 }); };
    $('#rSave').onclick = () => { toast(t('doc.saved')); };
    const lb = $('#rListen'); const text = reportSpeech(r);
    lb.onclick = async () => { if (speaker.state !== 'idle' && speaker.last?.text === text) return speaker.stop(); try { await speaker.speak(text, getLang(), {}); } catch (e) { toast(t(e.code === 'no_voice' || e.code === 'no_tts' ? 'voice.noVoice' : e.code === 'tts_not_configured' ? 'voice.ttsNotConfigured' : 'err.generic')); } };
    const sp = () => { const on = speaker.last?.text === text && speaker.state !== 'idle'; const l = $('#rListen'); if (l) { $('span', l).textContent = on ? t('voice.stop') : t('chat.listen'); } }; window.addEventListener('speaker', sp); cleanupFns.push(() => window.removeEventListener('speaker', sp));
  }
  const cleanupFns = [];
  function saveHistory(r) {
    const h = store.get('diagnoses', []); const thumb = (() => { try { return null; } catch { return null; } })();
    h.unshift({ id: uid(), ts: Date.now(), crop: S.crop, part: S.part, problem: r.problem?.name || '', category: r.problem?.category || '', severity: r.severity ?? 0, confidence: r.confidence ?? 0, lang: getLang(), thumb });
    store.set('diagnoses', h.slice(0, 25)); drawHistory();
  }
  function drawHistory() {
    const h = store.get('diagnoses', []); const el = $('#history'); if (!el) return;
    el.innerHTML = h.length ? `<h2 style="font-size:1.6rem;margin-bottom:14px">${esc(t('doc.history'))}</h2><div class="grid g3">${h.slice(0, 6).map((x) => `<div class="card"><small style="color:var(--muted)">${esc(fmtDate(x.ts))} · ${esc(L(CROP_BY_ID[x.crop]?.name) || '')}</small><h3 style="margin:6px 0">${esc(x.problem || '—')}</h3><span class="chip">${esc(t('sev.' + (x.severity || 0)))}</span> <span class="chip info">${Math.round(x.confidence)}%</span></div>`).join('')}</div>` : '';
  }
  draw(); drawHistory();
  const st = await status(); if (!st.ai && !st.offline) $('#notice').innerHTML = `<div class="notice info" style="margin-bottom:20px">${icon('alert')}<span>${esc(t('err.aiNotConfigured'))}</span></div>`;
  return () => { cleanupFns.forEach((f) => f()); speaker.stop(); };
}
