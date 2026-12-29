"use client";

import { useEffect, useRef, useState } from "react";
import { createDirector } from "./director";
import { WorldContext, type World } from "./world";
import { Field } from "./chapters/field";
import { Fluid } from "./chapters/fluid";
import { Landing } from "./chapters/landing";
import { Club } from "./chapters/club";
import { Devpit } from "./chapters/devpit";
import { Walls } from "./chapters/walls";
import { Ashura } from "./chapters/ashura";
import { Desk } from "./chapters/desk";
import { Live } from "./chapters/live";
import { Rush } from "./chapters/rush";
import { Work } from "./chapters/work";
import { Last } from "./chapters/last";
import { Frame } from "./chapters/frame";
import { Ride } from "./chapters/ride";
import { TALL } from "./phone";
import "./stage.css";

/** The page as one scene that scrolling moves through. */
export function Stage() {
  const room = useRef<HTMLDivElement>(null);
  const [world, setWorld] = useState<World | null>(null);

  useEffect(() => {
    if (matchMedia(TALL).matches) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !document.createElement("canvas").getContext("webgl2")) return;
    const director = createDirector(room.current!);
    const hand: World["hand"] = { x: 0, y: 0, near: 0, px: 0, py: 0, dent: 0, picked: false, press: 0, time: 0 };
    let say: (yes: boolean) => void = () => {}; const said = new Promise<boolean>((r) => { say = r; });
    const w: World = { able: { said, say }, director, hand, levels: new Float32Array(48), pick: () => { hand.picked = !hand.picked; hand.press = 1; } };
    setWorld(w);
    document.documentElement.dataset.stage = "on";
    Object.assign(window, { stage: director });
    return () => { director.end(); delete document.documentElement.dataset.stage; };
  }, []);

  return (
    <div className="stage-root">
      <div ref={room} className="room" />
      <WorldContext value={world}>
        <div className="stage">
          <Field />
          <Fluid />
          <Landing />
          <Club />
          <Devpit />
          <Walls />
          <Ashura />
          <Desk />
          <Live />
          <Rush />
          <Work />
          <Last />
        </div>
        <Frame />
        <Ride />
      </WorldContext>
    </div>
  );
}
