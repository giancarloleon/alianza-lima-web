// Murales del barrio: los usan el carrusel de la portada (CarruselMurales)
// y el paseo 3D (/murales).
// x, y, ancho, alto = zona de cada ídolo en % de la imagen (x/y = centro).
// Todas las imágenes miden 2448×1024.

export const PROPORCION_MURAL = 2448 / 1024;

export interface IdoloZona {
  id: string;
  nombre: string;
  apodo: string;
  posicion: string;
  descripcion: string;
  x: number;
  y: number;
  ancho: number;
  alto: number;
}

export interface Mural {
  id: number;
  imagen: string;
  titulo: string;
  epoca: string;
  idolos: IdoloZona[];
}

// Fichas: los textos salen de app/datos/club.ts (BIOGRAFIAS e HITOS).
// TODO(contenido): faltan reseñas verificadas de Benítez, Salinas, Jayo,
// Waldir Sáenz, Farfán y Aguirre. Mientras tanto la ficha muestra el mural y
// la época a los que pertenecen (ver `descripcionDe`).
export const MURALES: Mural[] = [
  {
    id: 1,
    imagen: "/murales/manguera.jpg",
    titulo: "Los Fundadores y El Mago",
    epoca: "Años 20 - 30",
    idolos: [
      {
        id: "villanueva",
        nombre: "Alejandro Villanueva",
        apodo: "Manguera",
        posicion: "Delantero",
        descripcion: "Llegó en 1927 y jugó toda su carrera en Alianza. Líder del Rodillo Negro y mundialista en Uruguay 1930; hoy el estadio de Matute lleva su nombre.",
        x: 37,
        y: 54,
        ancho: 23,
        alto: 44,
      },
      {
        id: "valdivieso",
        nombre: "Juan Valdivieso",
        apodo: "El Mago",
        posicion: "Arquero",
        descripcion: "Arquero y capitán del Rodillo Negro en la gira de 1935 por Chile, donde la prensa local lo llamó «el mago» por adivinar los remates.",
        x: 71,
        y: 54,
        ancho: 23,
        alto: 44,
      },
    ],
  },
  {
    id: 2,
    imagen: "/murales/conejo.jpg",
    titulo: "El Rodillo Negro",
    epoca: "Años 30 - 50",
    idolos: [
      {
        id: "Benitez",
        nombre: "Victor Benitez",
        apodo: "",
        posicion: "",
        descripcion: "",
        x: 37,
        y: 54,
        ancho: 23,
        alto: 44,
      },
      {
        id: "Salinas",
        nombre: "Emilio Salinas",
        apodo: "El Feo",
        posicion: "",
        descripcion: "",
        x: 68,
        y: 54,
        ancho: 23,
        alto: 44,
      },
    ],
  },
  {
    id: 3,
    imagen: "/murales/perico.jpg",
    titulo: "La Dupla de Oro",
    epoca: "Años 60",
    idolos: [
      {
        id: "perico",
        nombre: "Pedro Pablo León",
        apodo: "Perico",
        posicion: "Centrodelantero",
        descripcion: "Figura del ataque aliancista de los sesenta junto a Cubillas, «Pitín» Zegarra y Julio Baylón. Mundialista con el Perú en México 1970.",
        x: 30,
        y: 55,
        ancho: 16,
        alto: 44,
      },
      {
        id: "pitin",
        nombre: "Víctor Zegarra",
        apodo: "Pitín",
        posicion: "Mediocampista",
        descripcion: "Parte de la base de los años sesenta —con Perico León y Julio Baylón— de la que nació la generación dorada de los setenta.",
        x: 50,
        y: 54,
        ancho: 16,
        alto: 44,
      },
      {
        id: "velasquez",
        nombre: "Jose Velasquez",
        apodo: "El Patrón",
        posicion: "Mediocampista",
        descripcion: "Integró la generación dorada de los setenta junto a Cueto, Cubillas y Sotil. En 1987, tras la tragedia del Fokker, volvió para ayudar al club.",
        x: 71,
        y: 54,
        ancho: 16,
        alto: 44,
      },
    ],
  },
  {
    id: 4,
    imagen: "/murales/cubillas.jpg",
    titulo: "La Generación Dorada",
    epoca: "Años 70",
    idolos: [
      {
        id: "cubillas",
        nombre: "Teófilo Cubillas",
        apodo: "El Nene",
        posicion: "Volante Ofensivo",
        descripcion: "Surgió de las menores del club y fue goleador del torneo en 1966 y 1970. Volvió en 1977 para ser campeón en 1977 y 1978.",
        x: 33,
        y: 55,
        ancho: 15,
        alto: 44,
      },
      {
        id: "sotil",
        nombre: "Hugo Sotil",
        apodo: "El Cholo",
        posicion: "Delantero",
        descripcion: "Regresó en 1977 tras su paso por el FC Barcelona y fue campeón en 1977 y 1978. En la Libertadores de 1978 anotó cinco goles en nueve partidos.",
        x: 51,
        y: 55,
        ancho: 15,
        alto: 44,
      },
      {
        id: "cueto",
        nombre: "César Cueto",
        apodo: "El Poeta de la Zurda",
        posicion: "Mediocampista",
        descripcion: "Uno de los futbolistas más técnicos del club. Campeón en 1975, 1977 y 1978; volvió a vestir la blanquiazul tras el Fokker en 1987.",
        x: 65,
        y: 55,
        ancho: 15,
        alto: 44,
      },
    ],
  },
  {
    id: 5,
    imagen: "/murales/jayo.jpg",
    titulo: "Goleadores Históricos",
    epoca: "Años 90 - 2000",
    idolos: [
      {
        id: "jayo",
        nombre: "Juan Jayo",
        apodo: "",
        posicion: "Mediocampista",
        descripcion: "",
        x: 39,
        y: 52,
        ancho: 23,
        alto: 44,
      },
      {
        id: "waldir",
        nombre: "Waldir Sáenz",
        apodo: "Wally",
        posicion: "Delantero",
        descripcion: "",
        x: 72,
        y: 52,
        ancho: 23,
        alto: 44,
      },
    ],
  },
  {
    id: 6,
    imagen: "/murales/farfan.jpg",
    titulo: "Bicampeones Modernos",
    epoca: "Actualidad",
    idolos: [
      {
        id: "farfan",
        nombre: "Jefferson Farfán",
        apodo: "La Foquita",
        posicion: "Delantero",
        descripcion: "",
        x: 38,
        y: 54,
        ancho: 23,
        alto: 42,
      },
      {
        id: "aguirre",
        nombre: "Wilmer Aguirre",
        apodo: "El Zorrito",
        posicion: "Delantero",
        descripcion: "",
        x: 71,
        y: 52,
        ancho: 23,
        alto: 42,
      },
    ],
  },
];

/** Mural al que pertenece un ídolo (para el texto de respaldo de la ficha). */
export function muralDe(idolo: IdoloZona) {
  return MURALES.find((m) => m.idolos.some((i) => i.id === idolo.id));
}

export function descripcionDe(idolo: IdoloZona) {
  if (idolo.descripcion) return idolo.descripcion;
  const m = muralDe(idolo);
  return m ? `Retratado en el mural «${m.titulo}» (${m.epoca}). Reseña en preparación.` : "";
}

