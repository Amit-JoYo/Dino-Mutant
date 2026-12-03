/* Play mode: she walks through the world she built. A little minifigure, a third-person camera (or first person),
   a touch joystick or WASD/arrow keys, jumping, collisions with the bricks (she can step up a plate, jump onto a brick,
   climb ramps, walk through doors) and things to use: doors open, trees give apples, wheels hop, a lamp switches night on. */

const HEIGHT = 2.8; // body height
const RADIUS = 0.42;
const STEP = 0.41; // one plate: walked up without jumping
const SPEED = 5.2;
const GRAV = 32;
const JUMP_V = 10;
const REACH = 1.7;
const INTERACTIVE = { door: '🚪', lamp: '💡', tree: '🍎', wheel: '🛞', flag: '🚩' };

export function createPlay(ctx) {
  const { T, scene, camera, renderer, controls, canvas, hemi, sun, $ } = ctx;

  let on = false;
  let raf = 0;
  let last = 0;
  let boxes = [];
  const st = { x: 0, z: 0, y: 0, vy: 0, grounded: true, yaw: 0, pitch: -0.32, face: 0, walk: 0 };
  let first = false;
  let night = false;
  let figure = null;
  let anims = [];
  let apples = 0;
  const doorOpen = {};
  const keys = new Set();
  let joy = { x: 0, y: 0 };
  let wantJump = false;
  let lookId = null;
  let lookLast = null;
  const saved = { bg: null, hemi: 1, sun: 1 };
  const handlers = [];

  /* ---------- the world as boxes ---------- */
  function collect() {
    boxes = ctx.parts().map((b, i) => {
      const def = ctx.partOf(b.id);
      const [fw, fd] = ctx.footprint(def, b.rot);
      const th = (b.rot * Math.PI) / 2;
      return {
        i, id: b.id, kind: def.kind, w: def.w, h: def.h * ctx.PH, fw, fd, x0: b.x, x1: b.x + fw, z0: b.z, z1: b.z + fd,
        y0: b.y * ctx.PH, y1: (b.y + def.h) * ctx.PH, cx: b.x + fw / 2, cz: b.z + fd / 2, cos: Math.cos(th), sin: Math.sin(th),
        pass: def.kind === 'door',
      };
    });
  }

  function surface(b, x, z) {
    if (b.kind === 'slope') {
      const u = (x - b.cx) * b.cos - (z - b.cz) * b.sin; // position along the part's own length
      const t = u <= b.w / 2 - 1 ? Math.max(0, (u + b.w / 2) / (b.w - 1)) : 1;
      return b.y0 + (b.y1 - b.y0) * t;
    }
    return b.y1;
  }

  /* The highest solid surface at a point that is in the player's way (parts far overhead do not count). */
  function topAt(x, z, feet) {
    let top = 0;
    for (let k = 0; k < boxes.length; k++) {
      const b = boxes[k];
      if (b.pass || x < b.x0 || x > b.x1 || z < b.z0 || z > b.z1 || b.y0 >= feet + HEIGHT - 0.05) continue;
      const s = surface(b, x, z);
      if (s > top) top = s;
    }
    return top;
  }

  const SAMPLES = Array.from({ length: 8 }, (_, k) => [Math.cos((k * Math.PI) / 4) * RADIUS, Math.sin((k * Math.PI) / 4) * RADIUS]);
  SAMPLES.push([0, 0]);

  function clearAt(x, z, feet) {
    const n = ctx.N();
    if (x < RADIUS || z < RADIUS || x > n - RADIUS || z > n - RADIUS) return false;
    for (let k = 0; k < SAMPLES.length; k++) {
      if (topAt(x + SAMPLES[k][0], z + SAMPLES[k][1], feet) > feet + STEP + 0.001) return false;
    }
    return true;
  }

  function groundAt(x, z, feet) {
    let g = 0;
    for (let k = 0; k < SAMPLES.length; k++) {
      const h = topAt(x + SAMPLES[k][0], z + SAMPLES[k][1], feet);
      if (h <= feet + STEP + 0.001 && h > g) g = h;
    }
    return g;
  }

  function spawn() {
    const n = ctx.N();
    // Start in front of the build (or in front of the board when it is empty), on the first free spot.
    let tx = n / 2;
    let tz = n - 1.6;
    if (boxes.length) {
      const minx = Math.min(...boxes.map((b) => b.x0));
      const maxx = Math.max(...boxes.map((b) => b.x1));
      const maxz = Math.max(...boxes.map((b) => b.z1));
      tx = (minx + maxx) / 2;
      tz = Math.min(n - 1.2, maxz + 3);
    }
    for (let r = 0; r < n; r += 0.5) {
      for (let a = 0; a < 16; a++) {
        const x = Math.min(n - 1, Math.max(1, tx + Math.cos((a * Math.PI) / 8) * r));
        const z = Math.min(n - 1, Math.max(1, tz + Math.sin((a * Math.PI) / 8) * r));
        if (clearAt(x, z, 0)) { st.x = x; st.z = z; st.y = groundAt(x, z, 0); return; }
      }
    }
    st.x = n / 2; st.z = n - 1.6; st.y = 0;
  }

  /* ---------- the figure ---------- */
  function makeFigure() {
    const g = new T.Group();
    const M = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.5 }, o || {}));
    const box = (w, h, d, m, x, y, z, parent) => {
      const mesh = new T.Mesh(new T.BoxGeometry(w, h, d), m);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      (parent || g).add(mesh);
      return mesh;
    };
    const skin = M(0xffd23f);
    const legMat = M(0x2f5fb0);
    const shirt = M(new T.Color(ctx.shirtColor()));
    const legL = new T.Group(); legL.position.set(-0.2, 1.0, 0); g.add(legL);
    const legR = new T.Group(); legR.position.set(0.2, 1.0, 0); g.add(legR);
    box(0.36, 1.0, 0.4, legMat, 0, -0.5, 0, legL);
    box(0.36, 1.0, 0.4, legMat, 0, -0.5, 0, legR);
    box(0.84, 0.9, 0.46, shirt, 0, 1.45, 0);
    const armL = new T.Group(); armL.position.set(-0.55, 1.8, 0); g.add(armL);
    const armR = new T.Group(); armR.position.set(0.55, 1.8, 0); g.add(armR);
    box(0.24, 0.85, 0.28, shirt, 0, -0.42, 0, armL);
    box(0.24, 0.85, 0.28, shirt, 0, -0.42, 0, armR);
    box(0.2, 0.2, 0.22, skin, 0, -0.9, 0, armL);
    box(0.2, 0.2, 0.22, skin, 0, -0.9, 0, armR);
    const head = new T.Mesh(new T.CylinderGeometry(0.34, 0.34, 0.55, 22), skin);
    head.position.set(0, 2.2, 0); head.castShadow = true; g.add(head);
    const stud = new T.Mesh(new T.CylinderGeometry(0.16, 0.16, 0.14, 14), skin);
    stud.position.set(0, 2.55, 0); g.add(stud);
    const dark = M(0x222222);
    box(0.07, 0.1, 0.05, dark, -0.12, 2.25, 0.34);
    box(0.07, 0.1, 0.05, dark, 0.12, 2.25, 0.34);
    box(0.26, 0.05, 0.05, dark, 0, 2.08, 0.34);
    g.userData = { legL, legR, armL, armR };
    return g;
  }

  /* ---------- interaction ---------- */
  function nearest() {
    let best = null;
    let bd = REACH;
    for (let k = 0; k < boxes.length; k++) {
      const b = boxes[k];
      if (!kindOf(b)) continue;
      if (st.y > b.y1 + 0.8 || st.y + HEIGHT < b.y0 - 0.8) continue;
      const dx = Math.max(b.x0 - st.x, 0, st.x - b.x1);
      const dz = Math.max(b.z0 - st.z, 0, st.z - b.z1);
      const d = Math.hypot(dx, dz);
      if (d < bd) { bd = d; best = b; }
    }
    return best;
  }

  function kindOf(b) {
    if (b.kind === 'door') return 'door';
    if (b.id === 'tree') return 'tree';
    if (b.id === 'lamp') return 'lamp';
    if (b.id === 'wheel') return 'wheel';
    if (b.id === 'flag') return 'flag';
    return '';
  }

  /* ---------- first-person hands (like Minecraft): both arms in view, bobbing as she walks, the right one swings on use ---------- */
  let arms = null;
  let swingT = 0;
  const SWING = 0.38;

  function makeArms() {
    const g = new T.Group();
    const M = (c) => new T.MeshStandardMaterial({ color: c, roughness: 0.5, depthTest: false, depthWrite: false });
    const shirt = M(new T.Color(ctx.shirtColor()));
    const skin = M(0xffd23f);
    const arm = (sign) => {
      const a = new T.Group();
      const sleeve = new T.Mesh(new T.BoxGeometry(0.3, 0.3, 0.95), shirt);
      sleeve.position.z = -0.42;
      const hand = new T.Mesh(new T.BoxGeometry(0.27, 0.27, 0.36), skin);
      hand.position.z = -1.05;
      [sleeve, hand].forEach((m) => { m.renderOrder = 999; a.add(m); });
      a.userData.sign = sign;
      g.add(a);
      return a;
    };
    g.userData = { right: arm(1), left: arm(-1) };
    g.scale.setScalar(0.75);
    return g;
  }

  function poseArms(moving, dt) {
    if (!arms) return;
    const s = swingT > 0 ? Math.sin((1 - swingT / SWING) * Math.PI) : 0;
    const bob = moving ? Math.sin(st.walk) : 0;
    const idle = Math.sin(performance.now() / 600) * 0.012;
    const air = st.grounded ? 0 : 0.2;
    [arms.userData.right, arms.userData.left].forEach((a) => {
      const sg = a.userData.sign;
      const phase = sg > 0 ? bob : -bob;
      a.position.set(sg * (0.5 + phase * 0.03), -0.6 + idle - (moving ? Math.abs(phase) * 0.05 : 0), -0.45);
      a.rotation.set(0.3 + phase * 0.1 + air, sg * 0.28, 0);
    });
    const r = arms.userData.right;
    r.rotation.x -= 0.95 * s;
    r.rotation.y -= 0.45 * s;
    r.position.z -= 0.1 * s;
    r.position.y += 0.1 * s;
    if (swingT > 0) swingT = Math.max(0, swingT - dt);
  }

  const swing = () => { swingT = SWING; };

  const addAnim = (dur, fn, done) => anims.push({ t: 0, dur, fn, done });

  function swingDoor(b) {
    const g = ctx.groups()[b.i];
    if (!g) return;
    const open = !doorOpen[b.i];
    doorOpen[b.i] = open;
    const from = open ? 0 : 1;
    const baseRot = (ctx.parts()[b.i].rot * Math.PI) / 2;
    addAnim(0.5, (p) => {
      const f = from + (open ? p : -p);
      const phi = -f * 1.75;
      const th = baseRot + phi;
      const hx = b.cx - (b.w / 2) * Math.cos(baseRot);
      const hz = b.cz + (b.w / 2) * Math.sin(baseRot);
      g.rotation.y = th;
      g.position.x = hx + (b.w / 2) * Math.cos(th);
      g.position.z = hz - (b.w / 2) * Math.sin(th);
    });
  }

  function wobble(g, axis, amp) {
    if (!g) return;
    addAnim(0.6, (p) => { g.rotation[axis] = Math.sin(p * Math.PI * 4) * amp * (1 - p); }, () => { g.rotation[axis] = 0; });
  }

  function hop(g) {
    if (!g) return;
    const y0 = g.position.y;
    addAnim(0.6, (p) => { g.position.y = y0 + Math.abs(Math.sin(p * Math.PI * 2)) * 0.8 * (1 - p); }, () => { g.position.y = y0; });
  }

  function use() {
    swing();
    const b = nearest();
    if (!b) return ctx.toast('אֵין כָּאן מָה לְהַפְעִיל. נַסִּי לְהִתְקָרֵב לְדֶלֶת, לְעֵץ אוֹ לִמְנוֹרָה');
    const g = ctx.groups()[b.i];
    const k = kindOf(b);
    if (k === 'door') swingDoor(b);
    else if (k === 'lamp') setNight(!night);
    else if (k === 'tree') {
      wobble(g, 'z', 0.12);
      b.apples = b.apples || 0;
      if (b.apples < 3) { b.apples++; apples++; ctx.toast(`🍎 תַּפּוּחַ! (${apples})`); info(); } else ctx.toast('אֵין עוֹד תַּפּוּחִים עַל הָעֵץ 🌳');
    } else if (k === 'wheel') { hop(g); ctx.toast('🛞 בּוּם!'); } else if (k === 'flag') { wobble(g, 'z', 0.25); ctx.toast('🚩 הוֹרָה!'); }
  }

  function setNight(v) {
    night = v;
    scene.background.set(v ? 0x1b2447 : saved.bg);
    hemi.intensity = v ? 0.45 : saved.hemi;
    sun.intensity = v ? 0.3 : saved.sun;
    ctx.setLampGlow(v);
    $('pl-night').textContent = v ? '☀️' : '🌙';
  }

  function info() {
    $('pl-info').textContent = apples ? `🍎 ${apples}` : '';
  }

  /* ---------- the loop ---------- */
  function update(dt) {
    // movement from keys and the joystick, relative to where the camera looks
    let mx = joy.x;
    let my = joy.y;
    if (keys.has('arrowleft') || keys.has('a')) mx -= 1;
    if (keys.has('arrowright') || keys.has('d')) mx += 1;
    if (keys.has('arrowup') || keys.has('w')) my -= 1;
    if (keys.has('arrowdown') || keys.has('s')) my += 1;
    const len = Math.hypot(mx, my);
    if (len > 1) { mx /= len; my /= len; }
    const fx = -Math.sin(st.yaw);
    const fz = -Math.cos(st.yaw);
    const dx = (-my) * fx + mx * (-fz);
    const dz = (-my) * fz + mx * fx;
    const moving = Math.hypot(dx, dz) > 0.05;
    if (moving) {
      const nx = st.x + dx * SPEED * dt;
      const nz = st.z + dz * SPEED * dt;
      if (clearAt(nx, st.z, st.y)) st.x = nx;
      if (clearAt(st.x, nz, st.y)) st.z = nz;
      const target = Math.atan2(dx, dz);
      let diff = target - st.face;
      while (diff > Math.PI) diff -= 2 * Math.PI;
      while (diff < -Math.PI) diff += 2 * Math.PI;
      st.face += diff * Math.min(1, dt * 12);
      st.walk += dt * 10;
    }
    // jumping and falling
    const ground = groundAt(st.x, st.z, st.y);
    if (st.y > ground + 0.001 || st.vy > 0) {
      st.vy -= GRAV * dt;
      st.y += st.vy * dt;
      st.grounded = false;
      const g2 = groundAt(st.x, st.z, st.y);
      if (st.y <= g2 && st.vy <= 0) { st.y = g2; st.vy = 0; st.grounded = true; }
    } else {
      st.y = ground;
      st.vy = 0;
      st.grounded = true;
    }
    if (wantJump && st.grounded) { st.vy = JUMP_V; st.grounded = false; }
    wantJump = false;

    // figure
    if (figure) {
      figure.position.set(st.x, st.y, st.z);
      figure.rotation.y = st.face;
      const sw = moving ? Math.sin(st.walk) * 0.7 : 0;
      const u = figure.userData;
      u.legL.rotation.x = sw; u.legR.rotation.x = -sw;
      u.armL.rotation.x = -sw * 0.8; u.armR.rotation.x = sw * 0.8;
      if (!st.grounded) { u.armL.rotation.x = -2.4; u.armR.rotation.x = -2.4; }
      if (swingT > 0) u.armR.rotation.x = -2.4 * Math.sin((1 - swingT / SWING) * Math.PI);
      figure.visible = !first;
    }
    ctx.shadowAround(st.x, st.z, 24);
    poseArms(moving, dt);
    // animations of doors, trees and wheels
    anims = anims.filter((a) => {
      a.t += dt;
      const p = Math.min(1, a.t / a.dur);
      a.fn(p);
      if (p >= 1) { if (a.done) a.done(); return false; }
      return true;
    });
    // the use button lights up when something can be used
    const near = nearest();
    const btn = $('pl-use');
    btn.classList.toggle('hot', !!near);
    btn.textContent = near ? INTERACTIVE[kindOf(near)] : '✋';
    // camera
    const head = st.y + 2.35;
    if (first) {
      camera.position.set(st.x, head, st.z);
      camera.lookAt(st.x - Math.sin(st.yaw) * Math.cos(st.pitch), head + Math.sin(st.pitch), st.z - Math.cos(st.yaw) * Math.cos(st.pitch));
    } else {
      const d = 10.5;
      const ty = st.y + 1.8;
      camera.position.set(st.x + Math.sin(st.yaw) * Math.cos(st.pitch) * d, Math.max(0.4, ty - Math.sin(st.pitch) * d), st.z + Math.cos(st.yaw) * Math.cos(st.pitch) * d);
      camera.lookAt(st.x, ty, st.z);
    }
  }

  function loop(t) {
    if (!on) return;
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
    last = t;
    update(dt);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(loop);
  }

  /* ---------- input ---------- */
  function listen(target, type, fn, opts) {
    target.addEventListener(type, fn, opts);
    handlers.push([target, type, fn, opts]);
  }

  function bindInput() {
    listen(window, 'keydown', (e) => {
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
      if (k === ' ') wantJump = true;
      else if (k === 'e' || k === 'enter') use();
      else if (k === 'v') toggleView();
      else if (k === 'escape') stop();
      else keys.add(k);
    });
    listen(window, 'keyup', (e) => keys.delete(e.key.toLowerCase()));
    listen(window, 'blur', () => keys.clear());

    const joyEl = $('joy');
    const knob = $('joy-knob');
    let joyId = null;
    const setJoy = (e) => {
      const r = joyEl.getBoundingClientRect();
      const R = r.width / 2;
      let dx = e.clientX - (r.left + R);
      let dy = e.clientY - (r.top + R);
      const l = Math.hypot(dx, dy);
      if (l > R) { dx = (dx / l) * R; dy = (dy / l) * R; }
      joy = { x: dx / R, y: dy / R };
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
    };
    listen(joyEl, 'pointerdown', (e) => { joyId = e.pointerId; joyEl.setPointerCapture(e.pointerId); setJoy(e); e.preventDefault(); });
    listen(joyEl, 'pointermove', (e) => { if (e.pointerId === joyId) setJoy(e); });
    const endJoy = (e) => { if (e.pointerId !== joyId) return; joyId = null; joy = { x: 0, y: 0 }; knob.style.transform = ''; };
    listen(joyEl, 'pointerup', endJoy);
    listen(joyEl, 'pointercancel', endJoy);

    listen($('pl-jump'), 'pointerdown', (e) => { wantJump = true; e.preventDefault(); });
    listen($('pl-use'), 'pointerdown', (e) => { use(); e.preventDefault(); });
    listen($('pl-view'), 'click', toggleView);
    listen($('pl-night'), 'click', () => setNight(!night));
    listen($('pl-exit'), 'click', stop);

    // dragging on the world looks around; a short tap in first person uses what is in front of her, like a click
    let downAt = null;
    listen(canvas, 'pointerdown', (e) => { if (lookId === null) { lookId = e.pointerId; lookLast = [e.clientX, e.clientY]; downAt = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); } });
    listen(canvas, 'pointermove', (e) => {
      if (e.pointerId !== lookId || !lookLast) return;
      st.yaw -= (e.clientX - lookLast[0]) * 0.008;
      st.pitch = Math.max(first ? -1.3 : -1.15, Math.min(first ? 1.3 : 0.45, st.pitch - (e.clientY - lookLast[1]) * 0.006));
      lookLast = [e.clientX, e.clientY];
    });
    const endLook = (e) => {
      if (e.pointerId !== lookId) return;
      if (first && downAt && e.type === 'pointerup' && Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) < 6) use();
      lookId = null; lookLast = null; downAt = null;
    };
    listen(canvas, 'pointerup', endLook);
    listen(canvas, 'pointercancel', endLook);
    // the mouse wheel does nothing in play mode
    listen(canvas, 'wheel', (e) => e.preventDefault(), { passive: false });
  }

    function setFov(v) {
      camera.fov = v;
      camera.updateProjectionMatrix();
    }

    function toggleView() {
    first = !first;
      setFov(first ? 72 : 38);
    st.pitch = first ? 0 : -0.4;
    if (arms) arms.visible = first;
    $('pl-view').textContent = first ? '🧍' : '👁️';
    ctx.toast(first ? 'מַבָּט רִאשׁוֹן' : 'מַבָּט מֵאָחוֹר');
  }

  /* ---------- start and stop ---------- */
  function start() {
    if (on) return;
    on = true;
    collect();
    spawn();
    st.yaw = 0; st.pitch = -0.4; st.face = 0; st.vy = 0; first = false; apples = 0; anims = [];
    Object.keys(doorOpen).forEach((k) => delete doorOpen[k]);
    saved.bg = scene.background.getHex();
    saved.hemi = hemi.intensity;
    saved.sun = sun.intensity;
    controls.enabled = false;
    figure = makeFigure();
    scene.add(figure);
    arms = makeArms();
    arms.visible = false;
    camera.add(arms);
    scene.add(camera); // the hands are children of the camera, so the camera has to be in the scene
    swingT = 0;
    ctx.shadowAround(st.x, st.z, 24);
    $('pl-view').textContent = '👁️';
    info();
    bindInput();
    last = performance.now();
    raf = requestAnimationFrame(loop);
  }

  function stop() {
    if (!on) return;
    on = false;
    cancelAnimationFrame(raf);
    handlers.forEach(([t, ty, fn, o]) => t.removeEventListener(ty, fn, o));
    handlers.length = 0;
    keys.clear();
    joy = { x: 0, y: 0 };
    $('joy-knob').style.transform = '';
    if (night) setNight(false);
    scene.remove(figure);
    figure = null;
    camera.remove(arms);
    scene.remove(camera);
    arms = null;
    setFov(38);
    controls.enabled = true;
    ctx.onStop();
  }

  return { start, stop, active: () => on, state: st };
}
