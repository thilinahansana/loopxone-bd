/**
 * While the opening or a page transition covers the screen, everything behind
 * it waits, so each drawing begins as it is uncovered. Both mark <html>.
 */
export const isCovered = () => {
  const { opening, covered } = document.documentElement.dataset;
  return opening !== undefined || covered !== undefined;
};

/** Runs `start` as soon as nothing covers the page. Returns a function that cancels it. */
export function whenUncovered(start: () => void): () => void {
  if (!isCovered()) {
    start();
    return () => undefined;
  }
  const observer = new MutationObserver(() => {
    if (isCovered()) return;
    observer.disconnect();
    start();
  });
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-opening", "data-covered"] });
  return () => observer.disconnect();
}
