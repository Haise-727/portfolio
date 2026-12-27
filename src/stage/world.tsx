"use client";

import { createContext, useContext, useEffect, useRef, type RefObject } from "react";
import type { Director, Frame } from "./director";
import type { Hand } from "./pull";

/** Things the chapters share. They change every frame, so they are not React state. */
export type World = {
  director: Director;
  hand: Hand;
  /** Move my row to its next step. */
  pick(): void;
};

export const WorldContext = createContext<World | null>(null);
export const useWorld = () => useContext(WorldContext)!;

/**
 * Draws one chapter. `frame` runs on every frame while p is between `from` and `to`.
 * Outside of that the element is hidden, and cannot be clicked or reached with the keyboard.
 */
export function useScene(ref: RefObject<HTMLElement | null>, from: number, to: number, frame: (f: Frame) => void) {
  const world = useWorld(), latest = useRef(frame);
  useEffect(() => { latest.current = frame; world?.director.nudge(); });
  useEffect(() => {
    if (!world) return;
    return world.director.add({
      from, to,
      frame: (f) => latest.current(f),
      show: (on) => { const el = ref.current; if (el) { el.toggleAttribute("data-on", on); el.inert = !on; } },
    });
  }, [world, from, to, ref]);
}
