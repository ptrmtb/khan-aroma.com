export interface CarouselAutoplayOptions {
  duration: number;
  onProgress: (progress: number) => void;
  onAdvance: () => void;
}

export interface CarouselAutoplayController {
  start: () => void;
  pause: () => void;
  reset: () => void;
  destroy: () => void;
}

/**
 * A requestAnimationFrame timer that also reports its progress from 0 to 1.
 * Pausing freezes the remaining time so a resumed carousel does not restart
 * from the beginning.
 */
export function createCarouselAutoplay({
  duration,
  onProgress,
  onAdvance,
}: CarouselAutoplayOptions): CarouselAutoplayController {
  let frame: number | undefined;
  let running = false;
  let remaining = duration;
  let startedAt = 0;

  const paint = (value: number) => {
    onProgress(Math.min(1, Math.max(0, value)));
  };

  const tick = (now: number) => {
    if (!running) return;

    const left = remaining - (now - startedAt);

    if (left <= 0) {
      onAdvance();
      remaining = duration;
      startedAt = now;
      paint(0);
    } else {
      paint(1 - left / duration);
    }

    frame = window.requestAnimationFrame(tick);
  };

  const start = () => {
    if (running) return;
    running = true;
    startedAt = performance.now();
    frame = window.requestAnimationFrame(tick);
  };

  const pause = () => {
    if (!running) return;
    remaining = Math.max(0, remaining - (performance.now() - startedAt));
    running = false;
    if (frame) window.cancelAnimationFrame(frame);
    frame = undefined;
  };

  const reset = () => {
    remaining = duration;
    if (running) startedAt = performance.now();
    paint(0);
  };

  const destroy = () => {
    running = false;
    if (frame) window.cancelAnimationFrame(frame);
    frame = undefined;
  };

  return { start, pause, reset, destroy };
}
