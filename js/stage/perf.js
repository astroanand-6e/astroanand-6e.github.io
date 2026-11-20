const MAX_DPR = 2;
const LOW_DPR = 1.25;
const SLOW_FRAME_MS = 22;   /* window average above this (below ~45 fps) counts as slow */
const STEADY_FRAME_MS = 18; /* window average below this counts as keeping up */
const STALL_MS = 250;       /* a tab switch or a GC pause, not a rendering cost */
const FRAME_WINDOW = 45;
const WARMUP_FRAMES = 90;   /* shader compile and texture upload make the first frames slow on every phone */
const SLOW_WINDOWS_TO_DROP = 2;
const STEADY_WINDOWS_TO_RETRY = 8;

/**
 * Pixel-ratio governor for the 3D stage. DPR starts at min(devicePixelRatio, 2). It only judges frames the stage
 * actually drew (the renderer calls rest() whenever it starts drawing again), skips a warm-up, and drops to 1.25
 * only after two slow windows in a row. After a drop it retries full resolution once the stage has kept up for a
 * while; if it is slow again it stays at 1.25. The old version dropped for good on the first slow window, which on
 * a phone was nearly always the warm-up or the hero's own scrolling, so the models stayed soft.
 * onChange(dpr) applies the new ratio.
 */
export function createDprGovernor(onChange) {
  const high = Math.min(window.devicePixelRatio || 1, MAX_DPR);
  let dpr = high;
  let warmup = WARMUP_FRAMES;
  let sum = 0;
  let count = 0;
  let slow = 0;
  let steady = 0;
  let drops = 0;

  function set(next) {
    if (next === dpr) return;
    dpr = next;
    onChange(dpr);
  }

  function judge(avg) {
    slow = avg > SLOW_FRAME_MS ? slow + 1 : 0;
    steady = avg < STEADY_FRAME_MS ? steady + 1 : 0;
    if (dpr > LOW_DPR && slow >= SLOW_WINDOWS_TO_DROP) {
      drops += 1;
      slow = 0;
      steady = 0;
      set(LOW_DPR);
    } else if (dpr < high && drops < 2 && steady >= STEADY_WINDOWS_TO_RETRY) {
      steady = 0;
      set(high);
    }
  }

  return {
    dpr: () => dpr,
    /** Frame interval in ms, for a frame the stage drew. */
    track(ms) {
      if (warmup > 0) { warmup -= 1; return; }
      if (ms > STALL_MS) return;
      sum += ms;
      count += 1;
      if (count < FRAME_WINDOW) return;
      judge(sum / count);
      sum = 0;
      count = 0;
    },
    /** Start a fresh warm-up, e.g. when the stage comes back into view. */
    rest() {
      warmup = WARMUP_FRAMES;
      sum = 0;
      count = 0;
      slow = 0;
      steady = 0;
    },
  };
}
