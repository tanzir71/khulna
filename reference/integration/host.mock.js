// The smallest host that runs Jonaki on its own. Build the standalone game on this shape, so Open Bengal can take its place.
// It owns the renderer, the loop, the wallet, the needs, the clock, storage and input. The district owns everything about Khulna.
// The same shape as the Chittagong handover's host.mock.js, plus clock.season().
import { makeGeo } from '../lookdev/geo.js';

const YEAR = ['winter', 'spring', 'monsoon', 'autumn'];
export function makeHost({ canvas, uiRoot, prefix = 'jonaki', season = 'monsoon', startMin = 6 * 60 }) {
  const listeners = new Map(), state = { min: startMin, phase: 0.37, money: 800, needs: { energy: 1, fuel: 1 }, log: [] };
  const storage = { getItem: (k) => localStorage.getItem(`${prefix}.${k}`), setItem: (k, v) => localStorage.setItem(`${prefix}.${k}`, v), removeItem: (k) => localStorage.removeItem(`${prefix}.${k}`) };
  return {
    renderer: null,                    // new THREE.WebGLRenderer({ canvas }) in the real build
    uiRoot,
    clock: { now: () => state.min, tidePhase: () => state.phase, season: () => YEAR[(YEAR.indexOf(season) + Math.floor(state.min / (6 * 24 * 60))) % 4] },
    wallet: { money: () => state.money, add: (n, why) => { state.money += n; state.log.push([state.min, n, why]); }, spend: (n, why) => (state.money >= n ? ((state.money -= n), state.log.push([state.min, -n, why]), true) : false) },
    needs: { get: () => ({ ...state.needs }), set: (n) => Object.assign(state.needs, n) },
    storage,
    input: { axis: () => 0, pressed: () => false, held: () => false },
    assets: { url: (p) => `./${p}` },   // standalone: public/khulna/... is served from the site root
    events: { emit: (n, d) => (listeners.get(n) || []).forEach((f) => f(d)), on: (n, f) => { listeners.set(n, [...(listeners.get(n) || []), f]); return () => listeners.set(n, listeners.get(n).filter((g) => g !== f)); } },
    lang: 'en',
    /** standalone only: the loop the host runs. Open Bengal has its own */
    run(district, { stepS = 1 / 60 } = {}) { let acc = 0, last = performance.now(); const tick = (t) => { acc += Math.min(0.25, (t - last) / 1000); last = t; while (acc >= stepS) { district.step(stepS); state.min += stepS; acc -= stepS; } district.render(acc / stepS); requestAnimationFrame(tick); }; requestAnimationFrame(tick); },
  };
}

/** The district's own lens, for the host: where in Khulna a game point is, and back. */
export const geoFrom = (manifest) => makeGeo(manifest.lens);
