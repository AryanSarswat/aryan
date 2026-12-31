import { useEffect, useLayoutEffect, useMemo, useRef, type MutableRefObject } from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useCssColor } from "../../hooks/useCssColor";
import { useBuilt } from "./useBuilt";
import FlightWorld, { type Flight } from "./FlightWorld";
import { yearLabel, type Experience } from "../../data/experiences";

const base = import.meta.env.BASE_URL;

const GAP = 6; // distance between plates along the path
const SWAY = 1.15; // how far plates stand left and right of the path
const side = (i: number) => (i % 2 ? 1 : -1);

// Plates keep the day theme's sheet, ink and accent in both themes so every logo stays legible.
const PLATE = "#e5eaef";
const INK = "#060e15";
const ACCENT = "#2f63d6";

function plateTexture(img: HTMLImageElement, aspect: number, year: string) {
  const W = 1024;
  const H = 768;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  g.fillStyle = PLATE;
  g.fillRect(0, 0, W, H);
  g.fillStyle = INK;
  g.fillRect(0, 0, W, 8);
  const w = Math.min(W * 0.64, H * 0.5 * aspect);
  const h = w / aspect;
  g.drawImage(img, (W - w) / 2, (H - h) / 2 - 24, w, h);
  g.fillStyle = ACCENT;
  g.font = '500 34px "Geist Mono", monospace';
  g.fillText(year, 48, H - 48);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Light spilling from behind a plate, brightest at its edge. */
function haloTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 192;
  const g = c.getContext("2d")!;
  g.filter = "blur(14px)";
  g.fillStyle = "#fff";
  g.fillRect(40, 30, 176, 132);
  return new THREE.CanvasTexture(c);
}

/** Fades the mirrored plate out as it sinks below the floor. */
function mirrorTexture() {
  const c = document.createElement("canvas");
  c.width = 1;
  c.height = 64;
  const g = c.getContext("2d")!;
  const fade = g.createLinearGradient(0, 64, 0, 0);
  fade.addColorStop(0, "#fff");
  fade.addColorStop(0.6, "#000");
  g.fillStyle = fade;
  g.fillRect(0, 0, 1, 64);
  return new THREE.CanvasTexture(c);
}

function Plates({ items, night, work, school }: { items: Experience[]; night: boolean; work: string; school: string }) {
  const images = useLoader(THREE.ImageLoader, items.map((it) => base + it.logo));
  const textures = useMemo(
    () => items.map((it, i) => plateTexture(images[i], images[i].width / images[i].height, yearLabel(it))),
    [items, images]
  );
  const halo = useMemo(haloTexture, []);
  const mirror = useMemo(mirrorTexture, []);
  useEffect(() => () => textures.forEach((t) => t.dispose()), [textures]);
  useEffect(() => () => {
    halo.dispose();
    mirror.dispose();
  }, [halo, mirror]);

  const group = useRef<THREE.Group>(null!);
  const built = useBuilt(items.length);
  useFrame(({ clock, camera }, dt) => {
    const placed = built();
    group.current.children.forEach((m, i) => {
      m.position.y = Math.sin(clock.elapsedTime * 0.6 + i) * 0.04;
      m.scale.setScalar(m.scale.x + ((i < placed ? 1 : 0.001) - m.scale.x) * Math.min(1, dt * 6));
      // A plate the camera is about to pass dissolves, so it never sweeps across the text.
      const clear = THREE.MathUtils.smoothstep(camera.position.z - m.position.z, 2.2, 4.4);
      m.visible = clear > 0.01;
      m.children.forEach((c) => {
        const mat = (c as THREE.Mesh).material as THREE.MeshBasicMaterial;
        mat.opacity = clear * (c.userData.opacity as number);
      });
    });
  });

  return (
    <group ref={group}>
      {textures.map((map, i) => {
        const glow = items[i].category === "Education" ? school : work;
        return (
          <group key={i} position={[side(i) * SWAY, 0, -i * GAP]} rotation={[0, -side(i) * 0.18, 0]} scale={0.001}>
            <mesh position={[0, 0, -0.08]} userData={{ opacity: night ? 0.6 : 0.35 }}>
              <planeGeometry args={[3.6, 2.7]} />
              <meshBasicMaterial map={halo} color={glow} transparent depthWrite={false} blending={night ? THREE.AdditiveBlending : THREE.NormalBlending} />
            </mesh>
            <mesh position={[0, 0, -0.035]} userData={{ opacity: 1 }}>
              <boxGeometry args={[2.42, 1.82, 0.06]} />
              <meshBasicMaterial color={glow} transparent />
            </mesh>
            <mesh userData={{ opacity: 1 }}>
              <planeGeometry args={[2.4, 1.8]} />
              <meshBasicMaterial map={map} transparent />
            </mesh>
            <mesh position={[0, -2.8, 0]} scale={[1, -1, 1]} userData={{ opacity: night ? 0.2 : 0.3 }}>
              <planeGeometry args={[2.4, 1.8]} />
              <meshBasicMaterial map={map} alphaMap={mirror} transparent depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

/** Moves the camera to the plate for scroll position t, dwelling at each plate and travelling between. */
function Rig({ tRef, n, flight }: { tRef: MutableRefObject<number>; n: number; flight: MutableRefObject<Flight> }) {
  const goal = useMemo(() => new THREE.Vector3(), []);
  const aim = useMemo(() => new THREE.Vector3(), []);
  const look = useMemo(() => new THREE.Vector3(0, 0, -1), []);
  const pointer = useRef({ x: 0, y: 0 });
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const { width, height } = useThree((s) => s.size);

  // The scene fills the window but its subject belongs in the column beside the text.
  useLayoutEffect(() => {
    camera.setViewOffset(width, height, -Math.min(width, 1440) * 0.225, 0, width, height);
    return () => camera.clearViewOffset();
  }, [camera, width, height]);

  // On the window, not the canvas, which lies under the text and takes no pointer events.
  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (e.pointerType === "mouse") pointer.current = { x: e.clientX / innerWidth - 0.5, y: e.clientY / innerHeight - 0.5 };
    };
    addEventListener("pointermove", move, { passive: true });
    return () => removeEventListener("pointermove", move);
  }, []);

  useFrame((_, dt) => {
    const t = Math.min(tRef.current, n - 1);
    const i = Math.floor(t);
    const j = Math.min(i + 1, n - 1);
    const e = THREE.MathUtils.smoothstep(t - i, 0.15, 0.85);
    const x = THREE.MathUtils.lerp(side(i), side(j), e) * SWAY;
    const z = -THREE.MathUtils.lerp(i, j, e) * GAP;
    const k = 1 - Math.exp(-dt * 5);
    const from = camera.position.z;
    camera.position.lerp(goal.set(x * 0.55 + pointer.current.x * 0.7, 0.2 - pointer.current.y * 0.35, z + 5.2), k);
    look.lerp(aim.set(x * 0.9, 0, z), k);
    camera.lookAt(look);
    const speed = (from - camera.position.z) / Math.max(dt, 1e-3);
    flight.current.speed += (THREE.MathUtils.clamp(speed, -14, 14) - flight.current.speed) * Math.min(1, dt * 8);
    camera.rotateZ(flight.current.speed * 0.0022 * side(i)); // leans into the travel
  });
  return null;
}

interface Props {
  items: Experience[];
  tRef: MutableRefObject<number>;
  active: boolean;
}

export default function FlightScene({ items, tRef, active }: Props) {
  const paper = useCssColor("--color-paper");
  const accent = useCssColor("--color-accent");
  const violet = useCssColor("--agent-writer");
  const school = useCssColor("--color-span");
  const night = new THREE.Color(paper).getHSL({ h: 0, s: 0, l: 0 }).l < 0.5;
  const look = useMemo(() => ({ paper, accent, violet, night }), [paper, accent, violet, night]);
  const stops = useMemo(() => items.map((_, i) => new THREE.Vector3(side(i) * SWAY, 0, -i * GAP)), [items]);
  const flight = useRef<Flight>({ speed: 0 });
  return (
    <Canvas
      flat
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.5]} // it fills the window, so full retina would cost far more than it shows
      camera={{ fov: 38, position: [-0.6, 0.2, 5.2] }}
      gl={{ alpha: true }}
    >
      <fog attach="fog" args={[paper, 7, 24]} />
      <FlightWorld look={look} stops={stops} flight={flight} />
      <Plates items={items} night={night} work={accent} school={school} />
      <Rig tRef={tRef} n={items.length} flight={flight} />
    </Canvas>
  );
}
