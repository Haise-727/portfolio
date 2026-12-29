"use client";

import { useEffect, useRef, useState } from "react";
import DATA from "@/data/engines.json";

/** What the model said after every flight of four engines it had never seen, next to the truth: [flight, really left, the model's guess]. */
const W = 800, H = 270, TOP = 160;
const RUNS = Object.fromEntries(Object.entries(DATA as unknown as Record<string, [number, number, number][]>).map(([id, run]) => [id, run.filter((r) => r[1] <= TOP)])), IDS = Object.keys(RUNS);

/** Plays one engine's life. Dragging over the chart moves through it by hand. */
export function Engines({ playing }: { playing: React.RefObject<boolean> }) {
  const [id, setId] = useState(IDS[0]), [i, setI] = useState(0), held = useRef(false), run = RUNS[id];
  const now = run[Math.min(run.length - 1, Math.floor(i))], x = (n: number) => ((n - run[0][0]) / (run.at(-1)![0] - run[0][0])) * W, y = (n: number) => H - (n / TOP) * H;
  const line = (k: 1 | 2, upto = run.length) => run.slice(0, upto).map((r, n) => `${n ? "L" : "M"}${x(r[0]).toFixed(1)} ${y(r[k]).toFixed(1)}`).join("");

  useEffect(() => {
    let last = 0, rest = 0, raf = 0; const long = run.length;
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick); const dt = Math.min(0.05, last ? (t - last) / 1000 : 0); last = t; if (!playing.current || held.current) return;
      setI((n) => (n >= long - 1 ? n : Math.min(long - 1, n + (dt * long) / 7)));
      if ((rest += dt) > 10.5) { setId(IDS[(IDS.indexOf(id) + 1) % IDS.length]); setI(0); }
    };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf);
  }, [id, run, playing]);

  const pick = (n: string) => { held.current = false; setId(n); setI(0); };
  const drag = (e: React.PointerEvent) => { if (e.type === "pointermove" && !e.buttons) return; const r = e.currentTarget.getBoundingClientRect(); held.current = true; setI(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * (run.length - 1)); };
  const key = (e: React.KeyboardEvent) => { const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (by) { e.preventDefault(); held.current = true; setI(Math.max(0, Math.min(run.length - 1, Math.floor(i) + by))); } };

  return (
    <div className="engines">
      <div className="pick" role="group" aria-label="Engine">
        {IDS.map((n) => (
          <button key={n} type="button" aria-pressed={n === id} onClick={() => pick(n)}>Engine {n}</button>
        ))}
      </div>
      <div className="says-left">
        <p><i className="guess" />The Model Says<b>{Math.round(now[2])}</b>flights left</p>
        <p><i className="truth" />What Really Happened<b>{now[1]}</b>flights left</p>
        <p>After<b>{now[0]}</b>flights</p>
      </div>
      <div className="chart" role="slider" tabIndex={0} aria-label="Flights flown" aria-valuemin={run[0][0]} aria-valuemax={run.at(-1)![0]} aria-valuenow={now[0]} aria-valuetext={`After ${now[0]} flights the model says ${Math.round(now[2])} left, really ${now[1]}`} onPointerDown={drag} onPointerMove={drag} onKeyDown={key}>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden>
          {[0, 50, 100, 150].map((n) => <path key={n} d={`M0 ${y(n)}H${W}`} className="rule" />)}
          <path d={line(1)} className="truth" />
          <path d={line(2, Math.floor(i) + 1)} className="guess" />
        </svg>
        {[50, 100, 150].map((n) => <span key={n} style={{ top: `${(y(n) / H) * 100}%` }}>{n}</span>)}
        <u style={{ left: `${(x(now[0]) / W) * 100}%` }}><i className="truth" style={{ top: `${(y(now[1]) / H) * 100}%` }} /><i className="guess" style={{ top: `${(y(now[2]) / H) * 100}%` }} /></u>
      </div>
      <p className="note">Real output, on engines the model had never seen. Drag to move through the flights. Early on it only says about 125, meaning far from due.</p>
    </div>
  );
}
