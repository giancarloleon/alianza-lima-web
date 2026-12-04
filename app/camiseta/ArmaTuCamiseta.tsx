'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { motion, useReducedMotion } from 'framer-motion';
import { useTheme, type Theme } from '../context/ThemeContext';
import { MODELOS, dibujar, type Modelo } from './dibujoCamiseta';

// "Arma tu camiseta": nombre + número sobre la espalda, dibujada en canvas.
// Descarga en PNG y, en móviles compatibles, compartir con la Web Share API.

const MODELO_POR_TEMA: Record<Theme, Modelo> = { light: 'principal', dark: 'alterna', third: 'tercera' };
const MAX_NOMBRE = 12;

// Solo letras (con tildes y Ñ), espacios, punto, guion y apóstrofo.
const limpiarNombre = (s: string) =>
  s
    .toUpperCase()
    .replace(/[^A-ZÁÉÍÓÚÜÑ .'-]/g, '')
    .replace(/\s{2,}/g, ' ')
    .slice(0, MAX_NOMBRE);

const limpiarNumero = (s: string) => s.replace(/\D/g, '').slice(0, 2);

function familiaDisplay() {
  const v = getComputedStyle(document.documentElement).getPropertyValue('--font-barlow').trim();
  return v || '"Arial Narrow", Arial, sans-serif';
}

export default function ArmaTuCamiseta() {
  const { theme } = useTheme();
  const reducir = useReducedMotion();
  const canvas = useRef<HTMLCanvasElement>(null);

  const [modelo, setModelo] = useState<Modelo>('alterna');
  const [nombre, setNombre] = useState('');
  const [numero, setNumero] = useState('10');
  const [parche, setParche] = useState(true);
  const [fondo, setFondo] = useState<'estadio' | 'transparente'>('estadio');
  const [deEspaldas, setDeEspaldas] = useState(false);
  const [fuente, setFuente] = useState<string | null>(null);
  const [telas, setTelas] = useState<Partial<Record<Modelo, HTMLImageElement>>>({});
  const [puedeCompartir, setPuedeCompartir] = useState(false);
  const [mensaje, setMensaje] = useState('');

  // El modelo inicial sigue a la camiseta elegida en la web
  useEffect(() => setModelo(MODELO_POR_TEMA[theme]), [theme]);

  // Al entrar: la camiseta se voltea para mostrar la espalda
  useEffect(() => {
    const t = window.setTimeout(() => setDeEspaldas(true), reducir ? 0 : 900);
    return () => window.clearTimeout(t);
  }, [reducir]);

  // Carga la tipografía antes de dibujar
  useEffect(() => {
    const f = familiaDisplay();
    document.fonts
      .load(`800 100px ${f}`)
      .catch(() => {})
      .finally(() => setFuente(f));
    setPuedeCompartir(typeof navigator.canShare === 'function');
  }, []);

  // Fotos reales opcionales de la espalda: /camisetas/espalda-<modelo>.webp
  useEffect(() => {
    MODELOS.forEach((m) => {
      const img = new window.Image();
      img.onload = () => setTelas((t) => ({ ...t, [m.id]: img }));
      img.src = `/camisetas/espalda-${m.id}.webp`;
    });
  }, []);

  // Redibuja con cada cambio
  useEffect(() => {
    if (!canvas.current || !fuente) return;
    dibujar(canvas.current, {
      modelo,
      nombre,
      numero,
      parche125: parche,
      fondo,
      fuente,
      telaReal: telas[modelo] ?? null,
    });
  }, [modelo, nombre, numero, parche, fondo, fuente, telas]);

  const nombreArchivo = () =>
    `alianza-${(nombre.trim() || 'hincha').toLowerCase().replace(/[^a-zñ0-9]+/g, '-')}-${numero || '10'}.png`;

  const obtenerBlob = () =>
    new Promise<Blob | null>((ok) => canvas.current?.toBlob((b) => ok(b), 'image/png') ?? ok(null));

  const descargar = async () => {
    const blob = await obtenerBlob();
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nombreArchivo();
    a.click();
    URL.revokeObjectURL(url);
    setMensaje('¡Listo! Tu camiseta se descargó.');
  };

  const compartir = async () => {
    const blob = await obtenerBlob();
    if (!blob) return;
    const archivo = new File([blob], nombreArchivo(), { type: 'image/png' });
    try {
      if (navigator.canShare?.({ files: [archivo] })) {
        await navigator.share({
          files: [archivo],
          title: 'Mi camiseta de Alianza Lima',
          text: '¡Arriba Alianza! Arma la tuya 💙🤍',
        });
      } else {
        await descargar();
      }
    } catch {
      /* el usuario canceló */
    }
  };

  const actual = MODELOS.find((m) => m.id === modelo)!;

  return (
    <section className="relative min-h-screen overflow-hidden bg-night px-6 pb-24 pt-36 text-night-ink md:pt-44">
      <div aria-hidden className="textura-ruido pointer-events-none absolute inset-0 opacity-[0.05]" />
      <div className="relative mx-auto grid max-w-7xl items-start gap-12 lg:grid-cols-2">
        {/* ---------- Vista previa ---------- */}
        <div className="order-1 lg:sticky lg:top-28">
          <div className="[perspective:1600px]">
            <motion.div
              animate={{ rotateY: deEspaldas ? 180 : 0 }}
              transition={{ duration: reducir ? 0 : 1.1, ease: [0.65, 0, 0.35, 1] }}
              style={{ transformStyle: 'preserve-3d' }}
              className="relative mx-auto aspect-[4/5] w-full max-w-[540px]"
            >
              {/* Frente */}
              <div className="absolute inset-0 overflow-hidden rounded-3xl bg-gradient-to-b from-[#1c2f6b] to-[#050914] [backface-visibility:hidden]">
                <Image
                  src={actual.frente}
                  alt={`Frente de la camiseta ${actual.nombre}`}
                  fill
                  sizes="540px"
                  className="object-contain p-10"
                  priority
                />
              </div>
              {/* Espalda (canvas) */}
              <div className="absolute inset-0 overflow-hidden rounded-3xl [backface-visibility:hidden] [transform:rotateY(180deg)] bg-[repeating-conic-gradient(#1a2242_0_25%,#121a35_0_50%)] bg-[length:24px_24px]">
                <canvas
                  ref={canvas}
                  role="img"
                  aria-label={`Espalda de la camiseta ${actual.nombre} con el nombre ${
                    nombre || 'TU NOMBRE'
                  } y el número ${numero || '10'}`}
                  className="h-full w-full"
                />
              </div>
            </motion.div>
          </div>
          <div className="mt-4 flex justify-center">
            <button
              type="button"
              onClick={() => setDeEspaldas((v) => !v)}
              className="rounded-full border border-night-line px-4 py-2 text-sm font-semibold text-night-muted transition-colors hover:border-accent-n hover:text-night-ink"
            >
              ⟲ Ver {deEspaldas ? 'el frente' : 'la espalda'}
            </button>
          </div>
        </div>

        {/* ---------- Controles ---------- */}
        <div className="order-2">
          <p className="mb-3 font-display text-sm font-semibold uppercase tracking-[0.35em] text-accent-n">
            Interactivo
          </p>
          <h1 className="font-display text-6xl font-extrabold uppercase leading-[0.9] md:text-7xl">
            Arma tu
            <br />
            <span className="text-accent-n">camiseta</span>
          </h1>
          <p className="mt-5 max-w-md text-night-muted">
            Ponle tu nombre y tu número, elige el modelo y descárgala para tu perfil o tus historias.
          </p>

          <form className="mt-10 space-y-8" onSubmit={(e) => e.preventDefault()}>
            <div className="grid gap-5 sm:grid-cols-[1fr_140px]">
              <label className="block">
                <span className="mb-2 block text-xs font-bold uppercase tracking-[0.2em] text-night-muted">
                  Nombre
                </span>
                <input
                  value={nombre}
                  onChange={(e) => {
                    setNombre(limpiarNombre(e.target.value));
                    setDeEspaldas(true);
                    setMensaje('');
                  }}
                  placeholder="TU NOMBRE"
                  maxLength={MAX_NOMBRE}
                  autoComplete="nickname"
                  className="w-full rounded-2xl border border-night-line bg-night-card px-5 py-4 font-display text-3xl font-bold uppercase tracking-wide text-night-ink placeholder:text-night-muted/50 focus:border-accent-n"
                />
                <span className="mt-1.5 block text-right text-xs text-night-muted">
                  {nombre.length}/{MAX_NOMBRE}
                </span>
              </label>
              <label className="block">
                <span className="mb-2 block text-xs font-bold uppercase tracking-[0.2em] text-night-muted">
                  Número
                </span>
                <input
                  value={numero}
                  onChange={(e) => {
                    setNumero(limpiarNumero(e.target.value));
                    setDeEspaldas(true);
                    setMensaje('');
                  }}
                  inputMode="numeric"
                  placeholder="10"
                  className="w-full rounded-2xl border border-night-line bg-night-card px-5 py-4 text-center font-display text-3xl font-bold text-night-ink placeholder:text-night-muted/50 focus:border-accent-n"
                />
              </label>
            </div>

            <fieldset>
              <legend className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-night-muted">Modelo</legend>
              <div className="grid grid-cols-3 gap-3">
                {MODELOS.map((m) => (
                  <label
                    key={m.id}
                    className={`relative cursor-pointer rounded-2xl border p-3 text-center transition-all has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent-n ${
                      modelo === m.id
                        ? 'border-accent-n bg-night-card shadow-[0_0_30px_-8px_rgba(var(--glow),0.7)]'
                        : 'border-night-line hover:border-night-muted'
                    }`}
                  >
                    <input
                      type="radio"
                      name="modelo"
                      value={m.id}
                      checked={modelo === m.id}
                      onChange={() => setModelo(m.id)}
                      className="sr-only"
                    />
                    <span className="relative mx-auto block aspect-square w-16">
                      <Image src={m.frente} alt="" fill sizes="64px" className="object-contain" />
                    </span>
                    <span className="mt-2 block text-sm font-bold">{m.nombre}</span>
                    <span className="block text-[11px] text-night-muted">{m.detalle}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="flex flex-wrap gap-3">
              <label className="inline-flex cursor-pointer items-center gap-3 rounded-full border border-night-line px-4 py-2.5 text-sm">
                <input
                  type="checkbox"
                  checked={parche}
                  onChange={(e) => setParche(e.target.checked)}
                  className="h-4 w-4 accent-[var(--accent-n)]"
                />
                Parche 125 años
              </label>
              <label className="inline-flex cursor-pointer items-center gap-3 rounded-full border border-night-line px-4 py-2.5 text-sm">
                <input
                  type="checkbox"
                  checked={fondo === 'estadio'}
                  onChange={(e) => setFondo(e.target.checked ? 'estadio' : 'transparente')}
                  className="h-4 w-4 accent-[var(--accent-n)]"
                />
                Fondo de estadio
              </label>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={descargar}
                disabled={!fuente}
                className="inline-flex min-h-[52px] items-center gap-2 rounded-full bg-red-600 px-8 font-bold text-white shadow-lg shadow-red-600/30 transition-colors hover:bg-red-700 disabled:opacity-50"
              >
                ⬇ Descargar PNG
              </button>
              {puedeCompartir && (
                <button
                  type="button"
                  onClick={compartir}
                  disabled={!fuente}
                  className="inline-flex min-h-[52px] items-center gap-2 rounded-full border-2 border-night-ink/30 px-8 font-bold text-night-ink transition-colors hover:border-night-ink disabled:opacity-50"
                >
                  Compartir
                </button>
              )}
            </div>
            <p aria-live="polite" className="min-h-[1.5rem] text-sm text-accent-n">
              {mensaje}
            </p>
          </form>

          <p className="mt-6 text-xs text-night-muted">
            Diseño de referencia con fines de hinchada. No es un producto oficial del club.
          </p>
        </div>
      </div>
    </section>
  );
}
