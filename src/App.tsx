import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Player, type CallbackListener, type PlayerRef } from '@remotion/player';
import { BrooklynBabyLyricsComposition } from './compositions/BrooklynBabyLyricsComposition';
import {
  DEFAULT_LYRICS_CONFIG,
  LYRICS_VIDEO_CONFIG,
  UI_SCENE_TIMING,
  type BrooklynBabyLyricsProps,
  type LyricsSceneConfig,
} from './config/lyricsConfig';
import { BROOKLYN_FONTS, BROOKLYN_PALETTE } from './theme/brooklynPalette';

const UI_CHAPTERS = [
  {
    id: 'apple-notes',
    label: 'Scene 1 · Apple Notes Dark UI',
    subtitle: 'Blue Fluid Backdrop + Word-by-Word Pop',
    startSec: 0,
    endSec: 7.1,
    startFrame: UI_SCENE_TIMING.appleNotesStart,
    endFrame: UI_SCENE_TIMING.appleNotesEnd,
  },
  {
    id: 'spotify-lyrics',
    label: 'Scene 2 · Spotify Lyrics UI',
    subtitle: 'Vintage Maroon + Auto-Scroll Active Glow',
    startSec: 7.1,
    endSec: 16.9,
    startFrame: UI_SCENE_TIMING.spotifyStart,
    endFrame: UI_SCENE_TIMING.spotifyEnd,
  },
  {
    id: 'imessage-bubbles',
    label: 'Scene 3 · iMessage Chat Bubbles UI',
    subtitle: 'Jet Black + 3D Spring Blue Bubbles',
    startSec: 16.9,
    endSec: 28,
    startFrame: UI_SCENE_TIMING.imessageStart,
    endFrame: UI_SCENE_TIMING.imessageEnd,
  },
] as const;

function formatTimecode(frame: number, fps: number): string {
  const totalSec = frame / fps;
  const mins = Math.floor(totalSec / 60);
  const secs = Math.floor(totalSec % 60);
  const centis = Math.floor((totalSec - Math.floor(totalSec)) * 100);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(centis).padStart(2, '0')}`;
}

export const App: React.FC = () => {
  const playerRef = useRef<PlayerRef>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [currentFrame, setCurrentFrame] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [loop, setLoop] = useState(true);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [isMuted, setIsMuted] = useState(false);
  const [audioVolume, setAudioVolume] = useState(0.85);
  const [enableMotionBlur, setEnableMotionBlur] = useState(true);
  const [showInspector, setShowInspector] = useState(true);

  const [lyricsConfig, setLyricsConfig] = useState<LyricsSceneConfig>(DEFAULT_LYRICS_CONFIG);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [uploadedAudioUrl, setUploadedAudioUrl] = useState<string | undefined>(undefined);
  const [audioOffsetSec, setAudioOffsetSec] = useState<number>(0);

  useEffect(() => {
    return () => {
      if (uploadedAudioUrl) URL.revokeObjectURL(uploadedAudioUrl);
    };
  }, [uploadedAudioUrl]);

  const inputProps: BrooklynBabyLyricsProps = useMemo(
    () => ({
      lyricsConfig,
      audioSrc: uploadedAudioUrl,
      audioOffsetSec: uploadedFileName ? audioOffsetSec : undefined,
      audioVolume: isMuted ? 0 : audioVolume,
      enableMotionBlur,
    }),
    [lyricsConfig, uploadedAudioUrl, uploadedFileName, audioOffsetSec, isMuted, audioVolume, enableMotionBlur]
  );

  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;

    const onFrameUpdate: CallbackListener<'frameupdate'> = ({ detail }) => {
      setCurrentFrame(detail.frame);
    };
    const onPlay: CallbackListener<'play'> = () => setIsPlaying(true);
    const onPause: CallbackListener<'pause'> = () => setIsPlaying(false);
    const onEnded: CallbackListener<'ended'> = () => setIsPlaying(false);
    const onMuteChange: CallbackListener<'mutechange'> = ({ detail }) => {
      setIsMuted(detail.isMuted);
    };

    player.addEventListener('frameupdate', onFrameUpdate);
    player.addEventListener('play', onPlay);
    player.addEventListener('pause', onPause);
    player.addEventListener('ended', onEnded);
    player.addEventListener('mutechange', onMuteChange);

    return () => {
      player.removeEventListener('frameupdate', onFrameUpdate);
      player.removeEventListener('play', onPlay);
      player.removeEventListener('pause', onPause);
      player.removeEventListener('ended', onEnded);
      player.removeEventListener('mutechange', onMuteChange);
    };
  }, []);

  const togglePlay = useCallback(
    (e?: React.SyntheticEvent) => {
      const player = playerRef.current;
      if (!player) return;
      if (!isMuted && player.isMuted()) {
        player.unmute();
      }
      player.toggle(e);
    },
    [isMuted]
  );

  const seekToFrame = useCallback((frame: number) => {
    const clamped = Math.max(0, Math.min(LYRICS_VIDEO_CONFIG.durationInFrames - 1, Math.round(frame)));
    playerRef.current?.seekTo(clamped);
    setCurrentFrame(clamped);
  }, []);

  const toggleMute = useCallback(() => {
    const player = playerRef.current;
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (player) {
      if (nextMuted) {
        player.mute();
      } else {
        player.unmute();
        player.setVolume(audioVolume);
      }
    }
  }, [isMuted, audioVolume]);

  const handleAudioUpload = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const url = URL.createObjectURL(file);
      setUploadedFileName(file.name);
      setUploadedAudioUrl(url);
      setAudioOffsetSec(0);
      seekToFrame(0);
      e.target.value = '';
    },
    [seekToFrame]
  );

  const activeSceneIndex = useMemo(() => {
    const idx = UI_CHAPTERS.findIndex(
      (s) => currentFrame >= s.startFrame && currentFrame < s.endFrame
    );
    return idx === -1 ? UI_CHAPTERS.length - 1 : idx;
  }, [currentFrame]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.code === 'ArrowLeft') {
        e.preventDefault();
        seekToFrame(currentFrame - (e.shiftKey ? 30 : 1));
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        seekToFrame(currentFrame + (e.shiftKey ? 30 : 1));
      } else if (e.code === 'KeyM') {
        e.preventDefault();
        toggleMute();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentFrame, seekToFrame, toggleMute]);

  const progressPct = (currentFrame / (LYRICS_VIDEO_CONFIG.durationInFrames - 1)) * 100;

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        padding: '20px 28px 28px',
        color: BROOKLYN_PALETTE.creamyOffWhite,
      }}
    >
      <header
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 16,
          paddingBottom: 16,
          marginBottom: 20,
          borderBottom: '1px solid rgba(245, 239, 230, 0.1)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, flexWrap: 'wrap' }}>
          <h1
            style={{
              margin: 0,
              fontFamily: BROOKLYN_FONTS.displaySerif,
              fontSize: 28,
              fontWeight: 600,
              color: BROOKLYN_PALETTE.creamyOffWhite,
            }}
          >
            BrooklynBaby<span style={{ color: '#0A84FF' }}>Lyrics</span>
          </h1>
          <span
            style={{
              fontFamily: BROOKLYN_FONTS.typewriter,
              fontSize: 12,
              letterSpacing: '2px',
              color: BROOKLYN_PALETTE.warmSepiaSoft,
              opacity: 0.85,
            }}
          >
            1080×1920 · 60FPS · 3D UI KINETIC TYPOGRAPHY
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            type="button"
            onClick={toggleMute}
            style={{
              padding: '8px 14px',
              borderRadius: 999,
              border: `1px solid ${!isMuted ? '#0A84FF' : 'rgba(245,239,230,0.2)'}`,
              background: !isMuted ? 'rgba(10, 132, 255, 0.16)' : 'rgba(255,255,255,0.04)',
              color: !isMuted ? '#8AC8FF' : 'rgba(245,239,230,0.55)',
              fontFamily: BROOKLYN_FONTS.typewriter,
              fontSize: 12,
              cursor: 'pointer',
            }}
          >
            {!isMuted ? '♪ SOUND: ON' : '♪ SOUND: MUTED'}
          </button>

          <button
            type="button"
            onClick={() => setShowInspector((v) => !v)}
            style={{
              padding: '8px 14px',
              borderRadius: 999,
              border: '1px solid rgba(245, 239, 230, 0.2)',
              background: showInspector ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255,255,255,0.04)',
              color: BROOKLYN_PALETTE.creamyOffWhite,
              fontFamily: BROOKLYN_FONTS.typewriter,
              fontSize: 12,
              cursor: 'pointer',
            }}
          >
            {showInspector ? 'HIDE EDITOR' : 'EDIT LYRICS & AUDIO'}
          </button>
        </div>
      </header>

      <main
        className={`studio-main-grid ${showInspector ? 'studio-main-grid--with-inspector' : ''}`}
        style={{
          flex: 1,
          maxWidth: 1380,
          width: '100%',
          margin: '0 auto',
        }}
      >
        <section
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 18,
          }}
        >
          <div
            style={{
              position: 'relative',
              height: 'min(70vh, 720px)',
              aspectRatio: '9 / 16',
              borderRadius: 18,
              overflow: 'hidden',
              backgroundColor: '#000000',
              border: '1px solid rgba(255, 255, 255, 0.16)',
              boxShadow: '0 32px 90px rgba(0, 0, 0, 0.8)',
            }}
          >
            <Player
              key={`${uploadedAudioUrl ?? 'default'}-${audioOffsetSec}`}
              ref={playerRef}
              component={BrooklynBabyLyricsComposition as React.FC<Record<string, unknown>>}
              inputProps={inputProps}
              durationInFrames={LYRICS_VIDEO_CONFIG.durationInFrames}
              compositionWidth={LYRICS_VIDEO_CONFIG.width}
              compositionHeight={LYRICS_VIDEO_CONFIG.height}
              fps={LYRICS_VIDEO_CONFIG.fps}
              loop={loop}
              playbackRate={playbackRate}
              initiallyMuted={false}
              initialVolume={audioVolume}
              numberOfSharedAudioTags={2}
              controls={false}
              clickToPlay
              spaceKeyToPlayOrPause
              doubleClickToFullscreen
              acknowledgeRemotionLicense
              style={{
                width: '100%',
                height: '100%',
              }}
            />

            <div
              style={{
                position: 'absolute',
                top: 12,
                left: 12,
                right: 12,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                pointerEvents: 'none',
              }}
            >
              <span
                style={{
                  padding: '4px 10px',
                  borderRadius: 999,
                  backgroundColor: 'rgba(17, 17, 22, 0.72)',
                  backdropFilter: 'blur(6px)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  fontFamily: BROOKLYN_FONTS.typewriter,
                  fontSize: 11,
                  color: BROOKLYN_PALETTE.creamyOffWhite,
                }}
              >
                {UI_CHAPTERS[activeSceneIndex]?.label.toUpperCase()}
              </span>

              <button
                type="button"
                onClick={() => playerRef.current?.requestFullscreen()}
                style={{
                  pointerEvents: 'auto',
                  padding: '4px 10px',
                  borderRadius: 999,
                  backgroundColor: 'rgba(17, 17, 22, 0.72)',
                  border: '1px solid rgba(255, 255, 255, 0.18)',
                  fontFamily: BROOKLYN_FONTS.typewriter,
                  fontSize: 11,
                  color: '#FFFFFF',
                  cursor: 'pointer',
                }}
              >
                ⛶ FULL
              </button>
            </div>
          </div>

          {/* Transport & 60fps Scrubber */}
          <div
            style={{
              width: '100%',
              maxWidth: 740,
              padding: '16px 20px',
              borderRadius: 16,
              backgroundColor: 'rgba(26, 26, 32, 0.88)',
              border: '1px solid rgba(245, 239, 230, 0.12)',
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            <div style={{ position: 'relative', paddingTop: 18 }}>
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: 16,
                  pointerEvents: 'none',
                  fontFamily: BROOKLYN_FONTS.typewriter,
                  fontSize: 10,
                  color: 'rgba(245, 239, 230, 0.55)',
                }}
              >
                {UI_CHAPTERS.map((ch, idx) => (
                  <span
                    key={ch.id}
                    style={{
                      position: 'absolute',
                      left: `${(ch.startFrame / LYRICS_VIDEO_CONFIG.durationInFrames) * 100}%`,
                      color: idx === activeSceneIndex ? '#6BB8FF' : 'rgba(245, 239, 230, 0.45)',
                    }}
                  >
                    {String(ch.startSec).padStart(2, '0')}s
                  </span>
                ))}
                <span style={{ position: 'absolute', right: 0 }}>28s</span>
              </div>

              <div style={{ position: 'relative', height: 18, display: 'flex', alignItems: 'center' }}>
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    height: 6,
                    borderRadius: 999,
                    backgroundColor: 'rgba(245, 239, 230, 0.12)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${progressPct}%`,
                      height: '100%',
                      background: 'linear-gradient(90deg, #FFD60A 0%, #8C2F39 50%, #0A84FF 100%)',
                    }}
                  />
                </div>

                {UI_CHAPTERS.slice(1).map((ch) => (
                  <div
                    key={ch.id}
                    style={{
                      position: 'absolute',
                      left: `${(ch.startFrame / LYRICS_VIDEO_CONFIG.durationInFrames) * 100}%`,
                      width: 2,
                      height: 12,
                      backgroundColor: 'rgba(245, 239, 230, 0.35)',
                      pointerEvents: 'none',
                    }}
                  />
                ))}

                <input
                  type="range"
                  aria-label="Timeline scrubber"
                  className="cinema-range"
                  min={0}
                  max={LYRICS_VIDEO_CONFIG.durationInFrames - 1}
                  step={1}
                  value={currentFrame}
                  onChange={(e) => seekToFrame(Number(e.target.value))}
                  style={{ position: 'relative', width: '100%', margin: 0, zIndex: 2 }}
                />
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button type="button" onClick={() => seekToFrame(0)} style={transportBtnStyle}>
                  ⏮
                </button>
                <button
                  type="button"
                  onClick={() => seekToFrame(currentFrame - 1)}
                  style={transportBtnStyle}
                >
                  -1f
                </button>
                <button
                  type="button"
                  onClick={(e) => togglePlay(e)}
                  style={{
                    ...transportBtnStyle,
                    padding: '9px 20px',
                    background: 'linear-gradient(135deg, #2799FF 0%, #0A84FF 100%)',
                    color: '#FFFFFF',
                    fontWeight: 700,
                    borderColor: 'transparent',
                  }}
                >
                  {isPlaying ? '❚❚ PAUSE' : '▶ PLAY'}
                </button>
                <button
                  type="button"
                  onClick={() => seekToFrame(currentFrame + 1)}
                  style={transportBtnStyle}
                >
                  +1f
                </button>
              </div>

              <div
                style={{
                  fontFamily: BROOKLYN_FONTS.typewriter,
                  fontSize: 13,
                  color: BROOKLYN_PALETTE.creamyOffWhite,
                }}
              >
                <span>{formatTimecode(currentFrame, LYRICS_VIDEO_CONFIG.fps)}</span>
                <span style={{ opacity: 0.45 }}> / 00:28.00</span>
                <span style={{ marginLeft: 10, fontSize: 11, color: '#8AC8FF' }}>
                  [F {String(currentFrame).padStart(4, '0')}/1680 · 60fps]
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <button
                  type="button"
                  onClick={() => setLoop((v) => !v)}
                  style={{
                    ...transportBtnStyle,
                    borderColor: loop ? '#0A84FF' : 'rgba(245,239,230,0.16)',
                  }}
                >
                  ↻ LOOP
                </button>
                {[0.5, 1, 1.25].map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => setPlaybackRate(rate)}
                    style={{
                      ...transportBtnStyle,
                      borderColor: playbackRate === rate ? '#FFD60A' : 'rgba(245,239,230,0.14)',
                    }}
                  >
                    {rate}x
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {showInspector && (
          <aside
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
              padding: 20,
              borderRadius: 16,
              backgroundColor: 'rgba(24, 24, 30, 0.9)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              maxHeight: '86vh',
              overflowY: 'auto',
            }}
          >
            <div>
              <div style={sectionLabelStyle}>UI SCENES · JUMP TO</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {UI_CHAPTERS.map((ch, idx) => {
                  const isActive = idx === activeSceneIndex;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => seekToFrame(ch.startFrame + 30)}
                      style={{
                        textAlign: 'left',
                        padding: '10px 12px',
                        borderRadius: 10,
                        border: `1px solid ${isActive ? '#0A84FF' : 'rgba(255,255,255,0.1)'}`,
                        background: isActive ? 'rgba(10, 132, 255, 0.14)' : 'rgba(255,255,255,0.03)',
                        color: '#FFFFFF',
                        cursor: 'pointer',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: 12.5, fontWeight: 600 }}>{ch.label}</div>
                        <div style={{ fontSize: 11, opacity: 0.65, marginTop: 2 }}>{ch.subtitle}</div>
                      </div>
                      <span style={{ fontFamily: BROOKLYN_FONTS.typewriter, fontSize: 11, color: '#8AC8FF' }}>
                        00:{String(ch.startSec).padStart(2, '0')}–00:{String(ch.endSec).padStart(2, '0')}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 14 }}>
              <div style={sectionLabelStyle}>AUDIO & 3D MOTION BLUR</div>
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*"
                onChange={handleAudioUpload}
                style={{ display: 'none' }}
              />
              <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  style={{
                    flex: 1,
                    padding: '9px 12px',
                    borderRadius: 9,
                    border: '1px solid #0A84FF',
                    background: 'rgba(10, 132, 255, 0.14)',
                    color: '#FFFFFF',
                    fontFamily: BROOKLYN_FONTS.typewriter,
                    fontSize: 11.5,
                    cursor: 'pointer',
                  }}
                >
                  {uploadedFileName ? `♪ ${uploadedFileName}` : '♪ UPLOAD LAGU ASLI (.MP3/.WAV)'}
                </button>
                {uploadedFileName && (
                  <button
                    type="button"
                    onClick={() => {
                      setUploadedFileName(null);
                      setUploadedAudioUrl(undefined);
                      setAudioOffsetSec(0);
                    }}
                    style={transportBtnStyle}
                  >
                    RESET
                  </button>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {uploadedFileName && (
                  <label style={sliderLabelStyle}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Start Offset (detik)</span>
                      <span>{audioOffsetSec}s</span>
                    </div>
                    <input
                      type="range"
                      className="cinema-range"
                      min={0}
                      max={240}
                      step={0.5}
                      value={audioOffsetSec}
                      onChange={(e) => setAudioOffsetSec(Number(e.target.value))}
                    />
                  </label>
                )}

                <label style={sliderLabelStyle}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Volume</span>
                    <span>{isMuted ? 'MUTED' : `${Math.round(audioVolume * 100)}%`}</span>
                  </div>
                  <input
                    type="range"
                    className="cinema-range"
                    min={0}
                    max={1}
                    step={0.02}
                    value={isMuted ? 0 : audioVolume}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setAudioVolume(v);
                      setIsMuted(v === 0);
                      playerRef.current?.setVolume(v);
                    }}
                  />
                </label>

                <button
                  type="button"
                  onClick={() => setEnableMotionBlur((v) => !v)}
                  style={{
                    ...transportBtnStyle,
                    textAlign: 'left',
                    borderColor: enableMotionBlur ? '#FFD60A' : 'rgba(255,255,255,0.16)',
                  }}
                >
                  3D Directional Motion Blur: {enableMotionBlur ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>

            <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 14 }}>
              <div style={sectionLabelStyle}>EDIT LIRIK TIAP SCENE</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ fontSize: 11, color: '#FFD60A' }}>Scene 1 · Apple Notes</div>
                <input
                  value={lyricsConfig.appleNotesLines[0]}
                  onChange={(e) =>
                    setLyricsConfig((c) => ({
                      ...c,
                      appleNotesLines: [e.target.value, c.appleNotesLines[1]],
                    }))
                  }
                  style={textInputStyle}
                />
                <input
                  value={lyricsConfig.appleNotesLines[1]}
                  onChange={(e) =>
                    setLyricsConfig((c) => ({
                      ...c,
                      appleNotesLines: [c.appleNotesLines[0], e.target.value],
                    }))
                  }
                  style={textInputStyle}
                />

                <div style={{ fontSize: 11, color: '#F2C6B6', marginTop: 4 }}>
                  Scene 2 · Spotify Lyrics
                </div>
                {lyricsConfig.spotifyLines.map((line, idx) => (
                  <input
                    key={idx}
                    value={line}
                    onChange={(e) => {
                      const next: [string, string, string] = [...lyricsConfig.spotifyLines] as [
                        string,
                        string,
                        string,
                      ];
                      next[idx] = e.target.value;
                      setLyricsConfig((c) => ({ ...c, spotifyLines: next }));
                    }}
                    style={textInputStyle}
                  />
                ))}

                <div style={{ fontSize: 11, color: '#6BB8FF', marginTop: 4 }}>
                  Scene 3 · iMessage Bubbles
                </div>
                {lyricsConfig.imessageLines.map((line, idx) => (
                  <input
                    key={idx}
                    value={line}
                    onChange={(e) => {
                      const next: [string, string, string] = [...lyricsConfig.imessageLines] as [
                        string,
                        string,
                        string,
                      ];
                      next[idx] = e.target.value;
                      setLyricsConfig((c) => ({ ...c, imessageLines: next }));
                    }}
                    style={textInputStyle}
                  />
                ))}
              </div>
            </div>

            <div
              style={{
                padding: '10px 12px',
                borderRadius: 10,
                backgroundColor: 'rgba(10, 132, 255, 0.12)',
                border: '1px solid rgba(10, 132, 255, 0.3)',
                fontFamily: BROOKLYN_FONTS.typewriter,
                fontSize: 11,
                lineHeight: 1.5,
              }}
            >
              <div>Render MP4:</div>
              <code>npx remotion render src/index.ts BrooklynBabyLyrics out/brooklyn-baby-lyrics.mp4</code>
            </div>
          </aside>
        )}
      </main>
    </div>
  );
};

const transportBtnStyle: React.CSSProperties = {
  padding: '8px 11px',
  borderRadius: 8,
  border: '1px solid rgba(245, 239, 230, 0.16)',
  backgroundColor: 'rgba(255, 255, 255, 0.05)',
  color: BROOKLYN_PALETTE.creamyOffWhite,
  fontFamily: BROOKLYN_FONTS.typewriter,
  fontSize: 12,
  cursor: 'pointer',
};

const sectionLabelStyle: React.CSSProperties = {
  fontFamily: BROOKLYN_FONTS.typewriter,
  fontSize: 11,
  letterSpacing: '2px',
  color: BROOKLYN_PALETTE.warmSepiaSoft,
  marginBottom: 10,
};

const sliderLabelStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
  fontSize: 12,
  color: 'rgba(255,255,255,0.8)',
};

const textInputStyle: React.CSSProperties = {
  width: '100%',
  padding: '8px 10px',
  borderRadius: 8,
  border: '1px solid rgba(245, 239, 230, 0.16)',
  backgroundColor: 'rgba(14, 14, 18, 0.72)',
  color: BROOKLYN_PALETTE.creamyOffWhite,
  fontFamily: BROOKLYN_FONTS.typewriter,
  fontSize: 12,
  outline: 'none',
};
