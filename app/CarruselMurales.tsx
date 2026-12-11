"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useSpring,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useVelocity,
  type MotionValue,
} from "framer-motion";

import { MURALES, descripcionDe, type IdoloZona, type Mural } from "./datos/murales";
import Image from "next/image";

/** Zona tocable sobre un ídolo: botón real (teclado + lector de pantalla). */
function ZonaIdolo({
  idolo,
  activo,
  modo,
  onActivar,
  onDesactivar,
}: {
  idolo: IdoloZona;
  activo: boolean;
  modo: "hover" | "tap";
  onActivar: () => void;
  onDesactivar: () => void;
}) {
  return (
    <button
      type="button"
      style={{
        left: `${idolo.x}%`,
        top: `${idolo.y}%`,
        width: `${idolo.ancho}%`,
        height: `${idolo.alto}%`,
      }}
      aria-label={`Ver ficha de ${idolo.nombre}`}
      aria-pressed={activo}
      onMouseEnter={modo === "hover" ? onActivar : undefined}
      onMouseLeave={modo === "hover" ? onDesactivar : undefined}
      onFocus={onActivar}
      onClick={(e) => {
        e.stopPropagation();
        if (activo && modo === "tap") onDesactivar();
        else onActivar();
      }}
      className={`group absolute -translate-x-1/2 -translate-y-1/2 rounded-2xl cursor-pointer transition-all duration-300 outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${activo
          ? "bg-white/5 ring-1 ring-amber-300/40 shadow-[0_0_35px_rgba(251,191,36,0.25)]"
          : "bg-transparent"
        }`}
    >
      {/* Indicador de zona interactiva */}
      <span
        aria-hidden
        className={`pointer-events-none absolute left-1/2 top-[18%] -translate-x-1/2 transition-opacity duration-300 ${activo ? "opacity-0" : "opacity-100"
          }`}
      >
        <span className="absolute inset-0 rounded-full bg-amber-300/60 animate-ping motion-reduce:animate-none" />
        <span className="relative grid h-6 w-6 place-items-center rounded-full border border-white/70 bg-black/40 text-[11px] font-bold text-white backdrop-blur-sm">
          +
        </span>
      </span>
    </button>
  );
}

/* =====================================================================
   LA CALLE DE LOS MURALES
   Los 6 murales se pegan uno tras otro como una pared continua. El scroll
   vertical recorre la pared en horizontal (1 px de scroll = 1 px de pared).
   - Escritorio: la pared llena la pantalla.
   - Móvil: se respeta la proporción del mural (2448×1024), así ningún ídolo
     se recorta y las zonas tocables siempre coinciden con la imagen.
   Profundidad: farolas entre murales, rótulo gigante de época en parallax,
   leve inclinación según la velocidad del scroll.
   ===================================================================== */

const PROPORCION = 2448 / 1024;

type Medidas = {
  vw: number;
  vh: number;
  alto: number; // alto de cada mural
  ancho: number; // ancho de cada mural
  farola: number; // separación entre murales
  recorrido: number; // px que se desplaza la pared
  esMovil: boolean;
};

function medir(): Medidas {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const esMovil = vw < 768;
  const alto = esMovil ? Math.round(Math.min(vh * 0.56, vw * 1.2)) : Math.ceil(Math.max(vh, vw / PROPORCION));
  const ancho = Math.round(alto * PROPORCION);
  const farola = esMovil ? 56 : 140;
  const total = MURALES.length * ancho + (MURALES.length - 1) * farola;
  return { vw, vh, alto, ancho, farola, recorrido: Math.max(0, total - vw), esMovil };
}

/** Poste con farola entre dos murales. */
function Farola({ ancho, alto }: { ancho: number; alto: number }) {
  return (
    <div aria-hidden className="relative shrink-0" style={{ width: ancho, height: alto }}>
      <div className="absolute inset-0 bg-gradient-to-b from-[#0b0f1d] via-[#070a14] to-[#040814]" />
      {/* Halo de luz */}
      <div className="anim-titilar absolute left-1/2 top-[8%] h-[45%] w-[260%] -translate-x-1/2 rounded-full bg-amber-300/25 blur-3xl mix-blend-screen" />
      {/* Poste */}
      <div className="absolute bottom-0 left-1/2 top-[10%] w-[6px] -translate-x-1/2 rounded-t bg-gradient-to-r from-[#1b2033] via-[#3a4160] to-[#1b2033]" />
      {/* Lámpara */}
      <div className="absolute left-1/2 top-[8%] h-4 w-10 -translate-x-1/2 rounded-t-full bg-[#2a3150]" />
      <div className="absolute left-1/2 top-[calc(8%+14px)] h-2.5 w-7 -translate-x-1/2 rounded-b-full bg-amber-200 shadow-[0_0_30px_10px_rgba(253,230,138,0.55)]" />
    </div>
  );
}

/** Un mural de la pared, con parallax interno y rótulo de época. */
function PanelMural({
  mural,
  indice,
  m,
  x,
  activoMural,
  idoloActivo,
  onActivar,
  onDesactivar,
}: {
  mural: Mural;
  indice: number;
  m: Medidas;
  x: MotionValue<number>;
  activoMural: boolean;
  idoloActivo: IdoloZona | null;
  onActivar: (i: IdoloZona) => void;
  onDesactivar: () => void;
}) {
  const izquierda = indice * (m.ancho + m.farola);
  // Distancia (−1 … 1) del centro del panel al centro de la pantalla
  const d = useTransform(x, (vx) => {
    const centro = izquierda + vx + m.ancho / 2;
    return Math.max(-1.5, Math.min(1.5, (centro - m.vw / 2) / m.ancho));
  });
  const imgX = useTransform(d, [-1.5, 1.5], ["4%", "-4%"]);
  const rotuloX = useTransform(d, [-1.5, 1.5], ["60%", "-60%"]);
  const brillo = useTransform(d, [-1.2, 0, 1.2], [0.45, 1, 0.45]);

  return (
    <div className="relative shrink-0 overflow-hidden" style={{ width: m.ancho, height: m.alto }}>
      <motion.div style={{ opacity: brillo }} className="absolute inset-0">
        {/* Imagen + zonas en la misma capa: escalan y se mueven juntas,
            así las zonas tocables siempre coinciden con los ídolos.
            scale 1.1 deja 5% de margen por lado; el parallax usa ±4%. */}
        <motion.div style={{ x: imgX, scale: 1.1 }} className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element -- pared a medida con parallax; tamaño calculado en JS */}
          <Image
            src={mural.imagen}
            alt={`Mural: ${mural.titulo}`}
            fill
            sizes="100vw"
            priority={indice === 0}
            quality={80}
            draggable={false}
            className="object-cover object-center"
          />

          <div className="absolute inset-0 z-10" inert={!activoMural}>
            {mural.idolos.map((idolo) => (
              <ZonaIdolo
                key={idolo.id}
                idolo={idolo}
                modo={m.esMovil ? "tap" : "hover"}
                activo={idoloActivo?.id === idolo.id}
                onActivar={() => onActivar(idolo)}
                onDesactivar={onDesactivar}
              />
            ))}
          </div>
        </motion.div>
      </motion.div>

      {/* Rótulo gigante de época (parallax más rápido) */}
      <motion.span
        aria-hidden
        style={{ x: rotuloX }}
        className="texto-contorno pointer-events-none absolute bottom-[4%] left-0 right-0 z-20 select-none whitespace-nowrap text-center font-display text-[13vh] font-extrabold uppercase leading-none [--contorno:rgba(255,255,255,0.35)] md:text-[18vh]"
      >
        {mural.epoca}
      </motion.span>
    </div>
  );
}

export default function CarruselMurales() {
  const reducir = useReducedMotion();
  const contenedorRef = useRef<HTMLDivElement>(null);
  const [m, setM] = useState<Medidas | null>(null);
  const [indiceActivo, setIndiceActivo] = useState(0);
  const [idoloActivo, setIdoloActivo] = useState<IdoloZona | null>(null);
  const [pista, setPista] = useState(true);

  // Medidas de la pared (se recalculan al girar el teléfono / redimensionar)
  useEffect(() => {
    let raf = 0;
    let anchoPrevio = 0;
    const actualizar = () => {
      // En móvil, la barra del navegador cambia el alto al hacer scroll:
      // solo se recalcula si cambia el ancho (p. ej. al girar el teléfono).
      if (window.innerWidth < 768 && window.innerWidth === anchoPrevio) return;
      anchoPrevio = window.innerWidth;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setM(medir()));
    };
    actualizar();
    window.addEventListener("resize", actualizar);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", actualizar);
    };
  }, []);

  // Esc cierra la ficha del ídolo
  useEffect(() => {
    if (!idoloActivo) return;
    const alPulsar = (e: KeyboardEvent) => e.key === "Escape" && setIdoloActivo(null);
    window.addEventListener("keydown", alPulsar);
    return () => window.removeEventListener("keydown", alPulsar);
  }, [idoloActivo]);

  const { scrollYProgress } = useScroll({
    target: contenedorRef,
    offset: ["start start", "end end"],
  });
  const progreso = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.0005 });

  // Recorrido como motion value para que el transform use siempre el actual
  const recorrido = useMotionValue(0);
  useEffect(() => {
    if (m) recorrido.set(m.recorrido);
  }, [m, recorrido]);
  const x = useTransform([progreso, recorrido], ([p, r]: number[]) => -p * r);

  // Inclinación de la pared según la velocidad del scroll
  const velocidad = useVelocity(scrollYProgress);
  const inclinacion = useSpring(useTransform(velocidad, [-0.6, 0, 0.6], [2.5, 0, -2.5]), {
    stiffness: 250,
    damping: 40,
  });

  // Mural activo = el que ocupa el centro de la pantalla
  useMotionValueEvent(x, "change", (vx) => {
    if (!m) return;
    const i = Math.min(
      MURALES.length - 1,
      Math.max(0, Math.floor((-vx + m.vw / 2) / (m.ancho + m.farola)))
    );
    if (i !== indiceActivo) {
      setIndiceActivo(i);
      setIdoloActivo(null);
    }
    if (pista && vx < -40) setPista(false);
  });

  const irAMural = (i: number) => {
    if (!contenedorRef.current || !m) return;
    const inicio = window.scrollY + contenedorRef.current.getBoundingClientRect().top;
    const destino = Math.min(m.recorrido, i * (m.ancho + m.farola) - (m.esMovil ? 0 : (m.vw - m.ancho) / 2));
    window.scrollTo({ top: inicio + Math.max(0, destino) + 1, behavior: "smooth" });
  };

  const muralActual = MURALES[indiceActivo];

  /* ---------- Movimiento reducido: murales apilados, sin scroll horizontal ---------- */
  if (reducir) {
    return (
      <section aria-label="Murales de ídolos aliancistas" className="bg-[#040814] px-4 py-24 text-white">
        <div className="mx-auto max-w-6xl space-y-14">
          {MURALES.map((mural) => (
            <figure key={mural.id}>
              <figcaption className="mb-3">
                <span className="text-xs font-bold uppercase tracking-widest text-amber-300">{mural.epoca}</span>
                <h2 className="text-2xl font-extrabold md:text-4xl">{mural.titulo}</h2>
              </figcaption>
              <div className="relative w-full overflow-hidden rounded-2xl" style={{ aspectRatio: `${PROPORCION}` }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={mural.imagen} alt={`Mural: ${mural.titulo}`} loading="lazy" className="h-full w-full object-cover" />
                {mural.idolos.map((idolo) => (
                  <ZonaIdolo
                    key={idolo.id}
                    idolo={idolo}
                    modo="tap"
                    activo={idoloActivo?.id === idolo.id}
                    onActivar={() => setIdoloActivo(idolo)}
                    onDesactivar={() => setIdoloActivo(null)}
                  />
                ))}
              </div>
              {idoloActivo && mural.idolos.some((i) => i.id === idoloActivo.id) && (
                <p className="mt-3 rounded-xl bg-white/5 p-4 text-sm leading-relaxed text-slate-200">
                  <strong className="text-white">{idoloActivo.nombre}.</strong> {descripcionDe(idoloActivo)}
                </p>
              )}
            </figure>
          ))}
        </div>
      </section>
    );
  }

  /* ---------- Calle con scroll horizontal ---------- */
  return (
    <div
      ref={contenedorRef}
      className="relative w-full bg-[#040814]"
      style={{ height: m ? m.vh + m.recorrido : "100vh" }}
    >
      <section
        aria-roledescription="carrusel"
        aria-label="Murales de ídolos aliancistas: sigue bajando para recorrer la calle"
        onClick={() => setIdoloActivo(null)}
        className="sticky top-0 h-[100svh] w-full select-none overflow-hidden"
      >
        {/* Fondo: el mural actual desenfocado (llena los bordes en móvil) */}
        <AnimatePresence>
          <motion.div
            key={muralActual.id}
            aria-hidden
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.45 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            className="absolute inset-0 scale-125 bg-cover bg-center blur-2xl"
            style={{ backgroundImage: `url(${muralActual.imagen})` }}
          />
        </AnimatePresence>
        <div aria-hidden className="absolute inset-0 bg-[#040814]/55" />

        {/* La pared */}
        {m && (
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 md:top-0 md:translate-y-0">
            <motion.div
              style={{ x, skewX: inclinacion, height: m.alto }}
              className="flex w-max will-change-transform"
            >
              {MURALES.map((mural, i) => (
                <div key={mural.id} className="flex">
                  <PanelMural
                    mural={mural}
                    indice={i}
                    m={m}
                    x={x}
                    activoMural={i === indiceActivo}
                    idoloActivo={idoloActivo}
                    onActivar={setIdoloActivo}
                    onDesactivar={() => setIdoloActivo(null)}
                  />
                  {i < MURALES.length - 1 && <Farola ancho={m.farola} alto={m.alto} />}
                </div>
              ))}
            </motion.div>
          </div>
        )}

        {/* Viñeta cinematográfica */}
        <div className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-[#040814] via-transparent to-[#040814]/80" />

        {/* ENCABEZADO FLOTANTE */}
        <div className="pointer-events-none absolute left-4 right-4 top-20 z-30 sm:left-6 sm:top-24 md:left-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={muralActual.id}
              initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -14, filter: "blur(6px)" }}
              transition={{ duration: 0.35 }}
            >
              <span className="mb-1.5 inline-flex items-center gap-2 rounded-full bg-blue-600/90 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-white shadow-lg backdrop-blur-md sm:text-xs">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-300" />
                {String(indiceActivo + 1).padStart(2, "0")} · {muralActual.epoca}
              </span>
              <h2 className="text-3xl font-extrabold text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)] md:text-5xl">
                {muralActual.titulo}
              </h2>
              <Link
                href="/murales"
                onClick={(e) => e.stopPropagation()}
                className="pointer-events-auto mt-3 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold text-[#0B132B] shadow-lg transition-transform hover:scale-105 sm:text-sm"
              >
                Entra al barrio en 3D →
              </Link>
              <p className="mt-2 text-xs text-blue-200/90 drop-shadow sm:text-sm">
                <span className="hidden md:inline">Baja para recorrer la calle · pasa el cursor sobre un ídolo</span>
                <span className="md:hidden">Baja para recorrer la calle · toca el + de cada ídolo</span>
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Pista inicial */}
        <AnimatePresence>
          {pista && (
            <motion.div
              aria-hidden
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="pointer-events-none absolute bottom-24 left-1/2 z-30 -translate-x-1/2 sm:bottom-28"
            >
              <motion.span
                animate={{ x: [0, -14, 0] }}
                transition={{ duration: 1.6, repeat: Infinity }}
                className="flex items-center gap-2 whitespace-nowrap rounded-full bg-black/50 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md"
              >
                ↓ Baja y la calle avanza ←
              </motion.span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* TARJETA DEL ÍDOLO: panel lateral en escritorio, hoja inferior arrastrable en móvil */}
        <AnimatePresence>
          {idoloActivo && (
            <motion.div
              key={idoloActivo.id}
              role="dialog"
              aria-label={`Ficha de ${idoloActivo.nombre}`}
              initial={m?.esMovil ? { y: "100%" } : { opacity: 0, y: 20, scale: 0.96 }}
              animate={m?.esMovil ? { y: 0 } : { opacity: 1, y: 0, scale: 1 }}
              exit={m?.esMovil ? { y: "100%" } : { opacity: 0, y: 15, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              drag={m?.esMovil ? "y" : false}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.6 }}
              onDragEnd={(_, info) => {
                if (info.offset.y > 80 || info.velocity.y > 500) setIdoloActivo(null);
              }}
              onClick={(e) => e.stopPropagation()}
              className="absolute inset-x-0 bottom-0 z-40 rounded-t-3xl border-t border-blue-400/35 bg-[#070f24]/95 p-5 pb-8 text-white shadow-[0_-20px_50px_rgba(0,0,0,0.9)] backdrop-blur-xl md:pointer-events-none md:inset-x-auto md:bottom-24 md:left-12 md:w-[430px] md:rounded-2xl md:border md:p-6"
            >
              <div aria-hidden className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-white/25 md:hidden" />
              <div className="flex items-start justify-between gap-3">
                <div>
                  {(idoloActivo.posicion || idoloActivo.apodo) && (
                    <span className="block text-xs font-bold uppercase tracking-wider text-amber-400">
                      {[idoloActivo.posicion, idoloActivo.apodo ? `"${idoloActivo.apodo}"` : ""]
                        .filter(Boolean)
                        .join(" • ")}
                    </span>
                  )}
                  <h3 className="mt-0.5 text-2xl font-extrabold text-white">{idoloActivo.nombre}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIdoloActivo(null)}
                  aria-label="Cerrar ficha"
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-white/10 text-gray-300 md:hidden"
                >
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-200 md:text-base">{descripcionDe(idoloActivo)}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* BARRA INFERIOR */}
        <div className="absolute bottom-5 left-4 right-4 z-30 flex items-center justify-between gap-3 sm:bottom-8 sm:left-6 md:left-12 md:right-12">
          <div className="flex items-center gap-1 rounded-full border border-white/15 bg-black/60 px-2 py-1 backdrop-blur-md">
            {MURALES.map((mural, index) => (
              <button
                key={mural.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  irAMural(index);
                }}
                aria-label={`Ir al mural ${index + 1}: ${mural.titulo}`}
                aria-current={indiceActivo === index ? "true" : undefined}
                className="grid h-8 min-w-8 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              >
                <span
                  className={`block h-2 rounded-full transition-all duration-300 sm:h-2.5 ${indiceActivo === index
                      ? "w-7 bg-white shadow-[0_0_12px_rgba(255,255,255,0.95)] sm:w-10"
                      : "w-2 bg-white/35 hover:bg-white/75 sm:w-2.5"
                    }`}
                />
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2.5 rounded-full border border-white/15 bg-black/60 px-3.5 py-2 backdrop-blur-md sm:px-4 sm:py-2.5">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-blue-200 sm:text-xs">
              {indiceActivo + 1} / {MURALES.length}
            </span>
            <div className="h-1.5 w-14 overflow-hidden rounded-full bg-white/20 sm:w-28">
              <motion.div
                style={{ scaleX: progreso, transformOrigin: "left" }}
                className="h-full bg-gradient-to-r from-blue-500 to-amber-400"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
