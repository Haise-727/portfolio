import type { Mat, Picture, Vec } from "./fluid";
import { linear } from "./fluid";
import { T, clamp, inCubic, inOut, mix, outCubic, part, soft } from "./timeline";

/** The mouse and clicks, on top of what scrolling does. */
export type Hand = {
  /** Lean of the pill, -1 to 1, and how near the mouse is, 0 to 1. */
  x: number; y: number; near: number;
  /** The mouse on the page, in stage units. */
  px: number; py: number; dent: number;
  /** My row was moved to its next step. */
  picked: boolean; press: number;
  /** Seconds since an attempt hit the wall. */
  hit: number;
  /** Seconds, for the folds of the page. */
  time: number;
};

const rx = (a: number): Mat => { const c = Math.cos(a), s = Math.sin(a); return [[1, 0, 0], [0, c, -s], [0, s, c]]; };
const ry = (a: number): Mat => { const c = Math.cos(a), s = Math.sin(a); return [[c, 0, s], [0, 1, 0], [-s, 0, c]]; };
const rz = (a: number): Mat => { const c = Math.cos(a), s = Math.sin(a); return [[c, -s, 0], [s, c, 0], [0, 0, 1]]; };
const mul = (a: Mat, b: Mat): Mat => a.map((r) => [0, 1, 2].map((j) => r[0] * b[0][j] + r[1] * b[1][j] + r[2] * b[2][j]));
const turn = (m: Mat, v: Vec): Vec => m.map((r) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
const add = (a: Vec, b: Vec) => a.map((x, i) => x + b[i]);
const sub = (a: Vec, b: Vec) => a.map((x, i) => x - b[i]);
const blend = (a: Vec, b: Vec, t: number) => a.map((x, i) => mix(x, b[i], t));

/** The button on the page: where it sits and half its size, in units. */
export const BUTTON = { pos: [3.62, -0.42], half: [2.72, 1.42] };
/** Where the pill rests while the wall is tested, and half its size. */
export const GUARDED = { pos: [4.05, 0.7], half: [2.05, 1.1] };
/** The staff screen: its size, and where my row is on it, in its own pixels. */
export const SCREEN = { w: 1048, h: 1956, row: 988, rw: 976, rh: 192 };
/** When each attempt reaches the wall. */
export const ATTEMPTS = 6;
export const hitAt = (i: number) => T.safe + 0.62 + i * 0.34;

const LIGHT = [linear("#E6E7E8"), linear("#C2C4C7")], NIGHT = [linear("#2A2A2C"), linear("#141415")], PAPER = "#FAF9F5";
const YELLOW = "#FFB300", BLUE = "#2B50FF";

/** Threads: place along the pill, thickness, when they snap, bend, and where they hold it. */
const THREADS = [
  [-0.95, 0.3, 1.02, 0.16, 0.62], [-0.62, 0.56, 1.24, -0.12, 0.5], [-0.22, 0.34, 1.08, 0.14, 0.16], [0.1, 0.78, 1.36, 0.12, 0.04],
  [0.4, 0.36, 1.14, -0.16, 0.16], [0.66, 0.54, 1.29, 0.12, 0.52], [0.98, 0.28, 1.05, -0.14, 0.66],
];

/** The page, the pill and the threads between them, from one number. 0 is the page at rest, 1.4 is the pill alone. */
function pulled(p: number, hand: Hand): Picture {
  const [bx, by] = BUTTON.pos, [hw, hh] = BUTTON.half;
  const pull = inOut(part(p, 0.12, 1.3)), drop = inCubic(part(p, 1.26, 1.82));
  const pageR = rx(-(pull * 1.22 + drop * 0.25));
  const root = [mix(bx, 0, soft(part(p, 0.15, 1.05))), mix(by, -3.45, pull) - drop * 9, mix(0, -1.1, pull) - drop * 1.5];
  const pageP = sub(root, turn(pageR, [bx, by, 0]));
  // the pill lags behind the page, gives when the last thread lets go, then rests
  const free = p - 1.36, kick = free > 0 ? Math.exp(-free * 5.5) * Math.sin(free * 15) : 0;
  const lift = inOut(part(p, 0.2, 1.34)), tilt = Math.sin(Math.PI * part(p, 0.12, 1.38)) * 0.42, home = soft(part(p, 1.36, 1.86));
  const pillP = [mix(bx, 0, inOut(part(p, 0.15, 1.15))), mix(by, 1.15, lift) * (1 - home) + kick * 0.26, mix(mix(0.12, -0.9, lift), 1.3, home)];
  const lean = mul(rx(hand.y * 0.16 * hand.near), ry(hand.x * 0.16 * hand.near));
  const pillR = mul(rx(-tilt + kick * 0.16), mul(lean, rz(Math.sin(Math.PI * part(p, 0.2, 1.2)) * -0.05)));
  const stretch = clamp(lift * 1.2) * (1 - part(p, 1.1, 1.36)), squash = kick * 0.05;

  const A: Vec = [], B: Vec = [], C: Vec = [];
  THREADS.forEach(([x, r0, snap, bend, hold], i) => {
    const thin = clamp(1 - part(p, 0.3, snap)), after = part(p, snap, snap + 0.32), gap = outCubic(after), born = part(p, 0.12, 0.3), at = 0.56 + i * 0.015 - (i % 2) * 0.05;
    const a = add(turn(pageR, [bx + x * hw * 0.86, by - 0.1, -0.12]), pageP);
    const b = add(turn(pillR, [mix(x, Math.sign(x) * hold, lift) * hw * 0.9, -hh * mix(0.1, 0.78, lift), -0.08]), pillP);
    A.push(...a, mix(r0 * 1.15, r0, part(p, 0.3, snap)) * (1 - after) * born - after * 0.06);
    B.push(...b, mix(r0 * 1.15, r0 * 0.85, part(p, 0.3, snap)) * (1 - after * 0.97) * born - (after >= 1 ? 0.06 : 0));
    C.push(p > snap ? at * (1 - gap) : 2, p > snap ? mix(at, 1, gap) : -2, bend * lift * (p > snap ? 1 + after : 1), Math.max(0.016, r0 * thin ** 1.55) * born);
  });
  // one small drop is left behind by the thickest thread and falls
  const q = part(p, 1.37, 1.8), a = A.slice(12, 15), b = B.slice(12, 15), y = mix(a[1], b[1], 0.5) - q * q * 5, r = p > 1.37 && q < 1 ? 0.1 : -0.3;
  A.push(mix(a[0], b[0], 0.5), y, mix(a[2], b[2], 0.5), r); B.push(mix(a[0], b[0], 0.5), y - 0.001, mix(a[2], b[2], 0.5), r); C.push(2, -2, 0, r);

  const ring = Math.max(0, p - 1.2), size = [hw * 2, hh * 2];
  return {
    on: p < 1.84 ? 1 : 0, scrOn: 0, pageR, pageP, pillR, pillP,
    pillB: [hw * (1 - stretch * 0.03 + squash), hh * (1 + stretch * 0.07 - squash), mix(0.3, 0.46, lift), mix(0.26, 0.4, lift)],
    scrR: rx(0), scrP: [0, 0, -40], scrB: [1, 0, 0, 0.1], scrUV: [0, 0, 1, 1], A, B, C,
    rip: [bx, by, ring * 3, ring > 0 ? 0.07 * Math.exp(-ring * 3) * part(p, 1.2, 1.26) : 0],
    dent: [hand.px, hand.py, hand.dent * (1 - part(p, 0.1, 0.4)), 0.5], lab: [...size, ...size],
    k1: mix(0.1, 1.05, part(p, 0.15, 0.7)) * (1 - part(p, 1.42, 1.7) * 0.7), k2: mix(0.42, 0.78, part(p, 0.2, 0.7)) * (1 - part(p, 1.4, 1.7) * 0.8),
    roll: soft(part(p, 1.62, 1.94)), envRot: -0.45 + p * 0.05, shade: mix(0.55, 0.8, pull), pillFlat: 0, dome: mix(0.1, 0.26, lift), focus: 0, scrFade: 0, flatBack: 0,
    pageInk: p > 0.1 ? 1 : 0, clear: p > 0.11 ? 1 : 0, scrClear: 0, wave: [0.5 * (1 - part(p, 0.5, 1.5)), hand.time], page: "#F7F7F5", pill: YELLOW, ink: "#111111", inkPill: "#111111", back: LIGHT[0], back2: LIGHT[1], paper: PAPER,
    labels: ["start", "mine"], pageTex: "landing", scrTex: "list1",
  };
}

/** From the landing page to the moment the pill leaves the guarded wall. */
export function application(p: number, hand: Hand): Picture {
  const s = pulled(Math.min(p, 2), hand), { row, w, h, rw, rh } = SCREEN;
  s.envRot = -0.45 + p * 0.05;
  if (p <= 2) return s;
  // the pill turns into one row of the real screen, the rest of the screen opens out from behind it, then the camera steps back
  const [hw, hh] = BUTTON.half, night = soft(part(p, 2.12, 2.62));
  const flat = inOut(part(p, 2.05, 2.62)), open = inOut(part(p, 2.42, 3.15)), back = inOut(part(p, 2.62, 3.4)), land = inOut(part(p, 2.62, 3.05));
  const bump = part(p, 3.02, 3.4), bounce = bump > 0 ? Math.exp(-bump * 5) * Math.sin(bump * 16) : 0, sway = Math.sin(Math.PI * part(p, 2.45, 3.4));
  // later the camera dives into the paper of that screen
  const dive = inOut(part(p, T.dive, T.safe + 0.05)), near = part(p, T.dive, T.safe);
  const S = mix(1.02, 0.765, back) * (1 + 9 * near ** 2.4), G = mix(1.02, 0.765, back) * mix(1, 1.045, back);
  s.back = blend(LIGHT[0], NIGHT[0], night); s.back2 = blend(LIGHT[1], NIGHT[1], night);
  s.scrR = mul(ry((mix(0, -0.13, back) - sway * 0.2) * (1 - dive)), rx((sway * -0.16 + mix(0, -0.02, back)) * (1 - dive)));
  s.scrP = [mix(0, 2.6, back) * (1 - dive), mix(0, -0.15, back) * (1 - dive), mix(0.6, 0, back)];
  s.scrOn = open > 0.001 && dive < 1 ? 1 : 0;
  const o = Math.max(0.02, open);
  s.scrB = [mix(4.6, w / 200, clamp(open * 3)) * S, (-(h - row) / 100) * S * o, (row / 100) * S * o, 0.16];
  s.scrUV = [0.5, (h - row) / h, 100 / (S * w), 100 / (S * h)];
  s.focus = soft(part(p, 2.9, 3.4)) * (1 - soft(part(p, T.dive - 0.1, T.dive + 0.25)));
  s.scrFade = soft(part(p, T.dive + 0.2, T.dive + 0.5));
  s.scrClear = soft(part(p, T.dive + 0.3, T.dive + 0.56));
  if (dive >= 1) { s.back = s.back2 = linear(PAPER); s.flatBack = 1; }

  const RW = (rw / 200 + 0.16) * G, RH = (rh / 200 + 0.13) * G;
  const lift = mix(0.7, 0.62, flat) * (1 - land) + 0.02 + bounce * 0.03 - hand.press * 0.05;
  s.pillB = [mix(hw, RW, flat), mix(hh, RH, flat), mix(0.46, 0.13, flat), mix(0.4, 0.11, flat)];
  s.pillFlat = flat * 0.9; s.dome = mix(0.26, 0.05, flat);
  s.pillP = add(s.scrP, turn(s.scrR, [-0.1 * back, 0, lift + back * 0.16])); s.pillR = s.scrR;
  s.labels = ["mine", hand.picked ? "row2" : "row1"]; s.scrTex = hand.picked ? "list2" : "list1"; s.roll = soft(part(p, 2.16, 2.5));
  const size = [hw * 2, hh * 2], k = s.pillB[1] / hh;
  s.lab = [size[0] * mix(1, k, 0.6), size[1] * mix(1, k, 0.6), ((rw / 100) * G * s.pillB[0]) / RW, ((rh / 100) * G * s.pillB[0]) / RW];
  s.envRot += flat * 0.06;
  if (p <= T.dive) return s;

  // out of the screen, back to a pill, behind the wall
  const round = inOut(part(p, T.dive + 0.05, T.safe)), away = inCubic(part(p, T.gather - 0.05, T.publish - 0.05));
  let shove = hand.hit < 1.2 ? Math.exp(-hand.hit * 6) * Math.sin(hand.hit * 22) : 0;
  for (let i = 0; i < ATTEMPTS; i++) { const t = (p - hitAt(i)) * 3.2; if (t > 0 && t < 1.6) shove += Math.exp(-t * 5) * Math.sin(t * 14); }
  const [gx, gy] = GUARDED.pos, [gw, gh] = GUARDED.half, size2 = [gw * 2, (gw * 2 * hh) / hw];
  s.pillP = add(blend(s.pillP, [gx, gy, 0.9], round), [shove * 0.12 + away * 8, 0, 0]);
  s.pillR = mul(ry(shove * 0.16 + hand.x * 0.2 * hand.near * round), rx(hand.y * 0.2 * hand.near * round - Math.sin(Math.PI * round) * 0.5));
  s.pillB = blend(s.pillB, [gw * (1 - shove * 0.03), gh * (1 + shove * 0.03), 0.42, 0.36], round);
  s.pillFlat = 0.9 * (1 - round); s.dome = mix(0.05, 0.24, round);
  s.labels = [s.labels[1], "mine"]; s.roll = soft(part(p, T.dive + 0.12, T.safe - 0.12)); s.lab = [s.lab[2], s.lab[3], ...size2];
  return s;
}

/** The last page: the same pull, played towards the page, with a blue pill. */
export function ending(p: number, hand: Hand): Picture {
  const t = part(p, T.sink + 0.42, T.end - 0.05), s = pulled(mix(1.9, 0, t < 1 ? t : 1), hand);
  s.pill = BLUE; s.inkPill = "#FFFFFF"; s.labels = ["email", "email"]; s.roll = 0; s.pageTex = "last"; s.pageInk = t < 0.94 ? 1 : 0; s.clear = t < 0.95 ? 1 : 0;
  s.envRot = -0.45 + t * 0.06; s.rip = [0, 0, 0, 0];
  return s;
}
