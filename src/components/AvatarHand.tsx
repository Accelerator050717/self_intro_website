import { useEffect, useState, type RefObject } from 'react';

// Tiles share the original wrist pivot. Each is a single opaque-hand
// silhouette, with finger shape interpolated between locally registered poses.
const tile = 96;
const last = 24;

export function handOpeningFrames(): Keyframe[] {
  // Hold the last tile until recovery. Only the fingertips change shape;
  // the path through space is still governed by the arm and wrist joints.
  const at = (tileIndex: number, ms: number): Keyframe => ({
    offset: ms / 3400,
    transform: `translate(${-(tileIndex % 5) * tile}px, ${-Math.floor(tileIndex / 5) * tile}px)`,
    easing: 'steps(1, end)',
  });
  const frames: Keyframe[] = [at(0, 0)];
  // Equal shape increments with a softer start and finish (inverse of a
  // cosine ease). This keeps the fingers relaxed at the top of the wave.
  for (let n = 0; n <= last; n++) {
    const progress = Math.acos(1 - 2 * n / last) / Math.PI;
    frames.push(at(n, 400 + 660 * progress));
  }
  for (let n = last; n >= 0; n--) {
    const progress = Math.acos(2 * n / last - 1) / Math.PI;
    frames.push(at(n, 2450 + 690 * progress));
  }
  frames.push(at(0, 3400));
  return frames;
}

export default function AvatarHand({ poseRef, moving }: { poseRef: RefObject<SVGGElement | null>; moving: boolean }) {
  const [loaded, setLoaded] = useState(false);
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    if (loaded && !moving) setEnabled(true);
  }, [loaded, moving]);
  return <>
    {!enabled && <image href="/images/avatar/rig/hand.webp" width="720" height="960" />}
    <svg x="462" y="627" width={tile} height="96" overflow="hidden" visibility={enabled ? 'visible' : 'hidden'}>
      <g ref={poseRef}>
        <image href="/images/avatar/rig/hand-opening.webp" width={tile * 5} height={tile * 5}
          onLoad={() => setLoaded(true)} />
      </g>
    </svg>
  </>;
}
