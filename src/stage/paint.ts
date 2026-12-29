/**
 * Draws a piece of the page onto a canvas exactly where the browser put it, so the fluid can
 * carry the same words. The markup stays the only place where words and layout are written.
 */
export function paint(root: HTMLElement, width: number, height: number, k: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * k);
  canvas.height = Math.round(height * k);
  const c = canvas.getContext("2d")!;
  const box = root.getBoundingClientRect(), u = box.width / width;
  c.scale(k / u, k / u);
  c.translate(-box.left, -box.top);

  const walk = (el: Element) => {
    const s = getComputedStyle(el), r = el.getBoundingClientRect();
    if (s.display === "none" || s.visibility === "hidden" || el.hasAttribute("data-nopaint")) return;
    c.globalAlpha = +s.opacity;
    const bg = s.backgroundColor, line = parseFloat(s.borderTopWidth), rad = Math.min(parseFloat(s.borderTopLeftRadius) || 0, r.height / 2);
    if (bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent") { c.fillStyle = bg; c.beginPath(); c.roundRect(r.left, r.top, r.width, r.height, rad); c.fill(); }
    if (line > 0) { c.strokeStyle = s.borderTopColor; c.lineWidth = line; c.beginPath(); c.roundRect(r.left + line / 2, r.top + line / 2, r.width - line, r.height - line, Math.max(0, rad - line / 2)); c.stroke(); }
    if (el instanceof HTMLImageElement) {
      if (!el.naturalWidth) return;
      const z = Math.max(r.width / el.naturalWidth, r.height / el.naturalHeight), w = r.width / z, h = r.height / z;
      c.save(); c.beginPath(); c.roundRect(r.left, r.top, r.width, r.height, rad); c.clip(); c.drawImage(el, (el.naturalWidth - w) / 2, (el.naturalHeight - h) / 2, w, h, r.left, r.top, r.width, r.height); c.restore(); return;
    }
    if (el instanceof SVGSVGElement) {
      const v = el.viewBox.baseVal; c.save(); c.translate(r.left, r.top); c.scale(r.width / v.width, r.height / v.height); c.translate(-v.x, -v.y); c.fillStyle = s.color;
      for (const d of el.querySelectorAll("path")) c.fill(new Path2D(d.getAttribute("d") ?? "")); c.restore(); return;
    }
    for (const n of el.childNodes) {
      if (n instanceof Element) { walk(n); continue; }
      const text = n.textContent ?? ""; if (n.nodeType !== 3 || !text.trim()) continue;
      const range = document.createRange(); range.selectNodeContents(n); const t = range.getClientRects()[0]; if (!t) continue;
      c.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; c.letterSpacing = s.letterSpacing === "normal" ? "0px" : s.letterSpacing;
      c.fontStretch = parseFloat(s.fontStretch) >= 125 ? "expanded" : parseFloat(s.fontStretch) >= 112 ? "semi-expanded" : "normal";
      c.fillStyle = s.color; c.globalAlpha = +s.opacity; c.textBaseline = "alphabetic";
      c.fillText(text.trim(), t.left, t.top + c.measureText(text).fontBoundingBoxAscent);
    }
  };
  walk(root);
  return canvas;
}
