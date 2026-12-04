'use client';

import { useRef, type ReactNode, type PointerEvent } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';

// Enlace-botón "magnético": cuando el mouse se acerca, el botón se desplaza
// suavemente hacia él. En táctil o con movimiento reducido es un botón normal.

export default function BotonMagnetico({
  href,
  children,
  className = '',
  fuerza = 0.35,
}: {
  href: string;
  children: ReactNode;
  className?: string;
  fuerza?: number;
}) {
  const ref = useRef<HTMLAnchorElement>(null);
  const reducir = useReducedMotion();
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 15, mass: 0.4 });
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 15, mass: 0.4 });

  const mover = (e: PointerEvent<HTMLAnchorElement>) => {
    if (reducir || e.pointerType !== 'mouse' || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * fuerza);
    y.set((e.clientY - (r.top + r.height / 2)) * fuerza);
  };
  const salir = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.a
      ref={ref}
      href={href}
      onPointerMove={mover}
      onPointerLeave={salir}
      style={{ x, y }}
      whileTap={{ scale: 0.95 }}
      data-cursor="grande"
      className={`inline-flex min-h-[48px] items-center gap-2 rounded-full px-7 py-3 font-bold transition-[background-color,border-color,filter] duration-200 ${className}`}
    >
      {children}
    </motion.a>
  );
}
