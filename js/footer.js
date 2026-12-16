import { t } from './i18n.js';
import { esc, icon } from './ui.js';
export function footer() {
  const l = (h, k) => `<a href="${h}" data-link>${esc(t(k))}</a>`;
  return `<footer><div class="wrap"><div class="cols">
    <div><div class="logo" style="color:#fff">PantaMitra</div><p style="margin-top:12px;max-width:34ch">${esc(t('footer.tag'))}</p>
      <p style="margin-top:14px;font-weight:800;color:var(--lime)">${esc(t('hero.h1'))}</p></div>
    <div><h4>${esc(t('footer.explore'))}</h4>${l('/mitra', 'nav.mitra')}${l('/plant-doctor', 'nav.doctor')}${l('/crops', 'nav.crops')}${l('/plant-lab', 'nav.lab')}</div>
    <div><h4>${esc(t('footer.tools'))}</h4>${l('/weather', 'nav.weather')}${l('/smart-farming', 'nav.smart')}${l('/market', 'nav.market')}${l('/my-farm', 'nav.farm')}</div>
    <div><h4>${esc(t('footer.help'))}</h4>${l('/knowledge', 'nav.knowledge')}<a href="tel:18001801551">${icon('phone')} ${esc(t('footer.kcc'))}</a><a href="https://kvk.icar.gov.in" target="_blank" rel="noopener">KVK ↗</a><a href="https://angrau.ac.in" target="_blank" rel="noopener">ANGRAU ↗</a></div>
  </div><div class="copy"><span>© 2026 G Siddharth. All Rights Reserved.</span><span>${esc(t('footer.disclaimer'))}</span></div></div></footer>`;
}
