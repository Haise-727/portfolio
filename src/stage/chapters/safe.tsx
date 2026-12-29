"use client";

import { useRef } from "react";
import { ASKED, ASKING, stateAt } from "../board";
import { enter } from "../enter";
import { T, outQuart, part } from "../timeline";
import { useScene, useWorld } from "../world";

/** What the board says for each person, in a sentence. */
const SAYS = ["Can send an application. Cannot read a single one.", "Can read it. Cannot change a letter.", "Can also answer it, and write notes.", "Can also decide who is let in, and who goes.", "Every trick is turned away, by the database itself."];
/** The moment in the middle of each person's stretch. */
const REST = ASKED.slice(1).map((a) => a + 0.34);

/** The same application, and five people who ask for it. The board behind the page shows what each one gets. */
export function Safe() {
  const root = useRef<HTMLElement>(null), world = useWorld(), list = useRef<HTMLOListElement>(null), was = useRef(-1);
  useScene(root, T.dive + 0.3, T.publish, ({ p }) => {
    const el = root.current!, gone = part(p, T.gather + 0.02, T.gather + 0.2), now = Math.max(0, stateAt(p) - 2);
    enter(el.querySelector<HTMLElement>("h2")!, "flap", p, T.safe - 0.06, 0.4, gone);
    el.querySelectorAll<HTMLElement>("[data-in]").forEach((e, i) => { const t = outQuart(part(p, T.safe + 0.06 + i * 0.05, T.safe + 0.34 + i * 0.05)); e.style.opacity = `${t * (1 - gone)}`; e.style.transform = `perspective(90rem) rotateX(${(1 - t) * -70}deg)`; });
    if (now !== was.current) { was.current = now; [...list.current!.children].forEach((e, i) => { e.toggleAttribute("data-now", i === now); e.firstElementChild!.setAttribute("aria-pressed", `${i === now}`); }); }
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
          One application, five people asking. The database decides who gets what.
        </p>
        <ol ref={list} className="asking" data-in>
          {ASKING.map((a, i) => (
            <li key={a}>
              <button type="button" onClick={() => world.director.go(REST[i], 0.7)}>
                {a}
              </button>
              <p>{SAYS[i]}</p>
            </li>
          ))}
        </ol>
        <p className="from" data-in>
          From The Fable Club&apos;s staff system, which I run.
        </p>
      </div>
    </section>
  );
}
