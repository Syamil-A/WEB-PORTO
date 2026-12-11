import type { Language, ThemeMode } from '../01-data/portfolio';

const PREFS_VERSION = 'v1';
const PREFS_KEY = `ahsan-syamil-prefs:${PREFS_VERSION}`;
const LEGACY_THEME_KEY = 'ahsan-syamil-theme';
const LEGACY_LANG_KEY = 'ahsan-syamil-lang';

export interface StoredPrefs {
  theme: ThemeMode;
  language: Language;
}

const DEFAULT_PREFS: StoredPrefs = {
  theme: 'light',
  language: 'id',
};

// In-memory cache to avoid repeated synchronous localStorage reads (js-cache-storage)
const storageCache = new Map<string, string | null>();
let cacheListenersBound = false;

function ensureCacheListeners() {
  if (cacheListenersBound || typeof window === 'undefined') return;
  cacheListenersBound = true;

  window.addEventListener('storage', (event) => {
    if (event.key) {
      storageCache.delete(event.key);
    } else {
      storageCache.clear();
    }
  });

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        storageCache.clear();
      }
    });
  }
}

function readStorage(key: string): string | null {
  ensureCacheListeners();
  if (storageCache.has(key)) {
    return storageCache.get(key) ?? null;
  }
  try {
    const value = window.localStorage.getItem(key);
    storageCache.set(key, value);
    return value;
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string): void {
  ensureCacheListeners();
  storageCache.set(key, value);
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage access restrictions (private browsing / quota exceeded)
  }
}

function removeStorage(key: string): void {
  ensureCacheListeners();
  storageCache.delete(key);
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage access restrictions
  }
}

function isThemeMode(value: unknown): value is ThemeMode {
  return value === 'light' || value === 'dark';
}

function isLanguage(value: unknown): value is Language {
  return value === 'id' || value === 'en' || value === 'fr';
}

// Read versioned minimal preferences with one-time migration from legacy unversioned keys
export function readStoredPrefs(): StoredPrefs {
  if (typeof window === 'undefined') return DEFAULT_PREFS;

  const raw = readStorage(PREFS_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as Partial<StoredPrefs>;
      return {
        theme: isThemeMode(parsed.theme) ? parsed.theme : DEFAULT_PREFS.theme,
        language: isLanguage(parsed.language) ? parsed.language : DEFAULT_PREFS.language,
      };
    } catch {
      // Fall through to legacy migration / defaults if payload is malformed
    }
  }

  const legacyTheme = readStorage(LEGACY_THEME_KEY);
  const legacyLang = readStorage(LEGACY_LANG_KEY);
  if (legacyTheme !== null || legacyLang !== null) {
    const migrated: StoredPrefs = {
      theme: isThemeMode(legacyTheme) ? legacyTheme : DEFAULT_PREFS.theme,
      language: isLanguage(legacyLang) ? legacyLang : DEFAULT_PREFS.language,
    };
    saveStoredPrefs(migrated);
    removeStorage(LEGACY_THEME_KEY);
    removeStorage(LEGACY_LANG_KEY);
    return migrated;
  }

  return DEFAULT_PREFS;
}

export function saveStoredPrefs(prefs: StoredPrefs): void {
  if (typeof window === 'undefined') return;
  writeStorage(
    PREFS_KEY,
    JSON.stringify({
      theme: prefs.theme,
      language: prefs.language,
    })
  );
}

// Cached MediaQueryList instances avoid reparsing media queries on hot pointer/frame callbacks
let reducedMotionQuery: MediaQueryList | null = null;
let fineHoverQuery: MediaQueryList | null = null;

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  if (!reducedMotionQuery) {
    reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  }
  return reducedMotionQuery.matches;
}

export function canUseFineHoverMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  if (!fineHoverQuery) {
    fineHoverQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
  }
  return fineHoverQuery.matches && !prefersReducedMotion();
}
