import { useId } from 'react';
import { stageBricks, stageCamera, type StageBrick } from './hero-arrangement';
import './ice.css';

const [cameraX, cameraY, cameraZ] = stageCamera.position;
const cameraYaw = Math.atan2(cameraX, cameraZ);
const cameraPitch = Math.atan2(cameraY - stageCamera.targetY, Math.hypot(cameraX, cameraZ));
const pixelsPerUnit = 600 / stageCamera.height;
const rounded = (n: number) => Math.round(n * 100) / 100;

function FlatBrick({ brick, gradient }: { brick: StageBrick; gradient: string }) {
  const { position: [x, y, z], rotation, scale } = brick;
  const columns = brick.kind === '2x2' ? 2 : 4;
  const angle = cameraYaw - rotation;
  const unit = pixelsPerUnit * scale;
  // Orthographic projection of the same top face the WebGL camera will show.
  const px = 275 + pixelsPerUnit * (x * Math.cos(cameraYaw) - z * Math.sin(cameraYaw));
  const py = 300 + pixelsPerUnit * ((stageCamera.targetY - y) * Math.cos(cameraPitch)
    + (x * Math.sin(cameraYaw) + z * Math.cos(cameraYaw)) * Math.sin(cameraPitch));
  const point = (across: number, forward: number, height: number) => [
    rounded(unit * (across * Math.cos(angle) - forward * Math.sin(angle))),
    rounded(unit * ((across * Math.sin(angle) + forward * Math.cos(angle)) * Math.sin(cameraPitch) - height * Math.cos(cameraPitch))),
  ];
  const poly = (points: number[][]) => points.map(p => p.join(',')).join(' ');
  const w = (columns * .46 - .03) / 2;
  const d = .445;
  const corners = [[-w, -d], [w, -d], [w, d], [-w, d]];
  const [a, b, c, e] = corners.map(([u, v]) => point(u, v, .25));
  const [, bottomB, bottomC, bottomE] = corners.map(([u, v]) => point(u, v, -.25));
  const studs = [];
  for (let i = 0; i < columns; i++) {
    if (brick.smoothCenter && i > 0 && i < columns - 1) continue;
    for (const v of [-.23, .23]) studs.push(point((i - (columns - 1) / 2) * .46, v, .38));
  }
  const rx = rounded(.14 * unit), ry = rounded(rx * Math.sin(cameraPitch));
  const h = rounded(.13 * unit * Math.cos(cameraPitch));
  return <g transform={`translate(${rounded(px)} ${rounded(py)})`} strokeLinejoin="round">
    <polygon points={poly([e, c, bottomC, bottomE])} fill={`url(#${gradient}-front)`} stroke="var(--ice-svg-edge)" />
    <polygon points={poly([b, c, bottomC, bottomB])} fill={`url(#${gradient}-side)`} stroke="var(--ice-svg-edge)" />
    <polygon data-ice-landing={brick.smoothCenter || undefined} points={poly([a, b, c, e])} fill={`url(#${gradient}-top)`} stroke="var(--ice-svg-rim)" strokeWidth="1.4" />
    {studs.sort((p, q) => p[1] - q[1]).map(([cx, cy], i) => <g key={i}>
      <path d={`M ${cx - rx} ${cy} v ${h} a ${rx} ${ry} 0 0 0 ${2 * rx} 0 v ${-h}`} fill={`url(#${gradient}-front)`} stroke="var(--ice-svg-edge)" />
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${gradient}-top)`} stroke="var(--ice-svg-rim)" />
    </g>)}
  </g>;
}

/** The hero platform remains visible before a real frame and if WebGL fails. */
export default function SceneFallback({ className = '' }: { mode?: 'hero'; className?: string }) {
  const gradient = `ice${useId().replace(/:/g, '')}`;
  return <svg className={`ice-fallback ${className}`} viewBox="0 0 550 600" fill="none" aria-hidden="true" focusable="false" data-scene-fallback="hero">
    <defs>
      <linearGradient id={`${gradient}-top`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="var(--ice-svg-top)" /><stop offset=".52" stopColor="var(--ice-svg-cyan)" /><stop offset="1" stopColor="var(--ice-svg-violet)" /></linearGradient>
      <linearGradient id={`${gradient}-front`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="var(--ice-svg-cyan)" stopOpacity=".86" /><stop offset="1" stopColor="var(--ice-svg-blue)" stopOpacity=".72" /></linearGradient>
      <linearGradient id={`${gradient}-side`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="var(--ice-svg-violet)" stopOpacity=".8" /><stop offset="1" stopColor="var(--ice-svg-side)" stopOpacity=".7" /></linearGradient>
      <radialGradient id={`${gradient}-shadow`}><stop stopColor="#4d7898" stopOpacity=".2" /><stop offset="1" stopColor="#4d7898" stopOpacity="0" /></radialGradient>
    </defs>
    <ellipse cx="275" cy="550" rx="215" ry="42" fill={`url(#${gradient}-shadow)`} />
    {stageBricks.map(brick => <FlatBrick key={brick.position.join(',')} brick={brick} gradient={gradient} />)}
  </svg>;
}
