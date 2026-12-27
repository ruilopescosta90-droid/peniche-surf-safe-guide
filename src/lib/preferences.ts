import type { Level } from "./surf";

export type AppMode = "surf" | "banho";
export type LevelSlug = "iniciante" | "intermedio" | "avancado";

export const MODE_KEY = "peniche-surf-mar:modo";
export const LEVEL_KEY = "peniche-surf-mar:nivel";

export const LEVEL_BY_SLUG: Record<LevelSlug, Level> = {
  iniciante: "Iniciante",
  intermedio: "Intermédio",
  avancado: "Avançado",
};

export const SLUG_BY_LEVEL: Record<Level, LevelSlug> = {
  Iniciante: "iniciante",
  Intermédio: "intermedio",
  Avançado: "avancado",
};

export function isAppMode(value: unknown): value is AppMode {
  return value === "surf" || value === "banho";
}

export function isLevelSlug(value: unknown): value is LevelSlug {
  return value === "iniciante" || value === "intermedio" || value === "avancado";
}

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // The URL still carries the choice when storage is unavailable.
  }
}

export function storedMode(): AppMode | null {
  const value = read(MODE_KEY);
  return isAppMode(value) ? value : null;
}

export function storedLevel(): LevelSlug | null {
  const value = read(LEVEL_KEY);
  return isLevelSlug(value) ? value : null;
}

export function saveMode(mode: AppMode) {
  write(MODE_KEY, mode);
}

export function saveLevel(level: LevelSlug) {
  write(LEVEL_KEY, level);
}
