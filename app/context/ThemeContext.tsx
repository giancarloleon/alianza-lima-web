'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from 'react';
import { flushSync } from 'react-dom';

// 1. Los 3 temas = las 3 camisetas
//    light = Principal · dark = Alterna · third = Tercera
export type Theme = 'dark' | 'light' | 'third';

export const TEMAS: { id: Theme; nombre: string; detalle: string }[] = [
  { id: 'light', nombre: 'Principal', detalle: 'Blanquiazul' },
  { id: 'dark', nombre: 'Alterna', detalle: 'Blanca y azul marino' },
  { id: 'third', nombre: 'Tercera', detalle: 'Negro y dorado · 125 años' },
];

const CLAVE_ALMACEN = 'alianza-tema';

const esTema = (valor: unknown): valor is Theme =>
  valor === 'dark' || valor === 'light' || valor === 'third';

/** Punto (en px de la ventana) desde el que nace el círculo de la transición. */
export type Origen = { x: number; y: number };

interface ThemeContextType {
  theme: Theme;
  /** Cambia de camiseta. Si se pasa `origen`, la nueva camiseta se revela
   *  en círculo desde ese punto (View Transitions API, si el navegador la soporta). */
  setTheme: (theme: Theme, origen?: Origen) => void;
  /** Pasa a la siguiente camiseta (Principal → Alterna → Tercera → …). */
  siguienteTema: (origen?: Origen) => void;
  /** @deprecated usar siguienteTema. Se mantiene por compatibilidad. */
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

/** Centro de un elemento: útil para usar un botón como origen de la transición. */
export function origenDe(el: Element | null): Origen | undefined {
  if (!el) return undefined;
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

type DocConTransicion = Document & {
  startViewTransition?: (cb: () => void) => { ready: Promise<void> };
};

export function ThemeProvider({ children }: { children: ReactNode }) {
  // El valor inicial es SIEMPRE 'dark' (igual en servidor y cliente)
  // para evitar errores de hidratación.
  const [theme, setThemeEstado] = useState<Theme>('dark');
  const [listo, setListo] = useState(false);

  // Al montar: recupera la camiseta elegida en la visita anterior.
  useEffect(() => {
    try {
      const guardado = window.localStorage.getItem(CLAVE_ALMACEN);
      if (esTema(guardado)) setThemeEstado(guardado);
    } catch {
      /* localStorage no disponible: se ignora */
    }
    setListo(true);
  }, []);

  // Sincroniza <html data-theme> (activa las paletas de globals.css)
  // y guarda la elección una vez que ya se leyó el valor guardado.
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    if (!listo) return;
    try {
      window.localStorage.setItem(CLAVE_ALMACEN, theme);
    } catch {
      /* se ignora */
    }
  }, [theme, listo]);

  const setTheme = useCallback((nuevo: Theme, origen?: Origen) => {
    const doc = document as DocConTransicion;
    const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!doc.startViewTransition || reducir || nuevo === document.documentElement.dataset.theme) {
      setThemeEstado(nuevo);
      return;
    }

    const x = origen?.x ?? window.innerWidth / 2;
    const y = origen?.y ?? window.innerHeight / 2;
    const radio = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const transicion = doc.startViewTransition(() => {
      // flushSync: el DOM debe estar actualizado antes de la "foto" nueva.
      flushSync(() => setThemeEstado(nuevo));
      document.documentElement.dataset.theme = nuevo;
    });

    transicion.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${radio}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 750,
            easing: 'cubic-bezier(0.7, 0, 0.25, 1)',
            pseudoElement: '::view-transition-new(root)',
          }
        );
      })
      .catch(() => {
        /* transición interrumpida: el tema ya quedó aplicado */
      });

    // Pequeña vibración háptica en móviles compatibles.
    try {
      navigator.vibrate?.(12);
    } catch {
      /* se ignora */
    }
  }, []);

  const siguienteTema = useCallback(
    (origen?: Origen) => {
      const i = TEMAS.findIndex((t) => t.id === theme);
      setTheme(TEMAS[(i + 1) % TEMAS.length].id, origen);
    },
    [theme, setTheme]
  );

  const toggleTheme = useCallback(() => siguienteTema(), [siguienteTema]);

  const value = useMemo(
    () => ({ theme, setTheme, siguienteTema, toggleTheme }),
    [theme, setTheme, siguienteTema, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme debe usarse dentro de un ThemeProvider');
  return context;
}
