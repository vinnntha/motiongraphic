export interface LyricLine {
  id: string;
  startSec: number;
  endSec: number;
  text: string;
}

/**
 * Default placeholder LRC template (non-copyrighted example lines).
 * Users can paste standard [mm:ss.xx] lyrics or tap timestamps in the studio UI.
 */
export const DEFAULT_LRC_LYRICS = `[00:01.20] Paste lirik asli lagu di panel kanan (format [mm:ss.xx])
[00:05.00] Atau unggah file MP3 / WAV lagu asli untuk sinkronisasi otomatis
[00:08.60] Golden hour di atas Jembatan Brooklyn yang berembun
[00:12.40] Piringan hitam berputar pelan di sudut kamar senja
[00:16.00] Senar gitar vintage bergetar mengikuti alunan slow jazz
[00:19.40] Puisi beatnik mengalir di atas pita kaset tua
[00:23.00] Melodi melankolis bergema hingga larut malam
[00:26.20] Cahaya proyektor 16mm perlahan meredup ke gelap`;

/**
 * Parses standard LRC timestamps ([mm:ss.xx] or [mm:ss.xxx] or [mm:ss])
 * into sorted LyricLine entries clamped to the 30-second window.
 */
export function parseLrcLyrics(lrcText: string, maxDurationSec = 30): LyricLine[] {
  const rawLines = lrcText.split(/\r?\n/);
  const parsed: Array<{ startSec: number; text: string }> = [];

  const timeTagRegex = /\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]/g;

  for (const raw of rawLines) {
    const trimmed = raw.trim();
    if (!trimmed) continue;

    const matches = Array.from(trimmed.matchAll(timeTagRegex));
    const lyricBody = trimmed.replace(timeTagRegex, '').trim();
    if (!lyricBody) continue;

    if (matches.length === 0) {
      // Allow plain lines without timestamp by spacing them evenly later if needed
      continue;
    }

    for (const m of matches) {
      const mins = Number(m[1]);
      const secs = Number(m[2]);
      const fracStr = m[3] ?? '0';
      const frac = Number(fracStr) / Math.pow(10, fracStr.length);
      const startSec = mins * 60 + secs + frac;
      if (startSec >= 0 && startSec < maxDurationSec) {
        parsed.push({ startSec, text: lyricBody });
      }
    }
  }

  parsed.sort((a, b) => a.startSec - b.startSec);

  return parsed.map((item, idx) => {
    const nextStart = parsed[idx + 1]?.startSec ?? maxDurationSec - 0.6;
    const endSec = Math.max(item.startSec + 0.8, Math.min(nextStart - 0.12, item.startSec + 4.8));
    return {
      id: `lyric-${idx}-${item.startSec.toFixed(2)}`,
      startSec: item.startSec,
      endSec,
      text: item.text,
    };
  });
}

export function formatLrcTimestamp(seconds: number): string {
  const clamped = Math.max(0, seconds);
  const mins = Math.floor(clamped / 60);
  const secs = Math.floor(clamped % 60);
  const centis = Math.floor((clamped - Math.floor(clamped)) * 100);
  return `[${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(centis).padStart(2, '0')}]`;
}
