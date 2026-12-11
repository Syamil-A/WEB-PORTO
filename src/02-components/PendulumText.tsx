import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  type CSSProperties,
  type PointerEvent,
} from 'react';
import { cn } from '../04-core/cn';
import { prefersReducedMotion } from '../04-core/storage';

interface PendulumSegment {
  text: string;
  className?: string;
}

interface PendulumTextProps {
  segments: PendulumSegment[];
  maxAngle?: number;
  showStrings?: boolean;
  waveTriggerKey?: number;
  className?: string;
}

interface CharMeta {
  id: number;
  char: string;
  isSpace: boolean;
  segmentClass?: string;
  restAngle: number;
  stringLength: number;
  stiffness: number;
  damping: number;
}

interface CharBody {
  angle: number;
  velocity: number;
}

// Subtle deterministic per-letter resting tilts, thread lengths, and pendulum frequencies
const REST_ANGLES = [-1.4, 0.9, -0.7, 1.5, -1.1, 0, 1.3, -1.2, 0.8, -1.5, 1.1, -0.8];
const STRING_LENGTHS = [24, 30, 22, 28, 25, 24, 29, 23, 31, 26, 22, 27];
const STIFFNESS_VALUES = [28, 24, 32, 22, 27, 26, 23, 31, 25, 29, 22, 30];
const DAMPING_VALUES = [2.25, 2.05, 2.4, 1.95, 2.2, 2.15, 2.0, 2.35, 2.1, 2.25, 1.95, 2.3];

export const PendulumText = memo(function PendulumText({
  segments,
  maxAngle = 19,
  showStrings = true,
  waveTriggerKey = 0,
  className = '',
}: PendulumTextProps) {
  const fullText = useMemo(
    () => segments.map((seg) => seg.text).join(' '),
    [segments]
  );

  const chars = useMemo<CharMeta[]>(() => {
    const result: CharMeta[] = [];
    let idx = 0;

    segments.forEach((seg, segIndex) => {
      if (segIndex > 0) {
        result.push({
          id: idx,
          char: ' ',
          isSpace: true,
          restAngle: 0,
          stringLength: 24,
          stiffness: 26,
          damping: 2.2,
        });
        idx += 1;
      }

      for (const ch of Array.from(seg.text)) {
        result.push({
          id: idx,
          char: ch,
          isSpace: ch === ' ',
          segmentClass: seg.className,
          restAngle: REST_ANGLES[idx % REST_ANGLES.length],
          stringLength: STRING_LENGTHS[idx % STRING_LENGTHS.length],
          stiffness: STIFFNESS_VALUES[idx % STIFFNESS_VALUES.length],
          damping: DAMPING_VALUES[idx % DAMPING_VALUES.length],
        });
        idx += 1;
      }
    });

    return result;
  }, [segments]);

  const slotRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const charRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const bodiesRef = useRef<CharBody[]>([]);
  const lastWeightsRef = useRef<number[]>([]);
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number>(0);
  const lastPointerXRef = useRef<number | null>(null);
  const lastHoverTimeRef = useRef<Record<number, number>>({});

  // Initialize continuous physical bodies for each character
  useEffect(() => {
    const reduced = prefersReducedMotion();
    bodiesRef.current = chars.map((c) => ({
      angle: reduced ? 0 : c.restAngle,
      velocity: 0,
    }));
    lastWeightsRef.current = chars.map(() => 400);

    chars.forEach((c, idx) => {
      const el = charRefs.current[idx];
      if (!el || c.isSpace) return;
      el.style.transform = `rotate(${(reduced ? 0 : c.restAngle).toFixed(2)}deg)`;
    });
  }, [chars]);

  const startPhysicsLoop = useCallback(() => {
    if (rafRef.current !== null || prefersReducedMotion()) return;
    lastFrameRef.current = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.004, (now - lastFrameRef.current) / 1000));
      lastFrameRef.current = now;

      let anyMoving = false;
      const bodies = bodiesRef.current;

      for (let i = 0; i < chars.length; i += 1) {
        const meta = chars[i];
        const body = bodies[i];
        const el = charRefs.current[i];
        if (!meta || meta.isSpace || !body || !el) continue;

        const displacement = body.angle - meta.restAngle;
        const accel = -meta.stiffness * displacement - meta.damping * body.velocity;

        body.velocity += accel * dt;
        body.angle += body.velocity * dt;

        // Soft physical clamp so rapid clicks stay expressive and legible
        const clampLimit = maxAngle * 1.45;
        if (body.angle > meta.restAngle + clampLimit) {
          body.angle = meta.restAngle + clampLimit;
          body.velocity *= -0.25;
        } else if (body.angle < meta.restAngle - clampLimit) {
          body.angle = meta.restAngle - clampLimit;
          body.velocity *= -0.25;
        }

        if (
          Math.abs(body.angle - meta.restAngle) > 0.04 ||
          Math.abs(body.velocity) > 0.1
        ) {
          anyMoving = true;
          el.style.transform = `rotate(${body.angle.toFixed(2)}deg)`;
        } else if (body.angle !== meta.restAngle || body.velocity !== 0) {
          body.angle = meta.restAngle;
          body.velocity = 0;
          el.style.transform = `rotate(${meta.restAngle.toFixed(2)}deg)`;
        }
      }

      if (anyMoving) {
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = window.requestAnimationFrame(step);
  }, [chars, maxAngle]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  // Gentle organic entrance sway on initial load
  useEffect(() => {
    if (prefersReducedMotion()) return;

    const timer = window.setTimeout(() => {
      const bodies = bodiesRef.current;
      chars.forEach((c, idx) => {
        if (c.isSpace || !bodies[idx]) return;
        const dir = idx % 2 === 0 ? 1 : -1;
        bodies[idx].velocity += dir * (38 + (idx % 3) * 10);
      });
      startPhysicsLoop();
    }, 220);

    return () => window.clearTimeout(timer);
  }, [chars, startPhysicsLoop]);

  // External wave trigger (used when mascot playfully swings the Home title)
  useEffect(() => {
    if (waveTriggerKey <= 0 || prefersReducedMotion()) return;
    const bodies = bodiesRef.current;
    chars.forEach((c, idx) => {
      if (c.isSpace || !bodies[idx]) return;
      const dir = idx % 2 === 0 ? 1 : -1;
      bodies[idx].velocity += dir * (maxAngle * 5.4 + (idx % 3) * 14);
    });
    startPhysicsLoop();
  }, [chars, maxAngle, startPhysicsLoop, waveTriggerKey]);

  // Batched DOM read-then-write prevents 12x forced synchronous reflows per pointermove (js-batch-dom-css)
  const updateProximityWeight = useCallback(
    (clientX: number | null, clientY: number | null) => {
      if (prefersReducedMotion()) return;
      const lastWeights = lastWeightsRef.current;

      if (clientX === null || clientY === null) {
        for (let i = 0; i < chars.length; i += 1) {
          const meta = chars[i];
          const charEl = charRefs.current[i];
          if (!meta || meta.isSpace || !charEl) continue;
          if (lastWeights[i] !== 400) {
            lastWeights[i] = 400;
            charEl.style.fontVariationSettings = "'wght' 400";
          }
        }
        return;
      }

      const radius = 155;
      const nextWeights: number[] = new Array(chars.length);

      // Phase 1: Batch all layout reads before any style writes
      for (let i = 0; i < chars.length; i += 1) {
        const meta = chars[i];
        const slotEl = slotRefs.current[i];
        if (!meta || meta.isSpace || !slotEl) {
          nextWeights[i] = 400;
          continue;
        }
        const rect = slotEl.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dist = Math.hypot(clientX - cx, clientY - cy);
        const proximity = Math.max(0, 1 - dist / radius);
        nextWeights[i] = Math.round(400 + proximity * proximity * 145);
      }

      // Phase 2: Batch style writes only for characters whose weight changed
      for (let i = 0; i < chars.length; i += 1) {
        const meta = chars[i];
        const charEl = charRefs.current[i];
        if (!meta || meta.isSpace || !charEl) continue;
        const weight = nextWeights[i];
        if (lastWeights[i] !== weight) {
          lastWeights[i] = weight;
          charEl.style.fontVariationSettings = `'wght' ${weight}`;
        }
      }
    },
    [chars]
  );

  const handleContainerPointerMove = useCallback(
    (event: PointerEvent<HTMLHeadingElement>) => {
      lastPointerXRef.current = event.clientX;
      if (event.pointerType === 'mouse') {
        updateProximityWeight(event.clientX, event.clientY);
      }
    },
    [updateProximityWeight]
  );

  const handleContainerPointerLeave = useCallback(() => {
    lastPointerXRef.current = null;
    updateProximityWeight(null, null);
  }, [updateProximityWeight]);

  const handleCharPointerEnter = useCallback(
    (charIdx: number, event: PointerEvent<HTMLSpanElement>) => {
      if (prefersReducedMotion()) return;
      const now = performance.now();
      const prevTime = lastHoverTimeRef.current[charIdx] ?? 0;
      if (now - prevTime < 90) return;
      lastHoverTimeRef.current[charIdx] = now;

      const body = bodiesRef.current[charIdx];
      const slotEl = slotRefs.current[charIdx];
      if (!body) return;

      let direction = 1;
      let speedBoost = 1;

      if (lastPointerXRef.current !== null) {
        const vx = event.clientX - lastPointerXRef.current;
        if (Math.abs(vx) > 0.5) {
          direction = vx > 0 ? 1 : -1;
          speedBoost = Math.min(1.25, 0.85 + Math.abs(vx) * 0.015);
        } else if (slotEl) {
          const rect = slotEl.getBoundingClientRect();
          direction = event.clientX < rect.left + rect.width / 2 ? 1 : -1;
        }
      } else if (slotEl) {
        const rect = slotEl.getBoundingClientRect();
        direction = event.clientX < rect.left + rect.width / 2 ? 1 : -1;
      }

      lastPointerXRef.current = event.clientX;
      // Add smooth velocity impulse (never resets current angle -> zero snapping)
      const baseImpulse = maxAngle * 5.8;
      body.velocity += direction * baseImpulse * speedBoost;
      startPhysicsLoop();
    },
    [maxAngle, startPhysicsLoop]
  );

  // Clicking injects a continuous radial velocity wave from the point of contact
  const handleContainerPointerDown = useCallback(
    (event: PointerEvent<HTMLHeadingElement>) => {
      if (prefersReducedMotion()) return;
      const clickX = event.clientX;
      const bodies = bodiesRef.current;
      const baseImpulse = maxAngle * 6.8;

      for (let i = 0; i < chars.length; i += 1) {
        const c = chars[i];
        const body = bodies[i];
        const slotEl = slotRefs.current[i];
        if (!c || c.isSpace || !body || !slotEl) continue;

        const rect = slotEl.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const dist = centerX - clickX;
        const dir = dist >= 0 ? 1 : -1;

        const falloff = Math.max(0.28, 1 - Math.abs(dist) / 480);
        body.velocity += dir * baseImpulse * falloff;
      }

      startPhysicsLoop();
    },
    [chars, maxAngle, startPhysicsLoop]
  );

  return (
    <h1
      aria-label={fullText}
      onPointerMove={handleContainerPointerMove}
      onPointerLeave={handleContainerPointerLeave}
      onPointerDown={handleContainerPointerDown}
      className={cn('pendulum-heading relative select-none', className)}
    >
      <span className="sr-only">{fullText}</span>
      {chars.map((item, idx) => {
        if (item.isSpace) {
          return (
            <span
              key={item.id}
              aria-hidden="true"
              className="inline-block w-[0.34em]"
            >
              &nbsp;
            </span>
          );
        }

        const style = {
          '--pendulum-rest': `${item.restAngle}deg`,
          '--pendulum-pivot': `-${item.stringLength}px`,
          '--pendulum-string': `${item.stringLength}px`,
        } as CSSProperties;

        return (
          <span
            key={item.id}
            ref={(el) => {
              slotRefs.current[idx] = el;
            }}
            aria-hidden="true"
            onPointerEnter={(event) => handleCharPointerEnter(idx, event)}
            className="pendulum-char-slot"
          >
            <span
              ref={(el) => {
                charRefs.current[idx] = el;
              }}
              data-strings={showStrings ? 'true' : 'false'}
              style={style}
              className={cn('pendulum-char', item.segmentClass)}
            >
              {item.char}
            </span>
          </span>
        );
      })}
    </h1>
  );
});
