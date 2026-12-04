# Open questions for Vincent

Things only Vincent can answer or do. Remove each line once it is settled, and record the answer in BRIEF.md.

## To review on the live preview

The port is live at https://vrcalip-pixel.github.io/nova-starfield/ . Things only a person can check:

- [ ] Look through every page at desktop and phone widths and say what differs from the prototype in a way he does not like.
- [ ] Try hand control with a real camera: home page, press Experience, then Hand control, allow the camera. Does the ring follow a pointing finger, does holding still select, does a fist grab the sky? (The tracking software loads and runs on the live site; nobody has yet tried it with a hand.)
- [ ] Listen to the Experience music and say what to change.
- [ ] On a real phone or tablet: on the home page, swipe sideways across the galaxy. Does the sky move, and does normal up-and-down scrolling still feel right?

## Domain

- [ ] Is auto-renew on for novastarfield.io at Namecheap? (Registered 2026-11-16 for one year.)
- [ ] When the preview looks right: point novastarfield.io at GitHub Pages. Claude gives the Namecheap steps and changes `astro.config.mjs` (see the comment there).

## Content

- [ ] Who is the first audience: educators, working professionals or institutions?
- [ ] The real first course (title, length, price or free). The eight in the prototype are placeholders.
- [ ] Real membership tiers and prices, or remove Membership until decided. (The prototype's "Most popular" label on Navigator was changed to "Full access": nothing can be most popular before there are members.)
- [ ] Is "A companion to the AI Academy, founded by Dr. Vincent Calip" the wording he wants on The school page?

## Assets

- [ ] Where is the Nova character he designed in Claude Code? (Folder, repo or file.) He wants to try it in the hero.
- [ ] Hero video or imagery from Higgsfield: add credits and generate, or stay with the coded galaxy?

## Product decisions

- [ ] Should the Experience button also turn on the camera, as on aifordigitaltransformation.org? The prototype keeps hand control as a separate opt-in.
- [ ] Agent backend: Voiceflow, or a small serverless proxy to a model API?
- [ ] Newsletter service for the waitlist.
- [ ] How will purchased courses be delivered: a hosted course platform behind this site, or a custom app with accounts?

## Business (outside this repo, but it gates payments)

- [ ] Employer check: LBCC policy and contract on outside business activity and ownership of course material.
- [ ] Entity: LLC or nonprofit. Then tax ID, local business licence, bank account, Stripe.
- [ ] Terms of service, privacy policy and refund policy before any paid enrolment.
