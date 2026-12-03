import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { CAMERA_EASE, FLOAT_EASE, UI_SPRING_SOFT, uiSpring } from '../../utils/camera3d';

interface SpotifyLyricsSceneProps {
  songTitle: string;
  artist: string;
  prevLine: string;
  lines: [string, string, string];
  nextLine: string;
  opacity?: number;
}

const SANS_STACK =
  "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'DM Sans', 'Inter', system-ui, sans-serif";

/**
 * Scene 2 (00:06 - 00:13 @ 60fps, local frames 0..440):
 * Vintage maroon / warm chocolate Spotify Lyrics UI with minimalist album art,
 * song title & artist header, and auto-scrolling lyrics with active line illumination.
 */
export const SpotifyLyricsScene: React.FC<SpotifyLyricsSceneProps> = ({
  songTitle,
  artist,
  prevLine,
  lines,
  nextLine,
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  if (opacity <= 0.005) return null;

  // Smooth 3D card entrance from right side and exit arc to left
  const enter = uiSpring(frame, fps, 0, UI_SPRING_SOFT);
  const enterX = interpolate(frame, [0, 48], [320, 0], {
    easing: CAMERA_EASE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const enterRotY = interpolate(frame, [0, 48], [24, 0], {
    easing: CAMERA_EASE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const exitX = interpolate(frame, [578, 624], [0, -340], {
    easing: CAMERA_EASE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const exitRotY = interpolate(frame, [578, 624], [0, -24], {
    easing: CAMERA_EASE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Active lyric timing synced to 7.3s / 10.6s / 13.9s (Sequence from 402 -> local 36 / 234 / 432)
  const activeStep = frame < 226 ? 0 : frame < 424 ? 1 : 2;

  // Smooth vertical auto-scroll offset so the active line glides cleanly toward the optical center
  const step0to1 = interpolate(frame, [210, 248], [0, 1], {
    easing: CAMERA_EASE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const step1to2 = interpolate(frame, [408, 446], [0, 1], {
    easing: CAMERA_EASE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const scrollY = -(step0to1 * 172 + step1to2 * 178);

  // Scrubber progress across 10 seconds (01:13 -> 01:23)
  const progressPct = interpolate(frame, [0, 620], [36, 48], {
    easing: FLOAT_EASE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const allDisplayLines = [
    { text: prevLine, index: -1 },
    { text: lines[0], index: 0 },
    { text: lines[1], index: 1 },
    { text: lines[2], index: 2 },
    { text: nextLine, index: 3 },
  ];

  return (
    <AbsoluteFill
      style={{
        opacity,
        overflow: 'visible',
        backgroundColor: 'transparent',
      }}
    >
      {/* Rich Vintage Maroon & Warm Chocolate Background (overscanned for 3D camera tilts) */}
      <AbsoluteFill
        style={{
          transform: 'scale(1.24)',
          background:
            'radial-gradient(circle at 65% 22%, #6E2528 0%, #46171A 45%, #230C0F 100%)',
        }}
      />

      {/* Warm Sepia / Maroon Ambient Light Drift */}
      <div
        style={{
          position: 'absolute',
          top: -160 + Math.sin(t * 0.7) * 50,
          right: -120 + Math.cos(t * 0.5) * 40,
          width: 880,
          height: 880,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(216, 134, 118, 0.25) 0%, rgba(124, 42, 46, 0.16) 50%, transparent 74%)',
          filter: 'blur(54px)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: -180 + Math.cos(t * 0.6) * 40,
          left: -140,
          width: 820,
          height: 820,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(168, 92, 62, 0.24) 0%, rgba(74, 24, 24, 0.14) 52%, transparent 76%)',
          filter: 'blur(56px)',
        }}
      />

      {/* Floating Spotify Lyrics Container Card */}
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '0 62px',
        }}
      >
        <div
          style={{
            width: 920,
            height: 1460,
            borderRadius: 48,
            background:
              'linear-gradient(165deg, rgba(98, 34, 38, 0.94) 0%, rgba(69, 24, 24, 0.96) 52%, rgba(44, 16, 18, 0.98) 100%)',
            border: '1.5px solid rgba(255, 226, 210, 0.14)',
            boxShadow:
              '0 48px 130px rgba(12, 3, 5, 0.85), 0 0 90px rgba(146, 46, 48, 0.28)',
            padding: '52px 54px 48px',
            display: 'flex',
            flexDirection: 'column',
            transform: `translate3d(${enterX + exitX}px, ${(1 - enter) * 28 + Math.sin(t * 1.1) * 7}px, 0) rotateY(${enterRotY + exitRotY}deg)`,
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Top Pill Drag Handle */}
          <div
            style={{
              width: 72,
              height: 7,
              borderRadius: 999,
              backgroundColor: 'rgba(255, 255, 255, 0.25)',
              margin: '0 auto 36px',
            }}
          />

          {/* Spotify Track Header (Cover Art + Song Title + Artist) */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 24,
              paddingBottom: 34,
              borderBottom: '1px solid rgba(255, 232, 220, 0.1)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
              {/* Minimalist Vintage Album Cover Art (Original Vector) */}
              <div
                style={{
                  width: 108,
                  height: 108,
                  borderRadius: 14,
                  overflow: 'hidden',
                  boxShadow: '0 14px 32px rgba(0, 0, 0, 0.45)',
                  border: '1px solid rgba(255, 230, 214, 0.2)',
                  flexShrink: 0,
                }}
              >
                <svg width="108" height="108" viewBox="0 0 108 108">
                  <defs>
                    <linearGradient id="miniCoverSky" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3B5B61" />
                      <stop offset="55%" stopColor="#D8A7B1" />
                      <stop offset="100%" stopColor="#8C483D" />
                    </linearGradient>
                  </defs>
                  <rect width="108" height="108" fill="url(#miniCoverSky)" />
                  <circle cx="54" cy="48" r="24" fill="#F5EFE6" opacity="0.82" />
                  <path
                    d="M 0 86 Q 28 74 54 44 Q 80 74 108 86 L 108 108 L 0 108 Z"
                    fill="#1D1214"
                  />
                  <rect x="26" y="34" width="6" height="54" fill="#1D1214" />
                  <rect x="76" y="34" width="6" height="54" fill="#1D1214" />
                </svg>
              </div>

              <div>
                <div
                  style={{
                    fontFamily: SANS_STACK,
                    fontSize: 38,
                    fontWeight: 700,
                    color: '#FFFFFF',
                    letterSpacing: '-0.6px',
                  }}
                >
                  {songTitle}
                </div>
                <div
                  style={{
                    fontFamily: SANS_STACK,
                    fontSize: 26,
                    fontWeight: 500,
                    color: 'rgba(255, 232, 224, 0.72)',
                    marginTop: 4,
                  }}
                >
                  {artist}
                </div>
              </div>
            </div>

            {/* Subtle Equalizer Pulse + Minimize Chevron */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, height: 26 }}>
                {[0, 1, 2, 3].map((b) => {
                  const h = 8 + Math.abs(Math.sin(t * 5.2 + b * 1.4)) * 18;
                  return (
                    <div
                      key={b}
                      style={{
                        width: 4,
                        height: h,
                        borderRadius: 2,
                        backgroundColor: '#F2C6B6',
                        opacity: 0.85,
                      }}
                    />
                  );
                })}
              </div>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M6 9L12 15L18 9"
                    stroke="#FFFFFF"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* Auto-Scrolling Lyrics Window */}
          <div
            style={{
              position: 'relative',
              flex: 1,
              overflow: 'hidden',
              marginTop: 24,
              marginBottom: 24,
              maskImage:
                'linear-gradient(180deg, transparent 0%, black 16%, black 82%, transparent 100%)',
              WebkitMaskImage:
                'linear-gradient(180deg, transparent 0%, black 16%, black 82%, transparent 100%)',
            }}
          >
            <div
              style={{
                paddingTop: 150,
                display: 'flex',
                flexDirection: 'column',
                gap: 54,
                transform: `translate3d(0, ${scrollY}px, 0)`,
              }}
            >
              {allDisplayLines.map((item) => {
                const isActive = item.index === activeStep;
                const isPast = item.index < activeStep;
                const distance = Math.abs(item.index - activeStep);

                const targetOpacity = isActive
                  ? 1
                  : isPast
                    ? 0.34
                    : Math.max(0.18, 0.36 - distance * 0.08);
                const targetScale = isActive ? 1.03 : 0.96;

                return (
                  <div
                    key={`${item.index}-${item.text}`}
                    style={{
                      fontFamily: SANS_STACK,
                      fontSize: 58,
                      fontWeight: 800,
                      lineHeight: 1.2,
                      letterSpacing: '-1.2px',
                      color: isActive ? '#FFFFFF' : 'rgba(248, 224, 214, 0.85)',
                      opacity: targetOpacity,
                      transform: `scale(${targetScale})`,
                      transformOrigin: 'left center',
                      textShadow: isActive
                        ? '0 0 34px rgba(255, 232, 220, 0.35), 0 8px 24px rgba(0, 0, 0, 0.35)'
                        : undefined,
                    }}
                  >
                    {item.text}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom Spotify Playback Controls */}
          <div
            style={{
              paddingTop: 22,
              borderTop: '1px solid rgba(255, 232, 220, 0.1)',
              display: 'flex',
              flexDirection: 'column',
              gap: 24,
            }}
          >
            {/* Progress Track */}
            <div>
              <div
                style={{
                  height: 7,
                  borderRadius: 999,
                  backgroundColor: 'rgba(255, 255, 255, 0.18)',
                  position: 'relative',
                }}
              >
                <div
                  style={{
                    width: `${progressPct}%`,
                    height: '100%',
                    borderRadius: 999,
                    backgroundColor: '#FFFFFF',
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    left: `${progressPct}%`,
                    top: '50%',
                    width: 18,
                    height: 18,
                    borderRadius: '50%',
                    backgroundColor: '#FFFFFF',
                    transform: 'translate(-50%, -50%)',
                    boxShadow: '0 2px 10px rgba(0,0,0,0.45)',
                  }}
                />
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginTop: 12,
                  fontFamily: SANS_STACK,
                  fontSize: 19,
                  fontWeight: 500,
                  color: 'rgba(255, 232, 224, 0.62)',
                }}
              >
                <span>01:{String(Math.floor(13 + (frame / fps))).padStart(2, '0')}</span>
                <span>05:51</span>
              </div>
            </div>

            {/* Play Button & Secondary Action Icons */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              {/* Share Icon */}
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" opacity="0.78">
                <path
                  d="M12 3V15M12 3L8 7M12 3L16 7M5 12V19C5 20.1 5.9 21 7 21H17C18.1 21 19 20.1 19 19V12"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>

              {/* Center White Pause Circle */}
              <div
                style={{
                  width: 82,
                  height: 82,
                  borderRadius: '50%',
                  backgroundColor: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 9,
                  boxShadow: '0 10px 26px rgba(0, 0, 0, 0.35)',
                }}
              >
                <div style={{ width: 8, height: 28, borderRadius: 3, backgroundColor: '#2C1012' }} />
                <div style={{ width: 8, height: 28, borderRadius: 3, backgroundColor: '#2C1012' }} />
              </div>

              {/* Heart Icon */}
              <svg width="32" height="32" viewBox="0 0 24 24" fill="#F2C6B6">
                <path d="M12 21.35L10.55 20.03C5.4 15.36 2 12.28 2 8.5C2 5.42 4.42 3 7.5 3C9.24 3 10.91 3.81 12 5.09C13.09 3.81 14.76 3 16.5 3C19.58 3 22 5.42 22 8.5C22 12.28 18.6 15.36 13.45 20.04L12 21.35Z" />
              </svg>
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
