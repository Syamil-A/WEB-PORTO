import { memo, useEffect, useRef } from 'react';
import type { ThemeMode } from '../01-data/portfolio';
import { prefersReducedMotion } from '../04-core/storage';

interface SilkLinesFieldProps {
  theme: ThemeMode;
  isActive: boolean;
  rippleTriggerKey?: number;
}

interface SilkPalette {
  baseRgb: [number, number, number];
  accentRgb: [number, number, number];
  baseAlpha: number;
  accentAlpha: number;
}

interface SilkClickPulse {
  x: number;
  y: number;
  startAt: number;
}

const SILK_STRANDS = [
  { yFrac: 0.36, amp: 15, freq: 0.0052, speed: 0.72, phase: 0.2, width: 1.0, isAccent: false },
  { yFrac: 0.51, amp: 20, freq: 0.0044, speed: 0.85, phase: 1.85, width: 1.35, isAccent: true },
  { yFrac: 0.66, amp: 14, freq: 0.0058, speed: 0.64, phase: 3.4, width: 1.0, isAccent: false },
] as const;

function parseRgbTriplet(raw: string, fallback: [number, number, number]): [number, number, number] {
  const parts = raw
    .trim()
    .split(/[\s,]+/)
    .map((v) => Number(v));
  if (parts.length >= 3 && parts.every((n) => Number.isFinite(n))) {
    return [parts[0], parts[1], parts[2]];
  }
  return fallback;
}

function readSilkPalette(theme: ThemeMode): SilkPalette {
  const styles = window.getComputedStyle(document.documentElement);
  const fallbackBase: [number, number, number] =
    theme === 'dark' ? [248, 245, 240] : [27, 20, 22];
  const fallbackAccent: [number, number, number] =
    theme === 'dark' ? [224, 138, 154] : [110, 31, 47];

  const baseAlphaRaw = Number.parseFloat(styles.getPropertyValue('--silk-base-alpha'));
  const accentAlphaRaw = Number.parseFloat(styles.getPropertyValue('--silk-accent-alpha'));

  return {
    baseRgb: parseRgbTriplet(styles.getPropertyValue('--silk-line-rgb'), fallbackBase),
    accentRgb: parseRgbTriplet(styles.getPropertyValue('--silk-accent-rgb'), fallbackAccent),
    baseAlpha: Number.isFinite(baseAlphaRaw) ? baseAlphaRaw : theme === 'dark' ? 0.14 : 0.15,
    accentAlpha: Number.isFinite(accentAlphaRaw) ? accentAlphaRaw : theme === 'dark' ? 0.38 : 0.36,
  };
}

export const SilkLinesField = memo(function SilkLinesField({
  theme,
  isActive,
  rippleTriggerKey = 0,
}: SilkLinesFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const paletteRef = useRef<SilkPalette | null>(null);
  const pulsesRef = useRef<SilkClickPulse[]>([]);
  const pointerRef = useRef({
    x: -9999,
    y: -9999,
    targetX: -9999,
    targetY: -9999,
    active: 0,
    targetActive: 0,
  });
  const sizeRef = useRef({ width: 0, height: 0, dpr: 1 });
  const isActiveRef = useRef(isActive);
  isActiveRef.current = isActive;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    paletteRef.current = readSilkPalette(theme);
  }, [theme]);

  // Subtle centered elastic pluck when mascot triggers the Home pendulum wave
  useEffect(() => {
    if (rippleTriggerKey <= 0 || prefersReducedMotion()) return;
    const { width, height } = sizeRef.current;
    if (width <= 0 || height <= 0) return;
    pulsesRef.current.push({
      x: width * 0.5,
      y: height * 0.5,
      startAt: performance.now(),
    });
    if (pulsesRef.current.length > 3) {
      pulsesRef.current.shift();
    }
  }, [rippleTriggerKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const sectionEl = canvas.parentElement;
    if (!sectionEl) return;

    const reduced = prefersReducedMotion();
    paletteRef.current = readSilkPalette(theme);

    const resizeCanvas = () => {
      const rect = sectionEl.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      sizeRef.current = { width, height, dpr };
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    };

    const drawFrame = (now: number) => {
      const { width, height, dpr } = sizeRef.current;
      const palette = paletteRef.current;
      if (!palette || width <= 0 || height <= 0) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const ptr = pointerRef.current;
      if (!reduced) {
        ptr.active += (ptr.targetActive - ptr.active) * 0.1;
        if (ptr.targetActive > 0.01) {
          ptr.x += (ptr.targetX - ptr.x) * 0.16;
          ptr.y += (ptr.targetY - ptr.y) * 0.16;
        }
      }

      // Prune finished click pluck waves (> 1400ms)
      const pulses = pulsesRef.current;
      for (let k = pulses.length - 1; k >= 0; k -= 1) {
        if (now - pulses[k].startAt > 1400) {
          pulses.splice(k, 1);
        }
      }

      const [br, bg, bb] = palette.baseRgb;
      const [ar, ag, ab] = palette.accentRgb;
      const t = reduced ? 0 : now * 0.001;
      const steps = width < 640 ? 56 : 84;
      const influenceSigma = width < 640 ? 130 : 210;
      const sigmaSq = influenceSigma * influenceSigma;
      const ampScale = width < 640 ? 0.72 : 1;

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      for (let sIdx = 0; sIdx < SILK_STRANDS.length; sIdx += 1) {
        const strand = SILK_STRANDS[sIdx];
        const baseY = height * strand.yFrac;
        const [r, g, b] = strand.isAccent ? [ar, ag, ab] : [br, bg, bb];
        const alpha = strand.isAccent ? palette.accentAlpha : palette.baseAlpha;

        // Soft horizontal edge fade so lines melt cleanly into the margins
        const grad = ctx.createLinearGradient(0, baseY, width, baseY);
        grad.addColorStop(0, `rgba(${r},${g},${b},0)`);
        grad.addColorStop(0.14, `rgba(${r},${g},${b},${alpha})`);
        grad.addColorStop(0.5, `rgba(${r},${g},${b},${(alpha * 0.82).toFixed(3)})`);
        grad.addColorStop(0.86, `rgba(${r},${g},${b},${alpha})`);
        grad.addColorStop(1, `rgba(${r},${g},${b},0)`);

        ctx.strokeStyle = grad;
        ctx.lineWidth = strand.width;
        ctx.beginPath();

        for (let i = 0; i <= steps; i += 1) {
          const x = (i / steps) * width;
          let y =
            baseY +
            Math.sin(x * strand.freq + t * strand.speed + strand.phase) *
              strand.amp *
              ampScale +
            Math.cos(x * strand.freq * 0.55 - t * strand.speed * 0.6 + strand.phase) *
              (strand.amp * 0.35) *
              ampScale;

          // Smooth elastic pull toward pointer
          if (!reduced && ptr.active > 0.01) {
            const dx = x - ptr.x;
            const envelope = Math.exp(-(dx * dx) / sigmaSq) * ptr.active;
            const dy = ptr.y - baseY;
            const clampedPull = Math.max(-72, Math.min(72, dy * 0.42));
            y += clampedPull * envelope;
          }

          // Damped traveling wave along the string on click
          if (!reduced && pulses.length > 0) {
            for (let k = 0; k < pulses.length; k += 1) {
              const p = pulses[k];
              const elapsed = (now - p.startAt) / 1000;
              const life = Math.max(0, 1 - elapsed / 1.4);
              const distX = Math.abs(x - p.x);
              const waveFront = elapsed * 540;
              const band = Math.exp(-Math.pow((distX - waveFront) / 115, 2));
              const vertProximity = Math.max(0.25, 1 - Math.abs(baseY - p.y) / (height * 0.7));
              const osc = Math.sin(elapsed * 14 - distX * 0.018);
              y += osc * band * life * life * 22 * vertProximity;
            }
          }

          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }

        ctx.stroke();
      }
    };

    resizeCanvas();
    drawFrame(performance.now());

    const handleResize = () => {
      resizeCanvas();
      if (reduced || !isActiveRef.current) {
        drawFrame(performance.now());
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (reduced || !isActiveRef.current) return;
      const rect = sectionEl.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      if (x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
        const ptr = pointerRef.current;
        if (ptr.active < 0.02) {
          ptr.x = x;
          ptr.y = y;
        }
        ptr.targetX = x;
        ptr.targetY = y;
        ptr.targetActive = 1;
      } else {
        pointerRef.current.targetActive = 0;
      }
    };

    const handlePointerLeave = () => {
      pointerRef.current.targetActive = 0;
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (reduced || !isActiveRef.current) return;
      const rect = sectionEl.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      if (x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
        pulsesRef.current.push({ x, y, startAt: performance.now() });
        if (pulsesRef.current.length > 3) {
          pulsesRef.current.shift();
        }
      }
    };

    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    document.addEventListener('pointerleave', handlePointerLeave, { passive: true });

    let rafId: number | null = null;

    const tick = (now: number) => {
      if (!document.hidden && isActiveRef.current) {
        drawFrame(now);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    if (!reduced && isActive) {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [theme, isActive]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 size-full"
    />
  );
});
