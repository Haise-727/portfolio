"use client";

import Image from "next/image";
import { useState } from "react";
import { EMAIL, FIELDS, GITHUB, MAILTO, PROJECTS, PROOF, QR, REPOS, SKILLS } from "@/data/facts";
import { START_ROWS, type Store } from "./state";

const out = { target: "_blank", rel: "noreferrer" } as const;

function Fields() {
  return (
    <dl className="fields">
      {FIELDS.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function Application() {
  return (
    <div className="app">
      <p className="name">Harsha Sakamuri</p>
      <Fields />
    </div>
  );
}

/** Send and Checked share this, so the card stays put while the buttons arrive. */
function Apply({ s, checked }: { s: Store; checked: boolean }) {
  return (
    <div className="stack">
      <Application />
      {checked && (
        <div className="stack extra">
      <div className="row">
        <button className="soft" onClick={() => s.tryAgain(false)}>Send it again</button>
        <button className="soft" onClick={() => s.tryAgain(true)}>Send an empty one</button>
      </div>
      <p className={s.refusal ? "note bad" : "note"} role="status">
        {s.refusal || "Accepted. The first try went through."}
      </p>
        </div>
      )}
    </div>
  );
}

function Table({ s, mode }: { s: Store; mode: "edit" | "lock" | "delete" }) {
  const hidden = mode === "lock" && s.level === 0;
  return (
    <table className="table">
      <thead>
        <tr>
          <th>Name</th>
          <th>Team</th>
          <th>Status</th>
          {mode === "delete" && <th><span className="sr">Delete</span></th>}
        </tr>
      </thead>
      <tbody>
        {s.rows.map((r) => (
          <tr key={r.id} className={r.you ? "you" : ""}>
            <td>{hidden ? <span className="bar" aria-label="hidden" /> : r.name}</td>
            <td>{hidden ? <span className="bar" aria-label="hidden" /> : r.team}</td>
            <td>
              {mode === "edit" ? (
                <select value={r.status} aria-label={`Status of ${r.name}`} onChange={(e) => s.setStatus(r.id, e.target.value)}>
                  <option>New</option>
                  <option>Read</option>
                  <option>Accepted</option>
                </select>
              ) : hidden ? (
                <span className="bar" aria-label="hidden" />
              ) : (
                r.status
              )}
            </td>
            {mode === "delete" && (
              <td>
                <button className="x" onClick={() => s.remove(r.id)} aria-label={`Delete ${r.name}`}>Delete</button>
              </td>
            )}
          </tr>
        ))}
        {/* Keeps the table the same height while rows leave and return. */}
        {s.rows.length < START_ROWS.length && (
          <tr className="gap" style={{ height: (START_ROWS.length - s.rows.length) * 52 }}>
            <td colSpan={4} className="empty">{!s.rows.length && "No applications. The table is empty."}</td>
          </tr>
        )}
      </tbody>
    </table>
  );
}

const LEVELS = ["Visitor", "Member", "Creator", "Admin", "Owner"];
const RIGHTS: [string, number][] = [
  ["Send an application", 0],
  ["Read applications", 1],
  ["Write events", 2],
  ["Publish and see history", 3],
  ["Manage people and roll back", 4],
];

function Locked({ s }: { s: Store }) {
  return (
    <div className="stack">
      <div className="levels" role="group" aria-label="Who you are">
        {LEVELS.map((l, i) => (
          <button key={l} aria-pressed={s.level === i} onClick={() => s.setLevel(i)}>{l}</button>
        ))}
      </div>
      <Table s={s} mode="lock" />
      <ul className="rights">
        {RIGHTS.map(([r, need]) => (
          <li key={r} className={s.level >= need ? "open" : ""}>
            <span>{r}</span>
            <b>{s.level >= need ? "Open" : "Locked"}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Published({ s }: { s: Store }) {
  return (
    <div className="stack">
      <form
        className="publish"
        onSubmit={(e) => {
          e.preventDefault();
          s.publish();
        }}
      >
        <label>
          Event name
          <input value={s.draft.name} maxLength={40} onChange={(e) => s.setDraft({ ...s.draft, name: e.target.value })} />
        </label>
        <label>
          Date
          <input value={s.draft.date} maxLength={24} onChange={(e) => s.setDraft({ ...s.draft, date: e.target.value })} />
        </label>
        <button className="soft dark">Publish</button>
      </form>
      <div className="preview">
        <Image src="/work/fable.webp" alt="The Fable Club website" width={1440} height={900} sizes="640px" />
        <p>
          <small>Next event on this pretend copy</small>
          <b>{s.live.name}</b>
          <span>{s.live.date}</span>
        </p>
      </div>
      <p className={s.publishNote.startsWith("Not") ? "note bad" : "note"} role="status">
        {s.publishNote || "Change the words, then publish. The real site is not touched."}
      </p>
    </div>
  );
}

const SHOTS: [string, string][] = [
  ["overview", "All windows"],
  ["sidebar", "Side panel"],
  ["player", "Music"],
];

function Computer() {
  const [only, setOnly] = useState(false);
  const [shot, setShot] = useState("overview");
  const list = REPOS.filter(([, state]) => !only || state);
  return (
    <div className="computer">
      <div>
        <p className="kicker">devpit on 27 December 2026</p>
        <label className="check">
          <input type="checkbox" checked={only} onChange={(e) => setOnly(e.target.checked)} />
          Only what is not backed up
        </label>
        <ul className="repos">
          {list.map(([name, state]) => (
            <li key={name}>
              <span>{name}</span>
              <span className={state ? "warn" : ""}>{state || "All backed up"}</span>
            </li>
          ))}
        </ul>
      </div>
      <figure>
        <Image
          src={`/work/ashura-${shot}.webp`}
          alt={`Ashura desktop: ${SHOTS.find(([id]) => id === shot)?.[1]}`}
          width={1400}
          height={788}
          sizes="640px"
        />
        <figcaption className="row">
          {SHOTS.map(([id, label]) => (
            <button key={id} className="soft" aria-pressed={shot === id} onClick={() => setShot(id)}>{label}</button>
          ))}
        </figcaption>
      </figure>
    </div>
  );
}

function Work() {
  return (
    <ul className="work">
      {PROJECTS.map((p) => (
        <li key={p.name} className={p.note ? "first" : ""}>
          <div>
            <b>{p.name}</b>
            {p.note && <em>{p.note}</em>}
            <p>{p.line}</p>
          </div>
          <span>
            {p.links.map(([label, href]) => (
              <a key={href} href={href} {...out}>{label}</a>
            ))}
          </span>
        </li>
      ))}
    </ul>
  );
}

function Arrived({ s }: { s: Store }) {
  const [copied, setCopied] = useState("");
  return (
    <div className="final">
      <p className="kicker">One new application</p>
      <header>
        <div>
          <p className="name">Harsha Sakamuri</p>
          <p>Looks after databases, Linux and servers.</p>
        </div>
        <a href={GITHUB} {...out} aria-label="Harsha on GitHub">
          <svg viewBox={`0 0 ${QR.size} ${QR.size}`} shapeRendering="crispEdges"><path d={QR.path} /></svg>
        </a>
      </header>
      <div className="cols">
      <Fields />
      <ul className="proof">
        {PROOF.map((p) => (
          <li key={p.name}>
            <b>{p.name}</b>
            <p>
              {p.text}{" "}
              {p.links.map(([label, href]) => (
                <a key={href} href={href} {...out}>{label}</a>
              ))}
            </p>
          </li>
        ))}
        {SKILLS.map(([k, v]) => (
          <li key={k} className="skill">
            <b>{k}</b>
            <p>{v}</p>
          </li>
        ))}
      </ul>
      </div>
      <p className="contact">{EMAIL} &nbsp; {GITHUB.replace("https://", "")}</p>
      <div className="row actions">
        <a className="go" href={MAILTO}>Email Harsha</a>
        <a className="soft dark" href={GITHUB} {...out}>GitHub</a>
        <button className="soft" onClick={() => window.print()}>Print or save as PDF</button>
        <button
          className="soft"
          onClick={() =>
            navigator.clipboard.writeText(location.origin).then(
              () => setCopied("Link copied"),
              () => setCopied(location.origin),
            )
          }
        >
          {copied || "Copy link"}
        </button>
      </div>
      {!!s.deeds.length && <p className="deeds">What you did here: {s.deeds.join(", ").toLowerCase()}.</p>}
    </div>
  );
}

export default function Panel({ id, s }: { id: string; s: Store }) {
  switch (id) {
    case "send":
    case "checked":
      return <Apply s={s} checked={id === "checked"} />;
    case "saved":
      return (
        <div className="stack">
          <Table s={s} mode="edit" />
          <ul className="history" aria-live="polite">
            {(s.history.length ? s.history : ["No changes yet."]).map((h, i) => <li key={i}>{h}</li>)}
          </ul>
        </div>
      );
    case "locked":
      return <Locked s={s} />;
    case "published":
      return <Published s={s} />;
    case "deleted":
      return (
        <div className="stack">
          <Table s={s} mode="delete" />
          <p className="note bad">{!s.rows.length
              ? "Everything is gone."
              : s.rows.length === START_ROWS.length
                ? "Delete a row to try it."
                : "Some rows are gone."}</p>
        </div>
      );
    case "restored":
      return (
        <div className="stack">
          <Table s={s} mode="delete" />
          <div className="row">
            <button className="soft dark" onClick={s.restore} disabled={s.rows.length === START_ROWS.length}>
              {s.rows.length === START_ROWS.length ? "Nothing is missing" : "Restore what is missing"}
            </button>
          </div>
        </div>
      );
    case "computer":
      return <Computer />;
    case "work":
      return <Work />;
    default:
      return <Arrived s={s} />;
  }
}
