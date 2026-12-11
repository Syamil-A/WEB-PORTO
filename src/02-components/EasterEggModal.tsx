import { memo, useEffect, useRef, useState } from 'react';
import { PORTFOLIO_DATA, type Language } from '../01-data/portfolio';
import { cn } from '../04-core/cn';

interface EasterEggModalProps {
  language: Language;
  isClosing: boolean;
  onClose: () => void;
}

const CLOSE_ICON = (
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
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </svg>
);

const PORTRAIT_PLACEHOLDER_ICON = (
  <svg
    width="32"
    height="32"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
    <circle cx="12" cy="13" r="3.25" />
  </svg>
);

export const EasterEggModal = memo(function EasterEggModal({
  language,
  isClosing,
  onClose,
}: EasterEggModalProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const [photoMissing, setPhotoMissing] = useState(false);

  useEffect(() => {
    headingRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not(:disabled), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) {
          event.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;

        if (active === headingRef.current || !dialogRef.current.contains(active)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        } else if (event.shiftKey && active === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && active === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const egg = PORTFOLIO_DATA.easterEgg;

  return (
    <div
      className={cn(
        'fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6',
        isClosing ? 'easter-backdrop-exit' : 'easter-backdrop-enter'
      )}
      style={{ backgroundColor: 'var(--color-backdrop)' }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="easter-egg-title"
        className={cn(
          'burgundy-glass-popup relative w-full max-w-[440px] max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-[20px] p-4 sm:p-6',
          isClosing ? 'easter-modal-exit' : 'easter-modal-enter'
        )}
      >
        <div className="flex items-start justify-between gap-3 pb-4">
          <h2
            ref={headingRef}
            id="easter-egg-title"
            tabIndex={-1}
            className="font-display text-2xl font-normal tracking-[-0.02em] text-[var(--glass-ink-primary)] focus:outline-none sm:text-[28px]"
          >
            {egg.title[language]}
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label={PORTFOLIO_DATA.controls.closeModalAria[language]}
            className="hit-44 folio-btn burgundy-glass-ghost inline-flex size-10 shrink-0 items-center justify-center rounded-full"
          >
            {CLOSE_ICON}
          </button>
        </div>

        {/* Portrait Reveal Frame (image only mounts when modal is opened) */}
        <div className="easter-photo-frame relative aspect-[4/5] w-full overflow-hidden rounded-[12px] border border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)]">
          {!photoMissing ? (
            <img
              src={egg.photoSrc}
              alt={egg.photoAlt[language]}
              decoding="async"
              onError={() => setPhotoMissing(true)}
              className="easter-photo-reveal size-full object-cover"
            />
          ) : (
            <div className="flex size-full flex-col items-center justify-center p-6 text-center">
              <span className="inline-flex size-16 items-center justify-center rounded-full border border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] text-[var(--glass-ink-accent)]">
                {PORTRAIT_PLACEHOLDER_ICON}
              </span>

              <p className="mt-5 font-display text-2xl italic text-[var(--glass-ink-primary)]">
                Ahsan Syamil
              </p>

              <p className="mt-2 font-mono text-[11px] tracking-[0.02em] text-[var(--glass-ink-accent)]">
                {egg.placeholderTitle[language]}
              </p>

              <p className="mt-3 max-w-[30ch] text-xs leading-relaxed text-[var(--glass-ink-secondary)]">
                {egg.placeholderHint[language]}
              </p>
            </div>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-[var(--glass-divider)] pt-4">
          <p className="text-xs leading-relaxed text-[var(--glass-ink-secondary)] sm:text-[13px]">
            {egg.caption[language]}
          </p>
          <div className="hidden shrink-0 items-center gap-2 sm:flex">
            <span
              lang={language === 'id' ? 'en' : undefined}
              className="text-xs text-[var(--glass-ink-accent)]"
            >
              {egg.eyebrow[language]}
            </span>
            <kbd
              aria-hidden="true"
              className="rounded border border-[var(--glass-tile-border)] px-2 py-0.5 font-mono text-[11px] text-[var(--glass-ink-accent)]"
            >
              ESC
            </kbd>
          </div>
        </div>
      </div>
    </div>
  );
});
