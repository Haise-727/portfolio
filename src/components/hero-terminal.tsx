"use client";

import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Terminal } from "lucide-react";

type PresetKey = "whoami" | "devpit" | "docker" | "postgres";

interface TerminalPreset {
  key: PresetKey;
  label: string;
  cmd: string;
  lines: { text: string; tone?: "accent" | "muted" | "normal" }[];
}

const PRESETS: TerminalPreset[] = [
  {
    key: "whoami",
    label: "whoami",
    cmd: "whoami --verbose",
    lines: [
      { text: "harsha@archlinux  (CSE @ VIT Chennai)", tone: "accent" },
      { text: "focus   : Linux tooling, DevOps, PostgreSQL, ML" },
      { text: "shell   : Hyprland + Quickshell (Ashura)", tone: "muted" },
      { text: "quirk   : Right Alt mapped to Super (Alt keys died)", tone: "muted" },
      { text: "status  : Open to backend & DevOps internships", tone: "accent" },
    ],
  },
  {
    key: "devpit",
    label: "devpit",
    cmd: "devpit repos --summary",
    lines: [
      { text: "REPO         BRANCH   STATE      CONTAINERS", tone: "muted" },
      { text: "ashura       main     clean      docker-tab (up)" },
      { text: "fable-cms    main     deployed   postgres + RLS", tone: "accent" },
      { text: "devpit       main     clean      zero runtime deps" },
      { text: "wallsong     main     pypi v1    CI passing ✓", tone: "accent" },
    ],
  },
  {
    key: "docker",
    label: "docker ps",
    cmd: "docker ps --format 'table {{.Names}}\\t{{.Status}}'",
    lines: [
      { text: "NAMES              STATUS", tone: "muted" },
      { text: "fable-postgres     Up 14 days (healthy)", tone: "accent" },
      { text: "portfolio-next     Up 2 hours (port 3030)" },
      { text: "gmat-trainer       Exited (0) — 64.5% saved", tone: "muted" },
      { text: "node_modules_trap  Pruned 14.2 GB via devpit", tone: "accent" },
    ],
  },
  {
    key: "postgres",
    label: "postgres",
    cmd: "psql -c 'SELECT status FROM release_pipeline;'",
    lines: [
      { text: "auth        : GitHub OAuth + RLS (board-only CMS)", tone: "muted" },
      { text: "publish()   : advisory lock prevents race writes", tone: "accent" },
      { text: "rate_limit  : 3/hr per email · 300/hr global" },
      { text: "deploy_hook : triggers Vercel static rebuild ✓", tone: "accent" },
    ],
  },
];

export function HeroTerminal() {
  const [activeKey, setActiveKey] = useState<PresetKey>("whoami");
  const [customOutput, setCustomOutput] = useState<{
    cmd: string;
    lines: { text: string; tone?: "accent" | "muted" | "normal" }[];
  } | null>(null);
  const [input, setInput] = useState("");

  const activePreset = PRESETS.find((p) => p.key === activeKey) ?? PRESETS[0];
  const currentView = customOutput ?? activePreset;

  const runCommand = (e: FormEvent) => {
    e.preventDefault();
    const raw = input.trim();
    const cmd = raw.toLowerCase();
    setInput("");
    if (!cmd) return;

    if (cmd === "clear") {
      setCustomOutput(null);
      setActiveKey("whoami");
      return;
    }
    if (cmd === "whoami" || cmd === "devpit" || cmd === "docker" || cmd === "postgres") {
      setCustomOutput(null);
      setActiveKey(cmd);
      return;
    }
    if (cmd === "docker ps") {
      setCustomOutput(null);
      setActiveKey("docker");
      return;
    }
    if (cmd === "help" || cmd === "ls") {
      setCustomOutput({
        cmd: raw,
        lines: [
          { text: "Available commands:", tone: "accent" },
          { text: "  whoami   devpit   docker   postgres   email   clear" },
          { text: "Or click any preset tab above.", tone: "muted" },
        ],
      });
      return;
    }
    if (cmd === "email" || cmd === "contact") {
      setCustomOutput({
        cmd: raw,
        lines: [
          { text: "harshasakamuri727@gmail.com", tone: "accent" },
          { text: "github.com/Haise-727", tone: "muted" },
        ],
      });
      return;
    }
    setCustomOutput({
      cmd: raw,
      lines: [
        { text: `zsh: command not found: ${raw}`, tone: "muted" },
        { text: "try: help, whoami, devpit, docker, postgres, email", tone: "accent" },
      ],
    });
  };

  return (
    <div className="w-full overflow-hidden rounded-2xl border border-border-strong bg-surface shadow-sm">
      {/* Window bar + clickable command presets */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-2/80 px-4 py-2.5">
        <div className="flex items-center gap-2 font-mono text-xs text-fg-muted">
          <Terminal className="h-3.5 w-3.5 text-accent" />
          <span>zsh — haise@arch</span>
        </div>

        <div className="flex items-center gap-1" role="tablist" aria-label="Terminal presets">
          {PRESETS.map((p) => {
            const on = !customOutput && activeKey === p.key;
            return (
              <button
                key={p.key}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => {
                  setCustomOutput(null);
                  setActiveKey(p.key);
                }}
                className={`rounded-md px-2 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
                  on
                    ? "bg-accent text-accent-ink font-semibold"
                    : "text-fg-muted hover:bg-surface hover:text-fg"
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Fixed-height terminal body (zero height snapping) */}
      <div className="flex h-[260px] flex-col justify-between bg-bg/85 p-4 sm:p-5 font-mono text-xs">
        <div className="space-y-3 overflow-hidden">
          <div className="flex items-center gap-2 text-fg">
            <span className="text-accent font-semibold">~</span>
            <span className="text-fg-faint">$</span>
            <span className="truncate">{currentView.cmd}</span>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={currentView.cmd}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className="space-y-1.5"
            >
              {currentView.lines.map((line, i) => (
                <p
                  key={`${currentView.cmd}-${i}`}
                  className={`truncate leading-relaxed ${
                    line.tone === "accent"
                      ? "text-accent"
                      : line.tone === "muted"
                        ? "text-fg-muted"
                        : "text-fg"
                  }`}
                >
                  {line.text}
                </p>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Interactive command prompt */}
        <form
          onSubmit={runCommand}
          className="flex items-center gap-2 border-t border-border/70 pt-3 text-xs"
        >
          <span className="text-accent font-semibold">~</span>
          <span className="text-fg-faint">$</span>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="type 'help' and hit enter..."
            aria-label="Interactive terminal input"
            className="w-full bg-transparent text-fg placeholder:text-fg-faint focus:outline-none"
          />
        </form>
      </div>
    </div>
  );
}
