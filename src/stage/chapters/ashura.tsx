"use client";

import { useEffect, useRef } from "react";
import { ASHURA } from "@/data/facts";
import { Links } from "@/ui/buttons";
import { createDrawing, edgeOf, rgb } from "../drawing";
import { loadImage } from "../fluid";
import { T, clamp, mix, part } from "../timeline";
import { useScene, useWorld } from "../world";

/** Deep pink, and the green of the chapter after it. */
const PINK = rgb("#c3124f"), GREEN = rgb("#2c3a31");
/** The big word that the dust leaves behind, drawn at the size of the screen. */
function word(text: string) {
  const u = Math.min(innerWidth / 1440, innerHeight / 900), k = Math.min(devicePixelRatio, 1.5), c = document.createElement("canvas"), w = innerWidth, h = innerHeight;
  c.width = Math.round(w * k); c.height = Math.round(h * k);
  const x = c.getContext("2d")!; x.scale(k, k); x.fillStyle = "#fff"; x.letterSpacing = `${-9 * u}px`;
  x.font = `850 ${262 * u}px ${getComputedStyle(document.body).fontFamily}`; x.fontStretch = "expanded";
  const fit = Math.min(1, (w - 2 * (w / 2 - 648 * u)) / x.measureText(text).width);
  x.font = `850 ${262 * u * fit}px ${getComputedStyle(document.body).fontFamily}`; x.fontStretch = "expanded";
  x.fillText(text, w / 2 - 660 * u, h / 2 + 250 * u);
  return c;
}

const LINES = [
  "Ashura is the desktop I built on Arch Linux and use every day.",
  "It takes its colours from the wallpaper.",
  "This is how it changes one: outline, lines, wash, picture.",
];

/** Ashura draws itself over the page. Every layer brings one more line, set the way that layer is drawn. */
export function Ashura() {
  const root = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null), sheets = useRef<(HTMLDivElement | null)[]>([]), world = useWorld();
  const pen = useRef<ReturnType<typeof createDrawing>>(null), last = useRef("");

  useEffect(() => {
    if (!world) return;
    const d = (pen.current = createDrawing(canvas.current!)); if (!d) return;
    let stop = false;
    // loaded once the first screen is done, one at a time so no frame is late
    const wait = setTimeout(async () => {
      for (const [n, file] of [["shape", "columbina-shape.png"], ["lines", "columbina-lines.webp"], ["wash", "columbina-wash.webp"], ["pic", "columbina.webp"]]) {
        const i = await loadImage(`/stage/${file}`); await new Promise(requestAnimationFrame); if (stop) return;
        d.texture(n, i); i.close(); last.current = ""; world.director.nudge();
      }
      document.fonts.ready.then(() => d.texture("word", word("wallsong")));
    }, 900);
    const size = () => { d.texture("word", word("wallsong")); last.current = ""; };
    addEventListener("resize", size);
    return () => { stop = true; clearTimeout(wait); removeEventListener("resize", size); };
  }, [world]);

  useScene(root, T.draw, T.bars + 0.62, ({ p, quality }) => {
    const t = part(p, T.draw, T.desk), drawing = p < T.dust;
    const d = drawing ? t : p < T.bars ? 0.52 * part(p, T.dust, T.dust + 0.95) : mix(0.52, 1, part(p, T.bars, T.bars + 0.6));
    const away = part(p, T.desk + 0.15, T.desk + 0.4), turn = part(p, T.bars, T.bars + 0.45), ground = PINK.map((v, i) => mix(v, GREEN[i], turn));
    const foot = part(p, T.desk + 0.4, T.desk + 0.6) * (1 - part(p, T.dust - 0.1, T.dust));
    const now = `${drawing}${d.toFixed(4)}${away}${foot}${quality}${innerWidth}x${innerHeight}`;
    if (now !== last.current) { last.current = now; pen.current?.draw(drawing ? 0 : 1, d, quality, ground, [1 - away, foot]); }
    // each sheet of words shows between the edge of its own layer and the edge of the next
    sheets.current.forEach((s, i) => {
      if (!s) return;
      const k = i + 1, on = t > 0 && away < 1, a = edgeOf(k, t, innerWidth, innerHeight), b = i < 3 ? edgeOf(k + 1, t, innerWidth, innerHeight) : [2, 2];
      const x = (v: number) => `${clamp(v, -0.5, 1) * 100}%`;
      s.style.visibility = on && a[0] < 1 ? "" : "hidden";
      s.style.clipPath = `polygon(${x(a[0])} 0, ${x(b[0])} 0, ${x(b[1])} 100%, ${x(a[1])} 100%)`;
      s.style.opacity = `${1 - away}`;
    });
  });

  return (
    <section ref={root} className="ashura chapter" aria-label="Ashura">
      <canvas ref={canvas} aria-hidden />
      {[0, 1, 2, 3].map((k) => (
        <div key={k} ref={(e) => { sheets.current[k] = e; }} className={`sheet s${k + 1}`} aria-hidden={k < 3 || undefined}>
          <div className="box">
            <h2>
              I live
              <br />
              in Linux.
            </h2>
            {LINES.slice(0, k).map((l) => (
              <p key={l}>{l}</p>
            ))}
            {k === 3 && <Links of={ASHURA} />}
          </div>
        </div>
      ))}
    </section>
  );
}
