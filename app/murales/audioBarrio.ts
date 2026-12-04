// Ambiente sonoro del paseo, sintetizado con Web Audio (sin archivos):
//  - Ciudad de noche: rumor grave + viento suave.
//  - Pasos: un golpe filtrado por cada ~0,75 m que avanza la cámara.
//  - Hinchada: crece al acercarse a Matute, con bombo de barra al final.

export type MotorBarrio = {
  paso: () => void;
  hinchada: (nivel: number) => void; // 0 … 1
  silenciar: (si: boolean) => void;
  detener: () => void;
};

function bufferRuido(ctx: AudioContext, segundos: number, marron: boolean) {
  const largo = ctx.sampleRate * segundos;
  const b = ctx.createBuffer(2, largo, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    let ultimo = 0;
    for (let i = 0; i < largo; i++) {
      const blanco = Math.random() * 2 - 1;
      if (marron) {
        ultimo = (ultimo + 0.02 * blanco) / 1.02;
        d[i] = ultimo * 3.5;
      } else d[i] = blanco;
    }
  }
  return b;
}

export function crearMotorBarrio(): MotorBarrio {
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new Ctx();
  const maestro = ctx.createGain();
  maestro.gain.value = 0;
  maestro.gain.setTargetAtTime(0.9, ctx.currentTime, 1.2);
  maestro.connect(ctx.destination);

  const marron = bufferRuido(ctx, 3, true);
  const blanco = bufferRuido(ctx, 1, false);
  const fuente = (b: AudioBuffer) => {
    const s = ctx.createBufferSource();
    s.buffer = b;
    s.loop = true;
    s.start();
    return s;
  };

  // Rumor de ciudad
  const rumor = fuente(marron);
  const paso1 = ctx.createBiquadFilter();
  paso1.type = 'lowpass';
  paso1.frequency.value = 260;
  const gRumor = ctx.createGain();
  gRumor.gain.value = 0.28;
  rumor.connect(paso1).connect(gRumor).connect(maestro);

  // Viento con oleaje lento
  const viento = fuente(blanco);
  const fViento = ctx.createBiquadFilter();
  fViento.type = 'bandpass';
  fViento.frequency.value = 500;
  fViento.Q.value = 0.4;
  const gViento = ctx.createGain();
  gViento.gain.value = 0.025;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07;
  const gLfo = ctx.createGain();
  gLfo.gain.value = 0.02;
  lfo.connect(gLfo).connect(gViento.gain);
  lfo.start();
  viento.connect(fViento).connect(gViento).connect(maestro);

  // Hinchada (empieza en silencio)
  const tribuna = fuente(marron);
  const fTribuna = ctx.createBiquadFilter();
  fTribuna.type = 'bandpass';
  fTribuna.frequency.value = 650;
  fTribuna.Q.value = 0.5;
  const gTribuna = ctx.createGain();
  gTribuna.gain.value = 0;
  tribuna.connect(fTribuna).connect(gTribuna).connect(maestro);

  let nivelHinchada = 0;
  // Bombo de barra cuando la hinchada ya se escucha
  const patron = [0, 0.5, 1.0, 1.25, 1.5];
  let compas = ctx.currentTime + 0.2;
  const programador = window.setInterval(() => {
    while (compas < ctx.currentTime + 0.6) {
      if (nivelHinchada > 0.25) {
        patron.forEach((p, k) => {
          const t = compas + p;
          const o = ctx.createOscillator();
          const e = ctx.createGain();
          o.frequency.setValueAtTime(k === 0 ? 110 : 95, t);
          o.frequency.exponentialRampToValueAtTime(42, t + 0.18);
          e.gain.setValueAtTime(0.0001, t);
          e.gain.exponentialRampToValueAtTime(0.7 * nivelHinchada, t + 0.01);
          e.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
          o.connect(e).connect(maestro);
          o.start(t);
          o.stop(t + 0.4);
        });
      }
      compas += 2;
    }
  }, 200);

  let pie = 0;
  return {
    paso: () => {
      const t = ctx.currentTime;
      const s = ctx.createBufferSource();
      s.buffer = blanco;
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = pie++ % 2 ? 950 : 780; // pie izquierdo / derecho
      f.Q.value = 1.4;
      const e = ctx.createGain();
      e.gain.setValueAtTime(0.0001, t);
      e.gain.exponentialRampToValueAtTime(0.32, t + 0.008);
      e.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      s.connect(f).connect(e).connect(maestro);
      s.start(t, Math.random() * 0.5);
      s.stop(t + 0.14);
    },
    hinchada: (nivel) => {
      nivelHinchada = nivel;
      gTribuna.gain.setTargetAtTime(nivel * 0.9, ctx.currentTime, 0.4);
      gRumor.gain.setTargetAtTime(0.28 * (1 - nivel * 0.6), ctx.currentTime, 0.4);
    },
    silenciar: (si) => {
      if (si) ctx.suspend();
      else ctx.resume();
    },
    detener: () => {
      window.clearInterval(programador);
      ctx.close();
    },
  };
}
