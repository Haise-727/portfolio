import type { Link } from "@/data/facts";
import { Icon } from "./icon";

/** Links are always buttons with an icon and a word. */
export function Links({ links }: { links: Link[] }) {
  return (
    <div className="links">
      {links.map((l, i) => (
        <a key={l.href} className={i ? "button quiet" : "button"} href={l.href} target="_blank" rel="noreferrer">
          <Icon name={l.icon} />
          {l.label}
        </a>
      ))}
    </div>
  );
}
