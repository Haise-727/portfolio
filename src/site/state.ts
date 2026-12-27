"use client";

import { useCallback, useRef, useState } from "react";

export type Row = { id: number; name: string; team: string; status: string; you?: boolean };

export const START_ROWS: Row[] = [
  { id: 1, name: "Sample applicant A", team: "Design", status: "New" },
  { id: 2, name: "Harsha Sakamuri", team: "Databases", status: "New", you: true },
  { id: 3, name: "Sample applicant B", team: "Events", status: "Read" },
  { id: 4, name: "Sample applicant C", team: "Media", status: "New" },
];

/** A small pretend database. It lives in this page only and nothing is sent anywhere. */
export function useStore() {
  const [rows, setRows] = useState(START_ROWS);
  const [history, setHistory] = useState<string[]>([]);
  const [deeds, setDeeds] = useState<string[]>([]);
  const [tries, setTries] = useState(0);
  const [refusal, setRefusal] = useState("");
  const [level, setLevel] = useState(1);
  const [draft, setDraft] = useState({ name: "Open writing night", date: "Friday at 6" });
  const [live, setLive] = useState({ name: "Open writing night", date: "Friday at 6" });
  const [publishNote, setPublishNote] = useState("");

  /** The last status of each row, so a restore brings back what was there. */
  const kept = useRef<Record<number, string>>({});
  const saved = useCallback(
    () => START_ROWS.map((r) => ({ ...r, status: kept.current[r.id] ?? r.status })),
    [],
  );
  /** One row leaving or coming back while the page shows a delete or a restore. */
  const drop = useCallback((id: number) => setRows((r) => r.filter((x) => x.id !== id)), []);
  const back = useCallback(
    (id: number) =>
      setRows((now) =>
        now.some((r) => r.id === id)
          ? now
          : [...now, ...saved().filter((s) => s.id === id)].sort((a, b) => a.id - b.id),
      ),
    [saved],
  );
  const restore = useCallback(
    () =>
      setRows((now) =>
        [...now, ...saved().filter((s) => !now.some((r) => r.id === s.id))].sort((a, b) => a.id - b.id),
      ),
    [saved],
  );

  const did = (line: string) => setDeeds((d) => (d.includes(line) ? d : [...d, line]));

  return {
    rows,
    history,
    deeds,
    refusal,
    level,
    draft,
    live,
    publishNote,
    setLevel(n: number) {
      setLevel(n);
      did("Checked who may look");
    },
    setDraft,
    tryAgain(empty: boolean) {
      const n = tries + 1;
      setTries(n);
      setRefusal(
        n > 3
          ? "Refused. Three tries in one hour is the limit."
          : empty
            ? "Refused. The name is missing."
            : "Refused. This person has already applied.",
      );
      did(empty ? "Sent an empty form" : "Sent a second copy");
    },
    setStatus(id: number, status: string) {
      const row = rows.find((r) => r.id === id);
      if (!row || row.status === status) return;
      kept.current[id] = status;
      setRows(rows.map((r) => (r.id === id ? { ...r, status } : r)));
      setHistory((h) => [`${row.name}: ${row.status} to ${status}, changed by you`, ...h].slice(0, 3));
      did("Changed a status");
    },
    publish() {
      const missing = !draft.name.trim() ? "name" : !draft.date.trim() ? "date" : "";
      if (missing) {
        setPublishNote(`Not published. The event has no ${missing}. The old page is still up.`);
        did("Tried to publish a broken event");
        return;
      }
      setLive({ ...draft });
      setPublishNote("Published. Visitors see the new event.");
      did("Published an event");
    },
    remove(id: number) {
      setRows((r) => r.filter((x) => x.id !== id));
      did("Deleted a row");
    },
    drop,
    back,
    restore,
  };
}

export type Store = ReturnType<typeof useStore>;
