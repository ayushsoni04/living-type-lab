/** 2D vector helpers — font space uses y-up (typographic). */

export type Vec2 = { x: number; y: number };

export const vec2 = {
  add(a: Vec2, b: Vec2): Vec2 {
    return { x: a.x + b.x, y: a.y + b.y };
  },
  sub(a: Vec2, b: Vec2): Vec2 {
    return { x: a.x - b.x, y: a.y - b.y };
  },
  scale(a: Vec2, s: number): Vec2 {
    return { x: a.x * s, y: a.y * s };
  },
  len(a: Vec2): number {
    return Math.hypot(a.x, a.y);
  },
  nrm(a: Vec2): Vec2 {
    const l = Math.hypot(a.x, a.y) || 1;
    return { x: a.x / l, y: a.y / l };
  },
  dot(a: Vec2, b: Vec2): number {
    return a.x * b.x + a.y * b.y;
  },
  rot(a: Vec2, rad: number): Vec2 {
    const c = Math.cos(rad);
    const s = Math.sin(rad);
    return { x: a.x * c - a.y * s, y: a.x * s + a.y * c };
  },
  lerp(a: Vec2, b: Vec2, t: number): Vec2 {
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
  },
  perpCW(v: Vec2): Vec2 {
    return { x: v.y, y: -v.x };
  },
};

export function bbox(pts: Vec2[]): { min: Vec2; max: Vec2 } {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const p of pts) {
    minX = Math.min(minX, p.x);
    minY = Math.min(minY, p.y);
    maxX = Math.max(maxX, p.x);
    maxY = Math.max(maxY, p.y);
  }
  return { min: { x: minX, y: minY }, max: { x: maxX, y: maxY } };
}

export function quadBez(p0: Vec2, p1: Vec2, p2: Vec2, segments: number): Vec2[] {
  const out: Vec2[] = [];
  const n = Math.max(2, segments);
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const u = 1 - t;
    const x = u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x;
    const y = u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y;
    out.push({ x, y });
  }
  return out;
}

export function cubicBez(p0: Vec2, p1: Vec2, p2: Vec2, p3: Vec2, segments: number): Vec2[] {
  const out: Vec2[] = [];
  const n = Math.max(2, segments);
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const u = 1 - t;
    const x =
      u * u * u * p0.x +
      3 * u * u * t * p1.x +
      3 * u * t * t * p2.x +
      t * t * t * p3.x;
    const y =
      u * u * u * p0.y +
      3 * u * u * t * p1.y +
      3 * u * t * t * p2.y +
      t * t * t * p3.y;
    out.push({ x, y });
  }
  return out;
}

/** Closed rectangle centered-ish */
export function rectLoop(left: number, bottom: number, w: number, h: number): Vec2[] {
  return [
    { x: left, y: bottom },
    { x: left + w, y: bottom },
    { x: left + w, y: bottom + h },
    { x: left, y: bottom + h },
  ];
}

export function translateLoop(loop: Vec2[], dx: number, dy: number): Vec2[] {
  return loop.map((p) => ({ x: p.x + dx, y: p.y + dy }));
}

export function transformLoop(loop: Vec2[], fn: (p: Vec2) => Vec2): Vec2[] {
  return loop.map(fn);
}
