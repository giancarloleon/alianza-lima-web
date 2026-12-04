'use client';

import { motion, useScroll, useSpring } from 'framer-motion';

// Barra de progreso de lectura. Sus colores salen de la paleta de la
// camiseta activa (variables CSS), así que cambia sola con el tema.
export default function BarraProgreso() {
  const { scrollYProgress } = useScroll();
  const escala = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });

  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px]">
      <motion.div
        style={{
          scaleX: escala,
          transformOrigin: '0% 50%',
          boxShadow: '0 0 12px rgba(var(--glow), 0.8)',
        }}
        className="h-full w-full bg-gradient-to-r from-accent-n via-sec-n to-accent-n"
      />
    </div>
  );
}
