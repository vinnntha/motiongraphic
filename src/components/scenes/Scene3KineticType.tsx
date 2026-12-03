import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_CUSTOM_COPY, type CustomizableCopy } from '../../config/composition';
import { BROOKLYN_FONTS, BROOKLYN_PALETTE } from '../../theme/brooklynPalette';
import {
  BLOOM_EASE,
  DRIFT_EASE,
  DREAMY_SPRING,
  SOFT_MECHANICAL_SPRING,
  TAPE_EASE,
  dreamySpring,
  silkInterpolate,
} from '../../utils/motion';

interface Scene3KineticTypeProps {
  copy?: Partial<CustomizableCopy>;
  durationInFrames?: number;
}

function getTypewriterSlice(
  text: string,
  frame: number,
  fps: number,
  startFrame: number,
  charsPerSecond: number
): { visible: string; isTyping: boolean; isComplete: boolean; charKick: number } {
  const elapsed = Math.max(0, frame - startFrame) / fps;
  const rawCount = elapsed * charsPerSecond;
  const count = Math.min(text.length, Math.floor(rawCount));
  const frac = rawCount - Math.floor(rawCount);
  const isTyping = frame >= startFrame && count < text.length;
  const isComplete = count >= text.length;
  // Soft damped keystroke bounce when a character lands
  const charKick = isTyping ? Math.exp(-frac * 5) * 1.4 : 0;

  return {
    visible: text.slice(0, count),
    isTyping,
    isComplete,
    charKick,
  };
}

/**
 * Scene 3 (00:18 - 00:25)
 * Kinetic typography: Brooklyn, Beatnik poetry & indie-jazz keywords flowing
 * like magnetic cassette tape ribbons and classic typewriter strips with smooth pan & zoom.
 */
export const Scene3KineticType: React.FC<Scene3KineticTypeProps> = ({
  copy: copyOverrides,
  durationInFrames = 244,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const copy = { ...DEFAULT_CUSTOM_COPY, ...copyOverrides };
  const timeSec = frame / fps;

  // Dreamy cross-dissolve in & out
  const fadeIn = silkInterpolate(frame, [0, 24], [0, 1], BLOOM_EASE);
  const fadeOut = interpolate(frame, [durationInFrames - 26, durationInFrames], [1, 0], {
    easing: DRIFT_EASE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const masterOpacity = fadeIn * fadeOut;

  // Smooth Camera Pan & Zoom Rig over 7 seconds (210 core frames)
  const panProgress = silkInterpolate(frame, [0, 215], [0, 1], TAPE_EASE);
  const camScale =
    1.12 -
    Math.sin(panProgress * Math.PI) * 0.09 +
    interpolate(frame, [145, 220], [0, 0.03], {
      easing: DRIFT_EASE,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  const camX = interpolate(panProgress, [0, 0.5, 1], [62, -48, 12]);
  const camY = interpolate(panProgress, [0, 0.5, 1], [235, -15, -210]);
  const camRotate = interpolate(panProgress, [0, 0.5, 1], [-1.4, 0.9, -0.3]);

  // Parallax watermark keywords drift
  const bgParallaxX = -camX * 0.35;
  const bgParallaxY = -camY * 0.35;

  // Staggered typewriter cards
  const card1Spring = dreamySpring(frame, fps, 6, DREAMY_SPRING);
  const card2Spring = dreamySpring(frame, fps, 54, DREAMY_SPRING);
  const card3Spring = dreamySpring(frame, fps, 108, DREAMY_SPRING);
  const cassetteSpring = dreamySpring(frame, fps, 24, SOFT_MECHANICAL_SPRING);

  const line1 = getTypewriterSlice(copy.beatnikLines[0], frame, fps, 14, 19);
  const line2 = getTypewriterSlice(copy.beatnikLines[1], frame, fps, 62, 20);
  const line3 = getTypewriterSlice(copy.beatnikLines[2], frame, fps, 114, 21);

  // Blinking carriage cursor
  const cursorVisible = Math.floor(timeSec * 2.4) % 2 === 0;

  // Cassette reels rotation & flowing tape offset
  const reelAngle = timeSec * 72;
  const tapeOffset1 = `${-interpolate(frame, [0, 240], [0, 38], { easing: TAPE_EASE })}%`;
  const tapeOffset2 = `${-interpolate(frame, [0, 240], [18, 56], { easing: TAPE_EASE })}%`;

  // Gently undulating Bezier cassette ribbon paths
  const waveShift = Math.sin(timeSec * 1.45) * 24;
  const waveShift2 = Math.cos(timeSec * 1.25) * 26;
  const ribbonPath1 = `M -240 ${940 + waveShift * 0.4} C 160 ${830 - waveShift}, 520 ${1065 + waveShift}, 1320 ${895 - waveShift * 0.5}`;
  const ribbonPath2 = `M -220 ${1115 - waveShift2 * 0.4} C 240 ${1230 + waveShift2}, 690 ${985 - waveShift2}, 1340 ${1140 + waveShift2 * 0.5}`;

  const repeatedTapeText = `${copy.cassetteTapeText}${copy.cassetteTapeText}${copy.cassetteTapeText}`;

  return (
    <AbsoluteFill
      style={{
        opacity: masterOpacity,
        backgroundColor: BROOKLYN_PALETTE.deepCharcoal,
        overflow: 'hidden',
      }}
    >
      {/* Rich Faded-Teal to Deep-Sepia Background Wash */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(155deg, ${BROOKLYN_PALETTE.deepCharcoal} 0%, ${BROOKLYN_PALETTE.fadedTealDeep} 42%, #2B2428 76%, ${BROOKLYN_PALETTE.obsidianNoir} 100%)`,
        }}
      />

      {/* Ambient Depth Layer: Large Editorial Serif Watermark Keywords */}
      <AbsoluteFill
        style={{
          transform: `translate3d(${bgParallaxX}px, ${bgParallaxY}px, 0)`,
          pointerEvents: 'none',
          opacity: 0.12,
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 230,
            left: -40,
            fontFamily: BROOKLYN_FONTS.displaySerif,
            fontStyle: 'italic',
            fontSize: 210,
            color: BROOKLYN_PALETTE.dustyRose,
            letterSpacing: '-3px',
          }}
        >
          Beatnik
        </div>
        <div
          style={{
            position: 'absolute',
            top: 860,
            right: -60,
            fontFamily: BROOKLYN_FONTS.displaySerif,
            fontSize: 188,
            color: BROOKLYN_PALETTE.creamyOffWhite,
            letterSpacing: '6px',
          }}
        >
          JAZZ
        </div>
        <div
          style={{
            position: 'absolute',
            top: 1410,
            left: 30,
            fontFamily: BROOKLYN_FONTS.editorialSerif,
            fontStyle: 'italic',
            fontSize: 175,
            color: BROOKLYN_PALETTE.warmSepiaSoft,
          }}
        >
          Brooklyn
        </div>
      </AbsoluteFill>

      {/* CAMERA PAN & ZOOM RIG */}
      <AbsoluteFill
        style={{
          transform: `translate3d(${camX}px, ${camY}px, 0) scale(${camScale}) rotate(${camRotate}deg)`,
          transformOrigin: '50% 50%',
        }}
      >
        {/* ============================================================
            CASSETTE REELS & FLOWING MAGNETIC TAPE TYPOGRAPHY RIBBONS
           ============================================================ */}
        <svg
          width="1080"
          height="1920"
          viewBox="0 0 1080 1920"
          style={{ position: 'absolute', inset: 0, overflow: 'visible' }}
        >
          <defs>
            <path id="tapeCurve1" d={ribbonPath1} />
            <path id="tapeCurve2" d={ribbonPath2} />
            <linearGradient id="tapeBandGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={BROOKLYN_PALETTE.fadedTealDeep} stopOpacity="0.1" />
              <stop offset="20%" stopColor={BROOKLYN_PALETTE.obsidianNoir} stopOpacity="0.92" />
              <stop offset="80%" stopColor={BROOKLYN_PALETTE.obsidianNoir} stopOpacity="0.92" />
              <stop offset="100%" stopColor={BROOKLYN_PALETTE.fadedTealDeep} stopOpacity="0.1" />
            </linearGradient>
          </defs>

          {/* Cassette Housing & Spools Floating behind the Ribbon */}
          <g transform="translate(540, 1020)" opacity={cassetteSpring * 0.95}>
            <rect
              x="-290"
              y="-152"
              width="580"
              height="304"
              rx="22"
              fill={BROOKLYN_PALETTE.deepCharcoal}
              fillOpacity="0.88"
              stroke={BROOKLYN_PALETTE.warmSepiaSoft}
              strokeOpacity="0.48"
              strokeWidth="2.5"
            />
            {/* Retro Cassette Paper Label Strip */}
            <rect
              x="-248"
              y="-118"
              width="496"
              height="182"
              rx="10"
              fill={BROOKLYN_PALETTE.creamyOffWhite}
              fillOpacity="0.1"
              stroke={BROOKLYN_PALETTE.dustyRose}
              strokeOpacity="0.45"
              strokeWidth="1.5"
            />
            <text
              x="0"
              y="-84"
              textAnchor="middle"
              fill={BROOKLYN_PALETTE.dustyRose}
              fontFamily={BROOKLYN_FONTS.typewriter}
              fontSize="16"
              letterSpacing="4.5"
            >
              TAPE C-60 · BROOKLYN NIGHTS · SIDE B
            </text>

            {/* Left & Right Spinning Cassette Reels */}
            {[-126, 126].map((rx, idx) => (
              <g key={idx} transform={`translate(${rx}, 6) rotate(${reelAngle * (idx === 0 ? 1 : 0.96)})`}>
                <circle
                  cx="0"
                  cy="0"
                  r="52"
                  fill={BROOKLYN_PALETTE.obsidianNoir}
                  stroke={BROOKLYN_PALETTE.warmSepiaSoft}
                  strokeWidth="2.2"
                />
                <circle
                  cx="0"
                  cy="0"
                  r="34"
                  fill="none"
                  stroke={BROOKLYN_PALETTE.dustyRose}
                  strokeOpacity="0.55"
                  strokeWidth="1.5"
                  strokeDasharray="6 5"
                />
                <circle cx="0" cy="0" r="16" fill={BROOKLYN_PALETTE.creamyOffWhite} fillOpacity="0.85" />
                {[0, 60, 120, 180, 240, 300].map((deg) => (
                  <rect
                    key={deg}
                    x="-2.5"
                    y="-22"
                    width="5"
                    height="9"
                    rx="1"
                    fill={BROOKLYN_PALETTE.deepCharcoal}
                    transform={`rotate(${deg})`}
                  />
                ))}
              </g>
            ))}
          </g>

          {/* Flowing Magnetic Tape Ribbon 1 (Dark Tape Strip + Cream Type) */}
          <path
            d={ribbonPath1}
            fill="none"
            stroke="url(#tapeBandGrad)"
            strokeWidth="58"
            strokeLinecap="round"
          />
          <path
            d={ribbonPath1}
            fill="none"
            stroke={BROOKLYN_PALETTE.dustyRose}
            strokeOpacity="0.42"
            strokeWidth="1.5"
          />
          <text
            fill={BROOKLYN_PALETTE.creamyOffWhite}
            fontFamily={BROOKLYN_FONTS.typewriter}
            fontSize="24"
            fontWeight="700"
            letterSpacing="4.5"
            dy="8"
          >
            <textPath href="#tapeCurve1" startOffset={tapeOffset1}>
              {repeatedTapeText}
            </textPath>
          </text>

          {/* Flowing Magnetic Tape Ribbon 2 (Faded Teal Tape + Golden Sepia Type) */}
          <path
            d={ribbonPath2}
            fill="none"
            stroke={BROOKLYN_PALETTE.fadedTealDeep}
            strokeOpacity="0.9"
            strokeWidth="48"
            strokeLinecap="round"
          />
          <path
            d={ribbonPath2}
            fill="none"
            stroke={BROOKLYN_PALETTE.warmSepiaSoft}
            strokeOpacity="0.38"
            strokeWidth="1.4"
          />
          <text
            fill={BROOKLYN_PALETTE.goldenHourSun}
            fontFamily={BROOKLYN_FONTS.editorialSerif}
            fontStyle="italic"
            fontWeight="600"
            fontSize="29"
            letterSpacing="3.5"
            dy="9"
          >
            <textPath href="#tapeCurve2" startOffset={tapeOffset2}>
              {repeatedTapeText}
            </textPath>
          </text>
        </svg>

        {/* ============================================================
            CLASSIC TYPEWRITER POETRY CARDS
           ============================================================ */}
        {/* Card 1: Upper Cream Beatnik Manuscript Slip */}
        <div
          style={{
            position: 'absolute',
            top: 300,
            left: 88,
            width: 790,
            padding: '34px 40px',
            backgroundColor: BROOKLYN_PALETTE.creamyOffWhite,
            color: BROOKLYN_PALETTE.deepCharcoal,
            borderRadius: 6,
            boxShadow: '0 24px 60px rgba(10, 10, 14, 0.55)',
            borderLeft: `7px solid ${BROOKLYN_PALETTE.dustyRose}`,
            opacity: card1Spring,
            transform: `translate3d(0, ${(1 - card1Spring) * 32 + line1.charKick}px, 0) rotate(-1.2deg)`,
          }}
        >
          <div
            style={{
              fontFamily: BROOKLYN_FONTS.typewriter,
              fontSize: 16,
              letterSpacing: '3.5px',
              color: BROOKLYN_PALETTE.fadedTeal,
              marginBottom: 14,
              textTransform: 'uppercase',
            }}
          >
            BEATNIK NOTEBOOK · ARCHIVE 1969
          </div>
          <div
            style={{
              fontFamily: BROOKLYN_FONTS.typewriter,
              fontSize: 34,
              lineHeight: 1.38,
              letterSpacing: '-0.2px',
              minHeight: 96,
            }}
          >
            {line1.visible}
            {(line1.isTyping || (!line1.isComplete && frame >= 14)) && (
              <span
                style={{
                  display: 'inline-block',
                  width: 15,
                  height: 32,
                  marginLeft: 4,
                  verticalAlign: 'middle',
                  backgroundColor: BROOKLYN_PALETTE.dustyRoseMuted,
                  opacity: cursorVisible ? 0.9 : 0,
                }}
              />
            )}
          </div>
        </div>

        {/* Card 2: Mid-Left Dark-Charcoal Typewriter Strip */}
        <div
          style={{
            position: 'absolute',
            top: 590,
            right: 78,
            width: 810,
            padding: '32px 38px',
            backgroundColor: 'rgba(22, 22, 28, 0.92)',
            color: BROOKLYN_PALETTE.creamyOffWhite,
            borderRadius: 6,
            border: `1.5px solid ${BROOKLYN_PALETTE.warmSepiaSoft}55`,
            boxShadow: '0 26px 65px rgba(8, 8, 12, 0.65)',
            opacity: card2Spring,
            transform: `translate3d(0, ${(1 - card2Spring) * 34 + line2.charKick}px, 0) rotate(1deg)`,
          }}
        >
          <div
            style={{
              fontFamily: BROOKLYN_FONTS.typewriter,
              fontSize: 16,
              letterSpacing: '3.5px',
              color: BROOKLYN_PALETTE.dustyRose,
              marginBottom: 14,
            }}
          >
            INDIE-JAZZ SESSION · LOWER EAST / BROOKLYN
          </div>
          <div
            style={{
              fontFamily: BROOKLYN_FONTS.typewriter,
              fontSize: 33,
              lineHeight: 1.38,
              minHeight: 94,
            }}
          >
            {line2.visible}
            {line2.isTyping && (
              <span
                style={{
                  display: 'inline-block',
                  width: 15,
                  height: 31,
                  marginLeft: 4,
                  verticalAlign: 'middle',
                  backgroundColor: BROOKLYN_PALETTE.goldenHourSun,
                  opacity: cursorVisible ? 0.92 : 0,
                }}
              />
            )}
          </div>
        </div>

        {/* Card 3: Lower Hero Editorial Serif + Typewriter Refrain */}
        <div
          style={{
            position: 'absolute',
            top: 1320,
            left: 112,
            right: 112,
            padding: '40px 42px',
            background: `linear-gradient(145deg, rgba(245, 239, 230, 0.96) 0%, rgba(234, 224, 208, 0.94) 100%)`,
            color: BROOKLYN_PALETTE.deepCharcoal,
            borderRadius: 8,
            borderTop: `5px solid ${BROOKLYN_PALETTE.fadedTeal}`,
            boxShadow: '0 32px 80px rgba(10, 10, 14, 0.72)',
            opacity: card3Spring,
            transform: `translate3d(0, ${(1 - card3Spring) * 38 + line3.charKick}px, 0) rotate(-0.7deg)`,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 16,
              fontFamily: BROOKLYN_FONTS.typewriter,
              fontSize: 16,
              letterSpacing: '3px',
              color: BROOKLYN_PALETTE.warmSepiaDeep,
            }}
          >
            <span>MELODY · D MINOR 7</span>
            <span style={{ color: BROOKLYN_PALETTE.fadedTeal }}>33⅓ · TAPE REEL</span>
          </div>

          <div
            style={{
              fontFamily: BROOKLYN_FONTS.typewriter,
              fontSize: 35,
              lineHeight: 1.4,
              minHeight: 98,
            }}
          >
            {line3.visible}
            {(line3.isTyping || line3.isComplete) && (
              <span
                style={{
                  display: 'inline-block',
                  width: 16,
                  height: 32,
                  marginLeft: 5,
                  verticalAlign: 'middle',
                  backgroundColor: BROOKLYN_PALETTE.fadedTeal,
                  opacity: cursorVisible ? 0.9 : 0,
                }}
              />
            )}
          </div>

          {/* Poetic Keywords Tag Strip */}
          <div
            style={{
              marginTop: 22,
              paddingTop: 18,
              borderTop: `1px solid ${BROOKLYN_PALETTE.deepCharcoal}22`,
              display: 'flex',
              gap: 14,
              flexWrap: 'wrap',
              fontFamily: BROOKLYN_FONTS.editorialSerif,
              fontStyle: 'italic',
              fontSize: 28,
              color: BROOKLYN_PALETTE.fadedTealDeep,
            }}
          >
            <span>#brooklyn</span>
            <span>·</span>
            <span style={{ color: BROOKLYN_PALETTE.dustyRoseMuted }}>#beatnik</span>
            <span>·</span>
            <span>#vinyl-reverb</span>
            <span>·</span>
            <span style={{ color: BROOKLYN_PALETTE.warmSepiaDeep }}>#1969</span>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
