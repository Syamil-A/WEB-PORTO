import {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type RefObject,
} from 'react';
import {
  PORTFOLIO_DATA,
  type Language,
  type NavSection,
  type ThemeMode,
} from '../01-data/portfolio';
import { cn } from '../04-core/cn';

interface FloatingHeaderProps {
  activeSection: NavSection;
  dockPulseKey: number;
  language: Language;
  theme: ThemeMode;
  onSelectSection: (section: NavSection, triggerEl: HTMLButtonElement | null) => void;
  onSelectLanguage: (language: Language) => void;
  onToggleTheme: () => void;
  navRefs: RefObject<Record<NavSection, HTMLButtonElement | null>>;
}

const CHEVRON_DOWN_SMALL_SVG = (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="m6 9 6 6 6-6" />
  </svg>
);

const CHECK_SMALL_ICON = (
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
    className="shrink-0"
  >
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

const MOON_ICON = (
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
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
  </svg>
);

const SUN_ICON = (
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
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2" />
    <path d="M12 20v2" />
    <path d="m4.93 4.93 1.41 1.41" />
    <path d="m17.66 17.66 1.41 1.41" />
    <path d="M2 12h2" />
    <path d="M20 12h2" />
    <path d="m6.34 17.66-1.41 1.41" />
    <path d="m19.07 4.93-1.41 1.41" />
  </svg>
);

export const FloatingHeader = memo(function FloatingHeader({
  activeSection,
  dockPulseKey,
  language,
  theme,
  onSelectSection,
  onSelectLanguage,
  onToggleTheme,
  navRefs,
}: FloatingHeaderProps) {
  const navItems = PORTFOLIO_DATA.nav;
  const languageOptions = PORTFOLIO_DATA.languages;
  const menuGroupRef = useRef<HTMLDivElement | null>(null);
  const langMenuWrapRef = useRef<HTMLDivElement | null>(null);
  const langTriggerRef = useRef<HTMLButtonElement | null>(null);
  const langItemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const pendingFocusIdxRef = useRef<number | null>(null);

  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [indicator, setIndicator] = useState<{
    left: number;
    right: number;
    ready: boolean;
  }>({
    left: 0,
    right: 0,
    ready: false,
  });
  const [hoverIndicator, setHoverIndicator] = useState<{
    left: number;
    right: number;
    visible: boolean;
  }>({
    left: 0,
    right: 0,
    visible: false,
  });

  const closeLangMenu = useCallback((returnFocus = false) => {
    setLangMenuOpen(false);
    pendingFocusIdxRef.current = null;
    if (returnFocus) {
      window.requestAnimationFrame(() => {
        langTriggerRef.current?.focus();
      });
    }
  }, []);

  const openLangMenuAt = useCallback((focusIndex: number | null) => {
    pendingFocusIdxRef.current = focusIndex;
    setLangMenuOpen(true);
  }, []);

  useEffect(() => {
    if (!langMenuOpen) return;
    if (pendingFocusIdxRef.current !== null) {
      const idx = pendingFocusIdxRef.current;
      pendingFocusIdxRef.current = null;
      langItemRefs.current[idx]?.focus();
    }

    const handleOutsidePointerDown = (event: PointerEvent) => {
      if (!langMenuWrapRef.current?.contains(event.target as Node)) {
        setLangMenuOpen(false);
      }
    };

    const handleGlobalEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeLangMenu(true);
      }
    };

    document.addEventListener('pointerdown', handleOutsidePointerDown);
    document.addEventListener('keydown', handleGlobalEscape);
    return () => {
      document.removeEventListener('pointerdown', handleOutsidePointerDown);
      document.removeEventListener('keydown', handleGlobalEscape);
    };
  }, [closeLangMenu, langMenuOpen]);

  useEffect(() => {
    setLangMenuOpen((open) => (open ? false : open));
  }, [activeSection]);

  const handleLangTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      event.stopPropagation();
      event.nativeEvent.stopPropagation();
      openLangMenuAt(0);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      event.stopPropagation();
      event.nativeEvent.stopPropagation();
      openLangMenuAt(languageOptions.length - 1);
    }
  };

  const handleLangItemKeyDown = (event: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    const total = languageOptions.length;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      event.stopPropagation();
      event.nativeEvent.stopPropagation();
      langItemRefs.current[(idx + 1) % total]?.focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      event.stopPropagation();
      event.nativeEvent.stopPropagation();
      langItemRefs.current[(idx - 1 + total) % total]?.focus();
    } else if (event.key === 'Home') {
      event.preventDefault();
      event.stopPropagation();
      event.nativeEvent.stopPropagation();
      langItemRefs.current[0]?.focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      event.stopPropagation();
      event.nativeEvent.stopPropagation();
      langItemRefs.current[total - 1]?.focus();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      event.nativeEvent.stopPropagation();
      closeLangMenu(true);
    } else if (event.key === 'Tab') {
      closeLangMenu(false);
    }
  };

  const measureIndicator = useCallback(() => {
    const activeButton = navRefs.current?.[activeSection];
    const groupEl = menuGroupRef.current;
    if (!activeButton || !groupEl) return;
    const left = activeButton.offsetLeft;
    const right = Math.max(0, groupEl.offsetWidth - left - activeButton.offsetWidth);
    setIndicator((prev) =>
      prev.ready && prev.left === left && prev.right === right
        ? prev
        : { left, right, ready: true }
    );
  }, [activeSection, navRefs]);

  useLayoutEffect(() => {
    measureIndicator();
  }, [measureIndicator, language]);

  useEffect(() => {
    const groupEl = menuGroupRef.current;
    if (!groupEl || typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measureIndicator, { passive: true });
      return () => window.removeEventListener('resize', measureIndicator);
    }

    const observer = new ResizeObserver(() => {
      measureIndicator();
    });
    observer.observe(groupEl);
    window.addEventListener('resize', measureIndicator, { passive: true });

    if (document.fonts && document.fonts.ready) {
      void document.fonts.ready.then(measureIndicator);
    }

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measureIndicator);
    };
  }, [measureIndicator]);

  const handleNavKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const delta = event.key === 'ArrowRight' ? 1 : -1;
    const nextItem = navItems[(index + delta + navItems.length) % navItems.length];
    navRefs.current?.[nextItem.id]?.focus();
  };

  const handleNavHover = useCallback(
    (section: NavSection, el: HTMLButtonElement | null) => {
      const groupEl = menuGroupRef.current;
      if (!el || !groupEl || section === activeSection) {
        setHoverIndicator((prev) => (prev.visible ? { ...prev, visible: false } : prev));
        return;
      }
      const left = el.offsetLeft;
      const right = Math.max(0, groupEl.offsetWidth - left - el.offsetWidth);
      setHoverIndicator((prev) =>
        prev.visible && prev.left === left && prev.right === right
          ? prev
          : { left, right, visible: true }
      );
    },
    [activeSection]
  );

  const clearNavHover = useCallback(() => {
    setHoverIndicator((prev) => (prev.visible ? { ...prev, visible: false } : prev));
  }, []);

  useEffect(() => {
    clearNavHover();
  }, [activeSection, clearNavHover, language]);

  return (
    <header className="hero-chrome-enter pointer-events-none fixed top-0 right-0 left-0 z-50 flex w-full justify-center px-2 pt-4 sm:px-6 sm:pt-6">
      <nav
        aria-label={PORTFOLIO_DATA.controls.navAriaLabel[language]}
        className="folio-glass-nav pointer-events-auto flex max-w-[calc(100vw-1rem)] items-center gap-0.5 rounded-full border p-1 sm:gap-1.5 sm:p-1.5"
      >
        <div
          ref={menuGroupRef}
          onMouseLeave={clearNavHover}
          className="relative flex items-center gap-0.5 sm:gap-1"
        >
          {/* Gliding whisper-soft ghost pill behind hovered inactive tab (compositor clip-path only) */}
          <span
            aria-hidden="true"
            className="nav-hover-indicator pointer-events-none absolute inset-0 rounded-full"
            style={{
              clipPath: `inset(0 ${hoverIndicator.right}px 0 ${hoverIndicator.left}px round 9999px)`,
              opacity: hoverIndicator.visible ? 1 : 0,
            }}
          />

          {/* Sculpted Burgundy wax-seal active indicator (compositor clip-path only) */}
          <span
            aria-hidden="true"
            className="nav-pill-indicator pointer-events-none absolute inset-0 rounded-full"
            style={{
              clipPath: `inset(0 ${indicator.right}px 0 ${indicator.left}px round 9999px)`,
              opacity: indicator.ready ? 1 : 0,
            }}
          >
            {dockPulseKey > 0 ? (
              <span
                key={dockPulseKey}
                className="nav-pill-dock-ring pointer-events-none absolute inset-0 rounded-full"
              />
            ) : null}
          </span>

          {navItems.map((item, idx) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  if (navRefs.current) {
                    navRefs.current[item.id] = el;
                  }
                }}
                type="button"
                onClick={(event) => {
                  clearNavHover();
                  onSelectSection(item.id, event.currentTarget);
                }}
                onMouseEnter={(event) => handleNavHover(item.id, event.currentTarget)}
                onFocus={(event) => handleNavHover(item.id, event.currentTarget)}
                onBlur={clearNavHover}
                onKeyDown={(event) => handleNavKeyDown(event, idx)}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'hit-44 relative z-10 inline-flex min-h-[38px] items-center justify-center rounded-full px-2 text-[11.5px] font-medium tracking-[-0.005em] whitespace-nowrap transition-colors duration-150 min-[400px]:px-3 min-[400px]:text-[12px] sm:min-h-[38px] sm:px-4 sm:text-[13px]',
                  isActive
                    ? indicator.ready
                      ? 'text-on-accent'
                      : 'bg-accent-fill text-on-accent'
                    : 'text-ink/90 hover:text-accent-text'
                )}
              >
                {item.label[language]}
              </button>
            );
          })}
        </div>

        <span
          aria-hidden="true"
          className="mx-1 h-4 w-px shrink-0 bg-hairline/45 sm:mx-1"
        />

        <div className="flex items-center gap-0.5 sm:gap-1">
          <div ref={langMenuWrapRef} className="relative">
            <button
              ref={langTriggerRef}
              type="button"
              onClick={(event) => {
                if (langMenuOpen) {
                  closeLangMenu(false);
                } else {
                  // Keyboard Enter/Space fires onClick with event.detail === 0 -> focus first menu item
                  openLangMenuAt(event.detail === 0 ? 0 : null);
                }
              }}
              onKeyDown={handleLangTriggerKeyDown}
              aria-haspopup="menu"
              aria-expanded={langMenuOpen}
              aria-controls={langMenuOpen ? 'language-menu' : undefined}
              aria-label={PORTFOLIO_DATA.controls.languageToggleAria[language]}
              className={cn(
                'hit-44 nav-control-btn inline-flex min-h-[36px] min-w-[34px] items-center justify-center gap-1 rounded-full px-2 font-mono text-[11px] font-medium tracking-[0.02em] transition-colors duration-150 active:scale-[0.95] sm:min-h-[38px] sm:min-w-[44px] sm:px-2.5 sm:text-[12px]',
                langMenuOpen ? 'nav-control-btn-active text-accent-text' : 'text-ink'
              )}
            >
              <span>{language.toUpperCase()}</span>
              <span
                aria-hidden="true"
                className={cn(
                  'hidden shrink-0 transition-transform duration-150 min-[400px]:inline-flex',
                  langMenuOpen && 'rotate-180'
                )}
              >
                {CHEVRON_DOWN_SMALL_SVG}
              </span>
            </button>

            {langMenuOpen ? (
              <div
                id="language-menu"
                role="menu"
                aria-label={PORTFOLIO_DATA.controls.languageMenuAria[language]}
                className="folio-lang-popover lang-popover-enter absolute top-[calc(100%+12px)] right-0 z-50 flex min-w-[168px] flex-col gap-0.5 rounded-[16px] border p-1.5"
              >
                {languageOptions.map((option, idx) => {
                  const isSelected = option.code === language;
                  return (
                    <button
                      key={option.code}
                      ref={(el) => {
                        langItemRefs.current[idx] = el;
                      }}
                      type="button"
                      role="menuitemradio"
                      aria-checked={isSelected}
                      lang={option.code}
                      onClick={() => {
                        onSelectLanguage(option.code);
                        closeLangMenu(true);
                      }}
                      onKeyDown={(event) => handleLangItemKeyDown(event, idx)}
                      className={cn(
                        'hit-44 inline-flex min-h-[40px] w-full items-center justify-between gap-3 rounded-[10px] px-3 py-2 text-left text-xs transition-colors duration-150 sm:text-[13px]',
                        isSelected
                          ? 'nav-pill-active-item font-semibold text-on-accent'
                          : 'text-ink hover:bg-[var(--nav-hover-pill)] hover:text-accent-text'
                      )}
                    >
                      <span className="flex items-center gap-2.5">
                        <span
                          className={cn(
                            'font-mono text-[11px] tracking-[0.02em]',
                            isSelected ? 'text-on-accent' : 'text-muted'
                          )}
                        >
                          {option.short}
                        </span>
                        <span>{option.nativeLabel}</span>
                      </span>
                      {isSelected ? CHECK_SMALL_ICON : null}
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={PORTFOLIO_DATA.controls.themeToggleAria[language]}
            aria-pressed={theme === 'dark'}
            className="hit-44 nav-control-btn theme-toggle-btn inline-flex size-9 shrink-0 items-center justify-center rounded-full text-ink transition-[background-color,color,transform] duration-150 active:scale-[0.96] sm:size-[38px]"
          >
            <span className="theme-icon-stack relative inline-flex size-4 items-center justify-center">
              <span
                aria-hidden="true"
                data-active={theme === 'light' ? 'true' : 'false'}
                className="theme-icon-glyph theme-icon-moon absolute inset-0 inline-flex items-center justify-center"
              >
                {MOON_ICON}
              </span>
              <span
                aria-hidden="true"
                data-active={theme === 'dark' ? 'true' : 'false'}
                className="theme-icon-glyph theme-icon-sun absolute inset-0 inline-flex items-center justify-center"
              >
                {SUN_ICON}
              </span>
            </span>
          </button>
        </div>
      </nav>
    </header>
  );
});
