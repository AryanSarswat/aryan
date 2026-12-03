import { useThree } from "@react-three/fiber";

/** How many of a scene's n pieces the builder agent has placed: the stage's data-built while it builds, else all. */
export function useBuilt(n: number) {
  const canvas = useThree((s) => s.gl.domElement);
  return () => {
    const v = canvas.closest<HTMLElement>("[data-build]")?.dataset.built;
    return v === undefined ? n : Number(v);
  };
}
