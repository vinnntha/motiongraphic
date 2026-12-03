import React, { useMemo } from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_CUSTOM_COPY, type CustomizableCopy } from '../../config/composition';
import { BROOKLYN_FONTS, BROOKLYN_PALETTE } from '../../theme/brooklynPalette';
import {
  BLOOM_EASE,
  DRIFT_EASE,
  DREAMY_SPRING,
  VELVET_SPRING,
  beatEnvelope,
  buildBezierSmokePath,
  dreamySpring,
  silkInterpolate,
} from '../../utils/motion';

interface Scene2MainVisualProps {
  copy?: Partial<CustomizableCopy>;
  bpm?: number;
  durationInFrames?: number;
  /** Optional per-frame normalized audio amplitude envelope (0..1) aligned to global timeline */
  audioEnvelope?: number[];
  /** Global start frame of Scene 2 so audioEnvelope aligns accurately */
  sequenceFromFrame?: number;
}

/**
 * Generates a smooth cubic Bezier waveform curve string reacting to the slow jazz beat envelope.
 */
function buildHarmonicWavePath(params: {
  startX: number;
  width: number;
  centerY: number;
  pointsCount: number;
  timeSec: number;
  envelope: number;
  baseAmp: number;
  freq: number;
  phase: number;
}): string {
  const { startX, width, centerY, pointsCount, timeSec, envelope, baseAmp, freq, phase } = params;
  const pts: Array<{ x: number; y: number }> = [];

  for (let i = 0; i <= pointsCount; i++) {
    const u = i / pointsCount;
    const x = startX + u * width;
    // Hann window tapers both ends cleanly to 0
    const window = Math.sin(u * Math.PI);
    const primary = Math.sin(u * Math.PI * freq - timeSec * 2.4 + phase);
    const overtone = Math.sin(u * Math.PI * (freq * 1.9) + timeSec * 1.6 - phase) * 0.42;
    const y = centerY + (primary + overtone) * window * baseAmp * (0.45 + envelope * 0.95);
    pts.push({ x, y });
  }

  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const midX = (p0.x + p1.x) * 0.5;
    d += ` C ${midX.toFixed(1)} ${p0.y.toFixed(1)}, ${midX.toFixed(1)} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return d;
}

/**
 * Scene 2 (00:08 - 00:18)
 * Minimalist animated vector visuals:
 * - Slowly spinning vinyl record with tonearm drop
 * - Smooth cubic-Bezier curling espresso/incense smoke
 * - Vintage semi-hollow electric guitar silhouette with slow dream-pop/jazz reactive waveform
 */
export const Scene2MainVisual: React.FC<Scene2MainVisualProps> = ({
  copy: copyOverrides,
  bpm = 74,
  durationInFrames = 334,
  audioEnvelope,
  sequenceFromFrame = 230,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const copy = { ...DEFAULT_CUSTOM_COPY, ...copyOverrides };
  const timeSec = frame / fps;
  const globalFrame = sequenceFromFrame + frame;

  // Dreamy cross-dissolve in & out
  const fadeIn = silkInterpolate(frame, [0, 26], [0, 1], BLOOM_EASE);
  const fadeOut = interpolate(frame, [durationInFrames - 28, durationInFrames], [1, 0], {
    easing: DRIFT_EASE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const masterOpacity = fadeIn * fadeOut;

  // High-damping floating entrances
  const vinylEnter = dreamySpring(frame, fps, 8, VELVET_SPRING);
  const cupEnter = dreamySpring(frame, fps, 18, DREAMY_SPRING);
  const guitarEnter = dreamySpring(frame, fps, 24, VELVET_SPRING);
  const tonearmDrop = dreamySpring(frame, fps, 30, DREAMY_SPRING);

  // Slow vinyl rotation (~34 deg/sec, serene and legible)
  const vinylRotation = timeSec * 34;
  // Subtle tonearm tracking sway
  const tonearmAngle =
    interpolate(tonearmDrop, [0, 1], [-18, 13.5]) + Math.sin(timeSec * 1.1) * 0.35;

  // Slow dream-pop / jazz tempo envelope (uses real uploaded audio RMS when available)
  const fallbackBeat = beatEnvelope(frame, fps, bpm);
  const realAudioLevel =
    audioEnvelope && globalFrame >= 0 && globalFrame < audioEnvelope.length
      ? audioEnvelope[globalFrame]
      : undefined;
  const beat = realAudioLevel !== undefined ? 0.18 + realAudioLevel * 0.82 : fallbackBeat;

  // Subtle floating breath for guitar silhouette
  const guitarFloatY = Math.sin(timeSec * 0.85) * 6 + (1 - guitarEnter) * 44;

  // Smooth cubic-Bezier curling smoke paths
  const smokeMainPath = buildBezierSmokePath({
    originX: 205,
    originY: 1122,
    height: 700,
    segments: 12,
    timeSec,
    amplitude: 48,
    phaseOffset: 0.4,
    driftX: 26,
  });

  const smokeSecondaryPath = buildBezierSmokePath({
    originX: 215,
    originY: 1122,
    height: 620,
    segments: 11,
    timeSec: timeSec * 0.88,
    amplitude: 38,
    phaseOffset: 2.3,
    driftX: -12,
  });

  const smokeWispyPath = buildBezierSmokePath({
    originX: 196,
    originY: 1122,
    height: 510,
    segments: 10,
    timeSec: timeSec * 1.05,
    amplitude: 30,
    phaseOffset: 4.1,
    driftX: 44,
  });

  // Waveform paths synced to slow jazz BPM / real audio
  const wavePrimary = buildHarmonicWavePath({
    startX: 130,
    width: 820,
    centerY: 1605,
    pointsCount: 36,
    timeSec,
    envelope: beat,
    baseAmp: 34,
    freq: 5.5,
    phase: 0,
  });

  const waveSecondary = buildHarmonicWavePath({
    startX: 130,
    width: 820,
    centerY: 1605,
    pointsCount: 36,
    timeSec,
    envelope: beat,
    baseAmp: 22,
    freq: 8.2,
    phase: 1.7,
  });

  // Guitar string harmonic wave along the neck/pickups
  const stringWavePath = buildHarmonicWavePath({
    startX: -96,
    width: 192,
    centerY: 0,
    pointsCount: 22,
    timeSec: timeSec * 2.1,
    envelope: beat,
    baseAmp: 10,
    freq: 4,
    phase: 0.6,
  });

  // Subtle vertical waveform equalizer bars beneath oscilloscope
  const eqBars = useMemo(() => Array.from({ length: 34 }, (_, i) => i), []);

  // Vinyl concentric groove radii
  const grooveRadii = useMemo(
    () => Array.from({ length: 16 }, (_, i) => 96 + i * 9.8),
    []
  );

  // Subtle camera breath
  const camDriftY = silkInterpolate(frame, [0, 300], [10, -14], DRIFT_EASE);

  return (
    <AbsoluteFill
      style={{
        opacity: masterOpacity,
        backgroundColor: BROOKLYN_PALETTE.deepCharcoal,
        overflow: 'hidden',
      }}
    >
      {/* Atmospheric Bohemian Loft Background */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 58% 28%, ${BROOKLYN_PALETTE.fadedTealDeep}CC 0%, ${BROOKLYN_PALETTE.deepCharcoal} 58%, ${BROOKLYN_PALETTE.obsidianNoir} 100%)`,
        }}
      />

      {/* Warm Sepia Table-Lamp Glow Halo */}
      <div
        style={{
          position: 'absolute',
          left: '54%',
          top: '27%',
          width: 780,
          height: 780,
          transform: 'translate(-50%, -50%)',
          borderRadius: '50%',
          background: `radial-gradient(circle, ${BROOKLYN_PALETTE.warmSepia}2E 0%, ${BROOKLYN_PALETTE.dustyRose}18 42%, transparent 72%)`,
          filter: 'blur(30px)',
        }}
      />

      {/* Subtle 1960s Apartment Venetian-Blind Shadow Slats */}
      <AbsoluteFill
        style={{
          opacity: 0.14,
          transform: `translate3d(0, ${camDriftY * 0.5}px, 0) rotate(-14deg) scale(1.3)`,
          backgroundImage: `repeating-linear-gradient(
            180deg,
            transparent 0px,
            transparent 34px,
            ${BROOKLYN_PALETTE.obsidianNoir} 34px,
            ${BROOKLYN_PALETTE.obsidianNoir} 54px
          )`,
        }}
      />

      {/* Editorial Header Stamp */}
      <div
        style={{
          position: 'absolute',
          top: 96,
          left: 84,
          right: 84,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontFamily: BROOKLYN_FONTS.typewriter,
          fontSize: 18,
          letterSpacing: '4px',
          color: BROOKLYN_PALETTE.creamyOffWhite,
          opacity: 0.58 * vinylEnter,
          borderBottom: `1px solid ${BROOKLYN_PALETTE.warmSepiaSoft}30`,
          paddingBottom: 18,
        }}
      >
        <span>REEL 02 · BROOKLYN LOFT</span>
        <span style={{ color: BROOKLYN_PALETTE.dustyRose }}>{bpm} BPM · SLOW JAZZ</span>
      </div>

      {/* Main Vector Illustration Canvas */}
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translate3d(0, ${camDriftY}px, 0)`,
        }}
      >
        <defs>
          <radialGradient id="vinylBodyGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#26262E" />
            <stop offset="68%" stopColor="#17171C" />
            <stop offset="100%" stopColor="#0E0E12" />
          </radialGradient>

          <linearGradient id="vinylSheenGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={BROOKLYN_PALETTE.creamyOffWhite} stopOpacity="0.22" />
            <stop offset="50%" stopColor={BROOKLYN_PALETTE.dustyRose} stopOpacity="0.08" />
            <stop offset="100%" stopColor="transparent" />
          </linearGradient>

          <linearGradient id="smokeMainGrad" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor={BROOKLYN_PALETTE.creamyOffWhite} stopOpacity="0.62" />
            <stop offset="45%" stopColor={BROOKLYN_PALETTE.dustyRoseGlow} stopOpacity="0.34" />
            <stop offset="82%" stopColor={BROOKLYN_PALETTE.fadedTealMist} stopOpacity="0.14" />
            <stop offset="100%" stopColor={BROOKLYN_PALETTE.fadedTealMist} stopOpacity="0" />
          </linearGradient>

          <linearGradient id="smokeAltGrad" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor={BROOKLYN_PALETTE.warmSepiaSoft} stopOpacity="0.45" />
            <stop offset="55%" stopColor={BROOKLYN_PALETTE.dustyRose} stopOpacity="0.22" />
            <stop offset="100%" stopColor="transparent" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="guitarBodyGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={BROOKLYN_PALETTE.fadedTeal} />
            <stop offset="52%" stopColor={BROOKLYN_PALETTE.fadedTealDeep} />
            <stop offset="100%" stopColor={BROOKLYN_PALETTE.deepCharcoal} />
          </linearGradient>

          <linearGradient id="waveStrokeGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={BROOKLYN_PALETTE.fadedTealMist} stopOpacity="0.15" />
            <stop offset="28%" stopColor={BROOKLYN_PALETTE.dustyRose} stopOpacity="0.95" />
            <stop offset="50%" stopColor={BROOKLYN_PALETTE.creamyOffWhite} stopOpacity="1" />
            <stop offset="72%" stopColor={BROOKLYN_PALETTE.goldenHourSun} stopOpacity="0.92" />
            <stop offset="100%" stopColor={BROOKLYN_PALETTE.fadedTealMist} stopOpacity="0.15" />
          </linearGradient>

          <filter id="smokeBlur" x="-30%" y="-20%" width="160%" height="140%">
            <feGaussianBlur stdDeviation="5.5" />
          </filter>

          <filter id="softGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="7" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* ============================================================
            1. MINIMALIST VINTAGE TURNTABLE & ROTATING VINYL RECORD
           ============================================================ */}
        <g
          transform={`translate(0, ${(1 - vinylEnter) * 42})`}
          opacity={vinylEnter}
        >
          {/* Minimalist Plinth / Base Outline */}
          <rect
            x="248"
            y="174"
            width="654"
            height="566"
            rx="28"
            fill={BROOKLYN_PALETTE.obsidianNoir}
            fillOpacity="0.46"
            stroke={BROOKLYN_PALETTE.warmSepiaSoft}
            strokeOpacity="0.26"
            strokeWidth="2"
          />

          {/* Subtle Platter Rim */}
          <circle
            cx="540"
            cy="458"
            r="260"
            fill="none"
            stroke={BROOKLYN_PALETTE.fadedTealMist}
            strokeOpacity="0.28"
            strokeWidth="2"
            strokeDasharray="6 10"
          />

          {/* Rotating Vinyl Disc */}
          <g transform={`translate(540, 458) rotate(${vinylRotation}) scale(0.96)`}>
            <circle cx="0" cy="0" r="256" fill="url(#vinylBodyGrad)" />
            <circle
              cx="0"
              cy="0"
              r="255"
              fill="none"
              stroke={BROOKLYN_PALETTE.creamyOffWhite}
              strokeOpacity="0.14"
              strokeWidth="1.5"
            />

            {/* Concentric Vinyl Micro-Grooves */}
            {grooveRadii.map((r, idx) => (
              <circle
                key={idx}
                cx="0"
                cy="0"
                r={r}
                fill="none"
                stroke={
                  idx % 4 === 0
                    ? BROOKLYN_PALETTE.warmSepiaSoft
                    : BROOKLYN_PALETTE.creamyOffWhite
                }
                strokeOpacity={idx % 3 === 0 ? 0.14 : 0.06}
                strokeWidth={idx % 5 === 0 ? 1.4 : 0.85}
              />
            ))}

            {/* Rotating Specular Light Sheen Wedges */}
            <path
              d="M 0 0 L -95 -235 A 255 255 0 0 1 65 -245 Z"
              fill="url(#vinylSheenGrad)"
              opacity="0.72"
            />
            <path
              d="M 0 0 L 110 228 A 255 255 0 0 1 -52 246 Z"
              fill="url(#vinylSheenGrad)"
              opacity="0.58"
            />

            {/* Center Label (Dusty Rose & Creamy Off-White) */}
            <circle cx="0" cy="0" r="84" fill={BROOKLYN_PALETTE.dustyRose} />
            <circle
              cx="0"
              cy="0"
              r="76"
              fill="none"
              stroke={BROOKLYN_PALETTE.creamyOffWhite}
              strokeWidth="1.5"
              strokeOpacity="0.65"
            />
            <circle cx="0" cy="0" r="46" fill={BROOKLYN_PALETTE.creamyOffWhite} fillOpacity="0.92" />

            <text
              x="0"
              y="-54"
              textAnchor="middle"
              fill={BROOKLYN_PALETTE.deepCharcoal}
              fontFamily={BROOKLYN_FONTS.displaySerif}
              fontWeight="700"
              fontSize="12"
              letterSpacing="2.2"
            >
              {copy.vinylLabel}
            </text>
            <text
              x="0"
              y="62"
              textAnchor="middle"
              fill={BROOKLYN_PALETTE.deepCharcoal}
              fontFamily={BROOKLYN_FONTS.typewriter}
              fontSize="9.5"
              letterSpacing="1.6"
            >
              33⅓ RPM · STEREO
            </text>

            {/* Spindle Center Hole */}
            <circle cx="0" cy="0" r="9.5" fill={BROOKLYN_PALETTE.deepCharcoal} />
            <circle cx="0" cy="0" r="4" fill={BROOKLYN_PALETTE.warmSepiaSoft} />
          </g>

          {/* Vintage Brushed-Brass Tonearm Assembly */}
          <g transform={`translate(830, 256) rotate(${tonearmAngle})`}>
            {/* Pivot Base */}
            <circle
              cx="0"
              cy="0"
              r="28"
              fill={BROOKLYN_PALETTE.deepCharcoal}
              stroke={BROOKLYN_PALETTE.warmSepiaSoft}
              strokeWidth="2.5"
            />
            <circle cx="0" cy="0" r="12" fill={BROOKLYN_PALETTE.warmSepia} />
            {/* Counterweight */}
            <rect
              x="-14"
              y="-54"
              width="28"
              height="30"
              rx="4"
              fill={BROOKLYN_PALETTE.warmSepiaDeep}
              stroke={BROOKLYN_PALETTE.creamyOffWhite}
              strokeOpacity="0.4"
              strokeWidth="1.5"
            />
            {/* Tonearm Tube */}
            <path
              d="M 0 12 L 0 215 Q 0 245 -22 272"
              fill="none"
              stroke={BROOKLYN_PALETTE.warmSepiaSoft}
              strokeWidth="6.5"
              strokeLinecap="round"
            />
            {/* Headshell Cartridge */}
            <rect
              x="-34"
              y="264"
              width="22"
              height="38"
              rx="4"
              transform="rotate(24 -23 283)"
              fill={BROOKLYN_PALETTE.dustyRose}
              stroke={BROOKLYN_PALETTE.deepCharcoal}
              strokeWidth="2"
            />
          </g>

          {/* Turntable Speed / Cue Dial Detail */}
          <circle
            cx="296"
            cy="694"
            r="14"
            fill={BROOKLYN_PALETTE.warmSepia}
            opacity="0.85"
          />
          <circle
            cx="296"
            cy="694"
            r="22"
            fill="none"
            stroke={BROOKLYN_PALETTE.creamyOffWhite}
            strokeOpacity="0.28"
            strokeWidth="1.5"
          />
        </g>

        {/* ============================================================
            2. SMOOTH BEZIER CURLING COFFEE / INCENSE SMOKE + CUP
           ============================================================ */}
        <g opacity={cupEnter}>
          {/* Soft Outer Blurred Smoke Haze */}
          <path
            d={smokeMainPath}
            fill="none"
            stroke="url(#smokeMainGrad)"
            strokeWidth="24"
            strokeLinecap="round"
            filter="url(#smokeBlur)"
            opacity="0.55"
          />
          {/* Crisp Curling Main Smoke Ribbon */}
          <path
            d={smokeMainPath}
            fill="none"
            stroke="url(#smokeMainGrad)"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          {/* Interweaving Secondary Smoke Ribbon */}
          <path
            d={smokeSecondaryPath}
            fill="none"
            stroke="url(#smokeAltGrad)"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          {/* Fine Third Wispy Smoke Strand */}
          <path
            d={smokeWispyPath}
            fill="none"
            stroke="url(#smokeMainGrad)"
            strokeWidth="1.7"
            strokeLinecap="round"
            opacity="0.72"
          />

          {/* Minimalist Ceramic Espresso Cup & Brass Saucer on Ledge */}
          <g transform={`translate(0, ${(1 - cupEnter) * 26})`}>
            {/* Shelf Line */}
            <line
              x1="90"
              y1="1195"
              x2="420"
              y2="1195"
              stroke={BROOKLYN_PALETTE.warmSepiaSoft}
              strokeOpacity="0.42"
              strokeWidth="2"
            />
            {/* Saucer */}
            <path
              d="M 134 1185 Q 205 1200 276 1185"
              fill="none"
              stroke={BROOKLYN_PALETTE.creamyOffWhite}
              strokeWidth="4"
              strokeLinecap="round"
            />
            {/* Cup Body */}
            <path
              d="M 164 1126 L 246 1126 L 236 1174 Q 205 1186 174 1174 Z"
              fill={BROOKLYN_PALETTE.deepCharcoal}
              stroke={BROOKLYN_PALETTE.creamyOffWhite}
              strokeWidth="3"
            />
            {/* Cup Handle */}
            <path
              d="M 246 1136 C 270 1136, 270 1164, 240 1164"
              fill="none"
              stroke={BROOKLYN_PALETTE.creamyOffWhite}
              strokeWidth="3"
              strokeLinecap="round"
            />
            {/* Warm Coffee Surface Rim */}
            <ellipse
              cx="205"
              cy="1126"
              rx="41"
              ry="7"
              fill={BROOKLYN_PALETTE.warmSepiaDeep}
              stroke={BROOKLYN_PALETTE.dustyRose}
              strokeWidth="1.6"
            />
          </g>
        </g>

        {/* ============================================================
            3. VINTAGE HOLLOW-BODY ELECTRIC GUITAR + REACTIVE WAVEFORM
           ============================================================ */}
        <g
          transform={`translate(662, ${1292 + guitarFloatY}) rotate(-22) scale(0.9)`}
          opacity={guitarEnter}
        >
          {/* Ambient Pulse Aura behind Guitar synced to slow jazz BPM */}
          <ellipse
            cx="0"
            cy="35"
            rx={175 + beat * 35}
            ry={215 + beat * 35}
            fill={BROOKLYN_PALETTE.dustyRose}
            opacity={0.08 + beat * 0.08}
            filter="url(#smokeBlur)"
          />

          {/* Semi-Hollow Double-Cutaway Body Silhouette */}
          <path
            d="
              M -44 -148
              C -82 -192, -124 -165, -110 -110
              C -98 -68, -142 -26, -152 30
              C -164 102, -124 196, 0 202
              C 124 196, 164 102, 152 30
              C 142 -26, 98 -68, 110 -110
              C 124 -165, 82 -192, 44 -148
              Z
            "
            fill="url(#guitarBodyGrad)"
            stroke={BROOKLYN_PALETTE.creamyOffWhite}
            strokeOpacity="0.72"
            strokeWidth="3"
          />

          {/* Subtle Inner Cream Binding */}
          <path
            d="
              M -38 -136
              C -70 -174, -108 -150, -96 -104
              C -86 -64, -128 -22, -138 30
              C -148 96, -112 182, 0 188
              C 112 182, 148 96, 138 30
              C 128 -22, 86 -64, 96 -104
              C 108 -150, 70 -174, 38 -136
            "
            fill="none"
            stroke={BROOKLYN_PALETTE.warmSepiaSoft}
            strokeOpacity="0.32"
            strokeWidth="1.5"
          />

          {/* Classic Violin F-Holes */}
          <path
            d="M -78 -34 C -96 -12, -72 28, -90 58 M -92 10 L -74 10"
            fill="none"
            stroke={BROOKLYN_PALETTE.deepCharcoal}
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          <path
            d="M 78 -34 C 96 -12, 72 28, 90 58 M 74 10 L 92 10"
            fill="none"
            stroke={BROOKLYN_PALETTE.deepCharcoal}
            strokeWidth="6.5"
            strokeLinecap="round"
          />

          {/* Cream Pickguard */}
          <path
            d="M 28 -118 L 88 -90 C 98 -42, 86 14, 42 32 L 26 -14 Z"
            fill={BROOKLYN_PALETTE.creamyOffWhite}
            fillOpacity="0.18"
            stroke={BROOKLYN_PALETTE.creamyOffWhite}
            strokeOpacity="0.45"
            strokeWidth="1.5"
          />

          {/* Dual Vintage Humbucker Pickups */}
          <rect
            x="-32"
            y="-108"
            width="64"
            height="28"
            rx="4"
            fill={BROOKLYN_PALETTE.warmSepiaSoft}
            fillOpacity="0.85"
            stroke={BROOKLYN_PALETTE.deepCharcoal}
            strokeWidth="2"
          />
          <rect
            x="-32"
            y="-18"
            width="64"
            height="28"
            rx="4"
            fill={BROOKLYN_PALETTE.warmSepiaSoft}
            fillOpacity="0.85"
            stroke={BROOKLYN_PALETTE.deepCharcoal}
            strokeWidth="2"
          />

          {/* Tune-O-Matic Bridge & Trapeze Tailpiece */}
          <rect x="-36" y="42" width="72" height="10" rx="2" fill={BROOKLYN_PALETTE.creamyOffWhite} opacity="0.8" />
          <path
            d="M -28 118 L 28 118 L 16 172 L -16 172 Z"
            fill="none"
            stroke={BROOKLYN_PALETTE.warmSepiaSoft}
            strokeWidth="3"
          />

          {/* Tone & Volume Knobs */}
          {[
            [62, 78],
            [92, 62],
            [64, 118],
            [94, 102],
          ].map(([kx, ky], i) => (
            <circle
              key={i}
              cx={kx}
              cy={ky}
              r="9"
              fill={BROOKLYN_PALETTE.goldenHourAmber}
              stroke={BROOKLYN_PALETTE.deepCharcoal}
              strokeWidth="2"
            />
          ))}

          {/* Guitar Neck & Rosewood Fretboard */}
          <rect
            x="-21"
            y="-420"
            width="42"
            height="295"
            fill={BROOKLYN_PALETTE.deepCharcoal}
            stroke={BROOKLYN_PALETTE.warmSepiaSoft}
            strokeOpacity="0.5"
            strokeWidth="2"
          />
          {/* Fret Inlays */}
          {[-385, -342, -302, -264, -228, -195, -165].map((fy, i) => (
            <g key={i}>
              <line
                x1="-20"
                y1={fy}
                x2="20"
                y2={fy}
                stroke={BROOKLYN_PALETTE.creamyOffWhite}
                strokeOpacity="0.35"
                strokeWidth="1.4"
              />
              {i % 2 === 0 && (
                <circle
                  cx="0"
                  cy={fy + 16}
                  r="3.2"
                  fill={BROOKLYN_PALETTE.dustyRose}
                  opacity="0.72"
                />
              )}
            </g>
          ))}

          {/* Classic 3+3 Vintage Headstock */}
          <path
            d="M -22 -420 L -32 -498 L 0 -510 L 32 -498 L 22 -420 Z"
            fill={BROOKLYN_PALETTE.deepCharcoal}
            stroke={BROOKLYN_PALETTE.warmSepiaSoft}
            strokeWidth="2"
          />
          {[-444, -468, -490].map((py, i) => (
            <g key={i}>
              <circle cx="-34" cy={py} r="4.5" fill={BROOKLYN_PALETTE.warmSepiaSoft} />
              <circle cx="34" cy={py} r="4.5" fill={BROOKLYN_PALETTE.warmSepiaSoft} />
            </g>
          ))}

          {/* Six Strings */}
          {[-12, -7.2, -2.4, 2.4, 7.2, 12].map((sx, i) => (
            <line
              key={i}
              x1={sx}
              y1="-420"
              x2={sx}
              y2="122"
              stroke={BROOKLYN_PALETTE.creamyOffWhite}
              strokeWidth="0.95"
              strokeOpacity="0.52"
            />
          ))}

          {/* Tempo-Reactive Vibrating String Harmonic Wave across Guitar Body */}
          <g transform="translate(0, -56) rotate(90)">
            <path
              d={stringWavePath}
              fill="none"
              stroke={BROOKLYN_PALETTE.dustyRoseGlow}
              strokeWidth="2.5"
              opacity={0.45 + beat * 0.55}
              filter="url(#softGlow)"
            />
          </g>
        </g>

        {/* ============================================================
            4. DREAM-POP / SLOW-JAZZ REACTIVE AUDIO WAVEFORM BAND
           ============================================================ */}
        <g opacity={guitarEnter}>
          {/* Tempo Beat Label */}
          <text
            x="540"
            y="1532"
            textAnchor="middle"
            fill={BROOKLYN_PALETTE.warmSepiaSoft}
            fontFamily={BROOKLYN_FONTS.typewriter}
            fontSize="17"
            letterSpacing="4.5"
            opacity={0.62 + beat * 0.35}
          >
            HOLLOW-BODY REVERB · {copy.vinylSubLabel}
          </text>

          {/* Baseline Horizon */}
          <line
            x1="130"
            y1="1605"
            x2="950"
            y2="1605"
            stroke={BROOKLYN_PALETTE.fadedTealMist}
            strokeOpacity="0.28"
            strokeWidth="1.5"
          />

          {/* Subtle Harmonic Equalizer Bars */}
          {eqBars.map((i) => {
            const u = i / (eqBars.length - 1);
            const x = 155 + u * 770;
            const taper = Math.sin(u * Math.PI);
            const harmonic =
              0.35 +
              0.65 *
                Math.abs(
                  Math.sin(u * 9.5 + timeSec * 1.9) * Math.cos(u * 4.2 - timeSec * 1.1)
                );
            const barH = (12 + beat * 62) * taper * harmonic;
            return (
              <rect
                key={i}
                x={x - 3}
                y={1605 - barH * 0.5}
                width={6}
                height={barH}
                rx={3}
                fill={i % 2 === 0 ? BROOKLYN_PALETTE.dustyRose : BROOKLYN_PALETTE.fadedTealMist}
                opacity={0.22 + beat * 0.25}
              />
            );
          })}

          {/* Smooth Primary & Secondary Bezier Waveforms */}
          <path
            d={waveSecondary}
            fill="none"
            stroke={BROOKLYN_PALETTE.fadedTealMist}
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.7"
          />
          <path
            d={wavePrimary}
            fill="none"
            stroke="url(#waveStrokeGrad)"
            strokeWidth="3.6"
            strokeLinecap="round"
            filter="url(#softGlow)"
          />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
