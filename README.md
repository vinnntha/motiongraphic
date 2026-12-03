# Brooklyn Baby — 16mm Web Motion Graphic (1080×1920)

Proyek motion graphic berbasis **React + Remotion** beresolusi **1080×1920 (9:16)**, **30 fps**, berdurasi **30 detik (900 frame)** yang terinspirasi dari estetika bohemian New York era 1960-an/1970-an dan atmosfer lagu *"Brooklyn Baby"* oleh Lana Del Rey.

## Menjalankan Proyek

```bash
# 1. Jalankan pratinjau web interaktif (dengan play/pause, timeline scrubber, chapter scene & customizer)
npm run dev

# 2. Jalankan Remotion Studio resmi
npm run studio

# 3. Render langsung ke video MP4 1080x1920 (memerlukan Chrome/Chromium untuk Remotion renderer)
npm run render
```

## Struktur Proyek & Kustomisasi

- [src/theme/brooklynPalette.ts](file:///d:/mograp/src/theme/brooklynPalette.ts): Palet warna (`warmSepia`, `dustyRose #D8A7B1`, `fadedTeal #4A6B6F`, `creamyOffWhite #F5EFE6`, `deepCharcoal #1E1E24`) dan konfigurasi tipografi serif/typewriter.
- [src/config/composition.ts](file:///d:/mograp/src/config/composition.ts): Pengaturan resolusi, FPS, durasi 30 detik, boundary tiap scene, dan teks default yang mudah dikustomisasi.
- [src/utils/motion.ts](file:///d:/mograp/src/utils/motion.ts): Kurva easing `cubic-bezier` lembut (`SILK_EASE`, `DRIFT_EASE`, `BLOOM_EASE`, `TAPE_EASE`), physics `spring()` dengan damping tinggi (`DREAMY_SPRING`, `VELVET_SPRING`), generator kurva asap Bezier, serta envelope tempo musik `beatEnvelope()`.
- [src/components/overlays/](file:///d:/mograp/src/components/overlays/FilmGrainOverlay.tsx):
  - `FilmGrainOverlay.tsx`: Film grain 16mm/Super 8 deterministik, debu & goresan emulsi halus, serta gate weave.
  - `LightLeakOverlay.tsx`: Efek light leak keemasan & dusty rose yang muncul perlahan dan memendar di transisi adegan.
  - `VignetteOverlay.tsx`: Vignette perimeter lembut serta framing sudut ala Super 8.
- [src/components/scenes/](file:///d:/mograp/src/components/scenes/Scene1Intro.tsx):
  - `Scene1Intro.tsx` (`00:00 – 00:08`): Siluet Brooklyn Bridge & apartemen bata merah saat golden hour dengan paralaks multi-plane lambat serta judul serif klasik fade-in & blur-to-sharp.
  - `Scene2MainVisual.tsx` (`00:08 – 00:18`): Piringan hitam (vinyl) berputar perlahan dengan tonearm, asap kopi/dupa kurva Bezier halus, serta siluet gitar elektrik vintage semi-hollow dengan audio waveform reaktif tempo lambat.
  - `Scene3KineticType.tsx` (`00:18 – 00:25`): Kinetik tipografi bertema Brooklyn, puisi Beatnik & jazz mengalir pada pita kaset (SVG `textPath`) dan efek mesin tik klasik dengan pergerakan kamera pan & zoom halus.
  - `Scene4Outro.tsx` (`00:25 – 00:30`): Transisi melayang menuju fade to black dengan efek flicker shutter, slip sprocket 16mm, dan kilatan lampu proyektor tua di akhir.
- [LyricOverlay.tsx](file:///d:/mograp/src/components/overlays/LyricOverlay.tsx) & [lyrics.ts](file:///d:/mograp/src/utils/lyrics.ts): Engine lirik bertimestamp (format LRC `[mm:ss.xx]`) dengan animasi per-kata blur-to-sharp & mode Editorial Serif / Typewriter, plus fitur **Upload Lagu Asli** (`.mp3`/`.wav`/`.m4a`), pengaturan **Clip Start Offset**, dan **Stamp Timestamp** langsung di browser ([audioAnalyzer.ts](file:///d:/mograp/src/utils/audioAnalyzer.ts)).
- [brooklyn-baby-score.wav](file:///d:/mograp/public/brooklyn-baby-score.wav) & [generate-soundtrack.mjs](file:///d:/mograp/scripts/generate-soundtrack.mjs): Soundtrack bawaan 30 detik (74 BPM) yang tertanam via `Html5Audio`; untuk ekspor MP4 dengan audio lagu asli, letakkan file lagu Anda di `public/` dan sesuaikan `DEFAULT_AUDIO_FILE` di [composition.ts](file:///d:/mograp/src/config/composition.ts).
