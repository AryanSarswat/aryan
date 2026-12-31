import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/** What the world needs to know each frame: how far along the flight is, and how fast it is moving. */
export interface Flight {
  speed: number;
}

interface Look {
  paper: string;
  accent: string;
  violet: string;
  /** Glows add light at night; by day they tint the paper instead. */
  night: boolean;
}

const FLOOR = -1.4;
const FADE = /* glsl */ `
  varying float vDepth;
  float fade(float near, float far) { return 1.0 - smoothstep(near, far, vDepth); }
`;

/** One shader material whose colours follow the theme and whose clock runs with the scene. */
function useShader(vertexShader: string, fragmentShader: string, look: Look, extra?: THREE.ShaderMaterialParameters) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: FADE + vertexShader,
        fragmentShader: FADE + fragmentShader,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uSpeed: { value: 0 },
          uPaper: { value: new THREE.Color() },
          uAccent: { value: new THREE.Color() },
          uViolet: { value: new THREE.Color() },
          uNight: { value: 1 },
        },
        ...extra,
      }),
    // the shaders and options are constants of the calling component
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  useEffect(() => {
    const u = material.uniforms;
    u.uPaper.value.set(look.paper);
    u.uAccent.value.set(look.accent);
    u.uViolet.value.set(look.violet);
    u.uNight.value = look.night ? 1 : 0;
    material.blending = look.night ? THREE.AdditiveBlending : THREE.NormalBlending;
  }, [material, look]);
  useEffect(() => () => material.dispose(), [material]);
  useFrame((_, dt) => {
    material.uniforms.uTime.value += Math.min(dt, 0.1); // a paused tab does not jump ahead
  });
  return material;
}

/** Slow light over a horizon, always behind everything and always centred on the camera. */
function Sky({ look }: { look: Look }) {
  const ref = useRef<THREE.Mesh>(null!);
  const material = useShader(
    /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = position;
        vDepth = 0.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    /* glsl */ `
      uniform float uTime, uNight;
      uniform vec3 uAccent, uViolet;
      varying vec3 vDir;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
      }
      float fbm(vec2 p) { return noise(p) * 0.55 + noise(p * 2.1 + 3.7) * 0.29 + noise(p * 4.3 + 8.1) * 0.16; }
      void main() {
        vec3 d = normalize(vDir);
        float t = uTime * 0.05;
        // two curtains of light, each hanging from a slowly winding line, with fine vertical rays
        float a = 0.0, hue = 0.0;
        for (int k = 0; k < 2; k++) {
          float n = float(k);
          float x = d.x * (2.2 + n) + n * 5.0;
          float base = 0.05 + n * 0.05 + 0.1 * fbm(vec2(x + t, t * 0.6 + n * 9.0));
          float up = d.y - base;
          float rays = 0.45 + 0.55 * noise(vec2(x * 14.0 + fbm(vec2(x * 2.0, t)) * 6.0, t * 2.0 + n));
          float body = smoothstep(-0.015, 0.025, up) * exp(-max(up, 0.0) * (9.0 - n * 3.0)) * rays;
          body *= smoothstep(0.3, 0.65, fbm(vec2(x * 1.3 - t, n * 4.0 + 2.0)));
          a += body;
          hue += body * clamp(up * 6.0 + n * 0.35, 0.0, 1.0);
        }
        hue /= max(a, 0.001);
        float horizon = exp(-abs(d.y + 0.015) * 16.0);
        vec3 c = mix(uAccent, uViolet, hue * a / (a + horizon + 0.001));
        a = a * 0.85 + horizon * 0.34;
        a += (hash(gl_FragCoord.xy) - 0.5) / 128.0; // dither, so the dark gradients do not band
        gl_FragColor = vec4(c, max(a, 0.0) * mix(0.55, 0.62, uNight));
        #include <colorspace_fragment>
      }`,
    look,
    { side: THREE.BackSide, depthTest: false }
  );
  useFrame(({ camera }) => ref.current.position.copy(camera.position));
  return (
    <mesh ref={ref} material={material} renderOrder={-2} frustumCulled={false}>
      <sphereGeometry args={[30, 32, 24]} />
    </mesh>
  );
}

/** A valley drawn in grid lines: flat under the plates, hills on both sides, a slow swell running through. */
function Ground({ look, length }: { look: Look; length: number }) {
  const material = useShader(
    /* glsl */ `
      uniform float uTime;
      varying vec2 vGrid;
      varying float vHill;
      void main() {
        vec3 p = position;
        float side = smoothstep(2.6, 9.0, abs(p.x));
        float h = sin(p.x * 0.9 + p.z * 0.35) + sin(p.z * 0.62 - p.x * 0.4) + sin(p.z * 0.23 + 1.7);
        vHill = side * (h * 0.55 + 1.5);
        p.y += vHill + side * sin(p.z * 0.5 + uTime * 0.5) * 0.12;
        vGrid = position.xz;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vDepth = -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    /* glsl */ `
      uniform float uTime, uNight;
      uniform vec3 uAccent, uViolet;
      varying vec2 vGrid;
      varying float vHill;
      void main() {
        vec2 g = abs(fract(vGrid / 0.8 - 0.5) - 0.5) / fwidth(vGrid / 0.8);
        float line = 1.0 - min(min(g.x, g.y), 1.0);
        float pulse = pow(0.5 + 0.5 * sin(vGrid.y * 0.45 + uTime * 1.3), 12.0); // a scan passing down the valley
        vec3 c = mix(uAccent, uViolet, clamp(vHill * 0.35, 0.0, 1.0));
        float a = line * (0.2 + pulse * 0.4 + vHill * 0.05) * fade(6.0, 24.0);
        gl_FragColor = vec4(c, a * mix(0.8, 1.0, uNight));
        #include <colorspace_fragment>
      }`,
    look
  );
  const geometry = useMemo(() => new THREE.PlaneGeometry(36, length, 72, Math.round(length * 1.5)).rotateX(-Math.PI / 2), [length]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} material={material} position={[0, FLOOR, -(length - 40) / 2]} />;
}

const DUST = 1400;

/** Specks that drift at rest and stretch into streaks while the flight travels between plates. */
function Dust({ look, length, flight }: { look: Look; length: number; flight: MutableRefObject<Flight> }) {
  const [points, streaks] = useMemo(() => {
    // a fixed sequence, so every visit gets the same sky
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const at = new Float32Array(DUST * 3);
    const line = new Float32Array(DUST * 6);
    const tail = new Float32Array(DUST * 2);
    for (let i = 0; i < DUST; i++) {
      const angle = rnd() * Math.PI * 2;
      const r = 2.2 + rnd() * 9; // a tunnel: clear along the path itself
      const p = [Math.cos(angle) * r, Math.abs(Math.sin(angle)) * r * 0.7 - 0.6, 8 - rnd() * length];
      at.set(p, i * 3);
      line.set([...p, ...p], i * 6);
      tail[i * 2 + 1] = 1;
    }
    const a = new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(at, 3));
    const b = new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(line, 3));
    b.setAttribute("tail", new THREE.BufferAttribute(tail, 1));
    return [a, b];
  }, [length]);
  useEffect(() => () => {
    points.dispose();
    streaks.dispose();
  }, [points, streaks]);

  const drift = "p.x += sin(uTime * 0.2 + p.z) * 0.15; p.y += sin(uTime * 0.27 + p.x * 2.0) * 0.12;";
  const dots = useShader(
    /* glsl */ `
      uniform float uTime;
      varying float vTwinkle;
      void main() {
        vec3 p = position;
        ${drift}
        vTwinkle = 0.6 + 0.4 * sin(uTime * 1.4 + position.x * 17.0);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vDepth = -mv.z;
        gl_PointSize = clamp(56.0 / vDepth, 2.5, 12.0);
        gl_Position = projectionMatrix * mv;
      }`,
    /* glsl */ `
      uniform vec3 uAccent, uViolet;
      varying float vTwinkle;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d) * vTwinkle * fade(12.0, 30.0) * smoothstep(0.5, 2.0, vDepth);
        gl_FragColor = vec4(mix(uAccent, uViolet, vTwinkle * 0.6), a);
        #include <colorspace_fragment>
      }`,
    look
  );
  const lines = useShader(
    /* glsl */ `
      uniform float uTime, uSpeed;
      attribute float tail;
      varying float vTail;
      void main() {
        vec3 p = position;
        ${drift}
        p.z -= tail * uSpeed * 0.16;
        vTail = tail;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vDepth = -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    /* glsl */ `
      uniform vec3 uAccent;
      uniform float uSpeed;
      varying float vTail;
      void main() {
        float a = (1.0 - vTail) * clamp(abs(uSpeed) * 0.12, 0.0, 0.7) * fade(10.0, 26.0);
        gl_FragColor = vec4(uAccent, a);
        #include <colorspace_fragment>
      }`,
    look
  );
  useFrame(() => {
    lines.uniforms.uSpeed.value = flight.current.speed;
  });
  return (
    <>
      <points geometry={points} material={dots} />
      <lineSegments geometry={streaks} material={lines} frustumCulled={false} />
    </>
  );
}

/** The career as one lit line along the floor from plate to plate, with signals running down it. */
function Trail({ look, stops }: { look: Look; stops: THREE.Vector3[] }) {
  const geometry = useMemo(() => {
    const first = stops[0];
    const last = stops[stops.length - 1];
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-first.x, FLOOR + 0.03, first.z + 7),
      ...stops.map((s) => new THREE.Vector3(s.x, FLOOR + 0.03, s.z + 0.5)),
      new THREE.Vector3(-last.x, FLOOR + 0.03, last.z - 14),
    ]);
    return new THREE.TubeGeometry(curve, stops.length * 40, 0.022, 6);
  }, [stops]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const material = useShader(
    /* glsl */ `
      varying float vAlong;
      void main() {
        vAlong = position.z;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vDepth = -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    /* glsl */ `
      uniform float uTime;
      uniform vec3 uAccent, uViolet;
      varying float vAlong;
      void main() {
        float signal = pow(fract(vAlong / 6.0 - uTime * 0.28), 8.0);
        gl_FragColor = vec4(mix(uAccent, uViolet, signal), (0.45 + signal * 0.55) * fade(8.0, 26.0));
        #include <colorspace_fragment>
      }`,
    look
  );
  return <mesh geometry={geometry} material={material} />;
}

interface Props {
  look: Look;
  stops: THREE.Vector3[];
  flight: MutableRefObject<Flight>;
}

/** Everything around the plates. Decoration only: the record itself is the text beside the stage. */
export default function FlightWorld({ look, stops, flight }: Props) {
  const length = -stops[stops.length - 1].z + 40;
  return (
    <>
      <Sky look={look} />
      <Ground look={look} length={length} />
      <Trail look={look} stops={stops} />
      <Dust look={look} length={length} flight={flight} />
    </>
  );
}
