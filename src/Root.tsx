import React from 'react';
import { Composition } from 'remotion';
import { BrooklynBabyComposition } from './compositions/BrooklynBabyComposition';
import { BrooklynBabyLyricsComposition } from './compositions/BrooklynBabyLyricsComposition';
import { DEFAULT_CUSTOM_COPY, VIDEO_CONFIG, type CompositionProps } from './config/composition';
import {
  DEFAULT_LYRICS_CONFIG,
  LYRICS_VIDEO_CONFIG,
  type BrooklynBabyLyricsProps,
} from './config/lyricsConfig';
import { DEFAULT_LRC_LYRICS, parseLrcLyrics } from './utils/lyrics';
import './styles/global.css';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id={LYRICS_VIDEO_CONFIG.id}
        component={BrooklynBabyLyricsComposition as React.FC<Record<string, unknown>>}
        durationInFrames={LYRICS_VIDEO_CONFIG.durationInFrames}
        fps={LYRICS_VIDEO_CONFIG.fps}
        width={LYRICS_VIDEO_CONFIG.width}
        height={LYRICS_VIDEO_CONFIG.height}
        defaultProps={
          {
            lyricsConfig: DEFAULT_LYRICS_CONFIG,
            audioVolume: 0.85,
            enableMotionBlur: true,
          } satisfies BrooklynBabyLyricsProps
        }
      />
      <Composition
        id={VIDEO_CONFIG.id}
        component={BrooklynBabyComposition as React.FC<Record<string, unknown>>}
        durationInFrames={VIDEO_CONFIG.durationInFrames}
        fps={VIDEO_CONFIG.fps}
        width={VIDEO_CONFIG.width}
        height={VIDEO_CONFIG.height}
        defaultProps={
          {
            copy: DEFAULT_CUSTOM_COPY,
            grainIntensity: 0.78,
            lightLeakIntensity: 0.82,
            vignetteIntensity: 0.85,
            bpm: 74,
            audioVolume: 0.85,
            audioOffsetSec: 0,
            lyrics: parseLrcLyrics(DEFAULT_LRC_LYRICS, VIDEO_CONFIG.durationInSeconds),
            showLyrics: true,
            lyricStyle: 'editorial',
          } satisfies CompositionProps
        }
      />
    </>
  );
};
