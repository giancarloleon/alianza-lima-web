'use client';

import { AnimatePresence, MotionConfig, motion, useInView, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { useRef, useState } from 'react';
import SeparadorDiagonal from './SeparadorDiagonal';
import RevelarTitulo from './RevelarTitulo';
import { useContador } from './useContador';
import { ESTADIO, HITOS } from './datos/club';

type Pestana = 'historia' | 'arquitectura' | 'caldera';

const PESTANAS: { id: Pestana; texto: string }[] = [
  { id: 'historia', texto: 'Historia' },
  { id: 'arquitectura', texto: 'Arquitectura' },
  { id: 'caldera', texto: 'La Caldera' },
];

const HITO_MATUTE = HITOS.find((h) => h.id === 'matute');

/* ---------- Reflector: se enciende con el scroll ---------- */
function Reflector({
  progreso,
  izquierda,
  rango,
}: {
  progreso: MotionValue<number>;
  izquierda: boolean;
  rango: [number, number];
}) {
  const opacidad = useTransform(progreso, rango, [0, 1]);
  return (
    <motion.div
      aria-hidden
      style={{ opacity: opacidad }}
      className={`pointer-events-none absolute top-0 h-full w-1/2 ${izquierda ? 'left-0' : 'right-0'}`}
    >
      {/* Lámpara */}
      <span
        className={`absolute top-3 h-3 w-3 rounded-full bg-night-ink shadow-[0_0_24px_8px_rgba(var(--glow),0.8)] ${
          izquierda ? 'left-[18%]' : 'right-[18%]'
        }`}
      />
      {/* Haz */}
      <span
        className={`absolute top-4 h-[110%] w-[38%] origin-top bg-gradient-to-b from-[rgba(var(--glow),0.34)] to-transparent [clip-path:polygon(46%_0,54%_0,100%_100%,0_100%)] ${
          izquierda ? 'left-[8%] -rotate-[14deg]' : 'right-[8%] rotate-[14deg]'
        }`}
      />
    </motion.div>
  );
}

/* ---------- Ficha numérica con conteo ---------- */
function Cifra({
  desde,
  hasta,
  activo,
  etiqueta,
  formato,
}: {
  desde: number;
  hasta: number;
  activo: boolean;
  etiqueta: string;
  formato: (n: number) => string;
}) {
  const v = useContador(desde, hasta, activo, 2.2);
  return (
    <div className="vidrio-noche borde-luminoso rounded-2xl px-5 py-5 text-center">
      <span className="sr-only">
        {formato(hasta)} {etiqueta}
      </span>
      <p aria-hidden className="font-display text-4xl font-extrabold text-accent-n md:text-5xl">
        {formato(v)}
      </p>
      <p aria-hidden className="mt-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-night-muted">
        {etiqueta}
      </p>
    </div>
  );
}

const miles = (n: number) => new Intl.NumberFormat('es-PE').format(n).replace(/ /g, ' ');

export default function EstadioMatute() {
  const ref = useRef<HTMLElement>(null);
  const cifras = useRef<HTMLDivElement>(null);
  const visible = useInView(cifras, { once: true, margin: '-80px' });
  const [pestana, setPestana] = useState<Pestana>('historia');

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'start 15%'] });
  const { scrollYProgress: avance } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const cieloY = useTransform(avance, [0, 1], [0, -80]);
  const campoY = useTransform(avance, [0, 1], [40, -20]);

  const arquitectura: { k: string; v: string }[] = [
    { k: 'Diseño', v: ESTADIO.diseno },
    { k: 'Construcción', v: ESTADIO.construccion },
    { k: 'Campo de juego', v: ESTADIO.campo },
    { k: 'Capacidad', v: `${miles(ESTADIO.capacidad)} espectadores` },
    { k: 'Ubicación', v: ESTADIO.ubicacion },
    { k: 'Dirección', v: ESTADIO.direccion },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="estadio"
        ref={ref}
        className="relative scroll-mt-20 overflow-hidden bg-night-deep pb-28 pt-32 font-body text-night-ink md:pb-36 md:pt-44"
      >
        <SeparadorDiagonal color="paper" lado="izq" />

        {/* Cielo nocturno */}
        <motion.div
          aria-hidden
          style={{ y: cieloY }}
          className="pointer-events-none absolute inset-x-0 -top-20 h-[70%]"
        >
          <div className="h-full w-full bg-gradient-to-b from-night via-night-deep to-night-deep" />
        </motion.div>

        {/* Reflectores */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[75%]">
          <Reflector progreso={scrollYProgress} izquierda rango={[0.1, 0.35]} />
          <Reflector progreso={scrollYProgress} izquierda={false} rango={[0.25, 0.5]} />
        </div>

        {/* Graderías: silueta + público titilante */}
        <svg
          aria-hidden
          viewBox="0 0 1200 220"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 bottom-[22%] h-40 w-full opacity-90 md:h-56"
        >
          <defs>
            <pattern id="publico-matute" width="14" height="10" patternUnits="userSpaceOnUse">
              <circle cx="4" cy="4" r="1.6" className="fill-accent-n anim-titilar" />
              <circle cx="11" cy="8" r="1.2" className="fill-sec-n" opacity="0.5" />
            </pattern>
          </defs>
          <path d="M0 220 L0 90 Q300 20 600 40 Q900 20 1200 90 L1200 220 Z" className="fill-night" />
          <path d="M0 220 L0 120 Q300 60 600 78 Q900 60 1200 120 L1200 220 Z" fill="url(#publico-matute)" />
        </svg>

        {/* Campo en perspectiva */}
        <motion.div
          aria-hidden
          style={{ y: campoY }}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[26%] [perspective:600px]"
        >
          <div className="absolute inset-x-[-10%] bottom-[-30%] h-[160%] origin-bottom [transform:rotateX(62deg)] bg-[repeating-linear-gradient(90deg,rgba(var(--glow),0.10)_0,rgba(var(--glow),0.10)_8%,rgba(var(--glow),0.03)_8%,rgba(var(--glow),0.03)_16%)] shadow-[inset_0_0_0_2px_rgba(255,255,255,0.18)]">
            <span className="absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 bg-white/25" />
            <span className="absolute left-1/2 top-1/2 h-1/3 w-1/4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white/25" />
          </div>
        </motion.div>

        <div
          aria-hidden
          className="textura-ruido pointer-events-none absolute inset-0 opacity-[0.05] mix-blend-screen"
        />

        <div className="relative z-10 mx-auto max-w-6xl px-6">
          {/* Encabezado */}
          <div className="mb-14 text-center md:mb-20">
            <p className="mb-4 inline-flex items-center gap-3 font-display text-sm font-semibold uppercase tracking-[0.35em] text-sec-n">
              <span className="h-px w-10 bg-sec-n" />
              Desde {ESTADIO.anioInauguracion}
              <span className="h-px w-10 bg-sec-n" />
            </p>
            <RevelarTitulo
              partes={[{ texto: 'Estadio' }, { texto: 'Alejandro' }, { texto: 'Villanueva', acento: true }]}
              acentoClassName="text-accent-n"
              className="font-display text-5xl font-extrabold uppercase leading-none tracking-wide md:text-7xl"
            />
            <p className="mx-auto mt-5 max-w-2xl text-night-muted">
              «{ESTADIO.apodos[0]}», «{ESTADIO.apodos[1]}»: la casa blanquiazul de La Victoria.
            </p>
          </div>

          {/* Cifras */}
          <div ref={cifras} className="mb-12 grid grid-cols-2 gap-4 md:grid-cols-4">
            <Cifra desde={1900} hasta={ESTADIO.anioInauguracion} activo={visible} etiqueta="Inauguración" formato={String} />
            <Cifra desde={0} hasta={ESTADIO.capacidad} activo={visible} etiqueta="Capacidad" formato={miles} />
            <div className="vidrio-noche borde-luminoso rounded-2xl px-5 py-5 text-center">
              <p className="font-display text-4xl font-extrabold text-accent-n md:text-5xl">105×70</p>
              <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-night-muted">
                Metros de campo
              </p>
            </div>
            <div className="vidrio-noche borde-luminoso rounded-2xl px-5 py-5 text-center">
              <p className="font-display text-4xl font-extrabold text-accent-n md:text-5xl">1969–74</p>
              <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-night-muted">
                Construcción
              </p>
            </div>
          </div>

          {/* Pestañas */}
          <div className="vidrio-noche mx-auto max-w-3xl rounded-3xl p-5 md:p-8">
            <div role="tablist" aria-label="Información del estadio" className="mb-6 flex flex-wrap justify-center gap-2">
              {PESTANAS.map((t) => (
                <button
                  key={t.id}
                  id={`tab-${t.id}`}
                  role="tab"
                  type="button"
                  aria-selected={pestana === t.id}
                  aria-controls={`panel-${t.id}`}
                  tabIndex={pestana === t.id ? 0 : -1}
                  onClick={() => setPestana(t.id)}
                  onKeyDown={(e) => {
                    const i = PESTANAS.findIndex((p) => p.id === pestana);
                    if (e.key === 'ArrowRight') setPestana(PESTANAS[(i + 1) % PESTANAS.length].id);
                    if (e.key === 'ArrowLeft') setPestana(PESTANAS[(i - 1 + PESTANAS.length) % PESTANAS.length].id);
                  }}
                  className={`rounded-full border px-5 py-2 text-xs font-bold uppercase tracking-wider transition-colors ${
                    pestana === t.id
                      ? 'border-accent-n bg-accent-n text-on-accent'
                      : 'border-night-line text-night-muted hover:border-accent-n hover:text-accent-n'
                  }`}
                >
                  {t.texto}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={pestana}
                id={`panel-${pestana}`}
                role="tabpanel"
                aria-labelledby={`tab-${pestana}`}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                {pestana === 'historia' && (
                  <div className="space-y-4 text-[15px] leading-relaxed text-night-muted">
                    <p className="font-display text-2xl font-bold uppercase tracking-wide text-night-ink">
                      {HITO_MATUTE?.titulo ?? 'Se inaugura el estadio de Matute'}
                    </p>
                    {(HITO_MATUTE?.detalle ?? [`El estadio se inauguró el ${ESTADIO.inauguracion}.`]).map((p) => (
                      <p key={p}>{p}</p>
                    ))}
                  </div>
                )}

                {pestana === 'arquitectura' && (
                  <dl className="grid gap-3 sm:grid-cols-2">
                    {arquitectura.map((d) => (
                      <div key={d.k} className="rounded-xl border border-night-line px-4 py-3">
                        <dt className="text-[10px] font-semibold uppercase tracking-[0.2em] text-night-muted">
                          {d.k}
                        </dt>
                        <dd className="mt-0.5 text-sm font-semibold text-night-ink">{d.v}</dd>
                      </div>
                    ))}
                  </dl>
                )}

                {pestana === 'caldera' && (
                  <div className="space-y-4 text-[15px] leading-relaxed text-night-muted">
                    <p className="font-display text-2xl font-bold uppercase tracking-wide text-night-ink">
                      La Caldera
                    </p>
                    <p>
                      La hinchada apoda al estadio «La Caldera». Se inauguró el {ESTADIO.inauguracion} y
                      desde entonces es la casa del club, con capacidad para {miles(ESTADIO.capacidad)}{' '}
                      espectadores.
                    </p>
                    <p>
                      También se le conoce como «{ESTADIO.apodos[0]}», por la Unidad Vecinal de Matute, en
                      La Victoria, donde se levanta.
                    </p>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
