// Entry point for everything that runs in the browser. Loaded once by the layout; it then stays
// alive while Astro swaps pages in and out, so the sky, cart, chat and music are continuous.
import { $, toast } from './state.js';
import { initSky, resetSky, recenter } from './sky.js';
import { initCart, renderCart, addToCart, removeFromCart, openCart } from './cart.js';
import { initAgent, openAgent, send } from './agent.js';
import { initPage, setFilter, showSkill, openPost, jumpStory, newsletterSubmit } from './pages.js';
import { toggleExp, setExp, syncExp } from './experience.js';
import { toggleHands, HF, hfStop } from './hands.js';

// One click listener for the whole document: it keeps working whichever page is showing.
document.addEventListener('click', (e) => {
  const t = e.target.closest?.bind(e.target); if (!t) return;
  const add = t('[data-add]'); if (add) add.dataset.add.split(',').forEach(addToCart);
  const rm = t('[data-rm]'); if (rm) removeFromCart(rm.dataset.rm);
  const oa = t('[data-open-agent]'); if (oa) openAgent(oa.dataset.openAgent);
  if (t('#cartOpen')) openCart();
  const menu = t('#menu'); if (menu) { const o = $('#links').classList.toggle('open'); menu.setAttribute('aria-expanded', o); }
  const step = t('#idx button'); if (step) jumpStory(step.dataset.i);
  const f = t('#filters [data-f]'); if (f) setFilter(f);
  const star = t('#sky .s'); if (star) showSkill(star.dataset.k);
  const post = t('[data-post]'); if (post) openPost(post);
  if (t('#xBtn')) toggleExp();
  if (t('#xStop')) setExp(false);
  if (t('#recenter')) recenter();
  if (t('#hfBtn')) toggleHands();
});
document.addEventListener('keydown', (e) => {
  const star = e.target.closest?.('#sky .s');
  if (star && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); showSkill(star.dataset.k); }
});
document.addEventListener('submit', (e) => {
  if (e.target.id === 'heroAsk') { e.preventDefault(); const v = $('#heroIn').value.trim(); openAgent('nova'); if (v) { $('#heroIn').value = ''; send(v); } }
  if (e.target.id === 'nl') { e.preventDefault(); newsletterSubmit(); }
});
addEventListener('pagehide', () => { if (HF.on) hfStop(); });

initCart(); initAgent(); initSky();

// Runs on first load and again after every page change.
document.addEventListener('astro:page-load', () => { resetSky(); renderCart(); syncExp(); initPage(); });
