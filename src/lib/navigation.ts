/** A full document reload triggered by the browser's Back or Forward command. */
export function isHistoryNavigation() {
  const entry = globalThis.performance?.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
  return entry?.type === 'back_forward';
}
