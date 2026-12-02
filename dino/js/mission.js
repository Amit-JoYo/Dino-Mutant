/* Daily mission: three puzzles a day, picked from the kinds she needs most practice on (from the statistics),
   topped up with random ones. A small DNA bonus once a day, no timer and no streak. */
(function (global) {
  'use strict';

  const BONUS = 15;
  const COUNT = 3;
  const $ = (id) => document.getElementById(id);

  const dayKey = () => {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  };

  function pickKinds() {
    const P = global.Puzzles;
    const ok = (k) => k !== 'words' && k !== 'mix' && P.visibleKinds().some((x) => x.id === k);
    const weak = global.Stats.weakKinds(14).filter(ok).slice(0, 2);
    const rest = P.util.shuffle(P.visibleKinds().map((k) => k.id).filter((k) => k !== 'words' && k !== 'mix' && !weak.includes(k)));
    return weak.concat(rest).slice(0, COUNT);
  }

  function today() {
    const st = global.App.state;
    if (!st.mission || st.mission.day !== dayKey()) {
      st.mission = { day: dayKey(), kinds: pickKinds(), done: 0, paid: false };
      global.App.save();
    }
    return st.mission;
  }

  function render() {
    const slot = $('mission-slot');
    if (!slot) return;
    const m = today();
    slot.innerHTML = m.done >= COUNT
      ? '<div class="mission done">✅ מְשִׁימַת הַיּוֹם הוּשְׁלְמָה! יוֹפִי 🌟</div>'
      : `<button class="btn big mission-btn" id="btn-mission">🎯 מְשִׁימַת הַיּוֹם (${m.done}/${COUNT})</button>`;
    if ($('btn-mission')) $('btn-mission').onclick = open;
  }

  function open() {
    const m = today();
    if (m.done >= COUNT) return render();
    const kind = m.kinds[m.done];
    global.App.openModal(`
      <h2>🎯 מְשִׁימַת הַיּוֹם</h2>
      <p class="muted">חִידָה ${m.done + 1} מִתּוֹךְ ${COUNT}</p>
      <div id="mission-pz"></div>
      <div class="row" id="mission-next"></div>
      <div class="row"><button class="btn ghost" data-close>סְגִירָה</button></div>`, render);
    global.Puzzles.mount($('mission-pz'), {
      kind,
      source: 'mission',
      onSolved: (p, wrong) => {
        const App = global.App;
        App.state.solved++;
        App.addDna(wrong === 0 ? 3 : 2);
        m.done++;
        if (m.done >= COUNT && !m.paid) {
          m.paid = true;
          App.addDna(BONUS);
          App.toast(`🎉 מְשִׁימָה הוּשְׁלְמָה! +${BONUS} דנ״א`);
        }
        App.save();
        $('mission-next').innerHTML = m.done >= COUNT
          ? '<button class="btn big" data-close>סִיַּמְתִּי! 🎉</button>'
          : '<button class="btn big" id="btn-mission-next">הַבָּאָה ➔</button>';
        if ($('btn-mission-next')) $('btn-mission-next').onclick = open;
      },
    });
  }

  global.Mission = { init: render, render };
})(window);
