import React, { useMemo } from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_CUSTOM_COPY, type CustomizableCopy } from '../../config/composition';
import { BROOKLYN_FONTS, BROOKLYN_PALETTE } from '../../theme/brooklynPalette';
import {
  BLOOM_EASE,
  DRIFT_EASE,
  VELVET_SPRING,
  dreamySpring,
  seededRandom,
  silkInterpolate,
} from '../../utils/motion';

interface Scene4OutroProps {
  copy?: Partial<CustomizableCopy>;
  durationInFrames?: number;
}

/**
 * Scene 4 (00:25 - 00:30)
 * Dreamy closing motif transitioning into fade-to-black with an authentic
 * vintage 16mm film projector shutter flicker, sprocket slip & lamp flash.
 */
export const Scene4Outro: React.FC<Scene4OutroProps> = ({
  copy: copyOverrides,
  durationInFrames = 166,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const copy = { ...DEFAULT_CUSTOM_COPY, ...copyOverrides };
  const timeSec = frame / fps;

  // Smooth dissolve in from Scene 3
  const fadeIn = silkInterpolate(frame, [0, 26], [0, 1], BLOOM_EASE);

  // Title reveal & dreamy drift-away pullback
  const titleSpring = dreamySpring(frame, fps, 12, VELVET_SPRING);
  const pullbackScale = silkInterpolate(frame, [0, 125], [1.05, 0.93], DRIFT_EASE);

  // Content fades softly into darkness before/during projector tail flash
  const contentFadeOut = interpolate(frame, [88, 130], [1, 0], {
    easing: DRIFT_EASE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Vintage projector shutter flicker intensity (ramps up gently around 27.5s)
  const flickerEnvelope = interpolate(frame, [74, 102, 132, 146], [0, 0.85, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const shutterTick = Math.floor(frame * 1.1);
  const shutterPulse = 0.5 + 0.5 * seededRandom(shutterTick * 37 + 13);
  const shutterFlicker = flickerEnvelope * shutterPulse;

  // Film gate slip vertical drift (as end of reel exits gate)
  const gateSlipY = interpolate(frame, [95, 142], [0, -170], {
    easing: BLOOM_EASE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Projector lamp end-of-reel golden/cream flash (peaks around frame 118..126 -> ~28.5s)
  const projectorFlash = interpolate(
    frame,
    [102, 114, 121, 132, 146],
    [0, 0.35, 0.96, 0.42, 0],
    {
      easing: BLOOM_EASE,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );

  // Secondary subtle micro-flash right before final shutter cut
  const microFlash = interpolate(frame, [134, 138, 144], [0, 0.48, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Final velvety fade to pure black by frame 152 (leaving quiet dark tail through frame 166)
  const fadeToBlack = interpolate(frame, [126, 152], [0, 1], {
    easing: DRIFT_EASE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Tiny warm projector bulb filament afterglow fading cleanly to 0 at 30.00s
  const filamentAfterglow = interpolate(
    frame,
    [136, 146, durationInFrames - 2],
    [0, 0.28, 0],
    {
      easing: DRIFT_EASE,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );

  const sprocketHoles = useMemo(() => Array.from({ length: 14 }, (_, i) => i * 145), []);

  return (
    <AbsoluteFill
      style={{
        opacity: fadeIn,
        backgroundColor: BROOKLYN_PALETTE.deepCharcoal,
        overflow: 'hidden',
      }}
    >
      {/* Moody Deep-Charcoal to Faded-Teal Dusk Backdrop */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 48%, ${BROOKLYN_PALETTE.fadedTealDeep}66 0%, ${BROOKLYN_PALETTE.deepCharcoal} 54%, #09090C 100%)`,
          opacity: contentFadeOut,
        }}
      />

      {/* Soft Warm Sepia Halo behind Closing Emblem */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '48%',
          width: 720,
          height: 720,
          transform: 'translate(-50%, -50%)',
          borderRadius: '50%',
          background: `radial-gradient(circle, ${BROOKLYN_PALETTE.warmSepia}28 0%, ${BROOKLYN_PALETTE.dustyRose}18 45%, transparent 72%)`,
          filter: 'blur(36px)',
          opacity: contentFadeOut,
        }}
      />

      {/* Closing Title & Minimalist Crescent-Vinyl Motif */}
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          transform: `scale(${pullbackScale}) translate3d(0, ${gateSlipY * 0.28}px, 0)`,
          opacity: contentFadeOut,
        }}
      >
        {/* Minimalist Crescent & Vinyl Record Emblem */}
        <svg
          width="176"
          height="176"
          viewBox="0 0 176 176"
          style={{
            marginBottom: 42,
            opacity: titleSpring,
            transform: `rotate(${timeSec * 12}deg)`,
          }}
        >
          <circle
            cx="88"
            cy="88"
            r="74"
            fill="none"
            stroke={BROOKLYN_PALETTE.warmSepiaSoft}
            strokeOpacity="0.45"
            strokeWidth="1.5"
          />
          <circle
            cx="88"
            cy="88"
            r="56"
            fill="none"
            stroke={BROOKLYN_PALETTE.dustyRose}
            strokeOpacity="0.58"
            strokeWidth="1.5"
            strokeDasharray="4 6"
          />
          <path
            d="M 96 42 A 46 46 0 1 0 132 104 A 35 35 0 1 1 96 42 Z"
            fill={BROOKLYN_PALETTE.dustyRose}
            opacity="0.92"
          />
          <circle cx="88" cy="88" r="5" fill={BROOKLYN_PALETTE.creamyOffWhite} />
        </svg>

        {/* Closing Serif Lockup */}
        <div
          style={{
            fontFamily: BROOKLYN_FONTS.editorialSerif,
            fontStyle: 'italic',
            fontWeight: 600,
            fontSize: 78,
            color: BROOKLYN_PALETTE.creamyOffWhite,
            letterSpacing: '2px',
            opacity: titleSpring,
            filter: `blur(${interpolate(titleSpring, [0, 1], [14, 0])}px)`,
            textShadow: '0 8px 34px rgba(0, 0, 0, 0.65)',
          }}
        >
          {copy.outroTitle}
        </div>

        {/* Hairline Divider */}
        <div
          style={{
            width: 240 * titleSpring,
            height: 1.2,
            marginTop: 28,
            marginBottom: 24,
            background: `linear-gradient(90deg, transparent, ${BROOKLYN_PALETTE.warmSepiaSoft}, transparent)`,
            opacity: 0.72,
          }}
        />

        {/* Archival Reel Tag */}
        <div
          style={{
            fontFamily: BROOKLYN_FONTS.typewriter,
            fontSize: 20,
            letterSpacing: '5px',
            color: BROOKLYN_PALETTE.dustyRose,
            opacity: titleSpring * 0.88,
          }}
        >
          {copy.outroTag}
        </div>
      </AbsoluteFill>

      {/* ============================================================
          VINTAGE 16MM FILM PROJECTOR END-OF-REEL EFFECTS
         ============================================================ */}

      {/* Sprocket Holes & Gate Frame Line Slipping Past the Lens */}
      {flickerEnvelope > 0.02 && (
        <svg
          width="1080"
          height="1920"
          viewBox="0 0 1080 1920"
          style={{
            position: 'absolute',
            inset: 0,
            opacity: flickerEnvelope * 0.68,
            pointerEvents: 'none',
          }}
        >
          {/* Left & Right 16mm Film Sprocket Perforations */}
          {sprocketHoles.map((baseY, idx) => {
            const y = ((baseY + gateSlipY * 2.4 + 2030) % 2030) - 60;
            return (
              <g key={idx}>
                <rect
                  x="22"
                  y={y}
                  width="26"
                  height="38"
                  rx="6"
                  fill={BROOKLYN_PALETTE.creamyOffWhite}
                  fillOpacity={0.22 + shutterFlicker * 0.32}
                  stroke={BROOKLYN_PALETTE.warmSepia}
                  strokeOpacity="0.4"
                  strokeWidth="1.5"
                />
                <rect
                  x="1032"
                  y={y}
                  width="26"
                  height="38"
                  rx="6"
                  fill={BROOKLYN_PALETTE.creamyOffWhite}
                  fillOpacity={0.22 + shutterFlicker * 0.32}
                  stroke={BROOKLYN_PALETTE.warmSepia}
                  strokeOpacity="0.4"
                  strokeWidth="1.5"
                />
              </g>
            );
          })}

          {/* Horizontal Film Splice / Frame Line Bar Sweeping Through Gate */}
          <rect
            x="0"
            y={940 + gateSlipY * 2.1}
            width="1080"
            height="18"
            fill={BROOKLYN_PALETTE.obsidianNoir}
            opacity="0.72"
          />

          {/* Classic Top-Right Projector Changeover Cue Mark */}
          {frame >= 92 && frame <= 116 && (
            <g opacity={shutterPulse * 0.8}>
              <circle
                cx="955"
                cy="148"
                r="26"
                fill={BROOKLYN_PALETTE.obsidianNoir}
                stroke={BROOKLYN_PALETTE.creamyOffWhite}
                strokeWidth="2.5"
              />
              <circle cx="955" cy="148" r="15" fill={BROOKLYN_PALETTE.warmSepiaSoft} opacity="0.4" />
            </g>
          )}
        </svg>
      )}

      {/* Projector Shutter Brightness Flicker Veil */}
      {shutterFlicker > 0.01 && (
        <AbsoluteFill
          style={{
            backgroundColor: BROOKLYN_PALETTE.warmSepiaSoft,
            opacity: shutterFlicker * 0.18,
            mixBlendMode: 'screen',
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Velvety Fade to Black Layer */}
      <AbsoluteFill
        style={{
          backgroundColor: '#050507',
          opacity: fadeToBlack,
          pointerEvents: 'none',
        }}
      />

      {/* Old Projector Tungsten Lamp End-of-Reel Flash (renders above black transition for authentic lens bloom) */}
      {(projectorFlash > 0.005 || microFlash > 0.005) && (
        <AbsoluteFill
          style={{
            pointerEvents: 'none',
            mixBlendMode: 'screen',
          }}
        >
          {/* Warm Amber & Creamy Off-White Central Lens Flare */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `radial-gradient(
                ellipse 72% 58% at 50% 48%,
                rgba(245, 239, 230, ${Math.min(1, projectorFlash * 0.95 + microFlash * 0.7)}) 0%,
                rgba(232, 168, 86, ${projectorFlash * 0.72 + microFlash * 0.45}) 28%,
                rgba(216, 167, 177, ${projectorFlash * 0.42}) 56%,
                rgba(30, 30, 36, 0) 88%
              )`,
            }}
          />
          {/* Horizontal Anamorphic / Gate Streak */}
          <div
            style={{
              position: 'absolute',
              top: '48%',
              left: 0,
              right: 0,
              height: 180 * (0.4 + projectorFlash),
              transform: 'translateY(-50%)',
              background: `linear-gradient(90deg, transparent 0%, ${BROOKLYN_PALETTE.goldenHourSun}AA 50%, transparent 100%)`,
              filter: 'blur(34px)',
              opacity: projectorFlash * 0.78 + microFlash * 0.5,
            }}
          />
        </AbsoluteFill>
      )}

      {/* Final Warm Tungsten Filament Afterglow before Complete Darkness */}
      {filamentAfterglow > 0.005 && (
        <AbsoluteFill
          style={{
            pointerEvents: 'none',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              width: 240,
              height: 240,
              borderRadius: '50%',
              background: `radial-gradient(circle, ${BROOKLYN_PALETTE.goldenHourAmber} 0%, ${BROOKLYN_PALETTE.warmSepiaDeep}44 45%, transparent 72%)`,
              filter: 'blur(26px)',
              opacity: filamentAfterglow,
            }}
          />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
