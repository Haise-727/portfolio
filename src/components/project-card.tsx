"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValue, animate } from "motion/react";
import { ArrowUpRight, Lock, Terminal } from "lucide-react";
import type { ProjectItem, ProjectVisualKind } from "@/data/portfolio";
import {
  AshuraGallery,
  DevpitArchSvg,
  EngineRulSvg,
  FablePipelineSvg,
  GitHubIcon,
  OrbitGuardChartSvg,
  WallsongFlowSvg,
} from "./svg-assets";

const TAB_DWELL_SECONDS = 6;
const EASE = [0.22, 1, 0.36, 1] as const;

function renderVisual(kind?: ProjectVisualKind) {
  switch (kind) {
    case "ashura-gallery":
      return <AshuraGallery />;
    case "fable-pipeline":
      return <FablePipelineSvg />;
    case "orbitguard-chart":
      return <OrbitGuardChartSvg />;
    case "engine-rul-chart":
      return <EngineRulSvg />;
    case "wallsong-flow":
      return <WallsongFlowSvg />;
    case "devpit-arch":
      return <DevpitArchSvg />;
    default:
      return null;
  }
}

export function ProjectCard({ project }: { project: ProjectItem }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [direction, setDirection] = useState(1);
  const [hovered, setHovered] = useState(false);
  const [locked, setLocked] = useState(false);
  const progress = useMotionValue(0);

  const tabs = project.tabs;
  const activeTab = tabs[activeIdx];

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!hovered || locked || reduced || tabs.length <= 1) {
      progress.set(0);
      return;
    }

    progress.set(0);
    const controls = animate(progress, 1, {
      duration: TAB_DWELL_SECONDS,
      ease: "linear",
      onComplete: () => {
        setDirection(1);
        setActiveIdx((prev) => (prev + 1) % tabs.length);
      },
    });

    return () => controls.stop();
  }, [hovered, locked, activeIdx, tabs.length, progress]);

  const handleTabClick = (idx: number) => {
    setLocked(true); // Permanently stops auto-scroll on this card once any tab is clicked
    progress.set(0);
    if (idx === activeIdx) return;
    setDirection(idx > activeIdx ? 1 : -1);
    setActiveIdx(idx);
  };

  return (
    <article
      id={`project-${project.id}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-border-strong/70 bg-surface transition-colors duration-300 hover:border-accent/70"
    >
      {/* Top Header (consistent min-height across row) */}
      <div className="p-5 sm:p-6 pb-3 sm:min-h-[158px] flex flex-col justify-between">
        <div>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[11px] uppercase tracking-wider text-accent">
                  {project.category}
                </span>
                {project.id === "fable-cms" && (
                  <span className="inline-flex items-center gap-1 font-mono text-[10.5px] text-fg-muted">
                    <Lock className="h-2.5 w-2.5 text-accent" />
                    Auth-Gated CMS
                  </span>
                )}
              </div>
              <h3 className="font-display text-2xl font-bold tracking-tight text-fg">
                {project.name}
              </h3>
            </div>

            <div className="flex items-center gap-2">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-border-strong bg-surface-2 px-2.5 py-1.5 font-mono text-xs text-fg hover:border-accent hover:text-accent transition-colors"
                >
                  Live
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noreferrer"
                aria-label={`${project.name} GitHub repository`}
                className="inline-flex items-center gap-1 rounded-lg border border-border-strong bg-surface-2 px-2.5 py-1.5 font-mono text-xs text-fg-muted hover:border-accent hover:text-fg transition-colors"
              >
                <GitHubIcon className="h-3.5 w-3.5" />
                Repo
              </a>
            </div>
          </div>

          <p className="mt-2 text-sm text-fg-muted leading-snug">{project.tagline}</p>
        </div>

        {project.joke && (
          <p className="mt-2 font-mono text-[11px] text-fg-faint italic truncate">
            {"// "}
            {project.joke}
          </p>
        )}
      </div>

      {/* Clearly Interactive Tab Strip */}
      <div className="px-5 sm:px-6 pt-1">
        <div
          role="tablist"
          aria-label={`${project.name} tabs`}
          className="grid grid-flow-col auto-cols-fr gap-1.5 border-b border-border-strong/70 pb-2"
        >
          {tabs.map((tab, i) => {
            const isActive = i === activeIdx;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => handleTabClick(i)}
                className={`relative flex items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-xs font-mono transition-all cursor-pointer ${
                  isActive
                    ? "border-accent/70 bg-accent-soft text-fg font-semibold shadow-xs"
                    : "border-border bg-surface-2/80 text-fg-muted hover:border-border-strong hover:bg-surface-2 hover:text-fg"
                }`}
              >
                <span className={`text-[10px] ${isActive ? "text-accent" : "text-fg-faint"}`}>
                  0{i + 1}
                </span>
                <span className="truncate">{tab.label}</span>

                {/* 6s countdown underline on active tab ONLY while hovered & not pinned */}
                {isActive && hovered && !locked && (
                  <motion.span
                    aria-hidden
                    style={{ scaleX: progress, transformOrigin: "left" }}
                    className="absolute bottom-0 left-1.5 right-1.5 h-[2.5px] rounded-full bg-accent"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Fixed-Height Tab Content Stage (zero vertical snapping across tabs) */}
      <div className="relative px-5 sm:px-6 py-4 flex flex-col justify-between">
        <div className="relative h-[220px] overflow-hidden">
          <AnimatePresence mode="wait" custom={direction} initial={false}>
            <motion.div
              key={activeTab.id}
              custom={direction}
              variants={{
                enter: (dir: number) => ({ opacity: 0, x: dir > 0 ? 14 : -14 }),
                center: { opacity: 1, x: 0 },
                exit: (dir: number) => ({ opacity: 0, x: dir > 0 ? -14 : 14 }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.24, ease: EASE }}
              className="h-full flex flex-col justify-center space-y-2.5"
            >
              {activeTab.headline && (
                <h4 className="text-sm font-semibold text-fg leading-snug">
                  {activeTab.headline}
                </h4>
              )}

              {activeTab.kind === "text" && (
                <>
                  {activeTab.body && (
                    <p className="text-sm text-fg-muted leading-relaxed">{activeTab.body}</p>
                  )}
                  {activeTab.bullets && (
                    <ul className="space-y-1.5 pt-1">
                      {activeTab.bullets.map((b) => (
                        <li key={b} className="flex items-start gap-2 text-xs text-fg-muted leading-snug">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              )}

              {activeTab.kind === "code" && (
                <div className="h-[205px] flex flex-col overflow-hidden rounded-xl border border-border bg-bg/90">
                  <div className="flex items-center justify-between border-b border-border px-3 py-1.5 text-[11px] font-mono text-fg-faint shrink-0">
                    <span className="flex items-center gap-1.5">
                      <Terminal className="h-3 w-3 text-accent" />
                      {activeTab.codeLabel ?? "output"}
                    </span>
                  </div>
                  <pre className="flex-1 overflow-auto p-3 font-mono text-[11px] leading-relaxed text-fg">
                    <code>{activeTab.code}</code>
                  </pre>
                </div>
              )}

              {activeTab.kind === "visual" && renderVisual(activeTab.visual)}

              {activeTab.kind === "stack" && (
                <div className="space-y-3">
                  {activeTab.body && (
                    <p className="text-sm text-fg-muted leading-relaxed">{activeTab.body}</p>
                  )}
                  <div className="flex flex-wrap gap-2 pt-1">
                    {activeTab.tags?.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border border-border-strong bg-surface-2 px-2.5 py-1 font-mono text-xs text-fg"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer indicator */}
        <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-2.5 font-mono text-[10.5px] text-fg-faint">
          <span>
            Tab {activeIdx + 1} of {tabs.length}
          </span>
          <span>
            {locked
              ? "tab pinned (clicked)"
              : hovered
                ? "auto-switching every 6s"
                : "click a tab or hover to cycle"}
          </span>
        </div>
      </div>
    </article>
  );
}
