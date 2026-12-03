import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { CAMERA_EASE, UI_SPRING_BUBBLE, UI_SPRING_SOFT, uiSpring } from '../../utils/camera3d';

interface IMessageSceneProps {
  contactName: string;
  lines: [string, string, string];
  opacity?: number;
}

const SANS_STACK =
  "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'DM Sans', 'Inter', system-ui, sans-serif";

interface ChatBubbleProps {
  text: string;
  appearFrame: number;
  hasTail?: boolean;
  isHero?: boolean;
  tapbackFrame?: number;
}

const BlueIMessageBubble: React.FC<ChatBubbleProps> = ({
  text,
  appearFrame,
  hasTail = false,
  isHero = false,
  tapbackFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const p = uiSpring(frame, fps, appearFrame, UI_SPRING_BUBBLE);
  if (p <= 0.005) return null;

  const scale = interpolate(p, [0, 1], [0.74, 1]);
  const translateY = interpolate(p, [0, 1], [54, 0]);
  const rotateX = interpolate(p, [0, 1], [18, 0]);
  const rotateY = interpolate(p, [0, 1], [12, 0]);
  const opacity = interpolate(p, [0, 0.35], [0, 1], { extrapolateRight: 'clamp' });

  const tapbackSpring =
    tapbackFrame !== undefined ? uiSpring(frame, fps, tapbackFrame, UI_SPRING_BUBBLE) : 0;

  return (
    <div
      style={{
        position: 'relative',
        alignSelf: 'flex-end',
        maxWidth: 740,
        opacity,
        transform: `perspective(900px) translate3d(0, ${translateY}px, 0) scale(${scale}) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
        transformOrigin: 'bottom right',
      }}
    >
      {/* iOS Heart Tapback Badge */}
      {tapbackFrame !== undefined && tapbackSpring > 0.01 && (
        <div
          style={{
            position: 'absolute',
            top: -24,
            left: -18,
            width: 56,
            height: 56,
            borderRadius: '50%',
            backgroundColor: '#2C2C2E',
            border: '3px solid #000000',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 4,
            transform: `scale(${tapbackSpring}) rotate(${(1 - tapbackSpring) * -22}deg)`,
            boxShadow: '0 8px 20px rgba(0,0,0,0.6)',
          }}
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="#FF375F">
            <path d="M12 21.35L10.55 20.03C5.4 15.36 2 12.28 2 8.5C2 5.42 4.42 3 7.5 3C9.24 3 10.91 3.81 12 5.09C13.09 3.81 14.76 3 16.5 3C19.58 3 22 5.42 22 8.5C22 12.28 18.6 15.36 13.45 20.04L12 21.35Z" />
          </svg>
        </div>
      )}

      <div
        style={{
          position: 'relative',
          padding: isHero ? '28px 36px' : '24px 34px',
          borderRadius: 36,
          background: isHero
            ? 'linear-gradient(175deg, #32A4FF 0%, #0A84FF 65%, #0066E0 100%)'
            : 'linear-gradient(180deg, #2799FF 0%, #0A84FF 100%)',
          color: '#FFFFFF',
          fontFamily: SANS_STACK,
          fontSize: isHero ? 50 : 46,
          fontWeight: isHero ? 700 : 600,
          lineHeight: 1.24,
          letterSpacing: '-0.8px',
          boxShadow: isHero
            ? '0 22px 54px rgba(10, 132, 255, 0.42)'
            : '0 16px 40px rgba(10, 132, 255, 0.25)',
        }}
      >
        {text}

        {/* Authentic iMessage Curved Speech Tail on Last Consecutive Bubble */}
        {hasTail && (
          <svg
            width="28"
            height="28"
            viewBox="0 0 28 28"
            style={{
              position: 'absolute',
              right: -8,
              bottom: 0,
            }}
          >
            <path
              d="M 8 0 C 8 15, 14 23, 28 26 C 18 28, 7 25, 0 18 Z"
              fill={isHero ? '#0066E0' : '#0A84FF'}
            />
          </svg>
        )}
      </div>
    </div>
  );
};

/**
 * Scene 3 (00:13 - 00:20 @ 60fps, local frames 0..434):
 * Pure jet-black iMessage Chat Bubbles UI with tilted 3D perspective & spring bubbles.
 */
export const IMessageScene: React.FC<IMessageSceneProps> = ({
  contactName,
  lines,
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  if (opacity <= 0.005) return null;

  const containerEnter = uiSpring(frame, fps, 0, UI_SPRING_SOFT);
  const enterX = interpolate(frame, [0, 48], [280, 0], {
    easing: CAMERA_EASE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const enterRotY = interpolate(frame, [0, 48], [-22, -4], {
    easing: CAMERA_EASE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Final smooth fade to black at end of video (local frames 612..680 -> global 26.8s..28.0s)
  const finalFadeOut = interpolate(frame, [612, 680], [1, 0], {
    easing: CAMERA_EASE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Brief iOS typing indicator bubble before Bubble 3 pops in (local frames 356..428)
  const showTyping = frame >= 356 && frame < 428;
  const typingSpring = uiSpring(frame, fps, 356, UI_SPRING_BUBBLE);

  // "Delivered" label appears right after Bubble 3
  const deliveredOpacity = interpolate(frame, [465, 495], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        opacity: opacity * finalFadeOut,
        backgroundColor: '#000000',
        overflow: 'hidden',
      }}
    >
      {/* Subtle Pure Black Depth Glow behind Blue Bubbles */}
      <div
        style={{
          position: 'absolute',
          right: -120,
          top: '38%',
          width: 780,
          height: 780,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(10, 132, 255, 0.16) 0%, rgba(10, 132, 255, 0.04) 48%, transparent 74%)',
          filter: 'blur(60px)',
        }}
      />

      {/* Tilted 3D iMessage Interface Frame */}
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
            height: 1420,
            borderRadius: 46,
            backgroundColor: 'rgba(10, 10, 12, 0.96)',
            border: '1.5px solid rgba(255, 255, 255, 0.1)',
            boxShadow:
              '0 50px 140px rgba(0, 0, 0, 0.95), 0 0 80px rgba(10, 132, 255, 0.12)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            transform: `translate3d(${enterX}px, ${(1 - containerEnter) * 40 + Math.sin(t * 1.1) * 6}px, 0) rotateY(${enterRotY}deg) rotateX(3deg)`,
            transformStyle: 'preserve-3d',
          }}
        >
          {/* iMessage Top Header */}
          <div
            style={{
              padding: '38px 42px 26px',
              backgroundColor: 'rgba(28, 28, 30, 0.72)',
              borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            {/* Back Chevron */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#0A84FF' }}>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
                <path
                  d="M15 18L9 12L15 6"
                  stroke="#0A84FF"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span
                style={{
                  fontFamily: SANS_STACK,
                  fontSize: 22,
                  fontWeight: 500,
                  backgroundColor: '#0A84FF',
                  color: '#FFFFFF',
                  borderRadius: 999,
                  padding: '2px 10px',
                }}
              >
                7
              </span>
            </div>

            {/* Contact Avatar & Name */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <div
                style={{
                  width: 70,
                  height: 70,
                  borderRadius: '50%',
                  background: 'linear-gradient(145deg, #4A6B6F 0%, #D8A7B1 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: SANS_STACK,
                  fontSize: 26,
                  fontWeight: 700,
                  color: '#FFFFFF',
                  boxShadow: '0 6px 18px rgba(0,0,0,0.4)',
                }}
              >
                BB
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <span
                  style={{
                    fontFamily: SANS_STACK,
                    fontSize: 24,
                    fontWeight: 600,
                    color: '#FFFFFF',
                  }}
                >
                  {contactName}
                </span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M9 18L15 12L9 6"
                    stroke="#8E8E93"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>

            {/* Video / Info Glyph */}
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
              <rect x="2" y="6" width="14" height="12" rx="3" stroke="#0A84FF" strokeWidth="1.9" />
              <path
                d="M16 10.5L21 7.5V16.5L16 13.5"
                stroke="#0A84FF"
                strokeWidth="1.9"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* Chat Thread Canvas */}
          <div
            style={{
              flex: 1,
              padding: '38px 44px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: 22,
            }}
          >
            {/* iMessage Timestamp Divider */}
            <div
              style={{
                textAlign: 'center',
                marginBottom: 24,
                fontFamily: SANS_STACK,
                fontSize: 20,
                fontWeight: 500,
                color: '#8E8E93',
              }}
            >
              <div>iMessage</div>
              <div style={{ marginTop: 4 }}>Today 11:58 PM</div>
            </div>

            {/* Bubble 1: "Yeah, my boyfriend's pretty cool" (~17.3s) */}
            <BlueIMessageBubble text={lines[0]} appearFrame={42} />

            {/* Bubble 2: "But he's not as cool as me" (~20.6s) */}
            <BlueIMessageBubble text={lines[1]} appearFrame={240} />

            {/* Typing Indicator before Bubble 3 */}
            {showTyping && (
              <div
                style={{
                  alignSelf: 'flex-start',
                  padding: '22px 28px',
                  borderRadius: 32,
                  backgroundColor: '#262629',
                  display: 'flex',
                  gap: 10,
                  transform: `scale(${typingSpring})`,
                  transformOrigin: 'bottom left',
                }}
              >
                {[0, 1, 2].map((dot) => {
                  const bounce = 0.45 + 0.55 * Math.abs(Math.sin(t * 7 + dot * 0.9));
                  return (
                    <div
                      key={dot}
                      style={{
                        width: 14,
                        height: 14,
                        borderRadius: '50%',
                        backgroundColor: '#8E8E93',
                        opacity: bounce,
                        transform: `translateY(${-bounce * 4}px)`,
                      }}
                    />
                  );
                })}
              </div>
            )}

            {/* Bubble 3: "'Cause I'm a Brooklyn baby" (~23.9s) */}
            <BlueIMessageBubble
              text={lines[2]}
              appearFrame={438}
              hasTail
              isHero
              tapbackFrame={505}
            />

            {/* "Delivered" Read Receipt */}
            <div
              style={{
                alignSelf: 'flex-end',
                fontFamily: SANS_STACK,
                fontSize: 20,
                fontWeight: 500,
                color: '#8E8E93',
                marginTop: -6,
                marginRight: 8,
                opacity: deliveredOpacity,
              }}
            >
              Delivered
            </div>
          </div>

          {/* Bottom iMessage Composer Pill */}
          <div
            style={{
              padding: '22px 34px 34px',
              display: 'flex',
              alignItems: 'center',
              gap: 18,
              borderTop: '1px solid rgba(255, 255, 255, 0.06)',
              backgroundColor: 'rgba(18, 18, 20, 0.85)',
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: '50%',
                backgroundColor: '#2C2C2E',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#8E8E93',
                fontSize: 32,
                fontFamily: SANS_STACK,
              }}
            >
              +
            </div>
            <div
              style={{
                flex: 1,
                height: 54,
                borderRadius: 999,
                border: '1.5px solid rgba(255, 255, 255, 0.16)',
                padding: '0 24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontFamily: SANS_STACK,
                fontSize: 23,
                color: '#636366',
              }}
            >
              <span>iMessage</span>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: '50%',
                  backgroundColor: '#0A84FF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M12 19V5M12 5L6 11M12 5L18 11"
                    stroke="#FFFFFF"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
