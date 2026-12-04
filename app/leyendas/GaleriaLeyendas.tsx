'use client';

import { useEffect, useMemo, useState, type PointerEvent } from 'react';
import Link from 'next/link';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import ModalBase from '../ModalBase';
import FotoConRespaldo from '../componentes/FotoConRespaldo';
import { EPOCAS, LEYENDAS, type Epoca, type Leyenda, type Posicion } from '../datos/leyendas';

// Galería de leyendas: agrupada por épocas, con búsqueda (sin tildes),
// filtros por época/posición (la época se refleja en la URL: ?epoca=...)
// y ficha completa en un modal accesible.

const POSICIONES: Posicion[] = ['Arquero', 'Defensa', 'Mediocampista', 'Delantero'];

const normalizar = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

export const slugEpoca = (e: Epoca) =>
  normalizar(e)
    .replace(/\(.*?\)/g, '')
    .trim()
    .split(/\s+/)
    .pop()!; // "Los Potrillos (80)" → "potrillos", "Años 60" → "60"

// Los potrillos reutilizan las fotos de /fokker (una sola copia por persona).
const foto = (l: Leyenda) =>
  l.fokker ? `/fokker/${l.clave.replace(/^potrillo-/, '')}.jpg` : `/leyendas/${l.clave}.jpg`;

/* ---------- Tarjeta con inclinación 3D ---------- */
function Tarjeta({ leyenda, onAbrir }: { leyenda: Leyenda; onAbrir: () => void }) {
  const reducir = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rx = useSpring(useTransform(y, [-0.5, 0.5], [8, -8]), { stiffness: 200, damping: 18 });
  const ry = useSpring(useTransform(x, [-0.5, 0.5], [-8, 8]), { stiffness: 200, damping: 18 });
  const brillo = useTransform(
    [x, y],
    ([vx, vy]: number[]) =>
      `radial-gradient(circle at ${(vx + 0.5) * 100}% ${(vy + 0.5) * 100}%, rgba(255,255,255,0.28), transparent 55%)`
  );

  const mover = (e: PointerEvent<HTMLButtonElement>) => {
    if (reducir || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left) / r.width - 0.5);
    y.set((e.clientY - r.top) / r.height - 0.5);
  };

  return (
    <motion.button
      type="button"
      onClick={onAbrir}
      onPointerMove={mover}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
      aria-label={`Abrir ficha de ${leyenda.nombre}`}
      className="borde-luminoso group relative block w-full overflow-hidden rounded-2xl border border-paper-line bg-night text-left text-white shadow-[0_25px_50px_-25px_rgba(11,19,43,0.6)] [--bl-1:var(--accent-n)] [--bl-2:var(--sec-n)]"
    >
      <div className="relative aspect-[3/4]">
        <FotoConRespaldo
          src={foto(leyenda)}
          alt=""
          nombre={leyenda.nombre}
          sizes="(min-width: 1280px) 20vw, (min-width: 768px) 30vw, 50vw"
          className={`object-cover object-top transition-transform duration-700 group-hover:scale-110 ${
            leyenda.fokker ? 'grayscale' : ''
          }`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#060b1d] via-[#060b1d]/30 to-transparent" />
        <motion.div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: brillo }} />

        {leyenda.titulos && leyenda.titulos.length > 0 && (
          <span className="absolute right-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-bold text-amber-300 backdrop-blur-sm">
            {'★'.repeat(Math.min(leyenda.titulos.length, 5))} {leyenda.titulos.length}
          </span>
        )}
        {leyenda.fokker && (
          <span className="absolute left-3 top-3 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-semibold text-white">
            Potrillo &apos;87
          </span>
        )}
      </div>
      <div className="absolute inset-x-0 bottom-0 p-4">
        {(leyenda.apodo || leyenda.posicion) && (
          <span className="block text-[11px] font-bold uppercase tracking-wider text-[var(--accent-n)]">
            {[leyenda.posicion, leyenda.apodo].filter(Boolean).join(' · ')}
          </span>
        )}
        <span className="mt-0.5 block font-display text-2xl font-extrabold uppercase leading-none">
          {leyenda.nombre}
        </span>
      </div>
    </motion.button>
  );
}

/* ---------- Página ---------- */
export default function GaleriaLeyendas() {
  const [busqueda, setBusqueda] = useState('');
  const [epoca, setEpoca] = useState<Epoca | null>(null);
  const [posicion, setPosicion] = useState<Posicion | null>(null);
  const [abierta, setAbierta] = useState<string | null>(null);

  // Lee ?epoca= al entrar (p. ej. desde la página del Fokker)
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('epoca');
    const e = EPOCAS.find((x) => slugEpoca(x) === q);
    if (e) setEpoca(e);
  }, []);

  // Refleja la época en la URL (sin recargar)
  useEffect(() => {
    const url = new URL(window.location.href);
    if (epoca) url.searchParams.set('epoca', slugEpoca(epoca));
    else url.searchParams.delete('epoca');
    window.history.replaceState(null, '', url);
  }, [epoca]);

  const filtradas = useMemo(() => {
    const q = normalizar(busqueda.trim());
    return LEYENDAS.filter(
      (l) =>
        (!epoca || l.epoca === epoca) &&
        (!posicion || l.posicion === posicion) &&
        (!q || normalizar(`${l.nombre} ${l.apodo ?? ''}`).includes(q))
    );
  }, [busqueda, epoca, posicion]);

  const grupos = EPOCAS.map((e) => ({ epoca: e, items: filtradas.filter((l) => l.epoca === e) })).filter(
    (g) => g.items.length > 0
  );

  const actual = LEYENDAS.find((l) => l.clave === abierta) ?? null;
  const idx = actual ? filtradas.findIndex((l) => l.clave === actual.clave) : -1;
  const mover = (d: number) => {
    if (idx < 0 || filtradas.length === 0) return;
    setAbierta(filtradas[(idx + d + filtradas.length) % filtradas.length].clave);
  };

  const chip = (activo: boolean) =>
    `whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
      activo
        ? 'border-accent-p bg-accent-p text-on-accent'
        : 'border-paper-line bg-paper-card text-paper-ink hover:border-accent-p'
    }`;

  return (
    <>
      {/* ---------- Portada ---------- */}
      <section className="relative overflow-hidden bg-night px-6 pb-16 pt-40 text-night-ink md:pb-24 md:pt-48">
        <div aria-hidden className="textura-ruido pointer-events-none absolute inset-0 opacity-[0.05]" />
        <span
          aria-hidden
          className="texto-contorno pointer-events-none absolute -bottom-6 right-0 select-none font-display text-[22vw] font-extrabold uppercase leading-none [--contorno:var(--night-line)]"
        >
          Ídolos
        </span>
        <div className="relative mx-auto max-w-7xl">
          <p className="mb-4 font-display text-sm font-semibold uppercase tracking-[0.35em] text-accent-n">
            Galería blanquiazul
          </p>
          <h1 className="font-display text-6xl font-extrabold uppercase leading-[0.9] md:text-8xl">
            Las leyendas
            <br />
            <span className="text-accent-n">de Alianza</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-night-muted">
            {LEYENDAS.length} nombres que hicieron grande a la blanquiazul, desde el Rodillo Negro hasta los
            bicampeones de 2021 y 2022.
          </p>
        </div>
      </section>

      {/* ---------- Filtros ---------- */}
      <div className="sticky top-[60px] z-30 border-b border-paper-line bg-paper/85 backdrop-blur-xl md:top-[68px]">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-6 py-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <label className="relative md:w-72">
              <span className="sr-only">Buscar leyenda</span>
              <input
                type="search"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar por nombre o apodo…"
                className="w-full rounded-full border border-paper-line bg-paper-card px-5 py-2.5 text-sm text-paper-ink placeholder:text-paper-muted focus:border-accent-p"
              />
            </label>
            <div role="group" aria-label="Filtrar por posición" className="flex gap-2 overflow-x-auto pb-1">
              {POSICIONES.map((p) => (
                <button
                  key={p}
                  type="button"
                  aria-pressed={posicion === p}
                  onClick={() => setPosicion(posicion === p ? null : p)}
                  className={chip(posicion === p)}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
          <div role="group" aria-label="Filtrar por época" className="flex gap-2 overflow-x-auto pb-1">
            <button type="button" aria-pressed={!epoca} onClick={() => setEpoca(null)} className={chip(!epoca)}>
              Todas las épocas
            </button>
            {EPOCAS.map((e) => (
              <button
                key={e}
                type="button"
                aria-pressed={epoca === e}
                onClick={() => setEpoca(epoca === e ? null : e)}
                className={chip(epoca === e)}
              >
                {e}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ---------- Grupos por época ---------- */}
      <div className="mx-auto max-w-7xl px-6 py-14">
        <p aria-live="polite" className="mb-8 text-sm text-paper-muted">
          {filtradas.length} {filtradas.length === 1 ? 'leyenda' : 'leyendas'}
        </p>

        {grupos.length === 0 && (
          <div className="rounded-3xl border border-dashed border-paper-line p-12 text-center text-paper-muted">
            No encontramos leyendas con esos filtros.{' '}
            <button
              type="button"
              className="font-semibold text-accent-p underline"
              onClick={() => {
                setBusqueda('');
                setEpoca(null);
                setPosicion(null);
              }}
            >
              Limpiar filtros
            </button>
          </div>
        )}

        {grupos.map((g) => (
          <section key={g.epoca} aria-labelledby={`epoca-${slugEpoca(g.epoca)}`} className="mb-16">
            <div className="mb-6 flex items-end justify-between gap-4 border-b border-paper-line pb-3">
              <h2
                id={`epoca-${slugEpoca(g.epoca)}`}
                className="font-display text-3xl font-extrabold uppercase md:text-5xl"
              >
                {g.epoca}
              </h2>
              {g.epoca === 'Los Potrillos (80)' && (
                <Link href="/fokker" className="shrink-0 text-sm font-semibold text-accent-p hover:underline">
                  Ir al homenaje →
                </Link>
              )}
            </div>
            <motion.ul layout className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 xl:grid-cols-5">
              <AnimatePresence mode="popLayout">
                {g.items.map((l, i) => (
                  <motion.li
                    key={l.clave}
                    layout
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    viewport={{ once: true, margin: '-40px' }}
                    transition={{ duration: 0.45, delay: Math.min(i, 6) * 0.05 }}
                  >
                    <Tarjeta leyenda={l} onAbrir={() => setAbierta(l.clave)} />
                  </motion.li>
                ))}
              </AnimatePresence>
            </motion.ul>
          </section>
        ))}
      </div>

      {/* ---------- Ficha ---------- */}
      <ModalBase
        abierto={!!actual}
        onCerrar={() => setAbierta(null)}
        etiqueta={actual ? `Ficha de ${actual.nombre}` : 'Ficha'}
        ancho="max-w-4xl"
      >
        {actual && (
          <div className="grid md:grid-cols-5">
            <div className="relative aspect-[3/4] bg-night md:col-span-2 md:aspect-auto md:min-h-[460px]">
              <FotoConRespaldo
                src={foto(actual)}
                alt={actual.nombre}
                nombre={actual.nombre}
                sizes="(min-width: 768px) 40vw, 100vw"
                className={`object-cover object-top ${actual.fokker ? 'grayscale' : ''}`}
              />
            </div>
            <div className="p-6 md:col-span-3 md:p-10">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent-n">
                {[actual.epoca, actual.posicion].filter(Boolean).join(' · ')}
              </p>
              <h2 className="mt-2 font-display text-4xl font-extrabold uppercase leading-none md:text-5xl">
                {actual.nombre}
              </h2>
              {actual.apodo && <p className="mt-2 text-lg italic text-night-muted">«{actual.apodo}»</p>}

              <div className="mt-6 space-y-4 leading-relaxed text-night-ink/90">
                {(actual.parrafos ?? [actual.resumen]).map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>

              {actual.titulos && actual.titulos.length > 0 && (
                <div className="mt-6">
                  <h3 className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-night-muted">
                    Títulos nacionales con Alianza
                  </h3>
                  <ul className="flex flex-wrap gap-2">
                    {actual.titulos.map((t) => (
                      <li
                        key={t}
                        className="rounded-full bg-accent-n px-3 py-1 font-display text-lg font-bold text-night-deep"
                      >
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {actual.datos && actual.datos.length > 0 && (
                <dl className="mt-6 grid gap-x-6 gap-y-3 sm:grid-cols-2">
                  {actual.datos.map((d) => (
                    <div key={d.k} className="border-l-2 border-accent-n pl-3">
                      <dt className="text-xs uppercase tracking-wider text-night-muted">{d.k}</dt>
                      <dd className="font-semibold">{d.v}</dd>
                    </div>
                  ))}
                </dl>
              )}

              {actual.fokker && (
                <Link
                  href="/fokker"
                  className="mt-6 inline-flex items-center gap-2 font-semibold text-accent-n hover:underline"
                >
                  Homenaje a los Potrillos del 87 →
                </Link>
              )}
              {actual.pendiente && (
                <p className="mt-6 rounded-xl bg-night-card px-4 py-3 text-sm text-night-muted">
                  Ficha en ampliación: estamos verificando más datos de su paso por el club.
                </p>
              )}

              <div className="mt-8 flex gap-3">
                <button
                  type="button"
                  onClick={() => mover(-1)}
                  className="rounded-full border border-night-line px-4 py-2 text-sm font-semibold hover:border-accent-n"
                >
                  ← Anterior
                </button>
                <button
                  type="button"
                  onClick={() => mover(1)}
                  className="rounded-full border border-night-line px-4 py-2 text-sm font-semibold hover:border-accent-n"
                >
                  Siguiente →
                </button>
              </div>
            </div>
          </div>
        )}
      </ModalBase>
    </>
  );
}
