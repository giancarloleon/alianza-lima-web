'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { FOKKER, POTRILLOS } from '../datos/club';

/*
  Fondo inspirado en el Parque de la Memoria Blanquiazul (Ventanilla):
  dos bloques de concreto caravista cuyo vacío central dibuja una cruz.
  Bloque izquierdo: escudo grabado + nombres. Bloque derecho: «1987» en vertical.
  Las proporciones se tomaron de la foto de referencia (public/ideas/1.png).
*/

// Siluetas (unidades del viewBox)
const BLOQUE_IZQ = 'M12 295 H35 V92 H273 V245 H112 V295 H268 V830 H12 Z';
const BLOQUE_DER = 'M340 22 H548 V840 H336 V290 H505 V240 H340 Z';
// Vacío en forma de cruz (un poco más ancho que el hueco real, para que la luz desborde)
const CRUZ =
  'M262 0 H346 V236 H512 V302 H346 V880 H262 V302 H104 V236 H262 Z';

// Huecos de encofrado (pernos), como en el concreto real
const PERNOS: [number, number][] = [
  [60, 120], [160, 120], [250, 120], [60, 210], [160, 210], [250, 210],
  [30, 330], [140, 330], [250, 330], [30, 450], [250, 450], [30, 570],
  [140, 570], [250, 570], [30, 690], [250, 690], [30, 800], [140, 800], [250, 800],
  [365, 50], [450, 50], [530, 50], [365, 150], [450, 150], [530, 150], [530, 265],
  [360, 330], [530, 330], [360, 470], [530, 470], [360, 610], [530, 610],
  [360, 740], [530, 740], [450, 820],
];

// Juntas horizontales entre paños de concreto
const JUNTAS: [number, number, number][] = [
  [35, 273, 160],
  [12, 268, 520],
  [340, 548, 92],
  [336, 548, 435],
  [336, 548, 590],
];

const NOMBRES = [...POTRILLOS.map((p) => p.nombre), FOKKER.entrenador];

export default function FondoParqueMemoria({
  className = '',
  encuadre = 'meet',
}: {
  className?: string;
  /** meet: se ve el monumento completo · slice: llena el contenedor recortando */
  encuadre?: 'meet' | 'slice';
}) {
  const reducir = useReducedMotion();
  const anio = String(FOKKER.anio).split('');
  const mitad = Math.ceil(NOMBRES.length / 2);

  return (
    <svg
      aria-hidden
      viewBox="-20 0 648 880"
      preserveAspectRatio={`xMidYMid ${encuadre}`}
      className={className}
    >
      <defs>
        <linearGradient id="pm-concreto" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4d4d4f" />
          <stop offset="0.55" stopColor="#3a3a3c" />
          <stop offset="1" stopColor="#262628" />
        </linearGradient>
        <linearGradient id="pm-sombra-base" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.55" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.85" />
        </linearGradient>
        <radialGradient id="pm-halo" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="0.4" stopColor="#dfe6ff" stopOpacity="0.18" />
          <stop offset="1" stopColor="#dfe6ff" stopOpacity="0" />
        </radialGradient>

        {/* Textura de concreto: ruido fino recortado a la forma */}
        <filter id="pm-textura" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" result="ruido" />
          <feColorMatrix
            in="ruido"
            type="matrix"
            values="0 0 0 0 0.75  0 0 0 0 0.75  0 0 0 0 0.75  0 0 0 0.22 0"
            result="grano"
          />
          <feComposite in="grano" in2="SourceGraphic" operator="in" result="granoRecortado" />
          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="granoRecortado" />
          </feMerge>
        </filter>

        {/* Grabado: lo oscuro de la imagen se hunde en el concreto, lo blanco desaparece */}
        <filter id="pm-grabado" colorInterpolationFilters="sRGB">
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -0.3 -0.59 -0.11 0 1"
            result="tinta"
          />
          {/* respeta la transparencia de la imagen (fuera del escudo no hay grabado) */}
          <feComposite in="tinta" in2="SourceAlpha" operator="in" result="forma" />
          <feFlood floodColor="#18181a" floodOpacity="0.85" />
          <feComposite in2="forma" operator="in" result="hundido" />
          <feOffset in="forma" dx="1.2" dy="1.6" result="desplazado" />
          <feFlood floodColor="#8a8a8e" floodOpacity="0.35" />
          <feComposite in2="desplazado" operator="in" result="brillo" />
          <feMerge>
            <feMergeNode in="brillo" />
            <feMergeNode in="hundido" />
          </feMerge>
        </filter>

        <filter id="pm-luz" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
      </defs>

      {/* Luz que atraviesa la cruz */}
      <motion.g
        initial={reducir ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 3, delay: 0.4 }}
      >
        <ellipse cx="304" cy="270" rx="330" ry="360" fill="url(#pm-halo)" />
        <path d={CRUZ} fill="#f4f6ff" filter="url(#pm-luz)" />
        <path d={CRUZ} fill="#ffffff" opacity="0.9" />
      </motion.g>

      {/* Bloques de concreto */}
      <g filter="url(#pm-textura)">
        <path d={BLOQUE_IZQ} fill="url(#pm-concreto)" />
        <path d={BLOQUE_DER} fill="url(#pm-concreto)" />
      </g>

      {/* Aristas iluminadas por la cruz */}
      <g fill="none" stroke="#bfc5d6" strokeOpacity="0.35" strokeWidth="1.5">
        <path d="M273 92 V245 M268 295 V830 M112 245 V295" />
        <path d="M340 22 V240 M336 290 V840 M505 240 V290" />
      </g>

      {/* Juntas */}
      {JUNTAS.map(([x1, x2, y]) => (
        <g key={`${x1}-${y}`}>
          <line x1={x1} x2={x2} y1={y} y2={y} stroke="#1c1c1e" strokeWidth="1.6" />
          <line x1={x1} x2={x2} y1={y + 1.6} y2={y + 1.6} stroke="#6b6b70" strokeOpacity="0.4" />
        </g>
      ))}

      {/* Pernos */}
      {PERNOS.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x + 0.8} cy={y + 0.9} r="3.4" fill="#77777c" opacity="0.35" />
          <circle cx={x} cy={y} r="3.2" fill="#141416" />
        </g>
      ))}

      {/* Escudo grabado */}
      <image
        href="/escudo.webp"
        x="54"
        y="326"
        width="172"
        height="219"
        preserveAspectRatio="xMidYMid meet"
        filter="url(#pm-grabado)"
      />

      {/* Nombres grabados, en dos columnas */}
      <g
        fontFamily="var(--font-body)"
        fontSize="8.4"
        letterSpacing="0.6"
        style={{ textTransform: 'uppercase' }}
      >
        {NOMBRES.map((n, i) => {
          const col = i < mitad ? 0 : 1;
          const fila = col === 0 ? i : i - mitad;
          const x = col === 0 ? 30 : 150;
          const y = 590 + fila * 21;
          return (
            <g key={n}>
              <text x={x + 0.7} y={y + 0.9} fill="#7a7a80" fillOpacity="0.35">
                {n}
              </text>
              <text x={x} y={y} fill="#18181a" fillOpacity="0.9">
                {n}
              </text>
            </g>
          );
        })}
      </g>

      {/* 1987 en vertical */}
      <g fontFamily="var(--font-display)" fontWeight="700" fontSize="92" textAnchor="middle">
        {anio.map((d, i) => {
          const y = 410 + i * 128;
          return (
            <g key={i}>
              <text x={462 + 1.6} y={y + 2} fill="#7a7a80" fillOpacity="0.35">
                {d}
              </text>
              <text x={462} y={y} fill="#18181a" fillOpacity="0.9">
                {d}
              </text>
            </g>
          );
        })}
      </g>

      {/* Los bloques se funden con el negro hacia abajo */}
      <rect x="-20" y="0" width="648" height="880" fill="url(#pm-sombra-base)" />
    </svg>
  );
}
