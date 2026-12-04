'use client';

// Kit para dibujar los murales del barrio en SVG.
// Cada mural es un <Lienzo>: se "pinta" por capas al entrar en pantalla
// (variantes de framer-motion que bajan por el árbol) y, ya pintado, sigue
// vivo con animaciones en bucle (solo si `vivo`: sin movimiento reducido y
// fuera del collage estático del hero).

import { motion, useReducedMotion, type Variants } from 'framer-motion';
import { createContext, useContext, useId, useMemo, type ReactNode } from 'react';

type Ctx = { vivo: boolean; id: string; ancho: number; alto: number };
const LienzoCtx = createContext<Ctx>({ vivo: false, id: 'x', ancho: 1000, alto: 500 });
export const useLienzo = () => useContext(LienzoCtx);

export type PropsMural = {
  /** true: se pinta al entrar en pantalla y queda animado. false: estático. */
  animar?: boolean;
  /** cover (tarjetas/collage) o contain (visor). */
  ajuste?: 'cubrir' | 'contener';
  className?: string;
  /** false: ya pintado, se queda quieto (las animaciones en bucle vuelven al reposo). */
  moverse?: boolean;
  /**
   * Si se pasa, el contenedor decide cuándo pintarlo (true = pintar). Si no,
   * se pinta solo al entrar en pantalla. Las tarjetas lo pasan porque su
   * recorte de rodillo impide que el SVG detecte por sí mismo que es visible.
   */
  pintado?: boolean;
};

export const FUENTE = {
  fileteado: 'var(--f-fileteado), serif',
  firma: 'var(--f-firma), cursive',
  brocha: 'var(--f-brocha), cursive',
  plantilla: 'var(--f-plantilla), Impact, sans-serif',
};

/* ---------- aleatorio con semilla (mismo dibujo en servidor y cliente) ---------- */
export function azar(semilla: number) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const r2 = (n: number) => Math.round(n * 100) / 100;

/** Pose de reposo de una animación en bucle: el primer valor de cada fotograma. */
export function reposo(k: Record<string, unknown>) {
  return Object.fromEntries(Object.entries(k).map(([p, v]) => [p, Array.isArray(v) ? v[0] : p === 'rotate' ? 0 : v]));
}

/* ---------- Lienzo ---------- */
export function Lienzo({
  ancho,
  alto,
  fondo,
  titulo,
  animar = false,
  ajuste = 'cubrir',
  className = '',
  moverse = true,
  pintado,
  children,
}: PropsMural & { ancho: number; alto: number; fondo: string; titulo: string; children: ReactNode }) {
  const reducir = useReducedMotion();
  const id = useId().replace(/:/g, '');
  const vivo = animar && !reducir && moverse;
  const pintar = animar && !reducir;

  return (
    <LienzoCtx.Provider value={{ vivo, id, ancho, alto }}>
      <motion.svg
        viewBox={`0 0 ${ancho} ${alto}`}
        preserveAspectRatio={ajuste === 'cubrir' ? 'xMidYMid slice' : 'xMidYMid meet'}
        role="img"
        aria-label={titulo}
        className={`block h-full w-full ${className}`}
        initial={pintar ? 'oculto' : false}
        animate={!pintar ? 'visible' : pintado === undefined ? undefined : pintado ? 'visible' : 'oculto'}
        whileInView={pintar && pintado === undefined ? 'visible' : undefined}
        viewport={{ once: true, amount: 0.25 }}
      >
        <defs>
          {/* borde de brocha: tiembla un poco el contorno */}
          <filter id={`${id}-brocha`}>
            <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" result="t" />
            <feDisplacementMap in="SourceGraphic" in2="t" scale="5" />
          </filter>
          {/* spray: halo suave alrededor */}
          <filter id={`${id}-spray`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="6" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <pattern id={`${id}-rayas`} width="40" height="40" patternUnits="userSpaceOnUse">
            <rect width="40" height="40" fill="#f4f4f0" />
            <rect width="16" height="40" x="12" fill="#13204d" />
          </pattern>
          <pattern id={`${id}-rayasNegras`} width="36" height="36" patternUnits="userSpaceOnUse">
            <rect width="36" height="36" fill="#f2f2ee" />
            <rect width="14" height="36" x="11" fill="#111" />
          </pattern>
          <pattern id={`${id}-rayasMoradas`} width="38" height="38" patternUnits="userSpaceOnUse">
            <rect width="38" height="38" fill="#e9defa" />
            <rect width="15" height="38" x="11" fill="#3a1d7a" />
          </pattern>
          <pattern id={`${id}-rayasSepia`} width="34" height="34" patternUnits="userSpaceOnUse">
            <rect width="34" height="34" fill="#e8e1d4" />
            <rect width="13" height="34" x="10" fill="#242424" />
          </pattern>
          <linearGradient id={`${id}-oro`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff6cf" />
            <stop offset="0.35" stopColor="#ffd75e" />
            <stop offset="0.6" stopColor="#c9920e" />
            <stop offset="0.8" stopColor="#ffe58f" />
            <stop offset="1" stopColor="#a66f00" />
          </linearGradient>
        </defs>

        <rect width={ancho} height={alto} fill={fondo} />
        {children}
      </motion.svg>
    </LienzoCtx.Provider>
  );
}

/** url(#...) de un recurso del lienzo actual. */
export function useUrl() {
  const { id } = useLienzo();
  return (nombre: string) => `url(#${id}-${nombre})`;
}

/* ---------- Capas que se pintan en orden ---------- */
export function Capa({
  paso = 0,
  children,
  desde = 'fundido',
  ...resto
}: {
  paso?: number;
  children: ReactNode;
  desde?: 'fundido' | 'abajo' | 'escala';
} & React.SVGProps<SVGGElement>) {
  const v: Variants = {
    oculto: { opacity: 0, y: desde === 'abajo' ? 30 : 0, scale: desde === 'escala' ? 0.85 : 1 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { delay: paso * 0.32, duration: 0.7, ease: [0.22, 1, 0.36, 1] },
    },
  };
  return (
    <motion.g variants={v} style={{ transformBox: 'fill-box', transformOrigin: 'center' }} {...(resto as object)}>
      {children}
    </motion.g>
  );
}

/** Trazo que se dibuja (pathLength 0 → 1). */
export function Trazo({ paso = 0, d, duracion = 1.4, ...resto }: { paso?: number; d: string; duracion?: number } & React.SVGProps<SVGPathElement>) {
  const v: Variants = {
    oculto: { pathLength: 0, opacity: 0 },
    visible: { pathLength: 1, opacity: 1, transition: { delay: paso * 0.32, duration: duracion, ease: 'easeInOut' } },
  };
  return <motion.path d={d} variants={v} fill="none" {...(resto as object)} />;
}

/* ---------- Letrero: texto que se escribe de izquierda a derecha ---------- */
export function Letrero({
  x,
  y,
  texto,
  fuente,
  tam,
  relleno,
  borde,
  grosor = 0,
  sombra,
  rot = 0,
  paso = 0,
  ancla = 'middle',
  espaciado = 0,
  duracion = 1.1,
  estiloTexto,
}: {
  x: number;
  y: number;
  texto: string;
  fuente: keyof typeof FUENTE;
  tam: number;
  relleno: string;
  borde?: string;
  grosor?: number;
  sombra?: { dx: number; dy: number; color: string }[];
  rot?: number;
  paso?: number;
  ancla?: 'start' | 'middle' | 'end';
  espaciado?: number;
  duracion?: number;
  estiloTexto?: React.CSSProperties;
}) {
  const { id } = useLienzo();
  const mid = `${id}-m${useId().replace(/:/g, '')}`;
  const factor = { plantilla: 0.55, fileteado: 0.8, brocha: 0.72, firma: 0.55 }[fuente];
  const w = (texto.length * tam * factor + espaciado * texto.length) * 1.15 + 100;
  const x0 = ancla === 'middle' ? x - w / 2 : ancla === 'end' ? x - w : x - 30;
  const v: Variants = {
    oculto: { width: 0 },
    visible: { width: w, transition: { delay: paso * 0.32, duration: duracion, ease: [0.65, 0, 0.35, 1] } },
  };
  const comun = {
    x,
    y,
    textAnchor: ancla,
    fontFamily: FUENTE[fuente],
    fontSize: tam,
    letterSpacing: espaciado,
    style: { textTransform: fuente === 'plantilla' ? ('uppercase' as const) : undefined, ...estiloTexto },
  };
  return (
    <g transform={rot ? `rotate(${rot} ${x} ${y})` : undefined}>
      <mask id={mid} maskUnits="userSpaceOnUse">
        <motion.rect x={x0} y={y - tam * 1.4} height={tam * 2.2} fill="#fff" variants={v} />
      </mask>
      <g mask={`url(#${mid})`}>
        {sombra?.map((s, i) => (
          <text key={i} {...comun} x={x + s.dx} y={y + s.dy} fill={s.color} stroke={s.color} strokeWidth={grosor}>
            {texto}
          </text>
        ))}
        {borde && (
          <text {...comun} fill="none" stroke={borde} strokeWidth={grosor} strokeLinejoin="round">
            {texto}
          </text>
        )}
        <text {...comun} fill={relleno}>
          {texto}
        </text>
      </g>
    </g>
  );
}

/* ---------- Piezas reutilizables ---------- */
export function Estrella({ x, y, r, fill, stroke, sw = 3, rot = 0 }: { x: number; y: number; r: number; fill: string; stroke?: string; sw?: number; rot?: number }) {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2 + (rot * Math.PI) / 180;
    const rr = i % 2 ? r * 0.45 : r;
    return `${r2(x + Math.cos(a) * rr)},${r2(y + Math.sin(a) * rr)}`;
  }).join(' ');
  return <polygon points={pts} fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />;
}

export function CoronaSVG({ x, y, s = 1, rot = 0 }: { x: number; y: number; s?: number; rot?: number }) {
  const url = useUrl();
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s}) translate(-32 -26)`}>
      <path d="M4 14 L18 26 L32 4 L46 26 L60 14 L54 38 H10 Z" fill={url('oro')} stroke="#4a2f00" strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="9" y="37" width="46" height="7" rx="1.5" fill={url('oro')} stroke="#4a2f00" strokeWidth="2.5" />
      <circle cx="32" cy="4" r="3.5" fill="#fff3c4" stroke="#4a2f00" strokeWidth="1.5" />
      <circle cx="4" cy="14" r="3.2" fill="#fff3c4" stroke="#4a2f00" strokeWidth="1.5" />
      <circle cx="60" cy="14" r="3.2" fill="#fff3c4" stroke="#4a2f00" strokeWidth="1.5" />
      <path d="M22 44 v8 a2.5 2.5 0 0 0 5 0 v-8 M40 44 v4 a2.5 2.5 0 0 0 5 0 v-4" fill="#c9920e" />
    </g>
  );
}

/** Escudo a rayas (genérico, inspirado en el blanquiazul). */
export function EscudoRayas({ x, y, s = 1, tinta = '#13204d', papel = '#f4f4f0' }: { x: number; y: number; s?: number; tinta?: string; papel?: string }) {
  const { id } = useLienzo();
  const cid = `${id}-esc${useId().replace(/:/g, '')}`;
  const forma = 'M0 0 H80 V52 Q80 88 40 104 Q0 88 0 52 Z';
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) translate(-40 -52)`}>
      <clipPath id={cid}>
        <path d={forma} />
      </clipPath>
      <path d={forma} fill={papel} />
      <g clipPath={`url(#${cid})`}>
        {[10, 30, 50, 70].map((sx) => (
          <rect key={sx} x={sx - 5} y="18" width="10" height="90" fill={tinta} />
        ))}
        <rect x="0" y="0" width="80" height="18" fill={tinta} />
      </g>
      <path d={forma} fill="none" stroke={tinta} strokeWidth="5" />
      <text x="40" y="13" textAnchor="middle" fontFamily={FUENTE.plantilla} fontSize="11" fill={papel} letterSpacing="1">
        ALIANZA
      </text>
    </g>
  );
}

/** Flecha verde de SALIDA (como las de la tribuna). */
export function FlechaSalida({ x, y, s = 1, rot = 0, paso = 0 }: { x: number; y: number; s?: number; rot?: number; paso?: number }) {
  return (
    <Capa paso={paso} desde="escala">
      <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
        <path d="M-150 0 L-95 -55 L-95 -28 L150 -28 L150 28 L-95 28 L-95 55 Z" fill="#1f7a3d" stroke="#0d3b1c" strokeWidth="5" strokeLinejoin="round" />
        <text x="25" y="17" textAnchor="middle" fontFamily={FUENTE.plantilla} fontSize="50" fill="#f8e27a" letterSpacing="2">
          SALIDA
        </text>
      </g>
    </Capa>
  );
}

/** Papel picado cayendo. */
export function Confeti({ n = 40, semilla = 1, color = '#fff', zona }: { n?: number; semilla?: number; color?: string; zona?: [number, number, number, number] }) {
  const { vivo, ancho, alto } = useLienzo();
  const [zx, zy, zw, zh] = zona ?? [0, 0, ancho, alto];
  const piezas = useMemo(() => {
    const rnd = azar(semilla);
    return Array.from({ length: n }, () => ({
      x: zx + rnd() * zw,
      y: zy + rnd() * zh,
      _t: rnd(), // (se conservan las llamadas: misma posición que antes)
      r: rnd() * 90,
      _d: rnd(),
      s: 8 + rnd() * 10,
    }));
  }, [n, semilla, zx, zy, zw, zh]);
  // 3 tandas que caen juntas (antes, un componente animado por papelito)
  const TANDAS = [
    { t: 9, d: 0 },
    { t: 12, d: 3 },
    { t: 15, d: 6 },
  ];
  const caida = { y: [0, 40, 80], opacity: [0.9, 0.9, 0] };
  return (
    <g>
      {TANDAS.map((tanda, k) => (
        <motion.g
          key={k}
          animate={vivo ? caida : reposo(caida)}
          transition={vivo ? { duration: tanda.t, repeat: Infinity, delay: tanda.d, ease: 'linear' } : undefined}
        >
          {piezas
            .filter((_, i) => i % TANDAS.length === k)
            .map((p, i) => (
              <rect
                key={i}
                x={r2(p.x)}
                y={r2(p.y)}
                width={p.s}
                height={p.s}
                fill={color}
                opacity={0.9}
                transform={`rotate(${r2(p.r)} ${r2(p.x + p.s / 2)} ${r2(p.y + p.s / 2)})`}
              />
            ))}
        </motion.g>
      ))}
    </g>
  );
}

/** Algo que respira/late en bucle (solo si está vivo). */
export function Latido({
  children,
  escala = 1.05,
  duracion = 1.2,
  retraso = 0,
  y = 0,
  rotar = 0,
}: {
  children: ReactNode;
  escala?: number;
  duracion?: number;
  retraso?: number;
  y?: number;
  rotar?: number;
}) {
  const { vivo } = useLienzo();
  return (
    <motion.g
      style={{ transformBox: 'fill-box', transformOrigin: rotar ? 'bottom center' : 'center' }}
      animate={vivo ? { scale: [1, escala, 1], y: [0, y, 0], rotate: [0, rotar, 0] } : reposo({ scale: [1, escala, 1], y: [0, y, 0], rotate: [0, rotar, 0] })}
      transition={vivo ? { duration: duracion, repeat: Infinity, delay: retraso, ease: 'easeInOut' } : undefined}
    >
      {children}
    </motion.g>
  );
}

/** Llama de bengala que titila. */
export function Bengala({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  const { vivo, id } = useLienzo();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-7" y="0" width="14" height="60" rx="3" fill="#8b1d1d" />
      <motion.g
        style={{ transformBox: 'fill-box', transformOrigin: 'bottom center' }}
        animate={vivo ? { scaleY: [1, 1.18, 0.92, 1.1, 1], scaleX: [1, 0.9, 1.08, 0.95, 1] } : reposo({ scaleY: [1, 1.18, 0.92, 1.1, 1], scaleX: [1, 0.9, 1.08, 0.95, 1] })}
        transition={vivo ? { duration: 0.9, repeat: Infinity } : undefined}
        filter={`url(#${id}-spray)`}
      >
        <path d="M0 -95 C 30 -60 26 -20 12 0 H -12 C -26 -20 -30 -60 0 -95 Z" fill="#ff5a1f" />
        <path d="M0 -62 C 16 -40 14 -14 6 0 H -6 C -14 -14 -16 -40 0 -62 Z" fill="#ffd23f" />
      </motion.g>
      {vivo && (
        <motion.g animate={{ opacity: [0.2, 0.5, 0.2] }} transition={vivo ? { duration: 1.4, repeat: Infinity } : undefined}>
          <circle cx="0" cy="-40" r="90" fill="#ff7a2a" opacity="0.25" />
        </motion.g>
      )}
    </g>
  );
}

/* ---------- Hinchas ---------- */

/** Hincha de perfil simple: cabeza, torso a rayas y uno o dos brazos arriba. */
export function Hincha({
  x,
  y,
  s = 1,
  piel = '#7a4a2a',
  rayas,
  brazos = 1,
  retraso = 0,
  bufanda,
  quieto = false,
}: {
  x: number;
  y: number;
  s?: number;
  piel?: string;
  rayas: string;
  brazos?: 0 | 1 | 2;
  retraso?: number;
  bufanda?: string;
  /** true: no salta por su cuenta (lo mueve su grupo en <Multitud>). */
  quieto?: boolean;
}) {
  const { vivo } = useLienzo();
  return (
    <g transform={`translate(${r2(x)} ${r2(y)}) scale(${r2(s)})`}>
      <Salto quieto={quieto}
        animate={quieto ? undefined : vivo ? { y: [0, -10, 0] } : reposo({ y: [0, -10, 0] })}
        transition={!quieto && vivo ? { duration: 0.8, repeat: Infinity, delay: retraso, ease: 'easeInOut' } : undefined}
      >
        {brazos >= 1 && (
          <path d="M22 -10 L40 -78" stroke={piel} strokeWidth="13" strokeLinecap="round" />
        )}
        {brazos === 2 && <path d="M-22 -10 L-40 -78" stroke={piel} strokeWidth="13" strokeLinecap="round" />}
        {brazos >= 1 && <circle cx="41" cy="-82" r="10" fill={piel} />}
        {brazos === 2 && <circle cx="-41" cy="-82" r="10" fill={piel} />}
        <path d="M-34 70 V0 Q-34 -18 -14 -20 H14 Q34 -18 34 0 V70 Z" fill={rayas} stroke="#0a0a0a" strokeWidth="3" />
        {bufanda && <rect x="-28" y="-22" width="56" height="12" rx="5" fill={bufanda} />}
        <circle cx="0" cy="-42" r="22" fill={piel} stroke="#0a0a0a" strokeWidth="3" />
        <ellipse cx="0" cy="-34" rx="7" ry="9" fill="#2a0a0a" />
      </Salto>
    </g>
  );
}

/** motion.g, o un <g> simple cuando el que se mueve es el grupo. */
function Salto({ quieto, children, ...resto }: { quieto: boolean; children: ReactNode } & React.ComponentProps<typeof motion.g>) {
  if (quieto) return <g>{children}</g>;
  return <motion.g {...resto}>{children}</motion.g>;
}

/** Fila de hinchas generada con semilla. */
export function Multitud({
  x,
  y,
  ancho,
  filas = 2,
  s = 1,
  semilla = 3,
  rayas,
  pieles = ['#7a4a2a', '#a0663c', '#5b341c', '#c08457'],
  bufanda,
}: {
  x: number;
  y: number;
  ancho: number;
  filas?: number;
  s?: number;
  semilla?: number;
  rayas: string;
  pieles?: string[];
  bufanda?: string;
}) {
  const gente = useMemo(() => {
    const rnd = azar(semilla);
    const out: { x: number; y: number; s: number; piel: string; brazos: 0 | 1 | 2; f: number }[] = [];
    for (let f = 0; f < filas; f++) {
      const paso = 62 * s;
      for (let cx = x + (f % 2) * paso * 0.5; cx < x + ancho; cx += paso * (0.8 + rnd() * 0.4)) {
        out.push({
          x: cx,
          y: y + f * 70 * s,
          s: s * (0.85 + rnd() * 0.25) * (1 + f * 0.12),
          piel: pieles[Math.floor(rnd() * pieles.length)],
          brazos: (rnd() < 0.2 ? 0 : rnd() < 0.55 ? 1 : 2) as 0 | 1 | 2,
          f,
        });
        rnd(); // conserva la secuencia aleatoria (mismo dibujo que antes)
      }
    }
    return out;
  }, [x, y, ancho, filas, s, semilla, pieles]);
  const { vivo } = useLienzo();
  // Cada fila salta en 3 grupos con distinto desfase (antes, un componente
  // animado por hincha). Se respeta el orden de las filas: las de atrás primero.
  const salto = { y: [0, -10, 0] };
  return (
    <g>
      {Array.from({ length: filas }, (_, f) =>
        [0, 1, 2].map((g) => (
          <motion.g
            key={`${f}-${g}`}
            animate={vivo ? salto : reposo(salto)}
            transition={vivo ? { duration: 0.8, repeat: Infinity, delay: g * 0.27, ease: 'easeInOut' } : undefined}
          >
            {gente
              .filter((p, i) => p.f === f && i % 3 === g)
              .map((p, i) => (
                <Hincha key={i} x={p.x} y={p.y} s={p.s} piel={p.piel} rayas={rayas} brazos={p.brazos} bufanda={bufanda} quieto />
              ))}
          </motion.g>
        ))
      )}
    </g>
  );
}

/** Cara gritando, estilo caricatura de tribuna. */
export function CaraGrito({
  x,
  y,
  r = 60,
  piel = '#b5652e',
  rot = 0,
  gorro,
  retraso = 0,
}: {
  x: number;
  y: number;
  r?: number;
  piel?: string;
  rot?: number;
  gorro?: string;
  retraso?: number;
}) {
  const { vivo } = useLienzo();
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <motion.g
        animate={vivo ? { scale: [1, 1.05, 1], rotate: [0, -3, 0] } : reposo({ scale: [1, 1.05, 1], rotate: [0, -3, 0] })}
        transition={vivo ? { duration: 0.7, repeat: Infinity, delay: retraso } : undefined}
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
      >
        <ellipse cx="0" cy="0" rx={r * 0.85} ry={r} fill={piel} stroke="#120a05" strokeWidth={r * 0.06} />
        {gorro && <path d={`M${-r * 0.85} ${-r * 0.35} Q0 ${-r * 1.5} ${r * 0.85} ${-r * 0.35} Z`} fill={gorro} stroke="#120a05" strokeWidth={r * 0.05} />}
        {/* cejas fruncidas */}
        <path d={`M${-r * 0.55} ${-r * 0.32} L${-r * 0.12} ${-r * 0.18} M${r * 0.55} ${-r * 0.32} L${r * 0.12} ${-r * 0.18}`} stroke="#120a05" strokeWidth={r * 0.09} strokeLinecap="round" />
        <ellipse cx={-r * 0.32} cy={-r * 0.05} rx={r * 0.16} ry={r * 0.12} fill="#fff" />
        <ellipse cx={r * 0.32} cy={-r * 0.05} rx={r * 0.16} ry={r * 0.12} fill="#fff" />
        <circle cx={-r * 0.3} cy={-r * 0.04} r={r * 0.04} fill="#120a05" />
        <circle cx={r * 0.3} cy={-r * 0.04} r={r * 0.04} fill="#120a05" />
        {/* boca abierta */}
        <ellipse cx="0" cy={r * 0.5} rx={r * 0.45} ry={r * 0.36} fill="#5a0d0d" stroke="#120a05" strokeWidth={r * 0.05} />
        <rect x={-r * 0.36} y={r * 0.2} width={r * 0.72} height={r * 0.12} rx={r * 0.04} fill="#fff" />
        <ellipse cx="0" cy={r * 0.7} rx={r * 0.2} ry={r * 0.1} fill="#d9443a" />
      </motion.g>
    </g>
  );
}

/** Siluetas pintadas a dos tintas (alto contraste) con bordes de brocha. */
export function Mancha({ d, fill, paso = 0 }: { d: string; fill: string; paso?: number }) {
  const url = useUrl();
  return (
    <Capa paso={paso}>
      <path d={d} fill={fill} filter={url('brocha')} />
    </Capa>
  );
}

/** Rostro genérico de esténcil (sombras planas): no retrata a nadie en particular. */
export function Rostro({
  x,
  y,
  rx,
  ry,
  piel,
  sombra,
  luz,
  pelo,
  sonrisa = false,
}: {
  x: number;
  y: number;
  rx: number;
  ry: number;
  piel: string;
  sombra: string;
  luz?: string;
  pelo: string;
  sonrisa?: boolean;
}) {
  const u = rx / 50;
  return (
    <g transform={`translate(${x} ${y}) scale(${r2(u)} ${r2(ry / 60)})`}>
      <path d="M-24 50 L-22 90 H22 L24 50 Z" fill={sombra} />
      <ellipse cx="0" cy="0" rx="50" ry="60" fill={piel} />
      {/* media cara en sombra */}
      <path d="M8 -58 C40 -50 52 -10 46 20 C40 46 22 58 4 60 C18 30 20 -20 8 -58 Z" fill={sombra} />
      {luz && <path d="M-44 -20 C-48 0 -44 24 -34 38" stroke={luz} strokeWidth="5" fill="none" strokeLinecap="round" />}
      <ellipse cx="-50" cy="6" rx="8" ry="13" fill={piel} />
      <ellipse cx="50" cy="6" rx="8" ry="13" fill={sombra} />
      {/* cejas, ojos, nariz, boca */}
      <path d="M-32 -16 Q-20 -24 -8 -17 M8 -17 Q20 -24 32 -16" stroke={pelo} strokeWidth="6" fill="none" strokeLinecap="round" />
      <ellipse cx="-19" cy="-4" rx="7" ry="4.5" fill={pelo} />
      <ellipse cx="19" cy="-4" rx="7" ry="4.5" fill={pelo} />
      <path d="M-2 -6 L-9 20 Q0 26 9 20" stroke={sombra} strokeWidth="5" fill="none" strokeLinejoin="round" />
      {sonrisa ? (
        <path d="M-20 34 Q0 50 20 34 Q0 40 -20 34 Z" fill="#fff" stroke={pelo} strokeWidth="3" />
      ) : (
        <path d="M-16 36 Q0 42 16 36" stroke={pelo} strokeWidth="5" fill="none" strokeLinecap="round" />
      )}
      {/* pelo */}
      <path d="M-52 -14 C-60 -70 60 -76 52 -14 C40 -44 -40 -44 -52 -14 Z" fill={pelo} />
    </g>
  );
}
