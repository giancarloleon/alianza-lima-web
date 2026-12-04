'use client';

import { motion } from 'framer-motion';
import { useMemo } from 'react';
import {
  Capa,
  CoronaSVG,
  EscudoRayas,
  Estrella,
  FUENTE,
  Latido,
  Letrero,
  Lienzo,
  Multitud,
  Trazo,
  azar,
  r2,
  useLienzo,
  useUrl,
  Rostro,
  reposo,
  type PropsMural,
} from './kit';

/* ---------- piezas de esta sala ---------- */

function Vela({ x, y, retraso = 0 }: { x: number; y: number; retraso?: number }) {
  const { vivo } = useLienzo();
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-7" y="0" width="14" height="44" rx="2" fill="#f5efe0" />
      <motion.path
        d="M0 -26 C8 -14 7 -4 0 0 C-7 -4 -8 -14 0 -26 Z"
        fill="#ffcf4a"
        style={{ transformBox: 'fill-box', transformOrigin: 'bottom center' }}
        animate={vivo ? { scaleY: [1, 1.25, 0.9, 1.1, 1], rotate: [0, 4, -3, 2, 0] } : reposo({ scaleY: [1, 1.25, 0.9, 1.1, 1], rotate: [0, 4, -3, 2, 0] })}
        transition={vivo ? { duration: 1.3, repeat: Infinity, delay: retraso } : undefined}
      />
      <circle cx="0" cy="-12" r="22" fill="#ffcf4a" opacity="0.18" />
    </g>
  );
}

/** Rayos que giran lento detrás de la cruz. */
function Resplandor({ x, y, r, color }: { x: number; y: number; r: number; color: string }) {
  const { vivo } = useLienzo();
  return (
    <g transform={`translate(${x} ${y})`}>
      <motion.g animate={vivo ? { rotate: 360 } : reposo({ rotate: 360 })} transition={vivo ? { duration: 60, repeat: Infinity, ease: 'linear' } : undefined}>
        {Array.from({ length: 24 }, (_, i) => (
          <path key={i} d={`M0 0 L${-r * 0.06} ${-r} L${r * 0.06} ${-r} Z`} fill={color} opacity={i % 2 ? 0.35 : 0.6} transform={`rotate(${i * 15})`} />
        ))}
      </motion.g>
    </g>
  );
}

function ManosRezando({ x, y, s = 1, color = '#f4f0ff' }: { x: number; y: number; s?: number; color?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 -110 C-12 -100 -30 -60 -34 -20 C-38 20 -30 60 -10 90 L0 90 Z" fill={color} stroke="#2e1065" strokeWidth="4" />
      <path d="M0 -110 C12 -100 30 -60 34 -20 C38 20 30 60 10 90 L0 90 Z" fill={color} stroke="#2e1065" strokeWidth="4" />
      <path d="M-26 -30 h20 M-28 -6 h22 M-26 18 h20 M6 -30 h20 M6 -6 h22 M6 18 h20" stroke="#a78bfa" strokeWidth="3" />
      <path d="M-50 90 H50 L40 130 H-40 Z" fill={color} stroke="#2e1065" strokeWidth="4" />
      {/* rosario */}
      {Array.from({ length: 9 }, (_, i) => (
        <circle key={i} cx={-30 + i * 7.5} cy={60 + Math.sin(i / 1.4) * 14} r="3.5" fill="#2e1065" />
      ))}
    </g>
  );
}

/* =====================================================================
   SEÑOR DE LOS MILAGROS
   ===================================================================== */

export function SenorDeLosMilagros(p: PropsMural) {
  return (
    <Lienzo ancho={1200} alto={540} fondo="#2a1160" titulo="Señor de los Milagros. La fe de un pueblo" {...p}>
      <SenorInterior />
    </Lienzo>
  );
}
function SenorInterior() {
  const url = useUrl();
  const { id } = useLienzo();
  return (
    <>
      <defs>
        <radialGradient id={`${id}-moradoLuz`} cx="0.3" cy="0.4" r="0.7">
          <stop offset="0" stopColor="#8b5cf6" />
          <stop offset="1" stopColor="#2a1160" />
        </radialGradient>
        <path id={`${id}-arco`} d="M120 300 A 200 200 0 0 1 520 300" />
      </defs>
      <rect width="1200" height="540" fill={`url(#${id}-moradoLuz)`} />

      {/* estrella grande de fondo */}
      <Capa paso={0}>
        <Estrella x={70} y={470} r={110} fill="none" stroke="#e9defa" sw={6} />
        <path d="M0 120 L320 260 L0 330 Z" fill="#c026d3" opacity="0.35" />
      </Capa>

      {/* arco de piedra */}
      <Capa paso={0.6}>
        <path d="M100 540 V300 A220 220 0 0 1 540 300 V540 H470 V300 A150 150 0 0 0 170 300 V540 Z" fill="#f2eefb" stroke="#1e0b44" strokeWidth="6" />
        <path d="M130 300 A190 190 0 0 1 510 300" fill="none" stroke="#1e0b44" strokeWidth="56" />
        <text fontFamily={FUENTE.fileteado} fontSize="30" fill="#f2eefb" letterSpacing="3">
          <textPath href={`#${id}-arco`} startOffset="50%" textAnchor="middle">
            SEÑOR DE LOS MILAGROS
          </textPath>
        </text>
      </Capa>

      {/* resplandor + cruz */}
      <Capa paso={1.4}>
        <Resplandor x={320} y={260} r={150} color="#f0abfc" />
        <circle cx="320" cy="250" r="44" fill="none" stroke="#fde68a" strokeWidth="5" />
      </Capa>
      <Capa paso={2} desde="abajo">
        <rect x="300" y="190" width="40" height="350" fill="#3b1a7a" stroke="#14052e" strokeWidth="5" />
        <rect x="180" y="250" width="280" height="36" fill="#3b1a7a" stroke="#14052e" strokeWidth="5" />
        <rect x="282" y="150" width="76" height="34" fill="#e11d48" stroke="#14052e" strokeWidth="4" />
        <text x="320" y="176" textAnchor="middle" fontFamily={FUENTE.plantilla} fontSize="24" fill="#fff">
          INRI
        </text>
      </Capa>
      {/* ángeles: alas */}
      <Capa paso={2.6}>
        {[
          [205, 430, 1],
          [435, 430, -1],
        ].map(([x, y, sx], i) => (
          <Latido key={i} rotar={sx * 4} duracion={4} retraso={i}>
            <g transform={`translate(${x} ${y}) scale(${sx} 1)`}>
              <path d="M0 0 C-60 -40 -70 -110 -30 -150 C-30 -100 -10 -60 20 -30 Z" fill="#f0abfc" stroke="#4c1d95" strokeWidth="4" />
              <path d="M-12 -40 C-40 -70 -45 -100 -32 -125" stroke="#4c1d95" strokeWidth="3" fill="none" />
              <ellipse cx="16" cy="20" rx="20" ry="44" fill="#a855f7" stroke="#4c1d95" strokeWidth="4" />
              <circle cx="16" cy="-34" r="16" fill="#e9d5ff" stroke="#4c1d95" strokeWidth="4" />
            </g>
          </Latido>
        ))}
      </Capa>
      {/* velas */}
      <Capa paso={3}>
        {[200, 250, 390, 440].map((x, i) => (
          <Vela key={x} x={x} y={490} retraso={i * 0.3} />
        ))}
      </Capa>

      {/* derecha: la hinchada en morado */}
      <Capa paso={2.2}>
        <rect x="560" y="120" width="640" height="420" fill="#3a1d7a" />
        <Multitud x={590} y={420} ancho={600} filas={2} s={1.1} semilla={8} rayas={url('rayasMoradas')} pieles={['#c4b5fd', '#a78bfa', '#ddd6fe']} />
        {[640, 820, 1010, 1130].map((x, i) => (
          <Estrella key={x} x={x} y={170 + (i % 2) * 50} r={34} fill="none" stroke="#f4f0ff" sw={5} />
        ))}
      </Capa>
      <Capa paso={3} desde="escala">
        <CoronaSVG x={620} y={240} s={1.4} rot={-8} />
      </Capa>
      <Letrero paso={3.4} x={850} y={300} texto="La fe de" fuente="firma" tam={110} relleno={url('oro')} borde="#4a2f00" grosor={4} sombra={[{ dx: 0, dy: 6, color: '#1a0638' }]} rot={-6} />
      <Letrero paso={4} x={900} y={400} texto="un Pueblo" fuente="firma" tam={110} relleno={url('oro')} borde="#4a2f00" grosor={4} sombra={[{ dx: 0, dy: 6, color: '#1a0638' }]} rot={-6} />
      <Capa paso={4.6}>
        <path d="M640 470 L1080 430 L1090 485 L650 525 Z" fill="#f2eefb" stroke="#1e0b44" strokeWidth="4" />
        <text x="860" y="498" textAnchor="middle" fontFamily={FUENTE.plantilla} fontSize="36" fill="#1e0b44" transform="rotate(-5 860 498)" letterSpacing="4">
          ALIANZA LIMA
        </text>
      </Capa>
    </>
  );
}

/* =====================================================================
   LA FE DE UN PUEBLO
   ===================================================================== */

export function LaFeDeUnPueblo(p: PropsMural) {
  return (
    <Lienzo ancho={1200} alto={500} fondo="#2b1470" titulo="La fe de un pueblo. Alianza Lima 1901" {...p}>
      <FeInterior />
    </Lienzo>
  );
}
function FeInterior() {
  const url = useUrl();
  const { vivo } = useLienzo();
  return (
    <>
      {/* bandera blanca que cruza arriba */}
      <Capa paso={0}>
        <path d="M0 60 C200 20 380 120 620 50 L640 110 C420 170 200 80 0 130 Z" fill="#f2eefb" opacity="0.85" />
      </Capa>
      <Capa paso={0.5}>
        <Multitud x={20} y={380} ancho={1160} filas={2} s={1.2} semilla={14} rayas={url('rayasMoradas')} pieles={['#c4b5fd', '#a78bfa', '#ddd6fe']} />
        {[460, 760, 900, 1060].map((x, i) => (
          <Estrella key={x} x={x} y={90 + (i % 2) * 60} r={40} fill="none" stroke="#f4f0ff" sw={5} />
        ))}
        <Estrella x={660} y={150} r={28} fill="#f5c542" stroke="#6b4300" />
      </Capa>
      <Capa paso={1}>
        <ManosRezando x={1090} y={230} s={1.1} />
        <EscudoRayas x={1140} y={300} s={0.9} tinta="#2e1065" papel="#f4f0ff" />
      </Capa>
      <Letrero paso={1.6} x={1010} y={430} texto="1901" fuente="plantilla" tam={110} relleno="#f4f0ff" borde="#1e0b44" grosor={6} />

      <Capa paso={1.4} desde="escala">
        <CoronaSVG x={110} y={150} s={1.6} rot={-10} />
        <CoronaSVG x={880} y={190} s={1} rot={8} />
      </Capa>
      <Letrero paso={2} x={430} y={260} texto="La fe de" fuente="firma" tam={170} relleno={url('oro')} borde="#4a2f00" grosor={5} sombra={[{ dx: 0, dy: 8, color: '#14052e' }]} rot={-5} duracion={1.5} />
      <Letrero paso={3} x={640} y={370} texto="un Pueblo" fuente="firma" tam={150} relleno={url('oro')} borde="#4a2f00" grosor={5} sombra={[{ dx: 0, dy: 8, color: '#14052e' }]} rot={-5} duracion={1.5} />

      {/* cinta ALIANZA LIMA con corazón */}
      <Capa paso={4} desde="abajo">
        <path d="M170 440 L760 420 L765 480 L175 500 Z" fill="#f2eefb" stroke="#1e0b44" strokeWidth="4" />
        <text x="440" y="474" textAnchor="middle" fontFamily={FUENTE.plantilla} fontSize="40" fill="#1e0b44" letterSpacing="5" transform="rotate(-2 440 474)">
          ALIANZA LIMA
        </text>
        <motion.path
          d="M700 452 c-10 -16 -34 -6 -26 12 l26 22 l26 -22 c8 -18 -16 -28 -26 -12 Z"
          fill="#7c3aed"
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
          animate={vivo ? { scale: [1, 1.25, 1, 1.15, 1] } : reposo({ scale: [1, 1.25, 1, 1.15, 1] })}
          transition={vivo ? { duration: 1.2, repeat: Infinity } : undefined}
        />
      </Capa>
    </>
  );
}

/* =====================================================================
   CULTURA POPULAR
   Marco dorado de fileteado, letras turquesa y músicos de la tradición criolla.
   ===================================================================== */

function Musico({ x, y, s = 1, tipo }: { x: number; y: number; s?: number; tipo: 'guitarra' | 'cajon' | 'micro' | 'saludo' | 'ninguno' }) {
  const traje = '#1b2a6b';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-55 140 Q-60 20 -30 0 H30 Q60 20 55 140 Z" fill={traje} stroke="#0b0f2e" strokeWidth="4" />
      <path d="M-10 0 L0 40 L10 0 Z" fill="#f4f4f0" />
      <path d="M-6 6 L0 14 L6 6" stroke="#111" strokeWidth="5" />
      <Rostro x={0} y={-32} rx={28} ry={33} piel="#6b4128" sombra="#3a2216" luz="#f0abfc" pelo="#120b07" />
      {tipo === 'guitarra' && (
        <g transform="translate(-10 70) rotate(-30)">
          <rect x="30" y="-8" width="120" height="14" fill="#7c4a1e" />
          <circle cx="0" cy="0" r="38" fill="#c08457" stroke="#3b1f0b" strokeWidth="4" />
          <circle cx="30" cy="0" r="28" fill="#c08457" stroke="#3b1f0b" strokeWidth="4" />
          <circle cx="12" cy="0" r="10" fill="#3b1f0b" />
        </g>
      )}
      {tipo === 'cajon' && (
        <g>
          <rect x="-40" y="90" width="80" height="80" fill="#9a5b2b" stroke="#3b1f0b" strokeWidth="4" />
          <circle cx="0" cy="130" r="12" fill="#3b1f0b" />
        </g>
      )}
      {tipo === 'micro' && (
        <g>
          <path d="M40 40 L70 -10" stroke="#4a2c1a" strokeWidth="14" strokeLinecap="round" />
          <rect x="64" y="-30" width="14" height="26" rx="6" fill="#cbd5e1" stroke="#111" strokeWidth="3" />
        </g>
      )}
      {tipo === 'saludo' && <path d="M40 40 L70 -20" stroke="#4a2c1a" strokeWidth="14" strokeLinecap="round" />}
    </g>
  );
}

function Cantante({ x, y }: { x: number; y: number }) {
  const { vivo } = useLienzo();
  const brillos = useMemo(() => {
    const rnd = azar(5);
    return Array.from({ length: 55 }, () => ({ x: -70 + rnd() * 140, y: 20 + rnd() * 210, _d: rnd() }));
  }, []);
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-40 0 Q0 -16 40 0 L85 240 H-85 Z" fill="#dbe7ff" stroke="#3b4a8a" strokeWidth="4" />
      {/* los brillos titilan en 3 grupos (antes, uno por lentejuela) */}
      {[0, 1, 2].map((g) => (
        <motion.g
          key={g}
          animate={vivo ? { opacity: [0.2, 1, 0.2] } : reposo({ opacity: [0.2, 1, 0.2] })}
          transition={vivo ? { duration: 1.6, repeat: Infinity, delay: g * 0.53 } : undefined}
        >
          {brillos
            .filter((_, i) => i % 3 === g)
            .map((b, i) => (
              <circle key={i} cx={r2(b.x * (0.4 + b.y / 300))} cy={r2(b.y)} r="2.6" fill="#fff" />
            ))}
        </motion.g>
      ))}
      {/* peinado voluminoso */}
      {Array.from({ length: 10 }, (_, i) => (
        <circle key={i} cx={-36 + i * 8} cy={-62 + Math.abs(i - 4.5) * 3} r="15" fill="#120b07" />
      ))}
      <Rostro x={0} y={-34} rx={28} ry={33} piel="#6b4128" sombra="#3a2216" luz="#f0abfc" pelo="#120b07" sonrisa />
      <path d="M30 10 L60 -20" stroke="#4a2c1a" strokeWidth="13" strokeLinecap="round" />
      <rect x="56" y="-40" width="12" height="24" rx="5" fill="#cbd5e1" stroke="#111" strokeWidth="3" />
    </g>
  );
}

export function CulturaPopular(p: PropsMural) {
  return (
    <Lienzo ancho={1200} alto={560} fondo="#14081c" titulo="Cultura Popular" {...p}>
      <CulturaInterior />
    </Lienzo>
  );
}
function CulturaInterior() {
  const url = useUrl();
  const { id } = useLienzo();
  // volutas del marco: una S cada 80 px por arriba y por abajo
  const volutas = useMemo(() => {
    const out: string[] = [];
    for (let x = 60; x < 1120; x += 80) {
      out.push(`M${x} 38 c14 -22 40 -22 40 0 s26 22 40 0`);
      out.push(`M${x} 522 c14 22 40 22 40 0 s26 -22 40 0`);
    }
    for (let y = 70; y < 480; y += 80) {
      out.push(`M30 ${y} c-18 14 -18 40 0 40 s18 26 0 40`);
      out.push(`M1170 ${y} c18 14 18 40 0 40 s-18 26 0 40`);
    }
    return out;
  }, []);
  return (
    <>
      <defs>
        <radialGradient id={`${id}-escena`} cx="0.5" cy="0.55" r="0.6">
          <stop offset="0" stopColor="#c026d3" />
          <stop offset="0.55" stopColor="#3b0f63" />
          <stop offset="1" stopColor="#0f0a2a" />
        </radialGradient>
        <linearGradient id={`${id}-turquesa`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e6fffb" />
          <stop offset="0.5" stopColor="#5eead4" />
          <stop offset="1" stopColor="#0f766e" />
        </linearGradient>
      </defs>
      {/* marco */}
      <Capa paso={0}>
        <rect x="10" y="10" width="1180" height="540" rx="18" fill="#5a3410" />
        <rect x="58" y="62" width="1084" height="436" fill={`url(#${id}-escena)`} stroke="#ffd75e" strokeWidth="6" />
      </Capa>
      {volutas.map((d, i) => (
        <Trazo key={i} paso={0.5 + (i % 6) * 0.08} d={d} stroke={url('oro')} strokeWidth="9" strokeLinecap="round" duracion={1} />
      ))}

      {/* músicos */}
      <Capa paso={1.6} desde="abajo">
        <Musico x={180} y={330} s={1.1} tipo="guitarra" />
        <Musico x={290} y={300} s={0.95} tipo="ninguno" />
        <Musico x={400} y={340} s={1.05} tipo="cajon" />
        <Musico x={780} y={320} s={1.05} tipo="micro" />
        <Musico x={890} y={300} s={0.95} tipo="ninguno" />
        <Musico x={1010} y={330} s={1.12} tipo="saludo" />
      </Capa>
      {/* foco de luz sobre la cantante */}
      <Capa paso={2.2}>
        <path d="M560 62 L640 62 L760 498 L440 498 Z" fill="#fff" opacity="0.08" />
        <Cantante x={600} y={250} />
      </Capa>

      {/* escudo y corona arriba al centro */}
      <Capa paso={2.8} desde="escala">
        <EscudoRayas x={600} y={130} s={0.9} />
        <CoronaSVG x={600} y={58} s={0.9} />
      </Capa>
      <Letrero paso={3.2} x={300} y={175} texto="Cultura" fuente="fileteado" tam={110} relleno={`url(#${id}-turquesa)`} borde="#06302c" grosor={8} sombra={[{ dx: 5, dy: 6, color: '#06302c' }]} />
      <Letrero paso={3.8} x={900} y={175} texto="Popular" fuente="fileteado" tam={110} relleno={`url(#${id}-turquesa)`} borde="#06302c" grosor={8} sombra={[{ dx: 5, dy: 6, color: '#06302c' }]} />
    </>
  );
}

/* =====================================================================
   ALEGRÍA Y SENTIMIENTO POPULAR
   Blanco y negro de esténcil sobre portones.
   ===================================================================== */

export function AlegriaYSentimiento(p: PropsMural) {
  return (
    <Lienzo ancho={1000} alto={680} fondo="#e8e8e4" titulo="Alegría y sentimiento popular" {...p}>
      <AlegriaInterior />
    </Lienzo>
  );
}
function AlegriaInterior() {
  const url = useUrl();
  const manchas = useMemo(() => {
    const rnd = azar(33);
    return Array.from({ length: 34 }, () => {
      const x = rnd() * 1000;
      const y = 190 + rnd() * 200;
      const r = 20 + rnd() * 50;
      return `M${r2(x)} ${r2(y)} q${r2(r)} ${r2(-r * 0.6)} ${r2(r * 1.6)} 0 q${r2(-r * 0.2)} ${r2(r)} ${r2(-r * 1.6)} 0 Z`;
    });
  }, []);
  return (
    <>
      {/* banda superior */}
      <Capa paso={0}>
        <rect x="0" y="0" width="1000" height="70" fill="#1c1d24" />
        <rect x="0" y="70" width="1000" height="90" fill="#16171d" />
      </Capa>
      <Letrero paso={0.6} x={500} y={132} texto="ALEGRÍA Y SENTIMIENTO POPULAR" fuente="brocha" tam={44} relleno="#f8f8f6" duracion={1.8} />

      {/* portones */}
      <Capa paso={1}>
        <rect x="170" y="230" width="230" height="360" fill="#f4f4f0" stroke="#bdbdb6" strokeWidth="4" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <line key={i} x1="170" y1={260 + i * 55} x2="400" y2={260 + i * 55} stroke="#cfcfc8" strokeWidth="3" />
        ))}
        <rect x="660" y="240" width="240" height="350" fill="#f4f4f0" stroke="#bdbdb6" strokeWidth="4" />
      </Capa>

      {/* masa negra de la tribuna */}
      {manchas.map((d, i) => (
        <motion.path key={i} d={d} fill="#0d0d0d" filter={url('brocha')} variants={{ oculto: { opacity: 0 }, visible: { opacity: 1, transition: { delay: 1.2 + i * 0.03 } } }} />
      ))}
      <Capa paso={2} desde="abajo">
        <Multitud x={30} y={420} ancho={960} filas={3} s={1.15} semilla={4} rayas={url('rayasNegras')} pieles={['#0d0d0d', '#1f1f1f']} />
      </Capa>

      {/* vereda */}
      <Capa paso={2.6}>
        <rect x="0" y="600" width="1000" height="80" fill="#c9c9c2" />
        <rect x="150" y="600" width="260" height="22" fill="#5fa8a8" opacity="0.6" />
      </Capa>
      <Letrero paso={3} x={500} y={655} texto="Es la alegría que le da a mi corazón" fuente="brocha" tam={30} relleno="#111" rot={-1.5} duracion={1.6} />
    </>
  );
}
