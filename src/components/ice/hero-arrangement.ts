export type StageBrick = {
  position: [number, number, number];
  rotation: number;
  scale: number;
  kind?: '2x2' | '2x4';
  pale?: boolean;
  smoothCenter?: boolean;
  interactive?: boolean;
};

export const stageCamera = {
  position: [7, 8, 12] as [number, number, number],
  targetY: 2.75,
  width: 7.1,
  height: 7.75,
};

// The fallback draws back to front. Both renderers share the shoe landing.
export const stageBricks: StageBrick[] = [
  { kind: '2x2', position: [2.05, 1.25, -0.9], rotation: 0.23, scale: 0.7, interactive: true, pale: true },
  { position: [0.05, 0.2, 0.05], rotation: 0.25, scale: 1.6, smoothCenter: true },
  { position: [0.55, -0.25, 0.72], rotation: -0.16, scale: 1.35, pale: true },
  { kind: '2x2', position: [-2.1, 0.04, 1.4], rotation: 0.28, scale: 0.76, interactive: true },
  { kind: '2x2', position: [2.45, -0.05, 1.1], rotation: -0.36, scale: 0.54, interactive: true },
];
