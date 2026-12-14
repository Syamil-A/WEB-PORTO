import {
  memo,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type RefObject,
} from 'react';
import {
  PORTFOLIO_DATA,
  type Language,
  type NavSection,
} from '../01-data/portfolio';
import { cn } from '../04-core/cn';
import { prefersReducedMotion } from '../04-core/storage';
import { Magnetic } from './Magnetic';

interface ScrollMorphIndicatorProps {
  activeSection: NavSection;
  leapTrigger: { target: NavSection; nonce: number } | null;
  language: Language;
  navRefs: RefObject<Record<NavSection, HTMLButtonElement | null>>;
  onClickExplore: () => void;
  onDockImpact: (target: NavSection) => void;
}

interface LeapVector {
  dx: number;
  dy: number;
}

const LEAP_IMPACT_MS = 320;
const LEAP_TOTAL_MS = 420;

const DOWN_ARROW_ICON = (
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
    <path d="M12 5v14" />
    <path d="m19 12-7 7-7-7" />
  </svg>
);

const UP_ARROW_ICON = (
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
    <path d="M12 19V5" />
    <path d="m5 12 7-7 7 7" />
  </svg>
);

export const ScrollMorphIndicator = memo(function ScrollMorphIndicator({
  activeSection,
  leapTrigger,
  language,
  navRefs,
  onClickExplore,
  onDockImpact,
}: ScrollMorphIndicatorProps) {
  const coreRef = useRef<HTMLSpanElement | null>(null);
  const impactTimerRef = useRef<number | null>(null);
  const endTimerRef = useRef<number | null>(null);
  const lastNonceRef = useRef<number>(0);
  const prevSectionRef = useRef<NavSection>(activeSection);

  const initialPhase = activeSection === 'home' ? 'idle' : 'docked';
  const [phase, setPhase] = useState<'idle' | 'leaping' | 'docked'>(initialPhase);
  const phaseRef = useRef<'idle' | 'leaping' | 'docked'>(initialPhase);
  const [leapVector, setLeapVector] = useState<LeapVector>({
    dx: 0,
    dy: -640,
  });

  const updatePhase = (next: 'idle' | 'leaping' | 'docked') => {
    phaseRef.current = next;
    setPhase(next);
  };

  const clearTimers = () => {
    if (impactTimerRef.current !== null) {
      window.clearTimeout(impactTimerRef.current);
      impactTimerRef.current = null;
    }
    if (endTimerRef.current !== null) {
      window.clearTimeout(endTimerRef.current);
      endTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  // Synchronize phase strictly on actual activeSection transitions (never aborts an in-flight leap out of Home)
  useEffect(() => {
    const prev = prevSectionRef.current;
    prevSectionRef.current = activeSection;

    if (activeSection === 'home' && prev !== 'home') {
      clearTimers();
      updatePhase('idle');
    } else if (activeSection !== 'home' && prev === 'home' && phaseRef.current === 'idle') {
      updatePhase('docked');
    }
  }, [activeSection]);

  // Launch the leap-to-navbar animation when explicitly triggered while leaving Home
  useLayoutEffect(() => {
    if (!leapTrigger || leapTrigger.nonce === lastNonceRef.current) return;
    lastNonceRef.current = leapTrigger.nonce;

    const target = leapTrigger.target;
    if (target === 'home') {
      clearTimers();
      updatePhase('idle');
      return;
    }

    if (prefersReducedMotion() || phaseRef.current !== 'idle') {
      clearTimers();
      updatePhase('docked');
      onDockImpact(target);
      return;
    }

    const coreEl = coreRef.current;
    const navTargetEl = navRefs.current?.[target];

    if (coreEl && navTargetEl) {
      const fromRect = coreEl.getBoundingClientRect();
      const toRect = navTargetEl.getBoundingClientRect();
      setLeapVector({
        dx: toRect.left + toRect.width / 2 - (fromRect.left + fromRect.width / 2),
        dy: toRect.top + toRect.height / 2 - (fromRect.top + fromRect.height / 2),
      });
    }

    clearTimers();
    updatePhase('leaping');

    impactTimerRef.current = window.setTimeout(() => {
      impactTimerRef.current = null;
      onDockImpact(target);
    }, LEAP_IMPACT_MS);

    endTimerRef.current = window.setTimeout(() => {
      endTimerRef.current = null;
      updatePhase('docked');
    }, LEAP_TOTAL_MS);
  }, [leapTrigger, navRefs, onDockImpact]);

  const isHidden = phase === 'docked';

  return (
    <div
      className={cn(
        'scroll-morph-anchor pointer-events-none fixed right-0 bottom-5 left-0 z-[45] flex justify-center px-4 sm:bottom-7',
        isHidden && 'scroll-morph-docked'
      )}
    >
      <Magnetic disabled={phase !== 'idle'} strength={0.22} maxOffset={6}>
        <button
          type="button"
          onClick={onClickExplore}
          disabled={phase !== 'idle'}
          tabIndex={phase === 'idle' ? 0 : -1}
          aria-hidden={isHidden}
          aria-label={PORTFOLIO_DATA.controls.scrollNextAria[language]}
          data-phase={phase}
          className={cn(
            'scroll-morph-trigger flex flex-col items-center focus-visible:outline-none',
            phase === 'idle' ? 'pointer-events-auto' : 'pointer-events-none'
          )}
          style={
            {
              '--leap-x': `${leapVector.dx.toFixed(1)}px`,
              '--leap-y': `${leapVector.dy.toFixed(1)}px`,
            } as CSSProperties
          }
        >
          {/* Micro-prompt visible at Home, fades instantly as the arrow launches */}
          <span
            lang={language === 'id' ? 'en' : undefined}
            aria-hidden={phase !== 'idle'}
            className="scroll-morph-prompt font-mono text-[11px] tracking-[0.02em] text-muted sm:text-xs"
          >
            {PORTFOLIO_DATA.controls.scrollToExplore[language]}
          </span>

          {/* Two-axis continuous Bezier flight wrapper (X ease-in-out + Y smooth arc) */}
          <span className="scroll-morph-flight-x">
            <span ref={coreRef} className="scroll-morph-core">
              <span aria-hidden={phase === 'leaping'} className="scroll-morph-arrow-slot">
                <span className="scroll-morph-arrow-float">
                  {DOWN_ARROW_ICON}
                </span>
              </span>

              <span aria-hidden={phase !== 'leaping'} className="scroll-morph-flight-label">
                {UP_ARROW_ICON}
              </span>
            </span>
          </span>
        </button>
      </Magnetic>
    </div>
  );
});
