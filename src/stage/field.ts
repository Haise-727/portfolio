import { CELLS, LENS, LIGHT, SPAN } from "./field.glsl";
import { linear, type Vec } from "./fluid";
import { boardCells, boardLetters, boardView, createFlip } from "./board";
import { SCENES, type SceneName } from "./scenes.glsl";
import { T, blades, clamp, halves, inOut, mix, part, soft } from "./timeline";

/** How the table is lit and seen. Colours are what the eye sees, as #rrggbb. */
const TABLE = { size: [3.6, 1], fog: linear("#17151a"), sky: linear("#0e0e12"), sun: [0.55, 0.5, -0.65], sunCol: [2.3, 1.9, 1.4], amb: 0.7, shine: 0.9, top: 6.4, reach: 70, calm: [0.22, 0.56, 0.9, 1], lens: 0.8, expo: 1, hand: 1.3, edge: 0.4 };
/** Every other chapter has a world of its own: when it comes, how (0 at once, 1 circle, 2 wave, 3 flaps, 4 drawers, 5 dots, 6 reels, 7 ink; each is used once), for how long, and from where. */
type Entry = { name: SceneName; at: number; how: number; long: number; from?: [number, number] };
const ORDER: Entry[] = [
  { name: "board", at: T.dive + 0.3, how: 0, long: 0.001 }, { name: "pipe", at: T.gather + 0.04, how: 3, long: 0.6 }, { name: "aisle", at: T.lights + 0.02, how: 4, long: 0.6 },
  { name: "ridges", at: T.dust - 0.4, how: 0, long: 0.001 }, { name: "crowd", at: T.bars - 0.62, how: 2, long: 0.6 }, { name: "night", at: T.lever - 0.05, how: 5, long: 0.6, from: [0.35, 0.05] },
  { name: "work", at: T.spin, how: 6, long: 0.6 }, { name: "silk", at: T.sink + 0.02, how: 7, long: 0.5, from: [0.3, -0.1] },
];

/** The camera: place, what it looks at, how near, where on the screen that point sits, and what is sharp. The way between is smooth, so scrolling always travels. */
type Key = [p: number, eye: Vec, look: Vec, zoom: number, shift: Vec, focus: number];
const CAMERA: Key[] = [
  [0, [0, 16, 26], [0, 0, 0], 2.6, [0, 0], 30], [1.4, [3, 10, 24], [0, 0, 0], 2.4, [0, 0.1], 24], [2.3, [3, 7.5, 21], [0, 1, 0], 2.2, [0, 0.15], 20],
  [3.0, [-5, 8, 17], [1, 1, -2], 1.9, [0, 0.12], 19], [T.dive, [-10, 6, 11], [3, 1, -6], 1.8, [0, 0.16], 18],
  [T.safe + 0.4, [-12, 5.4, 8], [4, 1, -8], 1.8, [0, 0.16], 18],
];

const norm = (v: Vec) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
const cross = (a: Vec, b: Vec) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** A smooth curve through the keys, that never overshoots them. */
function camera(p: number) {
  let i = CAMERA.findIndex((k) => k[0] > p); if (i < 0) i = CAMERA.length; i = Math.max(1, Math.min(CAMERA.length - 1, i));
  const flat = (k: Key) => [...k[1], ...k[2], k[3], ...k[4], k[5]], a = CAMERA[i - 1], b = CAMERA[i], z = CAMERA[i - 2] ?? a, y = CAMERA[i + 1] ?? b, d = b[0] - a[0], t = clamp((p - a[0]) / d);
  const [A, B, Z, Y] = [a, b, z, y].map(flat), slope = (l: number, dl: number, r: number, dr: number) => (l * r <= 0 ? 0 : (2 * l * r) / (l + r)) * (dl && dr ? 1 : 1);
  const v = A.map((x, n) => { const m = (B[n] - x) / d, l = a === z ? m * 0.4 : (x - Z[n]) / (a[0] - z[0]), r = b === y ? m * 0.4 : (Y[n] - B[n]) / (y[0] - b[0]), s0 = slope(l, 1, m, 1) * d, s1 = slope(m, 1, r, 1) * d, q = t * t, c = q * t;
    return (2 * c - 3 * q + 1) * x + (c - 2 * q + t) * s0 + (3 * q - 2 * c) * B[n] + (c - q) * s1; });
  return { eye: v.slice(0, 3), look: v.slice(3, 6), zoom: v[6], shift: v.slice(7, 9), focus: v[9] };
}

export type Air = { p: number; time: number; quality: number; mouse: { x: number; y: number; on: number }; levels: Float32Array; seen: number; tall?: boolean };

export function createField(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: "high-performance" });
  if (!gl || !gl.getExtension("EXT_color_buffer_float")) return null;
  gl.getExtension("OES_texture_float_linear");
  /** Handed to the graphics card at once, and only asked for when it is needed, so the page never waits for it. */
  const begin = (src: string) => {
    const pr = gl.createProgram()!, add = (type: number, s: string) => { const sh = gl.createShader(type)!; gl.shaderSource(sh, s); gl.compileShader(sh); gl.attachShader(pr, sh); return sh; };
    add(gl.VERTEX_SHADER, "#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0,1);}"); const fs = add(gl.FRAGMENT_SHADER, src); gl.linkProgram(pr);
    const places: Record<string, WebGLUniformLocation | null> = {}, at = (n: string) => (n in places ? places[n] : (places[n] = gl.getUniformLocation(pr, n)));
    const works = () => { const ok = gl.getProgramParameter(pr, gl.LINK_STATUS) as boolean; if (!ok) console.error(gl.getShaderInfoLog(fs) || gl.getProgramInfoLog(pr)); return ok; };
    return { works, use: () => gl.useProgram(pr), f: (n: string, ...v: number[]) => { const l = at(n); if (v.length === 1) gl.uniform1f(l, v[0]); else if (v.length === 2) gl.uniform2f(l, v[0], v[1]); else if (v.length === 3) gl.uniform3f(l, v[0], v[1], v[2]); else gl.uniform4f(l, v[0], v[1], v[2], v[3]); }, i: (n: string, v: number) => gl.uniform1i(at(n), v), list: (n: string, v: Float32Array) => gl.uniform1fv(at(n), v) };
  };
  const build = (src: string) => { const b = begin(src); return b.works() ? b : null; };
  const cells = build(CELLS), light = build(LIGHT), lens = build(LENS); if (!cells || !light || !lens) return null;
  const scenes = {} as Record<SceneName, ReturnType<typeof begin>>;
  gl.bindVertexArray(gl.createVertexArray()); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const tex = (unit: number, filter: number, wrap: number) => { const t = gl.createTexture()!; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter === gl.NEAREST ? gl.NEAREST : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap === gl.REPEAT ? gl.CLAMP_TO_EDGE : wrap); return t; };
  const near = [0, 1].map((u) => { const t = tex(u, gl.NEAREST, gl.CLAMP_TO_EDGE); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, SPAN, SPAN); return t; });
  const small = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, small);
  near.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0)); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
  const big = gl.createFramebuffer(); let pic: WebGLTexture | null = null, W = 0, H = 0, ready = false;
  [2, 3].forEach((u) => { tex(u, gl.LINEAR_MIPMAP_LINEAR, gl.REPEAT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([90, 90, 95, 255])); gl.generateMipmap(gl.TEXTURE_2D); });

  const fit = (quality: number) => {
    const k = quality * Math.min(Math.min(devicePixelRatio, 2), Math.sqrt(3.2e6 / (innerWidth * innerHeight))), w = Math.max(2, Math.round(innerWidth * k)), h = Math.max(2, Math.round(innerHeight * k));
    if (w === W && h === H) return; W = canvas.width = w; H = canvas.height = h;
    if (pic) gl.deleteTexture(pic); pic = tex(4, gl.LINEAR_MIPMAP_LINEAR, gl.CLAMP_TO_EDGE); gl.texStorage2D(gl.TEXTURE_2D, 1 + Math.floor(Math.log2(Math.max(w, h))), gl.RGBA16F, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, big); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, pic, 0);
  };
  const flip = createFlip();
  const hand = { x: 0, y: 0, tx: 0, ty: 0, on: 0, lx: 0, ly: 0 };

  /** The table, in three passes. */
  const table = ({ p, time, quality, mouse, seen, tall }: Air) => {
    const cam = camera(p); if (tall) { cam.shift = [0, cam.shift[1] * 0.5]; cam.zoom *= 0.74; } const { size, fog, sky, calm, sunCol: sc } = TABLE, sun = norm(TABLE.sun);
    // the eye leans to the mouse, around what it looks at
    const ahead = norm(cam.look.map((x, k) => x - cam.eye[k])), right = norm(cross(ahead, [0, 1, 0])), up = cross(right, ahead);
    const far = Math.hypot(...cam.look.map((x, k) => x - cam.eye[k])), eye = cam.eye.map((x, k) => x + right[k] * hand.lx * far * 0.045 + up[k] * -hand.ly * far * 0.03);
    const see = norm(cam.look.map((x, k) => x - eye[k])), r2 = norm(cross(see, [0, 1, 0])), u2 = cross(r2, see);
    // where the mouse touches the ground
    const ar = W / H, sx = (mouse.x - cam.shift[0]) * ar, sy = -mouse.y - cam.shift[1], ray = norm(see.map((x, k) => x * cam.zoom + r2[k] * sx + u2[k] * sy)), down = ray[1] < -0.02 ? (0.8 - eye[1]) / ray[1] : 0;
    const on = mouse.on && down > 0 && down < 60 ? 1 : 0;
    if (on) { const x = eye[0] + ray[0] * down, y = eye[2] + ray[2] * down; if (hand.on < 0.02) { hand.x = hand.tx = x; hand.y = hand.ty = y; } hand.x += (x - hand.x) * 0.25; hand.y += (y - hand.y) * 0.25; hand.tx += (x - hand.tx) * 0.06; hand.ty += (y - hand.ty) * 0.06; }
    hand.on += (on - hand.on) * 0.08;
    const org = [Math.round((cam.look[0] * 0.6 + eye[0] * 0.4) / size[0]) - SPAN / 2, Math.round((cam.look[2] - 22) / size[1]) - SPAN / 2];

    gl.bindFramebuffer(gl.FRAMEBUFFER, small); gl.viewport(0, 0, SPAN, SPAN); cells.use();
    cells.f("org", org[0], org[1]); cells.f("size", size[0], size[1]); cells.f("time", time); cells.f("power", TABLE.hand); cells.f("mouse", hand.x, hand.y, hand.on); cells.f("trail", hand.tx, hand.ty, hand.on); gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.bindFramebuffer(gl.FRAMEBUFFER, big); gl.viewport(0, 0, W, H); light.use();
    light.i("shape", 0); light.i("paint", 1); light.i("env", 2); light.i("irr", 3);
    light.f("res", W, H); light.f("org", org[0], org[1]); light.f("size", size[0], size[1]); light.f("shift", cam.shift[0], cam.shift[1]); light.f("jitter", 0, 0);
    light.f("eye", eye[0], eye[1], eye[2]); light.f("right", r2[0], r2[1], r2[2]); light.f("up", u2[0], u2[1], u2[2]); light.f("ahead", see[0], see[1], see[2]);
    light.f("sun", sun[0], sun[1], sun[2]); light.f("sunCol", sc[0], sc[1], sc[2]); light.f("fog", fog[0], fog[1], fog[2]); light.f("fogUp", sky[0], sky[1], sky[2]);
    light.f("zoom", cam.zoom); light.f("top", TABLE.top); light.f("reach", TABLE.reach); light.f("amb", TABLE.amb); light.f("shine", TABLE.shine); light.f("focus", cam.focus); light.f("lens", TABLE.lens); light.f("envRot", -0.45 + p * 0.03);
    light.i("walk", quality < 0.6 ? 90 : 150); light.i("bounce", quality < 0.6 ? 0 : 16); light.i("dark", quality < 0.6 ? 6 : 14); gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, pic); gl.generateMipmap(gl.TEXTURE_2D);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); lens.use();
    lens.i("pic", 4); lens.f("res", W, H); lens.f("blur", 0.011); lens.f("time", time); lens.f("expo", TABLE.expo); lens.f("edge", TABLE.edge); lens.f("seen", seen); lens.f("calm", calm[0], calm[1], tall ? 0 : calm[2], calm[3]); lens.f("calmCol", fog[0], fog[1], fog[2]); lens.i("taps", quality < 0.6 ? 8 : 22); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  /** What scrolling moves in each world: how far along it is, and a second thing if it has one. */
  const progress: Record<SceneName, (p: number) => [number, number]> = {
    board: () => [0, 0],
    pipe: (p) => [mix(0.3, 4.2, part(p, T.publish, T.grow - 0.1)), soft(part(p, T.grow + 0.2, T.releases))],
    aisle: (p) => [1.7 * part(p, T.lights, T.draw + 0.6), 0], ridges: () => [0, 0], crowd: (p) => [inOut(part(p, T.bars + 0.2, T.lead + 0.6)), 0],
    night: () => [0, 0], work: (p) => [blades(p), halves(p)], silk: () => [0, 0],
  };
  const scene = (e: Entry, reveal: number, { p, time, levels, seen, tall }: Air) => {
    const s = (scenes[e.name] ??= begin(SCENES[e.name])), [u, v] = progress[e.name](p), from = e.from ?? [0, 0];
    s.use(); s.i("env", 2); s.i("irr", 3); s.f("res", W, H); s.f("mouse", hand.lx, hand.ly); s.f("time", time); s.f("u", u); s.f("v", v); s.f("seen", seen); s.f("calmer", tall ? 0 : 1); s.f("reveal", reveal < 1 ? e.how : 0, reveal, from[0], from[1]); s.list("levels", levels);
    if (e.name === "board") { const [a, b, q] = flip(p, time), [hh, x, y] = boardView(W / H, tall); s.i("glyphs", 5); s.i("cells", 6); s.f("flip", a, b, q); s.f("view", hh, x, y); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); if (reveal < 1) gl.enable(gl.BLEND); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.BLEND);
  };

  const draw = (air: Air) => {
    const { p, quality, mouse, tall } = air; fit(quality);
    hand.lx += (mouse.x * mouse.on - hand.lx) * 0.05; hand.ly += (mouse.y * mouse.on - hand.ly) * 0.05;
    const i = ORDER.findLastIndex((o) => p >= o.at), now = ORDER[i], t = now ? soft(clamp((p - now.at) / (now.how ? Math.max(now.long, tall ? 0.6 : 0) : 0.001))) : 1;
    if (i < 1 && t < 1 || !now) table(air); else if (t < 1) scene(ORDER[i - 1], 1, air);
    if (now) scene(now, t, air);
    ready = true;
  };
  /** Let the graphics card read the other worlds before anyone gets there. */
  const prepare = () => {
    const { px, w, h } = boardCells(); tex(6, gl.NEAREST, gl.CLAMP_TO_EDGE); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, w, h, 0, gl.RG, gl.UNSIGNED_BYTE, px); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    tex(5, gl.LINEAR_MIPMAP_LINEAR, gl.CLAMP_TO_EDGE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, boardLetters()); gl.generateMipmap(gl.TEXTURE_2D);
    for (const { name } of ORDER) scenes[name] ??= begin(SCENES[name]);
  };
  const picture = (unit: 2 | 3, src: TexImageSource) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); };
  /** Milliseconds of one finished frame. */
  const test = (air: Air) => { const px = new Uint8Array(4), once = () => { const t = performance.now(); draw(air); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - t; }; const first = once(); return first > 250 ? first : Math.min(once(), once()); };
  return { draw, picture, prepare, test, ready: () => ready };
}
