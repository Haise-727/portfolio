import { ASKED } from "./locker";
import { T } from "./timeline";

const steps = (from: number, to: number, by: number) => Array.from({ length: Math.round((to - from) / by) + 1 }, (_, i) => +(from + i * by).toFixed(3));

/** The moments of the world and the fluid that are saved as pictures, for computers too slow to draw them. */
export const FILMED = [0, ...steps(0.12, 3.4, 0.04), ...steps(3.5, 4, 0.1), ...steps(T.dive, T.safe + 0.02, 0.04), ...steps(T.safe + 0.08, T.safe + 0.5, 0.06), ...ASKED.slice(2).flatMap((a) => [a - 0.02, a + 0.02]), T.gather, ...steps(T.gather + 0.08, T.gather + 0.56, 0.06), ...steps(T.publish + 0.2, T.grow, 0.06), ...steps(T.grow + 0.1, T.releases, 0.1), ...steps(T.lights, T.lights + 0.65, 0.05), ...steps(T.lights + 0.75, T.draw + 1, 0.1), ...steps(T.bars + 0.05, T.bars + 0.65, 0.05), ...steps(T.lead + 0.1, T.lever - 0.1, 0.3), ...steps(T.lever, T.lever + 0.55, 0.05), ...steps(T.lever + 0.8, T.spin, 0.3), ...steps(T.spin + 0.05, T.spin + 0.6, 0.05), ...steps(T.work + 0.6, T.work + 1.3, 0.05), ...steps(T.work + 1.9, T.work + 2.6, 0.05), ...steps(T.sink, T.sink + 0.4, 0.05), ...steps(T.sink + 0.44, T.end - 0.02, 0.04), T.end];
/** Two wide, one high. The stage is as high as the picture, so any window up to that shape fits. */
export const FILM = { w: 1600, h: 800, src: (i: number) => `/film/${String(i).padStart(3, "0")}.webp` };

/** Plays the saved pictures by scroll. */
export function createFilm(canvas: HTMLCanvasElement, loaded: () => void) {
  const c = canvas.getContext("2d")!, pictures: (HTMLImageElement | undefined)[] = [];
  const near = (p: number, only?: boolean) => { let best = 0, gap = 1e9; FILMED.forEach((at, i) => { const d = Math.abs(at - p) + (at > p ? 0.001 : 0); if (d < gap && (!only || pictures[i])) { gap = d; best = i; } }); return best; };
  // every eighth picture first, so there is soon something for every place
  const order = [...new Set([8, 4, 2, 1].flatMap((n) => FILMED.map((_, i) => i).filter((i) => i % n === 0)))];
  let next = 0;
  const load = () => { const i = order[next++]; if (i === undefined) return; const img = new Image(); img.onload = () => { pictures[i] = img; loaded(); load(); }; img.onerror = load; img.src = FILM.src(i); };
  for (let k = 0; k < 4; k++) load();
  let last = -1;
  return {
    draw(p: number) {
      const i = near(p, true), w = innerWidth, h = innerHeight; if (!pictures[i]) return;
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } else if (i === last) return;
      last = i;
      const k = Math.max(Math.min(w / 1440, h / 900) * (900 / FILM.h), w / FILM.w, h / FILM.h);
      c.drawImage(pictures[i]!, (w - FILM.w * k) / 2, (h - FILM.h * k) / 2, FILM.w * k, FILM.h * k);
    },
  };
}
