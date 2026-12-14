"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { MORE_BUILDS, STACK_GROUPS } from "@/data/portfolio";

export function StackSection() {
  const [hoveredTech, setHoveredTech] = useState<{ name: string; usedIn: string[] } | null>(null);

  return (
    <section id="stack" className="py-16 sm:py-24 border-t border-border">
      <div className="mx-auto max-w-6xl px-5 sm:px-8 space-y-16">
        {/* Stack Matrix */}
        <div>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-accent">
                Toolbox
              </p>
              <h2 className="mt-1 font-display text-3xl sm:text-4xl font-bold tracking-tight text-fg">
                What I actually ship with
              </h2>
            </div>
            <p className="h-5 max-w-full truncate font-mono text-xs text-fg-muted">
              {hoveredTech
                ? `${hoveredTech.name} → ${hoveredTech.usedIn.join(", ")}`
                : "hover any tool to see where it runs"}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STACK_GROUPS.map((group) => (
              <div
                key={group.title}
                className="rounded-2xl border border-border bg-surface p-5 space-y-4"
              >
                <h3 className="font-mono text-xs uppercase tracking-wider text-fg-faint">
                  {group.title}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {group.items.map((item) => {
                    const active = hoveredTech?.name === item.name;
                    return (
                      <span
                        key={item.name}
                        onMouseEnter={() => setHoveredTech(item)}
                        onMouseLeave={() => setHoveredTech(null)}
                        className={`cursor-default rounded-lg border px-2.5 py-1.5 font-mono text-xs transition-colors ${
                          active
                            ? "border-accent bg-accent-soft text-fg"
                            : "border-border-strong bg-surface-2/70 text-fg-muted hover:text-fg"
                        }`}
                      >
                        {item.name}
                      </span>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Compact More Builds list */}
        <div>
          <h3 className="mb-4 font-mono text-xs uppercase tracking-wider text-fg-faint">
            Other builds & experiments
          </h3>
          <div className="divide-y divide-border rounded-2xl border border-border bg-surface">
            {MORE_BUILDS.map((b) => (
              <div
                key={b.name}
                className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between hover:bg-surface-2/50 transition-colors"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-3">
                    <span className="font-display font-semibold text-fg">{b.name}</span>
                    <span className="font-mono text-[11px] text-fg-faint">{b.tech}</span>
                  </div>
                  <p className="text-sm text-fg-muted">{b.desc}</p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {b.liveUrl && (
                    <a
                      href={b.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-xs text-accent hover:underline"
                    >
                      Live <ArrowUpRight className="h-3 w-3" />
                    </a>
                  )}
                  <a
                    href={b.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-xs text-fg-muted hover:text-fg"
                  >
                    GitHub <ArrowUpRight className="h-3 w-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
