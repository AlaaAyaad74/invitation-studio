/**
 * Path of a crescent that follows a circle round its left side and tapers
 * smoothly to needle-fine horns (no hard corners).
 */
export function taperedCrescent({
  cx,
  cy,
  r,
  thick,
  span,
  steps = 60,
}: {
  cx: number;
  cy: number;
  /** Outer radius. */
  r: number;
  /** Width at the widest point (the far left). */
  thick: number;
  /** Horns reach this many degrees either side of the far left. */
  span: number;
  steps?: number;
}) {
  // Fixed precision so server and client print the same numbers.
  const round = (n: number) => Math.round(n * 100) / 100;
  const point = (deg: number, radius: number) => {
    const a = ((180 + deg) * Math.PI) / 180;
    return `${round(cx + Math.cos(a) * radius)} ${round(cy + Math.sin(a) * radius)}`;
  };
  const width = (deg: number) =>
    thick * Math.pow(Math.max(0, Math.cos(((deg / span) * Math.PI) / 2)), 1.35);

  const outer: string[] = [];
  const inner: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const deg = -span + (2 * span * i) / steps;
    outer.push(point(deg, r));
    inner.unshift(point(deg, r - width(deg)));
  }
  return `M${outer.join(" L")} L${inner.join(" L")} Z`;
}
