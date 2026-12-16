// Cinematic 3D paddy-field hero. Procedural (no external models): instanced, wind-animated rice clumps,
// layered hills, sky shader, drifting clouds, pollen motes and a distant farmer. Pauses when off-screen / tab hidden.
import * as THREE from 'three';
import { reduced, lowEnd } from './ui.js';

const FOG = new THREE.Color('#bfe0d2');

function skyMesh() {
  const g = new THREE.SphereGeometry(400, 24, 16);
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { top: { value: new THREE.Color('#2a78a8') }, mid: { value: new THREE.Color('#9fd0d6') }, hor: { value: new THREE.Color('#f7dfa6') } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform vec3 top,mid,hor; varying vec3 vP; void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, mid, smoothstep(0.0,0.22,h)); c = mix(c, top, smoothstep(0.18,0.75,h)); gl_FragColor = vec4(c,1.); }'
  });
  return new THREE.Mesh(g, m);
}
function softTexture(kind) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  if (kind === 'sun') {
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,250,220,1)'); g.addColorStop(.18, 'rgba(255,236,170,.9)'); g.addColorStop(.5, 'rgba(255,214,120,.25)'); g.addColorStop(1, 'rgba(255,214,120,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  } else {
    for (let i = 0; i < 7; i++) { const cx = 30 + Math.random() * 68, cy = 50 + Math.random() * 28, r = 22 + Math.random() * 20; const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }
  }
  const t = new THREE.CanvasTexture(c); return t;
}
function hills(scene) {
  const layers = [{ z: -92, h: 13, col: '#7fae9c', a: 0.5 }, { z: -78, h: 10, col: '#5b9684', a: 0.8 }, { z: -62, h: 7, col: '#3f7d63', a: 1.3 }];
  layers.forEach((L, k) => {
    const g = new THREE.PlaneGeometry(260, L.h * 2, 90, 1); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { if (p.getY(i) > 0) { const x = p.getX(i); p.setY(i, L.h * (0.35 + 0.35 * Math.sin(x * 0.045 * L.a + k * 2) + 0.25 * Math.sin(x * 0.11 + k) + 0.12 * Math.sin(x * 0.27 * L.a))); } else p.setY(i, -2); }
    const m = new THREE.MeshBasicMaterial({ color: L.col, fog: false }); const mesh = new THREE.Mesh(g, m); mesh.position.set(0, -1.5, L.z); scene.add(mesh);
  });
}
function riceField(scene, low) {
  const sx = low ? 0.85 : 0.55, sz = low ? 0.8 : 0.48, per = low ? 3 : 5, xr = low ? 22 : 28, z0 = 5, z1 = low ? -40 : -56;
  const offs = [], rnd = [];
  for (let x = -xr; x <= xr; x += sx) for (let z = z0; z > z1; z -= sz) {
    // clump
    const cx = x + (Math.random() - 0.5) * 0.08, cz = z + (Math.random() - 0.5) * 0.12;
    for (let b = 0; b < per; b++) {
      offs.push(cx + (Math.random() - 0.5) * 0.14, 0, cz + (Math.random() - 0.5) * 0.14);
      rnd.push(0.9 + Math.random() * 0.55, Math.random(), Math.random(), 0.7 + Math.random() * 0.6);
    }
  }
  const n = offs.length / 3;
  const base = new THREE.BufferGeometry(); const lv = [0, 0.34, 0.68]; const pos = [];
  lv.forEach((y) => { const w = 0.05 * (1 - y * 0.85); pos.push(-w, y, 0, w, y, 0); }); pos.push(0, 1, 0.0);
  base.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); base.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4, 3, 5, 4, 4, 5, 6]);
  const g = new THREE.InstancedBufferGeometry(); g.index = base.index; g.setAttribute('position', base.attributes.position); g.instanceCount = n;
  g.setAttribute('offset', new THREE.InstancedBufferAttribute(new Float32Array(offs), 3)); g.setAttribute('rnd', new THREE.InstancedBufferAttribute(new Float32Array(rnd), 4));
  const mat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide, uniforms: { uTime: { value: 0 }, uWind: { value: 1 }, uFog: { value: FOG } },
    vertexShader: `attribute vec3 offset; attribute vec4 rnd; uniform float uTime,uWind; varying float vY,vHue,vD;
      void main(){ float h = position.y*rnd.x; vec3 p = vec3(position.x*rnd.w*2.4, h, 0.);
        float a = rnd.y*6.2831; float c=cos(a), s=sin(a); p = vec3(p.x*c - p.z*s, p.y, p.x*s + p.z*c);
        float w = sin(uTime*1.25 + offset.x*.22 + offset.z*.16 + rnd.y*2.) *.55 + sin(uTime*.62 + offset.z*.09 + offset.x*.05)*.45;
        float bend = position.y*position.y; p.x += w*.34*bend*rnd.x*uWind + (rnd.z-.5)*.35*bend; p.z += w*.12*bend*rnd.x*uWind + bend*.22;
        vec4 mv = modelViewMatrix*vec4(p+offset,1.); vD=-mv.z; vY=position.y; vHue=rnd.z; gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 uFog; varying float vY,vHue,vD;
      void main(){ vec3 b=vec3(.06,.26,.13), t=vec3(.58,.80,.30), g=vec3(.86,.76,.34); vec3 c=mix(b,t,vY); c=mix(c,g,smoothstep(.62,1.,vHue)*vY*.55);
        c *= .85 + .3*vY; float f=smoothstep(14.,86.,vD); c=mix(c,uFog,f*.92); gl_FragColor=vec4(c,1.); }`
  });
  const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; scene.add(mesh);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(300, 200), new THREE.MeshBasicMaterial({ color: '#173d22' })); ground.rotation.x = -Math.PI / 2; ground.position.set(0, -0.02, -60); scene.add(ground);
  return mat;
}
function farmer() {
  const g = new THREE.Group(); const dark = new THREE.MeshBasicMaterial({ color: '#16241a' }); const hatM = new THREE.MeshBasicMaterial({ color: '#2a2a1c' });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.9, 8), dark); body.position.y = 0.95;
  const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.55, 8), dark); legs.position.y = 0.28;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), dark); head.position.y = 1.55;
  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.22, 14), hatM); hat.position.y = 1.7;
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.7, 6), dark); arm.position.set(0.22, 1.1, 0); arm.rotation.z = 0.5;
  g.add(body, legs, head, hat, arm); g.userData.torso = [body, head, hat, arm]; return g;
}

export function mountHero(canvas, { onReady } = {}) {
  const low = lowEnd(); const calm = reduced();
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !low, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, low ? 1.4 : 2)); renderer.setClearColor(FOG);
  const scene = new THREE.Scene(); scene.add(skyMesh());
  const cam = new THREE.PerspectiveCamera(58, 1, 0.1, 600);
  hills(scene); const rice = riceField(scene, low);
  const sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTexture('sun'), blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); sun.scale.set(110, 110, 1); sun.position.set(-34, 22, -150); scene.add(sun);
  const clouds = []; const ct = softTexture('cloud');
  for (let i = 0; i < (low ? 5 : 9); i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ct, transparent: true, opacity: 0.55, depthWrite: false, fog: false })); s.scale.set(70 + Math.random() * 60, 26 + Math.random() * 14, 1); s.position.set(-150 + Math.random() * 300, 34 + Math.random() * 38, -170 - Math.random() * 60); s.userData.v = 0.6 + Math.random() * 0.8; clouds.push(s); scene.add(s); }
  const f = farmer(); f.position.set(-6.5, 0, -15); f.scale.setScalar(1.05); scene.add(f);
  const N = low ? 60 : 140; const pp = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pp[i * 3] = (Math.random() - 0.5) * 24; pp[i * 3 + 1] = Math.random() * 5; pp[i * 3 + 2] = 4 - Math.random() * 30; }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  const dot = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'); const g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })();
  const motes = new THREE.Points(pg, new THREE.PointsMaterial({ map: dot, alphaTest: 0.01, color: '#fff0b0', size: 0.07, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false })); scene.add(motes);

  let visible = true, running = false, raf = 0, t0 = performance.now(), last = 0, ready = false;
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 }; let scrollP = 0;
  const resize = () => { const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h < 0.8 ? 70 : 58; cam.updateProjectionMatrix(); };
  const onMove = (e) => { mouse.tx = (e.clientX / innerWidth - 0.5); mouse.ty = (e.clientY / innerHeight - 0.5); };
  const onScroll = () => { scrollP = Math.min(1, scrollY / (innerHeight * 0.9)); };
  addEventListener('resize', resize); addEventListener('pointermove', onMove, { passive: true }); addEventListener('scroll', onScroll, { passive: true }); resize();
  const ease = (x) => 1 - Math.pow(1 - x, 4);

  function frame(now) {
    raf = 0; if (!running) return;
    const el = (now - t0) / 1000;
    if (low && now - last < 33) { raf = requestAnimationFrame(frame); return; } last = now;
    const k = calm ? 1 : ease(Math.min(1, el / 2.6));
    mouse.x += (mouse.tx - mouse.x) * 0.05; mouse.y += (mouse.ty - mouse.y) * 0.05;
    cam.position.set(mouse.x * 1.6, 2.15 + (1 - k) * 2.4 + scrollP * 1.8 - mouse.y * 0.35, 6.5 + (1 - k) * 7 - scrollP * 3.5);
    cam.lookAt(mouse.x * 2.5, 1.55 + scrollP * 1.1, -22); cam.rotation.z = mouse.x * -0.012;
    rice.uniforms.uTime.value = calm ? 1 : el;
    clouds.forEach((c) => { c.position.x += c.userData.v * 0.012; if (c.position.x > 190) c.position.x = -190; });
    const a = pg.attributes.position.array; for (let i = 0; i < N; i++) { a[i * 3 + 1] += 0.004 + Math.sin(el + i) * 0.0015; a[i * 3] += Math.sin(el * 0.5 + i) * 0.003; if (a[i * 3 + 1] > 5.5) a[i * 3 + 1] = 0.2; } pg.attributes.position.needsUpdate = true;
    const sway = Math.sin(el * 0.8) * 0.06; f.rotation.z = sway * 0.4; f.userData.torso[3].rotation.z = 0.5 + Math.sin(el * 1.6) * 0.25;
    renderer.render(scene, cam);
    if (!ready) { ready = true; onReady && onReady(); }
    if (!calm) raf = requestAnimationFrame(frame);
  }
  const start = () => { if (running || !visible || document.hidden) return; running = true; if (!raf) raf = requestAnimationFrame(frame); };
  const stop = () => { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; };
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); }); io.observe(canvas);
  const vis = () => (document.hidden ? stop() : start()); document.addEventListener('visibilitychange', vis);
  start();
  return { dispose() { stop(); io.disconnect(); removeEventListener('resize', resize); removeEventListener('pointermove', onMove); removeEventListener('scroll', onScroll); document.removeEventListener('visibilitychange', vis); renderer.dispose(); scene.traverse((o) => { o.geometry && o.geometry.dispose(); }); } };
}
