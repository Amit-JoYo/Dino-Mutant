/* Main controller: state, tabs, lab, sanctuary, parent menu, shared helpers. */
(function (global) {
  'use strict';

  const KEY = 'dinoMutant.v1';
  const $ = (id) => document.getElementById(id);
  const esc = (s) => global.Puzzles.escapeHtml(s);
  const R = () => global.Renderer;

  const LEGEND_ORDER = ['trex', 'brachio', 'trike', 'ptero', 'stego', 'anky', 'raptor', 'para', 'spino', 'plesio', 'compy', 'igua', 'diplo', 'dilo', 'pachy', 'ovi'];
  const MUTATE_COST = 10;

  /* Stories whose legendary was lost when they were finished on an old cached copy of the app that did not know the species yet. */
  const LEGEND_REPAIR = { 'story-cricket-ant': 'ovi' };

  function repairLegends(s) {
    for (const [id, species] of Object.entries(LEGEND_REPAIR)) {
      if (!s.progress[id] || !s.progress[id].done || s.progress[id].legendRepaired) continue;
      s.progress[id].legendRepaired = true;
      if (!s.dinos.some((d) => d.legendary && d.species === species)) {
        s.dinos.push({ uid: s.nextUid++, species, legendary: true, tint: 0, horns: 0, eggs: 0 });
      }
    }
  }

  function defaults() {
    return {
      dna: 0,
      dinos: [{ uid: 1, species: 'trex', legendary: false, tint: 0, horns: 0, eggs: 0 }],
      active: 1,
      nextUid: 2,
      stories: [],
      seeded: false,
      progress: {},
      words: [],
      updates: 0,
      streak: 0,
      solved: 0,
      trips: 0,
      wardrobe: [],
      builds: 0, // Dino Workshop builds earned from builder stories and not used yet
      writing: {}, // Hebrew writing: style (print|hand) -> letter -> { n: successful tracings }
      cloud: { on: false, code: '', className: '', name: '', locked: false, showcase: [], seen: 0, lastGiftDay: '' },
      town: null,
      skill: {}, // adaptive difficulty per puzzle kind: { lv: 0..2, up, dn }
      unlock: { h2: false }, // parent switch: multiplication, division and numbers to 1,000
      mission: null, // today's mission: { day, kinds, done, paid }
    };
  }

  function load() {
    let saved = null;
    try {
      saved = JSON.parse(localStorage.getItem(KEY));
    } catch (e) {
      saved = null;
    }
    const s = Object.assign(defaults(), saved || {});
    if (!Array.isArray(s.dinos) || !s.dinos.length) s.dinos = defaults().dinos;
    if (!s.dinos.some((d) => d.uid === s.active)) s.active = s.dinos[0].uid;
    s.dinos = s.dinos.filter((d) => global.Renderer.SPECIES[d.species]);
    s.dinos.forEach((d) => {
      if (d.species === 'custom') {
        d.parts = global.Renderer.cleanParts(d.parts);
        d.colors = global.Renderer.cleanColors(d.colors);
      }
    });
    s.builds = Math.max(0, Math.floor(Number(s.builds)) || 0);
    global.Nursery.migrate(s);
    s.wardrobe = Array.from(new Set((Array.isArray(s.wardrobe) ? s.wardrobe : []).concat(global.Wardrobe.STARTERS)));
    s.cloud = Object.assign(defaults().cloud, s.cloud || {});
    s.unlock = Object.assign({ h2: false }, s.unlock || {});
    if (!s.skill || typeof s.skill !== 'object') s.skill = {};
    if (!Array.isArray(s.cloud.showcase)) s.cloud.showcase = [];
    global.Town.migrate(s);
    repairLegends(s);
    s.seeded = true; // sample stories now come from stories.json, not local storage
    return s;
  }

  // stories.json entries may use "paragraphs": [...] instead of a single "text" with line breaks,
  // or "levels": [[...], [...], ...] (easiest first) with one paragraph list per reading level.
  function storyLevels(s) {
    if (Array.isArray(s.levels)) {
      const lv = s.levels
        .map((l) => (Array.isArray(l) ? l.join('\n') : String(l || '')))
        .filter((t) => t.trim());
      if (lv.length) return lv;
    }
    if (Array.isArray(s.paragraphs) && s.paragraphs.length) return [s.paragraphs.join('\n')];
    return s.text ? [String(s.text)] : [];
  }

  function normalizeStories(list) {
    if (!Array.isArray(list)) return [];
    return list
      .filter((s) => s && s.id && s.title && storyLevels(s).length)
      .map((s) => ({
        id: String(s.id),
        title: String(s.title),
        levels: storyLevels(s),
        text: storyLevels(s).slice(-1)[0],
        legend: LEGEND_ORDER.includes(s.legend) ? s.legend : '',
        builder: s.builder === true,
        questions: (Array.isArray(s.questions) ? s.questions : []).filter((x) => x && x.q && Array.isArray(x.o) && x.o.length >= 2),
        shared: true,
      }));
  }

  const App = {
    state: null,
    shared: [],

    /* Stories from the repo's stories.json first, then the ones a parent pasted on this device. */
    allStories() {
      const sharedIds = new Set(App.shared.map((s) => s.id));
      return App.shared.concat(App.state.stories.filter((s) => !sharedIds.has(s.id)));
    },

    async loadShared() {
      try {
        const res = await fetch('stories.json', { cache: 'no-cache' });
        if (!res.ok) throw new Error(res.status);
        App.shared = normalizeStories(await res.json());
      } catch (e) {
        App.shared = normalizeStories(global.Reading.DEFAULT_STORIES);
      }
    },

    save() {
      try {
        localStorage.setItem(KEY, JSON.stringify(App.state));
      } catch (e) {
        App.toast('לֹא הִצְלַחְנוּ לִשְׁמֹר');
      }
    },

    getWords() {
      return App.state.words;
    },

    activeDino() {
      return App.state.dinos.find((d) => d.uid === App.state.active) || App.state.dinos[0];
    },

    setActive(uid) {
      App.state.active = uid;
      App.save();
    },

    dinoHtml(d, extra) {
      return R().dino(d.species, Object.assign({ tint: d.tint, legendary: d.legendary, horns: d.horns, eggs: global.Nursery.eggCount(d), outfit: d.outfit, evolved: d.evolved, baby: d.baby, parts: d.parts, colors: d.colors }, extra));
    },

    /* Mutation: the main colour moves to the next one, and so does every part the kid coloured on her own. */
    nextTint(d) {
      const n = R().TINTS.length;
      d.prevTint = d.tint;
      d.tint = (d.tint + 1) % n;
      if (d.colors) Object.keys(d.colors).forEach((k) => { d.colors[k] = (d.colors[k] + 1) % n; });
    },

    dinoName(d) {
      if (d.name) return d.name;
      const sp = R().SPECIES[d.species];
      const base = d.legendary ? sp.legendName : sp.short;
      return d.evolved ? `מֵגָה ${base}` : base;
    },

    addDna(n) {
      App.state.dna += n;
      App.save();
      App.refreshHud();
    },

    refreshHud() {
      const el = $('dna-count');
      el.textContent = App.state.dna;
      el.parentElement.classList.remove('pop');
      void el.parentElement.offsetWidth;
      el.parentElement.classList.add('pop');
    },

    speak(text) {
      const synth = global.speechSynthesis;
      if (!synth) return App.toast('הַמַּכְשִׁיר לֹא תּוֹמֵךְ בְּהַקְרָאָה');
      synth.cancel();
      const u = new SpeechSynthesisUtterance(String(text).replace(/<[^>]*>/g, ''));
      u.lang = 'he-IL';
      u.rate = 0.8;
      const voices = synth.getVoices();
      const v = voices.find((x) => /^he/i.test(x.lang) || /^iw/i.test(x.lang));
      if (v) u.voice = v;
      else if (voices.length) App.toast('אֵין קוֹל עִבְרִי בַּמַּכְשִׁיר. אֶפְשָׁר לְהַתְקִין בְּהַגְדָּרוֹת הַדִּבּוּר');
      synth.speak(u);
    },

    toast(msg) {
      const t = $('toast');
      t.textContent = msg;
      t.hidden = false;
      clearTimeout(App._toastTimer);
      App._toastTimer = setTimeout(() => (t.hidden = true), Math.min(9000, Math.max(2800, String(msg).length * 90)));
    },

    /* ---- modal + celebration ---- */
    openModal(html, onClose) {
      $('modal-card').innerHTML = html;
      $('modal').hidden = false;
      App._modalClose = onClose || null;
    },

    closeModal() {
      $('modal').hidden = true;
      $('modal-card').innerHTML = '';
      const cb = App._modalClose;
      App._modalClose = null;
      if (cb) cb();
    },

    celebrate({ title, lines, dinoHtml, onClose }) {
      const confetti = Array.from({ length: 28 }, (_, i) => {
        const e = ['🎉', '⭐', '✨', '🧬', '🥚'][i % 5];
        return `<i style="left:${Math.random() * 100}%;animation-delay:${(Math.random() * 1.2).toFixed(2)}s">${e}</i>`;
      }).join('');
      App.openModal(
        `<div class="confetti" aria-hidden="true">${confetti}</div>
         <h2>${title}</h2>
         <div class="celebrate-dino">${dinoHtml || ''}</div>
         ${(lines || []).map((l) => `<p class="reward-line">${l}</p>`).join('')}
         <button class="btn big" data-close>יוֹפִי! ➔</button>`,
        onClose
      );
    },

    /* ---- mutations ---- */
    applyReadingUpdate() {
      const st = App.state;
      let d = App.activeDino();
      if (d.legendary) d = st.dinos.find((x) => !x.legendary) || d;
      let kind = ['horn', 'tint', 'egg'][st.updates % 3];
      st.updates++;
      if (kind === 'horn' && d.horns >= 3) kind = 'tint';
      if (kind === 'egg' && !global.Nursery.hasRoom(d)) kind = 'tint';
      let text;
      if (kind === 'horn') {
        d.horns++;
        text = 'צָמְחָה לַדִּינוֹ קֶרֶן קְטַנָּה! 🦄';
      } else if (kind === 'egg') {
        global.Nursery.addEgg(d);
        text = 'בֵּיצָה קְטַנָּה הִתְגַּלְּתָה לְיַד הַדִּינוֹ! הִיא תִּבְקַע בְּעוֹד שָׁעָה 🥚';
      } else {
        App.nextTint(d);
        text = 'צֶבַע הַדִּינוֹ הִשְׁתַּנָּה! 🎨';
      }
      App.save();
      return { text, dino: d };
    },

    /* Finishing a builder story earns one build in the Dino Workshop instead of a legendary dino. */
    grantBuild() {
      App.state.builds = (App.state.builds || 0) + 1;
      App.save();
    },

    /* Finishing a story unlocks that story's own legendary dino. If she already has it (or the story has none), she gets the next one she is missing. */
    unlockLegendary(preferred) {
      const st = App.state;
      const owned = new Set(st.dinos.filter((d) => d.legendary).map((d) => d.species));
      const species = preferred && LEGEND_ORDER.includes(preferred) && !owned.has(preferred) ? preferred : LEGEND_ORDER.find((s) => !owned.has(s));
      if (!species) {
        App.addDna(50);
        return { dino: null, bonusDna: 50 };
      }
      const dino = { uid: st.nextUid++, species, legendary: true, tint: 0, horns: 0, eggs: 0 };
      st.dinos.push(dino);
      App.save();
      return { dino, bonusDna: 0 };
    },

    /* ---- tabs ---- */
    showTab(name) {
      global.Stats.setTab(name);
      if (global.speechSynthesis) global.speechSynthesis.cancel();
      document.querySelectorAll('.screen').forEach((s) => (s.hidden = s.id !== `screen-${name}`));
      document.querySelectorAll('.tabbar button').forEach((b) => b.classList.toggle('on', b.dataset.tab === name));
      if (name !== 'trail') global.Expedition.stop();
      if (name !== 'read') global.Reading.stopListening();
      if (name !== 'world') global.World.leave();
      if (name === 'lab') { App.renderLabDino(); global.Mission.render(); }
      if (name === 'world') global.World.enter();
      if (name === 'zoo') App.renderZoo();
      if (name === 'trail') global.Expedition.renderIntro();
      if (name === 'read') global.Reading.renderLibrary();
      if (name === 'write') global.Writing.renderPick();
    },

    /* ---- lab ---- */
    renderLabDino() {
      const d = App.activeDino();
      // The eggs are shown in the nursery strip below, so the dino itself is drawn without them here.
      $('lab-dino').innerHTML = App.dinoHtml(d, { eggs: 0 });
      $('lab-name').textContent = App.dinoName(d);
      global.Nursery.render($('lab-nursery'), d);
      const b = $('btn-mutate');
      b.disabled = d.legendary;
      b.textContent = d.legendary ? '✨ אַגָּדִי' : `🧬 מוּטַצְיָה (${MUTATE_COST} דנ״א)`;
    },

    renderKindChips() {
      const kinds = global.Puzzles.visibleKinds();
      if (!kinds.some((k) => k.id === App._labKind) && App._labKind !== 'mix') App._labKind = 'mix';
      const GROUPS = [
        ['🔢 חֶשְׁבּוֹן', ['bridge', 'add100', 'sub100', 'missing', 'story', 'story2']],
        ['📏 מִסְפָּרִים', ['tens', 'compare', 'evenodd', 'numberline', 'skip']],
        ['📖 עִבְרִית', ['words', 'grammar', 'homophone', 'unvocal', 'order']],
        ['🔓 מַחֲצִית שְׁנִיָּה', ['mul', 'hund']],
      ];
      const chip = (k) => `<button class="chip${k.id === App._labKind ? ' on' : ''}" data-kind="${k.id}">${k.label}</button>`;
      const byId = (id) => kinds.find((k) => k.id === id);
      const shown = new Set(['mix']);
      let html = `<div class="chip-group">${chip(byId('mix'))}</div>`;
      GROUPS.forEach(([title, ids]) => {
        const items = ids.map(byId).filter(Boolean);
        items.forEach((k) => shown.add(k.id));
        if (items.length) html += `<div class="chip-group"><small>${title}</small>${items.map(chip).join('')}</div>`;
      });
      const rest = kinds.filter((k) => !shown.has(k.id));
      if (rest.length) html += `<div class="chip-group">${rest.map(chip).join('')}</div>`;
      $('kind-chips').innerHTML = html;
    },

    mountLabPuzzle() {
      if (App._lab) App._lab.destroy();
      $('btn-next-puzzle').hidden = true;
      App._lab = global.Puzzles.mount($('lab-puzzle'), {
        kind: App._labKind,
        onSolved: (p, wrong) => {
          const st = App.state;
          st.solved++;
          let gain = wrong === 0 ? 5 : 3;
          st.streak = wrong === 0 ? st.streak + 1 : 0;
          if (st.streak > 0 && st.streak % 5 === 0) {
            gain += 5;
            App.toast('🔥 חָמֵשׁ נְכוֹנוֹת בְּרֶצֶף! בּוֹנוּס +5');
          }
          App.addDna(gain);
          $('lab-dino').classList.add('jump');
          setTimeout(() => $('lab-dino').classList.remove('jump'), 900);
          $('btn-next-puzzle').hidden = false;
        },
        onWrong: () => {
          App.state.streak = 0;
        },
      });
    },

    mutate() {
      const d = App.activeDino();
      if (d.legendary) return;
      if (App.state.dna < MUTATE_COST) return App.toast(`צָרִיךְ עוֹד ${MUTATE_COST - App.state.dna} דנ״א. פִּתְרִי חִידוֹת! 🧩`);
      App.state.dna -= MUTATE_COST;
      App.nextTint(d);
      App.save();
      App.refreshHud();
      App.renderLabDino();
      $('lab-dino').classList.add('jump');
      setTimeout(() => $('lab-dino').classList.remove('jump'), 900);
    },

    /* ---- sanctuary ---- */
    renderZoo() {
      const st = App.state;
      $('zoo-grid').innerHTML = st.dinos
        .map(
          (d) => `<div class="zoo-card${d.uid === st.active ? ' on' : ''}${d.legendary ? ' legend' : ''}">
            <div class="mini">${App.dinoHtml(d)}</div>
            <b>${App.dinoName(d)}</b>
            ${d.legendary ? '<small>🌟 אַגָּדִי</small>' : `<small>${R().traitsOf(d).map((t) => `${R().TRAITS[t].icon} ${R().TRAITS[t].name}`).join(' · ')}</small>`}
            ${d.gift ? `<small>🎁 מַתָּנָה${d.giftFrom ? ` מֵ${esc(d.giftFrom)}` : ''}</small>` : ''}
            <button class="btn small" data-active="${d.uid}" ${d.uid === st.active ? 'disabled' : ''}>${d.uid === st.active ? '✔ בַּחוּר' : 'בַּחֲרִי'}</button>
          </div>`
        )
        .join('');

      const ownedReg = new Set(st.dinos.filter((d) => !d.legendary).map((d) => d.species));
      $('zoo-shop').innerHTML = Object.keys(R().SPECIES)
        .filter((s) => !ownedReg.has(s) && !R().SPECIES[s].custom)
        .map((s) => {
          const sp = R().SPECIES[s];
          return `<button class="shop-item" data-buy="${s}"><span class="mini">${R().dino(s, { tint: 1 })}</span><b>${sp.short}</b><small>🧬 ${sp.cost} דנ״א</small></button>`;
        })
        .join('') || '<p class="muted">אָסַפְתְּ אֶת כׇּל הַדִּינוֹזָאוּרִים! 🎉</p>';

      global.Builder.renderCard($('zoo-workshop'));

      const ownedLeg = new Set(st.dinos.filter((d) => d.legendary).map((d) => d.species));
      $('zoo-legends').innerHTML = LEGEND_ORDER.map((s) =>
        ownedLeg.has(s)
          ? `<div class="legend-slot got"><span class="mini">${R().dino(s, { legendary: true })}</span><small>${R().SPECIES[s].legendName}</small></div>`
          : `<div class="legend-slot"><span class="mini">${R().silhouette(s)}</span><small>🔒 קוֹרְאִים סִפּוּר שָׁלֵם</small></div>`
      ).join('');
    },

    buy(species) {
      const st = App.state;
      const sp = R().SPECIES[species];
      if (st.dna < sp.cost) return App.toast(`צָרִיךְ עוֹד ${sp.cost - st.dna} דנ״א`);
      st.dna -= sp.cost;
      const d = { uid: st.nextUid++, species, legendary: false, tint: 0, horns: 0, eggs: 0 };
      st.dinos.push(d);
      st.active = d.uid;
      App.save();
      App.refreshHud();
      App.renderZoo();
      App.celebrate({ title: 'דִּינוֹזָאוּר חָדָשׁ בַּגַּן! 🥚➔🦖', lines: [sp.name], dinoHtml: App.dinoHtml(d) });
    },

    /* ---- parent menu ---- */
    openParent() {
      const a = 6 + Math.floor(Math.random() * 4);
      const b = 6 + Math.floor(Math.random() * 4);
      App.openModal(`
        <h2>🔒 מַצַּב הוֹרִים</h2>
        <p>כְּדֵי לִכְנֹס, פִּתְרוּ: <b dir="ltr">${a} × ${b} = ?</b></p>
        <input id="gate-input" class="input" inputmode="numeric" autocomplete="off" dir="ltr">
        <div class="row"><button class="btn" id="gate-ok">כְּנִיסָה</button><button class="btn ghost" data-close>סְגִירָה</button></div>`);
      const tryEnter = () => {
        if (Number($('gate-input').value) === a * b) App.renderParent();
        else {
          $('gate-input').value = '';
          App.toast('תְּשׁוּבָה לֹא נְכוֹנָה');
        }
      };
      $('gate-ok').onclick = tryEnter;
      $('gate-input').onkeydown = (e) => {
        if (e.key === 'Enter') tryEnter();
      };
      $('gate-input').focus();
    },

    renderParent() {
      const st = App.state;
      const editing = App._editId ? st.stories.find((s) => s.id === App._editId) : null;
      if (!editing) App._editId = null;
      App.openModal(`
        <h2>⚙️ מַצַּב הוֹרִים</h2>
        <h3>${editing ? '✏️ עֲרִיכַת סִפּוּר' : '➕ טֶקְסְט חָדָשׁ מֵהַכִּתָּה'}</h3>
        <p class="muted">הַדְבִּיקוּ טֶקְסְט עִם נִקּוּד. כָּל שׁוּרָה הִיא פִּסְקָה.</p>
        <input id="p-title" class="input" placeholder="כּוֹתֶרֶת הַסִּפּוּר" maxlength="60">
        <textarea id="p-text" class="input" rows="6" placeholder="הַדְבִּיקוּ כָּאן אֶת הַטֶּקְסְט..."></textarea>
        <label class="p-check"><input type="checkbox" id="p-builder"> 🛠️ פְּרָס: בּוֹנִים דִּינוֹ בְּעַצְמָנוּ (בִּמְקוֹם דִּינוֹזָאוּר אַגָּדִי)</label>
        <div class="row"><button class="btn" id="p-add">${editing ? 'שְׁמִירַת שִׁנּוּיִים' : 'שְׁמִירַת הַסִּפּוּר'}</button>${editing ? '<button class="btn ghost" id="p-cancel">בִּטּוּל</button>' : ''}</div>
        <h3>📚 הַסִּפּוּרִים</h3>
        <div id="p-stories">${App.shared.map((s) => `<div class="p-row"><span>📌 ${esc(s.title)}</span><small class="muted">מִן הַמַּאְגָּר</small></div>`).join('')}${st.stories.filter((s) => !App.shared.some((x) => x.id === s.id)).map((s) => `<div class="p-row"><span>${esc(s.title)}</span><span class="p-btns"><button class="btn small alt" data-edit="${esc(s.id)}">עֲרִיכָה</button><button class="btn small danger" data-del="${esc(s.id)}">מְחִיקָה</button></span></div>`).join('') || (App.shared.length ? '' : '<p class="muted">אֵין סִפּוּרִים</p>')}</div>
        <h3>🔤 מִילִּים לְתִרְגּוּל</h3>
        <p class="muted">מִלָּה אַחַת בְּכָל שׁוּרָה, אוֹ מוּפְרָדוֹת בְּפְסִיקִים (לְפָחוֹת 3).</p>
        <textarea id="p-words" class="input" rows="3">${esc(st.words.join('\n'))}</textarea>
        <button class="btn" id="p-words-save">שְׁמִירַת מִלִּים</button>
        <h3>🏫 שִׁתּוּף בַּכִּתָּה</h3>
        <div id="p-cloud"></div>
        <h3>🔓 חוֹמֶר לַמַּחֲצִית הַשְּׁנִיָּה</h3>
        <label class="p-check"><input type="checkbox" id="p-h2"> כֶּפֶל, חִלּוּק וּמִסְפָּרִים עַד 1,000 (מוֹפִיעִים בַּמַּעְבָּדָה)</label>
        <h3>📊 סְטָטִיסְטִיקָה</h3>
        <p class="muted">מָה הִיא תִּרְגְּלָה, אֵיפֹה טָעֲתָה וְכַמָּה זְמַן לָקַח לָהּ לִקְרֹא. נִשְׁמָר רַק בַּמַּכְשִׁיר הַזֶּה.</p>
        <button class="btn small alt" id="p-stats">📊 הַצָּגַת סְטָטִיסְטִיקָה</button>
        <h3>🧹 אִתְחוּל</h3>
        <button class="btn small danger" id="p-reset">מְחִיקַת כׇּל הַהִתְקַדְּמוּת</button>
        <p class="muted" id="p-ver"></p>
        <div class="row"><button class="btn ghost" data-close>סְגִירָה</button></div>`);

      if (editing) {
        $('p-title').value = editing.title;
        $('p-text').value = editing.text;
        $('p-builder').checked = editing.builder === true;
      }
      global.Cloud.mountParent($('p-cloud'));
      if (global.caches) {
        global.caches.keys().then((keys) => {
          const v = keys.find((k) => k.startsWith('dino-app-'));
          if (v && $('p-ver')) $('p-ver').textContent = `גִּרְסָה: ${v.replace('dino-app-', '')}`;
        }).catch(() => {});
      }
      $('p-add').onclick = () => {
        const title = $('p-title').value.trim() || 'סִפּוּר חָדָשׁ';
        const text = $('p-text').value.trim();
        const count = global.Reading.parse(text).length;
        if (!count) return App.toast('הַטֶּקְסְט רֵיק');
        if (editing) {
          editing.title = title;
          editing.text = text;
          editing.builder = $('p-builder').checked;
          // keep progress, but never beyond the new length
          const pr = st.progress[editing.id];
          if (pr) {
            pr.rewarded = Math.min(pr.rewarded, count);
            if (pr.par >= count) pr.par = 0;
          }
          App._editId = null;
        } else {
          st.stories.push({ id: 'u' + Date.now(), title, text, builder: $('p-builder').checked });
        }
        App.save();
        App.toast('נִשְׁמַר! ✔');
        App.renderParent();
      };
      if ($('p-cancel')) {
        $('p-cancel').onclick = () => {
          App._editId = null;
          App.renderParent();
        };
      }
      $('p-stories').onclick = (e) => {
        const ed = e.target.closest('[data-edit]');
        if (ed) {
          App._editId = ed.dataset.edit;
          App.renderParent();
          const m = $('modal-card');
          if (m) m.scrollTop = 0;
          return;
        }
        const b = e.target.closest('[data-del]');
        if (!b || !global.confirm('לִמְחֹק אֶת הַסִּפּוּר?')) return;
        if (App._editId === b.dataset.del) App._editId = null;
        st.stories = st.stories.filter((s) => s.id !== b.dataset.del);
        delete st.progress[b.dataset.del];
        App.save();
        App.renderParent();
      };
      $('p-words-save').onclick = () => {
        st.words = $('p-words').value.split(/[\n,]+/).map((w) => w.trim()).filter(Boolean);
        App.save();
        App.toast(st.words.length >= 3 ? 'הַמִּלִּים נִשְׁמְרוּ ✔' : 'נִשְׁמַר. צָרִיךְ לְפָחוֹת 3 מִלִּים כְּדֵי שֶׁיֻשְׁתַּמְּשׁוּ בָּהֶן');
      };
      $('p-stats').onclick = () => App.renderStats(7);
      $('p-h2').checked = !!st.unlock.h2;
      $('p-h2').onchange = () => {
        st.unlock.h2 = $('p-h2').checked;
        App.save();
        App.renderKindChips();
        App.toast(st.unlock.h2 ? 'הַחוֹמֶר הוּפְעַל בַּמַּעְבָּדָה' : 'הַחוֹמֶר כּוּבָּה');
      };
      $('p-reset').onclick = async () => {
        if (!global.confirm('לִמְחֹק אֶת כׇּל הַהִתְקַדְּמוּת, הַדִּינוֹזָאוּרִים וְהַסְּטָטִיסְטִיקָה?')) return;
        try {
          await global.Cloud.deleteAll();
        } catch (e) { /* offline: the owner can remove the stale member */ }
        global.Stats.clear();
        localStorage.removeItem(KEY);
        global.location.reload();
      };
    },

    /* Parent-only statistics screen (reached from the parent menu, behind the multiplication gate). */
    renderStats(days) {
      days = days === 30 ? 30 : 7;
      App.openModal(`
        <h2>📊 סטטיסטיקה</h2>
        <div class="st-range">
          <button class="chip${days === 7 ? ' on' : ''}" data-days="7">7 ימים</button>
          <button class="chip${days === 30 ? ' on' : ''}" data-days="30">30 ימים</button>
        </div>
        ${global.Stats.html(days)}
        <div class="row"><button class="btn small alt" id="st-copy">📋 העתקה כטקסט</button><button class="btn small danger" id="st-clear">🗑️ ניקוי סטטיסטיקה</button></div>
        <div class="row"><button class="btn" id="st-back">חזרה</button><button class="btn ghost" data-close>סגירה</button></div>`);
      document.querySelectorAll('.st-range [data-days]').forEach((b) => {
        b.onclick = () => App.renderStats(Number(b.dataset.days));
      });
      $('st-back').onclick = () => App.renderParent();
      $('st-copy').onclick = async () => {
        try {
          await navigator.clipboard.writeText(global.Stats.text(days));
          App.toast('הועתק ✔');
        } catch (e) {
          App.toast('אי אפשר להעתיק בדפדפן הזה');
        }
      };
      $('st-clear').onclick = () => {
        if (!global.confirm('לנקות את כל הסטטיסטיקה? ההתקדמות במשחק לא תימחק.')) return;
        global.Stats.clear();
        App.renderStats(days);
      };
    },

    init() {
      App.state = load();
      App.save();

      document.querySelectorAll('.tabbar button').forEach((b) => b.addEventListener('click', () => App.showTab(b.dataset.tab)));
      $('btn-parent').addEventListener('click', App.openParent);
      $('modal').addEventListener('click', (e) => {
        if (e.target.closest('[data-close]') || e.target.id === 'modal') App.closeModal();
      });
      $('lab-dino').addEventListener('click', () => {
        $('lab-dino').classList.add('jump');
        setTimeout(() => $('lab-dino').classList.remove('jump'), 900);
      });
      $('btn-mutate').addEventListener('click', App.mutate);
      $('btn-dress').addEventListener('click', () => global.World.openWardrobe(App.activeDino().uid, null, App.renderLabDino));
      $('btn-next-puzzle').addEventListener('click', App.mountLabPuzzle);
      $('zoo-grid').addEventListener('click', (e) => {
        const b = e.target.closest('[data-active]');
        if (b) {
          App.setActive(Number(b.dataset.active));
          App.renderZoo();
        }
      });
      $('zoo-shop').addEventListener('click', (e) => {
        const b = e.target.closest('[data-buy]');
        if (b) App.buy(b.dataset.buy);
      });

      App._labKind = 'mix';
      App.renderKindChips();
      $('kind-chips').addEventListener('click', (e) => {
        const b = e.target.closest('.chip');
        if (!b) return;
        App._labKind = b.dataset.kind;
        document.querySelectorAll('#kind-chips .chip').forEach((c) => c.classList.toggle('on', c === b));
        App.mountLabPuzzle();
      });

      global.Reading.init();
      global.Writing.init();
      global.Spelling.init();
      global.Expedition.init();
      global.World.init();
      global.Share.init();
      global.Nursery.init();
      global.Cloud.autoSync();
      global.Stats.start();
      global.Mission.init();
      App.refreshHud();
      App.mountLabPuzzle();
      App.showTab('lab');
      App.loadShared().then(() => {
        if ($('read-reader').hidden) global.Reading.renderLibrary();
      });

      if (global.speechSynthesis) global.speechSynthesis.getVoices();
      if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      }
    },
  };

  global.App = App;
  document.addEventListener('DOMContentLoaded', App.init);
})(window);
