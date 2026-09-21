/**
 * The controller behind the two home-page rails.
 *
 * `MarketCarousel` (the audience band) and `ProductStage` (the pack shelf) are
 * both horizontal scroll rails that advance by themselves, and both need the
 * same four things: exact centring of the slide in view, a clock that can be
 * frozen and resumed without losing its place, a 0 → 1 progress signal for the
 * active tab, and a mouse drag that does not fight native touch scrolling.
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
   * Holds the clock without losing its place — hover, focus, a slide out of
   * view, another carousel taking its turn. Resume is silent: nothing moves
   * until the run has finished.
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
 * Writes a 0 → 1 value to the active tab's progress underline, and clears the
 * others. The bar itself is `scaleX(var(--progress))` in CSS, so this is one
 * style write per change and nothing at all without JavaScript.
 */
export function paintTabProgress(
  tabs: HTMLElement[],
  index: number,
  progress: number,
): void {
  tabs.forEach((tab, i) => {
    tab
      .querySelector<HTMLElement>("[data-tab-progress]")
      ?.style.setProperty("--progress", i === index ? String(progress) : "0");
  });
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
  const centre = (i: number, how: ScrollBehavior): void => {
    const slide = slides[i];
    if (!slide) return;

    const railRect = rail.getBoundingClientRect();
    const rect = slide.getBoundingClientRect();

    rail.scrollTo({
      left:
        rail.scrollLeft +
        (rect.left + rect.width / 2) -
        (railRect.left + railRect.width / 2),
      behavior: how,
    });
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
    if (dragging) return;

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

  const onPointerDown = (event: PointerEvent): void => {
    // Mouse only: touch and pen already scroll the rail natively, and fighting
    // the browser there would break the swipe the phone user expects.
    if (event.pointerType !== "mouse" || event.button !== 0) return;

    pressId = event.pointerId;
    pressX = event.clientX;
    pressScroll = rail.scrollLeft;
    dragging = false;
    swallowClick = false;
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
    rail.removeAttribute("data-dragging");

    // The press has already been spent on dragging, so whatever it started on
    // must not also receive a click.
    swallowClick = true;

    pause();

    const best = nearest();
    if (best >= 0) select(best, { scroll: true, behavior: behavior() });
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
    pause,
    play,
    toggle: () => (paused ? play() : pause()),
    canAutoRotate: wantsAuto,
    refresh,
    destroy: () => {
      stop();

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