/* Brick Lab core: saved progress, rewards, read-aloud, toast/modal and a small on-device statistics log. */
(function (global) {
  'use strict';

  const KEY = 'brickLab.v1';
  const STATS_KEY = 'brickLab.stats.v1';
  const MAX_EVENTS = 2000;
  const $ = (id) => document.getElementById(id);

  const COLORS = [
    ['#e4572e', 'אָדֹם'], ['#ffd23f', 'צָהֹב'], ['#2f7de1', 'כָּחֹל'], ['#3fa564', 'יָרֹק'],
    ['#ff9a3d', 'כָּתֹם'], ['#8f5be8', 'סָגֹל'], ['#ff7ab0', 'וָרֹד'], ['#f3f3f3', 'לָבָן'],
  ];
  const PIECES = [[1, 1], [1, 2], [2, 2], [2, 4], [1, 4], [3, 2]]; // [width, height] in studs
  const PETS_EVERY = 3; // a new creature after this many finished orders
  const ORDER_STUDS = 5; // studs for every finished order
  const MAX_PETS = 6;

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const pick = (a) => a[rnd(0, a.length - 1)];
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = rnd(0, i);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function defaults() {
    return { v: 1, orders: 0, done: {}, sandbox: [] };
  }

  function load() {
    try {
      const s = JSON.parse(global.localStorage.getItem(KEY));
      if (s && s.v === 1) return Object.assign(defaults(), s);
    } catch (e) { /* start fresh */ }
    return defaults();
  }

  const unlocksFor = (n) => ({
    colors: Math.min(COLORS.length, 3 + n),
    pieces: Math.min(PIECES.length, 2 + Math.floor(n / 2)),
    pets: Math.min(MAX_PETS, 1 + Math.floor(n / PETS_EVERY)), // the first creature is there from the start so the factory has a worker
  });

  const BL = {
    state: load(),
    COLORS, PIECES, PETS_EVERY, MAX_PETS, esc, rnd, pick, shuffle, $,
    unlocks: () => unlocksFor(BL.state.orders),

    save() {
      try { global.localStorage.setItem(KEY, JSON.stringify(BL.state)); } catch (e) { BL.toast('לֹא הִצְלַחְנוּ לִשְׁמֹר'); }
    },

    /* Statistics: same idea as Dino Mutant (device only, capped). A parent view comes later. */
    log(type, fields) {
      try {
        let d;
        try { d = JSON.parse(global.localStorage.getItem(STATS_KEY)); } catch (e) { d = null; }
        if (!d || !Array.isArray(d.events)) d = { v: 1, events: [] };
        d.events.push(Object.assign({ ts: Date.now(), type }, fields));
        if (d.events.length > MAX_EVENTS) d.events.splice(0, d.events.length - MAX_EVENTS);
        global.localStorage.setItem(STATS_KEY, JSON.stringify(d));
      } catch (e) { /* statistics must never break the game */ }
    },

    speak(text) {
      if (!global.speechSynthesis) return;
      global.speechSynthesis.cancel();
      const u = new global.SpeechSynthesisUtterance(String(text).replace(/\s+/g, ' '));
      u.lang = 'he-IL';
      u.rate = 0.9;
      const v = global.speechSynthesis.getVoices().find((x) => /^he/i.test(x.lang));
      if (v) u.voice = v;
      global.speechSynthesis.speak(u);
    },

    toast(msg) {
      const t = $('toast');
      t.textContent = msg;
      t.hidden = false;
      clearTimeout(BL._toast);
      BL._toast = setTimeout(() => (t.hidden = true), 2600);
    },

    openModal(html, onClose) {
      $('modal-card').innerHTML = html;
      $('modal').hidden = false;
      BL._onClose = onClose || null;
    },

    closeModal() {
      $('modal').hidden = true;
      $('modal-card').innerHTML = '';
      const cb = BL._onClose;
      BL._onClose = null;
      if (cb) cb();
    },

    refreshHud() {
      $('hud-orders').textContent = BL.state.orders;
      if ($('hud-studs')) $('hud-studs').textContent = BL.getStuds();
    },

    /* One purse for all of Brick Lab: the factory's studs (🔩). Orders, apples, deliveries and finished projects add to it; the factory shop and the closet spend it. */
    factory() {
      const s = BL.state;
      if (!s.factory) s.factory = { studs: 0, bricks: 0, products: {}, stations: [{ t: 'press', w: -1, l: 0 }, { t: 'build', w: -1, l: 0 }], order: null, made: 0, delivered: 0 };
      return s.factory;
    },
    getStuds: () => BL.factory().studs,
    addStuds(n) { BL.factory().studs += n; BL.save(); BL.refreshHud(); },
    spendStuds(n) { BL.factory().studs = Math.max(0, BL.factory().studs - n); BL.save(); BL.refreshHud(); },

    /* A finished order of the given kind: counts it and tells her what it unlocked. */
    completeOrder(kind, onClose) {
      const before = BL.unlocks();
      BL.state.orders++;
      BL.state.done[kind] = (BL.state.done[kind] || 0) + 1;
      const after = BL.unlocks();
      BL.factory().studs += ORDER_STUDS;
      BL.save();
      BL.refreshHud();
      const lines = [`🔩 +${ORDER_STUDS} בְּרָגִים`];
      const carPart = global.Project ? global.Project.earn() : null;
      if (carPart && carPart.generic) lines.push('🧩 חֵלֶק חָדָשׁ מְחַכֶּה בַּמִּפְעָל. בַּחֲרִי מָה לִבְנוֹת!');
      else if (carPart) lines.push(`🔧 חֵלֶק חָדָשׁ לַפְּרוֹיֶקְט: ${carPart.i} ${carPart.n}`);
      else lines.push('🔩 עוֹד 10 בְּרָגִים לַמִּפְעָל (הַפְּרוֹיֶקְט כְּבָר מוּכָן לְהַרְכָּבָה)');
      BL.save();
      if (after.colors > before.colors) lines.push(`🎨 צֶבַע חָדָשׁ: ${COLORS[after.colors - 1][1]}`);
      if (global.Sandbox3D && global.Sandbox3D.active) {
        const n1 = global.Sandbox3D.partsUnlocked(BL.state.orders);
        const n0 = global.Sandbox3D.partsUnlocked(BL.state.orders - 1);
        if (n1 > n0) lines.push(`🧱 חֲלָקִים חֲדָשִׁים בָּאֲרַגֵּז: ${Array.from({ length: n1 - n0 }, (_, k) => global.Sandbox3D.partName(n0 + k)).join(', ')}`);
      } else if (after.pieces > before.pieces) lines.push(`🧱 לְבֵנָה חֲדָשָׁה בָּאֲרַגֵּז: ${PIECES[after.pieces - 1][0]}×${PIECES[after.pieces - 1][1]}`);
      let pet = '';
      if (after.pets > before.pets) {
        lines.push('🐾 יְצוּר לְבֵנִים חָדָשׁ!');
        pet = `<div class="pet-big">${global.Creatures.svg(after.pets - 1, 160)}</div>`;
      }
      const colors = BL.COLORS.map((c) => c[0]);
      const confetti = Array.from({ length: 26 }, (_, i) => `<i class="conf" style="left:${(i * 37) % 100}%;background:${colors[i % colors.length]};animation-delay:${(i % 9) * 0.12}s;transform:rotate(${i * 29}deg)"></i>`).join('');
      BL.openModal(`
        <div class="confetti" aria-hidden="true">${confetti}</div>
        <h2>🎉 הַהַזְמָנָה מוּכָנָה!</h2>
        ${pet}
        ${lines.length ? lines.map((l) => `<p class="reward">${l}</p>`).join('') : '<p class="reward">יוֹפִי! עוֹד הַזְמָנָה אַחַת וְיֵשׁ פְּרָס חָדָשׁ</p>'}
        <button class="btn big" data-close>מַמְשִׁיכִים</button>`, onClose);
    },
  };

  global.BL = BL;
})(window);
