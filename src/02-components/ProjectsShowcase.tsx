import {
  memo,
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type TouchEvent,
} from 'react';
import {
  PORTFOLIO_DATA,
  type Language,
  type ProjectItem,
} from '../01-data/portfolio';
import { cn } from '../04-core/cn';
import { prefersReducedMotion } from '../04-core/storage';
import { Magnetic } from './Magnetic';
import { RollingText } from './RollingText';
import { SlidingNumber } from './SlidingNumber';
import { TiltFrame } from './TiltFrame';

interface ProjectsShowcaseProps {
  language: Language;
  isActive: boolean;
  externalNextKey?: number;
  onSlideChange?: (project: ProjectItem) => void;
}

const CARD_SWAP_MS = 480;

const DIAGONAL_ARROW_SVG_14 = (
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
    <path d="M7 17 17 7" />
    <path d="M8 7h9v9" />
  </svg>
);

// Animate HTML span wrappers instead of <svg> elements directly (rendering-animate-svg-wrapper + rendering-hoist-jsx)
const KINETIC_DIAGONAL_ARROW = (
  <span className="editorial-goto-badge" aria-hidden="true">
    <span className="editorial-goto-arrow editorial-goto-arrow-out inline-flex">
      {DIAGONAL_ARROW_SVG_14}
    </span>
    <span className="editorial-goto-arrow editorial-goto-arrow-in inline-flex">
      {DIAGONAL_ARROW_SVG_14}
    </span>
  </span>
);

const PREVIEW_DIAGONAL_ARROW_ICON = (
  <span className="inline-flex shrink-0" aria-hidden="true">
    {DIAGONAL_ARROW_SVG_14}
  </span>
);

const EXTERNAL_ARROW_ICON = (
  <span className="folio-arrow inline-flex shrink-0" aria-hidden="true">
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 12h14" />
      <path d="m13 5 7 7-7 7" />
    </svg>
  </span>
);

const CHEVRON_LEFT_ICON = (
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
    <path d="m15 18-6-6 6-6" />
  </svg>
);

const CHEVRON_RIGHT_ICON = (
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
    <path d="m9 18 6-6-6-6" />
  </svg>
);

const ProjectCardVisual = memo(function ProjectCardVisual({
  project,
  language,
  totalLabel,
  isFront,
}: {
  project: ProjectItem;
  language: Language;
  totalLabel: string;
  isFront: boolean;
}) {
  if (project.status === 'published' && project.previewImage) {
    if (project.liveUrl && isFront) {
      return (
        <a
          href={project.liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${PORTFOLIO_DATA.projectsSection.liveLinkLabel[language]} ${project.title[language]}`}
          className="project-preview-link group relative block size-full"
        >
          <img
            src={project.previewImage}
            alt={project.previewAlt?.[language] ?? project.title[language]}
            width={1600}
            height={1000}
            loading="eager"
            fetchPriority="high"
            decoding="async"
            className="size-full object-cover"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-4 bottom-4 inline-flex items-center gap-2 rounded-[8px] border border-[var(--glass-border)] bg-[var(--glass-bg)] px-3 py-1.5 font-sans text-xs font-medium text-[var(--glass-ink-primary)] opacity-0 transition-opacity duration-200 group-hover:opacity-100"
          >
            <span>
              {PORTFOLIO_DATA.projectsSection.liveLinkLabel[language]}{' '}
              {project.title[language]}
            </span>
            {PREVIEW_DIAGONAL_ARROW_ICON}
          </span>
        </a>
      );
    }

    return (
      <img
        src={project.previewImage}
        alt={isFront ? (project.previewAlt?.[language] ?? project.title[language]) : ''}
        width={1600}
        height={1000}
        loading="lazy"
        decoding="async"
        className="size-full object-cover"
      />
    );
  }

  return (
    <div className="editorial-specimen-plate flex size-full flex-col justify-between p-4 sm:p-8">
      <div className="flex items-center justify-between gap-3">
        <span className="font-sans text-xs font-medium text-[var(--glass-ink-accent)]">
          {PORTFOLIO_DATA.projectsSection.previewPlateLabel[language]}
        </span>
        <span
          lang={project.status !== 'published' && language === 'id' ? 'en' : undefined}
          className="rounded-[6px] border border-[var(--glass-tile-border)] px-2 py-0.5 font-mono text-[11px] tracking-[0.02em] text-[var(--glass-ink-accent)] tabular-nums"
        >
          {project.status === 'published'
            ? project.year
            : PORTFOLIO_DATA.projectsSection.comingSoonBadge[language]}
        </span>
      </div>

      <div className="my-auto flex flex-col items-start justify-center py-2">
        <span
          aria-hidden="true"
          className="select-none pr-3 font-display text-[2.15rem] leading-[0.95] italic text-[var(--glass-ink-accent)]/25 sm:text-[clamp(3.75rem,9vw,7.5rem)] sm:leading-[1]"
        >
          {project.index}
        </span>
        <p className="mt-2 line-clamp-2 max-w-[38ch] text-xs leading-snug text-[var(--glass-ink-secondary)] sm:mt-3 sm:line-clamp-none sm:text-sm sm:leading-relaxed">
          {PORTFOLIO_DATA.projectsSection.previewPendingNote[language]}
        </p>
      </div>

      <div className="flex items-center justify-between border-t border-[var(--glass-divider)] pt-2 text-[11px] tracking-[0.02em] text-[var(--glass-ink-secondary)] sm:pt-3 sm:text-xs">
        <span>github.com/Syamil-A</span>
        <span className="font-mono tabular-nums">
          {project.index} / {totalLabel}
        </span>
      </div>
    </div>
  );
});

export const ProjectsShowcase = memo(function ProjectsShowcase({
  language,
  isActive,
  externalNextKey = 0,
  onSlideChange,
}: ProjectsShowcaseProps) {
  const projects = PORTFOLIO_DATA.projectsSection.items;
  const total = projects.length;
  const hasMultiple = total > 1;
  const [slideIndex, setSlideIndex] = useState(0);
  const slideIndexRef = useRef(0);
  const [direction, setDirection] = useState<'enter' | 'next' | 'prev'>('enter');
  const [transitionNonce, setTransitionNonce] = useState(0);
  const [swapState, setSwapState] = useState<{
    leavingIdx: number;
    enteringIdx: number;
    direction: 'next' | 'prev';
    nonce: number;
  } | null>(null);
  const [slideAnnouncement, setSlideAnnouncement] = useState('');

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const swapTimerRef = useRef<number | null>(null);
  const hasNavigatedSlideRef = useRef(false);

  const activeProject: ProjectItem = projects[slideIndex];

  const clearSwapTimer = useCallback(() => {
    if (swapTimerRef.current !== null) {
      window.clearTimeout(swapTimerRef.current);
      swapTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearSwapTimer();
  }, [clearSwapTimer]);

  const transitionToIndex = useCallback(
    (target: number, dir: 'next' | 'prev') => {
      const prevIdx = slideIndexRef.current;
      if (target === prevIdx) return;

      clearSwapTimer();
      hasNavigatedSlideRef.current = true;
      slideIndexRef.current = target;
      setDirection(dir);
      setTransitionNonce((n) => n + 1);

      if (prefersReducedMotion()) {
        setSwapState(null);
        setSlideIndex(target);
        return;
      }

      setSlideIndex(target);
      setSwapState((curr) => ({
        leavingIdx: prevIdx,
        enteringIdx: target,
        direction: dir,
        nonce: (curr?.nonce ?? 0) + 1,
      }));

      swapTimerRef.current = window.setTimeout(() => {
        swapTimerRef.current = null;
        setSwapState(null);
      }, CARD_SWAP_MS);
    },
    [clearSwapTimer]
  );

  const goNext = useCallback(() => {
    transitionToIndex((slideIndexRef.current + 1) % total, 'next');
  }, [total, transitionToIndex]);

  const goPrev = useCallback(() => {
    transitionToIndex((slideIndexRef.current - 1 + total) % total, 'prev');
  }, [total, transitionToIndex]);

  useEffect(() => {
    onSlideChange?.(activeProject);
    if (hasNavigatedSlideRef.current) {
      const countLabel = String(total).padStart(2, '0');
      setSlideAnnouncement(
        `${activeProject.index} / ${countLabel}: ${activeProject.title[language]}`
      );
    }
  }, [activeProject, language, onSlideChange, total]);

  const lastExternalNextRef = useRef(0);
  useEffect(() => {
    if (externalNextKey > 0 && externalNextKey !== lastExternalNextRef.current) {
      lastExternalNextRef.current = externalNextKey;
      goNext();
    }
  }, [externalNextKey, goNext]);

  const goToIndex = useCallback(
    (target: number) => {
      const current = slideIndexRef.current;
      if (target === current) return;
      transitionToIndex(target, target > current ? 'next' : 'prev');
    },
    [transitionToIndex]
  );

  useEffect(() => {
    if (!isActive || !hasMultiple) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName;
      const inHeader = Boolean(document.activeElement?.closest('header'));
      const inDialog = Boolean(document.activeElement?.closest('[role="dialog"]'));
      if (inHeader || inDialog || activeTag === 'INPUT' || activeTag === 'TEXTAREA') {
        return;
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault();
        goNext();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goPrev();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [goNext, goPrev, hasMultiple, isActive]);

  const handleTouchStart = (event: TouchEvent<HTMLElement>) => {
    if (!hasMultiple) return;
    const touch = event.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (event: TouchEvent<HTMLElement>) => {
    if (!hasMultiple) return;
    const start = touchStartRef.current;
    touchStartRef.current = null;
    const touch = event.changedTouches[0];
    if (!start || !touch) return;

    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    // Require deliberate horizontal swipe so vertical scrolling on mobile never misfires
    if (Math.abs(dx) < 46 || Math.abs(dx) <= Math.abs(dy) * 1.25) return;

    if (dx < 0) {
      goNext();
    } else {
      goPrev();
    }
  };

  const handleGoToPointerMove = useCallback((event: MouseEvent<HTMLAnchorElement>) => {
    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    const relX = (event.clientX - rect.left) / rect.width;
    const relY = (event.clientY - rect.top) / rect.height;
    const shiftX = (relX - 0.5) * 6;
    const shiftY = (relY - 0.5) * 4;
    el.style.setProperty('--btn-mx', `${shiftX.toFixed(2)}px`);
    el.style.setProperty('--btn-my', `${shiftY.toFixed(2)}px`);
    el.style.setProperty('--spot-x', `${(relX * 100).toFixed(1)}%`);
    el.style.setProperty('--spot-y', `${(relY * 100).toFixed(1)}%`);
  }, []);

  const handleGoToPointerLeave = useCallback((event: MouseEvent<HTMLAnchorElement>) => {
    const el = event.currentTarget;
    el.style.setProperty('--btn-mx', '0px');
    el.style.setProperty('--btn-my', '0px');
  }, []);

  const metaAnimClass =
    transitionNonce === 0
      ? ''
      : direction === 'prev'
        ? 'project-blurfade-prev'
        : 'project-blurfade-next';

  const totalLabel = String(total).padStart(2, '0');
  const progressScale = (slideIndex + 1) / total;

  return (
    <div
      role={hasMultiple ? 'region' : undefined}
      aria-label={hasMultiple ? PORTFOLIO_DATA.projectsSection.carouselLabel[language] : undefined}
      aria-roledescription={hasMultiple ? 'carousel' : undefined}
      data-visible={isActive ? 'true' : 'false'}
      onTouchStart={hasMultiple ? handleTouchStart : undefined}
      onTouchEnd={hasMultiple ? handleTouchEnd : undefined}
      className="section-reveal relative flex min-h-dvh w-full flex-col justify-between px-5 pt-[92px] pb-20 sm:px-10 sm:pt-[104px] sm:pb-16 lg:px-14 lg:pt-[104px] lg:pb-[76px]"
    >
      {hasMultiple ? (
        <p role="status" aria-live="polite" aria-atomic="true" className="sr-only">
          {slideAnnouncement}
        </p>
      ) : null}

      {/* Main Editorial Showcase Area */}
      <div className="mx-auto flex w-full max-w-[1240px] flex-1 items-center py-4 sm:py-6">
        <div
          role={hasMultiple ? 'group' : undefined}
          aria-roledescription={hasMultiple ? 'slide' : undefined}
          aria-label={hasMultiple ? `${activeProject.index} / ${totalLabel}` : undefined}
          className="grid w-full grid-cols-1 items-center gap-6 sm:gap-8 lg:grid-cols-12 lg:gap-12"
        >
          {/* Left: Layered 3D CardSwap Folio Deck (React Bits CardSwap + 21st.dev CardStack) */}
          <div className="lg:col-span-7">
            <div
              className={cn(
                'card-swap-stage relative w-full',
                hasMultiple && 'pt-5 pr-5 sm:pt-9 sm:pr-10'
              )}
            >
              <div className="relative aspect-[16/9] w-full sm:aspect-[16/10]">
                {projects.map((item, idx) => {
                  const slot = (idx - slideIndex + total) % total;
                  const isFront = slot === 0;
                  const isPeelingOut =
                    swapState?.direction === 'next' && swapState.leavingIdx === idx;
                  const isSwingingIn =
                    swapState?.direction === 'prev' && swapState.enteringIdx === idx;

                  const cardNode = (
                    <div className="editorial-preview-frame size-full overflow-hidden rounded-[16px] sm:rounded-[20px]">
                      <ProjectCardVisual
                        project={item}
                        language={language}
                        totalLabel={totalLabel}
                        isFront={isFront}
                      />
                    </div>
                  );

                  return (
                    <div
                      key={item.id}
                      data-slot={slot}
                      data-peeling={isPeelingOut ? 'next' : isSwingingIn ? 'prev' : 'none'}
                      aria-hidden={!isFront || undefined}
                      onClick={!isFront ? () => goToIndex(idx) : undefined}
                      className={cn(
                        'card-swap-item absolute inset-0 rounded-[16px] sm:rounded-[20px]',
                        !isFront && 'cursor-pointer'
                      )}
                    >
                      {isFront ? (
                        <TiltFrame className="size-full rounded-[16px] sm:rounded-[20px]">
                          {cardNode}
                        </TiltFrame>
                      ) : (
                        cardNode
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: SlidingNumber Odometer + Directional BlurFade Metadata */}
          <div className="flex flex-col items-start text-left lg:col-span-5 lg:min-h-[380px] lg:justify-center">
            {/* Giant Mechanical Odometer Index (shadcn.io SlidingNumber + React Bits Counter) */}
            <div className="flex flex-col items-start">
              <span
                key={`badge-${activeProject.id}-${transitionNonce}`}
                lang={
                  activeProject.status !== 'published' && language === 'id'
                    ? 'en'
                    : undefined
                }
                className={cn(
                  'project-bf-1 font-mono text-[11px] tracking-[0.02em] text-muted tabular-nums sm:text-xs',
                  metaAnimClass
                )}
              >
                {activeProject.status === 'published'
                  ? activeProject.year
                  : PORTFOLIO_DATA.projectsSection.comingSoonBadge[language]}
              </span>

              <div aria-hidden="true" className="mt-2 sm:mt-3">
                <SlidingNumber
                  value={slideIndex + 1}
                  padLength={2}
                  className="font-display text-[clamp(3rem,8vw,6.25rem)] font-normal italic tracking-[-0.02em] text-accent-text"
                />
              </div>
            </div>

            {/* Staggered Directional BlurFade + SplitRise Copy & Actions */}
            <div
              key={`meta-${activeProject.id}-${transitionNonce}`}
              className={cn('flex w-full flex-col items-start', metaAnimClass)}
            >
              <div className="mt-2 overflow-hidden sm:mt-3">
                <h2 className="project-bf-2 font-display text-[clamp(1.75rem,3.6vw,2.85rem)] leading-[1.08] font-normal tracking-[-0.02em] text-ink">
                  {activeProject.title[language]}
                </h2>
              </div>

              <p className="project-bf-3 mt-3 max-w-[40ch] text-sm leading-relaxed text-muted sm:mt-4 sm:text-base">
                {activeProject.summary[language]}
              </p>

              {activeProject.status === 'published' && activeProject.caseStudy ? (
                <dl className="project-bf-3 mt-3 flex w-full max-w-[44ch] flex-col gap-1.5 border-t border-hairline/30 pt-3 text-left">
                  <div className="flex flex-col gap-0.5">
                    <dt className="font-sans text-xs font-semibold text-accent-text">
                      {PORTFOLIO_DATA.projectsSection.caseStudyLabels.problem[language]}
                    </dt>
                    <dd className="text-xs leading-relaxed text-muted sm:text-[13px]">
                      {activeProject.caseStudy.problem[language]}
                    </dd>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <dt className="font-sans text-xs font-semibold text-accent-text">
                      {PORTFOLIO_DATA.projectsSection.caseStudyLabels.solution[language]}
                    </dt>
                    <dd className="text-xs leading-relaxed text-muted sm:text-[13px]">
                      {activeProject.caseStudy.solution[language]}
                    </dd>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <dt className="font-sans text-xs font-semibold text-accent-text">
                      {PORTFOLIO_DATA.projectsSection.caseStudyLabels.result[language]}
                    </dt>
                    <dd className="text-xs leading-relaxed text-muted sm:text-[13px]">
                      {activeProject.caseStudy.result[language]}
                    </dd>
                  </div>
                </dl>
              ) : null}

              {/* Technology / Scope Badges */}
              <div className="project-bf-4 mt-4 flex flex-wrap items-center gap-2 sm:mt-5">
                {activeProject.tags[language].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-[6px] border border-hairline/80 bg-surface/80 px-3 py-1 font-mono text-[11px] tracking-[0.02em] text-ink sm:text-xs"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* Project Link(s) */}
              <div className="project-bf-5 mt-5 flex flex-wrap items-center gap-3 sm:mt-6">
                {activeProject.status === 'published' ? (
                  <>
                    {activeProject.liveUrl ? (
                      <Magnetic strength={0.18} maxOffset={5}>
                        <a
                          href={activeProject.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${PORTFOLIO_DATA.projectsSection.liveLinkLabel[language]} ${activeProject.title[language]}`}
                          onMouseMove={handleGoToPointerMove}
                          onMouseLeave={handleGoToPointerLeave}
                          className="roll-trigger editorial-goto-btn inline-flex min-h-[44px] items-center gap-3 rounded-[10px] bg-accent-fill pl-5 pr-2 text-xs font-semibold tracking-[0.01em] text-on-accent sm:pl-6 sm:pr-2.5 sm:text-sm"
                        >
                          <span className="relative z-10 inline-flex items-center gap-1.5">
                            <RollingText
                              lang={language === 'id' ? 'en' : undefined}
                              text={`${PORTFOLIO_DATA.projectsSection.liveLinkLabel[language]} ${activeProject.title[language]}`}
                            />
                          </span>
                          {KINETIC_DIAGONAL_ARROW}
                        </a>
                      </Magnetic>
                    ) : null}
                    <a
                      href={activeProject.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${PORTFOLIO_DATA.projectsSection.repoLinkLabel[language]} ${activeProject.title[language]}`}
                      className="roll-trigger folio-btn inline-flex min-h-[44px] items-center gap-2 rounded-[10px] border border-interactive px-5 text-xs font-medium text-ink hover:border-accent-text hover:text-accent-text sm:px-6 sm:text-sm"
                    >
                      <RollingText text={PORTFOLIO_DATA.projectsSection.repoLinkLabel[language]} />
                      {EXTERNAL_ARROW_ICON}
                    </a>
                  </>
                ) : (
                  <Magnetic strength={0.18} maxOffset={5}>
                    <a
                      href={activeProject.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={PORTFOLIO_DATA.projectsSection.openGithubHint[language]}
                      className="roll-trigger folio-btn inline-flex min-h-[44px] items-center gap-2 rounded-[10px] bg-accent-fill px-5 text-xs font-semibold text-on-accent hover:bg-accent-hover sm:px-6 sm:text-sm"
                    >
                      <RollingText text={PORTFOLIO_DATA.projectsSection.openGithubHint[language]} />
                      {EXTERNAL_ARROW_ICON}
                    </a>
                  </Magnetic>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Carousel Navigation Bar (clear of bottom-left mascot and bottom-right Easter Egg) */}
      {hasMultiple ? (
        <div className="editorial-nav-enter mx-auto flex w-full max-w-[1240px] items-center justify-between gap-2 border-t border-hairline/45 pt-4 sm:gap-4 lg:pl-24 lg:pr-16">
          <div className="flex items-center gap-2.5 sm:gap-5">
            <div
              aria-hidden="true"
              className="hidden items-center font-mono text-xs tracking-[0.02em] text-ink tabular-nums sm:inline-flex"
            >
              <SlidingNumber value={slideIndex + 1} padLength={2} />
              <span className="mx-1.5 text-muted">/</span>
              <span className="text-muted">{totalLabel}</span>
            </div>

            <div
              aria-hidden="true"
              className="hidden h-px w-24 overflow-hidden bg-hairline/40 sm:block"
            >
              <div
                className="editorial-progress-bar size-full origin-left bg-accent-fill"
                style={{ transform: `scaleX(${progressScale})` }}
              />
            </div>

            <div
              role="group"
              aria-label={PORTFOLIO_DATA.projectsSection.slidePickerAria[language]}
              className="flex items-center gap-1.5"
            >
              {projects.map((item, idx) => {
                const selected = idx === slideIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-current={selected ? 'true' : undefined}
                    aria-label={`${item.index}: ${item.title[language]}`}
                    onClick={() => goToIndex(idx)}
                    className={cn(
                      'hit-44 folio-btn inline-flex size-9 items-center justify-center rounded-full font-mono text-[11px] tabular-nums sm:size-10',
                      selected
                        ? 'bg-accent-fill font-semibold text-on-accent underline underline-offset-4'
                        : 'border border-hairline/70 text-muted hover:border-accent-text hover:text-accent-text'
                    )}
                  >
                    {item.index}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
            <Magnetic strength={0.26} maxOffset={5}>
              <button
                type="button"
                onClick={goPrev}
                aria-label={PORTFOLIO_DATA.projectsSection.prevSlideAria[language]}
                className="hit-44 folio-btn inline-flex size-10 items-center justify-center rounded-full border border-interactive bg-surface/75 text-ink hover:border-accent-text hover:text-accent-text sm:size-11"
              >
                {CHEVRON_LEFT_ICON}
              </button>
            </Magnetic>

            <Magnetic strength={0.26} maxOffset={5}>
              <button
                type="button"
                onClick={goNext}
                aria-label={PORTFOLIO_DATA.projectsSection.nextSlideAria[language]}
                className="hit-44 folio-btn inline-flex size-10 items-center justify-center rounded-full border border-interactive bg-surface/75 text-ink hover:border-accent-text hover:text-accent-text sm:size-11"
              >
                {CHEVRON_RIGHT_ICON}
              </button>
            </Magnetic>
          </div>
        </div>
      ) : null}
    </div>
  );
});
