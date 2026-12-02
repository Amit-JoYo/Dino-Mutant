/* One parent screen for all three games, behind a small multiplication gate.
   It reads what each game keeps on this device (nothing is uploaded) and shows a summary for 7 or 30 days.
   Dino Mutant's and Brick Lab's own summary code is loaded from their folders only when this screen opens. */
(function (global) {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const SCRIPTS = ['dino/js/puzzles.js', 'dino/js/puzzles-math.js', 'dino/js/puzzles-he.js', 'dino/js/stats.js', 'brick-lab/js/stats-view.js'];
  const TOTAL_WORDLINGS = 26;

  let loading = null;
  function loadScripts() {
    if (!loading) {
      loading = SCRIPTS.reduce((p, src) => p.then(() => new Promise((res, rej) => {
        const s = document.createElement('script');
        s.src = src;
        s.onload = res;
        s.onerror = () => rej(new Error(src));
        document.head.appendChild(s);
      })), Promise.resolve());
      loading.catch(() => { loading = null; });
    }
    return loading;
  }

  const read = (key) => {
    try { return JSON.parse(global.localStorage.getItem(key)); } catch (e) { return null; }
  };

  /* ---------- overview and Wordlings ---------- */
  function overview() {
    const d = read('dinoMutant.v1');
    const b = read('brickLab.v1');
    const w = read('wordlings-v1');
    const stories = d && d.progress ? Object.keys(d.progress).filter((k) => d.progress[k] && d.progress[k].done).length : 0;
    const known = w && w.words ? Object.keys(w.words).filter((k) => w.words[k].box >= 3).length : 0;
    return {
      dino: d ? { dinos: (d.dinos || []).length, stories, solved: d.solved || 0 } : null,
      brick: b ? { orders: b.orders || 0, pets: Math.min(6, 1 + Math.floor((b.orders || 0) / 3)), delivered: b.factory ? b.factory.delivered || 0 : 0 } : null,
      words: w ? { mons: Object.keys(w.mons || {}).length, known } : null,
    };
  }

  function wordlings(days) {
    const w = read('wordlings-v1');
    if (!w || !w.words) return null;
    const since = new Date();
    since.setHours(0, 0, 0, 0);
    since.setDate(since.getDate() - (days - 1));
    const all = Object.keys(w.words).map((id) => Object.assign({ id }, w.words[id]));
    const right = all.reduce((a, x) => a + (x.right || 0), 0);
    const wrong = all.reduce((a, x) => a + (x.wrong || 0), 0);
    const missed = all.filter((x) => x.wrong > 0).sort((a, b) => (b.wrong - a.wrong) || ((b.lastWrong || 0) - (a.lastWrong || 0))).slice(0, 8);
    const recent = all.filter((x) => (x.lastWrong || 0) >= since.getTime()).length;
    return {
      mons: Object.keys(w.mons || {}).length, coins: w.coins || 0, seen: all.length, right, wrong,
      known: all.filter((x) => x.box >= 3).length, missed, recent,
    };
  }

  const pct = (a, b) => (a + b ? Math.round((a / (a + b)) * 100) : 0);
  const name = (id) => id.replace(/[-_]/g, ' ');
  const when = (t) => {
    if (!t) return '';
    const d = new Date(t);
    return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
  };

  function wordlingsHtml(days) {
    const s = wordlings(days);
    if (!s) return '<p class="muted">עדיין לא שיחקו ב-Wordlings.</p>';
    const li = s.missed.map((x) => `<li><b dir="ltr">${esc(name(x.id))}</b> · ${x.wrong} טעויות, ${x.right || 0} נכונות${x.lastWrong ? ` · אחרונה ${when(x.lastWrong)}` : ''}</li>`).join('');
    return `<div class="st-card"><h3>🔮 התקדמות</h3>
      <p>${s.mons}/${TOTAL_WORDLINGS} יצורים נתפסו · ${s.seen} מילים נשאלו · ${s.known} מילים מוכרות היטב</p>
      <p>נכון בניסיון ראשון: ${pct(s.right, s.wrong)}% (${s.right} נכונות, ${s.wrong} טעויות בסך הכל)</p>
      <p class="muted">${s.recent} מילים שטעתה בהן ב-${days} הימים האחרונים</p></div>
      <div class="st-card"><h3>❗ מילים שקשה לה</h3>${li ? `<ul class="st-list">${li}</ul>` : '<p class="muted">אין טעויות 🎉</p>'}</div>`;
  }

  function wordlingsText(days) {
    const s = wordlings(days);
    if (!s) return 'Wordlings: עדיין לא שיחקו';
    const out = ['Wordlings:', `  ${s.mons}/${TOTAL_WORDLINGS} יצורים, ${s.seen} מילים, ${s.known} מוכרות היטב, ${pct(s.right, s.wrong)}% נכון בניסיון ראשון`];
    s.missed.forEach((x) => out.push(`  ${name(x.id)}: ${x.wrong} טעויות, ${x.right || 0} נכונות`));
    return out.join('\n');
  }

  /* ---------- the screen ---------- */
  function overviewHtml() {
    const o = overview();
    const row = (ico, title, text) => `<li><b>${ico} ${title}</b> · ${text}</li>`;
    return `<div class="st-card"><h3>🏠 מבט על</h3><ul class="st-list">
      ${o.dino ? row('🦖', 'דינו-מוטנט', `${o.dino.dinos} דינוזאורים · ${o.dino.stories} סיפורים הושלמו · ${o.dino.solved} חידות נפתרו`) : row('🦖', 'דינו-מוטנט', 'עדיין לא שיחקו')}
      ${o.brick ? row('🧱', 'מעבדת הלבנים', `${o.brick.orders} הזמנות · ${o.brick.pets}/6 יצורים · ${o.brick.delivered} מוצרים נמסרו מהמפעל`) : row('🧱', 'מעבדת הלבנים', 'עדיין לא שיחקו')}
      ${o.words ? row('🔮', 'Wordlings', `${o.words.mons}/${TOTAL_WORDLINGS} יצורים · ${o.words.known} מילים מוכרות`) : row('🔮', 'Wordlings', 'עדיין לא שיחקו')}
    </ul></div>`;
  }

  async function render(days) {
    days = days === 30 ? 30 : 7;
    const card = $('modal-card');
    card.innerHTML = '<p class="muted">טוען…</p>';
    let ok = true;
    try { await loadScripts(); } catch (e) { ok = false; }
    const dino = ok && global.Stats ? global.Stats.html(days, true) : '<p class="muted">אי אפשר לטעון את הנתונים של דינו-מוטנט. נסו כשיש חיבור לאינטרנט.</p>';
    const brick = ok && global.BLStats ? global.BLStats.html(days) : '<p class="muted">אי אפשר לטעון את הנתונים של מעבדת הלבנים.</p>';
    card.innerHTML = `
      <h2>📊 מסך הורים</h2>
      <div class="p-range">
        <button class="chip${days === 7 ? ' on' : ''}" data-days="7">7 ימים</button>
        <button class="chip${days === 30 ? ' on' : ''}" data-days="30">30 ימים</button>
      </div>
      ${overviewHtml()}
      <details open><summary>🦖 דינו-מוטנט</summary>${dino}</details>
      <details><summary>🧱 מעבדת הלבנים</summary>${brick}</details>
      <details><summary>🔮 Wordlings</summary>${wordlingsHtml(days)}</details>
      <p class="muted">הכול נשמר רק במכשיר הזה ולא נשלח לשום מקום. ניהול סיפורים ומילים לתרגול נמצא ב-🔒 בתוך דינו-מוטנט.</p>
      <div class="row"><button class="btn small alt" id="p-copy">📋 העתקה כטקסט</button></div>
      <div class="row"><button class="btn ghost" data-close>סגירה</button></div>`;
    card.querySelectorAll('[data-days]').forEach((b) => { b.onclick = () => render(Number(b.dataset.days)); });
    $('p-copy').onclick = async () => {
      const parts = [];
      if (ok && global.Stats) parts.push(global.Stats.text(days, true));
      if (ok && global.BLStats) parts.push(global.BLStats.text(days));
      parts.push(wordlingsText(days));
      try { await navigator.clipboard.writeText(parts.join('\n\n')); toast('הועתק ✔'); } catch (e) { toast('אי אפשר להעתיק בדפדפן הזה'); }
    };
  }

  function toast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toast.t);
    toast.t = setTimeout(() => (t.hidden = true), 2200);
  }

  function open(html) {
    $('modal-card').innerHTML = html;
    $('modal').hidden = false;
  }

  function gate() {
    const a = 6 + Math.floor(Math.random() * 4);
    const b = 6 + Math.floor(Math.random() * 4);
    open(`
      <h2>🔒 למבוגרים</h2>
      <p>כדי להיכנס, פתרו: <b dir="ltr">${a} × ${b} = ?</b></p>
      <input id="gate-input" class="gate-input" inputmode="numeric" autocomplete="off" dir="ltr">
      <div class="row"><button class="btn" id="gate-ok">כניסה</button><button class="btn ghost" data-close>סגירה</button></div>`);
    const go = () => {
      if (Number($('gate-input').value) === a * b) render(7);
      else { $('gate-input').value = ''; toast('תשובה לא נכונה'); }
    };
    $('gate-ok').onclick = go;
    $('gate-input').onkeydown = (e) => { if (e.key === 'Enter') go(); };
    $('gate-input').focus();
  }

  document.addEventListener('DOMContentLoaded', () => {
    $('btn-parent').addEventListener('click', gate);
    $('modal').addEventListener('click', (e) => {
      if (e.target.closest('[data-close]') || e.target.id === 'modal') $('modal').hidden = true;
    });
  });

  global.ParentScreen = { _test: { overview, wordlings } };
})(window);
