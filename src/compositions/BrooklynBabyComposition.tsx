import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  Html5Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { FilmGrainOverlay } from '../components/overlays/FilmGrainOverlay';
import { LightLeakOverlay } from '../components/overlays/LightLeakOverlay';
import { LyricOverlay } from '../components/overlays/LyricOverlay';
import { VignetteOverlay } from '../components/overlays/VignetteOverlay';
import { Scene1Intro } from '../components/scenes/Scene1Intro';
import { Scene2MainVisual } from '../components/scenes/Scene2MainVisual';
import { Scene3KineticType } from '../components/scenes/Scene3KineticType';
import { Scene4Outro } from '../components/scenes/Scene4Outro';
import {
  DEFAULT_AUDIO_FILE,
  VIDEO_CONFIG,
  type CompositionProps,
} from '../config/composition';
import { BROOKLYN_PALETTE } from '../theme/brooklynPalette';
import { DEFAULT_LRC_LYRICS, parseLrcLyrics } from '../utils/lyrics';

/**
 * Master 1080x1920 (9:16), 30s (900 frames @ 30fps) composition inspired by
 * the dreamy, melancholic 1960s/70s Brooklyn indie-jazz aesthetic of "Brooklyn Baby".
 */
export const BrooklynBabyComposition: React.FC<CompositionProps> = ({
  copy,
  grainIntensity = 0.78,
  lightLeakIntensity = 0.82,
  vignetteIntensity = 0.85,
  bpm = 74,
  audioVolume = 0.85,
  audioSrc,
  audioOffsetSec = 0,
  audioEnvelope,
  lyrics,
  showLyrics = true,
  lyricStyle = 'editorial',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const resolvedAudioSrc = audioSrc || staticFile(DEFAULT_AUDIO_FILE);
  const trimBeforeFrames = Math.max(0, Math.round(audioOffsetSec * fps));

  const fallbackLyrics = useMemo(
    () => parseLrcLyrics(DEFAULT_LRC_LYRICS, VIDEO_CONFIG.durationInSeconds),
    []
  );
  const resolvedLyrics = lyrics ?? fallbackLyrics;

  // Gently extinguish film grain as projector filament dies in final 18 frames
  const endGrainFade = interpolate(frame, [880, 898], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BROOKLYN_PALETTE.obsidianNoir,
        overflow: 'hidden',
      }}
    >
      {/* Synced Original Audio (or fallback instrumental score) with smooth intro/outro fades */}
      <Html5Audio
        src={resolvedAudioSrc}
        trimBefore={trimBeforeFrames}
        volume={(f) => {
          const fadeIn = interpolate(f, [0, 14], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const fadeOut = interpolate(f, [855, 896], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return audioVolume * fadeIn * fadeOut;
        }}
      />

      {/* Scene 1 (00:00 - 00:08): Brooklyn Bridge & Brownstones Golden Hour Intro */}
      <Sequence from={0} durationInFrames={256} name="Scene 1: Intro">
        <Scene1Intro copy={copy} durationInFrames={256} />
      </Sequence>

      {/* Scene 2 (00:08 - 00:18): Vinyl, Bezier Smoke & Vintage Electric Guitar */}
      <Sequence from={230} durationInFrames={326} name="Scene 2: Main Visual">
        <Scene2MainVisual
          copy={copy}
          bpm={bpm}
          durationInFrames={326}
          audioEnvelope={audioEnvelope}
          sequenceFromFrame={230}
        />
      </Sequence>

      {/* Scene 3 (00:18 - 00:25): Kinetic Beatnik Cassette & Typewriter Typography */}
      <Sequence from={528} durationInFrames={240} name="Scene 3: Kinetic Typography">
        <Scene3KineticType copy={copy} durationInFrames={240} />
      </Sequence>

      {/* Scene 4 (00:25 - 00:30): Projector Flash & Fade to Black Outro */}
      <Sequence from={734} durationInFrames={166} name="Scene 4: Outro">
        <Scene4Outro copy={copy} durationInFrames={166} />
      </Sequence>

      {/* Timestamped Synced Lyrics Layer */}
      <LyricOverlay
        lyrics={resolvedLyrics}
        enabled={showLyrics}
        styleMode={lyricStyle}
      />

      {/* Global 16mm / Super 8 Atmosphere Stack */}
      <LightLeakOverlay intensity={lightLeakIntensity} />
      <FilmGrainOverlay intensity={grainIntensity * endGrainFade} />
      <VignetteOverlay intensity={vignetteIntensity} />
    </AbsoluteFill>
  );
};
