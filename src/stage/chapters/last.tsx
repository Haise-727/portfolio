"use client";

import { useRef } from "react";
import { EMAIL, GITHUB, MAILTO, SKILLS } from "@/data/facts";
import { Icon } from "@/ui/icon";
import { T } from "../timeline";
import { useScene, useWorld } from "../world";

/** The last page: the pill has sunk back into the paper and is a button again. */
export function Last() {
  const root = useRef<HTMLElement>(null), world = useWorld();
  useScene(root, T.end - 0.13, T.end, () => {});
  return (
    <section ref={root} className="last chapter" aria-label="Get in touch">
      <div className="box" data-page="last">
        <p className="top">Harsha Sakamuri</p>
        <h2>
          <span>Your Turn</span>
          <span>to Write.</span>
        </h2>
        <p className="line">A database, a server, a Linux box. I would like to look after yours.</p>
        <dl className="facts two">
          {SKILLS.map(([a, b]) => (
            <div key={a}>
              <dt>{a}</dt>
              <dd>{b}</dd>
            </div>
          ))}
        </dl>
        <nav aria-label="More">
          <a className="chip full big" href={GITHUB} target="_blank" rel="noreferrer">
            <Icon name="github" />
            {GITHUB.replace("https://", "")}
          </a>
          <button type="button" className="chip big" onClick={() => print()}>
            <Icon name="print" />
            Print One Page
          </button>
          <button type="button" className="chip big" onClick={() => world.director.go(0)}>
            <Icon name="arrowUpward" />
            Back to the Top
          </button>
        </nav>
        <p className="address">{EMAIL}</p>
      </div>
      <div className="box over">
        <a className="mail" href={MAILTO} aria-label="Email Me" />
      </div>
    </section>
  );
}
