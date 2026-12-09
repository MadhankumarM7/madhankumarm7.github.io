// Human + AI hologram hero (Three.js). Desktop-only enhancement; the still image stays as fallback.
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
export async function mountHologram(host, imgUrl, onReady, opts = {}) {
const ACC = new T.Color('#22E5C9'), ACC_L = new T.Color('#BFFBF1');
const canvas = document.createElement('canvas'); canvas.className = 'holo-canvas'; canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'; canvas.setAttribute('aria-hidden','true'); host.appendChild(canvas);
const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75)); renderer.setClearColor(0x000000, 0);
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(32, 1, 0.05, 50);
const target = new T.Vector3(0.04, -0.06, 0.2);
const img = new Image(); img.decoding='async';

await new Promise((res, rej) => { img.onload = res; img.onerror = () => rej(new Error('portrait failed to load')); img.src = imgUrl; });
const D = 1932, mkC = () => { const c = document.createElement('canvas'); c.width = c.height = D; return [c, c.getContext('2d', { willReadFrequently: true })]; };
const [cv, cx] = mkC(); cx.drawImage(img, 0, 0, D, D);
const px = cx.getImageData(0, 0, D, D).data;
const at = (x, y) => { x = Math.max(0, Math.min(D - 1, x | 0)); y = Math.max(0, Math.min(D - 1, y | 0)); const i = (y * D + x) * 4; return [px[i] / 255, px[i + 1] / 255, px[i + 2] / 255]; };
const SIL = [[930,312],[1040,322],[1130,362],[1198,420],[1248,486],[1272,566],[1268,650],[1258,712],[1276,742],[1280,800],[1264,862],[1236,892],[1210,890],[1192,958],[1166,1028],[1176,1078],[1272,1148],[1400,1208],[1498,1250],[1548,1300],[1566,1380],[1580,1700],[450,1700],[466,1440],[516,1300],[566,1256],[656,1198],[742,1150],[792,1108],[798,1072],[762,1010],[724,934],[704,884],[688,860],[674,800],[680,744],[702,722],[690,680],[670,600],[682,520],[722,442],[792,372],[862,330]];
const drawSil = (ctx) => { ctx.save(); ctx.beginPath(); ctx.arc(966, 966, 684, 0, Math.PI * 2); ctx.clip(); ctx.beginPath();
  const n = SIL.length, m = i => [(SIL[i % n][0] + SIL[(i + 1) % n][0]) / 2, (SIL[i % n][1] + SIL[(i + 1) % n][1]) / 2];
  ctx.moveTo(...m(0)); for (let i = 1; i <= n; i++) ctx.quadraticCurveTo(SIL[i % n][0], SIL[i % n][1], ...m(i));
  ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore(); };
const blurMask = r => { const [c0, x0] = mkC(); drawSil(x0); const [c1, x1] = mkC(); x1.filter = 'blur(' + r + 'px)'; x1.drawImage(c0, 0, 0); const d = x1.getImageData(0, 0, D, D).data;
  return (x, y) => { x = Math.max(0, Math.min(D - 1, x | 0)); y = Math.max(0, Math.min(D - 1, y | 0)); return d[(y * D + x) * 4] / 255; }; };
const mEdge = blurMask(3), mMid = blurMask(22), mBig = blurMask(80);
const HX = 962, HY = 712, NOSE = [905, 872], NS = 0.9;
const g2 = (x, y, a, b, sx, sy) => Math.exp(-(((x - a) / sx) ** 2 + ((y - b) / sy) ** 2) / 2);
const ss = (a, b, t) => { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
const smax = (a, b, k = 30) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * 0.25; };
const bodyHW = y => 170 + 380 * ss(1120, 1340, Math.min(y, 1340));
function depth(x, y) {
  const he = 1 - ((x - HX) / 300) ** 2 - ((y - HY) / 400) ** 2;
  const head = he > 0 ? 260 * Math.pow(he, 0.5) : 0;
  const ne = 1 - ((x - 985) / 175) ** 2;
  const neck = (y > 960 && ne > 0) ? 165 * Math.sqrt(ne) * ss(960, 1060, y) : 0;
  const be = 1 - ((x - 1010) / bodyHW(y)) ** 2;
  const body = be > 0 ? 160 * Math.sqrt(be) * ss(1100, 1220, y) : 0;
  let d = smax(smax(smax(head, neck, 40), body, 50), 130 * Math.sqrt(mBig(x, y)), 40);
  const f = ss(0, 0.25, he);
  d += f * (g2(x, y, NOSE[0], NOSE[1], 46 * NS, 40 * NS) * 40 * NS + g2(x, y, 910, 805, 30 * NS, 62 * NS) * 20 * NS
    + g2(x, y, 925, 700, 180, 26) * 10 - g2(x, y, 820, 752, 48, 26) * 18 - g2(x, y, 1025, 752, 48, 26) * 18
    + g2(x, y, 790, 870, 60, 50) * 10 + g2(x, y, 1100, 870, 60, 50) * 10 + g2(x, y, 920, 955, 80, 22) * 10 + g2(x, y, 930, 1062, 70, 36) * 14);
  d += g2(x, y, 960, 440, 260, 120) * 26 * ss(-0.25, 0.05, he);
  return d * Math.sqrt(ss(0.0, 0.7, mMid(x, y)));
}
const noseUV = (x, y) => { const w = g2(x, y, NOSE[0], NOSE[1], 85, 85), k = 1 + w * (1 / NS - 1); return [NOSE[0] + (x - NOSE[0]) * k, NOSE[1] + (y - NOSE[1]) * k]; };
const U = 1 / 695, W = (x, y, z) => [(x - 966) * U, -(y - 966) * U, z * U];
const X0 = 440, X1 = 1600, Y0 = 290, Y1 = 1660, SX = 400, SY = 470;
function surface(sign) {
  const pos = [], uv = [], al = [], idx = [], bc = [];
  for (let j = 0; j <= SY; j++) for (let i = 0; i <= SX; i++) {
    const x = X0 + (X1 - X0) * i / SX, y = Y0 + (Y1 - Y0) * j / SY;
    const z = sign > 0 ? depth(x, y) : -depth(x, y) * 0.62;
    const hb = ss(1060, 980, y); bc.push(0.075 * hb + 0.05 * (1 - hb), 0.062 * hb + 0.05 * (1 - hb), 0.055 * hb + 0.06 * (1 - hb));
    let qx = x, qy = y;
    if (sign < 0) { const t = Math.min(1, -z / 230), hb2 = ss(1080, 990, y);
      qx = x + ((HX + (x - HX) * (1 - 0.2 * t)) * hb2 + (1010 + (x - 1010) * (1 - 0.2 * t)) * (1 - hb2) - x);
      qy = y + (HY + (y - HY) * (1 - 0.1 * t) - y) * hb2; }
    pos.push(...W(qx, qy, z)); const [ux, uy] = noseUV(x, y); uv.push(ux / D, 1 - uy / D); al.push(mEdge(x, y) * ss(1660, 1560, y));
  }
  const w = SX + 1;
  for (let j = 0; j < SY; j++) for (let i = 0; i < SX; i++) { const p = j * w + i, q = [p, p + 1, p + w, p + w + 1];
    if (q.every(k => al[k] < 0.01)) continue; sign > 0 ? idx.push(q[0], q[2], q[1], q[1], q[2], q[3]) : idx.push(q[0], q[1], q[2], q[1], q[3], q[2]); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setAttribute('aAlpha', new T.Float32BufferAttribute(al, 1)); g.setAttribute('aCol', new T.Float32BufferAttribute(bc, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const tex = new T.Texture(img); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 16; tex.needsUpdate = true;
const AIX0 = (HX + 30 - 966) * U, AIX1 = (HX + 340 - 966) * U;
const uni = { uT: { value: 0 }, uReveal: { value: -2 }, uScan: { value: -3 }, uAI: { value: 1 }, uPx: { value: renderer.getPixelRatio() }, uBuild: { value: 0 }, uFade: { value: 0 },
  uTex: { value: tex }, uAcc: { value: ACC }, uAccL: { value: ACC_L }, uAIX: { value: new T.Vector2(AIX0, AIX1) }, uBack: { value: 0 } };
const vs = `attribute float aAlpha; attribute vec3 aCol; varying vec3 vCol; varying vec2 vUv; varying float vA; varying vec3 vP; varying vec3 vN; varying vec3 vV;
  uniform float uT;
  void main(){ vCol = aCol; vUv = uv; vA = aAlpha; vec3 p = position; p.z += sin(uT*1.3)*0.004*smoothstep(-0.25,-0.7,p.y);
    vP = p; vec4 mv = modelViewMatrix*vec4(p,1.0); vV = -mv.xyz; vN = normalMatrix*normal; gl_Position = projectionMatrix*mv; }`;
const fs = `uniform sampler2D uTex; uniform float uT, uReveal, uScan, uAI, uBack; uniform vec3 uAcc, uAccL; uniform vec2 uAIX;
  varying vec3 vCol; varying vec2 vUv; varying float vA; varying vec3 vP; varying vec3 vN; varying vec3 vV;
  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
  void main(){
    if (vA < 0.02) discard;
    float n = hash(floor(vP.xy*160.0));
    float edge = uReveal - vP.y + n*0.04;
    if (edge < 0.0) discard;
    vec3 col = texture2D(uTex, vUv).rgb;
    if (uBack < 0.5) col = pow(col, vec3(0.86)) * 1.28 + vec3(0.012,0.008,0.004);
    vec3 N = normalize(gl_FrontFacing ? vN : -vN), V = normalize(vV);
    float rim = pow(1.0 - clamp(abs(dot(N,V)),0.0,1.0), 3.0);
    float dif = clamp(dot(N, normalize(vec3(-0.4,0.5,0.8))),0.0,1.0);
    float fl = clamp(dot(N, normalize(vec3(0.0,0.25,1.0))),0.0,1.0);
    if (uBack > 0.5) col = vCol * (0.45 + 0.6*fl + 0.3*dif) + uAcc * 0.22 * rim;
    else col *= 0.86 + 0.14*dif;
    float ai = smoothstep(uAIX.x, uAIX.y, vP.x) * uAI;
    float lum = dot(col, vec3(0.299,0.587,0.114));
    col = mix(col, mix(uAcc*0.35, uAccL, smoothstep(0.05,0.7,lum)), ai*0.3);
    vec2 gq = abs(fract(vP.xy*38.0) - 0.5);
    col += uAcc * (1.0 - smoothstep(0.0, 0.035, min(gq.x, gq.y))) * ai * 0.35;
    if (uBack < 0.5) { float side = clamp(N.x*0.5+0.5, 0.0, 1.0); col += mix(vec3(0.95,0.72,0.5), vec3(0.62,0.7,0.95), side) * rim * 0.32; }
    col += uAccL * rim * ai * 0.5;
    col += uAccL * exp(-pow((vP.y-uScan)/0.012,2.0)) * 0.6;
    col += uAccL * (1.0 - smoothstep(0.0, 0.05, edge)) * 1.2;
    gl_FragColor = vec4(col, smoothstep(0.02, 0.5, vA)); }`;
const mkMat = back => new T.ShaderMaterial({ uniforms: back ? { ...uni, uBack: { value: 1 } } : uni, vertexShader: vs, fragmentShader: fs, transparent: true, side: T.DoubleSide });
const human = new T.Group(); human.name = 'human'; scene.add(human);
human.add(new T.Mesh(surface(1), mkMat(false)), new T.Mesh(surface(-1), mkMat(true)));
let rnd = 7; const rand = () => (rnd = (rnd * 16807) % 2147483647) / 2147483647;
const P = [], C = [], R = [], A = [], nodes = [];
for (let k = 0; k < 90000; k++) {
  const x = X0 + rand() * (X1 - X0), y = Y0 + rand() * (Y1 - Y0), m = mEdge(x, y) * ss(1660, 1560, y);
  if (m < 0.5) continue;
  const ai = ss(HX + 30, HX + 340, x), z = depth(x, y) + 2;
  P.push(...W(x, y, z)); const [ux, uy] = noseUV(x, y); C.push(...at(ux, uy)); R.push(rand()); A.push(ai);
  if (ai > 0.3 && rand() < 0.012) nodes.push(new T.Vector3(...W(x, y, z + 3)));
}
const N = P.length / 3, scatter = new Float32Array(N * 3);
for (let i = 0; i < N; i++) { const u = rand() * 2 - 1, t = rand() * Math.PI * 2, r = 1.4 + rand() * 1.8, s = Math.sqrt(1 - u * u);
  scatter.set([Math.cos(t) * s * r, u * r * 0.8, Math.sin(t) * s * r], i * 3); }
const geo = new T.BufferGeometry();
geo.setAttribute('position', new T.Float32BufferAttribute(P, 3));
geo.setAttribute('aScatter', new T.BufferAttribute(scatter, 3));
geo.setAttribute('aColor', new T.Float32BufferAttribute(C, 3));
geo.setAttribute('aRand', new T.Float32BufferAttribute(R, 1));
geo.setAttribute('aAI', new T.Float32BufferAttribute(A, 1));
const mat = new T.ShaderMaterial({ uniforms: uni, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
  vertexShader: `attribute vec3 aScatter; attribute vec3 aColor; attribute float aRand; attribute float aAI;
    uniform float uT, uBuild, uFade, uAI, uPx, uScan; uniform vec3 uAcc, uAccL; varying vec3 vC; varying float vA;
    void main(){
      float k = clamp((uBuild - aRand*0.45)/0.55, 0.0, 1.0); k = k*k*(3.0-2.0*k);
      vec3 p = mix(aScatter, position, k);
      p += vec3(sin(uT*0.9+aRand*40.0), cos(uT*0.7+aRand*30.0), 0.0)*0.003*aAI;
      p.z += sin(uT*1.3)*0.004*smoothstep(-0.25,-0.7,p.y);
      float keep = mix(1.0, aAI*uAI*step(aRand, 0.12), uFade);
      vC = mix(mix(uAcc, uAccL, aColor.r), uAccL, exp(-pow((p.y-uScan)/0.02,2.0)));
      vA = keep * mix(0.5, 0.75, k);
      vec4 mv = modelViewMatrix*vec4(p,1.0);
      gl_PointSize = 2.0*uPx*(4.2 / -mv.z);
      gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vC; varying float vA;
    void main(){ vec2 d = gl_PointCoord - 0.5; float r = dot(d,d); if (r > 0.25 || vA < 0.01) discard; gl_FragColor = vec4(vC*vA*smoothstep(0.25,0.05,r), 1.0); }` });
scene.add(new T.Points(geo, mat));
const seg = [];
nodes.forEach((p, i) => { nodes.map((q, j) => [p.distanceTo(q), j]).filter(([d, j]) => j > i && d < 0.14).sort((u, v) => u[0] - v[0]).slice(0, 2)
  .forEach(([, j]) => seg.push(p.x, p.y, p.z, nodes[j].x, nodes[j].y, nodes[j].z)); });
const lineMat = new T.LineBasicMaterial({ color: ACC_L, transparent: true, opacity: 0, depthWrite: false });
scene.add(new T.LineSegments(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(seg, 3)), lineMat));
const nodeMat = new T.PointsMaterial({ color: ACC_L, size: 0.012, transparent: true, opacity: 0, depthWrite: false });
scene.add(new T.Points(new T.BufferGeometry().setFromPoints(nodes), nodeMat));
const ring = new T.Mesh(new T.RingGeometry(0.66, 0.665, 160), new T.MeshBasicMaterial({ color: ACC, transparent: true, opacity: 0.35, side: T.DoubleSide }));
ring.rotation.x = -Math.PI / 2; ring.position.set(0.06, -1.0, 0.05); ring.scale.set(1, 0.55, 1); scene.add(ring);


// ---------- loop ----------
let t0 = performance.now(), aiOn = 1, visible = true, raf = 0; uni.uAI.value = 0;
const base = new T.Vector3(0.45, 0.05, 4.6), look = new T.Vector2(0, 0), want = new T.Vector2(0, 0);
const resize = () => { const r = host.getBoundingClientRect(); const w = Math.max(1, r.width), h = Math.max(1, r.height);
  renderer.setSize(w, h, false); camera.aspect = w / h; base.z = w < h * 0.95 ? 3.75 : 3.4; camera.updateProjectionMatrix(); };
new ResizeObserver(resize).observe(host); resize();
addEventListener('pointermove', e => { want.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1); }, { passive: true });
new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && !raf) raf = requestAnimationFrame(frame); }).observe(host);
let readyFired = false;
function frame(now) {
  raf = 0; if (!visible || document.hidden) return;
  const t = (now - t0) / 1000, cl = v => Math.min(1, Math.max(0, v));
  uni.uT.value = t; uni.uBuild.value = cl(t / 2.2);
  uni.uReveal.value = -1.1 + cl((t - 1.7) / 1.6) * 2.3;
  uni.uFade.value = cl((t - 3.0) / 1.0);
  uni.uScan.value = (t < 4 || opts.still) ? -3 : -1.05 + (((t - 4) % 7) / 7) * 2.2;
  uni.uAI.value += ((t > 3.2 ? aiOn : 0) - uni.uAI.value) * 0.05;
  const show = cl((t - 3.2) / 1) * uni.uAI.value; lineMat.opacity = 0.32 * show; nodeMat.opacity = 0.9 * show;
  look.lerp(want, 0.06);
  const a = Math.sin(t * 0.35) * 0.12 + look.x * 0.28;
  camera.position.set(target.x + Math.sin(a) * base.z, base.y - look.y * 0.25, target.z + Math.cos(a) * base.z);
  camera.lookAt(target); renderer.render(scene, camera);
  if (!readyFired && t > 0.15) { readyFired = true; onReady && onReady(); }
  raf = requestAnimationFrame(frame);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && visible && !raf) raf = requestAnimationFrame(frame); });
raf = requestAnimationFrame(frame);
return { replay: () => { t0 = performance.now(); } };
}
