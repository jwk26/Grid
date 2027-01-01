export type Point = { x: number; y: number };

/** Tells where the mouse or the finger is, until the returned function is called. */
export function followPointer(tell: (point: Point) => void) {
  const until = new AbortController();
  const during = { capture: true, signal: until.signal };
  window.addEventListener("mousemove", ({ clientX, clientY }) => tell({ x: clientX, y: clientY }), during);
  window.addEventListener("touchmove", ({ touches }) => touches[0] && tell({ x: touches[0].clientX, y: touches[0].clientY }), during);
  return () => until.abort();
}
