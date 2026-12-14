"use client";

import { useState } from "react";
import { motion } from "motion/react";

export function GitHubIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12Z" />
    </svg>
  );
}

export function AshuraGallery() {
  const shots = [
    { src: "/images/ashura/startup-dashboard.png", label: "Dashboard" },
    { src: "/images/ashura/docker-tab.png", label: "Docker" },
    { src: "/images/ashura/cockpit-picker.png", label: "Cockpits" },
    { src: "/images/ashura/launcher.png", label: "Launcher" },
  ];
  const [idx, setIdx] = useState(0);

  return (
    <div className="flex h-full flex-col justify-between gap-2.5">
      <div className="relative h-[175px] w-full overflow-hidden rounded-lg border border-border bg-surface-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={shots[idx].src}
          alt={`Ashura ${shots[idx].label}`}
          className="h-full w-full object-cover object-center transition-opacity duration-300"
        />
        <span className="absolute bottom-2 right-2 rounded bg-bg/85 px-2 py-0.5 font-mono text-[10px] text-fg backdrop-blur-sm border border-border">
          {shots[idx].label}
        </span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {shots.map((s, i) => (
          <button
            key={s.label}
            type="button"
            onClick={() => setIdx(i)}
            className={`rounded-md px-2.5 py-1 text-[11px] font-mono transition-colors ${
              i === idx
                ? "bg-accent text-accent-ink font-medium"
                : "bg-surface-2 text-fg-muted hover:text-fg border border-border"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function FablePipelineSvg() {
  return (
    <div className="h-[205px] flex items-center rounded-lg border border-border bg-surface-2/70 p-3">
      <svg viewBox="0 0 420 175" className="w-full h-full" aria-label="Fable CMS publish pipeline">
        <g>
          <rect x="10" y="20" width="90" height="58" rx="8" fill="var(--surface)" stroke="var(--border-strong)" />
          <text x="55" y="43" textAnchor="middle" className="fill-fg font-sans text-[10px] font-semibold">
            Fable CMS
          </text>
          <text x="55" y="57" textAnchor="middle" className="fill-fg-faint font-mono text-[8.5px]">
            GitHub OAuth
          </text>
          <text x="55" y="69" textAnchor="middle" fill="var(--accent)" className="font-mono text-[8px]">
            Auth-Gated
          </text>
        </g>

        <g>
          <rect x="122" y="20" width="110" height="58" rx="8" fill="var(--surface)" stroke="var(--accent)" />
          <text x="177" y="43" textAnchor="middle" className="fill-fg font-sans text-[10px] font-semibold">
            Postgres RLS
          </text>
          <text x="177" y="57" textAnchor="middle" className="fill-fg-faint font-mono text-[8.5px]">
            publish_release()
          </text>
          <text x="177" y="69" textAnchor="middle" className="fill-fg-muted font-mono text-[8px]">
            advisory lock
          </text>
        </g>

        <g>
          <rect x="254" y="20" width="76" height="58" rx="8" fill="var(--surface)" stroke="var(--border-strong)" />
          <text x="292" y="43" textAnchor="middle" className="fill-fg font-sans text-[10px] font-semibold">
            Vercel
          </text>
          <text x="292" y="57" textAnchor="middle" className="fill-fg-faint font-mono text-[8.5px]">
            Deploy Hook
          </text>
          <text x="292" y="69" textAnchor="middle" className="fill-fg-muted font-mono text-[8px]">
            Zod check
          </text>
        </g>

        <g>
          <rect x="348" y="20" width="62" height="58" rx="8" fill="var(--surface)" stroke="var(--border-strong)" />
          <text x="379" y="46" textAnchor="middle" className="fill-fg font-sans text-[10px] font-semibold">
            Static
          </text>
          <text x="379" y="60" textAnchor="middle" className="fill-fg-faint font-mono text-[8.5px]">
            thefableclub
          </text>
        </g>

        <path d="M 100 49 L 120 49 M 232 49 L 252 49 M 330 49 L 346 49" stroke="var(--accent)" strokeWidth="1.5" />

        <rect x="10" y="102" width="400" height="54" rx="8" fill="var(--surface)" stroke="var(--border)" />
        <text x="24" y="124" className="fill-fg font-mono text-[9.5px]">
          prebuild: pull_snapshot() → validate schema
        </text>
        <text x="24" y="142" className="fill-fg-muted font-mono text-[8.5px]">
          Bad releases fail CI safely so the live CDN stays up.
        </text>
      </svg>
    </div>
  );
}

export function OrbitGuardChartSvg() {
  return (
    <div className="h-[205px] flex items-center rounded-lg border border-border bg-surface-2/70 p-3">
      <svg viewBox="0 0 400 165" className="w-full h-full" aria-label="OrbitGuard compute savings comparison">
        <text x="12" y="20" className="fill-fg-muted font-mono text-[9.5px]">
          COMPUTE SAVED ON FAILED SIMULATIONS (%)
        </text>

        <text x="12" y="56" className="fill-fg font-sans text-[11px] font-medium">
          Launch Params (t=0)
        </text>
        <rect x="12" y="65" width="320" height="22" rx="4" fill="var(--surface)" stroke="var(--border)" />
        <motion.rect
          x="12"
          y="65"
          height="22"
          rx="4"
          fill="var(--accent)"
          initial={{ width: 0 }}
          animate={{ width: 206 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        />
        <text x="226" y="80" className="fill-fg font-mono text-[11px] font-semibold">
          64.5% saved
        </text>

        <text x="12" y="114" className="fill-fg-muted font-sans text-[11px]">
          Mid-Flight Check (40%)
        </text>
        <rect x="12" y="123" width="320" height="22" rx="4" fill="var(--surface)" stroke="var(--border)" />
        <motion.rect
          x="12"
          y="123"
          height="22"
          rx="4"
          fill="var(--fg-faint)"
          initial={{ width: 0 }}
          animate={{ width: 122 }}
          transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        />
        <text x="142" y="138" className="fill-fg-muted font-mono text-[11px]">
          38.0% saved
        </text>
      </svg>
    </div>
  );
}

export function EngineRulSvg() {
  return (
    <div className="h-[205px] flex items-center rounded-lg border border-border bg-surface-2/70 p-3">
      <svg viewBox="0 0 400 160" className="w-full h-full" aria-label="Piecewise Linear RUL curve">
        <text x="16" y="20" className="fill-fg-muted font-mono text-[9.5px]">
          REMAINING USEFUL LIFE MODEL (NASA C-MAPSS)
        </text>
        <line x1="36" y1="36" x2="36" y2="132" stroke="var(--border-strong)" strokeWidth="1" />
        <line x1="36" y1="132" x2="375" y2="132" stroke="var(--border-strong)" strokeWidth="1" />

        <motion.path
          d="M 36 52 L 180 52 L 355 132"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="2.5"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.1, ease: "easeOut" }}
        />
        <circle cx="180" cy="52" r="4" fill="var(--accent)" />
        <text x="180" y="42" textAnchor="middle" className="fill-fg font-mono text-[9px]">
          wear starts
        </text>
        <text x="108" y="68" textAnchor="middle" className="fill-fg-muted font-mono text-[8.5px]">
          healthy baseline
        </text>
        <text x="355" y="147" textAnchor="end" className="fill-fg-faint font-mono text-[8.5px]">
          cycles → failure (RUL = 0)
        </text>
      </svg>
    </div>
  );
}

export function WallsongFlowSvg() {
  return (
    <div className="h-[205px] flex items-center rounded-lg border border-border bg-surface-2/70 p-3">
      <svg viewBox="0 0 400 155" className="w-full h-full" aria-label="Wallsong fingerprint linking">
        <rect x="14" y="22" width="106" height="48" rx="8" fill="var(--surface)" stroke="var(--border-strong)" />
        <text x="67" y="43" textAnchor="middle" className="fill-fg font-mono text-[10px]">
          Wallpaper
        </text>
        <text x="67" y="57" textAnchor="middle" className="fill-fg-faint font-mono text-[8.5px]">
          moved / edited
        </text>

        <path d="M 120 46 L 146 46" stroke="var(--accent)" strokeWidth="1.5" />

        <rect x="148" y="22" width="104" height="48" rx="8" fill="var(--surface)" stroke="var(--accent)" />
        <text x="200" y="43" textAnchor="middle" className="fill-fg font-mono text-[10px]">
          File Hash
        </text>
        <text x="200" y="57" textAnchor="middle" className="fill-fg-muted font-mono text-[8.5px]">
          .wallsong/links.json
        </text>

        <path d="M 252 46 L 278 46" stroke="var(--accent)" strokeWidth="1.5" />

        <rect x="280" y="22" width="106" height="48" rx="8" fill="var(--surface)" stroke="var(--border-strong)" />
        <text x="333" y="43" textAnchor="middle" className="fill-fg font-mono text-[10px]">
          Balanced Track
        </text>
        <text x="333" y="57" textAnchor="middle" className="fill-fg-faint font-mono text-[8.5px]">
          EBU R128 volume
        </text>

        <rect x="14" y="92" width="372" height="42" rx="8" fill="var(--surface)" stroke="var(--border)" />
        <text x="28" y="117" className="fill-fg-muted font-mono text-[9.5px]">
          wallsong resolve --json  →  read by Ashura or any shell script
        </text>
      </svg>
    </div>
  );
}

export function DevpitArchSvg() {
  return (
    <div className="h-[205px] flex items-center rounded-lg border border-border bg-surface-2/70 p-3">
      <svg viewBox="0 0 400 155" className="w-full h-full" aria-label="devpit and Ashura split">
        <rect x="14" y="20" width="166" height="112" rx="8" fill="var(--surface)" stroke="var(--border-strong)" />
        <text x="28" y="42" className="fill-fg font-sans text-[11px] font-semibold">
          devpit (Python CLI)
        </text>
        <text x="28" y="62" className="fill-fg-muted font-mono text-[9px]">
          • git status & stashes
        </text>
        <text x="28" y="78" className="fill-fg-muted font-mono text-[9px]">
          • docker containers
        </text>
        <text x="28" y="94" className="fill-fg-muted font-mono text-[9px]">
          • venvs & open ports
        </text>
        <text x="28" y="114" fill="var(--accent)" className="font-mono text-[9px]">
          outputs clean --json
        </text>

        <path d="M 180 76 L 216 76" stroke="var(--accent)" strokeWidth="1.5" strokeDasharray="3 3" />

        <rect x="218" y="20" width="168" height="112" rx="8" fill="var(--surface)" stroke="var(--accent)" />
        <text x="232" y="42" className="fill-fg font-sans text-[11px] font-semibold">
          Ashura (Hyprland)
        </text>
        <text x="232" y="62" className="fill-fg-muted font-mono text-[9px]">
          • workspaces 101..110
        </text>
        <text x="232" y="78" className="fill-fg-muted font-mono text-[9px]">
          • kitty-cockpit class
        </text>
        <text x="232" y="94" className="fill-fg-muted font-mono text-[9px]">
          • saves/restores windows
        </text>
        <text x="232" y="114" className="fill-fg-faint font-mono text-[9px]">
          Super+Space picker
        </text>
      </svg>
    </div>
  );
}

export function DomainBackdropSvg({ kind }: { kind: "linux" | "devops" | "database" | "ml" }) {
  if (kind === "linux") {
    return (
      <svg viewBox="0 0 600 320" className="h-full w-full opacity-[0.14]" aria-hidden>
        <rect x="40" y="30" width="240" height="160" rx="6" fill="none" stroke="var(--accent)" strokeWidth="1.5" />
        <rect x="300" y="30" width="250" height="75" rx="6" fill="none" stroke="var(--fg)" strokeWidth="1" />
        <rect x="300" y="120" width="120" height="160" rx="6" fill="none" stroke="var(--fg)" strokeWidth="1" />
        <rect x="435" y="120" width="115" height="160" rx="6" fill="none" stroke="var(--accent)" strokeWidth="1" strokeDasharray="4 4" />
        <rect x="40" y="205" width="240" height="75" rx="6" fill="none" stroke="var(--fg)" strokeWidth="1" />
      </svg>
    );
  }
  if (kind === "devops") {
    return (
      <svg viewBox="0 0 600 320" className="h-full w-full opacity-[0.14]" aria-hidden>
        <circle cx="150" cy="160" r="85" fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeDasharray="6 6" />
        <circle cx="310" cy="160" r="85" fill="none" stroke="var(--fg)" strokeWidth="1.2" />
        <circle cx="470" cy="160" r="85" fill="none" stroke="var(--accent)" strokeWidth="1.5" />
        <path d="M 65 160 L 555 160" stroke="var(--fg)" strokeWidth="1" strokeDasharray="3 5" />
      </svg>
    );
  }
  if (kind === "database") {
    return (
      <svg viewBox="0 0 600 320" className="h-full w-full opacity-[0.14]" aria-hidden>
        {[60, 130, 200, 270].map((y, idx) => (
          <g key={y}>
            <line x1="60" y1={y} x2="540" y2={y} stroke={idx === 1 ? "var(--accent)" : "var(--fg)"} strokeWidth="1.2" />
            <circle cx="110" cy={y} r="5" fill="var(--accent)" />
            <circle cx="320" cy={y} r="4" fill="var(--fg)" />
          </g>
        ))}
        <line x1="110" y1="60" x2="110" y2="270" stroke="var(--fg)" strokeWidth="1" strokeDasharray="4 4" />
        <line x1="320" y1="60" x2="320" y2="270" stroke="var(--accent)" strokeWidth="1" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 600 320" className="h-full w-full opacity-[0.14]" aria-hidden>
      <path d="M 40 260 Q 170 40 310 170 T 560 70" fill="none" stroke="var(--accent)" strokeWidth="2" />
      <path d="M 40 220 Q 190 120 330 210 T 560 120" fill="none" stroke="var(--fg)" strokeWidth="1.2" strokeDasharray="4 4" />
    </svg>
  );
}
