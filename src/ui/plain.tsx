import { ASHURA, BLINDBUILD, CLUB, DEVPIT, DOES, EMAIL, FIELDS, GITHUB, INTERNSHIP, LINE, MAILTO, MORE, NAME, QR, QUIZ, SKILLS, WALLSONG, type Project } from "@/data/facts";

const Item = ({ it }: { it: Project }) => (
  <li>
    <h3>{it.name}</h3>
    <p>
      {it.line} {it.parts.join(". ")}.
    </p>
    <p className="plain-links">
      {it.links.map((l) => (
        <a key={l.href} href={l.href}>
          {l.label}
        </a>
      ))}
    </p>
  </li>
);

/** The whole page as one sheet: for printing, for screen readers, and for browsers that cannot draw the rest. */
export function Plain() {
  return (
    <main className="plain" id="plain" tabIndex={-1}>
      <header>
        <div>
          <h1>{NAME}</h1>
          <p>{LINE}</p>
          <p className="plain-links">
            <a href={MAILTO}>{EMAIL}</a>
            <a href={GITHUB}>{GITHUB.replace("https://", "")}</a>
          </p>
        </div>
        <svg viewBox={`-2 -2 ${QR.size + 4} ${QR.size + 4}`} role="img" aria-label="QR code for my GitHub page">
          <path d={QR.path} />
        </svg>
      </header>
      <dl>
        {[...FIELDS, ...SKILLS].map(([a, b]) => (
          <div key={a}>
            <dt>{a}</dt>
            <dd>{b}</dd>
          </div>
        ))}
      </dl>
      <h2>What I Do</h2>
      <dl className="does">
        {DOES.map(([a, b]) => (
          <div key={a}>
            <dt>{b}</dt>
            <dd>{a}</dd>
          </div>
        ))}
      </dl>
      <h2>Projects</h2>
      <ul>
        {[CLUB, QUIZ, BLINDBUILD, DEVPIT, ASHURA, WALLSONG, ...MORE].map((it) => (
          <Item key={it.id} it={it} />
        ))}
      </ul>
      <p>{INTERNSHIP}</p>
    </main>
  );
}
