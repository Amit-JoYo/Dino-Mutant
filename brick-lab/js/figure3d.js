/* The minifigure, built from the outfit she chose in the closet. Used by the closet preview and by play mode.
   o = { skin, head, face, torso, print, legs, back } where skin, torso and legs are colours (hex numbers). */
const lum = (hex) => (((hex >> 16) & 255) * 299 + ((hex >> 8) & 255) * 587 + (hex & 255) * 114) / 1000;

export function makeFigure(T, o) {
  const g = new T.Group();
  const M = (c, extra) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.5 }, extra || {}));
  const box = (w, h, d, mat, x, y, z, parent, rot) => {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    if (rot) m.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0);
    m.castShadow = true;
    (parent || g).add(m);
    return m;
  };
  const cyl = (rt, rb, h, mat, x, y, z, parent, seg) => {
    const m = new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg || 20), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    (parent || g).add(m);
    return m;
  };

  const skin = M(o.skin);
  const legMat = M(o.legs);
  const torsoMat = M(o.torso);
  const dark = M(0x222222);

  // legs and shoes
  const legL = new T.Group(); legL.position.set(-0.2, 1.0, 0); g.add(legL);
  const legR = new T.Group(); legR.position.set(0.2, 1.0, 0); g.add(legR);
  [legL, legR].forEach((l) => { box(0.36, 1.0, 0.4, legMat, 0, -0.5, 0, l); box(0.38, 0.14, 0.46, M(0x2b2b33), 0, -0.93, 0.03, l); });

  // torso
  box(0.84, 0.9, 0.46, torsoMat, 0, 1.45, 0);
  const light = lum(o.torso) > 150;
  const mark = M(light ? 0x2b2b33 : 0xffffff);
  switch (o.print) {
    case 'stripe':
      box(0.86, 0.1, 0.48, mark, 0, 1.62, 0); box(0.86, 0.1, 0.48, mark, 0, 1.36, 0);
      break;
    case 'buttons':
      [1.7, 1.45, 1.2].forEach((y) => cyl(0.06, 0.06, 0.05, mark, 0, y, 0.235, g, 12).rotation.x = Math.PI / 2);
      break;
    case 'pocket':
      box(0.26, 0.26, 0.03, M(light ? 0xcccccc : 0x000000, { transparent: true, opacity: 0.35 }), 0.22, 1.55, 0.235);
      break;
    case 'belt':
      box(0.86, 0.14, 0.48, dark, 0, 1.06, 0);
      box(0.2, 0.14, 0.03, M(0xffd23f, { metalness: 0.5 }), 0, 1.06, 0.245);
      break;
    case 'star': {
      const gold = M(0xffd23f, { emissive: 0x332200 });
      box(0.3, 0.3, 0.03, gold, 0, 1.5, 0.235);
      box(0.3, 0.3, 0.03, gold, 0, 1.5, 0.236, g, [0, 0, Math.PI / 4]);
      break;
    }
    default:
  }

  // arms (hands in the skin colour)
  const armL = new T.Group(); armL.position.set(-0.55, 1.8, 0); g.add(armL);
  const armR = new T.Group(); armR.position.set(0.55, 1.8, 0); g.add(armR);
  [armL, armR].forEach((a) => { box(0.24, 0.85, 0.28, torsoMat, 0, -0.42, 0, a); box(0.2, 0.2, 0.22, skin, 0, -0.9, 0, a); });

  // head and face
  const head = cyl(0.34, 0.34, 0.55, skin, 0, 2.2, 0, g, 24);
  const stud = cyl(0.16, 0.16, 0.14, skin, 0, 2.55, 0, g, 14);
  const F = 0.345;
  const eyes = (dy) => { box(0.07, 0.1, 0.05, dark, -0.12, 2.26 + (dy || 0), F); box(0.07, 0.1, 0.05, dark, 0.12, 2.26 + (dy || 0), F); };
  const smile = () => { box(0.2, 0.05, 0.05, dark, 0, 2.07, F); box(0.05, 0.05, 0.05, dark, -0.125, 2.1, F); box(0.05, 0.05, 0.05, dark, 0.125, 2.1, F); };
  switch (o.face) {
    case 'wink':
      box(0.07, 0.1, 0.05, dark, 0.12, 2.26, F); box(0.12, 0.03, 0.05, dark, -0.12, 2.26, F); smile();
      break;
    case 'grin':
      eyes(); box(0.3, 0.1, 0.05, M(0xffffff), 0, 2.08, F); box(0.3, 0.025, 0.055, dark, 0, 2.13, F); box(0.3, 0.025, 0.055, dark, 0, 2.03, F);
      break;
    case 'surprised':
      eyes(0.02); box(0.1, 0.12, 0.05, dark, 0, 2.06, F);
      break;
    case 'cool':
      box(0.28, 0.14, 0.06, dark, -0.12, 2.26, F); box(0.28, 0.14, 0.06, dark, 0.12, 2.26, F); box(0.1, 0.04, 0.06, dark, 0, 2.28, F); smile();
      break;
    case 'mustache':
      eyes(); box(0.34, 0.07, 0.06, M(0x4a2f1a), 0, 2.13, F); box(0.12, 0.04, 0.05, dark, 0, 2.05, F);
      break;
    default:
      eyes(); smile();
  }

  // hats and hair sit on top of the head
  const base = 2.475;
  const hair = M(0x4a2f1a);
  if (o.head && o.head !== 'none') stud.visible = false;
  switch (o.head) {
    case 'cap':
      cyl(0.37, 0.37, 0.22, M(0xe4572e), 0, base + 0.1, 0); box(0.5, 0.05, 0.32, M(0xb23e1a), 0, base + 0.02, 0.4);
      break;
    case 'hair':
      cyl(0.37, 0.37, 0.26, hair, 0, base + 0.1, 0); box(0.74, 0.5, 0.12, hair, 0, base - 0.18, -0.3);
      break;
    case 'pony':
      cyl(0.37, 0.37, 0.26, hair, 0, base + 0.1, 0); box(0.74, 0.5, 0.12, hair, 0, base - 0.18, -0.3); box(0.16, 0.55, 0.16, hair, 0, base - 0.3, -0.45);
      break;
    case 'bunny':
      [-0.15, 0.15].forEach((x) => { box(0.15, 0.85, 0.1, M(0xffffff), x, base + 0.45, 0, g, [0, 0, x * -0.9]); box(0.07, 0.6, 0.11, M(0xffb3c6), x, base + 0.42, 0.01, g, [0, 0, x * -0.9]); });
      break;
    case 'chef':
      cyl(0.35, 0.35, 0.25, M(0xffffff), 0, base + 0.12, 0); cyl(0.46, 0.4, 0.45, M(0xffffff), 0, base + 0.5, 0, g, 24);
      break;
    case 'hard':
      cyl(0.38, 0.38, 0.25, M(0xffd23f), 0, base + 0.12, 0); box(0.8, 0.05, 0.5, M(0xffd23f), 0, base + 0.02, 0.15); box(0.12, 0.08, 0.7, M(0xe0b100), 0, base + 0.26, 0);
      break;
    case 'cowboy':
      cyl(0.66, 0.66, 0.05, M(0x8a5a2b), 0, base + 0.03, 0, g, 28); cyl(0.26, 0.32, 0.34, M(0x8a5a2b), 0, base + 0.2, 0);
      break;
    case 'tophat':
      cyl(0.5, 0.5, 0.05, M(0x222222), 0, base + 0.03, 0, g, 28); cyl(0.3, 0.3, 0.55, M(0x222222), 0, base + 0.3, 0); cyl(0.31, 0.31, 0.1, M(0xe4572e), 0, base + 0.12, 0);
      break;
    case 'wizard':
      cyl(0.56, 0.56, 0.05, M(0x6a3fb8), 0, base + 0.03, 0, g, 28); cyl(0.02, 0.34, 0.95, M(0x6a3fb8), 0, base + 0.52, 0, g, 24); box(0.14, 0.14, 0.04, M(0xffd23f), 0, base + 0.35, 0.3, g, [0, 0, Math.PI / 4]);
      break;
    case 'crown': {
      const gold = M(0xffc933, { metalness: 0.6, roughness: 0.3 });
      cyl(0.36, 0.36, 0.16, gold, 0, base + 0.08, 0, g, 24);
      for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; cyl(0.0, 0.08, 0.24, gold, Math.sin(a) * 0.3, base + 0.26, Math.cos(a) * 0.3, g, 8); }
      box(0.09, 0.09, 0.05, M(0xe4572e), 0, base + 0.08, 0.37);
      break;
    }
    default:
  }

  // things on her back
  switch (o.back) {
    case 'backpack':
      box(0.6, 0.72, 0.28, M(0x8a5a2b), 0, 1.5, -0.38); box(0.6, 0.18, 0.3, M(0xb07a3f), 0, 1.78, -0.38); box(0.1, 0.7, 0.04, M(0x6a4320), -0.22, 1.5, 0.24); box(0.1, 0.7, 0.04, M(0x6a4320), 0.22, 1.5, 0.24);
      break;
    case 'cape':
      box(0.9, 1.35, 0.05, M(0xd64545), 0, 1.15, -0.3, g, [0.12, 0, 0]); box(0.5, 0.1, 0.1, M(0xffd23f), 0, 1.85, -0.25);
      break;
    case 'wings':
      [-1, 1].forEach((s) => { box(0.9, 0.55, 0.04, M(0xffffff), s * 0.65, 1.7, -0.3, g, [0, s * 0.5, s * -0.35]); box(0.6, 0.4, 0.045, M(0xdbe9ff), s * 0.8, 1.55, -0.33, g, [0, s * 0.5, s * -0.5]); });
      break;
    case 'jetpack':
      [-0.2, 0.2].forEach((x) => { cyl(0.14, 0.14, 0.72, M(0x8a8a96, { metalness: 0.4 }), x, 1.5, -0.38, g, 16); cyl(0.12, 0.02, 0.3, M(0xff9a3d, { emissive: 0x883300 }), x, 1.0, -0.38, g, 12); });
      break;
    default:
  }

  void head;
  g.userData = { legL, legR, armL, armR };
  return g;
}
