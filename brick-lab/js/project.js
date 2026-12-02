/* Build projects: she chooses what the factory builds (a car, a rocket, a boat or a robot). Every finished order makes the
   next part. In the factory she bolts the parts on; when all 8 are on, the project does its thing (drives, launches,
   sails, dances) and goes to the garage, and she chooses what to build next. */
(function (global) {
  'use strict';

  const BL = global.BL;
  const $ = BL.$;
  const FINISH_STUDS = 60;
  const SIZE = 8;
  const COLOR_IDX = [0, 2, 3, 4, 5, 6, 1];

  /* ---------- art: every project is 8 parts drawn in a 300 x 160 box ---------- */
  const W = (cx, cy) => `<g class="wheel" style="transform-origin:${cx}px ${cy}px"><circle cx="${cx}" cy="${cy}" r="24" fill="#26262e"/><circle cx="${cx}" cy="${cy}" r="12" fill="#c9c9d3"/><g stroke="#8a8a96" stroke-width="3"><line x1="${cx - 9}" y1="${cy}" x2="${cx + 9}" y2="${cy}"/><line x1="${cx}" y1="${cy - 9}" x2="${cx}" y2="${cy + 9}"/></g></g>`;
  const S = 'stroke="rgba(0,0,0,.32)" stroke-width="2"';

  const PROJECTS = {
    car: {
      n: 'מְכוֹנִית', i: '🚗', go: 'drive', verb: 'נוֹסַעַת',
      parts: [
        ['שִׁלְדָּה', '🔧', () => '<rect x="34" y="112" width="232" height="16" rx="6" fill="#4a4a55"/><rect x="28" y="116" width="12" height="10" rx="3" fill="#8a8a96"/><rect x="260" y="116" width="12" height="10" rx="3" fill="#8a8a96"/>'],
        ['גַּלְגַּל אֲחוֹרִי', '🛞', () => W(78, 132)],
        ['גַּלְגַּל קִדְמִי', '🛞', () => W(222, 132)],
        ['מָנוֹעַ', '⚙️', () => `<rect x="196" y="92" width="58" height="22" rx="4" fill="#ff9a3d" ${S}/><rect x="204" y="84" width="8" height="10" fill="#8a8a96"/><rect x="224" y="84" width="8" height="10" fill="#8a8a96"/><rect x="244" y="84" width="8" height="10" fill="#8a8a96"/>`],
        ['מֶרְכָּב', '🚘', (c) => `<path d="M38 112 V90 Q38 82 48 82 H250 Q262 82 262 94 V112 Z" fill="${c}" ${S}/><path d="M92 82 L112 50 H192 L216 82 Z" fill="${c}" ${S}/><path d="M38 112 V90 Q38 82 48 82 H250 Q262 82 262 94 V112 Z" fill="url(#pj-shine)"/><path d="M92 82 L112 50 H192 L216 82 Z" fill="url(#pj-shine)"/>`],
        ['חַלּוֹנוֹת', '🪟', () => `<path d="M117 55 H148 V80 H100 Z" fill="#bfe6ff" ${S}/><path d="M156 55 H190 L206 80 H156 Z" fill="#bfe6ff" ${S}/>`],
        ['פָּנָסִים', '💡', () => `<ellipse cx="260" cy="98" rx="6" ry="8" fill="#ffe66b" ${S}/><ellipse cx="40" cy="98" rx="5" ry="7" fill="#ff4b4b" ${S}/>`],
        ['צוֹפָר', '📣', () => `<line x1="150" y1="50" x2="150" y2="28" stroke="#4a4a55" stroke-width="3"/><path d="M150 28 L172 35 L150 42 Z" fill="#e4572e" ${S}/>`],
      ],
    },
    rocket: {
      n: 'רַקֶּטָה', i: '🚀', go: 'launch', verb: 'מִשְׁתַּגֶּרֶת',
      parts: [
        ['כַּן שִׁגּוּר', '🏗️', () => '<rect x="96" y="146" width="108" height="10" rx="3" fill="#6c6c78"/><rect x="104" y="132" width="8" height="16" fill="#8a8a96"/><rect x="188" y="132" width="8" height="16" fill="#8a8a96"/>'],
        ['מָנוֹעַ', '⚙️', () => `<path d="M136 128 L164 128 L174 146 L126 146 Z" fill="#ff9a3d" ${S}/>`],
        ['גּוּף', '🚀', (c) => `<rect x="128" y="52" width="44" height="78" rx="6" fill="${c}" ${S}/><rect x="128" y="52" width="44" height="78" rx="6" fill="url(#pj-shine)"/>`],
        ['חַלּוֹן', '🪟', () => `<circle cx="150" cy="84" r="12" fill="#bfe6ff" ${S}/>`],
        ['כְּנָפַיִם', '🔺', () => `<path d="M128 112 L102 140 L128 128 Z" fill="#e4572e" ${S}/><path d="M172 112 L198 140 L172 128 Z" fill="#e4572e" ${S}/>`],
        ['חָרְטוֹם', '🔻', () => `<path d="M128 52 Q150 12 172 52 Z" fill="#e4572e" ${S}/>`],
        ['מְאִיצִים', '🔋', () => `<rect x="114" y="82" width="12" height="46" rx="5" fill="#f3f3f3" ${S}/><rect x="174" y="82" width="12" height="46" rx="5" fill="#f3f3f3" ${S}/>`],
        ['דֶּגֶל', '🚩', () => `<line x1="150" y1="18" x2="150" y2="4" stroke="#4a4a55" stroke-width="3"/><path d="M150 4 L170 9 L150 14 Z" fill="#ffd23f" ${S}/>`],
      ],
    },
    boat: {
      n: 'סִירָה', i: '⛵', go: 'sail', verb: 'מַפְלִיגָה',
      parts: [
        ['גּוּף הַסִּירָה', '🛥️', (c) => `<path d="M46 118 H254 L228 148 H74 Z" fill="${c}" ${S}/><path d="M46 118 H254 L228 148 H74 Z" fill="url(#pj-shine)"/>`],
        ['חַלּוֹנוֹת עֲגֻלִּים', '⚪', () => [100, 140, 180].map((x) => `<circle cx="${x}" cy="130" r="7" fill="#f3f3f3" ${S}/>`).join('')],
        ['תֹּרֶן', '📍', () => '<rect x="146" y="24" width="7" height="96" fill="#8a5a2b" stroke="rgba(0,0,0,.3)"/>'],
        ['מִפְרָשׂ', '⛵', () => `<path d="M154 28 L154 112 L222 112 Z" fill="#fff" ${S}/><path d="M144 40 L144 112 L98 112 Z" fill="#ffe9a8" ${S}/>`],
        ['דֶּגֶל', '🚩', () => `<path d="M150 24 l24 8 -24 8 z" fill="#e4572e" ${S}/>`],
        ['תָּא', '🏠', () => `<rect x="108" y="98" width="30" height="22" rx="3" fill="#d9a066" ${S}/><rect x="116" y="104" width="12" height="10" fill="#bfe6ff" ${S}/>`],
        ['הגה', '🎛️', () => `<path d="M52 122 L38 146 L58 140 Z" fill="#6c6c78" ${S}/>`],
        ['עוֹגֶן וְמָצוֹף', '⚓', () => `<circle cx="206" cy="108" r="10" fill="none" stroke="#e4572e" stroke-width="5"/><circle cx="206" cy="108" r="10" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="8 8"/><text x="232" y="122" font-size="18">⚓</text>`],
      ],
    },
    robot: {
      n: 'רוֹבּוֹט', i: '🤖', go: 'dance', verb: 'רוֹקֵד',
      parts: [
        ['רַגְלַיִם', '🦿', () => `<rect x="118" y="120" width="22" height="30" rx="4" fill="#6c6c78" ${S}/><rect x="160" y="120" width="22" height="30" rx="4" fill="#6c6c78" ${S}/><rect x="110" y="146" width="34" height="10" rx="4" fill="#4a4a55"/><rect x="156" y="146" width="34" height="10" rx="4" fill="#4a4a55"/>`],
        ['גּוּף', '🧱', (c) => `<rect x="104" y="64" width="92" height="58" rx="10" fill="${c}" ${S}/><rect x="104" y="64" width="92" height="58" rx="10" fill="url(#pj-shine)"/>`],
        ['זְרוֹעוֹת', '💪', () => `<rect x="80" y="68" width="20" height="46" rx="9" fill="#9a9aa6" ${S}/><rect x="200" y="68" width="20" height="46" rx="9" fill="#9a9aa6" ${S}/><circle cx="90" cy="118" r="10" fill="#c9c9d3" ${S}/><circle cx="210" cy="118" r="10" fill="#c9c9d3" ${S}/>`],
        ['רֹאשׁ', '🗿', () => `<rect x="118" y="14" width="64" height="44" rx="10" fill="#c9c9d3" ${S}/>`],
        ['עֵינַיִם', '👀', () => '<circle cx="136" cy="34" r="8" fill="#fff" stroke="rgba(0,0,0,.35)"/><circle cx="164" cy="34" r="8" fill="#fff" stroke="rgba(0,0,0,.35)"/><circle cx="137" cy="35" r="4" fill="#222"/><circle cx="165" cy="35" r="4" fill="#222"/>'],
        ['חִיּוּךְ', '😀', () => '<path d="M136 46 q14 10 28 0" fill="none" stroke="#3a2a1f" stroke-width="3" stroke-linecap="round"/>'],
        ['אַנְטֶנָה', '📡', () => `<line x1="150" y1="14" x2="150" y2="2" stroke="#4a4a55" stroke-width="3"/><circle cx="150" cy="3" r="5" fill="#e4572e" ${S}/>`],
        ['כַּפְתּוֹרִים', '🔘', () => `<circle cx="128" cy="92" r="7" fill="#ff4b4b" ${S}/><circle cx="150" cy="92" r="7" fill="#ffd23f" ${S}/><circle cx="172" cy="92" r="7" fill="#3fa564" ${S}/><rect x="124" y="106" width="52" height="6" rx="3" fill="#4a4a55"/>`],
      ],
    },
  };
  const ORDER = ['car', 'rocket', 'boat', 'robot'];

  const DEFS = '<defs><linearGradient id="pj-shine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient></defs>';

  /* ---------- state ---------- */
  function P() {
    const s = BL.state;
    if (!s.proj) {
      s.proj = { cur: null, earned: 0, placed: 0, bank: 0, done: 0, garage: [] };
      if (s.car) { // an older save that was only building a car
        s.proj.cur = s.car.earned || s.car.placed ? 'car' : null;
        s.proj.earned = s.car.earned || 0;
        s.proj.placed = s.car.placed || 0;
        s.proj.done = s.car.done || 0;
        s.proj.garage = (s.car.garage || []).map((n) => ({ p: 'car', c: n }));
        delete s.car;
      }
    }
    return s.proj;
  }
  const colorOf = (n) => BL.COLORS[COLOR_IDX[n % COLOR_IDX.length]][0];
  const partsOf = (id) => PROJECTS[id].parts;

  /* Called when an order is finished: the next part is made. Before a project is chosen the part waits in the bank. */
  function earn() {
    const p = P();
    if (!p.cur) {
      p.bank = Math.min(SIZE, p.bank + 1);
      return { generic: true };
    }
    if (p.earned >= SIZE) {
      if (BL.state.factory) BL.state.factory.studs += 10;
      return null;
    }
    p.earned++;
    const part = partsOf(p.cur)[p.earned - 1];
    return { n: part[0], i: part[1] };
  }

  /* ---------- drawing ---------- */
  function svgOf(id, placed, color, fresh) {
    const parts = partsOf(id);
    const ghosts = parts.slice(placed).map((p) => `<g class="ghost">${p[2](color)}</g>`).join('');
    const on = parts.slice(0, placed).map((p, i) => `<g class="${i === fresh ? 'part-new' : ''}">${p[2](color)}</g>`).join('');
    return `<svg viewBox="0 0 300 160" class="car-svg" aria-label="${PROJECTS[id].n}">${DEFS}<ellipse cx="150" cy="152" rx="120" ry="5" fill="rgba(0,0,0,.14)"/>${ghosts}${on}</svg>`;
  }
  const full = (id, color) => partsOf(id).map((p) => p[2](color)).join('');
  const mini = (it) => `<svg viewBox="0 0 300 160" class="car-mini" title="${PROJECTS[it.p].n}">${DEFS}${full(it.p, colorOf(it.c))}</svg>`;

  /* ---------- sound ---------- */
  function tone(list) {
    try {
      const Ctx = global.AudioContext || global.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      list.forEach(([f0, f1, t, d, type]) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = type || 'square';
        o.frequency.setValueAtTime(f0, ctx.currentTime + t);
        o.frequency.linearRampToValueAtTime(f1, ctx.currentTime + t + d);
        g.gain.setValueAtTime(0.0001, ctx.currentTime + t);
        g.gain.exponentialRampToValueAtTime(0.16, ctx.currentTime + t + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t + d);
        o.connect(g);
        g.connect(ctx.destination);
        o.start(ctx.currentTime + t);
        o.stop(ctx.currentTime + t + d + 0.02);
      });
    } catch (e) { /* no sound is fine */ }
  }
  const SOUNDS = {
    drive: () => { tone([[330, 330, 0, 0.22], [330, 330, 0.28, 0.22]]); setTimeout(() => tone([[330, 330, 0, 0.22], [330, 330, 0.28, 0.22]]), 1900); },
    launch: () => tone([[90, 90, 0, 1.2, 'sawtooth'], [90, 700, 1.2, 2.2, 'sawtooth']]),
    sail: () => tone([[130, 130, 0, 0.9, 'triangle'], [130, 130, 1.6, 0.9, 'triangle']]),
    dance: () => tone([[400, 400, 0, 0.12], [600, 600, 0.16, 0.12], [400, 400, 0.45, 0.12], [800, 800, 0.61, 0.12], [500, 500, 0.9, 0.12], [700, 700, 1.06, 0.12], [900, 900, 1.35, 0.2]]),
  };

  /* ---------- the scene when a project is finished ---------- */
  function scene(id, color) {
    const body = full(id, color);
    const go = PROJECTS[id].go;
    if (go === 'drive') {
      return `<svg viewBox="0 0 320 170" class="road-svg"><rect width="320" height="170" fill="#bfe6ff"/><path d="M0 110 Q60 70 130 100 T260 90 T320 105 V130 H0 Z" fill="#8fd18b"/>
        <rect y="124" width="320" height="46" fill="#5a5a66"/><rect y="124" width="320" height="5" fill="#44444f"/>
        <g class="dashes">${Array.from({ length: 12 }, (_, i) => `<rect x="${i * 40}" y="148" width="22" height="5" fill="#ffe9a8"/>`).join('')}</g>
        <g class="drive"><g transform="translate(0,2) scale(.8)">${body}</g></g></svg>`;
    }
    if (go === 'launch') {
      return `<svg viewBox="0 0 320 170" class="road-svg"><rect width="320" height="170" fill="#1d2145"/>${Array.from({ length: 22 }, (_, i) => `<circle cx="${(i * 53) % 320}" cy="${(i * 37) % 120}" r="${1 + (i % 3) * 0.6}" fill="#fff" opacity=".8"/>`).join('')}
        <rect y="150" width="320" height="20" fill="#3f6b3f"/>
        <g class="launch"><g transform="translate(60,-6) scale(.82)">${body}<ellipse class="flame" cx="150" cy="150" rx="14" ry="26" fill="#ffd23f"/><ellipse class="flame" cx="150" cy="148" rx="7" ry="16" fill="#ff7a3d"/></g></g></svg>`;
    }
    if (go === 'sail') {
      return `<svg viewBox="0 0 320 170" class="road-svg"><rect width="320" height="170" fill="#cfeeff"/><circle cx="270" cy="30" r="18" fill="#ffe66b"/>
        <rect y="112" width="320" height="58" fill="#3f8fe0"/>
        <g class="sail"><g class="bob"><g transform="translate(10,-2) scale(.8)">${body}</g></g></g>
        <g class="waves">${Array.from({ length: 10 }, (_, i) => `<path d="M${i * 40 - 20} 128 q10 -10 20 0 t20 0" fill="none" stroke="#bfe0ff" stroke-width="3"/>`).join('')}</g></svg>`;
    }
    return `<svg viewBox="0 0 320 170" class="road-svg"><rect width="320" height="170" fill="#2a1f4d"/>
      ${['#e4572e', '#ffd23f', '#2f7de1', '#3fa564', '#8f5be8'].map((c, i) => `<circle class="disco" cx="${40 + i * 60}" cy="26" r="12" fill="${c}" style="animation-delay:${i * 0.2}s"/>`).join('')}
      <rect y="150" width="320" height="20" fill="#4a3a7a"/>
      <g class="dance"><g transform="translate(78,2) scale(.8)">${body}</g></g></svg>`;
  }

  /* ---------- the bay in the factory ---------- */
  let fresh = null;

  function render() {
    const bay = $('car-bay');
    if (!bay) return;
    const p = P();
    const garage = p.garage.length ? `<div class="garage"><b>🏠 הַמּוּסָךְ</b><div>${p.garage.map(mini).join('')}</div></div>` : '';
    if (!p.cur) {
      bay.innerHTML = `
        <h3>🏗️ מָה נַרְכִּיב?</h3>
        <p class="muted">בַּחֲרִי מָה הַמִּפְעָל יִבְנֶה. כָּל הַזְמָנָה שֶׁתְּסַיְּמִי עוֹשָׂה חֵלֶק חָדָשׁ.${p.bank ? ` 🧩 מְחַכִּים לָנוּ ${p.bank} חֲלָקִים.` : ''}</p>
        <div class="proj-pick">${ORDER.map((id) => `<button data-proj="${id}"><svg viewBox="0 0 300 160">${DEFS}${full(id, colorOf(p.done))}</svg><b>${PROJECTS[id].i} ${PROJECTS[id].n}</b></button>`).join('')}</div>
        ${garage}`;
      return;
    }
    const pr = PROJECTS[p.cur];
    const pending = p.earned - p.placed;
    const next = pr.parts[p.placed];
    let action;
    if (p.placed >= SIZE) action = `<button class="btn big go" data-car="finish">${pr.i} ${pr.go === 'drive' ? 'נְסִיעַת מִבְחָן' : pr.go === 'launch' ? 'שִׁגּוּר' : pr.go === 'sail' ? 'הַפְלָגָה' : 'רִקּוּד'}!</button>`;
    else if (pending > 0) action = `<button class="btn big" data-car="attach">🔧 מַרְכִּיבִים: ${next[1]} ${next[0]}${pending > 1 ? ` (עוֹד ${pending - 1} מְחַכִּים)` : ''}</button>`;
    else action = `<p class="muted">הַחֵלֶק הַבָּא (${next[1]} ${next[0]}) נַעֲשֶׂה כְּשֶׁתְּסַיְּמִי הַזְמָנָה 📋</p>`;
    bay.innerHTML = `
      <h3>${pr.i} קַו הַיִּצּוּר: ${pr.n} ${p.done + 1}</h3>
      ${svgOf(p.cur, p.placed, colorOf(p.done), fresh)}
      <div class="car-steps">${pr.parts.map((x, i) => `<span class="${i < p.placed ? 'on' : i < p.earned ? 'ready' : ''}" title="${x[0]}">${x[1]}</span>`).join('')}</div>
      ${action}
      ${garage}`;
    fresh = null;
  }

  function choose(id) {
    const p = P();
    if (p.cur || !PROJECTS[id]) return;
    p.cur = id;
    p.earned = Math.min(SIZE, p.bank);
    p.bank -= p.earned;
    p.placed = 0;
    BL.save();
    render();
  }

  function attach() {
    const p = P();
    if (!p.cur || p.placed >= p.earned || p.placed >= SIZE) return;
    fresh = p.placed;
    p.placed++;
    BL.save();
    BL.toast(`🔧 ${PROJECTS[p.cur].parts[p.placed - 1][0]} הוּרְכַּב!`);
    render();
  }

  function finish() {
    const p = P();
    if (!p.cur || p.placed < SIZE) return;
    const id = p.cur;
    const pr = PROJECTS[id];
    const color = colorOf(p.done);
    BL.openModal(`
      <h2>${pr.i} ${pr.n} ${pr.verb}!</h2>
      ${scene(id, color)}
      <p class="reward">הַ${pr.n} מוּכָנָה! 🎉 מְקַבְּלִים 🔩 ${FINISH_STUDS} בְּרָגִים</p>
      <button class="btn big" data-close>לַמּוּסָךְ ➔</button>`, () => {
      const pp = P();
      pp.garage.push({ p: id, c: pp.done });
      pp.done++;
      pp.cur = null;
      pp.earned = 0;
      pp.placed = 0;
      if (BL.state.factory) BL.state.factory.studs += FINISH_STUDS;
      BL.save();
      if (global.Factory) global.Factory.enter();
    });
    SOUNDS[pr.go]();
  }

  function init() {
    // The bay is re-created every time the factory screen is drawn, so listen on the factory box.
    const box = $('fx-box');
    if (!box) return;
    box.addEventListener('click', (e) => {
      const pj = e.target.closest('[data-proj]');
      if (pj) return choose(pj.dataset.proj);
      const b = e.target.closest('[data-car]');
      if (!b) return;
      if (b.dataset.car === 'attach') attach();
      else if (b.dataset.car === 'finish') finish();
    });
  }

  global.Project = { PROJECTS, earn, render, init, _test: { P } };
})(window);
