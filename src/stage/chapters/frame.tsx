"use client";

import { useEffect, useRef } from "react";
import { GITHUB, MAILTO, NAME } from "@/data/facts";
import { Icon } from "@/ui/icon";
import { CHAPTERS, T, part } from "../timeline";
import { useWorld } from "../world";

/** Which stretches have a light background, so the frame can turn dark. */
const LIGHT: [number, number][] = [[0, 2.35], [T.dive + 0.4, T.grow + 0.25], [T.releases - 0.2, T.lights + 0.15], [T.draw + 0.55, T.draw + 1.5], [T.spin + 0.3, T.end + 1]];

/** Always there after the first screen: my name, how to reach me, and where in the page you are. */
export function Frame() {
  const world = useWorld(), root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!world) return;
    let was = "";
    return world.director.watch((p) => {
      const el = root.current!; let here = 0; CHAPTERS.forEach((c, i) => { if (p > c.at - 0.9) here = i; });
      const shown = p > 1.5 && p < T.end - 0.5, light = LIGHT.some(([a, b]) => p >= a && p < b), now = `${here}${shown}${light}`;
      el.style.setProperty("--far", `${part(p, 0, T.end)}`);
      if (now === was) return; was = now;
      el.toggleAttribute("data-shown", shown); el.toggleAttribute("data-light", light); el.inert = !shown;
      el.querySelectorAll(".rail button").forEach((b, i) => b.setAttribute("aria-current", i === here ? "true" : "false"));
    });
  }, [world]);

  return (
    <header ref={root} className="frame">
      <button type="button" className="name" onClick={() => world?.director.go(0)}>
        {NAME}
      </button>
      <nav aria-label="Contact">
        <a href={MAILTO}>
          <Icon name="mail" />
          Email me
        </a>
        <a href={GITHUB} target="_blank" rel="noreferrer">
          <Icon name="github" />
          GitHub
        </a>
      </nav>
      <nav className="rail" aria-label="Chapters">
        {CHAPTERS.map((c) => (
          <button key={c.id} type="button" onClick={() => world?.director.go(c.at)} style={{ "--hue": c.colour } as React.CSSProperties}>
            <span>{c.name}</span>
          </button>
        ))}
      </nav>
    </header>
  );
}
