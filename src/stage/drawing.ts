import { ASHURA } from "./ashura.glsl";
import { clamp } from "./timeline";

/** What the wallpaper tool of Ashura found in the picture: the character, three heads, its line colour. */
const PICTURE = { w: 2560, h: 1162, box: [0.1602, 0, 0.8828, 1], heads: [[0.4839, 0.2568, 0.1983, 0.3784], [0.8927, 0.4366, 0.0664, 0.1511], [0.1446, 0.4817, 0.0702, 0.1387]], tint: "#3e56ed" };
/** First layer, lead of each layer, time a background takes. */
export const PACE = [0.11, 0.165, 0.26];

export const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

/** The part of the picture a window shows: full height, from the left edge, so she stands on the right. */
export function cropOf(w: number, h: number) {
  const ar = w / h, own = PICTURE.w / PICTURE.h;
  return ar < own ? [0, 0, ar / own, 1] : [0, (1 - own / ar) / 2, 1, own / ar];
}

/** Where the edge of layer k is on the left of her: x at the top and at the foot of the screen, 0 to 1. */
export function edgeOf(k: number, t: number, w: number, h: number) {
  const c = cropOf(w, h), ar = w / h, x = ((PICTURE.box[0] + PICTURE.box[2]) / 2 - c[0]) / c[2], y = (0.14 - c[1]) / c[3];
  const band = (px: number, py: number) => Math.abs((px - x) * ar + 0.32 * (py - y)), most = Math.max(band(0, 0), band(1, 0), band(0, 1), band(1, 1));
  const start = PACE[0] + PACE[1] * (k - 1), u = 1 - (1 - clamp((t - start - PACE[1] * 0.7) / PACE[2])) ** 2.6, front = u * (most + 0.02);
  return u <= 0 ? [2, 2] : [x + (-front - 0.32 * (0 - y)) / ar, x + (-front - 0.32 * (1 - y)) / ar];
}

export function createDrawing(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: true, premultipliedAlpha: true });
  if (!gl) return null;
  const program = gl.createProgram()!;
  const add = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(program, s); return s; };
  add(gl.VERTEX_SHADER, "#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0,1);}");
  const fs = add(gl.FRAGMENT_SHADER, ASHURA); gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { console.error(gl.getShaderInfoLog(fs) || gl.getProgramInfoLog(program)); return null; }
  gl.useProgram(program); gl.bindVertexArray(gl.createVertexArray());
  const at = (n: string) => gl.getUniformLocation(program, n), units = ["pic", "lines", "shape", "wash", "word", "live"], textures: Record<string, WebGLTexture> = {};
  const u = Object.fromEntries(["size", "t", "mode", "crop", "box", "head", "head2", "head3", "tint", "ground", "pace", "grains", "calm", "alive", "gone"].map((n) => [n, at(n)]));
  units.forEach((n, i) => gl.uniform1i(at(n), i));
  gl.uniform3fv(u.tint, rgb(PICTURE.tint)); gl.uniform4f(u.pace, PACE[0], PACE[1], PACE[2], 0);

  const texture = (name: string, src: TexImageSource) => {
    textures[name] ??= gl.createTexture()!;
    gl.activeTexture(gl.TEXTURE0 + units.indexOf(name)); gl.bindTexture(gl.TEXTURE_2D, textures[name]);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, name === "word"); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, name === "word");
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src);
    const exact = name === "shape" || name === "live"; if (!exact) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, exact ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  };
  const draw = (mode: 0 | 1, t: number, quality: number, ground: number[], calm: [number, number], alive = 0, gone: [number, number] = [0, 0]) => {
    const k = quality * Math.min(Math.min(devicePixelRatio, 2), Math.sqrt(4.2e6 / (innerWidth * innerHeight))), w = Math.round(innerWidth * k), h = Math.round(innerHeight * k);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const c = cropOf(w, h), on = (b: number[]) => [(b[0] - c[0]) / c[2], (b[1] - c[1]) / c[3]];
    gl.viewport(0, 0, w, h); gl.uniform2f(u.size, w, h); gl.uniform1f(u.t, t); gl.uniform1f(u.mode, mode); gl.uniform4fv(u.crop, c);
    gl.uniform4f(u.box, ...(on(PICTURE.box) as [number, number]), ...(on(PICTURE.box.slice(2)) as [number, number]));
    PICTURE.heads.forEach((d, i) => gl.uniform4f(u[["head", "head2", "head3"][i]], ...(on(d) as [number, number]), d[2] / c[2], d[3] / c[3]));
    gl.uniform3fv(u.ground, ground); gl.uniform2f(u.calm, calm[0], calm[1]); gl.uniform1f(u.alive, alive); gl.uniform2f(u.gone, gone[0], gone[1]); gl.uniform1i(u.grains, document.documentElement.dataset.slow ? 4 : quality < 0.6 ? 8 : 14);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  return { draw, texture };
}
