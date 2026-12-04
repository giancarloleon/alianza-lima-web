'use client';

import { MotionConfig, motion, useInView } from 'framer-motion';
import { useMemo, useRef } from 'react';
import RevelarTitulo from './RevelarTitulo';
import { useContador } from './useContador';
import {
  ANIOS_HISTORIA,
  FUNDACION,
  HISTORIA_1934,
  PRIMER_TITULO,
  TITULOS_AMATEUR,
  TITULOS_NACIONALES,
  TITULOS_PROFESIONAL,
  ULTIMO_TITULO,
} from './datos/club';

function IconoCorona({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M2.5 18.5h19v2h-19v-2zm19.2-11.4c-.5-.3-1.1-.2-1.5.2l-3.7 3.7-3.6-5.5c-.4-.6-1.4-.6-1.8 0L7.5 11 3.8 7.3c-.4-.4-1-.5-1.5-.2-.5.3-.8.9-.7 1.5l1.8 8.4h17.2l1.8-8.4c.1-.6-.2-1.2-.7-1.5z" />
    </svg>
  );
}

export default function ContadorTitulos() {
  const ref = useRef<HTMLElement>(null);
  const visible = useInView(ref, { once: true, margin: '-100px' });

  const { titulosClub, totalClub, amateurClub } = useMemo(() => {
    const base: number[] = Array.from(TITULOS_NACIONALES);
    const yaIncluye1934 = base.includes(1934);
    const lista = yaIncluye1934 ? base : [...base, 1934];
    lista.sort((a, b) => a - b);

    return {
      titulosClub: lista,
      totalClub: lista.length,
      amateurClub: yaIncluye1934 ? TITULOS_AMATEUR : TITULOS_AMATEUR + 1,
    };
  }, []);

  const titulos = useContador(0, totalClub, visible, 2.4);
  const anios = useContador(0, ANIOS_HISTORIA, visible, 2.6);
  const fundacion = useContador(1800, FUNDACION.anio, visible, 2.6);

  const datos = [
    {
      valor: anios,
      final: ANIOS_HISTORIA,
      etiqueta: 'Años de Historia',
      nota: `Del ${FUNDACION.anio} a 2026`,
    },
    {
      valor: fundacion,
      final: FUNDACION.anio,
      etiqueta: 'Año de Fundación',
      nota: `15 de febrero · ${FUNDACION.nombreInicial}`,
    },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="palmarés"
        ref={ref}
        className="relative scroll-mt-20 overflow-hidden bg-paper py-24 font-body text-paper-ink md:py-32"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-accent-p/10 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-32 bottom-0 h-80 w-80 rounded-full bg-sec-p/10 blur-3xl"
        />
        <div
          aria-hidden
          className="textura-ruido pointer-events-none absolute inset-0 opacity-[0.035]"
        />

        <div className="relative mx-auto max-w-6xl px-6">
          <div className="mb-14 text-center md:mb-20">
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={visible ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6 }}
              className="mb-4 inline-flex items-center gap-3 font-display text-sm font-semibold uppercase tracking-[0.35em] text-accent-p"
            >
              <span className="h-px w-10 bg-accent-p" />
              {FUNDACION.anio} — 2026
              <span className="h-px w-10 bg-accent-p" />
            </motion.p>
            <RevelarTitulo
              partes={[{ texto: 'Palmarés' }, { texto: 'Histórico', acento: true }]}
              className="font-display text-5xl font-extrabold uppercase leading-none tracking-wide md:text-7xl"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <motion.article
              initial={{ opacity: 0, y: 40 }}
              animate={visible ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.7, delay: 0.1 }}
              whileHover={{ y: -6 }}
              className="borde-luminoso relative overflow-hidden rounded-3xl border border-paper-line bg-paper-card p-8 shadow-[0_30px_80px_-40px_rgba(11,19,43,0.45)] [--bl-1:var(--accent-p)] [--bl-2:var(--sec-p)] md:p-12 lg:col-span-7"
            >
              <div className="flex items-end gap-4 md:gap-6">
                <span className="sr-only">{totalClub} títulos nacionales del club</span>
                <span
                  aria-hidden
                  className="bg-gradient-to-b from-accent-p to-night bg-clip-text font-display text-[9rem] font-extrabold leading-[0.8] text-transparent md:text-[14rem]"
                >
                  {titulos}
                </span>
                <p
                  aria-hidden
                  className="pb-3 font-display text-3xl font-bold uppercase leading-none tracking-wide md:pb-6 md:text-5xl"
                >
                  Títulos
                  <br />
                  <span className="text-sec-p">Nacionales</span>
                </p>
              </div>
              <div
                aria-hidden
                className="mt-10 flex flex-wrap items-center gap-2 pt-2 md:mt-12"
              >
                {titulosClub.map((anio, i) => {
                  const es1934 = anio === 1934;
                  const encendido = i < titulos;

                  return (
                    <div
                      key={`${anio}-${i}`}
                      className="group relative flex items-center justify-center"
                    >
                      <div className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-2.5 -translate-x-1/2 translate-y-1 opacity-0 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100">
                        <div className="flex items-center gap-1 whitespace-nowrap rounded-lg border border-accent-p/25 bg-paper-card px-2.5 py-1 text-accent-p shadow-lg">
                          <IconoCorona
                            className={`h-3.5 w-3.5 ${
                              es1934 ? 'text-amber-500' : 'text-accent-p'
                            }`}
                          />
                          <span className="font-display text-sm font-extrabold tracking-wider text-accent-p">
                            {anio}
                          </span>
                          {es1934 && (
                            <span className="ml-0.5 rounded bg-accent-p/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-accent-p">
                              Tetra
                            </span>
                          )}
                        </div>
                        <div className="mx-auto -mt-1 h-2 w-2 rotate-45 border-b border-r border-accent-p/25 bg-paper-card" />
                      </div>

                      {es1934 && encendido && (
                        <IconoCorona className="pointer-events-none absolute -top-3.5 h-3 w-3 text-amber-500" />
                      )}

                      <span
                        className={`block h-3.5 w-3.5 cursor-pointer rounded-full transition-all duration-300 group-hover:scale-125 sm:h-4 sm:w-4 ${
                          encendido
                            ? es1934
                              ? 'scale-110 bg-sec-p ring-2 ring-accent-p ring-offset-2 ring-offset-paper-card'
                              : i === totalClub - 1
                                ? 'bg-sec-p'
                                : 'bg-accent-p'
                            : 'bg-paper-line'
                        }`}
                      />
                    </div>
                  );
                })}
              </div>
              <p className="sr-only">Años de los títulos: {titulosClub.join(', ')}.</p>

              <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-paper-line pt-6 text-sm">
                <div>
                  <dt className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-paper-muted">
                    Primero
                  </dt>
                  <dd className="font-display text-3xl font-extrabold">{PRIMER_TITULO}</dd>
                </div>
                <div>
                  <dt className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-paper-muted">
                    Más reciente
                  </dt>
                  <dd className="font-display text-3xl font-extrabold">{ULTIMO_TITULO}</dd>
                </div>
                <div>
                  <dt className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-paper-muted">
                    Eras
                  </dt>
                  <dd className="text-paper-muted">
                    {amateurClub} amateur · {TITULOS_PROFESIONAL} profesional
                    <span className="mt-0.5 block font-semibold text-accent-p">
                      Incluye 1934 (Tetracampeón)
                    </span>
                  </dd>
                </div>
              </dl>
            </motion.article>

            <div className="grid gap-6 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
              {datos.map((d, i) => (
                <motion.article
                  key={d.etiqueta}
                  initial={{ opacity: 0, y: 40 }}
                  animate={visible ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.7, delay: 0.25 + i * 0.15 }}
                  whileHover={{ y: -6 }}
                  className="vidrio-papel borde-luminoso flex flex-col justify-center rounded-3xl p-8 shadow-[0_20px_60px_-35px_rgba(11,19,43,0.4)] [--bl-1:var(--accent-p)] [--bl-2:var(--sec-p)]"
                >
                  <span className="sr-only">
                    {d.final} {d.etiqueta}
                  </span>
                  <span
                    aria-hidden
                    className="font-display text-7xl font-extrabold leading-none text-paper-ink md:text-8xl"
                  >
                    {d.valor}
                  </span>
                  <span
                    aria-hidden
                    className="mt-3 inline-flex items-center gap-3 font-display text-lg font-semibold uppercase tracking-[0.2em] text-paper-muted"
                  >
                    <span className="h-[3px] w-8 rounded bg-sec-p" />
                    {d.etiqueta}
                  </span>
                  <span className="mt-2 text-sm text-paper-muted">{d.nota}</span>
                </motion.article>
              ))}
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={visible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.7 }}
            className="mx-auto mt-10 max-w-4xl"
          >
            <div className="relative overflow-hidden rounded-2xl border-2 border-accent-p/30 bg-gradient-to-r from-accent-p/[0.08] via-paper-card to-sec-p/[0.08] px-6 py-5 text-center shadow-[0_18px_45px_-25px_rgba(11,19,43,0.35)] sm:px-8">
              <div className="inline-flex items-center justify-center gap-2 rounded-full bg-accent-p px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-white shadow-sm">
                <IconoCorona className="h-3.5 w-3.5 text-amber-300" />
                <span>1931 · 1932 · 1933 · 1934</span>
              </div>

              <h3 className="mt-2.5 font-display text-xl font-extrabold uppercase tracking-wide text-accent-p sm:text-2xl md:text-3xl">
                El Único Tetracampeón del Fútbol Peruano
              </h3>

              <p className="mt-1.5 text-sm font-medium text-paper-ink sm:text-base">
                El título de <strong className="font-bold text-accent-p">1934</strong> fue, es y siempre será del club.
              </p>

              <details className="group mt-4 text-left">
                <summary className="mx-auto flex w-fit cursor-pointer list-none items-center gap-2 rounded-full border border-accent-p/30 px-4 py-1.5 text-sm font-semibold text-accent-p transition-colors hover:bg-accent-p/10 [&::-webkit-details-marker]:hidden">
                  ¿Cómo se ganó el título de 1934?
                  <span aria-hidden className="transition-transform duration-300 group-open:rotate-180">▾</span>
                </summary>

                <div className="mt-5 space-y-3 text-sm leading-relaxed text-paper-ink sm:text-base">
                  {HISTORIA_1934.parrafos.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>

                <div className="mt-5 overflow-x-auto">
                  <table className="w-full min-w-[420px] border-collapse text-sm">
                    <caption className="mb-2 text-left text-xs font-semibold uppercase tracking-[0.2em] text-paper-muted">
                      Tabla final 1934 · primer equipo + reserva ÷ 4
                    </caption>
                    <thead>
                      <tr className="border-b border-paper-line text-left text-xs uppercase tracking-wider text-paper-muted">
                        <th scope="col" className="py-2 pr-3 font-semibold">Club</th>
                        <th scope="col" className="px-3 py-2 text-right font-semibold">Primer equipo</th>
                        <th scope="col" className="px-3 py-2 text-right font-semibold">Reserva</th>
                        <th scope="col" className="px-3 py-2 text-right font-semibold">¼ reserva</th>
                        <th scope="col" className="py-2 pl-3 text-right font-semibold">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {HISTORIA_1934.tabla.map((f, i) => (
                        <tr
                          key={f.club}
                          className={`border-b border-paper-line ${i === 0 ? 'font-bold text-accent-p' : 'text-paper-muted'}`}
                        >
                          <th scope="row" className="py-2.5 pr-3 text-left">
                            {i === 0 && <IconoCorona className="mr-1.5 inline h-3.5 w-3.5 text-amber-500" />}
                            {f.club}
                          </th>
                          <td className="px-3 py-2.5 text-right tabular-nums">{f.primerEquipo}</td>
                          <td className="px-3 py-2.5 text-right tabular-nums">{f.reserva}</td>
                          <td className="px-3 py-2.5 text-right tabular-nums">{(f.reserva / 4).toLocaleString('es-PE')}</td>
                          <td className="py-2.5 pl-3 text-right font-display text-xl font-extrabold tabular-nums">{f.total}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            </div>
          </motion.div>
        </div>
      </section>
    </MotionConfig>
  );
}
