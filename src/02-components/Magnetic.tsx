import {
  memo,
  useCallback,
  useRef,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { cn } from '../04-core/cn';
import { canUseFineHoverMotion } from '../04-core/storage';

interface MagneticProps {
  children: ReactNode;
  className?: string;
  strength?: number;
  maxOffset?: number;
  disabled?: boolean;
}

export const Magnetic = memo(function Magnetic({
  children,
  className,
  strength = 0.24,
  maxOffset = 7,
  disabled = false,
}: MagneticProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);

  const handleMouseMove = useCallback(
    (event: MouseEvent<HTMLDivElement>) => {
      if (disabled || !canUseFineHoverMotion()) return;
      const el = wrapRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const relX = event.clientX - (rect.left + rect.width / 2);
      const relY = event.clientY - (rect.top + rect.height / 2);
      const tx = Math.max(-maxOffset, Math.min(maxOffset, relX * strength));
      const ty = Math.max(-maxOffset, Math.min(maxOffset, relY * strength));

      el.style.setProperty('--mag-x', `${tx.toFixed(2)}px`);
      el.style.setProperty('--mag-y', `${ty.toFixed(2)}px`);
    },
    [disabled, maxOffset, strength]
  );

  const handleMouseLeave = useCallback(() => {
    const el = wrapRef.current;
    if (!el) return;
    el.style.setProperty('--mag-x', '0px');
    el.style.setProperty('--mag-y', '0px');
  }, []);

  return (
    <div
      ref={wrapRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={cn('folio-magnetic inline-flex', className)}
    >
      {children}
    </div>
  );
});
