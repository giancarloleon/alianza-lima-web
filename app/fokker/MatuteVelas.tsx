'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { ULTIMO_ONCE } from '../datos/club';
import Llama from './Llama';

/*
  Matute de noche, en vertical y en contrapicado: la cámara está baja, detrás
  del arco propio; la cancha se aleja hacia arriba y las torres de luz se elevan
  por encima del encuadre. Sobre el césped, 11 velas en la formación del último
  once de los Potrillos (ver ULTIMO_ONCE en datos/club.ts).
*/

const W = 300;
const H = 500;

// Proyección en perspectiva: u 0→1 (ancho), v 0→1 (largo, desde el arco propio)
const ANCHO_CERCA = 262;
const Y_CERCA = 462;
const PROFUNDIDAD = 1.35; // el fondo se ve 1/(1+1,35) ≈ 43 % del ancho cercano
const HORIZONTE = -36;

function z(v: number) {
  return 1 + v * PROFUNDIDAD;
}
function proyectar(u: number, v: number): [number, number] {
  const k = 1 / z(v);
  return [W / 2 + (u - 0.5) * ANCHO_CERCA * k, HORIZONTE + (Y_CERCA - HORIZONTE) * k];
}
const pt = (u: number, v: number) => proyectar(u, v).map((n) => n.toFixed(1)).join(',');
const poligono = (pts: [number, number][]) => pts.map(([u, v]) => pt(u, v)).join(' ');
const linea = (pts: [number, number][]) => 'M' + pts.map(([u, v]) => pt(u, v)).join(' L');

// Medidas reglamentarias (105 × 68 m) convertidas a u/v
const AREA_U = 40.3 / 68 / 2;
const AREA_V = 16.5 / 105;
const CHICA_U = 18.3 / 68 / 2;
const CHICA_V = 5.5 / 105;
const CIRC_U = 9.15 / 68;
const CIRC_V = 9.15 / 105;

/* ---------- Aleatorio determinista (evita hidratación rota) ---------- */
function azar(semilla: number) {
  let s = semilla;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}
const r2 = (n: number) => Math.round(n * 10) / 10;

// Hinchada: puntos blancos y azules en las tribunas laterales y de fondo
const HINCHADA = (() => {
  const a = azar(19);
  const pts: { x: number; y: number; r: number; o: number; azul: boolean }[] = [];
  for (let i = 0; i < 520; i++) {
    const lado = a();
    let u: number, v: number;
    if (lado < 0.32) {
      u = -0.2 + a() * 0.17;
      v = -0.05 + a() * 1.17;
    } else if (lado < 0.64) {
      u = 1.03 + a() * 0.17;
      v = -0.05 + a() * 1.17;
    } else {
      u = -0.12 + a() * 1.24;
      v = 1.04 + a() * 0.22;
    }
    const [x, y] = proyectar(u, v);
    const k = 1 / z(Math.max(v, 0));
    pts.push({ x: r2(x), y: r2(y), r: r2(0.6 + k * 1.1), o: r2(0.35 + a() * 0.6), azul: a() < 0.3 });
  }
  return pts;
})();

// Luces de la ciudad tras el estadio
const CIUDAD = (() => {
  const a = azar(83);
  return Array.from({ length: 140 }, () => ({
    x: r2(a() * W),
    y: r2(6 + a() * 140),
    r: r2(0.3 + a() * 0.9),
    o: r2(0.2 + a() * 0.6),
    calida: a() < 0.55,
  }));
})();

// Franjas de césped (cortes de pasto)
const FRANJAS = Array.from({ length: 12 }, (_, i) => {
  const v0 = i / 12;
  const v1 = (i + 1) / 12;
  return { d: poligono([[0, v0], [1, v0], [1, v1], [0, v1]]), clara: i % 2 === 0 };
});

const CIRCULO = Array.from({ length: 49 }, (_, i) => {
  const t = (i / 48) * Math.PI * 2;
  return [0.5 + Math.cos(t) * CIRC_U, 0.5 + Math.sin(t) * CIRC_V] as [number, number];
});

// Torres de iluminación: base en (u, v) y altura en px de pantalla
const TORRES: { u: number; v: number; alto: number }[] = [
  { u: -0.1, v: 0.16, alto: 390 }, // cercanas: se elevan casi hasta el borde superior (contrapicado)
  { u: 1.1, v: 0.16, alto: 390 },
  { u: -0.22, v: 1.22, alto: 150 },
  { u: 1.22, v: 1.22, alto: 150 },
];

function Torre({ u, v, alto }: { u: number; v: number; alto: number }) {
  const [x, y] = proyectar(u, v);
  const k = 1 / z(Math.max(v, 0));
  const top = y - alto * k;
  const ancho = 26 * k;
  const ancho2 = 4 * k;
  return (
    <g>
      {/* haz de luz hacia la cancha */}
      <path
        d={`M${x - ancho / 2},${top} L${x + ancho / 2},${top} L${W / 2 + (x - W / 2) * 0.15},${proyectar(0.5, 0.55)[1]} Z`}
        fill="url(#mv-haz)"
        opacity="0.5"
      />
      <path
        d={`M${x - ancho2},${y} L${x - ancho2 * 0.4},${top} L${x + ancho2 * 0.4},${top} L${x + ancho2},${y} Z`}
        fill="#1a1d24"
      />
      <rect x={x - ancho / 2 - 4 * k} y={top - 18 * k} width={ancho + 8 * k} height={22 * k} rx={3 * k} fill="#fff" opacity="0.25" filter="url(#mv-brillo)" />
      <rect x={x - ancho / 2} y={top - 14 * k} width={ancho} height={14 * k} rx={1.5 * k} fill="#e9eefc" />
      {Array.from({ length: 4 }, (_, i) => (
        <line
          key={i}
          x1={x - ancho / 2 + ((i + 1) * ancho) / 5}
          x2={x - ancho / 2 + ((i + 1) * ancho) / 5}
          y1={top - 14 * k}
          y2={top}
          stroke="#9aa3b8"
          strokeWidth={0.6 * k}
        />
      ))}
    </g>
  );
}

export default function MatuteVelas({ encendida }: { encendida: boolean }) {
  const reducir = useReducedMotion();
  const [farIzq, farY] = proyectar(-0.2, 1.08);
  const [farDer] = proyectar(1.2, 1.08);

  return (
    <figure className="relative mx-auto w-full max-w-sm">
      <div className="relative aspect-[3/5] overflow-hidden rounded-[2rem] border border-white/10 bg-black shadow-[0_40px_120px_-40px_rgba(251,191,36,0.25)]">
        <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden>
          <defs>
            <linearGradient id="mv-cielo" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#020308" />
              <stop offset="0.35" stopColor="#0a0f1d" />
              <stop offset="0.6" stopColor="#111827" />
            </linearGradient>
            <linearGradient id="mv-haz" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f2f5ff" stopOpacity="0.35" />
              <stop offset="1" stopColor="#f2f5ff" stopOpacity="0" />
            </linearGradient>
            <radialGradient id="mv-bruma" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#dfe4f2" stopOpacity="0.28" />
              <stop offset="1" stopColor="#dfe4f2" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="mv-vineta" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0.7" stopColor="#000" stopOpacity="0" />
              <stop offset="1" stopColor="#000" stopOpacity="0.75" />
            </linearGradient>
            <filter id="mv-brillo" x="-100%" y="-100%" width="300%" height="300%">
              <feGaussianBlur stdDeviation="6" />
            </filter>
            <filter id="mv-difuso" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="12" />
            </filter>
          </defs>

          {/* Cielo y ciudad */}
          <rect width={W} height={H} fill="url(#mv-cielo)" />
          {CIUDAD.map((c, i) => (
            <circle key={i} cx={c.x} cy={c.y} r={c.r} fill={c.calida ? '#f6c27a' : '#dfe6ff'} opacity={c.o} />
          ))}

          {/* Tribuna de fondo */}
          <path
            d={`M${farIzq},${farY} L${farDer},${farY} L${farDer + 6},${farY - 52} L${farIzq - 6},${farY - 52} Z`}
            fill="#0e1220"
          />
          <line x1={farIzq - 6} x2={farDer + 6} y1={farY - 52} y2={farY - 52} stroke="#3b4256" strokeWidth="1.2" />

          {/* Tribunas laterales */}
          <polygon points={poligono([[-0.22, -0.1], [0, -0.1], [0, 1.06], [-0.22, 1.06]])} fill="#0c101c" />
          <polygon points={poligono([[1, -0.1], [1.22, -0.1], [1.22, 1.06], [1, 1.06]])} fill="#0c101c" />

          {/* Hinchada blanquiazul */}
          {HINCHADA.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r={p.r} fill={p.azul ? '#6f8fe8' : '#f4f6fb'} opacity={p.o} />
          ))}

          {/* Humo de bengalas */}
          <ellipse cx={W / 2} cy={farY - 40} rx="150" ry="55" fill="url(#mv-bruma)" filter="url(#mv-difuso)" />

          {/* Cancha */}
          <polygon points={poligono([[-0.03, -0.1], [1.03, -0.1], [1.03, 1.04], [-0.03, 1.04]])} fill="#12301d" />
          {FRANJAS.map((f, i) => (
            <polygon key={i} points={f.d} fill={f.clara ? '#2a5a35' : '#22492c'} />
          ))}

          {/* Líneas */}
          <g fill="none" stroke="#e9f1ea" strokeOpacity="0.8" strokeWidth="0.9" strokeLinejoin="round">
            <polygon points={poligono([[0, 0], [1, 0], [1, 1], [0, 1]])} />
            <path d={linea([[0, 0.5], [1, 0.5]])} />
            <path d={linea(CIRCULO)} />
            <path d={linea([[0.5 - AREA_U, 0], [0.5 - AREA_U, AREA_V], [0.5 + AREA_U, AREA_V], [0.5 + AREA_U, 0]])} />
            <path d={linea([[0.5 - AREA_U, 1], [0.5 - AREA_U, 1 - AREA_V], [0.5 + AREA_U, 1 - AREA_V], [0.5 + AREA_U, 1]])} />
            <path d={linea([[0.5 - CHICA_U, 0], [0.5 - CHICA_U, CHICA_V], [0.5 + CHICA_U, CHICA_V], [0.5 + CHICA_U, 0]])} />
            <path d={linea([[0.5 - CHICA_U, 1], [0.5 - CHICA_U, 1 - CHICA_V], [0.5 + CHICA_U, 1 - CHICA_V], [0.5 + CHICA_U, 1]])} />
          </g>
          <circle cx={proyectar(0.5, 0.5)[0]} cy={proyectar(0.5, 0.5)[1]} r="1.2" fill="#e9f1ea" />

          {/* Arco rival */}
          {(() => {
            const [x1, y1] = proyectar(0.5 - 7.32 / 68 / 2, 1);
            const [x2] = proyectar(0.5 + 7.32 / 68 / 2, 1);
            const alto = 11;
            return (
              <path
                d={`M${x1},${y1} V${y1 - alto} H${x2} V${y1}`}
                fill="none"
                stroke="#f4f6fb"
                strokeWidth="1.2"
              />
            );
          })()}

          {/* Torres de luz */}
          {TORRES.map((t, i) => (
            <Torre key={i} {...t} />
          ))}

          {/* Resplandor de las velas sobre el césped */}
          {ULTIMO_ONCE.map((j, i) => {
            const [x, y] = proyectar(j.u, j.v);
            const k = 1 / z(j.v);
            return (
              <motion.ellipse
                key={j.clave}
                cx={x}
                cy={y}
                rx={34 * k}
                ry={14 * k}
                fill="#fbbf24"
                filter="url(#mv-brillo)"
                initial={false}
                animate={{ opacity: encendida ? 0.55 : 0 }}
                transition={{ duration: reducir ? 0.2 : 1.2, delay: reducir ? 0 : 0.3 + i * 0.22 }}
              />
            );
          })}

          <rect width={W} height={H} fill="url(#mv-vineta)" />
        </svg>

        {/* Velas (HTML, para reutilizar la llama animada) */}
        <ul className="absolute inset-0">
          {ULTIMO_ONCE.map((j, i) => {
            const [x, y] = proyectar(j.u, j.v);
            const k = 1 / z(j.v);
            return (
              <li
                key={j.clave}
                className="absolute flex flex-col items-center"
                style={{
                  left: `${(x / W) * 100}%`,
                  top: `${(y / H) * 100}%`,
                  transform: `translate(-50%, -100%) scale(${(0.55 + k * 0.6).toFixed(3)})`,
                  transformOrigin: '50% 100%',
                }}
              >
                <Llama encendida={encendida} retraso={reducir ? 0 : 0.3 + i * 0.22} />
                <span
                  className={`mt-1 whitespace-nowrap rounded-full bg-black/55 px-2 py-0.5 font-display text-[11px] font-semibold uppercase tracking-wider transition-colors duration-1000 ${
                    encendida ? 'text-amber-100' : 'text-neutral-500'
                  }`}
                  style={{ transitionDelay: encendida && !reducir ? `${0.3 + i * 0.22}s` : '0s' }}
                >
                  {j.apellido}
                </span>
              </li>
            );
          })}
        </ul>

        <p className="absolute inset-x-0 top-5 text-center font-display text-xs uppercase tracking-[0.4em] text-white/60">
          Matute · Siempre presentes
        </p>
      </div>
      <figcaption className="mt-4 text-center text-sm text-neutral-500">
        Las velas forman el último once (Deportivo Pucallpa 0–1 Alianza Lima, 8/12/1987). Johnny Watson ingresó por Milton Cavero.
      </figcaption>
    </figure>
  );
}
