'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ANIO_ACTUAL, FOKKER, HITOS, PARQUE_MEMORIA, POTRILLOS, ULTIMO_ONCE } from '../datos/club';
import FotoConRespaldo from '../componentes/FotoConRespaldo';
import FondoParqueMemoria from './FondoParqueMemoria';
import MatuteVelas from './MatuteVelas';
import MonumentoPotrillos from './MonumentoPotrillos';

// Página de homenaje a los Potrillos del 87.
// Tono sobrio: blanco y negro, sin sonido de tribuna ni celebraciones.
// Interacción central: encender una vela, que ilumina los nombres uno a uno.

const HITO = HITOS.find((h) => h.id === 'fokker')!;
const ANIOS = ANIO_ACTUAL - FOKKER.anio;
const CLAVE_VELA = 'alianza-vela-encendida';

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
        {/* Fondo: la cruz de luz del Parque de la Memoria Blanquiazul */}
        <FondoParqueMemoria className="pointer-events-none absolute inset-0 h-full w-full opacity-80" />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.3),transparent_60%)]"
        />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black to-transparent" />
        {/* Crespón negro */}
        <motion.svg
          aria-hidden
          viewBox="0 0 120 140"
          className="relative mb-8 h-24 w-20 text-white/80"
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
          className="relative font-display text-lg uppercase tracking-[0.5em] text-neutral-300"
        >
          {FOKKER.fecha}
        </motion.p>
        <motion.h1
          id="fokker-titulo"
          initial={{ opacity: 0, letterSpacing: '0.3em', filter: 'blur(8px)' }}
          animate={{ opacity: 1, letterSpacing: '0.02em', filter: 'blur(0px)' }}
          transition={{ duration: 2, delay: 0.5 }}
          className="relative mt-4 font-display text-6xl font-extrabold uppercase leading-none [text-shadow:0_4px_40px_rgba(0,0,0,0.9)] md:text-9xl"
        >
          Los Potrillos
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, delay: 1.4 }}
          className="relative mt-6 max-w-xl text-lg leading-relaxed text-neutral-200 [text-shadow:0_2px_16px_rgba(0,0,0,0.9)]"
        >
          A {ANIOS} años de la tragedia, Alianza Lima y su hinchada recuerdan a quienes partieron
          cuando el equipo era líder del campeonato.
        </motion.p>

        {diasAniversario !== null && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2 }}
            className="relative mt-8 rounded-full border border-white/15 bg-black/50 px-5 py-2 text-sm text-neutral-300 backdrop-blur-sm"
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
          className="relative mt-10 flex flex-wrap justify-center gap-3"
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
            className="rounded-full border border-white/30 bg-black/40 px-6 py-3 font-bold text-white backdrop-blur-sm transition-colors hover:border-white"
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

      {/* ---------------- VELA: 11 velas en Matute ---------------- */}
      <section
        aria-labelledby="vela-titulo"
        className="relative overflow-hidden border-t border-white/10 px-6 py-24 md:py-32"
      >
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-0 transition-opacity duration-[2000ms] ${
            encendida ? 'opacity-100' : 'opacity-0'
          } bg-[radial-gradient(circle_at_70%_50%,rgba(251,191,36,0.14),transparent_55%)]`}
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[1fr_minmax(0,24rem)]">
          <div className="text-center lg:text-left">
            <p className="mb-3 text-sm uppercase tracking-[0.3em] text-neutral-500">Una vela por cada uno</p>
            <h2 id="vela-titulo" className="font-display text-4xl font-extrabold uppercase md:text-6xl">
              Enciende una vela
            </h2>
            <p className="mx-auto mt-5 max-w-md text-lg leading-relaxed text-neutral-300 lg:mx-0">
              Matute de noche y {ULTIMO_ONCE.length} velas sobre el césped, en el lugar que ocupó cada
              uno en su último partido. Enciéndelas y vuelven a salir a la cancha.
            </p>
            <button
              type="button"
              onClick={encender}
              disabled={encendida}
              className="mt-10 rounded-full bg-white px-8 py-3.5 font-bold text-black transition-all hover:bg-neutral-200 disabled:cursor-default disabled:bg-transparent disabled:text-amber-200 disabled:ring-1 disabled:ring-amber-200/40"
            >
              {encendida ? 'Tus velas están encendidas' : 'Encender las velas'}
            </button>
            <p aria-live="polite" className="mt-6 text-neutral-400">
              {total !== null &&
                `${total.toLocaleString('es-PE')} ${total === 1 ? 'vela encendida' : 'velas encendidas'} por la hinchada`}
            </p>
          </div>
          <MatuteVelas encendida={encendida} />
        </div>
      </section>

      {/* ---------------- LUGARES DE MEMORIA ---------------- */}
      <section aria-labelledby="lugares-titulo" className="border-t border-white/10 px-6 py-20 md:py-28">
        <div className="mx-auto max-w-6xl">
          <div className="mb-14 text-center">
            <p className="mb-3 text-sm uppercase tracking-[0.3em] text-neutral-500">Para visitarlos</p>
            <h2 id="lugares-titulo" className="font-display text-4xl font-extrabold uppercase md:text-6xl">
              Lugares de memoria
            </h2>
          </div>

          <div className="grid items-center gap-12 md:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.9 }}
            >
              <MonumentoPotrillos className="h-auto w-full" />
            </motion.div>
            <div>
              <h3 className="font-display text-3xl font-bold uppercase">Monumento a los Potrillos</h3>
              <p className="mt-4 text-lg leading-relaxed text-neutral-300">
                Un relieve dorado devuelve al plantel a su foto de equipo: de pie y agachados, como antes de
                cada partido. Lo coronan un balón y dos copas, sobre una base de mosaico donde la hinchada
                deja flores cada 8 de diciembre.
              </p>
            </div>
          </div>

          <div className="mt-20 grid items-center gap-12 md:grid-cols-2">
            <div className="md:order-2">
              <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-white/10 bg-black">
                <FondoParqueMemoria className="absolute inset-0 h-full w-full" />
              </div>
            </div>
            <div className="md:order-1">
              <h3 className="font-display text-3xl font-bold uppercase">{PARQUE_MEMORIA.nombre}</h3>
              <p className="mt-2 text-sm uppercase tracking-widest text-neutral-500">
                {PARQUE_MEMORIA.lugar} · Inaugurado el {PARQUE_MEMORIA.inauguracion}
              </p>
              <p className="mt-4 text-lg leading-relaxed text-neutral-300">{PARQUE_MEMORIA.descripcion}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- HERMANDAD (Colo-Colo) ---------------- */}
      <section
        aria-labelledby="hermandad-titulo"
        className="relative overflow-hidden border-t border-white/10 px-6 py-20 md:py-28"
      >
        {/* Fondo: mural «Un solo corazón», en blanco y negro para mantener el tono de la página */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          initial={reducir ? false : { scale: 1.08, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true, margin: '-120px' }}
          transition={{ duration: 2.2, ease: 'easeOut' }}
        >
          <Image
            src="/fokker/mural-un-solo-corazon.webp"
            alt=""
            fill
            sizes="100vw"
            className="object-cover object-center opacity-45 contrast-125 grayscale"
          />
        </motion.div>
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black via-black/30 to-black" />
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/90 via-black/40 to-black/60" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-14 md:grid-cols-[1fr_auto]">
          <div className="max-w-xl">
            <p className="mb-3 text-sm uppercase tracking-[0.3em] text-neutral-400">El renacer</p>
            <h2
              id="hermandad-titulo"
              className="font-display text-4xl font-extrabold uppercase leading-none [text-shadow:0_4px_30px_rgba(0,0,0,0.9)] md:text-6xl"
            >
              Una hermandad que nació del dolor
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-neutral-200 [text-shadow:0_2px_14px_rgba(0,0,0,0.9)]">
              {HITO.detalle[2].replace(/^El renacer: /, '')}
            </p>
            <p className="mt-6 font-display text-2xl uppercase tracking-[0.2em] text-white/80">
              1987 – ∞ · Un solo corazón
            </p>
            <Link
              href="/leyendas?epoca=potrillos"
              className="mt-10 inline-flex items-center gap-2 text-sm font-semibold text-neutral-300 underline-offset-4 hover:text-white hover:underline"
            >
              Ver a los Potrillos en la galería de leyendas →
            </Link>
          </div>

          {/* Banderín histórico, colgado de un clavo */}
          <figure className="mx-auto flex flex-col items-center">
            <motion.div
              className="relative w-56 origin-top md:w-64"
              initial={reducir ? false : { rotate: -4 }}
              animate={reducir ? undefined : { rotate: [-1.6, 1.6, -1.6] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            >
              {/* Clavo y cordón: el banderín gira desde el clavo */}
              <svg aria-hidden viewBox="0 0 100 14" preserveAspectRatio="none" className="block h-12 w-full overflow-visible">
                <path d="M50 1.5 L9 14 M50 1.5 L93 14" fill="none" stroke="#d6d0c0" strokeWidth="0.7" vectorEffect="non-scaling-stroke" />
              </svg>
              <span aria-hidden className="absolute left-1/2 top-0 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-neutral-200 to-neutral-600 shadow-[0_2px_6px_rgba(0,0,0,0.8)]" />
              <div className="relative -mt-1 aspect-[748/1000] drop-shadow-[0_24px_30px_rgba(0,0,0,0.85)]">
                <Image
                  src="/fokker/banderin-colo-colo.webp"
                  alt="Banderín histórico «Club Alianza Lima y Club Colo Colo · Un solo corazón», abril de 1997, con los escudos de ambos clubes"
                  fill
                  sizes="256px"
                  className="object-contain"
                />
              </div>
            </motion.div>
            <figcaption className="mt-5 max-w-[16rem] text-center text-xs leading-relaxed text-neutral-400">
              Banderín «Un solo corazón», abril de 1997.
              <span className="block text-neutral-600">Foto: El Comercio</span>
            </figcaption>
          </figure>
        </div>
      </section>

      <MinutoSilencio abierto={silencio} onCerrar={cerrarSilencio} />
    </div>
  );
}
