"use client";

import { useEffect, useRef, useState } from "react";
import { ART, WALLSONG } from "@/data/facts";
import { SONGS, WALLS } from "@/data/songs";
import { Links } from "@/ui/buttons";
import { Proof } from "@/ui/proof";
import "../bars/bars.css";
import { CHAPTERS, T, TABS, WALLS_AT, WALLS_REST, inOut, mix, outQuart, part } from "../timeline";
import { playTunes } from "../tunes";
import { useScene, useWorld } from "../world";
import { SMALL } from "./walls";

type Bars = { set(v: Record<string, number>): void; tick(dt: number, levels: Float32Array): void; track(t: Record<string, unknown>): void; on(name: string, fn: (v: never) => void): void; workspace(i: number): void; tab(i: number): void; palette(p: Record<string, string>, seconds: number): void; values(): { player: number }; destroy(): void };

/** Ashura has ten workspaces, and this page has ten places to be. */
const PLACES = CHAPTERS.map((c) => c.at);
/** What each tab of the dashboard shows. */
const TOLD = ["The clock, the calendar and the music of my own desktop. Scroll on, or click a tab.", "Every number here is real. It is your browser, measured while you look.", "My other tools, one click away."];
const FILES = ["red-fuji.jpg", "wheat-field.jpg", "great-wave.jpg"];
/** The verse that scrolling reads out, in seconds of the song. */
const VERSE = [19.6, 37.4];

/** The two bars of Ashura, over the picture it has just drawn. The lower one stays for wallsong, and takes the colours of every wallpaper. */
export function Desk() {
  const root = useRef<HTMLElement>(null), place = useRef<HTMLDivElement>(null), world = useWorld();
  const bars = useRef<Bars>(null), tunes = useRef<ReturnType<typeof playTunes>>(null), last = useRef(""), opened = useRef(0), words = useRef<(HTMLDivElement | null)[]>([]);
  const [tab, setTab] = useState(0), [wall, setWall] = useState(0), was = useRef({ tab: 0, wall: 0, dark: null as Record<string, string> | null });

  useEffect(() => {
    if (!world) return;
    let stop = false;
    const wait = setTimeout(async () => {
      const { createBars, COLUMBINA_DARK } = await import("../bars/bars.js");
      if (stop) return;
      const b = createBars(place.current!, { palette: COLUMBINA_DARK, app: "Portfolio", title: "Harsha Sakamuri", art: { cat: "/stage/cat.webp", dance: "/stage/dance.webp", me: "/stage/me.webp" } }) as Bars;
      const { director } = world, inside = () => { const { p } = director.now(); return p > T.dust - 0.2 && p < T.bars + 0.1; };
      b.on("workspace", (i: number) => director.go(PLACES[i])); b.workspace(5);
      b.on("tab", (i: number) => director.go(TABS[i] + 0.25, 0.5));
      was.current = { tab: 0, wall: 0, dark: COLUMBINA_DARK };
      // in wallsong a song belongs to a wallpaper, so another song means going to its wallpaper
      tunes.current = playTunes(b, () => director.nudge(), (n) => { if (!inside()) return false; director.go(n ? WALLS_REST[n - 1] : T.music + 0.35, 0.9); return true; }, inside);
      bars.current = b; director.nudge();
    }, 1400);
    return () => { stop = true; clearTimeout(wait); tunes.current?.end(); bars.current?.destroy(); bars.current = null; };
  }, [world]);

  // the music stops when the visitor leaves the two chapters that show it
  useEffect(() => world?.director.watch((p) => { if (p < T.desk - 0.1 || p > T.bars + 0.3) tunes.current?.pause(); }), [world]);

  useScene(root, T.desk, T.bars + 0.3, ({ p, dt }) => {
    const el = root.current!, b = bars.current;
    const show = (name: string, a: number, z: number) => el.querySelectorAll<HTMLElement>(`[data-${name}]`).forEach((e, i) => {
      const t = outQuart(part(p, a + i * 0.05, a + 0.3 + i * 0.05)) * (1 - part(p, z, z + 0.14)); e.style.opacity = `${t}`; e.style.transform = `translate3d(0, ${(1 - t) * 3}rem, 0)`; e.inert = t < 0.5;
    });
    show("a", T.desk + 0.35, T.music - 0.3); show("b", T.music, T.player + 0.1); show("c", T.song + 0.02, T.bars - 0.06); show("d", T.song + 0.12, T.bars - 0.1); show("credit", T.desk + 0.3, T.player);
    if (!b) return;
    // the tab, the wallpaper, its song and its colours all follow the scroll
    const w = was.current, t = p >= TABS[2] ? 2 : p >= TABS[1] ? 1 : 0, n = WALLS_AT.filter((x) => p >= x).length;
    if (t !== w.tab) { w.tab = t; b.tab(t); setTab(t); }
    if (n !== w.wall) { w.wall = n; b.palette(n ? WALLS[n - 1].palette : w.dark!, 0.5); tunes.current?.select(n); if (n) setWall(n - 1); }
    const v = {
      island: inOut(part(p, T.desk + 0.02, T.desk + 0.35)) * (1 - inOut(part(p, T.dust - 0.1, T.dust + 0.25))),
      open: inOut(part(p, T.desk + 0.3, T.desk + 0.6)) * (1 - inOut(part(p, T.music - 0.3, T.music - 0.05))),
      music: inOut(part(p, T.music - 0.05, T.music + 0.22)) * (1 - inOut(part(p, T.bars + 0.06, T.bars + 0.07))),
      player: inOut(part(p, T.player, T.player + 0.3)) * (1 - inOut(part(p, T.dust - 0.32, T.dust - 0.04))),
    };
    const now = JSON.stringify(v); if (now !== last.current) { last.current = now; b.set(v); }
    if (p > T.player && p < T.dust) tunes.current?.read(mix(VERSE[0], VERSE[1], part(p, T.player + 0.25, T.dust - 0.35)));
    tunes.current?.levels(world.levels); b.tick(dt, world.levels);
    // the words step aside while the big player is open, and one that a click opened closes when the page moves on
    const big = b.values().player; if (big < 0.5 || v.player > 0) opened.current = p; else if (Math.abs(p - opened.current) > 0.3) { b.set({ player: 1 }); b.set({ player: 0 }); }
    words.current.forEach((x) => { if (x) { x.style.opacity = `${1 - Math.min(1, big * 1.6)}`; x.inert = big > 0.5; } });
  });

  const colours = WALLS[wall].palette;
  return (
    <section ref={root} className="desk chapter" aria-label="Ashura's two bars, and wallsong">
      <div className="box">
        <div ref={(e) => { words.current[0] = e; }} className="say">
          <h2 data-a>I Build My Own Tools.</h2>
          <div data-a className="told">
            {TOLD.map((x, i) => (
              <p key={x} data-now={i === tab || undefined}>{x}</p>
            ))}
          </div>
        </div>
        <div ref={(e) => { words.current[1] = e; }} className="say">
          <h2 data-b>Down to the Last Button.</h2>
          <p data-b>Ashura&apos;s music bar. The title is also the seek bar, and the whole bar opens into a player.</p>
        </div>
        <a className="credit" data-credit href={ART.href} target="_blank" rel="noreferrer">Artwork by {ART.by}</a>
        <div ref={(e) => { words.current[2] = e; }} className="song" style={{ "--panel": colours.background, "--in": colours.surface_container, "--soft": colours.on_surface_variant, "--accent": colours.primary, "--on-accent": colours.on_primary, color: colours.on_background } as React.CSSProperties}>
          <div data-c className="card">
            <h2>I Publish Tools People Install.</h2>
            <Proof of={WALLSONG}>Gives every wallpaper its own song. Change the wallpaper and the music follows. Rename or move the picture and its song stays, because wallsong knows a picture by its content.</Proof>
            <pre>
              <span>$ </span>wallsong link {FILES[wall]} &quot;{SONGS[wall + 1].title}.mp3&quot;{"\n"}
              <em>linked {FILES[wall]} -&gt; {SONGS[wall + 1].title}</em>
            </pre>
            <p className="ships">Every push is tested by GitHub Actions. A version tag puts it on PyPI by itself.</p>
            <Links of={WALLSONG} />
          </div>
          {WALLS.map((x, i) => (
            <button key={x.id} type="button" data-d className="paper" aria-pressed={i === wall} style={{ left: `${SMALL.x}rem`, top: `${SMALL.y + i * SMALL.next}rem`, width: `${SMALL.w}rem` }} onClick={() => world.director.go(WALLS_REST[i], 0.9)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/walls/${x.id}-small.webp`} alt="" style={{ height: `${SMALL.h}rem` }} />
              <span><b>{x.name}</b>{x.by}</span>
            </button>
          ))}
        </div>
      </div>
      <div ref={place} className="bars" />
    </section>
  );
}
