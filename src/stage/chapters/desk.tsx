"use client";

import { useEffect, useRef } from "react";
import { WALLSONG } from "@/data/facts";
import { Links } from "@/ui/buttons";
import { Proof } from "@/ui/proof";
import "../bars/bars.css";
import { CHAPTERS, T, inOut, outQuart, part } from "../timeline";
import { playTunes } from "../tunes";
import { useScene, useWorld } from "../world";

type Bars = { set(v: Record<string, number>): void; tick(dt: number, levels: Float32Array): void; track(t: Record<string, unknown>): void; on(name: string, fn: (v: never) => void): void; workspace(i: number): void; values(): { player: number }; destroy(): void };

/** Ashura has ten workspaces, and this page has ten places to be. */
const PLACES = CHAPTERS.map((c) => c.at);
const OPEN = T.desk + 0.55, MUSIC = T.desk + 1.35;

/** The two bars of Ashura, over the picture it has just drawn. The lower one stays for wallsong. */
export function Desk() {
  const root = useRef<HTMLElement>(null), place = useRef<HTMLDivElement>(null), world = useWorld();
  const bars = useRef<Bars>(null), tunes = useRef<ReturnType<typeof playTunes>>(null), last = useRef(""), opened = useRef(0), words = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (!world) return;
    let stop = false;
    const wait = setTimeout(async () => {
      const { createBars, COLUMBINA_DARK } = await import("../bars/bars.js");
      if (stop) return;
      const b = createBars(place.current!, { palette: COLUMBINA_DARK, app: "Portfolio", title: "Harsha Sakamuri", source: "Made by this page", art: { cat: "/stage/cat.webp", dance: "/stage/dance.webp" } }) as Bars;
      b.on("workspace", (i: number) => world.director.go(PLACES[i])); b.workspace(5);
      bars.current = b; tunes.current = playTunes(b, () => world.director.nudge()); world.director.nudge();
    }, 1400);
    return () => { stop = true; clearTimeout(wait); tunes.current?.end(); bars.current?.destroy(); };
  }, [world]);

  // the music stops when the visitor leaves the two chapters that show it
  useEffect(() => world?.director.watch((p) => { if (p < T.desk - 0.1 || p > T.bars + 0.3) tunes.current?.pause(); }), [world]);

  useScene(root, T.desk, T.bars + 0.3, ({ p, dt }) => {
    const el = root.current!, b = bars.current;
    const show = (name: string, a: number, z: number) => el.querySelectorAll<HTMLElement>(`[data-${name}]`).forEach((e, i) => {
      const t = outQuart(part(p, a + i * 0.05, a + 0.3 + i * 0.05)) * (1 - part(p, z, z + 0.16)); e.style.opacity = `${t}`; e.style.transform = `translate3d(0, ${(1 - t) * 3}rem, 0)`; e.inert = t < 0.5;
    });
    show("a", OPEN - 0.1, MUSIC - 0.25); show("b", MUSIC, T.dust - 0.05); show("c", T.song - 0.15, T.bars - 0.05);
    if (!b) return;
    const v = {
      island: inOut(part(p, T.desk + 0.12, T.desk + 0.55)) * (1 - inOut(part(p, T.dust - 0.1, T.dust + 0.3))),
      open: inOut(part(p, OPEN, OPEN + 0.3)) * (1 - inOut(part(p, MUSIC - 0.3, MUSIC - 0.05))),
      music: inOut(part(p, MUSIC - 0.05, MUSIC + 0.25)) * (1 - inOut(part(p, T.bars - 0.05, T.bars + 0.18))),
      player: 0,
    };
    const now = JSON.stringify(v); if (now !== last.current) { last.current = now; b.set(v); }
    tunes.current?.levels(world.levels); b.tick(dt, world.levels);
    // the words step aside while the big player is open
    const big = b.values().player; if (big < 0.5) opened.current = p; else if (Math.abs(p - opened.current) > 0.3) { b.set({ player: 1 }); b.set({ player: 0 }); }
    words.current.forEach((w) => { if (w) { w.style.opacity = `${1 - Math.min(1, big * 1.6)}`; w.inert = big > 0.5; } });
  });

  return (
    <section ref={root} className="desk chapter" aria-label="Ashura's two bars, and wallsong">
      <div className="box">
        <div ref={(e) => { words.current[0] = e; }} className="say">
          <h2 data-a>I Build My Own Tools.</h2>
          <p data-a>Ashura&apos;s top bar holds the clock, calendar, music and system. Its tabs work here too.</p>
        </div>
        <div ref={(e) => { words.current[1] = e; }} className="say">
          <h2 data-b>Down to the Last Button.</h2>
          <p data-b>Ashura&apos;s music bar: the title is also the seek bar. Press play and this page makes the music.</p>
        </div>
        <div ref={(e) => { words.current[2] = e; }} className="song">
          <h2 className="hidden">wallsong</h2>
          <p data-c>
            I Publish Tools
            <br />
            People Install.
          </p>
          <div data-c>
            <Proof of={WALLSONG} />
          </div>
          <ul data-c>
            {WALLSONG.parts.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <div data-c>
            <Links of={WALLSONG} />
          </div>
        </div>
      </div>
      <div ref={place} className="bars" />
    </section>
  );
}
