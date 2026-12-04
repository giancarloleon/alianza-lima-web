// Murales del barrio de Matute (La Victoria) para la página /barrio.
// Los murales de la galería se redibujan en SVG animado (app/barrio/murales),
// inspirados en los de public/ideas. Las panorámicas de la calle son las fotos
// del carrusel y del paseo 3D (datos/murales.ts).
// Textos: solo hechos ya usados en datos/club.ts o lo que se ve en cada mural.
// TODO(contenido): faltan autores y ubicaciones exactas de cada mural.

import { px } from 'framer-motion';
import { MURALES } from './murales';

export type FuenteSala = 'fileteado' | 'brocha' | 'firma' | 'plantilla';

export interface MuralBarrio {
  id: string;
  /** Foto (solo las panorámicas). Los demás se dibujan en SVG: app/barrio/murales. */
  imagen?: string;
  ancho: number;
  alto: number;
  titulo: string;
  /** Frase pintada en la pared o lema corto. */
  leyenda: string;
  lugar: string;
  descripcion: string;
  /** Firma que se lee en el propio mural. */
  firma?: string;
}

export type Pieza =
  | { tipo: 'mural'; id: string; columnas: string; aspecto: string; foco?: string }
  | { tipo: 'cita'; texto: string; firma?: string; columnas: string; flecha?: boolean };

export interface Sala {
  id: string;
  numero: string;
  nombre: string;
  /** Texto de la placa de calle. */
  calle: string;
  intro: string;
  fuente: FuenteSala;
  /** Color de acento de la sala (sacado de sus murales). */
  color: string;
  piezas: Pieza[];
}

const panoramica = (id: number, slug: string, lugar: string, descripcion: string): MuralBarrio => {
  const m = MURALES.find((x) => x.id === id)!;
  return {
    id: slug,
    imagen: m.imagen,
    ancho: 2448,
    alto: 1024,
    titulo: m.titulo,
    leyenda: m.idolos.map((i) => (i.apodo ? `${i.apodo}` : i.nombre)).join(' · '),
    lugar,
    descripcion,
  };
};

export const MURALES_BARRIO: MuralBarrio[] = [
  // ---------- Raíces ----------
  {
    id: 'primero-buenos-amigos',
    ancho: 1000,
    alto: 700,
    titulo: 'Primero buenos amigos',
    leyenda: 'Entre caballos y football',
    lugar: 'Fachada de tres pisos · La Victoria',
    descripcion:
      'Pintado como una vieja fotografía en azul y blanco, recuerda a los muchachos que fundaron el club en 1901. Su nombre original, Sport Alianza, rinde homenaje a la caballeriza «Alianza» de la zona, de Augusto B. Leguía.',
  },
  panoramica(
    1,
    'los-fundadores',
    'Calle de los murales · Matute',
    'Alejandro «Manguera» Villanueva, cuyo nombre lleva hoy el estadio, y Juan Valdivieso, «El Mago», arquero y capitán del Rodillo Negro.'
  ),
  panoramica(
    2,
    'el-rodillo-negro',
    'Calle de los murales · Matute',
    'Los años de la gira por Chile de 1935 —seis victorias y un empate— que le dieron al equipo el apelativo de «Rodillo Negro».'
  ),

  // ---------- Ídolos ----------
  {
    id: 'poeta-de-la-zurda',
    ancho: 420,
    alto: 750,
    titulo: 'El Poeta de la Zurda',
    leyenda: 'César Cueto',
    lugar: 'Edificio completo · vista nocturna',
    descripcion:
      'César Cueto ocupa toda la fachada, en cuclillas y con la blanquiazul. Campeón en 1975, 1977 y 1978, volvió a ponerse la camiseta tras el Fokker en 1987.',
    firma: 'Todas las Sangres 1901',
  },
  {
    id: 'nene-10',
    ancho: 450,
    alto: 750,
    titulo: 'Nene 10',
    leyenda: 'Teófilo Cubillas',
    lugar: 'Edificio completo · vista nocturna',
    descripcion:
      'El «Nene» Cubillas, surgido de las menores del club, con el 10 en rojo y una corona en amarillo fosforescente. Goleador del torneo en 1966 y 1970, campeón en 1977 y 1978.',
    firma: 'Todas las Sangres 1901',
  },
  panoramica(
    3,
    'la-dupla-de-oro',
    'Calle de los murales · Matute',
    'Perico León, «Pitín» Zegarra y José Velásquez: la base de los sesenta de la que nació la generación dorada.'
  ),
  panoramica(
    4,
    'la-generacion-dorada',
    'Esquina de la avenida · Matute',
    'Cubillas, Sotil y Cueto, de dos pisos de alto, flanqueados por Manguera Villanueva y José González Ganoza.'
  ),
  panoramica(5, 'goleadores-historicos', 'Calle de los murales · Matute', 'Juan Jayo y Waldir Sáenz, ídolos de los años noventa y dos mil.'),
  panoramica(6, 'bicampeones-modernos', 'Calle de los murales · Matute', 'Jefferson Farfán y Wilmer Aguirre, de la generación más reciente.'),

  // ---------- La fe ----------
  {
    id: 'senor-de-los-milagros',
    ancho: 1200,
    alto: 540,
    titulo: 'Señor de los Milagros',
    leyenda: 'La fe de un pueblo',
    lugar: 'Muro de cuadra entera · La Victoria',
    descripcion:
      'El Cristo morado bajo el arco y, a su lado, la hinchada. El morado de octubre y el blanquiazul comparten la misma pared.',
  },
  {
    id: 'la-fe-de-un-pueblo',
    ancho: 1200,
    alto: 500,
    titulo: 'La fe de un pueblo',
    leyenda: 'Alianza Lima · 1901',
    lugar: 'Muro de cuadra entera · La Victoria',
    descripcion:
      'Letras doradas de brocha sobre una tribuna en morado: coronas, estrellas, manos que rezan con el escudo y el año de fundación.',
  },
  {
    id: 'cultura-popular',
    ancho: 1200,
    alto: 560,
    titulo: 'Cultura Popular',
    leyenda: 'Música, barrio y escudo',
    lugar: 'Interior · marco de fileteado',
    descripcion:
      'Un marco dorado de fileteado rodea a cantantes y músicos de la tradición criolla y afroperuana. El escudo corona la escena.',
  },
  {
    id: 'alegria-y-sentimiento-popular',
    ancho: 1000,
    alto: 680,
    titulo: 'Alegría y sentimiento popular',
    leyenda: 'Blanco y negro, como la camiseta',
    lugar: 'Fachada y portones · La Victoria',
    descripcion:
      'Una celebración en blanco y negro que se extiende sobre puertas y paredes: jugadores e hinchas abrazados en el mismo grito.',
  },

  // ---------- La tribuna ----------
  {
    id: 'salida-la-caldera',
    ancho: 1200,
    alto: 730,
    titulo: 'La Caldera',
    leyenda: 'Salida',
    lugar: 'Estadio Alejandro Villanueva · tribuna',
    descripcion:
      'Bengalas, papel picado y gargantas abiertas. El mural acompaña la bajada de la tribuna y apunta hacia la salida con una flecha verde.',
  },
  {
    id: 'salida-la-hinchada',
    ancho: 1200,
    alto: 460,
    titulo: 'La hinchada',
    leyenda: 'Alianza Lima 1901',
    lugar: 'Estadio Alejandro Villanueva · salida',
    descripcion: 'Una multitud que canta detrás de una bandera gigante con el nombre del club y el año de fundación.',
  },
  {
    id: 'salida-el-bombo',
    ancho: 1200,
    alto: 460,
    titulo: 'El bombo',
    leyenda: 'Salida',
    lugar: 'Estadio Alejandro Villanueva · salida',
    descripcion: 'Trazos expresionistas, bombos y bocas abiertas: el sonido de la tribuna convertido en pintura.',
  },

  // ---------- Hermandad ----------
  {
    id: 'un-solo-corazon',
    ancho: 1200,
    alto: 350,
    titulo: 'Un solo corazón',
    leyenda: '1987 – ∞',
    lugar: 'Muro largo · La Victoria',
    descripcion:
      'Alianza Lima y Colo-Colo en un mismo muro. Tras el Fokker, Colo-Colo cedió cuatro jugadores a Alianza; de ese gesto nació una hermandad duradera entre ambos clubes.',
    firma: 'Todas las Sangres 1901',
  },
];

export const SALAS: Sala[] = [
  {
    id: 'raices',
    numero: 'I',
    nombre: 'Raíces',
    calle: 'Jr. Fundadores 1901',
    intro:
      'Antes del estadio, antes de los títulos, hubo un grupo de amigos y una caballeriza. Estos muros cuentan el origen y a los primeros que hicieron temblar las canchas.',
    fuente: 'fileteado',
    color: '#9cc3ff',
    piezas: [
      { tipo: 'mural', id: 'primero-buenos-amigos', columnas: 'lg:col-span-4', aspecto: 'aspect-[10/7]' },
      { tipo: 'cita', texto: 'Primero buenos amigos, entre caballos y football.', firma: 'Pintado en la fachada', columnas: 'lg:col-span-2' },
      { tipo: 'mural', id: 'los-fundadores', columnas: 'lg:col-span-6', aspecto: 'aspect-[2448/1024]' },
      { tipo: 'mural', id: 'el-rodillo-negro', columnas: 'lg:col-span-6', aspecto: 'aspect-[2448/1024]' },
    ],
  },
  {
    id: 'idolos',
    numero: 'II',
    nombre: 'Los ídolos',
    calle: 'Av. de los Ídolos',
    intro:
      'Edificios enteros convertidos en retratos. De noche, con las luces encendidas, los ídolos vuelven a mirar al barrio desde lo alto.',
    fuente: 'plantilla',
    color: '#ff4d4d',
    piezas: [
      { tipo: 'mural', id: 'poeta-de-la-zurda', columnas: 'lg:col-span-2', aspecto: 'aspect-[3/5]' },
      { tipo: 'mural', id: 'nene-10', columnas: 'lg:col-span-2', aspecto: 'aspect-[3/5]' },
      { tipo: 'cita', texto: 'Todas las sangres.', firma: 'Firma de los murales de Cueto, Cubillas y Un solo corazón', columnas: 'lg:col-span-2' },
      { tipo: 'mural', id: 'la-generacion-dorada', columnas: 'lg:col-span-6', aspecto: 'aspect-[2448/1024]' },
      { tipo: 'mural', id: 'la-dupla-de-oro', columnas: 'lg:col-span-6', aspecto: 'aspect-[2448/1024]' },
      { tipo: 'mural', id: 'goleadores-historicos', columnas: 'lg:col-span-3', aspecto: 'aspect-[2448/1024]' },
      { tipo: 'mural', id: 'bicampeones-modernos', columnas: 'lg:col-span-3', aspecto: 'aspect-[2448/1024]' },
    ],
  },
  {
    id: 'fe',
    numero: 'III',
    nombre: 'La fe de un pueblo',
    calle: 'Pje. Señor de los Milagros',
    intro:
      'En La Victoria el fútbol se vive como una devoción. Morado de procesión, dorado de corona y la música criolla que suena en cada esquina.',
    fuente: 'firma',
    color: '#f5c542',
    piezas: [
      { tipo: 'mural', id: 'senor-de-los-milagros', columnas: 'lg:col-span-6', aspecto: 'aspect-[1200/540]' },
      { tipo: 'mural', id: 'la-fe-de-un-pueblo', columnas: 'lg:col-span-3', aspecto: 'aspect-[1215/500]' },
      { tipo: 'mural', id: 'cultura-popular', columnas: 'lg:col-span-3', aspecto: 'aspect-[1215/500]', foco: 'object-[50%_40%]' },
      { tipo: 'mural', id: 'alegria-y-sentimiento-popular', columnas: 'lg:col-span-4', aspecto: 'aspect-[1000/680]' },
      { tipo: 'cita', texto: 'Alegría y sentimiento popular.', firma: 'Pintado sobre los portones', columnas: 'lg:col-span-2' },
    ],
  },
  {
    id: 'tribuna',
    numero: 'IV',
    nombre: 'La tribuna',
    calle: 'Salida · La Caldera',
    intro:
      'Dentro del Alejandro Villanueva, inaugurado en 1974, hasta las flechas de salida son obra de arte: la hinchada se pintó a sí misma en las paredes de La Caldera.',
    fuente: 'brocha',
    color: '#0cd90f',
    
    piezas: [
      { tipo: 'mural', id: 'salida-la-caldera', columnas: 'lg:col-span-4', aspecto: 'aspect-[1200/730]' },
      { tipo: 'cita', texto: 'No puede ser blanquiazul', firma: '"Esta, esta es tu barra, la que grita, la que canta, la que deja la garganta y también el corazón. No puede ser blanquiazul aquel que no haya llorado, aquel que no haya sufrido cantando aquí en Sur."', columnas: 'lg:col-span-2'},
      { tipo: 'mural', id: 'salida-la-hinchada', columnas: 'lg:col-span-3', aspecto: 'aspect-[1200/460]' },
      { tipo: 'mural', id: 'salida-el-bombo', columnas: 'lg:col-span-3', aspecto: 'aspect-[1200/460]' },
    ],
  },
  {
    id: 'hermandad',
    numero: 'V',
    nombre: 'Un solo corazón',
    calle: 'Calle Hermandad 1987',
    intro:
      'Hay muros que miran más allá del barrio. Este une a Alianza Lima con Colo-Colo y recuerda que, después del dolor, llegó una mano amiga.',
    fuente: 'firma',
    color: '#e5e7eb',
    piezas: [{ tipo: 'mural', id: 'un-solo-corazon', columnas: 'lg:col-span-6', aspecto: 'aspect-[1200/350]' }],
  },
];

export const muralPorId = (id: string) => MURALES_BARRIO.find((m) => m.id === id)!;

/** Orden de recorrido (el del visor): el de aparición en las salas. */
export const ORDEN_RECORRIDO: string[] = SALAS.flatMap((s) =>
  s.piezas.flatMap((p) => (p.tipo === 'mural' ? [p.id] : []))
);

/* ---------------------------------------------------------------------
   CÁNTICOS DE LA TRIBUNA (Comando Sur)
   Solo fragmentos cortos; las letras completas son de la barra.
   TODO(contenido): confirmar la letra exacta de cada fragmento.
   --------------------------------------------------------------------- */
export interface Cantico {
  id: string;
  /** Cada string es un verso; se canta palabra por palabra. */
  versos: string[];
  /** Palabra(s) que se resaltan en dorado. */
  fuerte: string[];
}

export const BARRA = 'Comando Sur';

export const CANTICOS: Cantico[] = [
  { id: 'locos', versos: ['Dicen que estamos locos', 'de la cabeza'], fuerte: ['locos', 'cabeza'] },
  {
    id: 'pasion',
    versos: ['Alianza Lima es la pasión,', 'es la alegría que le da', 'a mi corazón'],
    fuerte: ['pasión,', 'alegría', 'corazón'],
  },
  { id: 'delincuente', versos: ['Delincuente me dicen'], fuerte: ['Delincuente'] },
  { id: 'hinchada', versos: ['Esta es la hinchada', 'loca, descontrolada'], fuerte: ['hinchada', 'descontrolada'] },
];
