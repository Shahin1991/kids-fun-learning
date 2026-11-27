/** Puzzle progress (the level reached) lives in localStorage; every call is safe when storage is unavailable. */
export function readLevel(game: string): number {
  try {
    return Math.max(0, Math.floor(Number(localStorage.getItem(`puzzle-level-${game}`)) || 0));
  } catch {
    return 0;
  }
}

export function saveLevel(game: string, level: number) {
  try {
    localStorage.setItem(`puzzle-level-${game}`, String(level));
  } catch {
    // storage unavailable
  }
}
