'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

// "Sonido de La Caldera": ambiente de estadio sintetizado en tiempo real con
// la Web Audio API (no se descarga ningún audio).
//  - Murmullo de tribuna: ruido marrón filtrado con oleaje lento.
//  - Bombo de la barra: golpes graves con ritmo de tribuna.
//  - La hinchada "se enciende" con la velocidad del scroll y al llegar al estadio.
// Siempre empieza apagado: el usuario lo activa.

type Motor = {
  ctx: AudioContext;
  maestro: GainNode;
  tribuna: GainNode;
  detener: () => void;
};

function crearMotor(): Motor {
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new Ctx();

  const maestro = ctx.createGain();
  maestro.gain.value = 0;
  maestro.connect(ctx.destination);

  // --- Ruido marrón (2 s en bucle) ---
  const largo = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(2, largo, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const datos = buffer.getChannelData(c);
    let ultimo = 0;
    for (let i = 0; i < largo; i++) {
      const blanco = Math.random() * 2 - 1;
      ultimo = (ultimo + 0.02 * blanco) / 1.02;
      datos[i] = ultimo * 3.5;
    }
  }
  const ruido = ctx.createBufferSource();
  ruido.buffer = buffer;
  ruido.loop = true;

  const banda = ctx.createBiquadFilter();
  banda.type = 'bandpass';
  banda.frequency.value = 700;
  banda.Q.value = 0.6;

  const tribuna = ctx.createGain();
  tribuna.gain.value = 0.55;

  // Oleaje: la tribuna sube y baja lentamente
  const ola = ctx.createOscillator();
  ola.frequency.value = 0.13;
  const olaGanancia = ctx.createGain();
  olaGanancia.gain.value = 0.18;
  ola.connect(olaGanancia).connect(tribuna.gain);

  ruido.connect(banda).connect(tribuna).connect(maestro);
  ruido.start();
  ola.start();

  // --- Bombo: patrón "pum · pum · pum-pum-pum" ---
  const patron = [0, 0.5, 1.0, 1.25, 1.5]; // segundos dentro de un compás de 2 s
  let siguienteCompas = ctx.currentTime + 0.1;
  const golpe = (t: number, fuerte: boolean) => {
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(fuerte ? 110 : 95, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.18);
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(fuerte ? 0.9 : 0.6, t + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
    osc.connect(env).connect(maestro);
    osc.start(t);
    osc.stop(t + 0.4);
  };
  const programador = window.setInterval(() => {
    while (siguienteCompas < ctx.currentTime + 0.6) {
      patron.forEach((p, i) => golpe(siguienteCompas + p, i === 0));
      siguienteCompas += 2;
    }
  }, 200);

  return {
    ctx,
    maestro,
    tribuna,
    detener: () => {
      window.clearInterval(programador);
      try {
        ruido.stop();
        ola.stop();
      } catch {
        /* ya detenidos */
      }
      ctx.close();
    },
  };
}

export default function AmbienteEstadio() {
  const [activo, setActivo] = useState(false);
  const [aviso, setAviso] = useState(false);
  const motor = useRef<Motor | null>(null);

  // Muestra una pista breve la primera vez (solo una vez por sesión).
  useEffect(() => {
    if (sessionStorage.getItem('caldera-aviso')) return;
    const t = window.setTimeout(() => setAviso(true), 6000);
    const t2 = window.setTimeout(() => setAviso(false), 13000);
    sessionStorage.setItem('caldera-aviso', '1');
    return () => {
      window.clearTimeout(t);
      window.clearTimeout(t2);
    };
  }, []);

  // Intensidad según velocidad del scroll y cercanía al estadio
  useEffect(() => {
    if (!activo) return;
    let ultimoY = window.scrollY;
    let ultimoT = performance.now();
    let rafId = 0;
    let energia = 0;

    const estadio = () => {
      const el = document.getElementById('estadio');
      if (!el) return 0;
      const r = el.getBoundingClientRect();
      const visible = Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0));
      return Math.min(1, visible / innerHeight);
    };

    const bucle = () => {
      const m = motor.current;
      if (m) {
        const ahora = performance.now();
        const vel = Math.abs(window.scrollY - ultimoY) / Math.max(1, ahora - ultimoT);
        ultimoY = window.scrollY;
        ultimoT = ahora;
        energia = Math.max(energia * 0.96, Math.min(1, vel / 3));
        const objetivo = 0.45 + energia * 0.5 + estadio() * 0.35;
        m.tribuna.gain.setTargetAtTime(objetivo, m.ctx.currentTime, 0.25);
      }
      rafId = requestAnimationFrame(bucle);
    };
    rafId = requestAnimationFrame(bucle);
    return () => cancelAnimationFrame(rafId);
  }, [activo]);

  // Limpieza al desmontar
  useEffect(() => () => motor.current?.detener(), []);

  const alternar = () => {
    setAviso(false);
    if (!activo) {
      if (!motor.current) motor.current = crearMotor();
      const m = motor.current;
      m.ctx.resume();
      m.maestro.gain.cancelScheduledValues(m.ctx.currentTime);
      m.maestro.gain.setTargetAtTime(0.22, m.ctx.currentTime, 0.6);
      setActivo(true);
    } else {
      const m = motor.current;
      if (m) {
        m.maestro.gain.setTargetAtTime(0, m.ctx.currentTime, 0.2);
        window.setTimeout(() => m.ctx.suspend(), 700);
      }
      setActivo(false);
    }
  };

  return (
    <div className="fixed bottom-[4.5rem] right-4 z-[100] flex flex-row-reverse items-center gap-2 md:bottom-6 md:left-6 md:right-auto md:flex-row">
      <button
        type="button"
        onClick={alternar}
        aria-pressed={activo}
        aria-label={activo ? 'Silenciar el sonido de La Caldera' : 'Activar el sonido de La Caldera'}
        className="relative grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-[#06122E]/50 text-white shadow-[0_8px_20px_rgba(0,0,0,0.35)] backdrop-blur-md transition-colors hover:bg-[#06122E]/80"
      >
        {activo && (
          <span
            aria-hidden
            className="absolute inset-0 rounded-full ring-2 ring-[var(--accent-n)] animate-ping motion-reduce:animate-none"
          />
        )}
        {/* Ecualizador animado / icono de silencio */}
        <span aria-hidden className="flex h-4 items-end gap-[3px]">
          {[0, 1, 2, 3].map((i) => (
            <motion.span
              key={i}
              className="w-[3px] rounded-full bg-white"
              animate={activo ? { height: ['30%', '100%', '45%', '80%', '30%'] } : { height: '30%' }}
              transition={
                activo ? { duration: 0.9 + i * 0.15, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.3 }
              }
            />
          ))}
        </span>
      </button>

      <AnimatePresence>
        {aviso && !activo && (
          <motion.p
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            className="hidden rounded-full border border-white/15 bg-[#06122E]/70 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md sm:block"
          >
            🔊 Escucha La Caldera
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
