const HOVER_QUERY = '(hover: hover) and (pointer: fine)';
const CLOSE_DELAY = 140; // keep in sync with global.css [data-hover-dropdown] transition

/**
 * Adds hover behaviour and a short close transition to daisyUI `dropdown`
 * details elements. Click, keyboard, outside-click and Escape stay available,
 * and a dropdown with keyboard focus inside is never closed by hover-out.
 * `CLOSE_DELAY` must match the dropdown transition in `global.css`.
 */
export function initHoverDropdowns(): () => void {
  const controller = new AbortController();
  const { signal } = controller;
  const hoverCapable = window.matchMedia(HOVER_QUERY).matches;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const detailsList = [
    ...document.querySelectorAll<HTMLDetailsElement>('[data-hover-dropdown]'),
  ];
  const timers = new Map<HTMLDetailsElement, number>();

  const clearTimer = (details: HTMLDetailsElement) => {
    const timer = timers.get(details);
    if (timer) window.clearTimeout(timer);
    timers.delete(details);
  };

  const close = (details: HTMLDetailsElement, immediate = false) => {
    if (!details.open) return;

    clearTimer(details);

    if (immediate || reduceMotion) {
      details.open = false;
      details.removeAttribute('data-dropdown-state');
      return;
    }

    details.dataset.dropdownState = 'closing';

    const timer = window.setTimeout(() => {
      details.open = false;
      details.removeAttribute('data-dropdown-state');
      timers.delete(details);
    }, CLOSE_DELAY);

    timers.set(details, timer);
  };

  const open = (details: HTMLDetailsElement) => {
    detailsList.forEach((other) => {
      if (other !== details) close(other, true);
    });

    clearTimer(details);
    details.removeAttribute('data-dropdown-state');
    details.open = true;
  };

  detailsList.forEach((details) => {
    const summary = details.querySelector<HTMLElement>('summary');
    if (!summary) return;

    summary.addEventListener(
      'click',
      (event) => {
        event.preventDefault();

        if (details.open && details.dataset.dropdownState !== 'closing') {
          close(details);
        } else {
          open(details);
        }
      },
      { signal },
    );

    if (hoverCapable) {
      details.addEventListener('mouseenter', () => open(details), { signal });
      details.addEventListener(
        'mouseleave',
        () => {
          // Keep the panel open while a keyboard user is inside it.
          const focused = document.activeElement;
          if (focused && focused !== summary && details.contains(focused)) {
            return;
          }

          close(details);
        },
        { signal },
      );
    }

    details.querySelectorAll<HTMLAnchorElement>('a').forEach((link) => {
      link.addEventListener('click', () => close(details, true), { signal });
    });
  });

  document.addEventListener(
    'click',
    (event) => {
      const target = event.target as Node;

      detailsList.forEach((details) => {
        if (details.open && !details.contains(target)) close(details);
      });
    },
    { signal },
  );

  document.addEventListener(
    'keydown',
    (event) => {
      if (event.key !== 'Escape') return;

      const openDetails = detailsList.find((details) => details.open);
      if (!openDetails) return;

      close(openDetails);
      openDetails.querySelector('summary')?.focus();
    },
    { signal },
  );

  return () => {
    controller.abort();
    timers.forEach((timer) => window.clearTimeout(timer));
    timers.clear();
  };
}

