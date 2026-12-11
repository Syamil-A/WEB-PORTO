import {
  memo,
  useCallback,
  useRef,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { cn } from '../04-core/cn';
import { canUseFineHoverMotion } from '../04-core/storage';

interface TiltFrameProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
}

export const TiltFrame = memo(function TiltFrame({
  children,
  className,
  maxTilt = 4.2,
}: TiltFrameProps) {
  const frameRef = useRef<HTMLDivElement | null>(null);

  const handleMouseMove = useCallback(
    (event: MouseEvent<HTMLDivElement>) => {
      if (!canUseFineHoverMotion()) return;
      const el = frameRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;
      const rotY = (px - 0.5) * 2 * maxTilt;
      const rotX = (0.5 - py) * 2 * maxTilt;

      el.style.setProperty('--tilt-rx', `${rotX.toFixed(2)}deg`);
      el.style.setProperty('--tilt-ry', `${rotY.toFixed(2)}deg`);
      el.style.setProperty('--sheen-x', `${(px * 100).toFixed(1)}%`);
      el.style.setProperty('--sheen-y', `${(py * 100).toFixed(1)}%`);
      el.dataset.tilting = 'true';
    },
    [maxTilt]
  );

  const handleMouseLeave = useCallback(() => {
    const el = frameRef.current;
    if (!el) return;
    el.style.setProperty('--tilt-rx', '0deg');
    el.style.setProperty('--tilt-ry', '0deg');
    el.dataset.tilting = 'false';
  }, []);

  return (
    <div
      className="folio-tilt-stage size-full"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div
        ref={frameRef}
        data-tilting="false"
        className={cn('folio-tilt-surface relative', className)}
      >
        {children}
        <span aria-hidden="true" className="folio-tilt-sheen pointer-events-none" />
      </div>
    </div>
  );
});
