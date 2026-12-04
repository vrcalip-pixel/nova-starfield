// Cart drawer and the MOCK checkout. Nothing here talks to Stripe or any server:
// no card is charged and nothing typed is sent anywhere. Real payments wait until
// the business entity exists (BRIEF section 1).
import { $, store, toast, go } from './state.js';
import { COURSES, money } from '../data/site.js';

let cart = store.get('ns-cart', []);
const itemById = (id) => COURSES.find((c) => c.id === id) || (id === 'm-nav' ? { id, t: 'Navigator membership (monthly)', p: 29 } : null);

export function addToCart(id) {
  const c = itemById(id); if (!c) return false;
  if (!cart.includes(id)) { cart.push(id); store.set('ns-cart', cart); }
  renderCart(); toast(c.p ? `${c.t} added to cart` : `Enrolled in ${c.t}`); return true;
}
export function removeFromCart(id) { cart = cart.filter((x) => x !== id); store.set('ns-cart', cart); renderCart(); }

export function renderCart() {
  const n = $('#cartN'); if (n) n.textContent = cart.length;
  const items = cart.map(itemById).filter(Boolean);
  $('#cartList').innerHTML = items.length
    ? items.map((c) => `<div class="ci"><div><b>${c.t}</b><div class="note">${money(c.p)}</div></div><button class="x" data-rm="${c.id}" aria-label="Remove ${c.t}">×</button></div>`).join('')
    : '<p class="mute">Your cart is empty. Try the Academy, or ask Nova for a recommendation.</p>';
  $('#cartTotal').textContent = '$' + items.reduce((s, c) => s + c.p, 0);
  $('#checkout').disabled = !items.length;
}

let lastFocus = null;
export const openCart = () => { lastFocus = document.activeElement; $('#drawer').classList.add('on'); $('#scrim').classList.add('on'); $('#cartClose').focus(); };
export const closeAll = () => { ['#drawer', '#scrim', '#payModal', '#postModal'].forEach((s) => $(s).classList.remove('on')); document.activeElement?.closest?.('.drawer,.modal')?.blur(); if (lastFocus && document.contains(lastFocus)) lastFocus.focus(); lastFocus = null; };
export const openModal = (sel) => { if (!lastFocus) lastFocus = document.activeElement; $(sel).classList.add('on'); $('#scrim').classList.add('on'); $(sel).querySelector('input:not([readonly]),button')?.focus(); };

function checkout() {
  const items = cart.map(itemById).filter(Boolean); const total = items.reduce((s, c) => s + c.p, 0);
  $('#drawer').classList.remove('on');
  // The card fields are fixed test values and cannot be edited, so nobody can type a real card into this mock.
  $('#payBox').innerHTML = `<h3 id="payT">Checkout</h3><div class="stripe"><div class="test">Test mode: this is a mock-up. No card is charged and nothing is sent.</div>
 ${items.map((c) => `<div class="row" style="margin:0 0 6px"><span>${c.t}</span><b>${money(c.p)}</b></div>`).join('')}<hr style="border:0;border-top:1px solid #e3e5ec;margin:12px 0">
 <form id="payF" data-astro-reload><div class="field"><label for="pe">Email</label><input id="pe" type="email" required></div><div class="field"><label for="pc">Card number (test card)</label><input id="pc" inputmode="numeric" value="4242 4242 4242 4242" readonly></div>
 <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><div class="field"><label for="px">Expiry</label><input id="px" value="12 / 29" readonly></div><div class="field"><label for="pv">CVC</label><input id="pv" value="123" readonly></div></div>
 <button class="btn pay" type="submit">Pay $${total}</button></form></div><p class="note" style="margin-top:12px">At launch this hands off to Stripe Checkout, so card details never touch this site.</p><button class="btn" id="payCancel" style="margin-top:8px">Cancel</button>`;
  openModal('#payModal');
  $('#payCancel').onclick = closeAll;
  $('#payF').onsubmit = (ev) => {
    ev.preventDefault();
    $('#payBox').innerHTML = `<h3 id="payT">You're enrolled</h3><p>Welcome to Nova Starfield. In the live version, a receipt and your course access would arrive by email.</p><p class="mute">Test-mode payment of $${total} complete. Nothing was charged.</p><button class="btn p" id="payDone">Continue</button>`;
    cart = []; store.set('ns-cart', cart); renderCart();
    $('#payDone').focus();
    $('#payDone').onclick = () => { closeAll(); go('skills'); };
  };
}

// The drawer and modals stay in the page between navigations, so these are wired once.
export function initCart() {
  $('#cartClose').onclick = closeAll; $('#scrim').onclick = closeAll; $('#checkout').onclick = checkout;
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAll();
    // While the cart or a pop-up is open, Tab stays inside it instead of wandering to the page behind.
    if (e.key !== 'Tab') return;
    const box = ['#payModal', '#postModal', '#drawer'].map($).find((el) => el.classList.contains('on')); if (!box) return;
    const items = [...box.querySelectorAll('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter((el) => el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1], inside = box.contains(document.activeElement);
    if (e.shiftKey ? !inside || document.activeElement === first : !inside || document.activeElement === last) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
  });
  renderCart();
}
