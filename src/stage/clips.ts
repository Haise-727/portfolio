/** Recordings play only while they are on screen. */
export function roll(clips: Iterable<HTMLVideoElement>, on: boolean, start = 0) {
  for (const v of clips) if (on === v.paused) { if (on && !v.played.length && start) v.currentTime = start; if (on) v.play().catch(() => {}); else v.pause(); }
}

/** Recordings of the same moment, seen from several screens: the others follow the first. */
export function together(clips: HTMLVideoElement[]) {
  const [lead, ...rest] = clips; if (lead.paused || lead.readyState < 3) return;
  for (const v of rest) if (!v.seeking && v.readyState > 1 && Math.abs(v.currentTime - lead.currentTime) > 0.09) v.currentTime = lead.currentTime;
}
