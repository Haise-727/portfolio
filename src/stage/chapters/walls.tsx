"use client";

import { useEffect, useRef, useState } from "react";
import { WALLS } from "@/data/songs";
import { T, WALLS_AT, inOut, mix, part, soft } from "../timeline";
import { useScene, useWorld } from "../world";

/** Where the small pictures stand, in rem: left, top, width, height, and the way to the next. They are buttons in the wallsong chapter. */
export const SMALL = { x: 114, y: 9.9, w: 22.4, h: 14, next: 22.2 };

/** wallsong's wallpapers, full size. The next one grows out of its small picture. */
export function Walls() {
  const root = useRef<HTMLElement>(null), walls = useRef<(HTMLDivElement | null)[]>([]), world = useWorld(), [near, setNear] = useState(false);
  // the paintings are large, so they are fetched when the visitor is on the way to them
  useEffect(() => { if (!world || near) return; return world.director.watch((p) => { if (p > T.lights) setNear(true); }); }, [world, near]);
  useScene(root, T.dust - 0.02, T.bars + 0.64, ({ p, time }) => {
    const w = innerWidth, h = innerHeight, u = Math.min(w / 144, h / 90);
    walls.current.forEach((e, i) => {
      if (!e) return;
      const t = i ? inOut(part(p, WALLS_AT[i] - 0.2, WALLS_AT[i] + 0.2)) : 1, x = w / 2 + (SMALL.x + SMALL.w / 2 - 72) * u, y = h / 2 + (SMALL.y + SMALL.h / 2 + i * SMALL.next - 45) * u;
      e.style.visibility = t > 0 ? "" : "hidden"; e.style.clipPath = t < 1 ? `circle(${t * Math.hypot(x, Math.max(y, h - y)) * 1.02}px at ${x}px ${y}px)` : "none";
      const from = i ? WALLS_AT[i] - 0.2 : T.dust; (e.firstElementChild as HTMLElement).style.transform = `scale(${mix(1.1, 1, part(p, from, from + 2.2))})`;
    });
    // they leave behind the same wave the crowd comes in on
    const r = soft(part(p, T.bars, T.bars + 0.6)), s = root.current!.style; if (!r) { s.clipPath = ""; return; }
    const wide = w / h, swell = Math.sin(Math.PI * r), edge = Array.from({ length: 33 }, (_, i) => { const x = (i / 16 - 1) * wide, y = mix(-1.25, 1.3, r) + (0.1 * Math.sin(x * 3 + time * 0.8) + 0.05 * Math.sin(x * 7 - time)) * swell; return `${(i / 32) * 100}% ${(0.5 - y / 2) * 100}%`; });
    s.clipPath = `polygon(${edge.join()}, 100% -60%, 0 -60%)`;
  });
  return (
    <section ref={root} className="walls chapter" aria-hidden>
      {WALLS.map((x, i) => (
        <div key={x.id} ref={(e) => { walls.current[i] = e; }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={near ? `/walls/${x.id}.webp` : undefined} alt="" decoding="async" ref={(e) => { if (near) e?.decode().catch(() => {}); }} style={{ objectPosition: x.at, backgroundColor: x.palette.primary_container }} />
        </div>
      ))}
    </section>
  );
}
