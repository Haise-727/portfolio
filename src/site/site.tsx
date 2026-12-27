"use client";

import Lenis from "lenis";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { GITHUB, MAILTO, STEPS } from "@/data/facts";
import Panel from "./panels";
import { START_ROWS, useStore, type Store } from "./state";

/** How much scrolling one screen takes, as a share of the window height. */
const SPAN = 0.8;
const WIDE = "(min-width: 900px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)";
/** Screens that show the same thing keep it on screen instead of swapping it. */
const FAMILY: Record<string, string> = { send: "app", checked: "app", deleted: "bin", restored: "bin" };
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

function Copy({ i, main, short }: { i: number; main?: boolean; short: () => void }) {
  const step = STEPS[i];
  const H = i === 0 ? "h1" : "h2";
  return (
    <div className="copy">
      {step.club && <p className="kicker">A real system for the Fable Club at VIT Chennai, built by a team of three</p>}
      <H className={main ? "big" : ""}>{step.title}</H>
      {step.text && <p>{step.text}</p>}
      {step.hint && <p className="hint">{step.hint}</p>}
      {i === 0 && (
        <button className="skip" onClick={short}>In a hurry? Read it all on one page.</button>
      )}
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

function Stage({ s, step, fresh, fill, stage, go, press, leap }: { s: Store; step: number; fresh: boolean; fill: React.Ref<HTMLSpanElement>; stage: React.Ref<HTMLDivElement>; go: (i: number) => void; press: () => void; leap: (i: number) => void }) {
  const drag = useRef<{ y: number; el: HTMLElement } | null>(null);
  const { id, next } = STEPS[step];
  return (
    <div ref={stage} className="stage" data-step={id} data-fresh={fresh || undefined}>
      <div className="left">
        <Copy i={step} main key={id} short={() => leap(STEPS.length - 1)} />
        {next && (
          <button className="go main" onClick={press}>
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
        <Fit key={FAMILY[id] ?? id}>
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
  const stage = useRef<HTMLDivElement>(null);
  /** The screen the visitor is on, the same number in both layouts. */
  const at = useRef(0);
  /** Where a button is taking them, so quick presses add up. */
  const aim = useRef<number | null>(null);
  const was = useRef<boolean | null>(null);
  const { drop, back, restore } = s;

  const top = useCallback((i: number) => track.current!.offsetTop + i * innerHeight * SPAN + 2, []);

  const go = useCallback(
    (to: number) => {
      const i = Math.max(0, Math.min(STEPS.length - 1, to));
      // A far jump goes straight there, so the screens in between do not flash past.
      const far = Math.abs(i - (aim.current ?? at.current)) > 1;
      if (wide) {
        aim.current = i;
        if (lenis.current) lenis.current.scrollTo(top(i), far ? { immediate: true } : { duration: 0.32, easing: (t) => 1 - (1 - t) ** 2 });
        else scrollTo({ top: top(i), behavior: far ? "instant" : "smooth" });
      } else {
        document.getElementById(STEPS[i].id)?.scrollIntoView({ behavior: far ? "instant" : "smooth" });
      }
    },
    [wide, top],
  );
  const press = useCallback(() => go((aim.current ?? at.current) + 1), [go]);

  /** For links that leap: the browser's Back button returns to where you were. */
  const leap = (i: number) => {
    history.replaceState({ screen: at.current }, "");
    history.pushState({ screen: i }, "", `#${STEPS[i].id}`);
    go(i);
  };

  useEffect(() => {
    const pop = (e: PopStateEvent) => {
      if (typeof e.state?.screen === "number") go(e.state.screen);
    };
    addEventListener("popstate", pop);
    return () => removeEventListener("popstate", pop);
  }, [go]);

  // Wide screens: one pinned stage, driven by how far you have scrolled.
  useEffect(() => {
    if (!wide) return;
    const l = new Lenis({ lerp: 0.09 });
    lenis.current = l;
    const jump = (i: number) => {
      l.resize();
      l.scrollTo(top(i), { immediate: true, force: true });
    };
    const linked = STEPS.findIndex((x) => `#${x.id}` === location.hash);
    if (was.current === false) jump(at.current);
    else if (was.current === null && linked > 0) jump(linked);
    was.current = true;

    let raf = 0;
    let height = innerHeight;
    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      // When the window is narrowed the style sheet hides the stage before React swaps the layout.
      if (!track.current?.offsetHeight) return;
      if (innerHeight !== height) {
        height = innerHeight;
        jump(at.current);
        return;
      }
      l.raf(t);
      const pos = Math.max(0, (scrollY - track.current.offsetTop) / (innerHeight * SPAN));
      const i = Math.min(STEPS.length - 1, Math.floor(pos));
      at.current = i;
      if (aim.current === i) aim.current = null;
      setStep(i);
      if (i) setMoved(true);
      const part = Math.min(1, pos - i);
      if (fill.current) fill.current.style.transform = `scaleX(${part})`;
      // The sheet rides the scroll, and what is on it starts to leave near the end.
      stage.current?.style.setProperty("--ride", `${(-Math.sin(Math.PI * part) * 18).toFixed(1)}px`);
      stage.current?.style.setProperty("--out", Math.max(0, (part - 0.82) / 0.18).toFixed(3));
    };
    raf = requestAnimationFrame(frame);
    const own = () => (aim.current = null);
    addEventListener("wheel", own, { passive: true });
    addEventListener("touchstart", own, { passive: true });
    return () => {
      removeEventListener("wheel", own);
      removeEventListener("touchstart", own);
      cancelAnimationFrame(raf);
      l.destroy();
      lenis.current = null;
    };
  }, [wide, top]);

  // Narrow screens: ordinary scrolling, the screen in the middle of the window counts.
  useEffect(() => {
    if (wide !== false) return;
    if (was.current) document.getElementById(STEPS[at.current].id)?.scrollIntoView({ behavior: "instant" });
    was.current = false;
    const read = () => {
      const all = document.querySelectorAll(".flow .section");
      if (!all[0]?.getClientRects().length) return;
      let i = 0;
      all.forEach((el, n) => {
        if (el.getBoundingClientRect().top <= innerHeight * 0.5) i = n;
      });
      if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) i = all.length - 1;
      at.current = i;
      setStep(i);
    };
    read();
    addEventListener("scroll", read, { passive: true });
    return () => removeEventListener("scroll", read);
  }, [wide]);

  // The delete and the restore happen after you arrive, so you can watch them.
  useEffect(() => {
    const id = STEPS[step].id;
    if (id !== "deleted" && id !== "restored") {
      restore();
      return;
    }
    const act = id === "deleted" ? drop : back;
    const timers = START_ROWS.map((row, n) => setTimeout(() => act(row.id), 450 + n * 110));
    return () => timers.forEach(clearTimeout);
  }, [step, drop, back, restore]);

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
          Harsha<span className="rest"> Sakamuri</span>
        </a>
        <a
          className="pill line"
          href="#arrived"
          onClick={(e) => {
            e.preventDefault();
            leap(STEPS.length - 1);
          }}
        >
          Short version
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
            <Stage s={s} step={step} fresh={!moved} fill={fill} stage={stage} go={go} press={press} leap={leap} />
          </div>
        )}
        {wide !== true && (
          <div key="flow" className="flow">
            {STEPS.map((x, i) => (
            <section key={x.id} id={x.id} className="section" data-step={x.id}>
              <Copy i={i} short={() => leap(STEPS.length - 1)} />
              <div className="sheet">
                <Panel id={x.id} s={s} />
              </div>
              {x.next && (
                <button className="go" onClick={() => go(i + 1)}>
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
