"use client";

import { useRef, useState } from "react";
import { ATTEMPTS, hitAt } from "../pull";
import { T, inCubic, inOut, mix, outCubic, outQuart, part } from "../timeline";
import { useScene, useWorld } from "../world";

const TRIES: [string, string][] = [
  ["Send it twice", "One each. The database turns the copy away."],
  ["Read the whole list", "The public key can send. It cannot read."],
  ["Send 400 at once", "Three an hour each, 300 an hour in all."],
  ["Make myself an admin", "Nobody can change their own level."],
  ["Remove the last owner", "There is always one left."],
  ["Publish a broken page", "The build stops. The old site stays up."],
];
const LEVELS: [string, string][] = [
  ["Member", "Reads applications. Changes nothing."],
  ["Creator", "Writes events. Cannot publish them."],
  ["Admin", "Publishes, and answers applicants."],
  ["Owner", "Decides who gets which level."],
];
/** The wall, in rem from the left of the stage. */
const WALL = 85, ROWS = 30, GAP = 7.4, AIM = 38;

export function Safe() {
  const root = useRef<HTMLElement>(null), world = useWorld(), chips = useRef<(HTMLButtonElement | null)[]>([]), wall = useRef<HTMLDivElement>(null), tried = useRef<HTMLElement>(null);
  const [level, setLevel] = useState(0), again = useRef({ i: -1, t: 9 }), seen = useRef(new Set<number>()), clicks = useRef(0);

  useScene(root, T.dive + 0.35, T.publish, ({ p, dt }) => {
    const el = root.current!, gone = part(p, T.gather, T.gather + 0.2), click = again.current;
    click.t += dt; let flash = Math.max(0, 1 - click.t * 3) * (click.i < 0 ? 0 : 1), count = 0;
    el.querySelectorAll<HTMLElement>("[data-in]").forEach((e, i) => {
      const t = outQuart(part(p, T.safe - 0.15 + i * 0.06, T.safe + 0.25 + i * 0.06));
      e.style.opacity = `${t * (1 - gone)}`; e.style.transform = `translate3d(0, ${(1 - t) * 4}rem, 0)`;
    });
    wall.current!.style.transform = `scaleY(${outCubic(part(p, T.safe, T.safe + 0.35)) * (1 - inCubic(gone))})`;
    chips.current.forEach((chip, i) => {
      if (!chip) return;
      const hit = hitAt(i), w = chip.offsetWidth / rem(), stop = WALL - w - 7.2, y = ROWS + i * GAP;
      const told = Math.max(part(p, hit + 0.12, hit + 0.3), seen.current.has(i) ? 1 : 0);
      // it waits at home, runs at the wall, and comes back with its answer: scrolling and a click do the same thing
      const born = outQuart(part(p, T.safe - 0.05 + i * 0.03, T.safe + 0.24 + i * 0.03));
      let x: number, top: number, squash = 0;
      if (p < hit) { const t = inCubic(part(p, hit - 0.3, hit)); x = mix(0, stop, t); top = mix(y + (1 - born) * 5, AIM, t); }
      else { const t = outCubic(part(p, hit, hit + 0.26)); x = mix(stop, 0, t); top = mix(AIM, y, inOut(part(p, hit + 0.02, hit + 0.28))); squash = Math.max(0, 1 - part(p, hit, hit + 0.06)); count++; }
      chip.style.opacity = `${born}`; chip.toggleAttribute("data-done", p > hit - 0.3 || (click.i === i && click.t < 0.9)); chip.style.zIndex = Math.abs(p - hit) < 0.32 ? "2" : "";
      flash = Math.max(flash, p >= hit ? 1 - part(p, hit, hit + 0.2) : 0);
      // a click runs the same try once more
      if (click.i === i && click.t < 0.9 && (p > hit + 0.3 || p < hit - 0.3)) {
        const go = inCubic(Math.min(1, click.t / 0.28)), home = outCubic(Math.min(1, Math.max(0, click.t - 0.28) / 0.45));
        x = mix(stop * go, 0, home); top = mix(mix(y, AIM, go), y, inOut(home)); squash = click.t > 0.28 ? Math.max(0, 1 - (click.t - 0.28) * 12) : 0;
        if (click.t >= 0.28 && click.t - dt < 0.28) { world.hand.hit = 0; seen.current.add(i); }
      }
      // at the end they all slide into one black button
      const g = inOut(part(p, T.gather + 0.04 + i * 0.012, T.publish - 0.03));
      x = mix(x, 31.7 - 7.2 - w / 2, g); top = mix(top, 47.4, g);
      chip.style.transform = `translate3d(${x}rem, ${top}rem, 0) scale(${1 - squash * 0.12}, ${1 + squash * 0.14})`;
      chip.style.setProperty("--ink", `${1 - part(p, T.gather, T.gather + 0.18)}`);
      const why = chip.nextElementSibling as HTMLElement;
      why.style.opacity = `${told * (1 - gone)}`; why.style.transform = `translate3d(${(1 - outCubic(told)) * 2}rem, ${y}rem, 0)`;
    });
    wall.current!.style.setProperty("--flash", `${flash}`);
    tried.current!.textContent = `${count + clicks.current}`;
    if (click.t < 1.4) world.director.nudge();
  });

  return (
    <section ref={root} className="safe chapter" aria-label="Kept safe">
      <div className="box">
        <h2 data-in>Now try to break in.</h2>
        <p className="lead" data-in>
          Every rule lives in the database, so no page can skip one.
        </p>
        {TRIES.map(([a, b], i) => (
          <div key={a}>
            <button type="button" className="try" ref={(e) => { chips.current[i] = e; }} onClick={() => { again.current = { i, t: 0 }; clicks.current++; world.director.nudge(); }}>
              <span>{a}</span>
            </button>
            <p className="why">{b}</p>
          </div>
        ))}
        <div ref={wall} className="wall" aria-hidden />
        <div className="tally" data-in>
          <p>
            <b ref={tried}>0</b> tried
          </p>
          <p className="zero">
            <b>0</b> got in
          </p>
        </div>
        <div className="levels" data-in>
          <p>Four levels, checked on every request</p>
          <div role="group" aria-label="Level">
            {LEVELS.map(([n], i) => (
              <button key={n} type="button" aria-pressed={i === level} onClick={() => setLevel(i)}>
                {n}
              </button>
            ))}
          </div>
          <p aria-live="polite">{LEVELS[level][1]}</p>
        </div>
        <p className="tests" data-in>
          <b>200+</b> automatic checks keep it that way.
        </p>
      </div>
    </section>
  );
}

/** Pixels in one rem: the stage scales with the window. */
const rem = () => Math.min(innerWidth / 144, innerHeight / 90);
export { ATTEMPTS };
