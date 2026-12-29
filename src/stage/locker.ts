import { T } from "./timeline";

/** The locker of the security chapter: my application lies in it, and the door shows what each person may do with it. */
export const ASKING = ["A Stranger", "A Club Member", "An Admin", "The Owner", "Someone Cheating"];
/** When my name lands on the paper, and when each person comes to the door. */
export const ASKED = [T.safe - 0.16, T.safe + 0.3, T.safe + 0.85, T.safe + 1.4, T.safe + 1.95, T.safe + 2.45];
/** 0 the empty paper, 1 with my name on it, then the five people. */
export const stateAt = (p: number) => ASKED.filter((x) => p >= x).length;
/** Seconds after the last one arrives at which each trick hits the door. The page shows its line at the same moment. */
export const HITS = [1.25, 1.7, 2.15, 2.6];

/** What each state asks for: door open, behind glass, taken out, which paper, and the lamp (0 off, 1 yes, 2 no). */
const WANT = [[1, 0, 0, 0, 0], [1, 0, 0, 1, 0], [0, 0, 0, 1, 2], [1, 1, 0, 1, 1], [1, 0, 0, 2, 1], [1, 0, 1, 2, 1], [0, 0, 0, 2, 2]];

/** Moves the parts by themselves once scrolling has called the next person, always in an order that a real door could do. */
export function createDoor() {
  let open = 1, glass = 0, out = 0, paper = 0, bolt = 0, last = -1, was = -1, since = 0;
  const speed = { open: 0, glass: 0, out: 0, bolt: 0 };
  return (p: number, time: number) => {
    const s = stateAt(p), [o, g, u, w, lamp] = WANT[s], dt = time - last; last = time;
    if (s !== was) { since = 0; was = s; }
    if (dt <= 0 || dt > 0.5) { open = o; glass = g; out = u; paper = w; bolt = 1 - o; since = 99; speed.open = speed.glass = speed.out = speed.bolt = 0; }
    else {
      since += dt;
      const go = (name: keyof typeof speed, x: number, to: number, pull: number) => { let v = x; for (let i = 0; i < 4; i++) { const h = dt / 4; speed[name] += ((to - v) * pull * pull - speed[name] * 2 * pull) * h; v += speed[name] * h; } return v; };
      // bolts out of the way, then the door, then the paper; and the same way back
      open = go("open", open, o ? (bolt < 0.15 ? 1 : 0) : out < 0.12 ? 0 : 1, s === 6 ? 9 : 5.5); if (open < 0) { open = 0; speed.open = 0; }
      bolt = go("bolt", bolt, !o && open < 0.02 ? 1 : 0, 16);
      glass = go("glass", glass, g, 5); out = go("out", out, u && open > 0.85 ? 1 : 0, 5); paper += (w - paper) * (1 - Math.exp(-dt * 7));
    }
    const hits = s === 6 && since < 90 ? HITS.filter((x) => since >= x) : [];
    return { open, glass, out, paper, bolt, lamp, hit: hits.length ? since - hits[hits.length - 1] : 9 };
  };
}

/** The paper, in its own pixels. */
const W = 1480, H = 1080, ROW = 300, NEXT = 135, NAME = [900, 500, 54];
/** Half its size in the drawing, how deep it lies, and how the drawing is seen. The shader has the same numbers. */
const HALF = [1.98, 1.445], DEEP = -0.8, EYE = 8.4, WIDE = 3.55;
const RECORD: [string, string, string, string][] = [["Name", "", "Harsha Sakamuri", "Harsha Sakamuri"], ["Email", "me@example.com", "me@example.com", "me@example.com"], ["Phone", "00000 00000", "00000 00000", "00000 00000"], ["Wants", "Cloud, DevOps", "Cloud, DevOps", "Cloud, DevOps"], ["Step", "New", "New", "Interview"], ["Notes", "None yet", "None yet", "Meet on Friday"]];

/** Three papers under each other: without my name, as I sent it, and after an admin has worked on it. */
export function papers() {
  const c = document.createElement("canvas"); c.width = W; c.height = H * 3; const x = c.getContext("2d")!, family = getComputedStyle(document.body).fontFamily;
  for (let n = 0; n < 3; n++) {
    x.save(); x.translate(0, H * n); x.fillStyle = "#fbf7ee"; x.fillRect(0, 0, W, H); x.textBaseline = "alphabetic"; x.fontStretch = "expanded";
    x.fillStyle = "#1a0604"; x.font = `800 96px ${family}`; x.letterSpacing = "-3px"; x.fillText("Application", 80, 172);
    RECORD.forEach((r, i) => {
      const y = ROW + i * NEXT, says = r[n + 1], fresh = n === 2 && i > 3; x.fontStretch = "normal"; x.letterSpacing = "0px";
      if (i) { x.fillStyle = "#1a060422"; x.fillRect(80, y - NEXT / 2, W - 160, 3); }
      if (says && (!i || fresh)) { x.fillStyle = i ? "#17a567" : "#ffb300"; x.beginPath(); x.roundRect(NAME[0] - NAME[1], y - NAME[2], NAME[1] * 2, NAME[2] * 2, 24); x.fill(); }
      x.fillStyle = "#1a0604a0"; x.font = `600 50px ${family}`; x.fillText(r[0], 80, y + 18);
      x.fillStyle = fresh ? "#ffffff" : "#1a0604"; x.font = `750 64px ${family}`; x.fillText(says, 432, y + 23);
    });
    x.restore();
  }
  return c;
}

/** The middle of the door in the window: 1 is half the height of the window. */
export const middle = (aspect: number) => [0.9 * Math.min(aspect / 1.6, 1.25), -0.02];
/** Where my name is in the window, and half the size of its yellow field: the pill lands there. */
export function mine(aspect: number) {
  const [x, y] = middle(aspect), k = EYE / (EYE - DEEP) / WIDE;
  return { at: [x + ((NAME[0] / W) * 2 - 1) * HALF[0] * k, y + (1 - (ROW / H) * 2) * HALF[1] * k], half: [(NAME[1] / W) * 2 * HALF[0] * k, (NAME[2] / H) * 2 * HALF[1] * k] };
}
