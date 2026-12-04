// Per-page behaviour: the reveal-on-scroll observer, the Academy search and filters,
// the Skills star map, Journal post pop-ups and the newsletter form.
import { $, $$, view, go, toast, reduce } from './state.js';
import { COURSES, SKILLS, money } from '../data/site.js';
import { openModal, closeAll } from './cart.js';

/* ----- reveal on scroll ----- */
let seenIO;
function initReveal() {
  seenIO?.disconnect();
  seenIO = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('seen'); seenIO.unobserve(e.target); } }), { threshold: 0.2 });
  $$('[data-split],.rv').forEach((el) => { if (!el.closest('.panel')) seenIO.observe(el); });
}

/* ----- Academy: search + track filter ----- */
let filt = 'All';
function renderCatalog() {
  const q = ($('#q')?.value || '').toLowerCase(); let shown = 0;
  $$('#catalog .card').forEach((c) => { const ok = (filt === 'All' || c.dataset.track === filt) && c.dataset.text.includes(q); c.hidden = !ok; if (ok) shown++; });
  const none = $('#noMatch'); if (none) none.hidden = shown > 0;
}
export function setFilter(btn) { filt = btn.dataset.f; $$('#filters button').forEach((x) => { x.classList.toggle('on', x === btn); x.setAttribute('aria-pressed', x === btn); }); renderCatalog(); }

/* ----- Skills: star map ----- */
const courseLine = (c) => `<div class="ci"><span>${c.t}</span><button class="btn" data-add="${c.id}">${money(c.p)}</button></div>`;
export function showSkill(k) {
  const cs = COURSES.filter((c) => c.sk.includes(k));
  $('#skillinfo').innerHTML = `<span class="chip h" style="align-self:flex-start">${SKILLS[k][1]} constellation</span><h3>${SKILLS[k][0]}</h3><p class="mute">Built in ${cs.length} course${cs.length > 1 ? 's' : ''}:</p>${cs.map(courseLine).join('')}`;
}
// A pathway charted by Nova. It is remembered while the site is open, so the stars stay lit when you come back to Skills.
let path = null;
function applyPath() {
  if (!path || !$('#sky')) return;
  const cs = path.map((id) => COURSES.find((c) => c.id === id)).filter(Boolean), set = new Set(cs.flatMap((c) => c.sk));
  $$('#sky .s').forEach((g) => g.classList.toggle('lit', set.has(g.dataset.k)));
  $('#skillinfo').innerHTML = `<span class="chip h" style="align-self:flex-start">Charted by Nova</span><h3>Your pathway</h3><p class="mute">${set.size} skills across ${cs.length} course${cs.length > 1 ? 's' : ''}, in this order:</p>${cs.map(courseLine).join('')}<div class="row" style="margin-top:14px"><span class="price">$${cs.reduce((s, c) => s + c.p, 0)}</span><button class="btn p" data-add="${cs.map((c) => c.id).join(',')}">Add pathway to cart</button></div>`;
}
export function showPath(ids) {
  const cs = (ids || []).filter((id) => COURSES.some((c) => c.id === id)); if (!cs.length) return false;
  path = cs; if (view() === 'skills') applyPath(); else go('skills'); return true;
}

/* ----- Journal: post pop-up ----- */
export function openPost(card) {
  $('#postBox').innerHTML = `<span class="chip">${card.dataset.kind}</span><h2 style="margin-top:12px">${card.dataset.title}</h2><div class="postbody">${card.querySelector('template').innerHTML}</div><p class="note">Excerpt from a sample post.</p><button class="btn" id="pc2">Close</button> <button class="btn p" data-open-agent="atlas" id="pc3">Discuss with Atlas</button>`;
  openModal('#postModal');
  $('#pc2').onclick = closeAll; $('#pc3').addEventListener('click', closeAll);
}

/* ----- Home: jump to a step of the constellation story ----- */
export function jumpStory(i) {
  const st = $('#story'), top = st.getBoundingClientRect().top + scrollY;
  scrollTo({ top: top + ((+i + 0.5) / 5) * (st.offsetHeight - innerHeight), behavior: reduce ? 'auto' : 'smooth' });
}

/* ----- Newsletter (nothing is stored yet) ----- */
export function newsletterSubmit() {
  const n = $('#nlName').value.trim();
  $('#nlMsg').textContent = `Thanks${n ? ', ' + n : ''}. You'd be on the list once the newsletter service is connected. Nothing was saved.`;
  toast('Subscribed (preview only)');
}

// Runs every time a page is shown.
export function initPage() {
  initReveal();
  const v = view();
  if (v === 'academy') { filt = 'All'; $('#q').oninput = renderCatalog; renderCatalog(); }
  if (v === 'skills') applyPath();
}
