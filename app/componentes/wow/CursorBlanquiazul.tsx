'use client';

import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

// Cursor con aro que sigue al puntero con inercia y crece sobre elementos
// interactivos. Solo con mouse (pointer: fine) y sin "reduced motion".
// El cursor nativo se mantiene (no se oculta) para no perder usabilidad.

const INTERACTIVOS = 'a, button, [role="button"], [role="tab"], [role="radio"], [data-cursor]';

export default function CursorBlanquiazul() {
  const [activo, setActivo] = useState(false);
  const [sobre, setSobre] = useState(false);
  const [pulsado, setPulsado] = useState(false);
  const [visible, setVisible] = useState(false);

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const aroX = useSpring(x, { stiffness: 350, damping: 30, mass: 0.5 });
  const aroY = useSpring(y, { stiffness: 350, damping: 30, mass: 0.5 });

  useEffect(() => {
    const fino = window.matchMedia('(pointer: fine)');
    const reducir = window.matchMedia('(prefers-reduced-motion: reduce)');
    const evaluar = () => setActivo(fino.matches && !reducir.matches);
    evaluar();
    fino.addEventListener('change', evaluar);
    reducir.addEventListener('change', evaluar);
    return () => {
      fino.removeEventListener('change', evaluar);
      reducir.removeEventListener('change', evaluar);
    };
  }, []);

  useEffect(() => {
    if (!activo) return;
    const mover = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      setVisible(true);
      const objetivo = e.target instanceof Element ? e.target.closest(INTERACTIVOS) : null;
      setSobre(!!objetivo);
    };
    const abajo = () => setPulsado(true);
    const arriba = () => setPulsado(false);
    const fuera = () => setVisible(false);
    window.addEventListener('pointermove', mover, { passive: true });
    window.addEventListener('pointerdown', abajo);
    window.addEventListener('pointerup', arriba);
    document.documentElement.addEventListener('pointerleave', fuera);
    return () => {
      window.removeEventListener('pointermove', mover);
      window.removeEventListener('pointerdown', abajo);
      window.removeEventListener('pointerup', arriba);
      document.documentElement.removeEventListener('pointerleave', fuera);
    };
  }, [activo, x, y]);

  if (!activo) return null;

  const tamano = sobre ? 56 : 30;

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[300] rounded-full mix-blend-difference"
      style={{ x: aroX, y: aroY, translateX: '-50%', translateY: '-50%' }}
      animate={{
        width: tamano,
        height: tamano,
        opacity: visible ? 1 : 0,
        scale: pulsado ? 0.8 : 1,
        backgroundColor: sobre ? 'rgba(255,255,255,1)' : 'rgba(255,255,255,0)',
      }}
      transition={{ type: 'spring', stiffness: 400, damping: 28 }}
    >
      <span className="absolute inset-0 rounded-full border-2 border-white" />
    </motion.div>
  );
}
