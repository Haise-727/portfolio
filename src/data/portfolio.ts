export type ProjectVisualKind =
  | "ashura-gallery"
  | "fable-pipeline"
  | "orbitguard-chart"
  | "engine-rul-chart"
  | "wallsong-flow"
  | "devpit-arch";

export interface ProjectTab {
  id: string;
  label: string;
  kind: "text" | "code" | "visual" | "stack";
  headline?: string;
  body?: string;
  bullets?: string[];
  code?: string;
  codeLabel?: string;
  visual?: ProjectVisualKind;
  tags?: string[];
}

export interface ProjectItem {
  id: string;
  name: string;
  tagline: string;
  category: string;
  joke?: string;
  repoUrl: string;
  liveUrl?: string;
  tabs: ProjectTab[];
}

export const PROFILE = {
  name: "Harsha Sakamuri",
  handle: "Haise-727",
  avatar: "/images/avatar.png",
  email: "harshasakamuri727@gmail.com",
  github: "https://github.com/Haise-727",
  location: "Chennai, India",
  university: "CSE @ VIT Chennai",
  headline: "I build backend systems, DevOps tools, and Linux setups.",
  subline:
    "CS student at VIT Chennai working on CI/CD pipelines, PostgreSQL backends, Docker tooling, and applied ML.",
  wittyNote: "Runs Arch + Hyprland. Rebuilt my desktop shell because my laptop's Alt keys broke.",
};

export const PROJECTS: ProjectItem[] = [
  {
    id: "ashura",
    name: "Ashura",
    tagline: "Custom Linux desktop shell with Docker controls and project workspaces.",
    category: "Linux & Systems",
    joke: "Started as dotfiles and got slightly out of hand.",
    repoUrl: "https://github.com/Haise-727/ashura",
    tabs: [
      {
        id: "overview",
        label: "Overview",
        kind: "text",
        headline: "A desktop built for fast coding workflows.",
        body: "Ashura gives every repo its own workspace. Switch projects and it saves your open windows and restores the next ones.",
        bullets: [
          "Manage Docker containers, images, and logs in the sidebar",
          "Four top-bar styles with adaptive glass blur",
          "Built-in no-Alt shortcuts (Right Alt acts as Super)",
        ],
      },
      {
        id: "screens",
        label: "Screenshots",
        kind: "visual",
        visual: "ashura-gallery",
      },
      {
        id: "subsystems",
        label: "Features",
        kind: "text",
        headline: "Smart audio, themes, and telemetry.",
        body: "Live music visualizers, synced lyrics, and wallpaper colors update across the whole desktop without wasting CPU.",
        bullets: [
          "Uses devpit to track git status, CI, and open ports",
          "Pairs with wallsong for wallpaper-linked music",
          "Auto-themes terminal, GTK, and Qt apps per wallpaper",
        ],
      },
      {
        id: "stack",
        label: "Stack",
        kind: "stack",
        headline: "Native Wayland stack",
        body: "Built directly on Wayland with zero Electron bloat.",
        tags: ["QML", "Quickshell", "Hyprland", "Docker", "Lua", "Bash"],
      },
    ],
  },
  {
    id: "fable-cms",
    name: "Fable CMS & Site",
    tagline: "Club website and private CMS powered by PostgreSQL and automated Vercel builds.",
    category: "Databases & CI/CD",
    joke: "Visitors never touch the database. The database still checks their math.",
    repoUrl: "https://github.com/The-Fable-Club/fable-site",
    liveUrl: "https://thefableclub.com",
    tabs: [
      {
        id: "overview",
        label: "Overview",
        kind: "text",
        headline: "Press Publish, and the live site rebuilds itself.",
        body: "Built for The Fable Club at VIT Chennai. The CMS is auth-gated (GitHub OAuth + Postgres permissions) so only club leads can log in.",
        bullets: [
          "Role-based access control enforced inside PostgreSQL",
          "Pre-build checks stop broken data from going live",
          "Static site output served fast via Vercel CDN",
        ],
      },
      {
        id: "pipeline",
        label: "CI/CD Flow",
        kind: "visual",
        visual: "fable-pipeline",
      },
      {
        id: "database",
        label: "Postgres & Security",
        kind: "code",
        codeLabel: "postgres // atomic publish & limits",
        code: `-- Prevents two editors publishing at once
SELECT publish_release(snapshot_json);

-- Public form spam protection (DB level)
-- Only INSERT allowed via public API key
-- Triggers cap: 3 req/hr per email, 300/hr total
-- Shared Zod schema validates data before build`,
      },
      {
        id: "stack",
        label: "Stack",
        kind: "stack",
        headline: "Backend & cloud stack",
        body: "Production full-stack setup with zero-downtime static deploys.",
        tags: ["PostgreSQL", "Supabase RLS", "GitHub OAuth", "Vercel CI/CD", "Next.js", "TypeScript", "Zod"],
      },
    ],
  },
  {
    id: "devpit",
    name: "devpit",
    tagline: "Zero-dependency CLI tool that audits all local repos, Docker containers, and ports.",
    category: "CLI & DevOps",
    joke: "Finds the 14 GB node_modules folder you forgot existed.",
    repoUrl: "https://github.com/Haise-727/devpit",
    tabs: [
      {
        id: "overview",
        label: "Overview",
        kind: "text",
        headline: "One command to see everything on your dev machine.",
        body: "Scans all git repos, flags old unpushed work, tracks disk space, and lists running Docker containers, virtualenvs, and open ports.",
        bullets: [
          "Pure Python 3.11 with zero external dependencies",
          "Dry-run by default so you never delete things by accident",
          "Outputs clean JSON for scripts and desktop bars",
        ],
      },
      {
        id: "json",
        label: "JSON Output",
        kind: "code",
        codeLabel: "$ devpit repos --json",
        code: `{
  "repo": "ashura",
  "branch": "main",
  "unpushed_commits": 0,
  "dirty_files": 2,
  "containers": [
    { "name": "fable-db", "status": "running", "port": 5432 }
  ],
  "venv_mb": 412
}`,
      },
      {
        id: "actions",
        label: "Architecture",
        kind: "visual",
        visual: "devpit-arch",
      },
      {
        id: "stack",
        label: "Stack",
        kind: "stack",
        headline: "System integrations",
        body: "Tested with pytest using isolated temporary git repos.",
        tags: ["Python 3.11", "Git", "Docker CLI", "systemd", "Sockets (ss)", "pytest"],
      },
    ],
  },
  {
    id: "orbitguard",
    name: "OrbitGuard",
    tagline: "ML pipeline that flags failing NASA spacecraft simulations early.",
    category: "ML & Compute",
    joke: "Checking launch params at t=0 beats watching 40% of a failed flight.",
    repoUrl: "https://github.com/Haise-727/gmat-pred",
    tabs: [
      {
        id: "overview",
        label: "Overview",
        kind: "text",
        headline: "Saves 64.5% compute on failed simulations.",
        body: "NASA GMAT runs thousands of trajectory tests, and most fail. OrbitGuard predicts failures early so teams can skip doomed runs.",
        bullets: [
          "Trained PyTorch & XGBoost models across 3 versions",
          "Proved launch settings at t=0 predict failures best",
          "Full cost-benefit benchmark documented in repo",
        ],
      },
      {
        id: "chart",
        label: "Compute Saved",
        kind: "visual",
        visual: "orbitguard-chart",
      },
      {
        id: "stack",
        label: "Stack",
        kind: "stack",
        headline: "ML & simulation stack",
        body: "Focused on real compute savings and honest benchmarks.",
        tags: ["Python", "PyTorch", "XGBoost", "Transformers", "NASA GMAT", "Time-Series"],
      },
    ],
  },
  {
    id: "wallsong",
    name: "wallsong",
    tagline: "Links wallpapers to music by file fingerprint—survives moves and edits.",
    category: "Linux & Python",
    joke: "Rename the PNG, move the MP3—it still remembers the song.",
    repoUrl: "https://github.com/Haise-727/wallsong",
    tabs: [
      {
        id: "overview",
        label: "Overview",
        kind: "text",
        headline: "Persistent theme music for your desktop wallpapers.",
        body: "Matches wallpapers to songs using content hashes. Published on PyPI with zero runtime dependencies and automated CI tests.",
        bullets: [
          "Pulls audio out of video wallpapers with zero re-encoding",
          "Matches Spotify links to YouTube and checks dead URLs",
          "Auto-balances volume across tracks (EBU R128)",
        ],
      },
      {
        id: "cli",
        label: "CLI Flow",
        kind: "code",
        codeLabel: "$ wallsong resolve --json",
        code: `$ wallsong extract cyber-city.mp4
✓ Audio saved -> cyber-city.opus (-14.2 LUFS)
✓ Fingerprint saved to .wallsong/links.json

$ wallsong resolve --json ~/walls/cyber-city.mp4
{ "track": "cyber-city.opus", "gain_db": -0.8 }`,
      },
      {
        id: "flow",
        label: "How It Works",
        kind: "visual",
        visual: "wallsong-flow",
      },
      {
        id: "stack",
        label: "Stack",
        kind: "stack",
        headline: "Packaging & automation",
        body: "Automated test pipeline running on Linux via GitHub Actions.",
        tags: ["Python 3.11", "PyPI", "GitHub Actions", "FFmpeg", "yt-dlp"],
      },
    ],
  },
  {
    id: "engine-care",
    name: "Engine Care",
    tagline: "Predicts jet engine remaining lifespan from NASA sensor time-series data.",
    category: "ML & Full-Stack",
    joke: "Because 'check engine light' is a terrible aerospace strategy.",
    repoUrl: "https://github.com/Haise-727/engine-care",
    liveUrl: "https://engine-care.vercel.app",
    tabs: [
      {
        id: "overview",
        label: "Overview",
        kind: "text",
        headline: "Predictive maintenance for turbofan engines.",
        body: "Analyzes 21 sensor feeds across NASA's C-MAPSS engine dataset to estimate how many flight cycles are left before failure.",
        bullets: [
          "Automatically drops flat, noisy sensors",
          "Leak-free scaling fit only on training data",
          "Deployed as a live interactive dashboard on Vercel",
        ],
      },
      {
        id: "rul",
        label: "Lifespan Curve",
        kind: "visual",
        visual: "engine-rul-chart",
      },
      {
        id: "stack",
        label: "Stack",
        kind: "stack",
        headline: "Deep learning & web stack",
        body: "End-to-end data cleaning, sequence modeling, and cloud deployment.",
        tags: ["Python", "TensorFlow", "LSTM", "CNN", "NASA C-MAPSS", "Vercel"],
      },
    ],
  },
];

export interface MoreBuildItem {
  name: string;
  desc: string;
  tech: string;
  repoUrl: string;
  liveUrl?: string;
}

export const MORE_BUILDS: MoreBuildItem[] = [
  {
    name: "portlogi",
    desc: "Browser simulation of an automated container yard with an optional ESP32 RFID hardware bridge.",
    tech: "TypeScript · Simulation",
    repoUrl: "https://github.com/Haise-727/portlogi",
  },
  {
    name: "quiz-app",
    desc: "Full-stack real-time quiz platform with user auth and live leaderboards (hosted on AWS).",
    tech: "React · Node.js · Firebase · AWS",
    repoUrl: "https://github.com/Haise-727/quiz-app",
  },
  {
    name: "ashura-wallpapers",
    desc: "Automated release packs and wallpapers built to pair with Ashura and wallsong.",
    tech: "Python · Releases",
    repoUrl: "https://github.com/Haise-727/ashura-wallpapers",
  },
];

export interface DomainEntry {
  id: string;
  label: string;
  shortLabel: string;
  headline: string;
  summary: string;
  proof: string[];
  tools: string[];
  backdropKind: "linux" | "devops" | "database" | "ml";
}

export const DOMAINS: DomainEntry[] = [
  {
    id: "linux",
    label: "Linux & Desktop Systems",
    shortLabel: "Linux",
    headline: "Custom Wayland shells and fast daily workflows.",
    summary:
      "I run Arch + Hyprland and build native tools that solve real bottlenecks—from window-state cockpits to audio-reactive desktops.",
    proof: [
      "Built Ashura shell in QML/Quickshell with Docker controls",
      "Published wallsong on PyPI with zero runtime dependencies",
      "Kept system daemons decoupled from UI layers",
    ],
    tools: ["Arch Linux", "Hyprland", "QML", "Bash", "systemd"],
    backdropKind: "linux",
  },
  {
    id: "devops",
    label: "DevOps & Automation",
    shortLabel: "DevOps",
    headline: "Containers, CI/CD pipelines, and safe CLI tooling.",
    summary:
      "I build predictable release workflows and local tooling—from managing Docker stacks in a sidebar to blocking bad deploys in CI.",
    proof: [
      "Docker container & log management built into Ashura and devpit",
      "Automated Vercel Deploy Hooks gated by schema checks",
      "GitHub Actions CI with automated pytest test suites",
    ],
    tools: ["Docker", "GitHub Actions", "Vercel CI/CD", "Python CLI", "pytest"],
    backdropKind: "devops",
  },
  {
    id: "database",
    label: "Databases & Backend",
    shortLabel: "Databases",
    headline: "PostgreSQL security, atomic locks, and clean APIs.",
    summary:
      "I let PostgreSQL enforce strict rules at the database layer so public traffic stays fast, safe, and isolated from admin workflows.",
    proof: [
      "Atomic publish_release() advisory locks in Fable CMS",
      "Supabase Row-Level Security (RLS) and trigger rate limits",
      "Shared TypeScript + Zod contracts for API validation",
    ],
    tools: ["PostgreSQL", "Supabase RLS", "SQL Triggers", "REST APIs", "Next.js"],
    backdropKind: "database",
  },
  {
    id: "ml",
    label: "ML & Simulation",
    shortLabel: "ML & Sim",
    headline: "Time-series modeling with real compute savings.",
    summary:
      "From NASA spacecraft trajectories to jet engine sensors, I focus on clean data pipelines and measurable performance gains.",
    proof: [
      "OrbitGuard: cut wasted simulation compute by 64.5%",
      "Engine Care: LSTM/CNN lifespan prediction on sensor data",
      "PortLogi: deterministic container yard simulation with replay",
    ],
    tools: ["PyTorch", "XGBoost", "TensorFlow", "NASA Datasets", "TypeScript"],
    backdropKind: "ml",
  },
];

export const STACK_GROUPS: {
  title: string;
  items: { name: string; usedIn: string[] }[];
}[] = [
  {
    title: "Systems & Linux",
    items: [
      { name: "Arch Linux", usedIn: ["Ashura", "devpit", "wallsong"] },
      { name: "Hyprland", usedIn: ["Ashura"] },
      { name: "QML / Quickshell", usedIn: ["Ashura"] },
      { name: "Bash", usedIn: ["Ashura", "dotfiles"] },
      { name: "systemd / ss", usedIn: ["devpit"] },
    ],
  },
  {
    title: "DevOps & Databases",
    items: [
      { name: "PostgreSQL", usedIn: ["Fable CMS & Site"] },
      { name: "Supabase + RLS", usedIn: ["Fable CMS & Site"] },
      { name: "Docker", usedIn: ["Ashura", "devpit"] },
      { name: "GitHub Actions", usedIn: ["wallsong", "Fable CMS"] },
      { name: "Vercel CI/CD", usedIn: ["Fable CMS & Site", "Engine Care"] },
    ],
  },
  {
    title: "Languages & Backend",
    items: [
      { name: "Python", usedIn: ["devpit", "wallsong", "OrbitGuard", "Engine Care"] },
      { name: "TypeScript", usedIn: ["Fable CMS & Site", "PortLogi"] },
      { name: "Next.js", usedIn: ["Fable CMS & Site", "Portfolio"] },
      { name: "SQL", usedIn: ["Fable CMS & Site"] },
      { name: "Lua", usedIn: ["Ashura"] },
    ],
  },
  {
    title: "ML & Testing",
    items: [
      { name: "PyTorch", usedIn: ["OrbitGuard"] },
      { name: "XGBoost", usedIn: ["OrbitGuard"] },
      { name: "TensorFlow", usedIn: ["Engine Care"] },
      { name: "Zod / pytest", usedIn: ["Fable CMS & Site", "devpit", "wallsong"] },
    ],
  },
];
