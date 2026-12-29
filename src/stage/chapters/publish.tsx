"use client";

import { useRef, useState } from "react";
import { CLUB, QUIZ, WALLSONG } from "@/data/facts";
import { Icon } from "@/ui/icon";
import { Links } from "@/ui/buttons";
import { Proof } from "@/ui/proof";
import { roll } from "../clips";
import { enter } from "../enter";
import { T, inOut, mix, outQuart, part } from "../timeline";
import { useScene } from "../world";

/** The four gates of Quizlike's pipeline. */
const GATES: [string, string][] = [
  ["Lint", "The code has to read clean."],
  ["Tests", "The app, the AWS client and the backend."],
  ["Cost Check", "Anything that could cost money stops here."],
  ["Deploy", "Built, then sent out."],
];
/** When the push in the pipe passes each gate. */
const passes = (i: number) => T.publish + ((0.62 + i - 0.3) / 3.9) * (T.grow - 0.1 - T.publish);
type Release = { n: number; note: string };
const RELEASES: Release[] = [{ n: 8, note: "Updated the events page" }, { n: 7, note: "Added a workshop" }, { n: 6, note: "New member photos" }];
/** The push in the pipe, and the frame the site it becomes steps back into, in rem: left, top, width, height, corner. */
const PUSH = [52.8, 49.9, 22, 10, 5], SITE = [58, 17.5, 80, 50, 1.6];
/** The five dots of the club's tree, in the picture of its page (1440 by 900). */
const DOTS = [[928, 444.75], [928, 639], [1114, 279.25], [1302.25, 444.75], [1302.25, 639]];
/** Where a dot of the tree is on the stage once the site has stepped back. */
export const dotOnStage = (i: number) => [SITE[0] + (DOTS[i][0] / 1440) * SITE[2], SITE[1] + (DOTS[i][1] / 900) * SITE[3], (78 / 1440) * SITE[2]];

/** One push goes through the pipe and becomes the live site. Then: every version of it is kept. */
export function Publish() {
  const root = useRef<HTMLElement>(null), site = useRef<HTMLAnchorElement>(null), pic = useRef<HTMLDivElement>(null), gates = useRef<HTMLOListElement>(null), clip = useRef<HTMLVideoElement>(null);
  const [list, setList] = useState(RELEASES), [state, setState] = useState<"live" | "stopped">("live"), next = useRef(9);

  useScene(root, T.gather + 0.15, T.devpit, ({ p }) => {
    const el = root.current!, r = Math.min(innerWidth / 144, innerHeight / 90), full = [72 - innerWidth / r / 2, 45 - innerHeight / r / 2, innerWidth / r, innerHeight / r, 0];
    const grow = inOut(part(p, T.grow, T.grow + 0.45)), back = inOut(part(p, T.releases - 0.3, T.releases + 0.15)), leave = part(p, T.grow - 0.12, T.grow + 0.08), night = inOut(part(p, T.lights, T.lights + 0.35));
    el.querySelectorAll<HTMLElement>("[data-a]").forEach((e, i) => { const t = outQuart(part(p, T.publish - 0.05 + i * 0.05, T.publish + 0.25 + i * 0.05)); e.style.opacity = `${t * (1 - leave)}`; e.style.transform = `translate3d(0, ${(1 - t) * 4}rem, 0)`; e.inert = t * (1 - leave) < 0.5; });
    enter(el.querySelector<HTMLElement>("h2")!, "pipe", p, T.publish - 0.1, 0.42, leave);
    [...gates.current!.children].forEach((e, i) => { (e as HTMLElement).style.setProperty("--done", `${part(p, passes(i), passes(i) + 0.1)}`); e.toggleAttribute("data-now", p > passes(i) - 0.55 && p < passes(i)); });
    const box = PUSH.map((b, i) => mix(mix(b, full[i], grow), SITE[i], back)), s = site.current!;
    // the site is drawn at its final size and only clipped and moved, so nothing is laid out again
    s.style.visibility = p > T.grow - 0.02 ? "" : "hidden"; s.style.transform = `translate3d(${box[0]}rem, ${box[1]}rem, 0) rotate(${(grow - 1) * 4}deg)`; s.style.width = `${box[2]}rem`; s.style.height = `${box[3]}rem`; s.style.borderRadius = `${box[4]}rem`; s.style.setProperty("--night", `${night}`);
    pic.current!.style.opacity = `${part(p, T.grow + 0.12, T.grow + 0.32)}`; pic.current!.style.transform = `translate(-50%, -50%) scale(${Math.max(box[2] / 144, box[3] / 90)})`;
    roll([clip.current!], p > T.releases - 0.2 && p < T.lights - 0.1); clip.current!.style.opacity = `${part(p, T.releases - 0.15, T.releases) * (1 - part(p, T.lights - 0.3, T.lights - 0.12))}`;
    el.querySelectorAll<HTMLElement>("[data-b]").forEach((e, i) => { const t = outQuart(part(p, T.releases + i * 0.05, T.releases + 0.3 + i * 0.05)) * (1 - part(p, T.lights - 0.1, T.lights + 0.06)); e.style.opacity = `${t}`; e.style.transform = `translate3d(0, ${(1 - t) * 4}rem, 0)`; e.inert = t < 0.5; });
  });

  const bring = (r: Release) => { setState("live"); setList((l) => [{ n: next.current++, note: `${r.note.replace(/, again$/, "")}, again` }, ...l].slice(0, 4)); };

  return (
    <section ref={root} className="publish chapter" aria-label="Out to the site">
      <div className="box">
        <h2>
          I Ship on
          <br />
          Every Push.
        </h2>
        <p className="lead" data-a>
          One push, four gates, no hands. If a gate says no, nothing goes out.
        </p>
        <div className="who" data-a>
          <Proof of={QUIZ}>Its AWS pipeline is written as code. Follow the yellow push through it.</Proof>
          <Links of={QUIZ} />
        </div>
        <div className="who second" data-a>
          <Proof of={WALLSONG}>GitHub Actions tests every push. A version tag puts it on PyPI by itself.</Proof>
          <Links of={{ ...WALLSONG, links: WALLSONG.links.slice(1) }} />
        </div>
        <ol ref={gates} className="gates" data-a>
          {GATES.map(([a, b]) => (
            <li key={a}>
              <b>
                {a}
                <i>
                  <Icon name="check" />
                </i>
              </b>
              <span>{b}</span>
            </li>
          ))}
        </ol>
        <div className="releases">
          <h2 data-b>
            I Can Always
            <br />
            Roll Back.
          </h2>
          <p className="lead" data-b>
            Every version of The Fable Club&apos;s site is kept. A bad day is one press away from yesterday.
          </p>
          <ul data-b>
            {list.map((r, i) => (
              <li key={r.n} data-live={!i || undefined}>
                <b>{r.n}</b>
                <span>{r.note}</span>
                {i ? (
                  <button type="button" onClick={() => bring(r)}>
                    <Icon name="undo" />
                    Bring Back
                  </button>
                ) : (
                  <em>Live</em>
                )}
              </li>
            ))}
          </ul>
          <div className="broken" data-b>
            <button type="button" className="button quiet" onClick={() => setState("stopped")}>
              <Icon name="publish" />
              Publish a Broken One
            </button>
            <p aria-live="polite">{state === "stopped" ? `Stopped. The event had no date, so number ${list[0].n} stays up.` : ""}</p>
          </div>
        </div>
        <a ref={site} className="site" href={CLUB.links[0].href} target="_blank" rel="noreferrer" aria-label="Open thefableclub.com">
          <div ref={pic} className="pic">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/stage/club.webp" alt="The home page of thefableclub.com" />
            <video ref={clip} src="/video/club.mp4" muted loop playsInline preload="none" />
          </div>
        </a>
      </div>
    </section>
  );
}
