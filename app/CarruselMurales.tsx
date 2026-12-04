"use client";

import { useState, useRef } from "react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useSpring,
  useMotionValue,
  useMotionValueEvent,
  MotionValue,
} from "framer-motion";

interface IdoloZona {
  id: string;
  nombre: string;
  apodo: string;
  posicion: string;
  descripcion: string;
  x: number;
  y: number;
  ancho: number;
  alto: number;
}

interface Mural {
  id: number;
  imagen: string;
  titulo: string;
  epoca: string;
  idolos: IdoloZona[];
}

const MURALES: Mural[] = [
  {
    id: 1,
    imagen: "/murales/manguera.jpg",
    titulo: "Los Fundadores y El Mago",
    epoca: "Años 20 - 30",
    idolos: [
      {
        id: "villanueva",
        nombre: "Alejandro Villanueva",
        apodo: "Manguera",
        posicion: "Delantero",
        descripcion: "Escribe aquí la biografía corta y títulos de Alejandro Villanueva.",
        x: 37,
        y: 54,
        ancho: 23,
        alto: 44,
      },
      {
        id: "valdivieso",
        nombre: "Juan Valdivieso",
        apodo: "El Mago",
        posicion: "Arquero",
        descripcion: "Escribe aquí la historia y atajadas memorables de Juan Valdivieso.",
        x: 71,
        y: 54,
        ancho: 23,
        alto: 44,
      },
    ],
  },
  {
    id: 2,
    imagen: "/murales/conejo.jpg",
    titulo: "El Rodillo Negro",
    epoca: "Años 30 - 50",
    idolos: [
      {
        id: "Benitez",
        nombre: "Victor Benitez",
        apodo: "",
        posicion: "",
        descripcion: "",
        x: 37,
        y: 54,
        ancho: 23,
        alto: 44,
      },
      {
        id: "Salinas",
        nombre: "Emilio Salinas",
        apodo: "El feo",
        posicion: "",
        descripcion: "",
        x: 68,
        y: 54,
        ancho: 23,
        alto: 44,
      },
    ],
  },
  {
    id: 3,
    imagen: "/murales/perico.jpg",
    titulo: "La Dupla de Oro",
    epoca: "Años 60",
    idolos: [
      {
        id: "perico",
        nombre: "Pedro Pablo León",
        apodo: "Perico",
        posicion: "Centrodelantero",
        descripcion: "Escribe aquí la reseña del máximo referente del área en los años 60.",
        x: 30,
        y: 55,
        ancho: 16,
        alto: 44,
      },
      {
        id: "pitin",
        nombre: "Víctor Zegarra",
        apodo: "Pitín",
        posicion: "Mediocampista",
        descripcion: "Escribe aquí la reseña de la elegancia y títulos de Pitín Zegarra.",
        x: 50,
        y: 54,
        ancho: 16,
        alto: 44,
      },
      {
        id: "velasquez",
        nombre: "Jose Velasquez",
        apodo: "Patron",
        posicion: "",
        descripcion: "",
        x: 71,
        y: 54,
        ancho: 16,
        alto: 44,
      },
    ],
  },
  {
    id: 4,
    imagen: "/murales/cubillas.jpg",
    titulo: "La Generación Dorada",
    epoca: "Años 70",
    idolos: [
      {
        id: "cubillas",
        nombre: "Teófilo Cubillas",
        apodo: "El Nene",
        posicion: "Volante Ofensivo",
        descripcion: "Escribe aquí la reseña del máximo ídolo histórico y goleador mundialista.",
        x: 33,
        y: 55,
        ancho: 15,
        alto: 44,
      },
      {
        id: "sotil",
        nombre: "Hugo Sotil",
        apodo: "El Cholo",
        posicion: "Delantero",
        descripcion: "Escribe aquí la reseña de la magia y quimba de Hugo Sotil.",
        x: 51,
        y: 55,
        ancho: 15,
        alto: 44,
      },
      {
        id: "cueto",
        nombre: "César Cueto",
        apodo: "El Poeta de la Zurda",
        posicion: "Mediocampista",
        descripcion: "Escribe aquí la reseña del talento incomparable de César Cueto.",
        x: 65,
        y: 55,
        ancho: 15,
        alto: 44,
      },
    ],
  },
  {
    id: 5,
    imagen: "/murales/jayo.jpg",
    titulo: "Goleadores Históricos",
    epoca: "Años 90 - 2000",
    idolos: [
        {
        id: "jayo",
        nombre: "Juan Jayo",
        apodo: "",
        posicion: "",
        descripcion: "",
        x: 39,
        y: 52,
        ancho: 23,
        alto: 44,
      },
            {
        id: "waldir",
        nombre: "Waldir Sáenz",
        apodo: "Wally",
        posicion: "Delantero",
        descripcion: "Escribe aquí los récords del máximo goleador histórico del club.",
        x: 72,
        y: 52,
        ancho: 23,
        alto: 44,
      }
    ],
  },
  {
    id: 6,
    imagen: "/murales/farfan.jpg",
    titulo: "Bicampeones Modernos",
    epoca: "Actualidad",
    idolos: [
      {
        id: "farfan",
        nombre: "Jefferson Farfán",
        apodo: "La Foquita",
        posicion: "Delantero",
        descripcion: "",
        x: 38,
        y: 54,
        ancho: 23,
        alto: 42,
      },
      {
        id: "aguirre",
        nombre: "Wilmer Aguirre",
        apodo: "El Zorrito",
        posicion: "Delantero",
        descripcion: "",
        x: 71,
        y: 52,
        ancho: 23,
        alto: 42,
      },
    ],
  },
];

function CapaMuralScroll({
  mural,
  index,
  total,
  scrollYProgress,
}: {
  mural: Mural;
  index: number;
  total: number;
  scrollYProgress: MotionValue<number>;
}) {
  const paso = 1 / total;
  const inicioTramo = index * paso;
  const finCambioMural = inicioTramo + paso * 0.25;

  const clipPath = useTransform(
    scrollYProgress,
    [inicioTramo, finCambioMural],
    index === 0
      ? ["inset(0% 0% 0% 0%)", "inset(0% 0% 0% 0%)"]
      : ["inset(0% 0% 0% 100%)", "inset(0% 0% 0% 0%)"]
  );

  const scale = useTransform(
    scrollYProgress,
    [inicioTramo, finCambioMural],
    index === 0 ? [1, 1] : [1.05, 1]
  );

  return (
    <motion.div
      style={{ clipPath, zIndex: index + 1 }}
      className="absolute inset-0 w-full h-full overflow-hidden"
    >
      <motion.img
        src={mural.imagen}
        alt={mural.titulo}
        style={{ scale }}
        className="w-full h-full object-cover object-center"
      />
    </motion.div>
  );
}

export default function CarruselMurales() {
  const contenedorRef = useRef<HTMLDivElement>(null);
  const [indiceActivo, setIndiceActivo] = useState(0);
  const [idoloActivo, setIdoloActivo] = useState<IdoloZona | null>(null);

  const { scrollYProgress } = useScroll({
    target: contenedorRef,
    offset: ["start start", "end end"],
  });

  const scrollSuave = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 26,
    restDelta: 0.001,
  });

  const paneoMovilX = useTransform(scrollSuave, (progreso) => {
    const total = MURALES.length;
    const progresoMural = (progreso * total) % 1;
    const desplazamiento = -18 - progresoMural * 30;
    return `${desplazamiento}%`;
  });

  useMotionValueEvent(scrollYProgress, "change", (ultimoValor) => {
    const total = MURALES.length;
    const nuevoIndice = Math.min(
      total - 1,
      Math.max(0, Math.floor(ultimoValor * total))
    );

    if (nuevoIndice !== indiceActivo) {
      setIndiceActivo(nuevoIndice);
      setIdoloActivo(null);
    }
  });

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 45, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 45, damping: 20 });

  const moverX = useTransform(smoothX, [-0.5, 0.5], ["1.5%", "-1.5%"]);
  const moverY = useTransform(smoothY, [-0.5, 0.5], ["1%", "-1%"]);

  const manejarMovimientoMouse = (e: React.MouseEvent<HTMLElement>) => {
    const { width, height, left, top } = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - left) / width - 0.5);
    mouseY.set((e.clientY - top) / height - 0.5);
  };

  const irAMuralPorScroll = (index: number) => {
    if (!contenedorRef.current) return;
    const rect = contenedorRef.current.getBoundingClientRect();
    const inicioContenedor = window.scrollY + rect.top;
    const recorridoTotal = contenedorRef.current.offsetHeight - window.innerHeight;
    const destino = inicioContenedor + (recorridoTotal / MURALES.length) * (index + 0.15);

    window.scrollTo({ top: destino, behavior: "smooth" });
  };

  const muralActual = MURALES[indiceActivo];
  return (
    <div ref={contenedorRef} className="relative h-[650vh] md:h-[550vh] w-full bg-[#040814]">
      <section
        onMouseMove={manejarMovimientoMouse}
        onClick={() => setIdoloActivo(null)}
        className="sticky top-0 h-screen w-screen overflow-hidden select-none"
      >
        {/* VERSIÓN ESCRITORIO */}
        <motion.div
          style={{ x: moverX, y: moverY }}
          className="hidden md:block relative w-full h-full scale-105"
        >
          {MURALES.map((mural, index) => (
            <CapaMuralScroll
              key={mural.id}
              mural={mural}
              index={index}
              total={MURALES.length}
              scrollYProgress={scrollSuave}
            />
          ))}

          {/* Farola cálida */}
          <motion.div
            animate={{ opacity: [0.35, 0.65, 0.4, 0.7, 0.35] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute top-[18%] right-[19%] w-72 h-72 rounded-full bg-amber-300/20 blur-[65px] mix-blend-screen z-20"
          />

          {/* Zonas interactivas invisibles (Escritorio) */}
          <div className="absolute inset-0 z-30">
            {muralActual.idolos.map((idolo) => {
              const estaActivo = idoloActivo?.id === idolo.id;

              return (
                <div
                  key={idolo.id}
                  style={{
                    left: `${idolo.x}%`,
                    top: `${idolo.y}%`,
                    width: `${idolo.ancho}%`,
                    height: `${idolo.alto}%`,
                  }}
                  onMouseEnter={() => setIdoloActivo(idolo)}
                  onMouseLeave={() => setIdoloActivo(null)}
                  aria-label={`Ver información de ${idolo.nombre}`}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-2xl cursor-pointer transition-all duration-300 ${
                    estaActivo
                      ? "bg-white/5 ring-1 ring-amber-300/40 shadow-[0_0_35px_rgba(251,191,36,0.25)]"
                      : "bg-transparent"
                  }`}
                />
              );
            })}
          </div>
        </motion.div>

        {/* VERSIÓN MÓVIL: Paneo panorámico horizontal */}
        <div className="md:hidden relative w-full h-full overflow-hidden">
          <motion.div
            style={{ x: paneoMovilX }}
            className="relative h-full w-[260vw]"
          >
            {MURALES.map((mural, index) => (
              <CapaMuralScroll
                key={mural.id}
                mural={mural}
                index={index}
                total={MURALES.length}
                scrollYProgress={scrollSuave}
              />
            ))}

            {/* Zonas interactivas táctiles (Móvil) */}
            <div className="absolute inset-0 z-30">
              {muralActual.idolos.map((idolo) => {
                const estaActivo = idoloActivo?.id === idolo.id;

                return (
                  <div
                    key={idolo.id}
                    style={{
                      left: `${idolo.x}%`,
                      top: `${idolo.y}%`,
                      width: `${idolo.ancho}%`,
                      height: `${idolo.alto}%`,
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setIdoloActivo(estaActivo ? null : idolo);
                    }}
                    aria-label={`Ver información de ${idolo.nombre}`}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-2xl cursor-pointer transition-all duration-300 ${
                      estaActivo
                        ? "bg-white/10 ring-1 ring-amber-300/50 shadow-[0_0_30px_rgba(251,191,36,0.3)]"
                        : "bg-transparent"
                    }`}
                  />
                );
              })}
            </div>
          </motion.div>
        </div>

        {/* Viñeta cinematográfica */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#040814] via-transparent to-[#040814]/80 z-20" />

        {/* ENCABEZADO FLOTANTE */}
        <div className="pointer-events-none absolute top-20 sm:top-24 left-4 right-4 sm:left-6 md:left-12 z-30">
          <AnimatePresence mode="wait">
            <motion.div
              key={muralActual.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35 }}
            >
              <span className="inline-flex items-center gap-2 px-3 py-1 mb-1.5 text-[10px] sm:text-xs font-bold tracking-widest uppercase bg-blue-600/90 text-white rounded-full shadow-lg backdrop-blur-md">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-300 animate-pulse" />
                {muralActual.epoca}
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)]">
                {muralActual.titulo}
              </h2>
              <p className="text-xs sm:text-sm text-blue-200/90 mt-1 drop-shadow">
                <span className="hidden md:inline">
                  Haz scroll para recorrer la calle y pasa el cursor sobre un ídolo
                </span>
                <span className="md:hidden">
                  Haz scroll para caminar frente al mural y toca a un ídolo
                </span>
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* TARJETA INDIVIDUAL DEL ÍDOLO SELECCIONADO (Maneja campos vacíos limpiamente) */}
        <AnimatePresence>
          {idoloActivo && (
            <motion.div
              key={idoloActivo.id}
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 15, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 280, damping: 24 }}
              onClick={(e) => e.stopPropagation()}
              className="pointer-events-auto md:pointer-events-none absolute bottom-20 sm:bottom-24 left-4 right-4 sm:left-6 md:left-12 md:right-auto md:w-[430px] z-40 p-4 sm:p-6 rounded-2xl bg-[#070f24]/95 backdrop-blur-xl border border-blue-400/35 shadow-[0_20px_50px_rgba(0,0,0,0.95)] text-white"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  {(idoloActivo.posicion || idoloActivo.apodo) && (
                    <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-amber-400 block">
                      {[
                        idoloActivo.posicion,
                        idoloActivo.apodo ? `"${idoloActivo.apodo}"` : "",
                      ]
                        .filter(Boolean)
                        .join(" • ")}
                    </span>
                  )}
                  <h3 className="text-xl sm:text-2xl font-extrabold mt-0.5 text-white">
                    {idoloActivo.nombre}
                  </h3>
                </div>

                <button
                  onClick={() => setIdoloActivo(null)}
                  aria-label="Cerrar ficha"
                  className="md:hidden p-1.5 rounded-lg bg-white/10 text-gray-300"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {idoloActivo.descripcion && (
                <p className="mt-2 sm:mt-3 text-xs sm:text-sm md:text-base text-slate-200 leading-relaxed">
                  {idoloActivo.descripcion}
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* BARRA INFERIOR */}
        <div className="absolute bottom-5 sm:bottom-8 left-4 right-4 sm:left-6 md:left-12 md:right-12 z-30 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 sm:gap-2.5 bg-black/60 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-full backdrop-blur-md border border-white/15">
            {MURALES.map((mural, index) => (
              <button
                key={mural.id}
                onClick={(e) => {
                  e.stopPropagation();
                  irAMuralPorScroll(index);
                }}
                aria-label={`Desplazar a ${mural.titulo}`}
                className={`h-2 sm:h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                  indiceActivo === index
                    ? "w-7 sm:w-10 bg-white shadow-[0_0_12px_rgba(255,255,255,0.95)]"
                    : "w-2 sm:w-2.5 bg-white/35 hover:bg-white/75"
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2.5 bg-black/60 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-full backdrop-blur-md border border-white/15">
            <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-blue-200">
              {indiceActivo + 1} / {MURALES.length}
            </span>
            <div className="w-16 sm:w-28 h-1.5 bg-white/20 rounded-full overflow-hidden">
              <motion.div
                style={{ scaleX: scrollSuave, transformOrigin: "left" }}
                className="h-full bg-gradient-to-r from-blue-500 to-amber-400"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
