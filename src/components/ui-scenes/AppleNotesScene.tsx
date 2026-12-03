import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { UI_SPRING_SOFT, CAMERA_EASE, uiSpring } from '../../utils/camera3d';

interface AppleNotesSceneProps {
  lines: [string, string];
  opacity?: number;
}

const SANS_STACK =
  "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'DM Sans', 'Inter', system-ui, sans-serif";

interface WordRevealLineProps {
  text: string;
  startFrame: number;
  framesPerWord: number;
  highlightPhrase?: string;
}

const WordRevealLine: React.FC<WordRevealLineProps> = ({
  text,
  startFrame,
  framesPerWord,
  highlightPhrase,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = text.split(' ');
  const highlightLower = highlightPhrase?.toLowerCase();

  // Track the latest word that has visibly entered (avoid placing caret after an opacity~0 word)
  const lastVisibleIdx = Math.min(
    words.length - 1,
    Math.floor((frame - startFrame - 5) / framesPerWord)
  );
  const showCaret = frame >= startFrame + 5 && frame <= startFrame + words.length * framesPerWord + 45;
  const caretBlink = Math.floor((frame / fps) * 2.4) % 2 === 0;

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'baseline',
        gap: '12px 16px',
        fontFamily: SANS_STACK,
        fontSize: 64,
        fontWeight: 700,
        lineHeight: 1.24,
        letterSpacing: '-1.2px',
        color: '#FFFFFF',
      }}
    >
      {words.map((word, idx) => {
        const wFrame = startFrame + idx * framesPerWord;
        const p = uiSpring(frame, fps, wFrame, {
          damping: 20,
          stiffness: 170,
          mass: 0.78,
        });
        const opacity = interpolate(p, [0, 1], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        const y = interpolate(p, [0, 1], [26, 0]);
        const scale = interpolate(p, [0, 1], [0.88, 1]);
        const blur = interpolate(p, [0, 1], [8, 0]);

        const isHighlighted =
          highlightLower && highlightLower.includes(word.toLowerCase().replace(/[^a-z]/g, ''));

        return (
          <React.Fragment key={`${word}-${idx}`}>
            <span
              style={{
                display: 'inline-block',
                opacity,
                transform: `translate3d(0, ${y}px, 0) scale(${scale})`,
                filter: blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : undefined,
                padding: isHighlighted ? '2px 12px' : undefined,
                borderRadius: isHighlighted ? 12 : undefined,
                backgroundColor: isHighlighted ? 'rgba(255, 214, 10, 0.16)' : undefined,
                color: isHighlighted ? '#FFE680' : '#FFFFFF',
                textShadow: isHighlighted ? '0 0 24px rgba(255, 214, 10, 0.35)' : undefined,
              }}
            >
              {word}
            </span>
            {showCaret && idx === lastVisibleIdx && (
              <span
                style={{
                  display: 'inline-block',
                  width: 5,
                  height: 58,
                  borderRadius: 3,
                  backgroundColor: '#FFD60A',
                  verticalAlign: 'middle',
                  marginLeft: -8,
                  opacity: caretBlink ? 0.95 : 0.25,
                  boxShadow: '0 0 14px rgba(255, 214, 10, 0.65)',
                }}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

/**
 * Scene 1 (00:00 - 00:06 @ 60fps):
 * Apple Notes Dark Mode UI floating over slow-moving deep-navy water/abstract texture.
 */
export const AppleNotesScene: React.FC<AppleNotesSceneProps> = ({ lines, opacity = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  if (opacity <= 0.005) return null;

  const cardEnter = uiSpring(frame, fps, 4, UI_SPRING_SOFT);
  const cardExitRotateY = interpolate(frame, [388, 444], [0, -34], {
    easing: CAMERA_EASE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const cardExitX = interpolate(frame, [388, 444], [0, -420], {
    easing: CAMERA_EASE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Slow organic water ripple / caustic wave drift
  const waveShift1 = Math.sin(t * 0.7) * 55;
  const waveShift2 = Math.cos(t * 0.55) * 70;
  const rippleScale = 1 + Math.sin(t * 0.8) * 0.04;

  return (
    <AbsoluteFill
      style={{
        opacity,
        overflow: 'visible',
        backgroundColor: 'transparent',
      }}
    >
      {/* Deep Navy Animated Water / Fluid Abstract Texture Backdrop (overscanned for 3D camera tilts) */}
      <AbsoluteFill
        style={{
          transform: 'scale(1.24)',
          background:
            'radial-gradient(circle at 25% 20%, #16396B 0%, #0A1B3D 45%, #050C1B 100%)',
        }}
      />

      {/* Undulating Blue Fluid Glow Blobs */}
      <div
        style={{
          position: 'absolute',
          top: -140 + waveShift1,
          left: -180 + waveShift2,
          width: 980,
          height: 980,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(46, 114, 205, 0.36) 0%, rgba(20, 56, 118, 0.14) 48%, transparent 74%)',
          filter: 'blur(52px)',
          transform: `scale(${rippleScale})`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: -180 - waveShift1,
          right: -140 - waveShift2,
          width: 1020,
          height: 1020,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(35, 92, 178, 0.34) 0%, rgba(12, 32, 74, 0.18) 50%, transparent 76%)',
          filter: 'blur(60px)',
        }}
      />

      {/* Slow SVG Water Caustic Waves */}
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, opacity: 0.24, transform: 'scale(1.24)' }}
      >
        {[0, 1, 2, 3, 4].map((idx) => {
          const yBase = 240 + idx * 340;
          const phase = t * (0.45 + idx * 0.08) + idx * 1.4;
          const dy = Math.sin(phase) * 55;
          const dy2 = Math.cos(phase * 0.85) * 65;
          return (
            <path
              key={idx}
              d={`M -120 ${yBase + dy} C 260 ${yBase - 110 + dy2}, 780 ${yBase + 130 - dy}, 1200 ${yBase - dy2} L 1200 ${yBase + 220} L -120 ${yBase + 220} Z`}
              fill={idx % 2 === 0 ? '#2458A6' : '#153A75'}
              opacity={0.22 - idx * 0.025}
            />
          );
        })}
      </svg>

      {/* Floating Apple Notes Dark Mode Card */}
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '0 64px',
        }}
      >
        <div
          style={{
            width: 920,
            minHeight: 980,
            borderRadius: 42,
            backgroundColor: 'rgba(28, 28, 30, 0.94)',
            border: '1.5px solid rgba(255, 255, 255, 0.12)',
            boxShadow:
              '0 45px 120px rgba(0, 4, 15, 0.85), 0 0 80px rgba(38, 102, 196, 0.22)',
            padding: '44px 52px 68px',
            display: 'flex',
            flexDirection: 'column',
            transform: `translate3d(${cardExitX}px, ${(1 - cardEnter) * 70 + Math.sin(t * 1.2) * 8}px, 0) rotateY(${cardExitRotateY}deg) scale(${0.92 + cardEnter * 0.08})`,
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Apple Notes Top Toolbar */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingBottom: 30,
              borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
              fontFamily: SANS_STACK,
            }}
          >
            {/* Back Chevron + Notes */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#FFD60A' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path
                  d="M15 18L9 12L15 6"
                  stroke="#FFD60A"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span style={{ fontSize: 28, fontWeight: 500 }}>Notes</span>
            </div>

            {/* Right Toolbar Icons (Share, Checklist, More, Done) */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 26, color: '#FFD60A' }}>
              {/* Share Icon */}
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 3V15M12 3L8 7M12 3L16 7M5 12V19C5 20.1 5.9 21 7 21H17C18.1 21 19 20.1 19 19V12"
                  stroke="#FFD60A"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>

              {/* Ellipsis Circle */}
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="9.5" stroke="#FFD60A" strokeWidth="1.8" />
                <circle cx="8.5" cy="12" r="1.3" fill="#FFD60A" />
                <circle cx="12" cy="12" r="1.3" fill="#FFD60A" />
                <circle cx="15.5" cy="12" r="1.3" fill="#FFD60A" />
              </svg>

              <span style={{ fontSize: 27, fontWeight: 600 }}>Done</span>
            </div>
          </div>

          {/* Timestamp & Note Metadata */}
          <div
            style={{
              textAlign: 'center',
              marginTop: 28,
              marginBottom: 56,
              fontFamily: SANS_STACK,
              fontSize: 21,
              fontWeight: 500,
              color: '#8E8E93',
              letterSpacing: '0.2px',
            }}
          >
            Today at 11:42 PM
          </div>

          {/* Note Header Label */}
          <div
            style={{
              fontFamily: SANS_STACK,
              fontSize: 22,
              fontWeight: 600,
              letterSpacing: '1.8px',
              textTransform: 'uppercase',
              color: '#FFD60A',
              opacity: 0.85,
              marginBottom: 32,
            }}
          >
            Brooklyn Baby · Verse I
          </div>

          {/* Kinetic Word-by-Word Lyrics synced to Lana Del Rey vocals (66.4s + 0.75s / 3.85s) */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 44 }}>
            <WordRevealLine text={lines[0]} startFrame={44} framesPerWord={21} />
            <WordRevealLine
              text={lines[1]}
              startFrame={232}
              framesPerWord={19}
              highlightPhrase="Lou Reed"
            />
          </div>

          {/* Bottom Subtle Apple Notes Formatting Bar */}
          <div
            style={{
              marginTop: 'auto',
              paddingTop: 56,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              opacity: 0.52,
            }}
          >
            <div style={{ display: 'flex', gap: 28, alignItems: 'center' }}>
              <span style={{ fontFamily: SANS_STACK, fontSize: 24, fontWeight: 600, color: '#FFD60A' }}>
                Aa
              </span>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="9" stroke="#FFD60A" strokeWidth="1.8" />
                <path d="M8.5 12.2L10.8 14.5L15.8 9.5" stroke="#FFD60A" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 19L19 12L21 14L14 21H10V17L17 10"
                  stroke="#FFD60A"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <span style={{ fontFamily: SANS_STACK, fontSize: 19, color: '#8E8E93' }}>
              14 words
            </span>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
