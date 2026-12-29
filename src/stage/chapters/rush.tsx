"use client";

import { useRef, useState } from "react";
import { BRIEFS } from "@/data/briefs";
import { BLINDBUILD } from "@/data/facts";
import { Links } from "@/ui/buttons";
import { Proof } from "@/ui/proof";
import { enter } from "../enter";
import { T, clamp, inCubic, inOut, outCubic, outQuart, part } from "../timeline";
import { useScene, useWorld } from "../world";

const NAMES = ["Data", "For", "As"], FILL = 7, FIRST = 4;
/** How long each reel turns after a pull, in seconds. */
const TURN = [1.5, 2.05, 2.6];
/** When scrolling pulls the lever, and when the brief stands still. */
const PULL = T.lever + 0.72, STILL = PULL + 0.62;
/** A few briefs a reel passes on its way. */
const passing = (reel: number, seed: number) => Array.from({ length: FILL }, (_, i) => BRIEFS[(seed * 7 + i * 11 + reel * 5 + 3) % BRIEFS.length][reel]);

/** Blind Build: the machine every team pulls at the same moment. */
export function Rush() {
  const root = useRef<HTMLElement>(null), world = useWorld(), machine = useRef<HTMLDivElement>(null), reels = useRef<(HTMLDivElement | null)[]>([]), lever = useRef<HTMLButtonElement>(null);
  const [draw, setDraw] = useState({ from: 11, to: 4, n: 0 }), clock = useRef(9), drag = useRef<number | null>(null);

  /** Before the first brief is there, a pull does what scrolling does: it turns the reels to it. */
  const pull = () => {
    if (world.director.now().p < STILL - 0.2) { world.director.go(STILL + 0.1, 1.6); return false; }
    if (clock.current < TURN[2]) return false;
    clock.current = 0; setDraw((d) => { let to = d.to; while (to === d.to) to = Math.floor(Math.random() * BRIEFS.length); return { from: d.to, to, n: d.n + 1 }; }); world.director.nudge(); return true;
  };

  useScene(root, T.lever - 0.05, T.spin + 0.5, ({ p, dt }) => {
    const el = root.current!, s = (clock.current += dt), out = part(p, T.spin - 0.08, T.spin + 0.12);
    enter(el.querySelector<HTMLElement>("h2")!, "drop", p, T.lever + 0.26, 0.42, out);
    el.querySelectorAll<HTMLElement>("[data-a]").forEach((e, i) => { const t = outQuart(part(p, T.lever + 0.3 + i * 0.05, T.lever + 0.6 + i * 0.05)); e.style.opacity = `${t * (1 - out)}`; e.style.transform = `translate3d(0, ${(1 - t) * 4}rem, 0)`; e.inert = t * (1 - out) < 0.5; });
    const up = outCubic(part(p, T.lever + 0.2, T.lever + 0.6)); machine.current!.style.transform = `translate3d(0, ${(1 - up + inCubic(part(p, T.spin - 0.1, T.spin + 0.2))) * 60}rem, 0)`;
    // the lever follows the hand, or springs back
    const swing = part(p, PULL - 0.14, PULL + 0.3), scrolled = swing < 0.4 ? inOut(swing / 0.4) : 1 - inOut((swing - 0.4) / 0.6);
    const away = drag.current ?? (swing > 0 && swing < 1 ? scrolled : s < 0.32 ? inOut(s / 0.32) : Math.exp(-(s - 0.32) * 6) * Math.cos((s - 0.32) * 13));
    lever.current!.style.setProperty("--pull", `${Math.abs(away) < 0.002 ? 0 : away}`);
    reels.current.forEach((r, i) => {
      if (!r) return;
      const own = r.firstElementChild as HTMLElement, spin = clamp(s / TURN[i]), e = 1 - (1 - spin) ** 3.4, over = spin >= 1 ? 0 : Math.sin(Math.PI * clamp((spin - 0.86) / 0.14)) * 0.1;
      const first = outQuart(clamp(part(p, PULL, STILL) * 1.15 - i * 0.05));
      own.style.transform = `translate3d(0, ${-first * FIRST * 100}%, 0)`;
      own.querySelector<HTMLElement>(".inner")!.style.transform = `translate3d(0, ${-(e * (FILL + 1) + over) * 100}%, 0)`;
    });
    if (s < TURN[2] + 0.4 || drag.current !== null) world.director.nudge();
  });

  const down = (e: React.PointerEvent) => { e.currentTarget.setPointerCapture(e.pointerId); const y = e.clientY, r = Math.min(innerWidth / 144, innerHeight / 90); drag.current = 0;
    const move = (m: PointerEvent) => { drag.current = clamp((m.clientY - y) / r / 17); world.director.nudge(); };
    const up = () => { const far = drag.current ?? 0; drag.current = null; removeEventListener("pointermove", move); if (far > 0.6) { if (pull()) clock.current = 0.32; } else if (far < 0.05) pull(); else { clock.current = 9; world.director.nudge(); } };
    addEventListener("pointermove", move); addEventListener("pointerup", up, { once: true }); };

  return (
    <section ref={root} className="rush chapter" aria-label="Blind Build">
      <div className="box">
        <h2>
          I Handle
          <br />
          the Rush.
        </h2>
        <div className="about" data-a>
          <Proof of={BLINDBUILD}>A six hour build event. Every team pulls for its brief in the same moment, and no two can get the same one.</Proof>
          <Links of={BLINDBUILD} />
        </div>
        <ul className="facts" data-a>
          {BLINDBUILD.parts.map((x) => (
            <li key={x}>{x}.</li>
          ))}
        </ul>
        <div ref={machine} className="machine">
          {[0, 1, 2].map((i) => (
            <div key={i} ref={(e) => { reels.current[i] = e; }} className="reel">
              <div className="track">
                {passing(i, 17).slice(0, FIRST).map((t, k) => (
                  <p key={k} className="cell brief" aria-hidden>
                    <small>{NAMES[i]}</small>
                    {t}
                  </p>
                ))}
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
              </div>
            </div>
          ))}
          <button ref={lever} type="button" className="lever" aria-label="Pull the lever for another brief" onPointerDown={down} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pull(); } }}>
            <i className="rod" />
            <i className="slot" />
            <i className="ball" />
          </button>
        </div>
      </div>
    </section>
  );
}
