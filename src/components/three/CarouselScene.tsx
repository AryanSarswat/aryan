import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { useCssColor } from "../../hooks/useCssColor";
import { useBuilt } from "./useBuilt";

const R = 3.2; // cylinder radius
const H = 1.9; // panel height
const ARC = 0.9; // widest panel, in radians
const TAU = Math.PI * 2;

const vertexShader = /* glsl */ `
  uniform float uBend;
  uniform float uShow;
  varying vec2 vUv;
  varying float vFacing;
  void main() {
    vUv = uv;
    vec3 p = position + normal * sin(uv.y * 3.14159) * uBend; // panels bow while the ring spins
    p.y *= uShow;                                                  // a panel the builder places grows from its middle
    vFacing = normalize(mat3(modelMatrix) * normal).z;
    gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(p, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec2 uCover;
  uniform vec3 uPaper;
  uniform float uShow;
  varying vec2 vUv;
  varying float vFacing;
  void main() {
    vec3 c = texture2D(uMap, (vUv - 0.5) * uCover + 0.5).rgb;
    c = mix(vec3(dot(c, vec3(0.2126, 0.7152, 0.0722))), c, 0.65); // the site's saturate(0.65) photo treatment
    c = mix(uPaper, c, smoothstep(0.0, 0.85, vFacing) * uShow);   // panels turning away, or not yet placed, fade into the paper
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }
`;

interface RingProps {
  images: string[];
  initial: number;
  gotoRef: MutableRefObject<((i: number) => void) | undefined>;
  onFront: (i: number) => void;
  onPick: (i: number) => void;
}

function Ring({ images, initial, gotoRef, onFront, onPick }: RingProps) {
  const n = images.length;
  const step = TAU / n;
  const arc = Math.min(ARC, step * 0.86); // past 6 panels they narrow so neighbours never overlap
  const textures = useTexture(images);
  const paper = useCssColor("--color-paper");
  const canvas = useThree((st) => st.gl.domElement);
  const group = useRef<THREE.Group>(null!);
  const built = useBuilt(n);
  const s = useRef({
    th: -initial * step,
    prev: -initial * step,
    v: 0,
    bend: 0,
    target: null as number | null,
    drag: null as { x: number; t: number } | null,
    shown: initial,
  });

  const geometry = useMemo(() => new THREE.CylinderGeometry(R, R, H, 48, 1, true, -arc / 2, arc), [arc]);
  const materials = useMemo(
    () =>
      textures.map((map) => {
        map.colorSpace = THREE.SRGBColorSpace;
        const img = map.image as HTMLImageElement;
        const plane = (arc * R) / H;
        const image = img.width / img.height;
        // "cover" fit: crop whichever side of the image overflows the panel
        const cover = image > plane ? new THREE.Vector2(plane / image, 1) : new THREE.Vector2(1, image / plane);
        return new THREE.ShaderMaterial({
          vertexShader,
          fragmentShader,
          uniforms: {
            uMap: { value: map },
            uCover: { value: cover },
            uBend: { value: 0 },
            uShow: { value: 0 },
            uPaper: { value: new THREE.Color() },
          },
        });
      }),
    [textures, arc]
  );
  useEffect(() => materials.forEach((m) => m.uniforms.uPaper.value.set(paper)), [materials, paper]);
  useEffect(() => () => {
    geometry.dispose();
    materials.forEach((m) => m.dispose());
  }, [geometry, materials]);

  useEffect(() => {
    const st = s.current;
    gotoRef.current = (i) => {
      const b = -i * step;
      st.target = b + Math.round((st.th - b) / TAU) * TAU; // nearest way round
    };
    const down = (e: PointerEvent) => {
      st.drag = { x: e.clientX, t: performance.now() };
      st.target = null;
      st.v = 0;
      canvas.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!st.drag) return;
      const now = performance.now();
      const d = (e.clientX - st.drag.x) * 0.006;
      st.th += d;
      st.v = st.v * 0.5 + (d / Math.max(0.008, (now - st.drag.t) / 1000)) * 0.5;
      st.drag = { x: e.clientX, t: now };
    };
    const up = () => {
      st.drag = null;
    };
    // Horizontal trackpad swipes turn the ring; vertical wheel still scrolls the page.
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      st.th -= e.deltaX * 0.004;
      st.target = null;
      st.v = 0;
    };
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
    canvas.addEventListener("wheel", wheel, { passive: false });
    return () => {
      gotoRef.current = undefined;
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      canvas.removeEventListener("wheel", wheel);
    };
  }, [canvas, gotoRef, step]);

  useFrame((_, dt) => {
    const st = s.current;
    if (!st.drag) {
      if (st.target !== null) {
        st.th += (st.target - st.th) * Math.min(1, dt * 8);
        if (Math.abs(st.target - st.th) < 0.001) {
          st.th = st.target;
          st.target = null;
        }
      } else {
        st.th += st.v * dt;
        st.v *= Math.pow(0.02, dt);
        if (Math.abs(st.v) < 0.15) st.th += (Math.round(st.th / step) * step - st.th) * Math.min(1, dt * 6);
      }
    }
    const speed = (st.th - st.prev) / Math.max(dt, 1e-3);
    st.prev = st.th;
    st.bend += (THREE.MathUtils.clamp(Math.abs(speed) * 0.04, 0, 0.16) - st.bend) * Math.min(1, dt * 6);
    const placed = built();
    materials.forEach((m, i) => {
      m.uniforms.uBend.value = st.bend;
      m.uniforms.uShow.value += ((i < placed ? 1 : 0) - m.uniforms.uShow.value) * Math.min(1, dt * 6);
    });
    group.current.rotation.y = st.th;

    const front = ((Math.round(-st.th / step) % n) + n) % n;
    // Follow the front panel live while dragging or coasting; a button jump already set the caption.
    if (st.target === null && front !== st.shown) {
      st.shown = front;
      onFront(front);
    }
  });

  return (
    <group ref={group}>
      {materials.map((m, i) => (
        <mesh
          key={i}
          geometry={geometry}
          material={m}
          rotation={[0, i * step, 0]}
          onClick={(e) => {
            if (e.delta < 6) onPick(i); // a drag is not a click
          }}
        />
      ))}
    </group>
  );
}

export default function CarouselScene({ active, ...ring }: RingProps & { active: boolean }) {
  return (
    <Canvas flat frameloop={active ? "always" : "never"} dpr={[1, 2]} camera={{ position: [0, 0, R + 4.6], fov: 30 }} gl={{ alpha: true }}>
      <Ring {...ring} />
    </Canvas>
  );
}
