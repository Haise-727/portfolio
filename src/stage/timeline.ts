/**
 * Where every chapter starts and ends, in "steps" of scroll.
 * One step is STEP screens of wheel, so nothing here depends on the size of the window.
 */
export const STEP = 1.5;

export const T = {
  pull: 0,
  row: 2.05,
  dive: 4.1,
  safe: 4.7,
  gather: 7.5,
  publish: 7.9,
  grow: 8.5,
  releases: 9.3,
  lights: 10.6,
  devpit: 11.3,
  draw: 13.8,
  desk: 16.1,
  dust: 18.3,
  song: 19.2,
  bars: 20.2,
  lead: 20.9,
  lever: 21.7,
  spin: 22.85,
  work: 23.45,
  sink: 24.55,
  end: 26.05,
} as const;

/** The chapters a visitor can jump to. `at` is a moment where the chapter is at rest. */
export const CHAPTERS = [
  { id: "start", name: "Application", at: 0, colour: "#ffb300" },
  { id: "club", name: "Databases", at: 3.7, colour: "#ffb300" },
  { id: "ship", name: "CI/CD", at: 8.25, colour: "#d97757" },
  { id: "devpit", name: "Servers", at: 12.1, colour: "#3ecf8e" },
  { id: "ashura", name: "Linux", at: 16.0, colour: "#7d6bff" },
  { id: "wallsong", name: "Packages", at: 19.7, colour: "#ff3d81" },
  { id: "leading", name: "Leading", at: 21.4, colour: "#e2b46b" },
  { id: "work", name: "Building", at: 24, colour: "#39a9b8" },
  { id: "end", name: "Email me", at: T.end, colour: "#2b50ff" },
] as const;

export type ChapterId = (typeof CHAPTERS)[number]["id"];

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** How far p has come from a to b, 0 to 1. */
export const part = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
/** Slow at both ends. */
export const inOut = (t: number) => t * t * t * (t * (6 * t - 15) + 10);
export const soft = (t: number) => t * t * (3 - 2 * t);
export const outCubic = (t: number) => 1 - (1 - t) ** 3;
export const outQuart = (t: number) => 1 - (1 - t) ** 4;
export const inCubic = (t: number) => t * t * t;
