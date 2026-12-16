// Verifies every named import resolves to an export. Run: node scripts/check-imports.mjs
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs'; import { join, dirname, resolve } from 'node:path'; import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'js'); const files = []; (function w(d){ for (const f of readdirSync(d)) { const p = join(d,f); statSync(p).isDirectory() ? w(p) : p.endsWith('.js') && files.push(p); } })(root);
const exp = {}; for (const f of files) { const s = readFileSync(f,'utf8'); const set = new Set();
  for (const m of s.matchAll(/export\s+(?:async\s+)?(?:function\*?|const|let|class)\s+([A-Za-z0-9_$]+)/g)) set.add(m[1]);
  for (const m of s.matchAll(/export\s*\{([^}]+)\}/g)) m[1].split(',').forEach(x => set.add(x.trim().split(/\s+as\s+/).pop()));
  if (/export\s+default/.test(s)) set.add('default'); exp[f] = set; }
let bad = 0;
for (const f of files) { const s = readFileSync(f,'utf8');
  for (const m of s.matchAll(/import\s+([^;]*?)\s+from\s+'(\.[^']+)'/gs)) { const target = resolve(dirname(f), m[2]); if (!exp[target]) { console.log(f, 'imports missing file', m[2]); bad++; continue; }
    const named = (m[1].match(/\{([^}]*)\}/s)||[,''])[1].split(',').map(x=>x.trim().split(/\s+as\s+/)[0]).filter(Boolean);
    for (const n of named) if (!exp[target].has(n)) { console.log(f.replace(root,'js'), `-> ${m[2]} lacks export "${n}"`); bad++; } } }
console.log('import problems:', bad); process.exit(bad?1:0);
