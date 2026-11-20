/* Hero tuning. Everything a person may want to adjust after the real images land lives here. */

/* Flip a key to true once its file exists in assets/hero/ (a 404 would log a console error). */
export const REAL_IMAGES = Object.freeze({ stand: true, palm: true, eyes: true, desk: true, 'raise-1': true, 'raise-2': true, 'raise-3': true, dj: true });

export const IMAGE_PATH = 'assets/hero/';
/* assets/ is served immutable (vercel.json): bump this whenever a hero image file changes. */
export const IMAGE_VERSION = 5; /* 5: plates re-cut for the light theme (avatar-studio/tools/rematte.py) */
export const heroImage = (name) => `${IMAGE_PATH}${name}.webp?v=${IMAGE_VERSION}`;

/* EYE POSITION on stand.webp, as a percentage of the image box (0,0 = top left). Tune these two. */
export const EYE_X_PCT = 48.9;
export const EYE_Y_PCT = 11.8;

/* Other positions that need the real art: the raised palm on palm.webp, the two eyes on eyes.webp. */
export const PALM_X_PCT = 30.9;
export const PALM_Y_PCT = 31.3;
/* Measured directly off assets/hero/eyes.webp (1024x768): cropped and grid-overlaid at 3x, read
   the iris centre to the nearest pixel for each eye. His-right eye (screen-left) pixel (442, 325);
   his-left eye (screen-right) pixel (672, 317). docs/IRIS-ALIGNMENT.md has the full method. */
export const CLOSEUP_EYES = Object.freeze([{ x: 43.2, y: 42.3 }, { x: 65.6, y: 41.3 }]);

/* Image aspect ratios (width / height). */
export const ASPECT = Object.freeze({ stand: 3 / 4, palm: 3 / 4, eyes: 4 / 3, desk: 4 / 3, 'raise-1': 3 / 4, 'raise-2': 3 / 4, 'raise-3': 3 / 4, dj: 4 / 3 });

/* Intrinsic pixel size of each real file in assets/hero/ (the <img width/height> attributes). */
export const IMAGE_SIZE = Object.freeze({
  stand: [768, 1024], palm: [768, 1024], 'raise-1': [768, 1024], 'raise-2': [768, 1024], 'raise-3': [768, 1024],
  eyes: [1024, 768], desk: [1184, 888], dj: [1184, 888],
});

/* Scenes in order. `overlap` is how many seconds the scene starts before the previous one ends. */
export const SCENES = Object.freeze([
  { id: 'intro', duration: 10, overlap: 0 },
  { id: 'palm', duration: 13, overlap: 1 },
  { id: 'eyes', duration: 14, overlap: 2.2 }, /* the face rises inside the palm's rift */
  { id: 'desk', duration: 12, overlap: 5 },
  { id: 'handoff', duration: 8, overlap: 2 },
]);

/* Scroll length per second of timeline, in viewport heights (about 300vh per scene). */
export const VH_PER_SECOND_DESKTOP = 36;
export const VH_PER_SECOND_MOBILE = 30;
export const SCRUB_SECONDS = 0.6;
export const MOBILE_QUERY = '(max-width: 767.98px)';

/* Camera moves. */
export const PUSH_INTRO = 1.12;
export const PUSH_PALM = 1.45;

/* How far ahead of a scene (seconds of timeline) its WebGL context is created and kept. */
export const WAKE_MARGIN_S = 2;

/* Render scale for full-screen shader canvases: backing pixels = CSS pixels x min(devicePixelRatio, max DPR) x scale.
   Phones were 0.5 x 1.5 = 0.75 per CSS pixel, a quarter of native on each axis of a 3x screen, so the effects
   looked smeared; they now get 0.8 x 2 = 1.6 (about 1 megapixel on a 390x844 phone). Desktop is unchanged. */
export const GL_SCALE_DESKTOP = 0.7;
export const GL_SCALE_MOBILE = 0.8;
export const GL_MAX_DPR = 1.5;
export const GL_MAX_DPR_MOBILE = 2;

/* Seeds for the deterministic effects. */
export const SEED_CROWS = 0x1d3a;

/* Optical-flow in-betweens for the palm arm raise (avatar-studio/tools/flow.py). One pair per
   consecutive key drawing; range is the max displacement in px of the 768x1024 drawings. */
export const RAISE_FLOW = Object.freeze({
  width: 768,
  height: 1024,
  pairs: [110, 60, 63, 43].map((range, i) => ({
    f01: `${IMAGE_PATH}flow/flow-${i}-f.png?v=${IMAGE_VERSION}`,
    f10: `${IMAGE_PATH}flow/flow-${i}-b.png?v=${IMAGE_VERSION}`,
    range,
  })),
});
