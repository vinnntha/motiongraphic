import fs from 'node:fs';
import path from 'node:path';

/**
 * Generates a 30-second, 44.1kHz 16-bit stereo WAV soundtrack inspired by
 * 1960s/70s Brooklyn indie-jazz & dream-pop (74 BPM), synced scene-by-scene:
 * - 00:00 - 00:08 (Scene 1): Golden hour Fender Rhodes & mellow upright bass + vinyl warmth
 * - 00:08 - 00:18 (Scene 2): Brushed jazz rhythm + hollow-body electric guitar reverb arpeggios
 * - 00:18 - 00:25 (Scene 3): Cassette tape drift chords + subtle typewriter key clicks
 * - 00:25 - 00:30 (Scene 4): Lingering chord tail + 16mm projector shutter flutter & fade out
 */

const SAMPLE_RATE = 44100;
const DURATION_SEC = 30;
const TOTAL_SAMPLES = SAMPLE_RATE * DURATION_SEC;
const BPM = 74;
const BEAT_SEC = 60 / BPM; // ~0.8108s

function seededRandom(seed) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453123;
  return x - Math.floor(x);
}

function softClip(x) {
  return Math.tanh(x);
}

function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// Allocate stereo dry + wet reverb buffers
const dryL = new Float64Array(TOTAL_SAMPLES);
const dryR = new Float64Array(TOTAL_SAMPLES);
const revInL = new Float64Array(TOTAL_SAMPLES);
const revInR = new Float64Array(TOTAL_SAMPLES);

function addStereoSample(idx, l, r, reverbSend = 0.35) {
  if (idx < 0 || idx >= TOTAL_SAMPLES) return;
  dryL[idx] += l;
  dryR[idx] += r;
  revInL[idx] += l * reverbSend;
  revInR[idx] += r * reverbSend;
}

/**
 * Warm vintage Fender Rhodes electric piano voice (fundamental + bell tine attack + tremolo)
 */
function addRhodesNote(startSec, durationSec, midi, velocity = 0.22, pan = 0, reverbSend = 0.45) {
  const freq = midiToFreq(midi);
  const startIdx = Math.floor(startSec * SAMPLE_RATE);
  const lenSamples = Math.floor((durationSec + 0.6) * SAMPLE_RATE);
  const panL = Math.cos(((pan + 1) * Math.PI) / 4);
  const panR = Math.sin(((pan + 1) * Math.PI) / 4);

  for (let i = 0; i < lenSamples; i++) {
    const t = i / SAMPLE_RATE;
    const absT = startSec + t;
    // Gentle tape wow/flutter
    const pitchDrift = 1 + Math.sin(absT * 2.1 + midi) * 0.0014;
    const f = freq * pitchDrift;

    // Attack + warm Rhodes sustain decay + release
    const attack = Math.min(1, t / 0.022);
    const decay = Math.exp(-t * 1.15);
    const release = t > durationSec ? Math.exp(-(t - durationSec) * 6.5) : 1;
    const env = attack * decay * release;
    if (env < 0.0005) continue;

    // Tine bell transient + warm sine/triangle body
    const body =
      Math.sin(2 * Math.PI * f * t) * 0.78 +
      Math.sin(2 * Math.PI * f * 2 * t) * 0.16 * Math.exp(-t * 2.4) +
      Math.sin(2 * Math.PI * f * 3 * t) * 0.06 * Math.exp(-t * 4.5);
    const tine = Math.sin(2 * Math.PI * f * 6.98 * t) * 0.12 * Math.exp(-t * 16);

    // Classic stereo Rhodes autopan/tremolo
    const trem = 0.84 + 0.16 * Math.sin(2 * Math.PI * 3.1 * absT);
    const sample = (body + tine) * env * velocity * trem;

    addStereoSample(startIdx + i, sample * panL, sample * panR, reverbSend);
  }
}

/**
 * Warm flatwound upright / hollow-body bass note
 */
function addBassNote(startSec, durationSec, midi, velocity = 0.28) {
  const freq = midiToFreq(midi);
  const startIdx = Math.floor(startSec * SAMPLE_RATE);
  const lenSamples = Math.floor((durationSec + 0.35) * SAMPLE_RATE);

  for (let i = 0; i < lenSamples; i++) {
    const t = i / SAMPLE_RATE;
    const attack = Math.min(1, t / 0.028);
    const decay = Math.exp(-t * 1.45);
    const release = t > durationSec ? Math.exp(-(t - durationSec) * 8) : 1;
    const env = attack * decay * release;
    if (env < 0.0005) continue;

    const fund = Math.sin(2 * Math.PI * freq * t);
    const second = Math.sin(2 * Math.PI * freq * 2 * t) * 0.28 * Math.exp(-t * 3.2);
    const third = Math.sin(2 * Math.PI * freq * 3 * t) * 0.09 * Math.exp(-t * 5.5);
    const sample = (fund + second + third) * env * velocity;

    addStereoSample(startIdx + i, sample * 0.72, sample * 0.72, 0.12);
  }
}

/**
 * Vintage hollow-body electric guitar pluck (Karplus-Strong physical modeling + warm tone control)
 */
function addHollowBodyGuitarNote(startSec, durationSec, midi, velocity = 0.2, pan = 0.2) {
  const freq = midiToFreq(midi);
  const startIdx = Math.floor(startSec * SAMPLE_RATE);
  const lenSamples = Math.floor((durationSec + 0.8) * SAMPLE_RATE);
  const delayLen = Math.max(8, Math.round(SAMPLE_RATE / freq));
  const ring = new Float64Array(delayLen);

  // Warm plucked impulse (filtered noise burst + soft triangle)
  for (let i = 0; i < delayLen; i++) {
    const noise = seededRandom(midi * 97 + i) * 2 - 1;
    const tone = Math.sin((2 * Math.PI * i) / delayLen);
    ring[i] = noise * 0.45 + tone * 0.55;
  }

  // Smooth the initial ring buffer slightly for warm flatwound hollow-body tone
  for (let pass = 0; pass < 3; pass++) {
    for (let i = 0; i < delayLen; i++) {
      const next = ring[(i + 1) % delayLen];
      ring[i] = 0.5 * ring[i] + 0.5 * next;
    }
  }

  const panL = Math.cos(((pan + 1) * Math.PI) / 4);
  const panR = Math.sin(((pan + 1) * Math.PI) / 4);

  let ptr = 0;
  let lp = 0;
  for (let i = 0; i < lenSamples; i++) {
    const t = i / SAMPLE_RATE;
    const curr = ring[ptr];
    const next = ring[(ptr + 1) % delayLen];
    // Damping low-pass inside Karplus-Strong loop
    const filtered = 0.9945 * (0.54 * curr + 0.46 * next);
    ring[ptr] = filtered;
    ptr = (ptr + 1) % delayLen;

    // Gentle guitar tone-knob rolloff
    lp = lp * 0.52 + curr * 0.48;
    const release = t > durationSec ? Math.exp(-(t - durationSec) * 5.2) : 1;
    const attack = Math.min(1, t / 0.008);
    const sample = lp * attack * release * velocity;

    addStereoSample(startIdx + i, sample * panL, sample * panR, 0.58);
  }
}

/**
 * Soft muffled vintage kick + brushed jazz snare swish
 */
function addMuffledKick(startSec, velocity = 0.24) {
  const startIdx = Math.floor(startSec * SAMPLE_RATE);
  const len = Math.floor(0.24 * SAMPLE_RATE);
  let phase = 0;
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const freq = 48 + 68 * Math.exp(-t * 36);
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const env = Math.min(1, t / 0.005) * Math.exp(-t * 14);
    const s = Math.sin(phase) * env * velocity;
    addStereoSample(startIdx + i, s * 0.72, s * 0.72, 0.08);
  }
}

function addBrushedSnare(startSec, velocity = 0.095, pan = -0.15) {
  const startIdx = Math.floor(startSec * SAMPLE_RATE);
  const len = Math.floor(0.19 * SAMPLE_RATE);
  let lp = 0;
  let hp = 0;
  let prev = 0;
  const panL = Math.cos(((pan + 1) * Math.PI) / 4);
  const panR = Math.sin(((pan + 1) * Math.PI) / 4);

  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const white = seededRandom(startIdx + i * 3.1) * 2 - 1;
    // Bandpass noise shaping for brush swish
    hp = 0.85 * (hp + white - prev);
    prev = white;
    lp = lp * 0.65 + hp * 0.35;
    const env = Math.min(1, t / 0.018) * Math.exp(-t * 15);
    const s = lp * env * velocity;
    addStereoSample(startIdx + i, s * panL, s * panR, 0.32);
  }
}

/**
 * Soft mechanical typewriter click for Scene 3
 */
function addTypewriterTick(startSec, velocity = 0.065) {
  const startIdx = Math.floor(startSec * SAMPLE_RATE);
  const len = Math.floor(0.032 * SAMPLE_RATE);
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const click =
      (seededRandom(startIdx + i * 7) * 2 - 1) * Math.exp(-t * 240) +
      Math.sin(2 * Math.PI * 1650 * t) * 0.35 * Math.exp(-t * 180);
    const s = click * velocity;
    addStereoSample(startIdx + i, s * 0.6, s * 0.8, 0.25);
  }
}

// ============================================================================
// 1. MUSICAL PROGRESSION (74 BPM, melancholic Dm9 -> G13 -> Cmaj9 -> A7alt)
// ============================================================================
const progression = [
  // Bar 0 (0.00s - 3.24s)
  { bar: 0, bass: 48, chords: [60, 64, 67, 71, 74], arp: [64, 67, 71, 74, 71, 67, 64, 71] }, // Cmaj9
  // Bar 1 (3.24s - 6.49s)
  { bar: 1, bass: 45, chords: [57, 64, 67, 71, 76], arp: [64, 67, 71, 76, 71, 67, 64, 69] }, // Am9
  // Bar 2 (6.49s - 9.73s) -> crosses into Scene 2 at 8.0s
  { bar: 2, bass: 50, chords: [62, 65, 69, 72, 76], arp: [65, 69, 72, 76, 72, 69, 65, 72] }, // Dm9
  // Bar 3 (9.73s - 12.97s)
  { bar: 3, bass: 43, chords: [59, 64, 67, 69, 74], arp: [62, 67, 69, 74, 71, 69, 67, 62] }, // G13
  // Bar 4 (12.97s - 16.22s)
  { bar: 4, bass: 48, chords: [60, 64, 67, 71, 74], arp: [64, 67, 71, 74, 76, 74, 71, 67] }, // Cmaj9
  // Bar 5 (16.22s - 19.46s) -> crosses into Scene 3 at 18.0s
  { bar: 5, bass: 45, chords: [55, 61, 64, 67, 72], arp: [64, 67, 72, 71, 67, 64, 61, 64] }, // A7#9/b13 vibe
  // Bar 6 (19.46s - 22.70s)
  { bar: 6, bass: 50, chords: [62, 65, 69, 72, 76], arp: [65, 69, 72, 76, 74, 72, 69, 65] }, // Dm9
  // Bar 7 (22.70s - 25.95s) -> crosses into Scene 4 at 25.0s
  { bar: 7, bass: 43, chords: [59, 64, 67, 71, 74], arp: [62, 67, 71, 74, 71, 67, 62, 59] }, // G13sus4
  // Bar 8 (25.95s - 28.40s) -> final resolving Cmaj9 fade
  { bar: 8, bass: 48, chords: [60, 64, 67, 71, 74], arp: [64, 67, 71, 74] }, // Cmaj9 resolve
];

for (const step of progression) {
  const barStart = step.bar * 4 * BEAT_SEC;
  const barDur = step.bar === 8 ? 2.5 : 4 * BEAT_SEC;

  // Warm Fender Rhodes chord swell on beat 1 (and gentle re-voice on beat 3)
  step.chords.forEach((note, idx) => {
    const pan = (idx - 2) * 0.18;
    const vel = step.bar === 8 ? 0.13 : 0.14;
    addRhodesNote(barStart + idx * 0.035, barDur * 0.92, note, vel, pan, 0.48);
    if (step.bar < 8) {
      addRhodesNote(barStart + 2 * BEAT_SEC + idx * 0.025, BEAT_SEC * 1.85, note, 0.095, -pan, 0.44);
    }
  });

  // Upright bass on beat 1 & beat 3
  addBassNote(barStart, BEAT_SEC * 1.8, step.bass, step.bar === 8 ? 0.22 : 0.27);
  if (step.bar < 8) {
    addBassNote(barStart + 2 * BEAT_SEC, BEAT_SEC * 1.6, step.bass + 7, 0.16);
  }

  // Scene 2 & Scene 3: Hollow-body electric guitar dreamy 8th-note arpeggios
  if (step.bar >= 2 && step.bar <= 7) {
    step.arp.forEach((note, eighthIdx) => {
      const noteTime = barStart + eighthIdx * (BEAT_SEC * 0.5);
      if (noteTime < 26.2) {
        const pan = Math.sin(eighthIdx * 0.8) * 0.42;
        addHollowBodyGuitarNote(noteTime, BEAT_SEC * 1.6, note, 0.145, pan);
      }
    });
  } else if (step.bar === 8) {
    // Final nostalgic guitar arpeggio tail
    step.arp.forEach((note, eighthIdx) => {
      addHollowBodyGuitarNote(barStart + eighthIdx * (BEAT_SEC * 0.65), 2.2, note, 0.12, 0.25);
    });
  }

  // Brushed jazz drums from bar 2 through bar 7 (06.5s - 25.9s)
  if (step.bar >= 2 && step.bar <= 7) {
    addMuffledKick(barStart, 0.24);
    addBrushedSnare(barStart + BEAT_SEC, 0.088, -0.18);
    addMuffledKick(barStart + 2 * BEAT_SEC, 0.2);
    addMuffledKick(barStart + 2.5 * BEAT_SEC, 0.12);
    addBrushedSnare(barStart + 3 * BEAT_SEC, 0.095, 0.15);
  }
}

// ============================================================================
// 2. SCENE 3 TYPEWRITER KEY CLICKS (18.4s - 23.6s)
// ============================================================================
for (let t = 18.45; t < 23.4; t += 0.13) {
  if (seededRandom(Math.floor(t * 100)) > 0.34) {
    addTypewriterTick(t, 0.045 + seededRandom(t * 53) * 0.025);
  }
}

// ============================================================================
// 3. CONTINUOUS VINYL CRACKLE + SCENE 4 PROJECTOR SHUTTER SOUND
// ============================================================================
let noiseLP = 0;
for (let i = 0; i < TOTAL_SAMPLES; i++) {
  const t = i / SAMPLE_RATE;

  // Gentle vinyl floor hiss + rare warm crackle pops (fades out after 28.8s)
  const vinylFade = t > 28.4 ? Math.max(0, 1 - (t - 28.4) / 1.1) : 1;
  const white = seededRandom(i * 1.73 + 9) * 2 - 1;
  noiseLP = noiseLP * 0.86 + white * 0.14;
  let crackle = 0;
  if (seededRandom(i * 4.19) > 0.99945) {
    crackle = (seededRandom(i * 9.13) - 0.5) * 0.16;
  }
  const vinylL = (noiseLP * 0.013 + crackle * 0.85) * vinylFade;
  const vinylR = (noiseLP * 0.013 + crackle * 1.05) * vinylFade;

  dryL[i] += vinylL;
  dryR[i] += vinylR;

  // Scene 4 (27.3s - 29.4s): Vintage 16mm projector motor hum & shutter pulse
  if (t >= 27.2 && t <= 29.5) {
    const envIn = Math.min(1, (t - 27.2) / 0.4);
    const envOut = t > 28.8 ? Math.max(0, 1 - (t - 28.8) / 0.7) : 1;
    const projEnv = envIn * envOut;

    // 18fps Super 8 / 24fps 16mm shutter mechanical flutter + 60Hz motor warmth
    const shutter = Math.max(0, Math.sin(2 * Math.PI * 18 * t)) * 0.038;
    const hum = Math.sin(2 * Math.PI * 62 * t) * 0.025 + Math.sin(2 * Math.PI * 124 * t) * 0.012;
    const rattle = (seededRandom(i * 2.31) * 2 - 1) * shutter;
    const projSig = (rattle + hum) * projEnv;

    dryL[i] += projSig;
    dryR[i] += projSig * 0.92;
  }
}

// ============================================================================
// 4. LUSH STEREO REVERB (4-COMB + STEREO DIFFUSION) & MASTER TAPE GLUE
// ============================================================================
const combDelaysL = [1557, 1617, 1491, 1422];
const combDelaysR = [1580, 1640, 1514, 1445];
const combBufsL = combDelaysL.map((d) => new Float64Array(d));
const combBufsR = combDelaysR.map((d) => new Float64Array(d));
const combPtrL = new Int32Array(4);
const combPtrR = new Int32Array(4);
const combLP_L = new Float64Array(4);
const combLP_R = new Float64Array(4);

const wetL = new Float64Array(TOTAL_SAMPLES);
const wetR = new Float64Array(TOTAL_SAMPLES);

for (let i = 0; i < TOTAL_SAMPLES; i++) {
  let outL = 0;
  let outR = 0;
  const inL = revInL[i];
  const inR = revInR[i];

  for (let c = 0; c < 4; c++) {
    const bufL = combBufsL[c];
    const pL = combPtrL[c];
    const yL = bufL[pL];
    combLP_L[c] = combLP_L[c] * 0.38 + yL * 0.62;
    bufL[pL] = inL + combLP_L[c] * 0.78;
    combPtrL[c] = (pL + 1) % combDelaysL[c];
    outL += yL;

    const bufR = combBufsR[c];
    const pR = combPtrR[c];
    const yR = bufR[pR];
    combLP_R[c] = combLP_R[c] * 0.38 + yR * 0.62;
    bufR[pR] = inR + combLP_R[c] * 0.78;
    combPtrR[c] = (pR + 1) % combDelaysR[c];
    outR += yR;
  }

  wetL[i] = outL * 0.16;
  wetR[i] = outR * 0.16;
}

// Mix dry + wet, apply gentle intro fade-in (0.3s) and final blackout silence fade-out (29.0s -> 29.8s)
const finalL = new Float64Array(TOTAL_SAMPLES);
const finalR = new Float64Array(TOTAL_SAMPLES);
let maxPeak = 0.001;

for (let i = 0; i < TOTAL_SAMPLES; i++) {
  const t = i / SAMPLE_RATE;
  const masterIn = Math.min(1, t / 0.28);
  const masterOut = t > 28.9 ? Math.max(0, 1 - (t - 28.9) / 0.9) : 1;
  const env = masterIn * masterOut;

  const l = softClip((dryL[i] + wetL[i] * 0.85) * env * 1.12);
  const r = softClip((dryR[i] + wetR[i] * 0.85) * env * 1.12);
  finalL[i] = l;
  finalR[i] = r;

  const absMax = Math.max(Math.abs(l), Math.abs(r));
  if (absMax > maxPeak) maxPeak = absMax;
}

const normGain = Math.min(1.0, 0.88 / maxPeak);

// Write 16-bit PCM Stereo WAV file
const dataSize = TOTAL_SAMPLES * 2 * 2;
const buffer = Buffer.alloc(44 + dataSize);

buffer.write('RIFF', 0);
buffer.writeUInt32LE(36 + dataSize, 4);
buffer.write('WAVE', 8);
buffer.write('fmt ', 12);
buffer.writeUInt32LE(16, 16); // PCM chunk size
buffer.writeUInt16LE(1, 20); // PCM format
buffer.writeUInt16LE(2, 22); // Stereo
buffer.writeUInt32LE(SAMPLE_RATE, 24);
buffer.writeUInt32LE(SAMPLE_RATE * 4, 28); // Byte rate
buffer.writeUInt16LE(4, 32); // Block align
buffer.writeUInt16LE(16, 34); // Bits per sample
buffer.write('data', 36);
buffer.writeUInt32LE(dataSize, 40);

let offset = 44;
for (let i = 0; i < TOTAL_SAMPLES; i++) {
  const sL = Math.max(-1, Math.min(1, finalL[i] * normGain));
  const sR = Math.max(-1, Math.min(1, finalR[i] * normGain));
  buffer.writeInt16LE(Math.round(sL * 32767), offset);
  buffer.writeInt16LE(Math.round(sR * 32767), offset + 2);
  offset += 4;
}

const outDir = path.resolve(process.cwd(), 'public');
fs.mkdirSync(outDir, { recursive: true });
const outPath = path.join(outDir, 'brooklyn-baby-score.wav');
fs.writeFileSync(outPath, buffer);
console.log(`Generated ${outPath} (${(buffer.length / (1024 * 1024)).toFixed(2)} MB, ${DURATION_SEC}s @ ${SAMPLE_RATE}Hz)`);
