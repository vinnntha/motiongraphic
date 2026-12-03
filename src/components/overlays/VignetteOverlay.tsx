import React from 'react';
import { AbsoluteFill } from 'remotion';
import { BROOKLYN_PALETTE } from '../../theme/brooklynPalette';

interface VignetteOverlayProps {
  intensity?: number; // 0..1
}

/**
 * Soft archival perimeter vignette + subtle Super 8 / 16mm rounded film gate corners.
 */
export const VignetteOverlay: React.FC<VignetteOverlayProps> = ({
  intensity = 0.8,
}) => {
  const edgeAlpha = (0.68 * intensity).toFixed(3);
  const midAlpha = (0.24 * intensity).toFixed(3);

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {/* Soft radial charcoal vignette */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 78% 72% at 50% 48%, rgba(30, 30, 36, 0) 42%, rgba(30, 30, 36, ${midAlpha}) 76%, rgba(17, 17, 22, ${edgeAlpha}) 100%)`,
        }}
      />

      {/* Subtle warm sepia edge falloff */}
      <AbsoluteFill
        style={{
          boxShadow: `inset 0 0 120px rgba(30, 30, 36, ${0.55 * intensity}), inset 0 0 36px rgba(196, 154, 108, ${0.12 * intensity})`,
        }}
      />

      {/* Delicate rounded Super 8 film gate corner framing */}
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0 }}
      >
        <defs>
          <mask id="super8-gate-mask">
            <rect width="1080" height="1920" fill="white" />
            <rect x="14" y="14" width="1052" height="1892" rx="34" ry="34" fill="black" />
          </mask>
        </defs>
        <rect
          width="1080"
          height="1920"
          fill={BROOKLYN_PALETTE.obsidianNoir}
          opacity={0.78 * intensity}
          mask="url(#super8-gate-mask)"
        />
      </svg>
    </AbsoluteFill>
  );
};
