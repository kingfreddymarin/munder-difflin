/** localStorage key for the last root the user browsed to. */
export const FILES_ROOT_KEY = 'paramount.files.root';

/** Returns the saved root from localStorage, or null. */
export function readSavedRoot(): string | null {
  try { return localStorage.getItem(FILES_ROOT_KEY) || null; } catch { return null; }
}

export function writeSavedRoot(path: string | null) {
  try {
    if (path) localStorage.setItem(FILES_ROOT_KEY, path);
    else localStorage.removeItem(FILES_ROOT_KEY);
  } catch {}
}

/**
 * Resolves the initial Files root from the priority chain:
 *   urlPath (from URL param) → savedRoot (localStorage) → harnessHome → null
 */
export function resolveInitialRoot(
  urlPath: string | null | undefined,
  savedRoot: string | null,
  harnessHome: string | null,
): string | null {
  return urlPath ?? savedRoot ?? harnessHome;
}
