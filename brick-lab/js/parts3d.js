/* The 3D parts catalog: bricks, plates, tiles, slopes and roofs, round parts, an arch, a window, a door, a wheel and a few extras.
   A plate is one unit of height (PH); a brick is three plates. Every part is built from simple shapes (own art, generic). */
import * as T from '../vendor/three-lite.min.js';

export const PH = 0.4;

export const CATEGORIES = [
  ['bricks', '🧱', 'לְבֵנִים'],
  ['plates', '🟦', 'פְּלָטוֹת'],
  ['tiles', '⬜', 'אֲרִיחִים'],
  ['roofs', '🏠', 'גַּגּוֹת'],
  ['round', '⚪', 'עֲגֻלִּים'],
  ['doors', '🪟', 'חַלּוֹנוֹת'],
  ['extra', '🌳', 'עוֹד'],
];

const D = (id, cat, n, w, d, h, kind, studs, ic) => ({ id, cat, n, w, d, h, kind, studs: studs || 'none', ic: ic || '' });
const brick = (w, d) => D(`b${w}x${d}`, 'bricks', `לְבֵנָה ${w}×${d}`, w, d, 3, 'box', 'all');
const plate = (w, d) => D(`p${w}x${d}`, 'plates', `פְּלָטָה ${w}×${d}`, w, d, 1, 'box', 'all');
const tile = (w, d) => D(`t${w}x${d}`, 'tiles', `אֲרִיחַ ${w}×${d}`, w, d, 1, 'box', 'none');

export const CATALOG = [
  brick(1, 1), brick(1, 2), brick(1, 3), brick(1, 4), brick(1, 6), brick(2, 2), brick(2, 3), brick(2, 4), brick(2, 6), brick(2, 8),
  plate(1, 1), plate(1, 2), plate(1, 4), plate(2, 2), plate(2, 4), plate(4, 4), plate(6, 6),
  tile(1, 1), tile(1, 2), tile(2, 2), tile(2, 4),
  D('s1x2', 'roofs', 'שִׁפּוּעַ 2×1', 2, 1, 3, 'slope', 'top', '◢'),
  D('s2x2', 'roofs', 'שִׁפּוּעַ 2×2', 2, 2, 3, 'slope', 'top', '◢'),
  D('r1x3', 'roofs', 'גַּג 3×1', 3, 1, 3, 'slope', 'top', '⛰️'),
  D('r2x3', 'roofs', 'גַּג 3×2', 3, 2, 3, 'slope', 'top', '⛰️'),
  D('a1x4', 'roofs', 'קֶשֶׁת 4×1', 4, 1, 3, 'arch', 'all', '🌉'),
  D('c1x1', 'round', 'לְבֵנָה עֲגֻלָּה', 1, 1, 3, 'round', 'one', '⚪'),
  D('cp1x1', 'round', 'פְּלָטָה עֲגֻלָּה', 1, 1, 1, 'round', 'one', '🔘'),
  D('c2x2', 'round', 'עִגּוּל גָּדוֹל 2×2', 2, 2, 3, 'round', 'four', '⭕'),
  D('cone', 'round', 'חֲרוּט', 1, 1, 3, 'cone', 'none', '🔺'),
  D('win', 'doors', 'חַלּוֹן', 2, 1, 6, 'window', 'all', '🪟'),
  D('door', 'doors', 'דֶּלֶת', 3, 1, 12, 'door', 'all', '🚪'),
  D('wheel', 'extra', 'גַּלְגַּל', 1, 1, 3, 'wheel', 'none', '🛞'),
  D('tree', 'extra', 'עֵץ', 1, 1, 8, 'tree', 'none', '🌳'),
  D('lamp', 'extra', 'מְנוֹרָה', 1, 1, 3, 'lamp', 'one', '💡'),
  D('flag', 'extra', 'דֶּגֶל', 1, 1, 6, 'flag', 'none', '🚩'),
];

/* The order parts are given out as she finishes orders: useful basics first. */
export const ORDER = ['b2x2', 'b1x2', 'b1x1', 'b2x4', 'p2x2', 'p1x2', 'b1x4', 'p2x4',
  't1x2', 's1x2', 'b1x3', 'c1x1', 'win', 'door', 'wheel', 'b2x3',
  'p1x1', 't2x2', 's2x2', 'r1x3', 'tree', 'b1x6', 'p1x4', 't1x1',
  'c2x2', 'cone', 'a1x4', 'lamp', 'b2x6', 'p4x4', 't2x4', 'r2x3',
  'cp1x1', 'flag', 'p6x6', 'b2x8'];

const BY_ID = Object.fromEntries(CATALOG.map((p) => [p.id, p]));
export const partOf = (id) => BY_ID[id];

/* Size on the board after turning a part by rot quarter turns. */
export function footprint(def, rot) {
  return rot % 2 ? [def.d, def.w] : [def.w, def.d];
}

/* Where the studs are, in the part's own frame (centred on the part). */
export function studSpots(def) {
  const out = [];
  if (def.studs === 'all') {
    for (let i = 0; i < def.w; i++) for (let j = 0; j < def.d; j++) out.push([-def.w / 2 + i + 0.5, -def.d / 2 + j + 0.5]);
  } else if (def.studs === 'top') {
    for (let j = 0; j < def.d; j++) out.push([def.w / 2 - 0.5, -def.d / 2 + j + 0.5]);
  } else if (def.studs === 'one') {
    out.push([0, 0]);
  } else if (def.studs === 'four') {
    out.push([-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]);
  }
  return out;
}

const cache = {};
const geo = (key, make) => cache[key] || (cache[key] = make());
const fixed = {};
const fixedMat = (name, color, extra) => fixed[name] || (fixed[name] = new T.MeshStandardMaterial(Object.assign({ color, roughness: 0.5 }, extra || {})));

/* m is the material for the part's own colour; ghost = translucent preview (everything gets m). */
export function build(def, m, opts) {
  const o = opts || {};
  const g = new T.Group();
  const hh = def.h * PH;
  const w = def.w;
  const d = def.d;
  const part = (geometry, mat, x, y, z) => {
    const mesh = new T.Mesh(geometry, o.ghost ? m : mat);
    mesh.position.set(x || 0, y || 0, z || 0);
    mesh.castShadow = !o.ghost;
    mesh.receiveShadow = true;
    g.add(mesh);
    return mesh;
  };
  const outline = (geometry, x, y, z) => {
    if (o.ghost) return;
    const l = new T.LineSegments(geo(`e${geometry.uuid}`, () => new T.EdgesGeometry(geometry, 25)), geo('edgemat', () => new T.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22 })));
    l.position.set(x || 0, y || 0, z || 0);
    g.add(l);
  };
  const glass = fixedMat('glass', 0xbfe6ff, { transparent: true, opacity: 0.4, roughness: 0.1 });

  switch (def.kind) {
    case 'box': {
      const bg = geo(`box${w}x${d}x${def.h}`, () => new T.BoxGeometry(w - 0.05, hh - 0.02, d - 0.05));
      part(bg, m, 0, hh / 2, 0);
      outline(bg, 0, hh / 2, 0);
      break;
    }
    case 'slope': {
      const sg = geo(`slope${w}x${d}x${def.h}`, () => {
        const s = new T.Shape();
        s.moveTo(-w / 2 + 0.025, 0);
        s.lineTo(w / 2 - 0.025, 0);
        s.lineTo(w / 2 - 0.025, hh - 0.01);
        s.lineTo(w / 2 - 1, hh - 0.01);
        s.closePath();
        const e = new T.ExtrudeGeometry(s, { depth: d - 0.05, bevelEnabled: false });
        e.translate(0, 0, -(d - 0.05) / 2);
        return e;
      });
      part(sg, m, 0, 0, 0);
      outline(sg, 0, 0, 0);
      break;
    }
    case 'arch': {
      const ag = geo(`arch${w}x${d}`, () => {
        const s = new T.Shape();
        s.moveTo(-w / 2 + 0.025, 0);
        s.lineTo(-1, 0);
        s.lineTo(-1, 0.4);
        s.absellipse(0, 0.4, 1, 0.62, Math.PI, 0, true, 0);
        s.lineTo(1, 0);
        s.lineTo(w / 2 - 0.025, 0);
        s.lineTo(w / 2 - 0.025, hh - 0.02);
        s.lineTo(-w / 2 + 0.025, hh - 0.02);
        s.closePath();
        const e = new T.ExtrudeGeometry(s, { depth: d - 0.05, bevelEnabled: false, curveSegments: 16 });
        e.translate(0, 0, -(d - 0.05) / 2);
        return e;
      });
      part(ag, m, 0, 0, 0);
      outline(ag, 0, 0, 0);
      break;
    }
    case 'round': {
      const r = w / 2 - 0.03;
      part(geo(`round${w}x${def.h}`, () => new T.CylinderGeometry(r, r, hh - 0.02, 28)), m, 0, hh / 2, 0);
      break;
    }
    case 'cone':
      part(geo('cone', () => new T.CylinderGeometry(0.14, 0.46, hh - 0.02, 24)), m, 0, hh / 2, 0);
      break;
    case 'window': {
      const t = 0.12;
      const depth = d - 0.05;
      const post = geo(`wpost${def.h}`, () => new T.BoxGeometry(t, hh - 0.02, depth));
      const bar = geo(`wbar${w}`, () => new T.BoxGeometry(w - 2 * t, t, depth));
      part(post, m, -w / 2 + t / 2 + 0.025, hh / 2, 0);
      part(post, m, w / 2 - t / 2 - 0.025, hh / 2, 0);
      part(bar, m, 0, hh - t / 2 - 0.01, 0);
      part(bar, m, 0, t / 2, 0);
      const pane = new T.Mesh(geo(`wpane${w}${def.h}`, () => new T.BoxGeometry(w - 2 * t - 0.04, hh - 2 * t - 0.02, 0.05)), glass);
      pane.position.set(0, hh / 2, 0);
      g.add(pane);
      part(geo('wmull', () => new T.BoxGeometry(0.06, hh - 2 * t, 0.07)), m, 0, hh / 2, 0);
      break;
    }
    case 'door': {
      const t = 0.12;
      const depth = d - 0.05;
      const post = geo(`dpost${def.h}`, () => new T.BoxGeometry(t, hh - 0.02, depth));
      part(post, m, -w / 2 + t / 2 + 0.025, hh / 2, 0);
      part(post, m, w / 2 - t / 2 - 0.025, hh / 2, 0);
      part(geo(`dtop${w}`, () => new T.BoxGeometry(w - 2 * t, t, depth)), m, 0, hh - t / 2 - 0.01, 0);
      part(geo(`dpanel${w}${def.h}`, () => new T.BoxGeometry(w - 2 * t - 0.06, hh - t - 0.05, 0.14)), fixedMat('wood', 0x8a5a2b), 0, (hh - t) / 2, 0);
      part(geo('dknob', () => new T.CylinderGeometry(0.07, 0.07, 0.2, 14)), fixedMat('knob', 0xffd23f, { metalness: 0.4 }), w / 2 - 0.45, hh * 0.45, 0).rotation.x = Math.PI / 2;
      break;
    }
    case 'wheel': {
      const tire = part(geo('tire', () => new T.CylinderGeometry(0.55, 0.55, 0.9, 28)), fixedMat('tire', 0x26262e, { roughness: 0.8 }), 0, 0.55, 0);
      tire.rotation.x = Math.PI / 2;
      const hub = part(geo('hub', () => new T.CylinderGeometry(0.3, 0.3, 0.94, 20)), m, 0, 0.55, 0);
      hub.rotation.x = Math.PI / 2;
      break;
    }
    case 'tree': {
      part(geo('trunk', () => new T.CylinderGeometry(0.1, 0.13, 1.0, 12)), fixedMat('wood', 0x8a5a2b), 0, 0.5, 0);
      part(geo('leaf1', () => new T.CylinderGeometry(0.02, 0.5, 1.3, 16)), m, 0, 1.55, 0);
      part(geo('leaf2', () => new T.CylinderGeometry(0.02, 0.38, 1.1, 16)), m, 0, 2.35, 0);
      break;
    }
    case 'lamp':
      part(geo('lamp', () => new T.CylinderGeometry(0.4, 0.4, hh - 0.02, 20)), o.ghost ? m : fixedMat('lampglass', 0xffe66b, { transparent: true, opacity: 0.75, emissive: 0xffc933, emissiveIntensity: 0.5 }), 0, hh / 2, 0);
      break;
    case 'flag': {
      part(geo('pole', () => new T.CylinderGeometry(0.04, 0.04, hh - 0.2, 8)), fixedMat('pole', 0x8a8a96), 0, hh / 2, 0);
      part(geo('cloth', () => new T.BoxGeometry(0.75, 0.42, 0.03)), m, 0.4, hh - 0.35, 0);
      break;
    }
    default:
  }
  return g;
}

export const STUD = { r: 0.3, h: 0.22 };
/* The street lamp glows brighter at night. */
export const setLampGlow = (on) => { if (fixed.lampglass) fixed.lampglass.emissiveIntensity = on ? 2.2 : 0.5; };
export const studGeometry = () => geo('stud', () => new T.CylinderGeometry(STUD.r, STUD.r, STUD.h, 18));
