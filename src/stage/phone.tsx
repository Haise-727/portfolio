"use client";

import { useEffect, useRef } from "react";
import { ASHURA, BLINDBUILD, CLUB, DEVPIT, EMAIL, FIELDS, GITHUB, INTERNSHIP, LINE, MAILTO, MORE, SKILLS, WALLSONG, type Project } from "@/data/facts";
import { Icon } from "@/ui/icon";
import { Links } from "@/ui/buttons";
import { Proof } from "@/ui/proof";
import { createField } from "./field";
import { loadImage } from "./fluid";
import { clamp, mix, soft } from "./timeline";
import "./phone.css";

/** A window taller than wide gets its own page: the same world, with cards that scroll over it. */
export const TALL = "(max-aspect-ratio: 4/5)";

/** at: the moment of the long page whose world stands behind this card. */
type Card = { at: number; title: string; of?: Project; text: string; more?: string[]; picture?: string; dark?: boolean };
const CARDS: Card[] = [
  { at: 3.1, title: "I manage databases.", of: CLUB, dark: true, text: "The website and staff system of a student club at VIT Chennai. Every application lands in PostgreSQL as one row that people can sort, answer and never lose." },
  { at: 6.2, title: "I keep them locked.", text: "At The Fable Club every rule lives in the database, so no page can skip one.", more: ["Send it twice? The database turns the copy away.", "Read the whole list? The public key cannot.", "Make yourself an admin? Nobody can change their own level."] },
  { at: 8.3, title: "I run CI/CD.", text: "At The Fable Club one press checks, saves, builds and ships the site. Every version is kept, so a bad day is one press away from yesterday.", picture: "/stage/club.webp" },
  { at: 12.4, title: "I run the machines.", of: DEVPIT, dark: true, text: "My own tool for running every repo on one machine, and the AI agents working in them." },
  { at: 18.1, title: "I live in Linux.", of: ASHURA, dark: true, text: "The desktop I built on Arch Linux and use every day. It takes its colours from the wallpaper.", picture: "/stage/columbina.webp" },
  { at: 19.8, title: "I ship packages.", of: WALLSONG, dark: true, text: "Gives every wallpaper its own song.", more: WALLSONG.parts.slice(0, 2) },
  { at: 22.2, title: "I run the software for a whole club.", of: BLINDBUILD, dark: true, text: "The portal for the club's six hour build event. It was load tested first, with a written plan for when things go wrong." },
];

export function Phone() {
  const canvas = useRef<HTMLCanvasElement>(null), root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const tall = matchMedia(TALL), turned = () => location.reload();
    tall.addEventListener("change", turned);
    if (!tall.matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return () => tall.removeEventListener("change", turned);
    const field = createField(canvas.current!), stops = [...root.current!.querySelectorAll<HTMLElement>("[data-at]")], levels = new Float32Array(48), finger = { x: 0, y: 0, on: 0 };
    let raf = 0, p = 0.9, last = 0, quality = 0.75, slow = 0, stop = false;
    let places: [number, number][] = []; const measure = () => { places = stops.map((e) => { const r = e.getBoundingClientRect(); return [r.top + scrollY + Math.min(r.height, innerHeight) / 2, +e.dataset.at!]; }); };
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick); const ms = Math.min(100, now - last); last = now; if (!field) return;
      const y = scrollY + innerHeight / 2; let i = places.findIndex((s) => s[0] > y); if (i < 0) i = places.length - 1; i = Math.max(1, i);
      const [a, b] = [places[i - 1], places[i]], goal = mix(a[1], b[1], soft(clamp((y - a[0]) / (b[0] - a[0])))); p += (goal - p) * (1 - Math.exp(-ms * 0.009));
      slow = ms > 24 ? slow + 1 : Math.max(0, slow - 0.2); if (slow > 12 && quality > 0.35) { quality -= 0.1; slow = 0; }
      field.draw({ p, time: now / 1000, quality, mouse: finger, hit: 9, levels, seen: 1, tall: true });
    };
    (async () => {
      if (!field) return; const [studio, irr] = await Promise.all([loadImage("/stage/studio.png"), loadImage("/stage/irr.png"), document.fonts.ready]); if (stop) return;
      field.picture(2, studio); field.picture(3, irr); measure();
      if (field.test({ p: 3, time: 0, quality: 0.4, mouse: finger, hit: 9, levels, seen: 1, tall: true }) > 60) return;
      canvas.current!.dataset.on = ""; raf = requestAnimationFrame(tick);
    })();
    const touch = (e: PointerEvent) => { finger.x = (e.clientX / innerWidth) * 2 - 1; finger.y = (e.clientY / innerHeight) * 2 - 1; finger.on = 1; }, up = () => { finger.on = 0; };
    const seen = new ResizeObserver(measure); seen.observe(root.current!);
    addEventListener("pointerdown", touch); addEventListener("pointermove", touch); addEventListener("pointerup", up); addEventListener("pointercancel", up);
    return () => { stop = true; cancelAnimationFrame(raf); seen.disconnect(); tall.removeEventListener("change", turned); removeEventListener("pointerdown", touch); removeEventListener("pointermove", touch); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); };
  }, []);

  return (
    <div className="phone" ref={root}>
      <canvas ref={canvas} aria-hidden />
      <section className="hello" data-at="0.9">
        <h1>
          Harsha
          <br />
          Sakamuri
        </h1>
        <p className="big">{LINE}</p>
        <dl>
          {FIELDS.map(([a, b]) => (
            <div key={a}>
              <dt>{a}</dt>
              <dd>{b}</dd>
            </div>
          ))}
        </dl>
        <div className="links">
          <a className="button yellow" href={MAILTO}>
            <Icon name="mail" />
            Email me
          </a>
          <a className="button" href={GITHUB} target="_blank" rel="noreferrer">
            <Icon name="github" />
            GitHub
          </a>
        </div>
      </section>
      {CARDS.map((c) => (
        <section key={c.title} data-at={c.at} data-dark={c.dark || undefined}>
          <h2>{c.title}</h2>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {c.picture && <img src={c.picture} alt="" loading="lazy" />}
          {c.of ? <Proof of={c.of}>{c.text}</Proof> : <p>{c.text}</p>}
          {c.more && (
            <ul>
              {c.more.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          )}
          {c.of && <Links of={c.of} />}
        </section>
      ))}
      <section data-at="24">
        <h2>I build whole products.</h2>
        <p>{INTERNSHIP}</p>
        {MORE.map((m) => (
          <article key={m.id}>
            <h3>{m.name}</h3>
            <p>{m.line}</p>
            <Links of={m} />
          </article>
        ))}
      </section>
      <section data-at="25.6">
        <h2>Your turn to write.</h2>
        <dl>
          {SKILLS.map(([a, b]) => (
            <div key={a}>
              <dt>{a}</dt>
              <dd>{b}</dd>
            </div>
          ))}
        </dl>
        <div className="links">
          <a className="button yellow" href={MAILTO}>
            <Icon name="mail" />
            Email me
          </a>
          <a className="button" href={GITHUB} target="_blank" rel="noreferrer">
            <Icon name="github" />
            GitHub
          </a>
        </div>
        <p className="address">{EMAIL}</p>
      </section>
    </div>
  );
}
