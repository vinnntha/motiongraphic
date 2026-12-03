import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { BROOKLYN_PALETTE } from '../../theme/brooklynPalette';
import { BLOOM_EASE } from '../../utils/motion';

interface LightLeakOverlayProps {
  intensity?: number; // 0..1
}

/**
 * Slow, organic golden-hour & dusty-rose analog light leaks that breathe softly
 * and flare gently across scene transitions like 16mm daylight-loading fogging.
 */
export const LightLeakOverlay: React.FC<LightLeakOverlayProps> = ({
  intensity = 0.78,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Slow organic breathing wave + gentle flares near transitions (8s, 18s, 25s)
  const slowWave = 0.5 + 0.5 * Math.sin(t * 0.42 - 0.8);
  const secondaryWave = 0.5 + 0.5 * Math.cos(t * 0.27 + 1.1);

  const flareAt8s = interpolate(frame, [215, 240, 270], [0, 0.55, 0], {
    easing: BLOOM_EASE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const flareAt18s = interpolate(frame, [515, 540, 568], [0, 0.48, 0], {
    easing: BLOOM_EASE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const flareAt25s = interpolate(frame, [725, 750, 778], [0, 0.42, 0], {
    easing: BLOOM_EASE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Fade out leaks smoothly at final fade-to-black (28.5s -> 30s)
  const endFade = interpolate(frame, [850, 892], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const transitionBoost = Math.max(flareAt8s, flareAt18s, flareAt25s);
  const masterOpacity = intensity * endFade;

  const leak1DriftX = Math.sin(t * 0.24) * 90;
  const leak1DriftY = Math.cos(t * 0.19) * 110;
  const leak2DriftX = Math.cos(t * 0.21) * 80;
  const leak2DriftY = Math.sin(t * 0.17) * 120;

  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        mixBlendMode: 'screen',
        opacity: masterOpacity,
        overflow: 'hidden',
      }}
    >
      {/* Top-right golden amber sun-flare leak */}
      <div
        style={{
          position: 'absolute',
          top: -260 + leak1DriftY,
          right: -240 + leak1DriftX,
          width: 980,
          height: 1120,
          borderRadius: '50%',
          background: `radial-gradient(circle at 55% 45%, ${BROOKLYN_PALETTE.goldenHourSun}55 0%, ${BROOKLYN_PALETTE.goldenHourAmber}35 28%, ${BROOKLYN_PALETTE.warmSepia}18 54%, transparent 76%)`,
          filter: 'blur(42px)',
          opacity: 0.26 + slowWave * 0.24 + transitionBoost * 0.5,
        }}
      />

      {/* Left-edge warm dusty rose + sepia film fog */}
      <div
        style={{
          position: 'absolute',
          bottom: 140 + leak2DriftY,
          left: -320 + leak2DriftX,
          width: 820,
          height: 1200,
          borderRadius: '50%',
          background: `radial-gradient(ellipse at 45% 50%, ${BROOKLYN_PALETTE.dustyRose}44 0%, ${BROOKLYN_PALETTE.goldenHourAmber}26 36%, transparent 72%)`,
          filter: 'blur(54px)',
          opacity: 0.18 + secondaryWave * 0.2 + transitionBoost * 0.35,
        }}
      />

      {/* Horizontal warm celluloid halation streak during scene transitions */}
      {transitionBoost > 0.01 && (
        <div
          style={{
            position: 'absolute',
            top: '36%',
            left: -120,
            right: -120,
            height: 440,
            background: `linear-gradient(90deg, transparent 0%, ${BROOKLYN_PALETTE.goldenHourAmber}38 30%, ${BROOKLYN_PALETTE.creamyOffWhite}28 52%, ${BROOKLYN_PALETTE.dustyRose}30 74%, transparent 100%)`,
            filter: 'blur(64px)',
            opacity: transitionBoost * 0.72,
            transform: `rotate(-8deg) scaleY(${0.8 + transitionBoost * 0.4})`,
          }}
        />
      )}
    </AbsoluteFill>
  );
};
