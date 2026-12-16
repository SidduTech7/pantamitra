import { env, err, json, limited, sameOrigin, readJson, gemFetch } from './_lib.mjs';
const HINTS = ['వరి', 'మిరప', 'పత్తి', 'మొక్కజొన్న', 'వేరుశనగ', 'అరటి', 'మామిడి', 'టమాటా', 'పసుపు', 'చెరకు', 'తెగులు', 'పురుగు', 'ఎరువు', 'paddy', 'chilli', 'cotton', 'groundnut', 'fertilizer', 'pesticide'];
export default async (req) => {
  if (req.method !== 'POST') return err(405, 'method');
  if (!sameOrigin(req)) return err(403, 'forbidden');
  const key = env('GOOGLE_API_KEY'); const gkey = env('GEMINI_API_KEY'); if (!key && !gkey) return err(501, 'stt_not_configured', 'Speech-to-text is not configured');
  if (limited(req, 'stt', 20)) return err(429, 'rate_limited');
  const { data, error } = await readJson(req, 2_400_000); if (error) return error;
  const audio = typeof data.audio === 'string' ? data.audio : ''; if (audio.length < 2000 || audio.length > 1_900_000 || !/^[A-Za-z0-9+/=]+$/.test(audio)) return err(400, 'bad_audio');
  const lang = data.lang === 'te' ? 'te-IN' : 'en-IN'; const alt = lang === 'te-IN' ? 'en-IN' : 'te-IN';
  const call = async (withAlt) => fetch(`https://speech.googleapis.com/v1/speech:recognize?key=${encodeURIComponent(key)}`, { method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ config: { encoding: 'LINEAR16', sampleRateHertz: 16000, languageCode: lang, ...(withAlt ? { alternativeLanguageCodes: [alt] } : {}), enableAutomaticPunctuation: true, maxAlternatives: 1, speechContexts: [{ phrases: HINTS, boost: 8 }] }, audio: { content: audio } }) });
  try {
    if (!key) { // free path: Gemini understands Telugu/English audio
      const r = await gemFetch('generateContent', gkey, { systemInstruction: { parts: [{ text: 'You are a speech-to-text engine for Indian farmers. Transcribe the audio EXACTLY as spoken, in the original language and script (Telugu in Telugu script, English in English; code-mixed speech stays code-mixed). Output ONLY the transcript text, nothing else. If there is no intelligible speech, output exactly: [none]' }] }, contents: [{ role: 'user', parts: [{ inlineData: { mimeType: 'audio/wav', data: audio } }, { text: `Expected language: ${lang === 'te-IN' ? 'Telugu' : 'English'}. Transcribe.` }] }], generationConfig: { temperature: 0, maxOutputTokens: 400 } }, undefined);
      if (!r.ok) { console.error('gemini stt', r.status, (await r.text()).slice(0, 300)); return err(r.status === 429 ? 429 : 502, r.status === 429 ? 'rate_limited' : 'stt_failed'); }
      const d = await r.json(); let tx = (d.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('').trim(); if (/^\[?none\]?\.?$/i.test(tx)) tx = '';
      return json({ text: tx, confidence: tx ? 0.8 : 0, provider: 'gemini' });
    }
    let r = await call(true); if (r.status === 400) r = await call(false);
    if (!r.ok) { console.error('stt', r.status, (await r.text()).slice(0, 300)); return err(r.status === 429 ? 429 : 502, r.status === 429 ? 'rate_limited' : 'stt_failed'); }
    const d = await r.json(); const alts = (d.results || []).map((x) => x.alternatives?.[0]).filter(Boolean);
    return json({ text: alts.map((a) => a.transcript).join(' ').trim(), confidence: alts.length ? alts.reduce((s, a) => s + (a.confidence || 0), 0) / alts.length : 0 });
  } catch { return err(502, 'stt_failed'); }
};
