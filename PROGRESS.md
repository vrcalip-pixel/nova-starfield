# Progress log

The running record of what has been done and what comes next. Every session reads this first and updates it last, newest entry at the top. Keep entries short: what changed, what was verified, what is next.

## 2026-12-03: kickoff and first milestone (port of the prototype)

- **Decided:** Astro on GitHub Pages; push straight to `main`; repo stays public as `nova-starfield`; novastarfield.io waits until the port is approved (BRIEF 1a).
- **Done:** the prototype is now a real site at https://vrcalip-pixel.github.io/nova-starfield/ . Eight pages with their own addresses, one shared layout, the sky canvas as its own module, sample courses and journal posts in content files, cart and mock checkout, the two guides with scripted replies, Experience mode, hand control behind its own button. GitHub Pages turned on; a workflow publishes on every push. Code map in BRIEF section 7.
- **Deliberate differences from the prototype:**
  - Moving between pages keeps the galaxy, cart, open chat and Experience running (the prototype did this by being one page; the site does it with Astro's client router).
  - The chat's voice and microphone buttons are gone: they only ever worked inside claude.ai.
  - Mock checkout: the test card fields cannot be edited, so nobody can type a real card into a public page. Wording says plainly that nothing is charged or sent.
  - Membership: "Most popular" became "Full access" (no invented claims), and sample-content notes were added to Membership, Skills and the updates feed, which had none.
  - Footer says "Preview build" in place of "Prototype v4"; the site asks search engines not to index it while the content is sample content.
  - Small accessibility additions: skip link, current-page marking in the navigation, focus moves into the cart and pop-ups and back, reduced motion shows headlines and the mission text without animation.
- **Verified:** build passes. Locally at desktop and phone widths with no console errors: hero, all five steps of the constellation story and the paper flip, guides section, course rows, closing galaxy; Nova charting a pathway from the hero box (opens Skills, lights 6 stars, chat stays open); add to cart, mock checkout, cart empties; Academy filter and search; Journal pop-up; phone menu. On the live site in Chrome: all eight pages load, a wrong address gives the 404 page, Experience turns on and carries across pages, and the hand-tracking runtime and model load from the live site and run a detection frame.
- **Not verified:** hand control with a real camera and hand; how the Experience music sounds; Safari and Firefox; a real phone (only a phone-sized window was used).
- **Known gaps, closed the same day:**
  - The sky can now be moved without a mouse: Shift + arrow keys on the home page, or a sideways swipe on the hero or the closing galaxy on a touch screen (up-and-down still scrolls). The hero hint mentions the keys. Recenter works for all three.
  - While the cart, checkout or a Journal pop-up is open, Tab stays inside it, and focus returns to where it was on closing.
  - Messages at the bottom of the screen stay up longer the longer they are (the hand-control message now shows for about 7 seconds, up from 2).
  - Checked locally with simulated key and touch events, no console errors. Not checked: the swipe on a real touch screen.
- **Next:** Vincent reviews the live preview (TODO "To review on the live preview"). Then fix what he finds and start the second milestone (a real waitlist) once he picks a newsletter service.

## 2026-12-03: handoff from the claude.ai prototype

- **Done:** repository created; BRIEF.md, CLAUDE.md, TODO.md, START-HERE.md and prototype/index.html (version 4) added.
- **Verified:** the prototype was checked in a headless browser at desktop and phone widths with no script errors. Not verified: hand control (never run), the Experience music (never listened to), live agent replies outside claude.ai.
- **Next:** kickoff session. Answer the "Blocking the first build" questions in TODO.md, then port the prototype to the agreed stack as the first milestone.
