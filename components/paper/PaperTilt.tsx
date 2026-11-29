'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';

interface Props {
  className?: string;
  style?: CSSProperties;
  role?: string;
  'aria-label'?: string;
  'aria-hidden'?: boolean;
  children: ReactNode;
}

// Tilts the plate toward the mouse. Inside an element marked data-tilt-root, hovering anywhere on that element tilts it.
export default function PaperTilt({ children, ...rest }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const inner = el?.querySelector<HTMLElement>('.paper-3d');
    if (!el || !inner || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const target = el.closest<HTMLElement>('[data-tilt-root]') ?? el;
    const clamp = (v: number) => Math.max(-0.5, Math.min(0.5, v));

    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      const x = clamp((e.clientX - r.left) / r.width - 0.5);
      const y = clamp((e.clientY - r.top) / r.height - 0.5);
      inner.style.setProperty('--ry', `${(x * 26).toFixed(2)}deg`);
      inner.style.setProperty('--rx', `${(-y * 18).toFixed(2)}deg`);
      inner.style.setProperty('--sx', (x * 2).toFixed(2));
    };
    const leave = () => ['--rx', '--ry', '--sx'].forEach((p) => inner.style.removeProperty(p));

    target.addEventListener('pointermove', move);
    target.addEventListener('pointerleave', leave);
    return () => {
      target.removeEventListener('pointermove', move);
      target.removeEventListener('pointerleave', leave);
    };
  }, []);

  return (
    <div ref={ref} {...rest}>
      {children}
    </div>
  );
}
