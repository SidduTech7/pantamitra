// Lightweight client-side retrieval over the bundled crop library + guides.
// Returns labelled passages that the server places in the prompt as "reference material".
import { CROPS, REFS } from './data/crops.js';
import { GUIDES } from './data/knowledge.js';
const norm = (s) => String(s).toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ');
const toks = (s) => norm(s).split(/\s+/).filter((w) => w.length > 1);

export function retrieve(query, lang = 'en', k = 4) {
  const q = norm(query); const qt = new Set(toks(query)); const out = [];
  for (const c of CROPS) {
    let score = 0;
    if (q.includes(c.name.en.toLowerCase())) score += 6;
    if (q.includes(c.name.te)) score += 6;
    if (c.id === 'chilli' && /(chili|chilly|మిర్చి)/.test(q)) score += 6;
    if (c.id === 'groundnut' && /(peanut|వేరుసెనగ)/.test(q)) score += 6;
    for (const d of [...c.diseases, ...c.pests]) { if (q.includes(d.en.toLowerCase()) || q.includes(d.te)) score += 4; }
    if (score) {
      const txt = c[lang] || c.en;
      out.push({ score, id: 'crop:' + c.id, title: `${c.name.en} (${c.name.te}) — crop profile`,
        text: `Overview: ${txt.overview} Climate: ${txt.climate} Soil: ${txt.soil} Season: ${txt.season} Water: ${txt.water} Nutrients: ${txt.nutrients} Harvest: ${txt.harvest} Storage: ${txt.storage} Known diseases: ${c.diseases.map((d) => `${d.en} (${d.sci})`).join('; ')}. Known pests: ${c.pests.map((d) => `${d.en} (${d.sci})`).join('; ')}.` });
    }
  }
  for (const g of GUIDES) {
    const body = (g.body[lang] || g.body.en).join(' ');
    const words = toks(g.title.en + ' ' + g.title.te + ' ' + body);
    let score = 0; for (const w of words) if (qt.has(w) && w.length > 3) score += 0.4;
    if (g.id === 'safe-spray' && /(spray|pesticide|medicine|మందు|పిచికారీ)/.test(q)) score += 4;
    if (g.id === 'deficiency' && /(yellow|పసుపు|deficien|లోపం)/.test(q)) score += 4;
    if (g.id === 'soil-card' && /(soil|భూసార|నేల)/.test(q)) score += 3;
    if (g.id === 'help' && /(expert|officer|kvk|help|అధికారి|సహాయం)/.test(q)) score += 2;
    if (score >= 2) out.push({ score, id: 'guide:' + g.id, title: g.title.en + ' — PantaMitra guide', text: body });
  }
  out.sort((a, b) => b.score - a.score);
  return out.slice(0, k).map((o) => ({ id: o.id, title: o.title, text: o.text.slice(0, 1800) }));
}
export const sourcesList = () => REFS;
