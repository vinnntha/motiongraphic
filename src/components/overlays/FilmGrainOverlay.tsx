import React, { useMemo } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { BROOKLYN_PALETTE } from '../../theme/brooklynPalette';
import { seededRandom } from '../../utils/motion';

interface FilmGrainOverlayProps {
  intensity?: number; // 0..1
}

/**
 * Generates a deterministic 256x256 warm-toned 16mm/Super 8 emulsion noise texture once.
 * Moving its offset on a 15fps cadence creates authentic organic film grain with near-zero CPU cost.
 */
function createDeterministicGrainDataUrl(): string {
  if (typeof document === 'undefined') {
    return '';
  }
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const img = ctx.createImageData(size, size);
  const data = img.data;

  for (let i = 0; i < size * size; i++) {
    // Average two uniform randoms for softer Gaussian-like film grain distribution
    const r1 = seededRandom(i * 1.13 + 7);
    const r2 = seededRandom(i * 2.71 + 31);
    const grain = ((r1 + r2) * 0.5 - 0.5) * 145 + 128;

    const idx = i * 4;
    // Slight warm sepia bias in highlights/midtones
    data[idx] = Math.min(255, Math.max(0, grain + 8));
    data[idx + 1] = Math.min(255, Math.max(0, grain + 2));
    data[idx + 2] = Math.min(255, Math.max(0, grain - 8));
    data[idx + 3] = 255;
  }

  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL('image/png');
}

export const FilmGrainOverlay: React.FC<FilmGrainOverlayProps> = ({
  intensity = 0.72,
}) => {
  const frame = useCurrentFrame();
  // 15fps grain cadence feels distinctly like 16mm / Super 8 celluloid
  const grainTick = Math.floor(frame / 2);

  const grainDataUrl = useMemo(() => createDeterministicGrainDataUrl(), []);

  const offsetX = Math.round((seededRandom(grainTick * 17 + 3) - 0.5) * 240);
  const offsetY = Math.round((seededRandom(grainTick * 29 + 11) - 0.5) * 240);
  const rotation = (Math.floor(seededRandom(grainTick * 43) * 4) * 90) % 360;

  // Gate weave (subtle sub-pixel film transport drift)
  const gateWeaveX = Math.sin(frame * 0.37) * 0.65 + (seededRandom(grainTick * 7) - 0.5) * 0.4;
  const gateWeaveY = Math.cos(frame * 0.29) * 0.55;

  // Occasional subtle 16mm vertical scratch & dust specks
  const showScratch = seededRandom(grainTick * 97 + 5) > 0.72;
  const scratchX = 120 + seededRandom(grainTick * 53 + 19) * 840;
  const scratchOpacity = (0.04 + seededRandom(grainTick * 61) * 0.06) * intensity;

  const dustSpecks = useMemo(() => {
    const count = 6;
    const specks: Array<{ x: number; y: number; r: number; opacity: number; dark: boolean }> = [];
    for (let i = 0; i < count; i++) {
      const seed = grainTick * 131 + i * 37;
      if (seededRandom(seed) > 0.58) {
        specks.push({
          x: seededRandom(seed + 1) * 1080,
          y: seededRandom(seed + 2) * 1920,
          r: 0.9 + seededRandom(seed + 3) * 1.9,
          opacity: (0.08 + seededRandom(seed + 4) * 0.14) * intensity,
          dark: seededRandom(seed + 5) > 0.45,
        });
      }
    }
    return specks;
  }, [grainTick, intensity]);

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {/* Warm 16mm sepia color cohesion glaze */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(160deg, ${BROOKLYN_PALETTE.warmSepia}18 0%, transparent 45%, ${BROOKLYN_PALETTE.dustyRose}12 100%)`,
          mixBlendMode: 'soft-light',
        }}
      />

      {/* Organic 16mm / Super 8 emulsion grain */}
      {grainDataUrl ? (
        <AbsoluteFill
          style={{
            opacity: 0.24 * intensity,
            mixBlendMode: 'overlay',
            transform: `translate3d(${gateWeaveX}px, ${gateWeaveY}px, 0)`,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: -280,
              backgroundImage: `url(${grainDataUrl})`,
              backgroundRepeat: 'repeat',
              backgroundSize: '256px 256px',
              transform: `translate3d(${offsetX}px, ${offsetY}px, 0) rotate(${rotation}deg)`,
            }}
          />
        </AbsoluteFill>
      ) : (
        <AbsoluteFill
          style={{
            opacity: 0.14 * intensity,
            mixBlendMode: 'overlay',
            backgroundImage:
              'radial-gradient(rgba(245,239,230,0.22) 1px, transparent 0), radial-gradient(rgba(30,30,36,0.24) 1px, transparent 0)',
            backgroundSize: '4px 4px',
            backgroundPosition: `${offsetX}px ${offsetY}px, ${offsetX + 2}px ${offsetY + 2}px`,
          }}
        />
      )}

      {/* Subtle archival film scratches & emulsion dust motes */}
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0 }}
      >
        {showScratch && (
          <line
            x1={scratchX}
            y1={0}
            x2={scratchX + (seededRandom(grainTick * 19) - 0.5) * 4}
            y2={1920}
            stroke={BROOKLYN_PALETTE.creamyOffWhite}
            strokeWidth={1.1}
            strokeDasharray="160 320 90 540"
            opacity={scratchOpacity}
          />
        )}
        {dustSpecks.map((speck, idx) => (
          <circle
            key={idx}
            cx={speck.x}
            cy={speck.y}
            r={speck.r}
            fill={speck.dark ? BROOKLYN_PALETTE.deepCharcoal : BROOKLYN_PALETTE.creamyOffWhite}
            opacity={speck.opacity}
          />
        ))}
      </svg>
    </AbsoluteFill>
  );
};
