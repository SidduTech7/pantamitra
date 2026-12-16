import { t, getLang, L } from '../i18n.js';
import { icon, esc, $, $$ } from '../ui.js';
import { CROPS, CATS, REFS, REVIEWED } from '../data/crops.js';
import { footer } from '../footer.js';

const MONTHS = { en: ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'], te: ['జ', 'ఫి', 'మా', 'ఏ', 'మే', 'జూ', 'జు', 'ఆ', 'సె', 'అ', 'న', 'డి'] };
export function calendarRows(list) {
  const lang = getLang();
  return `<div class="calhead"><span></span><div class="m">${MONTHS[lang].map((m) => `<span>${m}</span>`).join('')}</div></div><div class="calbars">${list.map((c) => `<div class="calrow"><b>${c.emoji} ${esc(L(c.name))}</b><div class="m" role="img" aria-label="${esc(L(c.name))}">${Array.from({ length: 12 }, (_, i) => { const m = i + 1; const k = c.cal.sow.includes(m) ? 'sow' : c.cal.har.includes(m) ? 'har' : c.cal.grow.includes(m) ? 'grow' : ''; return `<i class="${k}" title="${k ? t('cal.' + k) : ''}"></i>`; }).join('')}</div></div>`).join('')}</div>
  <div class="row" style="margin-top:12px;font-size:.85rem;font-weight:700"><span><i style="display:inline-block;width:14px;height:14px;border-radius:4px;background:var(--leaf);vertical-align:-2px"></i> ${esc(t('cal.sow'))}</span><span><i style="display:inline-block;width:14px;height:14px;border-radius:4px;background:#bfe0c7;vertical-align:-2px"></i> ${esc(t('cal.grow'))}</span><span><i style="display:inline-block;width:14px;height:14px;border-radius:4px;background:var(--earth);vertical-align:-2px"></i> ${esc(t('cal.har'))}</span></div>`;
}
export async function render(root) {
  let q = '', cat = 'all';
  root.innerHTML = `<div class="phead"><div class="wrap"><span class="eyebrow" style="color:var(--lime)">${esc(t('crops.eyebrow'))}</span><h1 style="margin-top:12px">${esc(t('nav.crops'))}</h1><p>${esc(t('crops.page'))}</p></div></div>
  <div class="wrap pbody"><div class="toolbar"><label class="search"><span class="sr">${esc(t('common.search'))}</span>${icon('search')}<input id="q" type="search" placeholder="${esc(t('crops.search'))}" autocomplete="off"></label>
  <div class="seg" id="cats"><button data-c="all" aria-pressed="true">${esc(t('cat.all'))}</button>${CATS.map((c) => `<button data-c="${c}" aria-pressed="false">${esc(t('cat.' + c))}</button>`).join('')}</div></div>
  <div class="grid g3" id="grid"></div>
  <div class="card" style="margin-top:40px"><h3 style="margin-bottom:14px">${icon('cal')} ${esc(t('crops.calendar'))}</h3>${calendarRows(CROPS)}</div>
  <p class="badge-note" style="margin-top:22px">${icon('shield')} <span>${esc(t('crops.disclaimer', { d: REVIEWED }))}</span></p></div>${footer()}`;
  const grid = $('#grid');
  const draw = () => {
    const ql = q.trim().toLowerCase();
    const list = CROPS.filter((c) => (cat === 'all' || c.cat === cat) && (!ql || (c.name.en + ' ' + c.name.te + ' ' + c.sci).toLowerCase().includes(ql)));
    grid.innerHTML = list.map((c) => `<button class="cropcard" data-id="${c.id}"><div class="art" style="background:linear-gradient(145deg,${c.col[0]},${c.col[1]})"><span class="em">${c.emoji}</span></div><div class="bd"><h3>${esc(L(c.name))}</h3><small>${esc(getLang() === 'te' ? c.name.en : c.name.te)} · <i>${esc(c.sci)}</i></small><div class="meta"><span class="chip">${esc(t('cat.' + c.cat))}</span></div></div></button>`).join('') || `<div class="empty" style="grid-column:1/-1">${icon('search')}<p>${esc(t('crops.none'))}</p></div>`;
    $$('.cropcard', grid).forEach((b) => b.onclick = () => openCrop(b.dataset.id));
    if (window.gsap) gsap.from('.cropcard', { opacity: 0, y: 24, duration: 0.5, stagger: 0.04, ease: 'power2.out', clearProps: 'all' });
  };
  $('#q').oninput = (e) => { q = e.target.value; draw(); };
  $$('#cats button').forEach((b) => b.onclick = () => { cat = b.dataset.c; $$('#cats button').forEach((x) => x.setAttribute('aria-pressed', x === b)); draw(); });
  draw();

  function openCrop(id) {
    const c = CROPS.find((x) => x.id === id); if (!c) return; const txt = c[getLang()] || c.en; let tab = 'overview';
    $('#cropModal')?.remove(); const m = document.createElement('div'); m.id = 'cropModal'; m.className = 'modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', L(c.name));
    const kv = (rows) => `<dl class="kv">${rows.map(([k, v]) => `<div><dt>${esc(t('f.' + k))}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
    const stages = [0, 1, 2, 3, 4, 5, 6]; const prev = [0, ...c.days];
    const panes = {
      overview: () => `<p class="lead" style="margin:18px 0;color:var(--ink)">${esc(txt.overview)}</p>${kv([['climate', txt.climate], ['soil', txt.soil], ['season', txt.season], ['seed', txt.seed]])}`,
      growing: () => `${kv([['water', txt.water], ['nutrients', txt.nutrients], ['harvest', txt.harvest], ['storage', txt.storage]])}<h3 style="margin:24px 0 8px">${esc(t('f.stages'))}</h3><div class="timeline">${stages.map((i) => `<div class="st">${esc(t('stage.' + i))}<small>${esc(t('crops.day'))} ${prev[i]}–${c.days[i]}</small></div>`).join('')}</div><p class="badge-note">${icon('alert')} ${esc(t('crops.daysNote'))}</p>`,
      health: () => `<h3 style="margin:18px 0 10px">${esc(t('f.diseases'))}</h3><div class="grid g2">${c.diseases.map((d) => `<div class="card" style="padding:16px 18px"><b>${esc(getLang() === 'te' ? d.te : d.en)}</b><br><small style="color:var(--muted)">${esc(getLang() === 'te' ? d.en : d.te)}</small><br><i style="color:var(--leaf-d);font-size:.9rem">${esc(d.sci)}</i></div>`).join('')}</div>
        <h3 style="margin:24px 0 10px">${esc(t('f.pests'))}</h3><div class="grid g2">${c.pests.map((d) => `<div class="card" style="padding:16px 18px"><b>${esc(getLang() === 'te' ? d.te : d.en)}</b><br><small style="color:var(--muted)">${esc(getLang() === 'te' ? d.en : d.te)}</small><br><i style="color:var(--leaf-d);font-size:.9rem">${esc(d.sci)}</i></div>`).join('')}</div>
        <div class="notice" style="margin-top:20px">${icon('shield')}<span>${esc(t('crops.noChem'))}</span></div>`,
      calendar: () => `<div style="margin-top:18px">${calendarRows([c])}</div><p class="badge-note" style="margin-top:12px">${icon('alert')} ${esc(t('crops.calNote'))}</p>`,
      refs: () => `<p style="margin:18px 0">${esc(t('crops.refsP', { d: REVIEWED }))}</p><div class="grid g2">${REFS.map((r) => `<a class="card lift" href="${r.url}" target="_blank" rel="noopener">${icon('link')} ${esc(r.name)} ↗</a>`).join('')}</div>`
    };
    m.innerHTML = `<div class="sheet"><button class="iconbtn xbtn" aria-label="${esc(t('common.close'))}">${icon('x')}</button>
      <div class="row" style="gap:18px"><div style="font-size:64px;line-height:1">${c.emoji}</div><div><h2 style="font-size:2.4rem">${esc(L(c.name))} <small style="font-size:1.1rem;color:var(--muted)">${esc(getLang() === 'te' ? c.name.en : c.name.te)}</small></h2><i style="color:var(--leaf-d)">${esc(c.sci)}</i></div></div>
      <div class="row" style="margin-top:14px"><a class="btn sm" href="/mitra" data-link data-ask="${esc(t('crops.askQ', { c: L(c.name) }))}">${icon('spark')} ${esc(t('crops.askMitra'))}</a><a class="btn sm ghost" href="/plant-lab" data-link style="color:var(--forest)" data-lab="${c.id}">${icon('cube')} ${esc(t('crops.view3d'))}</a></div>
      <div class="tabs" role="tablist">${Object.keys(panes).map((k) => `<button role="tab" data-t="${k}" aria-selected="${k === tab}">${esc(t('tab.' + k))}</button>`).join('')}</div><div id="pane"></div></div>`;
    document.body.appendChild(m); document.body.style.overflow = 'hidden'; requestAnimationFrame(() => m.classList.add('open'));
    const paint = () => { $('#pane', m).innerHTML = panes[tab](); if (window.gsap) gsap.from('#pane > *', { opacity: 0, y: 12, duration: 0.35, stagger: 0.04, clearProps: 'all' }); $$('.tabs button', m).forEach((b) => b.setAttribute('aria-selected', b.dataset.t === tab)); };
    $$('.tabs button', m).forEach((b) => b.onclick = () => { tab = b.dataset.t; paint(); });
    const close = () => { m.classList.remove('open'); document.body.style.overflow = ''; setTimeout(() => m.remove(), 300); };
    m.onclick = (e) => { if (e.target === m) close(); }; $('.xbtn', m).onclick = close; const esk = (e) => { if (e.key === 'Escape') { close(); removeEventListener('keydown', esk); } }; addEventListener('keydown', esk);
    $$('[data-ask]', m).forEach((a) => a.addEventListener('click', () => { sessionStorage.setItem('pm_prefill', a.dataset.ask); close(); }));
    $$('[data-lab]', m).forEach((a) => a.addEventListener('click', () => { sessionStorage.setItem('pm_lab', a.dataset.lab); close(); }));
    paint(); modalClose = close;
  }
  let modalClose = () => {};
  const openEv = (e) => openCrop(e.detail); window.addEventListener('open-crop', openEv);
  const pre = new URLSearchParams(location.search).get('c'); if (pre) openCrop(pre);
  return () => { window.removeEventListener('open-crop', openEv); document.body.style.overflow = ''; $('#cropModal')?.remove(); };
}
