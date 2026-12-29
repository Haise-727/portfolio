import { CELLS, LENS, LIGHT, SPAN } from "./field.glsl";
import { linear, type Vec } from "./fluid";
import { hitAt, ATTEMPTS } from "./pull";
import { T, clamp, inOut, mix, part, soft } from "./timeline";

/** What each world is lit and seen like. Colours are what the eye sees, as #rrggbb. */
type World = { kind: number; size: Vec; fog: string; sky: string; sun: Vec; sunCol: Vec; amb: number; shine: number; top: number; reach: number; lens: number; expo: number; hand: number; rack?: number; edge?: number; calm: Vec };
const base = { size: [1, 1], lens: 1.6, expo: 1, hand: 1.3 };
export const WORLDS: Record<string, World> = {
  page: { ...base, kind: 0, fog: "#eceef0", sky: "#dde1e6", sun: [-0.5, 0.55, 0.35], sunCol: [0.95, 0.92, 0.86], amb: 0.8, shine: 0.5, top: 5, reach: 80, calm: [0, 0, 0, 1] },
  table: { ...base, edge: 0.4, kind: 1, size: [3.6, 1], fog: "#17151a", sky: "#0e0e12", sun: [0.55, 0.5, -0.65], sunCol: [2.3, 1.9, 1.4], amb: 0.7, shine: 0.9, top: 5, reach: 70, calm: [0.2, 0.6, 0.72, 1], lens: 0.8 },
  fort: { ...base, kind: 2, fog: "#faf6ec", sky: "#faf9f5", sun: [-0.62, 0.62, 0.4], sunCol: [1.05, 0.95, 0.8], amb: 0.78, shine: 0.35, top: 16, reach: 110, calm: [0.44, 0.66, 0.94, 1], lens: 0.7 },
  lanes: { ...base, kind: 3, fog: "#faf6ec", sky: "#faf9f5", sun: [-0.5, 0.62, 0.5], sunCol: [1.05, 0.95, 0.8], amb: 0.74, shine: 0.5, top: 6, reach: 90, calm: [0, 0.01, 0, 0.74], lens: 1 },
  layers: { ...base, kind: 4, fog: "#f0dcb4", sky: "#f3e6cb", sun: [-0.6, 0.42, 0.35], sunCol: [1.3, 1.0, 0.65], amb: 0.65, shine: 0.3, top: 8, reach: 90, calm: [0.26, 0.52, 0.72, 1], lens: 0.6 },
  racks: { ...base, edge: 0.4, kind: 5, fog: "#0d1016", sky: "#07080b", sun: [0.1, 0.9, 0.3], sunCol: [0.9, 1.0, 1.5], amb: 0.7, shine: 1.2, top: 11, reach: 62, hand: 0.5, rack: 1, calm: [0.2, 0.55, 0.7, 1], lens: 0.07 },
  sound: { ...base, edge: 0.4, kind: 6, fog: "#b80f48", sky: "#7f0a35", sun: [0.4, 0.6, -0.5], sunCol: [1.9, 1.1, 1.1], amb: 0.7, shine: 0.9, top: 9, reach: 75, calm: [0.05, 0.5, 0.35, 1], lens: 0.8 },
  arena: { ...base, edge: 0.4, kind: 7, fog: "#16251d", sky: "#0d1712", sun: [-0.4, 0.7, -0.4], sunCol: [0.9, 1.0, 0.75], amb: 0.7, shine: 0.7, top: 22, reach: 110, calm: [0, 0.01, 0, 0.72], lens: 0.8 },
  mixed: { ...base, kind: 8, fog: "#eceef0", sky: "#eceef0", sun: [-0.5, 0.55, 0.35], sunCol: [0.95, 0.92, 0.86], amb: 0.8, shine: 0.55, top: 5, reach: 80, calm: [0, 0.01, 0, 0.78], lens: 1.1 },
};
/** When each world starts to become the next, and how long that takes. */
const ORDER: [string, number, number][] = [
  ["page", 0, 0], ["table", 1.95, 0.85], ["fort", T.dive + 0.1, 0.5], ["lanes", T.gather, 0.5], ["layers", T.grow + 0.45, 0.02], ["racks", T.lights + 0.05, 0.65],
  ["sound", T.dust - 0.9, 0.02], ["arena", T.bars + 0.02, 0.6], ["mixed", T.spin + 0.02, 0.6], ["page", T.sink + 0.1, 0.4],
];
/** The camera: place, what it looks at, how near, where on the screen that point sits, and what is sharp. The way between is smooth, so scrolling always travels. */
type Key = [p: number, eye: Vec, look: Vec, zoom: number, shift: Vec, focus: number];
const CAMERA: Key[] = [
  [0, [0, 16, 26], [0, 0, 0], 2.6, [0, 0], 30], [1.4, [3, 10, 24], [0, 0, 0], 2.4, [0, 0.1], 24], [2.3, [3, 7.5, 21], [0, 1, 0], 2.2, [0, 0.15], 20],
  [3.0, [-5, 8, 17], [1, 1, -2], 1.9, [0, 0.12], 19], [T.dive, [-10, 6, 11], [3, 1, -6], 1.8, [0, 0.16], 18],
  [T.safe, [0, 60, 24], [0, 0, 0], 2.7, [0.5, 0.14], 62], [T.gather - 0.1, [14, 48, 34], [0, 0, 0], 2.7, [0.5, 0.14], 60],
  [T.publish + 0.1, [-9, 13, 25], [2, 0, 0], 2.1, [0, -0.2], 28], [T.grow + 0.4, [3, 10, 23], [4, 0, 0], 2.1, [0, -0.2], 25],
  [T.grow + 0.46, [-24, 22, 24], [0, 2, 0], 1.8, [0, 0.1], 38], [T.lights, [-13, 17, 27], [0, 2, 0], 1.8, [0, 0.1], 34],
  [T.devpit, [0, 4.4, 30], [0, 4.2, 0], 1.35, [0.3, 0.05], 24], [T.draw + 0.5, [0, 3.6, 8], [0, 4.2, -22], 1.35, [0.3, 0.05], 24],
  [T.dust - 0.9, [0, 7.5, 24], [0, 2, 0], 1.7, [0, 0], 24], [T.bars, [0, 5.6, 17], [0, 2.4, 0], 1.7, [0, 0], 20],
  [T.lead, [0, 17, 34], [0, 0, -2], 1.9, [0, 0.05], 38], [T.spin, [0, 11, 26], [0, 0, -5], 1.9, [0, 0.05], 32],
  [T.work, [5, 12, 24], [0, 0, 0], 2.3, [0, 0], 27], [T.sink, [0, 14, 24], [0, 0, 0], 2.5, [0, 0], 27], [T.end, [-2, 16, 26], [0, 0, 0], 2.6, [0, 0], 30],
];

const norm = (v: Vec) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
const cross = (a: Vec, b: Vec) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const lerp = (a: Vec, b: Vec, t: number) => a.map((x, i) => mix(x, b[i], t));

/** A smooth curve through the keys, that never overshoots them. */
function camera(p: number) {
  let i = CAMERA.findIndex((k) => k[0] > p); if (i < 0) i = CAMERA.length; i = Math.max(1, Math.min(CAMERA.length - 1, i));
  const flat = (k: Key) => [...k[1], ...k[2], k[3], ...k[4], k[5]], a = CAMERA[i - 1], b = CAMERA[i], z = CAMERA[i - 2] ?? a, y = CAMERA[i + 1] ?? b, d = b[0] - a[0], t = clamp((p - a[0]) / d);
  const [A, B, Z, Y] = [a, b, z, y].map(flat), slope = (l: number, dl: number, r: number, dr: number) => (l * r <= 0 ? 0 : (2 * l * r) / (l + r)) * (dl && dr ? 1 : 1);
  const v = A.map((x, n) => { const m = (B[n] - x) / d, l = a === z ? m * 0.4 : (x - Z[n]) / (a[0] - z[0]), r = b === y ? m * 0.4 : (Y[n] - B[n]) / (y[0] - b[0]), s0 = slope(l, 1, m, 1) * d, s1 = slope(m, 1, r, 1) * d, q = t * t, c = q * t;
    return (2 * c - 3 * q + 1) * x + (c - 2 * q + t) * s0 + (3 * q - 2 * c) * B[n] + (c - q) * s1; });
  return { eye: v.slice(0, 3), look: v.slice(3, 6), zoom: v[6], shift: v.slice(7, 9), focus: v[9] };
}

export type Air = { p: number; time: number; quality: number; mouse: { x: number; y: number; on: number }; hit: number; levels: Float32Array; seen: number; tall?: boolean };

export function createField(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: "high-performance" });
  if (!gl || !gl.getExtension("EXT_color_buffer_float")) return null;
  gl.getExtension("OES_texture_float_linear");
  const build = (src: string) => {
    const pr = gl.createProgram()!, add = (type: number, s: string) => { const sh = gl.createShader(type)!; gl.shaderSource(sh, s); gl.compileShader(sh); gl.attachShader(pr, sh); return sh; };
    add(gl.VERTEX_SHADER, "#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0,1);}"); const fs = add(gl.FRAGMENT_SHADER, src); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.error(gl.getShaderInfoLog(fs) || gl.getProgramInfoLog(pr)); return null; }
    const places: Record<string, WebGLUniformLocation | null> = {}, at = (n: string) => (n in places ? places[n] : (places[n] = gl.getUniformLocation(pr, n)));
    return { use: () => gl.useProgram(pr), f: (n: string, ...v: number[]) => { const l = at(n); if (v.length === 1) gl.uniform1f(l, v[0]); else if (v.length === 2) gl.uniform2f(l, v[0], v[1]); else if (v.length === 3) gl.uniform3f(l, v[0], v[1], v[2]); else gl.uniform4f(l, v[0], v[1], v[2], v[3]); }, i: (n: string, v: number) => gl.uniform1i(at(n), v), list: (n: string, v: Float32Array) => gl.uniform1fv(at(n), v) };
  };
  const cells = build(CELLS), light = build(LIGHT), lens = build(LENS); if (!cells || !light || !lens) return null;
  gl.bindVertexArray(gl.createVertexArray());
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
  const hand = { x: 0, y: 0, tx: 0, ty: 0, on: 0, lx: 0, ly: 0 };

  const draw = ({ p, time, quality, mouse, hit, levels, seen, tall }: Air) => {
    fit(quality);
    let i = 0; ORDER.forEach((o, k) => { if (p >= o[1]) i = k; });
    const [name, start, long] = ORDER[i], a = WORLDS[ORDER[Math.max(0, i - 1)][0]], b = WORLDS[name], t = i ? clamp((p - start) / Math.max(long, tall ? 0.6 : 1e-3)) : 1, e = soft(t);
    const num = (k: "amb" | "shine" | "top" | "reach" | "lens" | "expo" | "hand") => mix(a[k], b[k], e), vec = (k: "sun" | "sunCol" | "size" | "calm") => lerp(a[k], b[k], e), hue = (k: "fog" | "sky") => lerp(linear(a[k]), linear(b[k]), e);
    const cam = camera(p); if (tall) { cam.shift = [0, cam.shift[1] * 0.5]; cam.zoom *= 0.74; } const size = vec("size");
    // the eye leans to the mouse, around what it looks at
    hand.lx += (mouse.x * mouse.on - hand.lx) * 0.05; hand.ly += (mouse.y * mouse.on - hand.ly) * 0.05;
    const ahead = norm(cam.look.map((x, k) => x - cam.eye[k])), right = norm(cross(ahead, [0, 1, 0])), up = cross(right, ahead);
    const far = Math.hypot(...cam.look.map((x, k) => x - cam.eye[k])), eye = cam.eye.map((x, k) => x + right[k] * hand.lx * far * 0.045 + up[k] * -hand.ly * far * 0.03);
    const see = norm(cam.look.map((x, k) => x - eye[k])), r2 = norm(cross(see, [0, 1, 0])), u2 = cross(r2, see);
    // where the mouse touches the ground
    const ar = W / H, sx = (mouse.x - cam.shift[0]) * ar, sy = -mouse.y - cam.shift[1], ray = norm(see.map((x, k) => x * cam.zoom + r2[k] * sx + u2[k] * sy)), down = ray[1] < -0.02 ? (0.8 - eye[1]) / ray[1] : 0;
    const on = mouse.on && down > 0 && down < 60 ? 1 : 0;
    if (on) { const x = eye[0] + ray[0] * down, y = eye[2] + ray[2] * down; if (hand.on < 0.02) { hand.x = hand.tx = x; hand.y = hand.ty = y; } hand.x += (x - hand.x) * 0.25; hand.y += (y - hand.y) * 0.25; hand.tx += (x - hand.tx) * 0.06; hand.ty += (y - hand.ty) * 0.06; }
    hand.on += (on - hand.on) * 0.08;
    const org = [Math.round((cam.look[0] * 0.6 + eye[0] * 0.4) / size[0]) - SPAN / 2, Math.round((cam.look[2] - 22) / size[1]) - SPAN / 2];
    let crash = hit; for (let k = 0; k < ATTEMPTS; k++) { const d = (p - hitAt(k)) * 3.2; if (d > 0) crash = Math.min(crash, d); }

    gl.bindFramebuffer(gl.FRAMEBUFFER, small); gl.viewport(0, 0, SPAN, SPAN); cells.use();
    cells.f("org", org[0], org[1]); cells.f("size", size[0], size[1]); cells.i("from", t < 1 ? a.kind : b.kind); cells.i("to", b.kind); cells.f("blend", t < 1 ? t : 0); cells.f("time", time); cells.f("p", p); cells.f("hit", crash); cells.f("power", num("hand"));
    cells.f("crowd", inOut(part(p, T.lead - 0.1, T.spin - 0.2))); cells.f("mouse", hand.x, hand.y, hand.on); cells.f("trail", hand.tx, hand.ty, hand.on); cells.list("levels", levels); gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.bindFramebuffer(gl.FRAMEBUFFER, big); gl.viewport(0, 0, W, H); light.use();
    light.i("shape", 0); light.i("paint", 1); light.i("env", 2); light.i("irr", 3);
    light.f("res", W, H); light.f("org", org[0], org[1]); light.f("size", size[0], size[1]); light.f("shift", cam.shift[0], cam.shift[1]); light.f("jitter", 0, 0);
    light.f("eye", eye[0], eye[1], eye[2]); light.f("right", r2[0], r2[1], r2[2]); light.f("up", u2[0], u2[1], u2[2]); light.f("ahead", see[0], see[1], see[2]);
    const sun = norm(vec("sun")), sc = vec("sunCol"), fog = hue("fog"), sky = hue("sky"); light.f("sun", sun[0], sun[1], sun[2]); light.f("sunCol", sc[0], sc[1], sc[2]); light.f("fog", fog[0], fog[1], fog[2]); light.f("fogUp", sky[0], sky[1], sky[2]);
    light.f("zoom", cam.zoom); light.f("top", Math.max(a.top, b.top) * (t < 1 ? 1 : b.top / Math.max(a.top, b.top)) + 1.4); light.f("reach", num("reach")); light.f("amb", num("amb")); light.f("shine", num("shine")); light.f("focus", cam.focus); light.f("lens", num("lens"));
    light.f("rack", mix(a.rack ?? 0, b.rack ?? 0, e)); light.f("time", time); light.f("envRot", -0.45 + p * 0.03);
    light.i("walk", quality < 0.6 ? 90 : 150); light.i("bounce", quality < 0.6 ? 0 : 16); light.i("dark", quality < 0.6 ? 6 : 14); gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, pic); gl.generateMipmap(gl.TEXTURE_2D);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); lens.use(); const calm = vec("calm");
    lens.i("pic", 4); lens.f("res", W, H); lens.f("blur", 0.011); lens.f("time", time); lens.f("expo", num("expo")); lens.f("edge", mix(a.edge ?? 0.1, b.edge ?? 0.1, e)); lens.f("seen", seen); lens.f("calm", calm[0], calm[1], tall ? 0 : calm[2], tall ? 1 : calm[3]); lens.f("calmCol", fog[0], fog[1], fog[2]); lens.i("taps", quality < 0.6 ? 8 : 22); gl.drawArrays(gl.TRIANGLES, 0, 3);
    ready = true;
  };
  const picture = (unit: 2 | 3, src: TexImageSource) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); };
  /** Milliseconds of one finished frame. */
  const test = (air: Air) => { const px = new Uint8Array(4), once = () => { const t = performance.now(); draw(air); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - t; }; const first = once(); return first > 250 ? first : Math.min(once(), once()); };
  return { draw, picture, test, ready: () => ready };
}
