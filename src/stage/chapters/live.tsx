"use client";

import { useRef } from "react";
import { INTERNSHIP, QUIZ } from "@/data/facts";
import { WALLS } from "@/data/songs";
import { Links } from "@/ui/buttons";
import { Proof } from "@/ui/proof";
import { roll, together } from "../clips";
import { enter } from "../enter";
import { T, inCubic, inOut, mix, outCubic, outQuart, part } from "../timeline";
import { useScene } from "../world";

/** The big screen of the room, in rem: left, top, width, height. The phones stand under it. */
const HOST = [64, 8, 71, 44.4], PHONE = { top: 54.4, w: 16.4, gap: 1.8 };
/** Where the music bar lies, the same way. */
const BAR = [35.2, 77.8, 73.6, 13.4];

/** Quizlike: one game, filmed on five screens at the same moment. */
export function Live() {
  const root = useRef<HTMLElement>(null), grow = useRef<HTMLDivElement>(null), host = useRef<HTMLDivElement>(null), phones = useRef<HTMLDivElement>(null), clips = useRef<HTMLVideoElement[]>([]);

  useScene(root, T.bars - 0.06, T.lever + 0.5, ({ p }) => {
    const el = root.current!, up = p > T.lead - 0.12, away = part(p, T.lever - 0.12, T.lever + 0.3);
    // the music bar becomes the big screen
    const g = grow.current!.style, t = inOut(part(p, T.bars + 0.06, T.lead - 0.1)), [x, y, w, h] = HOST.map((v, i) => mix(BAR[i], v, t)); g.visibility = p < T.lead + 0.05 ? "" : "hidden";
    if (p < T.lead + 0.05) { g.opacity = `${part(p, T.bars - 0.06, T.bars + 0.04)}`; g.transform = `translate3d(${x}rem, ${y - Math.sin(Math.PI * t) * 5}rem, 0)`; g.width = `${w}rem`; g.height = `${h}rem`; g.borderRadius = `${mix(2, 1.6, t)}rem`; g.backgroundColor = `color-mix(in srgb, #0f2219 ${t * 100}%, ${WALLS[2].palette.surface_container})`; }
    const bow = Math.sin(Math.PI * t) * 5; host.current!.style.opacity = `${part(t, 0.3, 0.7)}`; host.current!.style.transform = `translate3d(${x - HOST[0]}rem, ${y - bow - HOST[1] - inCubic(away) * 64}rem, 0) scale(${w / HOST[2]}, ${h / HOST[3]})`;
    [...phones.current!.children].forEach((e, i) => { const t = outCubic(part(p, T.lead - 0.02 + i * 0.05, T.lead + 0.34 + i * 0.05)), out = inCubic(part(p, T.lever - 0.12 + i * 0.03, T.lever + 0.2 + i * 0.03)); (e as HTMLElement).style.transform = `translate3d(0, ${(1 - t + out) * 44}rem, 0) rotate(${(1 - t) * (i % 2 ? 7 : -7)}deg)`; });
    enter(el.querySelector<HTMLElement>("h2")!, "pop", p, T.lead - 0.08, 0.42, part(p, T.lever - 0.14, T.lever + 0.04));
    el.querySelectorAll<HTMLElement>("[data-a]").forEach((e, i) => { const t = outQuart(part(p, T.lead - 0.05 + i * 0.05, T.lead + 0.28 + i * 0.05)), out = part(p, T.lever - 0.14, T.lever + 0.04); e.style.opacity = `${t * (1 - out)}`; e.style.transform = `translate3d(0, ${(1 - t) * 4}rem, 0)`; e.inert = t * (1 - out) < 0.5; });
    roll(clips.current, up && p < T.lever + 0.3, 3.2); if (up) together(clips.current);
  });

  const clip = (name: string, i: number) => <video ref={(e) => { if (e) clips.current[i] = e; }} src={`/video/${name}.mp4`} poster={`/video/${name}.webp`} muted loop playsInline preload="none" />;
  return (
    <section ref={root} className="live chapter" aria-label="Quizlike, live">
      <div className="box">
        <div ref={grow} className="grow" aria-hidden />
        <div className="copy">
          <h2>
            I Build for
            <br />
            Everyone
            <br />
            at Once.
          </h2>
          <div className="card" data-a>
            <Proof of={QUIZ}>Live quiz games, one big screen for the room and every phone in step with it. {INTERNSHIP}</Proof>
          <ul>
            {QUIZ.parts.map((x) => (
              <li key={x}>{x}.</li>
            ))}
          </ul>
            <Links of={QUIZ} />
          </div>
        </div>
        <div ref={host} className="host" style={{ left: `${HOST[0]}rem`, top: `${HOST[1]}rem`, width: `${HOST[2]}rem`, height: `${HOST[3]}rem` }} role="img" aria-label="The big screen of a live game">
          {clip("quiz-host", 0)}
        </div>
        <div ref={phones} className="phones" style={{ left: `${HOST[0]}rem`, top: `${PHONE.top}rem`, gap: `${PHONE.gap}rem` }} role="img" aria-label="Four players' phones in the same game">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} style={{ width: `${PHONE.w}rem` }}>
              {clip(`quiz-${i}`, i)}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
