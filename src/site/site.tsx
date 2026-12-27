"use client";

import Lenis from "lenis";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { GITHUB, MAILTO, STEPS } from "@/data/facts";
import Panel from "./panels";
import { useStore, type Store } from "./state";

/** How much scrolling one screen takes, as a share of the window height. */
const SPAN = 0.8;
const WIDE = "(min-width: 900px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)";
const STAMPS: [string, number][] = [
  ["Checked", 1],
  ["Stored", 2],
  ["Private", 3],
  ["Live", 4],
  ["Backed up", 6],
  ["Running", 7],
];

function useWide() {
  return useSyncExternalStore(
    (cb) => {
      const m = matchMedia(WIDE);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => matchMedia(WIDE).matches,
    () => null,
  );
}

function Copy({ i, main }: { i: number; main?: boolean }) {
  const step = STEPS[i];
  const H = i === 0 ? "h1" : "h2";
  return (
    <div className="copy">
      {step.club && <p className="kicker">The Fable Club system, built in a team of three</p>}
      <H className={main ? "big" : ""}>{step.title}</H>
      {step.text && <p>{step.text}</p>}
      {step.hint && <p className="hint">{step.hint}</p>}
    </div>
  );
}

/** Shrinks a panel so it always fits inside the sheet. The page scroll is never trapped. */
function Fit({ children }: { children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const b = box.current!;
    const c = inner.current!;
    const fit = () => {
      c.style.transform = `scale(${Math.min(1, b.clientHeight / c.offsetHeight)})`;
    };
    const ro = new ResizeObserver(fit);
    ro.observe(b);
    ro.observe(c);
    return () => ro.disconnect();
  }, []);
  return (
    <div className="fit" ref={box}>
      <div ref={inner}>{children}</div>
    </div>
  );
}

function Stage({ s, step, fresh, fill, go }: { s: Store; step: number; fresh: boolean; fill: React.Ref<HTMLSpanElement>; go: (i: number) => void }) {
  const drag = useRef<{ y: number; el: HTMLElement } | null>(null);
  const { id, next } = STEPS[step];
  return (
    <div className="stage" data-step={id} data-fresh={fresh || undefined}>
      <div className="left">
        <Copy i={step} main key={id} />
        {next && (
          <button className="go main" onClick={() => go(step + 1)}>
            <span className="fill" ref={fill} aria-hidden />
            <span>{next}</span>
          </button>
        )}
      </div>
      <div
        className="sheet"
        onPointerDown={(e) => {
          if (id !== "send") return;
          drag.current = { y: e.clientY, el: e.currentTarget };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (d) d.el.style.translate = `0 ${Math.max(0, e.clientY - d.y)}px`;
        }}
        onPointerUp={(e) => {
          const d = drag.current;
          if (!d) return;
          drag.current = null;
          d.el.style.translate = "";
          if (e.clientY - d.y > 90) go(1);
        }}
        onPointerCancel={() => {
          if (drag.current) drag.current.el.style.translate = "";
          drag.current = null;
        }}
      >
        <Fit key={id}>
          <Panel id={id} s={s} />
        </Fit>
      </div>
      <ul className="stamps" aria-label="Done so far">
        {STAMPS.map(([name, at]) => (
          <li key={name} className={step >= at ? "on" : ""}>{name}</li>
        ))}
      </ul>
    </div>
  );
}

export default function Site() {
  const s = useStore();
  const wide = useWide();
  const [step, setStep] = useState(0);
  const [moved, setMoved] = useState(false);
  const lenis = useRef<Lenis | null>(null);
  const track = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const last = useRef(0);
  const { removeAll, restore } = s;

  const go = useCallback(
    (i: number) => {
      if (wide) {
        const y = track.current!.offsetTop + i * innerHeight * SPAN + 2;
        if (lenis.current) lenis.current.scrollTo(y, { duration: 0.6, easing: (t) => 1 - (1 - t) ** 2 });
        else scrollTo({ top: y, behavior: "smooth" });
      } else {
        document.getElementById(STEPS[i].id)?.scrollIntoView({ behavior: "smooth" });
      }
    },
    [wide],
  );

  useEffect(() => {
    if (!wide) return;
    const l = new Lenis({ lerp: 0.09 });
    lenis.current = l;
    let raf = 0;
    const frame = (t: number) => {
      l.raf(t);
      const pos = Math.max(0, (scrollY - track.current!.offsetTop) / (innerHeight * SPAN));
      const i = Math.min(STEPS.length - 1, Math.floor(pos));
      setStep(i);
      if (i) setMoved(true);
      if (fill.current) fill.current.style.transform = `scaleX(${Math.min(1, pos - i)})`;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      l.destroy();
      lenis.current = null;
    };
  }, [wide]);

  // Arriving at "deleted" empties the table, leaving it brings the rows back.
  useEffect(() => {
    const before = last.current;
    last.current = step;
    const at = STEPS.findIndex((x) => x.id === "deleted");
    if (step === at && before !== at) removeAll();
    else if (before === at && step !== at) restore();
  }, [step, removeAll, restore]);

  return (
    <>
      <nav>
        <a
          className="me"
          href="#send"
          onClick={(e) => {
            e.preventDefault();
            go(0);
          }}
        >
          Harsha Sakamuri
        </a>
        <a
          href="#arrived"
          onClick={(e) => {
            e.preventDefault();
            go(STEPS.length - 1);
          }}
        >
          One page version
        </a>
        <a className="pill" href={GITHUB} target="_blank" rel="noreferrer">GitHub</a>
        <a className="pill hot" href={MAILTO}>Email me</a>
      </nav>
      <div className="print">
        <Panel id="arrived" s={s} />
      </div>
      <main>
        {/* Before the script has read the window size both layouts are here and CSS shows the right one. */}
        {wide !== false && (
          <div key="track" ref={track} className="track" style={{ height: `calc(${(STEPS.length - 1) * SPAN * 100}vh + 100vh + 2px)` }}>
            <Stage s={s} step={step} fresh={!moved} fill={fill} go={go} />
          </div>
        )}
        {wide !== true && (
          <div key="flow" className="flow">
            {STEPS.map((x, i) => (
            <section key={x.id} id={x.id} className="section" data-step={x.id}>
              <Copy i={i} />
              <div className="sheet">
                <Panel id={x.id} s={s} />
              </div>
              {x.next && (
                <button
                  className="go"
                  onClick={() => {
                    if (STEPS[i + 1].id === "deleted") removeAll();
                    if (x.id === "deleted") restore();
                    go(i + 1);
                  }}
                >
                  {x.next}
                </button>
              )}
            </section>
          ))}
          </div>
        )}
      </main>
    </>
  );
}
