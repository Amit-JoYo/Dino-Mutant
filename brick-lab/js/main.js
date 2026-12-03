/* Brick Lab: screens and start-up. */
(function (global) {
  'use strict';

  const BL = global.BL;
  const $ = BL.$;

  function renderPets() {
    const u = BL.unlocks();
    const next = BL.PETS_EVERY - (BL.state.orders % BL.PETS_EVERY);
    $('pets-note').textContent = u.pets >= BL.MAX_PETS
      ? 'אָסַפְתְּ אֶת כָּל הַיְּצוּרִים! 🏆'
      : `עוֹד ${next === 1 ? 'הַזְמָנָה אַחַת' : `${next} הַזְמָנוֹת`} לַיְּצוּר הַבָּא.`;
    $('pet-grid').innerHTML = global.Creatures.SPECS.map((s, i) => {
      const got = i < u.pets;
      return `<div class="pet${got ? '' : ' locked'}">${global.Creatures.svg(i, 110, !got)}<b>${got ? s.name : '???'}</b>${got ? `<small>${global.Creatures.ROLE_NAMES[s.role]}</small>` : ''}</div>`;
    }).join('');
  }

  const BLMain = {
    show(name) {
      if (global.speechSynthesis) global.speechSynthesis.cancel();
      document.querySelectorAll('.screen').forEach((s) => (s.hidden = s.id !== `screen-${name}`));
      const tab = name === 'order' ? 'orders' : name;
      document.querySelectorAll('.tabbar button').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
      if (name === 'orders') global.Orders.renderList();
      if (name !== 'sandbox' && global.Sandbox3D) global.Sandbox3D.leave();
      if (name !== 'closet' && global.Closet) global.Closet.leave();
      if (name === 'closet' && global.Closet) global.Closet.enter();
      if (name === 'sandbox') BLMain.board.enter();
      if (name === 'factory') global.Factory.enter();
      if (name === 'pets') renderPets();
    },
  };
  global.BLMain = BLMain;

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.tabbar button').forEach((b) => b.addEventListener('click', () => BLMain.show(b.dataset.tab)));
    $('modal').addEventListener('click', (e) => {
      if (e.target.closest('[data-close]') || e.target.id === 'modal') BL.closeModal();
    });
    global.Orders.init();
    if (global.Outfit) global.Outfit.ensure();
    if (global.Closet) global.Closet.init();
    global.Factory.init();
    global.Project.init();
    global.BLStats.init();
    // The 3D board when the browser can do it (the module script has run before this point), else the flat board.
    BLMain.board = global.Sandbox3D && global.Sandbox3D.init() ? global.Sandbox3D : global.Sandbox;
    if (BLMain.board === global.Sandbox) global.Sandbox.init();
    BL.refreshHud();
    BLMain.show('orders');
    if (global.speechSynthesis) global.speechSynthesis.getVoices();
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
})(window);
