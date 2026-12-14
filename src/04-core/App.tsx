import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { flushSync } from 'react-dom';
import { AboutSection } from '../02-components/AboutSection';
import { FloatingHeader } from '../02-components/FloatingHeader';
import { Magnetic } from '../02-components/Magnetic';
import { MascotCompanion } from '../02-components/MascotCompanion';
import { PendulumText } from '../02-components/PendulumText';
import { ProjectsShowcase } from '../02-components/ProjectsShowcase';
import { ScrollMorphIndicator } from '../02-components/ScrollMorphIndicator';
import { SilkLinesField } from '../02-components/SilkLinesField';
import { SocialsSection } from '../02-components/SocialsSection';
import {
  PORTFOLIO_DATA,
  type Language,
  type NavSection,
  type ProjectItem,
  type ThemeMode,
} from '../01-data/portfolio';
import {
  prefersReducedMotion,
  readStoredPrefs,
  saveStoredPrefs,
} from './storage';

const loadEasterEggModal = () => import('../02-components/EasterEggModal');
const LazyEasterEggModal = lazy(() =>
  loadEasterEggModal().then((mod) => ({ default: mod.EasterEggModal }))
);

function preloadEasterEggModal() {
  if (typeof window !== 'undefined') {
    void loadEasterEggModal();
  }
}

const SECTION_ORDER: NavSection[] = ['home', 'about', 'projects', 'socials'];
const SECTION_INDEX_MAP = new Map<NavSection, number>(
  SECTION_ORDER.map((section, idx) => [section, idx])
);

function parseSectionHash(hash: string): NavSection | null {
  const cleaned = hash.replace(/^#/, '').replace(/^section-/, '').toLowerCase();
  return SECTION_INDEX_MAP.has(cleaned as NavSection) ? (cleaned as NavSection) : null;
}

function syncUrlHash(section: NavSection, pushHistory = false) {
  if (typeof window === 'undefined') return;
  const targetHash = `#${section}`;
  if (window.location.hash === targetHash) return;
  try {
    if (pushHistory) {
      window.history.pushState({ section }, '', targetHash);
    } else {
      window.history.replaceState({ section }, '', targetHash);
    }
  } catch {
    // Ignore restricted history contexts
  }
}
const WHEEL_SNAP_THRESHOLD = 180;
const WHEEL_ACCUM_RESET_MS = 380;
const POST_SETTLE_COOLDOWN_MS = 240;
const EASTER_EXIT_MS = 210;
const THEME_FALLBACK_MS = 250;
const THEME_REDUCED_MS = 150;

interface ViewTransitionLike {
  ready: Promise<void>;
  finished: Promise<void>;
  skipTransition: () => void;
}

type DocumentWithViewTransition = Document & {
  startViewTransition?: (updateCallback: () => void) => ViewTransitionLike;
};

function applyThemeToDom(nextTheme: ThemeMode) {
  const root = document.documentElement;
  if (nextTheme === 'dark') {
    root.setAttribute('data-theme', 'dark');
  } else {
    root.removeAttribute('data-theme');
  }
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  if (themeMeta) {
    themeMeta.setAttribute('content', nextTheme === 'dark' ? '#1B1416' : '#F8F5F0');
  }
}

// Hoisted stable segments prevent PendulumText physics reset when unrelated App state updates
const PENDULUM_SEGMENTS = [
  { text: PORTFOLIO_DATA.identity.firstName, className: 'text-ink' },
  { text: PORTFOLIO_DATA.identity.lastName, className: 'italic text-accent-text' },
];

const PORTRAIT_CAMERA_ICON = (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
    <circle cx="12" cy="13" r="3" />
  </svg>
);

export function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => readStoredPrefs().theme);
  const [language, setLanguage] = useState<Language>(() => readStoredPrefs().language);
  const [activeSection, setActiveSection] = useState<NavSection>(() =>
    typeof window !== 'undefined'
      ? (parseSectionHash(window.location.hash) ?? 'home')
      : 'home'
  );
  const [leapTrigger, setLeapTrigger] = useState<{
    target: NavSection;
    nonce: number;
  } | null>(null);
  const [dockPulseKey, setDockPulseKey] = useState(0);
  const [easterEggOpen, setEasterEggOpen] = useState(false);
  const [isEasterEggClosing, setIsEasterEggClosing] = useState(false);
  const [heroWaveKey, setHeroWaveKey] = useState(0);
  const [highlightedSkill, setHighlightedSkill] = useState<string | null>(null);
  const [projectNextKey, setProjectNextKey] = useState(0);
  const [activeProject, setActiveProject] = useState<ProjectItem>(
    PORTFOLIO_DATA.projectsSection.items[0]
  );
  const [highlightedSocialId, setHighlightedSocialId] = useState<string | null>(null);
  const [copyDiscordKey, setCopyDiscordKey] = useState(0);

  const navRefs = useRef<Record<NavSection, HTMLButtonElement | null>>({
    home: null,
    about: null,
    projects: null,
    socials: null,
  });

  const sectionRefs = useRef<Record<NavSection, HTMLElement | null>>({
    home: null,
    about: null,
    projects: null,
    socials: null,
  });

  const ratiosRef = useRef<Record<NavSection, number>>({
    home: 1,
    about: 0,
    projects: 0,
    socials: 0,
  });

  const easterButtonRef = useRef<HTMLButtonElement | null>(null);
  const easterCloseTimerRef = useRef<number | null>(null);
  const easterOpenRef = useRef(false);
  const easterClosingRef = useRef(false);
  const themeRef = useRef<ThemeMode>(theme);
  const themeTransitionRef = useRef<ViewTransitionLike | null>(null);
  const themeFadeTimerRef = useRef<number | null>(null);

  const activeSectionRef = useRef<NavSection>(activeSection);
  const isTransitioningRef = useRef(false);
  const cooldownUntilRef = useRef(0);
  const arrivalCleanupRef = useRef<(() => void) | null>(null);
  const scrollDelayTimerRef = useRef<number | null>(null);
  const leapNonceRef = useRef(0);
  const wheelAccumRef = useRef(0);
  const wheelResetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    activeSectionRef.current = activeSection;
  }, [activeSection]);

  useEffect(() => {
    easterOpenRef.current = easterEggOpen;
  }, [easterEggOpen]);

  useEffect(() => {
    easterClosingRef.current = isEasterEggClosing;
  }, [isEasterEggClosing]);

  useEffect(() => {
    themeRef.current = theme;
    applyThemeToDom(theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    saveStoredPrefs({ theme, language });
  }, [theme, language]);

  useEffect(() => {
    return () => {
      if (easterCloseTimerRef.current !== null) {
        window.clearTimeout(easterCloseTimerRef.current);
      }
      if (themeFadeTimerRef.current !== null) {
        window.clearTimeout(themeFadeTimerRef.current);
      }
      themeTransitionRef.current?.skipTransition();
      document.documentElement.classList.remove(
        'is-theme-view-transition',
        'is-theme-fading'
      );
    };
  }, []);

  const clearProgrammaticTransition = useCallback(() => {
    if (scrollDelayTimerRef.current !== null) {
      window.clearTimeout(scrollDelayTimerRef.current);
      scrollDelayTimerRef.current = null;
    }
    if (arrivalCleanupRef.current) {
      arrivalCleanupRef.current();
      arrivalCleanupRef.current = null;
    }
    document.documentElement.classList.remove('is-programmatic-scrolling');
    isTransitioningRef.current = false;
  }, []);

  // Wait for true scroll arrival (native scrollend + rAF stability check) instead of rigid timers
  const watchScrollArrival = useCallback((target: NavSection, targetY: number) => {
    let settled = false;
    let rafId: number | null = null;
    let lastY = window.scrollY;
    let stableFrames = 0;
    const startedAt = performance.now();

    const finish = () => {
      if (settled) return;
      settled = true;
      window.removeEventListener('scrollend', handleScrollEnd);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      arrivalCleanupRef.current = null;
      if (Math.abs(window.scrollY - targetY) > 6) {
        window.scrollTo({ top: targetY, behavior: 'auto' });
      }
      document.documentElement.classList.remove('is-programmatic-scrolling');
      isTransitioningRef.current = false;
      cooldownUntilRef.current = performance.now() + POST_SETTLE_COOLDOWN_MS;
      activeSectionRef.current = target;
      setActiveSection(target);
    };

    const handleScrollEnd = () => {
      if (performance.now() - startedAt < 100) return;
      finish();
    };

    const checkFrame = (now: number) => {
      if (settled) return;
      const currentY = window.scrollY;
      const elapsed = now - startedAt;

      if (Math.abs(currentY - targetY) <= 3 && elapsed >= 120) {
        finish();
        return;
      }

      if (Math.abs(currentY - lastY) < 0.5) {
        stableFrames += 1;
      } else {
        stableFrames = 0;
      }
      lastY = currentY;

      if ((stableFrames >= 6 && elapsed >= 220) || elapsed >= 1800) {
        finish();
        return;
      }

      rafId = window.requestAnimationFrame(checkFrame);
    };

    window.addEventListener('scrollend', handleScrollEnd, { passive: true });
    rafId = window.requestAnimationFrame(checkFrame);

    arrivalCleanupRef.current = () => {
      settled = true;
      window.removeEventListener('scrollend', handleScrollEnd);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };
  }, []);

  const smoothScrollToSection = useCallback(
    (
      target: NavSection,
      options: { delayMs?: number; deferActiveUpdate?: boolean } = {}
    ) => {
      const targetEl = sectionRefs.current[target];
      if (!targetEl) return;

      clearProgrammaticTransition();

      // Returning to Home cancels any leap state immediately so the bottom arrow resets cleanly
      if (target === 'home') {
        leapNonceRef.current += 1;
        setLeapTrigger({ target: 'home', nonce: leapNonceRef.current });
      }

      const reduced = prefersReducedMotion();
      const delayMs = reduced ? 0 : (options.delayMs ?? 0);

      if (!options.deferActiveUpdate) {
        activeSectionRef.current = target;
        setActiveSection(target);
      }

      isTransitioningRef.current = true;
      document.documentElement.classList.add('is-programmatic-scrolling');

      const executeScroll = () => {
        const el = sectionRefs.current[target];
        if (!el) {
          clearProgrammaticTransition();
          return;
        }

        const targetY =
          target === 'home'
            ? 0
            : Math.max(0, Math.round(el.getBoundingClientRect().top + window.scrollY));

        if (reduced || Math.abs(window.scrollY - targetY) <= 2) {
          window.scrollTo({ top: targetY, behavior: 'auto' });
          document.documentElement.classList.remove('is-programmatic-scrolling');
          isTransitioningRef.current = false;
          cooldownUntilRef.current = performance.now() + 140;
          setActiveSection(target);
          return;
        }

        window.scrollTo({ top: targetY, behavior: 'smooth' });
        watchScrollArrival(target, targetY);
      };

      if (delayMs > 0) {
        scrollDelayTimerRef.current = window.setTimeout(() => {
          scrollDelayTimerRef.current = null;
          executeScroll();
        }, delayMs);
      } else {
        executeScroll();
      }
    },
    [clearProgrammaticTransition, watchScrollArrival]
  );

  const launchArrowLeapToSection = useCallback(
    (target: NavSection, startScrollAfterMs = 160) => {
      leapNonceRef.current += 1;
      setLeapTrigger({ target, nonce: leapNonceRef.current });

      smoothScrollToSection(target, {
        delayMs: startScrollAfterMs,
        deferActiveUpdate: true,
      });
    },
    [smoothScrollToSection]
  );

  const handleDockImpact = useCallback((target: NavSection) => {
    setActiveSection(target);
    setDockPulseKey((current) => current + 1);
  }, []);

  const handleExploreToAbout = useCallback(() => {
    if (isTransitioningRef.current) return;
    launchArrowLeapToSection('about', 165);
  }, [launchArrowLeapToSection]);

  // Controlled wheel navigation with threshold & transition guard (no stacked animations,
  // smooth About -> Home return, and natural touch scrolling preserved)
  useEffect(() => {
    const resetWheelAccum = () => {
      wheelAccumRef.current = 0;
      if (wheelResetTimerRef.current !== null) {
        window.clearTimeout(wheelResetTimerRef.current);
        wheelResetTimerRef.current = null;
      }
    };

    const handleWheel = (event: WheelEvent) => {
      if (easterOpenRef.current) {
        event.preventDefault();
        return;
      }
      if (event.ctrlKey || Math.abs(event.deltaY) < 4) return;
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;

      const now = performance.now();
      // Hold input calmly while a section transition is finishing or cooling down
      if (isTransitioningRef.current || now < cooldownUntilRef.current) {
        event.preventDefault();
        resetWheelAccum();
        return;
      }

      const direction = event.deltaY > 0 ? 1 : -1;
      const activeEl = sectionRefs.current[activeSectionRef.current];
      if (activeEl) {
        const rect = activeEl.getBoundingClientRect();
        if (
          (direction > 0 && rect.bottom > window.innerHeight + 8) ||
          (direction < 0 && rect.top < -8)
        ) {
          resetWheelAccum();
          return;
        }
      }

      const currentIdx = SECTION_INDEX_MAP.get(activeSectionRef.current) ?? 0;
      const nextIdx = currentIdx + direction;

      if (nextIdx < 0 || nextIdx >= SECTION_ORDER.length) {
        resetWheelAccum();
        return;
      }

      event.preventDefault();

      const normalizedDeltaY =
        event.deltaMode === 1 ? event.deltaY * 34 : event.deltaY;

      if (wheelAccumRef.current !== 0 && Math.sign(wheelAccumRef.current) !== direction) {
        wheelAccumRef.current = 0;
      }

      wheelAccumRef.current += normalizedDeltaY;

      if (wheelResetTimerRef.current !== null) {
        window.clearTimeout(wheelResetTimerRef.current);
      }
      wheelResetTimerRef.current = window.setTimeout(() => {
        wheelAccumRef.current = 0;
        wheelResetTimerRef.current = null;
      }, WHEEL_ACCUM_RESET_MS);

      if (Math.abs(wheelAccumRef.current) < WHEEL_SNAP_THRESHOLD) {
        return;
      }

      resetWheelAccum();
      const targetSection = SECTION_ORDER[nextIdx];

      if (activeSectionRef.current === 'home' && targetSection === 'about') {
        launchArrowLeapToSection('about', 160);
      } else {
        smoothScrollToSection(targetSection);
      }
    };

    const handleTouchStart = () => {
      resetWheelAccum();
      if (isTransitioningRef.current) {
        clearProgrammaticTransition();
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      resetWheelAccum();
      clearProgrammaticTransition();
    };
  }, [clearProgrammaticTransition, launchArrowLeapToSection, smoothScrollToSection]);

  // Keyboard section navigation (ArrowDown/PageDown, ArrowUp/PageUp, Home, End)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (easterOpenRef.current || event.defaultPrevented) return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

      const activeEl = document.activeElement;
      const tag = activeEl?.tagName;
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        activeEl?.closest('[role="dialog"]') ||
        activeEl?.closest('[role="menu"]')
      ) {
        return;
      }

      const now = performance.now();
      if (isTransitioningRef.current || now < cooldownUntilRef.current) {
        if (
          event.key === 'ArrowDown' ||
          event.key === 'ArrowUp' ||
          event.key === 'PageDown' ||
          event.key === 'PageUp'
        ) {
          event.preventDefault();
        }
        return;
      }

      const currentIdx = SECTION_INDEX_MAP.get(activeSectionRef.current) ?? 0;

      if (event.key === 'ArrowDown' || event.key === 'PageDown') {
        if (currentIdx >= SECTION_ORDER.length - 1) return;
        event.preventDefault();
        const nextSection = SECTION_ORDER[currentIdx + 1];
        if (activeSectionRef.current === 'home' && nextSection === 'about') {
          launchArrowLeapToSection('about', 160);
        } else {
          smoothScrollToSection(nextSection);
        }
      } else if (event.key === 'ArrowUp' || event.key === 'PageUp') {
        if (currentIdx <= 0) return;
        event.preventDefault();
        smoothScrollToSection(SECTION_ORDER[currentIdx - 1]);
      } else if (event.key === 'Home') {
        if (currentIdx === 0) return;
        event.preventDefault();
        smoothScrollToSection('home');
      } else if (event.key === 'End') {
        if (currentIdx === SECTION_ORDER.length - 1) return;
        event.preventDefault();
        smoothScrollToSection('socials');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [launchArrowLeapToSection, smoothScrollToSection]);

  // IntersectionObserver for clean manual/touch section sync (zero conflicting edge hijacks)
  useEffect(() => {
    const syncVisibleSection = () => {
      if (isTransitioningRef.current) return;

      if (window.scrollY <= 36) {
        setActiveSection('home');
        return;
      }

      const nearBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 36;
      if (nearBottom) {
        setActiveSection('socials');
        return;
      }

      let bestSection: NavSection | null = null;
      let bestRatio = 0;

      for (const id of SECTION_ORDER) {
        const ratio = ratiosRef.current[id];
        if (ratio > bestRatio) {
          bestRatio = ratio;
          bestSection = id;
        }
      }

      if (bestSection && bestRatio >= 0.22 && bestSection !== activeSectionRef.current) {
        // Only launch the leap animation when scrolling downward out of Home via touch/scrollbar
        if (activeSectionRef.current === 'home' && bestSection !== 'home') {
          leapNonceRef.current += 1;
          setLeapTrigger({ target: bestSection, nonce: leapNonceRef.current });
        }
        setActiveSection(bestSection);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const sectionId = entry.target.getAttribute('data-section') as NavSection | null;
          if (sectionId && SECTION_INDEX_MAP.has(sectionId)) {
            ratiosRef.current[sectionId] = entry.isIntersecting
              ? entry.intersectionRatio
              : 0;
          }
        }
        syncVisibleSection();
      },
      {
        root: null,
        rootMargin: '-12% 0px -12% 0px',
        threshold: [0, 0.2, 0.4, 0.6, 0.8],
      }
    );

    for (const id of SECTION_ORDER) {
      const el = sectionRefs.current[id];
      if (el) observer.observe(el);
    }

    return () => {
      observer.disconnect();
    };
  }, []);

  const handleSelectSection = useCallback(
    (section: NavSection, _triggerEl: HTMLButtonElement | null) => {
      syncUrlHash(section, true);
      if (activeSectionRef.current === 'home' && section !== 'home') {
        launchArrowLeapToSection(section, 130);
      } else {
        smoothScrollToSection(section);
      }
    },
    [launchArrowLeapToSection, smoothScrollToSection]
  );

  const handleBackToTop = useCallback(() => {
    syncUrlHash('home', true);
    smoothScrollToSection('home');
  }, [smoothScrollToSection]);

  // Keep URL hash synchronized on passive scroll and support deep-linking + Browser Back/Forward
  useEffect(() => {
    syncUrlHash(activeSection, false);
  }, [activeSection]);

  useEffect(() => {
    const prevScrollRestoration =
      'scrollRestoration' in window.history ? window.history.scrollRestoration : null;
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }

    let releaseRaf1: number | null = null;
    let releaseRaf2: number | null = null;
    let historyRaf: number | null = null;

    const initialTarget = parseSectionHash(window.location.hash);
    if (initialTarget && initialTarget !== 'home') {
      const targetEl = sectionRefs.current[initialTarget];
      if (targetEl) {
        const root = document.documentElement;
        isTransitioningRef.current = true;
        activeSectionRef.current = initialTarget;
        root.classList.add('is-programmatic-scrolling');

        const jumpToInitial = () => {
          const el = sectionRefs.current[initialTarget];
          if (!el) return;
          const targetY = Math.max(
            0,
            Math.round(el.getBoundingClientRect().top + window.scrollY)
          );
          window.scrollTo({ top: targetY, behavior: 'auto' });
        };

        jumpToInitial();
        setActiveSection(initialTarget);

        releaseRaf1 = window.requestAnimationFrame(() => {
          jumpToInitial();
          releaseRaf2 = window.requestAnimationFrame(() => {
            jumpToInitial();
            root.classList.remove('is-programmatic-scrolling');
            isTransitioningRef.current = false;
            cooldownUntilRef.current = performance.now() + 360;
          });
        });
      }
    }

    const handleHistoryNavigation = () => {
      const nextTarget = parseSectionHash(window.location.hash) ?? 'home';
      if (historyRaf !== null) {
        window.cancelAnimationFrame(historyRaf);
      }
      historyRaf = window.requestAnimationFrame(() => {
        historyRaf = null;
        if (nextTarget !== activeSectionRef.current) {
          smoothScrollToSection(nextTarget);
        }
      });
    };

    window.addEventListener('popstate', handleHistoryNavigation);
    window.addEventListener('hashchange', handleHistoryNavigation);
    return () => {
      if (releaseRaf1 !== null) window.cancelAnimationFrame(releaseRaf1);
      if (releaseRaf2 !== null) window.cancelAnimationFrame(releaseRaf2);
      if (historyRaf !== null) window.cancelAnimationFrame(historyRaf);
      document.documentElement.classList.remove('is-programmatic-scrolling');
      isTransitioningRef.current = false;
      window.removeEventListener('popstate', handleHistoryNavigation);
      window.removeEventListener('hashchange', handleHistoryNavigation);
      if (prevScrollRestoration && 'scrollRestoration' in window.history) {
        window.history.scrollRestoration = prevScrollRestoration;
      }
    };
  }, [smoothScrollToSection]);

  const handleOpenEasterEgg = useCallback(() => {
    if (easterCloseTimerRef.current !== null) {
      window.clearTimeout(easterCloseTimerRef.current);
      easterCloseTimerRef.current = null;
    }
    easterOpenRef.current = true;
    easterClosingRef.current = false;
    setIsEasterEggClosing(false);
    setEasterEggOpen(true);
  }, []);

  const handleCloseEasterEgg = useCallback(() => {
    if (!easterOpenRef.current || easterClosingRef.current) return;

    const finish = () => {
      easterOpenRef.current = false;
      easterClosingRef.current = false;
      setEasterEggOpen(false);
      setIsEasterEggClosing(false);
      window.requestAnimationFrame(() => {
        easterButtonRef.current?.focus();
      });
    };

    if (prefersReducedMotion()) {
      finish();
      return;
    }

    easterClosingRef.current = true;
    setIsEasterEggClosing(true);
    easterCloseTimerRef.current = window.setTimeout(() => {
      easterCloseTimerRef.current = null;
      finish();
    }, EASTER_EXIT_MS);
  }, []);

  const handleSelectLanguage = useCallback((nextLanguage: Language) => {
    setLanguage(nextLanguage);
  }, []);

  const handleToggleTheme = useCallback(() => {
    const nextTheme: ThemeMode = themeRef.current === 'light' ? 'dark' : 'light';
    themeRef.current = nextTheme;

    if (themeFadeTimerRef.current !== null) {
      window.clearTimeout(themeFadeTimerRef.current);
      themeFadeTimerRef.current = null;
    }

    const root = document.documentElement;
    const reduced = prefersReducedMotion();
    const doc = document as DocumentWithViewTransition;

    if (reduced || typeof doc.startViewTransition !== 'function') {
      root.classList.add('is-theme-fading');
      applyThemeToDom(nextTheme);
      setTheme(nextTheme);
      themeFadeTimerRef.current = window.setTimeout(() => {
        themeFadeTimerRef.current = null;
        root.classList.remove('is-theme-fading');
      }, reduced ? THEME_REDUCED_MS : THEME_FALLBACK_MS);
      return;
    }

    // Interrupt any in-flight theme sweep cleanly so rapid clicks never queue or stutter
    if (themeTransitionRef.current) {
      themeTransitionRef.current.skipTransition();
      themeTransitionRef.current = null;
    }

    root.classList.remove('is-theme-fading');
    root.classList.add('is-theme-view-transition');

    const transition = doc.startViewTransition(() => {
      applyThemeToDom(nextTheme);
      flushSync(() => {
        setTheme(nextTheme);
      });
    });

    themeTransitionRef.current = transition;

    transition.finished.finally(() => {
      if (themeTransitionRef.current === transition) {
        themeTransitionRef.current = null;
        root.classList.remove('is-theme-view-transition');
      }
    });
  }, []);

  const handleHomeWave = useCallback(() => {
    setHeroWaveKey((current) => current + 1);
  }, []);

  const handleMascotNextProject = useCallback(() => {
    setProjectNextKey((current) => current + 1);
  }, []);

  const handleMascotCopyDiscord = useCallback(() => {
    setCopyDiscordKey((current) => current + 1);
  }, []);

  // Derive active spotlight values during render instead of syncing in a redundant effect (rerender-derived-state-no-effect)
  const activeHighlightedSkill = activeSection === 'about' ? highlightedSkill : null;
  const activeHighlightedSocialId =
    activeSection === 'socials' ? highlightedSocialId : null;
  const sectionProgress =
    ((SECTION_INDEX_MAP.get(activeSection) ?? 0) + 1) / SECTION_ORDER.length;

  return (
    <div className="app-theme-canvas relative min-h-dvh w-full bg-canvas text-ink">
      {/* Background page content becomes programmatically inert while modal dialog is open */}
      <div inert={easterEggOpen || undefined}>
        {/* Ultra-subtle top section progress thread (visible after leaving Home) */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed top-0 right-0 left-0 z-[60] h-[2px]"
        >
          <div
            className="folio-top-progress size-full bg-accent-fill"
            style={{
              opacity: activeSection === 'home' ? 0 : 0.85,
              transform: `scaleX(${sectionProgress})`,
            }}
          />
        </div>

        <a
          href="#main-canvas"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded focus:bg-accent-fill focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-on-accent"
        >
          {PORTFOLIO_DATA.controls.skipToContent[language]}
        </a>

        {/* Fixed Glassmorphism Floating Navbar */}
        <FloatingHeader
          activeSection={activeSection}
          dockPulseKey={dockPulseKey}
          language={language}
          theme={theme}
          onSelectSection={handleSelectSection}
          onSelectLanguage={handleSelectLanguage}
          onToggleTheme={handleToggleTheme}
          navRefs={navRefs}
        />

        {/* Vertical Cinematic 4-Section Flow */}
        <main id="main-canvas" tabIndex={-1} className="relative z-10 w-full focus:outline-none">
          {/* SECTION 1: HOME */}
          <section
            id="section-home"
            data-section="home"
            ref={(el) => {
              sectionRefs.current.home = el;
            }}
            className="folio-snap-section relative flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden px-5 pt-24 pb-32 text-center sm:px-8"
          >
          {/* Interactive Editorial Silk Lines Field */}
          <SilkLinesField
            theme={theme}
            isActive={activeSection === 'home'}
            rippleTriggerKey={heroWaveKey}
          />

          <div
            data-visible={activeSection === 'home' ? 'true' : 'false'}
            className="section-hero-stage relative z-10 flex w-full max-w-[960px] flex-col items-center"
          >
            <PendulumText
              segments={PENDULUM_SEGMENTS}
              maxAngle={19}
              showStrings={true}
              waveTriggerKey={heroWaveKey}
              className="whitespace-nowrap font-display text-[clamp(2.35rem,10.5vw,6.5rem)] leading-[1.06] font-normal tracking-[-0.025em]"
            />

            <div className="mt-5 flex items-center justify-center gap-3 sm:mt-6 sm:gap-4">
              <span
                aria-hidden="true"
                className="hero-hairline-left h-px w-8 bg-hairline sm:w-12"
              />
              <p className="hero-role-enter font-sans text-xs font-medium text-muted sm:text-sm">
                {PORTFOLIO_DATA.identity.role[language]}
              </p>
              <span
                aria-hidden="true"
                className="hero-hairline-right h-px w-8 bg-hairline sm:w-12"
              />
            </div>
          </div>
        </section>

        {/* SECTION 2: ABOUT */}
        <section
          id="section-about"
          data-section="about"
          ref={(el) => {
            sectionRefs.current.about = el;
          }}
          className="folio-snap-section relative flex min-h-dvh w-full items-center justify-center px-5 pt-24 pb-24 sm:px-10 lg:px-14"
        >
          <AboutSection
            language={language}
            isActive={activeSection === 'about'}
            highlightedSkill={activeHighlightedSkill}
          />
        </section>

        {/* SECTION 3: PROJECTS */}
        <section
          id="section-projects"
          data-section="projects"
          ref={(el) => {
            sectionRefs.current.projects = el;
          }}
          className="folio-snap-section relative min-h-dvh w-full"
        >
          <ProjectsShowcase
            language={language}
            isActive={activeSection === 'projects'}
            externalNextKey={projectNextKey}
            onSlideChange={setActiveProject}
          />
        </section>

        {/* SECTION 4: SOCIALS */}
        <section
          id="section-socials"
          data-section="socials"
          ref={(el) => {
            sectionRefs.current.socials = el;
          }}
          className="folio-snap-section relative flex min-h-dvh w-full items-center justify-center px-5 pt-24 pb-24 sm:px-10 lg:px-14"
        >
          <SocialsSection
            language={language}
            isActive={activeSection === 'socials'}
            highlightedSocialId={activeHighlightedSocialId}
            externalCopyDiscordKey={copyDiscordKey}
            onBackToTop={handleBackToTop}
          />
        </section>
      </main>

      {/* Bottom Scroll Arrow that leaps up into the Navbar About tab */}
      <ScrollMorphIndicator
        activeSection={activeSection}
        leapTrigger={leapTrigger}
        language={language}
        navRefs={navRefs}
        onClickExplore={handleExploreToAbout}
        onDockImpact={handleDockImpact}
      />

      {/* Interactive Front-Facing Pixel Art Mascot Companion (bottom-left) */}
      <MascotCompanion
        activeSection={activeSection}
        theme={theme}
        language={language}
        isModalOpen={easterEggOpen}
        activeProject={activeProject}
        totalProjects={PORTFOLIO_DATA.projectsSection.items.length}
        onHomeWave={handleHomeWave}
        onSpotlightSkill={setHighlightedSkill}
        onNextProject={handleMascotNextProject}
        onSpotlightSocial={setHighlightedSocialId}
        onQuickCopyDiscord={handleMascotCopyDiscord}
        onOpenEasterEgg={handleOpenEasterEgg}
      />

      {/* Discreet Corner Easter Egg Trigger Button */}
      <div className="fixed right-4 bottom-5 z-40 sm:right-6 sm:bottom-6">
        <Magnetic strength={0.28} maxOffset={5}>
          <button
            ref={easterButtonRef}
            type="button"
            onClick={handleOpenEasterEgg}
            onMouseEnter={preloadEasterEggModal}
            onFocus={preloadEasterEggModal}
            aria-label={PORTFOLIO_DATA.controls.easterEggTriggerAria[language]}
            title={PORTFOLIO_DATA.controls.easterEggTriggerTitle[language]}
            className="easter-egg-btn inline-flex size-11 items-center justify-center rounded-full"
          >
            {PORTRAIT_CAMERA_ICON}
          </button>
        </Magnetic>
      </div>
      </div>

      {/* Easter Egg Photo Reveal Modal (code-split chunk + hover/focus preload, photo only loads on click) */}
      {easterEggOpen ? (
        <Suspense fallback={null}>
          <LazyEasterEggModal
            language={language}
            isClosing={isEasterEggClosing}
            onClose={handleCloseEasterEgg}
          />
        </Suspense>
      ) : null}
    </div>
  );
}

export default App;
