import { env, err, json, limited, sameOrigin } from './_lib.mjs';
// Official open data: Agmarknet daily mandi prices via data.gov.in. Needs a free DATA_GOV_API_KEY. Never invents prices.
const RES = '9ef84268-d588-465a-a308-a864a43d0070';
export default async (req) => {
  if (!sameOrigin(req)) return err(403, 'forbidden');
  const key = env('DATA_GOV_API_KEY'); if (!key) return err(501, 'market_not_configured');
  if (limited(req, 'market', 20)) return err(429, 'rate_limited');
  const u = new URL(req.url); const commodity = (u.searchParams.get('commodity') || '').slice(0, 40); const state = (u.searchParams.get('state') || 'Andhra Pradesh').slice(0, 40);
  if (!/^[A-Za-z0-9 ()\-.]+$/.test(commodity) || !/^[A-Za-z ]+$/.test(state)) return err(400, 'bad_request');
  const q = (stateKey) => `https://api.data.gov.in/resource/${RES}?api-key=${encodeURIComponent(key)}&format=json&limit=100&filters%5B${stateKey}%5D=${encodeURIComponent(state)}&filters%5Bcommodity%5D=${encodeURIComponent(commodity)}`;
  try {
    let r = await fetch(q('state.keyword')); let d = r.ok ? await r.json() : null; if (!d || !(d.records || []).length) { r = await fetch(q('state')); d = r.ok ? await r.json() : null; }
    if (!d) return err(502, 'market_failed');
    const norm = (s) => { const m = String(s || '').match(/(\d{2})\/(\d{2})\/(\d{4})/); return m ? `${m[3]}-${m[2]}-${m[1]}` : String(s || ''); };
    const records = (d.records || []).map((x) => ({ market: x.market, district: x.district, variety: x.variety, min_price: x.min_price, max_price: x.max_price, modal_price: x.modal_price, arrival_date: norm(x.arrival_date) })).sort((a, b) => b.arrival_date.localeCompare(a.arrival_date));
    return json({ records, source: 'data.gov.in / Agmarknet' }, 200, { 'cache-control': 'public, max-age=1800' });
  } catch { return err(502, 'market_failed'); }
};
