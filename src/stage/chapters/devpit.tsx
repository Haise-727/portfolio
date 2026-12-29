"use client";

import { useRef, useState } from "react";
import { DEVPIT } from "@/data/facts";
import { AGENTS, FIRST, REPOS } from "@/data/repos";
import { Links } from "@/ui/buttons";
import { Proof } from "@/ui/proof";
import { Icon } from "@/ui/icon";
import { T, inOut, mix, outQuart, part } from "../timeline";
import { useScene, useWorld } from "../world";
import { dotOnStage } from "./publish";

/** The cards along the foot of the stage, in rem. */
const CARD = { left: 7.2, top: 67.4, w: 25.2, gap: 0.9 };
const cardX = (i: number) => CARD.left + i * (CARD.w + CARD.gap);
const HUE = { working: "#6fe3a5", needs: "#ffb648", done: "#b9c3ff" };
const SAY = { working: "working", needs: "needs you", done: "finished" };
const OPEN = T.devpit + 0.35, REST = T.devpit + 1.25;
type State = "open" | "resting" | "closed";
const START: State[] = ["closed", "resting", "closed", "resting", "closed"];

/** devpit: my repos and the coding agents in them, run from one place. */
export function Devpit() {
  const root = useRef<HTMLElement>(null), world = useWorld(), dots = useRef<(HTMLElement | null)[]>([]), wins = useRef<HTMLDivElement>(null);
  const [states, setStates] = useState<State[]>(START), [chosen, setChosen] = useState(FIRST), [agents, setAgents] = useState(AGENTS), [byHand, setByHand] = useState(false);
  const shown = useRef(0), was = useRef(false);

  // scrolling opens one repo and puts it away again, a click takes over from there
  const scripted = useRef<State>("closed");
  const state = states[chosen];

  useScene(root, T.lights, T.draw + 1.2, ({ p, dt }) => {
    const el = root.current!, inside = p > T.devpit - 0.1;
    el.toggleAttribute("data-live", inside);
    dots.current.forEach((d, i) => {
      if (!d) return;
      const t = inOut(part(p, T.lights + 0.28 + i * 0.05, T.devpit - 0.02 + i * 0.02)), [x0, y0, size] = dotOnStage(i), x1 = cardX(i) + 2.6, y1 = CARD.top + 3.05;
      const x = mix(x0, x1, t), y = mix(y0, y1, t) - Math.sin(Math.PI * t) * 9;
      d.style.transform = `translate3d(${x}rem, ${y}rem, 0) scale(${mix(size, 1.3, t)})`; d.style.setProperty("--turned", `${part(t, 0.6, 1)}`);
    });
    el.querySelectorAll<HTMLElement>(".repo").forEach((c, i) => { const t = outQuart(part(p, T.devpit - 0.22 + i * 0.04, T.devpit + 0.14 + i * 0.04)); c.style.opacity = `${t}`; c.style.transform = `translate3d(0, ${(1 - t) * 6}rem, 0)`; });
    const two = part(p, REST - 0.04, REST + 0.12);
    el.querySelectorAll<HTMLElement>("[data-a]").forEach((e, i) => { const t = outQuart(part(p, T.devpit - 0.1 + i * 0.05, T.devpit + 0.25 + i * 0.05)); e.style.opacity = `${t * (1 - two)}`; e.style.transform = `translate3d(0, ${(1 - t) * 4 - two * 3}rem, 0)`; e.inert = two > 0.5; });
    el.querySelectorAll<HTMLElement>("[data-b]").forEach((e, i) => { const t = outQuart(part(p, REST + 0.08 + i * 0.04, REST + 0.4 + i * 0.04)); e.style.opacity = `${t}`; e.style.transform = `translate3d(0, ${(1 - t) * 4}rem, 0)`; e.inert = t < 0.5; });

    const want: State = p > OPEN && p < REST ? "open" : p >= REST ? "resting" : "closed";
    if (want !== scripted.current) { scripted.current = want; setByHand(false); setChosen(FIRST); setStates(START.map((s, i) => (i === FIRST ? want : s))); }
    // the windows come out of the card and go back into it: by scroll, or by the clock after a click
    const goal = byHand ? (state === "open" && two < 0.5 ? 1 : 0) : inOut(part(p, OPEN, OPEN + 0.4)) * (1 - inOut(part(p, REST - 0.2, REST + 0.12)));
    shown.current = byHand ? shown.current + (goal - shown.current) * (1 - Math.exp(-dt * 9)) : goal;
    if (byHand && Math.abs(goal - shown.current) > 0.002) world.director.nudge();
    const at = cardX(chosen) + CARD.w / 2;
    [...wins.current!.children].forEach((w, i) => {
      const e = w as HTMLElement, x = [55, 95.5, 74][i], y = [12.5, 9, 36][i], q = Math.min(1, Math.max(0, shown.current * 1.24 - i * 0.12));
      e.style.transform = `translate3d(${mix(at - 20, x, q)}rem, ${mix(CARD.top - 10, y, q)}rem, 0) scale(${mix(0.05, 1, q)})`; e.style.opacity = `${Math.min(1, q * 5)}`;
    });
    const on = shown.current > 0.5; if (on !== was.current) { was.current = on; wins.current!.toggleAttribute("data-open", on); }
  });

  const set = (i: number, s: State) => { setByHand(true); setStates((l) => l.map((x, j) => (j === i ? s : s === "open" && x === "open" ? "resting" : x))); setChosen(i); world.director.nudge(); };
  const repo = REPOS[chosen];
  const said = state === "open" ? "started code, kitty, firefox" : state === "resting" ? "is resting, its memory is free again" : "closed";

  return (
    <section ref={root} className="devpit chapter" aria-label="devpit">
      <div className="box">
        <div className="intro">
          <h2 data-a>
            I run the
            <br />
            machines.
          </h2>
          <div data-a>
            <Proof of={DEVPIT}>My own tool for running every repo on one machine. It opens a project with its own editor, terminal and browser, then puts the whole lot away again.</Proof>
          </div>
          <div data-a>
            <Links of={DEVPIT} />
          </div>
        </div>

        <div ref={wins} className="windows">
          <div className="win code">
            <header>{repo.file}</header>
            <pre>
              {repo.code.split("\n").map((l, i) => (
                <span key={i}>{l || " "}</span>
              ))}
            </pre>
          </div>
          <div className="win web">
            <header>{repo.page}</header>
            {repo.picture ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={repo.picture} alt="" />
            ) : (
              <div className={repo.id === "portfolio" ? "self" : "words"}>
                <b>{repo.id === "portfolio" ? "Harsha Sakamuri" : repo.id}</b>
                <span>{repo.about}</span>
              </div>
            )}
          </div>
          <div className="win term">
            <header>kitty</header>
            <pre>
              <span>
                <i>~</i> devpit {state === "open" ? "open" : state === "resting" ? "close" : "close"} {repo.id}
              </span>
              <span>
                <b>{repo.id}</b> {said}
              </span>
              <span>
                <i>~/{repo.id}</i> git status
              </span>
              <span>nothing to commit, working tree clean</span>
            </pre>
          </div>
        </div>

        <div className="agents">
          <h2 data-b>
            I run AI
            <br />
            agents too.
          </h2>
          <p className="lead" data-b>
            They work in several repos at once. devpit shows who is busy, who is done and who is waiting for me.
          </p>
          <ul>
            {agents.map((a, i) => (
              <li key={a.repo} data-b style={{ "--hue": HUE[a.state] } as React.CSSProperties}>
                <em>{SAY[a.state]}</em>
                <span>
                  <b>{a.agent}</b> in {a.repo} {a.note}
                </span>
                {a.state === "needs" && (
                  <button type="button" className="button" onClick={() => setAgents((l) => l.map((x, j) => (j === i ? { ...x, state: "working", note: "is running the tests" } : x)))}>
                    <Icon name="check" />
                    Allow it
                  </button>
                )}
              </li>
            ))}
          </ul>
          <p className="more" data-b>
            It also runs local AI models behind one address, and frees their memory after 15 quiet minutes.
          </p>
        </div>

        {REPOS.map((r, i) => {
          const s = states[i], open = s === "open";
          return (
            <div key={r.id} className="repo" data-state={s} style={{ left: `${cardX(i)}rem`, top: `${CARD.top}rem`, width: `${CARD.w}rem` }}>
              <b>{r.id}</b>
              <span>{open ? "open" : s === "resting" ? "resting" : "closed"}</span>
              <button type="button" onClick={() => set(i, open ? "resting" : "open")} aria-label={`${open ? "Put away" : s === "resting" ? "Wake" : "Open"} ${r.id}`}>
                <Icon name={open ? "pause" : "playArrow"} />
                {open ? "Rest" : s === "resting" ? "Wake" : "Open"}
              </button>
              {s !== "closed" && (
                <button type="button" onClick={() => set(i, "closed")} aria-label={`Close ${r.id}`}>
                  <Icon name="close" />
                  Close
                </button>
              )}
            </div>
          );
        })}
        {REPOS.map((r, i) => (
          <i key={r.id} ref={(e) => { dots.current[i] = e; }} className="dot" data-state={states[i]} />
        ))}
      </div>
    </section>
  );
}
