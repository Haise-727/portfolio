import { FRAG } from "./fluid.glsl";

/** Rows of a rotation, local to world. */
export type Mat = number[][];
export type Vec = number[];

export type Picture = {
  on: number; scrOn: number;
  pageR: Mat; pageP: Vec; pillR: Mat; pillP: Vec; pillB: Vec; scrR: Mat; scrP: Vec; scrB: Vec; scrUV: Vec;
  A: Vec; B: Vec; C: Vec; rip: Vec; dent: Vec; lab: Vec;
  k1: number; k2: number; roll: number; envRot: number; shade: number; pillFlat: number; dome: number; focus: number; scrFade: number; flatBack: number; pageInk: number;
  /** 0 to 1: how much of the world behind shows where there is nothing, and through the paper of the screen. */
  clear: number; scrClear: number;
  /** Folds of the page: height, and time. */
  wave: Vec;
  /** Colours as #rrggbb. */
  page: string; pill: string; ink: string; inkPill: string; back: Vec; back2: Vec; paper: string;
  labels: [string, string]; pageTex: string; scrTex: string;
};

export const linear = (hex: string) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2);

/** The smallest easy ball around the pill and every thread. */
function ball(s: Picture) {
  const reach = Math.hypot(s.pillB[0], s.pillB[1], s.pillB[2] + s.dome), points: Vec[] = [[...s.pillP, reach]];
  if (s.on) for (let i = 0; i < s.A.length; i += 4) for (const p of [s.A, s.B]) if (p[i + 3] > 0) points.push([p[i], p[i + 1], p[i + 2], p[i + 3] + 0.3]);
  const mid = [0, 1, 2].map((k) => (Math.min(...points.map((p) => p[k] - p[3])) + Math.max(...points.map((p) => p[k] + p[3]))) / 2);
  return [...mid, Math.max(...points.map((p) => Math.hypot(p[0] - mid[0], p[1] - mid[1], p[2] - mid[2]) + p[3]))];
}

/** The stage is 14.4 by 9 units, whatever the window is. */
export const W = 14.4, H = 9;
const DISTANCE = 14, FLAT = /studio|irr/;

export function createFluid(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: "high-performance" });
  if (!gl) return null;
  const compile = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const program = gl.createProgram()!;
  const vs = compile(gl.VERTEX_SHADER, "#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0,1);}");
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  gl.attachShader(program, vs); gl.attachShader(program, fs); gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { console.error(gl.getShaderInfoLog(fs) || gl.getProgramInfoLog(program)); return null; }
  gl.useProgram(program);
  gl.bindVertexArray(gl.createVertexArray());

  const places: Record<string, WebGLUniformLocation | null> = {};
  const at = (n: string) => (places[n] ??= gl.getUniformLocation(program, n));
  const f1 = (n: string, v: number) => gl.uniform1f(at(n), v);
  const f2 = (n: string, v: Vec) => gl.uniform2fv(at(n), v);
  const f3 = (n: string, v: Vec) => gl.uniform3fv(at(n), v);
  const f4 = (n: string, v: Vec) => gl.uniform4fv(at(n), v);
  const m3 = (n: string, m: Mat) => gl.uniformMatrix3fv(at(n), false, [...m[0], ...m[1], ...m[2]]); // world to local
  const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
  const slots: Record<string, number> = {}, textures: Record<string, WebGLTexture> = {};
  let unit = 0;

  /** Load a picture into the graphics card, or replace the one with this name. */
  const texture = (name: string, src: TexImageSource) => {
    const flat = FLAT.test(name), i = (slots[name] ??= unit++);
    textures[name] ??= gl.createTexture()!;
    gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, textures[name]);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, !flat); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !flat);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, flat ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (aniso && !flat) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  };
  texture("none", new ImageData(1, 1));

  /** quality 0.4 to 1. Low quality means fewer pixels and shorter steps through the scene. */
  const resize = (quality: number) => {
    const most = 4.2e6, dpr = Math.min(devicePixelRatio, 2), k = quality * Math.min(dpr, Math.sqrt(most / (innerWidth * innerHeight)));
    const w = Math.round(innerWidth * k), h = Math.round(innerHeight * k);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; return true; }
    return false;
  };

  const draw = (s: Picture, quality: number) => {
    const w = canvas.width, h = canvas.height, vw = Math.max(W, (H * w) / h), vh = (vw * h) / w, slot = (n: string) => slots[n] ?? slots.none;
    gl.viewport(0, 0, w, h); f2("res", [w, h]); f2("view", [vw, vh]); f1("D", DISTANCE);
    m3("pageR", s.pageR); m3("pillR", s.pillR); m3("scrR", s.scrR); f3("pageP", s.pageP); f3("pillP", s.pillP); f3("scrP", s.scrP);
    f4("pageB", [vw / 2 + 0.7, Math.max(H, vh) / 2 + 0.7, 0.3, 0.28]);
    for (const k of ["pillB", "A", "B", "C", "rip", "dent", "scrB", "scrUV", "lab"] as const) f4(k, s[k]);
    for (const k of ["k1", "k2", "on", "scrOn", "roll", "envRot", "shade", "pillFlat", "dome", "focus", "scrFade", "flatBack", "pageInk", "clear", "scrClear"] as const) f1(k, s[k]);
    f4("bound", ball(s)); f2("wave", s.wave);
    f2("pageUV", [W, H]); f1("gloss", 0.2); f1("envRotX", 0);
    f3("colPage", linear(s.page)); f3("colPill", linear(s.pill)); f3("ink", linear(s.ink)); f3("inkPill", linear(s.inkPill)); f3("back", s.back); f3("back2", s.back2); f3("scrPaper", linear(s.paper));
    f1("lodP", Math.max(0, Math.log2(300 / ((w / vw) * 1.1))));
    gl.uniform1i(at("steps"), quality < 0.6 ? 80 : 130); gl.uniform1i(at("shSteps"), quality < 0.6 ? 14 : 34); gl.uniform1i(at("aoSteps"), quality < 0.6 ? 2 : 4);
    gl.uniform1i(at("env"), slot("studio")); gl.uniform1i(at("irr"), slot("irr")); gl.uniform1i(at("pageT"), slot(s.pageTex));
    gl.uniform1i(at("pillT"), slot(s.labels[0])); gl.uniform1i(at("pillT2"), slot(s.labels[1])); gl.uniform1i(at("scrT"), slot(s.scrTex));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  /** Time of one frame at a quality, in ms, measured by waiting for it. */
  const test = (s: Picture, quality: number) => {
    const pixel = new Uint8Array(4), once = () => { const t = performance.now(); draw(s, quality); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel); return performance.now() - t; };
    resize(quality);
    const first = once(); if (first > 250) return first;
    return Math.min(once(), once());
  };

  return { draw, resize, texture, test, has: (n: string) => n in slots, gl, free: () => gl.getExtension("WEBGL_lose_context")?.loseContext() };
}

/** Unpacked away from the main thread, so the page never waits for it. `upright` pictures are read from the bottom, with their see-through edges mixed in. */
export const loadImage = async (src: string, upright = false) =>
  createImageBitmap(await (await fetch(src)).blob(), { imageOrientation: upright ? "flipY" : "from-image", premultiplyAlpha: upright ? "premultiply" : "none", colorSpaceConversion: "none" });
