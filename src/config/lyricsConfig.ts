export interface LyricsSceneConfig {
  appleNotesLines: [string, string];
  spotifySongTitle: string;
  spotifyArtist: string;
  spotifyPrevLine: string;
  spotifyLines: [string, string, string];
  spotifyNextLine: string;
  imessageContact: string;
  imessageLines: [string, string, string];
}

export const DEFAULT_LYRICS_AUDIO_FILE = 'vidssave.com Brooklyn Baby 48KBPS.mp3';

export const LYRICS_VIDEO_CONFIG = {
  id: 'BrooklynBabyLyrics',
  width: 1080,
  height: 1920,
  fps: 60,
  durationInSeconds: 28,
  durationInFrames: 1680, // 28s * 60fps synced to Lana Del Rey vocals
} as const;

/**
 * Scene timing anchors at 60fps synced to the actual vocals in
 * public/vidssave.com Brooklyn Baby 48KBPS.mp3:
 * - Scene 1 (Apple Notes): 00:00.0 - 00:07.1 (frames 0..426) -> Chorus 1 lines 1-2
 * - Scene 2 (Spotify Lyrics): 00:07.1 - 00:16.9 (frames 426..1014) -> Chorus 1 lines 3-5
 * - Scene 3 (iMessage Bubbles): 00:16.9 - 00:28.0 (frames 1014..1680) -> Bridge/Outro climax
 */
export const UI_SCENE_TIMING = {
  appleNotesStart: 0,
  appleNotesEnd: 426,
  transition1to2Center: 426,
  spotifyStart: 426,
  spotifyEnd: 1014,
  transition2to3Center: 1014,
  imessageStart: 1014,
  imessageEnd: 1680,
  // Exact source audio offsets (in seconds) for the two seamlessly crossfaded slices
  audioSlice1OffsetSec: 66.4,
  audioSlice2OffsetSec: 290.2,
} as const;

export const DEFAULT_LYRICS_CONFIG: LyricsSceneConfig = {
  appleNotesLines: [
    "Well, my boyfriend's in a band",
    'He plays guitar while I sing Lou Reed',
  ],
  spotifySongTitle: 'Brooklyn Baby',
  spotifyArtist: 'Lana Del Rey',
  spotifyPrevLine: 'He plays guitar while I sing Lou Reed',
  spotifyLines: [
    "I've got feathers in my hair",
    'I get down to Beat poetry',
    "And my jazz collection's rare",
  ],
  spotifyNextLine: 'I can play most anything...',
  imessageContact: 'Brooklyn Baby',
  imessageLines: [
    "Yeah, my boyfriend's pretty cool",
    "But he's not as cool as me",
    "'Cause I'm a Brooklyn baby",
  ],
};

export interface BrooklynBabyLyricsProps {
  lyricsConfig?: LyricsSceneConfig;
  audioSrc?: string;
  audioOffsetSec?: number;
  audioVolume?: number;
  enableMotionBlur?: boolean;
}
