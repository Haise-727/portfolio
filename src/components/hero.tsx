"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { ArrowDownRight, Check, Copy } from "lucide-react";
import { PROFILE } from "@/data/portfolio";
import { GitHubIcon } from "./svg-assets";
import { HeroTerminal } from "./hero-terminal";

const EASE = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    await navigator.clipboard.writeText(PROFILE.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section id="top" className="relative pt-28 pb-16 sm:pt-36 sm:pb-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
          {/* Left editorial column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: EASE }}
            className="space-y-6"
          >
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={PROFILE.avatar}
                alt={PROFILE.name}
                className="h-9 w-9 rounded-lg border border-border-strong object-cover"
              />
              <span className="font-mono text-xs text-fg-muted">
                {PROFILE.university} · {PROFILE.location}
              </span>
            </div>

            <div className="space-y-3">
              <h1 className="font-display text-4xl font-bold tracking-tight text-fg sm:text-5xl lg:text-6xl leading-[1.05]">
                {PROFILE.name}
              </h1>
              <p className="text-lg sm:text-xl text-fg-muted leading-relaxed max-w-xl">
                {PROFILE.headline}
              </p>
            </div>

            <p className="text-sm sm:text-base text-fg-muted/90 max-w-xl leading-relaxed">
              {PROFILE.subline}
            </p>

            <p className="border-l-2 border-accent pl-3 font-mono text-xs text-fg-faint">
              {PROFILE.wittyNote}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#projects"
                className="clip-chamfer-sm inline-flex items-center gap-2 bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink transition-transform hover:-translate-y-0.5"
              >
                See Builds
                <ArrowDownRight className="h-4 w-4" />
              </a>

              <a
                href={PROFILE.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-border-strong bg-surface px-4 py-2.5 text-sm font-medium text-fg hover:border-accent transition-colors"
              >
                <GitHubIcon className="h-4 w-4" />
                GitHub
              </a>

              <button
                type="button"
                onClick={copyEmail}
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface-2/60 px-3.5 py-2.5 font-mono text-xs text-fg-muted hover:text-fg hover:border-border-strong transition-colors"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-accent" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied!" : PROFILE.email}
              </button>
            </div>
          </motion.div>

          {/* Right interactive terminal */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.12, ease: EASE }}
          >
            <HeroTerminal />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
