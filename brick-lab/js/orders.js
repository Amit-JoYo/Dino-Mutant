/* Orders: rounds of three small tasks. Geometry (count sides and corners, build shapes on a peg board)
   and science (float or sink: predict, test, see why). */
(function (global) {
  'use strict';

  const BL = global.BL;
  const $ = BL.$;

  const KINDS = {
    shapes: { ico: '📐', color: '#2f7de1', title: 'צוּרוֹת וּפִנּוֹת', desc: 'סוֹפְרִים צְלָעוֹת וּפִנּוֹת, וּבוֹנִים צוּרוֹת עַל הַלּוּחַ' },
    float: { ico: '🌊', color: '#1fb5c9', title: 'צָף אוֹ שׁוֹקֵעַ?', desc: 'מְנַחֲשִׁים, מַפִּילִים לַמַּיִם וְרוֹאִים מָה קוֹרֶה' },
    clock: { ico: '🕒', color: '#8f5be8', title: 'מָה הַשָּׁעָה?', desc: 'קוֹרְאִים שָׁעוֹן: שָׁעָה שְׁלֵמָה וְחֲצִי שָׁעָה' },
    graph: { ico: '📊', color: '#3fa564', title: 'גְּרָף לְבֵנִים', desc: 'קוֹרְאִים גְּרָף עַמּוּדִים וּמַשְׁווֹת' },
    measure: { ico: '📏', color: '#ff9a3d', title: 'מוֹדְדִים בְּסֶנְטִימֶטְרִים', desc: 'מוֹדְדִים לְבֵנִים עִם סַרְגֵּל' },
    light: { ico: '🔦', color: '#e0a800', title: 'אוֹר וְצֵל', desc: 'מַזִּיזִים מְנוֹרָה וְרוֹאִים אֶת הַצֵּל גָּדֵל וְקָטֵן' },
    states: { ico: '🧊', color: '#e4572e', title: 'מוּצָק, נוֹזֵל אוֹ גַּז?', desc: 'מְמַיְּנִים חֳמָרִים וּמְחַמְּמִים אֶת הַקֶּרַח' },
  };
  const TASKS = 3;

  let run = null; // { kind, idx, results: [], plan: [variant names] }

  /* Every order kind has several task variants (V[kind][name]). A round plays three different ones,
     chosen so that the ones she saw least recently come first, so the rounds keep changing. */
  const V = { shapes: {}, float: {}, clock: {}, graph: {}, measure: {}, light: {}, states: {} };

  function makePlan(kind) {
    const names = Object.keys(V[kind]).filter((n) => n !== 'build');
    const seenAll = BL.state.seen || (BL.state.seen = {});
    const seen = seenAll[kind] || [];
    const need = kind === 'shapes' ? TASKS - 1 : TASKS;
    const plan = BL.shuffle(BL.shuffle(names).sort((a, b) => seen.lastIndexOf(a) - seen.lastIndexOf(b)).slice(0, need));
    if (kind === 'shapes') plan.push('build');
    seenAll[kind] = seen.concat(plan).slice(-40);
    BL.save();
    return plan;
  }

  /* ---------- shared UI ---------- */
  function setStep() {
    $('order-step').textContent = `מְשִׂימָה ${run.idx + 1}/${TASKS}`;
  }

  function nextBar(label) {
    return `<div class="row"><button class="btn big" id="btn-next">${label}</button></div>`;
  }

  function taskDone(result) {
    run.results.push(result);
    BL.log('task', Object.assign({ kind: run.kind }, result));
    const last = run.idx === TASKS - 1;
    const bar = $('order-box').querySelector('.next-slot');
    bar.innerHTML = nextBar(last ? 'סִיַּמְתִּי אֶת הַהַזְמָנָה 🎉' : 'הַמְּשִׂימָה הַבָּאָה ➔');
    $('btn-next').onclick = () => {
      if (last) {
        const kind = run.kind;
        BL.completeOrder(kind, () => Orders.back());
        return;
      }
      run.idx++;
      renderTask();
    };
  }

  /* A question is not shown again soon: after building a task we look at what it would show (question, picture,
     answers), and if the same one was shown in the last 150 questions it is generated again (up to 8 tries). */
  const hashOf = (s) => {
    let h = 5381;
    for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return (h >>> 0).toString(36);
  };

  function taskSignature() {
    const card = $('order-box').querySelector('.card');
    if (!card) return null;
    const clone = card.cloneNode(true);
    clone.querySelectorAll('.fb, .next-slot, button.ghost').forEach((n) => n.remove());
    const choices = [...clone.querySelectorAll('.choice')].map((c) => c.innerHTML).sort().join('|');
    clone.querySelectorAll('.choices').forEach((n) => n.remove());
    return hashOf(`${clone.innerHTML.replace(/#[0-9a-fA-F]{6}/g, '')}#${choices}`);
  }

  function renderTask() {
    setStep();
    const name = run.plan[run.idx];
    const fn = V[run.kind][name];
    const recent = BL.state.recentQ || (BL.state.recentQ = []);
    const keep = { used: run.used && run.used.slice(), lastFloat: run.lastFloat, lastState: run.lastState };
    let sig = null;
    for (let tries = 0; tries < 8; tries++) {
      run.used = keep.used && keep.used.slice();
      run.lastFloat = keep.lastFloat;
      run.lastState = keep.lastState;
      fn();
      sig = name === 'build' ? null : taskSignature();
      if (!sig || !recent.includes(sig)) break;
    }
    if (sig) {
      recent.push(sig);
      BL.state.recentQ = recent.slice(-150);
      BL.save();
    }
  }

  /* ---------- geometry: count ---------- */
  function regular(n, r, rot) {
    return Array.from({ length: n }, (_, i) => {
      const a = rot + (i * 2 * Math.PI) / n;
      return [150 + r * Math.cos(a), 150 + r * Math.sin(a)];
    });
  }

  const SHAPES = [
    { name: 'מְשֻׁלָּשׁ', pts: regular(3, 120, -Math.PI / 2) },
    { name: 'מְרֻבָּע', pts: [[60, 60], [240, 60], [240, 240], [60, 240]] },
    { name: 'מַלְבֵּן', pts: [[40, 90], [260, 90], [260, 210], [40, 210]] },
    { name: 'מְחֻמָּשׁ', pts: regular(5, 120, -Math.PI / 2) },
    { name: 'מְשֻׁשֶּׁה', pts: regular(6, 120, 0) },
    { name: 'מְשֻׁבָּע', pts: regular(7, 120, -Math.PI / 2) },
    { name: 'מְתֻמָּן', pts: regular(8, 120, Math.PI / 8) },
  ];
  const UNIQUE_SHAPES = SHAPES.filter((s) => !['מְרֻבָּע', 'מַלְבֵּן'].includes(s.name)); // one name per number of corners

  const polySvg = (pts, color, size) => `<svg viewBox="0 0 300 300" width="${size}" height="${size}"><polygon points="${pts.map((p) => p.join(',')).join(' ')}" fill="${color}" fill-opacity=".85" stroke="#7a3b1e" stroke-width="8" stroke-linejoin="round"/></svg>`;

  // name the shape (only shapes whose name is unique for their number of corners)
  function nameTask() {
    const shape = BL.pick(UNIQUE_SHAPES);
    const names = BL.shuffle([shape].concat(BL.shuffle(UNIQUE_SHAPES.filter((s) => s !== shape)).slice(0, 3))).map((s) => ({ v: s.name, text: s.name }));
    choiceTask({
      t: 'shape-name', prompt: 'מָה הַשֵּׁם שֶׁל הַצּוּרָה?', visual: `<div class="shape-box">${polySvg(shape.pts, BL.COLORS[BL.rnd(0, 3)][0], 220)}</div>`, choices: names, answer: shape.name,
      hint: `סוֹפְרִים אֶת הַפִּנּוֹת: יֵשׁ ${shape.pts.length}`, win: `נָכוֹן! זֶה ${shape.name}, עִם ${shape.pts.length} פִּנּוֹת ✨`, meta: { shape: shape.name }, cls: 'two',
    });
  }

  // pick the shape with a given number of corners out of three
  function whichTask() {
    const shape = BL.pick(UNIQUE_SHAPES);
    const others = BL.shuffle(UNIQUE_SHAPES.filter((s) => s !== shape)).slice(0, 2);
    const choices = BL.shuffle([shape].concat(others)).map((s) => ({ v: s.name, html: polySvg(s.pts, BL.COLORS[BL.rnd(0, 3)][0], 96) }));
    choiceTask({
      t: 'shape-which', prompt: `אֵיזוֹ צוּרָה יֵשׁ לָהּ ${shape.pts.length} פִּנּוֹת?`, visual: '', choices, answer: shape.name,
      hint: 'סוֹפְרִים אֶת הַפִּנּוֹת שֶׁל כָּל צוּרָה', win: `נָכוֹן! ${shape.name} יֵשׁ לוֹ ${shape.pts.length} פִּנּוֹת ✨`, meta: { shape: shape.name }, cls: 'three clocks',
    });
  }

  function countTask() {
    const shape = BL.pick(SHAPES.filter((s) => !run.used || !run.used.includes(s.name)));
    run.used = (run.used || []).concat(shape.name);
    const n = shape.pts.length;
    const asks = BL.pick(['sides', 'corners']);
    const prompt = asks === 'sides' ? 'כַּמָּה צְלָעוֹת יֵשׁ לַצּוּרָה?' : 'כַּמָּה פִּנּוֹת יֵשׁ לַצּוּרָה?';
    const nums = new Set([n]);
    BL.shuffle([3, 4, 5, 6, 7, 8].filter((x) => x !== n)).slice(0, 3).forEach((x) => nums.add(x));
    const choices = BL.shuffle([...nums]);
    const color = BL.COLORS[BL.rnd(0, 3)][0];
    const poly = shape.pts.map((p) => p.join(',')).join(' ');
    $('order-box').innerHTML = `
      <div class="card">
        <div class="prompt">${prompt} <button class="btn small ghost" id="btn-say">🔊</button></div>
        <svg class="shape-svg" viewBox="0 0 300 300" id="shape-svg">
          <polygon points="${poly}" fill="${color}" fill-opacity=".85" stroke="#7a3b1e" stroke-width="6" stroke-linejoin="round"/>
          ${shape.pts.map((p, i) => `<g data-i="${i}" class="vtx"><circle cx="${p[0]}" cy="${p[1]}" r="20" fill="#fff" stroke="#7a3b1e" stroke-width="4"/><text x="${p[0]}" y="${p[1] + 7}" text-anchor="middle" font-size="22" font-weight="700" fill="#7a3b1e"></text></g>`).join('')}
        </svg>
        <p class="muted">אֶפְשָׁר לָגַעַת בְּכָל פִּנָּה וְלִסְפֹּר.</p>
        <div class="choices">${choices.map((c) => `<button class="choice" data-v="${c}">${c}</button>`).join('')}</div>
        <div class="fb" aria-live="polite"></div>
        <div class="next-slot"></div>
      </div>`;
    let marked = 0;
    let wrong = 0;
    let solved = false;
    const t0 = Date.now();
    $('btn-say').onclick = () => BL.speak(prompt);
    $('shape-svg').onclick = (e) => {
      const g = e.target.closest('.vtx');
      if (!g || g.dataset.on) return;
      g.dataset.on = '1';
      g.querySelector('text').textContent = ++marked;
      g.querySelector('circle').setAttribute('fill', '#ffe9a8');
    };
    $('order-box').querySelector('.choices').onclick = (e) => {
      const b = e.target.closest('.choice');
      if (!b || solved || b.disabled) return;
      const fb = $('order-box').querySelector('.fb');
      if (Number(b.dataset.v) === n) {
        solved = true;
        b.classList.add('correct');
        $('order-box').querySelectorAll('.choice').forEach((x) => (x.disabled = true));
        fb.textContent = `נָכוֹן! זֶה ${shape.name}, ${n} צְלָעוֹת וְ-${n} פִּנּוֹת ✨`;
        fb.className = 'fb good';
        taskDone({ t: 'count', shape: shape.name, ask: asks, ok: true, wrong, ms: Date.now() - t0 });
      } else {
        wrong++;
        b.classList.add('wrong');
        b.disabled = true;
        fb.textContent = 'כִּמְעַט! גְּעִי בְּכָל פִּנָּה וְסִפְרִי 💪';
        fb.className = 'fb bad';
        BL.log('miss', { kind: 'shapes', shape: shape.name, ask: asks, g: Number(b.dataset.v), a: n });
      }
    };
  }

  /* ---------- geometry: build on the peg board ---------- */
  const TARGETS = [
    { name: 'מְשֻׁלָּשׁ', n: 3 },
    { name: 'מְרֻבָּע', n: 4 },
    { name: 'מַלְבֵּן', n: 4, rect: true },
    { name: 'מְחֻמָּשׁ', n: 5 },
    { name: 'מְשֻׁשֶּׁה', n: 6 },
  ];
  const G = 5; // pegs per side
  const GAP = 60;
  const OFF = 30;

  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const onSeg = (a, b, p) => Math.min(a[0], b[0]) <= p[0] && p[0] <= Math.max(a[0], b[0]) && Math.min(a[1], b[1]) <= p[1] && p[1] <= Math.max(a[1], b[1]);
  function segHit(a, b, c, d) {
    const d1 = cross(a, b, c);
    const d2 = cross(a, b, d);
    const d3 = cross(c, d, a);
    const d4 = cross(c, d, b);
    if (((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))) return true;
    return (d1 === 0 && onSeg(a, b, c)) || (d2 === 0 && onSeg(a, b, d)) || (d3 === 0 && onSeg(c, d, a)) || (d4 === 0 && onSeg(c, d, b));
  }

  function judge(pts, target) {
    const n = pts.length;
    if (n < 3) return { ok: false, msg: 'צָרִיךְ לְפָחוֹת 3 פִּנּוֹת' };
    if (n !== target.n) return { ok: false, msg: `יֵשׁ ${n} פִּנּוֹת, וּבְ${target.name} צָרִיךְ ${target.n}` };
    for (let i = 0; i < n; i++) {
      if (cross(pts[(i + n - 1) % n], pts[i], pts[(i + 1) % n]) === 0) return { ok: false, msg: 'בְּאַחַת הַפִּנּוֹת הַקַּו יָשָׁר. פִּנָּה צְרִיכָה לְהִתְכּוֹפֵף' };
    }
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        if (j === i + 1 || (i === 0 && j === n - 1)) continue;
        if (segHit(pts[i], pts[(i + 1) % n], pts[j], pts[(j + 1) % n])) return { ok: false, msg: 'הַקַּוִּים חוֹתְכִים זֶה אֶת זֶה. הַצּוּרָה צְרִיכָה לִהְיוֹת סְגוּרָה' };
      }
    }
    if (target.rect) {
      for (let i = 0; i < n; i++) {
        const o = pts[i];
        const a = pts[(i + 1) % n];
        const b = pts[(i + n - 1) % n];
        if ((a[0] - o[0]) * (b[0] - o[0]) + (a[1] - o[1]) * (b[1] - o[1]) !== 0) return { ok: false, msg: 'בְּמַלְבֵּן כָּל הַפִּנּוֹת הֵן פִּנּוֹת יְשָׁרוֹת, כְּמוֹ בְּפִּנַּת לְבֵנָה' };
      }
    }
    return { ok: true };
  }

  function buildTask() {
    const target = BL.pick(TARGETS);
    const prompt = `בְּנִי ${target.name}. לַחֲצִי עַל הַנְּקֻדּוֹת לְפִי הַסֵּדֶר, וְאַחַר כָּךְ עַל ✔`;
    const pegs = [];
    for (let r = 0; r < G; r++) for (let c = 0; c < G; c++) pegs.push([OFF + c * GAP, OFF + r * GAP]);
    $('order-box').innerHTML = `
      <div class="card">
        <div class="prompt">${prompt} <button class="btn small ghost" id="btn-say">🔊</button></div>
        <svg class="shape-svg" viewBox="0 0 300 300" id="geo-svg"></svg>
        <div class="row">
          <button class="btn small ghost" id="geo-undo">↩️ צַעַד אָחוֹר</button>
          <button class="btn small ghost" id="geo-clear">🧽 מְחִיקָה</button>
          <button class="btn" id="geo-ok">✔ סִיַּמְתִּי</button>
        </div>
        <div class="fb" aria-live="polite"></div>
        <div class="next-slot"></div>
      </div>`;
    let pts = [];
    let wrong = 0;
    let done = false;
    const t0 = Date.now();
    const fb = $('order-box').querySelector('.fb');
    $('btn-say').onclick = () => BL.speak(prompt);

    function draw(filled) {
      const line = pts.map((p) => p.join(',')).join(' ');
      $('geo-svg').innerHTML = `
        <rect x="0" y="0" width="300" height="300" rx="14" fill="#fff8ef"/>
        ${filled ? `<polygon points="${line}" fill="${draw.color}" fill-opacity=".85" stroke="#7a3b1e" stroke-width="6" stroke-linejoin="round"/>` : (pts.length > 1 ? `<polyline points="${line}" fill="none" stroke="#e4572e" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>` : '')}
        ${pegs.map((p, i) => {
          const k = pts.findIndex((q) => q[0] === p[0] && q[1] === p[1]);
          return `<g data-i="${i}"><circle cx="${p[0]}" cy="${p[1]}" r="28" fill="transparent"/><circle cx="${p[0]}" cy="${p[1]}" r="${k >= 0 ? 12 : 8}" fill="${k >= 0 ? '#e4572e' : '#c9a77f'}" stroke="#7a3b1e" stroke-width="2"/>${k >= 0 ? `<text x="${p[0]}" y="${p[1] - 18}" text-anchor="middle" font-size="18" font-weight="700" fill="#7a3b1e">${k + 1}</text>` : ''}</g>`;
        }).join('')}`;
    }
    draw.color = BL.COLORS[BL.rnd(0, 3)][0];
    draw();

    function check() {
      if (done) return;
      const res = judge(pts, target);
      if (res.ok) {
        done = true;
        draw(true);
        fb.textContent = `יָפֶה מְאֹד! בָּנִית ${target.name} ✨`;
        fb.className = 'fb good';
        taskDone({ t: 'build', shape: target.name, ok: true, wrong, ms: Date.now() - t0 });
      } else {
        wrong++;
        fb.textContent = res.msg;
        fb.className = 'fb bad';
        BL.log('miss', { kind: 'shapes', t: 'build', shape: target.name, n: pts.length, why: res.msg });
      }
    }

    $('geo-svg').onpointerdown = (e) => {
      if (done) return;
      const g = e.target.closest('g[data-i]');
      if (!g) return;
      const p = pegs[Number(g.dataset.i)];
      if (pts.length >= 3 && p[0] === pts[0][0] && p[1] === pts[0][1]) return check();
      if (pts.some((q) => q[0] === p[0] && q[1] === p[1])) return;
      if (pts.length >= 8) return;
      pts.push(p);
      fb.textContent = '';
      draw();
    };
    $('geo-undo').onclick = () => { if (!done) { pts.pop(); fb.textContent = ''; draw(); } };
    $('geo-clear').onclick = () => { if (!done) { pts = []; fb.textContent = ''; draw(); } };
    $('geo-ok').onclick = check;
  }

  /* ---------- science: float or sink ---------- */
  const OBJECTS = [
    { e: '🪵', name: 'קוֹרַת עֵץ', floats: true, why: 'הָעֵץ קַל, אָז הוּא צָף עַל הַמַּיִם.' },
    { e: '🪨', name: 'אֶבֶן', floats: false, why: 'הָאֶבֶן כְּבֵדָה מִן הַמַּיִם, אָז הִיא שׁוֹקַעַת.' },
    { e: '🦆', name: 'בַּרְוָזוֹן גּוּמִי', floats: true, why: 'בַּבַּרְוָזוֹן יֵשׁ אֲוִיר בִּפְנִים, וְהָאֲוִיר קַל, אָז הוּא צָף.' },
    { e: '🔑', name: 'מַפְתֵּחַ', floats: false, why: 'הַמַּפְתֵּחַ עָשׂוּי מַתֶּכֶת, וּמַתֶּכֶת כְּבֵדָה מִן הַמַּיִם, אָז הוּא שׁוֹקֵעַ.' },
    { e: '🍎', name: 'תַּפּוּחַ', floats: true, why: 'בַּתַּפּוּחַ יֵשׁ אֲוִיר קָטָן בִּפְנִים, אָז הוּא צָף.' },
    { e: '🪙', name: 'מַטְבֵּעַ', floats: false, why: 'הַמַּטְבֵּעַ עָשׂוּי מַתֶּכֶת, אָז הוּא שׁוֹקֵעַ.' },
    { e: '⚽', name: 'כַּדּוּר', floats: true, why: 'הַכַּדּוּר מָלֵא אֲוִיר, אָז הוּא צָף.' },
    { e: '🧱', name: 'לְבֵנָה', floats: false, why: 'לְבֵנָה מֻצֶּקֶת כְּבֵדָה מִן הַמַּיִם, אָז הִיא שׁוֹקַעַת.' },
    { e: '🪶', name: 'נוֹצָה', floats: true, why: 'הַנּוֹצָה קַלָּה מְאֹד, אָז הִיא צָפָה.' },
    { e: '🥄', name: 'כַּף מַתֶּכֶת', floats: false, why: 'הַכַּף עֲשׂוּיָה מַתֶּכֶת, אָז הִיא שׁוֹקַעַת.' },
    { e: '🎈', name: 'בָּלוֹן', floats: true, why: 'הַבָּלוֹן מָלֵא אֲוִיר, אָז הוּא צָף.' },
    { e: '🧲', name: 'מַגְנֵט', floats: false, why: 'הַמַּגְנֵט כָּבֵד, אָז הוּא שׁוֹקֵעַ.' },
    { e: '🥥', name: 'קוֹקוֹס', floats: true, why: 'בַּקּוֹקוֹס יֵשׁ אֲוִיר וְהוּא קַל, אָז הוּא צָף.' },
    { e: '🍌', name: 'בָּנָנָה', floats: true, why: 'הַבָּנָנָה קַלָּה, אָז הִיא צָפָה.' },
    { e: '🔔', name: 'פַּעֲמוֹן', floats: false, why: 'הַפַּעֲמוֹן עָשׂוּי מַתֶּכֶת כְּבֵדָה, אָז הוּא שׁוֹקֵעַ.' },
    { e: '✏️', name: 'עִפָּרוֹן', floats: true, why: 'הָעִפָּרוֹן קַל, אָז הוּא צָף.' },
    { e: '🥕', name: 'גֶּזֶר', floats: false, why: 'הַגֶּזֶר כָּבֵד מִן הַמַּיִם, אָז הוּא שׁוֹקֵעַ.' },
    { e: '🔩', name: 'בֹּרֶג', floats: false, why: 'הַבֹּרֶג עָשׂוּי מַתֶּכֶת, אָז הוּא שׁוֹקֵעַ.' },
    { e: '🍋', name: 'לִימוֹן', floats: true, why: 'לַלִּימוֹן יֵשׁ קְלִפָּה עִם אֲוִיר, אָז הוּא צָף.' },
    { e: '🥚', name: 'בֵּיצָה', floats: false, why: 'בֵּיצָה טְרִיָּה כְּבֵדָה מִן הַמַּיִם, אָז הִיא שׁוֹקַעַת.' },
    { e: '🧊', name: 'קֶרַח', floats: true, why: 'קֶרַח קַל יוֹתֵר מִמַּיִם, אָז הוּא צָף.' },
    { e: '⚓', name: 'עֶגְנָה', floats: false, why: 'הָעֶגְנָה עֲשׂוּיָה בַּרְזֶל כָּבֵד, אָז הִיא שׁוֹקַעַת.' },
  ];

  function floatTask() {
    const pool = OBJECTS.filter((o) => !run.used || !run.used.includes(o.e));
    // Mix both outcomes across the round.
    const wantFloat = run.lastFloat === undefined ? BL.rnd(0, 1) === 1 : !run.lastFloat;
    const same = pool.filter((o) => o.floats === wantFloat);
    const obj = BL.pick(same.length ? same : pool);
    run.used = (run.used || []).concat(obj.e);
    run.lastFloat = obj.floats;
    const prompt = `${obj.name}: צָף אוֹ שׁוֹקֵעַ בַּמַּיִם?`;
    $('order-box').innerHTML = `
      <div class="card">
        <div class="prompt">${prompt} <button class="btn small ghost" id="btn-say">🔊</button></div>
        <div class="tank" id="tank">
          <div class="obj" id="obj">${obj.e}</div>
          <div class="water"><i class="bub b1"></i><i class="bub b2"></i><i class="bub b3"></i></div>
          <div class="glass-shine"></div>
        </div>
        <div class="choices two" id="pred">
          <button class="choice" data-f="1">🛟 צָף</button>
          <button class="choice" data-f="0">⚓ שׁוֹקֵעַ</button>
        </div>
        <div class="fb" aria-live="polite"></div>
        <div class="next-slot"></div>
      </div>`;
    $('btn-say').onclick = () => BL.speak(prompt);
    $('pred').onclick = (e) => {
      const b = e.target.closest('.choice');
      if (!b || b.disabled) return;
      const guess = b.dataset.f === '1';
      $('pred').querySelectorAll('.choice').forEach((x) => (x.disabled = true));
      b.classList.add('picked');
      const right = guess === obj.floats;
      $('obj').classList.add('drop', obj.floats ? 'float' : 'sink');
      setTimeout(() => {
        const fb = $('order-box').querySelector('.fb');
        fb.innerHTML = `${right ? '<b>צָדַקְתְּ! 🎉</b>' : '<b>הַפְתָּעָה! 😮</b>'} ${BL.esc(obj.why)}`;
        fb.className = `fb ${right ? 'good' : 'bad'}`;
        BL.speak(obj.why);
        taskDone({ t: 'float', obj: obj.e, floats: obj.floats, guess, ok: right });
      }, 1500);
    };
  }

  /* ---------- one right answer out of several (clock, graph, measure) ---------- */
  function choiceTask({ t, prompt, visual, choices, answer, hint, win, meta, cls, onSolve }) {
    $('order-box').innerHTML = `
      <div class="card">
        <div class="prompt">${prompt} <button class="btn small ghost" id="btn-say">🔊</button></div>
        ${visual}
        <div class="choices ${cls || ''}">${choices.map((c, i) => `<button class="choice" data-i="${i}">${c.html || BL.esc(c.text)}</button>`).join('')}</div>
        <div class="fb" aria-live="polite"></div>
        <div class="next-slot"></div>
      </div>`;
    let wrong = 0;
    let solved = false;
    const t0 = Date.now();
    $('btn-say').onclick = () => BL.speak(prompt.replace(/<[^>]*>/g, ''));
    $('order-box').querySelector('.choices').onclick = (e) => {
      const b = e.target.closest('.choice');
      if (!b || solved || b.disabled) return;
      const c = choices[Number(b.dataset.i)];
      const fb = $('order-box').querySelector('.fb');
      if (c.v === answer) {
        solved = true;
        b.classList.add('correct');
        $('order-box').querySelectorAll('.choice').forEach((x) => (x.disabled = true));
        fb.textContent = win;
        fb.className = 'fb good';
        if (onSolve) onSolve();
        taskDone(Object.assign({ t, ok: true, wrong, ms: Date.now() - t0 }, meta));
      } else {
        wrong++;
        b.classList.add('wrong');
        b.disabled = true;
        fb.textContent = hint;
        fb.className = 'fb bad';
        BL.log('miss', Object.assign({ kind: run.kind, t, g: String(c.v), a: String(answer) }, meta));
      }
    };
  }

  const digital = (h, m) => `${h}:${m === 0 ? '00' : m}`;
  const ltr = (s) => `<span dir="ltr">${s}</span>`;

  function clockSvg(h, m, size) {
    const a = (deg, len) => `${150 + len * Math.sin((deg * Math.PI) / 180)},${150 - len * Math.cos((deg * Math.PI) / 180)}`;
    let nums = '';
    for (let i = 1; i <= 12; i++) {
      const [x, y] = a(i * 30, 112).split(',').map(Number);
      nums += `<text x="${x}" y="${y + 9}" text-anchor="middle" font-size="26" font-weight="700" fill="#3a2a1f">${i}</text>`;
    }
    return `<svg viewBox="0 0 300 300" width="${size}" height="${size}" class="clock-svg">
      <circle cx="150" cy="150" r="140" fill="#fff8ef" stroke="#7a3b1e" stroke-width="10"/>${nums}
      <line x1="150" y1="150" x2="${a(((h % 12) * 30) + m * 0.5, 70).split(',')[0]}" y2="${a(((h % 12) * 30) + m * 0.5, 70).split(',')[1]}" stroke="#e4572e" stroke-width="12" stroke-linecap="round"/>
      <line x1="150" y1="150" x2="${a(m * 6, 104).split(',')[0]}" y2="${a(m * 6, 104).split(',')[1]}" stroke="#2f7de1" stroke-width="8" stroke-linecap="round"/>
      <circle cx="150" cy="150" r="10" fill="#7a3b1e"/></svg>`;
  }

  function timeChoices(h, m) {
    const set = new Map([[digital(h, m), [h, m]]]);
    const cands = [[h, m === 0 ? 30 : 0], [(h % 12) + 1, m], [h === 1 ? 12 : h - 1, m], [m === 0 ? (h % 12) + 1 : h, 30 - m || 30]];
    BL.shuffle(cands).forEach(([hh, mm]) => { if (set.size < 4) set.set(digital(hh, mm), [hh, mm]); });
    return BL.shuffle([...set.keys()]).map((k) => ({ v: k, html: ltr(k) }));
  }

  function clockTask(mode) {
    const h = BL.rnd(1, 12);
    const m = BL.pick([0, 30]);
    const t = digital(h, m);
    const hint = 'הַמַּחוֹג הַקָּצָר (הָאָדֹם) מַרְאֶה שָׁעָה, הָאָרֹךְ (הַכָּחֹל) מַרְאֶה דַּקּוֹת. כְּשֶׁהוּא עַל 6 זֶה חֲצִי שָׁעָה';
    if (mode === 'pick') {
      const opts = timeChoices(h, m).map((c) => c.v);
      const choices = opts.map((k) => { const [hh, mm] = k.split(':').map(Number); return { v: k, html: clockSvg(hh, mm, 110) }; });
      return choiceTask({ t: 'clock-pick', prompt: `אֵיזֶה שָׁעוֹן מַרְאֶה ${ltr(t)}?`, visual: '', choices, answer: t, hint, win: `נָכוֹן! ${t} ✨`, meta: { time: t }, cls: 'two clocks' });
    }
    choiceTask({ t: 'clock-read', prompt: 'מָה הַשָּׁעָה בַּשָּׁעוֹן?', visual: clockSvg(h, m, 240), choices: timeChoices(h, m), answer: t, hint, win: `נָכוֹן! הַשָּׁעָה ${t} ✨`, meta: { time: t } });
  }

  const ADJ = ['אֲדֻמּוֹת', 'צְהֻבּוֹת', 'כְּחֻלּוֹת', 'יְרֻקּוֹת'];

  function graphTask(mode) {
    const counts = BL.shuffle([1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 4);
    const W = 300;
    const H = 230;
    let svg = `<svg viewBox="0 0 ${W} ${H + 20}" class="graph-svg">`;
    for (let v = 0; v <= 8; v++) {
      const y = H - v * 25;
      svg += `<line x1="30" y1="${y}" x2="${W}" y2="${y}" stroke="${v === 0 ? '#7a3b1e' : '#ecd9c0'}" stroke-width="${v === 0 ? 3 : 1}"/><text x="22" y="${y + 5}" text-anchor="end" font-size="14" fill="#7d6a5a">${v}</text>`;
    }
    counts.forEach((c, i) => {
      const x = 48 + i * 66;
      svg += `<rect x="${x}" y="${H - c * 25}" width="50" height="${c * 25}" rx="4" fill="${BL.COLORS[i][0]}" stroke="rgba(0,0,0,.35)" stroke-width="2"/>`;
    });
    svg += '</svg>';
    const title = '<p class="muted">כַּמָּה לְבֵנִים נִמְכְּרוּ מִכָּל צֶבַע</p>';
    const dot = (i) => `<span class="dot" style="background:${BL.COLORS[i][0]}"></span>${ADJ[i]}`;
    const order = [0, 1, 2, 3];
    if (mode === 'most') {
      const top = counts.indexOf(Math.max(...counts));
      return choiceTask({ t: 'graph-most', prompt: 'אֵיזֶה צֶבַע נִמְכַּר הֲכִי הַרְבֵּה?', visual: title + svg, choices: order.map((i) => ({ v: i, html: dot(i) })), answer: top, hint: 'הָעַמּוּד הַגָּבוֹהַּ בְּיוֹתֵר הוּא הֲכִי הַרְבֵּה', win: `נָכוֹן! ${ADJ[top]} ✨`, meta: {}, cls: 'two' });
    }
    if (mode === 'least') {
      const low = counts.indexOf(Math.min(...counts));
      return choiceTask({ t: 'graph-least', prompt: 'אֵיזֶה צֶבַע נִמְכַּר הֲכִי מְעַט?', visual: title + svg, choices: order.map((i) => ({ v: i, html: dot(i) })), answer: low, hint: 'הָעַמּוּד הַנָּמוּךְ בְּיוֹתֵר הוּא הֲכִי מְעַט', win: `נָכוֹן! ${ADJ[low]} ✨`, meta: {}, cls: 'two' });
    }
    if (mode === 'exact') {
      const i = BL.rnd(0, 3);
      return choiceTask({ t: 'graph-exact', prompt: `אֵיזֶה צֶבַע נִמְכַּר בְּדִיּוּק ${counts[i]} לְבֵנִים?`, visual: title + svg, choices: order.map((k) => ({ v: k, html: dot(k) })), answer: i, hint: 'מוֹצְאִים אֶת הַמִּסְפָּר עַל הַצִּיר וּמִסְתַּכְּלִים אֵיזֶה עַמּוּד מַגִּיעַ אֵלָיו', win: `נָכוֹן! ${ADJ[i]} ✨`, meta: {}, cls: 'two' });
    }
    if (mode === 'compare') {
      const [a, b] = BL.shuffle(order).slice(0, 2);
      const more = counts[a] > counts[b] ? a : b;
      return choiceTask({ t: 'graph-compare', prompt: `מָה נִמְכַּר יוֹתֵר: לְבֵנִים ${ADJ[a]} אוֹ לְבֵנִים ${ADJ[b]}?`, visual: title + svg, choices: [a, b].map((k) => ({ v: k, html: dot(k) })), answer: more, hint: 'הָעַמּוּד הַגָּבוֹהַּ יוֹתֵר מְסַמֵּן יוֹתֵר לְבֵנִים', win: `נָכוֹן! ${counts[more]} יוֹתֵר מִ-${counts[a] === counts[more] ? counts[b] : counts[a]} ✨`, meta: {}, cls: 'two' });
    }
    if (mode === 'sum') {
      const [a, b] = BL.shuffle(order).slice(0, 2);
      const ans = counts[a] + counts[b];
      const nums = new Set([ans]);
      [ans + 1, ans - 1, ans + 2, ans - 2, ans + 3].filter((x) => x > 0).forEach((x) => { if (nums.size < 4) nums.add(x); });
      return choiceTask({ t: 'graph-sum', prompt: `כַּמָּה לְבֵנִים ${ADJ[a]} וּלְבֵנִים ${ADJ[b]} נִמְכְּרוּ בְּיַחַד?`, visual: title + svg, choices: BL.shuffle([...nums]).map((n) => ({ v: n, text: String(n) })), answer: ans, hint: `מְחַבְּרִים: ${counts[a]} + ${counts[b]}`, win: `נָכוֹן! ${counts[a]} + ${counts[b]} = ${ans} ✨`, meta: {} });
    }
    if (mode === 'count') {
      const i = BL.rnd(0, 3);
      const ans = counts[i];
      const nums = new Set([ans]);
      BL.shuffle(counts.concat([ans + 1, ans - 1]).filter((x) => x > 0 && x !== ans)).slice(0, 3).forEach((x) => nums.add(x));
      return choiceTask({ t: 'graph-count', prompt: `כַּמָּה לְבֵנִים ${ADJ[i]} נִמְכְּרוּ?`, visual: title + svg, choices: BL.shuffle([...nums]).map((n) => ({ v: n, text: String(n) })), answer: ans, hint: 'מַסְתַּכְּלִים עַל הַקַּו שֶׁבְּרֹאשׁ הָעַמּוּד וּקְרוֹאִים אֶת הַמִּסְפָּר שֶׁלְּצִדּוֹ', win: `נָכוֹן! ${ans} ✨`, meta: {} });
    }
    const sorted = counts.map((c, i) => [c, i]).sort((a, b) => b[0] - a[0]);
    const [hi, lo] = [sorted[0], sorted[BL.rnd(1, 3)]];
    const ans = hi[0] - lo[0];
    const nums = new Set([ans]);
    [ans + 1, ans + 2, Math.max(1, ans - 1), hi[0]].forEach((x) => { if (nums.size < 4) nums.add(x); });
    for (let k = ans + 3; nums.size < 4; k++) nums.add(k);
    choiceTask({ t: 'graph-diff', prompt: `כַּמָּה לְבֵנִים ${ADJ[hi[1]]} יֵשׁ יוֹתֵר מִן הַ${ADJ[lo[1]]}?`, visual: title + svg, choices: BL.shuffle([...nums]).map((n) => ({ v: n, text: String(n) })), answer: ans, hint: `חוֹסְרִים: ${hi[0]} פָּחוֹת ${lo[0]}`, win: `נָכוֹן! ${hi[0]} - ${lo[0]} = ${ans} ✨`, meta: {} });
  }

  function rulerSvg(bars) {
    const X0 = 20;
    const K = 30; // px per cm
    const H = 40 + bars.length * 46;
    let s = `<svg viewBox="0 0 340 ${H + 50}" class="ruler-svg">`;
    bars.forEach((b, i) => {
      const y = 10 + i * 46;
      const w = b.cm * K;
      let studs = '';
      for (let c = 0; c < b.cm; c += 1) studs += `<rect x="${X0 + c * K + 8}" y="${y - 4}" width="14" height="5" rx="2" fill="${BL.COLORS[b.c][0]}" stroke="rgba(0,0,0,.3)"/>`;
      s += `${studs}<rect x="${X0}" y="${y}" width="${w}" height="34" rx="4" fill="${BL.COLORS[b.c][0]}" stroke="rgba(0,0,0,.35)" stroke-width="2"/>`;
    });
    s += `<rect x="${X0 - 10}" y="${H}" width="${K * 10 + 20}" height="44" rx="4" fill="#ffe9a8" stroke="#b58a3a" stroke-width="2"/>`;
    for (let c = 0; c <= 10; c++) {
      s += `<line x1="${X0 + c * K}" y1="${H}" x2="${X0 + c * K}" y2="${H + (c % 5 === 0 ? 22 : 14)}" stroke="#6a4a12" stroke-width="2"/><text x="${X0 + c * K}" y="${H + 38}" text-anchor="middle" font-size="14" font-weight="700" fill="#6a4a12">${c}</text>`;
    }
    return `${s}</svg>`;
  }

  function measureTask(mode) {
    const numChoices = (ans) => {
      const nums = new Set([ans]);
      [ans + 1, ans - 1, ans + 2, ans - 2, ans + 3].filter((x) => x > 0).forEach((x) => { if (nums.size < 4) nums.add(x); });
      return BL.shuffle([...nums]).map((n) => ({ v: n, text: `${n}` }));
    };
    const hint = 'הַלְּבֵנָה מַתְחִילָה בְּ-0. הַמִּסְפָּר שֶׁבּוֹ הִיא נִגְמֶרֶת הוּא הָאֹרֶךְ בְּסֶנְטִימֶטְרִים';
    if (mode === 'diff') {
      const a = BL.rnd(5, 9);
      const b = BL.rnd(2, a - 1);
      const ans = a - b;
      const bars = BL.shuffle([{ cm: a, c: 0 }, { cm: b, c: 2 }]);
      return choiceTask({ t: 'measure-diff', prompt: 'בְּכַמָּה סֶנְטִימֶטְרִים הַלְּבֵנָה הָאֲרֻכָּה יוֹתֵר אֲרֻכָּה?', visual: rulerSvg(bars), choices: numChoices(ans), answer: ans, hint: `מוֹדְדִים אֶת שְׁתֵּיהֶן וּמְחַסְּרִים: ${a} - ${b}`, win: `נָכוֹן! ${a} - ${b} = ${ans} ✨`, meta: {} });
    }
    const cm = BL.rnd(2, 10);
    choiceTask({ t: 'measure', prompt: 'כַּמָּה סֶנְטִימֶטְרִים אָרֹךְ הַלְּבֵנָה?', visual: rulerSvg([{ cm, c: BL.rnd(0, 3) }]), choices: numChoices(cm), answer: cm, hint, win: `נָכוֹן! ${cm} סֶנְטִימֶטְרִים ✨`, meta: {} });
  }

  /* ---------- science: light and shadow ---------- */
  const LAMP_X = 54;
  const WALL_X = 290;
  const GROUND = 180;
  const OBJ_H = 60;

  function lightScene(x) {
    const lampY = GROUND - OBJ_H / 2;
    const k = (WALL_X - LAMP_X) / (x - LAMP_X);
    const top = Math.max(4, lampY - (OBJ_H / 2) * k);
    const bottom = Math.min(GROUND, lampY + (OBJ_H / 2) * k);
    return `<svg viewBox="0 0 320 200" class="light-svg">
      <rect x="0" y="0" width="320" height="200" fill="#26233a"/>
      <polygon points="${LAMP_X},${lampY} ${x},${GROUND - OBJ_H} ${WALL_X},${top} ${WALL_X},${bottom} ${x},${GROUND}" fill="#ffe9a8" opacity=".22"/>
      <rect x="${WALL_X}" y="0" width="22" height="${GROUND}" fill="#d9cbb5"/>
      <rect x="${WALL_X}" y="${top}" width="22" height="${bottom - top}" fill="#3a3358"/>
      <rect x="0" y="${GROUND}" width="320" height="20" fill="#5b4a3a"/>
      <text x="${LAMP_X - 18}" y="${lampY + 12}" font-size="34">💡</text>
      <rect x="${x - 12}" y="${GROUND - OBJ_H}" width="24" height="${OBJ_H}" rx="3" fill="#e4572e" stroke="#7a3b1e" stroke-width="2"/>
    </svg>`;
  }

  function lightTask(mode) {
    const hint = 'מַסְתַּכְּלִים עַל הַצֵּל עַל הַקִּיר. הוּא נִמְתַּח כְּשֶׁהַלְּבֵנָה קְרוֹבָה לַמְּנוֹרָה';
    const animate = (from, to) => {
      const t0 = Date.now();
      const step = () => {
        const f = Math.min(1, (Date.now() - t0) / 1000);
        const box = $('light-box');
        if (!box) return;
        box.innerHTML = lightScene(from + (to - from) * f);
        if (f < 1) requestAnimationFrame(step);
      };
      step();
    };
    const nearer = mode === 'near';
    const from = nearer ? 210 : 100;
    const to = nearer ? 100 : 210;
    const choices = [{ v: 'big', text: 'גָּדוֹל יוֹתֵר' }, { v: 'small', text: 'קָטָן יוֹתֵר' }, { v: 'same', text: 'אוֹתוֹ דָּבָר' }];
    choiceTask({
      t: nearer ? 'light-near' : 'light-far',
      prompt: nearer ? 'מְקָרְבִים אֶת הַלְּבֵנָה לַמְּנוֹרָה. הַצֵּל עַל הַקִּיר יִהְיֶה:' : 'מַרְחִיקִים אֶת הַלְּבֵנָה מֵהַמְּנוֹרָה. הַצֵּל עַל הַקִּיר יִהְיֶה:',
      visual: `<div id="light-box">${lightScene(from)}</div>`, choices, answer: nearer ? 'big' : 'small', hint,
      win: nearer ? 'נָכוֹן! קָרוֹב לַמְּנוֹרָה הַצֵּל גָּדוֹל יוֹתֵר ✨' : 'נָכוֹן! רָחוֹק מֵהַמְּנוֹרָה הַצֵּל קָטָן יוֹתֵר ✨',
      meta: {}, cls: 'wide', onSolve: () => animate(from, to),
    });
  }

  Object.assign(V.shapes, { count: countTask, name: nameTask, which: whichTask, build: buildTask });
  Object.assign(V.float, { predict: floatTask });
  Object.assign(V.clock, { read: () => clockTask('read'), pick: () => clockTask('pick') });
  Object.assign(V.graph, Object.fromEntries(['most', 'least', 'count', 'diff', 'sum', 'compare', 'exact'].map((m) => [m, () => graphTask(m)])));
  Object.assign(V.measure, { read: () => measureTask('read'), diff: () => measureTask('diff') });
  Object.assign(V.light, { near: () => lightTask('near'), far: () => lightTask('far') });

  /* ---------- list and navigation ---------- */
  const Orders = {
    renderList() {
      $('order-list').innerHTML = Object.keys(KINDS).map((k) => {
        const o = KINDS[k];
        const n = BL.state.done[k] || 0;
        return `<button class="order-card" data-kind="${k}" style="--c:${o.color}"><span class="oc-ico">${o.ico}</span><span class="oc-txt"><b>${o.title}</b><small>${o.desc}</small></span><span class="oc-n">${n ? `✅ ${n}` : ''}</span></button>`;
      }).join('');
    },

    start(kind) {
      run = { kind, idx: 0, results: [], plan: makePlan(kind) };
      $('order-title').textContent = `${KINDS[kind].ico} ${KINDS[kind].title}`;
      global.BLMain.show('order');
      renderTask();
    },

    back() {
      run = null;
      global.BLMain.show('orders');
    },

    init() {
      $('order-list').onclick = (e) => {
        const b = e.target.closest('[data-kind]');
        if (b) Orders.start(b.dataset.kind);
      };
      $('btn-order-back').onclick = () => {
        if (global.speechSynthesis) global.speechSynthesis.cancel();
        Orders.back();
      };
    },
  };

  // the extra task variants (orders-more.js) build on these
  Orders.kit = { V, choiceTask, clockSvg, rulerSvg, lightScene, ltr, digital, OBJECTS, ADJ, run: () => run, render: renderTask };

  global.Orders = Orders;
})(window);
