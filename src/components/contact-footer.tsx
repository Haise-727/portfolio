"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Copy, Mail } from "lucide-react";
import { PROFILE } from "@/data/portfolio";
import { GitHubIcon } from "./svg-assets";

export function ContactFooter() {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    await navigator.clipboard.writeText(PROFILE.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <footer id="contact" className="border-t border-border py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="rounded-2xl border border-border-strong bg-surface p-7 sm:p-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2 max-w-xl">
            <p className="font-mono text-xs uppercase tracking-wider text-accent">
              Say hi
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-fg">
              Open to DevOps, backend &amp; systems internships.
            </h2>
            <p className="text-sm text-fg-muted">
              Happy to chat about Linux tooling, PostgreSQL, or why your CI build took 12 minutes.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={`mailto:${PROFILE.email}`}
              className="clip-chamfer-sm inline-flex items-center gap-2 bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink hover:opacity-95 transition-opacity"
            >
              <Mail className="h-4 w-4" />
              Email me
            </a>

            <button
              type="button"
              onClick={copyEmail}
              className="inline-flex items-center gap-2 rounded-lg border border-border-strong bg-surface-2 px-3.5 py-2.5 font-mono text-xs text-fg hover:border-accent transition-colors"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-accent" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied!" : PROFILE.email}
            </button>

            <a
              href={PROFILE.github}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-2/60 px-3.5 py-2.5 font-mono text-xs text-fg-muted hover:text-fg hover:border-border-strong transition-colors"
            >
              <GitHubIcon className="h-3.5 w-3.5" />
              Haise-727
              <ArrowUpRight className="h-3 w-3" />
            </a>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 font-mono text-xs text-fg-faint">
          <span>{PROFILE.name} · {PROFILE.university}</span>
          <span>Press ⌘K anywhere to jump around</span>
        </div>
      </div>
    </footer>
  );
}
