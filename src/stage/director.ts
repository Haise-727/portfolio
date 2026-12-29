import { STEP, T, clamp, mix, soft } from "./timeline";

/**
 * One loop for the whole page. Scrolling moves `p`. Every scene is told where p is and draws
 * itself from that number, so scrolling back plays everything backwards.
 */
export type Frame = {
  /** Where the visitor is, eased. */
  p: number;
  /** Seconds since the last frame. */
  dt: number;
  /** Seconds since the page opened. */
  time: number;
  mouse: Mouse;
  /** 0.4 to 1: how sharp the drawn scenes may be on this computer. */
  quality: number;
  /** The same, but never raised for a page at rest: for what is always in motion. */
  level: number;
  /** True when p, the mouse or a click changed something since the last frame. */
  moving: boolean;
};

export type Mouse = {
  /** In design pixels, from the middle of the 1440 by 900 stage. */
  x: number;
  y: number;
  /** In window pixels. */
  cx: number;
  cy: number;
  inside: boolean;
};

export type Scene = {
  from: number;
  to: number;
  frame(f: Frame): void;
  /** Called once when p enters or leaves the scene. */
  show?(on: boolean): void;
};

export type Director = ReturnType<typeof createDirector>;

/** Steps of sharpness. The lowest ones are for laptops without a graphics card. */
export const LEVELS = [0.4, 0.5, 0.62, 0.75, 0.88, 1];

export function createDirector(room: HTMLElement) {
  const scenes = new Set<Scene & { on?: boolean }>();
  const mouse: Mouse = { x: 0, y: 0, cx: 0, cy: 0, inside: false };
  const listeners = new Set<(p: number) => void>();
  let ride: ((to: number) => void) | null = null;
  let p = 0, last = 0, raf = 0, nudged = true, start = 0;
  let glide: { from: number; to: number; t: number; time: number } | null = null;
  let level = LEVELS.length - 1, slow = 0, fast = 0, best = 1000, settle = 0, ceiling = LEVELS.length - 1;
  let fixed: number | null = null, clock: number | null = null, idle = 0, skip = 0, weak = false;

  const per = () => innerHeight * STEP;
  const fit = () => { room.style.height = `${T.end * per() + innerHeight}px`; nudged = true; };

  /** Go lower when frames come late, and carefully back up when there is room again. */
  const judge = (ms: number, busy: boolean) => {
    if (!busy || ms > 400 || skip > 0) { skip = Math.max(0, skip - 1); return; }
    best = Math.min(best * 1.0005, ms);
    if (settle > 0) { settle--; return; }
    // the screen's own pace is not known, so late means late for this screen, and never above 60
    const late = ms > Math.max(best * 1.6, 19);
    slow = late ? slow + 1 : Math.max(0, slow - 0.25);
    fast = late ? 0 : fast + 1;
    if (slow > 7 && level > 0) { level--; ceiling = level; slow = 0; fast = 0; settle = 12; }
    else if (fast > 180 && level < ceiling) { level++; fast = 0; settle = 12; }
  };

  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    if (!start) start = now;
    const ms = last ? now - last : 16;
    last = now;
    const dt = Math.min(0.05, ms / 1000);
    if (glide) {
      glide.t += dt / glide.time;
      scrollTo(0, mix(glide.from, glide.to, soft(clamp(glide.t))));
      if (glide.t >= 1) glide = null;
    }
    // the browser rounds the height of the page, so its end may lie a hair behind the last scene
    const target = fixed ?? Math.min(T.end, scrollY / per()), before = p;
    p = fixed ?? p + (target - p) * (1 - Math.exp(-dt * 9));
    if (Math.abs(target - p) < 0.0004) p = target;
    const moving = nudged || p !== before;
    nudged = false;
    judge(ms, true); // the world behind the page is always moving
    // a page at rest is drawn once at full sharpness, however slow the computer is
    idle = moving ? 0 : idle + dt;
    const still = idle > 0.22;
    const f: Frame = { p, dt, time: clock ?? (now - start) / 1000, mouse, quality: still && !weak ? 1 : LEVELS[level], level: LEVELS[level], moving };
    for (const s of scenes) {
      const on = p >= s.from && p <= s.to;
      if (on !== s.on) { s.on = on; s.show?.(on); }
      if (on) s.frame(f);
    }
    for (const l of listeners) l(p);
  };

  const move = (e: PointerEvent) => {
    const u = Math.min(innerWidth / 1440, innerHeight / 900);
    mouse.cx = e.clientX; mouse.cy = e.clientY; mouse.inside = true;
    mouse.x = (e.clientX - innerWidth / 2) / u; mouse.y = (e.clientY - innerHeight / 2) / u;
    nudged = true;
  };
  // a browser also says "left" when it only hides a resting cursor: then nothing on the page may move
  const leave = () => {
    const edge = Math.min(mouse.cx, mouse.cy, innerWidth - mouse.cx, innerHeight - mouse.cy);
    if (edge > 60) return;
    mouse.inside = false; nudged = true;
  };
  const stop = () => { glide = null; };

  fit();
  p = Math.min(T.end, scrollY / per());
  addEventListener("resize", fit);
  addEventListener("pointermove", move, { passive: true });
  document.documentElement.addEventListener("pointerleave", leave);
  addEventListener("wheel", stop, { passive: true });
  addEventListener("touchstart", stop, { passive: true });
  addEventListener("keydown", stop);
  raf = requestAnimationFrame(tick);

  return {
    add(s: Scene) { const own = { ...s }; scenes.add(own); return () => { scenes.delete(own); }; },
    watch(fn: (p: number) => void) { listeners.add(fn); return () => { listeners.delete(fn); }; },
    /** A button that moves the page: the same as scrolling there. */
    go(to: number, time?: number) {
      const from = scrollY, dist = Math.abs(to - p);
      if (dist > 4 && ride) { glide = null; ride(to); return; }
      glide = { from, to: to * per(), t: 0, time: time ?? clamp(dist * 1.3, 0.5, 3.4) };
    },
    /** Who carries the visitor to a place that is far away. */
    carry(fn: typeof ride) { ride = fn; },
    /** Be there at once: only while the ride covers the page. */
    land(to: number) { glide = null; p = to; scrollTo(0, to * per()); nudged = true; },
    mouse,
    /** Draw one more frame although nothing scrolled. */
    nudge() { nudged = true; },
    /** For filming: hold p at a value, and the time too. */
    hold(at: number | null, time: number | null = null) { fixed = at; clock = time; nudged = true; },
    now: () => ({ p, level, best }),
    /** Start at the sharpness this computer can keep up with. `time` draws one frame and says how many ms it took. Gives back the time at the lowest. */
    pace(time: (quality: number) => number) {
      level = 0; const lowest = time(LEVELS[0]);
      if (lowest < 11) while (level < LEVELS.length - 1 && time(LEVELS[level + 1]) < 11) level++;
      ceiling = level;
      settle = 10; return lowest;
    },
    /** This computer draws everything itself: never ask it for a sharp still. */
    weak() { weak = true; },
    end() {
      cancelAnimationFrame(raf);
      removeEventListener("resize", fit); removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      removeEventListener("wheel", stop); removeEventListener("touchstart", stop); removeEventListener("keydown", stop);
    },
  };
}
