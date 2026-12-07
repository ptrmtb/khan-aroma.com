type Cleanup = () => void;

/**
 * Runs setup on initial load and after every ClientRouter navigation.
 * The previous setup is cleaned up before the next DOM swap.
 */
export function onPageLoad(setup: () => void | Cleanup): void {
  let cleanup: Cleanup | undefined;

  const run = () => {
    cleanup?.();
    cleanup = setup() ?? undefined;
  };

  document.addEventListener('astro:page-load', run);
  document.addEventListener('astro:before-swap', () => {
    cleanup?.();
    cleanup = undefined;
  });
}
