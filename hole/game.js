(() => {
'use strict';

// ================= 基本設定 =================
const HALF = 80;               // マップの半径(-80..80)
const GAME_TIME = 120;         // 制限時間(秒)
const ROADS = [-64, -32, 0, 32, 64];
const BLOCKS = [-48, -16, 16, 48];
const COLORS = ['#ff4f8b', '#3fb6ff', '#7be05a', '#ffb02e', '#a66bff', '#ff6a3d', '#2fe0c8', '#f2f2f2'];
const BOT_NAMES = ['もぐもぐ', 'ぽっかり', 'くろまめ', 'ドーナツ', 'すいこみ', 'ブラック丸', 'ぱっくん'];
const LV_TABLE = [0, 8, 25, 60, 130, 260, 480, 800, 1250, 1900, 2800];

const $ = id => document.getElementById(id);
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = arr => arr[(Math.random() * arr.length) | 0];
const shuffle = arr => { for (let i = arr.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
const radiusFor = score => 0.9 + 0.14 * Math.sqrt(score);

// ================= レンダラー =================
const canvas = $('c');
// スマホ(タッチ端末)は最初から「省エネ」モード
const IS_MOBILE = window.matchMedia('(pointer:coarse)').matches;
let eco = IS_MOBILE;
try { const q = localStorage.getItem('marunomi_eco'); if (q !== null) eco = q === '1'; } catch (e) { /* なくても動く */ }
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !IS_MOBILE, stencil: true, powerPreference: 'low-power' });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.shadowMap.autoUpdate = false;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xbfe3ff);
scene.fog = new THREE.Fog(0xbfe3ff, 110, 260);

const camera = new THREE.PerspectiveCamera(50, 1, 0.5, 600);
const hemi = new THREE.HemisphereLight(0xffffff, 0x9aa6b8, 1.6);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff4e0, 2.4);
sun.castShadow = true;
function applyQuality() {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, eco ? 1.25 : 2));
  const size = eco ? 1024 : 2048;
  if (sun.shadow.mapSize.x !== size) {
    sun.shadow.mapSize.set(size, size);
    if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
  }
  const b = document.getElementById('eco');
  if (b) b.textContent = eco ? '🔋' : '✨';
  resize();
}
sun.shadow.bias = -0.0005;
sun.shadow.normalBias = 0.02;
scene.add(sun, sun.target);

function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = w < h ? 62 : 50;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
applyQuality();

// ================= ジオメトリ組み立て =================
const objMat = new THREE.MeshLambertMaterial({ vertexColors: true });
const fadeMat = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.32, depthWrite: false });
const tmpColor = new THREE.Color();

function part(geo, hex, x, y, z, ry) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  if (ry) g.rotateY(ry);
  g.translate(x, y, z);
  tmpColor.set(hex);
  const n = g.attributes.position.count;
  const col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { col[i * 3] = tmpColor.r; col[i * 3 + 1] = tmpColor.g; col[i * 3 + 2] = tmpColor.b; }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}
// y は底面の高さ
const box = (w, h, d, hex, x = 0, y = 0, z = 0, ry = 0) => part(new THREE.BoxGeometry(w, h, d), hex, x, y + h / 2, z, ry);
const cyl = (rt, rb, h, hex, x = 0, y = 0, z = 0, seg = 10) => part(new THREE.CylinderGeometry(rt, rb, h, seg), hex, x, y + h / 2, z, 0);
const ball = (r, hex, x = 0, y = 0, z = 0, detail = 1) => part(new THREE.IcosahedronGeometry(r, detail), hex, x, y, z, 0);
const cone = (r, h, hex, x = 0, y = 0, z = 0, seg = 8, ry = 0) => part(new THREE.ConeGeometry(r, h, seg), hex, x, y + h / 2, z, ry);

function merge(parts) {
  let total = 0;
  for (const p of parts) total += p.attributes.position.count;
  const pos = new Float32Array(total * 3), nor = new Float32Array(total * 3), col = new Float32Array(total * 3);
  let o = 0;
  for (const p of parts) {
    pos.set(p.attributes.position.array, o);
    nor.set(p.attributes.normal.array, o);
    col.set(p.attributes.color.array, o);
    o += p.attributes.position.count * 3;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.computeBoundingSphere();
  return g;
}

const geoCache = new Map();
function cached(key, fn) {
  if (!geoCache.has(key)) geoCache.set(key, merge(fn()));
  return geoCache.get(key);
}

// ---------- 街のモノ(r=足元の半径, h=高さ, pts=得点) ----------
const SHIRTS = ['#ff5d5d', '#4fa3ff', '#ffd23f', '#5ccf7a', '#c77dff', '#ff9f43', '#ffffff', '#ff7eb6'];
const PANTS = ['#2d3561', '#3b3b3b', '#6b4f3a', '#1f5f8b'];
const SKINS = ['#f6d1b1', '#e0ac85', '#a8724f'];
const CAR_COLORS = ['#e8453c', '#2f7de1', '#f5c518', '#f4f4f4', '#2b2b2b', '#36b37e', '#ff8c42', '#9b6dff'];

const TYPES = {
  person: v => ({
    r: 0.3, h: 1.3, pts: 1,
    geo: cached('person' + (v % 24), () => {
      const s = SHIRTS[v % SHIRTS.length], p = PANTS[v % PANTS.length], k = SKINS[v % SKINS.length];
      return [box(0.34, 0.5, 0.22, p), box(0.44, 0.48, 0.28, s, 0, 0.5), box(0.3, 0.3, 0.3, k, 0, 0.98), box(0.32, 0.1, 0.32, v % 3 ? '#3a2a1e' : '#e8c35a', 0, 1.24)];
    })
  }),
  cone: () => ({ r: 0.25, h: 0.6, pts: 1, geo: cached('cone', () => [box(0.5, 0.06, 0.5, '#ff7a1a'), cone(0.2, 0.55, '#ff7a1a', 0, 0.05), cyl(0.12, 0.15, 0.1, '#ffffff', 0, 0.26)]) }),
  hydrant: () => ({ r: 0.25, h: 0.7, pts: 1, geo: cached('hydrant', () => [cyl(0.16, 0.18, 0.55, '#e33b3b'), ball(0.16, '#e33b3b', 0, 0.58, 0, 0), box(0.46, 0.1, 0.1, '#c22d2d', 0, 0.35)]) }),
  bin: () => ({ r: 0.3, h: 0.8, pts: 2, geo: cached('bin', () => [cyl(0.27, 0.24, 0.72, '#3c8d5a'), cyl(0.3, 0.3, 0.08, '#2c6b43', 0, 0.72)]) }),
  crate: v => ({
    r: 0.4, h: 0.6, pts: 2,
    geo: cached('crate' + (v % 4), () => [box(0.75, 0.45, 0.55, '#b07a45'), box(0.65, 0.14, 0.45, ['#ff4d4d', '#ffb02e', '#7bd651', '#ffe14d'][v % 4], 0, 0.45)])
  }),
  lamp: () => ({ r: 0.25, h: 3.4, pts: 2, geo: cached('lamp', () => [cyl(0.2, 0.24, 0.2, '#454a55'), cyl(0.07, 0.07, 3.1, '#454a55', 0, 0.2), box(0.7, 0.12, 0.25, '#454a55', 0.28, 3.2), box(0.4, 0.08, 0.2, '#fff6c2', 0.42, 3.13)]) }),
  bench: () => ({ r: 0.85, h: 0.9, pts: 3, geo: cached('bench', () => [box(1.6, 0.1, 0.5, '#b5773e', 0, 0.42), box(1.6, 0.35, 0.08, '#b5773e', 0, 0.55, -0.22), box(0.08, 0.42, 0.45, '#3d3d3d', -0.65), box(0.08, 0.42, 0.45, '#3d3d3d', 0.65)]) }),
  vending: v => ({ r: 0.6, h: 1.9, pts: 5, geo: cached('vend' + (v % 3), () => [box(0.95, 1.85, 0.75, ['#e53935', '#1e88e5', '#f5f5f5'][v % 3]), box(0.7, 1.0, 0.05, '#cfe8ff', 0, 0.6, 0.38), box(0.3, 0.12, 0.05, '#222', 0, 0.25, 0.38)]) }),
  tree: v => ({
    r: 1.0, h: 3.2, pts: 5,
    geo: cached('tree' + (v % 2), () => v % 2
      ? [cyl(0.16, 0.2, 1.3, '#8a5a32'), ball(1.0, '#4fae4a', 0, 2.1, 0, 1), ball(0.6, '#62c45a', 0.3, 2.7, 0.2, 0)]
      : [cyl(0.16, 0.2, 0.8, '#8a5a32'), cone(1.0, 1.6, '#3f9a52', 0, 0.7), cone(0.75, 1.3, '#4fb662', 0, 1.6)])
  }),
  car: v => ({
    r: 1.85, h: 1.55, pts: 15,
    geo: cached('car' + (v % 8), () => {
      const c = CAR_COLORS[v % CAR_COLORS.length];
      const p = [box(3.6, 0.7, 1.7, c, 0, 0.3), box(2.0, 0.6, 1.5, c, -0.2, 1.0), box(2.05, 0.45, 1.55, '#bfe4ff', -0.2, 1.05), box(0.08, 0.2, 1.4, '#fff7b0', 1.8, 0.65)];
      for (const [x, z] of [[1.1, 0.8], [-1.1, 0.8], [1.1, -0.8], [-1.1, -0.8]]) p.push(part(new THREE.CylinderGeometry(0.32, 0.32, 0.25, 10).rotateX(Math.PI / 2), '#222', x, 0.32, z, 0));
      return p;
    })
  }),
  bus: v => ({
    r: 3.6, h: 3.0, pts: 45,
    geo: cached('bus' + (v % 3), () => {
      const c = ['#ffb300', '#2e9cf0', '#e94b4b'][v % 3];
      const p = [box(7.2, 2.3, 2.3, c, 0, 0.4), box(7.25, 0.7, 2.35, '#cfe8ff', 0, 1.5), box(7.0, 0.12, 2.1, '#f2f2f2', 0, 2.7)];
      for (const [x, z] of [[2.5, 1.1], [-2.5, 1.1], [2.5, -1.1], [-2.5, -1.1]]) p.push(part(new THREE.CylinderGeometry(0.45, 0.45, 0.3, 10).rotateX(Math.PI / 2), '#222', x, 0.45, z, 0));
      return p;
    })
  }),
  fountain: () => ({ r: 2.2, h: 2.4, pts: 35, geo: cached('fountain', () => [cyl(2.2, 2.3, 0.6, '#b9bcc4', 0, 0, 0, 20), cyl(1.9, 1.9, 0.05, '#5fc6ff', 0, 0.58, 0, 20), cyl(0.3, 0.4, 1.5, '#b9bcc4', 0, 0.6), cyl(0.9, 0.7, 0.25, '#b9bcc4', 0, 1.9, 0, 14), ball(0.35, '#9fe0ff', 0, 2.3, 0, 1)]) }),
  house: v => ({
    r: 2.6, h: 5.2, pts: 70,
    geo: cached('house' + (v % 4), () => {
      const wall = ['#fff1d6', '#ffd9d9', '#d9ecff', '#e7f7d4'][v % 4], roof = ['#d9534f', '#4b6fb5', '#6b4f3a', '#2f8f5b'][v % 4];
      return [box(4.4, 3.0, 4.4, wall), cone(3.5, 2.2, roof, 0, 3.0, 0, 4, Math.PI / 4), box(0.9, 1.6, 0.1, '#8a5a32', 0, 0, 2.22),
        box(0.9, 0.8, 0.1, '#bfe4ff', -1.3, 1.4, 2.22), box(0.9, 0.8, 0.1, '#bfe4ff', 1.3, 1.4, 2.22), box(0.1, 0.8, 0.9, '#bfe4ff', 2.22, 1.4, 0), box(0.1, 0.8, 0.9, '#bfe4ff', -2.22, 1.4, 0),
        box(0.5, 1.2, 0.5, '#8d8d8d', 1.2, 3.6, -0.8)];
    })
  }),
  building: (v, w, h) => ({
    r: w / 2 + 0.2, h, pts: Math.round(w * w * h * 0.12),
    geo: cached(`bld${v}_${w}_${h}`, () => {
      const wall = ['#e8e1d6', '#c9d6e3', '#f2c9a0', '#d7d0f0', '#bfe0d0', '#f0e2b6'][v % 6];
      const glass = ['#7fb8e6', '#5a8fc4', '#9fd0f0'][v % 3];
      const p = [box(w, h, w, wall)];
      for (let y = 1.3; y < h - 1.2; y += 2.6) p.push(box(w + 0.08, 1.2, w - 0.8, glass, 0, y), box(w - 0.8, 1.2, w + 0.08, glass, 0, y));
      p.push(box(w + 0.3, 0.35, w + 0.3, '#8b8f99', 0, h));
      p.push(box(1.6, 0.9, 1.2, '#a3a7b0', w * 0.2, h + 0.35, -w * 0.15), cyl(0.5, 0.5, 1.4, '#c0c4cc', -w * 0.25, h + 0.35, w * 0.2));
      p.push(box(2.0, 2.2, 0.1, '#5a8fc4', 0, 0, w / 2 + 0.05));
      return p;
    })
  }),
};

// ================= 穴(ホール)の見た目 =================
const STENCIL = { stencilWrite: true, stencilRef: 1, stencilFail: THREE.KeepStencilOp, stencilZFail: THREE.KeepStencilOp, stencilZPass: THREE.KeepStencilOp };
const maskGeo = new THREE.CircleGeometry(1, 56).rotateX(-Math.PI / 2);
const maskMat = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, depthTest: false, ...STENCIL, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp });
const HOLE_DEPTH = 4;
const innerGeo = (() => {
  const g = new THREE.CylinderGeometry(1, 1, HOLE_DEPTH, 56, 6, true).translate(0, -HOLE_DEPTH / 2, 0);
  const pos = g.attributes.position, col = new Float32Array(pos.count * 3);
  const top = new THREE.Color('#3a3f63'), bot = new THREE.Color('#000000'), c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const t = Math.pow((pos.getY(i) + HOLE_DEPTH) / HOLE_DEPTH, 3);
    c.copy(bot).lerp(top, t);
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
})();
const innerMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, ...STENCIL, stencilFunc: THREE.EqualStencilFunc });
const bottomGeo = new THREE.CircleGeometry(1, 56).rotateX(-Math.PI / 2).translate(0, -HOLE_DEPTH, 0);
const bottomMat = new THREE.MeshBasicMaterial({ color: 0x000000, ...STENCIL, stencilFunc: THREE.EqualStencilFunc });
const ringGeo = new THREE.TorusGeometry(1.0, 0.075, 10, 72).rotateX(Math.PI / 2).translate(0, 0.03, 0);

// ================= 地面 =================
const KIND_COLOR = { park: '#7cc96a', market: '#ead9b0', houses: '#a6d985', parking: '#6f757e', downtown: '#c9c3ba', tower: '#bdb7ae' };
function makeGround(blocks) {
  const S = 2048, k = S / (HALF * 2);
  const cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const g = cv.getContext('2d');
  const W = v => (v + HALF) * k;
  const rect = (x, z, w, d, c) => { g.fillStyle = c; g.fillRect(W(x), W(z), w * k, d * k); };
  rect(-HALF, -HALF, HALF * 2, HALF * 2, '#82c66b');
  rect(-68, -68, 136, 136, '#d9d3c9');
  // 歩道のタイル目
  g.strokeStyle = 'rgba(0,0,0,.05)'; g.lineWidth = 1;
  for (let v = -68; v <= 68; v += 2) { g.beginPath(); g.moveTo(W(v), W(-68)); g.lineTo(W(v), W(68)); g.stroke(); g.beginPath(); g.moveTo(W(-68), W(v)); g.lineTo(W(68), W(v)); g.stroke(); }
  for (const b of blocks) {
    rect(b.x - 10, b.z - 10, 20, 20, KIND_COLOR[b.kind]);
    if (b.kind === 'parking') {
      g.strokeStyle = '#f0f0f0'; g.lineWidth = 2;
      for (let x = -9.9; x <= 10; x += 3.3) for (const zz of [-6.2, 2]) { g.beginPath(); g.moveTo(W(b.x + x), W(b.z + zz)); g.lineTo(W(b.x + x), W(b.z + zz + 4.2)); g.stroke(); }
    } else if (b.kind === 'park') {
      g.fillStyle = '#e8dcb8';
      g.beginPath(); g.arc(W(b.x), W(b.z), 4.2 * k, 0, Math.PI * 2); g.fill();
      rect(b.x - 0.9, b.z - 10, 1.8, 20, '#e8dcb8'); rect(b.x - 10, b.z - 0.9, 20, 1.8, '#e8dcb8');
    } else if (b.kind === 'market') {
      g.fillStyle = 'rgba(255,255,255,.35)';
      for (let x = -10; x < 10; x += 2) for (let z = -10; z < 10; z += 2) if (((x + z) / 2) % 2 === 0) g.fillRect(W(b.x + x), W(b.z + z), 2 * k, 2 * k);
    } else if (b.kind === 'houses') {
      rect(b.x - 0.8, b.z - 10, 1.6, 20, '#d9d3c9'); rect(b.x - 10, b.z - 0.8, 20, 1.6, '#d9d3c9');
    }
  }
  for (const R of ROADS) { rect(-HALF, R - 4, HALF * 2, 8, '#565b63'); rect(R - 4, -HALF, 8, HALF * 2, '#565b63'); }
  g.strokeStyle = '#f6f6f6'; g.lineWidth = 0.25 * k; g.setLineDash([2 * k, 2 * k]);
  for (const R of ROADS) {
    g.beginPath(); g.moveTo(W(-HALF), W(R)); g.lineTo(W(HALF), W(R)); g.stroke();
    g.beginPath(); g.moveTo(W(R), W(-HALF)); g.lineTo(W(R), W(HALF)); g.stroke();
  }
  g.setLineDash([]);
  for (const A of ROADS) for (const B of ROADS) {
    rect(A - 4, B - 4, 8, 8, '#565b63');
    for (let i = -3.4; i < 3.5; i += 1.2) {
      rect(A + i, B - 6.2, 0.6, 2, '#f6f6f6'); rect(A + i, B + 4.2, 0.6, 2, '#f6f6f6');
      rect(A - 6.2, B + i, 2, 0.6, '#f6f6f6'); rect(A + 4.2, B + i, 2, 0.6, '#f6f6f6');
    }
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}
const groundMat = new THREE.MeshLambertMaterial({ ...STENCIL, stencilFunc: THREE.NotEqualStencilFunc });
const ground = new THREE.Mesh(new THREE.PlaneGeometry(HALF * 2, HALF * 2).rotateX(-Math.PI / 2), groundMat);
ground.receiveShadow = true;
scene.add(ground);
const outer = new THREE.Mesh(new THREE.PlaneGeometry(900, 900).rotateX(-Math.PI / 2).translate(0, -0.02, 0),
  new THREE.MeshLambertMaterial({ color: '#82c66b', ...STENCIL, stencilFunc: THREE.NotEqualStencilFunc }));
outer.receiveShadow = true;
scene.add(outer);

// ================= ワールド =================
let objects = [];   // 街のモノ
let solids = [];    // 人がすり抜けない大きいモノ
let holes = [];
let player = null;

// 建物(半透明にするもの)だけ普通のメッシュ。それ以外は同じ形をまとめて InstancedMesh で一度に描く
let instGroups = [];
function addObj(type, x, z, opts = {}) {
  const def = TYPES[type](opts.v || 0, opts.w, opts.h);
  const ry = opts.ry ?? Math.random() * Math.PI * 2;
  let mesh;
  if (opts.solid) {
    mesh = new THREE.Mesh(def.geo, objMat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
  } else {
    mesh = new THREE.Object3D(); // 位置計算用(描画はインスタンスで)
  }
  mesh.position.set(x, 0, z);
  mesh.rotation.y = ry;
  const o = { type, mesh, geo: def.geo, im: null, idx: -1, x, z, ry, r: def.r, h: def.h, pts: def.pts, alive: true, falling: null, walk: null, drive: null };
  if (type === 'person') o.walk = { a: Math.random() * Math.PI * 2, sp: rnd(0.9, 1.5), t: rnd(1, 4), flee: 0 };
  if (opts.solid) { o.half = opts.solid; solids.push(o); }
  objects.push(o);
  return o;
}

function buildInstances() {
  const groups = new Map();
  for (const o of objects) {
    if (o.half) continue;
    if (!groups.has(o.geo)) groups.set(o.geo, []);
    groups.get(o.geo).push(o);
  }
  for (const [geo, list] of groups) {
    const im = new THREE.InstancedMesh(geo, objMat, list.length);
    im.frustumCulled = false;
    im.castShadow = true;
    im.receiveShadow = list[0].r > 1.5;
    im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    list.forEach((o, i) => { o.im = im; o.idx = i; o.mesh.updateMatrix(); im.setMatrixAt(i, o.mesh.matrix); });
    scene.add(im);
    instGroups.push(im);
  }
}
// 動いたモノの位置をインスタンスへ反映
function sync(o) {
  if (!o.im) return;
  o.mesh.updateMatrix();
  o.im.setMatrixAt(o.idx, o.mesh.matrix);
  o.im.instanceMatrix.needsUpdate = true;
}
const hiddenMatrix = new THREE.Matrix4().makeScale(0, 0, 0);
function removeObj(o) {
  if (o.im) { o.im.setMatrixAt(o.idx, hiddenMatrix); o.im.instanceMatrix.needsUpdate = true; }
  else scene.remove(o.mesh);
}

function clearWorld() {
  for (const o of objects) if (!o.im) scene.remove(o.mesh);
  for (const im of instGroups) { scene.remove(im); im.dispose(); }
  instGroups = [];
  for (const h of holes) h.dispose();
  objects = []; solids = []; holes = [];
  $('labels').innerHTML = '';
}

function sidewalkSpot() {
  // 歩道のランダムな位置
  const bx = pick(BLOCKS), bz = pick(BLOCKS), side = (Math.random() * 4) | 0, t = rnd(-11, 11), o = rnd(10.4, 11.6) * (side % 2 ? 1 : -1);
  return side < 2 ? [bx + t, bz + o] : [bx + o, bz + t];
}

function buildWorld() {
  clearWorld();
  const inner = shuffle(['park', 'market', 'houses', 'parking']);
  const outerKinds = shuffle(['downtown', 'downtown', 'downtown', 'downtown', 'downtown', 'tower', 'tower', 'houses', 'houses', 'park', 'parking', 'market']);
  const blocks = [];
  for (const x of BLOCKS) for (const z of BLOCKS) {
    const isInner = Math.abs(x) === 16 && Math.abs(z) === 16;
    blocks.push({ x, z, kind: isInner ? inner.pop() : outerKinds.pop() });
  }
  if (groundMat.map) groundMat.map.dispose();
  groundMat.map = makeGround(blocks);
  groundMat.needsUpdate = true;

  for (const b of blocks) {
    const { x: cx, z: cz } = b;
    switch (b.kind) {
      case 'downtown':
        for (const [dx, dz] of [[-5, -5], [5, -5], [-5, 5], [5, 5]]) {
          const w = pick([7, 8, 8, 9]), h = Math.round(rnd(8, 19));
          addObj('building', cx + dx, cz + dz, { v: (Math.random() * 6) | 0, w, h, ry: pick([0, Math.PI / 2, Math.PI, -Math.PI / 2]), solid: w / 2 });
        }
        break;
      case 'tower': {
        const w = pick([13, 14]), h = Math.round(rnd(28, 42));
        addObj('building', cx, cz, { v: (Math.random() * 6) | 0, w, h, ry: 0, solid: w / 2 });
        for (const [dx, dz] of [[-8.6, -8.6], [8.6, -8.6], [-8.6, 8.6], [8.6, 8.6]]) addObj('tree', cx + dx, cz + dz, { v: 1 });
        break;
      }
      case 'houses':
        for (const [dx, dz] of [[-5, -5], [5, -5], [-5, 5], [5, 5]]) addObj('house', cx + dx, cz + dz, { v: (Math.random() * 4) | 0, ry: pick([0, Math.PI / 2, Math.PI, -Math.PI / 2]), solid: 2.3 });
        for (let i = 0; i < 6; i++) addObj('tree', cx + pick([-9, 9, -1.8, 1.8]) , cz + rnd(-9, 9), { v: i });
        for (let i = 0; i < 4; i++) addObj(pick(['bin', 'hydrant', 'person']), cx + rnd(-1.5, 1.5), cz + rnd(-9, 9), { v: i });
        break;
      case 'park':
        addObj('fountain', cx, cz, { solid: 2.2 });
        for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; addObj('bench', cx + Math.cos(a) * 5.2, cz + Math.sin(a) * 5.2, { ry: -a - Math.PI / 2 }); }
        for (let i = 0; i < 12; i++) {
          let x, z;
          do { x = rnd(-9, 9); z = rnd(-9, 9); } while (Math.hypot(x, z) < 6.5 || Math.abs(x) < 1.6 || Math.abs(z) < 1.6);
          addObj('tree', cx + x, cz + z, { v: i });
        }
        for (let i = 0; i < 10; i++) addObj('person', cx + rnd(-9, 9), cz + rnd(-9, 9), { v: (Math.random() * 99) | 0 });
        for (let i = 0; i < 4; i++) addObj('lamp', cx + pick([-1.6, 1.6]), cz + pick([-7, 7]) * rnd(0.6, 1));
        addObj('bin', cx + 3, cz + 3.2); addObj('bin', cx - 3, cz - 3.2);
        break;
      case 'market':
        for (let ix = -3; ix <= 3; ix++) for (let iz = -3; iz <= 3; iz++) {
          if (Math.random() < 0.25) continue;
          addObj('crate', cx + ix * 2.4 + rnd(-0.2, 0.2), cz + iz * 2.4, { v: (Math.random() * 4) | 0, ry: rnd(-0.3, 0.3) });
        }
        for (let i = 0; i < 3; i++) addObj('vending', cx - 9, cz - 6 + i * 1.2, { v: i, ry: Math.PI / 2 });
        for (let i = 0; i < 12; i++) addObj('person', cx + rnd(-9, 9), cz + rnd(-9, 9), { v: (Math.random() * 99) | 0 });
        for (let i = 0; i < 4; i++) addObj('cone', cx + rnd(-9, 9), cz + pick([-9.4, 9.4]));
        break;
      case 'parking':
        for (let i = 0; i < 6; i++) for (const zz of [-4.1, 4.1]) {
          if (Math.random() < 0.25) continue;
          addObj('car', cx - 8.25 + i * 3.3, cz + zz, { v: (Math.random() * 8) | 0, ry: Math.PI / 2 + (zz > 0 ? Math.PI : 0) + rnd(-0.05, 0.05) });
        }
        addObj('bus', cx, cz - 0.1, { v: (Math.random() * 3) | 0, ry: 0 });
        for (let i = 0; i < 4; i++) addObj('cone', cx + rnd(-9, 9), cz + rnd(-1.4, 1.4));
        break;
    }
    // 歩道沿い
    for (let side = 0; side < 4; side++) {
      for (let t = -10.5; t <= 10.5; t += 3.5) {
        const o = 11 * (side % 2 ? 1 : -1);
        const [x, z] = side < 2 ? [cx + t, cz + o] : [cx + o, cz + t];
        const lampHere = Math.abs(t) < 0.1 || Math.abs(Math.abs(t) - 7) < 0.1;
        if (lampHere) { addObj('lamp', x, z, { ry: side < 2 ? (side ? Math.PI / 2 : -Math.PI / 2) : (side === 3 ? 0 : Math.PI) }); continue; }
        const r = Math.random();
        if (r < 0.16) addObj('hydrant', x, z);
        else if (r < 0.32) addObj('bin', x, z);
        else if (r < 0.42) addObj('cone', x, z);
        else if (r < 0.5) addObj('tree', x, z, { v: 1 });
        else if (r < 0.58) addObj('bench', x, z, { ry: side < 2 ? 0 : Math.PI / 2 });
      }
    }
  }
  // 歩く人
  for (let i = 0; i < 110; i++) { const [x, z] = sidewalkSpot(); addObj('person', x, z, { v: (Math.random() * 99) | 0 }); }
  // スタート地点のまわりは小物を多めに
  for (let i = 0; i < 30; i++) addObj(pick(['person', 'person', 'cone', 'hydrant', 'bin']), rnd(-11, 11), rnd(-11, 11) * (Math.random() < 0.5 ? 0.25 : 1), { v: (Math.random() * 99) | 0 });
  // 外周の森と家
  for (let i = 0; i < 90; i++) {
    let x, z;
    do { x = rnd(-78, 78); z = rnd(-78, 78); } while ((Math.abs(x) < 69 && Math.abs(z) < 69) || ROADS.some(R => Math.abs(x - R) < 5.2 || Math.abs(z - R) < 5.2));
    addObj('tree', x, z, { v: i });
  }
  // 路肩に止まっている車
  for (let n = 0; n < 48;) {
    const R = pick(ROADS), side = Math.random() < 0.5 ? 1 : -1, alongX = Math.random() < 0.5, t = rnd(-76, 76);
    if (ROADS.some(Q => Math.abs(t - Q) < 8)) continue;
    const lane = R + 3.2 * side;
    const x = alongX ? t : lane, z = alongX ? lane : t;
    addObj('car', x, z, { v: (Math.random() * 8) | 0, ry: (alongX ? 0 : Math.PI / 2) + (side > 0 ? 0 : Math.PI) });
    n++;
  }
  // 走る車・バス
  for (let i = 0; i < 26; i++) {
    const R = pick(ROADS), dir = Math.random() < 0.5 ? 1 : -1, alongX = Math.random() < 0.5, lane = R + 1.5 * dir;
    const t = rnd(-HALF, HALF), bus = i < 4;
    const x = alongX ? t : lane, z = alongX ? lane : t;
    const ry = alongX ? (dir > 0 ? 0 : Math.PI) : (dir > 0 ? -Math.PI / 2 : Math.PI / 2);
    const o = addObj(bus ? 'bus' : 'car', x, z, { v: (Math.random() * 8) | 0, ry });
    o.drive = { alongX, dir: -dir, sp: bus ? 5 : rnd(6, 9) };
    // 進行方向と向きを合わせる(車体の前は +x)
    o.drive.dir = alongX ? (ry === 0 ? 1 : -1) : (ry < 0 ? 1 : -1);
  }

  // 穴たち
  buildInstances();
  shadowDirty = true;

  player = new Hole(playerName, playerColor, true);
  player.spawn(0, 5);
  holes.push(player);
  const colors = COLORS.filter(c => c !== playerColor);
  const names = shuffle(BOT_NAMES.slice());
  for (let i = 0; i < 7; i++) {
    const h = new Hole(names[i], colors[i % colors.length], false);
    const a = (i / 7) * Math.PI * 2;
    h.spawn(Math.cos(a) * 40 + rnd(-6, 6), Math.sin(a) * 40 + rnd(-6, 6));
    holes.push(h);
  }
}

// ================= 穴クラス =================
class Hole {
  constructor(name, color, isPlayer) {
    this.name = name; this.color = color; this.isPlayer = isPlayer;
    this.score = 0; this.r = radiusFor(0); this.x = 0; this.z = 0;
    this.vx = 0; this.vz = 0; this.alive = true; this.respawn = 0; this.inv = 0; this.dying = 0; this.eater = null;
    this.ai = { t: 0, tx: 0, tz: 0, mode: 'eat' };
    this.group = new THREE.Group();
    const mask = new THREE.Mesh(maskGeo, maskMat); mask.renderOrder = -10; mask.position.y = 0.01;
    const inner = new THREE.Mesh(innerGeo, innerMat); inner.renderOrder = 1;
    const bottom = new THREE.Mesh(bottomGeo, bottomMat); bottom.renderOrder = 1;
    this.ringMat = new THREE.MeshBasicMaterial({ color });
    this.ring = new THREE.Mesh(ringGeo, this.ringMat);
    this.group.add(mask, inner, bottom, this.ring);
    scene.add(this.group);
    this.label = document.createElement('div');
    this.label.className = 'label';
    this.label.textContent = name;
    this.label.style.color = color;
    $('labels').appendChild(this.label);
  }
  spawn(x, z) {
    this.x = x; this.z = z; this.alive = true; this.dying = 0; this.inv = 3;
    this.r = radiusFor(this.score);
    this.group.visible = true;
  }
  dispose() { scene.remove(this.group); this.ringMat.dispose(); }
  get targetR() { return radiusFor(this.score); }
}

// ================= 入力 =================
const keys = {};
window.addEventListener('keydown', e => { keys[e.key.toLowerCase()] = true; if (e.key.startsWith('Arrow')) e.preventDefault(); });
window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
const touch = { on: false, id: null, sx: 0, sy: 0, dx: 0, dy: 0 };
const joy = $('joy'), knob = $('knob');
canvas.addEventListener('pointerdown', e => {
  if (state !== 'play' || touch.on) return;
  touch.on = true; touch.id = e.pointerId; touch.sx = e.clientX; touch.sy = e.clientY; touch.dx = touch.dy = 0;
  joy.style.left = e.clientX + 'px'; joy.style.top = e.clientY + 'px'; joy.classList.remove('hidden');
  knob.style.transform = '';
});
window.addEventListener('pointermove', e => {
  if (!touch.on || e.pointerId !== touch.id) return;
  let dx = e.clientX - touch.sx, dy = e.clientY - touch.sy;
  const len = Math.hypot(dx, dy), max = 50;
  if (len > max) { dx *= max / len; dy *= max / len; }
  touch.dx = dx / max; touch.dy = dy / max;
  knob.style.transform = `translate(${dx}px,${dy}px)`;
});
const endTouch = e => { if (e.pointerId !== touch.id) return; touch.on = false; touch.dx = touch.dy = 0; joy.classList.add('hidden'); };
window.addEventListener('pointerup', endTouch);
window.addEventListener('pointercancel', endTouch);

function inputDir() {
  let x = 0, z = 0;
  if (keys['arrowleft'] || keys['a']) x -= 1;
  if (keys['arrowright'] || keys['d']) x += 1;
  if (keys['arrowup'] || keys['w']) z -= 1;
  if (keys['arrowdown'] || keys['s']) z += 1;
  if (x || z) { const l = Math.hypot(x, z); return [x / l, z / l]; }
  if (touch.on) {
    const l = Math.hypot(touch.dx, touch.dy);
    if (l < 0.12) return [0, 0];
    return [touch.dx / Math.max(l, 1) * Math.min(1, l * 1.4), touch.dy / Math.max(l, 1) * Math.min(1, l * 1.4)];
  }
  return [0, 0];
}

// ================= サウンド =================
let audio = null, master = null, sfxBus = null, bgmBus = null;
let muted = false;
try { muted = localStorage.getItem('marunomi_mute') === '1'; } catch (e) { /* なくても動く */ }

// スタートボタンを押したとき(ユーザー操作の中)に呼ぶ
function initAudio() {
  try {
    // iPhone のマナーモードでも鳴るように「再生」扱いにする(Safari 16.4+)
    if (navigator.audioSession) navigator.audioSession.type = 'playback';
  } catch (e) { /* 未対応なら無視 */ }
  try {
    if (!audio) {
      audio = new (window.AudioContext || window.webkitAudioContext)();
      master = audio.createGain();
      const comp = audio.createDynamicsCompressor();
      master.connect(comp).connect(audio.destination);
      sfxBus = audio.createGain(); sfxBus.gain.value = 0.9; sfxBus.connect(master);
      bgmBus = audio.createGain(); bgmBus.gain.value = 0.32; bgmBus.connect(master);
    }
    audio.resume();
    // 無音を一瞬鳴らして音声を解放する(iOS対策)
    const buf = audio.createBuffer(1, 1, 22050), src = audio.createBufferSource();
    src.buffer = buf; src.connect(audio.destination); src.start(0);
    master.gain.value = muted ? 0 : 1;
  } catch (e) { audio = null; }
}
function setMuted(m) {
  muted = m;
  try { localStorage.setItem('marunomi_mute', m ? '1' : '0'); } catch (e) { /* なくても動く */ }
  if (master) master.gain.setTargetAtTime(m ? 0 : 1, audio.currentTime, 0.02);
  $('mute').textContent = m ? '🔇' : '🔊';
}

function tone(freq, start, dur, { type = 'sine', vol = 0.3, slide = 0, bus = sfxBus, attack = 0.005 } = {}) {
  const o = audio.createOscillator(), g = audio.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, start);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), start + dur);
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(vol, start + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  o.connect(g).connect(bus);
  o.start(start); o.stop(start + dur + 0.02);
}
let noiseBuf = null;
function noise(start, dur, vol, freq) {
  if (!noiseBuf) {
    noiseBuf = audio.createBuffer(1, audio.sampleRate * 0.5, audio.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const src = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain();
  src.buffer = noiseBuf; f.type = 'lowpass'; f.frequency.value = freq;
  g.gain.setValueAtTime(vol, start); g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  src.connect(f).connect(g).connect(sfxBus);
  src.start(start); src.stop(start + dur + 0.02);
}

let lastSound = 0;
// モノを食べた音(大きいモノほど低くて重い)
function sfxEat(pts) {
  if (!audio) return;
  const now = audio.currentTime;
  if (pts < 10 && now - lastSound < 0.06) return;
  lastSound = now;
  const size = Math.log2(pts + 1); // 1 → 1, 15 → 4, 500 → 9
  const f = Math.max(110, 950 - size * 95) * rnd(0.94, 1.06);
  tone(f, now, 0.13 + size * 0.03, { type: 'triangle', vol: 0.32, slide: 0.45 });
  tone(f * 1.5, now + 0.03, 0.08, { type: 'sine', vol: 0.14, slide: 0.6 });
  if (pts >= 15) noise(now, 0.15 + size * 0.06, 0.25 + Math.min(0.3, size * 0.03), 300 + 2400 / size);
  if (pts >= 60) tone(60, now, 0.45, { type: 'sine', vol: 0.5, slide: 0.5 });
}
function sfxGulp() { // ライバルを飲み込んだ
  if (!audio) return;
  const now = audio.currentTime;
  tone(300, now, 0.5, { type: 'sawtooth', vol: 0.22, slide: 0.25 });
  tone(70, now, 0.6, { type: 'sine', vol: 0.55, slide: 0.5 });
  [523, 659, 784, 1047].forEach((f, i) => tone(f, now + 0.25 + i * 0.07, 0.18, { type: 'square', vol: 0.09 }));
}
function sfxEaten() { // 食べられた
  if (!audio) return;
  const now = audio.currentTime;
  [392, 330, 262, 196].forEach((f, i) => tone(f, now + i * 0.13, 0.22, { type: 'square', vol: 0.12, slide: 0.9 }));
}
function sfxLevel() {
  if (!audio) return;
  const now = audio.currentTime;
  [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, now + i * 0.06, 0.2, { type: 'square', vol: 0.09 }));
}
function sfxTick(last) {
  if (!audio) return;
  tone(last ? 1320 : 880, audio.currentTime, 0.12, { type: 'square', vol: 0.12 });
}
function sfxFinish() {
  if (!audio) return;
  const now = audio.currentTime;
  [[523, 0], [659, 0.12], [784, 0.24], [1047, 0.36], [784, 0.52], [1047, 0.64]].forEach(([f, t]) => tone(f, now + t, t > 0.5 ? 0.5 : 0.14, { type: 'square', vol: 0.1 }));
}

// ---------- BGM(ゆるいポップなループ) ----------
const BPM = 128, STEP = 60 / BPM / 2; // 8分音符
const CHORDS = [[48, 55, 64], [45, 52, 60], [41, 48, 57], [43, 50, 59]]; // C Am F G
const MELODY = [72, -1, 76, 79, 76, -1, 74, 72, 69, -1, 72, 76, 74, -1, 72, -1,
                69, -1, 72, 77, 76, -1, 74, 72, 71, -1, 74, 79, 77, 76, 74, -1];
const midi = n => 440 * Math.pow(2, (n - 69) / 12);
let bgmOn = false, bgmNext = 0, bgmStep = 0, bgmTimer = null;
function startBgm() {
  if (!audio || bgmOn) return;
  bgmOn = true; bgmStep = 0; bgmNext = audio.currentTime + 0.1;
  bgmTimer = setInterval(scheduleBgm, 50);
}
function stopBgm() { bgmOn = false; clearInterval(bgmTimer); }
function scheduleBgm() {
  if (!bgmOn) return;
  while (bgmNext < audio.currentTime + 0.25) {
    const i = bgmStep, bar = Math.floor(i / 8) % 4, ch = CHORDS[bar], t = bgmNext;
    const hurry = state === 'play' && timeLeft <= 15;
    // ベース
    if (i % 2 === 0) tone(midi(ch[0] - 12 + (i % 4 === 2 ? 12 : 0)), t, STEP * 1.6, { type: 'triangle', vol: 0.5, bus: bgmBus });
    // キック & ハイハット
    if (i % 4 === 0) tone(120, t, 0.18, { type: 'sine', vol: 0.7, slide: 0.35, bus: bgmBus });
    noise(t, 0.03, i % 2 ? 0.06 : 0.03, 9000);
    // 和音(裏拍)
    if (i % 2 === 1) ch.forEach(n => tone(midi(n + 12), t, STEP * 0.8, { type: 'square', vol: 0.035, bus: bgmBus }));
    // メロディ
    const m = MELODY[i % MELODY.length];
    if (m > 0) tone(midi(m + (hurry ? 12 : 0)), t, STEP * 1.4, { type: 'square', vol: 0.07, bus: bgmBus, attack: 0.01 });
    bgmStep++;
    bgmNext += hurry ? STEP * 0.8 : STEP;
  }
}

// ================= 振動 =================
// Android などは navigator.vibrate、iPhone(iOS 18+)は switch の切り替えで出る触覚フィードバックを使う
const hapticLabel = (() => {
  const label = document.createElement('label');
  label.style.cssText = 'position:fixed;left:-100px;top:0;width:1px;height:1px;opacity:0;pointer-events:none';
  const input = document.createElement('input');
  input.type = 'checkbox'; input.setAttribute('switch', '');
  label.appendChild(input);
  document.body.appendChild(label);
  return label;
})();
let lastBuzz = 0;
function buzz(ms) {
  if (muted) return;
  const now = performance.now();
  if (now - lastBuzz < 70) return;
  lastBuzz = now;
  try {
    if (navigator.vibrate && navigator.vibrate(ms)) return;
  } catch (e) { /* 未対応 */ }
  try { hapticLabel.click(); } catch (e) { /* 未対応 */ }
}
// 画面のゆれ(どの端末でもわかるように)
let shake = 0;
function addShake(v) { shake = Math.min(1.2, shake + v); }

// ================= 画面表示 =================
const v3 = new THREE.Vector3();
function toScreen(x, y, z) {
  v3.set(x, y, z).project(camera);
  return [(v3.x + 1) / 2 * window.innerWidth, (1 - v3.y) / 2 * window.innerHeight, v3.z < 1];
}
function popup(text, x, z, big) {
  const [sx, sy, ok] = toScreen(x, 0, z);
  if (!ok) return;
  const d = document.createElement('div');
  d.className = 'pop' + (big ? ' big' : '');
  d.textContent = text;
  d.style.left = sx + 'px'; d.style.top = sy + 'px';
  $('hud').appendChild(d);
  setTimeout(() => d.remove(), 820);
}
let centerTimer = 0;
function centerMsg(text, sec = 1.2) { $('center').textContent = text; centerTimer = sec; }

// ================= ゲーム状態 =================
let state = 'title';
let timeLeft = GAME_TIME;
let pendingPts = 0, pendingT = 0;
let playerName = 'あなた';
let playerColor = COLORS[0];
let lastLevel = 0;
let boardT = 0;

function levelOf(score) { let l = 0; while (l + 1 < LV_TABLE.length && score >= LV_TABLE[l + 1]) l++; return l; }

function eatObject(h, o) {
  o.falling = { hole: h, ox: o.x - h.x, oz: o.z - h.z, y: 0, vy: -0.5, ang: 0, av: rnd(2.5, 4.5), ax: 0, az: 0 };
  const d = Math.hypot(o.falling.ox, o.falling.oz);
  if (d > 0.01) { o.falling.ax = -o.falling.oz / d; o.falling.az = o.falling.ox / d; }
  else { const a = Math.random() * 6.28; o.falling.ax = Math.cos(a); o.falling.az = Math.sin(a); }
  h.score += o.pts;
  if (h.isPlayer) {
    pendingPts += o.pts; sfxEat(o.pts);
    buzz(Math.min(80, 12 + o.pts * 0.6));
    if (o.pts >= 15) addShake(Math.min(0.6, 0.12 + o.pts / 400));
  }
}

const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), axis = new THREE.Vector3(), upY = new THREE.Vector3(0, 1, 0);

function updateObjects(dt) {
  for (let i = objects.length - 1; i >= 0; i--) {
    const o = objects[i];
    if (o.falling) {
      const f = o.falling, h = f.hole;
      f.vy -= 28 * dt; f.y += f.vy * dt;
      const k = Math.max(0, 1 - dt * 2.2); f.ox *= k; f.oz *= k;
      const maxOff = Math.max(0, h.r - o.r * 0.7), d = Math.hypot(f.ox, f.oz);
      if (d > maxOff && d > 0) { f.ox *= maxOff / d; f.oz *= maxOff / d; }
      f.ang = Math.min(f.ang + f.av * dt, 2.2);
      o.mesh.position.set(h.x + f.ox, f.y, h.z + f.oz);
      axis.set(f.ax, 0, f.az);
      q1.setFromAxisAngle(axis, f.ang); q2.setFromAxisAngle(upY, o.ry);
      o.mesh.quaternion.copy(q1).multiply(q2);
      sync(o);
      shadowDirty = true;
      if (f.y < -(o.h + o.r * 1.5 + 1) || f.y < -h.r * HOLE_DEPTH - 1) { removeObj(o); objects.splice(i, 1); }
      continue;
    }
    if (o.walk) {
      const w = o.walk;
      w.t -= dt;
      // 近くの大きな穴から逃げる
      let fleeing = false;
      for (const h of holes) {
        if (!h.alive || h.r * 0.92 < o.r) continue;
        const dx = o.x - h.x, dz = o.z - h.z;
        if (dx * dx + dz * dz < (h.r + 2.5) * (h.r + 2.5)) { w.a = Math.atan2(dz, dx) + rnd(-0.3, 0.3); fleeing = true; break; }
      }
      if (w.t < 0) { w.t = rnd(1.5, 4); w.a += rnd(-1.5, 1.5); }
      const sp = fleeing ? 2.6 : w.sp;
      const nx = o.x + Math.cos(w.a) * sp * dt, nz = o.z + Math.sin(w.a) * sp * dt;
      let blocked = Math.abs(nx) > HALF - 1 || Math.abs(nz) > HALF - 1;
      if (!blocked) for (const s of solids) {
        if (s.alive && !s.falling && Math.abs(nx - s.x) < s.half + 0.3 && Math.abs(nz - s.z) < s.half + 0.3) { blocked = true; break; }
      }
      if (blocked) { w.a += Math.PI + rnd(-0.5, 0.5); }
      else { o.x = nx; o.z = nz; }
      o.ry = -w.a + Math.PI / 2;
      o.mesh.position.set(o.x, Math.abs(Math.sin(performance.now() * 0.012 + i)) * 0.06, o.z);
      o.mesh.rotation.y = o.ry;
      sync(o);
    } else if (o.drive) {
      const dv = o.drive;
      if (dv.alongX) { o.x += dv.dir * dv.sp * dt; if (o.x > HALF + 4) o.x = -HALF - 4; if (o.x < -HALF - 4) o.x = HALF + 4; }
      else { o.z += dv.dir * dv.sp * dt; if (o.z > HALF + 4) o.z = -HALF - 4; if (o.z < -HALF - 4) o.z = HALF + 4; }
      o.mesh.position.set(o.x, 0, o.z);
      sync(o);
    }
    // 穴に落ちるか判定
    for (const h of holes) {
      if (!h.alive || h.dying) continue;
      if (o.r >= h.r * 0.92) continue;
      const dx = o.x - h.x, dz = o.z - h.z, lim = h.r - o.r * 0.5;
      if (Math.abs(dx) > lim || Math.abs(dz) > lim) continue;
      if (dx * dx + dz * dz < lim * lim) { eatObject(h, o); break; }
    }
  }
}

// プレイヤーとの差に応じたライバルの本気度(独走しすぎないように)
//  2: ふつう  1: ちょっと先行(少し遅い)  0: 大差で先行(遅い・大物を狙わない)
function botEffort(h) {
  const ps = player.score;
  if (h.score > ps * 1.35 + 60) return 0;
  if (h.score > ps * 1.1 + 30) return 1;
  return 2;
}

function botThink(h) {
  const ai = h.ai;
  const effort = botEffort(h);
  // 大きい穴から逃げる
  for (const o of holes) {
    if (o === h || !o.alive || o.dying) continue;
    const d = Math.hypot(o.x - h.x, o.z - h.z);
    if (o.r > h.r * 1.2 && d < o.r + h.r + 7) {
      ai.mode = 'flee'; ai.tx = h.x + (h.x - o.x) / (d || 1) * 20; ai.tz = h.z + (h.z - o.z) / (d || 1) * 20; return;
    }
  }
  // 小さい穴を追いかける
  let best = null, bestV = 0;
  for (const o of holes) {
    if (effort === 0 || o === h || !o.alive || o.dying || o.inv > 0) continue;
    const d = Math.hypot(o.x - h.x, o.z - h.z);
    if (h.r > o.r * 1.3 && d < h.r + 8) { const val = (o.score * 0.2 + 10) / (d + 3); if (val > bestV) { bestV = val; best = o; } }
  }
  // 大差で先行中は、近くをふらふら散歩するだけ
  if (effort === 0 && !best) {
    ai.mode = 'wander';
    ai.tx = Math.max(-72, Math.min(72, h.x + rnd(-18, 18)));
    ai.tz = Math.max(-72, Math.min(72, h.z + rnd(-18, 18)));
    ai.t = rnd(1.5, 3);
    return;
  }
  // 食べられるモノ(先行中は小物だけ)
  const maxPts = effort === 2 ? Infinity : 15;
  for (const o of objects) {
    if (o.falling || o.r >= h.r * 0.88 || o.pts > maxPts) continue;
    const dx = o.x - h.x, dz = o.z - h.z;
    if (Math.abs(dx) > 35 || Math.abs(dz) > 35) continue;
    const dist = Math.hypot(dx, dz);
    if (o.drive && dist > 7) continue; // 遠くの走ってる車は追いつけないので無視
    const val = o.pts / (dist + 3);
    if (val > bestV) { bestV = val; best = o; }
  }
  if (best) { ai.mode = 'eat'; ai.tx = best.x + rnd(-0.6, 0.6); ai.tz = best.z + rnd(-0.6, 0.6); }
  else { ai.mode = 'wander'; ai.tx = rnd(-70, 70); ai.tz = rnd(-70, 70); }
}

function updateHoles(dt) {
  for (const h of holes) {
    if (!h.alive) {
      h.respawn -= dt;
      if (h.respawn <= 0) {
        let x, z, tries = 0;
        do { x = rnd(-70, 70); z = rnd(-70, 70); tries++; } while (tries < 30 && holes.some(o => o !== h && o.alive && Math.hypot(o.x - x, o.z - z) < o.r + 15));
        h.spawn(x, z);
        if (h.isPlayer) centerMsg('ふっかつ！', 1);
      }
      continue;
    }
    if (h.dying) {
      h.dying -= dt;
      const e = h.eater;
      h.x += (e.x - h.x) * Math.min(1, dt * 6); h.z += (e.z - h.z) * Math.min(1, dt * 6);
      h.r = Math.max(0.01, h.r * (1 - dt * 5));
      if (h.dying <= 0) { h.alive = false; h.group.visible = false; h.respawn = h.isPlayer ? 2.5 : 3; }
      continue;
    }
    h.inv = Math.max(0, h.inv - dt);
    h.r += (h.targetR - h.r) * Math.min(1, dt * 3);
    let dx, dz;
    if (h.isPlayer) [dx, dz] = inputDir();
    else {
      h.ai.t -= dt;
      if (h.ai.t <= 0) { h.ai.t = rnd(0.35, 0.7); botThink(h); }
      dx = h.ai.tx - h.x; dz = h.ai.tz - h.z;
      const l = Math.hypot(dx, dz);
      if (l < 0.3) { dx = dz = 0; } else { const s = Math.min(1, l / 2); dx = dx / l * s; dz = dz / l * s; }
    }
    // ライバルが独走しすぎないように、プレイヤーより大きく引き離したら少し遅くなる
    const effort = h.isPlayer ? 2 : botEffort(h);
    // 大きくなるほど遅くなる
    const base = 10 / (1 + (h.r - 0.9) * 0.11);
    const speed = base * (h.isPlayer ? 1 : [0.5, 0.68, 0.85][effort]) * (h.simMul || 1);
    const acc = 1 - Math.exp(-dt * 10);
    h.vx += (dx * speed - h.vx) * acc; h.vz += (dz * speed - h.vz) * acc;
    h.x += h.vx * dt; h.z += h.vz * dt;
    const lim = HALF - Math.min(h.r, 8) * 0.8;
    h.x = Math.max(-lim, Math.min(lim, h.x)); h.z = Math.max(-lim, Math.min(lim, h.z));
  }
  // 穴が穴を飲み込む
  for (const a of holes) {
    if (!a.alive || a.dying) continue;
    for (const b of holes) {
      if (a === b || !b.alive || b.dying || b.inv > 0) continue;
      if (a.r < b.r * 1.2) continue;
      const d = Math.hypot(a.x - b.x, a.z - b.z);
      if (d < a.r - b.r * 0.4) {
        const gain = Math.round(b.score * 0.2) + 10;
        a.score += gain;
        b.score = Math.round(b.score * 0.8);
        b.dying = 0.45; b.eater = a;
        if (a.isPlayer) { sfxGulp(); buzz(150); addShake(0.8); popup('ぱくっ！ +' + gain, b.x, b.z, true); }
        if (b.isPlayer) { sfxEaten(); buzz(300); addShake(1); centerMsg(a.name + ' に食べられた…', 2); }
      }
    }
  }
}

function applyHoleVisuals(t) {
  for (const h of holes) {
    if (!h.alive) { h.label.style.display = 'none'; continue; }
    h.group.position.set(h.x, 0, h.z);
    h.group.scale.setScalar(h.r);
    h.ring.visible = !(h.inv > 0 && Math.floor(t * 8) % 2 === 0);
  }
}

// 自分の穴より手前(カメラ側)にある高い建物を半透明にする
function updateFade() {
  for (const s of solids) {
    if (!s.alive || s.falling) { s.mesh.material = objMat; continue; }
    let fade = false;
    if (state === 'play' && s.h > 3) {
      const dz = s.z - player.z, dx = Math.abs(s.x - player.x);
      fade = dz > -s.half && dz < s.h * 0.75 + s.half + player.r && dx < s.half + player.r + 1;
    }
    const m = fade ? fadeMat : objMat;
    if (s.mesh.material !== m) { s.mesh.material = m; s.mesh.castShadow = !fade; }
  }
}

function updateLabels() {
  let top = null;
  for (const h of holes) if (h.alive && (!top || h.score > top.score)) top = h;
  for (const h of holes) {
    if (!h.alive) continue;
    const [sx, sy, ok] = toScreen(h.x, 0, h.z + h.r + 0.2);
    if (!ok || sx < -50 || sy < -50 || sx > window.innerWidth + 50 || sy > window.innerHeight + 50) { h.label.style.display = 'none'; continue; }
    h.label.style.display = '';
    h.label.style.left = sx + 'px'; h.label.style.top = sy + 'px';
    h.label.classList.toggle('crown', h === top && h.score > 0);
  }
}

const hudCache = { t: -1, s: -1 };

function updateHud(dt) {
  const t = Math.max(0, Math.ceil(timeLeft));
  if (t !== hudCache.t) { hudCache.t = t; $('timer').textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; $('timer').classList.toggle('hurry', timeLeft <= 10); }
  if (player.score !== hudCache.s) { hudCache.s = player.score; $('score').textContent = player.score.toLocaleString(); }
  const lv = levelOf(player.score);
  const a = LV_TABLE[lv], b = LV_TABLE[lv + 1];
  $('lvfill').style.width = (b ? Math.min(100, (player.score - a) / (b - a) * 100) : 100) + '%';
  $('lv').textContent = 'Lv ' + (lv + 1);
  if (lv > lastLevel) { lastLevel = lv; centerMsg('レベルアップ！', 1); sfxLevel(); buzz(60); }
  boardT -= dt;
  if (boardT <= 0) {
    boardT = 0.25;
    const sorted = holes.slice().sort((x, y) => y.score - x.score);
    const myRank = sorted.indexOf(player);
    const rows = sorted.slice(0, 5).map((h, i) => [i, h]);
    if (myRank >= 5) rows.push([myRank, player]);
    $('board').innerHTML = rows.map(([i, h]) => `<div class="${h.isPlayer ? 'mine' : ''}"><span><span class="dot" style="background:${h.color}"></span>${i + 1}. ${escapeHtml(h.name)}</span><span>${h.score}</span></div>`).join('');
  }
  if (centerTimer > 0) { centerTimer -= dt; if (centerTimer <= 0) $('center').textContent = ''; }
  pendingT -= dt;
  if (pendingT <= 0 && pendingPts > 0) { popup('+' + pendingPts, player.x, player.z - player.r * 0.5); pendingPts = 0; pendingT = 0.28; }
}
function escapeHtml(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

// ================= カメラ =================
const camTarget = new THREE.Vector3(), camPos = new THREE.Vector3();
let shadowSize = 0;
function updateCamera(dt, t) {
  let fx, fz, dist;
  if (state === 'title') {
    const a = t * 0.08;
    fx = Math.cos(a) * 20; fz = Math.sin(a) * 20; dist = 70;
    camPos.set(fx + Math.cos(a + 1.2) * dist * 0.6, dist * 0.75, fz + Math.sin(a + 1.2) * dist * 0.6);
    camTarget.set(fx, 0, fz);
    camera.position.copy(camPos);
  } else {
    fx = player.x; fz = player.z;
    const r = player.alive ? Math.max(player.r, 0.9) : radiusFor(player.score);
    dist = 11 + r * 6.2;
    camPos.set(fx, dist * 0.92, fz + dist * 0.62);
    const k = 1 - Math.exp(-dt * 5);
    camera.position.lerp(camPos, k);
    if (shake > 0) {
      const a = shake * shake * (0.25 + r * 0.06);
      camera.position.x += rnd(-a, a); camera.position.y += rnd(-a, a) * 0.5; camera.position.z += rnd(-a, a);
      shake = Math.max(0, shake - dt * 2.5);
    }
    camTarget.lerp(v3.set(fx, 0, fz - r * 0.3), k);
  }
  camera.lookAt(camTarget);
  const s = Math.ceil((dist * 1.4 + 12) / 8) * 8;
  if (s !== shadowSize) {
    shadowSize = s;
    const c = sun.shadow.camera;
    c.left = -s; c.right = s; c.top = s; c.bottom = -s; c.near = 1; c.far = 260;
    c.updateProjectionMatrix();
  }
  sun.target.position.set(camTarget.x, 0, camTarget.z);
  sun.position.set(camTarget.x + 40, 90, camTarget.z + 25);
}

// ================= ループ =================
const clock = new THREE.Clock();
let lastFrame = 0, frameNo = 0, shadowDirty = true;
function frame(ts) {
  requestAnimationFrame(frame);
  // 省エネモードは 30fps、タイトル・結果画面は 20fps に抑える
  const fps = state !== 'play' ? 20 : eco ? 30 : 60;
  if (ts - lastFrame < 1000 / fps - 3) return;
  lastFrame = ts;
  const dt = Math.min(clock.getDelta(), 1 / 15);
  const t = clock.elapsedTime;
  step(dt, t);
  // 影は毎フレームではなく間引いて更新(省エネは3回に1回)
  frameNo++;
  if (frameNo % (eco ? 3 : 2) === 0 || shadowDirty) { renderer.shadowMap.needsUpdate = true; shadowDirty = false; }
  renderer.render(scene, camera);
}
function step(dt, t) {
  if (state === 'play') {
    const before = Math.ceil(timeLeft);
    timeLeft -= dt;
    const after = Math.ceil(timeLeft);
    if (after !== before && after <= 5 && after >= 0) sfxTick(after === 0);
    updateHoles(dt);
    updateObjects(dt);
    if (timeLeft <= 0) finish();
  } else if (state === 'title') {
    updateObjects(dt);
  } else {
    updateObjects(dt);
  }
  applyHoleVisuals(t);
  updateCamera(dt, t);
  updateFade();
  if (state === 'play') { updateHud(dt); updateLabels(); }
}

function start() {
  initAudio();
  playerName = ($('name').value || 'あなた').trim().slice(0, 8) || 'あなた';
  buildWorld();
  timeLeft = GAME_TIME; lastLevel = 0; pendingPts = 0; boardT = 0;
  camera.position.set(player.x, 30, player.z + 20);
  camTarget.set(player.x, 0, player.z);
  $('title').classList.add('hidden'); $('result').classList.add('hidden'); $('hud').classList.remove('hidden');
  state = 'play';
  centerMsg('スタート！', 1.2);
  startBgm();
  sfxLevel();
}

function finish() {
  state = 'result';
  stopBgm(); sfxFinish(); buzz(200);
  touch.on = false; joy.classList.add('hidden');
  const sorted = holes.slice().sort((x, y) => y.score - x.score);
  const rank = sorted.indexOf(player) + 1;
  $('resultTitle').textContent = rank === 1 ? '👑 優勝！' : `${rank}位`;
  $('rank').innerHTML = sorted.map((h, i) => `<li class="${h.isPlayer ? 'mine' : ''}"><span><span style="color:${h.color}">●</span> ${i + 1}. ${escapeHtml(h.name)}</span><span>${h.score}</span></li>`).join('');
  let best = 0;
  try { best = +localStorage.getItem('marunomi_best') || 0; if (player.score > best) { localStorage.setItem('marunomi_best', player.score); } } catch (e) { /* 保存できなくても続行 */ }
  $('best').textContent = player.score > best ? `ハイスコア更新！ ${player.score}` : `ハイスコア ${best}`;
  $('hud').classList.add('hidden');
  $('result').classList.remove('hidden');
}

// ================= タイトル画面 =================
const sw = $('swatches');
COLORS.slice(0, 6).forEach((c, i) => {
  const d = document.createElement('div');
  d.className = 'sw' + (i === 0 ? ' on' : '');
  d.style.background = c;
  d.onclick = () => { playerColor = c; sw.querySelectorAll('.sw').forEach(e => e.classList.remove('on')); d.classList.add('on'); };
  sw.appendChild(d);
});
$('start').onclick = start;
$('retry').onclick = start;
$('mute').addEventListener('pointerdown', e => { e.stopPropagation(); initAudio(); setMuted(!muted); });
$('mute').textContent = muted ? '🔇' : '🔊';

buildWorld();
// タイトル背景では穴を隠す
for (const h of holes) { h.alive = false; h.respawn = 1e9; h.group.visible = false; }
requestAnimationFrame(frame);
$('eco').addEventListener('pointerdown', e => {
  e.stopPropagation(); eco = !eco;
  try { localStorage.setItem('marunomi_eco', eco ? '1' : '0'); } catch (err) { /* なくても動く */ }
  applyQuality(); centerMsg(eco ? '省エネモード' : 'きれいモード', 1);
});

// テスト用のフック
window.__game = { info: () => ({ ...renderer.info.render }), step: (dt, n) => { for (let i = 0; i < n; i++) step(dt, clock.elapsedTime); }, get holes() { return holes; }, get state() { return state; }, get objects() { return objects; }, set timeLeft(v) { timeLeft = v; } };
})();
