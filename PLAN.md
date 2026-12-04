# PLAN de Mejoras Visuales UI/UX — Alianza Lima Web

## 1. Objetivo

Implementar mejoras visuales y de experiencia de usuario (UI/UX) en la landing `alianza-lima-web`, manteniendo la identidad del Club Alianza Lima (125 años), el sistema de 3 camisetas/temas y el contenido histórico existente, con foco en claridad, consistencia, accesibilidad, responsive y rendimiento percibido.

## 2. Alcance

### Incluido
- Pulido visual de secciones existentes: Hero, Carrusel de Murales, Palmarés, Timeline, Museo de Leyendas, Estadio, Escudo, Header, Footer, Selector de camisetas.
- Correcciones UX de interacción, navegación, estados vacíos/carga/error, feedback visual y consistencia entre temas.
- Mejoras de accesibilidad (teclado, foco, semántica, ARIA, contraste, reduced motion).
- Mejoras responsive (móvil/tablet/desktop) y de rendimiento percibido (imágenes, animaciones, carga).
- Ajustes de contenido/UI incompleta visibles al usuario (textos comentados, placeholders, enlaces vacíos), coordinando con datos en `app/datos/club.ts`.

### Fuera de alcance (salvo aprobación explícita)
- Rediseño total de marca o cambio de stack.
- Implementación backend completa nueva (CMS, auth, ecommerce real).
- Cambios de copy histórico no verificado; cualquier dato nuevo debe venir de `app/datos/club.ts` o fuente verificada.
- Refactors masivos no relacionados con UI/UX.

## 3. Contexto base (estado actual)

- **Stack**: Next.js 16.4.6 (App Router), React 19.3.0, TypeScript strict, Tailwind CSS v4 por `app/globals.css`, Framer Motion, Supabase JS instalado.
- **Estructura**: UI en `app/`; datos históricos centralizados en `app/datos/club.ts`; tema global en `app/context/ThemeContext.tsx`; cliente Supabase en `lib/supabase.ts`.
- **Página**: `app/page.tsx` es `'use client'` y compone toda la home.
- **Temas**: `light` (Principal), `dark` (Alterna, default), `third` (Tercera/125 años), persistidos en `localStorage` y aplicados por `data-theme`.
- **Hallazgos relevantes**:
  - `app/page.tsx`: Hero con textos/CTAs comentados; el bloque principal puede verse vacío o incompleto.
  - `app/Header.tsx`: toggle binario dark/light; inconsistente con selector de 3 temas.
  - `app/Footer.tsx`: redes usan `href="#"`; “Tienda Oficial” apunta a `#tienda` sin sección.
  - `app/MuseoLeyendas.tsx`: hace `fetch('/api/leyendas')`, pero no existe `app/api/leyendas/route.ts`; usa fallback local y muestra aviso.
  - `app/CarruselMurales.tsx`: varios ídolos tienen `descripcion`, `posicion` o `apodo` vacíos; hotspots dependen de hover en desktop; usa `<img>`/`motion.img`.
  - `lib/supabase.ts` no está usado.
  - Hay buenas bases: `ModalBase` accesible, `useContador` y varios componentes respetan reduced motion, tokens CSS por tema.

## 4. Principios y guardrails

- **Identidad primero**: conservar narrativa blanquiazul, orgullo histórico y estética de camiseta/125 años.
- **Consistencia por tema**: todo componente debe verse bien en `light`, `dark` y `third`.
- **Mobile-first**: diseñar y validar primero móvil; no romper desktop.
- **Accesibilidad real**: WCAG AA como objetivo práctico (contraste, foco, teclado, semántica).
- **Movimiento con propósito**: mantener el “wow”, pero respetar `prefers-reduced-motion` y evitar animaciones que bloqueen lectura/interacción.
- **Fuente única de datos**: reutilizar `app/datos/club.ts` antes de duplicar copy/datos.
- **Cambios pequeños y verificables**: por fase, con validación visual y técnica.

## 5. Plan de ejecución detallado

### Fase 0 — Baseline, inventario y criterios de aceptación

1. **Capturar baseline visual**
   - Ejecutar `npm run dev` y tomar capturas/observaciones por sección en viewport móvil (390px), tablet (768px) y desktop (1280px+), en los 3 temas.
   - Registrar problemas por severidad: bloqueante, alto, medio, bajo.
   - Archivos de referencia: `app/page.tsx`, `app/globals.css`, `app/context/ThemeContext.tsx`.

2. **Definir criterios UI/UX de aceptación**
   - Documentar en este plan o en PR: no overflow horizontal, CTA visibles, navegación funcional, foco visible, contraste suficiente, animaciones reducibles, imágenes con dimensiones/carga adecuada.
   - Definir contenido placeholder permitido temporalmente (ninguno visible en producción ideal).

3. **Validar estado técnico inicial**
   - Correr: `npm run lint` y `npm run build`.
   - Registrar errores preexistentes; no mezclar fixes no relacionados salvo que bloqueen UI/UX.

**Entregable**: checklist baseline + lista priorizada de issues UI/UX.

### Fase 1 — Correcciones UI/UX críticas (alto impacto)

1. **Hero incompleto / claridad del mensaje**
   - Archivo: `app/page.tsx`.
   - Revisar el bloque hero (aprox. líneas con textos comentados): actualmente hay `<span>`, `<h1>` y `<p>` con contenido comentado.
   - Definir e implementar mensaje claro: eyebrow, titular, subtítulo y 1-2 CTAs.
   - CTAs recomendados: `#historia` / `#palmarés` o `#leyendas`; evitar `#tienda` si no existe sección.
   - Asegurar jerarquía visual, contraste sobre `FondoCamiseta` en los 3 temas, y buen comportamiento responsive.
   - Criterio: en primer pantallazo el usuario entiende qué es la página y tiene una acción clara.

2. **Navegación y enlaces rotos/placeholder**
   - Archivos: `app/Header.tsx`, `app/Footer.tsx`, `app/page.tsx`.
   - Header: confirmar anchors existentes coinciden con ids de sección (`historia`, `palmarés`, `leyendas`, `estadio`, `elescudo`).
   - Footer redes: reemplazar `href="#"` por URLs reales si se proveen; si no, convertir a elementos no enlazados con estilo deshabilitado o eliminar sección social temporalmente, evitando enlaces falsos.
   - “Tienda Oficial”: eliminar, ocultar, o cambiar a CTA real. No dejar enlace muerto.
   - Agregar `skip link` al contenido principal (`<a href="#inicio">Saltar al contenido</a>`).

3. **Consistencia del selector de tema**
   - Archivos: `app/Header.tsx`, `app/SelectorCamisetas.tsx`, `app/context/ThemeContext.tsx`.
   - Problema: Header alterna solo dark/light; selector maneja 3 temas.
   - Opción recomendada: en Header, reemplazar toggle binario por botón que abre/focaliza selector o por control de 3 estados accesible; mantener `SelectorCamisetas` como fuente principal.
   - Asegurar etiqueta visible/aria que indique tema actual: “Tema: Principal/Alterna/Tercera”.
   - Criterio: usuario puede elegir los 3 temas desde móvil y desktop sin confusión.

4. **Carrusel de murales: contenido e interacción**
   - Archivo: `app/CarruselMurales.tsx`.
   - Completar datos faltantes de ídolos (`apodo`, `posicion`, `descripcion`) con copy breve verificado. Donde aplique, alinear con `app/datos/club.ts`/BIOGRAFIAS.
   - Hacer hotspots accesibles por teclado: usar `<button>` o elementos focusables con `aria-label`, `onFocus/onBlur/onClick`, no solo `onMouseEnter`.
   - En móvil, mantener tap; asegurar que la tarjeta no tape controles importantes.
   - Añadir indicación visual sutil de zonas interactivas (opcional: pulso leve al cargar, desactivable con reduced motion).
   - Criterio: todos los ídolos tienen ficha legible; se puede usar sin mouse.

**Entregable**: navegación funcional, hero claro, temas consistentes, carrusel usable.

### Fase 2 — Sistema visual y consistencia de diseño

1. **Auditar tokens y uso de color**
   - Archivos: `app/globals.css`, componentes con colores hardcodeados.
   - Inventariar clases hex/rgb directas (`bg-[#...]`, `text-[#...]`, etc.) y mapear a tokens existentes (`paper`, `night`, `accent-p/n`, `sec-p/n`) cuando tenga sentido.
   - Mantener excepciones deliberadas (SVGs complejos del header/fondo de camiseta) pero documentarlas.
   - Verificar contraste AA en texto normal, botones, badges, enlaces y texto sobre vidrio/fotos.

2. **Tipografía y jerarquía**
   - Archivos: `app/layout.tsx`, `app/globals.css`, secciones.
   - Confirmar uso consistente: Barlow/display para títulos, Geist/sans para cuerpo.
   - Normalizar escalas (h1/h2/h3, body, labels, captions), line-height y tracking.
   - Evitar texto excesivamente pequeño en móvil (<12px solo para metadata no crítica).

3. **Componentes UI compartidos**
   - Evaluar extraer patrones repetidos: botón primario/secundario, chip/badge, card glass, heading de sección.
   - Archivos candidatos: nuevo `app/componentes/ui/*` o utilidades en `globals.css`/componentes simples; solo si reduce duplicación real.
   - Priorizar consistencia de hover/focus/active/disabled.

4. **Estados visuales**
   - Loading: skeletons ya existen en Museo; revisar consistencia en otras cargas futuras.
   - Empty/error: Museo muestra fallback; mejorar mensaje para que sea discreto y útil.
   - Focus visible: estilo global consistente (`:focus-visible`) usando `--accent-n`/`--accent-p` según fondo.

**Entregable**: UI más coherente, legible y predecible entre secciones y temas.

### Fase 3 — Accesibilidad y responsive

1. **Auditoría semántica y ARIA**
   - Verificar landmarks: `header`, `main`, `nav`, `footer`, secciones con `aria-labelledby` donde corresponda.
   - Un solo `h1` por página; headings en orden lógico.
   - Modales: `ModalBase` ya tiene buen baseline; confirmar etiquetas, retorno de foco y bloqueo scroll en todos los usos.
   - Carrusel: controles con nombres accesibles; estado activo anunciado (`aria-current`/`aria-pressed` según patrón).

2. **Teclado y foco**
   - Todos los interactivos alcanzables con Tab.
   - Hotspots de murales, dots, tabs del estadio, filtros de museo, selector de camisetas: navegables y activables con Enter/Espacio.
   - Evitar trampas de foco fuera de modales.

3. **Contraste y legibilidad**
   - Revisar texto sobre imágenes/gradientes/glass (`vidrio-noche`, `vidrio-papel`).
   - Ajustar opacidades o fondos detrás de texto crítico.
   - Verificar en tema `third` (dorado/negro/crema), donde el contraste puede fallar.

4. **Responsive/layout**
   - Corregir overflow horizontal, solapes con header fijo, y tamaños táctiles (mínimo ~44x44px para controles clave).
   - Revisar Hero, CarruselMurales, EscudoParallax, Header SVGs y tarjetas en 320px–1440px.
   - Asegurar `scroll-mt` adecuado para anchors bajo header fijo.

5. **Reduced motion**
   - Confirmar `MotionConfig reducedMotion="user"` o `useReducedMotion` en secciones con animación intensa.
   - Proveer fallback estático/legible para parallax, revelados y carrusel.

**Entregable**: experiencia usable con teclado, lector de pantalla básico y móvil.

### Fase 4 — Rendimiento percibido y pulido visual

1. **Imágenes y medios**
   - Archivos: `public/*`, componentes que renderizan imágenes.
   - Usar `next/image` donde sea viable; definir `sizes`, `priority` solo para hero/above-the-fold, lazy para resto.
   - Revisar peso/formato de assets en `public/murales` y fotos; convertir a WebP/AVIF cuando corresponda sin perder calidad visible.
   - Evitar `<img>` directo salvo caso justificado; si se mantiene, documentar razón.

2. **Animaciones y costo de render**
   - Identificar animaciones costosas (blur, parallax continuo, sombras grandes, muchos motion elements).
   - Reducir trabajo en móvil si afecta fluidez; usar `will-change` con cuidado.
   - Evitar re-renders innecesarios en ThemeContext consumidores si se detectan.

3. **Carga y percepción**
   - Mantener skeletons donde haya fetch.
   - Evitar layout shift (dimensiones de imagen, contenedores con aspect-ratio).
   - Revisar fuentes: ya usan `next/font`, correcto; confirmar `display`/preload por defecto.

4. **Pulido microinteracciones**
   - Hover/focus/active coherentes en botones, enlaces, tarjetas, filtros y dots.
   - Transiciones 150–300ms para UI; animaciones largas solo para storytelling.
   - Mejorar feedback en selector de camiseta y tabs activos.

**Entregable**: interfaz más fluida, ligera y pulida.

### Fase 5 — QA, validación y handoff

1. **QA funcional visual**
   - Recorrer home completa en 3 temas x 3 viewports.
   - Verificar anchors, modales, tabs, filtros, carrusel, selector de tema, enlaces externos.

2. **QA técnico**
   - `npm run lint`
   - `npm run build`
   - Opcional: Lighthouse/axe en dev/build para accesibilidad, performance y best practices.

3. **QA de regresión de contenido**
   - Confirmar que cifras, años e hitos sigan viniendo de `app/datos/club.ts`.
   - No introducir datos históricos no verificados.

4. **Documentación de cambios**
   - Actualizar `README.md` con descripción real del proyecto, setup, scripts, variables de entorno requeridas, estructura y notas de UI/UX/temas.
   - Si se difiere algo, dejar TODOs claros con prioridad.

**Entregable**: home pulida, validada y documentada.

## 6. Backlog sugerido (orden recomendado)

| Prioridad | Tarea | Archivos principales | Criterio de aceptación |
|---|---|---|---|
| P0 | Completar Hero con mensaje y CTAs reales | `app/page.tsx` | Hero comunica propuesta y tiene al menos 1 CTA funcional |
| P0 | Arreglar enlaces placeholder/dead | `app/Header.tsx`, `app/Footer.tsx` | No hay `href="#"` ni anchors a secciones inexistentes |
| P0 | Unificar control de 3 temas | `app/Header.tsx`, `app/SelectorCamisetas.tsx` | Los 3 temas son seleccionables y entendibles en mobile/desktop |
| P1 | Accesibilidad de CarruselMurales | `app/CarruselMurales.tsx` | Hotspots navegables por teclado y con nombre accesible |
| P1 | Completar fichas de murales | `app/CarruselMurales.tsx`, `app/datos/club.ts` | No hay descripciones vacías visibles en ídolos activos |
| P1 | Contraste/foco visible transversal | `app/globals.css`, componentes | Foco visible y contraste aceptable en 3 temas |
| P2 | Normalizar tokens visuales | `globals.css`, componentes | Menos hardcodes; estilos consistentes |
| P2 | Optimizar imágenes | `public/*`, componentes de imagen | Menor peso, sin layout shift, carga apropiada |
| P2 | Pulido responsive y microinteracciones | todos los componentes UI | Sin overflow, buen tacto móvil, estados claros |
| P3 | README y notas técnicas | `README.md` | Setup y arquitectura entendibles para otro dev/Claude |

## 7. Checklist de validación final

- [ ] Hero tiene copy y CTA claros en los 3 temas.
- [ ] No hay enlaces muertos (`#tienda` inexistente, `href="#"`).
- [ ] Los 3 temas funcionan y se entienden desde Header/Selector.
- [ ] Navegación por teclado completa en elementos interactivos.
- [ ] Modales: abren, cierran con Esc/click fuera, atrapan foco, devuelven foco.
- [ ] Carrusel de murales usable en desktop y móvil, con contenido completo.
- [ ] No hay overflow horizontal en 320px, 390px, 768px, 1024px, 1440px.
- [ ] Contraste y tamaño de texto legibles.
- [ ] `prefers-reduced-motion` respetado.
- [ ] Imágenes optimizadas y sin CLS evidente.
- [ ] `npm run lint` pasa o errores preexistentes documentados.
- [ ] `npm run build` pasa.
- [ ] README actualizado.

## 8. Riesgos y dependencias

- **Dependencias `latest` / config experimental**: pueden causar fallos de build no relacionados con UI. Mitigar: validar build antes/después; aislar cambios.
- **Contenido histórico**: no inventar datos. Si faltan bios de murales, marcar como dependencia de contenido verificado.
- **Cambios visuales amplios**: riesgo de regresión en un tema específico. Mitigar: revisar siempre los 3 temas.
- **Supabase/API ausente**: Museo ya tiene fallback; conectar API real es mejora técnica opcional, no bloqueante para UI/UX, pero la UX del mensaje debe ser limpia.
- **Assets pesados**: optimizar imágenes puede alterar apariencia; comparar antes/después.

## 9. Instrucciones para Claude (ejecución)

- Trabajar por fases y por PR/commits pequeños.
- Antes de editar, leer el componente y sus dependencias (`club.ts`, `ThemeContext`, `globals.css`).
- No cambiar datos históricos sin fuente; preferir `app/datos/club.ts`.
- Después de cada fase: ejecutar lint/build, probar 3 temas y mobile/desktop.
- Si un cambio requiere decisión de producto/contenido (URLs reales, copy final, tienda), dejar comentario/TODO explícito y aplicar fallback seguro.
- Mantener el idioma español en UI visible.