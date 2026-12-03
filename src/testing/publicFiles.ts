/** Every file under public/, as content refers to it ("career/nus.svg"). The glob is lazy, so nothing is loaded. */
export const publicFiles = Object.keys(import.meta.glob("/public/**/*")).map((p) => p.slice("/public/".length));
