import type { SceneId } from "~/lib/scenes";

/**
 * Where the open detail view came from: the middle of the link that was
 * pressed. The view grows out of that point, and knowing that it was opened
 * from this page tells it that Back is the way to close.
 */
let opener: { x: number; y: number } | null = null;

export function rememberOpener(event: MouseEvent) {
  const link = (event.target as Element).closest("a[data-opens]");
  // A click that opens a new tab leaves this page as it is.
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey) return;
  const box = link.getBoundingClientRect();
  opener = { x: box.left + box.width / 2, y: box.top + box.height / 2 };
}

export const getOpener = () => opener;

/**
 * Put the page at a scene when the visit starts at an address below "/". On a
 * reload the browser restores the position itself.
 */
export function arriveAt(scene: SceneId) {
  const [entry] = performance.getEntriesByType(
    "navigation",
  ) as PerformanceNavigationTiming[];
  if (opener || (entry && entry.type !== "navigate")) return;
  document.getElementById(scene)?.scrollIntoView({ behavior: "instant" });
}
