/* 3D sandbox: real 3D bricks on a baseplate (8, 16, 24 or 32 studs wide). Drag turns the view, pinch or scroll zooms,
   two fingers move it; a tap puts the chosen part down (it drops until it rests on the baseplate or on other parts),
   the sponge takes a part away and what was on top settles down. Uses a trimmed copy of three.js (vendor/).
   If WebGL is missing, Brick Lab keeps the flat 2D board instead. */
import * as T from '../vendor/three-lite.min.js';
import { PH, CATEGORIES, CATALOG, ORDER, partOf, footprint, studSpots, build, STUD, studGeometry, setLampGlow } from './parts3d.js';
import { createPlay } from './play3d.js';

const BL = window.BL;
const $ = BL.$;

const SIZES = [8, 16, 24, 32, 48, 64, 96];
const GROUNDS = [['#3fa564', '#52c27a', 'דֶּשֶׁא'], ['#7d7d89', '#9a9aa6', 'כְּבִישׁ'], ['#3f8fe0', '#6cb0f2', 'מַיִם'], ['#d9c28a', '#e8d6a6', 'חוֹל'], ['#f0f0f0', '#ffffff', 'לָבָן']];
const MAX_UNITS = 66; // 22 bricks high

const sel = { id: 'b2x2', c: 0, rot: 0, cat: 'bricks' };
let tool = 'place';
let history = [];

let renderer; let scene; let camera; let controls; let raycaster; let canvas; let sun; let hemi; let play = null;
let partGroups = [];
let brickGroup; let ghost = null; let board = null;
let pickables = [];
let studMeshes = [];
let queued = false;
let N = 16;

const matCache = {};
const mat = (c, ghostMode) => {
  const k = `${c}${ghostMode ? 'g' : ''}`;
  if (!matCache[k]) matCache[k] = new T.MeshStandardMaterial({ color: new T.Color(BL.COLORS[c][0]), roughness: 0.42, metalness: 0.02, transparent: !!ghostMode, opacity: ghostMode ? 0.55 : 1 });
  return matCache[k];
};

const bricks = () => BL.state.sandbox3d || (BL.state.sandbox3d = []);
const cfg = () => BL.state.board3d || (BL.state.board3d = { n: 16, ground: 0 });
const unlockedCount = (orders) => Math.min(ORDER.length, 8 + 2 * orders);
const isOpen = (id) => ORDER.indexOf(id) < unlockedCount(BL.state.orders);

function request() {
  if (queued || !renderer) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    renderer.render(scene, camera);
  });
}

const fpOf = (b) => { const def = partOf(b.id); const [fw, fd] = footprint(def, b.rot); return { def, fw, fd, h: def.h }; };

/* A part dropped on a footprint rests on the highest thing under it. */
function dropY(x, z, fw, fd, list) {
  let y = 0;
  list.forEach((b) => {
    const f = fpOf(b);
    if (b.x < x + fw && x < b.x + f.fw && b.z < z + fd && z < b.z + f.fd) y = Math.max(y, b.y + f.h);
  });
  return y;
}

function settle(list) {
  const placed = [];
  list.slice().sort((a, b) => a.y - b.y).forEach((b) => {
    const f = fpOf(b);
    b.y = dropY(b.x, b.z, f.fw, f.fd, placed);
    placed.push(b);
  });
}

/* Older saves stored plain boxes with a width and depth; turn them into catalog parts. */
function migrate() {
  const list = bricks();
  if (!list.some((b) => !b.id)) return;
  BL.state.sandbox3d = list.map((b) => {
    if (b.id) return b;
    const lo = Math.min(b.w, b.d);
    const hi = Math.max(b.w, b.d);
    const id = `b${lo}x${hi}`;
    const def = partOf(id) || partOf('b2x2');
    return { id: def.id, x: b.x, z: b.z, rot: b.w > b.d && def.w < def.d ? 1 : (b.w < b.d && def.w > def.d ? 1 : 0), y: (b.y || 0) * 3, c: b.c || 0 };
  });
  settle(BL.state.sandbox3d);
  BL.save();
}

/* ---------- drawing the parts ---------- */
function place(group, b, f) {
  group.position.set(b.x + f.fw / 2, b.y * PH, b.z + f.fd / 2);
  group.rotation.y = (b.rot * Math.PI) / 2;
}

function worldStuds(b, f) {
  const th = (b.rot * Math.PI) / 2;
  const cs = Math.cos(th);
  const sn = Math.sin(th);
  return studSpots(f.def).map(([lx, lz]) => [b.x + f.fw / 2 + lx * cs + lz * sn, b.y * PH + f.h * PH + STUD.h / 2 - 0.02, b.z + f.fd / 2 - lx * sn + lz * cs]);
}

function rebuild() {
  while (brickGroup.children.length) brickGroup.remove(brickGroup.children[0]);
  partGroups = [];
  studMeshes.forEach((m) => scene.remove(m));
  studMeshes = [];
  pickables = [board.plate];
  const byColor = {};
  bricks().forEach((b, i) => {
    const f = fpOf(b);
    const g = build(f.def, mat(b.c, false), {});
    place(g, b, f);
    g.traverse((o) => { if (o.isMesh) { o.userData.idx = i; pickables.push(o); } });
    brickGroup.add(g);
    partGroups[i] = g;
    (byColor[b.c] || (byColor[b.c] = [])).push(...worldStuds(b, f));
  });
  const m4 = new T.Matrix4();
  Object.keys(byColor).forEach((c) => {
    const spots = byColor[c];
    const im = new T.InstancedMesh(studGeometry(), mat(Number(c), false), spots.length);
    spots.forEach((s, k) => { m4.setPosition(s[0], s[1], s[2]); im.setMatrixAt(k, m4); });
    im.castShadow = true;
    scene.add(im);
    studMeshes.push(im);
  });
  $('sb-count').textContent = bricks().length ? `🧱 ${bricks().length} חֲלָקִים. גְּרִירָה מְסַבֶּבֶת אֶת הַמַּבָּט, שְׁתֵּי אֶצְבָּעוֹת מְזִיזוֹת.` : 'לַחֲצִי עַל הַלּוּחַ כְּדֵי לְהַנִּיחַ חֵלֶק. גְּרִירָה מְסַבֶּבֶת אֶת הַמַּבָּט 🔄';
  request();
}

function snapshot() {
  history.push(JSON.stringify(bricks()));
  if (history.length > 30) history.shift();
}

/* ---------- the baseplate ---------- */
function buildBoard() {
  if (board) { scene.remove(board.plate, board.studs, board.floor); board.studs.dispose(); }
  const gr = GROUNDS[cfg().ground] || GROUNDS[0];
  const plate = new T.Mesh(new T.BoxGeometry(N + 0.3, 0.5, N + 0.3), new T.MeshStandardMaterial({ color: new T.Color(gr[0]), roughness: 0.6 }));
  plate.position.set(N / 2, -0.25, N / 2);
  plate.receiveShadow = true;
  const studs = new T.InstancedMesh(new T.CylinderGeometry(0.3, 0.3, 0.16, 14), new T.MeshStandardMaterial({ color: new T.Color(gr[1]), roughness: 0.5 }), N * N);
  const m4 = new T.Matrix4();
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { m4.setPosition(i + 0.5, 0.08, j + 0.5); studs.setMatrixAt(i * N + j, m4); }
  studs.receiveShadow = true;
  const floor = new T.Mesh(new T.PlaneGeometry(N * 4, N * 4), new T.ShadowMaterial({ opacity: 0.2 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(N / 2, -0.52, N / 2);
  floor.receiveShadow = true;
  scene.add(plate, studs, floor);
  board = { plate, studs, floor };

  controls.target.set(N / 2, 1.6, N / 2);
  controls.minDistance = 8;
  controls.maxDistance = Math.min(N * 3.2, 150);
  camera.far = N * 12;
  camera.updateProjectionMatrix();
  fitShadow();
}

/* The sun's shadow box: the whole board when it is small, otherwise a patch that follows what she is looking at. */
function shadowAround(cx, cz, half) {
  const s = sun.shadow.camera;
  if (s.right !== half) {
    Object.assign(s, { left: -half, right: half, top: half, bottom: -half, near: 1, far: half * 9 });
    s.updateProjectionMatrix();
    const size = half > 14 ? 2048 : 1024;
    sun.shadow.mapSize.set(size, size);
    if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
  }
  sun.target.position.set(cx, 0, cz);
  sun.position.set(cx + half * 1.05, half * 1.65, cz + half * 0.35);
}

function fitShadow() {
  if (N <= 32) shadowAround(N / 2, N / 2, N * 0.85);
  else shadowAround(controls.target.x, controls.target.z, 24);
}

/* Look at the middle of what she built (or the middle of the board when it is empty), from a comfortable distance. */
function frameCamera() {
  let cx = N / 2;
  let cz = N / 2;
  const list = bricks();
  if (list.length) {
    let x0 = N; let x1 = 0; let z0 = N; let z1 = 0;
    list.forEach((b) => { const f = fpOf(b); x0 = Math.min(x0, b.x); x1 = Math.max(x1, b.x + f.fw); z0 = Math.min(z0, b.z); z1 = Math.max(z1, b.z + f.fd); });
    cx = (x0 + x1) / 2;
    cz = (z0 + z1) / 2;
  }
  const s = Math.min(N, 24);
  controls.target.set(cx, 1.6, cz);
  camera.position.set(cx + s * 1.2, s * 1.05, cz + s * 1.6);
  controls.update();
  fitShadow();
}

/* ---------- pointing ---------- */
function pick(clientX, clientY) {
  const r = canvas.getBoundingClientRect();
  const ndc = new T.Vector2(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
  const hit = raycaster.intersectObjects(pickables, false)[0];
  if (!hit) return null;
  const n = hit.face ? hit.face.normal : new T.Vector3(0, 1, 0);
  const q = hit.point.clone().add(n.clone().transformDirection(hit.object.matrixWorld).multiplyScalar(0.06));
  return { cx: Math.min(N - 1, Math.max(0, Math.floor(q.x))), cz: Math.min(N - 1, Math.max(0, Math.floor(q.z))), idx: hit.object.userData.idx };
}

function placement(cx, cz) {
  const def = partOf(sel.id);
  const [fw, fd] = footprint(def, sel.rot);
  const x = Math.min(N - fw, Math.max(0, cx - Math.floor((fw - 1) / 2)));
  const z = Math.min(N - fd, Math.max(0, cz - Math.floor((fd - 1) / 2)));
  return { id: sel.id, x, z, rot: sel.rot, y: dropY(x, z, fw, fd, bricks()), c: sel.c };
}

function onTap(e) {
  if (play && play.active()) return;
  const h = pick(e.clientX, e.clientY);
  if (!h) return;
  if (tool === 'erase') {
    if (h.idx === undefined) return;
    snapshot();
    BL.state.sandbox3d = bricks().filter((_, i) => i !== h.idx);
    settle(BL.state.sandbox3d);
  } else {
    if (!isOpen(sel.id)) return BL.toast('הַחֵלֶק הַזֶּה עוֹד נָעוּל 🔒');
    const b = placement(h.cx, h.cz);
    if (b.y + partOf(b.id).h > MAX_UNITS) return BL.toast('גָּבוֹהַּ מִדַּי! 🏗️');
    snapshot();
    bricks().push(b);
  }
  hideGhost();
  BL.save();
  rebuild();
}

function hideGhost() {
  if (ghost) {
    (ghost.userData.extra || []).forEach((s) => scene.remove(s));
    scene.remove(ghost);
    ghost = null;
  }
}
const hideGhostFull = hideGhost;

function onHover(e) {
  if (play && play.active()) return;
  if (e.pointerType !== 'mouse' || e.buttons || tool !== 'place' || !isOpen(sel.id)) return;
  const h = pick(e.clientX, e.clientY);
  hideGhost();
  if (h) {
    const b = placement(h.cx, h.cz);
    const f = fpOf(b);
    ghost = build(f.def, mat(b.c, true), { ghost: true });
    place(ghost, b, f);
    worldStuds(b, f).forEach((s) => {
      const st = new T.Mesh(studGeometry(), mat(b.c, true));
      st.position.set(...s);
      scene.add(st);
      ghost.userData.extra = (ghost.userData.extra || []).concat(st);
    });
    scene.add(ghost);
  }
  request();
}

/* ---------- palette ---------- */
function iconOf(def, locked) {
  const c = locked ? '#cfc7bb' : BL.COLORS[sel.c][0];
  if (def.studs === 'all' && def.kind === 'box') {
    const k = Math.max(5, Math.min(14, Math.floor(46 / Math.max(def.w, def.d))));
    let studs = '';
    for (let i = 0; i < def.w; i++) for (let j = 0; j < def.d; j++) studs += `<circle cx="${i * k + k / 2 + 2}" cy="${j * k + k / 2 + 2}" r="${k * 0.3}" fill="rgba(255,255,255,.55)"/>`;
    return `<svg width="${def.w * k + 4}" height="${def.d * k + 4}" viewBox="0 0 ${def.w * k + 4} ${def.d * k + 4}"><rect x="2" y="2" width="${def.w * k}" height="${def.d * k}" rx="3" fill="${c}" stroke="rgba(0,0,0,.35)"/>${studs}</svg>`;
  }
  if (def.kind === 'box') {
    const k = Math.max(5, Math.min(14, Math.floor(46 / Math.max(def.w, def.d))));
    return `<svg width="${def.w * k + 4}" height="${def.d * k + 4}" viewBox="0 0 ${def.w * k + 4} ${def.d * k + 4}"><rect x="2" y="2" width="${def.w * k}" height="${def.d * k}" rx="3" fill="${c}" stroke="rgba(0,0,0,.35)"/></svg>`;
  }
  return `<span class="pc-emoji">${def.ic}</span>`;
}

function palette() {
  $('sb-cats').innerHTML = CATEGORIES.map(([id, ic, n]) => `<button class="cat${id === sel.cat ? ' on' : ''}" data-cat="${id}" aria-label="${n}"><span>${ic}</span><small>${n}</small></button>`).join('');
  $('sb-pieces').innerHTML = CATALOG.filter((p) => p.cat === sel.cat).map((def) => {
    const lock = !isOpen(def.id);
    const short = def.n.replace(/^[^\s]+\s/, '');
    return `<button class="pc${def.id === sel.id ? ' on' : ''}${lock ? ' lock' : ''}" data-id="${def.id}" title="${def.n}">${iconOf(def, lock)}<small>${/\d/.test(short) ? short : def.n}</small>${lock ? '<i>🔒</i>' : ''}</button>`;
  }).join('');
  $('sb-colors').innerHTML = BL.COLORS.map((c, i) => {
    const lock = i >= BL.unlocks().colors;
    return `<button class="sw${i === sel.c ? ' on' : ''}${lock ? ' lock' : ''}" data-c="${i}" style="background:${lock ? '#cfc7bb' : c[0]}" aria-label="${c[1]}">${lock ? '🔒' : ''}</button>`;
  }).join('');
  $('sb-place').classList.toggle('on', tool === 'place');
  $('sb-erase').classList.toggle('on', tool === 'erase');
  $('sb-rot').textContent = `🔄 ${sel.rot * 90}°`;
  $('sb-size').textContent = `📐 ${N}×${N}`;
  $('sb-ground').textContent = `🎨 ${GROUNDS[cfg().ground][2]}`;
}

function resize() {
  const wrap = $('sb-svg').parentElement;
  const playing = $('screen-sandbox').classList.contains('playing');
  const w = Math.max(240, Math.floor(wrap.clientWidth));
  const h = playing ? Math.max(240, Math.floor(wrap.clientHeight)) : w;
  if (!w || !renderer) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  request();
}

function setSize(n) {
  const fits = (s) => bricks().every((b) => { const f = fpOf(b); return b.x + f.fw <= s && b.z + f.fd <= s; });
  if (!fits(n)) return BL.toast('יֵשׁ חֲלָקִים מִחוּץ לַלּוּחַ הַקָּטָן. קֹדֶם מְפַנִּים 🧽');
  N = n;
  cfg().n = n;
  BL.save();
  buildBoard();
  frameCamera();
  palette();
  rebuild();
}

/* The size button goes to the next board that still holds everything she built. */
function nextSize() {
  const fits = (s) => bricks().every((b) => { const f = fpOf(b); return b.x + f.fw <= s && b.z + f.fd <= s; });
  const at = SIZES.indexOf(N);
  for (let k = 1; k <= SIZES.length; k++) {
    const s = SIZES[(at + k) % SIZES.length];
    if (s !== N && fits(s)) return setSize(s);
  }
  BL.toast('אֵין לוּחַ אַחֵר שֶׁמַּתְאִים לַבִּנְיָה');
}

/* Returns true when the 3D board is ready; false means "use the flat board". */
function init() {
  try {
    canvas = $('sb-3d');
    renderer = new T.WebGLRenderer({ canvas, antialias: true });
  } catch (e) {
    return false;
  }
  migrate();
  N = SIZES.includes(cfg().n) ? cfg().n : 16;
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.shadowMap.enabled = true;
  scene = new T.Scene();
  scene.background = new T.Color(0xd8efff);
  camera = new T.PerspectiveCamera(38, 1, 0.1, 200);
  hemi = new T.HemisphereLight(0xffffff, 0xaab8c8, 1.0);
  scene.add(hemi);
  sun = new T.DirectionalLight(0xffffff, 1.5);
  sun.castShadow = true;
  scene.add(sun, sun.target);
  brickGroup = new T.Group();
  scene.add(brickGroup);
  raycaster = new T.Raycaster();

  controls = new T.OrbitControls(camera, canvas);
  controls.maxPolarAngle = Math.PI / 2.05;
  controls.screenSpacePanning = false;
  controls.addEventListener('change', () => {
    // Keep the point she is looking at on the board, moving the camera with it.
    const t = controls.target;
    const c = t.clone();
    c.x = Math.min(N, Math.max(0, c.x));
    c.z = Math.min(N, Math.max(0, c.z));
    c.y = Math.min(16, Math.max(0, c.y));
    if (!c.equals(t)) { camera.position.add(c.clone().sub(t)); t.copy(c); }
    if (N > 32) fitShadow();
    request();
  });
  buildBoard();
  frameCamera();

  // A short press that did not move is a tap; anything else was turning the view.
  let down = null;
  canvas.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, t: Date.now() }; });
  canvas.addEventListener('pointerup', (e) => {
    if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 8 && Date.now() - down.t < 600) onTap(e);
    down = null;
  });
  canvas.addEventListener('pointermove', (e) => { hideGhostFull(); onHover(e); });
  canvas.addEventListener('pointerleave', () => { hideGhostFull(); request(); });
  window.addEventListener('resize', resize);

  $('sb-cats').addEventListener('click', (e) => {
    const b = e.target.closest('[data-cat]');
    if (!b) return;
    sel.cat = b.dataset.cat;
    palette();
  });
  $('sb-pieces').addEventListener('click', (e) => {
    const b = e.target.closest('[data-id]');
    if (!b) return;
    if (!isOpen(b.dataset.id)) return BL.toast('מְסַיְּמִים הַזְמָנוֹת וּמְקַבְּלִים חֲלָקִים חֲדָשִׁים 📋');
    sel.id = b.dataset.id;
    tool = 'place';
    palette();
  });
  $('sb-colors').addEventListener('click', (e) => {
    const b = e.target.closest('[data-c]');
    if (!b) return;
    if (Number(b.dataset.c) >= BL.unlocks().colors) return BL.toast('מְסַיְּמִים הַזְמָנוֹת וּמְקַבְּלִים צְבָעִים חֲדָשִׁים 📋');
    sel.c = Number(b.dataset.c);
    tool = 'place';
    palette();
  });
  $('sb-place').onclick = () => { tool = 'place'; palette(); };
  $('sb-erase').onclick = () => { tool = 'erase'; hideGhostFull(); palette(); request(); };
  $('sb-rot').onclick = () => { sel.rot = (sel.rot + 1) % 4; palette(); };
  $('sb-size').onclick = nextSize;
  $('sb-ground').onclick = () => {
    cfg().ground = (cfg().ground + 1) % GROUNDS.length;
    BL.save();
    buildBoard();
    palette();
    rebuild();
  };
  $('sb-undo').onclick = () => {
    if (!history.length) return;
    BL.state.sandbox3d = JSON.parse(history.pop());
    BL.save();
    rebuild();
  };
  $('sb-clear').onclick = () => {
    if (!bricks().length || !window.confirm('לְנַקּוֹת אֶת הַלּוּחַ?')) return;
    snapshot();
    BL.state.sandbox3d = [];
    BL.save();
    rebuild();
  };

  $('sb-svg').setAttribute('hidden', ''); // an SVG element has no .hidden property, so use the attribute
  canvas.hidden = false;
  ['sb-cats', 'sb-size', 'sb-ground', 'sb-play'].forEach((id) => { $(id).hidden = false; });

  play = createPlay({
    T, scene, camera, renderer, controls, canvas, hemi, sun, $,
    PH, N: () => N, parts: bricks, groups: () => partGroups, partOf, footprint,
    toast: BL.toast, setLampGlow, shadowAround, outfit: () => window.Outfit.resolve(), earn: (n) => BL.addStuds(n),
    onStop() {
      $('screen-sandbox').classList.remove('playing');
      $('play-ui').hidden = true;
      fitShadow();
      frameCamera();
      resize();
      rebuild();
    },
  });
  $('sb-play').onclick = () => {
    hideGhost();
    $('screen-sandbox').classList.add('playing');
    $('play-ui').hidden = false;
    play.start();
    resize();
  };
  window.Sandbox3D.play = play;
  window.Sandbox3D.active = true;
  return true;
}

window.Sandbox3D = {
  active: false,
  init,
  enter() {
    palette();
    resize();
    rebuild();
  },
  leave() { if (play && play.active()) play.stop(); },
  partsUnlocked: unlockedCount,
  partName: (i) => { const d = partOf(ORDER[i]); return d ? d.n : ''; },
};
