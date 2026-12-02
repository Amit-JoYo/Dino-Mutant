/* Brick creatures: small SVG figures made of shaded brick rectangles (own art). Grid is 10 x 10 units. */
(function (global) {
  'use strict';

  const U = 20; // one unit in px
  const SPECS = [
    { name: 'קוּבִּי', role: 'press', parts: [[2, 3, 6, 6, '#2f7de1']], eyes: [[4, 5], [6, 5]], extra: [[3, 9, 1, 1, '#1d4f98'], [6, 9, 1, 1, '#1d4f98']] },
    { name: 'בְּלוֹקִי', role: 'build', parts: [[2, 5, 6, 4, '#e4572e'], [3, 2, 4, 3, '#ffd23f']], eyes: [[4, 3], [6, 3]], extra: [[1, 6, 1, 2, '#e4572e'], [8, 6, 1, 2, '#e4572e']] },
    { name: 'גּוּשׁוֹן', role: 'press', parts: [[1, 4, 8, 5, '#3fa564'], [2, 2, 2, 2, '#3fa564'], [6, 2, 2, 2, '#3fa564']], eyes: [[3, 6], [7, 6]], extra: [] },
    { name: 'צִפְצוּף', role: 'build', nomouth: true, parts: [[3, 5, 4, 4, '#ffd23f'], [4, 2, 2, 3, '#ff9a3d']], eyes: [[4, 3], [5, 3]], extra: [[2, 6, 1, 2, '#ff9a3d'], [7, 6, 1, 2, '#ff9a3d'], [5, 3, 2, 1, '#e4572e']] },
    { name: 'פִּיקְסֵל', role: 'press', parts: [[2, 2, 6, 3, '#8f5be8'], [1, 5, 8, 4, '#8f5be8']], eyes: [[3, 4], [6, 4]], extra: [[4, 6, 2, 1, '#ff7ab0'], [0, 3, 1, 3, '#b99af0'], [9, 3, 1, 3, '#b99af0']] },
    { name: 'בּוֹנִי', role: 'build', parts: [[2, 4, 6, 5, '#ff7ab0'], [3, 1, 4, 3, '#f3f3f3']], eyes: [[4, 2], [6, 2]], extra: [[2, 0, 1, 1, '#ff7ab0'], [7, 0, 1, 1, '#ff7ab0'], [4, 6, 2, 2, '#f3f3f3']] },
  ];

  /* Shared gradients: a light top edge and a dark bottom edge give every brick a moulded look. */
  const DEFS = `<defs>
    <linearGradient id="bl-shine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".45" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>
    <radialGradient id="bl-stud" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></radialGradient>
  </defs>`;

  /* One stud: a short cylinder (side and top) with a highlight. cx, cy = centre of its base on the brick top. */
  function stud(cx, cy, c, r) {
    return `<rect x="${cx - r}" y="${cy - r * 0.55}" width="${r * 2}" height="${r * 0.7}" fill="${c}" stroke="rgba(0,0,0,.3)" stroke-width="1"/>
      <ellipse cx="${cx}" cy="${cy - r * 0.55}" rx="${r}" ry="${r * 0.5}" fill="${c}" stroke="rgba(0,0,0,.3)" stroke-width="1"/>
      <ellipse cx="${cx}" cy="${cy - r * 0.55}" rx="${r}" ry="${r * 0.5}" fill="url(#bl-stud)"/>`;
  }

  function brick(x, y, w, h, c) {
    let studs = '';
    for (let i = 0; i < w; i++) studs += stud((x + i) * U + U / 2, y * U, c, 6.5);
    return `${studs}<rect x="${x * U}" y="${y * U}" width="${w * U}" height="${h * U}" rx="3" fill="${c}" stroke="rgba(0,0,0,.35)" stroke-width="1.5"/>
      <rect x="${x * U}" y="${y * U}" width="${w * U}" height="${h * U}" rx="3" fill="url(#bl-shine)"/>`;
  }

  function face(e, locked) {
    if (locked) return '';
    const x = e[0] * U + 10;
    const y = e[1] * U + 10;
    return `<ellipse cx="${x}" cy="${y}" rx="7" ry="8" fill="#fff" stroke="rgba(0,0,0,.35)" stroke-width="1"/><circle cx="${x + 1}" cy="${y + 1}" r="4" fill="#222"/><circle cx="${x + 2.5}" cy="${y - 1}" r="1.5" fill="#fff"/>`;
  }

  function svg(i, size, locked) {
    const s = SPECS[i];
    if (!s) return '';
    const body = s.parts.concat(s.extra).map((p) => brick(p[0], p[1], p[2], p[3], locked ? '#b9b2a8' : p[4])).join('');
    const eyes = s.eyes.map((e) => face(e, locked)).join('');
    const mid = s.eyes.reduce((a, e) => a + e[0], 0) / s.eyes.length;
    const my = Math.max(...s.eyes.map((e) => e[1])) * U + 28;
    const mouth = locked || s.nomouth ? '' : `<path d="M${mid * U + 10 - 9} ${my} q9 8 18 0" fill="none" stroke="#3a2a1f" stroke-width="3" stroke-linecap="round"/>`;
    const shadow = '<ellipse cx="100" cy="196" rx="78" ry="8" fill="rgba(0,0,0,.18)"/>';
    return `<svg viewBox="-4 -10 208 214" width="${size}" height="${size}" aria-label="${locked ? 'יְצוּר נֶעְלָם' : s.name}">${DEFS}${shadow}${body}${eyes}${mouth}</svg>`;
  }

  global.Creatures = { SPECS, svg, count: SPECS.length, ROLE_NAMES: { press: 'מוּמְחֶה מַכְבֵּשׁ', build: 'מוּמְחֶה הַרְכָּבָה' } };
})(window);
