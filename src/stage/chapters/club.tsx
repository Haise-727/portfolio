"use client";

import { useRef, useState } from "react";
import { CLUB } from "@/data/facts";
import { Links } from "@/ui/buttons";
import { T, outQuart, part } from "../timeline";
import { useScene, useWorld } from "../world";
import { Safe } from "./safe";
import { Publish } from "./publish";

/** The Fable Club: an application comes in, is kept safe, and the club's news goes out. */
export function Club() {
  return (
    <>
      <Received />
      <Safe />
      <Publish />
    </>
  );
}

function Received() {
  const root = useRef<HTMLElement>(null), world = useWorld(), [picked, setPicked] = useState(false);
  useScene(root, 2.95, T.safe, ({ p }) => {
    const out = part(p, T.dive, T.dive + 0.3);
    root.current!.querySelectorAll<HTMLElement>("[data-in]").forEach((e, i) => {
      const t = outQuart(part(p, 3 + i * 0.07, 3.4 + i * 0.07));
      e.style.opacity = `${t * (1 - out)}`; e.style.transform = `translate3d(${-out * 8}rem, ${(1 - t) * 5}rem, 0)`;
    });
  });
  return (
    <section ref={root} className="received chapter" aria-label="The Fable Club">
      <div className="box">
        <div className="copy">
          <h2 data-in>
            It lands
            <br />
            at The
            <br />
            Fable Club.
          </h2>
          <p data-in>The staff system of a student club at VIT Chennai. Every application becomes a row that people can sort, answer and never lose.</p>
          <div data-in>
            <Links links={CLUB.links} />
          </div>
          <p className="small" data-in>
            The real screen, with made up people. Click the yellow row to move it on.
          </p>
        </div>
        <button
          type="button"
          className="step"
          aria-label="Move my application to its next step"
          onClick={() => { world.pick(); setPicked(!picked); world.director.nudge(); }}
        />
        <p className="said" aria-live="polite" data-show={picked || undefined}>
          Reviewed. The database wrote down who did it.
        </p>
      </div>
    </section>
  );
}
