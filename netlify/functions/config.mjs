import { env, json } from './_lib.mjs';
// Public (browser-safe) Supabase values only. The anon key is designed to be public; Row Level Security protects data.
export default async () => json({ supabaseUrl: env('SUPABASE_URL') || null, supabaseAnonKey: env('SUPABASE_ANON_KEY') || null }, 200, { 'cache-control': 'public, max-age=300' });
