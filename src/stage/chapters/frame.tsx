"use client";

import { useEffect, useRef } from "react";
import { GITHUB, MAILTO, NAME } from "@/data/facts";
import { Icon } from "@/ui/icon";
import { CHAPTERS, T, part } from "../timeline";
import { useWorld } from "../world";

/** Which stretches have a light background, so the frame can turn dark. */
const LIGHT: [number, number][] = [[0, 0.7], [T.gather + 0.35, T.grow + 0.22], [T.releases - 0.2, T.lights + 0.3], [T.draw + 0.55, T.draw + 1.5], [T.bars + 0.45, T.lever + 0.2], [T.spin + 0.45, T.work + 0.98]];

/** Always there after the first screen: my name, how to reach me, and where in the page you are. */
export function Frame() {
  const world = useWorld(), root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!world) return;
    let was = "";
    return world.director.watch((p) => {
      const el = root.current!; let here = 0; CHAPTERS.forEach((c, i) => { if (p > c.at - 0.9) here = i; });
      const shown = p > 1.5 && p < T.end - 0.5, light = LIGHT.some(([a, b]) => p >= a && p < b), tight = p > T.desk + 0.1 && p < T.dust, over = p >= T.dust && p < T.bars + 0.3, now = `${here}${shown}${light}${tight}${over}`;
      el.style.setProperty("--far", `${part(p, 0, T.end)}`);
      if (now === was) return; was = now;
      el.toggleAttribute("data-shown", shown); el.toggleAttribute("data-light", light); el.toggleAttribute("data-tight", tight); el.toggleAttribute("data-over", over); el.inert = !shown;
      el.querySelector(".here")!.textContent = here > 0 && here < CHAPTERS.length - 1 ? CHAPTERS[here].name : ""; el.style.setProperty("--hue", CHAPTERS[here].colour);
      el.querySelectorAll(".rail button").forEach((b, i) => b.setAttribute("aria-current", i === here ? "true" : "false"));
    });
  }, [world]);

  return (
    <header ref={root} className="frame">
      <button type="button" className="name" onClick={() => world?.director.go(0)}>
        {NAME}
        <span className="here" aria-hidden />
      </button>
      <nav aria-label="Contact">
        <a href={MAILTO} aria-label="Email Me">
          <Icon name="mail" />
          <span>Email Me</span>
        </a>
        <a href={GITHUB} target="_blank" rel="noreferrer" aria-label="GitHub">
          <Icon name="github" />
          <span>GitHub</span>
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
