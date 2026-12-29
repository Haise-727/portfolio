"use client";

import { useRef } from "react";
import { GITHUB, INTERNED, MAILTO } from "@/data/facts";
import { Icon } from "@/ui/icon";
import { CHAPTERS } from "../timeline";
import { useScene, useWorld } from "../world";

/** What I do, in one sentence. Every coloured word carries the visitor to the chapter that shows it. */
const SAYS: (string | [id: string, word: string, after: string])[][] = [
  ["I look after", ["club", "databases", ","]],
  [["safe", "security", ","], ["ship", "CI/CD", ","], ["ashura", "Linux", ""]],
  ["and", ["live", "realtime apps", "."]],
];

/** The first screen: my name on a moving cloth, one sentence, and one button. */
export function Landing() {
  const root = useRef<HTMLElement>(null), world = useWorld();
  useScene(root, 0, 0.1, () => {});

  return (
    <section ref={root} className="landing chapter" data-on="" aria-label="My Application">
      <div className="box" data-page="landing">
        <p className="top">My Application</p>
        <p className="top loud">
          <Icon name="volumeUp" />
          <span>Turn Up the Volume</span>
        </p>
        <nav className="contacts" aria-label="Contact">
          <a className="chip" href={MAILTO}>
            <Icon name="mail" />
            Email Me
          </a>
          <a className="chip full" href={GITHUB} target="_blank" rel="noreferrer">
            <Icon name="github" />
            GitHub
          </a>
        </nav>
        <h1 aria-label="Harsha Sakamuri">
          <span aria-hidden>Harsha</span>
          <span aria-hidden>Sakamuri</span>
        </h1>
        <div className="does">
          {SAYS.map((line, i) => (
            <p key={i}>
              {line.map((x) => {
                if (typeof x === "string") return <span key={x}>{x}</span>;
                const c = CHAPTERS.find((k) => k.id === x[0])!;
                return (
                  <span key={x[0]}>
                    <button type="button" style={{ "--hue": c.colour } as React.CSSProperties} onClick={() => world?.director.go(c.at)}>
                      <i aria-hidden />
                      <b>{x[1]}</b>
                    </button>
                    <span>{x[2]}</span>
                  </span>
                );
              })}
            </p>
          ))}
        </div>
        <p className="line">{INTERNED}</p>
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
