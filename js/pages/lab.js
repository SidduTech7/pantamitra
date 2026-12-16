import { t, getLang, L } from '../i18n.js';
import { icon, esc, $, $$, toast } from '../ui.js';
import { CROPS, CROP_BY_ID } from '../data/crops.js';
import { footer } from '../footer.js';

export async function render(root) {
  let id = sessionStorage.getItem('pm_lab') || 'rice'; sessionStorage.removeItem('pm_lab'); if (!CROP_BY_ID[id]) id = 'rice';
  let stage = 3, sick = false, lab = null;
  root.innerHTML = `<div class="phead"><div class="wrap"><span class="eyebrow" style="color:var(--lime)">${esc(t('lab.eyebrow'))}</span><h1 style="margin-top:12px">${esc(t('nav.lab'))}</h1><p>${esc(t('lab.page'))}</p></div></div>
  <div class="wrap pbody"><div class="plantpicker" id="picker" role="group" aria-label="${esc(t('lab.pick'))}">${CROPS.map((c) => `<button data-id="${c.id}" aria-pressed="${c.id === id}">${c.emoji} ${esc(L(c.name))}</button>`).join('')}</div>
  <div class="split" style="grid-template-columns:1.5fr 1fr;align-items:start;gap:26px"><div>
    <div class="labwrap" id="stageBox"><div class="loading3d" id="load3d"><div style="text-align:center"><div class="typing" style="justify-content:center"><i></i><i></i><i></i></div>${esc(t('lab.loading'))}</div></div>
      <div class="overlay"></div>
      <div class="labtools"><button id="bReset" aria-label="${esc(t('lab.reset'))}" title="${esc(t('lab.reset'))}">${icon('reset')}</button><button id="bFull" aria-label="${esc(t('lab.full'))}" title="${esc(t('lab.full'))}">${icon('expand')}</button></div>
      <div class="labbar"><div class="stagebar" id="stagebar" style="flex:1 1 100%">${[0, 1, 2, 3, 4, 5, 6].map((i) => `<button data-s="${i}" aria-pressed="${i === stage}">${esc(t('stage.' + i))}</button>`).join('')}</div>
        <label style="display:flex;gap:8px;align-items:center;flex:1;min-width:200px"><span class="sr">${esc(t('lab.growth'))}</span><input type="range" id="slider" min="0" max="6" step="1" value="${stage}" aria-label="${esc(t('lab.growth'))}"></label>
        <div class="seg" id="health"><button data-h="0" aria-pressed="true" style="background:rgba(255,255,255,.12);color:#fff;border-color:transparent">${esc(t('lab.healthy'))}</button><button data-h="1" aria-pressed="false" style="background:rgba(255,255,255,.12);color:#fff;border-color:transparent">${esc(t('lab.affected'))}</button></div></div>
    </div><p class="badge-note" style="margin-top:12px">${icon('alert')} <span>${esc(t('lab.note'))}</span></p></div>
    <div id="info"></div></div></div>${footer()}`;
  const infoEl = $('#info'); let part = null;
  const partTxt = (p, c) => ({ leaf: t('lab.p.leaf'), stem: t('lab.p.stem'), fruit: t('lab.p.fruit', { f: L(c.part.fruit) }), root: t('lab.p.root') }[p]);
  function info() {
    const c = CROP_BY_ID[id]; const x = c[getLang()] || c.en;
    infoEl.innerHTML = `<div class="card"><div class="row" style="gap:14px"><span style="font-size:52px">${c.emoji}</span><div><h2 style="font-size:2rem">${esc(L(c.name))}</h2><i style="color:var(--leaf-d)">${esc(c.sci)}</i></div></div>
      ${part ? `<div class="notice ok" style="margin-top:16px">${icon('leaf')}<div><b>${esc(t('lab.part.' + part))}</b><p>${esc(partTxt(part, c))}</p></div></div>` : `<p class="badge-note" style="margin-top:14px">${icon('spark')} ${esc(t('lab.tapHot'))}</p>`}
      ${sick ? `<div class="notice" style="margin-top:14px">${icon('alert')}<span>${esc(t('lab.sickNote'))}</span></div>` : ''}
      <dl class="kv" style="margin-top:16px"><div><dt>${esc(t('f.climate'))}</dt><dd>${esc(x.climate)}</dd></div><div><dt>${esc(t('f.soil'))}</dt><dd>${esc(x.soil)}</dd></div><div><dt>${esc(t('f.water'))}</dt><dd>${esc(x.water)}</dd></div>
      <div><dt>${esc(t('f.diseases'))}</dt><dd>${c.diseases.map((d) => esc(getLang() === 'te' ? d.te : d.en)).join(' · ')}</dd></div><div><dt>${esc(t('f.pests'))}</dt><dd>${c.pests.map((d) => esc(getLang() === 'te' ? d.te : d.en)).join(' · ')}</dd></div><div><dt>${esc(t('f.harvest'))}</dt><dd>${esc(x.harvest)}</dd></div></dl>
      <div class="row" style="margin-top:16px"><a class="btn sm" href="/crops" data-link>${esc(t('lab.fullProfile'))}</a><a class="btn sm ghost" style="color:var(--forest)" href="/mitra" data-link>${icon('spark')} Mitra</a></div></div>`;
  }
  info();
  $$('#picker button').forEach((b) => b.onclick = () => { id = b.dataset.id; part = null; $$('#picker button').forEach((x) => x.setAttribute('aria-pressed', x === b)); lab && lab.setPlant(id); info(); });
  const setStage = (i) => { stage = i; $('#slider').value = i; $$('#stagebar button').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.s === i)); lab && lab.setStage(i); };
  $$('#stagebar button').forEach((b) => b.onclick = () => setStage(+b.dataset.s)); $('#slider').oninput = (e) => setStage(+e.target.value);
  $$('#health button').forEach((b) => b.onclick = () => { sick = b.dataset.h === '1'; $$('#health button').forEach((x) => { const on = x === b; x.setAttribute('aria-pressed', on); x.style.background = on ? 'var(--lime)' : 'rgba(255,255,255,.12)'; x.style.color = on ? 'var(--deep)' : '#fff'; }); lab && lab.setSick(sick); info(); });
  $$('#health button')[0].style.background = 'var(--lime)'; $$('#health button')[0].style.color = 'var(--deep)';
  $('#bReset').onclick = () => lab && lab.reset(); $('#bFull').onclick = () => lab && lab.fullscreen();
  try {
    const m = await import('../plantlab3d.js');
    lab = await m.mountLab($('#stageBox'), { onSelect: (p) => { part = p; info(); infoEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, onReady: () => { const l = $('#load3d'); if (l) { l.style.opacity = 0; setTimeout(() => l.remove(), 500); } } });
    lab.setPlant(id); lab.setStage(stage);
  } catch (e) { console.error(e); $('#load3d').innerHTML = `<div>${esc(t('lab.fail'))}</div>`; }
  return () => lab && lab.dispose();
}
