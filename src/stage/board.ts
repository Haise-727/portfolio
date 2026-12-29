import { T } from "./timeline";

/** The board of the security chapter: the same application, and what the database lets each person do with it. */
export const COLS = 48, ROWS = 18, CELL = [3, 5];
const LETTERS = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,'@:+/-";
/** What a flap is: 0 bare, 1 blacked out, 2 my name, 3 a label, 4 yes, 5 what it says, 6 no. */
type Kind = 0 | 1 | 2 | 3 | 4 | 5 | 6;
const LEFT = 20, ACROSS = 11;
/** The row with my name on it, in cells: the yellow pill lands there. */
const MINE = { row: 4, col: LEFT + ACROSS, long: 15 };

type Line = [row: number, label: string, says: string, kind: Kind];
const RECORD: [string, string][] = [["NAME", "HARSHA SAKAMURI"], ["EMAIL", "ME@EXAMPLE.COM"], ["PHONE", "00000 00000"], ["WANTS", "CLOUD, DEVOPS"], ["STEP", "NEW"], ["NOTES", "MEET ON FRIDAY"]];
const seen = (who: string, open: boolean, may: [boolean, boolean, boolean]): Line[] => [
  [2, "ASKING", who, 5],
  ...RECORD.map(([a, b], i): Line => [MINE.row + i, a, b, i ? (open ? 5 : 1) : open ? 2 : 1]),
  ...(["READ IT", "CHANGE IT", "LET GO"] as const).map((a, i): Line => [11 + i, i === 2 ? "REMOVE" : a, may[i] ? "YES" : "NO", may[i] ? 4 : 6]),
];
const TRICKS: [string, string][] = [["APPLY TWICE", "TURNED AWAY"], ["SEND HUNDREDS", "STOPPED AFTER 3"], ["MAKE MYSELF AN ADMIN", "REFUSED"], ["COPY THE WHOLE LIST", "REFUSED"]];

/** Every state of the board, in the order scrolling goes through them. */
export const ASKING = ["A Stranger", "A Club Member", "An Admin", "The Owner", "Someone Cheating"];
const STATES: Line[][] = [
  [],
  [[MINE.row, "NAME", "HARSHA SAKAMURI", 2]],
  seen("A STRANGER", false, [false, false, false]),
  seen("A CLUB MEMBER", true, [true, false, false]),
  seen("AN ADMIN", true, [true, true, false]),
  seen("THE OWNER", true, [true, true, true]),
  TRICKS.flatMap(([a, b], i): Line[] => [[2 + i * 3, "", a, 5], [3 + i * 3, "", b, 6]]),
];
/** When each of them comes up. */
export const ASKED = [T.safe - 0.16, T.safe + 0.16, T.safe + 0.72, T.safe + 1.24, T.safe + 1.76, T.safe + 2.28];
export const stateAt = (p: number) => ASKED.filter((x) => p >= x).length;

/** One pixel for each flap: which letter, and what kind. The states lie under each other. */
export function boardCells() {
  const px = new Uint8Array(COLS * ROWS * STATES.length * 2);
  STATES.forEach((lines, s) => lines.forEach(([row, label, says, kind]) => {
    const put = (text: string, col: number, k: Kind) => [...text].forEach((c, i) => { const at = ((s * ROWS + row) * COLS + col + i) * 2; px[at] = Math.max(0, LETTERS.indexOf(c)); px[at + 1] = c === " " && k !== 1 && k !== 2 ? 0 : k; });
    if (label) put(label, LEFT, 3);
    put(says, label ? LEFT + ACROSS : LEFT, kind);
  }));
  return { px, w: COLS, h: ROWS * STATES.length };
}

/** The letters, each one as large as its flap. */
export function boardLetters() {
  const w = 96, h = 160, c = document.createElement("canvas"); c.width = w * 16; c.height = h * 4;
  const x = c.getContext("2d")!; x.fillStyle = "#000"; x.fillRect(0, 0, c.width, c.height); x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "alphabetic";
  x.font = `750 126px ${getComputedStyle(document.body).fontFamily}`;
  [...LETTERS].forEach((l, i) => { const m = x.measureText(l).width, k = Math.min(1, 80 / Math.max(1, m)); x.save(); x.translate(((i % 16) + 0.5) * w, (Math.floor(i / 16) + 0.5) * h + 45); x.scale(k, 1); x.fillText(l, 0, 0); x.restore(); });
  return c;
}

/** The part of the stage that the window shows: half its height and its middle, in rem. */
export const boardView = (aspect: number, tall?: boolean) => (tall ? [44 / aspect, 97.5, 38] : [Math.max(45, 72 / aspect), 72, 45]);
/** Where my row is in the window: middle and half its size, 1 is half the height of the window. */
export function mine(aspect: number) {
  const [hh] = boardView(aspect), x = (MINE.col + MINE.long / 2) * CELL[0], y = (MINE.row + 0.5) * CELL[1];
  return { at: [(x - 72) / hh, (45 - y) / hh], half: [(MINE.long * CELL[0]) / 2 / hh, CELL[1] / 2 / hh] };
}

/** The flaps turn by themselves once scrolling has asked for another state, so the board can always be read when the page rests. */
export function createFlip() {
  let from = 0, to = 0, q = 1, last = -1;
  return (p: number, time: number) => {
    const goal = stateAt(p), dt = time - last; last = time;
    if (goal !== to) { from = q > 0.5 ? to : from; to = goal; q = 0; }
    q = dt <= 0 || dt > 0.5 ? 1 : Math.min(1, q + dt / 1.15);
    return [from, to, q] as const;
  };
}
