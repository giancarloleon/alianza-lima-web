// =====================================================================
// FUENTE ÚNICA DE DATOS HISTÓRICOS DEL CLUB
// Todas las secciones (Contador, Timeline, Museo, Estadio, Footer) leen
// de aquí, así las cifras son coherentes en toda la web.
//
// Datos contrastados con: El Peruano, RPP, Andina, Correo, La República,
// Expreso, Depor, Futbolperuano.com, Wikipedia y StadiumDB.
// Para actualizar el palmarés basta con añadir el año a TITULOS_NACIONALES.
// =====================================================================

export const ANIO_ACTUAL = 2026; // fijo a propósito (evita new Date() con cacheComponents)

export const FUNDACION = {
  anio: 1901,
  fecha: '15 de febrero de 1901',
  nombreInicial: 'Sport Alianza',
  lugar: 'calle Cotabambas, Cercado de Lima',
} as const;

export const ANIOS_HISTORIA = ANIO_ACTUAL - FUNDACION.anio; // 125

/**
 * Campeonatos nacionales de Alianza Lima, incluido 1934: el título que
 * completó el tetracampeonato 1931-1934 (ver HISTORIA_1934).
 */
export const TITULOS_NACIONALES: readonly number[] = [
  1918, 1919, 1927, 1928, 1931, 1932, 1933, 1934, 1948, 1952, 1954, 1955, 1962, 1963,
  1965, 1975, 1977, 1978, 1997, 2001, 2003, 2004, 2006, 2017, 2021, 2022,
];

export const TOTAL_TITULOS = TITULOS_NACIONALES.length; // 26
export const TITULOS_AMATEUR = TITULOS_NACIONALES.filter((a) => a <= 1950).length; // 9
export const TITULOS_PROFESIONAL = TOTAL_TITULOS - TITULOS_AMATEUR; // 17
export const PRIMER_TITULO = TITULOS_NACIONALES[0]; // 1918
export const ULTIMO_TITULO = TITULOS_NACIONALES[TITULOS_NACIONALES.length - 1]; // 2022

export const NOTA_1934 =
  'Alianza Lima es el único tetracampeón del fútbol peruano (1931, 1932, 1933 y 1934). El título de 1934 lo selló su reserva: con su campeonato sumó el cuarto de punto que decidió la tabla.';

/**
 * Cómo se ganó el título de 1934.
 * Fuentes: Boletín N.° 161 de la Liga de Lima (tablas finales), El Comercio
 * («Alianza Lima tetracampeones: una completa investigación»), La República,
 * Perú21, Libero, De Chalaca.
 */
export const HISTORIA_1934 = {
  titulo: 'Así se ganó el título de 1934',
  parrafos: [
    'En 1934 el campeonato de Primera División de la Liga de Lima no se definía solo con el primer equipo: a sus puntos se sumaba un cuarto de los puntos que obtenía la reserva.',
    'El 18 de noviembre de 1934, en la última fecha, Alianza venció 2-1 a Universitario. Su reserva también le ganó a la U (2-0) y se coronó campeona del torneo de reservas con 23 puntos contra 22.',
    'Ese cuarto de punto de la reserva decidió la tabla: Alianza terminó con 26¾ y Universitario con 26½. La Liga de Lima publicó las tablas finales en su Boletín N.° 161 y proclamó campeón a Alianza Lima: el único tetracampeón del fútbol peruano.',
  ],
  // Puntaje final = primer equipo + reserva ÷ 4
  tabla: [
    { club: 'Alianza Lima', primerEquipo: 21, reserva: 23, total: '26¾' },
    { club: 'Universitario', primerEquipo: 21, reserva: 22, total: '26½' },
  ],
} as const;

export const ESTADIO = {
  nombre: 'Estadio Alejandro Villanueva',
  apodos: ['Matute', 'La Caldera', 'El Templo'],
  inauguracion: '27 de diciembre de 1974',
  anioInauguracion: 1974,
  capacidad: 33938,
  campo: '105 × 70 m',
  construccion: '1969–1974',
  diseno: 'Walter Lavalleja y Alfonso de Souza Ferreyra',
  ubicacion: 'Unidad Vecinal de Matute, La Victoria, Lima',
  direccion: 'Av. Isabel La Católica 821',
} as const;

/* ---------------------------------------------------------------------
   HITOS (Timeline)
   --------------------------------------------------------------------- */
export type Hito = {
  id: string;
  anio: string;
  titulo: string;
  etiqueta: 'Fundación' | 'Gloria' | 'Ídolo' | 'Estadio' | 'En memoria';
  resumen: string;
  detalle: string[];
  dato?: { valor: string; etiqueta: string };
  tono?: 'memoria';
};

export const HITOS: Hito[] = [
  {
    id: 'fundacion',
    anio: '1901',
    titulo: 'Nace Sport Alianza',
    etiqueta: 'Fundación',
    resumen:
      'El 15 de febrero de 1901, un grupo de jóvenes funda Sport Alianza en la calle Cotabambas, en el Cercado de Lima.',
    detalle: [
      'El club nació en la calle Cotabambas, en el Cercado de Lima, impulsado por jóvenes del barrio de Chacaritas que querían practicar el fútbol.',
      'Su nombre original, Sport Alianza, rinde homenaje a la caballeriza «Alianza» de la zona, propiedad de Augusto B. Leguía, quien años después sería presidente del Perú.',
      'En 1912 participó en el primer torneo de la Liga Peruana de Fútbol. Hoy es el único club fundador de aquella liga que sigue vigente.',
    ],
    dato: { valor: '1901', etiqueta: 'Año de fundación' },
  },
  {
    id: 'primer-titulo',
    anio: '1918–1919',
    titulo: 'Primer título y primer bicampeonato',
    etiqueta: 'Gloria',
    resumen:
      'Sport Alianza gana la Liga Peruana en 1918 y repite en 1919: es el primer bicampeón del fútbol peruano.',
    detalle: [
      'Tras seis campañas en la Liga Peruana de Fútbol, el club conquistó su primer campeonato en 1918, con Jorge Chávez como subcampeón.',
      'En 1919 repitió y se convirtió en el primer bicampeón de la historia del torneo.',
      'Eran los años de la era amateur, que en el fútbol peruano se extendió hasta 1950.',
    ],
    dato: { valor: '1918', etiqueta: 'Primer título' },
  },
  {
    id: 'villanueva',
    anio: '1927',
    titulo: 'Llega Alejandro «Manguera» Villanueva',
    etiqueta: 'Ídolo',
    resumen:
      'El delantero que se convertiría en el máximo ídolo del club debuta y el equipo gana el campeonato de 1927 y el de 1928.',
    detalle: [
      'En 1927 llega Alejandro Villanueva, un larguirucho centrodelantero de 1,95 m conocido como «Manguera», que jugaría toda su carrera en Alianza Lima.',
      'Con él el club se coronó campeón en 1927 y 1928.',
      'Su apellido da hoy nombre al estadio de Matute.',
    ],
    dato: { valor: '1,95 m', etiqueta: 'La estatura que le dio el apodo' },
  },
  {
    id: 'rodillo-negro',
    anio: '1931–1934',
    titulo: 'El Rodillo Negro y el tetracampeonato',
    etiqueta: 'Gloria',
    resumen:
      'Cuatro títulos seguidos (1931, 1932, 1933 y 1934) con Villanueva, Valdivieso y Lavalle. La gira por Chile de 1935 consagró el apodo.',
    detalle: [
      'Entre 1931 y 1934 Alianza ganó cuatro campeonatos consecutivos: el primer tetracampeonato del fútbol peruano.',
      'Aquella generación giró en torno a Alejandro Villanueva, el arquero Juan Valdivieso y el delantero José María Lavalle.',
      'El título de 1934 lo selló la reserva: su campeonato sumó el cuarto de punto que dejó a Alianza con 26¾ frente a los 26½ de Universitario. La Liga de Lima lo proclamó campeón en su Boletín N.° 161.',
      'En noviembre de 1935 la gira por Chile —seis victorias y un empate— le dio al equipo el apelativo de «Rodillo Negro».',
    ],
    dato: { valor: '4', etiqueta: 'Títulos seguidos (1931-34)' },
  },
  {
    id: 'matute',
    anio: '1974',
    titulo: 'Se inaugura el estadio de Matute',
    etiqueta: 'Estadio',
    resumen:
      'El 27 de diciembre de 1974 Alianza Lima estrena su casa en La Victoria: nace el templo de La Caldera.',
    detalle: [
      'El 27 de diciembre de 1974 se inauguró el estadio con un cuadrangular. En el primer partido, Alianza Lima igualó 2-2 con Nacional de Uruguay ante 36 966 espectadores.',
      'El primer triunfo local llegó el 5 de enero de 1975.',
      'Se llamó Estadio Alianza Lima hasta el año 2000, cuando los socios lo rebautizaron como Estadio Alejandro Villanueva. La hinchada lo apoda «La Caldera».',
    ],
    dato: { valor: '1974', etiqueta: 'Inauguración' },
  },
  {
    id: 'generacion-dorada',
    anio: '1975–1978',
    titulo: 'La generación dorada',
    etiqueta: 'Gloria',
    resumen:
      'Cubillas, Cueto, Sotil, La Rosa y Velásquez: títulos en 1975, 1977 y 1978 y dos semifinales de Copa Libertadores.',
    detalle: [
      'Los años setenta son considerados la mejor época deportiva del club: campeón en 1975, 1977 y 1978.',
      'Teófilo Cubillas y Hugo Sotil regresaron en 1977 y se unieron a César Cueto, Guillermo La Rosa y José Velásquez.',
      'Alianza alcanzó las semifinales de la Copa Libertadores en 1976 y en 1978.',
      'La base de esa generación venía de los años sesenta, con figuras como Pedro «Perico» León, Víctor «Pitín» Zegarra y Julio Baylón.',
    ],
    dato: { valor: '3', etiqueta: 'Títulos en los 70 (1975, 1977, 1978)' },
  },
  {
    id: 'fokker',
    anio: '1987',
    titulo: 'La tragedia del Fokker',
    etiqueta: 'En memoria',
    tono: 'memoria',
    resumen:
      'El 8 de diciembre de 1987 el avión que traía de regreso al equipo desde Pucallpa cayó al mar de Ventanilla.',
    detalle: [
      'El 8 de diciembre de 1987, el Fokker F-27 de la Marina de Guerra que regresaba de Pucallpa con la delegación de Alianza Lima cayó al mar frente a Ventanilla, a pocos kilómetros del aeropuerto Jorge Chávez.',
      'Murieron 16 jugadores, además de integrantes del cuerpo técnico, dirigentes e hinchas que los acompañaban. Alianza era líder del campeonato cuando ocurrió la tragedia.',
      'El renacer: Colo-Colo cedió cuatro jugadores y Teófilo Cubillas, César Cueto y José Velásquez volvieron para ayudar a terminar la temporada junto a juveniles. De ese gesto nació una hermandad duradera entre ambos clubes.',
    ],
    dato: { valor: '16', etiqueta: 'Jugadores que perdieron la vida' },
  },
  {
    id: 'retorno-1997',
    anio: '1997',
    titulo: 'El regreso al título',
    etiqueta: 'Gloria',
    resumen:
      'Casi veinte años después del campeonato de 1978, Alianza vuelve a ser campeón nacional.',
    detalle: [
      'El título de 1997 puso fin a una espera de casi dos décadas (el anterior era de 1978).',
      'Abrió un nuevo ciclo que traería los campeonatos de 2001, 2003, 2004 y 2006.',
    ],
    dato: { valor: '1997', etiqueta: 'Regreso a la cima' },
  },
  {
    id: 'centenario',
    anio: '2001',
    titulo: 'El título del centenario',
    etiqueta: 'Gloria',
    resumen: 'En el año en que el club cumplió 100 años, Alianza se coronó campeón nacional.',
    detalle: [
      'En 2001, año del centenario, Alianza Lima levantó un nuevo campeonato nacional.',
      'Un año antes, con el centenario en el horizonte, los socios habían rebautizado el estadio con el nombre de Alejandro Villanueva.',
    ],
    dato: { valor: '100', etiqueta: 'Años de vida institucional' },
  },
  {
    id: 'sequia-2017',
    anio: '2017',
    titulo: 'Fin de la sequía',
    etiqueta: 'Gloria',
    resumen: 'Once años después de su título anterior (2006), Alianza vuelve a ser campeón.',
    detalle: [
      'Alianza volvió a levantar el trofeo nacional en 2017, once años después de su campeonato anterior, el de 2006.',
    ],
    dato: { valor: '11', etiqueta: 'Años de espera' },
  },
  {
    id: 'bicampeonato',
    anio: '2021–2022',
    titulo: 'El bicampeonato',
    etiqueta: 'Gloria',
    resumen: `Campeón de la Liga 1 en 2021 y 2022: el club llega a ${TOTAL_TITULOS} títulos nacionales.`,
    detalle: [
      'Alianza ganó la Liga 1 en 2021 —superando a Sporting Cristal en la final— y repitió en 2022.',
      `Con el título de 2022 alcanzó los ${TOTAL_TITULOS} campeonatos nacionales, contando el de 1934 del tetracampeonato.`,
    ],
    dato: { valor: String(TOTAL_TITULOS), etiqueta: 'Títulos nacionales' },
  },
  {
    id: 'ciento-veinticinco',
    anio: '2026',
    titulo: '125 años de historia',
    etiqueta: 'Fundación',
    resumen:
      'El club cumple 125 años y gana el Torneo Apertura 2026 con un 3-0 a Los Chankas en Matute.',
    detalle: [
      'El 15 de febrero de 2026 Alianza Lima cumplió 125 años de vida institucional.',
      'En mayo de 2026 se coronó campeón del Torneo Apertura al golear 3-0 a Los Chankas en Matute. La Liga 1 2026 culmina en diciembre.',
    ],
    dato: { valor: '125', etiqueta: 'Años de historia' },
  },
];

/* ---------------------------------------------------------------------
   BIOGRAFÍAS (Museo de Leyendas)
   Se enlazan por nombre con las filas de Supabase.
   --------------------------------------------------------------------- */
export type Biografia = {
  clave: string;
  nombre: string;
  posicion: string;
  apodo?: string;
  datos: { k: string; v: string }[];
  parrafos: string[];
};

export const BIOGRAFIAS: Biografia[] = [
  {
    clave: 'villanueva',
    nombre: 'Alejandro «Manguera» Villanueva',
    posicion: 'Delantero',
    apodo: 'Manguera · El Maestro',
    datos: [
      { k: 'Nacimiento', v: '4 de junio de 1908, Rímac' },
      { k: 'Fallecimiento', v: '11 de abril de 1944' },
      { k: 'En Alianza', v: '1927–1943' },
      { k: 'Distinción', v: 'Su nombre lo lleva el estadio de Matute' },
    ],
    parrafos: [
      'Carlos Alejandro Villanueva Martínez llegó a Alianza Lima en 1927, procedente del Teniente Ruiz del Rímac. Medía 1,95 m —de ahí «Manguera»— y se convirtió en el líder del equipo: lo llamaban «El Maestro».',
      'Encabezó al Rodillo Negro de los años treinta y fue mundialista con el Perú en Uruguay 1930. Jugó toda su carrera en Alianza Lima.',
      'Murió el 11 de abril de 1944. Es considerado el primer y máximo ídolo del club.',
    ],
  },
  {
    clave: 'valdivieso',
    nombre: 'Juan Valdivieso',
    posicion: 'Arquero',
    apodo: 'El Mago',
    datos: [
      { k: 'Nacimiento', v: '6 de mayo de 1910' },
      { k: 'Fallecimiento', v: '2007' },
      { k: 'Época', v: 'Rodillo Negro (años 30)' },
    ],
    parrafos: [
      'Arquero del Rodillo Negro y capitán del equipo en la gira de 1935 por Chile. La prensa chilena lo llamó «el mago» por su seguridad y su capacidad para adivinar hacia dónde irían los remates.',
      'En esa gira atajó un penal que le valió el aplauso del público rival.',
    ],
  },
  {
    clave: 'lavalle',
    nombre: 'José María Lavalle',
    posicion: 'Delantero',
    datos: [
      { k: 'Nacimiento', v: '21 de abril de 1902' },
      { k: 'Época', v: 'Rodillo Negro (años 30)' },
    ],
    parrafos: [
      'Delantero de la línea ofensiva del Rodillo Negro, junto a Alejandro Villanueva. Integró la gira de 1935 por Chile.',
      'Cuando Villanueva murió en 1944, acudió a su entierro con otros excompañeros y no pudo contener el llanto.',
    ],
  },
  {
    clave: 'cubillas',
    nombre: 'Teófilo Cubillas',
    posicion: 'Mediocampista ofensivo',
    apodo: 'El Nene',
    datos: [
      { k: 'En Alianza', v: '1966–1972 y 1977–1978' },
      { k: 'Goles en Alianza', v: '117 (1966-72) y 35 (1977-78)' },
      { k: 'Títulos con Alianza', v: '1977 y 1978' },
      { k: 'Selección', v: 'Campeón de la Copa América 1975' },
    ],
    parrafos: [
      'Surgió de las divisiones menores de Alianza Lima y fue goleador del torneo en 1966 y 1970. Tras pasar por Basilea y Oporto, volvió en 1977 y fue campeón en 1977 y 1978.',
      'En diciembre de 1987, ya retirado, regresó para ayudar al club tras la tragedia del Fokker.',
    ],
  },
  {
    clave: 'cueto',
    nombre: 'César Cueto',
    posicion: 'Mediocampista',
    apodo: 'El Poeta de la Zurda',
    datos: [
      { k: 'Nacimiento', v: '16 de junio de 1952' },
      { k: 'En Alianza', v: '1968–1971 y 1975–1978' },
      { k: 'Títulos con Alianza', v: '1975, 1977 y 1978' },
    ],
    parrafos: [
      'Uno de los futbolistas más técnicos que pasó por Alianza Lima, apodado «El Poeta de la Zurda» por su juego con la pierna izquierda.',
      'Formó una ofensiva demoledora junto a Cubillas y Sotil. En 1978, tras la primera ronda del Mundial, El Gráfico describió al mediocampo peruano de Cueto, Cubillas y Velásquez como el mejor del mundo.',
      'Volvió a vestir la blanquiazul en 1987, tras el Fokker, y otra vez en 1996.',
    ],
  },
  {
    clave: 'sotil',
    nombre: 'Hugo Sotil',
    posicion: 'Delantero',
    apodo: 'El Cholo',
    datos: [
      { k: 'Nacimiento', v: '18 de mayo de 1949' },
      { k: 'Regreso a Alianza', v: '1977' },
      { k: 'Títulos con Alianza', v: '1977 y 1978' },
      { k: 'Selección', v: 'Campeón de la Copa América 1975' },
    ],
    parrafos: [
      'Regresó a Alianza Lima en 1977, tras su paso por Municipal y el FC Barcelona, y se reencontró con Teófilo Cubillas.',
      'Fue campeón en 1977 y 1978. En la Copa Libertadores de 1978 anotó cinco goles en nueve partidos y llevó al equipo hasta las semifinales.',
    ],
  },
  {
    clave: 'leon',
    nombre: 'Pedro «Perico» León',
    posicion: 'Delantero',
    apodo: 'Perico',
    datos: [
      { k: 'Época', v: 'Años 60 y comienzos de los 70' },
      { k: 'Selección', v: 'Mundial México 1970' },
    ],
    parrafos: [
      'Figura del ataque aliancista de los años sesenta, junto a Teófilo Cubillas, Víctor «Pitín» Zegarra, Julio Baylón y Luis «Babalú» Martínez.',
      'Integró la selección peruana que jugó el Mundial de México 1970.',
    ],
  },
];

const sinTildes = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

/** Devuelve la biografía verificada si el nombre de la fila coincide. */
export function buscarBiografia(nombre: string): Biografia | null {
  const n = sinTildes(nombre);
  if (n.includes('villanueva')) return BIOGRAFIAS.find((b) => b.clave === 'villanueva') ?? null;
  if (n.includes('valdivieso')) return BIOGRAFIAS.find((b) => b.clave === 'valdivieso') ?? null;
  if (n.includes('jose maria') && n.includes('lavalle'))
    return BIOGRAFIAS.find((b) => b.clave === 'lavalle') ?? null;
  if (n.includes('cubillas')) return BIOGRAFIAS.find((b) => b.clave === 'cubillas') ?? null;
  if (n.includes('cueto')) return BIOGRAFIAS.find((b) => b.clave === 'cueto') ?? null;
  if (n.includes('sotil')) return BIOGRAFIAS.find((b) => b.clave === 'sotil') ?? null;
  if (n.includes('perico') || (n.includes('pedro') && n.includes('leon')))
    return BIOGRAFIAS.find((b) => b.clave === 'leon') ?? null;
  return null;
}

/** Se muestra si la API/Supabase falla o viene vacía. */
export const LEYENDAS_RESPALDO = BIOGRAFIAS.map((b, i) => ({
  id: -(i + 1),
  nombre: b.nombre,
  posicion: b.posicion,
  descripcion: b.parrafos[0],
  imagen_url: '',
}));

/* ---------------------------------------------------------------------
   TRAGEDIA DEL FOKKER (página /fokker)
   Fuentes: El Comercio, La República, Expreso, Perú21, Panamericana,
   Wikipedia («1987 Alianza Lima plane crash»). La lista de los 16 futbolistas
   coincide en todas ellas.
   --------------------------------------------------------------------- */
export const FOKKER = {
  fecha: '8 de diciembre de 1987',
  anio: 1987,
  avion: 'Fokker F-27 de la Marina de Guerra del Perú',
  origen: 'Pucallpa',
  lugar: 'mar de Ventanilla, Callao',
  fallecidosTotal: 43,
  jugadoresFallecidos: 16,
  sobreviviente: 'el piloto Ediberto Villar',
  entrenador: 'Marcos Calderón',
} as const;

/** Los 16 potrillos. `foto` = /fokker/<clave>.jpg (las imágenes las agrega el equipo). */
export const POTRILLOS: { clave: string; nombre: string }[] = [
  { clave: 'bustamante', nombre: 'Carlos Bustamante' },
  { clave: 'casanova', nombre: 'José Casanova' },
  { clave: 'cavero', nombre: 'Milton Cavero' },
  { clave: 'chamochumbi', nombre: 'Aldo Chamochumbi' },
  { clave: 'escobar', nombre: 'Luis Antonio Escobar' },
  { clave: 'farfan', nombre: 'Tomás Farfán' },
  { clave: 'garreton', nombre: 'Ignacio Garretón' },
  { clave: 'gonzalez-ganoza', nombre: 'José González Ganoza' },
  { clave: 'leon', nombre: 'William León' },
  { clave: 'mendoza', nombre: 'José Mendoza' },
  { clave: 'pena', nombre: 'Gino Peña' },
  { clave: 'reyes', nombre: 'Daniel Reyes' },
  { clave: 'sussoni', nombre: 'César Sussoni' },
  { clave: 'tejada', nombre: 'Braulio Tejada' },
  { clave: 'tomassini', nombre: 'Alfredo Tomassini' },
  { clave: 'watson', nombre: 'Johnny Watson' },
];

/* ---------------------------------------------------------------------
   ÚLTIMO ONCE: Deportivo Pucallpa 0–1 Alianza Lima (8/12/1987), gol de
   Carlos Bustamante. Titulares según La República (08/12/2021) y el blog
   «Una pasión, un sentimiento» (2012); Historial Blanquiazul difiere
   (Watson y León en lugar de Cavero y Reyes). Watson entró por Cavero.
   Ninguna fuente publica el sistema: el 4-4-2 en rombo se arma con los
   roles descritos (laterales Sussoni y Peña, centrales Farfán y Reyes,
   contención Chamochumbi, recuperación Casanova, «el 10» Bustamante).
   Si el club confirma otro dibujo, basta con mover `u` y `v`.
   u: 0 (izquierda) → 1 (derecha) · v: 0 (arco propio) → 1 (arco rival)
   --------------------------------------------------------------------- */
export const ULTIMO_ONCE: { clave: string; apellido: string; u: number; v: number }[] = [
  { clave: 'gonzalez-ganoza', apellido: 'Gonzales Ganoza', u: 0.5, v: 0.05 },
  { clave: 'pena', apellido: 'Peña', u: 0.14, v: 0.27 },
  { clave: 'farfan', apellido: 'Farfán', u: 0.38, v: 0.22 },
  { clave: 'reyes', apellido: 'Reyes', u: 0.62, v: 0.22 },
  { clave: 'sussoni', apellido: 'Sussoni', u: 0.86, v: 0.27 },
  { clave: 'chamochumbi', apellido: 'Chamochumbi', u: 0.5, v: 0.4 },
  { clave: 'casanova', apellido: 'Casanova', u: 0.24, v: 0.52 },
  { clave: 'escobar', apellido: 'Escobar', u: 0.76, v: 0.52 },
  { clave: 'bustamante', apellido: 'Bustamante', u: 0.5, v: 0.63 },
  { clave: 'cavero', apellido: 'Cavero', u: 0.34, v: 0.8 },
  { clave: 'tomassini', apellido: 'Tomassini', u: 0.66, v: 0.8 },
];

/** Lugares de memoria. Fuentes: Correo / Perú21 / Líbero (inauguración del 8/12/2022). */
export const PARQUE_MEMORIA = {
  nombre: 'Parque de la Memoria Blanquiazul',
  lugar: 'Ventanilla, Callao',
  inauguracion: '8 de diciembre de 2022',
  descripcion:
    'Frente al mar donde cayó el Fokker, dos bloques de concreto dejan entre ellos una cruz de luz. En uno, el escudo y los nombres; en el otro, el año que nunca se olvida.',
} as const;
