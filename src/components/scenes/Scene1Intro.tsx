import React, { useMemo } from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_CUSTOM_COPY, type CustomizableCopy } from '../../config/composition';
import { BROOKLYN_FONTS, BROOKLYN_PALETTE } from '../../theme/brooklynPalette';
import {
  BLOOM_EASE,
  DRIFT_EASE,
  DREAMY_SPRING,
  VELVET_SPRING,
  dreamySpring,
  seededRandom,
  silkInterpolate,
} from '../../utils/motion';

interface Scene1IntroProps {
  copy?: Partial<CustomizableCopy>;
  /** Total local frame span including overlap tail */
  durationInFrames?: number;
}

/**
 * Scene 1 (00:00 - 00:08)
 * Golden hour Brooklyn Bridge & red-brick brownstones with slow multi-plane parallax
 * and classic serif typography emerging via fade-in + blur-to-sharp.
 */
export const Scene1Intro: React.FC<Scene1IntroProps> = ({
  copy: copyOverrides,
  durationInFrames = 258,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const copy = { ...DEFAULT_CUSTOM_COPY, ...copyOverrides };

  // Global scene fade-in (from soft noir) and cross-dissolve tail into Scene 2
  const sceneFadeIn = silkInterpolate(frame, [0, 26], [0, 1], BLOOM_EASE);
  const sceneFadeOut = interpolate(
    frame,
    [durationInFrames - 28, durationInFrames],
    [1, 0],
    {
      easing: DRIFT_EASE,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );
  const masterOpacity = sceneFadeIn * sceneFadeOut;

  // Slow continuous dreamy camera drift & multi-plane parallax progression (0 -> 1 over 8s)
  const driftProgress = silkInterpolate(frame, [0, 240], [0, 1], DRIFT_EASE);

  // Subtle camera breath / zoom-in
  const cameraScale = 1 + driftProgress * 0.045;
  const sunDriftY = driftProgress * 46;
  const skyShiftY = driftProgress * 18;
  const skylineParallaxX = -driftProgress * 22;
  const skylineParallaxY = driftProgress * 16;
  const bridgeParallaxX = -driftProgress * 42;
  const bridgeParallaxY = driftProgress * 24;
  const brickParallaxX = -driftProgress * 72;
  const brickParallaxY = driftProgress * 32;

  // Typography reveal: high-damping spring + blur-to-sharp
  const kickerSpring = dreamySpring(frame, fps, 16, DREAMY_SPRING);
  const title1Spring = dreamySpring(frame, fps, 28, VELVET_SPRING);
  const title2Spring = dreamySpring(frame, fps, 42, VELVET_SPRING);
  const ruleSpring = dreamySpring(frame, fps, 58, DREAMY_SPRING);
  const epigraphSpring = dreamySpring(frame, fps, 68, DREAMY_SPRING);

  const kickerBlur = interpolate(kickerSpring, [0, 1], [10, 0]);
  const title1Blur = interpolate(title1Spring, [0, 1], [22, 0]);
  const title2Blur = interpolate(title2Spring, [0, 1], [24, 0]);
  const epigraphBlur = interpolate(epigraphSpring, [0, 1], [12, 0]);

  const kickerTracking = interpolate(kickerSpring, [0, 1], [12, 6.5]);

  // Subtle ambient dust motes floating in golden hour air
  const dustMotes = useMemo(() => {
    return Array.from({ length: 22 }, (_, i) => ({
      baseX: seededRandom(i * 19 + 1) * 1080,
      baseY: 420 + seededRandom(i * 23 + 2) * 1180,
      r: 1.5 + seededRandom(i * 31 + 3) * 2.8,
      speedY: 16 + seededRandom(i * 37 + 4) * 26,
      phase: seededRandom(i * 41 + 5) * Math.PI * 2,
      opacity: 0.2 + seededRandom(i * 43 + 6) * 0.45,
    }));
  }, []);

  // East River water reflection bands
  const riverShimmers = useMemo(() => {
    return Array.from({ length: 16 }, (_, i) => ({
      y: 1210 + i * 16,
      baseW: 260 - i * 8,
      phase: i * 0.65,
      opacity: 0.16 + (1 - i / 16) * 0.34,
    }));
  }, []);

  // Bridge suspender cable X positions
  const leftSpanCables = useMemo(
    () => Array.from({ length: 12 }, (_, i) => 10 + i * 27),
    []
  );
  const centerSpanCables = useMemo(
    () => Array.from({ length: 15 }, (_, i) => 360 + i * 26),
    []
  );
  const rightSpanCables = useMemo(
    () => Array.from({ length: 11 }, (_, i) => 800 + i * 27),
    []
  );

  // Diagonal stay rays from towers
  const leftTowerStays = useMemo(
    () => [-230, -175, -125, -75, 75, 130, 190, 250, 310],
    []
  );
  const rightTowerStays = useMemo(
    () => [-240, -180, -120, -65, 65, 120, 180, 235],
    []
  );

  // Glowing brownstone windows
  const leftBrickWindows = useMemo(() => {
    const wins: Array<{ x: number; y: number; lit: boolean; phase: number }> = [];
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 3; col++) {
        const seed = row * 7 + col * 13 + 3;
        wins.push({
          x: 34 + col * 74,
          y: 1295 + row * 102,
          lit: seededRandom(seed) > 0.34,
          phase: seededRandom(seed + 9) * Math.PI * 2,
        });
      }
    }
    return wins;
  }, []);

  const rightBrickWindows = useMemo(() => {
    const wins: Array<{ x: number; y: number; lit: boolean; phase: number }> = [];
    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < 4; col++) {
        const seed = row * 11 + col * 17 + 19;
        wins.push({
          x: 742 + col * 78,
          y: 1215 + row * 104,
          lit: seededRandom(seed) > 0.3,
          phase: seededRandom(seed + 4) * Math.PI * 2,
        });
      }
    }
    return wins;
  }, []);

  const timeSec = frame / fps;

  return (
    <AbsoluteFill
      style={{
        opacity: masterOpacity,
        backgroundColor: BROOKLYN_PALETTE.deepCharcoal,
        overflow: 'hidden',
      }}
    >
      <AbsoluteFill
        style={{
          transform: `scale(${cameraScale})`,
          transformOrigin: '50% 58%',
        }}
      >
        {/* PLANE 0: Golden Hour Sunset Sky */}
        <AbsoluteFill
          style={{
            transform: `translate3d(0, ${skyShiftY}px, 0) scale(1.06)`,
            background: `linear-gradient(
              180deg,
              ${BROOKLYN_PALETTE.deepCharcoal} 0%,
              ${BROOKLYN_PALETTE.fadedTealDeep} 22%,
              ${BROOKLYN_PALETTE.fadedTeal} 40%,
              ${BROOKLYN_PALETTE.dustyRoseMuted} 56%,
              ${BROOKLYN_PALETTE.dustyRose} 66%,
              ${BROOKLYN_PALETTE.goldenHourAmber} 79%,
              ${BROOKLYN_PALETTE.warmSepia} 88%,
              ${BROOKLYN_PALETTE.deepCharcoal} 100%
            )`,
          }}
        />

        {/* Setting Sun Glow Behind Bridge */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 865 + sunDriftY,
            width: 680,
            height: 680,
            transform: 'translate(-50%, -50%)',
            borderRadius: '50%',
            background: `radial-gradient(circle, ${BROOKLYN_PALETTE.creamyOffWhite}CC 0%, ${BROOKLYN_PALETTE.goldenHourSun}AA 22%, ${BROOKLYN_PALETTE.goldenHourAmber}55 48%, transparent 74%)`,
            filter: 'blur(26px)',
            opacity: 0.88,
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 905 + sunDriftY,
            width: 210,
            height: 210,
            transform: 'translate(-50%, -50%)',
            borderRadius: '50%',
            background: `radial-gradient(circle, ${BROOKLYN_PALETTE.creamyOffWhite} 0%, ${BROOKLYN_PALETTE.goldenHourSun} 65%, ${BROOKLYN_PALETTE.goldenHourAmber}00 100%)`,
            opacity: 0.72,
            filter: 'blur(4px)',
          }}
        />

        {/* Soft Twilight Cloud Ribbons */}
        <svg
          width="1080"
          height="1920"
          viewBox="0 0 1080 1920"
          style={{
            position: 'absolute',
            inset: 0,
            transform: `translate3d(${skylineParallaxX * 0.45}px, ${skyShiftY * 0.5}px, 0)`,
            opacity: 0.48,
          }}
        >
          <path
            d="M -80 680 Q 220 635 510 675 T 1160 660 L 1160 715 Q 760 725 460 705 T -80 720 Z"
            fill={BROOKLYN_PALETTE.dustyRoseGlow}
            opacity="0.28"
          />
          <path
            d="M -100 540 Q 290 500 620 535 T 1180 515 L 1180 555 Q 720 568 420 548 T -100 562 Z"
            fill={BROOKLYN_PALETTE.fadedTealMist}
            opacity="0.26"
          />
          <path
            d="M -40 795 Q 340 765 690 792 T 1140 778 L 1140 822 Q 700 830 350 814 T -40 825 Z"
            fill={BROOKLYN_PALETTE.goldenHourSun}
            opacity="0.32"
          />
        </svg>

        {/* PLANE 1: Distant Lower Manhattan Skyline & Shimmering East River */}
        <svg
          width="1180"
          height="1920"
          viewBox="0 0 1180 1920"
          style={{
            position: 'absolute',
            left: -50,
            top: 0,
            transform: `translate3d(${skylineParallaxX}px, ${skylineParallaxY}px, 0)`,
          }}
        >
          <defs>
            <linearGradient id="skylineHaze" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={BROOKLYN_PALETTE.fadedTealDeep} stopOpacity="0.82" />
              <stop offset="100%" stopColor={BROOKLYN_PALETTE.deepCharcoal} stopOpacity="0.96" />
            </linearGradient>
            <linearGradient id="eastRiverGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={BROOKLYN_PALETTE.warmSepia} stopOpacity="0.65" />
              <stop offset="35%" stopColor={BROOKLYN_PALETTE.fadedTealDeep} stopOpacity="0.92" />
              <stop offset="100%" stopColor={BROOKLYN_PALETTE.deepCharcoal} stopOpacity="1" />
            </linearGradient>
          </defs>

          {/* Distant 1960s Manhattan Skyline Silhouettes */}
          <path
            d="M 0 1190 L 0 1070 L 38 1070 L 38 1010 L 82 1010 L 82 1085 L 128 1085 L 128 960 L 154 960 L 154 925 L 166 925 L 166 960 L 194 960 L 194 1060 L 250 1060 L 250 1020 L 310 1020 L 310 1088 L 380 1088 L 380 990 L 420 990 L 420 945 L 434 910 L 448 945 L 448 995 L 490 995 L 490 1075 L 555 1075 L 555 975 L 615 975 L 615 1055 L 665 1055 L 665 1012 L 735 1012 L 735 1080 L 790 1080 L 790 950 L 845 950 L 845 1045 L 910 1045 L 910 985 L 968 985 L 968 1065 L 1035 1065 L 1035 1015 L 1110 1015 L 1110 1075 L 1180 1075 L 1180 1190 Z"
            fill="url(#skylineHaze)"
            opacity="0.78"
          />

          {/* East River Water Band */}
          <rect x="0" y="1186" width="1180" height="450" fill="url(#eastRiverGrad)" />

          {/* Golden Sunset Water Reflections */}
          {riverShimmers.map((s, idx) => {
            const waveW = s.baseW + Math.sin(timeSec * 1.4 + s.phase) * 28;
            const waveX = 590 - waveW / 2 + Math.cos(timeSec * 0.9 + s.phase) * 18;
            return (
              <rect
                key={idx}
                x={waveX}
                y={s.y}
                width={waveW}
                height={3.2}
                rx={2}
                fill={idx % 3 === 0 ? BROOKLYN_PALETTE.dustyRoseGlow : BROOKLYN_PALETTE.goldenHourSun}
                opacity={s.opacity}
              />
            );
          })}
        </svg>

        {/* PLANE 2: Brooklyn Bridge Silhouette */}
        <svg
          width="1220"
          height="1920"
          viewBox="0 0 1220 1920"
          style={{
            position: 'absolute',
            left: -70,
            top: 0,
            transform: `translate3d(${bridgeParallaxX}px, ${bridgeParallaxY}px, 0)`,
          }}
        >
          <defs>
            <linearGradient id="bridgeStone" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={BROOKLYN_PALETTE.deepCharcoal} />
              <stop offset="88%" stopColor="#2E2930" />
              <stop offset="100%" stopColor={BROOKLYN_PALETTE.warmSepiaDeep} />
            </linearGradient>
          </defs>

          {/* Main Parabolic Suspension Cables */}
          <path
            d="M -30 1045 Q 160 1005 318 710"
            fill="none"
            stroke={BROOKLYN_PALETTE.deepCharcoal}
            strokeWidth="5.5"
          />
          <path
            d="M 342 710 Q 555 1038 776 765"
            fill="none"
            stroke={BROOKLYN_PALETTE.deepCharcoal}
            strokeWidth="5"
          />
          <path
            d="M 796 765 Q 985 1020 1240 1052"
            fill="none"
            stroke={BROOKLYN_PALETTE.deepCharcoal}
            strokeWidth="4.2"
          />
          {/* Secondary companion cable for depth */}
          <path
            d="M 352 722 Q 560 1046 784 775"
            fill="none"
            stroke={BROOKLYN_PALETTE.fadedTealDeep}
            strokeWidth="3"
            opacity="0.85"
          />

          {/* Vertical Suspender Ropes */}
          {leftSpanCables.map((x, idx) => {
            const t = (x - 10) / 308;
            const yCable = 1040 * (1 - t) * (1 - t) + 2 * (1 - t) * t * 985 + t * t * 712;
            return (
              <line
                key={`lc-${idx}`}
                x1={x}
                y1={yCable}
                x2={x}
                y2={1062}
                stroke={BROOKLYN_PALETTE.deepCharcoal}
                strokeWidth="1.4"
                opacity="0.72"
              />
            );
          })}
          {centerSpanCables.map((x, idx) => {
            const t = (x - 342) / 434;
            const yCable = 710 * (1 - t) * (1 - t) + 2 * (1 - t) * t * 1038 + t * t * 765;
            return (
              <line
                key={`cc-${idx}`}
                x1={x}
                y1={yCable}
                x2={x}
                y2={1062}
                stroke={BROOKLYN_PALETTE.deepCharcoal}
                strokeWidth="1.5"
                opacity="0.78"
              />
            );
          })}
          {rightSpanCables.map((x, idx) => {
            const t = (x - 796) / 444;
            const yCable = 765 * (1 - t) * (1 - t) + 2 * (1 - t) * t * 1018 + t * t * 1052;
            return (
              <line
                key={`rc-${idx}`}
                x1={x}
                y1={yCable}
                x2={x}
                y2={1062}
                stroke={BROOKLYN_PALETTE.deepCharcoal}
                strokeWidth="1.2"
                opacity="0.68"
              />
            );
          })}

          {/* Radiating Roebling Diagonal Stay Cables from Tower Tops */}
          {leftTowerStays.map((dx, idx) => (
            <line
              key={`ls-${idx}`}
              x1={330}
              y1={715}
              x2={330 + dx}
              y2={1060}
              stroke={BROOKLYN_PALETTE.deepCharcoal}
              strokeWidth="1.35"
              opacity="0.65"
            />
          ))}
          {rightTowerStays.map((dx, idx) => (
            <line
              key={`rs-${idx}`}
              x1={785}
              y1={768}
              x2={785 + dx}
              y2={1060}
              stroke={BROOKLYN_PALETTE.deepCharcoal}
              strokeWidth="1.15"
              opacity="0.58"
            />
          ))}

          {/* Bridge Deck & Steel Truss */}
          <rect x="-30" y="1056" width="1280" height="24" fill={BROOKLYN_PALETTE.deepCharcoal} />
          <line
            x1="-30"
            y1="1056"
            x2="1250"
            y2="1056"
            stroke={BROOKLYN_PALETTE.warmSepiaSoft}
            strokeWidth="1.5"
            opacity="0.45"
          />
          <rect x="-30" y="1080" width="1280" height="8" fill={BROOKLYN_PALETTE.fadedTealDeep} opacity="0.85" />

          {/* Tiny Bridge Deck Lamp Dots */}
          {Array.from({ length: 18 }, (_, i) => (
            <circle
              key={`lamp-${i}`}
              cx={40 + i * 68}
              cy={1052}
              r={2.5}
              fill={BROOKLYN_PALETTE.goldenHourSun}
              opacity={0.55 + Math.sin(timeSec * 1.8 + i) * 0.2}
            />
          ))}

          {/* Left Gothic Stone Tower (Hero) */}
          <g>
            {/* Base pier & upper body with twin Gothic pointed arches cut out */}
            <path
              fillRule="evenodd"
              fill="url(#bridgeStone)"
              d="
                M 294 1280 L 294 745 L 288 730 L 288 708 L 372 708 L 372 730 L 366 745 L 366 1280 Z
                M 308 1038 L 308 825 Q 318 785 327 825 L 327 1038 Z
                M 334 1038 L 334 825 Q 344 785 353 825 L 353 1038 Z
              "
            />
            {/* Warm golden rim light along tower edge */}
            <line
              x1="366"
              y1="745"
              x2="366"
              y2="1220"
              stroke={BROOKLYN_PALETTE.goldenHourSun}
              strokeWidth="2"
              opacity="0.42"
            />
          </g>

          {/* Right Gothic Stone Tower (Receding) */}
          <g opacity="0.9">
            <path
              fillRule="evenodd"
              fill={BROOKLYN_PALETTE.deepCharcoal}
              d="
                M 756 1255 L 756 792 L 751 780 L 751 762 L 818 762 L 818 780 L 813 792 L 813 1255 Z
                M 767 1038 L 767 860 Q 775 828 782 860 L 782 1038 Z
                M 788 1038 L 788 860 Q 796 828 803 860 L 803 1038 Z
              "
            />
          </g>
        </svg>

        {/* PLANE 3: Foreground Red-Brick Brooklyn Apartments & Brownstones */}
        <svg
          width="1260"
          height="1920"
          viewBox="0 0 1260 1920"
          style={{
            position: 'absolute',
            left: -90,
            top: 0,
            transform: `translate3d(${brickParallaxX}px, ${brickParallaxY}px, 0)`,
          }}
        >
          <defs>
            <linearGradient id="brickLeftGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={BROOKLYN_PALETTE.brickRust} />
              <stop offset="60%" stopColor={BROOKLYN_PALETTE.brickShadow} />
              <stop offset="100%" stopColor={BROOKLYN_PALETTE.deepCharcoal} />
            </linearGradient>
            <linearGradient id="brickRightGrad" x1="1" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#77443F" />
              <stop offset="55%" stopColor={BROOKLYN_PALETTE.brickShadow} />
              <stop offset="100%" stopColor={BROOKLYN_PALETTE.deepCharcoal} />
            </linearGradient>
          </defs>

          {/* Mid-ground brownstone terrace row spanning lower horizon */}
          <path
            d="M 0 1920 L 0 1560 L 180 1560 L 180 1515 L 340 1515 L 340 1545 L 495 1545 L 495 1495 L 650 1495 L 650 1540 L 835 1540 L 835 1480 L 1260 1480 L 1260 1920 Z"
            fill={BROOKLYN_PALETTE.deepCharcoal}
            opacity="0.96"
          />

          {/* Left Red-Brick Tenement Building */}
          <rect x="0" y="1240" width="295" height="680" fill="url(#brickLeftGrad)" />
          {/* Roofline Cornice */}
          <rect x="0" y="1222" width="308" height="22" fill={BROOKLYN_PALETTE.deepCharcoal} />
          <rect
            x="0"
            y="1244"
            width="302"
            height="5"
            fill={BROOKLYN_PALETTE.warmSepia}
            opacity="0.45"
          />

          {/* Iconic Brooklyn Wooden Water Tower on Left Roof */}
          <g transform="translate(86, 1088)">
            <line x1="22" y1="78" x2="10" y2="134" stroke={BROOKLYN_PALETTE.deepCharcoal} strokeWidth="5" />
            <line x1="68" y1="78" x2="80" y2="134" stroke={BROOKLYN_PALETTE.deepCharcoal} strokeWidth="5" />
            <line x1="14" y1="108" x2="76" y2="108" stroke={BROOKLYN_PALETTE.deepCharcoal} strokeWidth="3.5" />
            <rect x="14" y="24" width="62" height="58" rx="3" fill="#3B2424" />
            <polygon points="8,24 45,0 82,24" fill={BROOKLYN_PALETTE.deepCharcoal} />
            <line x1="14" y1="42" x2="76" y2="42" stroke={BROOKLYN_PALETTE.deepCharcoal} strokeWidth="2.5" />
            <line x1="14" y1="62" x2="76" y2="62" stroke={BROOKLYN_PALETTE.deepCharcoal} strokeWidth="2.5" />
          </g>

          {/* Left Building Windows */}
          {leftBrickWindows.map((w, i) => {
            const flicker = 0.72 + Math.sin(timeSec * 1.1 + w.phase) * 0.14;
            return (
              <g key={`lw-${i}`}>
                <rect
                  x={w.x}
                  y={w.y}
                  width={36}
                  height={58}
                  rx={3}
                  fill={w.lit ? BROOKLYN_PALETTE.windowGlow : '#211A1E'}
                  opacity={w.lit ? flicker : 0.92}
                />
                <rect
                  x={w.x - 3}
                  y={w.y + 58}
                  width={42}
                  height={5}
                  fill={BROOKLYN_PALETTE.deepCharcoal}
                />
              </g>
            );
          })}

          {/* Left Wrought-Iron Fire Escape */}
          <g stroke={BROOKLYN_PALETTE.deepCharcoal} strokeWidth="3.5" fill="none" opacity="0.92">
            {[1350, 1452, 1554, 1656].map((yPos, idx) => (
              <g key={`fe-${idx}`}>
                <rect x="78" y={yPos - 18} width="128" height="20" />
                <line x1="102" y1={yPos - 18} x2="102" y2={yPos + 2} strokeWidth="2" />
                <line x1="142" y1={yPos - 18} x2="142" y2={yPos + 2} strokeWidth="2" />
                <line x1="182" y1={yPos - 18} x2="182" y2={yPos + 2} strokeWidth="2" />
                {idx < 3 && (
                  <line x1="185" y1={yPos + 2} x2="98" y2={yPos + 84} strokeWidth="3" />
                )}
              </g>
            ))}
          </g>

          {/* Right Red-Brick Apartment Facade */}
          <rect x="710" y="1165" width="550" height="755" fill="url(#brickRightGrad)" />
          <rect x="698" y="1146" width="562" height="22" fill={BROOKLYN_PALETTE.deepCharcoal} />
          <line
            x1="710"
            y1="1165"
            x2="710"
            y2="1920"
            stroke={BROOKLYN_PALETTE.warmSepia}
            strokeWidth="2.5"
            opacity="0.38"
          />

          {/* Right Building Windows */}
          {rightBrickWindows.map((w, i) => {
            const flicker = 0.7 + Math.cos(timeSec * 0.95 + w.phase) * 0.16;
            return (
              <g key={`rw-${i}`}>
                <rect
                  x={w.x}
                  y={w.y}
                  width={38}
                  height={62}
                  rx={4}
                  fill={w.lit ? BROOKLYN_PALETTE.windowGlow : '#211B1F'}
                  opacity={w.lit ? flicker : 0.92}
                />
                <rect
                  x={w.x - 4}
                  y={w.y - 6}
                  width={46}
                  height={6}
                  fill={BROOKLYN_PALETTE.deepCharcoal}
                />
              </g>
            );
          })}

          {/* Subtle Foreground Stoop / Street Lamp Glow */}
          <circle
            cx="545"
            cy="1515"
            r="95"
            fill={BROOKLYN_PALETTE.goldenHourAmber}
            opacity="0.14"
          />
          <line
            x1="545"
            y1="1520"
            x2="545"
            y2="1920"
            stroke={BROOKLYN_PALETTE.deepCharcoal}
            strokeWidth="6"
          />
          <circle cx="545" cy="1515" r="9" fill={BROOKLYN_PALETTE.creamyOffWhite} opacity="0.88" />
        </svg>

        {/* PLANE 4: Golden Dust Motes Floating in Twilight Air */}
        <svg
          width="1080"
          height="1920"
          viewBox="0 0 1080 1920"
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
        >
          {dustMotes.map((m, i) => {
            const y = m.baseY - timeSec * m.speedY;
            const x = m.baseX + Math.sin(timeSec * 0.9 + m.phase) * 24;
            return (
              <circle
                key={i}
                cx={x}
                cy={y}
                r={m.r}
                fill={i % 2 === 0 ? BROOKLYN_PALETTE.goldenHourSun : BROOKLYN_PALETTE.dustyRoseGlow}
                opacity={m.opacity * (0.65 + 0.35 * Math.sin(timeSec * 1.5 + m.phase))}
              />
            );
          })}
        </svg>
      </AbsoluteFill>

      {/* TITLE TYPOGRAPHY OVERLAY: Classic Serif Fade-In & Blur-to-Sharp */}
      <AbsoluteFill
        style={{
          justifyContent: 'flex-start',
          alignItems: 'center',
          paddingTop: 222,
          pointerEvents: 'none',
        }}
      >
        {/* Dateline Kicker */}
        <div
          style={{
            fontFamily: BROOKLYN_FONTS.typewriter,
            fontSize: 22,
            letterSpacing: `${kickerTracking}px`,
            color: BROOKLYN_PALETTE.creamyOffWhite,
            opacity: kickerSpring * 0.85,
            filter: `blur(${kickerBlur}px)`,
            transform: `translate3d(0, ${(1 - kickerSpring) * 18}px, 0)`,
            marginBottom: 28,
            textTransform: 'uppercase',
            textShadow: '0 2px 18px rgba(30, 30, 36, 0.55)',
          }}
        >
          {copy.kicker}
        </div>

        {/* Hero Title Line 1 */}
        <div
          style={{
            fontFamily: BROOKLYN_FONTS.displaySerif,
            fontSize: 154,
            fontWeight: 600,
            lineHeight: 0.92,
            letterSpacing: '-1.5px',
            color: BROOKLYN_PALETTE.creamyOffWhite,
            opacity: title1Spring,
            filter: `blur(${title1Blur}px)`,
            transform: `translate3d(0, ${(1 - title1Spring) * 34}px, 0)`,
            textShadow: `0 14px 42px rgba(30, 30, 36, 0.55), 0 0 48px ${BROOKLYN_PALETTE.goldenHourAmber}30`,
          }}
        >
          {copy.titlePrimary}
        </div>

        {/* Hero Title Line 2 (Italic Dusty Rose) */}
        <div
          style={{
            fontFamily: BROOKLYN_FONTS.editorialSerif,
            fontStyle: 'italic',
            fontWeight: 600,
            fontSize: 176,
            lineHeight: 0.88,
            letterSpacing: '1px',
            color: BROOKLYN_PALETTE.dustyRose,
            opacity: title2Spring,
            filter: `blur(${title2Blur}px)`,
            transform: `translate3d(0, ${(1 - title2Spring) * 38}px, 0)`,
            marginTop: -6,
            textShadow: `0 16px 46px rgba(30, 30, 36, 0.6), 0 0 54px ${BROOKLYN_PALETTE.dustyRose}38`,
          }}
        >
          {copy.titleSecondary}
        </div>

        {/* Delicate Editorial Divider Rule */}
        <div
          style={{
            width: 340 * ruleSpring,
            height: 1.5,
            marginTop: 34,
            marginBottom: 26,
            opacity: ruleSpring * 0.78,
            background: `linear-gradient(90deg, transparent 0%, ${BROOKLYN_PALETTE.warmSepiaSoft} 50%, transparent 100%)`,
          }}
        />

        {/* Poetic Epigraph */}
        <div
          style={{
            fontFamily: BROOKLYN_FONTS.editorialSerif,
            fontStyle: 'italic',
            fontSize: 34,
            letterSpacing: '0.8px',
            color: BROOKLYN_PALETTE.creamyOffWhite,
            opacity: epigraphSpring * 0.9,
            filter: `blur(${epigraphBlur}px)`,
            transform: `translate3d(0, ${(1 - epigraphSpring) * 20}px, 0)`,
            textAlign: 'center',
            maxWidth: 780,
            textShadow: '0 4px 20px rgba(30, 30, 36, 0.65)',
          }}
        >
          {copy.epigraph}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
