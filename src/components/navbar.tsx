"use client";

import { useState } from "react";
import { Command, Moon, Sun } from "lucide-react";
import { ACCENTS, useTheme } from "./theme-provider";
import { PROFILE } from "@/data/portfolio";

export function Navbar({ onOpenCommand }: { onOpenCommand: () => void }) {
  const { mode, toggleMode, accent, setAccent } = useTheme();
  const [swatchesOpen, setSwatchesOpen] = useState(false);

  const navLinks = [
    { label: "Projects", href: "#projects" },
    { label: "Domains", href: "#domains" },
    { label: "Stack", href: "#stack" },
    { label: "Contact", href: "#contact" },
  ];

  return (
    <header className="fixed inset-x-0 top-4 z-40 flex justify-center px-4 pointer-events-none">
      <nav
        aria-label="Primary"
        className="pointer-events-auto flex items-center gap-2 sm:gap-4 rounded-full border border-border-strong bg-[var(--glass)] px-3 py-1.5 backdrop-blur-md shadow-sm transition-all duration-300"
      >
        <a href="#top" className="flex items-center gap-2 pr-1 group">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={PROFILE.avatar}
            alt={PROFILE.handle}
            className="h-6 w-6 rounded-full border border-border-strong object-cover"
          />
          <span className="font-mono text-xs font-semibold tracking-tight text-fg group-hover:text-accent transition-colors">
            {PROFILE.handle}
          </span>
        </a>

        <div className="hidden md:flex items-center gap-1 border-x border-border px-3">
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-full px-2.5 py-1 text-xs font-medium text-fg-muted hover:text-fg hover:bg-surface-2/80 transition-colors"
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          {/* Accent swatches */}
          <div className="relative flex items-center">
            <button
              type="button"
              onClick={() => setSwatchesOpen((v) => !v)}
              aria-label="Swap accent color"
              title="Swap accent color"
              className="flex h-7 items-center gap-1.5 rounded-full border border-border bg-surface-2/80 px-2 text-xs font-mono text-fg-muted hover:text-fg transition-colors"
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: ACCENTS.find((a) => a.key === accent)?.swatch }}
              />
              <span className="hidden sm:inline capitalize">{accent}</span>
            </button>

            {swatchesOpen && (
              <div className="absolute right-0 top-9 flex items-center gap-1.5 rounded-full border border-border-strong bg-surface p-1.5 shadow-lg">
                {ACCENTS.map((a) => (
                  <button
                    key={a.key}
                    type="button"
                    onClick={() => {
                      setAccent(a.key);
                      setSwatchesOpen(false);
                    }}
                    aria-label={`Use ${a.label} accent`}
                    className={`h-5 w-5 rounded-full transition-transform ${
                      accent === a.key ? "scale-110 ring-2 ring-fg ring-offset-1 ring-offset-surface" : "hover:scale-105"
                    }`}
                    style={{ backgroundColor: a.swatch }}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Dark / Light Mode */}
          <button
            type="button"
            onClick={toggleMode}
            aria-label={`Switch to ${mode === "dark" ? "light" : "dark"} theme`}
            title="Toggle light/dark theme"
            className="grid h-7 w-7 place-items-center rounded-full border border-border bg-surface-2/80 text-fg-muted hover:text-fg transition-colors"
          >
            {mode === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>

          {/* Command Palette */}
          <button
            type="button"
            onClick={onOpenCommand}
            aria-label="Open quick navigation"
            className="flex h-7 items-center gap-1 rounded-full border border-border bg-surface-2/80 px-2 text-[11px] font-mono text-fg-muted hover:text-fg transition-colors"
          >
            <Command className="h-3 w-3" />
            <span>K</span>
          </button>
        </div>
      </nav>
    </header>
  );
}
