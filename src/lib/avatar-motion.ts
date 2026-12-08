export const GREETING_MS = 3400;
export const REDUCED_GREETING_MS = 500;
export type GreetingPhase = 'idle' | 'preparing' | 'raising' | 'waving' | 'recovering';
export type MovingJoint = 'shoulder' | 'elbow' | 'wrist' | 'head';
export type AvatarRig = {
  width: 720;
  height: 960;
  joints: Record<'shoulder' | 'elbow' | 'wrist' | 'neck', [number, number]>;
};

export function parseRig(value: unknown): AvatarRig {
  const rig = value as AvatarRig | null;
  if (rig?.width !== 720 || rig?.height !== 960) throw new Error('Unexpected avatar canvas');
  for (const name of ['shoulder', 'elbow', 'wrist', 'neck'] as const) {
    const point = rig.joints?.[name];
    if (!Array.isArray(point) || point.length !== 2 || !point.every(Number.isFinite)
      || point[0] < 0 || point[0] > 720 || point[1] < 0 || point[1] > 960) {
      throw new Error('Invalid avatar joint');
    }
  }
  return rig;
}

// Phase is descriptive. Input unlocks only after every native effect finishes.
export const phaseStarts = [245, 1080, 2380] as const;
export function greetingPhaseAt(elapsed: number, reduced = false): Exclude<GreetingPhase, 'idle'> {
  const [raising, waving, recovering] = reduced ? [80, 160, 320] : phaseStarts;
  if (elapsed < raising) return 'preparing';
  if (elapsed < waving) return 'raising';
  if (elapsed < recovering) return 'waving';
  return 'recovering';
}

type PosePoint = readonly [milliseconds: number, degrees: number];
type JointTrack = { duration: number; points: readonly PosePoint[] };

// The upper arm stays low. Flexing the elbow carries the palm up to the cheek.
// Each outward forearm swing leads the wrist, with less travel on the second.
// On the way down the shoulder relaxes first while the bent elbow carries the hand.
export const gestureTimeline: Record<MovingJoint, JointTrack> = {
  shoulder: { duration: 3150, points: [
    [0, 0], [135, 2.6], [245, .4], [435, -12], [700, -35], [958, -48.4], [1080, -50],
    [1240, -50], [1510, -51.7], [1780, -49.5], [2005, -50.9], [2250, -49.8],
    [2380, -49], [2580, -43], [2810, -22], [3040, -3], [3150, 0],
  ] },
  elbow: { duration: 3290, points: [
    [0, 0], [140, 0], [280, -2.8], [435, -15], [640, -49], [855, -83], [1090, -104],
    [1210, -105.8], [1280, -105.8], [1490, -97.5], [1760, -110.8],
    [1990, -101.6], [2220, -108], [2370, -105.5], [2510, -104.5],
    [2680, -96], [2835, -73], [3040, -33], [3190, -7], [3290, 0],
  ] },
  wrist: { duration: GREETING_MS, points: [
    [0, 0], [270, 0], [455, 3.3], [700, 6.2], [965, -2], [1175, -6.6], [1295, -6.6],
    [1565, 12.3], [1835, -11.1], [2065, 7.9], [2290, -6.3], [2435, -1.4],
    [2640, 6.6], [2810, 9.3], [3080, 5.4], [3210, 2.7], [3310, -.7], [3400, 0],
  ] },
  head: { duration: 3360, points: [
    [0, 0], [125, .28], [335, -.48], [840, .75], [1190, 1.3],
    [1550, 1.52], [1870, .84], [2160, 1.12], [2420, .94], [2850, .38],
    [3140, -.12], [3360, 0],
  ] },
};

// At a turnaround or hold the tangent is zero. Within a continuous reach the
// two sides of a pose have the same angular velocity, even with uneven timings.
function tangent(points: readonly PosePoint[], i: number) {
  if (i === 0 || i === points.length - 1) return 0;
  const [t0, a0] = points[i - 1], [t, a] = points[i], [t1, a1] = points[i + 1];
  const incoming = (a - a0) / (t - t0), outgoing = (a1 - a) / (t1 - t);
  if (incoming * outgoing <= 0) return 0;
  return 2 / (1 / incoming + 1 / outgoing);
}

// The registered sleeve atlas uses the same Hermite interpolation that the
// browser receives below in cubic-bezier form. This is sampled at setup only.
export function jointAngleAt(joint: MovingJoint, time: number) {
  const { points } = gestureTimeline[joint];
  const next = points.findIndex(([at]) => at > time);
  if (next === 0) return points[0][1];
  if (next === -1) return points[points.length - 1][1];
  const i = next - 1;
  const [t0, a0] = points[i], [t1, a1] = points[i + 1];
  const span = t1 - t0, u = (time - t0) / span, v = 1 - u;
  return (1 + 2 * u) * v * v * a0 + u * v * v * span * tangent(points, i)
    + u * u * (3 - 2 * u) * a1 - u * u * v * span * tangent(points, i + 1);
}

export function forearmScaleAt(degrees: number) {
  const arc = Math.sin(Math.PI * Math.min(1, Math.abs(degrees) / 98));
  return 1 - .125 * arc * arc;
}

// The sleeve bake projects length as a function of angle. Interpolating scale
// only between the authored poses makes the hand slide inside the cuff on return.
const elbowFrames: Keyframe[] = [];
const elbowTrack = gestureTimeline.elbow;
for (const [i, [time, degrees]] of elbowTrack.points.entries()) {
  const previous = elbowTrack.points[i - 1];
  if (previous && previous[1] !== degrees) {
    for (let sample = previous[0] + 12; sample < time; sample += 12) {
      const angle = jointAngleAt('elbow', sample);
      elbowFrames.push(elbowFrame(sample, angle));
    }
  }
  elbowFrames.push(elbowFrame(time, degrees));
}

function elbowFrame(time: number, angle: number): Keyframe {
  return {
    offset: time / gestureTimeline.elbow.duration,
    transform: `rotate(${angle}deg) scaleY(${forearmScaleAt(angle)})`,
  };
}

export function greetingFrames(joint: MovingJoint): Keyframe[] {
  if (joint === 'elbow') return elbowFrames;
  const { duration, points } = gestureTimeline[joint];
  return points.map(([at, degrees], i) => {
    const next = points[i + 1];
    let easing = 'linear';
    if (next && next[1] !== degrees) {
      const scale = (next[0] - at) / (3 * (next[1] - degrees));
      const a = (tangent(points, i) * scale).toFixed(5);
      const b = (1 - tangent(points, i + 1) * scale).toFixed(5);
      easing = `cubic-bezier(0.333333, ${a}, 0.666667, ${b})`;
    }
    let transform = `rotate(${degrees}deg)`;
    if (joint === 'shoulder') {
      // A small rise of the shoulder girdle under the hood leads the forearm.
      const lift = Math.max(0, -degrees) / 50;
      transform = `translate(${1.6 * lift}px, ${-2.6 * lift}px) ${transform}`;
    }
    return { offset: at / duration, transform, easing };
  });
}

export const greetingTracks = Object.fromEntries(Object.entries(gestureTimeline).map(([joint, track]) =>
  [joint, track.points.map(([at, degrees]) => [at / track.duration, degrees])],
)) as Record<MovingJoint, [number, number][]>;

// Two breaths of different depth, with a quiet interval after each exhale.
// These envelopes run in a separate coordinate space from the gesture.
export const BREATH_MS = 11800;
export const waistY = 666;
const chestBeats = [[0, 0], [560, 0], [2240, 1], [4560, 0], [6420, 0], [7790, .76], [9860, 0], [11800, 0]];
const headBeats = [[0, 0], [740, 0], [2430, 1], [4770, 0], [6650, 0], [7970, .73], [10120, 0], [11800, 0]];
const breathEase = 'cubic-bezier(.38, 0, .46, 1)';
export const chestFrames: Keyframe[] = chestBeats.map(([at, depth]) => ({
  offset: at / BREATH_MS, easing: breathEase, transform: `scaleY(${1 + .017 * depth})`,
}));
export const headBreathFrames: Keyframe[] = headBeats.map(([at, depth]) => ({
  offset: at / BREATH_MS, easing: breathEase,
  transform: `translateY(${-3.25 * depth}px) rotate(${.28 * depth}deg)`,
}));
