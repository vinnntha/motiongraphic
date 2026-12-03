import React, { useMemo } from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { BROOKLYN_FONTS, BROOKLYN_PALETTE } from '../../theme/brooklynPalette';
import { type LyricLine } from '../../utils/lyrics';
import { BLOOM_EASE, DRIFT_EASE, SILK_EASE } from '../../utils/motion';

export type LyricStyleMode = 'editorial' | 'typewriter';

interface LyricOverlayProps {
  lyrics: LyricLine[];
  enabled?: boolean;
  styleMode?: LyricStyleMode;
}

/**
 * Displays timestamped song lyrics synced frame-by-frame to the audio track
 * with word-by-word dreamy blur-to-sharp & floating reveal.
 */
export const LyricOverlay: React.FC<LyricOverlayProps> = ({
  lyrics,
  enabled = true,
  styleMode = 'editorial',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeSec = frame / fps;

  // Fade out lyrics before final projector flash & blackout (27.3s -> 28.4s)
  const outroFade = interpolate(frame, [816, 850], [1, 0], {
    easing: DRIFT_EASE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const activeIndex = useMemo(() => {
    for (let i = lyrics.length - 1; i >= 0; i--) {
      if (timeSec >= lyrics[i].startSec) {
        return i;
      }
    }
    return -1;
  }, [lyrics, timeSec]);

  if (!enabled || lyrics.length === 0 || activeIndex === -1 || outroFade <= 0.01) {
    return null;
  }

  const activeLine = lyrics[activeIndex];
  const nextLine = lyrics[activeIndex + 1];

  // Hold slightly past endSec only if gap to next line is tiny; otherwise fade out cleanly
  const lineEnd = nextLine ? Math.min(activeLine.endSec + 0.25, nextLine.startSec) : activeLine.endSec + 0.4;
  if (timeSec > lineEnd) {
    return null;
  }

  const lineAge = Math.max(0, timeSec - activeLine.startSec);
  const lineSpan = Math.max(0.6, lineEnd - activeLine.startSec);

  const lineFadeIn = interpolate(lineAge, [0, 0.34], [0, 1], {
    easing: BLOOM_EASE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const lineFadeOut = interpolate(timeSec, [lineEnd - 0.28, lineEnd], [1, 0], {
    easing: DRIFT_EASE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const lineOpacity = lineFadeIn * lineFadeOut * outroFade;
  const lineFloatY = interpolate(lineAge, [0, 0.5], [14, 0], {
    easing: SILK_EASE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const words = activeLine.text.split(/\s+/).filter(Boolean);
  // Spread word highlights across 78% of line duration
  const activeWindow = Math.max(0.45, lineSpan * 0.78);
  const wordStep = words.length > 0 ? activeWindow / words.length : activeWindow;

  const isTypewriter = styleMode === 'typewriter';

  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        justifyContent: 'flex-end',
        alignItems: 'center',
      }}
    >
      {/* Soft Cinema Lower-Third Scrim for Effortless Legibility */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 360,
          opacity: lineOpacity * 0.92,
          background:
            'linear-gradient(180deg, rgba(14,14,18,0) 0%, rgba(14,14,18,0.48) 44%, rgba(12,12,16,0.82) 100%)',
        }}
      />

      <div
        style={{
          position: 'relative',
          width: '100%',
          padding: '0 74px 86px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          opacity: lineOpacity,
          transform: `translate3d(0, ${lineFloatY}px, 0)`,
        }}
      >
        {/* Subtle Index Indicator */}
        <div
          style={{
            fontFamily: BROOKLYN_FONTS.typewriter,
            fontSize: 15,
            letterSpacing: '3.2px',
            color: BROOKLYN_PALETTE.warmSepiaSoft,
            opacity: 0.75,
            marginBottom: 12,
          }}
        >
          ♪ {String(activeIndex + 1).padStart(2, '0')} / {String(lyrics.length).padStart(2, '0')}
        </div>

        {/* Word-by-Word Dreamy Highlighted Active Lyric */}
        <div
          style={
            isTypewriter
              ? {
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'center',
                  gap: '6px 12px',
                  maxWidth: 880,
                  padding: '18px 26px',
                  borderRadius: 10,
                  backgroundColor: 'rgba(20, 20, 26, 0.78)',
                  border: `1px solid ${BROOKLYN_PALETTE.warmSepiaSoft}44`,
                  boxShadow: '0 14px 36px rgba(0, 0, 0, 0.5)',
                  fontFamily: BROOKLYN_FONTS.typewriter,
                  fontSize: 30,
                  lineHeight: 1.42,
                }
              : {
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'center',
                  gap: '4px 13px',
                  maxWidth: 910,
                  fontFamily: BROOKLYN_FONTS.editorialSerif,
                  fontStyle: 'italic',
                  fontWeight: 600,
                  fontSize: 48,
                  lineHeight: 1.24,
                  textShadow: '0 6px 26px rgba(10, 10, 14, 0.85)',
                }
          }
        >
          {words.map((word, idx) => {
            const wStart = idx * wordStep;
            const wordProgress = interpolate(lineAge, [wStart, wStart + 0.24], [0, 1], {
              easing: SILK_EASE,
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            const isCurrent = lineAge >= wStart && lineAge < wStart + wordStep * 1.35;
            const blurPx = interpolate(wordProgress, [0, 1], [6, 0]);
            const wordY = interpolate(wordProgress, [0, 1], [6, 0]);

            return (
              <span
                key={`${activeLine.id}-${idx}`}
                style={{
                  display: 'inline-block',
                  color: isCurrent
                    ? BROOKLYN_PALETTE.dustyRoseGlow
                    : wordProgress > 0.5
                      ? BROOKLYN_PALETTE.creamyOffWhite
                      : 'rgba(245, 239, 230, 0.44)',
                  opacity: 0.42 + wordProgress * 0.58,
                  filter: `blur(${blurPx}px)`,
                  transform: `translate3d(0, ${wordY}px, 0)`,
                  textShadow: isCurrent
                    ? `0 0 22px ${BROOKLYN_PALETTE.dustyRose}88, 0 4px 18px rgba(0,0,0,0.8)`
                    : undefined,
                }}
              >
                {word}
              </span>
            );
          })}
        </div>

        {/* Soft Next-Line Preview */}
        {nextLine && (
          <div
            style={{
              marginTop: 14,
              maxWidth: 800,
              fontFamily: isTypewriter ? BROOKLYN_FONTS.typewriter : BROOKLYN_FONTS.editorialSerif,
              fontStyle: isTypewriter ? 'normal' : 'italic',
              fontSize: isTypewriter ? 19 : 27,
              color: BROOKLYN_PALETTE.creamyOffWhite,
              opacity: 0.36 * lineOpacity,
              letterSpacing: isTypewriter ? '0.5px' : '0.4px',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {nextLine.text}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
