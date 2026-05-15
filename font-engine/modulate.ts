import type { AxisState } from "@/types/axes";
import type { Vec2 } from "./math";
import { vec2 } from "./math";
import { createNoise2D } from "simplex-noise";

const noise2D = createNoise2D(() => 0.42);

export type ModulateContext = {
  /** seconds */
  time: number;
  pointerFont: Vec2 | null;
  pointerVelocity: Vec2;
  audioLevel: number;
  moodChaos: number;
};

function loopCentroid(loop: Vec2[]): Vec2 {
  let x = 0;
  let y = 0;
  for (const p of loop) {
    x += p.x;
    y += p.y;
  }
  const n = loop.length || 1;
  return { x: x / n, y: y / n };
}

function vertexNormals(loop: Vec2[]): Vec2[] {
  const n = loop.length;
  const out: Vec2[] = [];
  for (let i = 0; i < n; i++) {
    const prev = loop[(i + n - 1) % n]!;
    const next = loop[(i + 1) % n]!;
    const p = loop[i]!;
    const eIn = vec2.nrm(vec2.sub(p, prev));
    const eOut = vec2.nrm(vec2.sub(next, p));
    const nIn = vec2.perpCW(eIn);
    const nOut = vec2.perpCW(eOut);
    const bis = vec2.nrm(vec2.add(nIn, nOut));
    out.push(bis);
  }
  return out;
}

export function subdivideLoop(loop: Vec2[], segmentsPerEdge: number): Vec2[] {
  if (segmentsPerEdge <= 1) return loop.slice();
  const n = loop.length;
  const out: Vec2[] = [];
  for (let i = 0; i < n; i++) {
    const a = loop[i]!;
    const b = loop[(i + 1) % n]!;
    for (let s = 0; s < segmentsPerEdge; s++) {
      const t = s / segmentsPerEdge;
      out.push(vec2.lerp(a, b, t));
    }
  }
  return out;
}

export function modulateLoop(
  loop: Vec2[],
  axes: AxisState,
  ctx: ModulateContext,
  glyphOriginX: number,
): Vec2[] {
  const segs = 1 + Math.round(axes.edgeSharpness * 3 + axes.organicFlow * 2);
  let pts = subdivideLoop(loop, segs);
  const gc = loopCentroid(pts);

  pts = pts.map((p) => {
    const q = { ...p };
    /* Width around glyph advance origin */
    const dx = q.x - glyphOriginX;
    q.x = glyphOriginX + dx * axes.width;

    /* Slant (italic warp) */
    q.x += q.y * axes.slant * 1.25;

    /* Compression vertically */
    const midY = 350;
    q.y = midY + (q.y - midY) * (0.65 + axes.compression * 0.5);

    return q;
  });

  const normals = vertexNormals(pts);
  const w = (axes.weight - 0.5) * 2;
  const contrast = 0.35 + axes.contrast * 0.9;

  pts = pts.map((p, i) => {
    const n = normals[i]!;
    const nyWeight = Math.abs(n.y) * contrast + (1 - contrast) * 0.65;
    const expand =
      w * 34 * (0.45 + axes.tension * 0.55) * nyWeight +
      Math.sin(ctx.time * 3.1 + p.x * 0.01) * axes.pulse * 6;
    let q = vec2.add(p, vec2.scale(n, expand));

    /* Distortion / liquid */
    const liq =
      Math.sin(ctx.time * 1.7 + q.x * 0.012 + q.y * 0.015) * axes.distortion * 14 +
      Math.sin(ctx.time * 0.55 + q.y * 0.02) * axes.organicFlow * 8;

    q = vec2.add(q, vec2.scale(n, liq));

    /* Noise */
    if (axes.noise > 0.005) {
      const nx = noise2D(q.x * 0.004 + ctx.time * 0.05, q.y * 0.004) * axes.noise * 28;
      const ny = noise2D(q.y * 0.004, q.x * 0.004 - ctx.time * 0.04) * axes.noise * 28;
      q = vec2.add(q, { x: nx, y: ny });
    }

    /* Wave */
    q.x += Math.sin(ctx.time * (1.1 + axes.wave) + q.y * 0.018) * axes.wave * 22;

    /* Melt */
    q.y -= Math.max(0, axes.melt) * Math.pow((q.x - gc.x) / 420, 2) * 120;

    /* Gravity sag */
    q.y -= axes.gravity * Math.max(0, 1 - (q.y - 80) / 620) * 38;

    /* Elastic wobble */
    q.x += Math.sin(ctx.time * (2 + axes.elasticity * 3) + i * 0.25) * axes.elasticity * 6;

    /* Pixel drift */
    if (axes.pixelDrift > 0.02) {
      const g = 3 + Math.round(axes.pixelDrift * 10);
      q.x = Math.round(q.x / g) * g;
      q.y = Math.round(q.y / g) * g;
    }

    /* Chaos */
    if (axes.chaos > 0.02 || ctx.moodChaos > 0.02) {
      const c = Math.max(axes.chaos, ctx.moodChaos);
      q.x += (noise2D(i * 0.3, ctx.time) - 0.5) * c * 40;
      q.y += (noise2D(ctx.time, i * 0.2) - 0.5) * c * 40;
    }

    return q;
  });

  /* Second pass: pointer magnetic + velocity warp */
  if (ctx.pointerFont) {
    const ptr = ctx.pointerFont;
    pts = pts.map((p) => {
      const d = vec2.sub(ptr, p);
      const dist = vec2.len(d) + 90;
      const pull = (axes.distortion * 0.6 + 0.15) * 4200 / (dist * dist);
      const q = vec2.add(p, vec2.scale(vec2.nrm(d), pull * 22));
      const vx = ctx.pointerVelocity.x * 0.02;
      const vy = ctx.pointerVelocity.y * 0.01;
      q.x += vx * axes.distortion * 18;
      q.y += vy * axes.distortion * 10;
      return q;
    });
  }

  /* Audio reactive radial puff */
  if (ctx.audioLevel > 0.04) {
    const a = ctx.audioLevel * (1 + axes.pulse);
    pts = pts.map((p, i) => {
      const n = normals[i] ?? { x: 0, y: 1 };
      return vec2.add(p, vec2.scale(n, a * 26));
    });
  }

  return pts;
}

export function fragmentLoop(loop: Vec2[], amount: number, t: number, seed: number): Vec2[][] {
  if (amount < 0.05) return [loop];
  const chunks = 2 + Math.floor(amount * 5);
  const n = loop.length;
  const out: Vec2[][] = [];
  const stride = Math.floor(n / chunks);
  for (let c = 0; c < chunks; c++) {
    const piece: Vec2[] = [];
    const start = (c * stride + Math.sin(t + seed + c) * amount * 3) % n;
    for (let k = 0; k <= stride + 2; k++) {
      piece.push(loop[(Math.floor(start) + k + n) % n]!);
    }
    const drift = {
      x: Math.sin(t * 1.3 + c + seed) * amount * 40,
      y: Math.cos(t * 1.1 + c * 1.7) * amount * 28,
    };
    out.push(piece.map((p) => vec2.add(p, drift)));
  }
  return out;
}
