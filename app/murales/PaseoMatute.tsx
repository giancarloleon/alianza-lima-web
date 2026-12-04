'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useProgress } from '@react-three/drei';
import { MURALES, descripcionDe, type IdoloZona } from '../datos/murales';
import { crearRecorrido, progresoDeMural } from './recorrido';
import { crearMotorBarrio, type MotorBarrio } from './audioBarrio';
import type { EstadoEscena, Vivo } from './Escena';

// Paseo 3D por el barrio de Matute.
// El scroll mueve la cámara: caminar → girar 90° hacia el mural → deslizarse
// por él → volver a la calle … hasta llegar al estadio.

const Escena = dynamic(() => import('./Escena'), { ssr: false });

const VH_POR_PESO = 0.55; // cuánto scroll (en altos de pantalla) vale cada unidad del guion

function soportaWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

type EventoOrientacionIOS = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<'granted' | 'denied'>;
};

export default function PaseoMatute() {
  const reducir = !!useReducedMotion();
  const contenedor = useRef<HTMLDivElement>(null);
  const marcador = useRef<HTMLSpanElement>(null);
  const motor = useRef<MotorBarrio | null>(null);
  const vivo = useRef<Vivo>({ objetivo: 0, actual: 0, mirarX: 0, mirarY: 0, avanceEstadio: 0 });

  const [webgl, setWebgl] = useState<boolean | null>(null);
  const [pantalla, setPantalla] = useState({ w: 1280, h: 800 });
  const [entrado, setEntrado] = useState(false);
  const [sonido, setSonido] = useState(false);
  const [estado, setEstado] = useState<EstadoEscena>({ enfrente: null, cerca: null, fin: false });
  const [idolo, setIdolo] = useState<IdoloZona | null>(null);
  const [fuente, setFuente] = useState('Arial');
  const { progress: carga, active: cargando } = useProgress();

  const esMovil = pantalla.w < 768;
  const recorrido = useMemo(() => crearRecorrido(pantalla.w / pantalla.h), [pantalla]);
  const altoScroll = pantalla.h + recorrido.total * VH_POR_PESO * pantalla.h;

  // Medidas, soporte WebGL y tipografía
  useEffect(() => {
    setWebgl(soportaWebGL());
    setFuente(getComputedStyle(document.documentElement).getPropertyValue('--font-barlow').trim() || 'Arial');
    let anchoPrevio = 0;
    const medir = () => {
      // En móvil se ignoran los cambios de alto de la barra del navegador
      if (window.innerWidth < 768 && window.innerWidth === anchoPrevio) return;
      anchoPrevio = window.innerWidth;
      setPantalla({ w: window.innerWidth, h: window.innerHeight });
    };
    medir();
    window.addEventListener('resize', medir);
    return () => window.removeEventListener('resize', medir);
  }, []);

  // Scroll → progreso del paseo
  useEffect(() => {
    const alScroll = () => {
      const el = contenedor.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const recorrible = r.height - window.innerHeight;
      vivo.current.objetivo = Math.max(0, Math.min(1, -r.top / Math.max(1, recorrible)));
    };
    alScroll();
    window.addEventListener('scroll', alScroll, { passive: true });
    return () => window.removeEventListener('scroll', alScroll);
  }, [altoScroll]);

  // Mirada libre: mouse en escritorio
  useEffect(() => {
    if (reducir) return;
    const mover = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      vivo.current.mirarX = e.clientX / window.innerWidth - 0.5;
      vivo.current.mirarY = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener('pointermove', mover, { passive: true });
    return () => window.removeEventListener('pointermove', mover);
  }, [reducir]);

  // Mirada libre: giroscopio en móvil
  const activarGiroscopio = useCallback(async () => {
    if (reducir || !('DeviceOrientationEvent' in window)) return;
    const EventoDO = window.DeviceOrientationEvent as EventoOrientacionIOS;
    try {
      if (typeof EventoDO.requestPermission === 'function') {
        if ((await EventoDO.requestPermission()) !== 'granted') return;
      }
    } catch {
      return;
    }
    let base: { b: number; g: number } | null = null;
    window.addEventListener('deviceorientation', (e) => {
      if (e.beta == null || e.gamma == null) return;
      base ??= { b: e.beta, g: e.gamma };
      vivo.current.mirarX = Math.max(-0.5, Math.min(0.5, (e.gamma - base.g) / 50));
      vivo.current.mirarY = Math.max(-0.5, Math.min(0.5, (e.beta - base.b) / 60));
    });
  }, [reducir]);

  // Intro: bloquea el scroll hasta entrar
  useEffect(() => {
    if (entrado || webgl === false) {
      document.documentElement.style.overflow = '';
      return;
    }
    document.documentElement.style.overflow = 'hidden';
    window.scrollTo(0, 0);
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, [entrado, webgl]);

  // Hinchada según cercanía al estadio
  useEffect(() => {
    if (!sonido) return;
    let raf = 0;
    const bucle = () => {
      motor.current?.hinchada(Math.max(0, (vivo.current.avanceEstadio - 0.35) / 0.65));
      raf = requestAnimationFrame(bucle);
    };
    raf = requestAnimationFrame(bucle);
    return () => cancelAnimationFrame(raf);
  }, [sonido]);

  useEffect(() => () => motor.current?.detener(), []);

  // Esc cierra la ficha
  useEffect(() => {
    if (!idolo) return;
    const t = (e: KeyboardEvent) => e.key === 'Escape' && setIdolo(null);
    window.addEventListener('keydown', t);
    return () => window.removeEventListener('keydown', t);
  }, [idolo]);

  const entrar = (conSonido: boolean) => {
    setEntrado(true);
    if (conSonido) {
      motor.current ??= crearMotorBarrio();
      setSonido(true);
    }
    if (esMovil) activarGiroscopio();
  };

  const alternarSonido = () => {
    if (!sonido) {
      motor.current ??= crearMotorBarrio();
      motor.current.silenciar(false);
      setSonido(true);
    } else {
      motor.current?.silenciar(true);
      setSonido(false);
    }
  };

  const onEstado = useCallback((e: EstadoEscena) => {
    setEstado(e);
    setIdolo(null);
  }, []);
  const onPaso = useCallback(() => {
    if (sonido) motor.current?.paso();
  }, [sonido]);
  const onAvance = useCallback((p: number) => {
    if (marcador.current) marcador.current.style.left = `${p * 100}%`;
  }, []);

  const irA = (p: number) => {
    const el = contenedor.current;
    if (!el) return;
    const inicio = window.scrollY + el.getBoundingClientRect().top;
    window.scrollTo({ top: inicio + p * (el.offsetHeight - window.innerHeight) + 2, behavior: 'smooth' });
  };

  const muralCerca = estado.enfrente ?? estado.cerca;
  const mural = muralCerca !== null ? MURALES[muralCerca] : null;

  /* ---------- Sin WebGL: versión sencilla ---------- */
  if (webgl === false) {
    return (
      <section className="min-h-screen bg-night px-6 pb-24 pt-40 text-night-ink">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="font-display text-5xl font-extrabold uppercase">Barrio de Matute</h1>
          <p className="mt-4 text-night-muted">
            Tu navegador no puede mostrar el paseo en 3D. Puedes recorrer los murales en la portada.
          </p>
          <Link href="/" className="mt-8 inline-block rounded-full bg-accent-n px-6 py-3 font-bold text-night-deep">
            Ver los murales
          </Link>
        </div>
      </section>
    );
  }

  return (
    <div ref={contenedor} className="relative bg-[#060913]" style={{ height: altoScroll }}>
      <h1 className="sr-only">Paseo en 3D por la calle de los murales del barrio de Matute</h1>
      <div
        className="sticky top-0 h-[100svh] w-full overflow-hidden"
        data-enfrente={estado.enfrente ?? ''}
        data-cerca={estado.cerca ?? ''}
        data-fin={estado.fin}
      >
        {webgl && (
          <Escena
            recorrido={recorrido}
            vivo={vivo}
            reducir={reducir}
            esMovil={esMovil}
            fuente={fuente}
            idoloActivo={idolo}
            enfrente={estado.enfrente}
            onEstado={onEstado}
            onPaso={onPaso}
            onAvance={onAvance}
            onIdolo={setIdolo}
          />
        )}

        {/* ---------- HUD: lugar actual ---------- */}
        <div className="pointer-events-none absolute left-4 right-4 top-20 z-20 sm:left-8 sm:top-24">
          {/* Sin mode="wait": con cambios rápidos (minimapa) se quedaba trabado */}
          <AnimatePresence initial={false}>
            {entrado && mural && !estado.fin && (
              <motion.div
                key={`${mural.id}-${estado.enfrente !== null}`}
                initial={{ opacity: 0, y: 12, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -12, filter: 'blur(6px)' }}
                transition={{ duration: 0.4 }}
                className="absolute inset-x-0 top-0"
              >
                <span className="inline-flex items-center gap-2 rounded-full bg-blue-600/85 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-white backdrop-blur-md">
                  Mural {mural.id} · {mural.epoca}
                </span>
                <h2 className="mt-2 font-display text-4xl font-extrabold uppercase leading-none text-white drop-shadow-[0_4px_18px_rgba(0,0,0,0.9)] md:text-6xl">
                  {mural.titulo}
                </h2>
                <p className="mt-1.5 text-sm text-blue-100/90 drop-shadow">
                  {estado.enfrente !== null ? 'Sigue bajando para recorrerlo · toca el + de cada ídolo' : 'Sigue bajando para acercarte'}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ---------- Llegada al estadio ---------- */}
        <AnimatePresence>
          {estado.fin && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.2 }}
              className="absolute inset-x-0 bottom-28 z-20 px-6 text-center"
            >
              <p className="font-display text-sm font-semibold uppercase tracking-[0.5em] text-blue-100/80">Bienvenido a</p>
              <h2 className="font-display text-6xl font-extrabold uppercase leading-none text-white drop-shadow-[0_0_30px_rgba(150,190,255,0.6)] md:text-8xl">
                Matute
              </h2>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link href="/leyendas" className="rounded-full bg-white px-6 py-3 font-bold text-[#0B132B]">
                  Conoce a las leyendas
                </Link>
                <button
                  type="button"
                  onClick={() => irA(0)}
                  className="rounded-full border border-white/40 px-6 py-3 font-bold text-white backdrop-blur-sm"
                >
                  ↑ Volver a caminar
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ---------- Minimapa de la calle ---------- */}
        {entrado && (
          <div className="absolute inset-x-4 bottom-5 z-20 mx-auto max-w-xl sm:bottom-8">
            <div className="flex items-center gap-3 rounded-full border border-white/15 bg-black/55 px-4 py-2.5 backdrop-blur-md">
              <button
                type="button"
                onClick={alternarSonido}
                aria-pressed={sonido}
                aria-label={sonido ? 'Silenciar el barrio' : 'Activar el sonido del barrio'}
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/10 text-white"
              >
                {sonido ? '🔊' : '🔈'}
              </button>
              <div className="relative h-8 flex-1">
                <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 rounded bg-white/20" />
                {MURALES.map((m, i) => {
                  const p = progresoDeMural(recorrido, i);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => irA(p)}
                      aria-label={`Ir al mural ${m.id}: ${m.titulo}`}
                      aria-current={estado.enfrente === i ? 'true' : undefined}
                      style={{ left: `${p * 100}%` }}
                      className="absolute top-1/2 grid h-8 w-8 -translate-x-1/2 -translate-y-1/2 place-items-center"
                    >
                      <span
                        className={`block h-2.5 w-2.5 rounded-full transition-all ${
                          estado.enfrente === i ? 'scale-150 bg-amber-300' : 'bg-white/60 hover:bg-white'
                        }`}
                      />
                    </button>
                  );
                })}
                <span aria-hidden className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 text-sm">
                  🏟️
                </span>
                <span
                  ref={marcador}
                  aria-hidden
                  className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-blue-600 shadow-[0_0_14px_rgba(80,130,255,0.9)]"
                />
              </div>
            </div>
          </div>
        )}

        {/* ---------- Ficha del ídolo ---------- */}
        <AnimatePresence>
          {idolo && (
            <motion.div
              key={idolo.id}
              role="dialog"
              aria-label={`Ficha de ${idolo.nombre}`}
              initial={esMovil ? { y: '100%' } : { opacity: 0, x: 30 }}
              animate={esMovil ? { y: 0 } : { opacity: 1, x: 0 }}
              exit={esMovil ? { y: '100%' } : { opacity: 0, x: 30 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              drag={esMovil ? 'y' : false}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.6 }}
              onDragEnd={(_, info) => {
                if (info.offset.y > 80 || info.velocity.y > 500) setIdolo(null);
              }}
              className="absolute inset-x-0 bottom-0 z-40 rounded-t-3xl border-t border-blue-400/35 bg-[#070f24]/95 p-5 pb-8 text-white shadow-[0_-20px_50px_rgba(0,0,0,0.9)] backdrop-blur-xl md:inset-x-auto md:bottom-auto md:right-8 md:top-1/2 md:w-[400px] md:-translate-y-1/2 md:rounded-2xl md:border md:p-7"
            >
              <div aria-hidden className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-white/25 md:hidden" />
              <div className="flex items-start justify-between gap-3">
                <div>
                  {(idolo.posicion || idolo.apodo) && (
                    <span className="block text-xs font-bold uppercase tracking-wider text-amber-400">
                      {[idolo.posicion, idolo.apodo ? `"${idolo.apodo}"` : ''].filter(Boolean).join(' • ')}
                    </span>
                  )}
                  <h3 className="mt-1 font-display text-3xl font-extrabold uppercase leading-none">{idolo.nombre}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIdolo(null)}
                  aria-label="Cerrar ficha"
                  autoFocus
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-white/10 text-gray-300 hover:bg-white/20"
                >
                  ✕
                </button>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-slate-200 md:text-base">{descripcionDe(idolo)}</p>
              <Link href="/leyendas" className="mt-5 inline-block text-sm font-semibold text-blue-300 hover:underline">
                Más leyendas →
              </Link>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ---------- Pantalla de entrada ---------- */}
        <AnimatePresence>
          {!entrado && (
            <motion.div
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 1.04 }}
              transition={{ duration: 1 }}
              className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#05070f]/85 px-6 text-center text-white backdrop-blur-sm"
            >
              <p className="font-display text-sm font-semibold uppercase tracking-[0.5em] text-blue-200/80">
                La Victoria · Lima
              </p>
              <p aria-hidden className="mt-3 font-display text-6xl font-extrabold uppercase leading-[0.9] md:text-8xl">
                Barrio de
                <br />
                <span className="text-blue-400">Matute</span>
              </p>
              <p className="mt-6 max-w-md text-white/75">
                Una noche en la calle de los murales. Camina, detente frente a cada ídolo y sigue hasta el estadio.
              </p>

              <div className="mt-8 h-1 w-56 overflow-hidden rounded-full bg-white/15" aria-hidden={!cargando}>
                <div className="h-full bg-blue-500 transition-all" style={{ width: `${cargando ? carga : 100}%` }} />
              </div>
              <p className="mt-2 text-xs text-white/50" aria-live="polite">
                {cargando ? `Preparando el barrio… ${Math.round(carga)}%` : 'Listo'}
              </p>

              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => entrar(true)}
                  className="rounded-full bg-white px-7 py-3.5 font-bold text-[#0B132B] transition-transform hover:scale-105"
                >
                  🎧 Entrar con sonido
                </button>
                <button
                  type="button"
                  onClick={() => entrar(false)}
                  className="rounded-full border border-white/40 px-7 py-3.5 font-bold text-white hover:border-white"
                >
                  Entrar sin sonido
                </button>
              </div>
              <p className="mt-6 text-xs text-white/45">
                {esMovil ? 'Desliza hacia abajo para caminar · mueve el teléfono para mirar' : 'Usa el scroll para caminar · mueve el mouse para mirar'}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
