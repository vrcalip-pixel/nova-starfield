// Hand control (optional, off until the visitor presses its button). The webcam picture is analysed
// in the browser by MediaPipe and never leaves the device. Point to move the cursor, hold still on a
// control for 0.7 s to select it, make a fist to grab the sky and scroll.
// Ported from the prototype, which follows vrcalip-pixel/ai-program-site. The MediaPipe runtime is
// served by this site (scripts/copy-mediapipe.mjs); the hand model comes from Google's model bucket.
import { $, clamp, ptr, pan, BASE, toast } from './state.js';

class OneEuro {
  constructor(mc = 1, beta = 0.02, dc = 1) { this.mc = mc; this.beta = beta; this.dc = dc; this.x = null; this.dx = 0; this.t = null; }
  al(c, dt) { const tau = 1 / (2 * Math.PI * c); return 1 / (1 + tau / dt); }
  filter(v, t) {
    if (this.x === null) { this.x = v; this.t = t; return v; }
    const dt = Math.max(1e-3, (t - this.t) / 1000); this.t = t; const dr = (v - this.x) / dt, aD = this.al(this.dc, dt); this.dx = aD * dr + (1 - aD) * this.dx;
    const a = this.al(this.mc + this.beta * Math.abs(this.dx), dt); this.x = a * v + (1 - a) * this.x; return this.x;
  }
  reset() { this.x = null; this.t = null; this.dx = 0; }
}
export const HF = { on: false, starting: false, stream: null, hands: null, fx: new OneEuro(), fy: new OneEuro(), seen: false, lastT: -1, lastHand: 0, tx: 0, ty: 0, cx: 0, cy: 0, grab: null, anchor: null, fired: null };
const MODEL = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';
const d2 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const isFist = (lm) => [8, 12, 16, 20].filter((t, i) => d2(lm[t], lm[0]) < d2(lm[[6, 10, 14, 18][i]], lm[0]) * 1.05).length >= 4;
const palmCentre = (lm) => { let x = 0, y = 0; for (const i of [0, 5, 9, 13, 17]) { x += lm[i].x; y += lm[i].y; } return { x: x / 5, y: y / 5 }; };

export async function hfStart() {
  if (HF.on || HF.starting) return;
  if (!navigator.mediaDevices?.getUserMedia || !isSecureContext) { toast('Hand control needs a camera and a secure connection.'); return; }
  HF.starting = true;
  try {
    HF.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 60 } }, audio: false });
    const cam = $('#hfcam'); cam.srcObject = HF.stream; await cam.play();
    const mp = await import('@mediapipe/tasks-vision'), vision = await mp.FilesetResolver.forVisionTasks(BASE + '/mediapipe/wasm');
    const make = (del) => mp.HandLandmarker.createFromOptions(vision, { baseOptions: { modelAssetPath: MODEL, delegate: del }, runningMode: 'VIDEO', numHands: 1, minHandDetectionConfidence: 0.4, minHandPresenceConfidence: 0.4, minTrackingConfidence: 0.4 });
    try { HF.hands = await make('GPU'); } catch (e) { HF.hands = await make('CPU'); }
    HF.on = true; HF.seen = false; HF.lastT = -1; HF.fx.reset(); HF.fy.reset(); $('#hfBtn').setAttribute('aria-pressed', 'true');
    toast('Hand control on. Point to move, hold to select, make a fist to grab the sky. Video stays on your device.');
  } catch (err) {
    console.warn('Hand control failed to start:', err);
    hfStop();
    toast(err?.name === 'NotAllowedError' ? 'The camera is blocked. Allow camera access in your browser to use hand control.' : err?.name === 'NotFoundError' ? 'No camera was found.' : 'Hand control could not load.');
  }
  HF.starting = false;
}
export function hfStop() {
  HF.on = false; if (HF.stream) { HF.stream.getTracks().forEach((t) => t.stop()); HF.stream = null; }
  $('#hfcam').srcObject = null; try { HF.hands && HF.hands.close(); } catch (e) {} HF.hands = null; HF.seen = false; HF.grab = null;
  $('#hfcursor').classList.remove('on'); $('#hfBtn').setAttribute('aria-pressed', 'false');
}
// Called once per frame by the sky's animation loop while hand control is on.
export function hfTick(now) {
  const cam = $('#hfcam'), hc = $('#hfcursor');
  if (HF.seen) { HF.cx += (HF.tx - HF.cx) * 0.45; HF.cy += (HF.ty - HF.cy) * 0.45; ptr.x = HF.cx; ptr.y = HF.cy; ptr.moved = true; hc.style.transform = `translate(${HF.cx.toFixed(1)}px,${HF.cy.toFixed(1)}px)`; }
  if (cam.currentTime === HF.lastT) return; HF.lastT = cam.currentTime;
  let lm = null; try { const r = HF.hands.detectForVideo(cam, now); lm = r && r.landmarks && r.landmarks[0]; } catch (e) { return; }
  if (!lm) { if (HF.seen && now - HF.lastHand > 300) { HF.seen = false; hc.classList.remove('on'); hc.style.setProperty('--p', 0); HF.grab = null; HF.anchor = null; HF.fx.reset(); HF.fy.reset(); } return; }
  HF.lastHand = now; const fist = isFist(lm), palm = palmCentre(lm);
  if (!fist) { const tip = lm[8], R = 0.6, nx = clamp(((1 - tip.x) - (0.5 - R / 2)) / R), ny = clamp((tip.y - (0.5 - R / 2)) / R); HF.tx = HF.fx.filter(nx * innerWidth, now); HF.ty = HF.fy.filter(ny * innerHeight, now); HF.grab = null; }
  else { if (HF.grab) { pan.x -= (palm.x - HF.grab.x) * innerWidth * 1.6; scrollBy(0, -(palm.y - HF.grab.y) * innerHeight * 2.2); } HF.grab = { x: palm.x, y: palm.y }; }
  if (!HF.seen) { HF.seen = true; HF.cx = HF.tx; HF.cy = HF.ty; hc.classList.add('on'); }
  hc.classList.toggle('fist', fist);
  // hold to select: rest on a control for 0.7 s
  const el = fist ? null : document.elementFromPoint(HF.cx, HF.cy)?.closest('a,button,input,.s'); let p = 0;
  if (HF.fired && Math.hypot(HF.cx - HF.fired.x, HF.cy - HF.fired.y) > 70) HF.fired = null;
  if (!el || HF.fired) HF.anchor = null;
  else if (!HF.anchor || HF.anchor.el !== el || Math.hypot(HF.cx - HF.anchor.x, HF.cy - HF.anchor.y) > 26) HF.anchor = { el, x: HF.cx, y: HF.cy, t: now };
  else { p = Math.min(1, (now - HF.anchor.t) / 700); if (p >= 1) { HF.fired = { x: HF.cx, y: HF.cy }; HF.anchor = null; p = 0; if (el.matches('input')) el.focus(); else el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window })); } }
  hc.style.setProperty('--p', p.toFixed(3));
}
export const toggleHands = () => (HF.on ? hfStop() : hfStart());
