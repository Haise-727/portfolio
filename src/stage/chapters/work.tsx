"use client";

import { useRef } from "react";
import { MORE } from "@/data/facts";
import { Links } from "@/ui/buttons";
import { roll } from "../clips";
import { T, blades, halves, inCubic, inOut, mix, outQuart, part } from "../timeline";
import { useScene } from "../world";
import { Engines } from "./engines";

const [PORT, ENGINE, ORBIT, GAMES] = MORE;
/** The last card, and the blue button it folds into, in rem: left, top, width, height, corner. */
const CARD = [75.6, 24.6, 61.2, 54, 2], PILL = [42.2, 30.85, 59.6, 28.3, 14.15];

/** More work, one big picture after another: blades open to the second, two halves close to the third. */
export function Work() {
  const root = useRef<HTMLElement>(null), panels = useRef<(HTMLElement | null)[]>([]), clips = useRef<HTMLVideoElement[]>([]), fold = useRef<HTMLDivElement>(null), last = useRef<HTMLElement>(null), playing = useRef(false);

  useScene(root, T.spin, T.sink + 0.62, ({ p }) => {
    const b = blades(p), half = halves(p), at = b + half, bye = part(p, T.sink - 0.06, T.sink + 0.12), come = outQuart(part(p, T.spin + 0.34, T.work + 0.16));
    // the turning fan pulls the first piece into its middle and throws the second one out, and the two halves cut that one away as they close
    const pull = inCubic(part(b, 0, 0.52)), out = outQuart(part(b, 0.5, 1)), size = [1 - pull, out, 1], turn = [pull * 95, (out - 1) * 95, 0];
    panels.current.forEach((e, i) => { if (!e) return; const s = e.style, on = size[i] > 0.004 && p > T.spin + 0.3 && (i === 2 ? half > 0.001 : i === 0 || half < 1); s.visibility = on ? "" : "hidden"; e.inert = !on || size[i] < 0.95 || (i === 1 && half > 0.3); s.transform = i === 2 ? "none" : `translate3d(0, ${i ? 0 : (1 - come) * 100}rem, 0) rotate(${turn[i]}deg) scale(${size[i]})`; });
    const cut = half * 100; panels.current[1]!.style.clipPath = half > 0 ? `polygon(0 ${cut}%, 50% ${cut}%, 50% 0, 100% 0, 100% ${100 - cut}%, 50% ${100 - cut}%, 50% 100%, 0 100%)` : "";
    const pair = panels.current[2]!; pair.style.setProperty("--bye", `${1 - bye}`); pair.style.setProperty("--off", `${(1 - half) * 100}vh`);
    clips.current.forEach((c, i) => roll([c], p > T.spin + 0.2 && Math.abs(i - at) < 0.9)); playing.current = Math.abs(at - 1) < 0.3;
    // the last card folds into the blue button of the next page
    const f = inOut(part(p, T.sink + 0.02, T.sink + 0.42)), s = fold.current!.style, [x, y, w, h, r] = CARD.map((v, i) => mix(v, PILL[i], f)), on = p > T.sink - 0.02 && p < T.sink + 0.44;
    s.visibility = on ? "" : "hidden"; last.current!.style.visibility = p > T.sink - 0.02 ? "hidden" : "";
    s.transform = `translate3d(${x}rem, ${y}rem, 0)`; s.width = `${w}rem`; s.height = `${h}rem`; s.borderRadius = `${r}rem`; s.setProperty("--blue", `${part(p, T.sink, T.sink + 0.2)}`); s.color = `rgb(255 255 255 / ${part(p, T.sink + 0.24, T.sink + 0.4)})`;
  });

  const clip = (name: string, i: number) => <video ref={(e) => { if (e) clips.current[i] = e; }} src={`/video/${name}.mp4`} poster={`/video/${name}.webp`} muted loop playsInline preload="none" aria-label={`${name}, recorded`} />;
  const words = (w: (typeof MORE)[number]) => (
    <>
      <h3>{w.name}</h3>
      <p>{w.line}</p>
      <ul>
        {w.parts.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
      <Links of={w} />
    </>
  );
  return (
    <section ref={root} className="works chapter" aria-label="More work">
      <article ref={(e) => { panels.current[0] = e; }} className="panel port">
        <div className="box">
          <h2>I Build Whole Products.</h2>
          <p className="sub">From the first screen to the server behind it.</p>
          <div className="screen">{clip("portlogi", 0)}</div>
          <div className="words">{words(PORT)}</div>
        </div>
      </article>
      <article ref={(e) => { panels.current[1] = e; }} className="panel engine">
        <div className="box">
          <h2>I See Failures Coming.</h2>
          <p className="sub">On 93 engines it had never seen, the model misses by 11 flights on average.</p>
          <div className="screen"><Engines playing={playing} /></div>
          <div className="words">{words(ENGINE)}</div>
        </div>
      </article>
      <div ref={(e) => { panels.current[2] = e; }} className="panel pair">
        <div className="box">
          <h2 className="fall">I Cut Wasted Work.</h2>
          <article className="orbit fall">
            <p className="huge">64.5%</p>
            <p className="less">Less Computing</p>
            {words({ ...ORBIT, parts: ORBIT.parts.slice(1) })}
          </article>
          <article ref={last} className="games rise">
            <p className="huge">
              All Your
              <br />
              Games.
            </p>
            {words({ ...GAMES, parts: [] })}
            <pre>{"gamepit folder add ~/Games\ngamepit found\ngamepit run ID --hud"}</pre>
          </article>
        </div>
      </div>
      <div className="box top">
        <div ref={fold} className="fold" aria-hidden>
          Email Me
        </div>
      </div>
    </section>
  );
}
