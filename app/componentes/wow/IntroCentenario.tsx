'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ANIO_ACTUAL, ANIOS_HISTORIA, FUNDACION } from '../../datos/club';

// Intro de apertura: los años corren de 1901 a 2026 como un marcador y luego
// el telón blanquiazul se abre en dos. Una vez por sesión; se salta con clic,
// Esc o Enter; no aparece con "reducir movimiento".

const CLAVE = 'alianza-intro-vista';
const DURACION_CONTEO = 1700; // ms

export default function IntroCentenario() {
  const [visible, setVisible] = useState(false);
  const [anio, setAnio] = useState<number>(FUNDACION.anio);
  const [terminado, setTerminado] = useState(false);

  useEffect(() => {
    const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let visto = false;
    try {
      visto = sessionStorage.getItem(CLAVE) === '1';
      sessionStorage.setItem(CLAVE, '1');
    } catch {
      /* se ignora */
    }
    if (reducir || visto) return;
    setVisible(true);
    document.documentElement.style.overflow = 'hidden';

    const inicio = performance.now();
    let raf = 0;
    const paso = (ahora: number) => {
      const t = Math.min(1, (ahora - inicio) / DURACION_CONTEO);
      const suave = 1 - Math.pow(1 - t, 3); // ease-out
      setAnio(Math.round(FUNDACION.anio + (ANIO_ACTUAL - FUNDACION.anio) * suave));
      if (t < 1) raf = requestAnimationFrame(paso);
      else setTerminado(true);
    };
    raf = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Al terminar el conteo, espera un instante y abre el telón
  useEffect(() => {
    if (!terminado) return;
    const t = window.setTimeout(() => setVisible(false), 900);
    return () => window.clearTimeout(t);
  }, [terminado]);

  useEffect(() => {
    if (!visible) {
      document.documentElement.style.overflow = '';
      return;
    }
    const saltar = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') setVisible(false);
    };
    window.addEventListener('keydown', saltar);
    return () => window.removeEventListener('keydown', saltar);
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="intro"
          role="dialog"
          aria-label={`Alianza Lima, ${ANIOS_HISTORIA} años`}
          onClick={() => setVisible(false)}
          className="fixed inset-0 z-[500] cursor-pointer select-none"
          exit={{ pointerEvents: 'none' }}
        >
          {/* Telón: dos mitades que se abren */}
          {(['izq', 'der'] as const).map((lado) => (
            <motion.div
              key={lado}
              initial={{ x: 0 }}
              exit={{ x: lado === 'izq' ? '-100%' : '100%' }}
              transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
              className={`absolute inset-y-0 w-1/2 bg-[#0B132B] ${lado === 'izq' ? 'left-0' : 'right-0'}`}
              style={{
                backgroundImage:
                  'repeating-linear-gradient(90deg, rgba(255,255,255,0.05) 0 60px, transparent 60px 120px)',
              }}
            />
          ))}

          <motion.div
            exit={{ opacity: 0, scale: 1.15 }}
            transition={{ duration: 0.4 }}
            className="absolute inset-0 flex flex-col items-center justify-center text-white"
          >
            <motion.p
              initial={{ opacity: 0, letterSpacing: '0.8em' }}
              animate={{ opacity: 1, letterSpacing: '0.4em' }}
              transition={{ duration: 1 }}
              className="mb-4 font-display text-sm font-semibold uppercase text-white/70 md:text-base"
            >
              Club Alianza Lima
            </motion.p>
            <span className="font-display text-[26vw] font-extrabold leading-none tabular-nums md:text-[16vw]">
              {anio}
            </span>
            <AnimatePresence>
              {terminado && (
                <motion.p
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-2 font-display text-2xl font-bold uppercase tracking-[0.3em] text-[#D4AF37] md:text-4xl"
                >
                  {ANIOS_HISTORIA} años de historia
                </motion.p>
              )}
            </AnimatePresence>
            <p className="absolute bottom-8 text-xs uppercase tracking-widest text-white/50">
              Toca o pulsa Esc para saltar
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
