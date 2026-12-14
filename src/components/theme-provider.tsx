"use client";

import { createContext, useContext, useEffect, useSyncExternalStore, type ReactNode } from "react";

export type ThemeMode = "dark" | "light";
export type AccentKey = "amber" | "cyan" | "clay" | "emerald";

export const ACCENTS: { key: AccentKey; label: string; swatch: string }[] = [
  { key: "amber", label: "Amber", swatch: "#f59e0b" },
  { key: "cyan", label: "Cyan", swatch: "#22d3ee" },
  { key: "clay", label: "Clay", swatch: "#e07a5f" },
  { key: "emerald", label: "Emerald", swatch: "#34d399" },
];

interface ThemeContextValue {
  mode: ThemeMode;
  accent: AccentKey;
  setMode: (mode: ThemeMode) => void;
  toggleMode: () => void;
  setAccent: (accent: AccentKey) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const THEME_EVENT = "hs-theme-change";

function subscribe(cb: () => void) {
  window.addEventListener(THEME_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(THEME_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

function getModeSnapshot(): ThemeMode {
  const saved = window.localStorage.getItem("hs-theme-mode");
  return saved === "light" ? "light" : "dark";
}

function getAccentSnapshot(): AccentKey {
  const saved = window.localStorage.getItem("hs-theme-accent") as AccentKey | null;
  return saved && ACCENTS.some((a) => a.key === saved) ? saved : "amber";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const mode = useSyncExternalStore<ThemeMode>(subscribe, getModeSnapshot, () => "dark");
  const accent = useSyncExternalStore<AccentKey>(subscribe, getAccentSnapshot, () => "amber");

  useEffect(() => {
    document.documentElement.dataset.mode = mode;
    document.documentElement.dataset.accent = accent;
  }, [mode, accent]);

  const setMode = (next: ThemeMode) => {
    window.localStorage.setItem("hs-theme-mode", next);
    window.dispatchEvent(new Event(THEME_EVENT));
  };

  const toggleMode = () => setMode(mode === "dark" ? "light" : "dark");

  const setAccent = (next: AccentKey) => {
    window.localStorage.setItem("hs-theme-accent", next);
    window.dispatchEvent(new Event(THEME_EVENT));
  };

  return (
    <ThemeContext.Provider value={{ mode, accent, setMode, toggleMode, setAccent }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
