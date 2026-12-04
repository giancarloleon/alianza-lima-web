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

// 1. Los 3 temas = las 3 camisetas
//    light = Principal · dark = Alterna · third = Tercera
export type Theme = 'dark' | 'light' | 'third';

export const TEMAS: { id: Theme; nombre: string; detalle: string }[] = [
  { id: 'light', nombre: 'Principal', detalle: 'Blanquiazul' },
  { id: 'dark', nombre: 'Alterna', detalle: 'Blanca y azul marino' },
  { id: 'third', nombre: 'Tercera', detalle: 'Negro y dorado' },
];

const CLAVE_ALMACEN = 'alianza-tema';

const esTema = (valor: unknown): valor is Theme =>
  valor === 'dark' || valor === 'light' || valor === 'third';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void; // Permite elegir uno específico
  toggleTheme: () => void; // (Lo usa el Header: alterna dark <-> light)
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  // El valor inicial es SIEMPRE 'dark' (igual en servidor y cliente)
  // para evitar errores de hidratación.
  const [theme, setTheme] = useState<Theme>('dark');
  const [listo, setListo] = useState(false);

  // Al montar: recupera la camiseta elegida en la visita anterior.
  useEffect(() => {
    try {
      const guardado = window.localStorage.getItem(CLAVE_ALMACEN);
      if (esTema(guardado)) setTheme(guardado);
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

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const value = useMemo(
    () => ({ theme, setTheme, toggleTheme }),
    [theme, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme debe usarse dentro de un ThemeProvider');
  return context;
}
