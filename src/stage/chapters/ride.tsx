"use client";

import { useEffect, useRef } from "react";
import { CHAPTERS, clamp, inOut, outCubic } from "../timeline";
import { useWorld } from "../world";

/** Seconds: the colour runs out from the click, the chapters fly past, and the last name opens like a window. */
const COVER = 0.55, OPEN = 0.95, passing = (n: number) => (n < 2 ? 0.3 : Math.min(1.5, 0.55 + n * 0.14));
const light = (hex: string) => [1, 3, 5].reduce((s, i, k) => s + parseInt(hex.slice(i, i + 2), 16) * [0.3, 0.59, 0.11][k], 0) > 135;

/** Carries the visitor to a chapter that is far away, past the names of all the chapters in between. */
export function Ride() {
  const canvas = useRef<HTMLCanvasElement>(null), world = useWorld();
  useEffect(() => {
    if (!world) return;
    const { director } = world, el = canvas.current!, c = el.getContext("2d")!; let raf = 0;
    const near = (p: number) => CHAPTERS.reduce((b, x, i) => (Math.abs(x.at - p) < Math.abs(CHAPTERS[b].at - p) ? i : b), 0);
    const block = (e: Event) => e.preventDefault();
    const end = () => { cancelAnimationFrame(raf); raf = 0; el.removeAttribute("data-on"); removeEventListener("wheel", block); };
    director.carry((to) => {
      if (raf) return;
      const w = innerWidth, h = innerHeight, k = Math.min(devicePixelRatio, 1.5), { mouse } = director, x0 = mouse.inside ? mouse.cx : w / 2, y0 = mouse.inside ? mouse.cy : h / 2;
      const a = near(director.now().p), z = near(to), way = z >= a ? 1 : -1, bands = Array.from({ length: Math.max(1, Math.abs(z - a)) }, (_, i) => CHAPTERS[z - way * (Math.max(1, Math.abs(z - a)) - 1 - i)]), n = bands.length, pass = passing(n);
      el.width = w * k; el.height = h * k; el.setAttribute("data-on", ""); addEventListener("wheel", block, { passive: false });
      const family = getComputedStyle(document.body).fontFamily, font = (px: number) => { c.font = `850 ${px}px ${family}`; c.fontStretch = "expanded"; c.letterSpacing = `${-px * 0.03}px`; };
      font(100); const sizes = bands.map((b) => Math.min((w * 86) / c.measureText(b.name).width, h * 0.62));
      // the point of the last name the window opens from: the middle of the thickest stroke near the centre
      const last = bands[n - 1], size = sizes[n - 1], hole = (() => {
        const m = document.createElement("canvas"); m.width = Math.ceil(w / 4); m.height = Math.ceil(h / 4); const q = m.getContext("2d", { willReadFrequently: true })!; q.scale(0.25, 0.25); q.font = `850 ${size}px ${family}`; q.fontStretch = "expanded"; q.letterSpacing = `${-size * 0.03}px`; q.textAlign = "center"; q.fillText(last.name, w / 2, h / 2 + size * 0.35);
        const d = q.getImageData(0, 0, m.width, m.height).data, solid = (x: number, y: number) => d[(y * m.width + x) * 4 + 3] > 200; let best = [w / 2, h / 2], score = -1e9;
        for (let y = 2; y < m.height - 2; y += 3) for (let x = 2; x < m.width - 2; x += 3) { if (!solid(x, y)) continue; let r = 1; while (r < 40 && solid(x - r, y) && solid(x + r, y) && solid(x, y - r) && solid(x, y + r)) r++; const s = r * 6 - Math.abs(x - m.width / 2) * 0.12 - Math.abs(y - m.height / 2) * 0.2; if (s > score) { score = s; best = [x * 4, y * 4]; } }
        return best;
      })();
      let start = 0, landed = false, was = 0;
      const word = (i: number, y: number, stretch: number) => { font(sizes[i]); c.textAlign = "center"; c.save(); c.translate(w / 2, y); c.scale(1, stretch); c.fillText(bands[i].name, 0, sizes[i] * 0.35); c.restore(); };
      const tick = (time: number) => {
        raf = requestAnimationFrame(tick); start ||= time; const s = (time - start) / 1000; c.setTransform(k, 0, 0, k, 0, 0); c.globalCompositeOperation = "source-over"; c.clearRect(0, 0, w, h);
        if (s < COVER) {
          // a drop of the next colour that runs out from the finger
          const t = s / COVER, r = outCubic(t) * 0.35 * h * t + inOut(t) * Math.hypot(Math.max(x0, w - x0), Math.max(y0, h - y0)) * 1.25; c.fillStyle = bands[0].colour; c.beginPath();
          for (let i = 0; i <= 90; i++) { const g = (i / 90) * Math.PI * 2, e = r * (1 + (0.16 * Math.sin(g * 5 + s * 9) + 0.10 * Math.sin(g * 8 - s * 13)) * (1 - t)); c.lineTo(x0 + Math.cos(g) * e, y0 + Math.sin(g) * e); }
          c.fill(); return;
        }
        if (!landed) { landed = true; director.land(to); }
        const fly = clamp((s - COVER) / pass), pos = outCubic(fly) * n, speed = Math.abs(pos - was); was = pos;
        if (fly < 1) {
          // the first name comes in from outside, the last one stops in the middle
          const s0 = pos - 1;
          for (let i = 0; i < n; i++) {
            const y = (i - s0) * h * way; if (Math.abs(y) > h * 1.02) continue;
            c.fillStyle = bands[i].colour; c.fillRect(0, y - 1, w, h + 2);
          }
          if (s0 < 0) { c.fillStyle = bands[0].colour; c.fillRect(0, way > 0 ? 0 : h * s0 * -1 * way, w, h); c.fillRect(0, 0, w, h * Math.min(1, -s0) + 2); if (way < 0) c.fillRect(0, h * (1 + s0) - 2, w, h); }
          for (let i = 0; i < n; i++) { const y = (i - s0) * h * way; if (Math.abs(y) > h * 1.02) continue; c.fillStyle = light(bands[i].colour) ? "#111" : "#fff"; word(i, y + h / 2, 1 + Math.min(1.1, speed * 5)); }
          return;
        }
        const t = clamp((s - COVER - pass) / OPEN); if (t >= 1) { end(); return; }
        const zoom = Math.exp(5.4 * t * t * (1.6 - 0.6 * t)); c.fillStyle = last.colour; c.fillRect(0, 0, w, h);
        const draw = () => { c.save(); c.translate(hole[0], hole[1]); c.scale(zoom, zoom); c.translate(-hole[0], -hole[1]); font(size); c.textAlign = "center"; c.fillText(last.name, w / 2, h / 2 + size * 0.35); c.restore(); };
        c.globalCompositeOperation = "destination-out"; c.fillStyle = "#000"; draw(); c.globalCompositeOperation = "source-over";
        const still = 1 - clamp(t * 3.2); if (still > 0) { c.globalAlpha = still; c.fillStyle = light(last.colour) ? "#111" : "#fff"; draw(); c.globalAlpha = 1; }
      };
      raf = requestAnimationFrame(tick);
    });
    return () => { director.carry(null); end(); };
  }, [world]);
  return <canvas ref={canvas} className="ride" aria-hidden />;
}
