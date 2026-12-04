// Geometría de la calle y guion de cámara del paseo por Matute.
// Unidades = metros aprox. La calle avanza hacia −z; la pared de murales
// está a la izquierda (x negativo) y mira hacia +x.

import { MURALES, PROPORCION_MURAL } from '../datos/murales';

export const ALTO_MURAL = 3.2;
export const ANCHO_MURAL = ALTO_MURAL * PROPORCION_MURAL; // ≈ 7.65
export const SEPARACION = 3.4; // entre murales (ahí van los postes)
export const PARED_X = -3.5;
export const VEREDA_ANCHO = 2.2;
export const BORDE_VEREDA_X = PARED_X + VEREDA_ANCHO; // ≈ -1.3
export const BASE_MURAL = 0.75; // altura del borde inferior del mural
export const CENTRO_MURAL_Y = BASE_MURAL + ALTO_MURAL / 2;
export const INICIO_Z = 4;
export const PRIMER_MURAL_Z = -5;
export const FOV = 55;

/** Centro (z) del mural i. */
export const centroMuralZ = (i: number) =>
  PRIMER_MURAL_Z - i * (ANCHO_MURAL + SEPARACION) - ANCHO_MURAL / 2;

export const FIN_MURALES_Z = centroMuralZ(MURALES.length - 1) - ANCHO_MURAL / 2;
export const ESTADIO_Z = FIN_MURALES_Z - 40;
/** Donde termina el paseo: frente al estadio, con las torres a la vista. */
export const FINAL_Z = ESTADIO_Z + 24;
/** La pared de murales termina poco después del último mural. */
export const FIN_PARED_Z = FIN_MURALES_Z - 3;

/** Postes: antes del primer mural, entre murales y después del último. */
export const POSTES_Z: number[] = [
  PRIMER_MURAL_Z + SEPARACION / 2,
  ...MURALES.map((_, i) => centroMuralZ(i) - ANCHO_MURAL / 2 - SEPARACION / 2),
  FIN_MURALES_Z - 9,
  FIN_MURALES_Z - 18,
];

export type Toma = {
  x: number;
  y: number;
  z: number;
  yaw: number; // 0 = mira a −z (calle) · π/2 = mira a −x (pared)
  pitch: number;
};

type Clave = Toma & { peso: number; enfrente: number | null; giro?: boolean };

const CAMINAR_X = -0.35; // borde de la pista (los postes están en el filo de la vereda)
const CAMINAR_Y = 1.68;
const YAW_CAMINAR = 0.32; // mirada ligeramente hacia los murales

/** Distancia a la pared para que el mural ocupe ~90% del alto de pantalla. */
export function distanciaFrente() {
  return (ALTO_MURAL * 0.56) / Math.tan(((FOV / 2) * Math.PI) / 180);
}

/** Ancho de pared visible estando de frente, según la proporción de pantalla. */
function anchoVisible(aspecto: number) {
  return 2 * distanciaFrente() * Math.tan(((FOV / 2) * Math.PI) / 180) * aspecto;
}

export type Recorrido = {
  claves: Clave[];
  acumulado: number[]; // peso acumulado hasta cada clave
  total: number;
};

/** Construye el guion: caminar → girar 90° → deslizarse por el mural → volver a la calle. */
export function crearRecorrido(aspecto: number): Recorrido {
  const D = distanciaFrente();
  const frenteX = PARED_X + D;
  const desliz = Math.max(0.4, ANCHO_MURAL - anchoVisible(aspecto) * 0.92);

  const claves: Clave[] = [
    { x: CAMINAR_X, y: CAMINAR_Y, z: INICIO_Z, yaw: 0.05, pitch: 0.02, peso: 0, enfrente: null },
  ];
  const ultima = () => claves[claves.length - 1];
  const caminar = (z: number, yaw = YAW_CAMINAR) =>
    claves.push({
      x: CAMINAR_X,
      y: CAMINAR_Y,
      z,
      yaw,
      pitch: 0.02,
      peso: Math.abs(ultima().z - z) / 4.5,
      enfrente: null,
    });

  MURALES.forEach((_, i) => {
    const c = centroMuralZ(i);
    caminar(c + ANCHO_MURAL / 2 + 1.4);
    // Giro de 90° hacia la pared
    claves.push({ x: frenteX, y: CENTRO_MURAL_Y, z: c + desliz / 2, yaw: Math.PI / 2, pitch: 0, peso: 1.3, enfrente: i, giro: true });
    // Deslizamiento a lo largo del mural
    claves.push({ x: frenteX, y: CENTRO_MURAL_Y, z: c - desliz / 2, yaw: Math.PI / 2, pitch: 0, peso: Math.max(1.6, desliz / 1.3), enfrente: i });
    // Pausa breve frente al final del mural
    claves.push({ ...ultima(), peso: 0.35, enfrente: i });
    // Volver a la calle
    claves.push({ x: CAMINAR_X, y: CAMINAR_Y, z: c - ANCHO_MURAL / 2 - 0.6, yaw: YAW_CAMINAR, pitch: 0.02, peso: 1.2, enfrente: null, giro: true });
  });

  // Hacia el estadio
  caminar(FIN_MURALES_Z - 8, 0.08);
  claves.push({ x: 1.2, y: CAMINAR_Y, z: ESTADIO_Z + 32, yaw: 0, pitch: 0.06, peso: 3.5, enfrente: null });
  claves.push({ x: 1.2, y: 1.9, z: FINAL_Z, yaw: 0, pitch: 0.2, peso: 1.8, enfrente: null });

  const acumulado: number[] = [];
  let t = 0;
  claves.forEach((k) => {
    t += k.peso;
    acumulado.push(t);
  });
  return { claves, acumulado, total: t };
}

const suave = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export type Muestra = Toma & {
  enfrente: number | null; // mural frente al que estamos (si estamos de frente)
  cerca: number | null; // mural más próximo en la calle
  caminando: boolean;
  avanceEstadio: number; // 0 … 1 en el tramo final
};

/** Toma de cámara para un progreso p (0 … 1). */
export function muestrear(r: Recorrido, p: number): Muestra {
  const objetivo = Math.max(0, Math.min(1, p)) * r.total;
  let i = 1;
  while (i < r.claves.length - 1 && r.acumulado[i] < objetivo) i++;
  const a = r.claves[i - 1];
  const b = r.claves[i];
  const inicio = r.acumulado[i - 1];
  const t0 = b.peso > 0 ? (objetivo - inicio) / b.peso : 1;
  const t = b.giro ? suave(Math.max(0, Math.min(1, t0))) : Math.max(0, Math.min(1, t0));

  const z = lerp(a.z, b.z, t);
  // Mural más cercano en z
  let cerca: number | null = null;
  let mejor = Infinity;
  MURALES.forEach((_, k) => {
    const dz = Math.abs(centroMuralZ(k) - z);
    if (dz < mejor) {
      mejor = dz;
      cerca = k;
    }
  });
  if (mejor > ANCHO_MURAL) cerca = null;

  const enfrente =
    b.enfrente !== null && (!b.giro || t > 0.75) ? b.enfrente : a.enfrente !== null && b.giro && t < 0.25 ? a.enfrente : null;

  return {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    z,
    yaw: lerp(a.yaw, b.yaw, t),
    pitch: lerp(a.pitch, b.pitch, t),
    enfrente,
    cerca,
    caminando: Math.abs(a.yaw - b.yaw) < 0.3 && b.enfrente === null,
    avanceEstadio: Math.max(0, Math.min(1, (FIN_MURALES_Z - z) / (FIN_MURALES_Z - FINAL_Z))),
  };
}

/** Progreso (0 … 1) en el que la cámara queda de frente al mural i. */
export function progresoDeMural(r: Recorrido, i: number) {
  const k = r.claves.findIndex((c) => c.enfrente === i && c.giro);
  return k < 0 ? 0 : r.acumulado[k] / r.total;
}

/** Posición en la pared (mundo) de un punto del mural dado en % de la imagen. */
export function puntoEnMural(i: number, xPct: number, yPct: number) {
  return {
    x: PARED_X + 0.06,
    y: BASE_MURAL + ALTO_MURAL * (1 - yPct / 100),
    z: centroMuralZ(i) + ANCHO_MURAL / 2 - (xPct / 100) * ANCHO_MURAL,
  };
}
