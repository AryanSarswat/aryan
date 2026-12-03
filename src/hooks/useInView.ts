import { useEffect, useState, type RefObject } from "react";

/** Whether the element is on screen, or within rootMargin of it; the 3D scenes stop rendering when it is not. */
export function useInView(ref: RefObject<Element>, rootMargin = "0px") {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin]);
  return inView;
}
