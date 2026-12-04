# Alianza Lima · 125 años (web no oficial)

Landing inmersiva sobre la historia del Club Alianza Lima: murales de ídolos, palmarés, línea de tiempo, museo de leyendas, estadio de Matute y escudo. Proyecto de portafolio, **sitio no oficial**.

## Stack

- Next.js 16 (App Router, Turbopack, `cacheComponents`) · React 19 · TypeScript strict
- Tailwind CSS v4 (tokens en `app/globals.css`) · Framer Motion
- Three.js + React Three Fiber + drei + postprocessing (solo en `/murales`, carga diferida)
- Supabase (tabla `leyendas`, leída por `app/api/leyendas/route.ts`)

## Puesta en marcha

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # build de producción
```

Variables de entorno (`.env.local`):

| Variable | Uso |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clave anónima (solo lectura) |

Sin ellas la web funciona: el Museo usa el respaldo de `app/datos/club.ts`.

> `npm run lint` no funciona todavía: Next 16 eliminó `next lint` y `eslint` no está instalado. Para activarlo: `npm i -D eslint eslint-config-next` y cambiar el script a `eslint .`.

## Páginas

| Ruta | Contenido |
|---|---|
| `/` | Portada: hero, murales, palmarés, timeline, museo, estadio, escudo y accesos a las demás páginas |
| `/murales` | Paseo 3D nocturno por la calle de los murales de Matute (Three.js): caminar → girar 90° → deslizarse por cada mural → llegar al estadio |
| `/leyendas` | Galería de leyendas por época, con búsqueda, filtros (`?epoca=potrillos`) y ficha completa |
| `/fokker` | Homenaje a los Potrillos del 87: relato, los 16 nombres, vela compartida y minuto de silencio |
| `/camiseta` | Arma tu camiseta: nombre + número en la espalda, descarga PNG y compartir (Web Share API) |

Header, footer, selector de camisetas y capa wow viven en `app/componentes/MarcoSitio.tsx` (se aplican a todas las páginas). En `/fokker` se apagan el sonido de tribuna y la celebración.

## Imágenes que faltan

Cada carpeta tiene un `LEEME.txt` con los nombres de archivo exactos:

- `public/leyendas/<clave>.jpg`: fotos de las leyendas (3:4)
- `public/fokker/<clave>.jpg`: fotos de los 16 potrillos (también se usan en `/leyendas`)
- `public/camisetas/espalda-<modelo>.png`: opcional, fotos reales de la espalda

Si falta una foto, se muestran las iniciales.

## Supabase: tabla de velas (homenaje)

```sql
create table public.velas (
  id bigint generated always as identity primary key,
  creada timestamptz not null default now()
);
alter table public.velas enable row level security;
create policy "leer velas" on public.velas for select using (true);
create policy "encender vela" on public.velas for insert with check (true);
```

Sin esta tabla, la vela funciona en modo local y no se muestra el contador.

## Estructura

```
app/
  page.tsx                 Home (compone todas las secciones)
  datos/club.ts            FUENTE ÚNICA de datos históricos (títulos, hitos, biografías, Fokker)
  datos/leyendas.ts        Galería de leyendas (solo datos contrastados; `pendiente` si falta verificar)
  leyendas/ fokker/ camiseta/   Páginas internas
  context/ThemeContext.tsx 3 temas = 3 camisetas + transición circular (View Transitions)
  Header.tsx / Footer.tsx  Navegación (scroll-spy, menú móvil) y pie
  CarruselMurales.tsx      Murales por scroll (desktop) / swipe (móvil) con fichas accesibles
  ContadorTitulos, TimelineHistoria, MuseoLeyendas, EstadioMatute, EscudoParallax
  componentes/wow/         Efectos "wow" independientes (ver abajo)
  api/leyendas/route.ts    API que lee Supabase (museo de la portada)
  api/velas/route.ts       Contador compartido de velas
```

## Temas (camisetas)

`light` = Principal · `dark` = Alterna (por defecto) · `third` = Tercera / 125 años.
Se aplican con `<html data-theme>` y variables CSS (`--paper`, `--night`, `--accent-p/n`, `--sec-p/n`).
Todo componente nuevo debe usar esos tokens y verse bien en los 3 temas.

## Componentes wow (`app/componentes/wow/`)

Cada uno se monta con una sola línea en `page.tsx`; para descartarlo basta con borrar esa línea y su import.

| Componente | Qué hace | Tecnología |
|---|---|---|
| `IntroCentenario` | Intro 1901 → 2026 con telón que se abre (1 vez por sesión) | Framer Motion, sessionStorage |
| `CamisetaInteractiva` | Camiseta del Hero en 3D con brillo holográfico | Pointer events + **giroscopio** (DeviceOrientation), CSS mask |
| `TextoCinetico` | Titular que se enciende letra a letra | Framer Motion |
| `BotonMagnetico` | CTAs que se acercan al cursor | Springs |
| `RelojHistoria` | Edad del club en vivo (años, días, h, min, s) | — |
| `CintaTitulos` | Cintas cruzadas con los 25 años de títulos | **CSS Scroll-Driven Animations** (`animation-timeline: view()`) |
| `CursorBlanquiazul` | Aro que sigue al mouse y crece en elementos interactivos | `mix-blend-mode: difference` |
| `AmbienteEstadio` | Sonido de La Caldera (tribuna + bombo) que reacciona al scroll | **Web Audio API** (síntesis, sin archivos) |
| `HuevoDePascua` | Escribe "alianza" o "125" (o pulsa la insignia del footer): papel picado | Canvas 2D |
| Cambio de camiseta | El nuevo tema se revela en círculo desde el clic | **View Transitions API** |

Todos respetan `prefers-reduced-motion` y no bloquean la navegación con teclado.

## Pendientes de contenido

- URLs reales de redes sociales (`app/Footer.tsx`, campo `url`).
- Reseñas verificadas de Benítez, Salinas, Jayo, Waldir Sáenz, Farfán y Aguirre (`app/datos/murales.ts`).
- Confirmar el esquema de la tabla `leyendas` en Supabase.
- Leyendas marcadas `pendiente: true` en `app/datos/leyendas.ts` (Heredia, Benítez, Salinas, Duarte, Soto, Aguirre).
- Posición de cada potrillo (`app/datos/leyendas.ts`).
