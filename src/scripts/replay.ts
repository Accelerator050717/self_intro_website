// The public host can answer byte-range requests with a complete MP4. Give the
// native player a local, seekable file without fetching anything before play.
export function prepareReplay(video: HTMLVideoElement) {
  const file = video.querySelector('source')?.src;
  if (!file || !video.paused || video.readyState !== video.HAVE_NOTHING) return;
  const MediaSourceClass = window.MediaSource ||
    (window as Window & { ManagedMediaSource?: typeof MediaSource }).ManagedMediaSource;
  if (!MediaSourceClass) return;

  const controller = new AbortController();
  let localUrl: string;
  try {
    // An empty media source keeps the browser's play button and poster in place.
    // The first native play event can then start a single fetch without racing
    // a second download by the media element.
    localUrl = URL.createObjectURL(new MediaSourceClass());
  } catch {
    return;
  }
  video.src = localUrl;
  const { signal } = controller;

  function restoreNativeSource() {
    const resume = !video.paused;
    controller.abort();
    video.removeAttribute('src');
    URL.revokeObjectURL(localUrl);
    video.load();
    if (resume) void video.play().catch(() => {});
  }

  video.addEventListener('error', restoreNativeSource, { signal });
  video.addEventListener('play', async () => {
    try {
      // A range-capable host answers with one byte; hand streaming back to the
      // native player. Pages returns 200 and the whole file to this same GET.
      const response = await fetch(file, { headers: { Range: 'bytes=0-0' }, signal });
      if (response.status === 206) {
        restoreNativeSource();
        return;
      }
      if (!response.ok) throw new Error('Replay could not be loaded');
      const bytes = await response.blob();
      if (signal.aborted) return;
      const resume = !video.paused;
      const gate = localUrl;
      localUrl = URL.createObjectURL(bytes);
      video.src = localUrl;
      URL.revokeObjectURL(gate);
      if (resume) await video.play().catch(() => {});
    } catch {
      if (!signal.aborted) restoreNativeSource();
    }
  }, { once: true, signal });

  window.addEventListener('pagehide', event => {
    video.pause();
    restoreNativeSource();
    if (event.persisted) {
      window.addEventListener('pageshow', () => prepareReplay(video), { once: true });
    }
  }, { once: true, signal });
}
