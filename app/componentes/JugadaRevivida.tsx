"use client";

import { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";

/*
  La jugada revivida con recortes PNG (public/jugada/revivida).
  Todas las medidas van en "em": el escenario fija font-size = min(1vh, 1vw),
  así 1em escala igual en escritorio y en móvil.

  Línea de tiempo (progreso del scroll 0 → 1):
    0.00 – 0.22  El 34 conduce con el crema encima; el arquero espera
    0.22 – 0.45  El crema se barre y pasa de largo; el 34 se lleva el balón hacia atrás (amague)
    0.45 – 0.68  El arquero sale a tapar; el 34 se perfila
    0.68 – 1.00  Remate cruzado y ¡gol!
*/

const FUNDIDO = 0.02; // cambio de pose (casi instantáneo, como fotogramas)

// Opacidad de una pose visible solo dentro de [ini, fin]
function useVentana(p: MotionValue<number>, ini: number, fin: number) {
  // Framer exige que todos los puntos del rango estén dentro de [0, 1]
  const desde = ini <= 0 ? [0, 0] : [Math.max(0, ini - FUNDIDO), ini];
  const hasta = fin >= 1 ? [1, 1] : [fin, Math.min(1, fin + FUNDIDO)];
  const valoresDesde = ini <= 0 ? [1, 1] : [0, 1];
  const valoresHasta = fin >= 1 ? [1, 1] : [1, 0];
  return useTransform(p, [...desde, ...hasta], [...valoresDesde, ...valoresHasta]);
}

function Pose({
  p,
  src,
  alt,
  alto,
  ini,
  fin,
  dx = 0,
  sombra = "drop-shadow-[0_2em_2.5em_rgba(0,0,0,0.85)]",
}: {
  p: MotionValue<number>;
  src: string;
  alt: string;
  alto: number; // em
  ini: number;
  fin: number;
  dx?: number; // ajuste fino horizontal de la pose, en em
  sombra?: string;
}) {
  const opacidad = useVentana(p, ini, fin);
  return (
    <motion.img
      src={src}
      alt={alt}
      draggable={false}
      style={{
        opacity: opacidad,
        height: `${alto}em`,
        transform: `translateX(calc(-50% + ${dx}em))`,
      }}
      className={`absolute bottom-0 left-0 w-auto max-w-none object-contain select-none ${sombra}`}
    />
  );
}

export default function JugadaRevivida() {
  const seccionRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: p } = useScroll({
    target: seccionRef,
    offset: ["start start", "end end"],
  });

  // ---------- Alianza (34) ----------
  const paoloX = useTransform(p, [0, 0.22, 0.45, 0.68, 1], ["10em", "8em", "20em", "22em", "18em"]);

  // ---------- Crema (5): marca y luego se barre de largo hacia la izquierda ----------
  const cremaX = useTransform(p, [0, 0.22, 0.45], ["38em", "34em", "-150em"]);
  const cremaY = useTransform(p, [0, 0.22, 0.45], ["0em", "0em", "4em"]);
  const cremaRotate = useTransform(p, [0, 0.22, 0.45], [0, -4, -14]);
  const cremaScale = useTransform(p, [0, 0.22, 0.45], [1, 0.95, 0.75]);

  // ---------- Arquero: atrás, a la izquierda (más lejos = más chico) ----------
  const arqueroX = useTransform(p, [0, 0.45, 0.68, 1], ["-62em", "-58em", "-38em", "-34em"]);

  // ---------- Balón suelto (en la pose 1 el balón ya viene pegado al pie) ----------
  const balonOpacidad = useTransform(p, [0.21, 0.22], [0, 1]);
  const balonX = useTransform(
    p,
    [0.22, 0.42, 0.68, 0.74, 1],
    ["-3em", "38em", "39em", "-60em", "-190em"]
  );
  const balonY = useTransform(p, [0.22, 0.68, 0.74, 1], ["0em", "0em", "-6em", "-9em"]);
  const balonRotate = useTransform(p, [0.22, 0.42, 0.68, 1], [0, 540, 560, -400]);

  // ---------- Textos ----------
  const golOpacidad = useTransform(p, [0.84, 0.9], [0, 1]);
  const golScale = useTransform(p, [0.84, 0.92], [0.6, 1]);
  const t1 = useVentana(p, 0, 0.2);
  const t2 = useVentana(p, 0.24, 0.43);
  const t3 = useVentana(p, 0.47, 0.66);

  return (
    <section ref={seccionRef} className="relative h-[500vh] w-full">
      <div className="sticky top-0 flex h-screen w-full items-center justify-center overflow-hidden">
        {/* Escenario: 1em = min(1vh, 1vw) */}
        <div className="relative h-full w-full" style={{ fontSize: "min(1vh, 1vw)" }}>
          {/* Narración */}
          <div className="pointer-events-none absolute inset-x-0 top-[17%] z-50 flex justify-center text-[max(14px,2.6em)] font-extrabold text-white">
            {[
              { o: t1, texto: "El 34 conduce con la marca encima" },
              { o: t2, texto: "El crema se barre… y pasa de largo" },
              { o: t3, texto: "Sale el arquero: se perfila" },
            ].map(({ o, texto }) => (
              <motion.p
                key={texto}
                style={{ opacity: o }}
                className="absolute rounded-full bg-[#0a1f44]/90 px-[1.2em] py-[0.4em] whitespace-nowrap shadow-lg"
              >
                {texto}
              </motion.p>
            ))}
          </div>

          {/* Línea de piso: todo se apoya aquí */}
          <div className="absolute inset-x-0 bottom-[20%]">
            {/* CAPA 1 – ATRÁS: Arquero */}
            <motion.div style={{ x: arqueroX, scale: 0.85 }} className="absolute bottom-[3em] left-1/2 z-10 origin-bottom">
              <Pose p={p} src="/jugada/revivida/arquero-2.webp" alt="Arquero esperando" alto={26} ini={0} fin={0.47} />
              <Pose p={p} src="/jugada/revivida/arquero-4.webp" alt="Arquero saliendo a tapar" alto={36} ini={0.47} fin={0.72} />
              <Pose p={p} src="/jugada/revivida/arquero-5.webp" alt="Arquero vencido en el piso" alto={30} ini={0.72} fin={1} />
            </motion.div>

            {/* CAPA 2 – Crema (5) */}
            <motion.div
              style={{ x: cremaX, y: cremaY, rotate: cremaRotate, scale: cremaScale }}
              className="absolute bottom-0 left-1/2 z-20 origin-bottom"
            >
              <Pose p={p} src="/jugada/revivida/crema-barrida.webp" alt="Defensor crema barriéndose" alto={40} ini={0} fin={1} />
            </motion.div>

            {/* CAPA 3 – Alianza (34) */}
            <motion.div style={{ x: paoloX }} className="absolute bottom-0 left-1/2 z-30">
              <Pose p={p} src="/jugada/revivida/paolo-1.webp" alt="El 34 conduciendo el balón" alto={40} ini={0} fin={0.22} />
              <Pose p={p} src="/jugada/revivida/paolo-3.webp" alt="El 34 se lleva el balón" alto={39} ini={0.22} fin={0.47} />
              <Pose p={p} src="/jugada/revivida/paolo-4.webp" alt="El 34 se perfila para rematar" alto={46} ini={0.47} fin={0.68} />
              <Pose p={p} src="/jugada/revivida/paolo-remate.webp" alt="El 34 remata" alto={42} ini={0.68} fin={1} />
            </motion.div>

            {/* CAPA 4 – Balón */}
            <motion.img
              src="/jugada/revivida/balon.webp"
              alt="Balón"
              draggable={false}
              style={{ x: balonX, y: balonY, rotate: balonRotate, opacity: balonOpacidad }}
              className="absolute bottom-0 left-1/2 z-40 h-[6.5em] w-[6.5em] -ml-[3.25em] object-contain select-none drop-shadow-[0_1em_1em_rgba(0,0,0,0.9)]"
            />
          </div>

          {/* ¡GOL! */}
          <motion.p
            style={{ opacity: golOpacidad, scale: golScale }}
            className="pointer-events-none absolute inset-x-0 top-[16%] z-50 text-center text-[14em] leading-none font-black tracking-tight text-white [-webkit-text-stroke:0.035em_#0a1f44] drop-shadow-[0_0.06em_0.12em_rgba(0,0,0,0.6)]"
          >
            ¡GOL!
          </motion.p>
        </div>
      </div>
    </section>
  );
}
