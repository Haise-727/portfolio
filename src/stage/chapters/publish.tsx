"use client";

import { useRef, useState } from "react";
import { CLUB } from "@/data/facts";
import { Icon } from "@/ui/icon";
import { T, inOut, mix, outQuart, part } from "../timeline";
import { useScene, useWorld } from "../world";

const STEPS: [string, string][] = [
  ["Checked", "Anything missing stops here"],
  ["Saved", "As a new release, never over an old one"],
  ["Built", "Into plain pages, away from the database"],
  ["Live", "In about a minute"],
];
type Release = { n: number; note: string };
const RELEASES: Release[] = [{ n: 8, note: "Updated the events page" }, { n: 7, note: "Added a workshop" }, { n: 6, note: "New member photos" }];
/** The button, and the frame the site steps back into, in rem: left, top, width, height, corner. */
const BUTTON = [7.2, 38, 49, 24, 12], SITE = [58, 17.5, 80, 50, 1.6];
/** The five dots of the club's tree, in the picture of its page (1440 by 900). */
export const DOTS = [[928, 444.75], [928, 639], [1114, 279.25], [1302.25, 444.75], [1302.25, 639]];
/** Where a dot of the tree is on the stage once the site has stepped back. */
export const dotOnStage = (i: number) => [SITE[0] + (DOTS[i][0] / 1440) * SITE[2], SITE[1] + (DOTS[i][1] / 900) * SITE[3], (78 / 1440) * SITE[2]];

export function Publish() {
  const root = useRef<HTMLElement>(null), site = useRef<HTMLAnchorElement>(null), pic = useRef<HTMLDivElement>(null), steps = useRef<HTMLOListElement>(null), world = useWorld();
  const [list, setList] = useState(RELEASES), [state, setState] = useState<"live" | "stopped">("live"), next = useRef(9);

  useScene(root, T.publish - 0.18, T.devpit, ({ p }) => {
    const el = root.current!, r = Math.min(innerWidth / 144, innerHeight / 90), full = [72 - innerWidth / r / 2, 45 - innerHeight / r / 2, innerWidth / r, innerHeight / r, 0];
    const grow = inOut(part(p, T.grow, T.grow + 0.4)), back = inOut(part(p, T.releases - 0.3, T.releases + 0.15)), leave = part(p, T.grow - 0.05, T.grow + 0.12), night = inOut(part(p, T.lights, T.lights + 0.35));
    el.querySelectorAll<HTMLElement>("[data-a]").forEach((e, i) => { const t = outQuart(part(p, T.publish - 0.16 + i * 0.05, T.publish + 0.1 + i * 0.05)); e.style.opacity = `${t * (1 - leave)}`; e.style.transform = `translate3d(0, ${(1 - t) * 4}rem, 0)`; });
    { const t = outQuart(part(p, T.publish - 0.02, T.publish + 0.2)); steps.current!.style.opacity = `${t * (1 - leave)}`; steps.current!.style.transform = `translate3d(0, ${(1 - t) * 6}rem, 0)`; }
    [...steps.current!.children].forEach((e, i) => { const t = part(p, T.publish + 0.1 + i * 0.08, T.publish + 0.16 + i * 0.08); (e as HTMLElement).style.setProperty("--done", `${t}`); (e as HTMLElement).style.opacity = `${mix(0.42, 1, t) * part(p, T.publish, T.publish + 0.1) * (1 - leave)}`; });
    const start = outQuart(part(p, T.publish - 0.05, T.publish + 0.03)), box = BUTTON.map((b, i) => mix(mix(b, full[i], grow), SITE[i], back)), s = site.current!;
    // the button is drawn at its final size and only clipped and moved, so nothing is laid out again
    s.style.transform = `translate3d(${box[0]}rem, ${box[1]}rem, 0)`; s.style.width = `${box[2]}rem`; s.style.height = `${box[3]}rem`; s.style.borderRadius = `${box[4]}rem`;
    s.style.scale = `${mix(0.62, 1, start)}`; s.style.setProperty("--word", `${1 - part(p, T.grow, T.grow + 0.12)}`); s.style.setProperty("--night", `${night}`);
    const cover = Math.max(box[2] / 144, box[3] / 90);
    pic.current!.style.opacity = `${part(p, T.grow + 0.26, T.grow + 0.42)}`; pic.current!.style.transform = `translate(-50%, -50%) scale(${cover})`;
    el.querySelectorAll<HTMLElement>("[data-b]").forEach((e, i) => { const t = outQuart(part(p, T.releases + i * 0.05, T.releases + 0.3 + i * 0.05)) * (1 - part(p, T.lights - 0.05, T.lights + 0.15)); e.style.opacity = `${t}`; e.style.transform = `translate3d(0, ${(1 - t) * 4}rem, 0)`; });
  });

  const bring = (r: Release) => { setState("live"); setList((l) => [{ n: next.current++, note: `${r.note.replace(/, again$/, "")}, again` }, ...l].slice(0, 4)); };

  return (
    <section ref={root} className="publish chapter" aria-label="Out to the site">
      <div className="box">
        <h2 data-a>I run CI/CD.</h2>
        <p className="lead" data-a>
          At The Fable Club one press checks, saves, builds and ships the site.
        </p>
        <ol ref={steps} className="steps">
          {STEPS.map(([a, b]) => (
            <li key={a}>
              <b>{a}</b>
              <span>{b}</span>
            </li>
          ))}
        </ol>
        <div className="releases">
          <h2 data-b>
            I can always
            <br />
            roll back.
          </h2>
          <p className="lead" data-b>
            Every version of the club&apos;s site is kept. A bad day is one press away from yesterday.
          </p>
          <ul data-b>
            {list.map((r, i) => (
              <li key={r.n} data-live={!i || undefined}>
                <b>{r.n}</b>
                <span>{r.note}</span>
                {i ? (
                  <button type="button" onClick={() => bring(r)}>
                    <Icon name="undo" />
                    Bring back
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
              Publish a broken one
            </button>
            <p aria-live="polite">{state === "stopped" ? `Stopped. The event had no date, so number ${list[0].n} stays up.` : ""}</p>
          </div>
        </div>
        <a
          ref={site}
          className="site"
          href={CLUB.links[0].href}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => { if (world.director.now().p < T.grow + 0.3) { e.preventDefault(); world.director.go(T.releases + 0.55, 3); } }}
        >
          <span className="press">
            <Icon name="publish" />
            Publish
          </span>
          <div ref={pic} className="pic">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/stage/club.webp" alt="The home page of thefableclub.com" />
          </div>
        </a>
      </div>
    </section>
  );
}
