"use client";

import { useEffect, useRef } from "react";
import { ART, ASHURA, BLINDBUILD, CLUB, DEVPIT, EMAIL, FIELDS, GITHUB, INTERNSHIP, LINE, MAILTO, MORE, QUIZ, SKILLS, WALLSONG, type Project } from "@/data/facts";
import { Icon } from "@/ui/icon";
import { Links } from "@/ui/buttons";
import { Proof } from "@/ui/proof";
import { createField } from "./field";
import { loadImage } from "./fluid";
import { roll } from "./clips";
import { T, clamp, mix, soft } from "./timeline";
import "./phone.css";

/** A window taller than wide gets its own page: the same world, with cards that scroll over it. */
export const TALL = "(max-aspect-ratio: 4/5)";

/** at: the moment of the long page whose world stands behind this card. */
type Card = { at: number; title: string; of?: Project; text: string; more?: string[]; picture?: string; clip?: string; dark?: boolean };
const CARDS: Card[] = [
  { at: 3.1, title: "I Keep Data in Order.", of: CLUB, dark: true, text: "The website and staff system of a student club at VIT Chennai. Every application lands in PostgreSQL as one row that people can sort, answer and never lose." },
  { at: T.safe + 1.1, title: "Private Stays Private.", text: "People send personal details to The Fable Club. The database itself decides who gets to see them.", more: ["A stranger can send an application, and read none.", "A member can read, but not change a letter.", "An admin can answer. Only an owner can remove.", "Apply twice, or copy the list? Refused."] },
  { at: 9.4, title: "I Ship on Every Push.", of: QUIZ, text: "Its AWS pipeline is written as code: lint, tests, a cost check, then deploy. If a gate says no, nothing goes out." },
  { at: 10.8, title: "I Can Always Roll Back.", text: "Every version of The Fable Club's site is kept. A bad day is one press away from yesterday.", clip: "club" },
  { at: 14.4, title: "I Keep Machines Under Control.", of: DEVPIT, dark: true, text: "My own app for everything that runs on my computer: repos, containers, AI models, coding agents and disks.", picture: "/stage/devpit-2.webp" },
  { at: 23.4, title: "I Live in Linux.", of: ASHURA, dark: true, text: "The desktop I built on Arch Linux and use every day. It takes its colours from the wallpaper.", picture: "/stage/columbina.webp" },
  { at: 25, title: "I Publish Tools People Install.", of: WALLSONG, dark: true, text: "Gives every wallpaper its own song. Change the wallpaper and the music follows. Rename the picture and the song stays with it.", more: WALLSONG.parts.slice(0, 2), picture: "/walls/fuji-small.webp" },
  { at: 28.7, title: "I Build for Everyone at Once.", of: QUIZ, text: `${QUIZ.line} ${INTERNSHIP}`, more: QUIZ.parts, clip: "quiz-host" },
  { at: 30.9, title: "I Handle the Rush.", of: BLINDBUILD, dark: true, text: "A six hour build event. Every team pulls for its brief in the same moment, and no two can get the same one.", more: BLINDBUILD.parts, clip: "blindbuild" },
];
/** A recording, that plays while it can be seen. */
const Clip = ({ name }: { name: string }) => <video src={`/video/${name}.mp4`} muted loop playsInline preload="none" aria-label={`${name}, recorded`} />;

export function Phone() {
  const canvas = useRef<HTMLCanvasElement>(null), root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const tall = matchMedia(TALL), turned = () => location.reload();
    tall.addEventListener("change", turned);
    if (!tall.matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return () => tall.removeEventListener("change", turned);
    const watch = new IntersectionObserver((l) => l.forEach((e) => roll([e.target as HTMLVideoElement], e.isIntersecting, 4)), { threshold: 0.25 }); root.current!.querySelectorAll("video").forEach((v) => watch.observe(v));
    const field = createField(canvas.current!), stops = [...root.current!.querySelectorAll<HTMLElement>("[data-at]")], levels = new Float32Array(48), finger = { x: 0, y: 0, on: 0 };
    let raf = 0, p = 0.9, last = 0, quality = 0.75, slow = 0, stop = false;
    let places: [number, number][] = []; const measure = () => { places = stops.map((e) => { const r = e.getBoundingClientRect(); return [r.top + scrollY + Math.min(r.height, innerHeight) / 2, +e.dataset.at!]; }); };
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick); const ms = Math.min(100, now - last); last = now; if (!field) return;
      const y = scrollY + innerHeight / 2; let i = places.findIndex((s) => s[0] > y); if (i < 0) i = places.length - 1; i = Math.max(1, i);
      const [a, b] = [places[i - 1], places[i]], goal = mix(a[1], b[1], soft(clamp((y - a[0]) / (b[0] - a[0])))); p += (goal - p) * (1 - Math.exp(-ms * 0.009));
      slow = ms > 24 ? slow + 1 : Math.max(0, slow - 0.2); if (slow > 12 && quality > 0.35) { quality -= 0.1; slow = 0; }
      field.draw({ p, time: now / 1000, quality, mouse: finger, levels, seen: 1, tall: true });
    };
    (async () => {
      if (!field) return; const [studio, irr] = await Promise.all([loadImage("/stage/studio.png"), loadImage("/stage/irr.png"), document.fonts.ready]); if (stop) return;
      field.picture(2, studio); field.picture(3, irr); field.prepare(); measure();
      if (field.test({ p: 3, time: 0, quality: 0.4, mouse: finger, levels, seen: 1, tall: true }) > 60) return;
      canvas.current!.dataset.on = ""; raf = requestAnimationFrame(tick);
    })();
    const touch = (e: PointerEvent) => { finger.x = (e.clientX / innerWidth) * 2 - 1; finger.y = (e.clientY / innerHeight) * 2 - 1; finger.on = 1; }, up = () => { finger.on = 0; };
    const seen = new ResizeObserver(measure); seen.observe(root.current!);
    addEventListener("pointerdown", touch); addEventListener("pointermove", touch); addEventListener("pointerup", up); addEventListener("pointercancel", up);
    return () => { stop = true; cancelAnimationFrame(raf); seen.disconnect(); watch.disconnect(); tall.removeEventListener("change", turned); removeEventListener("pointerdown", touch); removeEventListener("pointermove", touch); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); };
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
            Email Me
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
          {c.clip && <Clip name={c.clip} />}
          {c.of ? <Proof of={c.of}>{c.text}</Proof> : <p>{c.text}</p>}
          {c.more && (
            <ul>
              {c.more.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          )}
          {c.of && <Links of={c.of} />}
          {c.of === ASHURA && <a className="credit" href={ART.href} target="_blank" rel="noreferrer">Artwork by {ART.by}</a>}
        </section>
      ))}
      <section data-at="32.6">
        <h2>I Build Whole Products.</h2>
        <p>From the first screen to the server behind it.</p>
        {MORE.map((m, i) => (
          <article key={m.id}>
            {i === 0 && <Clip name={m.id} />}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {i === 1 && <img className="whole" src="/stage/enginecare.webp" alt="The model says 49 flights left, and really there were 44" loading="lazy" />}
            <h3>{m.name}</h3>
            <p>{m.line}</p>
            <Links of={m} />
          </article>
        ))}
      </section>
      <section data-at="36.2">
        <h2>Your Turn to Write.</h2>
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
            Email Me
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
