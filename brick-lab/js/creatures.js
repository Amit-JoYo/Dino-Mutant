/* Brick creatures: small SVG figures made of brick rectangles (own art). Grid is 10 x 10 units. */
(function (global) {
  'use strict';

  const U = 20; // one unit in px
  const SPECS = [
    { name: 'קוּבִּי', parts: [[2, 3, 6, 6, '#2f7de1']], eyes: [[4, 5], [6, 5]], extra: [[3, 9, 1, 1, '#1d4f98'], [6, 9, 1, 1, '#1d4f98']] },
    { name: 'בְּלוֹקִי', parts: [[2, 5, 6, 4, '#e4572e'], [3, 2, 4, 3, '#ffd23f']], eyes: [[4, 3], [6, 3]], extra: [[1, 6, 1, 2, '#e4572e'], [8, 6, 1, 2, '#e4572e']] },
    { name: 'גּוּשׁוֹן', parts: [[1, 4, 8, 5, '#3fa564'], [2, 2, 2, 2, '#3fa564'], [6, 2, 2, 2, '#3fa564']], eyes: [[3, 6], [7, 6]], extra: [] },
    { name: 'צִפְצוּף', parts: [[3, 5, 4, 4, '#ffd23f'], [4, 2, 2, 3, '#ff9a3d']], eyes: [[4, 3], [5, 3]], extra: [[2, 6, 1, 2, '#ff9a3d'], [7, 6, 1, 2, '#ff9a3d'], [5, 3, 2, 1, '#e4572e']] },
    { name: 'פִּיקְסֵל', parts: [[2, 2, 6, 3, '#8f5be8'], [1, 5, 8, 4, '#8f5be8']], eyes: [[3, 4], [6, 4]], extra: [[4, 6, 2, 1, '#ff7ab0'], [0, 3, 1, 3, '#b99af0'], [9, 3, 1, 3, '#b99af0']] },
    { name: 'בּוֹנִי', parts: [[2, 4, 6, 5, '#ff7ab0'], [3, 1, 4, 3, '#f3f3f3']], eyes: [[4, 2], [6, 2]], extra: [[2, 0, 1, 1, '#ff7ab0'], [7, 0, 1, 1, '#ff7ab0'], [4, 6, 2, 2, '#f3f3f3']] },
  ];

  function brick(x, y, w, h, c) {
    let studs = '';
    for (let i = 0; i < w; i++) studs += `<rect x="${(x + i) * U + 5}" y="${y * U - 3}" width="10" height="4" rx="2" fill="${c}" stroke="rgba(0,0,0,.25)" stroke-width="1"/>`;
    return `${studs}<rect x="${x * U}" y="${y * U}" width="${w * U}" height="${h * U}" rx="3" fill="${c}" stroke="rgba(0,0,0,.28)" stroke-width="1.5"/>
      <rect x="${x * U + 2}" y="${y * U + 2}" width="${w * U - 4}" height="5" rx="2" fill="rgba(255,255,255,.28)"/>`;
  }

  function svg(i, size, locked) {
    const s = SPECS[i];
    if (!s) return '';
    const body = s.parts.concat(s.extra).map((p) => brick(p[0], p[1], p[2], p[3], locked ? '#b9b2a8' : p[4])).join('');
    const eyes = locked ? '' : s.eyes.map((e) => `<circle cx="${e[0] * U + 10}" cy="${e[1] * U + 10}" r="6" fill="#fff"/><circle cx="${e[0] * U + 11}" cy="${e[1] * U + 11}" r="3" fill="#222"/>`).join('');
    return `<svg viewBox="-4 -10 208 214" width="${size}" height="${size}" aria-label="${locked ? 'יְצוּר נֶעְלָם' : s.name}">${body}${eyes}</svg>`;
  }

  global.Creatures = { SPECS, svg, count: SPECS.length };
})(window);
