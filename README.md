# PantaMitra — Grow Smarter. Farm Better.
Bilingual (Telugu + English) AI farming platform. No build step: static site + Netlify Functions.
© 2026 G Siddharth. All Rights Reserved.

## Deploy on Netlify (important)
Drag-and-drop uploads **do not deploy Functions**, so the AI/voice features would not work. Use one of:
1. **GitHub → Netlify** (best): push this folder to a repo, "Add new site → Import from Git". Publish dir `.`, no build command.
2. **Netlify CLI**: `npm i -g netlify-cli && netlify deploy --prod --dir=. --functions=netlify/functions`

Then **Site settings → Environment variables** and add:

| Variable | Needed for |
|---|---|
| `GEMINI_API_KEY` | **FREE, no card**: Mitra AI chat + Plant Doctor (key from aistudio.google.com). Used when no Anthropic key is set. |
| `ANTHROPIC_API_KEY` | Paid alternative, higher quality (takes priority if both set) |
| `ANTHROPIC_MODEL` | optional, default `claude-sonnet-5-5` |
| `GOOGLE_API_KEY` | Telugu/English speech-to-text (Cloud Speech-to-Text) and TTS fallback |
| `AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION` | best Telugu voice (te-IN-ShrutiNeural); `TTS_PROVIDER=azure` |
| `DATA_GOV_API_KEY` | live mandi prices (free key from data.gov.in) |

| `SUPABASE_URL`, `SUPABASE_ANON_KEY` | optional: email login + cloud sync (run `supabase/setup.sql` once) |

With only `GEMINI_API_KEY` set, **chat, photo diagnosis, voice input and voice output all work** (Gemini speech-to-text and text-to-speech, free tier). Add Google/Azure keys later for dedicated Telugu voices.

Weather needs no key (Open-Meteo). Redeploy after adding variables. `/api/status` shows what is configured.
Keys live only in functions — never in the browser.

## Run locally
`node scripts/serve.mjs` (serves site + functions; set env vars first), or `netlify dev`.
Checks: `node scripts/check-i18n.mjs`, `node scripts/check-imports.mjs`.

## Honest limits
- Nothing is faked: missing keys show "not connected"; no invented weather, prices, doses or products.
- 3D plants are procedural (no scanned models). Data is stored on-device; with Supabase configured, users can log in by email link and their farm data syncs across devices (`user_data` table, Row Level Security).
- Telugu copy was machine-written: have a native speaker review. STT/TTS quality for Telugu depends on your providers; test with real keys.
- Vision/chat calls can exceed Netlify's default function timeout on slow plans; images are compressed to 1280px to help.
