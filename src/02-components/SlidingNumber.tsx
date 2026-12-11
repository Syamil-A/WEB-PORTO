import { memo, type CSSProperties } from 'react';
import { cn } from '../04-core/cn';

interface SlidingNumberProps {
  value: number;
  padLength?: number;
  className?: string;
}

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

export const SlidingNumber = memo(function SlidingNumber({
  value,
  padLength = 2,
  className,
}: SlidingNumberProps) {
  const formatted = String(Math.max(0, Math.floor(value))).padStart(padLength, '0');
  const chars = Array.from(formatted);

  return (
    <span
      className={cn(
        'inline-flex items-baseline tabular-nums leading-none',
        className
      )}
    >
      <span className="sr-only">{formatted}</span>
      <span aria-hidden="true" className="inline-flex">
        {chars.map((ch, idx) => {
          const digit = Number.parseInt(ch, 10);
          if (Number.isNaN(digit)) {
            return (
              <span key={`sep-${idx}`} className="inline-block">
                {ch}
              </span>
            );
          }

          return (
            <span
              key={`col-${idx}`}
              className="sliding-digit-window relative inline-block h-[1.08em] overflow-hidden align-baseline"
            >
              <span
                className="sliding-digit-column flex flex-col"
                style={{ '--digit': digit } as CSSProperties}
              >
                {DIGITS.map((d) => (
                  <span
                    key={d}
                    className="flex h-[1.08em] items-center justify-center px-[0.06em]"
                  >
                    {d}
                  </span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
});
