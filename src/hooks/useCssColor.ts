import { useEffect, useState } from "react";
import { cssVar, toHex } from "../lib/color";

/** A colour token as hex, re-read when the theme class on body changes. */
export function useCssColor(name: string) {
  const [hex, setHex] = useState(() => toHex(cssVar(name)));
  useEffect(() => {
    const mo = new MutationObserver(() => setHex(toHex(cssVar(name))));
    mo.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    return () => mo.disconnect();
  }, [name]);
  return hex;
}
