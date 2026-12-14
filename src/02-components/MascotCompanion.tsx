import {
  memo,
  startTransition,
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent as ReactFocusEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  PORTFOLIO_DATA,
  type Language,
  type MascotGesture,
  type NavSection,
  type ProjectItem,
  type ThemeMode,
} from '../01-data/portfolio';
import { cn } from '../04-core/cn';
import { prefersReducedMotion } from '../04-core/storage';

interface MascotCompanionProps {
  activeSection: NavSection;
  theme: ThemeMode;
  language: Language;
  isModalOpen: boolean;
  activeProject: ProjectItem;
  totalProjects?: number;
  onHomeWave: () => void;
  onSpotlightSkill: (skillName: string | null) => void;
  onNextProject: () => void;
  onSpotlightSocial: (socialId: string | null) => void;
  onQuickCopyDiscord: () => void;
  onOpenEasterEgg: () => void;
}

type MascotMood = 'idle' | 'talking' | 'angry' | 'sleeping';
type MascotAction = 'none' | 'hop' | 'nod';
type MessageSource =
  | { kind: 'section'; section: NavSection; index: number }
  | { kind: 'skill'; skillName: string }
  | { kind: 'project' }
  | { kind: 'social'; socialId: string }
  | { kind: 'angry'; index: number }
  | { kind: 'wakeup'; index: number }
  | { kind: 'cooldown'; index: number };

interface DragSession {
  pointerId: number;
  startClientX: number;
  startClientY: number;
  startOffsetX: number;
  startOffsetY: number;
  lastClientX: number;
  active: boolean;
}

const GUIDE_COOLDOWN_MS = 4500;
const ANGRY_COOLDOWN_MS = 6000;
const SLEEP_AFTER_MS = 18000;
const SPAM_WINDOW_MS = 3500;
const SPAM_CLICK_LIMIT = 4;
const BUBBLE_HIDE_MS = 6000;
const HOLD_DRAG_DELAY_MS = 160;
const DRAG_MOVE_THRESHOLD_PX = 8;
const VIEWPORT_EDGE_PAD = 12;
const VIEWPORT_TOP_SAFE_PAD = 74;

const WAVE_MS = 1600;
const WAVE_FRAME_MS = 200;
const POINT_MS = 1800;
const CHEER_MS = 1400;
const BLINK_MS = 130;
const BLINK_MIN_DELAY_MS = 2800;
const BLINK_MAX_DELAY_MS = 5200;
const AMBIENT_WAVE_MIN_MS = 11000;
const AMBIENT_WAVE_MAX_MS = 17000;
const GREETING_DELAY_MS = 1400;

function randomBetween(min: number, max: number): number {
  return Math.round(min + Math.random() * (max - min));
}

function gestureDuration(g: MascotGesture): number {
  if (g === 'wave') return WAVE_MS;
  if (g === 'point') return POINT_MS;
  if (g === 'cheer') return CHEER_MS;
  return 0;
}

const SOCIAL_IDS = PORTFOLIO_DATA.socialsSection.items.map((item) => item.id);
const DESKTOP_MEDIA_QUERY = '(min-width: 1024px)';
const LOADED_SPRITE_CACHE = new Map<string, HTMLImageElement>();

function scheduleIdleTask(task: () => void, timeoutMs = 1200): () => void {
  if (typeof window === 'undefined') return () => {};
  const win = window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    cancelIdleCallback?: (id: number) => void;
  };
  if (typeof win.requestIdleCallback === 'function') {
    const id = win.requestIdleCallback(task, { timeout: timeoutMs });
    return () => win.cancelIdleCallback?.(id);
  }
  const id = window.setTimeout(task, 180);
  return () => window.clearTimeout(id);
}

const CLOSE_SMALL_ICON = (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </svg>
);

const NEXT_ARROW_SMALL_ICON = (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="shrink-0"
  >
    <path d="M5 12h14" />
    <path d="m13 5 7 7-7 7" />
  </svg>
);

const ANGER_MARK_ICON = (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M5 10c2.2 0 4-1.8 4-4" />
    <path d="M19 10c-2.2 0-4-1.8-4-4" />
    <path d="M5 14c2.2 0 4 1.8 4 4" />
    <path d="M19 14c-2.2 0-4 1.8-4 4" />
  </svg>
);

function MascotCompanionDesktop({
  activeSection,
  theme,
  language,
  isModalOpen,
  activeProject,
  totalProjects = 1,
  onHomeWave,
  onSpotlightSkill,
  onNextProject,
  onSpotlightSocial,
  onQuickCopyDiscord,
  onOpenEasterEgg,
}: MascotCompanionProps) {
  const mascot = PORTFOLIO_DATA.mascot;

  const [mood, setMood] = useState<MascotMood>('idle');
  const [actionAnim, setActionAnim] = useState<MascotAction>('none');
  const [actionKey, setActionKey] = useState(0);
  const [gesture, setGesture] = useState<MascotGesture>('none');
  const [waveFrame, setWaveFrame] = useState<0 | 1>(0);
  const [isBlinking, setIsBlinking] = useState(false);

  const [bubbleOpen, setBubbleOpen] = useState(false);
  const [messageSource, setMessageSource] = useState<MessageSource | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [cdTotalMs, setCdTotalMs] = useState(0);
  const [cdRemainingMs, setCdRemainingMs] = useState(0);
  const [discordQuickCopied, setDiscordQuickCopied] = useState(false);

  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [liveAnnouncement, setLiveAnnouncement] = useState('');
  const [viewportSize, setViewportSize] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1440,
    height: typeof window !== 'undefined' ? window.innerHeight : 900,
  }));

  const announcementTickRef = useRef(0);

  const asideRef = useRef<HTMLElement | null>(null);
  const spriteWrapRef = useRef<HTMLSpanElement | null>(null);
  const moodRef = useRef<MascotMood>('idle');
  const gestureRef = useRef<MascotGesture>('none');
  const isModalOpenRef = useRef(isModalOpen);
  const dragOffsetRef = useRef({ x: 0, y: 0 });
  const figureBtnRef = useRef<HTMLButtonElement | null>(null);
  const dragSessionRef = useRef<DragSession | null>(null);
  const suppressNextClickRef = useRef(false);

  const cooldownUntilRef = useRef<number>(0);
  const clickTimestampsRef = useRef<number[]>([]);
  const sectionLineIdxRef = useRef<Record<NavSection, number>>({
    home: 0,
    about: 0,
    projects: 0,
    socials: 0,
  });
  const skillIdxRef = useRef(0);
  const socialIdxRef = useRef(0);
  const specialIdxRef = useRef({ angry: 0, wakeup: 0, cooldown: 0 });

  const sleepTimerRef = useRef<number | null>(null);
  const bubbleTimerRef = useRef<number | null>(null);
  const actionTimerRef = useRef<number | null>(null);
  const discordCopiedTimerRef = useRef<number | null>(null);
  const cdTimerRef = useRef<number | null>(null);
  const cdIntervalRef = useRef<number | null>(null);
  const holdTimerRef = useRef<number | null>(null);
  const tiltDecayTimerRef = useRef<number | null>(null);
  const suppressClickTimerRef = useRef<number | null>(null);

  const gestureTimerRef = useRef<number | null>(null);
  const waveIntervalRef = useRef<number | null>(null);
  const blinkTimerRef = useRef<number | null>(null);
  const blinkEndTimerRef = useRef<number | null>(null);
  const ambientTimerRef = useRef<number | null>(null);
  const greetingTimerRef = useRef<number | null>(null);

  useEffect(() => {
    moodRef.current = mood;
  }, [mood]);

  useEffect(() => {
    gestureRef.current = gesture;
  }, [gesture]);

  useEffect(() => {
    isModalOpenRef.current = isModalOpen;
  }, [isModalOpen]);

  // Preload only the active theme's 7 sprites on idle and retain Image refs to prevent GC re-fetches
  useEffect(() => {
    const cancelPreload = scheduleIdleTask(() => {
      const pack = mascot.sprites[theme];
      const urls = [
        pack.idle,
        pack.angry,
        pack.sleep,
        pack.wave1,
        pack.wave2,
        pack.point,
        pack.cheer,
      ];
      for (let i = 0; i < urls.length; i += 1) {
        const url = urls[i];
        if (!url || LOADED_SPRITE_CACHE.has(url)) continue;
        const img = new Image();
        img.decoding = 'async';
        img.onerror = () => {
          LOADED_SPRITE_CACHE.delete(url);
        };
        img.src = url;
        LOADED_SPRITE_CACHE.set(url, img);
      }
    }, 1000);

    return () => {
      cancelPreload();
    };
  }, [mascot.sprites, theme]);

  const clearSleepTimer = useCallback(() => {
    if (sleepTimerRef.current !== null) {
      window.clearTimeout(sleepTimerRef.current);
      sleepTimerRef.current = null;
    }
  }, []);

  const clearBubbleTimer = useCallback(() => {
    if (bubbleTimerRef.current !== null) {
      window.clearTimeout(bubbleTimerRef.current);
      bubbleTimerRef.current = null;
    }
  }, []);

  const clearActionTimer = useCallback(() => {
    if (actionTimerRef.current !== null) {
      window.clearTimeout(actionTimerRef.current);
      actionTimerRef.current = null;
    }
  }, []);

  const clearCooldownTimers = useCallback(() => {
    if (cdTimerRef.current !== null) {
      window.clearTimeout(cdTimerRef.current);
      cdTimerRef.current = null;
    }
    if (cdIntervalRef.current !== null) {
      window.clearInterval(cdIntervalRef.current);
      cdIntervalRef.current = null;
    }
  }, []);

  const clearHoldTimer = useCallback(() => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  }, []);

  const clearTiltDecayTimer = useCallback(() => {
    if (tiltDecayTimerRef.current !== null) {
      window.clearTimeout(tiltDecayTimerRef.current);
      tiltDecayTimerRef.current = null;
    }
  }, []);

  const clearGestureTimers = useCallback(() => {
    if (gestureTimerRef.current !== null) {
      window.clearTimeout(gestureTimerRef.current);
      gestureTimerRef.current = null;
    }
    if (waveIntervalRef.current !== null) {
      window.clearInterval(waveIntervalRef.current);
      waveIntervalRef.current = null;
    }
  }, []);

  const clearBlinkTimers = useCallback(() => {
    if (blinkTimerRef.current !== null) {
      window.clearTimeout(blinkTimerRef.current);
      blinkTimerRef.current = null;
    }
    if (blinkEndTimerRef.current !== null) {
      window.clearTimeout(blinkEndTimerRef.current);
      blinkEndTimerRef.current = null;
    }
  }, []);

  const clearAmbientTimer = useCallback(() => {
    if (ambientTimerRef.current !== null) {
      window.clearTimeout(ambientTimerRef.current);
      ambientTimerRef.current = null;
    }
  }, []);

  const stopGesture = useCallback(() => {
    clearGestureTimers();
    gestureRef.current = 'none';
    setGesture('none');
    setWaveFrame(0);
  }, [clearGestureTimers]);

  const playGesture = useCallback(
    (nextGesture: MascotGesture, customDurationMs?: number) => {
      clearGestureTimers();
      if (nextGesture === 'none') {
        gestureRef.current = 'none';
        setGesture('none');
        setWaveFrame(0);
        return;
      }

      const durationMs = customDurationMs ?? gestureDuration(nextGesture);
      setIsBlinking(false);
      gestureRef.current = nextGesture;
      setGesture(nextGesture);
      setWaveFrame(0);

      if (nextGesture === 'wave' && !prefersReducedMotion()) {
        waveIntervalRef.current = window.setInterval(() => {
          setWaveFrame((prev) => (prev === 0 ? 1 : 0));
        }, WAVE_FRAME_MS);
      }

      gestureTimerRef.current = window.setTimeout(() => {
        gestureTimerRef.current = null;
        if (waveIntervalRef.current !== null) {
          window.clearInterval(waveIntervalRef.current);
          waveIntervalRef.current = null;
        }
        gestureRef.current = 'none';
        setGesture('none');
        setWaveFrame(0);
      }, durationMs);
    },
    [clearGestureTimers]
  );

  const clearSectionSpotlights = useCallback(() => {
    onSpotlightSkill(null);
    onSpotlightSocial(null);
  }, [onSpotlightSkill, onSpotlightSocial]);

  const clampOffset = useCallback((nextX: number, nextY: number) => {
    const btn = figureBtnRef.current;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    if (!btn) {
      return { x: nextX, y: nextY };
    }

    const rect = btn.getBoundingClientRect();
    const baseLeft = rect.left - dragOffsetRef.current.x;
    const baseTop = rect.top - dragOffsetRef.current.y;

    const minLeft = VIEWPORT_EDGE_PAD;
    const maxLeft = Math.max(minLeft, vw - VIEWPORT_EDGE_PAD - rect.width);
    const minTop = VIEWPORT_TOP_SAFE_PAD;
    const maxTop = Math.max(minTop, vh - VIEWPORT_EDGE_PAD - rect.height);

    const clampedX = Math.round(
      Math.max(minLeft - baseLeft, Math.min(maxLeft - baseLeft, nextX))
    );
    const clampedY = Math.round(
      Math.max(minTop - baseTop, Math.min(maxTop - baseTop, nextY))
    );
    return { x: clampedX, y: clampedY };
  }, []);

  // Re-clamp dragged mascot position cleanly when viewport resizes (non-urgent transition)
  useEffect(() => {
    const handleResize = () => {
      startTransition(() => {
        setViewportSize({ width: window.innerWidth, height: window.innerHeight });
      });
      const current = dragOffsetRef.current;
      const clamped = clampOffset(current.x, current.y);
      if (clamped.x !== current.x || clamped.y !== current.y) {
        dragOffsetRef.current = clamped;
        if (asideRef.current) {
          asideRef.current.style.transform = `translate3d(${clamped.x}px, ${clamped.y}px, 0)`;
        }
        setDragOffset(clamped);
      }
    };

    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, [clampOffset]);

  const triggerActionAnim = useCallback(
    (nextAction: MascotAction, durationMs: number) => {
      clearActionTimer();
      setActionAnim(nextAction);
      setActionKey((k) => k + 1);
      actionTimerRef.current = window.setTimeout(() => {
        actionTimerRef.current = null;
        setActionAnim('none');
      }, durationMs);
    },
    [clearActionTimer]
  );

  const scheduleSleep = useCallback(() => {
    clearSleepTimer();
    sleepTimerRef.current = window.setTimeout(() => {
      sleepTimerRef.current = null;
      if (moodRef.current === 'angry' || dragSessionRef.current?.active) return;
      clearBubbleTimer();
      clearSectionSpotlights();
      stopGesture();
      setIsBlinking(false);
      setBubbleOpen(false);
      setMood('sleeping');
    }, SLEEP_AFTER_MS);
  }, [clearBubbleTimer, clearSectionSpotlights, clearSleepTimer, stopGesture]);

  // Clear section-specific bubble and spotlights cleanly when user navigates to another section
  useEffect(() => {
    clearBubbleTimer();
    clearSectionSpotlights();
    setBubbleOpen(false);
    setDiscordQuickCopied(false);
  }, [activeSection, clearBubbleTimer, clearSectionSpotlights]);

  // Initial friendly greeting wave once on mount + full timer cleanup on unmount
  useEffect(() => {
    scheduleSleep();

    greetingTimerRef.current = window.setTimeout(() => {
      greetingTimerRef.current = null;
      if (
        moodRef.current === 'idle' &&
        gestureRef.current === 'none' &&
        !dragSessionRef.current?.active &&
        !isModalOpenRef.current
      ) {
        playGesture(mascot.gestures.greeting, WAVE_MS);
      }
    }, GREETING_DELAY_MS);

    return () => {
      clearSleepTimer();
      clearBubbleTimer();
      clearActionTimer();
      clearCooldownTimers();
      clearHoldTimer();
      clearTiltDecayTimer();
      clearGestureTimers();
      clearBlinkTimers();
      clearAmbientTimer();
      clearSectionSpotlights();
      if (greetingTimerRef.current !== null) {
        window.clearTimeout(greetingTimerRef.current);
      }
      if (discordCopiedTimerRef.current !== null) {
        window.clearTimeout(discordCopiedTimerRef.current);
      }
      if (suppressClickTimerRef.current !== null) {
        window.clearTimeout(suppressClickTimerRef.current);
      }
    };
  }, [
    clearActionTimer,
    clearAmbientTimer,
    clearBlinkTimers,
    clearBubbleTimer,
    clearCooldownTimers,
    clearGestureTimers,
    clearHoldTimer,
    clearSectionSpotlights,
    clearSleepTimer,
    clearTiltDecayTimer,
    mascot.gestures.greeting,
    playGesture,
    scheduleSleep,
  ]);

  // Periodic natural blink loop while idle/talking and not mid-gesture
  useEffect(() => {
    clearBlinkTimers();
    if ((mood !== 'idle' && mood !== 'talking') || isDragging || isModalOpen) {
      setIsBlinking(false);
      return;
    }

    let cancelled = false;
    const scheduleNextBlink = () => {
      if (cancelled) return;
      blinkTimerRef.current = window.setTimeout(() => {
        blinkTimerRef.current = null;
        if (cancelled) return;
        const canBlink =
          (moodRef.current === 'idle' || moodRef.current === 'talking') &&
          gestureRef.current === 'none' &&
          !dragSessionRef.current?.active &&
          !isModalOpenRef.current;

        if (canBlink) {
          setIsBlinking(true);
          blinkEndTimerRef.current = window.setTimeout(() => {
            blinkEndTimerRef.current = null;
            setIsBlinking(false);
            scheduleNextBlink();
          }, BLINK_MS);
        } else {
          scheduleNextBlink();
        }
      }, randomBetween(BLINK_MIN_DELAY_MS, BLINK_MAX_DELAY_MS));
    };

    scheduleNextBlink();
    return () => {
      cancelled = true;
      clearBlinkTimers();
    };
  }, [clearBlinkTimers, isDragging, isModalOpen, mood]);

  // Occasional ambient wave while resting idle (does NOT reset the 18s sleep timer)
  useEffect(() => {
    clearAmbientTimer();
    if (mood !== 'idle' || bubbleOpen || isDragging || isModalOpen) {
      return;
    }

    let cancelled = false;
    const scheduleNextAmbientWave = () => {
      if (cancelled) return;
      ambientTimerRef.current = window.setTimeout(() => {
        ambientTimerRef.current = null;
        if (cancelled) return;
        if (
          document.visibilityState === 'visible' &&
          moodRef.current === 'idle' &&
          gestureRef.current === 'none' &&
          !dragSessionRef.current?.active &&
          !isModalOpenRef.current
        ) {
          playGesture('wave', WAVE_MS);
        }
        scheduleNextAmbientWave();
      }, randomBetween(AMBIENT_WAVE_MIN_MS, AMBIENT_WAVE_MAX_MS));
    };

    scheduleNextAmbientWave();
    return () => {
      cancelled = true;
      clearAmbientTimer();
    };
  }, [bubbleOpen, clearAmbientTimer, isDragging, isModalOpen, mood, playGesture]);

  const scheduleBubbleAutoHide = useCallback(
    (delayMs: number) => {
      clearBubbleTimer();
      bubbleTimerRef.current = window.setTimeout(() => {
        bubbleTimerRef.current = null;
        setBubbleOpen(false);
        clearSectionSpotlights();
      }, delayMs);
    },
    [clearBubbleTimer, clearSectionSpotlights]
  );

  const startCooldown = useCallback(
    (durationMs: number, nextMoodAfter: MascotMood) => {
      clearCooldownTimers();
      const until = performance.now() + durationMs;
      cooldownUntilRef.current = until;
      setCdTotalMs(durationMs);
      setCdRemainingMs(durationMs);

      cdIntervalRef.current = window.setInterval(() => {
        const left = Math.max(0, Math.round(cooldownUntilRef.current - performance.now()));
        setCdRemainingMs(left);
        if (left <= 0 && cdIntervalRef.current !== null) {
          window.clearInterval(cdIntervalRef.current);
          cdIntervalRef.current = null;
        }
      }, 100);

      cdTimerRef.current = window.setTimeout(() => {
        cdTimerRef.current = null;
        if (cdIntervalRef.current !== null) {
          window.clearInterval(cdIntervalRef.current);
          cdIntervalRef.current = null;
        }
        cooldownUntilRef.current = 0;
        setCdRemainingMs(0);
        setCdTotalMs(0);
        setMood(nextMoodAfter);
        if (nextMoodAfter === 'idle') {
          scheduleSleep();
        }
      }, durationMs);
    },
    [clearCooldownTimers, scheduleSleep]
  );

  const activateDrag = useCallback(() => {
    const session = dragSessionRef.current;
    if (!session || session.active) return;

    session.active = true;
    clearHoldTimer();
    clearSleepTimer();
    clearBubbleTimer();
    clearSectionSpotlights();
    stopGesture();
    setIsBlinking(false);
    setBubbleOpen(false);
    setIsDragging(true);

    if (moodRef.current === 'sleeping') {
      setMood('idle');
    }
  }, [clearBubbleTimer, clearHoldTimer, clearSectionSpotlights, clearSleepTimer, stopGesture]);

  const handlePointerDown = useCallback(
    (event: ReactPointerEvent<HTMLButtonElement>) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;

      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // Synthetic pointer events may not support capture
      }

      clearHoldTimer();
      dragSessionRef.current = {
        pointerId: event.pointerId,
        startClientX: event.clientX,
        startClientY: event.clientY,
        startOffsetX: dragOffsetRef.current.x,
        startOffsetY: dragOffsetRef.current.y,
        lastClientX: event.clientX,
        active: false,
      };

      holdTimerRef.current = window.setTimeout(() => {
        holdTimerRef.current = null;
        activateDrag();
      }, HOLD_DRAG_DELAY_MS);
    },
    [activateDrag, clearHoldTimer]
  );

  const handlePointerMove = useCallback(
    (event: ReactPointerEvent<HTMLButtonElement>) => {
      const session = dragSessionRef.current;
      if (!session || session.pointerId !== event.pointerId) return;

      const dx = event.clientX - session.startClientX;
      const dy = event.clientY - session.startClientY;

      if (!session.active) {
        if (Math.hypot(dx, dy) < DRAG_MOVE_THRESHOLD_PX) return;
        activateDrag();
      }

      const stepDx = event.clientX - session.lastClientX;
      session.lastClientX = event.clientX;

      // Update transient drag transform directly on DOM refs to avoid 60-120fps React re-renders (rerender-use-ref-transient-values)
      const clamped = clampOffset(session.startOffsetX + dx, session.startOffsetY + dy);
      dragOffsetRef.current = clamped;
      if (asideRef.current) {
        asideRef.current.style.transform = `translate3d(${clamped.x}px, ${clamped.y}px, 0)`;
      }

      const tilt = Math.max(-12, Math.min(12, Math.round(stepDx * 0.75)));
      if (spriteWrapRef.current) {
        spriteWrapRef.current.style.transform = tilt !== 0 ? `rotate(${tilt}deg)` : '';
      }
      clearTiltDecayTimer();
      tiltDecayTimerRef.current = window.setTimeout(() => {
        tiltDecayTimerRef.current = null;
        if (spriteWrapRef.current) {
          spriteWrapRef.current.style.transform = '';
        }
      }, 120);
    },
    [activateDrag, clampOffset, clearTiltDecayTimer]
  );

  const finishPointerDrag = useCallback(
    (event: ReactPointerEvent<HTMLButtonElement>) => {
      const session = dragSessionRef.current;
      if (!session || session.pointerId !== event.pointerId) return;

      clearHoldTimer();
      clearTiltDecayTimer();

      if (session.active) {
        suppressNextClickRef.current = true;
        if (suppressClickTimerRef.current !== null) {
          window.clearTimeout(suppressClickTimerRef.current);
        }
        suppressClickTimerRef.current = window.setTimeout(() => {
          suppressClickTimerRef.current = null;
          suppressNextClickRef.current = false;
        }, 120);

        if (spriteWrapRef.current) {
          spriteWrapRef.current.style.transform = '';
        }
        setDragOffset(dragOffsetRef.current);
        setIsDragging(false);
        if (moodRef.current !== 'angry') {
          scheduleSleep();
        }
      }

      try {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId);
        }
      } catch {
        // Ignore capture release errors
      }

      dragSessionRef.current = null;
    },
    [clearHoldTimer, clearTiltDecayTimer, scheduleSleep]
  );

  const announcePolite = useCallback((message: string) => {
    announcementTickRef.current += 1;
    // Alternate trailing zero-width space so consecutive identical keyboard moves announce reliably
    const suffix = announcementTickRef.current % 2 === 0 ? '\u200B' : '';
    setLiveAnnouncement(`${message}${suffix}`);
  }, []);

  const handleMascotKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLButtonElement>) => {
      const step = event.shiftKey ? 72 : 24;
      let dx = 0;
      let dy = 0;
      let dirKey: 'left' | 'right' | 'up' | 'down' | null = null;

      if (event.key === 'ArrowLeft') {
        dx = -step;
        dirKey = 'left';
      } else if (event.key === 'ArrowRight') {
        dx = step;
        dirKey = 'right';
      } else if (event.key === 'ArrowUp') {
        dy = -step;
        dirKey = 'up';
      } else if (event.key === 'ArrowDown') {
        dy = step;
        dirKey = 'down';
      } else return;

      event.preventDefault();
      event.stopPropagation();
      event.nativeEvent.stopPropagation();

      stopGesture();
      const prev = dragOffsetRef.current;
      const clamped = clampOffset(prev.x + dx, prev.y + dy);
      const hitEdge = clamped.x === prev.x && clamped.y === prev.y;
      dragOffsetRef.current = clamped;
      setDragOffset(clamped);

      if (hitEdge) {
        announcePolite(mascot.moveAnnouncements.edge[language]);
      } else if (dirKey) {
        announcePolite(mascot.moveAnnouncements[dirKey][language]);
      }

      if (moodRef.current === 'sleeping') {
        setMood('idle');
      }
      if (moodRef.current !== 'angry') {
        scheduleSleep();
      }
    },
    [announcePolite, clampOffset, language, mascot.moveAnnouncements, scheduleSleep, stopGesture]
  );

  const handleMascotClick = useCallback(() => {
    // Releasing a hold-to-drag gesture never triggers a click interaction
    if (suppressNextClickRef.current) {
      suppressNextClickRef.current = false;
      if (suppressClickTimerRef.current !== null) {
        window.clearTimeout(suppressClickTimerRef.current);
        suppressClickTimerRef.current = null;
      }
      return;
    }

    const now = performance.now();

    // Wake up cleanly from sleep with a playful hop, wave gesture, and normal cooldown
    if (moodRef.current === 'sleeping') {
      clickTimestampsRef.current = [now];
      const idx = specialIdxRef.current.wakeup % mascot.wakeUpLines[language].length;
      specialIdxRef.current.wakeup += 1;

      setMood('talking');
      triggerActionAnim('hop', 520);
      playGesture(mascot.gestures.wakeup);
      setMessageSource({ kind: 'wakeup', index: idx });
      setBubbleOpen(true);
      scheduleBubbleAutoHide(BUBBLE_HIDE_MS);
      startCooldown(GUIDE_COOLDOWN_MS, 'idle');
      return;
    }

    // While already angry, re-shake lightly without resetting the calm-down countdown
    if (moodRef.current === 'angry') {
      setShakeKey((k) => k + 1);
      setBubbleOpen(true);
      return;
    }

    // Track clicks inside the spam window
    const recentClicks = clickTimestampsRef.current.filter(
      (ts) => now - ts <= SPAM_WINDOW_MS
    );
    recentClicks.push(now);
    clickTimestampsRef.current = recentClicks;

    // Trigger Angry state on rapid spam clicks (>= 4 clicks within 3.5s)
    if (recentClicks.length >= SPAM_CLICK_LIMIT) {
      clearSleepTimer();
      clearSectionSpotlights();
      clearActionTimer();
      stopGesture();
      setIsBlinking(false);
      setActionAnim('none');
      clickTimestampsRef.current = [];
      const idx = specialIdxRef.current.angry % mascot.angryLines[language].length;
      specialIdxRef.current.angry += 1;

      setMood('angry');
      setShakeKey((k) => k + 1);
      setMessageSource({ kind: 'angry', index: idx });
      setBubbleOpen(true);
      scheduleBubbleAutoHide(ANGRY_COOLDOWN_MS);
      startCooldown(ANGRY_COOLDOWN_MS, 'idle');
      return;
    }

    // Clicked once while guide cooldown is still active
    if (now < cooldownUntilRef.current) {
      const idx = specialIdxRef.current.cooldown % mascot.cooldownLines[language].length;
      specialIdxRef.current.cooldown += 1;
      setMessageSource({ kind: 'cooldown', index: idx });
      setBubbleOpen(true);
      scheduleBubbleAutoHide(Math.max(2400, cooldownUntilRef.current - now + 400));
      return;
    }

    // Distinct per-section interaction + speech-matched gesture + 4.5s cooldown
    clearSleepTimer();
    setMood('talking');

    if (activeSection === 'home') {
      clearSectionSpotlights();
      triggerActionAnim('hop', 540);
      onHomeWave();

      const lines = mascot.sectionLines.home[language];
      const currentIdx = sectionLineIdxRef.current.home % lines.length;
      sectionLineIdxRef.current.home = (currentIdx + 1) % lines.length;

      const homeGestures = mascot.gestures.sectionLines.home;
      playGesture(homeGestures[currentIdx % homeGestures.length] ?? 'point');
      setMessageSource({ kind: 'section', section: 'home', index: currentIdx });
    } else if (activeSection === 'about') {
      onSpotlightSocial(null);
      triggerActionAnim('nod', 420);
      playGesture(mascot.gestures.skill);

      const skills = PORTFOLIO_DATA.about.skills;
      const picked = skills[skillIdxRef.current % skills.length];
      skillIdxRef.current = (skillIdxRef.current + 1) % skills.length;
      onSpotlightSkill(picked.name);
      setMessageSource({ kind: 'skill', skillName: picked.name });
    } else if (activeSection === 'projects') {
      clearSectionSpotlights();
      triggerActionAnim('nod', 420);
      playGesture(
        activeProject.status === 'published'
          ? mascot.gestures.projectPublished
          : mascot.gestures.projectComingSoon
      );
      setMessageSource({ kind: 'project' });
    } else {
      onSpotlightSkill(null);
      triggerActionAnim('nod', 420);
      playGesture(mascot.gestures.social);

      const pickedId = SOCIAL_IDS[socialIdxRef.current % SOCIAL_IDS.length];
      socialIdxRef.current = (socialIdxRef.current + 1) % SOCIAL_IDS.length;
      onSpotlightSocial(pickedId);
      setMessageSource({ kind: 'social', socialId: pickedId });
    }

    setBubbleOpen(true);
    scheduleBubbleAutoHide(BUBBLE_HIDE_MS);
    startCooldown(GUIDE_COOLDOWN_MS, 'idle');
  }, [
    activeProject.status,
    activeSection,
    clearActionTimer,
    clearSectionSpotlights,
    clearSleepTimer,
    language,
    mascot.angryLines,
    mascot.cooldownLines,
    mascot.gestures.projectComingSoon,
    mascot.gestures.projectPublished,
    mascot.gestures.sectionLines.home,
    mascot.gestures.skill,
    mascot.gestures.social,
    mascot.gestures.wakeup,
    mascot.sectionLines.home,
    mascot.wakeUpLines,
    onHomeWave,
    onSpotlightSkill,
    onSpotlightSocial,
    playGesture,
    scheduleBubbleAutoHide,
    startCooldown,
    stopGesture,
    triggerActionAnim,
  ]);

  const handleQuickCopyClick = useCallback(() => {
    onQuickCopyDiscord();
    setDiscordQuickCopied(true);
    playGesture(mascot.gestures.discordCopied);
    scheduleBubbleAutoHide(BUBBLE_HIDE_MS);
    if (discordCopiedTimerRef.current !== null) {
      window.clearTimeout(discordCopiedTimerRef.current);
    }
    discordCopiedTimerRef.current = window.setTimeout(() => {
      discordCopiedTimerRef.current = null;
      setDiscordQuickCopied(false);
    }, 2200);
  }, [mascot.gestures.discordCopied, onQuickCopyDiscord, playGesture, scheduleBubbleAutoHide]);

  // Resolve current localized message text cleanly (adapts live to language & active slide)
  const resolvedMessage = (() => {
    if (!messageSource) return '';
    if (messageSource.kind === 'section') {
      const list = mascot.sectionLines[messageSource.section][language];
      return list[messageSource.index % list.length] ?? list[0];
    }
    if (messageSource.kind === 'skill') {
      const note = mascot.skillNotes[messageSource.skillName];
      return note ? note[language] : mascot.sectionLines.about[language][0];
    }
    if (messageSource.kind === 'project') {
      const template =
        activeProject.status === 'published'
          ? mascot.projectNotes.published[language]
          : mascot.projectNotes.comingSoon[language];
      return template
        .replace('{title}', activeProject.title[language])
        .replace('{index}', activeProject.index);
    }
    if (messageSource.kind === 'social') {
      const note = mascot.socialNotes[messageSource.socialId];
      return note ? note[language] : mascot.sectionLines.socials[language][0];
    }
    if (messageSource.kind === 'angry') {
      const list = mascot.angryLines[language];
      return list[messageSource.index % list.length] ?? list[0];
    }
    if (messageSource.kind === 'wakeup') {
      const list = mascot.wakeUpLines[language];
      return list[messageSource.index % list.length] ?? list[0];
    }
    const list = mascot.cooldownLines[language];
    return list[messageSource.index % list.length] ?? list[0];
  })();

  const themeSprites = mascot.sprites[theme];
  const candidateSprite =
    mood === 'angry'
      ? themeSprites.angry
      : mood === 'sleeping'
        ? themeSprites.sleep
        : gesture === 'wave'
          ? waveFrame === 1
            ? themeSprites.wave2
            : themeSprites.wave1
          : gesture === 'point'
            ? themeSprites.point
            : gesture === 'cheer'
              ? themeSprites.cheer
              : isBlinking
                ? themeSprites.sleep
                : themeSprites.idle;
  const activeSprite = candidateSprite || themeSprites.idle || '';

  const isCoolingDown = cdRemainingMs > 0 && cdTotalMs > 0;
  const cdRatio = isCoolingDown ? Math.max(0, Math.min(1, cdRemainingMs / cdTotalMs)) : 0;
  const cdSecondsLabel = isCoolingDown ? `${Math.ceil(cdRemainingMs / 1000)}s` : '';

  const statusText =
    mood === 'angry'
      ? mascot.statusLabels.angry[language]
      : mood === 'sleeping'
        ? mascot.statusLabels.sleeping[language]
        : mascot.statusLabels.idle[language];

  const showBubble = bubbleOpen && !isModalOpen && !isDragging && Boolean(resolvedMessage);
  const canSwitchProject = totalProjects > 1;
  const canOpenProject = activeProject.status === 'published' && Boolean(activeProject.liveUrl);
  const showProjectActions =
    activeSection === 'projects' &&
    mood !== 'angry' &&
    messageSource?.kind === 'project' &&
    (canSwitchProject || canOpenProject);
  const showSocialActions =
    activeSection === 'socials' && mood !== 'angry' && messageSource?.kind === 'social';

  // Announce speech bubble text via persistent sr-only polite live region
  useEffect(() => {
    if (showBubble && resolvedMessage) {
      announcePolite(`${mascot.name}: ${resolvedMessage}`);
    }
  }, [announcePolite, mascot.name, resolvedMessage, showBubble]);

  // Collapse speech bubble on Escape and return focus to mascot button (Intopia Toggletip AC)
  useEffect(() => {
    if (!showBubble || isModalOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      clearBubbleTimer();
      clearSectionSpotlights();
      setBubbleOpen(false);
      figureBtnRef.current?.focus();
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [clearBubbleTimer, clearSectionSpotlights, isModalOpen, showBubble]);

  const handleAsideBlur = useCallback(
    (event: ReactFocusEvent<HTMLElement>) => {
      const nextTarget = event.relatedTarget as Node | null;
      if (nextTarget && !event.currentTarget.contains(nextTarget)) {
        clearBubbleTimer();
        clearSectionSpotlights();
        setBubbleOpen(false);
      }
    },
    [clearBubbleTimer, clearSectionSpotlights]
  );

  // Compute smart viewport-clamped placement for the speech bubble wherever the mascot is placed
  const bubbleLayout = (() => {
    const vw = viewportSize.width;
    const vh = viewportSize.height;
    const isSmall = vw < 640;
    const bubbleW = Math.min(isSmall ? 272 : 292, Math.max(200, vw - VIEWPORT_EDGE_PAD * 2));
    const rect = figureBtnRef.current?.getBoundingClientRect();
    const mascotW = rect?.width ?? (isSmall ? 76 : 100);
    const mascotH = rect?.height ?? (isSmall ? 78 : 102);
    const mascotLeft = rect?.left ?? (isSmall ? 12 : 24) + dragOffset.x;
    const mascotTop = rect?.top ?? vh - (isSmall ? 16 : 24) - mascotH + dragOffset.y;

    const placement: 'top' | 'bottom' = mascotTop < 220 ? 'bottom' : 'top';
    const minLeft = VIEWPORT_EDGE_PAD;
    const maxLeft = Math.max(minLeft, vw - VIEWPORT_EDGE_PAD - bubbleW);
    const clampedScreenLeft = Math.max(minLeft, Math.min(maxLeft, mascotLeft));
    const shiftX = Math.round(clampedScreenLeft - mascotLeft);
    const tailLeft = Math.round(
      Math.max(18, Math.min(bubbleW - 30, mascotW / 2 - shiftX - 6))
    );

    return { bubbleW, placement, shiftX, tailLeft };
  })();

  const spriteWrapStyle: CSSProperties = {
    ['--mascot-neck' as string]: `${(mascot.neckRatio * 100).toFixed(2)}%`,
  };

  return (
    <aside
      ref={asideRef}
      aria-label={mascot.name}
      data-mood={mood}
      data-theme-outfit={theme}
      data-dragging={isDragging ? 'true' : 'false'}
      onBlur={handleAsideBlur}
      style={{ transform: `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0)` }}
      className="mascot-dock pointer-events-none fixed bottom-4 left-3 z-40 w-fit sm:bottom-6 sm:left-6"
    >
      {/* Persistent polite live region for mascot speech & keyboard drag feedback */}
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {liveAnnouncement}
      </div>

      {/* Interactive Hold-to-Drag Front-Facing Funko Pop Pixel Mascot Trigger */}
      <button
        ref={figureBtnRef}
        type="button"
        onClick={handleMascotClick}
        onKeyDown={handleMascotKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishPointerDrag}
        onPointerCancel={finishPointerDrag}
        onLostPointerCapture={finishPointerDrag}
        onContextMenu={(event) => event.preventDefault()}
        aria-label={mascot.ariaLabel[language]}
        aria-expanded={showBubble}
        aria-controls={showBubble ? 'mascot-speech-bubble' : undefined}
        data-mood={mood}
        data-action={actionAnim}
        data-gesture={gesture}
        data-dragging={isDragging ? 'true' : 'false'}
        className="mascot-figure-btn pointer-events-auto relative flex flex-col items-center rounded-2xl focus-visible:outline-none"
      >
        {/* Sleeping Zzz particles */}
        {mood === 'sleeping' ? (
          <span aria-hidden="true" className="mascot-zzz-cluster pointer-events-none">
            <span className="mascot-zzz mascot-zzz-1">Z</span>
            <span className="mascot-zzz mascot-zzz-2">z</span>
            <span className="mascot-zzz mascot-zzz-3">z</span>
          </span>
        ) : null}

        {/* Angry comic pulse mark */}
        {mood === 'angry' ? (
          <span
            key={shakeKey}
            aria-hidden="true"
            className="mascot-anger-mark pointer-events-none"
          >
            {ANGER_MARK_ICON}
          </span>
        ) : null}

        {/* Subtle compact CD pill badge when bubble is closed during cooldown */}
        {isCoolingDown && !showBubble && !isDragging ? (
          <span
            aria-hidden="true"
            className="mascot-cd-pill pointer-events-none font-mono text-[11px] font-medium tracking-[0.02em] tabular-nums"
          >
            {cdSecondsLabel}
          </span>
        ) : null}

        {/* Two-layer bobblehead sprite stack (body + head bobbing subtly out of phase) */}
        <span
          ref={spriteWrapRef}
          key={
            mood === 'angry'
              ? `angry-${shakeKey}`
              : actionAnim !== 'none'
                ? `${actionAnim}-${actionKey}`
                : mood
          }
          style={spriteWrapStyle}
          className="mascot-sprite-wrap relative block size-[72px] sm:size-24"
        >
          {activeSprite.length > 0 ? (
            <>
              <img
                src={activeSprite}
                alt=""
                aria-hidden="true"
                width={384}
                height={384}
                draggable={false}
                className="mascot-sprite mascot-layer mascot-layer-body object-contain select-none"
              />
              <img
                src={activeSprite}
                alt=""
                aria-hidden="true"
                width={384}
                height={384}
                draggable={false}
                className="mascot-sprite mascot-layer mascot-layer-head object-contain select-none"
              />
            </>
          ) : null}
        </span>

        <span aria-hidden="true" className="mascot-shadow" />
      </button>

      {/* Smart Viewport-Clamped Glassmorphism Speech Bubble (directly follows trigger in DOM) */}
      {showBubble ? (
        <div
          id="mascot-speech-bubble"
          data-mood={mood}
          data-placement={bubbleLayout.placement}
          style={{
            width: `${bubbleLayout.bubbleW}px`,
            left: `${bubbleLayout.shiftX}px`,
          }}
          className="mascot-bubble pointer-events-auto absolute rounded-[20px] p-4 text-left"
        >
          <div className="flex items-center justify-between gap-2 pb-2">
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className={cn(
                  'size-1.5 rounded-full',
                  mood === 'angry' ? 'bg-accent-text' : 'bg-[var(--morph-dot-color)]'
                )}
              />
              <span className="font-mono text-[11px] tracking-[0.02em] text-[var(--glass-ink-accent)]">
                {mascot.name} · {statusText}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                clearBubbleTimer();
                clearSectionSpotlights();
                setBubbleOpen(false);
                figureBtnRef.current?.focus();
              }}
              aria-label={mascot.closeBubbleAria[language]}
              className="hit-44 inline-flex size-6 shrink-0 items-center justify-center rounded-full text-[var(--glass-ink-secondary)] transition-colors duration-150 hover:bg-[var(--glass-tile-bg)] hover:text-[var(--glass-ink-primary)]"
            >
              {CLOSE_SMALL_ICON}
            </button>
          </div>

          <p className="text-xs leading-[1.6] text-[var(--glass-ink-primary)] sm:text-[13px]">
            {resolvedMessage}
          </p>

          {/* Projects Section Quick Actions */}
          {showProjectActions ? (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {canSwitchProject ? (
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    onNextProject();
                    triggerActionAnim('nod', 360);
                    playGesture(mascot.gestures.nextProject);
                    scheduleBubbleAutoHide(BUBBLE_HIDE_MS);
                  }}
                  className="hit-44 mascot-action-btn"
                >
                  <span>{mascot.actions.nextProject[language]}</span>
                  {NEXT_ARROW_SMALL_ICON}
                </button>
              ) : null}
              {canOpenProject && activeProject.liveUrl ? (
                <a
                  href={activeProject.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(event) => event.stopPropagation()}
                  className="hit-44 mascot-action-btn mascot-action-btn-accent"
                >
                  {mascot.actions.openProject[language]} {activeProject.title[language]}
                </a>
              ) : null}
            </div>
          ) : null}

          {/* Socials Section Quick Actions */}
          {showSocialActions ? (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  handleQuickCopyClick();
                }}
                className="hit-44 mascot-action-btn mascot-action-btn-accent"
              >
                {discordQuickCopied
                  ? mascot.actions.copiedDiscord[language]
                  : mascot.actions.copyDiscord[language]}
              </button>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  playGesture('cheer');
                  onOpenEasterEgg();
                }}
                className="hit-44 mascot-action-btn"
              >
                {mascot.actions.peekSecret[language]}
              </button>
            </div>
          ) : null}

          {isCoolingDown ? (
            <div className="mt-3 flex items-center gap-2">
              <div className="mascot-cd-track h-1 flex-1 overflow-hidden rounded-full">
                <div
                  className="mascot-cd-fill size-full origin-left rounded-full"
                  style={{ transform: `scaleX(${cdRatio})` }}
                />
              </div>
              <span className="font-mono text-[11px] tracking-[0.02em] text-[var(--glass-ink-accent)] tabular-nums">
                {mascot.statusLabels.cooldown[language]} {cdSecondsLabel}
              </span>
            </div>
          ) : null}

          <span
            aria-hidden="true"
            style={{ left: `${bubbleLayout.tailLeft}px` }}
            className="mascot-bubble-tail"
          />
        </div>
      ) : null}
    </aside>
  );
}

export const MascotCompanion = memo(function MascotCompanion(props: MascotCompanionProps) {
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia(DESKTOP_MEDIA_QUERY).matches
      : false
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mql = window.matchMedia(DESKTOP_MEDIA_QUERY);
    setIsDesktop(mql.matches);
    const handleChange = (event: MediaQueryListEvent) => {
      setIsDesktop(event.matches);
    };
    mql.addEventListener('change', handleChange);
    return () => mql.removeEventListener('change', handleChange);
  }, []);

  if (!isDesktop) return null;

  return <MascotCompanionDesktop {...props} />;
});
