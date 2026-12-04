'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ANIOS_HISTORIA } from '../../datos/club';

// Huevo de pascua: escribe "alianza" o "125" en cualquier parte de la página
// (fuera de campos de texto) y cae papel picado blanquiazul y dorado.
// También se puede lanzar desde otros componentes con:
//   window.dispatchEvent(new Event('alianza:celebrar'))

const CLAVES = ['alianza', String(ANIOS_HISTORIA)];
const COLORES = ['#ffffff', '#0B132B', '#1E3FCC', '#D4AF37', '#5E85FF'];

type Papel = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  w: number;
  h: number;
  color: string;
  vida: number;
};

export default function HuevoDePascua() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [grito, setGrito] = useState(false);
  const animando = useRef(false);

  const celebrar = useCallback(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setGrito(true);
      window.setTimeout(() => setGrito(false), 2500);
      return;
    }
    const c = canvas.current;
    if (!c || animando.current) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = innerWidth * dpr;
    c.height = innerHeight * dpr;
    ctx.scale(dpr, dpr);

    const papeles: Papel[] = Array.from({ length: 220 }, (_, i) => {
      const lado = i % 2 === 0 ? 0 : innerWidth;
      return {
        x: lado,
        y: innerHeight * (0.55 + Math.random() * 0.3),
        vx: (lado === 0 ? 1 : -1) * (6 + Math.random() * 10),
        vy: -(12 + Math.random() * 12),
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.4,
        w: 6 + Math.random() * 8,
        h: 10 + Math.random() * 10,
        color: COLORES[i % COLORES.length],
        vida: 1,
      };
    });

    animando.current = true;
    setGrito(true);
    try {
      navigator.vibrate?.([30, 40, 30]);
    } catch {
      /* se ignora */
    }

    const cuadro = () => {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      let vivos = 0;
      for (const p of papeles) {
        p.vy += 0.35; // gravedad
        p.vx *= 0.985; // aire
        p.vy *= 0.985;
        p.x += p.vx + Math.sin(p.y / 40) * 0.8;
        p.y += p.vy;
        p.rot += p.vrot;
        if (p.y > innerHeight + 20) p.vida = 0;
        if (p.vida <= 0) continue;
        vivos++;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, Math.cos(p.rot * 2)); // giro en 3D falso
        ctx.fillStyle = p.color;
        ctx.strokeStyle = 'rgba(11,19,43,0.25)';
        ctx.lineWidth = 0.5;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.strokeRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (vivos > 0) requestAnimationFrame(cuadro);
      else {
        ctx.clearRect(0, 0, innerWidth, innerHeight);
        animando.current = false;
      }
    };
    requestAnimationFrame(cuadro);
    window.setTimeout(() => setGrito(false), 2800);
  }, []);

  useEffect(() => {
    let tecleado = '';
    const alPulsar = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (e.key.length !== 1) return;
      tecleado = (tecleado + e.key.toLowerCase()).slice(-12);
      if (CLAVES.some((k) => tecleado.endsWith(k))) {
        tecleado = '';
        celebrar();
      }
    };
    const alEvento = () => celebrar();
    window.addEventListener('keydown', alPulsar);
    window.addEventListener('alianza:celebrar', alEvento);
    return () => {
      window.removeEventListener('keydown', alPulsar);
      window.removeEventListener('alianza:celebrar', alEvento);
    };
  }, [celebrar]);

  return (
    <>
      <canvas
        ref={canvas}
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[250] h-full w-full"
      />
      <AnimatePresence>
        {grito && (
          <motion.div
            role="status"
            initial={{ opacity: 0, scale: 0.6, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 1.2 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18 }}
            className="pointer-events-none fixed inset-x-0 top-1/3 z-[260] text-center"
          >
            <span className="inline-block -rotate-3 rounded-2xl bg-[#0B132B] px-8 py-4 font-display text-5xl font-extrabold uppercase tracking-wide text-white shadow-[0_20px_60px_rgba(0,0,0,0.5)] ring-4 ring-white md:text-7xl">
              ¡Arriba <span className="text-[#D4AF37]">Alianza</span>!
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
