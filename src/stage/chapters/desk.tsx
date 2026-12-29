"use client";

import { useEffect, useRef, useState } from "react";
import { ART, WALLSONG } from "@/data/facts";
import { SONGS, WALLS } from "@/data/songs";
import { Links } from "@/ui/buttons";
import { Icon } from "@/ui/icon";
import { Proof } from "@/ui/proof";
import "../bars/bars.css";
import { enter } from "../enter";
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
  const letters = useRef<HTMLHeadingElement>(null), [heard, setHeard] = useState<"on" | "off" | "ask">("off");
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

  // the music starts by itself where it is shown, and stops when the visitor leaves. A browser only allows that after a first click or key, so until then the page asks for one
  useEffect(() => {
    if (!world) return;
    let was = "";
    const off = world.director.watch((p) => {
      const t = tunes.current; if (!t) return;
      if (p < T.desk - 0.1 || p > T.bars + 0.3) t.pause(); else if (p > T.desk) t.warm();
      const here = p > T.music - 0.3 && p < T.bars + 0.1, free = navigator.userActivation?.hasBeenActive ?? false;
      if (here && free) t.auto();
      const now = t.playing() ? "on" : t.off() || (free && !t.refused()) ? "off" : "ask"; if (now !== was) { was = now; setHeard(now); }
    });
    const click = () => { tunes.current?.clicked(); world.director.nudge(); };
    addEventListener("click", click); addEventListener("keydown", click);
    return () => { off(); removeEventListener("click", click); removeEventListener("keydown", click); };
  }, [world]);

  useScene(root, T.desk, T.bars + 0.3, ({ p, dt, time }) => {
    const el = root.current!, b = bars.current;
    const show = (name: string, a: number, z: number) => el.querySelectorAll<HTMLElement>(`[data-${name}]`).forEach((e, i) => {
      const t = outQuart(part(p, a + i * 0.05, a + 0.3 + i * 0.05)) * (1 - part(p, z, z + 0.14)); e.style.opacity = `${t}`; e.style.transform = `translate3d(0, ${(1 - t) * 3}rem, 0)`; e.inert = t < 0.5;
    });
    show("a", T.desk + 0.35, T.music - 0.3); show("b", T.music, T.player + 0.1); show("c", T.song + 0.02, T.bars - 0.06); show("d", T.song + 0.12, T.bars - 0.1); show("credit", T.desk + 0.3, T.player);
    enter(el.querySelector<HTMLElement>(".say h2")!, "lift", p, T.desk + 0.32, 0.36, part(p, T.music - 0.34, T.music - 0.2));
    // every letter of the headline is as high as its part of the music is loud
    const aside = inOut(part(p, T.player, T.player + 0.3)), s = el.querySelector<HTMLElement>(".sound")!, there = part(p, T.music - 0.1, T.music + 0.04) * (1 - part(p, T.bars - 0.06, T.bars + 0.08)); s.style.opacity = `${there}`; s.inert = there < 0.5; s.toggleAttribute("data-short", p > T.dust - 0.1); s.style.visibility = there ? "" : "hidden"; const on = inOut(part(p, T.dust - 0.05, T.dust + 0.3)); s.style.transform = `translate3d(${mix(mix(7, 122, aside), 137.4, on)}rem, ${mix(mix(53.4, 22.6, aside), 80.4, on)}rem, 0) translateX(${-100 * aside}%)`;
    const rise = part(p, T.music - 0.12, T.music + 0.2), sink = part(p, T.player + 0.02, T.player + 0.16), playing = tunes.current?.playing();
    [...letters.current!.children].forEach((e, i) => { const up = outQuart(part(rise, i * 0.03, i * 0.03 + 0.45)) * (1 - sink), beat = playing ? world.levels[3 + i * 2] * 0.75 : 0.05 + 0.05 * Math.sin(time * 4 + i * 0.9); (e as HTMLElement).style.transform = `scaleY(${up * (0.9 + beat)})`; }); letters.current!.style.visibility = rise * (1 - sink) > 0 ? "" : "hidden";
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
          <h2>I Build My Own Tools.</h2>
          <div data-a className="told">
            {TOLD.map((x, i) => (
              <p key={x} data-now={i === tab || undefined}>{x}</p>
            ))}
          </div>
        </div>
        <div ref={(e) => { words.current[1] = e; }} className="say">
          <h2 ref={letters} className="loudly" aria-label="Turn Up the Volume.">
            {[..."Turn Up the Volume."].map((x, i) => (
              <span key={i} aria-hidden>{x}</span>
            ))}
          </h2>
          <p data-b>This is Ashura&apos;s music bar, and it really plays. The title is also the seek bar.</p>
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
      <div className="box top">
        <button type="button" className="sound" onClick={() => tunes.current?.toggle()}>
          <Icon name={heard === "on" ? "volumeUp" : "volumeOff"} />
          {heard === "on" ? "Sound On" : heard === "ask" ? <span>Click <span className="any">Anywhere </span>for Sound</span> : "Sound Off"}
        </button>
      </div>
    </section>
  );
}
