/**
 * The controller behind the two home-page rails.
 *
 * `MarketCarousel` (the audience band) and `ProductStage` (the pack shelf) are
 * both horizontal scroll rails that advance by themselves, and both need the
 * same four things: exact centring of the slide in view, a clock that can be
 * frozen and resumed without losing its place, a 0 → 1 progress signal for the
 * control's ring, and a mouse drag that does not fight native touch scrolling.
 *
 * All of that lives here once. The module keeps no state of its own — every
 * call returns a closure — so the two rails on one page cannot interfere with
 * each other. Without JavaScript nothing here runs, and both rails stay
 * natively scrollable.
 */

/** Why the active slide changed. `init` never scrolls the rail or the tabs. */
export type ActiveReason = "init" | "user" | "auto" | "sync";

/** Pixels of horizontal movement before a press counts as a drag, not a click. */
const DRAG_THRESHOLD = 6;

/**
 * How far a drag has to pull a slide before letting go moves to the next one,
 * as a fraction of the slide's width. Slides are full-width on the market band,
 * so asking for half of one meant a 640 px pull on a laptop — further than the
 * pointer can comfortably travel in one gesture.
 */
const DRAG_COMMIT = 0.25;

/**
 * A flick this fast (pixels per millisecond) commits the move however short it
 * was: the gesture's speed, not its distance, is what the visitor meant.
 */
const FLICK_SPEED = 0.5;

/** How long our own settle takes after a drag is released, in milliseconds. */
const SETTLE_MOVE_MS = 360;

/** Quiet period after the last scroll event before the rail is re-synced. */
const SETTLE_MS = 140;

/** A frame longer than this was a hidden tab or a paused rAF loop: ignore it. */
const MAX_FRAME_MS = 250;

export interface CarouselOptions {
  /** The scrollable element that holds the slides. */
  rail: HTMLElement;
  /** Slides, in visual order. */
  slides: HTMLElement[];
  /**
   * How long one whole slide is given, in milliseconds. A slide showing more
   * than one step (`data-step-count`, one per photo) divides this evenly.
   */
  runMs: number;
  /** Content switch, before motion preferences and eligibility are applied. */
  autoAdvance: boolean;
  /** Tabs to keep in view. Revealed horizontally only, never by scrolling the page. */
  tabs?: HTMLElement[];
  /**
   * Holds the clock without losing its place — focus, a slide out of view,
   * another carousel taking its turn. Resume is silent: nothing moves until the
   * run has finished. A pointer resting on the rail is deliberately not a hold:
   * a band that stops ticking because the mouse happens to sit on it reads as
   * broken, and nothing invites a click there.
   */
  hold?: () => boolean;
  /** False switches autoplay off entirely, e.g. a row that already fits. */
  canAdvance?: () => boolean;
  onActive?: (index: number, reason: ActiveReason) => void;
  /** Which step inside the slide is showing — one per photo. */
  onStep?: (index: number, step: number) => void;
  /** 0 → 1 across the active slide's whole run. */
  onProgress?: (index: number, progress: number) => void;
  onPauseChange?: (paused: boolean) => void;
}

export interface CarouselController {
  /** Index of the slide in view. */
  readonly index: number;
  /** True once a visitor has stopped the rotation on purpose. */
  readonly paused: boolean;
  /** Show a slide. `scroll: false` leaves the rail where the browser put it. */
  select(
    index: number,
    options?: { scroll?: boolean; reason?: ActiveReason; behavior?: ScrollBehavior },
  ): void;
  /** Show the next slide, skipping the rest of the current one's run. */
  next(): void;
  previous(): void;
  /** Show a step (photo) inside the slide in view, without leaving the slide. */
  goToStep(step: number): void;
  pause(): void;
  /** Resumes, and advances one step straight away so the press visibly lands. */
  play(): void;
  toggle(): void;
  /** Whether this rail would advance by itself if nothing held it. */
  canAutoRotate(): boolean;
  /** Re-check whether the clock may run: resize, visibility, gate changes. */
  refresh(): void;
  destroy(): void;
}

/**
 * Paints the shared pause/resume control. Both rails render the same markup:
 * the localised labels ride on `data-label-pause` / `data-label-play` and the
 * two icons swap through `hidden`, so this stays in one place.
 */
export function paintPauseControl(button: HTMLElement, paused: boolean): void {
  const label = paused ? button.dataset.labelPlay : button.dataset.labelPause;
  if (label) button.setAttribute("aria-label", label);

  button
    .querySelector("[data-pause-icon]")
    ?.classList.toggle("hidden", paused);
  button.querySelector("[data-play-icon]")?.classList.toggle("hidden", !paused);
}

/**
 * Writes a 0 → 1 value to the ring around a rail's pause control. The ring is a
 * `pathLength="1"` circle whose dash length *is* the progress, so this is one
 * custom-property write per frame and nothing at all without JavaScript: no
 * clock, no ring, and the track reads as a plain border.
 */
export function paintRingProgress(control: HTMLElement, progress: number): void {
  control.style.setProperty("--progress", String(progress));
}

export function createCarousel({
  rail,
  slides,
  runMs,
  autoAdvance,
  tabs = [],
  hold,
  canAdvance,
  onActive,
  onStep,
  onProgress,
  onPauseChange,
}: CarouselOptions): CarouselController {
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  let index = 0;
  /** Which step inside the current slide is showing — one per photo. */
  let step = 0;
  /** Milliseconds already spent on the current step. */
  let spent = 0;
  /** The visitor stopped the rotation on purpose; only the control undoes it. */
  let paused = false;
  let frame = 0;
  let last = 0;
  let settle = 0;

  // Mouse drag state. Touch and pen are left to the browser.
  let pressId: number | null = null;
  let pressX = 0;
  let pressScroll = 0;
  let dragging = false;
  let swallowClick = false;
  /** Pointer speed while dragging, smoothed, in pixels per millisecond. */
  let flick = 0;
  let lastMoveX = 0;
  let lastMoveAt = 0;
  /** A release is being animated to its landing slide: ignore scroll events. */
  let settling = false;
  let tween = 0;
  /** Where a settle in progress is heading, and what to do once it lands. */
  let moveTarget = 0;
  let moveDone: (() => void) | null = null;

  const steps = (i: number): number =>
    Math.max(1, Number(slides[i]?.dataset.stepCount ?? 1));

  const spanOf = (i: number): number => Math.max(120, runMs / steps(i));

  const behavior = (): ScrollBehavior =>
    motionQuery.matches ? "auto" : "smooth";

  /** Wanted at all: switched on, no motion preference, more than one slide. */
  const wantsAuto = (): boolean =>
    autoAdvance &&
    !motionQuery.matches &&
    slides.length > 1 &&
    (canAdvance?.() ?? true);

  const held = (): boolean => paused || (hold?.() ?? false);

  const emitProgress = (): void => {
    if (!onProgress) return;

    const value = (step + spent / spanOf(index)) / steps(index);
    onProgress(index, Math.min(1, Math.max(0, value)));
  };

  const revealTab = (i: number): void => {
    const tab = tabs[i];
    const list = tabs[0]?.parentElement;

    if (!tab || !list) return;

    const listRect = list.getBoundingClientRect();
    const tabRect = tab.getBoundingClientRect();

    // Horizontally and nothing else: scrollIntoView would move the whole page
    // as well, which mid-swipe reads as a jump.
    list.scrollTo({
      left:
        list.scrollLeft +
        (tabRect.left + tabRect.width / 2) -
        (listRect.left + listRect.width / 2),
      behavior: behavior(),
    });
  };

  /**
   * Centring by rect, never by scrollIntoView: `inline: "center"` silently
   * clamps at either end of the rail, so the first and last slide could not be
   * centred — and once the active state is derived from position, clicking
   * them landed on a neighbour instead. Both rails pad their ends with a
   * spacer, which is what makes this maths land exactly.
   */
  const offsetFor = (i: number): number => {
    const slide = slides[i];
    if (!slide) return rail.scrollLeft;

    const railRect = rail.getBoundingClientRect();
    const rect = slide.getBoundingClientRect();

    return (
      rail.scrollLeft +
      (rect.left + rect.width / 2) -
      (railRect.left + railRect.width / 2)
    );
  };

  const centre = (i: number, how: ScrollBehavior): void => {
    if (!slides[i]) return;

    rail.scrollTo({ left: offsetFor(i), behavior: how });
  };

  /** Land or abandon a settle still in flight. Landing applies its end state. */
  const stopMove = (land: boolean): void => {
    if (tween === 0) return;

    window.cancelAnimationFrame(tween);
    tween = 0;

    const done = moveDone;
    moveDone = null;

    if (land) {
      rail.scrollLeft = moveTarget;
      done?.();
    }
  };

  /**
   * Animates the rail to a scroll offset on our own clock. Native smooth
   * scrolling cannot settle a drag: the instant the gesture ends the rail's
   * mandatory snap re-engages, the browser snaps synchronously and cancels any
   * scroll we asked for — which is why a released drag used to teleport rather
   * than glide. Keeping `data-dragging` set for the whole tween (the caller
   * does that) suppresses snap until we have already landed on the snap point.
   */
  const moveTo = (to: number, done: () => void): void => {
    stopMove(true);

    const from = rail.scrollLeft;
    const distance = to - from;

    if (motionQuery.matches || Math.abs(distance) < 1) {
      rail.scrollLeft = to;
      done();
      return;
    }

    moveTarget = to;
    moveDone = done;

    const started = performance.now();

    const glide = (now: number): void => {
      const t = Math.min(1, (now - started) / SETTLE_MOVE_MS);
      const eased = 1 - (1 - t) ** 3;

      rail.scrollLeft = from + distance * eased;

      if (t < 1) {
        tween = window.requestAnimationFrame(glide);
        return;
      }

      tween = 0;
      rail.scrollLeft = to;
      moveDone = null;
      done();
    };

    tween = window.requestAnimationFrame(glide);
  };

  const select: CarouselController["select"] = (
    target,
    { scroll = true, reason = "user", behavior: how } = {},
  ) => {
    const count = slides.length;
    const wanted = Number.isFinite(target) ? target : 0;

    index = ((wanted % count) + count) % count;
    step = 0;
    spent = 0;

    onActive?.(index, reason);
    onStep?.(index, step);
    if (reason !== "init") revealTab(index);
    emitProgress();

    if (scroll) centre(index, how ?? behavior());
  };

  /**
   * Jumps to one of the steps (photos) inside the slide in view — the dots
   * under the band's photos land here. The step's span starts over, exactly as
   * it would after an automatic step, so the clock never inherits a half-run.
   */
  const goToStep = (wanted: number): void => {
    const count = steps(index);
    const value = Number.isFinite(wanted) ? wanted : 0;

    step = ((value % count) + count) % count;
    spent = 0;

    onStep?.(index, step);
    emitProgress();
  };

  /** Nearest slide to the centre of the rail — the one the visitor sees. */
  const nearest = (): number => {
    const railRect = rail.getBoundingClientRect();
    const centreX = railRect.left + railRect.width / 2;

    let best = -1;
    let bestDistance = Number.POSITIVE_INFINITY;

    slides.forEach((slide, i) => {
      const rect = slide.getBoundingClientRect();
      const distance = Math.abs(rect.left + rect.width / 2 - centreX);

      if (distance < bestDistance) {
        bestDistance = distance;
        best = i;
      }
    });

    return best;
  };

  const advance = (): void => {
    if (step + 1 < steps(index)) {
      step += 1;
      onStep?.(index, step);
      emitProgress();
      return;
    }

    const next = (index + 1) % slides.length;

    // Wrapping from the last slide back to the first jumps straight there:
    // scrolling the whole rail backwards reads as a glitch, not as motion.
    select(next, { reason: "auto", behavior: next === 0 ? "auto" : undefined });
  };

  const tick = (now: number): void => {
    if (frame === 0) return;
    frame = window.requestAnimationFrame(tick);

    // A stall means a hidden tab or a rAF loop the browser paused: carry on
    // from here instead of fast-forwarding a run nobody saw.
    const delta = Math.min(now - last, MAX_FRAME_MS);
    last = now;
    spent += delta;

    if (spent >= spanOf(index)) {
      spent = 0;
      advance();
      return;
    }

    emitProgress();
  };

  const start = (): void => {
    if (frame !== 0) return;

    last = performance.now();
    frame = window.requestAnimationFrame(tick);
  };

  const stop = (): void => {
    if (frame !== 0) window.cancelAnimationFrame(frame);
    frame = 0;
  };

  const refresh = (): void => {
    if (wantsAuto() && !held()) start();
    else stop();
  };

  const pause = (): void => {
    if (paused) return;

    paused = true;
    stop();
    onPauseChange?.(true);
  };

  const play = (): void => {
    paused = false;
    onPauseChange?.(false);

    // One step immediately, then the clock carries on: without it a resumed
    // rail can sit still for a whole run — nine seconds on the market band —
    // and the button reads as broken.
    advance();
    refresh();
  };

  // ---- The rail itself ----------------------------------------------------

  /**
   * Which slide is in view is decided once the swipe settles, never per frame:
   * a per-frame pick would overwrite a deliberate selection halfway through
   * the scroll it started.
   */
  const onScroll = (): void => {
    // A drag scrolls the rail by hand and a settle scrolls it on our own clock:
    // in both cases the rail is already exactly where it is meant to be, so
    // re-syncing from scroll events would fight the gesture or the glide.
    if (dragging || settling) return;

    window.clearTimeout(settle);

    settle = window.setTimeout(() => {
      const best = nearest();
      if (best < 0 || best === index) return;

      select(best, { scroll: false, reason: "sync" });

      // A swipe that lands on another slide is a deliberate choice — presses
      // never arrive here, because they scroll the rail themselves and so
      // settle on the slide they asked for.
      pause();
    }, SETTLE_MS);
  };

  /** Whether this rail has anywhere to go — a row that already fits cannot. */
  const scrollable = (): boolean =>
    rail.scrollWidth - rail.clientWidth > DRAG_THRESHOLD;

  /**
   * Which way a released drag was asking to go: -1, 0 or 1. A quarter of a
   * slide is enough (a full-width band slide used to demand half of one), a
   * flick counts however short it was, and neither applies to a rail that
   * cannot move — so pulling past either end springs back instead.
   */
  const dragIntent = (): number => {
    if (!scrollable()) return 0;

    const slide = slides[index];
    const width = slide ? slide.getBoundingClientRect().width : rail.clientWidth;
    /** Positive means the rail moved on, i.e. the pointer travelled left. */
    const travelled = rail.scrollLeft - pressScroll;

    if (Math.abs(travelled) >= width * DRAG_COMMIT) return travelled > 0 ? 1 : -1;
    if (Math.abs(flick) >= FLICK_SPEED) return flick < 0 ? 1 : -1;

    return 0;
  };

  const onPointerDown = (event: PointerEvent): void => {
    // Mouse only: touch and pen already scroll the rail natively, and fighting
    // the browser there would break the swipe the phone user expects.
    if (event.pointerType !== "mouse" || event.button !== 0) return;

    // Grabbing a rail that is still settling takes over from where the settle
    // had got to, so the gesture starts from what is actually on screen. It
    // also lets that settle's selection run, which keeps the active index —
    // and therefore `dragIntent`'s origin slide — truthful.
    stopMove(true);

    pressId = event.pointerId;
    pressX = event.clientX;
    pressScroll = rail.scrollLeft;
    dragging = false;
    swallowClick = false;
    flick = 0;
    lastMoveX = event.clientX;
    lastMoveAt = event.timeStamp;
  };

  const onPointerMove = (event: PointerEvent): void => {
    if (pressId === null || event.pointerId !== pressId) return;

    const delta = event.clientX - pressX;
    if (!dragging) {
      if (Math.abs(delta) < DRAG_THRESHOLD) return;

      dragging = true;
      rail.setAttribute("data-dragging", "");

      // A selection left behind by the press would otherwise become a drag of
      // its own and steal the gesture from the rail.
      window.getSelection()?.removeAllRanges();
    }

    // Smoothed pointer speed: the last few millimetres are what say whether
    // this was a flick or a soft let-go.
    const elapsed = event.timeStamp - lastMoveAt;
    if (elapsed > 0) {
      const sample = (event.clientX - lastMoveX) / elapsed;

      flick = flick === 0 ? sample : flick * 0.6 + sample * 0.4;
      lastMoveX = event.clientX;
      lastMoveAt = event.timeStamp;
    }

    rail.scrollLeft = pressScroll - delta;
  };

  const endDrag = (event: Event): void => {
    // `blur` arrives as a focus event — a drag that lost its window still has
    // to be wound up, and that one carries no pointer id to match.
    if (
      event instanceof PointerEvent &&
      (pressId === null || event.pointerId !== pressId)
    ) {
      return;
    }

    pressId = null;
    if (!dragging) return;

    dragging = false;

    // The press has already been spent on dragging, so whatever it started on
    // must not also receive a click.
    swallowClick = true;

    // A row that already fits has nowhere to move and no rotation to stop: wind
    // the gesture up and leave the selection where a press would have put it.
    if (!scrollable()) {
      rail.removeAttribute("data-dragging");
      return;
    }

    // A drag is a sign the visitor wants to drive: the rotation stops and the
    // rail is theirs until the control is pressed again.
    pause();

    const direction = dragIntent();
    const target = Math.min(Math.max(index + direction, 0), slides.length - 1);

    // Committing to the neighbour and springing back to where the gesture
    // started are the same animation, so a drag that did not mean anything
    // still glides home instead of snapping there. `data-dragging` stays set
    // for the whole glide, which is what lets it be seen at all — see `moveTo`.
    settling = true;

    moveTo(offsetFor(target), () => {
      settling = false;
      rail.removeAttribute("data-dragging");

      // The glide has already landed exactly on the snap point, so the state
      // only has to catch up: no second scroll, or the rail would jump.
      if (target !== index) select(target, { scroll: false, reason: "user" });
    });
  };

  const onClick = (event: MouseEvent): void => {
    if (!swallowClick) return;

    swallowClick = false;
    event.preventDefault();
    event.stopPropagation();
  };

  const onDragStart = (event: DragEvent): void => {
    if (pressId !== null) event.preventDefault();
  };

  rail.addEventListener("pointerdown", onPointerDown);
  rail.addEventListener("scroll", onScroll, { passive: true });
  rail.addEventListener("click", onClick, true);
  rail.addEventListener("dragstart", onDragStart);

  // Tracked on the window so a drag that leaves the rail keeps its position.
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", endDrag);
  window.addEventListener("blur", endDrag);

  return {
    get index() {
      return index;
    },
    get paused() {
      return paused;
    },
    select,
    next: () => select(index + 1),
    previous: () => select(index - 1),
    goToStep,
    pause,
    play,
    toggle: () => (paused ? play() : pause()),
    canAutoRotate: wantsAuto,
    refresh,
    destroy: () => {
      stop();
      // Cancelled rather than landed: tearing the rail down must not run a
      // settle's completion, which would scroll a rail that is going away.
      stopMove(false);

      rail.removeEventListener("pointerdown", onPointerDown);
      rail.removeEventListener("scroll", onScroll);
      rail.removeEventListener("click", onClick, true);
      rail.removeEventListener("dragstart", onDragStart);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", endDrag);
      window.removeEventListener("pointercancel", endDrag);
      window.removeEventListener("blur", endDrag);
    },
  };
}