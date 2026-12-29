"use client";

import { useRef, useState } from "react";
import { hitAt } from "../pull";
import { T, outQuart, part } from "../timeline";
import { useScene, useWorld } from "../world";

/** What someone could try, and the answer of the database in its own words. */
const TRIES: [string, string][] = [
  ["Send It Twice", "duplicate key value violates unique constraint"],
  ["Read the Whole List", "permission denied for table applications"],
  ["Send 400 at Once", "too many applications for this email"],
  ["Make Myself an Admin", "new row violates row-level security policy"],
  ["Remove the Last Owner", "The CMS must keep at least one owner"],
  ["Publish a Broken Page", "stopped by the build, the old site stays up"],
];
const LEVELS: [string, string][] = [
  ["Member", "Reads applications. Changes nothing."],
  ["Creator", "Writes events. Cannot publish them."],
  ["Admin", "Publishes, and answers applicants."],
  ["Owner", "Decides who gets which level."],
];

/** The vault door, with my application behind it. Every try hits the door, and the database says no. */
export function Safe() {
  const root = useRef<HTMLElement>(null), world = useWorld(), rows = useRef<HTMLOListElement>(null), tried = useRef<HTMLElement>(null);
  const [level, setLevel] = useState(0), again = useRef({ i: -1, t: 9 }), seen = useRef(new Set<number>()), clicks = useRef(0);

  useScene(root, T.dive + 0.3, T.publish, ({ p, dt }) => {
    const el = root.current!, gone = part(p, T.gather - 0.12, T.gather + 0.06), click = again.current; let count = 0;
    click.t += dt;
    el.querySelectorAll<HTMLElement>("[data-in]").forEach((e, i) => {
      const t = outQuart(part(p, T.safe - 0.1 + i * 0.04, T.safe + 0.26 + i * 0.04));
      e.style.opacity = `${t * (1 - gone)}`; e.style.transform = `translate3d(${(1 - t) * -5}rem, 0, 0)`;
    });
    [...rows.current!.children].forEach((row, i) => {
      const hit = hitAt(i), mine = click.i === i && click.t < 0.5; if (p > hit) count++;
      const told = Math.max(outQuart(part(p, hit, hit + 0.16)), seen.current.has(i) ? 1 : 0), jolt = Math.max(p > hit ? 1 - part(p, hit, hit + 0.2) : 0, mine ? 1 - click.t * 2 : 0), e = row as HTMLElement;
      e.style.setProperty("--told", `${told}`); e.style.setProperty("--jolt", `${jolt}`); e.toggleAttribute("data-told", told > 0.5);
    });
    tried.current!.textContent = `${count + clicks.current}`;
    if (click.t < 0.6) world.director.nudge();
  });

  const attempt = (i: number) => { again.current = { i, t: 0 }; seen.current.add(i); clicks.current++; world.knock(); world.director.nudge(); };

  return (
    <section ref={root} className="safe chapter" aria-label="Kept safe">
      <div className="box">
        <h2 data-in>
          I Close
          <br />
          Every Door.
        </h2>
        <p className="lead" data-in>
          The Fable Club&apos;s rules live inside the database, so no page can skip one. Go on, try to get in.
        </p>
        <ol ref={rows} className="tries">
          {TRIES.map(([a, b], i) => (
            <li key={a} data-in>
              <button type="button" onClick={() => attempt(i)}>
                {a}
              </button>
              <code>{b}</code>
            </li>
          ))}
        </ol>
        <div className="tally" data-in>
          <p>
            <b ref={tried}>0</b> Tried
          </p>
          <p>
            <b>0</b> Got In
          </p>
        </div>
        <div className="levels" data-in>
          <div role="group" aria-label="Level">
            {LEVELS.map(([n], i) => (
              <button key={n} type="button" aria-pressed={i === level} onClick={() => setLevel(i)}>
                {n}
              </button>
            ))}
          </div>
          <p aria-live="polite">{LEVELS[level][1]}</p>
        </div>
      </div>
    </section>
  );
}
