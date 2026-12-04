// Shared helpers and the small amount of state the browser scripts pass between each other.
// These scripts load once and stay alive while you move between pages (see Base.astro),
// which is why the sky, the cart and the chat carry on without restarting.
import { navigate } from 'astro:transitions/client';
import { VIEWS } from '../data/site.js';

export const $ = (s) => document.querySelector(s);
export const $$ = (s) => [...document.querySelectorAll(s)];
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = (t) => t * t * (3 - 2 * t);
export const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
};
export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

// Pointer position (also driven by hand control), the sky's drag offset, and the Experience level.
export const ptr = { x: innerWidth / 2, y: innerHeight / 3, moved: false };
export const pan = { x: 0, y: 0, vx: 0, vy: 0 };
export const fx = { xp: 0, xpT: 0 };

// Which page is showing: 'home', 'academy', 'skills', ...
export const view = () => document.body.dataset.view || 'home';
export const hrefFor = (v) => BASE + (v === 'home' ? '/' : `/${v}/`);
export function go(v) { if (!VIEWS.includes(v)) return false; if (v !== view()) navigate(hrefFor(v)); return true; }

let tt;
export function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), Math.min(10000, Math.max(2200, m.length * 65))); } // longer messages stay up long enough to read
