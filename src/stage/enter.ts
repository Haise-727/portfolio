import { clamp, outQuart, part } from "./timeline";

/** How a headline comes in. Every chapter has its own way, taken from what stands behind it. */
type Way = "flap" | "pipe" | "typed" | "pop" | "drop" | "lift";
const spring = (t: number) => 1 - Math.exp(-t * 6.5) * Math.cos(t * 9.5);
export function enter(el: HTMLElement, way: Way, p: number, from: number, long = 0.4, gone = 0) {
  const t = part(p, from, from + long), e = outQuart(t), s = t >= 1 ? 1 : spring(t), st = el.style;
  st.opacity = `${Math.min(1, t * 5) * (1 - gone)}`;
  if (way === "flap") { st.transformOrigin = "50% 0"; st.transform = `perspective(90rem) rotateX(${(1 - s) * -92}deg)`; }
  else if (way === "pipe") st.transform = `translate3d(${(1 - e) * -70 + gone * 24}rem, 0, 0) skewX(${(1 - e) * 24 - gone * 14}deg)`;
  else if (way === "typed") { st.opacity = `${1 - gone}`; st.clipPath = `inset(-10% ${100 - Math.round(clamp(t) * 18) * (100 / 18)}% -20% -5%)`; }
  else if (way === "pop") { st.transformOrigin = "0 60%"; st.transform = `scale(${0.3 + 0.7 * s - gone * 0.2})`; }
  else if (way === "lift") { st.opacity = `${t > 0 ? 1 - gone : 0}`; st.clipPath = `inset(-12% -5% ${(1 - e) * 112 - 12}% -5%)`; st.transform = `translate3d(0, ${(1 - e) * 7}rem, 0)`; }
  else st.transform = `translate3d(0, ${(1 - s) * -42 + gone * 20}rem, 0) scaleY(${1 + Math.max(0, 1 - t * 2.2) * 0.5})`;
}
