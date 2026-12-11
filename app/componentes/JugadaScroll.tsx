"use client";

import { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";

// Cuadros de la jugada (public/jugada/secuencia), en orden
const CUADROS = [
  { src: "/jugada/secuencia/01.webp", texto: "El 34 conduce con la marca del crema encima" },
  { src: "/jugada/secuencia/02.webp", texto: "El crema se barre… y pasa de largo" },
  { src: "/jugada/secuencia/03.webp", texto: "Se queda solo con el balón" },
  { src: "/jugada/secuencia/04.webp", texto: "El arquero se lanza: prepara el remate" },
  { src: "/jugada/secuencia/05.webp", texto: "Definición" },
];

const TRAMO = 1 / CUADROS.length; // porción del scroll que ocupa cada cuadro
const FUNDIDO = TRAMO * 0.3; // duración del fundido entre cuadros

function Cuadro({
  indice,
  src,
  texto,
  progreso,
}: {
  indice: number;
  src: string;
  texto: string;
  progreso: MotionValue<number>;
}) {
  const inicio = indice * TRAMO;
  const fin = inicio + TRAMO;
  const esPrimero = indice === 0;
  const esUltimo = indice === CUADROS.length - 1;

  // Fundido de entrada/salida (el primero arranca visible, el último se queda)
  const rango = esPrimero
    ? [0, fin - FUNDIDO / 2, fin + FUNDIDO / 2]
    : esUltimo
      ? [inicio - FUNDIDO / 2, inicio + FUNDIDO / 2, 1]
      : [inicio - FUNDIDO / 2, inicio + FUNDIDO / 2, fin - FUNDIDO / 2, fin + FUNDIDO / 2];
  const valores = esPrimero ? [1, 1, 0] : esUltimo ? [0, 1, 1] : [0, 1, 1, 0];
  const opacidad = useTransform(progreso, rango, valores);

  // Zoom lento tipo cámara de TV mientras el cuadro está en pantalla
  const escala = useTransform(progreso, [inicio, fin], [1.0, 1.12]);
  const desplazamientoY = useTransform(progreso, [inicio, fin], ["0%", "-2%"]);

  // El texto entra un poco después que la imagen
  const textoOpacidad = useTransform(
    progreso,
    esUltimo ? [inicio + FUNDIDO / 2, inicio + FUNDIDO, 1] : [inicio + FUNDIDO / 2, inicio + FUNDIDO, fin - FUNDIDO, fin - FUNDIDO / 2],
    esUltimo ? [0, 1, 1] : [0, 1, 1, 0]
  );
  const textoY = useTransform(progreso, [inicio + FUNDIDO / 2, inicio + FUNDIDO], [16, 0]);

  return (
    <motion.div style={{ opacity: opacidad }} className="absolute inset-0">
      <motion.img
        src={src}
        alt={texto}
        style={{ scale: escala, y: desplazamientoY }}
        className="h-full w-full object-cover select-none"
        draggable={false}
      />
      <motion.p
        style={{ opacity: textoOpacidad, y: textoY }}
        className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent px-5 pt-16 pb-6 text-center text-lg font-extrabold text-white md:text-2xl"
      >
        {texto}
      </motion.p>
    </motion.div>
  );
}

export default function JugadaScroll() {
  const contenedorRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: contenedorRef,
    offset: ["start start", "end end"],
  });

  const barra = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <section ref={contenedorRef} className="relative h-[500vh] bg-[#060d1f]">
      {/* Pantalla fija mientras dura el recorrido del scroll */}
      <div className="sticky top-0 flex h-screen w-full flex-col items-center justify-center overflow-hidden px-4">
        <div className="mb-4 text-center">
          <span className="text-xs font-bold tracking-widest text-blue-400 uppercase">
            Haz scroll para ver la jugada
          </span>
          <h2 className="text-2xl font-extrabold text-white md:text-4xl">
            El amague en el área
          </h2>
        </div>

        {/* Marco: todos los cuadros apilados (se precargan juntos, sin parpadeo) */}
        <div
          className="relative h-[70vh] max-w-[92vw] overflow-hidden rounded-2xl border border-white/15 shadow-2xl"
          style={{ aspectRatio: "880 / 980" }}
        >
          {CUADROS.map((c, i) => (
            <Cuadro key={c.src} indice={i} src={c.src} texto={c.texto} progreso={scrollYProgress} />
          ))}

          {/* Barra de progreso de la jugada */}
          <div className="absolute inset-x-0 top-0 h-1 bg-white/10">
            <motion.div style={{ width: barra }} className="h-full bg-blue-400" />
          </div>
        </div>
      </div>
    </section>
  );
}
