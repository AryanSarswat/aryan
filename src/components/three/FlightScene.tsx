import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { useCssColor } from "../../hooks/useCssColor";
import { useBuilt } from "./useBuilt";

const base = import.meta.env.BASE_URL;

// Aspect ratios from each file's viewBox or pixel size: gatech.svg has no width/height to read.
const LOGOS: Record<string, { src: string; aspect: number }> = {
  "Expedia Group": { src: `${base}career/expedia.svg`, aspect: 836 / 664 },
  "Georgia Institute of Technology": { src: `${base}career/gatech.svg`, aspect: 720 / 162 },
  "A*STAR": { src: `${base}career/astar.png`, aspect: 530 / 196 },
  "National University of Singapore": { src: `${base}career/nus.svg`, aspect: 167 / 213 },
};

const GAP = 6; // distance between plates along the path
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

interface Stop {
  company: string;
  year: string;
}

function Plates({ items }: { items: Stop[] }) {
  const images = useLoader(THREE.ImageLoader, items.map((it) => LOGOS[it.company].src));
  const textures = useMemo(
    () => items.map((it, i) => plateTexture(images[i], LOGOS[it.company].aspect, it.year)),
    [items, images]
  );
  useEffect(() => () => textures.forEach((t) => t.dispose()), [textures]);

  const group = useRef<THREE.Group>(null!);
  const built = useBuilt(items.length);
  useFrame(({ clock }, dt) => {
    const placed = built();
    group.current.children.forEach((m, i) => {
      m.position.y = Math.sin(clock.elapsedTime * 0.6 + i) * 0.04;
      m.scale.setScalar(m.scale.x + ((i < placed ? 1 : 0.001) - m.scale.x) * Math.min(1, dt * 6));
    });
  });

  return (
    <group ref={group}>
      {textures.map((map, i) => (
        <mesh key={i} position={[side(i) * 1.15, 0, -i * GAP]} rotation={[0, -side(i) * 0.18, 0]} scale={0.001}>
          <planeGeometry args={[2.4, 1.8]} />
          <meshBasicMaterial map={map} />
        </mesh>
      ))}
    </group>
  );
}

/** Moves the camera to the plate for scroll position t, dwelling at each plate and travelling between. */
function Rig({ tRef, n }: { tRef: MutableRefObject<number>; n: number }) {
  const goal = useMemo(() => new THREE.Vector3(), []);
  const aim = useMemo(() => new THREE.Vector3(), []);
  const look = useMemo(() => new THREE.Vector3(0, 0, -1), []);
  useFrame(({ camera }, dt) => {
    const t = Math.min(tRef.current, n - 1);
    const i = Math.floor(t);
    const j = Math.min(i + 1, n - 1);
    const e = THREE.MathUtils.smoothstep(t - i, 0.15, 0.85);
    const x = THREE.MathUtils.lerp(side(i), side(j), e) * 1.15;
    const z = -THREE.MathUtils.lerp(i, j, e) * GAP;
    const k = 1 - Math.exp(-dt * 5);
    camera.position.lerp(goal.set(x * 0.55, 0.2, z + 5.2), k);
    look.lerp(aim.set(x * 0.9, 0, z), k);
    camera.lookAt(look);
  });
  return null;
}

interface Props {
  items: Stop[];
  tRef: MutableRefObject<number>;
  active: boolean;
}

export default function FlightScene({ items, tRef, active }: Props) {
  const paper = useCssColor("--color-paper");
  const rule = useCssColor("--color-rule");
  return (
    <Canvas
      flat
      frameloop={active ? "always" : "never"}
      dpr={[1, 2]}
      camera={{ fov: 38, position: [-0.6, 0.2, 5.2] }}
      gl={{ alpha: true }}
    >
      <fog attach="fog" args={[paper, 5, 20]} />
      <gridHelper args={[60, 60, rule, rule]} position={[0, -1.4, -GAP * 2]} />
      <Plates items={items} />
      <Rig tRef={tRef} n={items.length} />
    </Canvas>
  );
}
