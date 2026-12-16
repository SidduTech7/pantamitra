// Conversation store + the single "ask Mitra" pipeline used by the chat page and voice mode.
import { chatStream, status } from './api.js';
import { retrieve } from './rag.js';
import { getLang } from './i18n.js';
import { store, uid } from './ui.js';

const KEY = 'convs';
let convs = store.get(KEY, []);
const save = () => store.set(KEY, convs.slice(0, 40).map((c) => ({ ...c, msgs: c.msgs.slice(-60).map(({ images, ...m }) => ({ ...m, hadImage: !!images?.length || m.hadImage })) })));
export const Convs = {
  list: () => convs.slice().sort((a, b) => b.ts - a.ts),
  get: (id) => convs.find((c) => c.id === id),
  create() { const c = { id: uid(), title: '', ts: Date.now(), msgs: [] }; convs.push(c); save(); return c; },
  remove(id) { convs = convs.filter((c) => c.id !== id); save(); },
  clear(id) { const c = Convs.get(id); if (c) { c.msgs = []; c.title = ''; save(); } },
  save
};
let currentId = store.get('currentConv', null);
export const current = () => { let c = currentId && Convs.get(currentId); if (!c) { c = Convs.create(); setCurrent(c.id); } return c; };
export const setCurrent = (id) => { currentId = id; store.set('currentConv', id); };

export function profileContext() {
  const p = store.get('profile', null); if (!p) return null;
  const farms = store.get('farms', []);
  return { name: p.name, district: p.location?.name || p.district || '', crops: p.crops || [], farms: farms.flatMap((f) => (f.plots || []).map((x) => ({ crop: x.crop, acres: x.acres, planted: x.planted }))).slice(0, 6) };
}

/** @returns {Promise<string>} full assistant text. Throws ApiError. */
export async function ask({ conv, text, images = [], voice = false, lang = getLang(), onDelta, signal }) {
  const um = { role: 'user', content: text, ts: Date.now(), images };
  conv.msgs.push(um);
  if (!conv.title) conv.title = text.slice(0, 48);
  conv.ts = Date.now(); Convs.save();
  const msgs = conv.msgs.slice(-14).map((m, i, arr) => ({ role: m.role, content: m.content, images: i === arr.length - 1 ? m.images : undefined }));
  const body = { messages: msgs, lang, voice, context: retrieve(text, lang), farmer: profileContext() };
  const am = { role: 'assistant', content: '', ts: Date.now(), lang };
  conv.msgs.push(am);
  try {
    const full = await chatStream(body, (_d, f) => { am.content = f; onDelta && onDelta(f); }, signal);
    am.content = full; conv.ts = Date.now(); Convs.save(); return full;
  } catch (e) {
    conv.msgs.pop(); // drop empty assistant message
    if (e.name === 'AbortError') { if (am.content) conv.msgs.push(am); Convs.save(); }
    throw e;
  }
}
export { status };
