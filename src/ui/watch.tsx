"use client";

import { useRef } from "react";
import { Icon } from "./icon";

/** A recording of the project, opened over the page. */
export function Watch({ video, name }: { video: string; name: string }) {
  const box = useRef<HTMLDialogElement>(null), film = useRef<HTMLVideoElement>(null);
  return (
    <>
      <button type="button" className="button" onClick={() => { box.current!.showModal(); film.current!.play().catch(() => {}); }}>
        <Icon name="playArrow" />
        Watch It
      </button>
      <dialog ref={box} className="watch" aria-label={`${name}, recorded`} onClose={() => film.current!.pause()} onClick={(e) => { if (e.target === e.currentTarget) box.current!.close(); }}>
        <video ref={film} src={video} controls playsInline preload="none" />
        <button type="button" className="button" onClick={() => box.current!.close()}>
          <Icon name="close" />
          Close
        </button>
      </dialog>
    </>
  );
}
