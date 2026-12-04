# Nova Starfield: project brief

Source of truth for scope, design and status. Written 2026-12-03 as the handoff from the claude.ai prototype to Claude Code. Read this first, then CLAUDE.md (working agreements) and TODO.md (open questions only Vincent can answer).

## 1. What this is

Nova Starfield is an online school for people who work alongside AI, founded by Dr. Vincent Calip. It is a companion to his planned AI Academy and is meant to be "a whole new type of school": a place to sign up, buy courses and learn with AI guides.

The site must carry:

- Trainings and courses that people can purchase
- Skill pathways ("skilling")
- A blog (the Journal)
- A newsletter and school updates
- E-commerce through Stripe
- Embodied conversational agents on the pages
- A look that feels like the future: AI, human and machine

Domain: **novastarfield.io** (registered at Namecheap, 2026-11-16, one year). No other Nova Starfield domains are known.

Business status: the legal entity (LLC or nonprofit) is **not decided or formed yet**. Nothing may be sold, and no live Stripe keys may be used, until Vincent says the entity, bank account and Stripe account exist.

## 1a. Decisions settled (2026-12-03 kickoff)

- **Stack:** Astro, deployed to GitHub Pages by a GitHub Actions workflow on every push to `main`.
- **Publishing:** push straight to `main`; Vincent reviews on the live site. Exceptions in CLAUDE.md still apply.
- **Repository:** stays `vrcalip-pixel/nova-starfield`, public.
- **Domain:** novastarfield.io is **not** pointed at the site yet, on purpose. Review happens at https://vrcalip-pixel.github.io/nova-starfield/ ; the domain is switched once the port is approved.
- **Local copy:** `C:\Users\vrcal\Desktop\nova-starfield`.

## 1b. Where the site stands

The prototype has been ported to a real site (first milestone, 2026-12-03). See section 7 for the code map and PROGRESS.md for what was and was not verified. Section 2 below describes the prototype, which is kept unchanged in `prototype/` as the reference.

## 2. Where the prototype stands

`prototype/index.html` is version 4 of the prototype: one self-contained HTML file (about 800 lines; CSS and JS inline, Google Fonts only). It was built and published as a private claude.ai artifact:

https://claude.ai/artifact/LRtMmJch8JGHL48jdBjXp2

It is a design and interaction prototype. All content is sample content.

### What works in the prototype

| Area | What it does |
|---|---|
| Sky | One fixed canvas behind every page: a pre-rendered deep-field background (tileable), a procedurally drawn spiral galaxy (about 65,000 particles, dust lanes, bloom) that rotates slowly, and drifting stars that link to the cursor |
| Hero | Headline bottom-left with word-by-word masked reveal, "Tell Nova what you want to learn" box, Experience button, stock-ticker strip of skills |
| Scroll story | Leaving the hero pushes the camera into the galaxy. A pinned 520vh section assembles four constellations (Fluency, Builder, Educator, Leader), one per scroll step, then inverts to an ink-on-paper star chart |
| Mission | One sentence that fills in word by word with scroll |
| Guides | Pinned section where Nova and Atlas (sphere avatars with cursor-tracking eyes) "type" a line each as you scroll |
| Courses | Sticky heading with eight revealing course rows; a paper-coloured "how it works" section; closing call to action with the galaxy returning |
| Experience mode | Toggle: brighter galaxy, moving colour wash, shooting stars, generated ambient music (Web Audio) |
| Draggable sky | Mouse-drag pans the sky infinitely with inertia; Recenter button |
| Pages | Hash-routed views: Academy (search, filters), Skills (constellation map), Live trainings, Journal, Newsletter, Membership, The school |
| Cart | Cart drawer and a mock Stripe checkout in test mode |
| Agents | Chat dock with two personas, Nova (admissions) and Atlas (learning coach). Nova can chart a pathway: it picks courses, opens the Skills page and lights the matching stars |

### What is fake, untested or tied to the artifact platform

- **All content is placeholder:** course titles, prices, dates, posts, membership tiers. Each is labelled as sample content on the page.
- **Payments:** the checkout is a mock form. No Stripe integration exists.
- **Newsletter:** the form stores nothing.
- **Agents:** live replies, voice output and dictation use claude.ai artifact capabilities (`window.claude.use('sample' | 'tts' | 'dictation')`). These do **not exist** outside claude.ai. Off-platform, the code falls back to a few scripted replies. A real agent backend is needed (see section 5).
- **Hand control:** webcam hand tracking is written (MediaPipe Hand Landmarker, One Euro filter, point to move, hold 0.7 s to select, fist to grab the sky and scroll) but has **never been run**: the artifact preview blocks the camera. It is a port of the approach in Vincent's `vrcalip-pixel/ai-program-site` repo (`src/lib/gestures.ts`, `src/components/HandsFree.astro`). Treat it as untested code.
- **Experience music:** generated and error-free, but nobody has listened to it yet. Volume and mood are unverified.
- **Hero video:** none. The galaxy is drawn in code. Vincent wanted Higgsfield-generated video or imagery, but the account had 0 credits when checked (2026-11-19).
- **Nova character:** Vincent designed an embodied agent called Nova in Claude Code and wants to try it in the hero in place of the sphere. The asset has not been located. The hero currently shows no character.

## 3. Design direction

Vincent's reference is https://www.alphacompute.ai/ : he wants its techniques without resembling it.

Techniques to keep using:

- Scroll as a timeline: pinned sections where scrolling drives the animation
- One object in many states: the same sky and galaxy run through the whole site
- Masked word-by-word headline reveals; scroll-linked word fill
- Sticky heading beside a revealing list
- One hard palette inversion (night to paper)
- Restraint: few colours, two or three typefaces

What Vincent has said he likes: the galaxy and how it expands on scroll, the eyes that follow the cursor, the neural/star background, the top navigation, the built pages. He wants the galaxy to read as hyperrealistic.

Current tokens (in the prototype's `:root`):

- Night `#07060e`, panels `#100e1a` / `#1a1630`, ink `#ece9f6`, muted `#a7a1c2`
- Mint `#76f0c9` (machine), peach `#ffc6a3` (human), lilac `#b9a9ff`
- Paper `#f4e6da` with dark ink `#1e1632` for the inverted sections
- Type: Space Grotesk (headings), Instrument Serif italic (the human voice, accents and agent speech), Inter (body)

Vincent's general taste, from his other work: editorial and authoritative over playful; he dislikes red and red-with-black.

## 4. Non-negotiables

- **Accessibility:** WCAG 2.1 AA. Every gesture, drag and camera feature needs a mouse, keyboard and touch equivalent. Honour `prefers-reduced-motion`. Real buttons and links, visible focus, 44px targets.
- **Camera privacy:** hand control is opt-in behind its own button, video never leaves the device, and the page says so.
- **No invented facts:** no made-up testimonials, enrolment numbers, credentials, partner logos or ticker "movement". Sample content stays labelled until replaced.
- **About Vincent:** his title is "Professor" (not Associate Professor). Use "Dr. Vincent Calip". Keep Nova Starfield's brand separate from Long Beach City College's.
- **No selling before the entity exists** (section 1).

## 5. Recommended build

Recommendation, not yet agreed with Vincent:

- **Stack (agreed, see 1a):** Astro with content collections, deployed to GitHub Pages by a GitHub Actions workflow, custom domain novastarfield.io. This mirrors `vrcalip-pixel/ai-program-site`, which Vincent already runs, including self-hosting the MediaPipe runtime (`scripts/copy-mediapipe.mjs`).
- **First milestone (done 2026-12-03):** port the prototype faithfully. Split the single file into a layout, a sky module (canvas), a story component, page routes and content files for courses and posts. Real URLs instead of hash routing.
- **Second milestone:** a waitlist. Replace the newsletter mock with a real email service so the site can collect sign-ups before anything is sold.
- **Then:** hand control tested on the real domain; Nova character in the hero if the asset is found; hero video if Higgsfield credits are added.
- **Agents:** replace the claude.ai capabilities with a real backend. Vincent has a Voiceflow account; a small serverless proxy (for example a Cloudflare Worker) calling a model API is the alternative. Never put an API key in client code.
- **Payments (only after section 1 is cleared):** Stripe Checkout or Payment Links. A static site needs either Payment Links or a small serverless function to create checkout sessions and handle webhooks. Course access after purchase needs accounts, which a static site does not provide: decide between a hosted course platform behind the marketing site and a custom app before building.

## 6. Map of the prototype code

All in `prototype/index.html`, inside one `<script>` block, in this order:

1. Data: `TRACKS`, `COURSES`, `SKILLS`, `STORY`, `SHAPES` (constellation geometry), `SESSIONS`, `POSTS`, `UPDATES`, `TIERS`
2. Routing: `route()`, `go()`
3. Home markup: index bar, story panels, course rows, ticker, `[data-split]` word wrapping, `seenIO` reveal observer
4. Catalog, cart and mock checkout
5. Skills page: `renderSky()`, `showSkill()`, `showPath()`
6. Avatars: `avatarSVG()`, `animAvatars()`
7. Agent chat: `PERSONA`, `TOOLS`, `send()`, `fallback()`
8. Cosmos: `buildGalaxy()`, `buildBack()`, `geo()`, `frame()` (the single animation loop; reads scroll position and drives the story, mission, guides and progress bar)
9. Experience: `audioStart()`, `audioStop()`, `setExp()`
10. Hand control: `OneEuro`, `hfStart()`, `hfStop()`, `hfTick()`
11. Init, then the claude.ai capability hookups

## 7. Map of the site code

| Where | What |
|---|---|
| `src/layouts/Base.astro` | The one layout: sky canvas, navigation, footer, cart drawer, checkout mock, chat dock, Experience bar. Parts marked `transition:persist` stay alive between pages |
| `src/pages/*.astro` | One file per page: `index` (home scroll story), `academy`, `skills`, `trainings`, `journal`, `newsletter`, `membership`, `about`, `404` |
| `src/components/Split.astro` | Headline with the word-by-word reveal; `*word*` gives the serif italic accent |
| `src/data/courses.json` | The (sample) course catalog |
| `src/data/site.js` | All other sample content: tracks, skills, story panels, constellation shapes, sessions, updates, tiers, the two guides |
| `src/content/posts/*.md` | Journal posts, one Markdown file each |
| `src/styles/global.css` | The prototype's stylesheet, plus a short block of additions at the end |
| `src/scripts/app.js` | Browser entry point: one click listener for the whole site, and what runs on each page change |
| `src/scripts/sky.js` | The sky canvas and the single animation loop (prototype map item 8) |
| `src/scripts/agent.js` | Avatars and chat with scripted replies (items 6 and 7) |
| `src/scripts/cart.js` | Cart and mock checkout (item 4) |
| `src/scripts/pages.js` | Academy filters, Skills star map and pathways, Journal pop-ups, newsletter form (items 3 to 5) |
| `src/scripts/experience.js` | Experience mode and its music (item 9) |
| `src/scripts/hands.js` | Hand control (item 10) |
| `src/scripts/state.js` | Shared helpers, pointer and sky-drag state, page navigation |
| `scripts/copy-mediapipe.mjs` | Copies the hand-tracking runtime into the site before each build |
| `.github/workflows/deploy.yml` | Builds and publishes to GitHub Pages on every push to `main` |

How pages change: Astro's client router swaps the page content without a full reload, so the browser scripts load once and keep running. That is why the galaxy, the cart, the open chat and the Experience music carry on from page to page. Anything that must run on every page goes in `initPage()` in `pages.js`.
