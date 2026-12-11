import { memo, type CSSProperties } from 'react';
import { cn } from '../04-core/cn';

interface RollingTextProps {
  text: string;
  className?: string;
  lang?: string;
}

export const RollingText = memo(function RollingText({
  text,
  className,
  lang,
}: RollingTextProps) {
  const chars = Array.from(text);

  return (
    <span className={cn('rolling-text relative inline-flex overflow-hidden align-middle', className)}>
      <span lang={lang} className="sr-only">
        {text}
      </span>

      <span aria-hidden="true" className="rolling-text-track rolling-text-primary inline-flex">
        {chars.map((char, idx) => (
          <span
            key={`a-${idx}`}
            className="rolling-char inline-block whitespace-pre"
            style={{ '--roll-delay': `${Math.min(idx * 16, 180)}ms` } as CSSProperties}
          >
            {char}
          </span>
        ))}
      </span>

      <span
        aria-hidden="true"
        className="rolling-text-track rolling-text-clone pointer-events-none absolute inset-0 inline-flex"
      >
        {chars.map((char, idx) => (
          <span
            key={`b-${idx}`}
            className="rolling-char inline-block whitespace-pre"
            style={{ '--roll-delay': `${Math.min(idx * 16, 180)}ms` } as CSSProperties}
          >
            {char}
          </span>
        ))}
      </span>
    </span>
  );
});
