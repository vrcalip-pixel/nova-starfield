// The two guides: the sphere avatars (eyes follow the pointer) and the chat dock.
//
// IMPORTANT: there is no AI behind this chat yet. Replies come from fallback() below, a handful of
// scripted answers. The prototype used claude.ai-only features for live replies, voice and dictation;
// those do not exist on a normal website. A real agent backend is a later milestone (BRIEF section 5),
// and PERSONA[..].sys in src/data/site.js holds the brief each guide should be given then.
import { $, $$, clamp, ptr, go } from './state.js';
import { PERSONA, avatarSVG } from '../data/site.js';
import { showPath } from './pages.js';

let persona = 'nova', state = 'idle';
const hist = { nova: [], atlas: [] };

function paintAvatars() { $('#agentAv').innerHTML = avatarSVG(persona, 2); $('#launch').innerHTML = avatarSVG(persona, 3); }

let blink = 0, tick = 0;
// Called once per frame by the sky's animation loop.
export function animAvatars() {
  tick++; if (Math.random() < 0.006) blink = 8;
  $$('.avsvg').forEach((svg) => {
    const r = svg.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) return;
    const st = svg.parentElement.dataset.force || state;
    const dx = clamp((ptr.x - (r.left + r.width / 2)) / 300, -1, 1), dy = clamp((ptr.y - (r.top + r.height / 2)) / 300, -1, 1);
    svg.querySelector('.eyes').setAttribute('transform', `translate(${dx * 9} ${dy * 7})`);
    svg.querySelectorAll('.eye').forEach((e) => e.setAttribute('ry', blink > 0 ? 1.5 : st === 'listening' ? 12 : 10));
    svg.querySelectorAll('.mouth rect').forEach((m, i) => {
      let h = 4;
      if (st === 'speaking') h = 4 + Math.abs(Math.sin(tick * 0.25 + i * 1.3)) * 16;
      else if (st === 'thinking') h = 4 + (Math.sin(tick * 0.12 - i * 0.7) > 0.6 ? 6 : 0);
      else if (st === 'listening') h = 4 + Math.abs(Math.sin(tick * 0.1 + i)) * 4;
      m.setAttribute('height', h); m.setAttribute('y', 126 - h / 2);
    });
  });
  if (blink > 0) blink--;
}
function setState(s, label) { state = s; $('#agentState').textContent = label || { idle: PERSONA[persona].role, thinking: 'Thinking', speaking: 'Speaking', listening: 'Listening' }[s]; }

function addMsg(who, text) { const d = document.createElement('div'); d.className = 'msg ' + who; d.textContent = text; $('#log').append(d); $('#log').scrollTop = 1e6; return d; }
function loadPersona(p) {
  persona = p; $$('.personas button').forEach((b) => { b.classList.toggle('on', b.dataset.p === p); b.setAttribute('aria-pressed', b.dataset.p === p); });
  $('#agentName').textContent = PERSONA[p].name; paintAvatars();
  $('#log').innerHTML = ''; if (!hist[p].length) hist[p].push({ role: 'assistant', content: PERSONA[p].hello });
  hist[p].forEach((m) => addMsg(m.role === 'user' ? 'u' : 'a', m.content));
  $('#sugg').innerHTML = PERSONA[p].sugg.map((s) => `<button type="button">${s}</button>`).join(''); setState('idle');
}
export function openAgent(p) { $('#agent').classList.add('on'); $('#launch').setAttribute('aria-expanded', 'true'); if (p && p !== persona) loadPersona(p); setTimeout(() => $('#askIn').focus(), 50); }
function closeAgent() { $('#agent').classList.remove('on'); $('#launch').setAttribute('aria-expanded', 'false'); }

// Scripted replies (sample content: the courses and prices named here are placeholders).
function fallback(q) {
  q = q.toLowerCase();
  if (persona === 'atlas') return /agent/.test(q) ? 'Think of an AI agent as an intern with a to-do list: it plans steps, uses tools, and checks back with you. Unlike a chatbot, it takes actions. Quick check: what is one task you would trust an agent with, and one you would not?' : 'Good question. Tell me what you already know about it, and I will build from there.';
  if (/member|price|cost|subscri/.test(q)) { go('membership'); return 'Explorer is free. Navigator is $29 a month and unlocks every course plus Atlas. Institutions get custom seats. I opened Membership.'; }
  if (/teach|educat|faculty|class/.test(q)) { showPath(['hmf', 'prompt', 'teach']); return 'I charted a path for educators: Foundations, then Prompt Craft, then Teaching in the Age of Machines. Your star map shows the skills it builds.'; }
  if (/agent|build|app|automat/.test(q)) { showPath(['hmf', 'prompt', 'agents', 'nocode']); return 'I charted a builder path: Foundations, Prompt Craft, Agentic Workflows, then No-Code AI Apps. Your star map shows the skills it builds.'; }
  if (/lead|manag|policy|govern/.test(q)) { showPath(['hmf', 'gov', 'lead']); return 'I charted a leadership path: Foundations, Responsible AI and Governance, then Leading Digital Transformation.'; }
  showPath(['hmf', 'prompt']); return 'A good start for most people is Foundations, which is free, then Prompt Craft. I lit that path on your star map. Tell me more about your work and I will tailor it.';
}
export async function send(text) {
  const p = persona, h = hist[p]; addMsg('u', text); h.push({ role: 'user', content: text }); $('#sugg').innerHTML = '';
  setState('thinking'); const bubble = addMsg('a', '…');
  await new Promise((r) => setTimeout(r, 700));
  const reply = fallback(text);
  h.push({ role: 'assistant', content: reply });
  if (persona === p) { bubble.textContent = reply; $('#log').scrollTop = 1e6; setState('idle'); }
}

// The chat dock stays in the page between navigations, so it is wired once.
export function initAgent() {
  $('#launch').setAttribute('aria-expanded', 'false');
  $('#launch').onclick = () => ($('#agent').classList.contains('on') ? closeAgent() : openAgent());
  $('#agentClose').onclick = closeAgent;
  $$('.personas button').forEach((b) => (b.onclick = () => loadPersona(b.dataset.p)));
  $('#sugg').onclick = (e) => { const b = e.target.closest('button'); if (b) send(b.textContent); };
  $('#askForm').onsubmit = (e) => { e.preventDefault(); const v = $('#askIn').value.trim(); if (v) { $('#askIn').value = ''; send(v); } };
  loadPersona('nova');
}
