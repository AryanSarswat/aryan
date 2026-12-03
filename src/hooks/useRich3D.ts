import { useEffect, useState } from "react";

const QUERY = "(min-width: 60rem) and (prefers-reduced-motion: no-preference)";
let webgl: boolean | undefined;
const hasWebGL = () => (webgl ??= !!document.createElement("canvas").getContext("webgl2"));

/** True when the 3D set pieces should run: wide screen, motion allowed, WebGL2 available. */
export function useRich3D() {
  const [ok, setOk] = useState(() => matchMedia(QUERY).matches && hasWebGL());
  useEffect(() => {
    const mq = matchMedia(QUERY);
    const update = () => setOk(mq.matches && hasWebGL());
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return ok;
}
