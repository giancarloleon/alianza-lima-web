'use client';

import { MotionConfig, motion, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion';
import { useRef } from 'react';
import Image from 'next/image';
import SeparadorDiagonal from './SeparadorDiagonal';

type Detalle = {
  titulo: string;
  texto: string;
  lado: 'izq' | 'der';
  posicion: string; // posición en escritorio
  rango: [number, number]; // tramo del scroll en que aparece (0 a 1)
};

const detalles: Detalle[] = [
  {
    titulo: 'Sport Alianza',
    texto: 'El nombre original del club en 1901, tomado de la caballeriza de Leguía.',
    lado: 'izq',
    posicion: 'top-[42%] left-[4%] xl:left-[12%]',
    rango: [0.14, 0.32],
  },
  {
    titulo: 'Las 3 Coronas',
    texto: 'Tomadas del escudo de Lima, la Ciudad de los Reyes.',
    lado: 'der',
    posicion: 'top-[24%] right-[4%] xl:right-[12%]',
    rango: [0.34, 0.52],
  },
  {
    titulo: 'La Estrella',
    texto: 'También heredada del escudo de Lima: el faro que guía al club.',
    lado: 'der',
    posicion: 'top-[62%] right-[4%] xl:right-[12%]',
    rango: [0.54, 0.72],
  },
];

/* ---------- Campo de estrellas determinista (sin Math.random: evita hidratación rota) ---------- */
type Estrella = { x: number; y: number; r: number; o: number };

function generarEstrellas(cantidad: number, semilla: number): Estrella[] {
  let s = semilla;
  const sig = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
  const redondear = (n: number) => Math.round(n * 100) / 100;
  return Array.from({ length: cantidad }, () => ({
    x: redondear(sig() * 100),
    y: redondear(sig() * 100),
    r: redondear(0.6 + sig() * 1.6),
    o: redondear(0.25 + sig() * 0.6),
  }));
}

const CAPAS_ESTRELLAS = [
  { estrellas: generarEstrellas(46, 11), recorrido: 60 },
  { estrellas: generarEstrellas(30, 37), recorrido: 140 },
  { estrellas: generarEstrellas(18, 73), recorrido: 260 },
];

function CapaEstrellas({
  estrellas,
  recorrido,
  progreso,
}: {
  estrellas: Estrella[];
  recorrido: number;
  progreso: MotionValue<number>;
}) {
  const y = useTransform(progreso, [0, 1], [0, -recorrido]);
  return (
    <motion.div aria-hidden style={{ y }} className="pointer-events-none absolute inset-x-0 -top-[10%] h-[120%]">
      {estrellas.map((e, i) => (
        <span
          key={i}
          className="absolute rounded-full bg-night-ink"
          style={{
            left: `${e.x}%`,
            top: `${e.y}%`,
            width: `${e.r}px`,
            height: `${e.r}px`,
            opacity: e.o,
          }}
        />
      ))}
    </motion.div>
  );
}

/* ---------- Detalle con flecha (escritorio ≥ lg) ---------- */
function DetalleEscritorio({ d, progreso }: { d: Detalle; progreso: MotionValue<number> }) {
  const [ini, fin] = d.rango;
  const izq = d.lado === 'izq';

  const opacidad = useTransform(progreso, [ini, fin], [0, 1]);
  const desplazamiento = useTransform(progreso, [ini, fin], [izq ? -30 : 30, 0]);
  const largoLinea = useTransform(progreso, [ini + 0.04, fin + 0.08], ['0px', '80px']);

  return (
    <motion.div
      style={{ opacity: opacidad, x: desplazamiento }}
      className={`absolute flex items-center ${d.posicion} ${izq ? '' : 'flex-row-reverse'}`}
    >
      <div
        className={`vidrio-noche max-w-[250px] rounded-xl px-4 py-3 ${
          izq ? 'mr-3 text-right' : 'ml-3 text-left'
        }`}
      >
        <h4 className="font-display text-2xl font-bold uppercase tracking-wide text-night-ink">
          {d.titulo}
        </h4>
        <p className="text-sm text-night-muted">{d.texto}</p>
      </div>

      <div className={`flex items-center ${izq ? '' : 'flex-row-reverse'}`}>
        <motion.span style={{ width: largoLinea }} className="block h-[2px] bg-accent-n" />
        <span
          className={`block h-0 w-0 border-y-[6px] border-y-transparent ${
            izq ? 'border-l-[10px] border-l-accent-n' : 'border-r-[10px] border-r-accent-n'
          }`}
        />
      </div>
    </motion.div>
  );
}

/* ---------- Detalle apilado (móvil y tablet < lg) ---------- */
function DetalleMovil({ d, progreso }: { d: Detalle; progreso: MotionValue<number> }) {
  const [ini, fin] = d.rango;
  const opacidad = useTransform(progreso, [ini, fin], [0, 1]);
  const subida = useTransform(progreso, [ini, fin], [24, 0]);

  return (
    <motion.div
      style={{ opacity: opacidad, y: subida }}
      className="vidrio-noche rounded-xl border-l-4 border-l-accent-n px-4 py-2.5 text-left"
    >
      <h4 className="font-display text-xl font-bold uppercase tracking-wide text-night-ink">
        {d.titulo}
      </h4>
      <p className="text-xs leading-snug text-night-muted">{d.texto}</p>
    </motion.div>
  );
}

export default function EscudoParallax() {
  const ref = useRef<HTMLElement>(null);

  // Sección alta + contenedor sticky: el escudo queda fijo mientras se recorre el scroll.
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });

  // Telón oscuro que se disuelve al entrar
  const telon = useTransform(p, [0, 0.12], [1, 0]);

  // Escudo: de borroso/girado a nítido, luego leve zoom
  const escala = useTransform(p, [0, 0.3, 1], [0.7, 1, 1.1]);
  const giro = useTransform(p, [0, 0.3], [-55, 0]);
  const desenfoque = useTransform(p, [0, 0.28], [18, 0]);
  const filtro = useTransform(desenfoque, (b) => `blur(${b}px) drop-shadow(0 0 50px rgba(var(--glow), 0.35))`);
  const opacidadEscudo = useTransform(p, [0, 0.15], [0, 1]);

  const giroExterior = useTransform(p, [0, 1], [0, 140]);
  const giroInterior = useTransform(p, [0, 1], [0, -100]);
  const resplandor = useTransform(p, [0, 0.5, 1], [0.3, 1, 0.6]);

  // Título revelado con máscara (clip-path) guiada por el scroll
  const recorte = useTransform(p, [0.02, 0.2], ['inset(0 100% 0 0)', 'inset(0 0% 0 0)']);
  const subidaTitulo = useTransform(p, [0.02, 0.2], [20, 0]);

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="elescudo"
        ref={ref}
        className="relative h-[240vh] bg-night-deep font-body text-night-ink"
      >
        <SeparadorDiagonal color="night-deep" lado="izq" />

        <div className="sticky top-0 flex h-screen items-center justify-center overflow-hidden">
          {/* Fondo base + estrellas en 3 capas */}
          <div aria-hidden className="absolute inset-0 bg-night" />
          {CAPAS_ESTRELLAS.map((c, i) => (
            <CapaEstrellas key={i} estrellas={c.estrellas} recorrido={c.recorrido} progreso={p} />
          ))}

          <motion.div
            aria-hidden
            style={{
              opacity: resplandor,
              background:
                'radial-gradient(55% 50% at 50% 50%, rgba(var(--glow),0.24), transparent 70%)',
            }}
            className="pointer-events-none absolute inset-0"
          />
          <div
            aria-hidden
            className="textura-ruido pointer-events-none absolute inset-0 opacity-[0.05] mix-blend-screen"
          />

          {/* Anillos */}
          <motion.div
            aria-hidden
            style={{ rotate: giroExterior }}
            className="absolute h-[21rem] w-[21rem] rounded-full border border-dashed border-night-line md:h-[34rem] md:w-[34rem]"
          />
          <motion.div
            aria-hidden
            style={{ rotate: giroInterior }}
            className="absolute h-[16rem] w-[16rem] rounded-full border border-sec-n/30 md:h-[26rem] md:w-[26rem]"
          />

          {/* Título */}
          <div className="absolute inset-x-0 top-20 z-20 px-6 text-center md:top-24">
            <p className="mb-2 inline-flex items-center gap-3 font-display text-sm font-semibold uppercase tracking-[0.35em] text-sec-n">
              <span className="h-px w-8 bg-sec-n" />
              Símbolos
              <span className="h-px w-8 bg-sec-n" />
            </p>
            <motion.h2
              style={{ clipPath: recorte, y: subidaTitulo }}
              className="font-display text-4xl font-extrabold uppercase leading-none tracking-wide md:text-6xl"
            >
              El <span className="text-accent-n">Escudo</span>
            </motion.h2>
          </div>

          {/* Escudo */}
          <motion.div
            style={{ scale: escala, rotateY: giro, opacity: opacidadEscudo, transformPerspective: 1000 }}
            className="relative z-10 -mt-20 h-52 w-52 md:h-[22rem] md:w-[22rem] lg:mt-0 xl:h-[28rem] xl:w-[28rem]"
          >
            <motion.div style={{ filter: filtro }} className="relative h-full w-full">
              <Image
                src="/escudo.webp"
                alt="Escudo del Club Alianza Lima"
                fill
                sizes="(min-width: 1280px) 448px, (min-width: 768px) 352px, 208px"
                className="object-contain"
              />
            </motion.div>
          </motion.div>

          {/* Detalles: escritorio */}
          <div className="pointer-events-none absolute inset-0 z-20 hidden lg:block">
            {detalles.map((d) => (
              <DetalleEscritorio key={d.titulo} d={d} progreso={p} />
            ))}
          </div>

          {/* Detalles: móvil / tablet */}
          <div className="absolute inset-x-4 bottom-8 z-20 mx-auto grid max-w-md gap-2.5 lg:hidden">
            {detalles.map((d) => (
              <DetalleMovil key={d.titulo} d={d} progreso={p} />
            ))}
          </div>

          {/* Telón de entrada */}
          <motion.div
            aria-hidden
            style={{ opacity: telon }}
            className="pointer-events-none absolute inset-0 z-30 bg-night-deep"
          />
        </div>
      </section>
    </MotionConfig>
  );
}
