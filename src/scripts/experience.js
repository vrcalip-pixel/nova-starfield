// Experience mode: a brighter galaxy, a slow colour wash, shooting stars (all drawn in sky.js)
// and generated ambient music (Web Audio, below). Sound only ever starts from a click.
import { $, fx, toast } from './state.js';
import { hfStop } from './hands.js';

let AC = null, master = null, verb = null, aTimer = 0, bars = 0;
const CHORDS = [[146.83, 220, 277.18, 329.63, 415.3], [130.81, 196, 246.94, 329.63, 369.99], [110, 164.81, 246.94, 277.18, 369.99], [123.47, 185, 246.94, 311.13, 369.99]];
function tone(f, t0, dur, peak, type, att) {
  const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f; o.detune.value = (Math.random() - 0.5) * 14;
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(peak, t0 + dur * att); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(master); g.connect(verb); o.start(t0); o.stop(t0 + dur + 0.1);
}
function playBar() {
  if (!AC) return; const ch = CHORDS[bars++ % 4], t = AC.currentTime + 0.05;
  tone(ch[0] / 2, t, 10, 0.1, 'sine', 0.3);
  ch.forEach((f, i) => { tone(f, t + i * 0.15, 10, 0.035, 'sine', 0.35); tone(f * 1.003, t + i * 0.15, 10, 0.02, 'triangle', 0.4); });
  const n = 3 + Math.floor(Math.random() * 3);
  for (let i = 0; i < n; i++) { const f = ch[1 + Math.floor(Math.random() * 4)] * (Math.random() < 0.5 ? 2 : 4); tone(f, t + 0.6 + i * (7 / n) + Math.random() * 0.5, 3.2, 0.045, 'sine', 0.02); }
}
function audioStart() {
  try {
    if (!AC) {
      AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = 0; master.connect(AC.destination);
      const len = AC.sampleRate * 4, ir = AC.createBuffer(2, len, AC.sampleRate);
      for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.8); }
      const cvn = AC.createConvolver(); cvn.buffer = ir; const wet = AC.createGain(); wet.gain.value = 0.55; cvn.connect(wet); wet.connect(master); verb = cvn;
    }
    AC.resume(); const t = AC.currentTime; master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(0.7, t + 2.5);
    clearInterval(aTimer); playBar(); aTimer = setInterval(playBar, 8000);
  } catch (e) { toast('Sound is not available here'); }
}
function audioStop() { clearInterval(aTimer); if (!AC) return; const t = AC.currentTime; master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(0, t + 1.2); }

// Puts the page's buttons in step with whether Experience is on. Also runs after each page change.
export function syncExp() {
  const on = !!fx.xpT; document.body.classList.toggle('exp', on);
  const b = $('#xBtn'); if (b) { b.setAttribute('aria-pressed', on); $('#xLbl').textContent = on ? 'Experience on' : 'Experience'; }
  $('#xStop').hidden = !on; $('#hfBtn').hidden = !on; $('#hfNote').hidden = !on;
}
export function setExp(on) { fx.xpT = on ? 1 : 0; syncExp(); if (on) audioStart(); else { audioStop(); hfStop(); } }
export const toggleExp = () => setExp(!fx.xpT);
