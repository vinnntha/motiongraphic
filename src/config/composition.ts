import { type LyricStyleMode } from '../components/overlays/LyricOverlay';
import { type LyricLine } from '../utils/lyrics';

export interface SceneMeta {
  id: string;
  label: string;
  subtitle: string;
  startSec: number;
  endSec: number;
  startFrame: number;
  endFrame: number;
}

export const VIDEO_CONFIG = {
  id: 'BrooklynBaby',
  width: 1080,
  height: 1920,
  fps: 30,
  durationInSeconds: 30,
  durationInFrames: 900, // 30s * 30fps
} as const;

export const SCENE_RANGES = {
  intro: {
    startFrame: 0,
    endFrame: 240, // 00:00 - 00:08
    overlapTail: 18,
  },
  mainVisual: {
    startFrame: 240,
    endFrame: 540, // 00:08 - 00:18
    overlapHead: 16,
    overlapTail: 18,
  },
  kineticType: {
    startFrame: 540,
    endFrame: 750, // 00:18 - 00:25
    overlapHead: 16,
    overlapTail: 18,
  },
  outro: {
    startFrame: 750,
    endFrame: 900, // 00:25 - 00:30
    overlapHead: 16,
  },
} as const;

export const SCENE_CHAPTERS: SceneMeta[] = [
  {
    id: 'scene-1',
    label: 'Scene 1 · Intro',
    subtitle: 'Brooklyn Bridge Golden Hour',
    startSec: 0,
    endSec: 8,
    startFrame: SCENE_RANGES.intro.startFrame,
    endFrame: SCENE_RANGES.intro.endFrame,
  },
  {
    id: 'scene-2',
    label: 'Scene 2 · Visual Utama',
    subtitle: 'Vinyl, Smoke & Jazz Guitar',
    startSec: 8,
    endSec: 18,
    startFrame: SCENE_RANGES.mainVisual.startFrame,
    endFrame: SCENE_RANGES.mainVisual.endFrame,
  },
  {
    id: 'scene-3',
    label: 'Scene 3 · Kinetik Tipografi',
    subtitle: 'Beatnik Cassette & Typewriter',
    startSec: 18,
    endSec: 25,
    startFrame: SCENE_RANGES.kineticType.startFrame,
    endFrame: SCENE_RANGES.kineticType.endFrame,
  },
  {
    id: 'scene-4',
    label: 'Scene 4 · Outro',
    subtitle: 'Projector Flash & Fade Out',
    startSec: 25,
    endSec: 30,
    startFrame: SCENE_RANGES.outro.startFrame,
    endFrame: SCENE_RANGES.outro.endFrame,
  },
];

export interface CustomizableCopy {
  kicker: string;
  titlePrimary: string;
  titleSecondary: string;
  epigraph: string;
  vinylLabel: string;
  vinylSubLabel: string;
  beatnikLines: [string, string, string];
  cassetteTapeText: string;
  outroTitle: string;
  outroTag: string;
}

export const DEFAULT_CUSTOM_COPY: CustomizableCopy = {
  kicker: 'NEW YORK  ·  EST. 1969  ·  EAST RIVER DUSK',
  titlePrimary: 'Brooklyn',
  titleSecondary: 'Baby',
  epigraph: 'velvet jazz on vinyl  ·  poets of the golden hour',
  vinylLabel: 'BROOKLYN BABY',
  vinylSubLabel: 'SIDE A  ·  33⅓ RPM  ·  INDIE JAZZ REEL',
  beatnikLines: [
    '01 // rooftop espresso & faded teal twilight over bed-stuy',
    '02 // he plays hollow-body jazz in a cellar band till 3 a.m.',
    '03 // lou reed static, beatnik poetry & summer rain on tape',
  ],
  cassetteTapeText:
    'BROOKLYN  •  BEATNIK POETRY  •  INDIE JAZZ  •  HOLLOW BODY REVERB  •  GOLDEN HOUR  •  VELVET DUSK  •  16MM  •  ',
  outroTitle: 'FIN · BROOKLYN, NY',
  outroTag: 'SUPER 8 ARCHIVE  ·  REEL NO. 04',
};

export const DEFAULT_AUDIO_FILE = 'vidssave.com Brooklyn Baby 48KBPS.mp3';

export interface CompositionProps {
  copy?: Partial<CustomizableCopy>;
  grainIntensity?: number; // 0 to 1
  lightLeakIntensity?: number; // 0 to 1
  vignetteIntensity?: number; // 0 to 1
  bpm?: number; // Dream-pop / slow jazz tempo
  audioVolume?: number; // 0 to 1
  audioSrc?: string; // Optional uploaded blob URL or custom URL
  audioOffsetSec?: number; // Clip start offset inside original song (seconds)
  audioEnvelope?: number[]; // Optional per-frame RMS amplitude (0..1) from real uploaded audio
  lyrics?: LyricLine[];
  showLyrics?: boolean;
  lyricStyle?: LyricStyleMode;
}
