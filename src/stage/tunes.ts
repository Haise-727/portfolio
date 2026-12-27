/** Three short tunes made in the browser, so the music bar plays and its wave shows something real. */
const cover = (a: string, b: string, c: string) => "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="${a}"/><circle cx="100" cy="82" r="44" fill="${b}"/><rect y="132" width="200" height="68" fill="${c}"/></svg>`);

const TUNES = [
  { title: "Soft steps", artist: "Made by this page", length: 48, cover: cover("#2f2a66", "#cfbcff", "#c2185b"), notes: [0, 3, 7, 10, 12, 10, 7, 3], root: 220, beat: 0.375 },
  { title: "Small bells", artist: "Made by this page", length: 60, cover: cover("#133a52", "#f3e9d2", "#3f7cac"), notes: [0, 7, 12, 16, 19, 16, 12, 7], root: 261.6, beat: 0.3125 },
  { title: "Low lamp", artist: "Made by this page", length: 54, cover: cover("#3b1530", "#ffb36b", "#8e2f5c"), notes: [0, 5, 8, 12, 8, 5, 3, 5], root: 174.6, beat: 0.45 },
];

type Bars = { track(t: Record<string, unknown>): void; on(name: string, fn: (v: never) => void): void };

async function render(i: number) {
  const t = TUNES[i], o = new OfflineAudioContext(1, t.length * 32000, 32000);
  const tone = (f: number, at: number, long: number, loud: number, type: OscillatorType) => {
    const a = o.createOscillator(), g = o.createGain(); a.type = type; a.frequency.value = f;
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(loud, at + 0.012); g.gain.exponentialRampToValueAtTime(0.0008, at + long);
    a.connect(g).connect(o.destination); a.start(at); a.stop(at + long);
  };
  for (let s = 0, n = 0; s < t.length - 2; s += t.beat, n++) {
    tone(t.root * 2 ** (t.notes[n % 8] / 12), s, t.beat * 3, 0.16, "triangle");
    if (n % 4 === 0) { tone((t.root / 4) * 2 ** ([0, 0, 5, 3][(n >> 3) % 4] / 12), s, t.beat * 4, 0.4, "sine"); tone(3200, s, 0.05, 0.03, "square"); }
    if (n % 8 === 6) tone(t.root * 4 * 2 ** (t.notes[(n * 3) % 8] / 12), s, t.beat * 5, 0.06, "sine");
  }
  return o.startRendering();
}

/** Connects the tunes to the bars. Nothing sounds, and no sound is made ready, before play is pressed. */
export function playTunes(bars: Bars, changed: () => void) {
  const made: AudioBuffer[] = [], bins = new Uint8Array(1024);
  let at = 0, ctx: AudioContext | null = null, gain: GainNode, an: AnalyserNode, src: AudioBufferSourceNode | null = null, zero = 0, volume = 0.6, repeat = "none", turn = 0, pos = 0, on = false;
  const stop = () => { turn++; if (src) { src.onended = null; try { src.stop(); } catch {} src = null; } };
  const where = () => (src && ctx ? ctx.currentTime - zero : pos);
  const start = async (from: number) => {
    if (!ctx) { ctx = new AudioContext(); an = ctx.createAnalyser(); an.fftSize = 2048; an.smoothingTimeConstant = 0.7; gain = ctx.createGain(); an.connect(gain).connect(ctx.destination); }
    gain.gain.value = volume; ctx.resume(); stop();
    const me = ++turn, buffer = (made[at] ??= await render(at)); if (me !== turn) return;
    src = ctx.createBufferSource(); src.buffer = buffer; src.connect(an); src.start(0, from); zero = ctx.currentTime - from;
    src.onended = () => { if (me !== turn) return; if (repeat === "one") start(0); else if (at === TUNES.length - 1 && repeat === "none") show(0, false); else go(at + 1); };
    changed();
  };
  const pick = (n: number) => { const t = TUNES[(n + TUNES.length) % TUNES.length]; return { title: t.title, artist: t.artist, cover: t.cover }; };
  const show = (n: number, playing: boolean) => {
    at = (n + TUNES.length) % TUNES.length; pos = 0; on = playing; if (!on) stop();
    bars.track({ songs: TUNES.map((t, i) => ({ ...pick(i), length: t.length })), ...pick(at), length: TUNES[at].length, position: 0, playing, volume, prev: pick(at - 1), next: pick(at + 1), queue: [pick(at + 1), pick(at + 2)] });
    changed();
  };
  const go = (n: number) => { show(n, true); start(0); };
  const on_ = (name: string, fn: (v: never) => void) => bars.on(name, fn);
  on_("play", () => { on = true; start(pos); });
  on_("pause", () => { pos = where(); on = false; stop(); });
  on_("next", () => (on ? go(at + 1) : show(at + 1, false)));
  on_("prev", () => (on ? go(at - 1) : show(at - 1, false)));
  on_("pick", (n: number) => go(n));
  on_("jump", (n: number) => (on ? go(at + 1 + n) : show(at + 1 + n, false)));
  on_("seek", (s: number) => { pos = s; if (on) start(s); });
  on_("volume", (v: number) => { volume = v; if (ctx) gain.gain.value = v; });
  on_("repeat", (r: string) => { repeat = r; });
  show(0, false);
  return {
    playing: () => on,
    /** How loud each part of the sound is, 0 to 1. */
    levels(out: Float32Array) {
      if (!src || !on) { out.fill(0); return; }
      an.getByteFrequencyData(bins);
      for (let i = 0; i < out.length; i++) { const a = Math.floor(2 * 1.105 ** i), b = Math.max(a + 1, Math.floor(2 * 1.105 ** (i + 1))); let m = 0; for (let k = a; k < b && k < 1024; k++) m = Math.max(m, bins[k]); out[i] = (m / 255) ** 2; }
      bars.track({ position: where() });
    },
    pause() { if (on) { pos = where(); on = false; stop(); bars.track({ playing: false, position: pos }); } },
    end() { stop(); ctx?.close(); },
  };
}
