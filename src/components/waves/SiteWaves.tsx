import { useEffect, useState } from 'react';
import GradientWaves from './GradientWaves';
import { isHistoryNavigation } from '../../lib/navigation';

export default function SiteWaves() {
  const [dark, setDark] = useState(() => typeof document !== 'undefined' && document.documentElement.dataset.theme === 'dark');
  const [startRenderer, setStartRenderer] = useState(false);
  useEffect(() => {
    const theme = () => setDark(document.documentElement.dataset.theme === 'dark');
    theme(); window.addEventListener('ice-theme-change', theme);
    return () => window.removeEventListener('ice-theme-change', theme);
  }, []);

  useEffect(() => {
    const avatar = document.querySelector<HTMLElement>('.avatar-exhibit');
    const bounds = avatar?.querySelector('.person-button')?.getBoundingClientRect();
    const offscreen = !bounds || bounds.top >= innerHeight || bounds.bottom <= 0;
    if (!avatar || (offscreen && !isHistoryNavigation())) {
      setStartRenderer(true);
      return;
    }

    // Starting the GPU process and synchronously linking a WebGL program can
    // occupy the main thread before the very first click. Leave the existing
    // image of this shader in place while the visible character becomes usable.
    let delay: number;
    const mayStart = () => {
      clearTimeout(delay);
      if (avatar.dataset.actionReady !== 'true' || avatar.dataset.state !== 'idle') return;
      delay = window.setTimeout(start, 160);
    };
    const observer = new MutationObserver(mayStart);
    function start() {
      if (avatar!.dataset.state !== 'idle') return;
      observer.disconnect();
      clearTimeout(delay);
      clearTimeout(deadline);
      setStartRenderer(true);
    }
    // Preserve the waves even when the independent character island cannot load.
    const deadline = window.setTimeout(start, 1000);
    observer.observe(avatar, { attributes: true, attributeFilter: ['data-state', 'data-action-ready'] });
    mayStart();
    return () => { observer.disconnect(); clearTimeout(delay); clearTimeout(deadline); };
  }, []);

  if (!startRenderer) return null;
  return <GradientWaves
    horizonColor={dark ? '#126a95' : '#27cbff'}
    waveColor={dark ? '#174d70' : '#9fe3ff'}
    crestColor={dark ? '#328b9e' : '#9de4e2'}
    speed={0.4} amplitude={2.5} waveScale={0.6} waveRatio={0.9}
    swell={35} turbulence={20} tilt={1.11} zoom={1.0} height={5.5}
    fogDepth={15} detail="medium" brightness={1.0} opacity={1.0}
    mouseInteraction={true} parallaxStrength={0.5} grain={true} grainIntensity={0.05}
  />;
}
