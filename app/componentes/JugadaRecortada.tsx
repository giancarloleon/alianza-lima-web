"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

/*
  Responsive: todas las medidas van en "em". El escenario fija
  font-size = min(1.2vh, 2.2vw), así jugadores, balón y distancias
  escalan juntos y el balón siempre cae en los pies, en cualquier pantalla.
  Los recorridos de ±150em quedan fuera de pantalla incluso en monitores ultrawide.
*/

// Momento en que el balón llega a los pies del jugador de Alianza
const RECEPCION = 0.6;

export default function JugadaRecortada() {
  const seccionRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: seccionRef,
    offset: ["start start", "end end"],
  });

  // 1. Alianza (34): casi quieto en el centro esperando el pase
  const alianzaX = useTransform(scrollYProgress, [0, RECEPCION, 1], ["1em", "0em", "-2em"]);
  const alianzaRotate = useTransform(scrollYProgress, [0, RECEPCION, 1], [2, 0, -3]);

  // 2. Balón: entra rodando desde fuera del extremo derecho y se queda en los pies del Alianza
  const balonX = useTransform(scrollYProgress, [0, RECEPCION, 1], ["100em", "1em", "-1em"]);
  const balonRotate = useTransform(scrollYProgress, [0, RECEPCION, 1], [0, -900, -960]);

  // 3. Crema (5): cruza de largo desde fuera del extremo derecho hasta salir por el izquierdo,
  // alejándose (más chico) por detrás del Alianza
  const cremaX = useTransform(scrollYProgress, [0, 1], ["150em", "-150em"]);
  const cremaY = useTransform(scrollYProgress, [0, 0.5, 1], ["0em", "-1em", "-2em"]);
  const cremaScale = useTransform(scrollYProgress, [0, 0.5, 0.8], [1.0, 0.8, 0.6]);

  return (
    <section ref={seccionRef} className="relative h-[300vh] w-full">
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* Escenario: 1em = min(1.2vh, 2.2vw) */}
        <div className="relative h-full w-full" style={{ fontSize: "min(1.2vh, 2.2vw)" }}>
          {/* Línea de piso: todo se apoya aquí */}
          <div className="absolute inset-x-0 bottom-[18%]">
            {/* CAPA 1 - ATRÁS: Crema (5) */}
            <motion.div
              style={{ x: cremaX, y: cremaY, scale: cremaScale }}
              className="absolute bottom-0 left-1/2 z-20 origin-bottom"
            >
              <img
                src="/jugada/benedeto.png"
                alt="Defensor crema pasando de largo"
                draggable={false}
                className="h-[32em] w-auto max-w-none -translate-x-1/2 object-contain select-none drop-shadow-[0_2em_2.5em_rgba(0,0,0,0.9)]"
              />
            </motion.div>

            {/* CAPA 2 - Balón (apoyado a la altura de los botines) */}
            <motion.img
              src="/jugada/trionda.webp"
              alt="Balón de fútbol"
              draggable={false}
              style={{ x: balonX, rotate: balonRotate }}
              className="absolute bottom-[4.8em] left-1/2 z-30 -ml-[2.25em] h-[4.5em] w-[4.5em] object-contain select-none drop-shadow-[0_1em_1em_rgba(0,0,0,0.9)]"
            />

            {/* CAPA 3 - DELANTE: Alianza (34) */}
            <motion.div
              style={{ x: alianzaX, rotate: alianzaRotate }}
              className="absolute bottom-0 left-1/2 z-40 origin-bottom"
            >
              <img
                src="/jugada/paolo.png"
                alt="Jugador blanquiazul enganchando"
                draggable={false}
                className="h-[34em] w-auto max-w-none -translate-x-1/2 object-contain select-none drop-shadow-[0_2em_2.5em_rgba(0,0,0,0.85)]"
              />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
