# Working agreements for this repository

Read BRIEF.md first: it is the source of truth for scope, design and status. TODO.md lists what only Vincent can answer. PROGRESS.md is the running log of what has been done and what comes next. `prototype/index.html` is the reference implementation to port; do not edit it, so there is always a known-good version to compare against.

## Every session

- Start by reading PROGRESS.md so you know where the last session stopped.
- End by adding a dated entry at the top of PROGRESS.md (what changed, what was verified, what is next), updating TODO.md, and recording any settled decision in BRIEF.md. Then commit and push. This is how the next session, which starts with no memory of this one, picks up the work.

## How Vincent works

- He reviews from the live site, at desktop and phone widths. Show him things; do not describe them.
- He wants a clear recommendation with the reason, not a list of options.
- He is not a developer by trade. Explain decisions in plain language and keep setup steps short and numbered. He works on a Windows PC.
- He iterates fast and visually. Small, frequent changes beat large rewrites.

## Publishing

Confirmed by Vincent on 2026-12-03: after a change is verified, commit with a plain-English message and push to `main`; the Pages workflow deploys it. No pull requests unless he asks.

Before pushing: the build must pass, and the affected page must be checked in a browser at desktop and phone widths with no console errors.

Show Vincent before pushing when a change touches: prices, course facts, anything about him or his credentials, legal pages, or anything involving payments or the camera.

## Design

Keep the tokens and typefaces in BRIEF section 3. No new colours, fonts or motion styles without asking. The sky canvas is the site's signature: protect its performance (one animation loop, pre-rendered layers, device pixel ratio capped at 2).

## Hard rules

- Nothing is sold and no live Stripe keys are used until Vincent confirms the legal entity, bank account and Stripe account exist (BRIEF section 1).
- No secrets in the repository or in client code.
- No invented testimonials, numbers, credentials or partner logos. Sample content stays labelled as sample.
- Accessibility is WCAG 2.1 AA; every gesture and camera feature has a mouse, keyboard and touch equivalent; reduced motion is honoured.
- Hand control stays opt-in, and the page states that video stays on the device.

## Running it locally

`npm install` once, then `npm run dev` and open http://localhost:4321/nova-starfield/ (the address includes `/nova-starfield` because that is where GitHub Pages serves it). `npm run build` must pass before every push. The live preview is https://vrcalip-pixel.github.io/nova-starfield/ .

## Known traps

- Pages change without a full reload (Astro client router). Scripts in `src/scripts` run once and stay alive; code that must run on every page belongs in `initPage()` in `pages.js`. Elements inside the swapped page content lose any listener attached directly to them, which is why `app.js` uses one click listener on the document. Forms handled in script need `data-astro-reload` or the router may submit them itself.
- Every internal link and asset path must go through `url()` (`src/lib/url.ts`) or `hrefFor()` (`state.js`), or it breaks under `/nova-starfield/`.

- `window.claude.use(...)` only exists inside claude.ai artifacts. In this repo it is always undefined, so the agents run their scripted fallback until a real backend replaces it.
- Hand control: on the live site the MediaPipe runtime loads from this site, the model loads and a detection frame runs (checked 2026-12-03). The camera and gesture loop has still never been tried with a real hand; do not describe it as working until Vincent has tried it.
- A video element used for tracking must not be `display:none`, or frames stop decoding.
- Audio may only start from a click.
