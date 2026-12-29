"use client";

import { useEffect, useRef } from "react";
import { createField } from "../field";
import { loadImage } from "../fluid";
import { T, part } from "../timeline";
import { useWorld } from "../world";

/** Milliseconds a frame may take at the lowest sharpness. Above that the page shows still pictures of the world. */
const SLOW = 30;
/** Where nothing of the world can be seen, so it is not drawn. */
const COVERED: [number, number][] = [[T.desk - 0.02, T.dust]];

/** The world behind everything. It is always a little in motion. */
export function Field() {
  const canvas = useRef<HTMLCanvasElement>(null), world = useWorld();
  useEffect(() => {
    if (!world) return;
    const field = createField(canvas.current!); if (!field) { world.able.say(false); return; }
    let stop = false, ready = false, shown = false;
    (async () => {
      const [studio, irr] = await Promise.all([loadImage("/stage/studio.png"), loadImage("/stage/irr.png")]); if (stop) return;
      field.picture(2, studio); field.picture(3, irr);
      const ms = field.test({ p: 3, time: 0, quality: 0.4, mouse: { x: 0, y: 0, on: 0 }, hit: 9, levels: world.levels, seen: 1 });
      world.able.say(ms < SLOW); if (ms >= SLOW) return; // saved pictures are shown instead
      ready = true; field.prepare();
    })();
    const off = world.director.add({ from: 0, to: T.end, frame: ({ p, time, mouse, level }) => {
      const need = ready && !document.documentElement.dataset.slow && p > 0.11 && p < T.end - 0.12 && !COVERED.some(([a, b]) => p > a && p < b);
      if (need !== shown) { shown = need; canvas.current!.toggleAttribute("data-on", need); }
      if (!need) return;
      field.draw({ p, time, quality: level < 0.5 ? level : 0.5 + level / 2, mouse: { x: (mouse.cx / innerWidth) * 2 - 1, y: (mouse.cy / innerHeight) * 2 - 1, on: mouse.inside ? 1 : 0 }, hit: world.hand.hit, levels: world.levels, seen: part(p, 0.1, 0.12) ? 1 : 0 });
    } });
    return () => { stop = true; off(); };
  }, [world]);
  return <canvas ref={canvas} className="field" aria-hidden />;
}
