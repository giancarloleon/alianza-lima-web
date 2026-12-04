'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { css } from './estilos';

// Hero: el barrio de noche. Dos copias del mismo collage de murales: una
// apagada y otra iluminada que solo se ve dentro del círculo de la linterna.
// Con mouse, la linterna sigue al cursor; sin mouse (o quieto un rato) pasea
// sola; con movimiento reducido queda fija en el centro.

// El collage son 2 tiras ya renderizadas de los murales dibujados
// (public/barrio/collage-*.webp). Antes eran 32 SVG vivos: ~8 000 elementos
// que la linterna obligaba a repintar en cada cuadro.
// Para regenerarlas: renderizar estas filas a 600 px de alto, con 16 px entre
// murales (y 16 px al final, para que el bucle empalme), fondo transparente.
export const FILAS = [
  ['cultura-popular', 'nene-10', 'senor-de-los-milagros', 'salida-la-caldera'],
  ['primero-buenos-amigos', 'la-fe-de-un-pueblo', 'poeta-de-la-zurda', 'salida-la-hinchada'],
];
// Cada tira en 3 versiones: AVIF de escritorio (600 px de alto), y para
// celular (360 px) en AVIF y WebP; el WebP de 600 px queda de respaldo.
const TIRAS = [
  { base: '/barrio/collage-1', ancho: 4029, alto: 600, clase: css.fila1 },
  { base: '/barrio/collage-2', ancho: 4262, alto: 600, clase: css.fila2 },
];
const CELULAR = '(max-width: 767px)';

function Tira({ t, principal }: { t: (typeof TIRAS)[number]; principal: boolean }) {
  return (
    <picture className="h-full shrink-0">
      <source media={CELULAR} type="image/avif" srcSet={`${t.base}-movil.avif`} />
      <source media={CELULAR} type="image/webp" srcSet={`${t.base}-movil.webp`} />
      <source type="image/avif" srcSet={`${t.base}.avif`} />
      {/* eslint-disable-next-line @next/next/no-img-element -- <picture> con versiones propias por pantalla y formato */}
      <img
        src={`${t.base}.webp`}
        alt=""
        width={t.ancho}
        height={t.alto}
        // la tira es el LCP de la página: solo la primera copia pide prioridad alta
        fetchPriority={principal ? 'high' : 'low'}
        decoding="async"
        draggable={false}
        className="h-full w-auto max-w-none select-none"
      />
    </picture>
  );
}

function Collage({ clase, luz = false }: { clase: string; luz?: boolean }) {
  return (
    <div aria-hidden className={`absolute inset-[-12%] flex -rotate-[4deg] flex-col justify-center gap-3 ${clase}`}>
      {TIRAS.map((t) => (
        <div key={t.base} className={`flex h-[44vh] min-h-[240px] w-max will-change-transform ${t.clase}`}>
          {/* dos vueltas para que el bucle no tenga corte */}
          <Tira t={t} principal={!luz} />
          <Tira t={t} principal={false} />
        </div>
      ))}
    </div>
  );
}

export default function LinternaHero() {
  const ref = useRef<HTMLElement>(null);
  const reducir = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reducir) return;

    let raf = 0;
    let ultimoMovimiento = -Infinity;
    const objetivo = { x: 0.5, y: 0.8 };
    const actual = { x: 0.5, y: 0.8 };

    const mover = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      objetivo.x = (e.clientX - r.left) / r.width;
      objetivo.y = (e.clientY - r.top) / r.height;
      ultimoMovimiento = performance.now();
    };

    const bucle = (t: number) => {
      // quieto más de 2,5 s: la linterna pasea sola alrededor del título
      if (t - ultimoMovimiento > 2500) {
        objetivo.x = 0.5 + Math.sin(t / 2600) * 0.36;
        objetivo.y = 0.5 + Math.cos(t / 2600) * 0.3;
      }
      actual.x += (objetivo.x - actual.x) * 0.08;
      actual.y += (objetivo.y - actual.y) * 0.08;
      el.style.setProperty('--x', `${(actual.x * 100).toFixed(2)}%`);
      el.style.setProperty('--y', `${(actual.y * 100).toFixed(2)}%`);
      raf = requestAnimationFrame(bucle);
    };

    // la linterna solo trabaja mientras el hero se ve
    const vigia = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) raf = requestAnimationFrame(bucle);
    });
    el.addEventListener('pointermove', mover);
    vigia.observe(el);
    return () => {
      vigia.disconnect();
      el.removeEventListener('pointermove', mover);
      cancelAnimationFrame(raf);
    };
  }, [reducir]);

  const entrar = (d: number) => ({
    initial: { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, delay: d, ease: [0.22, 1, 0.36, 1] as const },
  });

  return (
    <section
      ref={ref}
      aria-labelledby="barrio-titulo"
      className={`${css.linterna} relative isolate flex min-h-[100svh] items-center justify-center overflow-hidden bg-[#05060a] px-6 pt-32 pb-32`}
    >
      <Collage clase={css.capaOscura} />
      <Collage clase={css.capaLuz} luz />
      <div aria-hidden className={`pointer-events-none absolute inset-0 ${css.halo}`} />
      {/* viñeta para leer el título */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_52%_42%_at_50%_48%,rgba(5,6,10,0.9),rgba(5,6,10,0.55)_55%,transparent_80%),linear-gradient(180deg,rgba(5,6,10,0.85),transparent_22%,transparent_70%,#08090e)]"
      />

      <div className="relative z-10 flex flex-col items-center text-center">
        <motion.p
          {...entrar(0.1)}
          className="mb-6 font-[family-name:var(--f-plantilla)] text-xs uppercase tracking-[0.5em] text-white/70 md:text-sm"
        >
          La Victoria · Lima · Desde 1901
        </motion.p>

        <h1 id="barrio-titulo" className="leading-none">
          <motion.span
            {...entrar(0.25)}
            className={`block font-[family-name:var(--f-fileteado)] text-[clamp(4.2rem,14vw,12rem)] ${css.fileteado}`}
          >
            El Barrio
          </motion.span>
          <motion.span
            initial={{ opacity: 0, scale: 1.25, rotate: -14 }}
            animate={{ opacity: 1, scale: 1, rotate: -7 }}
            transition={{ duration: 0.8, delay: 0.7, type: 'spring', bounce: 0.35 }}
            className="relative -mt-[0.32em] block"
          >
            <Corona className="absolute -top-[0.42em] left-[6%] h-[0.5em] w-auto rotate-[-10deg] text-[clamp(3.6rem,10.5vw,9rem)]" />
            <span className={`inline-block font-[family-name:var(--f-firma)] text-[clamp(3.6rem,10.5vw,9rem)] ${css.dorado}`}>
              de Matute
            </span>
          </motion.span>
        </h1>

        <motion.p
          {...entrar(1.05)}
          className="mt-8 max-w-xl font-[family-name:var(--f-brocha)] text-lg text-white/90 md:text-2xl"
        >
          Alegría y sentimiento popular, pintado en cada pared.
        </motion.p>


        <motion.p {...entrar(1.6)} className="mt-6 hidden text-xs uppercase tracking-[0.3em] text-white/45 md:block">
          {reducir ? 'Baja para empezar el recorrido' : 'Mueve el cursor: eres el farol de la calle'}
        </motion.p>
      </div>

      <a
        href="#raices"
        className="absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2 text-[0.65rem] uppercase tracking-[0.35em] text-white/60 transition-colors hover:text-white"
      >
        Empezar el recorrido
        <motion.span
          aria-hidden
          animate={reducir ? undefined : { y: [0, 8, 0] }}
          transition={{ duration: 1.6, repeat: Infinity }}
          className="text-lg"
        >
          ↓
        </motion.span>
      </a>
    </section>
  );
}

/** Corona dorada como la de «La fe de un pueblo». */
export function Corona({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 52" className={className} aria-hidden>
      <defs>
        <linearGradient id="oro-corona" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff3c4" />
          <stop offset="0.45" stopColor="#f5c542" />
          <stop offset="1" stopColor="#a66f00" />
        </linearGradient>
      </defs>
      <path
        d="M4 14 L18 26 L32 4 L46 26 L60 14 L54 38 H10 Z"
        fill="url(#oro-corona)"
        stroke="#4a2f00"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <rect x="9" y="37" width="46" height="6" rx="1.5" fill="url(#oro-corona)" stroke="#4a2f00" strokeWidth="2" />
      <circle cx="32" cy="4" r="3.2" fill="#fff3c4" stroke="#4a2f00" strokeWidth="1.5" />
      <circle cx="4" cy="14" r="3" fill="#fff3c4" stroke="#4a2f00" strokeWidth="1.5" />
      <circle cx="60" cy="14" r="3" fill="#fff3c4" stroke="#4a2f00" strokeWidth="1.5" />
      {/* goteo */}
      <path d="M22 43 v6 a2 2 0 0 0 4 0 v-6 M40 43 v3 a2 2 0 0 0 4 0 v-3" fill="#c9920e" />
    </svg>
  );
}
