/* Sandbox: a free stud board. Tap to drop the chosen brick; it falls until it rests on the floor or another brick. */
(function (global) {
  'use strict';

  const BL = global.BL;
  const $ = BL.$;
  const COLS = 8;
  const ROWS = 10;
  const S = 36;
  let sel = { p: 0, c: 0, rot: false };
  let tool = 'place';
  let history = [];

  const bricks = () => BL.state.sandbox;

  function snapshot() {
    history.push(JSON.stringify(bricks()));
    if (history.length > 30) history.shift();
  }

  function fits(b, list) {
    if (b.x < 0 || b.y < 0 || b.x + b.w > COLS || b.y + b.h > ROWS) return false;
    return !list.some((o) => b.x < o.x + o.w && o.x < b.x + b.w && b.y < o.y + o.h && o.y < b.y + b.h);
  }

  function dims() {
    const [w, h] = BL.PIECES[sel.p];
    return sel.rot ? [h, w] : [w, h];
  }

  function brickSvg(b) {
    const c = BL.COLORS[b.c][0];
    let studs = '';
    for (let i = 0; i < b.w; i++) studs += `<rect x="${(b.x + i) * S + 9}" y="${b.y * S - 4}" width="18" height="6" rx="3" fill="${c}" stroke="rgba(0,0,0,.3)" stroke-width="1"/>`;
    return `${studs}<rect x="${b.x * S + 1}" y="${b.y * S + 1}" width="${b.w * S - 2}" height="${b.h * S - 2}" rx="4" fill="${c}" stroke="rgba(0,0,0,.35)" stroke-width="2"/>
      <rect x="${b.x * S + 4}" y="${b.y * S + 4}" width="${b.w * S - 8}" height="7" rx="3" fill="rgba(255,255,255,.3)"/>`;
  }

  function render() {
    let grid = '';
    for (let x = 0; x <= COLS; x++) grid += `<line x1="${x * S}" y1="0" x2="${x * S}" y2="${ROWS * S}"/>`;
    for (let y = 0; y <= ROWS; y++) grid += `<line x1="0" y1="${y * S}" x2="${COLS * S}" y2="${y * S}"/>`;
    $('sb-svg').setAttribute('viewBox', `0 -8 ${COLS * S} ${ROWS * S + 8}`);
    $('sb-svg').innerHTML = `<rect x="0" y="0" width="${COLS * S}" height="${ROWS * S}" fill="#fff8ef"/><g stroke="#ecd9c0" stroke-width="1">${grid}</g>${bricks().map(brickSvg).join('')}`;
    $('sb-count').textContent = bricks().length ? `🧱 ${bricks().length} לְבֵנִים. אֶפְשָׁר לִבְנוֹת הַכֹּל!` : 'לַחֲצִי עַל הַלּוּחַ כְּדֵי לְהַנִּיחַ לְבֵנָה.';
  }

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

  function tap(e) {
    const r = $('sb-svg').getBoundingClientRect();
    const vb = $('sb-svg').viewBox.baseVal;
    const cx = Math.floor(((e.clientX - r.left) / r.width) * vb.width / S);
    const cy = Math.floor(((e.clientY - r.top) / r.height) * vb.height / S + vb.y / S);
    if (cx < 0 || cx >= COLS || cy < 0 || cy >= ROWS) return;
    if (tool === 'erase') {
      const hit = bricks().find((b) => cx >= b.x && cx < b.x + b.w && cy >= b.y && cy < b.y + b.h);
      if (!hit) return;
      snapshot();
      BL.state.sandbox = bricks().filter((b) => b !== hit);
    } else {
      const [w, h] = dims();
      const b = { x: Math.min(cx, COLS - w), y: Math.min(cy, ROWS - h), w, h, c: sel.c };
      while (!fits(b, bricks()) && b.y > 0) b.y--; // tapped on a brick: go up to the free spot
      if (!fits(b, bricks())) return BL.toast('אֵין מָקוֹם כָּאן');
      while (fits({ x: b.x, y: b.y + 1, w, h }, bricks())) b.y++; // fall
      snapshot();
      BL.state.sandbox.push(b);
    }
    BL.save();
    render();
  }

  function init() {
    $('sb-svg').addEventListener('pointerdown', tap);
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
    $('sb-erase').onclick = () => { tool = 'erase'; palette(); };
    $('sb-rot').onclick = () => { sel.rot = !sel.rot; BL.toast(sel.rot ? 'הַלְּבֵנָה מְסֻבֶּבֶת' : 'הַלְּבֵנָה יְשָׁרָה'); };
    $('sb-undo').onclick = () => {
      if (!history.length) return;
      BL.state.sandbox = JSON.parse(history.pop());
      BL.save();
      render();
    };
    $('sb-clear').onclick = () => {
      if (!bricks().length || !global.confirm('לְנַקּוֹת אֶת הַלּוּחַ?')) return;
      snapshot();
      BL.state.sandbox = [];
      BL.save();
      render();
    };
  }

  global.Sandbox = { init, enter() { render(); palette(); } };
})(window);
