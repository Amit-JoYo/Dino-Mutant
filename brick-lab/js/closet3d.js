/* The closet: a small 3D stage where her minifigure turns slowly, categories of clothes, and a try-before-you-buy flow.
   Tapping something she owns wears it right away; tapping something she does not own tries it on, and the button
   at the bottom buys everything she is trying on (if she has enough studs). If WebGL is missing the shop still works, without the preview. */
import * as T from '../vendor/three-lite.min.js';
import { makeFigure } from './figure3d.js';

const BL = window.BL;
const $ = BL.$;

let cat = 'head';
let draft = null;
let renderer; let scene; let camera; let stageFig = null; let raf = 0;
let spin = 0;
let dragging = null;
let ok = false;
let running = false;

function setupStage() {
  try {
    renderer = new T.WebGLRenderer({ canvas: $('cl-3d'), antialias: true });
  } catch (e) {
    return false;
  }
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.shadowMap.enabled = true;
  scene = new T.Scene();
  scene.background = new T.Color(0xe8f3ff);
  camera = new T.PerspectiveCamera(30, 1, 0.1, 60);
  camera.position.set(0, 2.4, 8.0);
  camera.lookAt(0, 1.7, 0);
  scene.add(new T.HemisphereLight(0xffffff, 0xb6c4d6, 1.0));
  const sun = new T.DirectionalLight(0xffffff, 1.4);
  sun.position.set(4, 8, 6);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 5, bottom: -2, near: 1, far: 30 });
  scene.add(sun);
  const base = new T.Mesh(new T.CylinderGeometry(1.5, 1.6, 0.22, 40), new T.MeshStandardMaterial({ color: 0xe4572e, roughness: 0.5 }));
  base.position.y = -0.11;
  base.receiveShadow = true;
  scene.add(base);
  const studs = new T.MeshStandardMaterial({ color: 0xf2693b, roughness: 0.5 });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const s = new T.Mesh(new T.CylinderGeometry(0.14, 0.14, 0.1, 12), studs);
    s.position.set(Math.sin(a) * 1.25, 0.04, Math.cos(a) * 1.25);
    scene.add(s);
  }
  const canvas = $('cl-3d');
  canvas.addEventListener('pointerdown', (e) => { dragging = { x: e.clientX }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => { if (dragging) { spin += (e.clientX - dragging.x) * 0.012; dragging.x = e.clientX; } });
  const end = () => { dragging = null; };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  return true;
}

function showFigure() {
  if (!ok) return;
  if (stageFig) scene.remove(stageFig);
  stageFig = makeFigure(T, window.Outfit.resolve(draft));
  stageFig.rotation.y = spin;
  scene.add(stageFig);
}

function resize() {
  const w = Math.max(200, Math.floor($('cl-3d').parentElement.clientWidth));
  if (ok) { renderer.setSize(w, Math.round(w * 0.95), false); camera.aspect = w / Math.round(w * 0.95); camera.updateProjectionMatrix(); }
}

function loop(t) {
  if (!running) return;
  if (stageFig) {
    if (!dragging) spin += 0.012;
    stageFig.rotation.y = spin;
    const wave = Math.sin(t / 380);
    stageFig.userData.armR.rotation.z = -0.15 - 0.12 * wave;
    stageFig.userData.armL.rotation.z = 0.15 + 0.06 * Math.sin(t / 520);
    stageFig.position.y = Math.max(0, Math.sin(t / 700)) * 0.04;
  }
  renderer.render(scene, camera);
  raf = requestAnimationFrame(loop);
}

/* ---------- the shop ---------- */
const swatch = (i) => (typeof i.face === 'number' ? `<span class="cl-sw" style="background:#${i.face.toString(16).padStart(6, '0')}"></span>` : `<span class="cl-ic">${i.face}</span>`);

function render() {
  const O = window.Outfit;
  const worn = O.worn();
  $('cl-cats').innerHTML = O.SLOTS.map(([id, ic, n]) => `<button class="cat${id === cat ? ' on' : ''}" data-cat="${id}"><span>${ic}</span><small>${n}</small></button>`).join('');
  $('cl-items').innerHTML = O.items(cat).map((i) => {
    const owned = O.owns(i.id);
    return `<button class="cl-item${draft[cat] === i.id ? ' on' : ''}${owned ? '' : ' lock'}" data-id="${i.id}">${swatch(i)}<b>${i.name}</b><small>${owned ? (worn[cat] === i.id ? '✔ לָבוּשׁ' : '✅ שֶׁלִּי') : `🔩 ${i.price}`}</small></button>`;
  }).join('');
  const need = O.cost(draft);
  const have = BL.getStuds();
  const missing = O.missing(draft);
  $('cl-buy').innerHTML = missing.length
    ? `<button class="btn big${have >= need ? '' : ' ghost'}" id="cl-do" ${have >= need ? '' : 'disabled'}>🛒 קוֹנִים ${missing.length === 1 ? 'אֶת הַחֵלֶק' : `${missing.length} חֲלָקִים`} · 🔩 ${need}${have >= need ? '' : ` (חֲסֵרִים ${need - have})`}</button><button class="btn small ghost" id="cl-undo">↩️ חוֹזְרִים לַלְּבוּשׁ שֶׁלִּי</button>`
    : '';
  $('cl-studs').textContent = have;
  BL.refreshHud();
}

function onItem(e) {
  const b = e.target.closest('[data-id]');
  if (!b) return;
  const O = window.Outfit;
  const it = O.get(b.dataset.id);
  draft[it.slot] = it.id;
  if (O.owns(it.id)) O.wear(it.slot, it.id);
  showFigure();
  render();
}

export function init() {
  window.Outfit.ensure();
  draft = window.Outfit.worn();
  ok = setupStage();
  if (!ok) $('cl-stage').hidden = true;
  $('cl-cats').addEventListener('click', (e) => {
    const b = e.target.closest('[data-cat]');
    if (b) { cat = b.dataset.cat; render(); }
  });
  $('cl-items').addEventListener('click', onItem);
  $('cl-buy').addEventListener('click', (e) => {
    if (e.target.closest('#cl-do')) {
      const O = window.Outfit;
      if (O.buy(draft)) { BL.toast('🛍️ נִקְנָה! נִרְאֶה מְצֻיָּן ✨'); draft = O.worn(); showFigure(); render(); }
    } else if (e.target.closest('#cl-undo')) {
      draft = window.Outfit.worn();
      showFigure();
      render();
    }
  });
  window.addEventListener('resize', resize);
  return true;
}

window.Closet = {
  init,
  enter() {
    window.Outfit.ensure();
    draft = window.Outfit.worn();
    showFigure();
    resize();
    render();
    if (ok && !running) { running = true; raf = requestAnimationFrame(loop); }
  },
  leave() {
    running = false;
    cancelAnimationFrame(raf);
    if (draft) draft = window.Outfit.worn();
  },
};
