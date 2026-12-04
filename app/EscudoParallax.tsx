'use client';

import { MotionConfig, motion, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion';
import { useRef } from 'react';
import Image from 'next/image';
import SeparadorDiagonal from './SeparadorDiagonal';

type Punto = [number, number];

type Detalle = {
  titulo: string;
  texto: string;
  lado: 'izq' | 'der';
  y: number; // centro vertical de la tarjeta (% de la caja del escudo)
  rango: [number, number]; // tramo del scroll en que aparece (0 a 1)
  /**
   * Una sola flecha continua, en coordenadas del escudo (0–100 sobre su caja cuadrada).
   * Primer punto: borde de la tarjeta (±110). Puntos intermedios: codos. Último: la punta.
   */
  flecha: Punto[];
};

/*
  La imagen (1920×2440) se dibuja con object-contain en una caja cuadrada:
  ocupa el 100% del alto y ~78,7% del ancho (margen lateral ~10,7%).
  Las coordenadas de abajo ya están convertidas a % de esa caja.
*/
const detalles: Detalle[] = [
  {
    titulo: 'Sport Alianza',
    texto:
      'Así nació el club el 15 de febrero de 1901. Según la tradición, el nombre viene del stud «Alianza» de Augusto B. Leguía.',
    lado: 'izq',
    y: 26,
    rango: [0.12, 0.26],
    // sube por fuera del escudo y entra hasta la palabra "ALIANZA"
    flecha: [[-10, 30], [3, 30], [3, 7], [18.5, 7]],
  },
  {
    titulo: 'Las 3 Coronas',
    texto:
      'En honor a Lima, nombrada «Ciudad de los Reyes»: su escudo de 1537 lleva tres coronas por los Reyes Magos.',
    lado: 'der',
    y: 48,
    rango: [0.28, 0.42],
    // sube por fuera, cruza bajo la corona derecha (sobre "LIMA") y baja hasta la corona central
    flecha: [[110, 48], [97, 48], [97, 26.3], [58.5, 26.3], [55.2, 29.4]],
  },
  {
    titulo: 'La Estrella',
    texto:
      'También tomada del escudo de Lima: es la estrella que guió a los Reyes Magos.',
    lado: 'der',
    y: 6,
    rango: [0.44, 0.58],
    // baja por fuera, entra por encima de la corona derecha y remata en la estrella
    flecha: [[110, 8], [100, 8], [100, 15], [58, 15], [55, 18.3]],
  },
  {
    titulo: 'Las Franjas',
    texto:
      'Las barras azules sobre fondo blanco representan el blanquiazul, los colores que identifican al club.',
    lado: 'izq',
    y: 72,
    rango: [0.6, 0.74],
    // baja por fuera, pasa bajo "CLUB" y llega a la primera franja azul
    flecha: [[-10, 66], [4, 66], [4, 75], [32.2, 75]],
  },
];

/** Convierte la polilínea en un path con los codos ligeramente redondeados. */
function trazarRuta(pts: Punto[], radio = 1.6): string {
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i - 1];
    const [bx, by] = pts[i];
    const [cx, cy] = pts[i + 1];
    const l1 = Math.hypot(bx - ax, by - ay);
    const l2 = Math.hypot(cx - bx, cy - by);
    const r = Math.min(radio, l1 / 2, l2 / 2);
    const p1x = bx - ((bx - ax) / l1) * r;
    const p1y = by - ((by - ay) / l1) * r;
    const p2x = bx + ((cx - bx) / l2) * r;
    const p2y = by + ((cy - by) / l2) * r;
    d += ` L ${p1x} ${p1y} Q ${bx} ${by} ${p2x} ${p2y}`;
  }
  const [ux, uy] = pts[pts.length - 1];
  return `${d} L ${ux} ${uy}`;
}

/* ---------- Campo de estrellas determinista (sin Math.random: evita hidratación rota) ---------- */
type Estrella = { x: number; y: number; r: number; o: number };

function generarEstrellas(cantidad: number, semilla: number): Estrella[] {
  let s = semilla;
  const sig = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
  const redondear = (n: number) => Math.round(n * 100) / 100;
  return Array.from({ length: cantidad }, () => ({
    x: redondear(sig() * 100),
    y: redondear(sig() * 100),
    r: redondear(0.6 + sig() * 1.6),
    o: redondear(0.25 + sig() * 0.6),
  }));
}

const CAPAS_ESTRELLAS = [
  { estrellas: generarEstrellas(46, 11), recorrido: 60 },
  { estrellas: generarEstrellas(30, 37), recorrido: 140 },
  { estrellas: generarEstrellas(18, 73), recorrido: 260 },
];

function CapaEstrellas({
  estrellas,
  recorrido,
  progreso,
}: {
  estrellas: Estrella[];
  recorrido: number;
  progreso: MotionValue<number>;
}) {
  const y = useTransform(progreso, [0, 1], [0, -recorrido]);
  return (
    <motion.div aria-hidden style={{ y }} className="pointer-events-none absolute inset-x-0 -top-[10%] h-[120%]">
      {estrellas.map((e, i) => (
        <span
          key={i}
          className="absolute rounded-full bg-night-ink"
          style={{
            left: `${e.x}%`,
            top: `${e.y}%`,
            width: `${e.r}px`,
            height: `${e.r}px`,
            opacity: e.o,
          }}
        />
      ))}
    </motion.div>
  );
}

/* ---------- Detalle con flechas (escritorio ≥ lg) ---------- */
function FlechaDetalle({
  puntos,
  progreso,
  rango,
}: {
  puntos: Punto[];
  progreso: MotionValue<number>;
  rango: [number, number];
}) {
  const [ini, fin] = rango;
  const trazo = useTransform(progreso, [ini + 0.04, fin + 0.08], [0, 1]);
  const opacidadPunta = useTransform(progreso, [fin + 0.05, fin + 0.09], [0, 1]);
  const opacidadLinea = useTransform(progreso, [ini, ini + 0.04], [0, 1]);

  // La punta se orienta según el último tramo.
  // La caja es cuadrada, así que el ángulo en % coincide con el real.
  const [x1, y1] = puntos[puntos.length - 1];
  const [cx, cy] = puntos[puntos.length - 2];
  const rad = Math.atan2(y1 - cy, x1 - cx);
  const angulo = (rad * 180) / Math.PI;

  // La línea termina un poco antes para que el remate redondeado no asome por delante de la punta.
  const recorteFinal = 0.8;
  const ruta: Punto[] = [
    ...puntos.slice(0, -1),
    [x1 - Math.cos(rad) * recorteFinal, y1 - Math.sin(rad) * recorteFinal],
  ];
  const d = trazarRuta(ruta);
  const [x0, y0] = puntos[0];

  // Unidades del viewBox (100 = lado del escudo, 352–448 px en escritorio): 0,55 ≈ 2–2,5 px.
  return (
    <>
      <motion.svg
        aria-hidden
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full overflow-visible"
        style={{ opacity: opacidadLinea, filter: 'drop-shadow(0 0 4px rgba(var(--glow), 0.95))' }}
      >
        {/* Contorno oscuro: separa la línea del blanco del escudo */}
        <motion.path
          d={d}
          fill="none"
          stroke="#0b1530"
          strokeOpacity={0.55}
          strokeWidth={1.3}
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ pathLength: trazo }}
        />
        <motion.path
          d={d}
          fill="none"
          stroke="var(--accent-n)"
          strokeWidth={0.55}
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ pathLength: trazo }}
        />
        {/* Punto de salida en el borde de la tarjeta */}
        <circle cx={x0} cy={y0} r={0.8} fill="var(--accent-n)" stroke="#0b1530" strokeWidth={0.3} />
      </motion.svg>
      <motion.div
        aria-hidden
        className="absolute h-0 w-0"
        style={{ left: `${x1}%`, top: `${y1}%`, rotate: angulo, opacity: opacidadPunta }}
      >
        {/* Triángulo cuya punta queda exactamente sobre el detalle */}
        <span
          className="absolute right-0 top-[-6px] block h-0 w-0 border-y-[6px] border-l-[11px] border-y-transparent border-l-accent-n"
          style={{
            filter:
              'drop-shadow(0 0 1.5px rgba(11, 21, 48, 0.9)) drop-shadow(0 0 4px rgba(var(--glow), 0.95))',
          }}
        />
      </motion.div>
    </>
  );
}

function DetalleEscritorio({ d, progreso }: { d: Detalle; progreso: MotionValue<number> }) {
  const [ini, fin] = d.rango;
  const izq = d.lado === 'izq';

  const opacidad = useTransform(progreso, [ini, fin], [0, 1]);
  const desplazamiento = useTransform(progreso, [ini, fin], [izq ? -30 : 30, 0]);

  return (
    <>
      <FlechaDetalle puntos={d.flecha} progreso={progreso} rango={d.rango} />

      {/* Tarjeta: su borde interior coincide con el inicio de la flecha (±110%) */}
      <div
        className="absolute w-[220px] xl:w-[250px]"
        style={{
          top: `${d.y}%`,
          transform: 'translateY(-50%)',
          ...(izq ? { right: '110%' } : { left: '110%' }),
        }}
      >
        <motion.div
          style={{ opacity: opacidad, x: desplazamiento }}
          className={`vidrio-noche rounded-xl px-4 py-3 ${izq ? 'text-right' : 'text-left'}`}
        >
          <h4 className="font-display text-2xl font-bold uppercase tracking-wide text-night-ink">
            {d.titulo}
          </h4>
          <p className="text-sm text-night-muted">{d.texto}</p>
        </motion.div>
      </div>
    </>
  );
}

/* ---------- Detalle apilado (móvil y tablet < lg) ---------- */
function DetalleMovil({ d, progreso }: { d: Detalle; progreso: MotionValue<number> }) {
  const [ini, fin] = d.rango;
  const opacidad = useTransform(progreso, [ini, fin], [0, 1]);
  const subida = useTransform(progreso, [ini, fin], [24, 0]);

  return (
    <motion.div
      style={{ opacity: opacidad, y: subida }}
      className="vidrio-noche rounded-xl border-l-4 border-l-accent-n px-4 py-2.5 text-left"
    >
      <h4 className="font-display text-xl font-bold uppercase tracking-wide text-night-ink">
        {d.titulo}
      </h4>
      <p className="text-xs leading-snug text-night-muted">{d.texto}</p>
    </motion.div>
  );
}

export default function EscudoParallax() {
  const ref = useRef<HTMLElement>(null);

  // Sección alta + contenedor sticky: el escudo queda fijo mientras se recorre el scroll.
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });

  // Telón oscuro que se disuelve al entrar
  const telon = useTransform(p, [0, 0.12], [1, 0]);

  // Escudo: de borroso/girado a nítido, luego leve zoom
  const escala = useTransform(p, [0, 0.3, 1], [0.7, 1, 1.1]);
  const giro = useTransform(p, [0, 0.3], [-55, 0]);
  const desenfoque = useTransform(p, [0, 0.28], [18, 0]);
  const filtro = useTransform(desenfoque, (b) => `blur(${b}px) drop-shadow(0 0 50px rgba(var(--glow), 0.35))`);
  const opacidadEscudo = useTransform(p, [0, 0.15], [0, 1]);

  const giroExterior = useTransform(p, [0, 1], [0, 140]);
  const giroInterior = useTransform(p, [0, 1], [0, -100]);
  const resplandor = useTransform(p, [0, 0.5, 1], [0.3, 1, 0.6]);

  // Título revelado con máscara (clip-path) guiada por el scroll
  const recorte = useTransform(p, [0.02, 0.2], ['inset(0 100% 0 0)', 'inset(0 0% 0 0)']);
  const subidaTitulo = useTransform(p, [0.02, 0.2], [20, 0]);

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="elescudo"
        ref={ref}
        className="relative h-[240vh] bg-night-deep font-body text-night-ink"
      >
        <SeparadorDiagonal color="night-deep" lado="izq" />

        <div className="sticky top-0 flex h-screen items-center justify-center overflow-hidden">
          {/* Fondo base + estrellas en 3 capas */}
          <div aria-hidden className="absolute inset-0 bg-night" />
          {CAPAS_ESTRELLAS.map((c, i) => (
            <CapaEstrellas key={i} estrellas={c.estrellas} recorrido={c.recorrido} progreso={p} />
          ))}

          <motion.div
            aria-hidden
            style={{
              opacity: resplandor,
              background:
                'radial-gradient(55% 50% at 50% 50%, rgba(var(--glow),0.24), transparent 70%)',
            }}
            className="pointer-events-none absolute inset-0"
          />
          <div
            aria-hidden
            className="textura-ruido pointer-events-none absolute inset-0 opacity-[0.05] mix-blend-screen"
          />

          {/* Anillos */}
          <motion.div
            aria-hidden
            style={{ rotate: giroExterior }}
            className="absolute h-[21rem] w-[21rem] rounded-full border border-dashed border-night-line md:h-[34rem] md:w-[34rem]"
          />
          <motion.div
            aria-hidden
            style={{ rotate: giroInterior }}
            className="absolute h-[16rem] w-[16rem] rounded-full border border-sec-n/30 md:h-[26rem] md:w-[26rem]"
          />

          {/* Título */}
          <div className="absolute inset-x-0 top-20 z-20 px-6 text-center md:top-24">
            <p className="mb-2 inline-flex items-center gap-3 font-display text-sm font-semibold uppercase tracking-[0.35em] text-sec-n">
              <span className="h-px w-8 bg-sec-n" />
              Símbolos
              <span className="h-px w-8 bg-sec-n" />
            </p>
            <motion.h2
              style={{ clipPath: recorte, y: subidaTitulo }}
              className="font-display text-4xl font-extrabold uppercase leading-none tracking-wide md:text-6xl"
            >
              El <span className="text-accent-n">Escudo</span>
            </motion.h2>
          </div>

          {/* Escudo + detalles de escritorio (comparten caja para que las flechas apunten con precisión) */}
          <div className="relative z-10 -mt-20 h-52 w-52 md:h-[22rem] md:w-[22rem] lg:mt-0 xl:h-[28rem] xl:w-[28rem]">
            <motion.div
              style={{ scale: escala, rotateY: giro, opacity: opacidadEscudo, transformPerspective: 1000 }}
              className="absolute inset-0"
            >
              <motion.div style={{ filter: filtro }} className="relative h-full w-full">
                <Image
                  src="/escudo.webp"
                  alt="Escudo del Club Alianza Lima"
                  fill
                  sizes="(min-width: 1280px) 448px, (min-width: 768px) 352px, 208px"
                  className="object-contain"
                />
              </motion.div>
            </motion.div>

            {/* Detalles: escritorio (escalan junto al escudo, sin el giro 3D) */}
            <motion.div
              style={{ scale: escala }}
              className="pointer-events-none absolute inset-0 z-20 hidden lg:block"
            >
              {detalles.map((d) => (
                <DetalleEscritorio key={d.titulo} d={d} progreso={p} />
              ))}
            </motion.div>
          </div>

          {/* Detalles: móvil / tablet */}
          <div className="absolute inset-x-4 bottom-8 z-20 mx-auto grid max-w-md gap-2.5 lg:hidden">
            {detalles.map((d) => (
              <DetalleMovil key={d.titulo} d={d} progreso={p} />
            ))}
          </div>

          {/* Telón de entrada */}
          <motion.div
            aria-hidden
            style={{ opacity: telon }}
            className="pointer-events-none absolute inset-0 z-30 bg-night-deep"
          />
        </div>
      </section>
    </MotionConfig>
  );
}
