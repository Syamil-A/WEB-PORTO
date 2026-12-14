import { memo, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { PORTFOLIO_DATA, type Language } from '../01-data/portfolio';
import { cn } from '../04-core/cn';
import { RollingText } from './RollingText';

interface SocialsSectionProps {
  language: Language;
  isActive: boolean;
  highlightedSocialId?: string | null;
  externalCopyDiscordKey?: number;
  onBackToTop: () => void;
}

const DIAGONAL_ARROW_ICON = (
  <span className="editorial-row-arrow inline-flex shrink-0" aria-hidden="true">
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
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </svg>
  </span>
);

const COPY_ICON = (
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
    <rect width="13" height="13" x="9" y="9" rx="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);

const CHECK_ICON = (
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
    <path className="copy-check-path" d="M20 6 9 17l-5-5" />
  </svg>
);

const ARROW_UP_ICON = (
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
    <path d="m18 15-6-6-6 6" />
  </svg>
);

const SOCIAL_ICONS: Record<string, ReactNode> = {
  email: (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  ),
  github: (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 2C6.477 2 2 6.59 2 12.253c0 4.53 2.865 8.374 6.839 9.73.5.095.682-.222.682-.493 0-.243-.009-.887-.014-1.74-2.782.62-3.369-1.374-3.369-1.374-.455-1.184-1.11-1.5-1.11-1.5-.908-.636.069-.623.069-.623 1.004.073 1.532 1.057 1.532 1.057.892 1.566 2.341 1.114 2.91.852.091-.663.349-1.115.635-1.371-2.22-.26-4.555-1.138-4.555-5.066 0-1.119.39-2.033 1.029-2.75-.103-.26-.446-1.304.098-2.719 0 0 .84-.276 2.75 1.05A9.36 9.36 0 0 1 12 6.844c.85.004 1.705.118 2.504.346 1.909-1.326 2.748-1.05 2.748-1.05.546 1.415.203 2.459.1 2.719.64.717 1.028 1.631 1.028 2.75 0 3.938-2.339 4.803-4.566 5.058.359.318.678.943.678 1.9 0 1.371-.012 2.478-.012 2.815 0 .274.18.593.688.492C19.138 20.623 22 16.782 22 12.253 22 6.59 17.523 2 12 2Z" />
    </svg>
  ),
  instagram: (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  ),
  discord: (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028ZM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418Zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418Z" />
    </svg>
  ),
};

const DISCORD_COPY_ITEM = PORTFOLIO_DATA.socialsSection.items.find(
  (item): item is Extract<(typeof PORTFOLIO_DATA.socialsSection.items)[number], { kind: 'copy' }> =>
    item.kind === 'copy' && item.id === 'discord'
);

async function copyTextWithFallback(value: string): Promise<boolean> {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {
      // Fallback when Clipboard API is restricted
    }
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = value;
    textarea.setAttribute('readonly', 'true');
    textarea.style.cssText = 'position:fixed;top:-9999px;opacity:0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export const SocialsSection = memo(function SocialsSection({
  language,
  isActive,
  highlightedSocialId = null,
  externalCopyDiscordKey = 0,
  onBackToTop,
}: SocialsSectionProps) {
  const copyTimerRef = useRef<number | null>(null);
  const lastExternalCopyRef = useRef(0);
  const [copyFeedback, setCopyFeedback] = useState<{
    id: string;
    status: 'copied' | 'failed';
  } | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyItem = useCallback(async (id: string, value: string) => {
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    const copied = await copyTextWithFallback(value);
    setCopyFeedback({ id, status: copied ? 'copied' : 'failed' });
    if (copied) {
      copyTimerRef.current = window.setTimeout(() => {
        setCopyFeedback((current) =>
          current?.id === id && current.status === 'copied' ? null : current
        );
      }, 2200);
    }
  }, []);

  useEffect(() => {
    if (externalCopyDiscordKey <= 0 || externalCopyDiscordKey === lastExternalCopyRef.current) {
      return;
    }
    lastExternalCopyRef.current = externalCopyDiscordKey;
    if (DISCORD_COPY_ITEM) {
      void handleCopyItem(DISCORD_COPY_ITEM.id, DISCORD_COPY_ITEM.copyValue);
    }
  }, [externalCopyDiscordKey, handleCopyItem]);

  const feedbackItem = copyFeedback
    ? PORTFOLIO_DATA.socialsSection.items.find(
        (item) => item.id === copyFeedback.id && Boolean(item.copyValue)
      )
    : null;

  return (
    <div
      data-visible={isActive ? 'true' : 'false'}
      className="section-reveal mx-auto w-full max-w-[1160px]"
    >
      {/* Editorial Header */}
      <div className="pb-8 sm:pb-10">
        <h2 className="font-display text-[clamp(2.4rem,6vw,4.25rem)] leading-[1.04] font-normal tracking-[-0.025em] text-ink">
          {PORTFOLIO_DATA.socialsSection.title[language]}
        </h2>
      </div>

      {/* Full-Width Open-Canvas Interactive Editorial Rows */}
      <div className="border-t border-hairline/25">
        {PORTFOLIO_DATA.socialsSection.items.map((item) => {
          const isSpotlight = highlightedSocialId === item.id;
          const icon = SOCIAL_ICONS[item.id] ?? SOCIAL_ICONS.discord;
          const handleMobileHide =
            item.kind === 'link' && item.copyValue ? 'md:hidden' : 'sm:hidden';
          const rowChrome = (
            <>
              <span aria-hidden="true" className="editorial-row-curtain pointer-events-none" />
              <span aria-hidden="true" className="editorial-row-rule" />
              <div className="relative z-10 flex min-w-0 items-center gap-4 sm:gap-6">
                <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-hairline/65 text-ink transition-colors duration-200 group-hover:border-accent-text group-hover:text-accent-text">
                  {icon}
                </span>
                <div className="min-w-0">
                  <p className="editorial-row-title font-display text-[clamp(1.65rem,3.6vw,2.75rem)] leading-[1.08] font-normal tracking-[-0.02em] text-ink">
                    {item.label}
                  </p>
                  <p
                    className={cn(
                      'mt-1 truncate font-mono text-xs tracking-[0.02em] text-muted',
                      handleMobileHide
                    )}
                  >
                    {item.handle}
                  </p>
                </div>
              </div>
            </>
          );

          if (item.kind === 'link' && item.copyValue) {
            const isMailto = item.href.startsWith('mailto:');
            const copyValue = item.copyValue;
            const isEmailCopied =
              copyFeedback?.id === item.id && copyFeedback.status === 'copied';
            const copyText = isEmailCopied
              ? (item.copiedLabel?.[language] ?? 'Copied')
              : (item.copyLabel?.[language] ?? 'Copy');

            return (
              <div
                key={item.id}
                data-spotlight={isSpotlight ? 'true' : 'false'}
                className={cn(
                  'editorial-social-row editorial-social-row-split group relative flex w-full flex-wrap items-center justify-between gap-4 border-b border-hairline/25 px-2 py-5 text-left md:flex-nowrap sm:px-4 sm:py-6',
                  isSpotlight && 'editorial-social-row-spotlight'
                )}
              >
                {rowChrome}

                <div className="relative z-10 flex flex-wrap items-center gap-2 md:flex-nowrap sm:gap-3">
                  <span className="hidden font-mono text-sm tracking-[0.02em] text-muted transition-colors duration-200 group-hover:text-ink md:mr-3 md:inline">
                    {item.handle}
                  </span>
                  <a
                    href={item.href}
                    target={isMailto ? undefined : '_blank'}
                    rel={isMailto ? undefined : 'noopener noreferrer'}
                    aria-label={`${item.label} (${item.handle}) ${item.actionLabel[language]}`}
                    className="roll-trigger folio-btn editorial-split-cta inline-flex min-h-[44px] items-center gap-2 rounded-[10px] bg-accent-fill px-4 text-xs font-semibold text-on-accent hover:bg-accent-hover sm:px-5 sm:text-[13px]"
                  >
                    <RollingText text={item.actionLabel[language]} />
                    {DIAGONAL_ARROW_ICON}
                  </a>
                  <button
                    type="button"
                    onClick={() => void handleCopyItem(item.id, copyValue)}
                    aria-label={`${copyText} ${item.handle}`}
                    className={cn(
                      'hit-44 roll-trigger folio-btn inline-flex min-h-[44px] min-w-[104px] items-center justify-center gap-2 rounded-[10px] border px-3.5 text-xs font-medium sm:px-4 sm:text-[13px]',
                      isEmailCopied
                        ? 'border-accent-fill bg-accent-fill font-semibold text-on-accent'
                        : 'border-interactive text-ink hover:border-accent-text hover:text-accent-text'
                    )}
                  >
                    {isEmailCopied ? CHECK_ICON : COPY_ICON}
                    <RollingText text={copyText} />
                  </button>
                </div>
              </div>
            );
          }

          if (item.kind === 'link') {
            const isMailto = item.href.startsWith('mailto:');
            return (
              <a
                key={item.id}
                href={item.href}
                target={isMailto ? undefined : '_blank'}
                rel={isMailto ? undefined : 'noopener noreferrer'}
                aria-label={`${item.label} (${item.handle}) ${item.actionLabel[language]}`}
                data-spotlight={isSpotlight ? 'true' : 'false'}
                className={cn(
                  'roll-trigger editorial-social-row group relative flex w-full items-center justify-between gap-4 border-b border-hairline/25 px-2 py-5 text-left sm:px-4 sm:py-6',
                  isSpotlight && 'editorial-social-row-spotlight'
                )}
              >
                {rowChrome}

                <div className="relative z-10 flex shrink-0 items-center gap-5 sm:gap-8">
                  <span className="hidden font-mono text-sm tracking-[0.02em] text-muted transition-colors duration-200 group-hover:text-ink sm:inline">
                    {item.handle}
                  </span>
                  <span className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] border border-interactive px-4 text-xs font-medium text-ink transition-colors duration-200 group-hover:border-accent-fill group-hover:bg-accent-fill group-hover:text-on-accent sm:px-5 sm:text-[13px]">
                    <RollingText text={item.actionLabel[language]} />
                    {DIAGONAL_ARROW_ICON}
                  </span>
                </div>
              </a>
            );
          }

          const isCopied =
            copyFeedback?.id === item.id && copyFeedback.status === 'copied';
          const actionText = isCopied
            ? item.copiedLabel[language]
            : item.actionLabel[language];

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => void handleCopyItem(item.id, item.copyValue)}
              aria-label={`${item.label} (${item.handle}) ${actionText}`}
              data-spotlight={isSpotlight ? 'true' : 'false'}
              className={cn(
                'roll-trigger editorial-social-row group relative flex w-full items-center justify-between gap-4 border-b border-hairline/25 px-2 py-5 text-left sm:px-4 sm:py-6',
                isSpotlight && 'editorial-social-row-spotlight'
              )}
            >
              <span aria-hidden="true" className="editorial-row-curtain pointer-events-none" />
              <span aria-hidden="true" className="editorial-row-rule" />

              <div className="relative z-10 flex min-w-0 items-center gap-4 sm:gap-6">
                <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-hairline/65 text-ink transition-colors duration-200 group-hover:border-accent-text group-hover:text-accent-text">
                  {icon}
                </span>
                <div className="min-w-0">
                  <p className="editorial-row-title font-display text-[clamp(1.65rem,3.6vw,2.75rem)] leading-[1.08] font-normal tracking-[-0.02em] text-ink">
                    {item.label}
                  </p>
                  <p className="mt-1 truncate font-mono text-xs tracking-[0.02em] text-muted sm:hidden">
                    {item.handle}
                  </p>
                </div>
              </div>

              <div className="relative z-10 flex shrink-0 items-center gap-5 sm:gap-8">
                <span className="hidden font-mono text-sm tracking-[0.02em] text-muted transition-colors duration-200 group-hover:text-ink sm:inline">
                  {item.handle}
                </span>
                <span
                  className={cn(
                    'inline-flex min-h-[44px] items-center gap-2 rounded-[10px] border px-4 text-xs font-medium transition-colors duration-200 sm:px-5 sm:text-[13px]',
                    isCopied
                      ? 'border-accent-fill bg-accent-fill font-semibold text-on-accent'
                      : 'border-interactive text-ink group-hover:border-accent-fill group-hover:bg-accent-fill group-hover:text-on-accent'
                  )}
                >
                  {isCopied ? CHECK_ICON : COPY_ICON}
                  <RollingText text={actionText} />
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <p
        role="status"
        aria-live="polite"
        className="mt-4 min-h-[20px] text-xs font-medium text-accent-text"
      >
        {copyFeedback?.status === 'copied'
          ? (feedbackItem?.copiedAnnouncement?.[language] ?? '')
          : copyFeedback?.status === 'failed'
            ? (feedbackItem?.failedLabel?.[language] ?? '')
            : ''}
      </p>

      {/* Quiet editorial closing footer */}
      <footer className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-hairline/25 pt-5 text-xs text-muted sm:mt-8 lg:pl-24 lg:pr-16">
        <span>{PORTFOLIO_DATA.socialsSection.footerCredit[language]}</span>
        <button
          type="button"
          onClick={onBackToTop}
          className="hit-44 folio-btn inline-flex min-h-[40px] items-center gap-1.5 rounded-[10px] px-2.5 text-xs font-medium text-accent-text hover:text-ink"
        >
          <span>{PORTFOLIO_DATA.socialsSection.backToTopLabel[language]}</span>
          {ARROW_UP_ICON}
        </button>
      </footer>
    </div>
  );
});
