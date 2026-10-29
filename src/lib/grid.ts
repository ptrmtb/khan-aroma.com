/**
 * Column spans for a card grid.
 *
 * Both `PointGrid` and `Industries` render lists that are not a multiple of
 * three — five items in each case. On a plain `lg:grid-cols-3` that leaves one
 * empty cell in the second row, which reads as a hole in the page rather than
 * as a deliberate composition. The grids are therefore six columns wide on
 * desktop and this function hands each card a span:
 *
 *   1 item  → one full-width card
 *   2 items → two halves
 *   3 items → three thirds
 *   4 items → two halves
 *   5 items → three thirds, then two halves (3 + 2, flush edges)
 *   6+      → three per row, with a short final row widened to fill
 *
 * Returns a Tailwind class, so it has to stay a static string per branch —
 * no template interpolation, or the JIT would never emit it.
 */
export function cardSpan(index: number, total: number): string {
  if (total === 1) return "lg:col-span-6";
  if (total === 2 || total === 4) return "lg:col-span-3";

  switch (total % 3) {
    case 0:
      return "lg:col-span-2";
    case 1:
      // One card left over: let it close the grid rather than sit in a third.
      return index === total - 1 ? "lg:col-span-6" : "lg:col-span-2";
    default:
      // Two left over: split the last row in half.
      return index >= total - 2 ? "lg:col-span-3" : "lg:col-span-2";
  }
}
