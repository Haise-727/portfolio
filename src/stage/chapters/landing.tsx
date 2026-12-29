"use client";

import { useRef } from "react";
import { FACTS, GITHUB, LINE, MAILTO } from "@/data/facts";
import { Icon } from "@/ui/icon";
import { CHAPTERS } from "../timeline";
import { useScene, useWorld } from "../world";

/** Five of the chapters, each with a piece of its own scene. */
const SEE = [["club", "I keep data in order"], ["safe", "I close every door"], ["ship", "I ship on every push"], ["ashura", "I live in Linux"], ["live", "I build for everyone at once"]];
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
    <section ref={root} className="landing chapter" data-on="" aria-label="My Application">
      <div className="box" data-page="landing">
        <p className="top">My Application</p>
        <nav className="contacts" aria-label="Contact">
          <a className="chip" href={MAILTO}>
            <Icon name="mail" />
            Email Me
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
        <dl className="facts">
          {FACTS.map(([a, b]) => (
            <div key={a}>
              <dt>{a}</dt>
              <dd>{b}</dd>
            </div>
          ))}
        </dl>
        <nav className="see" aria-label="What I do">
          {SEE.map(([id, does]) => {
            const c = CHAPTERS.find((x) => x.id === id)!;
            return (
              <button key={id} type="button" onClick={() => world?.director.go(c.at)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/stage/see-${id}.webp`} alt="" />
                <b>{c.name}</b>
                <span>{does}</span>
              </button>
            );
          })}
        </nav>
      </div>
      <div className="box over">
        <button type="button" className="start" onClick={() => world?.director.go(1.98, 3.2)}>
          <span>
            Scroll ↓<br />
            to Start
          </span>
        </button>
      </div>
    </section>
  );
}
