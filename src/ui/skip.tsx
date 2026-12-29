"use client";

/** For keyboards and screen readers: the same words as one plain sheet, and the way back. */
export function Skip() {
  const plain = (on: boolean) => { document.documentElement.toggleAttribute("data-plain", on); scrollTo(0, 0); document.getElementById(on ? "plain" : "skip")?.focus(); };
  return (
    <>
      <button id="skip" type="button" className="skip" onClick={() => plain(true)}>
        Read It as One Plain Page
      </button>
      <button type="button" className="unskip" onClick={() => plain(false)}>
        Back to the Moving Page
      </button>
    </>
  );
}
