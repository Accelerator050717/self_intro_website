import type { RefObject } from 'react';
import { forearmScaleAt, gestureTimeline, jointAngleAt, type AvatarRig } from '../lib/avatar-motion';

const width = 148;
const height = 178;

// A baked tile has a fixed cuff position. Register its shoulder and cuff to
// the continuous pose, including on the exact frame where the tile changes.
function shoulderToWrist({ shoulder, elbow, wrist }: AvatarRig['joints'], degrees: number) {
  const angle = degrees * Math.PI / 180;
  const x = wrist[0] - elbow[0];
  const y = (wrist[1] - elbow[1]) * forearmScaleAt(degrees);
  return {
    x: elbow[0] - shoulder[0] + x * Math.cos(angle) - y * Math.sin(angle),
    y: elbow[1] - shoulder[1] + x * Math.sin(angle) + y * Math.cos(angle),
  };
}

export function sleeveFrames(rig: AvatarRig) {
  const duration = gestureTimeline.elbow.duration;
  const tiles: Keyframe[] = [];
  const fit: Keyframe[] = [];
  const baked = Array.from({ length: 59 }, (_, index) => shoulderToWrist(rig.joints, -2 * index));
  function register(time: number, angle: number, tile: number) {
    const from = baked[tile];
    const to = shoulderToWrist(rig.joints, angle);
    const rotation = Math.atan2(to.y, to.x) - Math.atan2(from.y, from.x);
    const scale = Math.hypot(to.x, to.y) / Math.hypot(from.x, from.y);
    fit.push({ offset: time / duration, transform: `rotate(${rotation}rad) scale(${scale})` });
  }
  let previous = -1;
  for (let time = 0; time < duration; time += 4) {
    const angle = jointAngleAt('elbow', time);
    const tile = Math.min(baked.length - 1, Math.max(0, Math.round(-angle / 2)));
    if (tile !== previous) {
      if (previous >= 0) register(time, angle, previous);
      tiles.push({
        offset: time / duration,
        transform: `translate(${-(tile % 8) * width}px, ${-Math.floor(tile / 8) * height}px)`,
        easing: 'steps(1, end)',
      });
      register(time, angle, tile);
      previous = tile;
    } else if (time % 24 === 0) {
      register(time, angle, tile);
    }
  }
  tiles.push({ offset: 1, transform: 'translate(0px, 0px)' });
  register(duration, 0, 0);
  return { tiles, fit };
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
