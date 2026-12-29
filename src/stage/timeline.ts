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
  grow: 11,
  releases: 11.8,
  lights: 13.1,
  devpit: 13.8,
  draw: 17.4,
  desk: 19.7,
  music: 22,
  player: 22.55,
  dust: 23.7,
  song: 25.1,
  bars: 27.1,
  lead: 27.8,
  lever: 29.6,
  spin: 31.6,
  work: 32.2,
  sink: 35.5,
  end: 37,
} as const;

/** The dashboard's three tabs, and wallsong's three wallpapers: scrolling goes through them, and a click scrolls to one. */
export const TABS = [T.desk + 0.5, T.desk + 1.1, T.desk + 1.65];
export const WALLS_AT = [T.dust + 0.3, T.song + 0.7, T.song + 1.3];
/** Where a click on a wallpaper goes: it is up, and the words are there. */
export const WALLS_REST = [T.song + 0.38, T.song + 1, T.song + 1.68];

/** The chapters a visitor can jump to. `at` is a moment where the chapter is at rest. There are ten, like Ashura's workspaces. */
export const CHAPTERS = [
  { id: "start", name: "Application", at: 0, colour: "#ffb300" },
  { id: "club", name: "Databases", at: 3.7, colour: "#ffb300" },
  { id: "safe", name: "Security", at: 5.15, colour: "#ff5a36" },
  { id: "ship", name: "CI/CD", at: 9.2, colour: "#3a5bdc" },
  { id: "devpit", name: "Machines", at: 14.5, colour: "#22c97f" },
  { id: "ashura", name: "Linux", at: 19.6, colour: "#7d6bff" },
  { id: "wallsong", name: "Packages", at: 25.5, colour: "#ff3d81" },
  { id: "live", name: "Realtime", at: 28.7, colour: "#1fa86a" },
  { id: "work", name: "Products", at: 32.4, colour: "#39a9b8" },
  { id: "end", name: "Email Me", at: T.end, colour: "#2b50ff" },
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

/** The two changes between the three pieces of work: the blades, and the two halves. */
export const blades = (p: number) => inOut(part(p, T.work + 0.6, T.work + 1.3));
export const halves = (p: number) => inOut(part(p, T.work + 1.9, T.work + 2.6));
