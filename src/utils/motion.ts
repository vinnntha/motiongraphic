import { Easing, interpolate, spring, type SpringConfig } from 'remotion';

/**
 * High-damping spring configurations for floating, dreamy, non-rigid motion.
 */
export const DREAMY_SPRING: Partial<SpringConfig> = {
  damping: 32,
  stiffness: 42,
  mass: 1.45,
};

export const VELVET_SPRING: Partial<SpringConfig> = {
  damping: 40,
  stiffness: 34,
  mass: 1.9,
};

export const SOFT_MECHANICAL_SPRING: Partial<SpringConfig> = {
  damping: 26,
  stiffness: 95,
  mass: 0.85,
};

/**
 * Smooth cubic-bezier curves tuned for 16mm dreamy pacing.
 */
export const SILK_EASE = Easing.bezier(0.22, 1, 0.36, 1);
export const DRIFT_EASE = Easing.bezier(0.37, 0, 0.63, 1);
export const BLOOM_EASE = Easing.bezier(0.16, 1, 0.3, 1);
export const TAPE_EASE = Easing.bezier(0.45, 0.05, 0.55, 0.95);

export function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function silkInterpolate(
  frame: number,
  inputRange: [number, number],
  outputRange: [number, number],
  easing = SILK_EASE
): number {
  return interpolate(frame, inputRange, outputRange, {
    easing,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
}

export function dreamySpring(
  frame: number,
  fps: number,
  delayFrames = 0,
  config: Partial<SpringConfig> = DREAMY_SPRING
): number {
  return spring({
    frame: Math.max(0, frame - delayFrames),
    fps,
    config,
  });
}

/**
 * Deterministic PRNG for repeatable 16mm grain, dust specks, and projector flicker.
 */
export function seededRandom(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453123;
  return x - Math.floor(x);
}

/**
 * Slow dream-pop / indie-jazz beat envelope synced to BPM.
 * Produces a gentle, swaying pulse (soft attack, long melancholic decay) in [0..1].
 */
export function beatEnvelope(frame: number, fps: number, bpm = 74): number {
  const seconds = frame / fps;
  const beatsPerSecond = bpm / 60;
  const beatPhase = (seconds * beatsPerSecond) % 1;
  const barSway = 0.5 + 0.5 * Math.sin(seconds * beatsPerSecond * Math.PI * 0.5);

  // Smooth rounded swell + gentle exponential tail (no harsh EDM spike)
  const attack = Math.min(1, beatPhase / 0.18);
  const decay = Math.exp(-Math.max(0, beatPhase - 0.18) * 3.1);
  const pulse = attack * decay;

  return clamp(0.28 + pulse * 0.52 + barSway * 0.2, 0, 1);
}

/**
 * Generates a mathematically smooth multi-segment cubic Bezier SVG path
 * for curling coffee / incense smoke ribbons.
 */
export function buildBezierSmokePath(params: {
  originX: number;
  originY: number;
  height: number;
  segments: number;
  timeSec: number;
  amplitude: number;
  phaseOffset: number;
  driftX?: number;
}): string {
  const {
    originX,
    originY,
    height,
    segments,
    timeSec,
    amplitude,
    phaseOffset,
    driftX = 0,
  } = params;

  const stepY = height / segments;
  const points: Array<{ x: number; y: number }> = [];

  for (let i = 0; i <= segments; i++) {
    const progress = i / segments;
    const y = originY - i * stepY;
    // Smoke widens and curls softly as it rises
    const envelope = Math.sin(progress * Math.PI * 0.92) * (0.35 + progress * 0.95);
    const wave1 = Math.sin(progress * 5.2 - timeSec * 1.45 + phaseOffset);
    const wave2 = Math.cos(progress * 8.4 - timeSec * 0.95 + phaseOffset * 1.7) * 0.42;
    const x = originX + driftX * progress + (wave1 + wave2) * amplitude * envelope;
    points.push({ x, y });
  }

  let path = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const curr = points[i];
    const next = points[i + 1];
    const midY = (curr.y + next.y) * 0.5;
    // Continuous vertical tangent cubic Bezier handles
    const c1x = curr.x;
    const c1y = midY;
    const c2x = next.x;
    const c2y = midY;
    path += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${next.x.toFixed(2)} ${next.y.toFixed(2)}`;
  }

  return path;
}
