'use client';

import { motion } from 'framer-motion';
import { useMemo } from 'react';
import {
  Bengala,
  Capa,
  CaraGrito,
  Confeti,
  EscudoRayas,
  Estrella,
  FUENTE,
  FlechaSalida,
  Latido,
  Letrero,
  Lienzo,
  Multitud,
  azar,
  r2,
  useLienzo,
  useUrl,
  reposo,
  type PropsMural,
} from './kit';

/** Torso a rayas inclinado, para las caras de la tribuna. */
function Torso({ x, y, rot = 0, s = 1 }: { x: number; y: number; rot?: number; s?: number }) {
  const url = useUrl();
  return (
    <path
      d="M-70 0 Q-60 -40 0 -44 Q60 -40 70 0 L90 160 L-90 160 Z"
      transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}
      fill={url('rayasNegras')}
      stroke="#0a0a0a"
      strokeWidth="5"
    />
  );
}

/* =====================================================================
   LA CALDERA: bajada de tribuna con caras gritando, bengala y papel picado
   ===================================================================== */

export function SalidaCaldera(p: PropsMural) {
  return (
    <Lienzo ancho={1200} alto={730} fondo="#cfd2cc" titulo="Mural de la tribuna: La Caldera. Salida" {...p}>
      <CalderaInterior />
    </Lienzo>
  );
}
function CalderaInterior() {
  const { id } = useLienzo();
  const caras = [
    { x: 250, y: 250, r: 62, piel: '#6b3a1f', rot: -10 },
    { x: 440, y: 300, r: 54, piel: '#c0682c', rot: 8 },
    { x: 280, y: 470, r: 60, piel: '#5b2f17', rot: -6 },
    { x: 470, y: 470, r: 64, piel: '#d06d3a', rot: 4 },
    { x: 640, y: 470, r: 58, piel: '#e0a13a', rot: -12 },
    { x: 780, y: 560, r: 56, piel: '#4a2512', rot: 10 },
    { x: 560, y: 640, r: 62, piel: '#c75b2b', rot: -4 },
  ];
  return (
    <>
      <defs>
        <clipPath id={`${id}-muro`}>
          {/* el muro baja en diagonal siguiendo la escalera */}
          <path d="M0 60 L180 60 L900 420 L900 730 L0 730 Z" />
        </clipPath>
      </defs>
      {/* tribuna de fondo */}
      <Capa paso={0}>
        <rect x="0" y="0" width="1200" height="730" fill="#d7d9d2" />
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d={`M${600 + i * 50} ${300 + i * 34} H1200`} stroke="#9b9d96" strokeWidth="10" />
        ))}
        <path d="M150 40 L1200 300" stroke="#1a1a1a" strokeWidth="34" />
        <text x="700" y="185" fontFamily={FUENTE.plantilla} fontSize="26" fill="#f4f4f0" transform="rotate(14 700 185)" letterSpacing="3">
          ALIANZA LIMA · ALIANZA LIMA · ALIANZA LIMA
        </text>
      </Capa>
      <g clipPath={`url(#${id}-muro)`}>
        <Capa paso={0.5}>
          <rect width="1200" height="730" fill="#141826" />
          {/* ladrillo de la izquierda */}
          {Array.from({ length: 14 }, (_, i) => (
            <path key={i} d={`M0 ${120 + i * 45} H150`} stroke="#252a3a" strokeWidth="3" />
          ))}
        </Capa>
        <Capa paso={1.2} desde="abajo">
          <Torso x={250} y={320} rot={-14} />
          <Torso x={440} y={360} rot={10} s={0.9} />
          <Torso x={300} y={540} rot={-8} />
          <Torso x={500} y={540} rot={6} />
          <Torso x={660} y={540} rot={-10} s={0.95} />
          <Torso x={780} y={630} rot={10} s={0.9} />
          <Torso x={560} y={720} rot={-4} />
          {/* brazos estirados */}
          {[
            'M500 430 C600 400 700 420 820 400',
            'M640 520 C700 480 760 500 880 520',
            'M360 640 C450 610 540 650 640 600',
          ].map((d, i) => (
            <path key={i} d={d} stroke="#c0682c" strokeWidth="26" strokeLinecap="round" fill="none" />
          ))}
        </Capa>
        {caras.map((c, i) => (
          <Capa key={i} paso={1.8 + i * 0.15} desde="escala">
            <CaraGrito {...c} retraso={i * 0.12} />
          </Capa>
        ))}
        <Capa paso={2.6}>
          <Bengala x={310} y={150} s={1.1} />
          <path d="M330 170 L340 230" stroke="#6b3a1f" strokeWidth="22" strokeLinecap="round" />
        </Capa>
        <Confeti n={60} semilla={9} />
        <Letrero paso={3.4} x={680} y={410} texto="ALIANZA" fuente="brocha" tam={34} relleno="#e11d2a" rot={18} />
        <Letrero paso={3.6} x={820} y={490} texto="CORAZÓN" fuente="brocha" tam={26} relleno="#e11d2a" rot={22} />
        <Letrero paso={3.9} x={24} y={688} ancla="start" texto="Dicen que estamos locos" fuente="brocha" tam={30} relleno="#f8e27a" borde="#0a0a0a" grosor={7} rot={-3} />
        <Letrero paso={4.2} x={60} y={720} ancla="start" texto="de la cabeza…" fuente="brocha" tam={24} relleno="#f8e27a" borde="#0a0a0a" grosor={7} rot={-3} />
        <Capa paso={3.2}>
          <EscudoRayas x={120} y={570} s={0.9} tinta="#0a0a0a" />
        </Capa>
      </g>
      <FlechaSalida x={400} y={360} s={0.95} paso={4} />
    </>
  );
}

/* =====================================================================
   LA HINCHADA: bandera gigante que flamea sobre la multitud
   ===================================================================== */

export function SalidaHinchada(p: PropsMural) {
  return (
    <Lienzo ancho={1200} alto={460} fondo="#1d1a17" titulo="Mural de la tribuna: la hinchada. Alianza Lima 1901" {...p}>
      <HinchadaInterior />
    </Lienzo>
  );
}
function HinchadaInterior() {
  const { id, vivo } = useLienzo();
  const url = useUrl();
  const ola = (a: number) =>
    `M60 ${170 + a} C260 ${110 - a} 420 ${250 + a} 640 ${180 - a} S 980 ${120 + a} 1140 ${200 - a}`;
  const banda = (a: number) =>
    `${ola(a)} L1140 ${320 - a} C 980 ${240 + a} 860 ${300 - a} 640 ${300 - a} S 260 ${230 - a} 60 ${290 + a} Z`;
  return (
    <>
      <Capa paso={0}>
        <Multitud x={0} y={150} ancho={1200} filas={3} s={1.25} semilla={41} rayas={url('rayasSepia')} pieles={['#8a5a3a', '#b98a63', '#6d4127', '#d1a07a']} />
      </Capa>
      <defs>
        <path id={`${id}-ola`} d={ola(0)} />
      </defs>
      <Capa paso={1.2}>
        <motion.path
          d={banda(0)}
          fill={url('rayasSepia')}
          stroke="#0a0a0a"
          strokeWidth="6"
          animate={vivo ? { d: [banda(0), banda(22), banda(0)] } : reposo({ d: [banda(0), banda(22), banda(0)] })}
          transition={vivo ? { duration: 3.2, repeat: Infinity, ease: 'easeInOut' } : undefined}
        />
        <text fontFamily={FUENTE.plantilla} fontSize="92" fill="#0a0a0a" stroke="#e8e1d4" strokeWidth="5" paintOrder="stroke" letterSpacing="10" dy="88">
          <textPath href={`#${id}-ola`} startOffset="4%">
            ALIANZA LIMA 1901
          </textPath>
        </text>
      </Capa>
      <Capa paso={1.8} desde="abajo">
        <Multitud x={-20} y={430} ancho={1240} filas={1} s={1.5} semilla={42} rayas={url('rayasSepia')} pieles={['#8a5a3a', '#b98a63', '#6d4127']} />
      </Capa>
      {/* trompeta */}
      <Capa paso={2.2}>
        <Latido rotar={-6} duracion={0.6}>
          <path d="M930 130 L1040 100 L1080 70 L1080 150 L1040 125 L935 150 Z" fill="#d4a017" stroke="#5a3a00" strokeWidth="4" />
        </Latido>
      </Capa>
      <FlechaSalida x={1000} y={60} s={0.6} rot={-14} paso={2.6} />
      <Letrero paso={3} x={560} y={70} texto="Esta es la hinchada loca, descontrolada" fuente="brocha" tam={40} relleno="#f4f0e6" borde="#0a0a0a" grosor={6} rot={-3} duracion={1.6} />
    </>
  );
}

/* =====================================================================
   EL BOMBO: trazos expresionistas y tambores que retumban
   ===================================================================== */

function Bombo({ x, y, r, retraso = 0 }: { x: number; y: number; r: number; retraso?: number }) {
  const { vivo } = useLienzo();
  return (
    <g transform={`translate(${x} ${y})`}>
      {vivo &&
        [0, 1, 2].map((k) => (
          <motion.circle
            key={k}
            r={r}
            fill="none"
            stroke="#f4f0e6"
            strokeWidth="4"
            initial={{ scale: 1, opacity: 0.6 }}
            animate={{ scale: 1.8, opacity: 0 }}
            transition={vivo ? { duration: 1.8, repeat: Infinity, delay: retraso + k * 0.6, ease: 'easeOut' } : undefined}
          />
        ))}
      <Latido escala={1.06} duracion={0.6} retraso={retraso}>
        <rect x={-r} y={-r * 0.2} width={r * 2} height={r * 1.3} fill="#1b1b1b" />
        {Array.from({ length: 6 }, (_, i) => (
          <path key={i} d={`M${-r + (i * r) / 2.5} ${-r * 0.2} l${r / 5} ${r * 1.3}`} stroke="#e8e1d4" strokeWidth="6" />
        ))}
        <ellipse cx="0" cy={-r * 0.2} rx={r} ry={r * 0.35} fill="#d8cdb5" stroke="#1b1b1b" strokeWidth="6" />
        <ellipse cx="0" cy={r * 1.1} rx={r} ry={r * 0.35} fill="#1b1b1b" />
      </Latido>
    </g>
  );
}

export function SalidaBombo(p: PropsMural) {
  return (
    <Lienzo ancho={1200} alto={460} fondo="#2a2723" titulo="Mural de la tribuna: el bombo. Salida" {...p}>
      <BomboInterior />
    </Lienzo>
  );
}
function BomboInterior() {
  const url = useUrl();
  const trazos = useMemo(() => {
    const rnd = azar(77);
    return Array.from({ length: 18 }, () => {
      const x = rnd() * 1200;
      const y = rnd() * 460;
      return { d: `M${r2(x)} ${r2(y)} q${r2(60 + rnd() * 120)} ${r2(-80 + rnd() * 160)} ${r2(160 + rnd() * 160)} ${r2(-40 + rnd() * 80)}`, c: rnd() < 0.5 ? '#f2ece0' : '#111' };
    });
  }, []);
  return (
    <>
      <Capa paso={0}>
        {trazos.map((t, i) => (
          <path key={i} d={t.d} stroke={t.c} strokeWidth="34" fill="none" strokeLinecap="round" filter={url('brocha')} opacity="0.85" />
        ))}
      </Capa>
      <Capa paso={1} desde="escala">
        <CaraGrito x={150} y={170} r={70} piel="#e7d3c0" rot={-14} />
        <CaraGrito x={330} y={300} r={86} piel="#dcc2a8" rot={8} retraso={0.2} />
        <CaraGrito x={520} y={150} r={60} piel="#8a5a3a" rot={-4} retraso={0.4} gorro="#f2ece0" />
        <CaraGrito x={640} y={330} r={70} piel="#e7d3c0" rot={12} retraso={0.1} />
        <CaraGrito x={800} y={210} r={58} piel="#7a4a2a" rot={-10} retraso={0.3} />
      </Capa>
      <Capa paso={1.8}>
        <Bombo x={1040} y={150} r={110} />
        <Bombo x={960} y={360} r={70} retraso={0.3} />
      </Capa>
      <Capa paso={2.2}>
        {[360, 700].map((x) => (
          <Estrella key={x} x={x} y={60} r={16} fill="#4f7bd9" />
        ))}
      </Capa>
      <FlechaSalida x={560} y={64} s={0.75} paso={2.6} />
      <Letrero paso={3} x={60} y={430} ancla="start" texto="Delincuente me dicen…" fuente="brocha" tam={40} relleno="#e11d2a" borde="#0a0a0a" grosor={6} rot={-5} />
    </>
  );
}

/* =====================================================================
   UN SOLO CORAZÓN · 1987 – ∞
   ===================================================================== */

export function UnSoloCorazon(p: PropsMural) {
  return (
    <Lienzo ancho={1200} alto={350} fondo="#0a0a0c" titulo="Un solo corazón. Alianza Lima y Colo-Colo, 1987 a infinito" {...p}>
      <CorazonInterior />
    </Lienzo>
  );
}
function CorazonInterior() {
  const { vivo, id } = useLienzo();
  const humo = useMemo(() => {
    const rnd = azar(99);
    return Array.from({ length: 16 }, () => ({ x: rnd() * 1200, y: rnd() * 350, r: 40 + rnd() * 90 }));
  }, []);
  return (
    <>
      <defs>
        <radialGradient id={`${id}-humo`}>
          <stop offset="0" stopColor="#fff" stopOpacity="0.22" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <Capa paso={0}>
        {humo.map((h, i) => (
          <circle key={i} cx={r2(h.x)} cy={r2(h.y)} r={r2(h.r)} fill={`url(#${id}-humo)`} />
        ))}
      </Capa>

      {/* Alianza a la izquierda */}
      <Capa paso={0.8} desde="escala">
        <rect x="70" y="60" width="150" height="230" fill="#f4f4f0" />
        <EscudoRayas x={145} y={180} s={1.25} tinta="#0a0a0c" />
        <text x="145" y="92" textAnchor="middle" fontFamily={FUENTE.plantilla} fontSize="26" fill="#0a0a0c">
          ALIANZA
        </text>
        <text x="145" y="282" textAnchor="middle" fontFamily={FUENTE.plantilla} fontSize="26" fill="#0a0a0c">
          1901
        </text>
      </Capa>
      <Letrero paso={0.6} x={30} y={40} ancla="start" texto="Todas las sangres 1901" fuente="brocha" tam={16} relleno="#e5e7eb" />

      {/* hermano chileno a la derecha: escudo azul y banda roja */}
      <Capa paso={1.2} desde="escala">
        <path d="M900 60 H1060 V170 Q1060 250 980 290 Q900 250 900 170 Z" fill="#1d3f8f" stroke="#f4f4f0" strokeWidth="8" />
        <Estrella x={980} y={130} r={34} fill="#f4f4f0" />
        <rect x="880" y="180" width="200" height="44" fill="#d61f2c" stroke="#f4f4f0" strokeWidth="5" />
        <text x="980" y="213" textAnchor="middle" fontFamily={FUENTE.plantilla} fontSize="30" fill="#f4f4f0" letterSpacing="2">
          COLO-COLO
        </text>
      </Capa>
      <Capa paso={1.4}>
        <Estrella x={1120} y={90} r={14} fill="#e5e7eb" />
        <Estrella x={1140} y={270} r={10} fill="#e5e7eb" />
      </Capa>

      {/* cinta 1987 – ∞ */}
      <Capa paso={1.8}>
        <path d="M400 30 L800 30 L780 52 L800 74 L400 74 L420 52 Z" fill="#f4f4f0" stroke="#0a0a0c" strokeWidth="4" />
        <text x="600" y="64" textAnchor="middle" fontFamily={FUENTE.fileteado} fontSize="34" fill="#0a0a0c">
          1987 – ∞
        </text>
      </Capa>

      <Letrero paso={2.3} x={570} y={170} texto="un Solo" fuente="firma" tam={110} relleno="#f4f4f0" borde="#d61f2c" grosor={10} sombra={[{ dx: 6, dy: 7, color: '#000' }]} rot={-4} duracion={1.4} />
      <Letrero paso={3.2} x={590} y={300} texto="Corazón" fuente="firma" tam={140} relleno="#f4f4f0" borde="#d61f2c" grosor={10} sombra={[{ dx: 6, dy: 8, color: '#000' }]} rot={-4} duracion={1.6} />


    </>
  );
}
