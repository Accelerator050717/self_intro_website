import { useId } from 'react';

/** Contact patches in the same registration space as the unmoving shoes. */
export default function SoleShadow() {
  const id = useId();
  return <svg className="sole-shadow" viewBox="0 0 720 960" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id={id}>
        <stop stopColor="currentColor" stopOpacity=".86" />
        <stop offset=".57" stopColor="currentColor" stopOpacity=".53" />
        <stop offset="1" stopColor="currentColor" stopOpacity="0" />
      </radialGradient>
    </defs>
    <g fill={`url(#${id})`}>
      {/* The key light comes from camera left and in front of the platform. */}
      <g opacity=".32" transform="translate(19 -8)">
        <ellipse cx="286" cy="919" rx="77" ry="16" />
        <ellipse cx="454" cy="919" rx="77" ry="16" />
      </g>
      <ellipse cx="284" cy="920" rx="58" ry="7" />
      <ellipse cx="454" cy="920" rx="58" ry="7" />
    </g>
  </svg>;
}
