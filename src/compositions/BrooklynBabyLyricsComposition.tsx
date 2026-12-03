import React from 'react';
import {
  AbsoluteFill,
  Html5Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { AppleNotesScene } from '../components/ui-scenes/AppleNotesScene';
import { IMessageScene } from '../components/ui-scenes/IMessageScene';
import { SpotifyLyricsScene } from '../components/ui-scenes/SpotifyLyricsScene';
import {
  DEFAULT_LYRICS_AUDIO_FILE,
  DEFAULT_LYRICS_CONFIG,
  UI_SCENE_TIMING,
  type BrooklynBabyLyricsProps,
} from '../config/lyricsConfig';
import { getCamera3DPose } from '../utils/camera3d';

/**
 * Master 1080x1920 @ 60fps kinetic typography composition:
 * Smooth 3D CSS perspective camera (pan, tilt, rotate, zoom + motion blur)
 * transitioning across Apple Notes Dark Mode -> Spotify Lyrics -> iMessage Bubbles,
 * synchronized directly to Lana Del Rey's vocals in public/vidssave.com Brooklyn Baby 48KBPS.mp3.
 */
export const BrooklynBabyLyricsComposition: React.FC<BrooklynBabyLyricsProps> = ({
  lyricsConfig = DEFAULT_LYRICS_CONFIG,
  audioSrc,
  audioOffsetSec,
  audioVolume = 0.85,
  enableMotionBlur = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cam = getCamera3DPose(frame, fps, enableMotionBlur);
  const resolvedAudioSrc = audioSrc || staticFile(DEFAULT_LYRICS_AUDIO_FILE);
  const useCustomContinuousAudio = Boolean(audioSrc) || audioOffsetSec !== undefined && audioOffsetSec > 0;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#000000',
        overflow: 'hidden',
        perspective: '1350px',
        perspectiveOrigin: '50% 50%',
      }}
    >
      {/* Synced Original Song Audio */}
      {useCustomContinuousAudio ? (
        <Html5Audio
          src={resolvedAudioSrc}
          trimBefore={Math.max(0, Math.round((audioOffsetSec ?? 0) * fps))}
          volume={(f) => {
            const fadeIn = interpolate(f, [0, 20], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            const fadeOut = interpolate(f, [1595, 1672], [1, 0], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            return audioVolume * fadeIn * fadeOut;
          }}
        />
      ) : (
        <>
          {/* Audio Slice 1 (00:00.0 - 00:17.0): "Well, my boyfriend's in a band ... And my jazz collection's rare" */}
          <Sequence from={0} durationInFrames={1026} name="Audio: Chorus 1">
            <Html5Audio
              src={resolvedAudioSrc}
              trimBefore={Math.round(UI_SCENE_TIMING.audioSlice1OffsetSec * fps)}
              volume={(f) => {
                const fadeIn = interpolate(f, [0, 20], [0, 1], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                });
                const crossFadeOut = interpolate(f, [988, 1024], [1, 0], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                });
                return audioVolume * fadeIn * crossFadeOut;
              }}
            />
          </Sequence>

          {/* Audio Slice 2 (00:16.47 - 00:28.0): "Yeah, my boyfriend's pretty cool ... 'Cause I'm a Brooklyn baby" */}
          <Sequence from={988} durationInFrames={692} name="Audio: Climax Chorus">
            <Html5Audio
              src={resolvedAudioSrc}
              trimBefore={Math.round(UI_SCENE_TIMING.audioSlice2OffsetSec * fps)}
              volume={(f) => {
                const crossFadeIn = interpolate(f, [0, 34], [0, 1], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                });
                const fadeOut = interpolate(f, [612, 686], [1, 0], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                });
                return audioVolume * crossFadeIn * fadeOut;
              }}
            />
          </Sequence>
        </>
      )}

      {/* Unified 3D Camera Stage */}
      <AbsoluteFill
        style={{
          transformStyle: 'preserve-3d',
          transform: `translate3d(${cam.tx}px, ${cam.ty}px, ${cam.tz}px) scale(${cam.scale}) rotateX(${cam.rx}deg) rotateY(${cam.ry}deg) rotateZ(${cam.rz}deg)`,
          filter: cam.motionBlurPx > 0 ? `blur(${cam.motionBlurPx}px)` : undefined,
        }}
      >
        {/* Scene 1: Apple Notes Dark Mode UI (00:00.0 - 00:07.1) */}
        <Sequence from={0} durationInFrames={444} name="Scene 1: Apple Notes UI">
          <AppleNotesScene
            lines={lyricsConfig.appleNotesLines}
            opacity={cam.notesOpacity}
          />
        </Sequence>

        {/* Scene 2: Spotify Lyrics Vintage Maroon UI (00:07.1 - 00:16.9) */}
        <Sequence from={402} durationInFrames={626} name="Scene 2: Spotify Lyrics UI">
          <SpotifyLyricsScene
            songTitle={lyricsConfig.spotifySongTitle}
            artist={lyricsConfig.spotifyArtist}
            prevLine={lyricsConfig.spotifyPrevLine}
            lines={lyricsConfig.spotifyLines}
            nextLine={lyricsConfig.spotifyNextLine}
            opacity={cam.spotifyOpacity}
          />
        </Sequence>

        {/* Scene 3: iMessage Chat Bubbles UI (00:16.9 - 00:28.0) */}
        <Sequence from={996} durationInFrames={684} name="Scene 3: iMessage Bubbles UI">
          <IMessageScene
            contactName={lyricsConfig.imessageContact}
            lines={lyricsConfig.imessageLines}
            opacity={cam.imessageOpacity}
          />
        </Sequence>
      </AbsoluteFill>

      {/* Subtle Cinema Edge Vignette */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background:
            'radial-gradient(ellipse 80% 78% at 50% 50%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.48) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};
