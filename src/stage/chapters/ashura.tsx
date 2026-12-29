"use client";

import { useEffect, useRef } from "react";
import { ASHURA } from "@/data/facts";
import { Links } from "@/ui/buttons";
import { createDrawing, edgeOf, rgb } from "../drawing";
import { roll } from "../clips";
import { loadImage } from "../fluid";
import { T, clamp, part } from "../timeline";
import { useScene, useWorld } from "../world";

/** The earth of Red Fuji, the first wallpaper of the next chapter. */
const EARTH = rgb("#7a2a18");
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
  const film = useRef<{ clip: HTMLVideoElement; fresh: boolean; alive: number }>(null);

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
    return () => { stop = true; clearTimeout(wait); removeEventListener("resize", size); film.current?.clip.pause(); film.current = null; };
  }, [world]);

  /** The same picture in motion, from the moment it is finished until it blows away. */
  const move = (p: number, dt: number, level: number) => {
    if (level < 0.62 || document.documentElement.dataset.slow) return 0;
    if (!film.current) {
      const clip = Object.assign(document.createElement("video"), { src: "/video/columbina.mp4", muted: true, loop: true, playsInline: true, preload: "auto" }), own = { clip, fresh: false, alive: 0 };
      const seen = () => { own.fresh = true; clip.requestVideoFrameCallback?.(seen); }; if (clip.requestVideoFrameCallback) clip.requestVideoFrameCallback(seen); else clip.ontimeupdate = seen;
      film.current = own;
    }
    const f = film.current, on = p > T.desk - 0.03 && p < T.dust + 1.1; roll([f.clip], on);
    if (on && f.fresh && f.clip.readyState > 1) { f.fresh = false; pen.current?.texture("live", f.clip); f.alive = Math.max(f.alive, 0.001); last.current = ""; }
    if (f.alive > 0 && f.alive < 1) { f.alive = Math.min(1, f.alive + dt * 1.6); last.current = ""; }
    return on ? f.alive : 0;
  };

  useScene(root, T.draw, T.dust + 1.75, ({ p, dt, quality, level }) => {
    const t = part(p, T.draw, T.desk), drawing = p < T.dust, d = drawing ? t : 0.52 * part(p, T.dust, T.dust + 0.8), alive = move(p, dt, level);
    const away = part(p, T.desk + 0.1, T.desk + 0.35), gone: [number, number] = [part(p, T.dust + 0.55, T.dust + 1.1), part(p, T.dust + 1.08, T.dust + 1.48)];
    const foot = part(p, T.desk + 0.4, T.desk + 0.6) * (1 - part(p, T.dust - 0.1, T.dust));
    const now = `${drawing}${d.toFixed(4)}${away}${foot}${gone}${quality}${innerWidth}x${innerHeight}`;
    if (now !== last.current) { last.current = now; pen.current?.draw(drawing ? 0 : 1, d, quality, EARTH, [1 - away, foot], alive, gone); }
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
              I Live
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
