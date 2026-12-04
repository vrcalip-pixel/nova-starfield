// SAMPLE CONTENT. Everything in this file and in courses.json is placeholder content carried over
// from the prototype. Nothing here is a real course, price, date or membership tier yet.
// Shared by the pages (at build time) and the browser scripts.
import courses from './courses.json';

export const COURSES = courses;
export const TRACKS = ['Fluency', 'Builder', 'Educator', 'Leader'];

// skill id -> [name, track]
export const SKILLS = {
  'ai-literacy': ['AI literacy', 'Fluency'], ethics: ['Ethics and judgment', 'Fluency'], prompting: ['Prompting', 'Fluency'], context: ['Context design', 'Fluency'],
  agents: ['Agent design', 'Builder'], automation: ['Automation', 'Builder'], prototyping: ['Prototyping', 'Builder'], data: ['Data storytelling', 'Builder'],
  pedagogy: ['AI pedagogy', 'Educator'], assessment: ['Assessment design', 'Educator'],
  governance: ['Governance', 'Leader'], strategy: ['Strategy', 'Leader'], change: ['Change leadership', 'Leader'],
};
export const SYMBOLS = { 'ai-literacy': 'AILT', ethics: 'ETHX', prompting: 'PRMT', context: 'CTXT', agents: 'AGNT', automation: 'AUTO', prototyping: 'PROT', data: 'DATA', pedagogy: 'PEDA', assessment: 'ASMT', governance: 'GOVN', strategy: 'STRT', change: 'CHNG' };

// Home scroll story: one panel per track. *word* marks the serif italic accent.
export const STORY = [
  { h: 'Speak the *language.*', p: 'Understand what AI is, where it fails and how to direct it. Every other skill builds on this.' },
  { h: 'Make things that *work.*', p: 'Design agents, automate workflows and ship apps without writing code.' },
  { h: "Teach what machines *can't.*", p: 'Redesign assignments, assessment and feedback for classrooms where AI is everywhere.' },
  { h: 'Steer the *change.*', p: 'Set policy, manage risk and lead adoption across a team or an institution.' },
];

// Constellation geometry, one per track: points in a -1..1 box and the edges between them.
export const SHAPES = [
  { pts: [[0, -1], [.5, -.3], [1, 0], [.4, .35], [0, 1], [-.4, .35], [-1, 0], [-.5, -.3]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0]] },
  { pts: [[-1, .9], [-.3, .9], [-.3, .2], [.3, .2], [.3, -.5], [1, -.5], [1, -1], [-.9, -.2]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [7, 2]] },
  { pts: [[0, .8], [-.5, .5], [-1, .7], [-1, -.5], [-.5, -.7], [0, -.4], [.5, -.7], [1, -.5], [1, .7], [.5, .5]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [5, 6], [6, 7], [7, 8], [8, 9], [9, 0]] },
  { pts: [[-1, .8], [-.5, .3], [-.1, .45], [.3, -.1], [.6, .05], [1, -.9], [.55, -.85], [.95, -.45]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [5, 7]] },
];

export const SESSIONS = [
  { d: 'Dec 3', w: 'Wed · 5:00 PM', t: 'Open studio: build your first AI teammate', k: 'Free · 90 min', c: 'agents' },
  { d: 'Dec 10', w: 'Wed · 5:00 PM', t: 'Prompt Craft live cohort kickoff', k: '3-week sprint', c: 'prompt' },
  { d: 'Jan 13', w: 'Tue · 4:00 PM', t: 'Teaching in the Age of Machines cohort', k: '4-week sprint', c: 'teach' },
  { d: 'Jan 21', w: 'Wed · 12:00 PM', t: 'Leaders roundtable: AI policy that sticks', k: 'Members · 60 min', c: 'gov' },
  { d: 'Feb 4', w: 'Wed · 5:00 PM', t: 'No-code app build weekend', k: '2 days · hybrid', c: 'nocode' },
];

export const UPDATES = [
  ['Nov 19, 2026', 'Prototype v2: scroll story, constellation sequence and AI-charted pathways.'],
  ['Nov 2026', 'Founding cohort waitlist opens.'],
  ['Dec 2026', 'First live studio: AI teammates.'],
  ['Jan 2027', 'Educator and Leader tracks begin.'],
];

export const TIERS = [
  { n: 'Explorer', p: 'Free', s: 'Start learning', f: ['Human + Machine Foundations', 'Monthly open studios', 'Transmissions newsletter', 'Nova admissions guide'], id: null },
  { n: 'Navigator', p: '$29/mo', s: 'Join as a member', f: ['Every self-paced course', 'Atlas learning coach, unlimited', 'Members-only live sessions', 'Skill constellation and certificates'], id: 'm-nav', best: 1 },
  { n: 'Institution', p: 'Custom', s: 'Talk with us', f: ['Seats for faculty or staff', 'Private cohorts and workshops', 'Admin reporting', 'Custom pathways'], id: 'inst' },
];

// The two guides. `line` is what each one "types" in the home page guides section;
// `sys` is the brief a real agent backend will be given (unused until one exists).
export const PERSONA = {
  nova: {
    name: 'Nova', role: 'Admissions guide', c1: '#76f0c9', c2: '#ffc6a3', voice: 'airy',
    hello: "Hi, I'm Nova. Tell me what you want to learn or do, and I'll chart a pathway through the school for you.",
    sugg: ['Chart a path for a teacher new to AI', 'I want to build AI agents', 'How does membership work?'],
    line: "Tell me what you want to learn, and I'll chart a path through the school for you.",
    sys: 'You are Nova, the warm, concise admissions guide for Nova Starfield, an online school for working alongside AI. Help visitors choose courses, explain membership, and move them around the site. When a visitor describes a goal or role, call show_pathway with 2 to 4 course ids in the order they should be taken, then explain the path in two sentences.',
  },
  atlas: {
    name: 'Atlas', role: 'Learning coach', c1: '#b9a9ff', c2: '#76f0c9', voice: 'rounded',
    hello: "I'm Atlas, your learning coach. I can explain an idea, quiz you, or plan your study week. What are you working on?",
    sugg: ['Explain AI agents simply', 'Quiz me on prompting', 'Plan a 30-minute study session'],
    line: "I'll stay beside you while you study: explaining, quizzing, and asking the question you hoped I wouldn't.",
    sys: 'You are Atlas, a patient Socratic learning coach at Nova Starfield. Explain ideas with plain language and analogies, ask one check-for-understanding question at a time, and suggest a relevant course only when it truly helps.',
  },
};

export const VIEWS = ['home', 'academy', 'skills', 'trainings', 'journal', 'newsletter', 'membership', 'about'];
export const NAV = [['academy', 'Academy'], ['skills', 'Skills'], ['trainings', 'Live trainings'], ['journal', 'Journal'], ['newsletter', 'Newsletter'], ['membership', 'Membership'], ['about', 'The school']];

export const money = (n) => (n === 0 ? 'Free' : '$' + n);

// Small constellation icon for a track (used beside course rows).
export function shapeSVG(t) {
  const s = SHAPES[t], P = ([x, y]) => [32 + x * 24, 32 + y * 24];
  return `<svg viewBox="0 0 64 64" aria-hidden="true">${s.e.map(([a, b]) => { const [x1, y1] = P(s.pts[a]), [x2, y2] = P(s.pts[b]); return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="rgba(255,198,163,.5)"/>`; }).join('')}${s.pts.map((p) => { const [x, y] = P(p); return `<circle cx="${x}" cy="${y}" r="2.2" fill="#76f0c9"/>`; }).join('')}</svg>`;
}

// The guides' sphere avatar. `n` only keeps gradient ids unique on a page.
export function avatarSVG(p, n) {
  const P = PERSONA[p];
  return `<svg viewBox="0 0 200 200" width="100%" height="100%" class="avsvg" aria-hidden="true">
 <defs><radialGradient id="g${p}${n}" cx="40%" cy="35%"><stop offset="0" stop-color="${P.c1}" stop-opacity=".55"/><stop offset=".6" stop-color="#1a1630" stop-opacity=".95"/><stop offset="1" stop-color="#0c0a16"/></radialGradient></defs>
 <circle cx="100" cy="100" r="92" fill="none" stroke="${P.c2}" stroke-opacity=".5" stroke-dasharray="3 7"><animateTransform attributeName="transform" type="rotate" from="0 100 100" to="360 100 100" dur="40s" repeatCount="indefinite"/></circle>
 <circle cx="100" cy="100" r="74" fill="url(#g${p}${n})" stroke="${P.c1}" stroke-opacity=".6"/>
 <g class="eyes"><ellipse class="eye" cx="78" cy="92" rx="7" ry="10" fill="#ece9f6"/><ellipse class="eye" cx="122" cy="92" rx="7" ry="10" fill="#ece9f6"/></g>
 <g class="mouth">${[0, 1, 2, 3, 4, 5, 6].map((i) => `<rect x="${79 + i * 6.5}" y="124" width="3.5" height="4" rx="1.75" fill="${P.c2}"/>`).join('')}</g>
 <circle cx="186" cy="100" r="5" fill="${P.c2}"><animateTransform attributeName="transform" type="rotate" from="0 100 100" to="-360 100 100" dur="14s" repeatCount="indefinite"/></circle></svg>`;
}
