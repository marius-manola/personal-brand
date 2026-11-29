// SVG filters every paper plate references; render once per page that shows plates.
export default function PaperDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        <filter id="paper-cut" x="-8%" y="-8%" width="116%" height="124%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves={2} seed={9} result="warp" />
          <feDisplacementMap in="SourceGraphic" in2="warp" scale={2.4} xChannelSelector="R" yChannelSelector="G" result="shape" />
          <feGaussianBlur in="shape" stdDeviation={2.6} result="blur" />
          <feOffset in="blur" dx={0} dy={3} result="drop" />
          <feFlood floodColor="#1c1410" floodOpacity={0.42} />
          <feComposite in2="drop" operator="in" result="shadow" />
          <feOffset in="shape" dy={1.3} result="down" />
          <feComposite in="shape" in2="down" operator="out" result="rim" />
          <feFlood floodColor="#fff" floodOpacity={0.32} />
          <feComposite in2="rim" operator="in" result="edge" />
          <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves={3} seed={3} result="noise" />
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -.5 0 0 0 .29" result="dark" />
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 .5 0 0 -.28" result="light" />
          <feMerge result="tex">
            <feMergeNode in="dark" />
            <feMergeNode in="light" />
          </feMerge>
          <feComposite in="tex" in2="shape" operator="in" result="grain" />
          <feMerge>
            <feMergeNode in="shadow" />
            <feMergeNode in="shape" />
            <feMergeNode in="grain" />
            <feMergeNode in="edge" />
          </feMerge>
        </filter>
        <filter id="paper-grain" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves={3} seed={4} result="noise" />
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -.45 0 0 0 .26" result="dark" />
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 .45 0 0 -.25" result="light" />
          <feMerge result="tex">
            <feMergeNode in="dark" />
            <feMergeNode in="light" />
          </feMerge>
          <feComposite in="tex" in2="SourceGraphic" operator="in" result="g" />
          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="g" />
          </feMerge>
        </filter>
      </defs>
    </svg>
  );
}
