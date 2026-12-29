"use client";

import { useEffect, useRef } from "react";
import type { Frame } from "../director";
import { createFluid, loadImage } from "../fluid";
import { createFilm } from "../film";
import { paint } from "../paint";
import { BUTTON, GUARDED, application, ending, hitAt, ATTEMPTS } from "../pull";
import { T, clamp } from "../timeline";
import { useWorld } from "../world";

/** Milliseconds for the smallest picture, above which this computer cannot draw the fluid. */
const SLOW = 40;

/** The words on the pill, set as large as they fit. */
function label(lines: string[], colour: string) {
  const k = 2.4, w = BUTTON.half[0] * 200, h = BUTTON.half[1] * 200, canvas = document.createElement("canvas");
  canvas.width = w * k; canvas.height = h * k;
  const c = canvas.getContext("2d")!; c.scale(k, k); c.fillStyle = colour; c.textAlign = "center"; c.letterSpacing = "-3px";
  let size = 88; const set = () => { c.font = `800 ${size}px ${getComputedStyle(document.body).fontFamily}`; c.fontStretch = "expanded"; };
  set(); while (Math.max(...lines.map((l) => c.measureText(l).width)) > w * 0.8) { size -= 2; set(); }
  lines.forEach((l, i) => c.fillText(l, w / 2, h / 2 + size * 0.35 + (i - (lines.length - 1) / 2) * size * 0.98));
  return canvas;
}

/** The one drawn canvas behind the page: the white fluid, the pill, and the staff screen it lands on. */
export function Fluid() {
  const canvas = useRef<HTMLCanvasElement>(null), screen = useRef<HTMLCanvasElement>(null), world = useWorld();

  useEffect(() => {
    if (!world) return;
    const { director, hand } = world, fluid = createFluid(canvas.current!);
    if (!fluid) return;
    let el = canvas.current!;
    let film: ReturnType<typeof createFilm> | null = null, ready = false, last = "", painted = "", stop = false, on = false;
    const page = (name: string) => document.querySelector<HTMLElement>(`[data-page="${name}"]`);
    const pages = () => {
      const size = `${innerWidth}x${innerHeight}`; if (painted === size) return; painted = size;
      const k = clamp(Math.min(innerWidth / 1440, innerHeight / 900) * Math.min(devicePixelRatio, 2) * 1.25, 1, 2.5);
      for (const name of ["landing", "last"]) { const p = page(name); if (p) { p.style.visibility = "visible"; fluid.texture(name, paint(p, 1440, 900, k)); p.style.visibility = ""; } }
    };
    (async () => {
      const [studio, irr] = await Promise.all([loadImage("/stage/studio.png"), loadImage("/stage/irr.png"), document.fonts.ready]);
      if (stop) return;
      fluid.texture("studio", studio); fluid.texture("irr", irr);
      fluid.texture("start", label(["Scroll ↓", "to start"], "#111111")); fluid.texture("mine", label(["My", "application"], "#111111")); fluid.texture("email", label(["Email me"], "#ffffff"));
      pages();
      // too slow even at its smallest: play saved pictures of it instead
      const able = await world.able.said; if (stop) return;
      if (director.pace((q) => fluid.test(application(0.7, hand), q)) > SLOW || !able || location.hash === "#film") {
        film = createFilm(screen.current!, () => { last = ""; director.nudge(); });
        canvas.current!.removeAttribute("data-on"); director.weak();
        el = screen.current!; document.documentElement.dataset.slow = "on";
      }
      ready = true; last = ""; director.nudge();
      if (film) return;
      for (const n of ["row1", "list1", "row2", "list2"]) { const i = await loadImage(`/stage/${n}.webp`, true); if (stop) return; fluid.texture(n, i); if (n.startsWith("list")) fluid.test(application(2.9, { ...hand, picked: n === "list2" }), 0.4); last = ""; director.nudge(); } // drawn once unseen, so its first real frame is not late
    })();

    const size = () => { painted = ""; last = ""; };
    addEventListener("resize", size);

    const frame = (f: Frame) => {
      const { p, dt, mouse } = f, needed = film ? p < T.desk || p > T.dust : p < T.publish - 0.02 || p > T.sink + 0.42;
      if (needed !== on || (on && !el.hasAttribute("data-on"))) { on = needed; el.toggleAttribute("data-on", on); last = ""; }
      if (!ready || !on) return;
      const ease = (r: number) => 1 - Math.exp(-dt * r);
      // the pill leans to the mouse wherever it rests
      const at = p < 1 ? BUTTON : p < T.end - 1.4 && p > T.safe - 0.2 ? GUARDED : p > T.sink ? BUTTON : null;
      const x = mouse.x / 100, y = -mouse.y / 100, tx = at ? (x - at.pos[0]) / at.half[0] : 0, ty = at ? (y - at.pos[1]) / at.half[1] : 0;
      const near = at && mouse.inside && Math.abs(tx) < 1.4 && Math.abs(ty) < 1.6 ? 1 : 0;
      hand.x += (clamp(tx, -1, 1) - hand.x) * ease(8); hand.y += (clamp(-ty, -1, 1) - hand.y) * ease(8); hand.near += (near - hand.near) * ease(6);
      hand.px = x; hand.py = y; const over = mouse.inside && (p < 1 || p > T.end - 0.3) ? 1 : 0; hand.dent += (over * 0.1 - hand.dent) * ease(5); hand.hit += dt; if (hand.press > 0) hand.press = Math.max(0, hand.press - dt * 3.5);
      if (hand.near < 0.002) hand.near = 0;
      const folds = !film && (p < 1.5 || p > T.end - 1.3); if (folds) hand.time = f.time;
      const shaking = hand.hit < 1.2 || hand.press > 0;
      const now = [p.toFixed(4), f.quality, innerWidth, innerHeight, devicePixelRatio, hand.picked, (hand.x * hand.near).toFixed(3), (hand.y * hand.near).toFixed(3), hand.near.toFixed(3), hand.near ? `${x.toFixed(2)},${y.toFixed(2)}` : 0, shaking || folds ? f.time : 0].join();
      if (now === last) return; // nothing changed, so nothing is drawn
      last = now;
      if (film) { film.draw(p); document.documentElement.dataset.fluid = "on"; return; }
      const sharp = folds ? f.level : f.quality; pages(); fluid.resize(sharp);
      fluid.draw(p < T.publish ? application(p, hand) : ending(p, hand), sharp);
      if (!document.documentElement.dataset.fluid) document.documentElement.dataset.fluid = "on";
    };
    const off = director.add({ from: 0, to: T.end, frame });
    return () => { stop = true; off(); removeEventListener("resize", size); };
  }, [world]);

  return (
    <>
      <canvas ref={canvas} className="fluid" aria-hidden />
      <canvas ref={screen} className="fluid" aria-hidden />
    </>
  );
}

export { hitAt, ATTEMPTS };
