import { env, err, limited, sameOrigin, readJson, clip } from './_lib.mjs';
const wavWrap = (pcm, rate = 24000) => { const h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(rate, 24); h.writeUInt32LE(rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40); return Buffer.concat([h, pcm]); };
const esc = (s) => s.replace(/[<>&"']/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' }[c]));
export default async (req) => {
  if (req.method !== 'POST') return err(405, 'method');
  if (!sameOrigin(req)) return err(403, 'forbidden');
  const az = env('AZURE_SPEECH_KEY'), gg = env('GOOGLE_API_KEY'), gm = env('GEMINI_API_KEY'); const pref = env('TTS_PROVIDER');
  const provider = pref === 'gemini' && gm ? 'gemini' : pref === 'google' && gg ? 'google' : pref === 'azure' && az ? 'azure' : az ? 'azure' : gg ? 'google' : gm ? 'gemini' : null;
  if (!provider) return err(501, 'tts_not_configured', 'Text-to-speech is not configured');
  if (limited(req, 'tts', 60)) return err(429, 'rate_limited');
  const { data, error } = await readJson(req, 20_000); if (error) return error;
  const lang = data.lang === 'te' ? 'te' : 'en'; const text = clip(data.text, 600).trim(); if (!text) return err(400, 'bad_request');
  try {
    if (provider === 'gemini') {
      const models = [...new Set([env('GEMINI_TTS_MODEL'), 'gemini-2.5-flash-preview-tts', 'gemini-2.5-pro-preview-tts'].filter(Boolean))]; let last;
      for (const m of models) {
        last = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, { method: 'POST', headers: { 'x-goog-api-key': gm, 'content-type': 'application/json' }, body: JSON.stringify({ contents: [{ parts: [{ text }] }], generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: env('GEMINI_VOICE') || 'Sulafat' } } } } }) });
        if (last.ok || ![404, 400].includes(last.status)) break; console.error('gemini tts model failed', m, last.status);
      }
      if (!last.ok) { console.error('gemini tts', last.status, (await last.text()).slice(0, 200)); return err(last.status === 429 ? 429 : 502, last.status === 429 ? 'rate_limited' : 'tts_failed'); }
      const d = await last.json(); const b64 = d.candidates?.[0]?.content?.parts?.find((p) => p.inlineData)?.inlineData?.data; if (!b64) return err(502, 'tts_failed');
      return new Response(wavWrap(Buffer.from(b64, 'base64')), { headers: { 'content-type': 'audio/wav', 'cache-control': 'private, max-age=3600' } });
    }
    if (provider === 'azure') {
      const region = env('AZURE_SPEECH_REGION') || 'centralindia'; const voice = lang === 'te' ? env('AZURE_VOICE_TE') || 'te-IN-ShrutiNeural' : env('AZURE_VOICE_EN') || 'en-IN-NeerjaNeural'; const loc = lang === 'te' ? 'te-IN' : 'en-IN';
      const ssml = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${loc}"><voice name="${voice}"><prosody rate="-4%">${esc(text)}</prosody></voice></speak>`;
      const r = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, { method: 'POST', headers: { 'Ocp-Apim-Subscription-Key': az, 'Content-Type': 'application/ssml+xml', 'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3', 'User-Agent': 'PantaMitra' }, body: ssml });
      if (!r.ok) { console.error('azure tts', r.status, (await r.text()).slice(0, 200)); return err(r.status === 429 ? 429 : 502, r.status === 429 ? 'rate_limited' : 'tts_failed'); }
      return new Response(await r.arrayBuffer(), { headers: { 'content-type': 'audio/mpeg', 'cache-control': 'private, max-age=3600' } });
    }
    const voice = lang === 'te' ? { languageCode: 'te-IN', name: env('GOOGLE_VOICE_TE') || 'te-IN-Standard-A' } : { languageCode: 'en-IN', name: env('GOOGLE_VOICE_EN') || 'en-IN-Neural2-A' };
    const r = await fetch(`https://texttospeech.googleapis.com/v1/text:synthesize?key=${encodeURIComponent(gg)}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ input: { text }, voice, audioConfig: { audioEncoding: 'MP3', speakingRate: 0.95 } }) });
    if (!r.ok) { console.error('google tts', r.status, (await r.text()).slice(0, 200)); return err(r.status === 429 ? 429 : 502, r.status === 429 ? 'rate_limited' : 'tts_failed'); }
    const d = await r.json(); return new Response(Buffer.from(d.audioContent, 'base64'), { headers: { 'content-type': 'audio/mpeg', 'cache-control': 'private, max-age=3600' } });
  } catch { return err(502, 'tts_failed'); }
};
