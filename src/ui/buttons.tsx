import type { Project } from "@/data/facts";
import { Icon } from "./icon";
import { Watch } from "./watch";

/** Links are always buttons with an icon and a word. */
export function Links({ of }: { of: Project }) {
  return (
    <div className="links">
      {of.video && <Watch video={of.video} name={of.name} />}
      {of.links.map((l, i) => (
        <a key={l.href} className={i || of.video ? "button quiet" : "button"} href={l.href} target="_blank" rel="noreferrer">
          <Icon name={l.icon} />
          {l.label}
        </a>
      ))}
    </div>
  );
}
