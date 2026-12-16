// Procedural 3D crop models for the Plant Lab (no external assets needed).
// Each crop is generated from code: growth stage 0‥6 and healthy / affected look are parameters.
// To use real GLB models later, drop them in /models and load with GLTFLoader inside setPlant().
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { reduced, lowEnd } from './ui.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, metalness: 0, ...o });
const stageT = [0, 0.1, 0.3, 0.68, 0.92, 1, 1];

function Ctx(sick, seed) {
  const r = rng(seed); const root = new THREE.Group(); const hot = {};
  const leafMat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.65 });
  const col = new THREE.Color();
  function leafGeo(len, wid, curl = 0.5, tint = 0) {
    len = Math.max(len || 0, 0.02); wid = Math.max(wid || 0, 0.01);
    const g = new THREE.PlaneGeometry(wid, len, 4, 9); g.translate(0, len / 2, 0); const p = g.attributes.position; const cs = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const y = Math.min(1, Math.max(0, p.getY(i) / len)), x = p.getX(i) / wid; p.setZ(i, curl * y * y * len * 0.5 + Math.abs(x) * wid * 0.25); p.setX(i, p.getX(i) * (1 - 0.7 * Math.pow(y, 2.2)) * (1 + 0.5 * Math.sin(y * 3.14)));
      const mid = 1 - Math.abs(x) * 0.6; col.setHSL(0.27 + tint + (r() - 0.5) * 0.02, 0.5, 0.26 + 0.1 * mid + 0.06 * (1 - y));
      if (sick) { const blot = Math.sin(i * 12.9898 + seed) * 43758.5453; const n = blot - Math.floor(blot); const k = Math.min(1, n * 1.5 + y * 0.25);
        if (n > 0.62) col.lerp(new THREE.Color('#5a3416'), 0.85); else col.lerp(new THREE.Color('#cdb53c'), k * 0.7); }
      cs[i * 3] = col.r; cs[i * 3 + 1] = col.g; cs[i * 3 + 2] = col.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(cs, 3)); g.computeVertexNormals(); return g;
  }
  const add = (m, parent = root) => { m.castShadow = true; parent.add(m); return m; };
  const leaf = (len, wid, curl, pos, rotY, tilt, tint = 0, parent) => { const m = new THREE.Mesh(leafGeo(len, wid, curl, tint), leafMat); m.position.copy(pos); m.rotation.order = 'YXZ'; m.rotation.y = rotY; m.rotation.x = tilt; return add(m, parent); };
  const tube = (pts, rad, color, seg = 14, parent) => { const c = new THREE.CatmullRomCurve3(pts); return add(new THREE.Mesh(new THREE.TubeGeometry(c, seg, rad, 7, false), std(color)), parent); };
  const ball = (rad, color, pos, sc = [1, 1, 1], parent, o) => { const m = new THREE.Mesh(new THREE.SphereGeometry(rad, 14, 10), std(color, o)); m.position.copy(pos); m.scale.set(...sc); return add(m, parent); };
  const cone = (rad, h, color, pos, parent) => { const m = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 9), std(color)); m.position.copy(pos); return add(m, parent); };
  const roots = (n, depth, spread, color = '#c9b79a') => { for (let i = 0; i < n; i++) { const a = (i / n) * 6.28 + r(); tube([V(0, 0, 0), V(Math.cos(a) * spread * 0.4, -depth * 0.4, Math.sin(a) * spread * 0.4), V(Math.cos(a) * spread, -depth, Math.sin(a) * spread)], 0.016, color, 8); } };
  return { r, root, hot, leaf, tube, ball, cone, roots, add, V, sick };
}

/* ---------- crop builders: (ctx, stage) ---------- */
const B = {};
B.rice = (c, s) => {
  const t = stageT[s]; const n = [1, 1, 3, 8, 11, 12, 12][s]; const yel = s === 6 ? 0.1 : 0;
  c.roots(8, 0.7, 0.6);
  for (let i = 0; i < n; i++) {
    const a = (i / Math.max(n, 1)) * 6.28 + c.r() * 0.4, rad = n === 1 ? 0 : 0.08 + c.r() * 0.18; const base = c.V(Math.cos(a) * rad, 0, Math.sin(a) * rad);
    const H = (0.5 + c.r() * 0.25 + 0.55 * t) * (s === 0 ? 0.01 : 1);
    for (let k = 0; k < 3; k++) c.leaf(H * (1.0 - k * 0.12), 0.07, 0.9 + c.r() * 0.6, base.clone().add(c.V(0, H * (0.25 + k * 0.1), 0)), a + (k - 1) * 0.7, 0.35 + k * 0.1 + c.r() * 0.2, yel);
    if (s >= 4) { const top = base.clone().add(c.V(0, H * 1.05, 0)); c.tube([base, base.clone().add(c.V(0, H * 0.6, 0)), top], 0.012, '#8fb35a', 8);
      const gcol = s === 4 ? '#b9d177' : s === 5 ? '#d6c860' : '#e7be3b'; const len = 0.28 + 0.1 * c.r(); const pts = [top, top.clone().add(c.V(Math.cos(a) * 0.08, 0.1, Math.sin(a) * 0.08)), top.clone().add(c.V(Math.cos(a) * 0.22, 0.05, Math.sin(a) * 0.22)), top.clone().add(c.V(Math.cos(a) * 0.3, -len * 0.5, Math.sin(a) * 0.3))];
      c.tube(pts, 0.008, gcol, 10); if (s >= 5) for (let g = 0; g < 14; g++) { const u = 0.15 + (g / 14) * 0.85; const pt = new THREE.CatmullRomCurve3(pts).getPoint(u); c.ball(0.022, gcol, pt.add(c.V((c.r() - .5) * .03, (c.r() - .5) * .03, (c.r() - .5) * .03)), [0.8, 1.5, 0.8]); }
      else for (let g = 0; g < 6; g++) c.ball(0.012, '#f3efc0', new THREE.CatmullRomCurve3(pts).getPoint(0.3 + g * 0.12));
      if (i === 0) c.hot.fruit = top.clone().add(c.V(Math.cos(a) * 0.3, -0.12, Math.sin(a) * 0.3)); }
  }
  const hh = 0.5 + 0.55 * t; c.hot.leaf = c.V(0.25, hh * 0.6, 0.05); c.hot.stem = c.V(0, 0.12, 0); c.hot.root = c.V(0.2, -0.45, 0.1); if (!c.hot.fruit) c.hot.fruit = c.V(0, hh, 0);
};
B.wheat = (c, s) => {
  const t = stageT[s]; const n = [1, 1, 4, 10, 14, 16, 16][s]; c.roots(7, 0.5, 0.5);
  for (let i = 0; i < n; i++) { const a = c.r() * 6.28, rad = c.r() * 0.2; const base = c.V(Math.cos(a) * rad, 0, Math.sin(a) * rad); const H = (0.4 + 0.9 * t) * (s === 0 ? 0.01 : 1) * (0.85 + c.r() * 0.3);
    const top = base.clone().add(c.V(Math.cos(a) * 0.05, H, Math.sin(a) * 0.05)); c.tube([base, base.clone().add(c.V(0, H * 0.5, 0)), top], 0.01, s === 6 ? '#d8bf5c' : '#9bbf5a', 6);
    for (let k = 0; k < 2; k++) c.leaf(H * 0.55, 0.05, 0.8, base.clone().add(c.V(0, H * (0.15 + k * 0.2), 0)), a + k * 3, 0.45, s === 6 ? 0.1 : 0);
    if (s >= 4) { const ec = s === 4 ? '#b6cf6b' : s === 5 ? '#d2c561' : '#e1b94a'; const e = c.ball(0.03, ec, top.clone().add(c.V(0, 0.1, 0)), [1, 4.2, 1]); if (s >= 5) for (let k = 0; k < 6; k++) c.tube([top.clone().add(c.V(0, 0.1 + k * 0.01, 0)), top.clone().add(c.V(Math.cos(a + k) * 0.03, 0.3, Math.sin(a + k) * 0.03))], 0.002, '#d9c36a', 4); if (i === 0) c.hot.fruit = top.clone().add(c.V(0, 0.2, 0)); } }
  c.hot.leaf = c.V(0.1, 0.5 * (0.4 + t), 0.1); c.hot.stem = c.V(0, 0.2, 0); c.hot.root = c.V(0.2, -0.35, 0); c.hot.fruit ||= c.V(0, 0.5 + 0.9 * t, 0);
};
B.maize = (c, s) => {
  const t = stageT[s]; const H = 2.3 * Math.max(0.01, t) * (s === 0 ? 0.05 : 1); c.roots(10, 0.8, 0.7);
  if (s >= 1) { const pts = [c.V(0, 0, 0), c.V(0.02, H * 0.5, 0), c.V(0, H, 0.02)]; c.tube(pts, 0.05 + 0.04 * t, s === 6 ? '#bda24f' : '#7ab44f', 16);
    const nl = [0, 3, 5, 9, 11, 11, 11][s]; for (let i = 0; i < nl; i++) { const y = H * (0.12 + 0.75 * (i / Math.max(nl - 1, 1))); c.leaf(1.0 * (0.6 + 0.5 * t), 0.2, 1.3, c.V(0, y, 0), i * 2.5, 0.8 - (i / nl) * 0.2, s === 6 ? 0.1 : 0); }
    if (s >= 4) { for (let k = 0; k < 7; k++) { const a = k * 0.9; c.tube([c.V(0, H, 0), c.V(Math.cos(a) * 0.12, H + 0.14, Math.sin(a) * 0.12), c.V(Math.cos(a) * 0.3, H + 0.1, Math.sin(a) * 0.3)], 0.008, '#e9d77c', 6); } }
    if (s >= 4) { const cy = H * 0.6; const cc = s === 4 ? '#b8d58a' : s === 5 ? '#e5d36c' : '#e8b73c'; const cb = c.ball(0.075, cc, c.V(0.14, cy, 0.06), [1, 2.8 + (s - 4) * 0.5, 1]); cb.rotation.z = -0.5; if (s <= 5) { const hk = c.ball(0.09, '#8fc36b', c.V(0.14, cy, 0.06), [1, 3.2, 1]); hk.rotation.z = -0.5; hk.material.transparent = true; hk.material.opacity = 0.85; } c.hot.fruit = c.V(0.22, cy + 0.12, 0.06); } }
  else c.ball(0.05, '#e0b84a', c.V(0, 0.04, 0), [1, 0.7, 0.7]);
  c.hot.leaf = c.V(0.5, H * 0.55 + 0.1, 0); c.hot.stem = c.V(0.06, H * 0.3, 0); c.hot.root = c.V(0.25, -0.5, 0); c.hot.fruit ||= c.V(0, H, 0);
};
B.sugarcane = (c, s) => {
  const t = stageT[s]; c.roots(10, 0.8, 0.7); const n = [1, 1, 3, 5, 6, 6, 6][s]; const H0 = 2.6 * Math.max(0.01, t);
  for (let i = 0; i < n; i++) { const a = (i / n) * 6.28, rad = n === 1 ? 0 : 0.14; const bx = Math.cos(a) * rad, bz = Math.sin(a) * rad; const H = H0 * (0.85 + c.r() * 0.2) * (s === 0 ? 0.05 : 1);
    const cc = s === 6 ? '#b3a24a' : s >= 4 ? '#8fb85a' : '#6fb04a'; c.tube([c.V(bx, 0, bz), c.V(bx + 0.03, H * 0.5, bz), c.V(bx, H, bz + 0.03)], 0.045, cc, 12);
    for (let k = 1; k < 8; k++) c.ball(0.052, '#5f7f3c', c.V(bx, (H * k) / 8, bz), [1, 0.18, 1]);
    for (let k = 0; k < 9; k++) c.leaf(1.1 * (0.5 + 0.6 * t), 0.09, 1.1 + c.r() * 0.5, c.V(bx, H * (0.75 + 0.25 * (k / 9)), bz), k * 0.9 + a, 0.7 + c.r() * 0.3, s === 6 ? 0.1 : 0); }
  c.hot.leaf = c.V(0.5, H0 * 0.95, 0); c.hot.stem = c.V(0.1, H0 * 0.4, 0.1); c.hot.root = c.V(0.2, -0.5, 0); c.hot.fruit = c.V(0.12, H0 * 0.6, 0.05);
};
B.banana = (c, s) => {
  const t = stageT[s]; const H = 1.7 * Math.max(0.02, t) * (s === 0 ? 0.1 : 1); c.roots(10, 0.7, 0.8, '#d6c9a8');
  if (s === 0) { c.ball(0.15, '#c9a779', c.V(0, 0.08, 0), [1, 0.8, 1]); }
  else { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.1 + 0.08 * t, 0.17 + 0.12 * t, H, 14), std(s === 6 ? '#a8b85a' : '#92c05a')); m.position.y = H / 2; c.add(m);
    const nl = [0, 2, 3, 7, 8, 8, 6][s]; for (let i = 0; i < nl; i++) c.leaf(1.5 * (0.5 + 0.6 * t), 0.5 * (0.6 + 0.5 * t), 1.4, c.V(0, H * 0.97, 0), i * 2.4, 0.95 - i * 0.04, s === 6 ? 0.12 : 0);
    if (s >= 4) { const by = H * 0.9; const stalk = [c.V(0, H, 0), c.V(0.2, H * 1.0, 0), c.V(0.38, by * 0.9, 0), c.V(0.4, by * 0.62, 0)]; c.tube(stalk, 0.025, '#6d8f3c', 12);
      if (s === 4) { const bud = c.ball(0.1, '#7a2a55', c.V(0.42, by * 0.55, 0), [1, 1.9, 1]); bud.rotation.z = 0.1; c.hot.fruit = c.V(0.5, by * 0.55, 0); }
      else { const fc = s === 5 ? '#8dc455' : '#f0cf3a'; for (let h = 0; h < 6; h++) for (let f = 0; f < 7; f++) { const f1 = c.ball(0.034, fc, c.V(0.4 + Math.cos(h * 1.05) * 0.12 + f * 0.012, by * 0.62 - h * 0.075 - 0.02, Math.sin(h * 1.05) * 0.12 + (f - 3) * 0.035), [1, 3.2, 1]); f1.rotation.x = 0.2 * (f - 3); f1.rotation.z = 0.15; } c.hot.fruit = c.V(0.62, by * 0.5, 0); } } }
  c.hot.leaf = c.V(0.7, H + 0.35, 0); c.hot.stem = c.V(0.17, H * 0.45, 0); c.hot.root = c.V(0.3, -0.4, 0.1); c.hot.fruit ||= c.V(0.1, H, 0);
};
function bush(c, s, o) {
  const t = stageT[s]; const H = o.h * Math.max(0.02, t) * (s === 0 ? 0.05 : 1); c.roots(9, 0.8, 0.6);
  if (s === 0) { c.ball(0.05, '#caa66a', c.V(0, 0.03, 0), [1.2, 0.8, 0.8]); return H; }
  c.tube([c.V(0, 0, 0), c.V(0.03, H * 0.5, 0), c.V(0, H, 0.02)], 0.022 + 0.02 * t, s === 6 ? '#8a7a45' : '#6ba04a', 12);
  const nb = [0, 1, 3, o.nb, o.nb, o.nb, o.nb][s];
  for (let i = 0; i < nb; i++) { const y = H * (0.18 + 0.75 * (i / Math.max(nb - 1, 1))); const a = i * 2.4 + c.r(); const bl = (0.28 + 0.4 * t) * o.bl; const tip = c.V(Math.cos(a) * bl, y + 0.12 * c.r(), Math.sin(a) * bl); c.tube([c.V(0, y, 0), tip.clone().multiplyScalar(0.55).add(c.V(0, 0.05, 0)), tip], 0.012, '#6ba04a', 8);
    for (let k = 0; k < o.lpb; k++) { const u = (k + 1) / (o.lpb + 0.3); const pos = c.V(tip.x * u, y + (tip.y - y) * u + 0.02, tip.z * u); const ls = o.leaf * (0.45 + 0.6 * t) * (1 - u * 0.25); for (let q = 0; q < o.lobes; q++) c.leaf(ls, ls * o.lw, 0.6, pos, a + (q - (o.lobes - 1) / 2) * (o.lobes > 3 ? 1.1 : 0.9) + k, 0.9 + c.r() * 0.2, s === 6 ? 0.08 : 0); }
    if (s >= 3 && o.fruit) o.fruit(c, s, tip, y, i); }
  c.hot.leaf = c.V(0.4, H * 0.55, 0.2); c.hot.stem = c.V(0.03, H * 0.3, 0); c.hot.root = c.V(0.25, -0.45, 0); c.hot.fruit ||= c.V(0.3, H * 0.7, 0.2); return H;
}
B.tomato = (c, s) => bush(c, s, { h: 1.3, nb: 8, bl: 0.9, lpb: 3, lobes: 3, leaf: 0.34, lw: 0.4,
  fruit: (c, s, tip, y, i) => { if (s === 3 && i % 3) return; const col = s === 3 ? '#f3d33a' : s === 4 ? '#8bc051' : s === 5 ? '#d9a33a' : '#d8341f'; if (s === 3) { c.ball(0.025, '#f7d83a', tip, [1, 0.5, 1]); return; } const sz = s === 4 ? 0.05 : 0.085; for (let k = 0; k < 2; k++) c.ball(sz, s === 5 && k ? '#d8341f' : col, tip.clone().add(c.V(k * 0.07 - 0.03, -0.1 - k * 0.05, k * 0.03)), [1, 0.92, 1]); c.hot.fruit = tip.clone().add(c.V(0, -0.1, 0.1)); } });
B.chilli = (c, s) => bush(c, s, { h: 1.0, nb: 9, bl: 0.7, lpb: 3, lobes: 1, leaf: 0.3, lw: 0.55,
  fruit: (c, s, tip, y, i) => { if (s === 3) return; if (s === 4) { c.ball(0.02, '#ffffff', tip.clone().add(c.V(0, -0.02, 0)), [1.2, 0.5, 1.2]); return; } const fc = s === 5 ? '#4f9a3a' : '#d6281c'; const n = s === 5 ? 1 : 2; for (let k = 0; k < n; k++) { const m = c.cone(0.03, 0.2 + 0.05 * k, fc, tip.clone().add(c.V(k * 0.05, -0.15, k * 0.02))); m.rotation.x = Math.PI; m.rotation.z = 0.15; } c.hot.fruit = tip.clone().add(c.V(0, -0.15, 0.08)); } });
B.groundnut = (c, s) => { const H = bush(c, s, { h: 0.55, nb: 9, bl: 0.9, lpb: 3, lobes: 4, leaf: 0.17, lw: 0.55,
  fruit: (c, s, tip, y, i) => { if (s === 3 || s === 4) { if (i % 2 === 0) c.ball(0.025, '#f5c71a', tip.clone().add(c.V(0, 0.02, 0)), [1.2, 0.5, 1.2]); } } });
  if (s >= 5) for (let i = 0; i < 9; i++) { const a = i * 0.72, r = 0.12 + (i % 3) * 0.1; const p = c.V(Math.cos(a) * r, -0.12 - (i % 3) * 0.08, Math.sin(a) * r); c.tube([c.V(Math.cos(a) * 0.05, 0.02, Math.sin(a) * 0.05), c.V(Math.cos(a) * r * 0.9, 0.04, Math.sin(a) * r * 0.9), p], 0.006, '#9a7a4a', 6); const pod = c.ball(0.045, s === 6 ? '#d9b47a' : '#e2cba0', p.clone().add(c.V(0, -0.03, 0)), [1, 1.7, 1]); pod.rotation.z = a; c.hot.fruit = p.clone().add(c.V(0, -0.03, 0)); } };
B.cotton = (c, s) => bush(c, s, { h: 1.2, nb: 9, bl: 0.7, lpb: 2, lobes: 5, leaf: 0.2, lw: 0.35,
  fruit: (c, s, tip, y, i) => { if (s < 4) return; if (s === 4) { c.ball(0.04, '#f5e6d8', tip.clone().add(c.V(0, 0.02, 0)), [1, 0.7, 1]); return; } if (s === 5) { c.ball(0.055, '#6aa84a', tip.clone().add(c.V(0, -0.05, 0)), [1, 1.2, 1]); c.hot.fruit = tip.clone().add(c.V(0, -0.05, 0.05)); return; } c.ball(0.05, '#6b4a2b', tip.clone().add(c.V(0, -0.05, 0)), [1, 0.9, 1]); for (let k = 0; k < 6; k++) c.ball(0.045, '#ffffff', tip.clone().add(c.V(Math.cos(k) * 0.04, -0.01 + (k % 2) * 0.04, Math.sin(k) * 0.04)), [1, 1, 1], undefined, { roughness: 1 }); c.hot.fruit = tip.clone().add(c.V(0, 0.02, 0.07)); } });
B.turmeric = (c, s) => {
  const t = stageT[s]; const n = [0, 1, 3, 7, 9, 9, 7][s]; const yel = s === 6 ? 0.1 : 0;
  for (let i = 0; i < n; i++) { const a = (i / n) * 6.28 + c.r() * 0.4, rad = 0.05 + c.r() * 0.12; const base = c.V(Math.cos(a) * rad, 0, Math.sin(a) * rad); const L = 0.9 * (0.4 + 0.8 * t); c.tube([base, base.clone().add(c.V(0, L * 0.3, 0))], 0.012, '#8bbf59', 5); c.leaf(L, 0.22, 0.7, base.clone().add(c.V(0, L * 0.25, 0)), a, 0.28 + c.r() * 0.2, yel); }
  if (s >= 4 && s <= 5) { c.tube([c.V(0, 0, 0), c.V(0, 0.55, 0)], 0.015, '#8bbf59', 4); for (let k = 0; k < 8; k++) c.cone(0.045, 0.1, k < 5 ? '#e9f0d3' : '#e8a3b6', c.V(0.02 * Math.cos(k), 0.58 + k * 0.035, 0.02 * Math.sin(k))); c.hot.flower = c.V(0.1, 0.8, 0); }
  const rc = '#e0a31c'; const rn = [0, 1, 2, 5, 6, 8, 9][s]; for (let i = 0; i < rn; i++) { const a = i * 0.9; const rhz = c.ball(0.065 * (0.5 + 0.5 * t), rc, c.V(Math.cos(a) * 0.14, -0.06 - 0.02 * (i % 3), Math.sin(a) * 0.14), [1, 0.8, 2.2]); rhz.rotation.y = a; for (let f = 0; f < 2; f++) { const fg = c.ball(0.035, '#d8981a', c.V(Math.cos(a) * 0.2 + f * 0.05, -0.16 - f * 0.05, Math.sin(a) * 0.2), [1, 0.8, 2.3]); fg.rotation.y = a + 0.7; } }
  c.hot.leaf = c.V(0.3, 0.55 * (0.4 + t), 0.1); c.hot.stem = c.V(0, 0.15, 0); c.hot.root = c.V(0.2, -0.2, 0.1); c.hot.fruit = c.V(0.15, -0.15, 0.1);
};
B.mango = (c, s) => {
  const t = stageT[s]; const H = 2.2 * Math.max(0.03, Math.pow(t, 0.8)) * (s === 0 ? 0.05 : 1);
  if (s === 0) { c.ball(0.1, '#7a5a3a', c.V(0, 0.05, 0), [1.4, 0.8, 0.9]); }
  else { c.tube([c.V(0, 0, 0), c.V(0.03, H * 0.4, 0), c.V(0, H * 0.7, 0.02)], 0.05 + 0.1 * t, '#6b4f36', 12); c.roots(9, 0.9, 0.9, '#b69a74');
    const nb = [0, 0, 3, 6, 7, 7, 7][s]; const lc = s === 6 ? '#3f8a3f' : '#2f7d3a'; const canopy = [];
    for (let i = 0; i < nb; i++) { const a = i * 1.1; const r = 0.45 + 0.5 * t; const p = c.V(Math.cos(a) * r, H * (0.72 + 0.12 * Math.sin(i * 2)), Math.sin(a) * r); c.tube([c.V(0, H * 0.62, 0), p.clone().multiplyScalar(0.5).add(c.V(0, H * 0.36, 0)), p], 0.035, '#6b4f36', 8); canopy.push(p);
      const cb = c.ball(0.4 + 0.3 * t, lc, p.clone().add(c.V(0, 0.08, 0)), [1, 0.75, 1]); cb.material.color.offsetHSL((c.r() - 0.5) * 0.04, 0, (c.r() - 0.5) * 0.06); if (c.sick) cb.material.color.lerp(new THREE.Color('#b7a13a'), 0.45); }
    if (nb === 0) c.leaf(0.5, 0.15, 0.5, c.V(0, H, 0), 0, 0.4);
    if (nb === 0) c.leaf(0.4, 0.13, 0.5, c.V(0, H * 0.8, 0), 2, 0.5);
    if (s >= 4) canopy.forEach((p, i) => { if (s === 4) { for (let k = 0; k < 7; k++) c.ball(0.025, '#f3e6a0', p.clone().add(c.V(Math.cos(k * 1.3) * 0.25, 0.4 + (k % 2) * 0.05, Math.sin(k * 1.3) * 0.25)), [1, 1, 1]); return; } const fc = s === 5 ? '#6faa3e' : i % 2 ? '#f0a420' : '#e8c03a'; const n = s === 5 ? 2 : 2; for (let k = 0; k < n; k++) { const f = c.ball(0.1, fc, p.clone().add(c.V(Math.cos(k * 3 + i) * 0.28, -0.35, Math.sin(k * 3 + i) * 0.28)), [0.95, 1.25, 0.8]); f.rotation.z = 0.3; c.hot.fruit = f.position.clone().add(c.V(0.1, 0, 0.12)); } });
    c.hot.leaf = c.V(0.9 * (0.4 + 0.6 * t), H * 0.85 + 0.2, 0.3); c.hot.stem = c.V(0.12, H * 0.25, 0); c.hot.root = c.V(0.4, -0.5, 0.1); }
  c.hot.fruit ||= c.V(0.3, H, 0.2); c.hot.leaf ||= c.V(0.2, H, 0); c.hot.stem ||= c.V(0, 0.1, 0); c.hot.root ||= c.V(0.2, -0.3, 0);
};

/* ---------- viewer ---------- */
export async function mountLab(container, { onSelect, onReady } = {}) {
  const low = lowEnd(); const calm = reduced();
  const canvas = document.createElement('canvas'); container.prepend(canvas);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !low, alpha: true }); renderer.setPixelRatio(Math.min(devicePixelRatio || 1, low ? 1.5 : 2));
  renderer.shadowMap.enabled = !low; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  const scene = new THREE.Scene(); const cam = new THREE.PerspectiveCamera(42, 1, 0.05, 80); const HOME = V(2.6, 1.9, 3.6); cam.position.copy(HOME);
  scene.add(new THREE.HemisphereLight('#dff2ff', '#3d5a35', 0.9));
  const sun = new THREE.DirectionalLight('#fff3d6', 2.3); sun.position.set(3, 5, 2.5); sun.castShadow = !low; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 4, bottom: -2, near: 0.5, far: 14 }); sun.shadow.bias = -0.0006; scene.add(sun);
  const rim = new THREE.DirectionalLight('#9ad7ff', 0.7); rim.position.set(-4, 2, -3); scene.add(rim);
  if (!low) { try { const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js'); const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.45; } catch {} }
  const soil = new THREE.Group();
  const top = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 0.06, 48), std('#5b3f27', { roughness: 1 })); top.position.y = -0.03; top.receiveShadow = true;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.55, 1.0, 48, 1, true), new THREE.MeshStandardMaterial({ color: '#7a5636', transparent: true, opacity: 0.32, side: THREE.DoubleSide, roughness: 1 })); body.position.y = -0.56;
  const bottom = new THREE.Mesh(new THREE.CircleGeometry(1.55, 48), std('#2a1c10')); bottom.rotation.x = -Math.PI / 2; bottom.position.y = -1.06;
  const shadowPlane = new THREE.Mesh(new THREE.CircleGeometry(1.7, 40), new THREE.ShadowMaterial({ opacity: 0.35 })); shadowPlane.rotation.x = -Math.PI / 2; shadowPlane.position.y = 0.002; shadowPlane.receiveShadow = true;
  soil.add(top, body, bottom, shadowPlane); scene.add(soil);
  const controls = new OrbitControls(cam, canvas); Object.assign(controls, { enableDamping: true, dampingFactor: 0.07, minDistance: 1.2, maxDistance: 9, maxPolarAngle: Math.PI * 0.62, target: V(0, 0.9, 0), autoRotate: !calm, autoRotateSpeed: 0.7, screenSpacePanning: true }); controls.update();
  let plantGroup = null, hot = {}, cur = { id: 'rice', stage: 3, sick: false }, spawnT = 1; const labels = {}; const overlay = container.querySelector('.overlay');
  const tweens = { cam: null };
  function build() {
    if (plantGroup) { scene.remove(plantGroup); plantGroup.traverse((o) => { o.geometry && o.geometry.dispose(); }); }
    const c = Ctx(cur.sick, 1000 + cur.id.length * 77 + cur.id.charCodeAt(0)); B[cur.id](c, cur.stage);
    plantGroup = c.root; hot = c.hot; scene.add(plantGroup); spawnT = 0;
    const box = new THREE.Box3().setFromObject(plantGroup); const hgt = Math.max(0.5, box.max.y); controls.maxDistance = 9;
    return hgt;
  }
  function frameCamera(animate = true) { const box = new THREE.Box3().setFromObject(plantGroup); const h = Math.max(0.6, box.max.y); const tgt = V(0, Math.max(0.3, h * 0.45), 0); const dist = Math.max(2.8, h * 2.5 + 1.2); const to = V(dist * 0.62, h * 0.8 + 0.8, dist * 0.85); tweens.cam = animate && !calm ? { t: 0, from: cam.position.clone(), to, tf: controls.target.clone(), tt: tgt } : null; if (!tweens.cam) { cam.position.copy(to); controls.target.copy(tgt); } }
  const PARTS = ['leaf', 'stem', 'fruit', 'root'];
  function ensureLabels() { if (!overlay) return; overlay.querySelectorAll('.hot').forEach((e) => e.remove()); PARTS.forEach((p, i) => { const b = document.createElement('button'); b.className = 'hot'; b.textContent = i + 1; b.dataset.part = p; b.setAttribute('aria-label', p); b.onclick = () => onSelect && onSelect(p); overlay.appendChild(b); labels[p] = b; }); }
  ensureLabels();
  const resize = () => { const w = container.clientWidth, h = container.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  const ro = new ResizeObserver(resize); ro.observe(container); resize();
  const tmp = V(0, 0, 0); let raf = 0, running = false, visible = true;
  function frame() {
    raf = 0; if (!running) return;
    if (spawnT < 1) { spawnT = Math.min(1, spawnT + 0.045); const k = 1 - Math.pow(1 - spawnT, 3); plantGroup.scale.setScalar(0.82 + 0.18 * k); }
    if (tweens.cam) { const tw = tweens.cam; tw.t = Math.min(1, tw.t + 0.04); const k = 1 - Math.pow(1 - tw.t, 3); cam.position.lerpVectors(tw.from, tw.to, k); controls.target.lerpVectors(tw.tf, tw.tt, k); if (tw.t >= 1) tweens.cam = null; }
    controls.update(); renderer.render(scene, cam);
    const w = container.clientWidth, h = container.clientHeight;
    PARTS.forEach((p) => { const el = labels[p]; if (!el) return; const pt = hot[p]; if (!pt) { el.style.display = 'none'; return; } tmp.copy(pt).project(cam); el.style.display = tmp.z > 1 ? 'none' : ''; el.style.left = ((tmp.x * 0.5 + 0.5) * w) + 'px'; el.style.top = ((-tmp.y * 0.5 + 0.5) * h) + 'px'; });
    raf = requestAnimationFrame(frame);
  }
  const start = () => { if (running || !visible || document.hidden) return; running = true; raf = requestAnimationFrame(frame); }; const stop = () => { running = false; cancelAnimationFrame(raf); };
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); }); io.observe(container);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  controls.addEventListener('start', () => { controls.autoRotate = false; });
  build(); frameCamera(false); start(); onReady && onReady();
  return {
    setPlant(id) { cur.id = id; build(); frameCamera(); controls.autoRotate = !calm; },
    setStage(i) { cur.stage = i; build(); },
    setSick(v) { cur.sick = v; build(); },
    reset() { frameCamera(true); controls.autoRotate = !calm; },
    fullscreen() { const el = container; if (document.fullscreenElement) document.exitFullscreen(); else (el.requestFullscreen || el.webkitRequestFullscreen)?.call(el); },
    get state() { return { ...cur }; },
    dispose() { stop(); io.disconnect(); ro.disconnect(); controls.dispose(); renderer.dispose(); canvas.remove(); }
  };
}
