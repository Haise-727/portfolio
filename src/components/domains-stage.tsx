"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useInView, useMotionValue, type Easing } from "motion/react";
import { ChevronDown, ChevronUp, Cpu, Database, Layers, Pause, Play, Terminal } from "lucide-react";
import { DOMAINS } from "@/data/portfolio";
import { DomainBackdropSvg } from "./svg-assets";

const FLOW = [0.65, 0, 0.35, 1] as const;
const WIPE_S = 1.15;
const WIPE_TIMES = [0, 0.4, 0.6, 1];
const WIPE_EASE: Easing[] = [[0.22, 1, 0.36, 1], "linear", [0.65, 0, 0.35, 1]];
const WIPE_COVERED_MS = 560;
const DWELL_MS = 6000;
const WIPE_LEAD_MS = 220;

const DOMAIN_ICONS = {
  linux: Terminal,
  devops: Layers,
  database: Database,
  ml: Cpu,
} as const;

function DomainWipe({
  dir,
  index,
  total,
  label,
}: {
  dir: number;
  index: number;
  total: number;
  label: string;
}) {
  const from = dir > 0 ? "-112%" : "112%";
  const to = dir > 0 ? "112%" : "-112%";
  const x = [from, "0%", "0%", to];
  const panel = "absolute inset-y-0 -left-[25%] w-[150%] -skew-x-12";

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
      <motion.div
        className={`${panel} bg-accent/85`}
        initial={{ x: from }}
        animate={{ x }}
        transition={{ duration: WIPE_S, times: WIPE_TIMES, ease: WIPE_EASE }}
      />
      <motion.div
        className={`${panel} grid place-items-center bg-[var(--wipe-bg)]`}
        initial={{ x: from }}
        animate={{ x }}
        transition={{ duration: WIPE_S, times: WIPE_TIMES, ease: WIPE_EASE, delay: 0.1 }}
      >
        <div className="skew-x-12 text-center text-[var(--wipe-fg)] px-6">
          <p className="font-mono text-xs tracking-wider text-accent">
            [ {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")} ]
          </p>
          <p className="mt-2 font-display text-2xl sm:text-4xl font-bold leading-none">
            {label}
          </p>
        </div>
      </motion.div>
    </div>
  );
}

export function DomainsStage() {
  const [selected, setSelected] = useState(0);
  const [view, setView] = useState(0);
  const [wipeCount, setWipeCount] = useState(0);
  const [dir, setDir] = useState(1);
  const [held, setHeld] = useState(false);
  const [paused, setPaused] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, { amount: 0.3 });
  const bar = useMotionValue(0);
  const total = DOMAINS.length;

  const switchTo = (next: number, nextDir: number) => {
    setDir(nextDir);
    setSelected(next);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setView(next);
      return;
    }
    setWipeCount((w) => w + 1);
  };

  const go = (i: number) => {
    const next = (i + total) % total;
    if (next === selected) return;
    switchTo(next, next > selected ? 1 : -1);
  };

  useEffect(() => {
    if (selected === view) return;
    const t = setTimeout(() => setView(selected), WIPE_COVERED_MS);
    return () => clearTimeout(t);
  }, [selected, view]);

  useEffect(() => {
    bar.set(0);
  }, [view, bar]);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (paused || held || !inView || reduced) return;

    const handOver = 1 - WIPE_LEAD_MS / DWELL_MS;
    let triggered = false;
    const controls = animate(bar, 1, {
      duration: DWELL_MS / 1000,
      ease: "linear",
      onUpdate: (v) => {
        if (!triggered && v >= handOver) {
          triggered = true;
          switchTo((view + 1) % total, 1);
        }
      },
    });
    return () => controls.stop();
  }, [paused, held, inView, view, total, bar]);

  const active = DOMAINS[view];

  return (
    <section id="domains" className="py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-accent">
              What I work on
            </p>
            <h2 className="mt-1 font-display text-3xl sm:text-4xl font-bold tracking-tight text-fg">
              Four layers I build across
            </h2>
          </div>
          <p className="max-w-md text-sm text-fg-muted">
            Click a node or let it cycle—adapted from The Fable Club site.
          </p>
        </div>

        <div
          ref={rootRef}
          tabIndex={0}
          role="group"
          aria-label="Engineering domains"
          onKeyDown={(e) => {
            if (e.target !== e.currentTarget) return;
            if (e.key === "ArrowDown" || e.key === "ArrowRight") {
              e.preventDefault();
              go(selected + 1);
            }
            if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
              e.preventDefault();
              go(selected - 1);
            }
          }}
          onMouseEnter={() => setHeld(true)}
          onMouseLeave={() => setHeld(false)}
          className="relative grid overflow-hidden rounded-2xl border border-border-strong bg-surface md:grid-cols-[6rem_1fr]"
        >
          {/* Left circular portrait strip (fable-site style) */}
          <div className="relative z-20 flex items-center justify-between gap-3 overflow-x-auto border-b border-border bg-surface px-4 py-4 md:flex-col md:justify-center md:overflow-visible md:border-b-0 md:border-r md:px-0 md:py-6">
            <button
              type="button"
              onClick={() => go(selected - 1)}
              aria-label="Previous domain"
              className="hidden h-8 w-8 place-items-center rounded-full border border-border text-fg-muted hover:border-border-strong hover:text-fg md:grid transition-colors"
            >
              <ChevronUp className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-4 md:flex-col md:gap-5">
              {DOMAINS.map((d, i) => {
                const Icon = DOMAIN_ICONS[d.backdropKind];
                const on = i === selected;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      setPaused(true);
                      go(i);
                    }}
                    aria-label={d.label}
                    aria-pressed={on}
                    className="group relative flex flex-col items-center gap-1.5 shrink-0"
                  >
                    <span className="relative grid h-12 w-12 place-items-center">
                      {/* Dotted halo on active icon */}
                      <span
                        aria-hidden
                        className={`absolute -inset-1.5 rounded-full border-2 border-dotted border-accent transition-all duration-500 ${
                          on ? "scale-100 opacity-100" : "scale-90 opacity-0"
                        }`}
                      />
                      <span
                        className={`relative grid h-12 w-12 place-items-center rounded-full border transition-colors duration-300 ${
                          on
                            ? "border-accent bg-accent text-accent-ink"
                            : "border-border-strong bg-surface-2 text-fg-muted group-hover:border-fg"
                        }`}
                      >
                        <Icon className="h-5 w-5" strokeWidth={1.75} />
                      </span>
                    </span>
                    <span
                      className={`font-mono text-[10px] transition-colors ${
                        on ? "text-fg font-semibold" : "text-fg-faint"
                      }`}
                    >
                      {d.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => go(selected + 1)}
              aria-label="Next domain"
              className="hidden h-8 w-8 place-items-center rounded-full border border-border text-fg-muted hover:border-border-strong hover:text-fg md:grid transition-colors"
            >
              <ChevronDown className="h-4 w-4" />
            </button>
          </div>

          {/* Right Stage with fixed height so domain swaps never shift content below */}
          <div className="relative h-[430px] sm:h-[400px] overflow-hidden p-6 sm:p-10 flex flex-col justify-between">
            {/* Unique backdrop + giant subtle watermark */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active.id}
                  initial={{ opacity: 0, x: dir > 0 ? 30 : -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: dir > 0 ? -30 : 30 }}
                  transition={{ duration: 0.6, ease: FLOW }}
                  className="absolute inset-0"
                >
                  <DomainBackdropSvg kind={active.backdropKind} />
                  <div className="absolute -bottom-6 right-4 select-none font-display text-[clamp(4rem,11vw,8.5rem)] font-bold uppercase leading-none tracking-tighter text-fg/[0.04]">
                    {active.shortLabel}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Active Content Card */}
            <div className="relative z-10 max-w-2xl space-y-5">
              <div className="flex items-center justify-between gap-4">
                <span className="font-mono text-xs uppercase tracking-wider text-accent">
                  {active.label}
                </span>

                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  aria-label={paused ? "Resume cycling" : "Pause cycling"}
                  className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-2/80 px-2.5 py-1 font-mono text-[11px] text-fg-muted hover:text-fg transition-colors"
                >
                  {paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
                  <span>{paused ? "Resume" : "Pause"}</span>
                </button>
              </div>

              <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-fg leading-snug">
                {active.headline}
              </h3>

              <p className="text-sm sm:text-base text-fg-muted leading-relaxed">
                {active.summary}
              </p>

              <ul className="space-y-2 pt-1">
                {active.proof.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-fg/90">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Bottom tools + timer progress */}
            <div className="relative z-10 mt-8 space-y-3">
              <div className="flex flex-wrap gap-2">
                {active.tools.map((t) => (
                  <span
                    key={t}
                    className="rounded-md border border-border-strong bg-bg/70 px-2.5 py-1 font-mono text-xs text-fg-muted backdrop-blur-sm"
                  >
                    {t}
                  </span>
                ))}
              </div>

              <div className="h-[2px] w-full overflow-hidden rounded-full bg-border">
                <motion.div
                  style={{ scaleX: bar, transformOrigin: "left" }}
                  className="h-full bg-accent"
                />
              </div>
            </div>

            {/* Signature angled two-layer wipe */}
            {wipeCount > 0 && (
              <DomainWipe
                key={wipeCount}
                dir={dir}
                index={selected}
                total={total}
                label={DOMAINS[selected].label}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
