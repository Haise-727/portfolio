"use client";

import { useRef, useState } from "react";
import { BRIEFS } from "@/data/briefs";
import { BLINDBUILD, CLUB, INTERNSHIP, MORE } from "@/data/facts";
import { Links } from "@/ui/buttons";
import { T, clamp, inCubic, inOut, mix, outCubic, outQuart, part } from "../timeline";
import { useScene, useWorld } from "../world";

/** The three reels, and the four columns they become, in rem: left, top, width, height. */
const REEL = (i: number) => [9.2 + i * 37.2, 41, 35.6, 31], COLUMN = (i: number) => [7.2 + i * 32.6, 24, 31.4, 56];
const NAMES = ["Data", "For", "As"], STRIPS = 8, FILL = 7, FIRST = 4;
/** What looking after the club means. The reels show this before they show a brief. */
const DUTIES = [
  ["Access", "Who gets in", "Four levels, and every change is written down."],
  ["Releases", "What goes live", "Over 200 checks run before anything ships."],
  ["Bad days", "What if it breaks", "Backups, and a written guide to bring it back."],
];
const HUES = [["#d9ecee", "#0d4a53"], ["#0f1f3f", "#e9f0ff"], ["#111111", "#f7f7f5"], ["#ff7a1a", "#111111"]];
const BLUE = "#2b50ff";
/** How long each reel turns after a pull, in seconds. */
const TURN = [1.5, 2.05, 2.6];
/** A few briefs a reel passes on its way. */
const passing = (reel: number, seed: number) => Array.from({ length: FILL }, (_, i) => BRIEFS[(seed * 7 + i * 11 + reel * 5 + 3) % BRIEFS.length][reel]);

/** Blind Build and the club, then the same reels turn on to other projects. */
export function Reels() {
  const root = useRef<HTMLElement>(null), world = useWorld(), strips = useRef<HTMLDivElement>(null), reels = useRef<(HTMLDivElement | null)[]>([]), lever = useRef<HTMLButtonElement>(null), body = useRef<HTMLDivElement>(null);
  const [draw, setDraw] = useState({ from: 11, to: 4, n: 0 }), clock = useRef(9), drag = useRef<number | null>(null), pulled = useRef(0);

  /** Before the first brief is there, a pull does what scrolling does: it turns the reels to it. */
  const pull = () => {
    if (world.director.now().p < T.lever + 0.3) { world.director.go(T.lever + 0.7, 1.6); return false; }
    if (clock.current < TURN[2]) return false;
    clock.current = 0; setDraw((d) => { let to = d.to; while (to === d.to) to = Math.floor(Math.random() * BRIEFS.length); return { from: d.to, to, n: d.n + 1 }; }); world.director.nudge(); return true;
  };

  useScene(root, T.bars, T.sink + 0.62, ({ p, dt }) => {
    const el = root.current!, up = p > T.lead - 0.25, four = inOut(part(p, T.spin, T.spin + 0.5)), turn = part(p, T.spin + 0.04, T.work + 0.05);
    clock.current += dt;
    // the bars of the music grow into three reels
    strips.current!.style.visibility = p < T.lead - 0.02 ? "" : "hidden";
    if (p < T.lead) [...strips.current!.children].forEach((s, i) => {
      const c = Math.floor(i / STRIPS), j = i % STRIPS, [rx, ry, rw, rh] = REEL(c), t = inOut(part(p, T.bars + 0.02 + (i % 5) * 0.022, T.lead - 0.12 + (i % 5) * 0.02)), low = 1.2 + 6 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6));
      const w = mix(1.5, rw / STRIPS + 0.06, t), h = mix(low * part(p, T.bars, T.bars + 0.12), rh, t) + Math.sin(Math.PI * t) * 12, x = mix(7.2 + i * 5.45, rx + (j * rw) / STRIPS, t), foot = mix(90, ry + rh, t);
      (s as HTMLElement).style.transform = `translate3d(${x}rem, ${foot - h}rem, 0) scale(${w}, ${h})`;
    });
    el.toggleAttribute("data-live", up);
    const day = inOut(part(p, T.spin + 0.05, T.work));
    el.style.background = p < T.bars + 0.5 || p > T.sink + 0.42 ? "none" : `linear-gradient(color-mix(in srgb, #e6e7e8 ${day * 100}%, #2c3a31), color-mix(in srgb, #c9cbce ${day * 100}%, #2c3a31))`;

    const said = part(p, T.lead - 0.12, T.lead + 0.2), left = part(p, T.spin - 0.05, T.spin + 0.16);
    el.querySelectorAll<HTMLElement>("[data-a]").forEach((e, i) => { const t = outQuart(part(p, T.lead - 0.14 + i * 0.05, T.lead + 0.24 + i * 0.05)); e.style.opacity = `${t * (1 - left)}`; e.style.transform = `translate3d(0, ${(1 - t) * 4 - left * 3}rem, 0)`; e.inert = left > 0.5; });
    const bye = part(p, T.sink - 0.05, T.sink + 0.12);
    el.querySelectorAll<HTMLElement>("[data-b]").forEach((e, i) => { const t = outQuart(part(p, T.work - 0.25 + i * 0.05, T.work + 0.1 + i * 0.05)); e.style.opacity = `${t * (1 - bye)}`; e.style.transform = `translate3d(0, ${(1 - t) * 4}rem, 0)`; e.inert = t < 0.5; });
    const other = part(p, T.lever + 0.2, T.lever + 0.36), show = (name: string, seen: number) => el.querySelectorAll<HTMLElement>(`[data-${name}]`).forEach((e) => { e.style.opacity = `${seen}`; e.inert = seen < 0.5; });
    show("one", outQuart(part(p, T.lead, T.lead + 0.3)) * (1 - part(p, T.lever + 0.04, T.lever + 0.18))); show("two", other * (1 - left));
    body.current!.style.opacity = `${outCubic(said) * (1 - part(p, T.spin, T.spin + 0.14))}`; body.current!.style.transform = `scale(${mix(0.96, 1, outCubic(said))})`;

    // the lever follows the hand, or springs back
    const s = clock.current, swing = part(p, T.lever, T.lever + 0.45), scrolled = swing < 0.4 ? inOut(swing / 0.4) : 1 - inOut((swing - 0.4) / 0.6);
    const away = drag.current ?? (swing > 0 && swing < 1 ? scrolled : s < 0.32 ? inOut(s / 0.32) : Math.exp(-(s - 0.32) * 6) * Math.cos((s - 0.32) * 13));
    pulled.current = Math.abs(away) < 0.002 ? 0 : away;
    lever.current!.style.setProperty("--pull", `${pulled.current}`);
    lever.current!.style.opacity = `${outCubic(said) * (1 - part(p, T.spin, T.spin + 0.12))}`; lever.current!.style.transform = `translate3d(${part(p, T.spin, T.spin + 0.2) * 12}rem, 0, 0)`;

    reels.current.forEach((r, i) => {
      if (!r) return;
      const a = i < 3 ? REEL(i) : [140, 24, 31.4, 56], b = COLUMN(i); let [x, y, w, h] = a.map((v, k) => mix(v, b[k], four)), radius = 1.8, drop = 0, blue = 0;
      if (i === 3) y += (1 - inOut(part(p, T.spin + 0.12, T.work - 0.05))) * 70;
      if (p > T.sink - 0.02) {
        // three columns fall, the last one folds into the blue button of the next page
        if (i < 3) drop = inCubic(part(p, T.sink - 0.04 + i * 0.035, T.sink + 0.17 + i * 0.035)) * 80;
        else { const f = inOut(part(p, T.sink + 0.02, T.sink + 0.4)); blue = part(p, T.sink, T.sink + 0.2); x = mix(x, 72 - 29.8, f); y = mix(y, 45 - 15.7, f); w = mix(w, 59.6, f); h = mix(h, 31.4, f); radius = mix(1.8, 15.7, f); }
      }
      r.style.transform = `translate3d(${x}rem, ${y + drop}rem, 0)`; r.style.width = `${w}rem`; r.style.height = `${h}rem`; r.style.borderRadius = `${radius}rem`; r.style.setProperty("--blue", `${blue}`);
      r.style.visibility = up ? "" : "hidden"; r.style.opacity = i === 3 && p > T.sink + 0.42 ? "0" : "1";
      // one turn of the lever, on top of the turn that scrolling makes
      const own = r.firstElementChild as HTMLElement, spin = i < 3 ? clamp(s / TURN[i]) : 1, e = 1 - (1 - spin) ** 3.4, over = spin >= 1 ? 0 : Math.sin(Math.PI * clamp((spin - 0.86) / 0.14)) * 0.1;
      const q = outQuart(clamp(turn * 1.12 - i * 0.04)), cells = i < 3 ? FILL : 0;
      const first = outQuart(clamp(part(p, T.lever + 0.12, T.lever + 0.62) * 1.15 - i * 0.05));
      own.style.transform = `translate3d(0, ${i < 3 ? -(first * (FIRST + 1) + q * (cells + 1)) * h : 0}rem, 0)`;
      if (i < 3) own.querySelector<HTMLElement>(".inner")!.style.transform = `translate3d(0, ${-(e * (FILL + 1) + over) * 100}%, 0)`;
      r.style.setProperty("--h", `${h}rem`);
      (own.lastElementChild as HTMLElement).inert = p < T.work - 0.1 || p > T.sink;
    });
    if (s < TURN[2] + 0.4 || drag.current !== null) world.director.nudge();
  });

  const down = (e: React.PointerEvent) => { e.currentTarget.setPointerCapture(e.pointerId); const y = e.clientY, r = Math.min(innerWidth / 144, innerHeight / 90); drag.current = 0;
    const move = (m: PointerEvent) => { drag.current = clamp((m.clientY - y) / r / 17); world.director.nudge(); };
    const up = () => { const far = drag.current ?? 0; drag.current = null; removeEventListener("pointermove", move); if (far > 0.6) { if (pull()) clock.current = 0.32; } else if (far < 0.05) pull(); else { clock.current = 9; world.director.nudge(); } };
    addEventListener("pointermove", move); addEventListener("pointerup", up, { once: true }); };

  return (
    <section ref={root} className="reels chapter" aria-label="Leading, and more work">
      <div className="box">
        <div ref={strips} className="strips" aria-hidden>
          {Array.from({ length: 3 * STRIPS }, (_, i) => (
            <i key={i} />
          ))}
        </div>

        <h2 className="lead-title" data-a>
          I run the software
          <br />
          for a whole club.
        </h2>
        <p className="lead-text" data-one>
          What gets built, who gets access, when it ships, and the written plan for a bad day.
        </p>
        <p className="lead-text" data-two>
          Blind Build was a six hour event with every team online, and it all hung on one lever.
        </p>
        <div ref={body} className="machine" aria-hidden />
        {[0, 1, 2, 3].map((i) => (
          <div key={i} ref={(e) => { reels.current[i] = e; }} className="reel">
            <div className="track">
              {i < 3 && (
                <div className="cell brief duty">
                  <small>{DUTIES[i][0]}</small>
                  <h3>{DUTIES[i][1]}</h3>
                  <p>{DUTIES[i][2]}</p>
                </div>
              )}
              {i < 3 && passing(i, 17).slice(0, FIRST).map((t, k) => (
                <p key={k} className="cell brief" aria-hidden>
                  <small>{NAMES[i]}</small>
                  {t}
                </p>
              ))}
              {i < 3 && (
                <div className="cell window">
                  <div key={draw.n} className="inner">
                    {[BRIEFS[draw.from][i], ...passing(i, draw.n), BRIEFS[draw.to][i]].map((t, k) => (
                      <p key={k} className="cell brief" aria-hidden={k <= FILL || undefined}>
                        <small>{NAMES[i]}</small>
                        {t}
                      </p>
                    ))}
                  </div>
                </div>
              )}
              {i < 3 && passing(i, 40).map((t, k) => (
                <p key={k} className="cell brief" aria-hidden>
                  <small>{NAMES[i]}</small>
                  {t}
                </p>
              ))}
              <Work i={i} />
            </div>
          </div>
        ))}
        <button ref={lever} type="button" className="lever" aria-label="Pull the lever for another brief" onPointerDown={down} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pull(); } }}>
          <i className="rod" />
          <i className="slot" />
          <i className="ball" />
        </button>
        <div className="under" data-one>
          <Links of={CLUB} />
          <p>The Fable Club, site and staff system.</p>
        </div>
        <div className="under" data-two>
          <Links of={BLINDBUILD} />
          <p>Pull the lever. Every team got a brief that no other team could get.</p>
        </div>

        <h2 className="work-title" data-b>
          And when it is quiet, I build.
        </h2>
        <p className="work-text" data-b>
          {INTERNSHIP}
        </p>
      </div>
    </section>
  );
}

function Work({ i }: { i: number }) {
  const w = MORE[i], [back, ink] = HUES[i];
  return (
    <article className="cell work" style={{ background: back, color: ink, "--accent": ink, "--on-accent": back, "--to": BLUE } as React.CSSProperties}>
      <div className="art" data-id={w.id}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {i < 2 ? <img src={`/stage/${w.id}.webp`} alt="" /> : w.id === "orbitguard" ? <p><b>64.5%</b> less computing</p> : <p><b>All your games.</b></p>}
      </div>
      <h3>{w.name}</h3>
      <p>{w.line}</p>
      <ul>
        {w.parts.slice(w.id === "orbitguard" ? 1 : 0).map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
      <Links of={w} />
    </article>
  );
}
