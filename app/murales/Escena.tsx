'use client';

import { Suspense, useLayoutEffect, useMemo, useRef, type MutableRefObject } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, Line, Sparkles, Stars, useTexture } from '@react-three/drei';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import { MURALES, type IdoloZona } from '../datos/murales';
import {
  ALTO_MURAL,
  ANCHO_MURAL,
  BASE_MURAL,
  BORDE_VEREDA_X,
  ESTADIO_Z,
  FIN_PARED_Z,
  FOV,
  INICIO_Z,
  PARED_X,
  POSTES_Z,
  centroMuralZ,
  muestrear,
  puntoEnMural,
  type Muestra,
  type Recorrido,
} from './recorrido';
import { texturaLetrero, texturaMuro, texturaPista, texturaVereda } from './texturas';

/* ---------------------------------------------------------------------
   Estado compartido con la interfaz (sin re-render por cuadro)
   --------------------------------------------------------------------- */
export type Vivo = {
  objetivo: number; // progreso que marca el scroll (0 … 1)
  actual: number; // progreso suavizado
  mirarX: number; // −0.5 … 0.5 (mouse o giroscopio)
  mirarY: number;
  avanceEstadio: number;
};

export type EstadoEscena = { enfrente: number | null; cerca: number | null; fin: boolean };

const LARGO_CALLE = INICIO_Z - (ESTADIO_Z - 30); // largo total a cubrir
const CENTRO_CALLE_Z = (INICIO_Z + ESTADIO_Z - 30) / 2;
const PISTA_FIN_X = 8.6;
const CASAS_X = PISTA_FIN_X + 2.2; // fachada de las casas de enfrente
const POSTE_X = BORDE_VEREDA_X - 0.2;
const POSTE_ALTO = 5.6;
const LUZ_CALIDA = '#ffc985';

/* ---------------------------------------------------------------------
   Cámara guiada por el scroll
   --------------------------------------------------------------------- */
function Camara({
  recorrido,
  vivo,
  reducir,
  onEstado,
  onPaso,
  onAvance,
}: {
  recorrido: Recorrido;
  vivo: MutableRefObject<Vivo>;
  reducir: boolean;
  onEstado: (e: EstadoEscena) => void;
  onPaso: () => void;
  onAvance: (p: number) => void;
}) {
  const { camera } = useThree();
  const ultimo = useRef<EstadoEscena>({ enfrente: null, cerca: null, fin: false });
  const zPrevio = useRef(INICIO_Z);
  const fase = useRef(0);
  const mirar = useRef({ x: 0, y: 0 });

  useLayoutEffect(() => {
    camera.rotation.order = 'YXZ';
  }, [camera]);

  useFrame((_, dt) => {
    const v = vivo.current;
    const k = 1 - Math.exp(-Math.min(dt, 0.1) * 4.5);
    v.actual += (v.objetivo - v.actual) * k;
    const m: Muestra = muestrear(recorrido, v.actual);
    v.avanceEstadio = m.avanceEstadio;

    // Mirada libre (mouse/giroscopio), menor cuando estamos de frente
    const libertad = m.enfrente !== null ? 0.35 : 1;
    mirar.current.x += (v.mirarX - mirar.current.x) * k;
    mirar.current.y += (v.mirarY - mirar.current.y) * k;

    // Balanceo al caminar + pasos
    const dz = Math.abs(m.z - zPrevio.current);
    zPrevio.current = m.z;
    let bob = 0;
    if (m.caminando && dz > 0.0005) {
      const antes = Math.floor(fase.current / 0.75);
      fase.current += dz;
      if (Math.floor(fase.current / 0.75) !== antes) onPaso();
      if (!reducir) bob = Math.sin((fase.current / 0.75) * Math.PI) * 0.035;
    }

    camera.position.set(m.x, m.y + Math.abs(bob), m.z);
    camera.rotation.y = m.yaw - mirar.current.x * 0.35 * libertad;
    camera.rotation.x = m.pitch - mirar.current.y * 0.18 * libertad;
    camera.rotation.z = reducir ? 0 : bob * 0.15;

    onAvance(v.actual);

    const e: EstadoEscena = { enfrente: m.enfrente, cerca: m.cerca, fin: m.avanceEstadio > 0.9 };
    const u = ultimo.current;
    if (e.enfrente !== u.enfrente || e.cerca !== u.cerca || e.fin !== u.fin) {
      ultimo.current = e;
      onEstado(e);
    }
  });

  return null;
}

/* ---------------------------------------------------------------------
   Pared y murales
   --------------------------------------------------------------------- */
function Murales({
  enfrente,
  idoloActivo,
  onIdolo,
}: {
  enfrente: number | null;
  idoloActivo: IdoloZona | null;
  onIdolo: (i: IdoloZona) => void;
}) {
  const mapas = useTexture(MURALES.map((m) => m.imagen));
  const { gl } = useThree();
  useLayoutEffect(() => {
    mapas.forEach((t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = gl.capabilities.getMaxAnisotropy();
      t.needsUpdate = true;
    });
  }, [mapas, gl]);

  const largoPared = INICIO_Z + 10 - FIN_PARED_Z;
  const muro = useMemo(() => texturaMuro(largoPared / 5), [largoPared]);
  const zPared = (INICIO_Z + 10 + FIN_PARED_Z) / 2;

  return (
    <group>
      {/* Muro */}
      <mesh position={[PARED_X - 0.15, 2.6, zPared]} receiveShadow>
        <boxGeometry args={[0.3, 5.2, largoPared]} />
        <meshStandardMaterial map={muro} roughness={0.95} />
      </mesh>
      {/* Remate superior */}
      <mesh position={[PARED_X - 0.1, 5.25, zPared]}>
        <boxGeometry args={[0.5, 0.18, largoPared]} />
        <meshStandardMaterial color="#5d5b57" roughness={0.9} />
      </mesh>
      {/* Zócalo azul (pintado como en el barrio) */}
      <mesh position={[PARED_X + 0.005, 0.45, zPared]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[largoPared, 0.6]} />
        <meshStandardMaterial color="#1a2b6b" roughness={0.85} />
      </mesh>

      {MURALES.map((mural, i) => {
        const z = centroMuralZ(i);
        return (
          <group key={mural.id}>
            {/* Marco */}
            <mesh position={[PARED_X + 0.02, BASE_MURAL + ALTO_MURAL / 2, z]} rotation={[0, Math.PI / 2, 0]}>
              <planeGeometry args={[ANCHO_MURAL + 0.25, ALTO_MURAL + 0.25]} />
              <meshStandardMaterial color="#14161c" roughness={0.8} />
            </mesh>
            {/* Mural (emisivo suave para que se lea de noche) */}
            <mesh position={[PARED_X + 0.04, BASE_MURAL + ALTO_MURAL / 2, z]} rotation={[0, Math.PI / 2, 0]}>
              <planeGeometry args={[ANCHO_MURAL, ALTO_MURAL]} />
              <meshStandardMaterial
                map={mapas[i]}
                emissiveMap={mapas[i]}
                emissive="#ffffff"
                emissiveIntensity={enfrente === i ? 0.55 : 0.22}
                roughness={0.85}
              />
            </mesh>
            {/* Foco sobre el mural que estamos mirando (uno solo, por rendimiento) */}
            {enfrente === i && (
              <pointLight
                position={[PARED_X + 1.2, BASE_MURAL + ALTO_MURAL + 0.6, z]}
                color={LUZ_CALIDA}
                intensity={9}
                distance={7}
                decay={1.6}
              />
            )}
          </group>
        );
      })}

      {/* Zonas de los ídolos del mural que estamos mirando */}
      {enfrente !== null &&
        MURALES[enfrente].idolos.map((idolo) => {
          const centro = puntoEnMural(enfrente, idolo.x, idolo.y);
          const cabeza = puntoEnMural(enfrente, idolo.x, idolo.y - idolo.alto / 2 + idolo.alto * 0.18);
          const activo = idoloActivo?.id === idolo.id;
          return (
            <group key={idolo.id}>
              {activo && (
                <mesh position={[centro.x + 0.02, centro.y, centro.z]} rotation={[0, Math.PI / 2, 0]}>
                  <planeGeometry args={[(idolo.ancho / 100) * ANCHO_MURAL, (idolo.alto / 100) * ALTO_MURAL]} />
                  <meshBasicMaterial color="#ffd36b" transparent opacity={0.16} blending={THREE.AdditiveBlending} depthWrite={false} />
                </mesh>
              )}
              <Html position={[cabeza.x + 0.05, cabeza.y, cabeza.z]} center zIndexRange={[30, 0]}>
                <button
                  type="button"
                  onClick={() => onIdolo(idolo)}
                  aria-label={`Ver ficha de ${idolo.nombre}`}
                  aria-pressed={activo}
                  className="group relative grid h-11 w-11 place-items-center"
                >
                  {!activo && (
                    <span className="absolute inset-1 rounded-full bg-amber-300/60 animate-ping motion-reduce:animate-none" />
                  )}
                  <span
                    className={`relative grid h-8 w-8 place-items-center rounded-full border text-sm font-bold backdrop-blur-sm transition-all ${
                      activo ? 'border-amber-300 bg-amber-300 text-black' : 'border-white/80 bg-black/45 text-white group-hover:scale-110'
                    }`}
                  >
                    {activo ? '★' : '+'}
                  </span>
                  <span className="pointer-events-none absolute left-1/2 top-full mt-1 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/60 px-2 py-0.5 text-[11px] font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                    {idolo.nombre}
                  </span>
                </button>
              </Html>
            </group>
          );
        })}
    </group>
  );
}

/* ---------------------------------------------------------------------
   Suelo: vereda, pista y vereda de enfrente
   --------------------------------------------------------------------- */
function Suelo() {
  const vereda = useMemo(() => texturaVereda(LARGO_CALLE / 2), []);
  const vereda2 = useMemo(() => texturaVereda(LARGO_CALLE / 2), []);
  const pista = useMemo(() => texturaPista(LARGO_CALLE / 8), []);
  const anchoPista = PISTA_FIN_X - BORDE_VEREDA_X;

  return (
    <group>
      <mesh position={[(PARED_X + BORDE_VEREDA_X) / 2, 0.08, CENTRO_CALLE_Z]} receiveShadow>
        <boxGeometry args={[BORDE_VEREDA_X - PARED_X, 0.16, LARGO_CALLE]} />
        <meshStandardMaterial map={vereda} roughness={0.9} />
      </mesh>
      {/* Sardinel */}
      <mesh position={[BORDE_VEREDA_X, 0.09, CENTRO_CALLE_Z]}>
        <boxGeometry args={[0.12, 0.18, LARGO_CALLE]} />
        <meshStandardMaterial color="#b9b6ad" roughness={0.8} />
      </mesh>
      {/* Pista mojada: algo de brillo para reflejar las farolas */}
      <mesh position={[BORDE_VEREDA_X + anchoPista / 2, 0, CENTRO_CALLE_Z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[anchoPista, LARGO_CALLE]} />
        <meshStandardMaterial map={pista} roughness={0.38} metalness={0.25} />
      </mesh>
      <mesh position={[PISTA_FIN_X + 1.1, 0.08, CENTRO_CALLE_Z]}>
        <boxGeometry args={[2.2, 0.16, LARGO_CALLE]} />
        <meshStandardMaterial map={vereda2} roughness={0.9} />
      </mesh>
      {/* Terreno lejano */}
      <mesh position={[0, -0.02, CENTRO_CALLE_Z]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[200, LARGO_CALLE + 120]} />
        <meshStandardMaterial color="#0b0d12" roughness={1} />
      </mesh>
    </group>
  );
}

/* ---------------------------------------------------------------------
   Casas de enfrente (instanciadas) con ventanas encendidas
   --------------------------------------------------------------------- */
const COLORES_CASA = ['#b98d5a', '#8fa6b8', '#c7a7a0', '#d9d3c4', '#7f8f7c', '#a37664', '#cfc3a5', '#5f7da6'];

function azar(semilla: number) {
  let s = semilla;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

function Casas({ lado, desde, hasta, semilla }: { lado: 'der' | 'izq'; desde: number; hasta: number; semilla: number }) {
  const signo = lado === 'der' ? 1 : -1;
  const fachadaX = lado === 'der' ? CASAS_X : PARED_X;
  const { casas, encendidas, apagadas, banderas } = useMemo(() => {
    const r = azar(semilla);
    const casas: { z: number; w: number; h: number; color: string }[] = [];
    const encendidas: THREE.Matrix4[] = [];
    const apagadas: THREE.Matrix4[] = [];
    const banderas: [number, number, number][] = [];
    let z = desde;
    while (z > hasta) {
      const w = 4 + r() * 5;
      const pisos = 1 + Math.floor(r() * 3);
      const h = pisos * 3 + 0.6;
      const color = COLORES_CASA[Math.floor(r() * COLORES_CASA.length)];
      const centro = z - w / 2;
      casas.push({ z: centro, w, h, color });
      const columnas = Math.max(1, Math.floor(w / 1.8));
      for (let p = 0; p < pisos; p++) {
        for (let c = 0; c < columnas; c++) {
          const wz = z - (c + 0.5) * (w / columnas);
          const wy = p * 3 + 1.7;
          const m = new THREE.Matrix4().compose(
            new THREE.Vector3(fachadaX - 0.02 * signo, wy, wz),
            new THREE.Quaternion().setFromEuler(new THREE.Euler(0, (-Math.PI / 2) * signo, 0)),
            new THREE.Vector3(1, 1, 1)
          );
          (r() < 0.42 ? encendidas : apagadas).push(m);
        }
      }
      if (r() < 0.3) banderas.push([fachadaX - 0.06 * signo, (pisos - 1) * 3 + 1.9, z - w / 2]);
      z -= w + 0.15;
    }
    return { casas, encendidas, apagadas, banderas };
  }, [desde, hasta, semilla, signo, fachadaX]);

  const refCasas = useRef<THREE.InstancedMesh>(null);
  const refOn = useRef<THREE.InstancedMesh>(null);
  const refOff = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const c = new THREE.Color();
    casas.forEach((k, i) => {
      refCasas.current!.setMatrixAt(
        i,
        new THREE.Matrix4().compose(
          new THREE.Vector3(fachadaX + 3 * signo, k.h / 2, k.z),
          new THREE.Quaternion(),
          new THREE.Vector3(6, k.h, k.w)
        )
      );
      refCasas.current!.setColorAt(i, c.set(k.color));
    });
    refCasas.current!.instanceMatrix.needsUpdate = true;
    if (refCasas.current!.instanceColor) refCasas.current!.instanceColor.needsUpdate = true;
    encendidas.forEach((m, i) => refOn.current!.setMatrixAt(i, m));
    apagadas.forEach((m, i) => refOff.current!.setMatrixAt(i, m));
    refOn.current!.instanceMatrix.needsUpdate = true;
    refOff.current!.instanceMatrix.needsUpdate = true;
  }, [casas, encendidas, apagadas, fachadaX, signo]);

  // Bandera blanquiazul de ventana
  const texBandera = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 96;
    c.height = 64;
    const ctx = c.getContext('2d')!;
    for (let x = 0; x < 96; x += 16) {
      ctx.fillStyle = (x / 16) % 2 ? '#ffffff' : '#0B132B';
      ctx.fillRect(x, 0, 16, 64);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);

  return (
    <group>
      <instancedMesh ref={refCasas} args={[undefined, undefined, casas.length]}>
        <boxGeometry />
        <meshStandardMaterial roughness={0.92} />
      </instancedMesh>
      <instancedMesh ref={refOn} args={[undefined, undefined, encendidas.length]}>
        <planeGeometry args={[0.9, 1.25]} />
        <meshBasicMaterial color={new THREE.Color('#ffcf7a').multiplyScalar(1.6)} toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={refOff} args={[undefined, undefined, apagadas.length]}>
        <planeGeometry args={[0.9, 1.25]} />
        <meshStandardMaterial color="#141a2b" roughness={0.2} metalness={0.4} />
      </instancedMesh>
      {banderas.map((p, i) => (
        <mesh key={i} position={p} rotation={[0, (-Math.PI / 2) * signo, 0]}>
          <planeGeometry args={[1.6, 1.05]} />
          <meshStandardMaterial map={texBandera} side={THREE.DoubleSide} roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}

/* ---------------------------------------------------------------------
   Postes, cables y banderines
   --------------------------------------------------------------------- */
function catenaria(a: THREE.Vector3, b: THREE.Vector3, caida: number, n = 24) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const p = a.clone().lerp(b, t);
    p.y -= Math.sin(Math.PI * t) * caida;
    return p;
  });
}

// Haz: más intenso cerca de la lámpara, se desvanece hacia el suelo y en los
// bordes del cono (según el ángulo con la vista), como luz en la neblina.
const materialHaz = new THREE.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  side: THREE.DoubleSide,
  uniforms: { color: { value: new THREE.Color(LUZ_CALIDA) } },
  vertexShader: `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vVista;
    void main() {
      vUv = uv;
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      vNormal = normalize(normalMatrix * normal);
      vVista = normalize(-mv.xyz);
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: `
    uniform vec3 color;
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vVista;
    void main() {
      float altura = pow(vUv.y, 1.6);
      float borde = pow(abs(dot(vNormal, vVista)), 2.0);
      gl_FragColor = vec4(color, altura * borde * 0.16);
    }`,
});

function Postes() {
  return (
    <group>
      {POSTES_Z.map((z, i) => (
        <group key={i} position={[POSTE_X, 0, z]}>
          <mesh position={[0, POSTE_ALTO / 2, 0]}>
            <cylinderGeometry args={[0.07, 0.11, POSTE_ALTO, 10]} />
            <meshStandardMaterial color="#3d4150" roughness={0.6} metalness={0.5} />
          </mesh>
          <mesh position={[0.6, POSTE_ALTO - 0.15, 0]} rotation={[0, 0, -0.12]}>
            <boxGeometry args={[1.3, 0.07, 0.07]} />
            <meshStandardMaterial color="#3d4150" roughness={0.6} metalness={0.5} />
          </mesh>
          <mesh position={[1.2, POSTE_ALTO - 0.32, 0]}>
            <boxGeometry args={[0.55, 0.12, 0.3]} />
            <meshStandardMaterial color="#20242f" />
          </mesh>
          <mesh position={[1.2, POSTE_ALTO - 0.4, 0]}>
            <boxGeometry args={[0.45, 0.04, 0.22]} />
            <meshBasicMaterial color={new THREE.Color(LUZ_CALIDA).multiplyScalar(4)} toneMapped={false} />
          </mesh>
          <pointLight position={[1.2, POSTE_ALTO - 0.6, 0]} color={LUZ_CALIDA} intensity={26} distance={15} decay={1.7} />
          {/* Haz de luz (falso volumétrico con degradado) */}
          <mesh position={[1.2, (POSTE_ALTO - 0.4) / 2, 0]} material={materialHaz}>
            <coneGeometry args={[2.1, POSTE_ALTO - 0.4, 32, 1, true]} />
          </mesh>
          <Sparkles count={14} scale={[2, 2.2, 2]} position={[1.2, POSTE_ALTO - 1.4, 0]} size={2.2} speed={0.35} color="#ffe3b0" opacity={0.7} />
        </group>
      ))}
    </group>
  );
}

function Cables() {
  const lineas = useMemo(() => {
    const l: THREE.Vector3[][] = [];
    for (let i = 0; i < POSTES_Z.length - 1; i++) {
      const a = new THREE.Vector3(POSTE_X, POSTE_ALTO - 0.1, POSTES_Z[i]);
      const b = new THREE.Vector3(POSTE_X, POSTE_ALTO - 0.1, POSTES_Z[i + 1]);
      l.push(catenaria(a, b, 0.55));
      l.push(catenaria(a.clone().setY(POSTE_ALTO - 0.45), b.clone().setY(POSTE_ALTO - 0.45), 0.7));
    }
    return l;
  }, []);
  return (
    <group>
      {lineas.map((pts, i) => (
        <Line key={i} points={pts} color="#0a0a0d" lineWidth={1.2} />
      ))}
    </group>
  );
}

/** Banderines blanquiazules cruzando la calle, mecidos por el viento. */
function Banderines({ reducir }: { reducir: boolean }) {
  const { cuerdas, piezas } = useMemo(() => {
    const cuerdas: THREE.Vector3[][] = [];
    const piezas: { p: THREE.Vector3; azul: boolean; fase: number }[] = [];
    POSTES_Z.slice(0, -1).forEach((z, i) => {
      const a = new THREE.Vector3(POSTE_X, POSTE_ALTO - 0.2, z);
      const b = new THREE.Vector3(CASAS_X, 5.8, z - 3 + (i % 2) * 2);
      const pts = catenaria(a, b, 1.3, 40);
      cuerdas.push(pts);
      const curva = new THREE.CatmullRomCurve3(pts);
      const largo = curva.getLength();
      const n = Math.floor(largo / 0.42);
      for (let k = 1; k < n; k++) {
        piezas.push({ p: curva.getPointAt(k / n), azul: k % 2 === 0, fase: k * 0.6 + i });
      }
    });
    return { cuerdas, piezas };
  }, []);

  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-0.17, 0, 0, 0.17, 0, 0, 0, -0.42, 0], 3));
    g.computeVertexNormals();
    return g;
  }, []);
  const azules = piezas.filter((p) => p.azul);
  const blancas = piezas.filter((p) => !p.azul);
  const refA = useRef<THREE.InstancedMesh>(null);
  const refB = useRef<THREE.InstancedMesh>(null);
  const tmp = useMemo(() => new THREE.Object3D(), []);

  const ubicar = (ref: THREE.InstancedMesh | null, lista: typeof piezas, t: number) => {
    if (!ref) return;
    lista.forEach((pz, i) => {
      tmp.position.copy(pz.p);
      tmp.rotation.set(reducir ? 0 : Math.sin(t * 2.2 + pz.fase) * 0.35, Math.PI / 2, 0);
      tmp.updateMatrix();
      ref.setMatrixAt(i, tmp.matrix);
    });
    ref.instanceMatrix.needsUpdate = true;
  };

  useLayoutEffect(() => {
    ubicar(refA.current, azules, 0);
    ubicar(refB.current, blancas, 0);
  });
  useFrame(({ clock }) => {
    if (reducir) return;
    ubicar(refA.current, azules, clock.elapsedTime);
    ubicar(refB.current, blancas, clock.elapsedTime);
  });

  return (
    <group>
      {cuerdas.map((pts, i) => (
        <Line key={i} points={pts} color="#15151a" lineWidth={1} />
      ))}
      <instancedMesh ref={refA} args={[geo, undefined, azules.length]}>
        <meshStandardMaterial color="#1E3FCC" side={THREE.DoubleSide} roughness={0.7} />
      </instancedMesh>
      <instancedMesh ref={refB} args={[geo, undefined, blancas.length]}>
        <meshStandardMaterial color="#f4f4f4" side={THREE.DoubleSide} roughness={0.7} />
      </instancedMesh>
    </group>
  );
}

/* ---------------------------------------------------------------------
   Estadio Alejandro Villanueva al final de la calle
   --------------------------------------------------------------------- */
function texturaHalo() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.25, 'rgba(220,235,255,0.6)');
  g.addColorStop(1, 'rgba(200,220,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

function Estadio({ vivo, fuente }: { vivo: MutableRefObject<Vivo>; fuente: string }) {
  const letrero = useMemo(() => texturaLetrero(fuente), [fuente]);
  const halo = useMemo(() => texturaHalo(), []);
  // Torres en las esquinas, por fuera de la tribuna (x relativo al grupo)
  const torres = useMemo(
    () => [
      [-15, ESTADIO_Z + 1],
      [19, ESTADIO_Z + 1],
      [-15, ESTADIO_Z - 38],
      [19, ESTADIO_Z - 38],
    ],
    []
  );
  const paneles = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const halos = useRef<(THREE.SpriteMaterial | null)[]>([]);
  const luces = useRef<(THREE.PointLight | null)[]>([]);
  const cielo = useRef<THREE.MeshBasicMaterial>(null);
  const frente = useRef<THREE.PointLight>(null);

  useFrame(() => {
    const a = vivo.current.avanceEstadio;
    torres.forEach((_, i) => {
      // Las torres se encienden una a una
      const umbral = 0.72 + i * 0.06;
      const on = Math.max(0, Math.min(1, (a - umbral) / 0.05));
      if (paneles.current[i]) paneles.current[i]!.color.setScalar(0.15 + on * 6);
      if (halos.current[i]) halos.current[i]!.opacity = on;
      if (luces.current[i]) luces.current[i]!.intensity = on * 320;
    });
    if (cielo.current) cielo.current.opacity = Math.max(0, (a - 0.7) / 0.3) * 0.6;
    if (frente.current) frente.current.intensity = 25 + Math.max(0, (a - 0.7) / 0.3) * 90;
  });

  return (
    <group position={[4, 0, 0]}>
      {/* Tribuna exterior */}
      <mesh position={[0, 7, ESTADIO_Z - 20]}>
        <boxGeometry args={[42, 14, 34]} />
        <meshStandardMaterial color="#232736" roughness={0.9} />
      </mesh>
      {/* Franja azul y letrero */}
      <mesh position={[0, 11.5, ESTADIO_Z - 2.99]}>
        <planeGeometry args={[42, 2.2]} />
        <meshStandardMaterial color="#14286e" roughness={0.7} />
      </mesh>
      <mesh position={[0, 9.2, ESTADIO_Z - 2.98]}>
        <planeGeometry args={[30, 3.75]} />
        <meshStandardMaterial map={letrero} emissiveMap={letrero} emissive="#ffffff" emissiveIntensity={0.55} />
      </mesh>
      {/* Puertas: marco + rejas con luz cálida detrás */}
      {[-12, -4, 4, 12].map((x) => (
        <group key={x} position={[x, 0, ESTADIO_Z - 2.98]}>
          <mesh position={[0, 1.75, -0.01]}>
            <planeGeometry args={[3.4, 3.6]} />
            <meshStandardMaterial color="#14161d" />
          </mesh>
          <mesh position={[0, 1.6, 0]}>
            <planeGeometry args={[3, 3.2]} />
            <meshBasicMaterial color="#b98a4a" />
          </mesh>
          {Array.from({ length: 9 }, (_, k) => (
            <mesh key={k} position={[-1.35 + k * 0.34, 1.6, 0.01]}>
              <planeGeometry args={[0.06, 3.2]} />
              <meshBasicMaterial color="#111" />
            </mesh>
          ))}
        </group>
      ))}
      {/* Luz frontal sobre la fachada */}
      <pointLight ref={frente} position={[0, 14, ESTADIO_Z + 4]} color="#dfe8ff" intensity={40} distance={40} decay={1.4} />
      {/* Resplandor sobre el estadio */}
      <mesh position={[0, 24, ESTADIO_Z - 22]}>
        <planeGeometry args={[90, 40]} />
        <meshBasicMaterial ref={cielo} map={halo} transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} color="#cfe0ff" />
      </mesh>
      {/* Torres de iluminación */}
      {torres.map(([x, z], i) => (
        <group key={i} position={[x - 4, 0, z]}>
          <mesh position={[0, 9, 0]}>
            <boxGeometry args={[0.7, 18, 0.7]} />
            <meshStandardMaterial color="#2c3140" metalness={0.6} roughness={0.5} />
          </mesh>
          <mesh position={[0, 18.5, 0.4]} rotation={[0.25, x < 0 ? 0.5 : -0.5, 0]}>
            <boxGeometry args={[5, 3.2, 0.3]} />
            <meshBasicMaterial ref={(m) => void (paneles.current[i] = m)} color="#222" toneMapped={false} />
          </mesh>
          <sprite position={[0, 18.5, 2]} scale={[30, 30, 1]}>
            <spriteMaterial ref={(m) => void (halos.current[i] = m)} map={halo} transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} />
          </sprite>
          {/* Solo las torres delanteras proyectan luz real; las de atrás solo brillan */}
          {i < 2 && (
            <pointLight ref={(l) => void (luces.current[i] = l)} position={[0, 17, 4]} color="#e6f0ff" intensity={0} distance={90} decay={1.5} />
          )}
        </group>
      ))}
    </group>
  );
}

/* ---------------------------------------------------------------------
   Escena completa
   --------------------------------------------------------------------- */
export default function Escena({
  recorrido,
  vivo,
  reducir,
  esMovil,
  fuente,
  idoloActivo,
  enfrente,
  onEstado,
  onPaso,
  onAvance,
  onIdolo,
}: {
  recorrido: Recorrido;
  vivo: MutableRefObject<Vivo>;
  reducir: boolean;
  esMovil: boolean;
  fuente: string;
  idoloActivo: IdoloZona | null;
  enfrente: number | null;
  onEstado: (e: EstadoEscena) => void;
  onPaso: () => void;
  onAvance: (p: number) => void;
  onIdolo: (i: IdoloZona) => void;
}) {
  return (
    <Canvas
      dpr={esMovil ? [1, 1.5] : [1, 1.75]}
      camera={{ fov: FOV, near: 0.1, far: 220, position: [-0.35, 1.68, INICIO_Z] }}
      gl={{ antialias: !esMovil, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
      }}
    >
      <color attach="background" args={['#060913']} />
      <fog attach="fog" args={['#0a0f1f', 7, 62]} />
      <ambientLight intensity={0.18} color="#8fa3d6" />
      <hemisphereLight args={['#2a3c78', '#0b0b0b', 0.45]} />
      {/* Luz de luna: baña la pared de murales */}
      <directionalLight position={[20, 25, 10]} intensity={0.35} color="#9db4ff" />

      <Stars radius={120} depth={40} count={esMovil ? 700 : 1800} factor={4} fade speed={reducir ? 0 : 0.4} />

      <Camara recorrido={recorrido} vivo={vivo} reducir={reducir} onEstado={onEstado} onPaso={onPaso} onAvance={onAvance} />

      <Suspense fallback={null}>
        <Murales enfrente={enfrente} idoloActivo={idoloActivo} onIdolo={onIdolo} />
      </Suspense>
      <Suelo />
      {/* Las casas terminan antes del estadio: explanada con las torres a la vista */}
      <Casas lado="der" desde={INICIO_Z + 12} hasta={ESTADIO_Z + 30} semilla={99} />
      <Casas lado="izq" desde={FIN_PARED_Z - 1} hasta={ESTADIO_Z + 30} semilla={321} />
      <Postes />
      <Cables />
      <Banderines reducir={reducir} />
      <Estadio vivo={vivo} fuente={fuente} />

      <EffectComposer multisampling={esMovil ? 0 : 4}>
        <Bloom mipmapBlur intensity={0.9} luminanceThreshold={0.85} luminanceSmoothing={0.2} resolutionScale={esMovil ? 0.5 : 1} />
        <Vignette eskil={false} offset={0.2} darkness={0.75} />
      </EffectComposer>
    </Canvas>
  );
}
