'use client';

import { motion } from 'framer-motion';
import { useMemo } from 'react';
import {
  Capa,
  Estrella,
  Latido,
  Letrero,
  Lienzo,
  Trazo,
  azar,
  r2,
  useLienzo,
  useUrl,
  Rostro,
  reposo,
  type PropsMural,
} from './kit';

/* =====================================================================
   PRIMERO BUENOS AMIGOS · entre caballos y football
   Fachada oscura pintada como una foto antigua en celeste y blanco.
   ===================================================================== */

function Caballero({ x, y, s = 1, sombrero = 'bombin', tono = '#cfe0f5' }: { x: number; y: number; s?: number; sombrero?: 'bombin' | 'ala' | 'ninguno'; tono?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* piernas */}
      <path d="M-16 120 L-20 210 H-6 L0 130 L6 210 H20 L16 120 Z" fill="#8fb0d9" />
      {/* saco */}
      <path d="M-34 10 Q-36 -8 -16 -12 H16 Q36 -8 34 10 L30 125 H-30 Z" fill={tono} />
      <path d="M0 -12 L-8 40 L0 60 L8 40 Z" fill="#171a26" />
      <path d="M-34 10 L-40 90" stroke={tono} strokeWidth="14" strokeLinecap="round" />
      <path d="M34 10 L40 90" stroke={tono} strokeWidth="14" strokeLinecap="round" />
      {/* cabeza */}
      <circle cx="0" cy="-32" r="18" fill="#e9f1fb" />
      <path d="M-10 -28 h6 M4 -28 h6" stroke="#171a26" strokeWidth="3" />
      {sombrero === 'bombin' && (
        <>
          <ellipse cx="0" cy="-46" rx="27" ry="5" fill="#0d0f17" />
          <path d="M-16 -47 Q-16 -70 0 -70 Q16 -70 16 -47 Z" fill="#0d0f17" />
        </>
      )}
      {sombrero === 'ala' && (
        <>
          <ellipse cx="0" cy="-46" rx="36" ry="7" fill="#e9f1fb" />
          <path d="M-18 -47 Q-18 -66 0 -66 Q18 -66 18 -47 Z" fill="#e9f1fb" />
          <rect x="-18" y="-52" width="36" height="5" fill="#171a26" />
        </>
      )}
    </g>
  );
}

export function PrimeroBuenosAmigos(p: PropsMural) {
  return (
    <Lienzo ancho={1000} alto={700} fondo="#dfe3e8" titulo="Primero buenos amigos" {...p}>
      <PrimeroInterior />
    </Lienzo>
  );
}
function PrimeroInterior() {
  return (
    <>
      {/* fachada */}
      <Capa paso={0}>
        <path d="M40 40 L960 20 L960 690 L40 690 Z" fill="#171a26" />
        <rect x="250" y="70" width="170" height="95" fill="#9ea3a8" stroke="#4b4f57" strokeWidth="6" />
        <line x1="335" y1="70" x2="335" y2="165" stroke="#4b4f57" strokeWidth="5" />
      </Capa>

      {/* rueda de carreta */}
      <g transform="translate(560 470)">
        <Trazo paso={1} d="M-150 0 a150 150 0 1 0 300 0 a150 150 0 1 0 -300 0" stroke="#8fb0d9" strokeWidth="16" />
        {Array.from({ length: 10 }, (_, i) => {
          const a = (i * Math.PI) / 5;
          return <Trazo key={i} paso={1.5} d={`M0 0 L${r2(Math.cos(a) * 145)} ${r2(Math.sin(a) * 145)}`} stroke="#8fb0d9" strokeWidth="8" />;
        })}
      </g>

      {/* caballo (cabeza y cuello) */}
      <Capa paso={2} desde="abajo">
        <g transform="translate(60 250) scale(1.1)">
          <path
            d="M0 200 C0 120 20 30 60 -10 L70 -62 L92 -8 C140 10 190 60 215 110 C230 140 215 165 190 160 C175 158 160 150 150 140 C130 150 112 132 110 110 C100 150 110 180 120 200 Z"
            fill="#cfe0f5"
          />
          <path d="M56 -6 C22 40 6 100 -6 196" stroke="#5f7fae" strokeWidth="16" fill="none" strokeLinecap="round" />
          <path d="M110 110 C116 80 140 70 162 92" stroke="#8fb0d9" strokeWidth="5" fill="none" />
          <ellipse cx="104" cy="30" rx="9" ry="6" fill="#171a26" />
          <ellipse cx="204" cy="134" rx="7" ry="5" fill="#171a26" />
          <path d="M120 40 L196 128" stroke="#5f7fae" strokeWidth="4" />
        </g>
      </Capa>

      {/* los amigos */}
      <Capa paso={3} desde="abajo">
        <Caballero x={300} y={330} s={1.05} sombrero="bombin" />
        <Caballero x={400} y={300} s={0.95} sombrero="ninguno" tono="#e9f1fb" />
        <Caballero x={480} y={320} s={1} sombrero="ala" />
        <Caballero x={575} y={300} s={0.92} sombrero="bombin" tono="#e9f1fb" />
        <Caballero x={660} y={335} s={1.05} sombrero="ala" />
        <Caballero x={840} y={330} s={1.15} sombrero="ninguno" />
      </Capa>
      {/* la pelota de cuero */}
      <Capa paso={3.5} desde="escala">
        <Latido y={-14} duracion={1.6}>
          <circle cx="740" cy="560" r="34" fill="#e9f1fb" stroke="#171a26" strokeWidth="4" />
          <path d="M710 548 Q740 560 770 548 M740 526 V594 M712 575 Q740 565 768 575" stroke="#171a26" strokeWidth="3" fill="none" />
        </Latido>
      </Capa>

      {/* rotulación */}
      <Letrero paso={4} x={760} y={115} texto="PRIMERO" fuente="fileteado" tam={74} relleno="#f4f8ff" borde="#5f7fae" grosor={6} sombra={[{ dx: 5, dy: 5, color: '#0d0f17' }]} />
      <Letrero paso={4.6} x={760} y={180} texto="BUENOS AMIGOS" fuente="fileteado" tam={46} relleno="#f4f8ff" borde="#5f7fae" grosor={5} sombra={[{ dx: 4, dy: 4, color: '#0d0f17' }]} />
      <Capa paso={5}>
        <rect x="40" y="600" width="920" height="90" fill="#10121b" />
      </Capa>
      <Letrero paso={5.2} x={500} y={665} texto="Entre caballos y football" fuente="plantilla" tam={56} relleno="#f4f4f0" espaciado={4} />
    </>
  );
}

/* =====================================================================
   EL POETA DE LA ZURDA
   Edificio de noche: mosaico azul, letras rojas y la zurda que escribe versos.
   ===================================================================== */

export function PoetaDeLaZurda(p: PropsMural) {
  return (
    <Lienzo ancho={420} alto={750} fondo="#06070c" titulo="El Poeta de la Zurda" {...p}>
      <PoetaInterior />
    </Lienzo>
  );
}
function PoetaInterior() {
  const { vivo } = useLienzo();
  const url = useUrl();
  const teselas = useMemo(() => {
    const rnd = azar(11);
    const out: { x: number; y: number; c: string }[] = [];
    for (let y = 120; y < 720; y += 18)
      for (let x = 40; x < 390; x += 18) if (rnd() < 0.55) out.push({ x, y, c: ['#1d3fbf', '#2f5ee8', '#0f2273', '#6f9bff', '#e8ecff'][Math.floor(rnd() * 5)] });
    return out;
  }, []);
  return (
    <>
      {/* fachada iluminada */}
      <Capa paso={0}>
        <rect x="30" y="110" width="360" height="620" fill="#0c1640" />
        {teselas.map((t, i) => (
          <rect key={i} x={t.x} y={t.y} width="15" height="15" fill={t.c} opacity="0.55" />
        ))}
      </Capa>
      {/* luz azul de abajo */}
      <motion.ellipse
        cx="210"
        cy="720"
        rx="200"
        ry="90"
        fill="#3b5bff"
        opacity="0.45"
        animate={vivo ? { opacity: [0.3, 0.6, 0.3] } : reposo({ opacity: [0.3, 0.6, 0.3] })}
        transition={vivo ? { duration: 3, repeat: Infinity } : undefined}
      />

      {/* flores naranjas */}
      <Capa paso={1}>
        {[
          [70, 380],
          [95, 470],
          [70, 560],
        ].map(([x, y], i) => (
          <Latido key={i} rotar={8} duracion={3 + i} retraso={i * 0.4}>
            <g transform={`translate(${x} ${y})`}>
              {Array.from({ length: 6 }, (_, k) => (
                <ellipse key={k} cx="0" cy="-16" rx="8" ry="16" fill="#f59e0b" transform={`rotate(${k * 60})`} />
              ))}
              <circle r="7" fill="#7c2d12" />
            </g>
          </Latido>
        ))}
      </Capa>

      {/* figura: camiseta a rayas en cuclillas, sin rostro */}
      <Capa paso={2} desde="abajo">
        <path d="M140 330 Q140 280 210 270 Q290 280 300 330 L320 520 L110 520 Z" fill={url('rayas')} stroke="#0a0a0a" strokeWidth="5" />
        <path d="M185 272 L210 320 L235 272" fill="#f4f4f0" stroke="#0a0a0a" strokeWidth="4" />
        <Rostro x={210} y={222} rx={44} ry={54} piel="#9a6a4a" sombra="#4a2c1c" luz="#6f9bff" pelo="#120b07" />
        {Array.from({ length: 9 }, (_, i) => (
          <circle key={i} cx={172 + i * 9.5} cy={176 + Math.sin(i) * 6} r="15" fill="#120b07" />
        ))}
        {/* piernas recogidas */}
        <path d="M120 520 Q150 600 230 610 L240 650 L120 650 Z" fill="#0f172a" />
        <path d="M300 520 Q300 600 250 620" stroke="#0f172a" strokeWidth="44" fill="none" />
      </Capa>

      {/* la zurda y la pelota */}
      <Capa paso={3} desde="escala">
        <path d="M150 640 L95 690 L60 690 Q50 680 62 672 L120 630 Z" fill="#111" />
        <path d="M60 690 H100" stroke="#e8ecff" strokeWidth="4" />
        <Latido y={-10} duracion={1.4}>
          <circle cx="330" cy="660" r="30" fill="#f4f4f0" stroke="#111" strokeWidth="4" />
          <path d="M330 640 l12 9 -5 14 h-14 l-5 -14 Z" fill="#111" />
        </Latido>
      </Capa>
      {/* versos dorados que salen de la zurda */}
      <Trazo paso={3.6} d="M85 680 C 120 600, 40 560, 120 520 S 260 470, 330 430" stroke="#f5c542" strokeWidth="4" duracion={2} />
      <Trazo paso={3.9} d="M95 690 C 160 640, 220 700, 300 650" stroke="#ffe58f" strokeWidth="3" duracion={1.6} />
      <Capa paso={4.4}>
        <Estrella x={330} y={430} r={12} fill="#f5c542" />
        <Estrella x={120} y={520} r={8} fill="#ffe58f" />
        <Estrella x={300} y={650} r={7} fill="#f5c542" />
      </Capa>

      <Letrero paso={4.6} x={52} y={168} ancla="start" texto="EL POETA" fuente="plantilla" tam={40} relleno="#ef2b2b" sombra={[{ dx: 3, dy: 3, color: '#fff' }]} />
      <Letrero paso={4.9} x={52} y={208} ancla="start" texto="DE LA" fuente="plantilla" tam={34} relleno="#ef2b2b" sombra={[{ dx: 3, dy: 3, color: '#fff' }]} />
      <Letrero paso={5.2} x={52} y={256} ancla="start" texto="ZURDA" fuente="plantilla" tam={48} relleno="#ef2b2b" sombra={[{ dx: 3, dy: 3, color: '#fff' }]} />
      <Letrero paso={5.5} x={300} y={140} texto="Todas las sangres 1901" fuente="brocha" tam={14} relleno="#e8ecff" />
    </>
  );
}

/* =====================================================================
   NENE 10
   Salpicaduras azules, el 10 rojo y la corona fosforescente.
   ===================================================================== */

export function Nene10(p: PropsMural) {
  return (
    <Lienzo ancho={450} alto={750} fondo="#dfe8ff" titulo="Nene 10" {...p}>
      <NeneInterior />
    </Lienzo>
  );
}
function NeneInterior() {
  const url = useUrl();
  const manchas = useMemo(() => {
    const rnd = azar(21);
    return Array.from({ length: 26 }, () => ({ x: rnd() * 450, y: 40 + rnd() * 480, r: 8 + rnd() * 46, c: rnd() < 0.7 ? '#1d4ed8' : '#7c3aed' }));
  }, []);
  return (
    <>
      <Capa paso={0}>
        <rect width="450" height="750" fill="#eef3ff" />
        {manchas.map((m, i) => (
          <g key={i} filter={url('brocha')}>
            <circle cx={r2(m.x)} cy={r2(m.y)} r={r2(m.r)} fill={m.c} opacity="0.75" />
            <path d={`M${r2(m.x)} ${r2(m.y)} v${r2(m.r * 1.8)}`} stroke={m.c} strokeWidth="4" opacity="0.7" />
          </g>
        ))}
      </Capa>

      {/* el 10 */}
      <Letrero paso={1} x={330} y={330} texto="10" fuente="plantilla" tam={260} relleno="#e11d2a" borde="#fff" grosor={10} duracion={0.8} />
      <Letrero paso={1.8} x={330} y={260} texto="Nene" fuente="firma" tam={96} relleno="#111" rot={-8} />

      {/* camiseta: blanca con banda en V azul, sin rostro */}
      <Capa paso={2.4} desde="abajo">
        {/* brazos */}
        <path d="M80 380 Q20 470 40 600 L100 610 Q100 500 130 440 Z" fill="#5b3420" stroke="#0b132b" strokeWidth="5" />
        <path d="M330 380 Q400 470 380 600 L320 610 Q320 500 290 440 Z" fill="#5b3420" stroke="#0b132b" strokeWidth="5" />
        <path d="M60 400 Q90 340 205 330 Q320 340 350 400 L330 450 L300 430 L320 700 L90 700 L110 430 L80 450 Z" fill="#f8f8f6" stroke="#0b132b" strokeWidth="6" strokeLinejoin="round" />
        <path d="M120 345 L205 520 L290 345 L260 338 L205 450 L150 338 Z" fill="#1e3a8a" />
        <path d="M175 333 L205 385 L235 333" fill="none" stroke="#0b132b" strokeWidth="6" />
        <Rostro x={205} y={262} rx={54} ry={64} piel="#6b4128" sombra="#3a2216" luz="#9cc3ff" pelo="#0d0805" sonrisa />
      </Capa>

      {/* corona fosforescente */}
      <g transform="translate(40 560) scale(2.4)">
        <Trazo paso={3.2} d="M4 34 L10 6 L24 22 L34 0 L44 22 L58 6 L62 34 Z" stroke="#e6ff3b" strokeWidth="4" strokeLinejoin="round" duracion={1.2} />
        <Trazo paso={3.6} d="M2 44 H64" stroke="#e6ff3b" strokeWidth="5" duracion={0.6} />
      </g>
      <Latido escala={1.06} duracion={1.8}>
        <Capa paso={4}>
          <Estrella x={400} y={110} r={18} fill="#e6ff3b" />
        </Capa>
      </Latido>

      <Letrero paso={4.3} x={30} y={60} ancla="start" texto="Todas las sangres" fuente="brocha" tam={20} relleno="#0b132b" />
      <Letrero paso={4.5} x={30} y={84} ancla="start" texto="1901" fuente="brocha" tam={16} relleno="#0b132b" />
    </>
  );
}
