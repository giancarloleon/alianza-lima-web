// =====================================================================
// LEYENDAS QUE PASARON POR ALIANZA LIMA (página /leyendas)
//
// Regla: solo datos contrastados. Si un dato no está confirmado se omite
// y la ficha se marca con `pendiente: true` (se muestra "ficha en ampliación").
// Las biografías largas viven en club.ts (BIOGRAFIAS) y se reutilizan aquí.
//
// Fotos: /public/leyendas/<clave>.jpg (las agrega el equipo). Si falta,
// la tarjeta muestra un retrato tipográfico con las iniciales.
//
// Fuentes extra: Depor (aniversario 122), Andina («jugadores más históricos»),
// Trome, Libero, La República, Topmercato, Futbolperuano.com.
// =====================================================================

import { BIOGRAFIAS, POTRILLOS } from './club';

export type Epoca =
  | 'Fundadores y Rodillo Negro'
  | 'Años 40 y 50'
  | 'Años 60'
  | 'Generación dorada (70)'
  | 'Los Potrillos (80)'
  | 'Años 90 y 2000'
  | 'Era moderna';

export const EPOCAS: Epoca[] = [
  'Fundadores y Rodillo Negro',
  'Años 40 y 50',
  'Años 60',
  'Generación dorada (70)',
  'Los Potrillos (80)',
  'Años 90 y 2000',
  'Era moderna',
];

export type Posicion = 'Arquero' | 'Defensa' | 'Mediocampista' | 'Delantero';

export type Leyenda = {
  clave: string;
  nombre: string;
  apodo?: string;
  /** Se omite si no está confirmada. */
  posicion?: Posicion;
  epoca: Epoca;
  /** Etapa(s) en el club, solo si está confirmada. */
  periodo?: string;
  /** Títulos nacionales con Alianza, solo los confirmados. */
  titulos?: number[];
  resumen: string;
  parrafos?: string[];
  datos?: { k: string; v: string }[];
  /** Integrante del plantel fallecido en el Fokker (enlaza a /fokker). */
  fokker?: boolean;
  /** Falta contenido verificado: la UI lo indica con discreción. */
  pendiente?: boolean;
};

const bio = (clave: string) => BIOGRAFIAS.find((b) => b.clave === clave);
const desdeBio = (
  clave: string,
  extra: Pick<Leyenda, 'epoca'> & Partial<Leyenda>
): Leyenda => {
  const b = bio(clave)!;
  return {
    clave,
    nombre: b.nombre,
    apodo: b.apodo,
    resumen: b.parrafos[0],
    parrafos: b.parrafos,
    datos: b.datos,
    ...extra,
  };
};

export const LEYENDAS: Leyenda[] = [
  /* ---------------- Fundadores y Rodillo Negro ---------------- */
  desdeBio('villanueva', {
    posicion: 'Delantero',
    epoca: 'Fundadores y Rodillo Negro',
    periodo: '1927–1943',
    titulos: [1927, 1928, 1931, 1932, 1933, 1934],
  }),
  desdeBio('valdivieso', { posicion: 'Arquero', epoca: 'Fundadores y Rodillo Negro' }),
  desdeBio('lavalle', { posicion: 'Delantero', epoca: 'Fundadores y Rodillo Negro' }),

  /* ---------------- Años 40 y 50 ---------------- */
  {
    clave: 'heredia',
    nombre: 'Cornelio Heredia',
    posicion: 'Defensa',
    epoca: 'Años 40 y 50',
    resumen: 'Ganó cuatro títulos nacionales con Alianza Lima y defendió la blanquiazul durante 13 temporadas.',
    datos: [
      { k: 'Temporadas', v: '13' },
      { k: 'Títulos', v: '4' },
    ],
    pendiente: true, // TODO: confirmar posición y años exactos
  },
  {
    clave: 'benitez',
    nombre: 'Víctor Benítez',
    posicion: 'Mediocampista',
    epoca: 'Años 40 y 50',
    resumen: 'Retratado en los murales de la calle aliancista junto a los ídolos de su generación.',
    pendiente: true, // TODO: biografía, posición y época verificadas
  },
  {
    clave: 'salinas',
    nombre: 'Emilio Salinas',
    apodo: 'El Feo',
    posicion: 'Delantero',
    epoca: 'Años 40 y 50',
    resumen: 'Retratado en los murales de la calle aliancista junto a los ídolos de su generación.',
    pendiente: true, // TODO: biografía, posición y época verificadas
  },

  /* ---------------- Años 60 ---------------- */
  desdeBio('leon', {
    posicion: 'Delantero',
    epoca: 'Años 60',
    periodo: '1961–1970',
    titulos: [1962, 1963, 1965],
    datos: [
      { k: 'En Alianza', v: '1961–1970' },
      { k: 'Goleador del torneo', v: '1963 y 1967' },
      { k: 'Selección', v: 'Mundial México 1970' },
    ],
  }),
  {
    clave: 'zegarra',
    nombre: 'Víctor Zegarra',
    apodo: 'Pitín',
    posicion: 'Mediocampista',
    epoca: 'Años 60',
    resumen:
      'Uno de los grandes símbolos del club: sus 128 goles en 369 partidos lo colocan entre los referentes de la historia blanquiazul.',
    datos: [
      { k: 'Goles', v: '128' },
      { k: 'Partidos', v: '369' },
    ],
  },
  {
    clave: 'baylon',
    nombre: 'Julio Baylón',
    posicion: 'Delantero',
    epoca: 'Años 60',
    periodo: '1965–1973',
    titulos: [1965],
    resumen:
      'Nueve temporadas en Alianza Lima (1965–1973). Campeón en 1965 e integrante del ataque de los sesenta junto a Perico León, Cubillas y Pitín Zegarra.',
  },
  desdeBio('cubillas', {
    posicion: 'Mediocampista',
    epoca: 'Años 60',
    periodo: '1966–1972 y 1977–1978',
    titulos: [1977, 1978],
  }),

  /* ---------------- Generación dorada (70) ---------------- */
  desdeBio('cueto', {
    posicion: 'Mediocampista',
    epoca: 'Generación dorada (70)',
    periodo: '1968–1971 y 1975–1978',
    titulos: [1975, 1977, 1978],
  }),
  desdeBio('sotil', { posicion: 'Delantero', epoca: 'Generación dorada (70)', titulos: [1977, 1978] }),
  {
    clave: 'velasquez',
    nombre: 'José Velásquez',
    apodo: 'El Patrón',
    posicion: 'Mediocampista',
    epoca: 'Generación dorada (70)',
    resumen:
      'Pieza del mediocampo de la generación dorada junto a Cueto y Cubillas. En 1987, tras la tragedia del Fokker, volvió para ayudar al club a terminar la temporada.',
  },
  {
    clave: 'la-rosa',
    nombre: 'Guillermo La Rosa',
    posicion: 'Delantero',
    epoca: 'Generación dorada (70)',
    resumen:
      'Integró la ofensiva de la generación dorada que se reunió en 1977 con el regreso de Cubillas y Sotil, junto a Cueto y Velásquez.',
  },
  {
    clave: 'duarte',
    nombre: 'Jaime Duarte',
    posicion: 'Defensa',
    epoca: 'Generación dorada (70)',
    resumen: 'Recordado por la hinchada entre los ídolos históricos del club.',
    pendiente: true, // TODO: biografía verificada
  },

  /* ---------------- Los Potrillos (80) ---------------- */
  ...POTRILLOS.map<Leyenda>((p) => ({
    clave: `potrillo-${p.clave}`,
    nombre: p.nombre,
    // TODO(contenido): posición de cada potrillo (solo se indica la confirmada).
    posicion: p.clave === 'gonzalez-ganoza' ? 'Arquero' : undefined,
    epoca: 'Los Potrillos (80)',
    resumen:
      'Integrante del plantel que perdió la vida en la tragedia del Fokker el 8 de diciembre de 1987. Alianza era líder del campeonato.',
    fokker: true,
  })),

  /* ---------------- Años 90 y 2000 ---------------- */
  {
    clave: 'waldir',
    nombre: 'Waldir Sáenz',
    apodo: 'Wally',
    posicion: 'Delantero',
    epoca: 'Años 90 y 2000',
    periodo: '1992–1999, 2001–2005 y 2008',
    titulos: [1997, 2001, 2003, 2004],
    resumen:
      'Máximo goleador en la historia del club, con más de 170 goles en 14 temporadas. Campeón en 1997, 2001, 2003 y 2004.',
    datos: [
      { k: 'En Alianza', v: '1992–1999, 2001–2005 y 2008' },
      { k: 'Goles', v: 'Más de 170 (las fuentes citan 176 y 178)' },
    ],
  },
  {
    clave: 'jayo',
    nombre: 'Juan Jayo',
    posicion: 'Mediocampista',
    epoca: 'Años 90 y 2000',
    titulos: [2003, 2004],
    resumen: 'Volante del plantel bicampeón de 2003 y 2004, que ganó ambas finales a Sporting Cristal.',
  },
  {
    clave: 'soto',
    nombre: 'José Soto',
    posicion: 'Defensa',
    epoca: 'Años 90 y 2000',
    titulos: [2003, 2004],
    resumen: 'Integrante del plantel bicampeón de 2003 y 2004.',
    pendiente: true, // TODO: confirmar posición y trayectoria
  },
  {
    clave: 'butron',
    nombre: 'Leao Butrón',
    posicion: 'Arquero',
    epoca: 'Años 90 y 2000',
    resumen:
      'Arquero durante nueve temporadas. Figura de la final de 2003 al atajar dos penales y tres veces campeón nacional con el club.',
    datos: [
      { k: 'Temporadas', v: '9' },
      { k: 'Títulos', v: '3' },
    ],
  },
  {
    clave: 'farfan',
    nombre: 'Jefferson Farfán',
    apodo: 'La Foquita',
    posicion: 'Delantero',
    epoca: 'Años 90 y 2000',
    titulos: [2001, 2003, 2004],
    resumen:
      'Formado en el club, campeón en 2001, 2003 y 2004 antes de partir a Europa. Volvió en 2021 y fue capitán del equipo.',
  },
  {
    clave: 'aguirre',
    nombre: 'Wilmer Aguirre',
    apodo: 'El Zorrito',
    posicion: 'Delantero',
    epoca: 'Años 90 y 2000',
    resumen: 'Señalado como el jugador con más títulos nacionales en la historia de Alianza Lima.',
    pendiente: true, // TODO: lista exacta de títulos
  },

  /* ---------------- Era moderna ---------------- */
  {
    clave: 'barcos',
    nombre: 'Hernán Barcos',
    apodo: 'El Pirata',
    posicion: 'Delantero',
    epoca: 'Era moderna',
    titulos: [2021, 2022],
    resumen: 'Pieza angular del bicampeonato 2021–2022. El club lo reconoce entre sus máximos ídolos.',
  },
];
