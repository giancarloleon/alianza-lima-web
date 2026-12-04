'use client';

import { useCallback, useEffect, useMemo, useState, type PointerEvent } from 'react';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import Image from 'next/image';
import SeparadorDiagonal from './SeparadorDiagonal';
import RevelarTitulo from './RevelarTitulo';
import ModalBase from './ModalBase';
import { LEYENDAS_RESPALDO, buscarBiografia } from './datos/club';

type Leyenda = {
  id: number;
  nombre: string;
  posicion: string;
  descripcion: string;
  imagen_url: string;
};

type Estado = 'cargando' | 'listo' | 'error';

// Dominios remotos autorizados en next.config.ts (images.remotePatterns).
// Si la imagen viene de otro dominio se usa <img> normal para no romper next/image.
const HOSTS_OPTIMIZABLES = ['upload.wikimedia.org'];

function sePuedeOptimizar(url: string) {
  if (url.startsWith('/')) return true;
  try {
    return HOSTS_OPTIMIZABLES.includes(new URL(url).hostname);
  } catch {
    return false;
  }
}

/* ---------- Foto con respaldo si la imagen falla ---------- */
function FotoLeyenda({ leyenda, zoom = true }: { leyenda: Leyenda; zoom?: boolean }) {
  const [fallo, setFallo] = useState(false);
  const clases = `object-cover object-top ${
    zoom ? 'transition-transform duration-700 group-hover:scale-110' : ''
  }`;

  if (!leyenda.imagen_url || fallo) {
    return (
      <div className="absolute inset-0 grid place-items-center bg-night font-display text-[8rem] font-extrabold text-accent-n/40">
        {leyenda.nombre.charAt(0)}
      </div>
    );
  }

  if (sePuedeOptimizar(leyenda.imagen_url)) {
    return (
      <Image
        src={leyenda.imagen_url}
        alt={leyenda.nombre}
        fill
        sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
        className={clases}
        onError={() => setFallo(true)}
      />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={leyenda.imagen_url}
      alt={leyenda.nombre}
      loading="lazy"
      onError={() => setFallo(true)}
      className={`absolute inset-0 h-full w-full ${clases}`}
    />
  );
}

/* ---------- Tarjeta con inclinación 3D y brillo magnético (solo mouse) ---------- */
function TarjetaLeyenda({
  leyenda,
  indice,
  onAbrir,
}: {
  leyenda: Leyenda;
  indice: number;
  onAbrir: () => void;
}) {
  const reducir = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const rotarX = useSpring(useTransform(y, [-0.5, 0.5], [7, -7]), { stiffness: 200, damping: 20 });
  const rotarY = useSpring(useTransform(x, [-0.5, 0.5], [-7, 7]), { stiffness: 200, damping: 20 });
  const brillo = useTransform(
    [x, y],
    ([vx, vy]: number[]) =>
      `radial-gradient(circle at ${(vx + 0.5) * 100}% ${(vy + 0.5) * 100}%, rgba(255,255,255,0.30), transparent 55%)`
  );

  const mover = (e: PointerEvent<HTMLElement>) => {
    if (reducir || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left) / r.width - 0.5);
    y.set((e.clientY - r.top) / r.height - 0.5);
  };
  const salir = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.article
      onPointerMove={mover}
      onPointerLeave={salir}
      style={{ rotateX: rotarX, rotateY: rotarY, transformPerspective: 900 }}
      className="borde-luminoso group relative flex h-full flex-col overflow-hidden rounded-3xl border border-paper-line bg-paper-card shadow-[0_25px_60px_-30px_rgba(11,19,43,0.5)] transition-shadow duration-300 [--bl-1:var(--accent-p)] [--bl-2:var(--sec-p)] hover:shadow-[0_40px_80px_-30px_rgba(11,19,43,0.65)]"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-night">
        <FotoLeyenda leyenda={leyenda} />
        <div className="absolute inset-0 bg-gradient-to-t from-night-deep via-night-deep/30 to-transparent" />
        <motion.div
          aria-hidden
          style={{ background: brillo }}
          className="pointer-events-none absolute inset-0 mix-blend-soft-light"
        />

        <span className="absolute left-4 top-4 rounded-full bg-accent-p px-3 py-1 text-xs font-bold uppercase tracking-wider text-on-accent shadow-lg">
          {leyenda.posicion}
        </span>
        <span
          aria-hidden
          className="absolute right-4 top-3 font-display text-5xl font-extrabold text-white/25"
        >
          {String(indice + 1).padStart(2, '0')}
        </span>

        <h3 className="absolute inset-x-5 bottom-5 font-display text-4xl font-extrabold uppercase leading-none tracking-wide text-white md:text-5xl">
          {leyenda.nombre}
        </h3>
      </div>

      <div className="relative flex-1 p-6">
        <span
          aria-hidden
          className="mb-3 block h-[3px] w-10 rounded bg-sec-p transition-all duration-500 group-hover:w-24"
        />
        <p className="line-clamp-4 text-sm leading-relaxed text-paper-muted">{leyenda.descripcion}</p>
        <span
          aria-hidden
          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-accent-p transition-all group-hover:gap-3"
        >
          Ver biografía →
        </span>
      </div>

      {/* Botón que cubre toda la tarjeta: accesible por teclado */}
      <button
        type="button"
        onClick={onAbrir}
        aria-label={`Ver la biografía de ${leyenda.nombre}`}
        className="absolute inset-0 z-10 cursor-pointer rounded-3xl focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-accent-p"
      />
    </motion.article>
  );
}

/* ---------- Sección ---------- */
export default function MuseoLeyendas() {
  const [leyendas, setLeyendas] = useState<Leyenda[]>([]);
  const [estado, setEstado] = useState<Estado>('cargando');
  const [usaRespaldo, setUsaRespaldo] = useState(false);
  const [filtro, setFiltro] = useState('Todas');
  const [abierta, setAbierta] = useState<number | null>(null); // id de la leyenda
  const cerrar = useCallback(() => setAbierta(null), []);

  // Consumimos nuestra propia API; si falla o viene vacía, usamos el respaldo verificado.
  const cargar = useCallback(async (signal?: AbortSignal) => {
    try {
      const res = await fetch('/api/leyendas', { signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: unknown = await res.json();
      if (!Array.isArray(data)) throw new Error('Formato inesperado');
      if (data.length === 0) throw new Error('Sin datos');
      setLeyendas(data as Leyenda[]);
      setUsaRespaldo(false);
      setEstado('listo');
    } catch (error) {
      if ((error as Error).name === 'AbortError') return;
      console.error('Error cargando leyendas', error);
      setLeyendas(LEYENDAS_RESPALDO);
      setUsaRespaldo(true);
      setEstado('listo');
    }
  }, []);

  useEffect(() => {
    const controlador = new AbortController();
    cargar(controlador.signal);
    return () => controlador.abort();
  }, [cargar]);

  const posiciones = useMemo(
    () => ['Todas', ...Array.from(new Set(leyendas.map((l) => l.posicion).filter(Boolean)))],
    [leyendas]
  );
  const visibles = useMemo(
    () => (filtro === 'Todas' ? leyendas : leyendas.filter((l) => l.posicion === filtro)),
    [leyendas, filtro]
  );

  const idxAbierta = visibles.findIndex((l) => l.id === abierta);
  const actual = idxAbierta >= 0 ? visibles[idxAbierta] : null;
  const bio = actual ? buscarBiografia(actual.nombre) : null;

  const mover = (delta: number) => {
    if (visibles.length === 0 || idxAbierta < 0) return;
    setAbierta(visibles[(idxAbierta + delta + visibles.length) % visibles.length].id);
  };

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="leyendas"
        className="relative scroll-mt-20 overflow-hidden bg-paper py-28 font-body text-paper-ink md:py-36"
      >
        <SeparadorDiagonal color="night" lado="der" />

        <div
          aria-hidden
          className="pointer-events-none absolute -right-40 top-40 h-[28rem] w-[28rem] rounded-full bg-accent-p/10 blur-3xl"
        />
        <div
          aria-hidden
          className="textura-ruido pointer-events-none absolute inset-0 opacity-[0.035]"
        />

        <div className="relative mx-auto max-w-7xl px-6">
          {/* Encabezado */}
          <div className="mb-12 text-center md:mb-16">
            <p className="mb-4 inline-flex items-center gap-3 font-display text-sm font-semibold uppercase tracking-[0.35em] text-accent-p">
              <span className="h-px w-10 bg-accent-p" />
              Salón de la fama
              <span className="h-px w-10 bg-accent-p" />
            </p>
            <RevelarTitulo
              partes={[{ texto: 'Museo' }, { texto: 'de' }, { texto: 'Leyendas', acento: true }]}
              className="font-display text-5xl font-extrabold uppercase leading-none tracking-wide md:text-7xl"
            />
            <p className="mx-auto mt-5 max-w-2xl text-paper-muted">
              Los inmortales que vistieron esta camiseta y dejaron su huella en la historia del club.
            </p>
          </div>

          {usaRespaldo && (
            <p
              role="status"
              className="mx-auto mb-8 max-w-xl rounded-full border border-paper-line bg-paper-card px-5 py-2 text-center text-xs text-paper-muted"
            >
              Mostrando el archivo local del museo. Las fotos se cargarán cuando la conexión con la
              base de datos esté disponible.
            </p>
          )}

          {/* Filtros por posición */}
          {estado === 'listo' && posiciones.length > 2 && (
            <div
              role="group"
              aria-label="Filtrar leyendas por posición"
              className="mb-10 flex flex-wrap justify-center gap-2"
            >
              {posiciones.map((pos) => (
                <button
                  key={pos}
                  type="button"
                  aria-pressed={filtro === pos}
                  onClick={() => setFiltro(pos)}
                  className={`rounded-full border px-4 py-2 text-xs font-bold uppercase tracking-wider transition-colors ${
                    filtro === pos
                      ? 'border-accent-p bg-accent-p text-on-accent'
                      : 'border-paper-line bg-paper-card text-paper-muted hover:border-accent-p hover:text-accent-p'
                  }`}
                >
                  {pos}
                </button>
              ))}
            </div>
          )}

          {estado === 'cargando' && (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3" aria-busy="true">
              {[0, 1, 2].map((n) => (
                <div
                  key={n}
                  className="animate-pulse overflow-hidden rounded-3xl border border-paper-line bg-paper-card"
                >
                  <div className="aspect-[4/5] bg-paper-line" />
                  <div className="space-y-3 p-6">
                    <div className="h-3 w-10 rounded bg-paper-line" />
                    <div className="h-3 w-full rounded bg-paper-line" />
                    <div className="h-3 w-2/3 rounded bg-paper-line" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Galería */}
          {estado === 'listo' && (
            <motion.ul layout className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {visibles.map((leyenda, index) => (
                  <motion.li
                    key={leyenda.id}
                    layout
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    viewport={{ once: true, margin: '-60px' }}
                    transition={{ duration: 0.5, delay: Math.min(index, 5) * 0.08 }}
                  >
                    <TarjetaLeyenda
                      leyenda={leyenda}
                      indice={index}
                      onAbrir={() => setAbierta(leyenda.id)}
                    />
                  </motion.li>
                ))}
              </AnimatePresence>
            </motion.ul>
          )}
        </div>

        {/* Biografía completa */}
        <ModalBase
          abierto={actual !== null}
          onCerrar={cerrar}
          etiqueta={actual ? `Biografía de ${actual.nombre}` : 'Biografía'}
          ancho="max-w-4xl"
        >
          {actual && (
            <div className="grid md:grid-cols-[2fr_3fr]">
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-night-deep md:aspect-auto md:min-h-[30rem]">
                <FotoLeyenda leyenda={actual} zoom={false} />
                <div className="absolute inset-0 bg-gradient-to-t from-night via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:to-night" />
              </div>

              <div className="p-6 md:p-10">
                <span className="rounded-full bg-accent-n px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-on-accent">
                  {actual.posicion}
                </span>
                <h3 className="mt-4 font-display text-4xl font-extrabold uppercase leading-none tracking-wide md:text-6xl">
                  {actual.nombre}
                </h3>
                {bio?.apodo && <p className="mt-2 text-sm italic text-sec-n">«{bio.apodo}»</p>}

                {bio && (
                  <dl className="mt-6 grid grid-cols-2 gap-3">
                    {bio.datos.map((d) => (
                      <div key={d.k} className="vidrio-noche rounded-xl px-4 py-3">
                        <dt className="text-[10px] font-semibold uppercase tracking-[0.2em] text-night-muted">
                          {d.k}
                        </dt>
                        <dd className="mt-0.5 text-sm font-semibold text-night-ink">{d.v}</dd>
                      </div>
                    ))}
                  </dl>
                )}

                <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-night-muted">
                  {(bio ? bio.parrafos : [actual.descripcion]).map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>

                {visibles.length > 1 && (
                  <div className="mt-8 flex items-center justify-between border-t border-night-line pt-5">
                    <button
                      type="button"
                      onClick={() => mover(-1)}
                      className="rounded-full border border-night-line px-4 py-2 text-sm font-semibold transition-colors hover:border-accent-n hover:text-accent-n"
                    >
                      ← Anterior
                    </button>
                    <span className="text-xs text-night-muted">
                      {idxAbierta + 1} / {visibles.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => mover(1)}
                      className="rounded-full border border-night-line px-4 py-2 text-sm font-semibold transition-colors hover:border-accent-n hover:text-accent-n"
                    >
                      Siguiente →
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </ModalBase>
      </section>
    </MotionConfig>
  );
}
