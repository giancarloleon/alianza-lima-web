'use client';

import { motion, useScroll, useTransform } from 'framer-motion';
import { useId, useRef } from 'react';

// Corte diagonal cinematográfico entre secciones (evoca el cuello de la
// camiseta). Tiene un filo luminoso y una chispa de luz que recorre la
// diagonal mientras haces scroll.
// Se coloca como primer hijo de una sección con `relative`;
// `color` es el color de la sección ANTERIOR.

type Props = {
  color: 'paper' | 'night' | 'night-deep';
  lado?: 'izq' | 'der';
};

const RELLENOS = {
  paper: 'fill-paper',
  night: 'fill-night',
  'night-deep': 'fill-night-deep',
} as const;

export default function SeparadorDiagonal({ color, lado = 'izq' }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/:/g, '');
  const izq = lado === 'izq';

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  // Recorrido de la chispa sobre la hipotenusa del triángulo
  const x = useTransform(scrollYProgress, [0.15, 0.85], izq ? ['100%', '0%'] : ['0%', '100%']);
  const y = useTransform(scrollYProgress, [0.15, 0.85], izq ? ['0%', '100%'] : ['0%', '100%']);
  const brillo = useTransform(scrollYProgress, [0.05, 0.2, 0.8, 0.95], [0, 1, 1, 0]);

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute inset-x-0 -top-px z-10 h-14 md:h-24"
    >
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id={`${uid}-filo`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" style={{ stopColor: 'var(--accent-n)', stopOpacity: 0 }} />
            <stop offset="0.5" style={{ stopColor: 'var(--sec-n)', stopOpacity: 0.9 }} />
            <stop offset="1" style={{ stopColor: 'var(--accent-n)', stopOpacity: 0 }} />
          </linearGradient>
        </defs>
        <polygon
          points={izq ? '0,0 100,0 0,100' : '0,0 100,0 100,100'}
          className={RELLENOS[color]}
        />
        <line
          x1={izq ? 100 : 0}
          y1={0}
          x2={izq ? 0 : 100}
          y2={100}
          stroke={`url(#${uid}-filo)`}
          strokeWidth={2}
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {/* Chispa de luz */}
      <motion.span
        style={{ left: x, top: y, opacity: brillo }}
        className="absolute -ml-1.5 -mt-1.5 block h-3 w-3 rounded-full bg-sec-n"
      >
        <span
          className="absolute -inset-3 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(var(--glow), 0.7), transparent 70%)' }}
        />
      </motion.span>
    </div>
  );
}
