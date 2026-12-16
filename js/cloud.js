// Optional cloud sync with Supabase (email magic-link login). Works only when SUPABASE_URL + SUPABASE_ANON_KEY are set on Netlify.
// Everything keeps working offline/local; the cloud is a backup + multi-device sync. Rows are protected by Row Level Security.
import { store } from './ui.js';
const SYNC = ['profile', 'farms', 'acts', 'tasks', 'diagnoses', 'np', 'soil', 'convs'];
let sb = null, user = null, ready = null, timers = {}, status = 'off'; // off | out | in | syncing | error
const listeners = new Set(); const emit = () => { listeners.forEach((f) => f()); window.dispatchEvent(new CustomEvent('cloudchange')); };
export const cloudStatus = () => ({ state: status, email: user?.email || null });
export const onCloud = (f) => { listeners.add(f); return () => listeners.delete(f); };
const ts = (k) => +localStorage.getItem('pm__ts_' + k) || 0;

export function initCloud() {
  if (ready) return ready;
  ready = (async () => {
    try {
      const cfg = await (await fetch('/api/config')).json(); if (!cfg.supabaseUrl || !cfg.supabaseAnonKey) { status = 'off'; return; }
      const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm');
      sb = createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
      const { data } = await sb.auth.getSession(); user = data.session?.user || null; status = user ? 'in' : 'out';
      sb.auth.onAuthStateChange((_e, s) => { const was = user?.id; user = s?.user || null; status = user ? 'in' : 'out'; emit(); if (user && user.id !== was) syncNow(); });
      emit(); if (user) syncNow();
    } catch (e) { console.warn('cloud init failed', e); status = 'off'; }
  })();
  return ready;
}
export const cloudEnabled = () => status !== 'off';

export async function signIn(email) {
  await initCloud(); if (!sb) throw new Error('cloud_off');
  const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + '/my-farm' } }); if (error) throw error;
}
export async function signOut() { if (sb) await sb.auth.signOut(); user = null; status = sb ? 'out' : 'off'; emit(); }

const clean = (k, v) => (k === 'convs' && Array.isArray(v) ? v.map((c) => ({ ...c, msgs: (c.msgs || []).map(({ images, ...m }) => m) })) : v);
async function push(k) {
  if (!sb || !user) return; const v = clean(k, store.get(k, null)); if (v == null) return;
  const { error } = await sb.from('user_data').upsert({ user_id: user.id, k, v, updated_at: new Date(ts(k) || Date.now()).toISOString() }, { onConflict: 'user_id,k' }); if (error) throw error;
}
export async function syncNow() {
  if (!sb || !user) return; status = 'syncing'; emit();
  try {
    const { data, error } = await sb.from('user_data').select('k,v,updated_at'); if (error) throw error; const remote = Object.fromEntries((data || []).map((r) => [r.k, r]));
    let pulled = false;
    for (const k of SYNC) {
      const r = remote[k], rt = r ? Date.parse(r.updated_at) : 0, lt = ts(k), hasLocal = localStorage.getItem('pm_' + k) != null;
      if (r && (rt > lt || !hasLocal)) { store.set(k, r.v, true); localStorage.setItem('pm__ts_' + k, String(rt)); pulled = true; }
      else if (hasLocal && lt > rt) await push(k);
    }
    status = 'in'; emit(); if (pulled) { window.dispatchEvent(new CustomEvent('profilechange')); window.dispatchEvent(new CustomEvent('convchanged')); }
  } catch (e) { console.warn('sync failed', e); status = 'error'; emit(); }
}
window.addEventListener('pm-store', (e) => { const k = e.detail?.k; if (!SYNC.includes(k) || !user) return; clearTimeout(timers[k]); timers[k] = setTimeout(() => push(k).catch(() => { status = 'error'; emit(); }), 1500); });
