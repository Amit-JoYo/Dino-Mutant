/* The car project: every finished order makes the next part of a car. In the factory she bolts the parts on;
   when all 8 are on, the car takes a test drive and goes to the garage, and a new car (another colour) begins. */
(function (global) {
  'use strict';

  const BL = global.BL;
  const $ = BL.$;

  const PARTS = [
    { id: 'chassis', n: 'שִׁלְדָּה', i: '🔧' },
    { id: 'wheelR', n: 'גַּלְגַּל אֲחוֹרִי', i: '🛞' },
    { id: 'wheelF', n: 'גַּלְגַּל קִדְמִי', i: '🛞' },
    { id: 'engine', n: 'מָנוֹעַ', i: '⚙️' },
    { id: 'body', n: 'מֶרְכָּב', i: '🚘' },
    { id: 'windows', n: 'חַלּוֹנוֹת', i: '🪟' },
    { id: 'lights', n: 'פָּנָסִים', i: '💡' },
    { id: 'horn', n: 'צוֹפָר', i: '📣' },
  ];
  const CAR_COLORS = [0, 2, 3, 4, 5, 6, 1]; // indexes into BL.COLORS; a different colour for each new car
  const FINISH_STUDS = 60;

  function C() {
    const s = BL.state;
    if (!s.car) s.car = { earned: 0, placed: 0, done: 0, garage: [] };
    return s.car;
  }
  const colorOf = (n) => BL.COLORS[CAR_COLORS[n % CAR_COLORS.length]][0];

  /* Called when an order is finished: the next part is made (or studs, if the car is already complete). */
  function earn() {
    const c = C();
    if (c.earned >= PARTS.length) {
      const f = BL.state.factory;
      if (f) f.studs += 10;
      return null;
    }
    c.earned++;
    return PARTS[c.earned - 1];
  }

  /* ---------- drawing ---------- */
  function part(id, color) {
    const wheel = (cx) => `<g class="wheel" style="transform-origin:${cx}px 112px"><circle cx="${cx}" cy="112" r="24" fill="#26262e"/><circle cx="${cx}" cy="112" r="12" fill="#c9c9d3"/>
      <g stroke="#8a8a96" stroke-width="3"><line x1="${cx - 9}" y1="112" x2="${cx + 9}" y2="112"/><line x1="${cx}" y1="103" x2="${cx}" y2="121"/></g></g>`;
    switch (id) {
      case 'chassis': return '<rect x="34" y="92" width="232" height="16" rx="6" fill="#4a4a55"/><rect x="28" y="96" width="12" height="10" rx="3" fill="#8a8a96"/><rect x="260" y="96" width="12" height="10" rx="3" fill="#8a8a96"/>';
      case 'wheelR': return wheel(78);
      case 'wheelF': return wheel(222);
      case 'engine': return '<rect x="196" y="72" width="58" height="22" rx="4" fill="#ff9a3d" stroke="rgba(0,0,0,.3)"/><rect x="204" y="64" width="8" height="10" fill="#8a8a96"/><rect x="224" y="64" width="8" height="10" fill="#8a8a96"/><rect x="244" y="64" width="8" height="10" fill="#8a8a96"/>';
      case 'body': return `<path d="M38 92 V70 Q38 62 48 62 H250 Q262 62 262 74 V92 Z" fill="${color}" stroke="rgba(0,0,0,.35)" stroke-width="2"/>
        <path d="M92 62 L112 30 H192 L216 62 Z" fill="${color}" stroke="rgba(0,0,0,.35)" stroke-width="2"/>
        <path d="M38 92 V70 Q38 62 48 62 H250 Q262 62 262 74 V92 Z" fill="url(#car-shine)"/><path d="M92 62 L112 30 H192 L216 62 Z" fill="url(#car-shine)"/>`;
      case 'windows': return '<path d="M117 35 H148 V60 H100 Z" fill="#bfe6ff" stroke="rgba(0,0,0,.3)"/><path d="M156 35 H190 L206 60 H156 Z" fill="#bfe6ff" stroke="rgba(0,0,0,.3)"/>';
      case 'lights': return '<ellipse cx="260" cy="78" rx="6" ry="8" fill="#ffe66b" stroke="rgba(0,0,0,.3)"/><ellipse cx="40" cy="78" rx="5" ry="7" fill="#ff4b4b" stroke="rgba(0,0,0,.3)"/>';
      case 'horn': return '<line x1="150" y1="30" x2="150" y2="8" stroke="#4a4a55" stroke-width="3"/><path d="M150 8 L172 15 L150 22 Z" fill="#e4572e" stroke="rgba(0,0,0,.3)"/>';
      default: return '';
    }
  }

  const DEFS = '<defs><linearGradient id="car-shine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient></defs>';

  /* placed = how many parts are on; fresh = id of the part that was just attached (it drops in). */
  function carSvg(placed, color, fresh, extra) {
    const ghosts = PARTS.slice(placed).map((p) => `<g class="ghost">${part(p.id, color)}</g>`).join('');
    const on = PARTS.slice(0, placed).map((p) => `<g class="${p.id === fresh ? 'part-new' : ''}${p.id.startsWith('wheel') ? '' : ''}">${part(p.id, color)}</g>`).join('');
    return `<svg viewBox="0 0 300 140" class="car-svg ${extra || ''}" aria-label="רֶכֶב">${DEFS}<ellipse cx="150" cy="132" rx="120" ry="6" fill="rgba(0,0,0,.15)"/>${ghosts}${on}</svg>`;
  }

  function mini(color) {
    return `<svg viewBox="0 0 300 140" class="car-mini">${DEFS}${PARTS.map((p) => part(p.id, color)).join('')}</svg>`;
  }

  /* ---------- sound ---------- */
  function honk() {
    try {
      const Ctx = global.AudioContext || global.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      [0, 0.28].forEach((t) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'square';
        o.frequency.value = 330;
        g.gain.setValueAtTime(0.0001, ctx.currentTime + t);
        g.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t + 0.22);
        o.connect(g);
        g.connect(ctx.destination);
        o.start(ctx.currentTime + t);
        o.stop(ctx.currentTime + t + 0.25);
      });
    } catch (e) { /* no sound is fine */ }
  }

  /* ---------- the bay in the factory ---------- */
  let fresh = null;

  function render() {
    const bay = $('car-bay');
    if (!bay) return;
    const c = C();
    const color = colorOf(c.done);
    const pending = c.earned - c.placed;
    const next = PARTS[c.placed];
    let action;
    if (c.placed >= PARTS.length) action = '<button class="btn big go" data-car="drive">🏁 נְסִיעַת מִבְחָן!</button>';
    else if (pending > 0) action = `<button class="btn big" data-car="attach">🔧 מַרְכִּיבִים: ${next.i} ${next.n}${pending > 1 ? ` (עוֹד ${pending - 1} מְחַכִּים)` : ''}</button>`;
    else action = `<p class="muted">הַחֵלֶק הַבָּא (${next.i} ${next.n}) נַעֲשֶׂה כְּשֶׁתְּסַיְּמִי הַזְמָנָה 📋</p>`;
    bay.innerHTML = `
      <h3>🚗 קַו הַיִּצּוּר: מְכוֹנִית ${c.done + 1}</h3>
      ${carSvg(c.placed, color, fresh)}
      <div class="car-steps">${PARTS.map((p, i) => `<span class="${i < c.placed ? 'on' : i < c.earned ? 'ready' : ''}" title="${p.n}">${p.i}</span>`).join('')}</div>
      ${action}
      ${c.garage.length ? `<div class="garage"><b>🏠 הַמּוּסָךְ</b><div>${c.garage.map((n) => mini(colorOf(n))).join('')}</div></div>` : ''}`;
    fresh = null;
  }

  function attach() {
    const c = C();
    if (c.placed >= c.earned || c.placed >= PARTS.length) return;
    fresh = PARTS[c.placed].id;
    c.placed++;
    BL.save();
    BL.toast(`🔧 ${PARTS[c.placed - 1].n} הוּרְכַּב!`);
    render();
  }

  function drive() {
    const c = C();
    if (c.placed < PARTS.length) return;
    const color = colorOf(c.done);
    BL.openModal(`
      <h2>🏁 נְסִיעַת מִבְחָן!</h2>
      <svg viewBox="0 0 320 170" class="road-svg">
        <rect width="320" height="170" fill="#bfe6ff"/>
        <path d="M0 110 Q60 70 130 100 T260 90 T320 105 V130 H0 Z" fill="#8fd18b"/>
        <rect y="124" width="320" height="46" fill="#5a5a66"/><rect y="124" width="320" height="5" fill="#44444f"/>
        <g class="dashes">${Array.from({ length: 12 }, (_, i) => `<rect x="${i * 40}" y="148" width="22" height="5" fill="#ffe9a8"/>`).join('')}</g>
        <g class="drive" transform="translate(0,0)"><g transform="translate(0,14) scale(.8)">${PARTS.map((p) => part(p.id, color)).join('')}</g></g>
      </svg>
      <p class="reward">הַמְּכוֹנִית נוֹסַעַת! 🎉 מְקַבְּלִים 🔩 ${FINISH_STUDS} בְּרָגִים</p>
      <button class="btn big" data-close>לַמּוּסָךְ ➔</button>`, () => {
      const cc = C();
      cc.garage.push(cc.done);
      cc.done++;
      cc.earned = 0;
      cc.placed = 0;
      const f = BL.state.factory;
      if (f) f.studs += FINISH_STUDS;
      BL.save();
      if (global.Factory) global.Factory.enter();
    });
    honk();
    setTimeout(honk, 1900);
  }

  function init() {
    // The bay is re-created every time the factory screen is drawn, so listen on the factory box.
    const box = $('fx-box');
    if (!box) return;
    box.addEventListener('click', (e) => {
      const b = e.target.closest('[data-car]');
      if (!b) return;
      if (b.dataset.car === 'attach') attach();
      else if (b.dataset.car === 'drive') drive();
    });
  }

  global.Car = { PARTS, earn, render, init, _test: { C } };
})(window);
