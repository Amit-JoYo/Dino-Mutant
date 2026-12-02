/* 3D sandbox: real 3D bricks on a baseplate. Drag to turn the view, pinch or scroll to zoom, tap to put the chosen brick
   down (it drops until it rests on the baseplate or on other bricks), tap a brick with the sponge to take it away.
   Uses a trimmed copy of three.js (vendor/). If WebGL is missing, Brick Lab keeps the flat 2D board instead. */
import * as T from '../vendor/three-lite.min.js';

const BL = window.BL;
const $ = BL.$;

const N = 8; // baseplate: N x N studs
const BH = 1.2; // brick height (a stud is 1 wide)
const MAX_Y = 14;
const sel = { p: 0, c: 0, rot: false };
let tool = 'place';
let history = [];

let renderer; let scene; let camera; let controls; let raycaster; let canvas;
let brickGroup; let ghost = null; let baseplate;
let pickables = [];
let queued = false;

const geoCache = {};
const matCache = {};
const geo = (key, make) => geoCache[key] || (geoCache[key] = make());
const mat = (c, ghostMode) => {
  const k = `${c}${ghostMode ? 'g' : ''}`;
  if (!matCache[k]) {
    matCache[k] = new T.MeshStandardMaterial({ color: new T.Color(BL.COLORS[c][0]), roughness: 0.42, metalness: 0.02, transparent: !!ghostMode, opacity: ghostMode ? 0.55 : 1 });
  }
  return matCache[k];
};

const bricks = () => BL.state.sandbox3d || (BL.state.sandbox3d = []);

function request() {
  if (queued || !renderer) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    renderer.render(scene, camera);
  });
}

/* Heights of the stacks, so a brick can be dropped on top and bricks can settle after one is removed. */
function settle(list) {
  const H = {};
  list.slice().sort((a, b) => a.y - b.y).forEach((b) => {
    let y = 0;
    for (let i = 0; i < b.w; i++) for (let j = 0; j < b.d; j++) y = Math.max(y, H[`${b.x + i},${b.z + j}`] || 0);
    b.y = y;
    for (let i = 0; i < b.w; i++) for (let j = 0; j < b.d; j++) H[`${b.x + i},${b.z + j}`] = y + 1;
  });
}

function dropY(x, z, w, d, list) {
  let y = 0;
  list.forEach((b) => {
    if (b.x < x + w && x < b.x + b.w && b.z < z + d && z < b.z + b.d) y = Math.max(y, b.y + 1);
  });
  return y;
}

function dims() {
  const [w, d] = BL.PIECES[sel.p];
  return sel.rot ? [d, w] : [w, d];
}

/* A brick as 3D objects: a box, little cylinders for the studs, and a thin outline. */
function makeBrick(b, ghostMode) {
  const g = new T.Group();
  const m = mat(b.c, ghostMode);
  const box = new T.Mesh(geo(`box${b.w}x${b.d}`, () => new T.BoxGeometry(b.w - 0.05, BH - 0.04, b.d - 0.05)), m);
  box.position.set(b.x + b.w / 2, b.y * BH + BH / 2, b.z + b.d / 2);
  box.castShadow = !ghostMode;
  box.receiveShadow = true;
  g.add(box);
  if (!ghostMode) {
    const edges = new T.LineSegments(geo(`edge${b.w}x${b.d}`, () => new T.EdgesGeometry(new T.BoxGeometry(b.w - 0.05, BH - 0.04, b.d - 0.05))), new T.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22 }));
    edges.position.copy(box.position);
    g.add(edges);
  }
  const stud = geo('stud', () => new T.CylinderGeometry(0.3, 0.3, 0.22, 18));
  for (let i = 0; i < b.w; i++) {
    for (let j = 0; j < b.d; j++) {
      const s = new T.Mesh(stud, m);
      s.position.set(b.x + i + 0.5, b.y * BH + BH + 0.09, b.z + j + 0.5);
      s.castShadow = !ghostMode;
      g.add(s);
    }
  }
  return { group: g, box };
}

function rebuild() {
  while (brickGroup.children.length) brickGroup.remove(brickGroup.children[0]);
  pickables = [baseplate];
  bricks().forEach((b, i) => {
    const { group, box } = makeBrick(b, false);
    box.userData.idx = i;
    pickables.push(box);
    brickGroup.add(group);
  });
  $('sb-count').textContent = bricks().length ? `🧱 ${bricks().length} לְבֵנִים. גְּרִירָה מְסַבֶּבֶת אֶת הַמַּבָּט, צְבִיטָה מְקָרֶבֶת.` : 'לַחֲצִי עַל הַלּוּחַ כְּדֵי לְהַנִּיחַ לְבֵנָה. גְּרִירָה מְסַבֶּבֶת אֶת הַמַּבָּט 🔄';
  request();
}

function snapshot() {
  history.push(JSON.stringify(bricks()));
  if (history.length > 30) history.shift();
}

/* Where the pointer is pointing: the brick under it, and the baseplate cell it would go on. */
function pick(clientX, clientY) {
  const r = canvas.getBoundingClientRect();
  const ndc = new T.Vector2(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
  const hit = raycaster.intersectObjects(pickables, false)[0];
  if (!hit) return null;
  const n = hit.face ? hit.face.normal : new T.Vector3(0, 1, 0);
  const q = hit.point.clone().add(n.clone().multiplyScalar(0.06));
  const cx = Math.min(N - 1, Math.max(0, Math.floor(q.x)));
  const cz = Math.min(N - 1, Math.max(0, Math.floor(q.z)));
  return { cx, cz, idx: hit.object.userData.idx };
}

function placement(cx, cz) {
  const [w, d] = dims();
  const x = Math.min(N - w, Math.max(0, cx - Math.floor((w - 1) / 2)));
  const z = Math.min(N - d, Math.max(0, cz - Math.floor((d - 1) / 2)));
  return { x, z, w, d, y: dropY(x, z, w, d, bricks()), c: sel.c };
}

function onTap(e) {
  const h = pick(e.clientX, e.clientY);
  if (!h) return;
  if (tool === 'erase') {
    if (h.idx === undefined) return;
    snapshot();
    BL.state.sandbox3d = bricks().filter((_, i) => i !== h.idx);
    settle(BL.state.sandbox3d);
  } else {
    const b = placement(h.cx, h.cz);
    if (b.y >= MAX_Y) return BL.toast('גָּבוֹהַּ מִדַּי! 🏗️');
    snapshot();
    bricks().push(b);
  }
  hideGhost();
  BL.save();
  rebuild();
}

function hideGhost() {
  if (ghost) { scene.remove(ghost); ghost = null; }
}

function onHover(e) {
  if (e.pointerType !== 'mouse' || e.buttons || tool !== 'place') return;
  const h = pick(e.clientX, e.clientY);
  hideGhost();
  if (h) {
    ghost = makeBrick(placement(h.cx, h.cz), true).group;
    scene.add(ghost);
  }
  request();
}

/* ---------- palette (same buttons as the flat board) ---------- */
function palette() {
  const u = BL.unlocks();
  $('sb-pieces').innerHTML = BL.PIECES.map(([w, h], i) => {
    const lock = i >= u.pieces;
    const c = lock ? '#cfc7bb' : BL.COLORS[sel.c][0];
    const k = 14;
    let studs = '';
    for (let s = 0; s < w; s++) studs += `<circle cx="${s * k + k / 2 + 2}" cy="3" r="3" fill="${c}"/>`;
    return `<button class="pc${i === sel.p ? ' on' : ''}${lock ? ' lock' : ''}" data-p="${i}" aria-label="${w} על ${h}">
      <svg width="${w * k + 4}" height="${h * k + 8}" viewBox="0 0 ${w * k + 4} ${h * k + 8}">${studs}<rect x="2" y="6" width="${w * k}" height="${h * k}" rx="3" fill="${c}" stroke="rgba(0,0,0,.35)"/></svg>${lock ? '<i>🔒</i>' : ''}</button>`;
  }).join('');
  $('sb-colors').innerHTML = BL.COLORS.map((c, i) => {
    const lock = i >= u.colors;
    return `<button class="sw${i === sel.c ? ' on' : ''}${lock ? ' lock' : ''}" data-c="${i}" style="background:${lock ? '#cfc7bb' : c[0]}" aria-label="${c[1]}">${lock ? '🔒' : ''}</button>`;
  }).join('');
  $('sb-place').classList.toggle('on', tool === 'place');
  $('sb-erase').classList.toggle('on', tool === 'erase');
}

function resize() {
  const wrap = $('sb-svg').parentElement;
  const w = Math.max(240, Math.floor(wrap.clientWidth));
  if (!w || !renderer) return;
  renderer.setSize(w, w, false);
  camera.aspect = 1;
  camera.updateProjectionMatrix();
  request();
}

/* Returns true when the 3D board is ready; false means "use the flat board". */
function init() {
  try {
    canvas = $('sb-3d');
    renderer = new T.WebGLRenderer({ canvas, antialias: true });
  } catch (e) {
    return false;
  }
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.shadowMap.enabled = true;
  scene = new T.Scene();
  scene.background = new T.Color(0xd8efff);
  camera = new T.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(N * 1.5, N * 1.3, N * 2.0);

  scene.add(new T.HemisphereLight(0xffffff, 0xaab8c8, 1.0));
  const sun = new T.DirectionalLight(0xffffff, 1.5);
  sun.position.set(N * 0.9, 16, N * 0.3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 50 });
  sun.target.position.set(N / 2, 0, N / 2);
  scene.add(sun, sun.target);

  baseplate = new T.Mesh(new T.BoxGeometry(N + 0.3, 0.5, N + 0.3), new T.MeshStandardMaterial({ color: 0x3fa564, roughness: 0.6 }));
  baseplate.position.set(N / 2, -0.25, N / 2);
  baseplate.receiveShadow = true;
  scene.add(baseplate);
  const studMat = new T.MeshStandardMaterial({ color: 0x4fbf78, roughness: 0.5 });
  const studs = new T.InstancedMesh(new T.CylinderGeometry(0.3, 0.3, 0.16, 16), studMat, N * N);
  const m4 = new T.Matrix4();
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { m4.setPosition(i + 0.5, 0.08, j + 0.5); studs.setMatrixAt(i * N + j, m4); }
  studs.receiveShadow = true;
  scene.add(studs);
  const floor = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ opacity: 0.2 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(N / 2, -0.52, N / 2);
  floor.receiveShadow = true;
  scene.add(floor);
  brickGroup = new T.Group();
  scene.add(brickGroup);
  raycaster = new T.Raycaster();

  controls = new T.OrbitControls(camera, canvas);
  controls.target.set(N / 2, 1.6, N / 2);
  controls.enablePan = false;
  controls.minDistance = 9;
  controls.maxDistance = 36;
  controls.maxPolarAngle = Math.PI / 2.05;
  controls.addEventListener('change', request);
  controls.update();

  // A short press that did not move is a tap; anything else was turning the view.
  let down = null;
  canvas.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, t: Date.now() }; });
  canvas.addEventListener('pointerup', (e) => {
    if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 8 && Date.now() - down.t < 600) onTap(e);
    down = null;
  });
  canvas.addEventListener('pointermove', onHover);
  canvas.addEventListener('pointerleave', () => { hideGhost(); request(); });
  window.addEventListener('resize', resize);

  $('sb-pieces').addEventListener('click', (e) => {
    const b = e.target.closest('[data-p]');
    if (!b) return;
    if (Number(b.dataset.p) >= BL.unlocks().pieces) return BL.toast('מְסַיְּמִים הַזְמָנוֹת וּמְקַבְּלִים לְבֵנוֹת חֲדָשׁוֹת 📋');
    sel.p = Number(b.dataset.p);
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
  $('sb-erase').onclick = () => { tool = 'erase'; hideGhost(); palette(); request(); };
  $('sb-rot').onclick = () => { sel.rot = !sel.rot; BL.toast(sel.rot ? 'הַלְּבֵנָה מְסֻבֶּבֶת' : 'הַלְּבֵנָה יְשָׁרָה'); };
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

  $('sb-svg').hidden = true;
  canvas.hidden = false;
  return true;
}

window.Sandbox3D = {
  init,
  enter() {
    palette();
    resize();
    rebuild();
  },
};
