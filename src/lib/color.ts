let ctx: CanvasRenderingContext2D | undefined;

/** Resolve any CSS colour (oklch included) to sRGB bytes by painting one pixel. */
function toRGB(css: string): [number, number, number] {
  ctx ??= document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
  ctx.clearRect(0, 0, 1, 1);
  ctx.fillStyle = "#000";
  ctx.fillStyle = css;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return [r, g, b];
}

/** A design token as the page currently resolves it; the theme class sits on body. */
export const cssVar = (name: string) => getComputedStyle(document.body).getPropertyValue(name).trim();

export const toHex = (css: string) =>
  "#" + toRGB(css).map((v) => v.toString(16).padStart(2, "0")).join("");

/** WCAG 2 contrast ratio between two CSS colours. */
export function contrast(a: string, b: string) {
  const lum = (css: string) => {
    const [r, g, bl] = toRGB(css).map((v) => {
      const c = v / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
