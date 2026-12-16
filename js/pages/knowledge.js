import { t, getLang, L } from '../i18n.js';
import { icon, esc, $, $$ } from '../ui.js';
import { GUIDES, FAQ, VERIFY, KB_REVIEWED } from '../data/knowledge.js';
import { CROPS, REFS } from '../data/crops.js';
import { footer } from '../footer.js';

export async function render(root) {
  let q = '', cat = 'all'; const cats = ['all', ...new Set(GUIDES.map((g) => g.cat))];
  root.innerHTML = `<div class="phead"><div class="wrap"><span class="eyebrow" style="color:var(--lime)">${esc(t('kc.eyebrow'))}</span><h1 style="margin-top:12px">${esc(t('nav.knowledge'))}</h1><p>${esc(t('kc.page'))}</p></div></div>
  <div class="wrap pbody"><div class="notice info" style="margin-bottom:24px">${icon('shield')}<span>${esc(t('kc.honest', { d: KB_REVIEWED }))}</span></div>
  <div class="toolbar"><label class="search"><span class="sr">${esc(t('common.search'))}</span>${icon('search')}<input id="q" type="search" placeholder="${esc(t('kc.search'))}"></label><div class="seg" id="cats">${cats.map((c) => `<button data-c="${c}" aria-pressed="${c === 'all'}">${esc(t('kc.cat.' + c))}</button>`).join('')}</div></div>
  <div id="guides" class="grid g2"></div>
  <h2 style="font-size:2rem;margin:50px 0 18px">${esc(t('kc.diseaseGuides'))}</h2><div class="grid g3" id="dis"></div>
  <h2 style="font-size:2rem;margin:50px 0 18px">${esc(t('kc.faq'))}</h2><div class="grid" style="gap:10px">${FAQ.map((f) => `<details class="card" style="padding:18px 22px"><summary style="font-weight:800;cursor:pointer">${esc(L(f.q))}</summary><p style="margin-top:10px;color:var(--muted)">${esc(L(f.a))}</p></details>`).join('')}</div>
  <h2 style="font-size:2rem;margin:50px 0 18px">${esc(t('kc.sources'))}</h2><div class="grid g4">${REFS.map((r) => `<a class="card lift" href="${r.url}" target="_blank" rel="noopener">${icon('link')} <b>${esc(r.name)}</b> ↗</a>`).join('')}</div></div>${footer()}`;
  const draw = () => {
    const ql = q.trim().toLowerCase(); const lang = getLang();
    const list = GUIDES.filter((g) => (cat === 'all' || g.cat === cat) && (!ql || (L(g.title) + ' ' + g.body[lang].join(' ')).toLowerCase().includes(ql)));
    $('#guides').innerHTML = list.map((g) => `<article class="card" id="${g.id}">${icon(g.ic, 'big')}<h3 style="margin:12px 0">${esc(L(g.title))}</h3><div style="display:grid;gap:10px;color:var(--ink)">${g.body[lang].map((p) => `<p>${esc(p)}</p>`).join('')}</div><div class="row" style="margin-top:16px;font-size:.84rem;color:var(--muted)"><span class="chip info">${esc(t('kc.reviewed'))}: ${esc(KB_REVIEWED)}</span><span>${esc(t('kc.verifyAt'))}:</span>${g.verify.map((v) => `<a href="${VERIFY[v].url}" target="_blank" rel="noopener" style="text-decoration:underline">${esc(VERIFY[v].name)} ↗</a>`).join('')}</div></article>`).join('') || `<div class="empty" style="grid-column:1/-1">${icon('search')}<p>${esc(t('crops.none'))}</p></div>`;
    const hash = location.hash.slice(1); if (hash && $('#' + CSS.escape(hash))) $('#' + CSS.escape(hash)).scrollIntoView({ block: 'center' });
  };
  $('#q').oninput = (e) => { q = e.target.value; draw(); }; $$('#cats button').forEach((b) => b.onclick = () => { cat = b.dataset.c; $$('#cats button').forEach((x) => x.setAttribute('aria-pressed', x === b)); draw(); });
  $('#dis').innerHTML = CROPS.map((c) => `<div class="card"><b style="font-size:1.1rem">${c.emoji} ${esc(L(c.name))}</b><ul style="margin-top:8px;padding-left:18px;font-size:.92rem">${c.diseases.map((d) => `<li>${esc(getLang() === 'te' ? d.te : d.en)} <i style="color:var(--muted)">(${esc(d.sci)})</i></li>`).join('')}</ul></div>`).join('');
  draw();
}
