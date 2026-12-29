"use client";

import { useRef } from "react";
import { INTERNSHIP, QUIZ } from "@/data/facts";
import { Links } from "@/ui/buttons";
import { Proof } from "@/ui/proof";
import { roll, together } from "../clips";
import { T, inCubic, inOut, mix, outCubic, outQuart, part } from "../timeline";
import { useScene } from "../world";

/** The big screen of the room, in rem: left, top, width, height. The phones stand under it. */
const HOST = [64, 8, 71, 44.4], PHONE = { top: 54.4, w: 16.4, gap: 1.8 }, STRIPS = 24;

/** Quizlike: one game, filmed on five screens at the same moment. */
export function Live() {
  const root = useRef<HTMLElement>(null), strips = useRef<HTMLDivElement>(null), host = useRef<HTMLDivElement>(null), phones = useRef<HTMLDivElement>(null), clips = useRef<HTMLVideoElement[]>([]);

  useScene(root, T.bars, T.lever + 0.5, ({ p }) => {
    const el = root.current!, up = p > T.lead - 0.12, away = part(p, T.lever - 0.12, T.lever + 0.3);
    // the bars of the music grow together into the big screen
    strips.current!.style.visibility = p < T.lead + 0.02 ? "" : "hidden";
    if (p < T.lead + 0.02) [...strips.current!.children].forEach((s, i) => {
      const t = inOut(part(p, T.bars + 0.02 + (i % 5) * 0.022, T.lead - 0.16 + (i % 5) * 0.02)), low = 1.2 + 6 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)), [x, y, w, h] = HOST;
      const wide = mix(1.5, w / STRIPS + 0.06, t), high = mix(low * part(p, T.bars, T.bars + 0.12), h, t) + Math.sin(Math.PI * t) * 12;
      (s as HTMLElement).style.transform = `translate3d(${mix(7.2 + i * 5.45, x + (i * w) / STRIPS, t)}rem, ${mix(90, y + h, t) - high}rem, 0) scale(${wide}, ${high})`;
    });
    host.current!.style.opacity = `${part(p, T.lead - 0.08, T.lead + 0.04)}`; host.current!.style.transform = `translate3d(0, ${-inCubic(away) * 64}rem, 0)`;
    [...phones.current!.children].forEach((e, i) => { const t = outCubic(part(p, T.lead - 0.02 + i * 0.05, T.lead + 0.34 + i * 0.05)), out = inCubic(part(p, T.lever - 0.12 + i * 0.03, T.lever + 0.2 + i * 0.03)); (e as HTMLElement).style.transform = `translate3d(0, ${(1 - t + out) * 44}rem, 0) rotate(${(1 - t) * (i % 2 ? 7 : -7)}deg)`; });
    el.querySelectorAll<HTMLElement>("[data-a]").forEach((e, i) => { const t = outQuart(part(p, T.lead - 0.05 + i * 0.05, T.lead + 0.28 + i * 0.05)), out = part(p, T.lever - 0.14, T.lever + 0.04); e.style.opacity = `${t * (1 - out)}`; e.style.transform = `translate3d(0, ${(1 - t) * 4}rem, 0)`; e.inert = t * (1 - out) < 0.5; });
    roll(clips.current, up && p < T.lever + 0.3, 3.2); if (up) together(clips.current);
  });

  const clip = (name: string, i: number) => <video ref={(e) => { if (e) clips.current[i] = e; }} src={`/video/${name}.mp4`} poster={`/video/${name}.webp`} muted loop playsInline preload="none" />;
  return (
    <section ref={root} className="live chapter" aria-label="Quizlike, live">
      <div className="box">
        <div ref={strips} className="strips" aria-hidden>
          {Array.from({ length: STRIPS }, (_, i) => (
            <i key={i} />
          ))}
        </div>
        <div className="copy">
          <h2 data-a>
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
