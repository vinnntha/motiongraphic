/**
 * Decodes an uploaded audio file in the browser via Web Audio API and computes
 * a per-frame normalized RMS amplitude envelope for the selected 30-second clip window.
 */
export async function extractAudioEnvelope(params: {
  file: File;
  offsetSec: number;
  durationSec: number;
  fps: number;
}): Promise<{ envelope: number[]; totalDurationSec: number }> {
  const { file, offsetSec, durationSec, fps } = params;
  const arrayBuffer = await file.arrayBuffer();
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AudioCtx();

  try {
    const decoded = await ctx.decodeAudioData(arrayBuffer);
    const sampleRate = decoded.sampleRate;
    const totalFrames = Math.round(durationSec * fps);
    const samplesPerFrame = Math.max(1, Math.floor(sampleRate / fps));
    const startSampleOffset = Math.max(0, Math.floor(offsetSec * sampleRate));

    const ch0 = decoded.getChannelData(0);
    const ch1 = decoded.numberOfChannels > 1 ? decoded.getChannelData(1) : ch0;

    const rawRms: number[] = [];
    let peakRms = 0.0001;

    for (let f = 0; f < totalFrames; f++) {
      const frameStart = startSampleOffset + f * samplesPerFrame;
      if (frameStart >= decoded.length) {
        rawRms.push(0);
        continue;
      }
      const frameEnd = Math.min(decoded.length, frameStart + samplesPerFrame);
      const stride = Math.max(1, Math.floor((frameEnd - frameStart) / 160));
      let sumSq = 0;
      let count = 0;

      for (let s = frameStart; s < frameEnd; s += stride) {
        const mono = (ch0[s] + ch1[s]) * 0.5;
        sumSq += mono * mono;
        count++;
      }
      const rms = count > 0 ? Math.sqrt(sumSq / count) : 0;
      if (rms > peakRms) peakRms = rms;
      rawRms.push(rms);
    }

    // Smooth with gentle low-pass envelope follower so guitar waveform feels dreamy
    const normalized: number[] = [];
    let smoothed = 0;
    for (let i = 0; i < rawRms.length; i++) {
      const target = Math.min(1, rawRms[i] / (peakRms * 0.85));
      smoothed = smoothed * 0.62 + target * 0.38;
      normalized.push(Number(smoothed.toFixed(4)));
    }

    return {
      envelope: normalized,
      totalDurationSec: decoded.duration,
    };
  } finally {
    await ctx.close().catch(() => {});
  }
}
