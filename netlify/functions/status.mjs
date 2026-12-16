import { env, json, aiProvider } from './_lib.mjs';
export default async () => {
  const pref = env('TTS_PROVIDER');
  const tts = pref === 'gemini' && env('GEMINI_API_KEY') ? 'gemini' : pref === 'google' && env('GOOGLE_API_KEY') ? 'google' : pref === 'azure' && env('AZURE_SPEECH_KEY') ? 'azure'
    : env('AZURE_SPEECH_KEY') ? 'azure' : env('GOOGLE_API_KEY') ? 'google' : env('GEMINI_API_KEY') ? 'gemini' : null;
  const stt = env('GOOGLE_API_KEY') ? 'google' : env('GEMINI_API_KEY') ? 'gemini' : null;
  return json({ ai: !!aiProvider(), aiProvider: aiProvider(), stt: !!stt, sttProvider: stt, tts: !!tts, ttsProvider: tts, market: !!env('DATA_GOV_API_KEY'), cloud: !!(env('SUPABASE_URL') && env('SUPABASE_ANON_KEY')) }, 200, { 'cache-control': 'public, max-age=30' });
};
