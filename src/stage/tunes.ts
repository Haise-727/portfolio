import { SONGS } from "@/data/songs";

type Bars = { track(t: Record<string, unknown>): void; on(name: string, fn: (v: never) => void): void };

/** Connects the songs to the bars. Nothing sounds, and nothing is loaded, before play is pressed. `route` may take over a change of song, by scrolling to its wallpaper, and `stay` says when a song that ends begins again. */
export function playTunes(bars: Bars, changed: () => void, route: (n: number) => boolean, stay: () => boolean) {
  const bins = new Uint8Array(1024), sound = new Audio(); sound.preload = "none";
  let at = 0, ctx: AudioContext | null = null, gain: GainNode, an: AnalyserNode, volume = 0.35, repeat = "none", pos = 0, on = false, loaded = -1, touched = false, off = false, refused = false;
  const where = () => (loaded === at && sound.readyState > 0 ? sound.currentTime : pos);
  /** Up and down in a quarter of a second, so no song starts or stops with a click. */
  const fade = (to: number, long = 0.25) => { if (!ctx) return; gain.gain.cancelScheduledValues(ctx.currentTime); gain.gain.setTargetAtTime(to, ctx.currentTime, long / 3); };
  const start = (from: number) => {
    if (!ctx) { ctx = new AudioContext(); an = ctx.createAnalyser(); an.fftSize = 2048; an.smoothingTimeConstant = 0.7; gain = ctx.createGain(); gain.gain.value = 0; ctx.createMediaElementSource(sound).connect(an).connect(gain).connect(ctx.destination); }
    ctx.resume(); touched = true;
    if (loaded !== at) { sound.src = SONGS[at].file; loaded = at; }
    if (Math.abs(sound.currentTime - from) > 0.3) sound.currentTime = from;
    sound.play().catch((e: Error) => { if (e.name === "NotAllowedError") refused = true; if (on && sound.paused) { on = false; bars.track({ playing: false }); } }); fade(volume, 0.6); changed();
  };
  const halt = () => { pos = where(); fade(0); const n = at; setTimeout(() => { if (!on && n === at) sound.pause(); }, 260); };
  const pick = (n: number) => { const t = SONGS[(n + SONGS.length) % SONGS.length]; return { title: t.title, artist: t.artist, cover: t.cover }; };
  const show = (n: number) => {
    at = (n + SONGS.length) % SONGS.length; pos = 0; const s = SONGS[at];
    bars.track({ songs: SONGS.map((t, i) => ({ ...pick(i), length: t.length })), ...pick(at), length: s.length, position: 0, playing: on, volume, prev: pick(at - 1), next: pick(at + 1), queue: [pick(at + 1), pick(at + 2)], lyrics: s.lyrics ?? null, href: s.href, source: `${s.title} by ${s.artist}, ${s.licence}` });
    changed();
  };
  const go = (n: number) => { n = (n + SONGS.length) % SONGS.length; if (n !== at && route(n)) return; show(n); if (on) start(0); };
  const hear = (name: string, fn: (v: never) => void) => bars.on(name, fn);
  hear("play", () => { on = true; off = false; start(pos); });
  hear("pause", () => { on = false; off = true; halt(); });
  hear("next", () => go(at + 1));
  hear("prev", () => go(at - 1));
  hear("pick", (n: number) => { on = true; bars.track({ playing: true }); go(n); });
  hear("jump", (n: number) => go(at + 1 + n));
  hear("seek", (s: number) => { pos = s; touched = true; if (on) start(s); else if (loaded === at) sound.currentTime = s; });
  hear("volume", (v: number) => { volume = v; if (on) fade(v, 0.08); });
  hear("repeat", (r: string) => { repeat = r; });
  sound.onended = () => { if (!on) return; if (repeat === "one" || stay()) start(0); else go(at + 1); };
  // paused from outside, with a media key or by the computer: say so, and leave it off
  sound.onpause = () => { if (!on || sound.ended || loaded !== at) return; on = false; off = true; pos = sound.currentTime; bars.track({ playing: false, position: pos }); changed(); };
  show(0);
  return {
    playing: () => on,
    /** The visitor turned it off, so it stays off. */
    off: () => off,
    /** Start without a press on play. The browser only lets that sound once the visitor has clicked or typed somewhere. */
    auto() { if (on || off || refused) return; on = true; if (at === 0 && pos < 16) pos = 16; bars.track({ playing: true, position: pos }); start(pos); },
    /** The browser said no. After a click it may say yes. */
    refused: () => refused,
    clicked() { refused = false; },
    /** Fetch the song before it is needed. */
    warm() { if (loaded === at) return; sound.preload = "auto"; sound.src = SONGS[at].file; loaded = at; },
    toggle() { on = !on; off = !on; bars.track({ playing: on, position: pos }); if (on) start(pos); else halt(); changed(); },
    /** The song of the wallpaper on screen. It plays on if music was playing. */
    select(n: number) { if (n === at) return; show(n); if (on) start(0); },
    /** Before anyone has pressed play, scrolling reads through the words. */
    read(s: number) { if (on || touched || at !== 0) return; pos = s; bars.track({ position: s }); },
    /** How loud each part of the sound is, 0 to 1. */
    levels(out: Float32Array) {
      if (!ctx || !on) { out.fill(0); return; }
      an.getByteFrequencyData(bins);
      for (let i = 0; i < out.length; i++) { const a = Math.floor(2 * 1.105 ** i), b = Math.max(a + 1, Math.floor(2 * 1.105 ** (i + 1))); let m = 0; for (let k = a; k < b && k < 1024; k++) m = Math.max(m, bins[k]); out[i] = (m / 255) ** 2; }
      if (loaded === at && sound.readyState > 1) bars.track({ position: sound.currentTime });
    },
    pause() { if (on) { on = false; halt(); bars.track({ playing: false, position: pos }); } },
    end() { on = false; sound.pause(); sound.removeAttribute("src"); ctx?.close(); },
  };
}
