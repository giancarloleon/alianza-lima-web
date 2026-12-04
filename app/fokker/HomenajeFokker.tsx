'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ANIO_ACTUAL, FOKKER, HITOS, POTRILLOS } from '../datos/club';
import FotoConRespaldo from '../componentes/FotoConRespaldo';

// Página de homenaje a los Potrillos del 87.
// Tono sobrio: blanco y negro, sin sonido de tribuna ni celebraciones.
// Interacción central: encender una vela, que ilumina los nombres uno a uno.

const HITO = HITOS.find((h) => h.id === 'fokker')!;
const ANIOS = ANIO_ACTUAL - FOKKER.anio;
const CLAVE_VELA = 'alianza-vela-encendida';

/* ---------- Llama de vela (CSS + motion) ---------- */
function Llama({ encendida, grande = false }: { encendida: boolean; grande?: boolean }) {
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
            transition={reducir ? { duration: 0.3 } : { duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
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

/* ---------- Minuto de silencio ---------- */
function MinutoSilencio({ abierto, onCerrar }: { abierto: boolean; onCerrar: () => void }) {
  const [resta, setResta] = useState(60);

  useEffect(() => {
    if (!abierto) return;
    setResta(60);
    const inicio = Date.now();
    const id = window.setInterval(() => {
      const r = Math.max(0, 60 - Math.floor((Date.now() - inicio) / 1000));
      setResta(r);
      if (r === 0) window.clearInterval(id);
    }, 250);
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && onCerrar();
    window.addEventListener('keydown', tecla);
    document.documentElement.style.overflow = 'hidden';
    return () => {
      window.clearInterval(id);
      window.removeEventListener('keydown', tecla);
      document.documentElement.style.overflow = '';
    };
  }, [abierto, onCerrar]);

  const R = 120;
  const C = 2 * Math.PI * R;

  return (
    <AnimatePresence>
      {abierto && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Minuto de silencio"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2 }}
          className="fixed inset-0 z-[700] flex flex-col items-center justify-center bg-black px-6 text-center text-white"
        >
          <div className="relative grid place-items-center">
            <svg width="280" height="280" viewBox="0 0 280 280" aria-hidden className="-rotate-90">
              <circle cx="140" cy="140" r={R} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="2" />
              <circle
                cx="140"
                cy="140"
                r={R}
                fill="none"
                stroke="white"
                strokeWidth="2"
                strokeDasharray={C}
                strokeDashoffset={C * (resta / 60)}
                style={{ transition: 'stroke-dashoffset 0.25s linear' }}
              />
            </svg>
            <span className="absolute font-display text-7xl font-extrabold tabular-nums">{resta}</span>
          </div>
          <p className="mt-10 max-w-md font-display text-2xl uppercase tracking-[0.25em] text-white/80">
            {resta > 0 ? 'Minuto de silencio' : 'Siempre en nuestra memoria'}
          </p>
          <p aria-live="polite" className="sr-only">
            {resta === 0 ? 'Terminó el minuto de silencio' : ''}
          </p>
          <button
            type="button"
            onClick={onCerrar}
            autoFocus
            className="mt-10 rounded-full border border-white/30 px-6 py-2.5 text-sm text-white/70 transition-colors hover:border-white hover:text-white"
          >
            {resta > 0 ? 'Salir (Esc)' : 'Volver'}
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ---------- Página ---------- */
export default function HomenajeFokker() {
  const [encendida, setEncendida] = useState(false);
  const [iluminados, setIluminados] = useState(0);
  const [total, setTotal] = useState<number | null>(null);
  const [silencio, setSilencio] = useState(false);
  const [diasAniversario, setDiasAniversario] = useState<number | null>(null);
  const reducir = useReducedMotion();

  // Estado inicial: vela ya encendida antes (local) + contador compartido
  useEffect(() => {
    try {
      if (localStorage.getItem(CLAVE_VELA)) {
        setEncendida(true);
        setIluminados(POTRILLOS.length);
      }
    } catch {
      /* se ignora */
    }
    fetch('/api/velas')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && typeof d.total === 'number' && setTotal(d.total))
      .catch(() => {});

    // Días hasta el próximo 8 de diciembre
    const hoy = new Date();
    const hoyCero = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
    let prox = new Date(hoy.getFullYear(), 11, 8);
    if (prox < hoyCero) prox = new Date(hoy.getFullYear() + 1, 11, 8);
    setDiasAniversario(Math.round((prox.getTime() - hoyCero.getTime()) / 86400000));
  }, []);

  const encender = useCallback(async () => {
    if (encendida) return;
    setEncendida(true);
    try {
      localStorage.setItem(CLAVE_VELA, new Date().toISOString());
    } catch {
      /* se ignora */
    }
    // Ilumina los nombres uno a uno
    if (reducir) setIluminados(POTRILLOS.length);
    else
      POTRILLOS.forEach((_, i) => window.setTimeout(() => setIluminados(i + 1), 250 + i * 180));

    try {
      const r = await fetch('/api/velas', { method: 'POST' });
      if (r.ok) {
        const d = await r.json();
        if (typeof d.total === 'number') setTotal(d.total);
      }
    } catch {
      /* contador no disponible */
    }
  }, [encendida, reducir]);

  const cerrarSilencio = useCallback(() => setSilencio(false), []);

  return (
    <div className="bg-black text-neutral-100 [--accent-n:#ffffff]">
      {/* ---------------- PORTADA ---------------- */}
      <section
        aria-labelledby="fokker-titulo"
        className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 pb-20 pt-40 text-center"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.08),transparent_60%)]"
        />
        {/* Crespón negro */}
        <motion.svg
          aria-hidden
          viewBox="0 0 120 140"
          className="mb-8 h-24 w-20 text-white/80"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.4 }}
        >
          <path
            d="M60 50 C 35 15, 5 25, 20 55 C 30 75, 50 62, 60 50 Z M60 50 C 85 15, 115 25, 100 55 C 90 75, 70 62, 60 50 Z M60 50 L 35 135 L 50 128 L 60 60 L 70 128 L 85 135 Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        </motion.svg>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, delay: 0.3 }}
          className="font-display text-lg uppercase tracking-[0.5em] text-neutral-400"
        >
          {FOKKER.fecha}
        </motion.p>
        <motion.h1
          id="fokker-titulo"
          initial={{ opacity: 0, letterSpacing: '0.3em', filter: 'blur(8px)' }}
          animate={{ opacity: 1, letterSpacing: '0.02em', filter: 'blur(0px)' }}
          transition={{ duration: 2, delay: 0.5 }}
          className="mt-4 font-display text-6xl font-extrabold uppercase leading-none md:text-9xl"
        >
          Los Potrillos
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, delay: 1.4 }}
          className="mt-6 max-w-xl text-lg leading-relaxed text-neutral-300"
        >
          A {ANIOS} años de la tragedia, Alianza Lima y su hinchada recuerdan a quienes partieron
          cuando el equipo era líder del campeonato.
        </motion.p>

        {diasAniversario !== null && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2 }}
            className="mt-8 rounded-full border border-white/15 px-5 py-2 text-sm text-neutral-400"
          >
            {diasAniversario === 0
              ? `Hoy se cumplen ${ANIOS} años`
              : `Faltan ${diasAniversario} ${diasAniversario === 1 ? 'día' : 'días'} para el aniversario`}
          </motion.p>
        )}

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.2 }}
          className="mt-10 flex flex-wrap justify-center gap-3"
        >
          <a
            href="#los-16"
            className="rounded-full bg-white px-6 py-3 font-bold text-black transition-colors hover:bg-neutral-200"
          >
            Recordar sus nombres
          </a>
          <button
            type="button"
            onClick={() => setSilencio(true)}
            className="rounded-full border border-white/30 px-6 py-3 font-bold text-white transition-colors hover:border-white"
          >
            Guardar un minuto de silencio
          </button>
        </motion.div>
      </section>

      {/* ---------------- RELATO ---------------- */}
      <section aria-labelledby="relato-titulo" className="mx-auto max-w-3xl px-6 py-20 md:py-28">
        <h2 id="relato-titulo" className="mb-10 font-display text-4xl font-extrabold uppercase md:text-5xl">
          Aquella noche
        </h2>
        <div className="space-y-6 text-lg leading-relaxed text-neutral-300">
          {HITO.detalle.map((p, i) => (
            <motion.p
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.8 }}
            >
              {p}
            </motion.p>
          ))}
        </div>

        <dl className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 md:grid-cols-4">
          {[
            { k: 'Futbolistas', v: String(FOKKER.jugadoresFallecidos) },
            { k: 'Víctimas en total', v: String(FOKKER.fallecidosTotal) },
            { k: 'Procedencia', v: FOKKER.origen },
            { k: 'Único sobreviviente', v: 'El piloto' },
          ].map((d) => (
            <div key={d.k} className="bg-black p-5">
              <dt className="text-xs uppercase tracking-widest text-neutral-500">{d.k}</dt>
              <dd className="mt-1 font-display text-3xl font-extrabold">{d.v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-sm text-neutral-500">
          El {FOKKER.avion} cayó al {FOKKER.lugar}. Sobrevivió {FOKKER.sobreviviente}.
        </p>
      </section>

      {/* ---------------- LOS 16 ---------------- */}
      <section
        id="los-16"
        aria-labelledby="los16-titulo"
        className="relative border-t border-white/10 px-6 py-20 md:py-28"
      >
        <div className="mx-auto max-w-6xl">
          <div className="mb-14 text-center">
            <h2 id="los16-titulo" className="font-display text-4xl font-extrabold uppercase md:text-6xl">
              Los {POTRILLOS.length} de siempre
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-neutral-400">
              Enciende una vela y sus nombres se iluminarán, uno a uno.
            </p>
          </div>

          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {POTRILLOS.map((p, i) => {
              const luz = i < iluminados;
              return (
                <li key={p.clave}>
                  <figure
                    className={`group relative overflow-hidden rounded-2xl border transition-all duration-1000 ${
                      luz
                        ? 'border-amber-200/30 shadow-[0_0_40px_-10px_rgba(251,191,36,0.45)]'
                        : 'border-white/10'
                    }`}
                  >
                    <div className="relative aspect-[3/4] bg-neutral-900">
                      <FotoConRespaldo
                        src={`/fokker/${p.clave}.jpg`}
                        alt={p.nombre}
                        nombre={p.nombre}
                        sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                        className={`object-cover grayscale transition-all duration-1000 ${
                          luz ? 'opacity-100' : 'opacity-50'
                        }`}
                        respaldoClase="bg-neutral-900 text-neutral-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
                    </div>
                    <figcaption className="absolute inset-x-0 bottom-0 p-4">
                      <span
                        className={`block font-display text-xl font-bold uppercase leading-tight transition-colors duration-1000 md:text-2xl ${
                          luz ? 'text-white [text-shadow:0_0_18px_rgba(251,191,36,0.6)]' : 'text-neutral-500'
                        }`}
                      >
                        {p.nombre}
                      </span>
                    </figcaption>
                  </figure>
                </li>
              );
            })}
          </ul>

          <p className="mt-10 text-center text-neutral-400">
            Junto a ellos partieron el director técnico{' '}
            <strong className="text-white">{FOKKER.entrenador}</strong>, integrantes del cuerpo técnico,
            dirigentes, hinchas y la tripulación.
          </p>
        </div>
      </section>

      {/* ---------------- VELA ---------------- */}
      <section
        aria-labelledby="vela-titulo"
        className="relative overflow-hidden border-t border-white/10 px-6 py-24 text-center md:py-32"
      >
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-0 transition-opacity duration-[2000ms] ${
            encendida ? 'opacity-100' : 'opacity-0'
          } bg-[radial-gradient(circle_at_50%_45%,rgba(251,191,36,0.16),transparent_55%)]`}
        />
        <h2 id="vela-titulo" className="relative font-display text-4xl font-extrabold uppercase md:text-5xl">
          Enciende una vela
        </h2>
        <div className="relative mx-auto my-10 flex justify-center">
          <Llama encendida={encendida} grande />
        </div>
        <button
          type="button"
          onClick={encender}
          disabled={encendida}
          className="relative rounded-full bg-white px-8 py-3.5 font-bold text-black transition-all hover:bg-neutral-200 disabled:cursor-default disabled:bg-transparent disabled:text-amber-200 disabled:ring-1 disabled:ring-amber-200/40"
        >
          {encendida ? 'Tu vela está encendida' : 'Encender mi vela'}
        </button>
        <p aria-live="polite" className="relative mt-6 text-neutral-400">
          {total !== null &&
            `${total.toLocaleString('es-PE')} ${total === 1 ? 'vela encendida' : 'velas encendidas'} por la hinchada`}
        </p>
      </section>

      {/* ---------------- HERMANDAD ---------------- */}
      <section aria-labelledby="hermandad-titulo" className="border-t border-white/10 px-6 py-20 md:py-28">
        <div className="mx-auto grid max-w-5xl items-center gap-10 md:grid-cols-2">
          <div>
            <p className="mb-3 text-sm uppercase tracking-[0.3em] text-neutral-500">El renacer</p>
            <h2 id="hermandad-titulo" className="font-display text-4xl font-extrabold uppercase leading-none md:text-5xl">
              Una hermandad que nació del dolor
            </h2>
          </div>
          <p className="text-lg leading-relaxed text-neutral-300">{HITO.detalle[2].replace(/^El renacer: /, '')}</p>
        </div>
        <div className="mt-16 text-center">
          <Link
            href="/leyendas?epoca=potrillos"
            className="inline-flex items-center gap-2 text-sm font-semibold text-neutral-400 underline-offset-4 hover:text-white hover:underline"
          >
            Ver a los Potrillos en la galería de leyendas →
          </Link>
        </div>
      </section>

      <MinutoSilencio abierto={silencio} onCerrar={cerrarSilencio} />
    </div>
  );
}
