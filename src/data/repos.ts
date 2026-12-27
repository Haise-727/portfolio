/** What the devpit chapter opens: five of my repos, with a few real lines from each. */
export type Repo = { id: string; file: string; code: string; page: string; picture?: string; about: string };

export const REPOS: Repo[] = [
  {
    id: "wallsong", file: "fingerprint.py", page: "pypi.org/project/wallsong", about: "Wallpaper music for Linux",
    code: `def fingerprint(path):
    st = os.stat(path)
    h = hashlib.sha1(str(st.st_size).encode())
    with open(path, "rb") as f:
        h.update(f.read(MB))
        if st.st_size > 2 * MB:
            f.seek(-MB, os.SEEK_END)
            h.update(f.read(MB))
    return h.hexdigest()[:16]`,
  },
  {
    id: "gamepit", file: "doctor.py", page: "github.com/Haise-727/gamepit", about: "All your games on Linux",
    code: `def sandbox_works():
    try:
        done = subprocess.run(["bwrap", ...])
    except (OSError, TimeoutExpired) as error:
        return str(error)
    if done.returncode == 0:
        return ""
    return done.stderr.strip() or "it failed"`,
  },
  {
    id: "fable-cms", file: "0008_recruitment.sql", page: "thefableclub.com", picture: "/stage/club.webp", about: "The Fable Club",
    code: `create policy public_insert
  on applications for insert
  to anon, authenticated
  with check (
    status = 'new'
    and notes is null
    and intake <> 'pre-launch'
  );`,
  },
  {
    id: "ashura", file: "transitions.frag", page: "github.com/Haise-727/ashura", picture: "/stage/columbina.webp", about: "My Linux desktop",
    code: `// how much of layer k has arrived here
float uc = clamp((t - charStart(k)) / LCH, 0.0, 1.0);
float ub = clamp((t - charStart(k) - LCH) / LBG, 0.0, 1.0);
uc = uc * uc * (3.0 - 2.0 * uc);
ub = 1.0 - pow(1.0 - ub, 2.6);
float front = ub * (maxBg + 0.02);
if (ch > 0.5)
    front = max(front, uc * (maxCh + 0.02));`,
  },
  {
    id: "portfolio", file: "timeline.ts", page: "localhost:3000", about: "This page",
    code: `/** Where every chapter starts and ends. */
export const T = {
  pull: 0,
  row: 2.05,
  dive: 4.1,
  safe: 4.7,
  gather: 7.5,
  publish: 7.9,
};`,
  },
];

/** The order they are opened in when nobody clicks: the club's system first. */
export const FIRST = 2;

export const AGENTS: { repo: string; agent: string; state: "working" | "needs" | "done"; note: string }[] = [
  { repo: "fable-cms", agent: "Claude Code", state: "needs", note: "wants to run the tests" },
  { repo: "ashura", agent: "Claude Code", state: "working", note: "drawing a new transition" },
  { repo: "gamepit", agent: "Codex", state: "done", note: "finished the save backup" },
];
