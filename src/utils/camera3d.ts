import { Easing, interpolate, spring, type SpringConfig } from 'remotion';

export const UI_SPRING_SOFT: Partial<SpringConfig> = {
  damping: 26,
  stiffness: 85,
  mass: 1.15,
};

export const UI_SPRING_BUBBLE: Partial<SpringConfig> = {
  damping: 19,
  stiffness: 155,
  mass: 0.85,
};

export const CAMERA_EASE = Easing.bezier(0.22, 1, 0.36, 1);
export const WHIP_EASE = Easing.bezier(0.65, 0, 0.35, 1);
export const FLOAT_EASE = Easing.bezier(0.37, 0, 0.63, 1);

export interface Camera3DPose {
  tx: number;
  ty: number;
  tz: number;
  scale: number;
  rx: number;
  ry: number;
  rz: number;
  motionBlurPx: number;
  notesOpacity: number;
  spotifyOpacity: number;
  imessageOpacity: number;
}

/**
 * Evaluates 3D camera pose at any frame (60fps) across the 28-second composition.
 * Transition midpoints at frame 426 (7.1s) and frame 1014 (16.9s).
 */
function sampleCameraTransform(frame: number, fps: number) {
  const t = frame / fps;

  const floatX = Math.sin(t * 0.85) * 10;
  const floatY = Math.cos(t * 0.7) * 12;
  const floatRx = Math.sin(t * 0.6) * 1.6;
  const floatRy = Math.cos(t * 0.5) * 2.1;

  // Transition 1 (Apple Notes -> Spotify): frames 390..462 (midpoint 426)
  const tr1 = interpolate(frame, [390, 462], [0, 1], {
    easing: WHIP_EASE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Transition 2 (Spotify -> iMessage): frames 978..1050 (midpoint 1014)
  const tr2 = interpolate(frame, [978, 1050], [0, 1], {
    easing: WHIP_EASE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const introZoom = interpolate(frame, [0, 58], [0.88, 1.0], {
    easing: CAMERA_EASE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const s1Push = interpolate(frame, [0, 395], [0, 0.045], {
    easing: FLOAT_EASE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const s2Push = interpolate(frame, [455, 985], [-0.02, 0.045], {
    easing: FLOAT_EASE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const s3Push = interpolate(frame, [1045, 1620], [0, 0.09], {
    easing: CAMERA_EASE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const tr1Dip = Math.sin(tr1 * Math.PI);
  const tr2Dip = Math.sin(tr2 * Math.PI);

  const tx =
    floatX +
    interpolate(tr1, [0, 0.5, 1], [0, -140, 0]) +
    interpolate(tr2, [0, 0.5, 1], [0, 130, 0]);

  const ty =
    floatY +
    interpolate(tr1, [0, 0.5, 1], [0, 65, 0]) +
    interpolate(tr2, [0, 0.5, 1], [0, -70, 0]);

  const tz = -tr1Dip * 180 - tr2Dip * 190;

  const scale =
    introZoom +
    (frame < 426 ? s1Push : frame < 1014 ? s2Push : s3Push) -
    tr1Dip * 0.14 -
    tr2Dip * 0.14;

  const s1Rx = interpolate(frame, [0, 410], [7, 2], { extrapolateRight: 'clamp' });
  const s1Ry = interpolate(frame, [0, 410], [-9, 4], { extrapolateRight: 'clamp' });
  const s1Rz = interpolate(frame, [0, 410], [-2.2, 1.2], { extrapolateRight: 'clamp' });

  const s2Rx = interpolate(frame, [426, 990], [-5, 3], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const s2Ry = interpolate(frame, [426, 990], [7, -6], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const s2Rz = interpolate(frame, [426, 990], [1.6, -1.2], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const s3Rx = interpolate(frame, [1014, 1620], [6, 1.5], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const s3Ry = interpolate(frame, [1014, 1620], [-8, 3], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const s3Rz = interpolate(frame, [1014, 1620], [-2.4, -0.6], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  let rx = s1Rx;
  let ry = s1Ry;
  let rz = s1Rz;

  if (frame >= 390 && frame < 978) {
    rx = interpolate(tr1, [0, 1], [s1Rx, s2Rx]) - tr1Dip * 14;
    ry = interpolate(tr1, [0, 1], [s1Ry, s2Ry]) + tr1Dip * 26;
    rz = interpolate(tr1, [0, 1], [s1Rz, s2Rz]) - tr1Dip * 6.5;
  } else if (frame >= 978) {
    rx = interpolate(tr2, [0, 1], [s2Rx, s3Rx]) + tr2Dip * 16;
    ry = interpolate(tr2, [0, 1], [s2Ry, s3Ry]) - tr2Dip * 25;
    rz = interpolate(tr2, [0, 1], [s2Rz, s3Rz]) + tr2Dip * 6.8;
  }

  return {
    tx,
    ty,
    tz,
    scale,
    rx: rx + floatRx,
    ry: ry + floatRy,
    rz,
  };
}

export function getCamera3DPose(frame: number, fps: number, enableMotionBlur = true): Camera3DPose {
  const curr = sampleCameraTransform(frame, fps);
  const prev = sampleCameraTransform(Math.max(0, frame - 1), fps);

  const speed =
    Math.hypot(curr.tx - prev.tx, curr.ty - prev.ty) +
    Math.hypot(curr.ry - prev.ry, curr.rx - prev.rx) * 3.8 +
    Math.abs(curr.scale - prev.scale) * 220;

  const rawBlur = enableMotionBlur ? Math.min(18, Math.max(0, (speed - 2.6) * 0.55)) : 0;
  const motionBlurPx = rawBlur < 0.45 ? 0 : Number(rawBlur.toFixed(1));

  const notesOpacity = interpolate(frame, [412, 438], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const spotifyIn = interpolate(frame, [412, 440], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const spotifyOut = interpolate(frame, [1000, 1028], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const spotifyOpacity = spotifyIn * spotifyOut;

  const imessageOpacity = interpolate(frame, [1002, 1028], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return {
    tx: curr.tx,
    ty: curr.ty,
    tz: curr.tz,
    scale: curr.scale,
    rx: curr.rx,
    ry: curr.ry,
    rz: curr.rz,
    motionBlurPx,
    notesOpacity,
    spotifyOpacity,
    imessageOpacity,
  };
}

export function uiSpring(
  frame: number,
  fps: number,
  delayFrames = 0,
  config: Partial<SpringConfig> = UI_SPRING_SOFT
): number {
  return spring({
    frame: Math.max(0, frame - delayFrames),
    fps,
    config,
  });
}
