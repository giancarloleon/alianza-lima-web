'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

/* Llama de vela (CSS + motion). `retraso` en segundos, para encender en secuencia. */
export default function Llama({
  encendida,
  grande = false,
  retraso = 0,
}: {
  encendida: boolean;
  grande?: boolean;
  retraso?: number;
}) {
  const reducir = useReducedMotion();
  const w = grande ? 'w-5' : 'w-2.5';
  const h = grande ? 'h-9' : 'h-4';
  return (
    <span aria-hidden className={`relative inline-flex flex-col items-center ${grande ? 'h-28' : 'h-10'}`}>
      <AnimatePresence>
        {encendida && (
          <motion.span
            initial={{ opacity: 0, scale: 0.2, y: 6 }}
            animate={
              reducir
                ? { opacity: 1, scale: 1, y: 0 }
                : { opacity: [0.85, 1, 0.9, 1], scale: [1, 1.08, 0.96, 1], y: 0 }
            }
            exit={{ opacity: 0, scale: 0.3 }}
            transition={
              reducir
                ? { duration: 0.3 }
                : { duration: 1.6, repeat: Infinity, ease: 'easeInOut', delay: retraso }
            }
            className={`${w} ${h} origin-bottom rounded-[50%_50%_45%_45%/60%_60%_40%_40%] bg-gradient-to-t from-amber-500 via-amber-200 to-white shadow-[0_0_24px_8px_rgba(251,191,36,0.45)]`}
          />
        )}
      </AnimatePresence>
      {!encendida && <span className={`${h}`} />}
      <span className={`${grande ? 'h-1.5 w-0.5' : 'h-1 w-px'} bg-neutral-500`} />
      <span
        className={`${grande ? 'h-16 w-8' : 'h-4 w-3'} rounded-sm bg-gradient-to-b from-neutral-100 to-neutral-300`}
      />
    </span>
  );
}
