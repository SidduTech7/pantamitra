import { t, getLang, L } from '../i18n.js';
import { icon, esc, $, $$, reduced, store, fmtDate } from '../ui.js';
import { CROPS } from '../data/crops.js';
import { GUIDES } from '../data/knowledge.js';
import { footer } from '../footer.js';
import { getForecast, codeKey, codeIcon, alerts, advice } from '../wx.js';
import { DEFAULT_PLACE } from '../geo.js';
import { getProfile } from '../profile.js';

export async function render(root, { navigate }) {
  const lang = getLang();
  const words = (s) => s.split(' ').map((w) => `<span class="w"><span>${esc(w)}</span></span>`).join(' ');
  const crops = CROPS.slice(0, 6);
  root.innerHTML = `
  <section class="hero" id="top">
    <canvas id="heroGL" aria-hidden="true"></canvas><div class="shade"></div>
    <div class="inner wrap">
      <span class="eyebrow" style="color:var(--lime)" data-h>${esc(t('hero.eyebrow'))}</span>
      <h1 class="display" style="margin-top:14px" aria-label="${esc(t('hero.h1'))}">${words(t('hero.h1'))}</h1>
      <p class="lead" data-h>${esc(t('hero.sub'))}</p>
      <div class="cta" data-h>
        <button class="btn lime" id="ctaTalk">${icon('mic')} ${esc(t('hero.cta1'))}</button>
        <a class="btn ghost" href="#meet" id="ctaExplore" style="color:#fff">${esc(t('hero.cta2'))} ${icon('arrow')}</a>
        <a class="btn ghost" href="/plant-doctor" data-link style="color:#fff">${icon('camera')} ${esc(t('hero.cta3'))}</a>
      </div>
      <div class="stats" data-h><div><b data-count="${CROPS.length}">0</b><small>${esc(t('hero.s1'))}</small></div><div><b data-count="2">0</b><small>${esc(t('hero.s2'))}</small></div><div><b>${icon('mic')}</b><small>${esc(t('hero.s3'))}</small></div></div>
    </div>
    <div class="scrollhint"><span>${esc(t('hero.scroll'))}</span><i></i></div>
  </section>

  <div class="marqwrap"><div class="marq" aria-hidden="true"><div>${[...CROPS, ...CROPS].map((c) => `<span>${c.emoji} ${esc(c.name.te)} · ${esc(c.name.en)}</span>`).join('')}</div></div></div>

  <section class="sec cream" id="meet"><div class="wrap split">
    <div class="reveal">
      <span class="eyebrow">${esc(t('mitra.eyebrow'))}</span>
      <h2 style="margin:14px 0 18px">${esc(t('mitra.h'))}</h2>
      <p class="lead">${esc(t('mitra.p'))}</p>
      <ul class="feature-list">
        <li>${icon('mic')}<div><b>${esc(t('mitra.f1h'))}</b><br><span style="color:var(--muted);font-weight:500">${esc(t('mitra.f1'))}</span></div></li>
        <li>${icon('globe')}<div><b>${esc(t('mitra.f2h'))}</b><br><span style="color:var(--muted);font-weight:500">${esc(t('mitra.f2'))}</span></div></li>
        <li>${icon('shield')}<div><b>${esc(t('mitra.f3h'))}</b><br><span style="color:var(--muted);font-weight:500">${esc(t('mitra.f3'))}</span></div></li>
      </ul>
      <div class="row" style="margin-top:28px"><a class="btn dark" href="/mitra" data-link>${icon('spark')} ${esc(t('mitra.cta'))}</a><button class="btn ghost" data-voice style="color:var(--forest)">${icon('mic')} ${esc(t('hero.cta1'))}</button></div>
    </div>
    <div class="reveal"><div class="phone"><div class="scr" aria-label="${esc(t('mitra.demoLabel'))}">
      <div class="row" style="justify-content:space-between"><b>Mitra AI</b><span class="chip">${esc(t('mitra.demoLabel'))}</span></div>
      <div class="bub u">${esc(t('mitra.demoQ'))}</div>
      <div class="bub a">${esc(t('mitra.demoA'))}<div class="wave" style="margin-top:8px">${'<i></i>'.repeat(18)}</div></div>
      <div style="margin-top:auto" class="row"><span class="chip">${icon('camera')} ${esc(t('mitra.demoPhoto'))}</span><span class="chip">${icon('vol')} ${esc(t('chat.listen'))}</span></div>
    </div></div></div>
  </div></section>

  <section class="sec dark" id="doctor"><div class="wrap split">
    <div class="reveal"><div class="scanbox" role="img" aria-label="${esc(t('doc.illus'))}">
      <svg class="leafart" viewBox="0 0 400 300"><path d="M60 250C60 120 160 40 340 40c0 130-90 210-280 210z" fill="#4f9d45"/><path d="M60 250C150 170 220 110 340 40" stroke="#c6e88c" stroke-width="5" fill="none" opacity=".7"/>
      ${[[140, 190, 14], [200, 150, 10], [250, 120, 16], [180, 120, 8], [270, 175, 12]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#a2742c" opacity=".85"/><circle cx="${x}" cy="${y}" r="${r * .55}" fill="#5a3416" opacity=".7"/>`).join('')}</svg>
      <div class="beam"></div><div class="tag" style="left:8%;top:62%">${esc(t('doc.tag1'))}</div><div class="tag" style="right:8%;top:22%">${esc(t('doc.tag2'))}</div>
      <div class="tag" style="left:8%;bottom:6%;background:rgba(255,255,255,.92);color:var(--deep)">${esc(t('doc.illus'))}</div>
    </div></div>
    <div class="reveal"><span class="eyebrow">${esc(t('doc.eyebrow'))}</span><h2 style="margin:14px 0 18px">${esc(t('doc.h'))}</h2><p class="lead">${esc(t('doc.p'))}</p>
      <ul class="feature-list"><li>${icon('camera')}<span>${esc(t('doc.f1'))}</span></li><li>${icon('check')}<span>${esc(t('doc.f2'))}</span></li><li>${icon('alert')}<span>${esc(t('doc.f3'))}</span></li></ul>
      <a class="btn lime" href="/plant-doctor" data-link style="margin-top:28px">${icon('camera')} ${esc(t('hero.cta3'))}</a></div>
  </div></section>

  <section class="sec white" id="how"><div class="wrap">
    <div style="text-align:center;max-width:720px;margin:0 auto 54px" class="reveal"><span class="eyebrow">${esc(t('how.eyebrow'))}</span><h2 style="margin-top:12px">${esc(t('how.h'))}</h2></div>
    <div class="steps">${[['camera', 1], ['mic', 2], ['spark', 3], ['vol', 4]].map(([ic, n]) => `<div class="step reveal"><div class="n">${icon(ic)}</div><div><h3>${esc(t('how.s' + n + 'h'))}</h3><p style="color:var(--muted);margin-top:6px">${esc(t('how.s' + n))}</p></div></div>`).join('')}</div>
  </div></section>

  <section class="sec cream" id="crops"><div class="wrap">
    <div class="row reveal" style="justify-content:space-between;align-items:flex-end;margin-bottom:34px"><div><span class="eyebrow">${esc(t('crops.eyebrow'))}</span><h2 style="margin-top:12px">${esc(t('crops.h'))}</h2></div><a class="btn dark" href="/crops" data-link>${esc(t('crops.all'))} ${icon('arrow')}</a></div>
    <div class="grid g3">${crops.map((c) => `<a class="cropcard reveal" href="/crops?c=${c.id}" data-crop="${c.id}"><div class="art" style="background:linear-gradient(145deg,${c.col[0]},${c.col[1]})"><span class="em">${c.emoji}</span></div><div class="bd"><h3>${esc(L(c.name))}</h3><small>${esc(c.sci)}</small><div class="meta"><span class="chip">${esc(t('cat.' + c.cat))}</span></div></div></a>`).join('')}</div>
  </div></section>

  <section class="sec" style="background:linear-gradient(180deg,var(--cream),#e4efe4)" id="weather"><div class="wrap split">
    <div class="reveal"><span class="eyebrow">${esc(t('wx.eyebrow'))}</span><h2 style="margin:14px 0 18px">${esc(t('wx.h'))}</h2><p class="lead">${esc(t('wx.p'))}</p><a class="btn dark" href="/weather" data-link style="margin-top:26px">${icon('cloud')} ${esc(t('wx.cta'))}</a></div>
    <div class="reveal"><div class="wxcard" id="wxMini"><div class="sun"></div><div class="typing"><i></i><i></i><i></i></div></div></div>
  </div></section>

  <section class="sec dark" id="lab"><div class="wrap">
    <div class="row reveal" style="justify-content:space-between;align-items:flex-end;margin-bottom:30px"><div style="max-width:640px"><span class="eyebrow">${esc(t('lab.eyebrow'))}</span><h2 style="margin:12px 0 14px">${esc(t('lab.h'))}</h2><p class="lead">${esc(t('lab.p'))}</p></div><a class="btn lime" href="/plant-lab" data-link>${icon('cube')} ${esc(t('lab.cta'))}</a></div>
    <div class="labwrap reveal" id="miniLab" style="min-height:min(60vh,520px)"><div class="loading3d" id="miniLabLoad">${esc(t('lab.loading'))}</div></div>
  </div></section>

  <section class="sec white" id="smart"><div class="wrap">
    <div style="max-width:700px;margin-bottom:40px" class="reveal"><span class="eyebrow">${esc(t('smart.eyebrow'))}</span><h2 style="margin-top:12px">${esc(t('smart.h'))}</h2></div>
    <div class="bento">
      <a class="b b1 reveal" href="/smart-farming#soil" data-link>${icon('flask', 'big')}<h3>${esc(t('smart.soil'))}</h3><p style="color:var(--muted)">${esc(t('smart.soilP'))}</p></a>
      <a class="b b2 reveal" href="/smart-farming#irrigation" data-link>${icon('drop', 'big')}<h3>${esc(t('smart.irr'))}</h3><p style="color:var(--muted)">${esc(t('smart.irrP'))}</p></a>
      <a class="b b3 reveal" href="/smart-farming#fertilizer" data-link>${icon('sprout', 'big')}<h3>${esc(t('smart.fert'))}</h3><p style="color:var(--muted)">${esc(t('smart.fertP'))}</p></a>
      <a class="b b4 reveal" href="/smart-farming#calendar" data-link>${icon('cal', 'big')}<h3>${esc(t('smart.cal'))}</h3><p style="color:var(--muted)">${esc(t('smart.calP'))}</p></a>
      <a class="b b5 reveal" href="/market" data-link>${icon('chart', 'big')}<h3>${esc(t('nav.market'))}</h3><p style="color:var(--muted)">${esc(t('smart.mktP'))}</p></a>
    </div>
  </div></section>

  <section class="sec cream" id="know"><div class="wrap">
    <div class="row reveal" style="justify-content:space-between;align-items:flex-end;margin-bottom:30px"><div><span class="eyebrow">${esc(t('kc.eyebrow'))}</span><h2 style="margin-top:12px">${esc(t('kc.h'))}</h2></div><a class="btn dark" href="/knowledge" data-link>${esc(t('kc.all'))} ${icon('arrow')}</a></div>
    <div class="grid g3">${GUIDES.slice(0, 3).map((g) => `<a class="card lift reveal" href="/knowledge#${g.id}" data-link>${icon(g.ic, 'big')}<h3 style="margin:12px 0 8px">${esc(L(g.title))}</h3><p style="color:var(--muted)">${esc(L({ en: g.body.en[0], te: g.body.te[0] }).slice(0, 130))}…</p></a>`).join('')}</div>
  </div></section>

  <section class="sec forest" id="impact"><div class="wrap">
    <div class="split"><div class="reveal"><span class="eyebrow">${esc(t('imp.eyebrow'))}</span><h2 style="margin:14px 0 20px">${esc(t('imp.h'))}</h2><p class="quote">${esc(t('imp.q'))}</p></div>
    <div class="grid g2 reveal" style="gap:30px"><div class="stat"><b data-count="${CROPS.length}">0</b><span>${esc(t('imp.s1'))}</span></div><div class="stat"><b data-count="2">0</b><span>${esc(t('imp.s2'))}</span></div><div class="stat"><b data-count="0" data-suffix="">0</b><span>${esc(t('imp.s3'))}</span></div><div class="stat"><b>1</b><span>${esc(t('imp.s4'))}</span></div></div></div>
  </div></section>

  <section class="sec cream"><div class="wrap"><div class="cta-final reveal">
    <svg class="leaf" style="left:-40px;top:-30px;transform:rotate(-20deg)" viewBox="0 0 100 100"><path d="M10 90C10 40 40 10 90 10c0 50-30 80-80 80z" fill="#B7E36B"/></svg>
    <svg class="leaf" style="right:-30px;bottom:-40px;transform:rotate(150deg)" viewBox="0 0 100 100"><path d="M10 90C10 40 40 10 90 10c0 50-30 80-80 80z" fill="#48A868"/></svg>
    <h2 style="position:relative">${esc(t('cta.h'))}</h2><p class="lead" style="margin:16px auto 30px;color:rgba(255,255,255,.85);position:relative">${esc(t('cta.p'))}</p>
    <div class="row" style="justify-content:center;position:relative"><button class="btn lime" data-voice>${icon('mic')} ${esc(t('hero.cta1'))}</button><a class="btn ghost" style="color:#fff" href="/plant-doctor" data-link>${icon('camera')} ${esc(t('hero.cta3'))}</a></div>
  </div></div></section>
  ${footer()}`;

  /* ---- interactions ---- */
  $('#ctaTalk').onclick = () => window.dispatchEvent(new CustomEvent('open-voice'));
  $$('[data-voice]', root).forEach((b) => b.onclick = () => window.dispatchEvent(new CustomEvent('open-voice')));
  $('#ctaExplore').onclick = (e) => { e.preventDefault(); $('#meet').scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' }); };
  $$('[data-crop]', root).forEach((a) => a.onclick = (e) => { e.preventDefault(); navigate('/crops'); setTimeout(() => window.dispatchEvent(new CustomEvent('open-crop', { detail: a.dataset.crop })), 400); });

  const disposers = [];
  // Hero intro (usable immediately; ~1.4s)
  const heroIn = () => {
    if (reduced() || !window.gsap) { $$('.hero h1 .w>span').forEach((s) => (s.style.transform = 'none')); return; }
    const tl = gsap.timeline({ delay: 0.15 });
    tl.to('.hero h1 .w>span', { y: 0, duration: 0.9, stagger: 0.08, ease: 'power4.out' })
      .from('.hero [data-h]', { opacity: 0, y: 24, duration: 0.7, stagger: 0.1, ease: 'power3.out' }, '-=0.55');
    disposers.push(() => tl.kill());
  };
  heroIn();
  // counters
  const countUp = (el) => { const to = +el.dataset.count; if (reduced() || !window.gsap) { el.textContent = to; return; } const o = { v: 0 }; gsap.to(o, { v: to, duration: 1.4, ease: 'power2.out', onUpdate: () => (el.textContent = Math.round(o.v)) }); };
  // reveal on scroll (content is visible without JS-triggered hiding if ScrollTrigger is missing)
  if (window.gsap && window.ScrollTrigger && !reduced()) {
    gsap.registerPlugin(ScrollTrigger); document.documentElement.classList.add('anim');
    disposers.push(() => document.documentElement.classList.remove('anim'));
    ScrollTrigger.batch('.reveal', { start: 'top 90%', once: true, onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.8, stagger: 0.12, ease: 'power3.out' }) });
    $$('[data-count]', root).forEach((el) => ScrollTrigger.create({ trigger: el, start: 'top 95%', once: true, onEnter: () => countUp(el) }));
    gsap.to('.hero .inner', { yPercent: -8, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    disposers.push(() => ScrollTrigger.getAll().forEach((s) => s.kill()));
  } else { $$('.reveal', root).forEach((e) => { e.style.opacity = 1; e.style.transform = 'none'; }); $$('[data-count]', root).forEach(countUp); }

  // 3D hero (lazy: first paint is the CSS gradient, WebGL loads right after)
  let hero;
  const loadHero = async () => { try { const m = await import('../hero3d.js'); hero = m.mountHero($('#heroGL'), { onReady: () => $('#heroGL').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, fill: 'both' }) }); } catch (e) { console.warn('3D hero unavailable', e); } };
  (window.requestIdleCallback || ((f) => setTimeout(f, 60)))(loadHero);
  disposers.push(() => hero && hero.dispose());

  // mini plant lab (mounted when scrolled near)
  let lab;
  const io = new IntersectionObserver(async ([e]) => { if (!e.isIntersecting) return; io.disconnect(); try { const m = await import('../plantlab3d.js'); lab = await m.mountLab($('#miniLab'), { onReady: () => { const l = $('#miniLabLoad'); l.style.opacity = 0; setTimeout(() => l.remove(), 500); } }); lab.setStage(5); lab.setPlant('maize'); } catch (err) { const l = $('#miniLabLoad'); if (l) l.textContent = t('lab.fail'); } }, { rootMargin: '300px' });
  io.observe($('#miniLab')); disposers.push(() => { io.disconnect(); lab && lab.dispose(); });

  // live mini weather (real API)
  (async () => {
    const box = $('#wxMini'); const p = getProfile(); const place = p?.location || DEFAULT_PLACE; const crop = p?.crops?.[0] || 'rice';
    try {
      const w = await getForecast(place.lat, place.lon); const a = alerts(w)[0]; const adv = advice(w, crop)[0];
      box.innerHTML = `<div class="sun"></div><div style="position:relative"><div class="row" style="justify-content:space-between"><b>${icon('map')} ${esc(place.name)}</b><span class="chip" style="background:rgba(255,255,255,.2);color:#fff">${esc(t('wx.live'))}</span></div>
      <div class="row" style="margin:10px 0 4px;gap:16px"><span class="display" style="font-size:4.4rem;line-height:1">${Math.round(w.current.temp)}°</span><div><b>${esc(t('wx.c.' + codeKey(w.current.code)))}</b><br><small style="opacity:.85">${icon('drop')} ${w.current.rh}% · ${icon('wind')} ${Math.round(w.current.wind)} km/h</small></div></div>
      <div class="row" style="gap:8px;margin:14px 0">${w.days.slice(0, 4).map((d) => `<div style="flex:1;min-width:64px;background:rgba(255,255,255,.14);border-radius:14px;padding:10px;text-align:center"><small>${esc(fmtDate(d.date, { weekday: 'short' }))}</small><div>${icon(codeIcon(d.code))}</div><b>${Math.round(d.tmax)}°</b><small style="display:block;opacity:.8">${Math.round(d.rain)} mm</small></div>`).join('')}</div>
      <p style="background:rgba(255,255,255,.14);border-radius:14px;padding:12px 14px;font-size:.95rem">${icon('sprout')} ${esc(a ? t(a.k, { v: a.v, d: fmtDate(a.day) }) : t(adv.k))}</p>
      <small style="opacity:.75">${esc(t('wx.source'))}: Open-Meteo · ${esc(t('wx.updated'))} ${new Date(w.fetchedAt).toLocaleTimeString(lang === 'te' ? 'te-IN' : 'en-IN', { hour: '2-digit', minute: '2-digit' })}</small></div>`;
    } catch { box.innerHTML = `<div class="sun"></div><div class="empty" style="position:relative;color:#fff">${icon('wifi')}<p>${esc(t('wx.unavailable'))}</p></div>`; }
  })();

  return () => disposers.forEach((d) => { try { d(); } catch {} });
}
