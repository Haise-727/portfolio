"use client";

import { useEffect, useState } from "react";
import { Navbar } from "@/components/navbar";
import { CommandPalette } from "@/components/command-palette";
import { Hero } from "@/components/hero";
import { ProjectCard } from "@/components/project-card";
import { DomainsStage } from "@/components/domains-stage";
import { StackSection } from "@/components/stack-section";
import { ContactFooter } from "@/components/contact-footer";
import { PROJECTS } from "@/data/portfolio";

export default function Home() {
  const [cmdOpen, setCmdOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="relative min-h-screen bg-arch-grid">
      <Navbar onOpenCommand={() => setCmdOpen(true)} />
      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />

      <main>
        <Hero />

        {/* Featured Projects with hover-auto-scrolling tabs */}
        <section id="projects" className="py-16 sm:py-24 border-t border-border">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-accent">
                  Selected builds
                </p>
                <h2 className="mt-1 font-display text-3xl sm:text-4xl font-bold tracking-tight text-fg">
                  Projects & Infrastructure
                </h2>
              </div>
              <p className="max-w-md text-sm text-fg-muted">
                Every card has clickable tabs—hover to auto-switch every 6s, or click a tab to pin it.
              </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              {PROJECTS.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          </div>
        </section>

        <DomainsStage />
        <StackSection />
      </main>

      <ContactFooter />
    </div>
  );
}
