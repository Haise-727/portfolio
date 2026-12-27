"use client";

import { useRef } from "react";
import { FIELDS, GITHUB, LINE, MAILTO } from "@/data/facts";
import { Icon } from "@/ui/icon";
import { CHAPTERS } from "../timeline";
import { useScene, useWorld } from "../world";

const BUILT = CHAPTERS.filter((c) => ["club", "devpit", "ashura", "wallsong"].includes(c.id));
const HUES = ["#ffb300", "#d97757", "#ff3d81", "#7d6bff", "#2b50ff", "#18a874"];

const Letters = ({ word, from }: { word: string; from: number }) => (
  <span className="word" aria-hidden>
    {[...word].map((l, i) => (
      <span key={i} className="letter" style={{ "--hue": HUES[(i + from) % HUES.length] } as React.CSSProperties}>
        {l}
      </span>
    ))}
  </span>
);

/** The first screen: a whole short application, printed on the fluid. */
export function Landing() {
  const root = useRef<HTMLElement>(null), world = useWorld();
  useScene(root, 0, 0.1, () => {});

  return (
    <section ref={root} className="landing chapter" data-on="" aria-label="My application">
      <div className="box" data-page="landing">
        <p className="top">My application</p>
        <nav className="contacts" aria-label="Contact">
          <a className="chip" href={MAILTO}>
            <Icon name="mail" />
            Email me
          </a>
          <a className="chip full" href={GITHUB} target="_blank" rel="noreferrer">
            <Icon name="github" />
            Haise-727
          </a>
        </nav>
        <h1 aria-label="Harsha Sakamuri">
          <Letters word="Harsha" from={0} />
          <Letters word="Sakamuri" from={2} />
        </h1>
        <p className="line">{LINE}</p>
        <dl className="fields">
          {FIELDS.map(([a, b]) => (
            <div key={a}>
              <dt>{a}</dt>
              <dd>{b}</dd>
            </div>
          ))}
          <div className="built">
            <dt>Built</dt>
            <dd>
              {BUILT.map((c) => (
                <button key={c.id} type="button" style={{ "--hue": c.colour } as React.CSSProperties} onClick={() => world?.director.go(c.at)}>
                  <i style={{ backgroundColor: c.colour }} />
                  {c.name}
                </button>
              ))}
            </dd>
          </div>
        </dl>
      </div>
      <div className="box over">
        <button type="button" className="start" onClick={() => world?.director.go(1.98, 3.2)}>
          <span>
            Scroll ↓<br />
            to start
          </span>
        </button>
      </div>
    </section>
  );
}
