import type { RefObject } from 'react';
import { gestureTimeline, jointAngleAt } from '../lib/avatar-motion';

const width = 148;
const height = 178;

// Only deliver a discrete keyframe when the cloth crosses the midpoint
// between two baked angles. All tracking happens once, outside the render
// loop. The underlying wrist still moves on its independent smooth curve.
let bendFrames: Keyframe[] | undefined;
export function sleeveBendFrames(): Keyframe[] {
  if (bendFrames) return bendFrames;
  const duration = gestureTimeline.elbow.duration;
  const frames: Keyframe[] = [];
  let previous = -1;
  for (let time = 0; time <= duration; time += 4) {
    const tile = Math.max(0, Math.min(58, Math.round(-jointAngleAt('elbow', time) / 2)));
    if (tile === previous) continue;
    frames.push({
      offset: time / duration,
      transform: `translate(${-(tile % 8) * width}px, ${-Math.floor(tile / 8) * height}px)`,
      easing: 'steps(1, end)',
    });
    previous = tile;
  }
  frames.push({ offset: 1, transform: 'translate(0px, 0px)' });
  bendFrames = frames;
  return frames;
}

export default function AvatarSleeve({ poseRef, enabled, onReady }: {
  poseRef: RefObject<SVGGElement | null>;
  enabled: boolean;
  onReady: () => void;
}) {
  return <svg x="422" y="484" width={width} height={height} overflow="hidden"
    visibility={enabled ? 'visible' : 'hidden'}>
    <g ref={poseRef}>
      <image href="/images/avatar/rig/sleeve-bend.webp" width={8 * width} height={8 * height}
        onLoad={onReady} />
    </g>
  </svg>;
}
