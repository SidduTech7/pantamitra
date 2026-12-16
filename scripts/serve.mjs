// Tiny local dev server: static files + SPA fallback + runs the real Netlify functions at /api/* and /.netlify/functions/*.
// Usage: node scripts/serve.mjs [port]   (set env vars like ANTHROPIC_API_KEY first). `netlify dev` works too.
import http from 'node:http'; import { readFile, stat } from 'node:fs/promises'; import { extname, join, normalize } from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const root = join(fileURLToPath(import.meta.url), '..', '..'); const port = +process.argv[2] || 8888;
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.glb': 'model/gltf-binary' };
http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://localhost'); let p = decodeURIComponent(u.pathname);
  const fm = p.match(/^\/(?:api|\.netlify\/functions)\/([a-z]+)$/);
  if (fm) {
    try { const mod = await import(pathToFileURL(join(root, 'netlify/functions', fm[1] + '.mjs')).href); const chunks = []; for await (const c of req) chunks.push(c); const body = Buffer.concat(chunks);
      const r = await mod.default(new Request('http://localhost:' + port + p + u.search, { method: req.method, headers: req.headers, body: ['GET', 'HEAD'].includes(req.method) ? undefined : body }));
      res.writeHead(r.status, Object.fromEntries(r.headers)); if (r.body) { const rd = r.body.getReader(); for (;;) { const { done, value } = await rd.read(); if (done) break; res.write(value); } } res.end(); }
    catch (e) { console.error(e); res.writeHead(500, { 'content-type': 'application/json' }); res.end('{"code":"server"}'); } return;
  }
  const file = normalize(join(root, p)); if (!file.startsWith(root)) { res.writeHead(403); return res.end(); }
  try { let f = file; const s = await stat(f).catch(() => null); if (!s || s.isDirectory()) { if (extname(p)) { res.writeHead(404); return res.end('not found'); } f = join(root, 'index.html'); }
    res.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream', 'cache-control': 'no-cache' }); res.end(await readFile(f)); } catch { res.writeHead(500); res.end(); }
}).listen(port, () => console.log('PantaMitra dev server http://localhost:' + port));
