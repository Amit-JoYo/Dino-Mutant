/* Factory: she puts her brick creatures to work. A press makes bricks, an assembler turns bricks into products,
   and customers pay studs for products. The work is maths: the answer she gives is what the machine makes.
   No timers: a machine works when she taps it and answers. */
(function (global) {
  'use strict';

  const BL = global.BL;
  const $ = BL.$;

  const PRODUCTS = [
    { id: 'house', e: '🏠', n: 'בַּיִת', cost: 6, price: 12, need: 0 },
    { id: 'car', e: '🚗', n: 'מְכוֹנִית', cost: 5, price: 10, need: 0 },
    { id: 'bridge', e: '🌉', n: 'גֶּשֶׁר', cost: 9, price: 20, need: 2 },
    { id: 'rocket', e: '🚀', n: 'רַקֶּטָה', cost: 12, price: 28, need: 5 },
    { id: 'castle', e: '🏰', n: 'טִירָה', cost: 15, price: 36, need: 9 },
  ];
  const MACHINE = { press: { e: '🧱', n: 'מַכְבֵּשׁ לְבֵנִים', act: 'מַכְבֵּשׁ' }, build: { e: '🛠️', n: 'מְרַכֵּב', act: 'מְרַכֵּב' } };
  const MAX_STATIONS = 4;
  const SHOP = [
    { id: 'press', t: 'press', name: 'מַכְבֵּשׁ נוֹסָף', price: 40 },
    { id: 'build', t: 'build', name: 'מְרַכֵּב נוֹסָף', price: 60 },
  ];
  const UP_PRICE = (l) => 30 + l * 25;
  const MAX_UP = 3;

  function F() {
    const s = BL.state;
    if (!s.factory) {
      s.factory = { studs: 0, bricks: 0, products: {}, stations: [{ t: 'press', w: -1, l: 0 }, { t: 'build', w: -1, l: 0 }], order: null, made: 0, delivered: 0 };
    }
    return s.factory;
  }

  const level = () => Math.min(2, Math.floor(F().made / 12)); // the questions grow with how much she has made
  const unlocked = () => PRODUCTS.filter((p) => F().delivered >= p.need);
  const prod = (id) => PRODUCTS.find((p) => p.id === id);
  const owned = () => BL.unlocks().pets;
  const roleOf = (w) => (global.Creatures.SPECS[w] ? global.Creatures.SPECS[w].role : '');

  function numChoices(ans) {
    const set = new Set([ans]);
    BL.shuffle([ans + 1, ans - 1, ans + 2, ans - 2, ans + 10, ans - 10, ans + 3]).forEach((x) => { if (x >= 0 && set.size < 4) set.add(x); });
    for (let k = ans + 4; set.size < 4; k++) set.add(k);
    return BL.shuffle([...set]);
  }

  function newOrder() {
    const p = BL.pick(unlocked());
    const n = BL.rnd(1, 2);
    F().order = { p: p.id, n, reward: p.price * n + 5 };
  }

  /* ---------- a question in a modal ---------- */
  function ask({ title, text, answer, hint, kind, meta }, onRight) {
    const t0 = Date.now();
    let wrong = 0;
    BL.openModal(`
      <h2>${title}</h2>
      <p class="fx-q">${text} <button class="btn small ghost" id="fx-say">🔊</button></p>
      <div class="choices">${numChoices(answer).map((c) => `<button class="choice" data-v="${c}">${c}</button>`).join('')}</div>
      <div class="fb" id="fx-fb" aria-live="polite"></div>
      <div class="row"><button class="btn ghost" data-close>סְגִירָה</button></div>`);
    $('fx-say').onclick = () => BL.speak(text);
    $('modal-card').querySelector('.choices').onclick = (e) => {
      const b = e.target.closest('.choice');
      if (!b || b.disabled) return;
      if (Number(b.dataset.v) === answer) {
        BL.log('task', Object.assign({ kind: 'factory', t: kind, ok: true, wrong, ms: Date.now() - t0 }, meta));
        BL.closeModal();
        onRight();
      } else {
        wrong++;
        b.disabled = true;
        b.classList.add('wrong');
        $('fx-fb').textContent = hint;
        $('fx-fb').className = 'fb bad';
        BL.log('miss', Object.assign({ kind: 'factory', t: kind, g: String(b.dataset.v), a: String(answer) }, meta));
      }
    };
  }

  /* ---------- machines ---------- */
  function pressWork(si) {
    const st = F().stations[si];
    const lv = level();
    let nums;
    if (lv === 0) nums = [BL.rnd(2, 9), BL.rnd(2, 9)];
    else if (lv === 1) nums = [BL.rnd(3, 12), BL.rnd(3, 12), BL.rnd(2, 9)];
    else nums = [BL.rnd(11, 29), BL.rnd(11, 29)];
    const sum = nums.reduce((a, b) => a + b, 0);
    const bonus = st.l * 2 + (roleOf(st.w) === 'press' ? 2 : 0);
    const ord = ['הָרִאשׁוֹן', 'הַשֵּׁנִי', 'הַשְּׁלִישִׁי'];
    const text = `הַמַּכְבֵּשׁ הוֹצִיא ${nums.map((n, i) => `${n} לְבֵנִים בַּסִּבּוּב ${ord[i]}`).join(', וְ')}. כַּמָּה לְבֵנִים הוּא הוֹצִיא בְּסַךְ הַכֹּל?`;
    ask({
      title: '🧱 הַמַּכְבֵּשׁ עוֹבֵד', text, answer: sum, kind: 'factory-press', meta: { lv },
      hint: `מְחַבְּרִים: ${nums.join(' + ')}`,
    }, () => {
      F().bricks += sum + bonus;
      F().made += 1;
      BL.save();
      BL.toast(`🧱 +${sum + bonus} לְבֵנִים${bonus ? ` (כּוֹלֵל בּוֹנוּס ${bonus})` : ''}`);
      render();
    });
  }

  function chooseProduct(si) {
    const st = F().stations[si];
    const disc = roleOf(st.w) === 'build' ? 1 : 0;
    BL.openModal(`
      <h2>🛠️ מָה מְרַכְּבִים?</h2>
      <p class="muted">יֵשׁ לָנוּ ${F().bricks} לְבֵנִים${disc ? ' · הָעוֹבֵד חוֹסֵךְ לְבֵנָה אַחַת' : ''}</p>
      <div class="fx-prods">${unlocked().map((p) => {
        const cost = Math.max(2, p.cost - disc - st.l);
        return `<button class="fx-prod" data-p="${p.id}" ${F().bricks >= cost ? '' : 'disabled'}><span>${p.e}</span><b>${p.n}</b><small>${cost} לְבֵנִים</small></button>`;
      }).join('')}</div>
      <div class="row"><button class="btn ghost" data-close>סְגִירָה</button></div>`);
    $('modal-card').querySelector('.fx-prods').onclick = (e) => {
      const b = e.target.closest('.fx-prod');
      if (!b || b.disabled) return;
      buildWork(si, prod(b.dataset.p), Math.max(2, prod(b.dataset.p).cost - disc - st.l));
    };
  }

  function buildWork(si, p, cost) {
    const have = F().bricks;
    ask({
      title: `${p.e} מְרַכְּבִים ${p.n}`,
      text: `יֵשׁ ${have} לְבֵנִים. ${p.n} צָרִיךְ ${cost} לְבֵנִים. כַּמָּה לְבֵנִים יִשָּׁאֲרוּ אַחֲרֵי שֶׁנִּבְנֶה?`,
      answer: have - cost, kind: 'factory-build', meta: { p: p.id },
      hint: `חוֹסְרִים: ${have} - ${cost}`,
    }, () => {
      F().bricks -= cost;
      F().products[p.id] = (F().products[p.id] || 0) + 1;
      F().made += 1;
      BL.save();
      BL.toast(`${p.e} ${p.n} מוּכָן!`);
      render();
    });
  }

  function work(si) {
    const st = F().stations[si];
    if (st.w < 0) return BL.toast('קֹדֶם מַצִּיבִים עוֹבֵד 🐾');
    if (st.t === 'press') pressWork(si);
    else chooseProduct(si);
  }

  /* ---------- workers ---------- */
  function pickWorker(si) {
    const F0 = F();
    const taken = (w) => F0.stations.findIndex((s, i) => s.w === w && i !== si);
    const list = Array.from({ length: owned() }, (_, w) => w);
    BL.openModal(`
      <h2>🐾 מִי יַעֲבֹד כָּאן?</h2>
      <div class="fx-workers">${list.map((w) => {
        const spec = global.Creatures.SPECS[w];
        const busy = taken(w) >= 0;
        return `<button class="fx-worker${F0.stations[si].w === w ? ' on' : ''}" data-w="${w}">${global.Creatures.svg(w, 78)}<b>${spec.name}</b><small>${global.Creatures.ROLE_NAMES[spec.role]}${busy ? ' · עוֹבֵד בְּמָקוֹם אַחֵר' : ''}</small></button>`;
      }).join('')}</div>
      ${F0.stations[si].w >= 0 ? '<div class="row"><button class="btn ghost" id="fx-off">🚪 לְשַׁחְרֵר אֶת הָעוֹבֵד</button></div>' : ''}
      <div class="row"><button class="btn ghost" data-close>סְגִירָה</button></div>`);
    $('modal-card').querySelector('.fx-workers').onclick = (e) => {
      const b = e.target.closest('.fx-worker');
      if (!b) return;
      const w = Number(b.dataset.w);
      const other = taken(w);
      if (other >= 0) F0.stations[other].w = -1; // moves from the other machine
      F0.stations[si].w = w;
      BL.save();
      BL.closeModal();
      render();
    };
    if ($('fx-off')) $('fx-off').onclick = () => { F0.stations[si].w = -1; BL.save(); BL.closeModal(); render(); };
  }

  /* ---------- customers and shop ---------- */
  function deliver() {
    const o = F().order;
    if (!o) return;
    const have = F().products[o.p] || 0;
    if (have < o.n) return BL.toast(`צָרִיךְ עוֹד ${o.n - have} ${prod(o.p).n}`);
    F().products[o.p] -= o.n;
    F().studs += o.reward;
    F().delivered += o.n;
    const before = unlocked().length;
    newOrder();
    BL.log('task', { kind: 'factory', t: 'factory-deliver', ok: true, wrong: 0 });
    BL.save();
    BL.toast(`🔩 +${o.reward} בְּרָגִים!${unlocked().length > before ? ` · מוּצָר חָדָשׁ: ${unlocked()[unlocked().length - 1].n}` : ''}`);
    render();
  }

  function shop() {
    const f = F();
    const items = [];
    f.stations.forEach((st, i) => {
      if (st.l < MAX_UP) items.push({ k: `up${i}`, label: `⬆️ שִׁדְרוּג ${MACHINE[st.t].n} ${i + 1} (רָמָה ${st.l + 1})`, price: UP_PRICE(st.l), act: () => { st.l++; } });
    });
    if (f.stations.length < MAX_STATIONS) SHOP.forEach((s) => items.push({ k: s.id, label: `➕ ${s.name}`, price: s.price + (f.stations.length - 2) * 20, act: () => f.stations.push({ t: s.t, w: -1, l: 0 }) }));
    BL.openModal(`
      <h2>🛒 חֲנוּת הַמִּפְעָל</h2>
      <p class="muted">יֵשׁ לָנוּ 🔩 ${f.studs} בְּרָגִים. שִׁדְרוּג מַכְבֵּשׁ נוֹתֵן עוֹד לְבֵנִים, שִׁדְרוּג מְרַכֵּב חוֹסֵךְ לְבֵנָה.</p>
      <div id="fx-shop">${items.map((it, i) => `<button class="btn ${f.studs >= it.price ? '' : 'ghost'} fx-buy" data-i="${i}" ${f.studs >= it.price ? '' : 'disabled'}>${it.label} · 🔩 ${it.price}</button>`).join('') || '<p class="muted">הַכֹּל נִקְנָה! 🏆</p>'}</div>
      <div class="row"><button class="btn ghost" data-close>סְגִירָה</button></div>`);
    $('fx-shop').onclick = (e) => {
      const b = e.target.closest('.fx-buy');
      if (!b || b.disabled) return;
      const it = items[Number(b.dataset.i)];
      f.studs -= it.price;
      it.act();
      BL.save();
      BL.closeModal();
      BL.toast('נִקְנָה! ✨');
      render();
    };
  }

  /* ---------- the screen ---------- */
  function sceneSvg() {
    return `<svg viewBox="0 0 320 110" class="fx-scene" aria-hidden="true">
      <rect width="320" height="110" fill="#cfe9ff"/>
      <rect y="84" width="320" height="26" fill="#6c6c78"/>
      <rect y="84" width="320" height="6" fill="#4b4b57"/>
      <g class="belt"><rect y="92" width="320" height="10" fill="#3a3a44"/>${Array.from({ length: 16 }, (_, i) => `<rect x="${i * 22}" y="94" width="10" height="6" fill="#ffd23f"/>`).join('')}</g>
      <g stroke="rgba(0,0,0,.3)" stroke-width="1.5">
        <rect x="16" y="40" width="96" height="44" rx="4" fill="#e4572e"/><rect x="124" y="28" width="110" height="56" rx="4" fill="#ffd23f"/><rect x="246" y="46" width="58" height="38" rx="4" fill="#2f7de1"/>
        <rect x="34" y="14" width="16" height="28" fill="#8a8a96"/><rect x="82" y="22" width="14" height="20" fill="#8a8a96"/>
      </g>
      <g class="smoke" fill="#fff" opacity=".8"><circle cx="42" cy="10" r="6"/><circle cx="50" cy="4" r="5"/><circle cx="89" cy="18" r="5"/></g>
      <g fill="#fff" opacity=".85"><rect x="28" y="52" width="14" height="12" rx="2"/><rect x="52" y="52" width="14" height="12" rx="2"/><rect x="136" y="40" width="14" height="12" rx="2"/><rect x="160" y="40" width="14" height="12" rx="2"/><rect x="184" y="40" width="14" height="12" rx="2"/></g>
    </svg>`;
  }

  function render() {
    const f = F();
    const o = f.order;
    const prodChips = unlocked().filter((p) => f.products[p.id]).map((p) => `<span class="chip">${p.e} ${f.products[p.id]}</span>`).join('');
    $('fx-box').innerHTML = `
      <div class="card car-bay" id="car-bay"></div>
      ${sceneSvg()}
      <div class="fx-top"><span class="chip">🔩 ${f.studs}</span><span class="chip">🧱 ${f.bricks}</span>${prodChips}</div>
      <div class="fx-stations">${f.stations.map((st, i) => {
        const m = MACHINE[st.t];
        const w = st.w >= 0 ? global.Creatures.SPECS[st.w] : null;
        return `<div class="fx-st" data-t="${st.t}">
          <div class="fx-mach"><span>${m.e}</span><small>${m.n}${st.l ? ` · ⭐${st.l}` : ''}</small></div>
          <button class="fx-slot${w ? ' on' : ''}" data-act="who" data-i="${i}">${w ? `<span class="fx-av">${global.Creatures.svg(st.w, 64)}</span><b>${w.name}</b>` : '<span class="fx-plus">＋</span><b>הַצָּבַת עוֹבֵד</b>'}</button>
          <button class="btn small ${w ? '' : 'ghost'}" data-act="work" data-i="${i}">${w ? '▶️ עֲבוֹדָה' : 'אֵין עוֹבֵד'}</button>
        </div>`;
      }).join('')}</div>
      <div class="card fx-order">
        <h3>📦 הַזְמָנַת לָקוֹחַ</h3>
        ${o ? `<p class="fx-need"><span>${prod(o.p).e}</span> ${o.n} × ${prod(o.p).n} <small>(יֵשׁ לָנוּ ${f.products[o.p] || 0})</small></p><p class="muted">שָׂכָר: 🔩 ${o.reward}</p>
        <button class="btn big" data-act="deliver" ${(f.products[o.p] || 0) >= o.n ? '' : 'disabled'}>🚚 מוֹסְרִים לַלָּקוֹחַ</button>` : ''}
      </div>
      <div class="row"><button class="btn alt" data-act="shop">🛒 חֲנוּת</button></div>
      <p class="muted">מַכְבֵּשׁ עוֹשֶׂה לְבֵנִים, מְרַכֵּב עוֹשֶׂה מוּצָרִים, וְלָקוֹחוֹת מְשַׁלְּמִים בִּבְרָגִים. כָּל עֲבוֹדָה הִיא שְׁאֵלָה קְטַנָּה.</p>`;
    global.Project.render();
  }

  function init() {
    $('fx-box').addEventListener('click', (e) => {
      const b = e.target.closest('[data-act]');
      if (!b || b.disabled) return;
      const i = Number(b.dataset.i);
      if (b.dataset.act === 'who') pickWorker(i);
      else if (b.dataset.act === 'work') work(i);
      else if (b.dataset.act === 'deliver') deliver();
      else if (b.dataset.act === 'shop') shop();
    });
  }

  global.Factory = {
    init,
    enter() {
      if (!F().order) { newOrder(); BL.save(); }
      render();
    },
    _test: { F, PRODUCTS },
  };
})(window);
