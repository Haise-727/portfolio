"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Check, Copy, Palette, Search, SunMoon } from "lucide-react";
import { ACCENTS, useTheme } from "./theme-provider";
import { PROFILE, PROJECTS } from "@/data/portfolio";

export function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);
  const { toggleMode, setAccent } = useTheme();

  const handleClose = () => {
    setQuery("");
    onClose();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        setQuery("");
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const jump = (href: string) => {
    handleClose();
    const el = document.querySelector(href);
    el?.scrollIntoView({ behavior: "smooth" });
  };

  const copyEmail = async () => {
    await navigator.clipboard.writeText(PROFILE.email);
    setCopied(true);
    setTimeout(() => {
      setCopied(false);
      handleClose();
    }, 650);
  };

  const q = query.toLowerCase().trim();
  const filteredProjects = PROJECTS.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.tagline.toLowerCase().includes(q),
  );

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-[14vh] backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
        >
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-border-strong bg-surface shadow-2xl"
          >
            <div className="flex items-center gap-2.5 border-b border-border px-4 py-3">
              <Search className="h-4 w-4 text-fg-faint" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to a repo, section, or theme..."
                className="w-full bg-transparent text-sm text-fg placeholder:text-fg-faint focus:outline-none"
              />
              <kbd className="rounded border border-border px-1.5 py-0.5 font-mono text-[10px] text-fg-faint">
                ESC
              </kbd>
            </div>

            <div className="max-h-[55vh] overflow-y-auto p-2 space-y-3">
              <div>
                <p className="px-2 pb-1 font-mono text-[10px] uppercase tracking-wider text-fg-faint">
                  Actions
                </p>
                <button
                  type="button"
                  onClick={copyEmail}
                  className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm text-fg hover:bg-surface-2 transition-colors"
                >
                  <span className="flex items-center gap-2">
                    {copied ? <Check className="h-4 w-4 text-accent" /> : <Copy className="h-4 w-4 text-fg-muted" />}
                    {copied ? "Copied email!" : `Copy ${PROFILE.email}`}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    toggleMode();
                    handleClose();
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm text-fg hover:bg-surface-2 transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <SunMoon className="h-4 w-4 text-fg-muted" />
                    Toggle Light / Dark surface
                  </span>
                </button>
                <div className="flex items-center justify-between rounded-lg px-2.5 py-2 text-sm text-fg">
                  <span className="flex items-center gap-2 text-fg-muted">
                    <Palette className="h-4 w-4" />
                    Accent
                  </span>
                  <div className="flex items-center gap-1.5">
                    {ACCENTS.map((a) => (
                      <button
                        key={a.key}
                        type="button"
                        onClick={() => {
                          setAccent(a.key);
                          handleClose();
                        }}
                        className="h-4 w-4 rounded-full border border-border-strong hover:scale-110 transition-transform"
                        style={{ backgroundColor: a.swatch }}
                        title={a.label}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {filteredProjects.length > 0 && (
                <div>
                  <p className="px-2 pb-1 font-mono text-[10px] uppercase tracking-wider text-fg-faint">
                    Projects
                  </p>
                  {filteredProjects.map((proj) => (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => jump(`#project-${proj.id}`)}
                      className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm hover:bg-surface-2 transition-colors"
                    >
                      <div>
                        <span className="font-medium text-fg">{proj.name}</span>
                        <span className="ml-2 font-mono text-xs text-fg-faint">{proj.category}</span>
                      </div>
                      <ArrowUpRight className="h-3.5 w-3.5 text-fg-faint" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
