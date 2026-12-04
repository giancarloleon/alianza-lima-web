'use client';

import { MotionConfig, motion, useScroll, useSpring } from 'framer-motion';
import { useCallback, useRef, useState } from 'react';
import SeparadorDiagonal from './SeparadorDiagonal';
import RevelarTitulo from './RevelarTitulo';
import ModalBase from './ModalBase';
import { HITOS, type Hito } from './datos/club';

export default function TimelineHistoria() {
  const lista = useRef<HTMLDivElement>(null);
  const [indice, setIndice] = useState<number | null>(null);
  const cerrar = useCallback(() => setIndice(null), []);
  const hito: Hito | null = indice === null ? null : HITOS[indice];

  const ir = (delta: number) =>
    setIndice((i) => (i === null ? i : (i + delta + HITOS.length) % HITOS.length));

  // La línea central se "llena" a medida que se avanza por la historia.
  const { scrollYProgress } = useScroll({
    target: lista,
    offset: ['start 75%', 'end 55%'],
  });
  const progreso = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="historia"
        className="relative scroll-mt-20 overflow-hidden bg-night py-28 font-body text-night-ink md:py-36"
      >
        <SeparadorDiagonal color="paper" lado="izq" />

        {/* Decoración de fondo */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(50% 35% at 85% 10%, rgba(var(--glow),0.16), transparent 70%), radial-gradient(45% 30% at 10% 90%, rgba(var(--glow),0.10), transparent 70%)',
          }}
        />
        <div
          aria-hidden
          className="textura-ruido pointer-events-none absolute inset-0 opacity-[0.05] mix-blend-screen"
        />

        <div className="relative mx-auto max-w-5xl px-6">
          {/* Encabezado */}
          <div className="mb-16 text-center md:mb-24">
            <p className="mb-4 inline-flex items-center gap-3 font-display text-sm font-semibold uppercase tracking-[0.35em] text-sec-n">
              <span className="h-px w-10 bg-sec-n" />
              Desde 1901
              <span className="h-px w-10 bg-sec-n" />
            </p>
            <RevelarTitulo
              partes={[{ texto: 'Nuestra' }, { texto: 'Historia', acento: true }]}
              acentoClassName="text-accent-n"
              className="font-display text-5xl font-extrabold uppercase leading-none tracking-wide text-night-ink md:text-7xl"
            />
            <p className="mx-auto mt-5 max-w-xl text-sm text-night-muted">
              Toca cualquier hito para leer su historia completa.
            </p>
          </div>

          <div ref={lista} className="relative">
            {/* Línea base + línea de progreso */}
            <div
              aria-hidden
              className="absolute bottom-0 left-5 top-0 w-[3px] -translate-x-1/2 rounded bg-night-line md:left-1/2"
            >
              <motion.div
                style={{ scaleY: progreso, transformOrigin: 'top' }}
                className="absolute inset-0 rounded bg-gradient-to-b from-accent-n to-sec-n"
              />
            </div>

            <ol className="space-y-10 md:space-y-16">
              {HITOS.map((evento, index) => {
                const izquierda = index % 2 === 0;
                const ultimo = index === HITOS.length - 1;
                const memoria = evento.tono === 'memoria';

                return (
                  <li
                    key={evento.id}
                    className="relative pl-14 md:grid md:grid-cols-[1fr_72px_1fr] md:items-center md:pl-0"
                  >
                    {/* Punto en la línea de tiempo */}
                    <div className="absolute left-0 top-7 flex justify-center md:static md:col-start-2 md:row-start-1">
                      <motion.span
                        initial={{ scale: 0 }}
                        whileInView={{ scale: 1 }}
                        viewport={{ once: true, margin: '-80px' }}
                        transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                        className={`relative grid h-10 w-10 place-items-center rounded-full border-4 border-night ${
                          memoria ? 'bg-night-muted' : 'bg-accent-n'
                        }`}
                        style={{
                          boxShadow: memoria
                            ? '0 0 18px rgba(255,255,255,0.25)'
                            : '0 0 22px rgba(var(--glow), 0.55)',
                        }}
                      >
                        <span className="h-2.5 w-2.5 rounded-full bg-night-deep" />
                        {ultimo && (
                          <span className="absolute inset-0 animate-ping rounded-full bg-accent-n/50" />
                        )}
                      </motion.span>
                    </div>

                    {/* Tarjeta */}
                    <div
                      className={`md:row-start-1 ${
                        izquierda ? 'md:col-start-1 md:pr-6' : 'md:col-start-3 md:pl-6'
                      }`}
                    >
                      <motion.article
                        initial={{ opacity: 0, y: 36 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: '-80px' }}
                        transition={{ duration: 0.6, delay: 0.1 }}
                        onClick={() => setIndice(index)}
                        className="vidrio-noche borde-luminoso group relative cursor-pointer overflow-hidden rounded-2xl p-6 shadow-[0_25px_60px_-30px_rgba(0,0,0,0.8)] transition-transform duration-300 hover:-translate-y-1.5 md:p-7"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <p className="font-display text-xs font-semibold uppercase tracking-[0.35em] text-night-muted">
                            Hito {String(index + 1).padStart(2, '0')}
                          </p>
                          <span
                            className={`rounded-full border px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                              memoria
                                ? 'border-night-muted/40 text-night-muted'
                                : 'border-accent-n/50 text-accent-n'
                            }`}
                          >
                            {evento.etiqueta}
                          </span>
                        </div>
                        <span
                          className={`mt-2 block bg-gradient-to-r bg-clip-text font-display text-5xl font-extrabold leading-none text-transparent md:text-6xl ${
                            memoria
                              ? 'from-night-ink to-night-muted'
                              : ultimo
                              ? 'from-sec-n to-accent-n'
                              : 'from-accent-n to-sec-n'
                          }`}
                        >
                          {evento.anio}
                        </span>
                        <h3 className="mt-3 text-xl font-bold text-night-ink">{evento.titulo}</h3>
                        <p className="mt-2 text-sm leading-relaxed text-night-muted">
                          {evento.resumen}
                        </p>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setIndice(index);
                          }}
                          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-accent-n transition-all group-hover:gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-n"
                          aria-label={`Leer la historia completa: ${evento.titulo}`}
                        >
                          Leer historia completa <span aria-hidden>→</span>
                        </button>
                      </motion.article>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        {/* Ficha detallada del hito */}
        <ModalBase
          abierto={hito !== null}
          onCerrar={cerrar}
          etiqueta={hito ? `${hito.anio}: ${hito.titulo}` : 'Hito'}
        >
          {hito && (
            <div className="p-6 pt-8 md:p-10">
              <span className="rounded-full border border-accent-n/50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-accent-n">
                {hito.etiqueta}
              </span>
              <p
                className={`mt-4 bg-gradient-to-r bg-clip-text font-display text-7xl font-extrabold leading-none text-transparent md:text-8xl ${
                  hito.tono === 'memoria' ? 'from-night-ink to-night-muted' : 'from-accent-n to-sec-n'
                }`}
              >
                {hito.anio}
              </p>
              <h3 className="mt-3 font-display text-3xl font-extrabold uppercase tracking-wide md:text-5xl">
                {hito.titulo}
              </h3>

              <div className="mt-6 grid gap-6 md:grid-cols-[1fr_auto]">
                <div className="space-y-4 text-[15px] leading-relaxed text-night-muted">
                  {hito.detalle.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
                {hito.dato && (
                  <div className="vidrio-noche self-start rounded-2xl p-5 text-center md:min-w-[180px]">
                    <p className="font-display text-5xl font-extrabold text-accent-n">
                      {hito.dato.valor}
                    </p>
                    <p className="mt-1 text-xs uppercase tracking-wider text-night-muted">
                      {hito.dato.etiqueta}
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-8 flex items-center justify-between border-t border-night-line pt-5">
                <button
                  type="button"
                  onClick={() => ir(-1)}
                  className="rounded-full border border-night-line px-4 py-2 text-sm font-semibold transition-colors hover:border-accent-n hover:text-accent-n"
                >
                  ← Anterior
                </button>
                <span className="text-xs text-night-muted">
                  {(indice ?? 0) + 1} / {HITOS.length}
                </span>
                <button
                  type="button"
                  onClick={() => ir(1)}
                  className="rounded-full border border-night-line px-4 py-2 text-sm font-semibold transition-colors hover:border-accent-n hover:text-accent-n"
                >
                  Siguiente →
                </button>
              </div>
            </div>
          )}
        </ModalBase>
      </section>
    </MotionConfig>
  );
}
