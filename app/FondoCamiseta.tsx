'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useTheme } from './context/ThemeContext';

// Fondo del Hero que imita la tela de cada camiseta.
// Se coloca como primer hijo de la <section> del Hero (que es `relative`).

const ZIG = 14; // ancho de los dientes del zigzag (px)

function DientesZigzag({ lado }: { lado: 'izq' | 'der' }) {
  // Triángulos azul marino que sobresalen del borde de la banda.
  const puntos = lado === 'izq' ? `${ZIG},0 0,10 ${ZIG},20` : `0,0 ${ZIG},10 0,20`;
  const id = `zig-${lado}`;
  return (
    <svg
      width={ZIG}
      height="100%"
      className={`absolute top-0 h-full ${lado === 'izq' ? 'right-full' : 'left-full'}`}
    >
      <defs>
        <pattern id={id} width={ZIG} height="20" patternUnits="userSpaceOnUse">
          <polygon points={puntos} className="fill-night" />
        </pattern>
      </defs>
      <rect width={ZIG} height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

/* PRINCIPAL: franjas verticales blanquiazules */
function FondoPrincipal() {
  return (
    <>
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, #ffffff 0%, #ffffff 15%, #0B132B 15%, #0B132B 30%)',
        }}
      />
      {/* Sombra en los bordes de cada franja: efecto de tela */}
      <div
        className="absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(0,0,0,0.10) 0%, transparent 2%, transparent 13%, rgba(0,0,0,0.10) 15%, transparent 17%, transparent 28%, rgba(0,0,0,0.10) 30%)',
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(60% 55% at 72% 35%, rgba(94,133,255,0.22), transparent 70%)',
        }}
      />
    </>
  );
}

/* ALTERNA: base blanca, banda azul marino central con dientes de sierra */
function FondoAlterna() {
  const triangulosIzquierda = {
    width: '14px',
    backgroundImage:
      'repeating-conic-gradient(from 243deg at 105% 50%, #0a1428 0deg 54deg, transparent 54deg 360deg)',
    backgroundSize: '15px 16px',
  };

  const triangulosDerecha = {
    width: '14px',
    backgroundImage:
      'repeating-conic-gradient(from 63deg at -5% 50%, #0a1428 0deg 54deg, transparent 54deg 360deg)',
    backgroundSize: '16px 16px',
  };



  return (
    <>
      {/* Fondo base blanco */}
      <div className="absolute inset-0 bg-white" />

      {/* Contenedor central de la franja */}
      <div className="absolute inset-y-0 left-[22%] right-[22%] lg:left-[32%] lg:right-[32%] flex items-stretch">
        
        {/* Triángulos sólidos izquierdos */}
        <div className="h-full shrink-0" style={triangulosIzquierda} />

        {/* Línea blanca delgada de separación */}
        <div className="h-full w-[3px] shrink-0 bg-white" />

        {/* Franja central azul marino */}
        <div className="relative h-full flex-1 bg-night">
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(255,255,255,0.06), transparent 40%, rgba(0,0,0,0.25))',
            }}
          />
        </div>

        {/* Línea blanca delgada de separación derecha */}
        <div className="h-full w-[3px] shrink-0 bg-white" />

        {/* Triángulos sólidos derechos */}
        <div className="h-full shrink-0" style={triangulosDerecha} />
      </div>
    </>
  );
}





/* TERCERA: negro con finas rayas horizontales doradas y "125" de marca de agua */
function FondoTercera() {
  return (
    <>
      {/* Base blanca viva */}
      <div className="absolute inset-0 bg-[#FFFFFF]" />

      {/* 4 franjas azules más gruesas distribuidas en toda la pantalla (móvil y PC) */}
      <div className="pointer-events-none absolute inset-0 flex flex-col justify-between pt-20 pb-8 sm:pt-24 sm:pb-10">
        {[0, 1, 2, 3].map((fila) => (
          <div key={fila} className="w-full">
            <div className="h-[2.5px] md:h-[3px] w-full bg-[#D4AF37]" />
            <div className="h-[1.5px] md:h-[2px] w-full bg-[#FFFFFF]" />
            {/* Franja azul más gruesa */}
            <div className="h-30 sm:h-24 md:h-24 w-full bg-[#081B4B]" />
            <div className="h-[1.5px] md:h-[2px] w-full bg-[#FFFFFF]" />
            <div className="h-[2.5px] md:h-[3px] w-full bg-[#D4AF37]" />
          </div>
        ))}
      </div>

      {/* Franja superior azul marino vivo para el Navbar */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-16 md:h-20 bg-[#081B4B]" />

      {/* Emblema vectorial 125 más pequeño como detalle elegante */}
      <svg
        viewBox="0 0 420 355"
        fill="none"
        xmlns="http://w3.org"
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-[52%] w-[155px] sm:w-[190px] opacity-35 md:right-6 md:top-24 md:w-[270px] lg:w-[320px] md:opacity-45 select-none drop-shadow-[0_4px_14px_rgba(212,175,55,0.3)]"
      >
        <defs>
          <linearGradient id="oroEmblema125" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FBE9B4" />
            <stop offset="45%" stopColor="#D4AF37" />
            <stop offset="100%" stopColor="#946E18" />
          </linearGradient>
        </defs>

        {/* Corona Superior Central */}
        <g transform="translate(182, 10)">
          <ellipse cx="28" cy="24" rx="22" ry="4.5" stroke="url(#oroEmblema125)" strokeWidth="2.8" />
          <path
            d="M8 22 L4 8 L18 15 L28 3 L38 15 L52 8 L48 22"
            stroke="url(#oroEmblema125)"
            strokeWidth="2.8"
            strokeLinejoin="miter"
          />
          <circle cx="4" cy="5" r="2" fill="url(#oroEmblema125)" />
          <circle cx="28" cy="1.5" r="2.2" fill="url(#oroEmblema125)" />
          <circle cx="52" cy="5" r="2" fill="url(#oroEmblema125)" />
        </g>

        {/* Corona Izquierda */}
        <g transform="translate(122, 36)">
          <ellipse cx="25" cy="21" rx="19" ry="4" stroke="url(#oroEmblema125)" strokeWidth="2.6" />
          <path
            d="M8 19 L4 7 L17 13 L25 3 L33 13 L46 7 L42 19"
            stroke="url(#oroEmblema125)"
            strokeWidth="2.6"
            strokeLinejoin="miter"
          />
          <circle cx="4" cy="4.5" r="1.8" fill="url(#oroEmblema125)" />
          <circle cx="25" cy="1.5" r="2" fill="url(#oroEmblema125)" />
          <circle cx="46" cy="4.5" r="1.8" fill="url(#oroEmblema125)" />
        </g>

        {/* Corona Derecha */}
        <g transform="translate(244, 36)">
          <ellipse cx="25" cy="21" rx="19" ry="4" stroke="url(#oroEmblema125)" strokeWidth="2.6" />
          <path
            d="M8 19 L4 7 L17 13 L25 3 L33 13 L46 7 L42 19"
            stroke="url(#oroEmblema125)"
            strokeWidth="2.6"
            strokeLinejoin="miter"
          />
          <circle cx="4" cy="4.5" r="1.8" fill="url(#oroEmblema125)" />
          <circle cx="25" cy="1.5" r="2" fill="url(#oroEmblema125)" />
          <circle cx="46" cy="4.5" r="1.8" fill="url(#oroEmblema125)" />
        </g>

        {/* Estrella Central entre coronas */}
        <polygon
          points="208,49 211,58 220,58 213,63 216,72 208,67 200,72 203,63 196,58 205,58"
          fill="url(#oroEmblema125)"
        />

        {/* NÚMERO 1 */}
        <path
          d="M52 104 L88 92 L88 222 C88 228 94 230 104 231 L104 237 L48 237 L48 231 C58 230 64 228 64 222 L64 114 C64 109 59 108 52 110 Z"
          fill="url(#oroEmblema125)"
        />

        {/* NÚMERO 2 + LAZO INFINITO + NÚMERO 5 ENLAZADOS */}
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="
            M124 148
            C116 146 114 134 118 120
            C125 98 152 88 180 94
            C208 100 220 124 212 152
            C204 178 178 202 146 226
            C172 214 202 220 228 236
            C254 252 278 266 302 260
            C322 254 330 236 324 218
            C318 200 296 192 274 198
            C256 203 244 214 236 224
            L228 218
            C240 198 262 184 288 184
            C314 184 334 196 342 214
            L340 194
            C328 164 294 152 258 164
            C248 168 239 173 232 179
            L242 94
            L340 94
            L332 112
            L258 112
            L251 154
            C284 142 332 150 352 186
            C368 216 364 258 338 282
            C310 306 266 304 232 282
            C214 270 198 256 182 246
            C154 228 124 230 112 248
            C102 264 110 284 132 288
            C156 292 182 278 204 260
            L212 267
            C186 292 154 306 122 300
            C92 294 82 268 96 244
            C106 228 124 216 144 202
            C174 180 192 158 194 134
            C196 112 182 100 162 102
            C144 104 136 116 138 130
            C140 140 132 149 124 148
            Z
          "
          fill="url(#oroEmblema125)"
        />

        {/* Texto AÑOS */}
        <text
          x="216"
          y="338"
          textAnchor="middle"
          fill="url(#oroEmblema125)"
          fontSize="23"
          fontWeight="700"
          letterSpacing="6"
          fontFamily="Georgia, 'Times New Roman', serif"
        >
          AÑOS
        </text>
      </svg>
    </>
  );
}


export default function FondoCamiseta() {
  const { theme } = useTheme();

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      {/* Fundido suave al cambiar de camiseta */}
      <AnimatePresence initial={false}>
        <motion.div
          key={theme}
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
        >
          {theme === 'light' && <FondoPrincipal />}
          {theme === 'dark' && <FondoAlterna />}
          {theme === 'third' && <FondoTercera />}
        </motion.div>
      </AnimatePresence>

      {/* Textura de tela y viñeta, comunes a las 3 camisetas */}
      <div className="textura-ruido absolute inset-0 opacity-[0.07] mix-blend-multiply" />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(120% 85% at 50% 0%, transparent 55%, rgba(0,0,0,0.22))',
        }}
      />

      {/* Corte diagonal inferior hacia la siguiente sección */}
      <div
        className="absolute inset-x-0 bottom-0 h-12 bg-paper md:h-[72px]"
        style={{ clipPath: 'polygon(0 100%, 100% 0, 100% 100%)' }}
      />
    </div>
  );
}
