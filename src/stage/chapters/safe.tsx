"use client";

import { useRef } from "react";
import { Icon, type IconName } from "@/ui/icon";
import { enter } from "../enter";
import { ASKED, ASKING, HITS, middle, stateAt } from "../locker";
import { T, outQuart, part } from "../timeline";
import { useScene, useWorld } from "../world";

/** What the door shows for each person, in a sentence. */
const SAYS = ["Can hand one in. Cannot see any.", "Can read it, but not touch it.", "Can answer it, and write notes on it.", "Can also take it out, and decide who gets a key."];
/** What someone could try, and how it ends. */
const TRICKS = [["Apply Twice", "Turned Away"], ["Send Hundreds", "Stopped After 3"], ["Make Myself an Admin", "Refused"], ["Copy the Whole List", "Refused"]];
/** The sign on the locker. */
const SIGNS: [IconName, string, boolean][] = [["lock", "Locked", false], ["article", "Look, Don't Touch", true], ["rateReview", "Can Write on It", true], ["key", "Can Take It Out", true], ["block", "Nothing Gets In", false]];
/** The moment in the middle of each person's stretch. */
const REST = ASKED.slice(1).map((a) => a + 0.27);

/** One application in a locker, and five people who want to get at it. The door behind the page shows what each of them gets. */
export function Safe() {
  const root = useRef<HTMLElement>(null), world = useWorld(), list = useRef<HTMLOListElement>(null), sign = useRef<HTMLDivElement>(null), was = useRef(-9);
  useScene(root, T.dive + 0.3, T.publish, ({ p }) => {
    const el = root.current!, gone = part(p, T.gather + 0.02, T.gather + 0.2), now = stateAt(p) - 2;
    enter(el.querySelector<HTMLElement>("h2")!, "flap", p, T.safe - 0.06, 0.4, gone);
    el.querySelectorAll<HTMLElement>("[data-in]").forEach((e, i) => { const t = outQuart(part(p, T.safe + 0.06 + i * 0.05, T.safe + 0.34 + i * 0.05)); e.style.opacity = `${t * (1 - gone)}`; e.style.transform = `perspective(90rem) rotateX(${(1 - t) * -70}deg)`; });
    sign.current!.style.opacity = `${1 - gone}`; sign.current!.style.left = `${72 + (middle(innerWidth / innerHeight)[0] * innerHeight) / 2 / Math.min(innerWidth / 144, innerHeight / 90) - 25}rem`;
    if (now !== was.current) {
      was.current = now; [...sign.current!.children].forEach((e, i) => e.toggleAttribute("data-now", i === now));
      [...list.current!.children].forEach((e, i) => { e.toggleAttribute("data-now", i === now); e.firstElementChild!.setAttribute("aria-pressed", `${i === now}`); });
    }
  });
  return (
    <section ref={root} className="safe chapter" aria-label="Kept safe">
      <div className="box">
        <h2>
          Private
          <br />
          Stays
          <br />
          Private.
        </h2>
        <p className="lead" data-in>
          One application, five people at the door. The database decides who gets what.
        </p>
        <ol ref={list} className="asking" data-in>
          {ASKING.map((a, i) => (
            <li key={a}>
              <button type="button" onClick={() => world.director.go(REST[i], 0.7)}>
                {a}
              </button>
              <div className="answer">
                {i < 4 ? (
                  <p>{SAYS[i]}</p>
                ) : (
                  <ul>
                    {TRICKS.map(([x, y], n) => (
                      <li key={x} style={{ "--hits": `${HITS[n]}s` } as React.CSSProperties}>
                        {x}
                        <b>{y}</b>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          ))}
        </ol>
        <p className="from" data-in>
          From The Fable Club&apos;s staff system, which I run.
        </p>
        <div ref={sign} className="sign" style={{ width: "50rem" }} aria-hidden>
          {SIGNS.map(([icon, text, yes]) => (
            <p key={text} data-no={yes ? undefined : ""}>
              <Icon name={icon} />
              {text}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
