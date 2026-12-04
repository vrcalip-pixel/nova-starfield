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

Proposed, to confirm with Vincent in the first session (it is the convention in his `ai-program-site` repo): after a change is verified, commit with a plain-English message and push to `main`; the Pages workflow deploys it. No pull requests unless he asks.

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

## Known traps

- `window.claude.use(...)` only exists inside claude.ai artifacts. In this repo it is always undefined, so the agents run their scripted fallback until a real backend replaces it.
- The hand-control code has never been executed. Test it on a real HTTPS origin before trusting any of it. Load the MediaPipe runtime from this site, as `ai-program-site` does, not from a CDN.
- A video element used for tracking must not be `display:none`, or frames stop decoding.
- Audio may only start from a click.
