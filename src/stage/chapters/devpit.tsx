"use client";

import { useRef } from "react";
import { DEVPIT } from "@/data/facts";
import { Links } from "@/ui/buttons";
import { Proof } from "@/ui/proof";
import { enter } from "../enter";
import { T, clamp, inOut, mix, outQuart, part } from "../timeline";
import { useScene, useWorld } from "../world";
import { dotOnStage } from "./publish";

/** The screens of the app, and what each one is for. */
const TABS: [string, string][] = [
  ["Repos", "Open a project and its editor, terminal and browser start with it. Close it and the memory comes back."],
  ["Machine", "Containers, open ports, old environments and services that failed, all in one place."],
  ["Models", "Local AI models behind one address, and how much of the graphics card they hold."],
  ["Agents", "Which coding agent is working, and which one is waiting for my answer."],
  ["Disk", "What eats the space, and what can go."],
];
/** Each screen has its own stretch of scroll. Clicking its name goes there. */
const LONG = 0.52, from = (i: number) => T.devpit + 0.42 + i * LONG;
/** The names under the headline, in rem. */
const LIST = { left: 7.2, top: 45.5, h: 5.2 };

/** devpit: everything that runs on my machine, in one window. */
export function Devpit() {
  const root = useRef<HTMLElement>(null), world = useWorld(), dots = useRef<(HTMLElement | null)[]>([]), win = useRef<HTMLDivElement>(null), tabs = useRef<HTMLDivElement>(null), says = useRef<HTMLDivElement>(null), was = useRef(-1);

  useScene(root, T.lights, T.draw + 1.2, ({ p }) => {
    const el = root.current!; el.toggleAttribute("data-live", p > T.devpit - 0.3);
    const now = clamp(Math.floor((p - from(0)) / LONG), 0, TABS.length - 1);
    dots.current.forEach((d, i) => {
      if (!d) return;
      const t = inOut(part(p, T.lights + 0.28 + i * 0.05, T.devpit - 0.02 + i * 0.02)), [x0, y0, size] = dotOnStage(i);
      d.style.transform = `translate3d(${mix(x0, LIST.left + 2, t)}rem, ${mix(y0, LIST.top + (i + 0.5) * LIST.h, t) - Math.sin(Math.PI * t) * 9}rem, 0) scale(${mix(size, 1.3, t)})`; d.style.setProperty("--turned", `${part(t, 0.6, 1)}`);
    });
    enter(el.querySelector<HTMLElement>("h2")!, "typed", p, T.devpit - 0.15, 0.42, 0);
    el.querySelectorAll<HTMLElement>("[data-a]").forEach((e, i) => { const t = outQuart(part(p, T.devpit - 0.15 + i * 0.05, T.devpit + 0.2 + i * 0.05)); e.style.opacity = `${t}`; e.style.transform = `translate3d(0, ${(1 - t) * 4}rem, 0)`; });
    // the window comes up the aisle
    const t = outQuart(part(p, T.devpit - 0.28, T.devpit + 0.34)); win.current!.style.opacity = `${Math.min(1, t * 2)}`; win.current!.style.transform = `perspective(200rem) translate3d(${(1 - t) * 14}rem, ${(1 - t) * 10}rem, ${(t - 1) * 120}rem) rotateY(${(1 - t) * -24 - 3}deg)`;
    [...win.current!.children].forEach((e, i) => { if (i) (e as HTMLElement).style.clipPath = `inset(${(1 - inOut(part(p, from(i) - 0.1, from(i) + 0.08))) * 100}% 0 0 0)`; });
    if (now !== was.current) { was.current = now; [tabs.current!, says.current!].forEach((l) => [...l.children].forEach((e, i) => { e.toggleAttribute("data-now", i === now); if (e.tagName === "BUTTON") e.setAttribute("aria-pressed", `${i === now}`); })); dots.current.forEach((d, i) => d?.toggleAttribute("data-now", i === now)); }
  });

  return (
    <section ref={root} className="devpit chapter" aria-label="devpit">
      <div className="box">
        <h2>
          I Keep Machines
          <br />
          Under Control.
        </h2>
        <div className="about" data-a>
          <Proof of={DEVPIT}>My own app for everything that runs on my computer.</Proof>
        </div>
        <div ref={tabs} className="tabs" data-a role="group" aria-label="Screens of devpit">
          {TABS.map(([n], i) => (
            <button key={n} type="button" onClick={() => world.director.go(from(i) + LONG / 2, 0.7)}>
              {n}
            </button>
          ))}
        </div>
        <div className="code" data-a>
          <Links of={DEVPIT} />
        </div>
        <div ref={win} className="app">
          {TABS.map(([n], i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={n} src={`/stage/devpit-${i + 1}.webp`} alt={`devpit, ${n}`} />
          ))}
        </div>
        <div ref={says} className="says" data-a>
          {TABS.map(([n, text]) => (
            <p key={n}>{text}</p>
          ))}
        </div>
        {TABS.map(([n], i) => (
          <i key={n} ref={(e) => { dots.current[i] = e; }} className="dot" />
        ))}
      </div>
    </section>
  );
}
