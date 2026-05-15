import type { BehaviorFlags } from "@/types/editor";
import type { AxisState } from "@/types/axes";
import type { Vec2 } from "@/font-engine/math";
import { vec2 } from "@/font-engine/math";
import { createNoise2D } from "simplex-noise";

const n2 = createNoise2D(() => 0.11);

export type LivingContext = {
  t: number;
  dt: number;
  pointer: Vec2 | null;
  pointerVelocity: Vec2;
  hoveredCharIndex: number | null;
  audio: number;
  behaviors: BehaviorFlags;
  axes: AxisState;
  moodSpeed: number;
};

export function applyLivingOffsets(p: Vec2, idx: number, ctx: LivingContext): Vec2 {
  let q = { ...p };
  const b = ctx.behaviors;

  if (b.breathing) {
    const br = 1 + Math.sin(ctx.t * (1.1 * ctx.moodSpeed) + idx * 0.15) * 0.018 * (0.4 + ctx.axes.organicFlow);
    const c = 420;
    q.x = c + (q.x - c) * br;
    q.y = 360 + (q.y - 360) * br;
  }

  if (b.neuralPulse) {
    const pulse = 0.5 + 0.5 * Math.sin(ctx.t * (2.8 * ctx.moodSpeed));
    const hb = pulse ** 3;
    q.y += hb * (8 + ctx.axes.pulse * 22);
  }

  if (b.liquidDistortion) {
    q.x += Math.sin(ctx.t * 1.4 + q.y * 0.02) * 6 * ctx.axes.distortion;
    q.y += Math.cos(ctx.t * 1.1 + q.x * 0.018) * 6 * ctx.axes.distortion;
  }

  if (b.windPhysics) {
    q.x += Math.sin(ctx.t * 0.6 * ctx.moodSpeed + idx * 0.4) * (6 + ctx.axes.wave * 14);
  }

  if (b.hoverInstability && ctx.hoveredCharIndex === idx) {
    q.x += (n2(ctx.t, idx) - 0.5) * 22;
    q.y += (n2(idx, ctx.t) - 0.5) * 16;
  }

  if (b.velocityWarp) {
    q = vec2.add(q, vec2.scale(ctx.pointerVelocity, 0.012 * ctx.axes.elasticity));
  }

  if (b.timeDecay) {
    const erode = Math.sin(ctx.t * 0.08 + idx) * 4 * ctx.axes.edgeSharpness * 0.08;
    q.x += erode;
  }

  if (b.digitalCorruption) {
    if (Math.sin(ctx.t * 10 + idx * 3.1) > 0.92) {
      q.x += (idx % 5) * 3;
    }
  }

  if (b.organicMutation) {
    q.x += n2(q.x * 0.01, ctx.t * 0.05 + idx) * ctx.axes.organicFlow * 10;
    q.y += n2(ctx.t * 0.06, q.y * 0.01 + idx) * ctx.axes.organicFlow * 10;
  }

  if (b.reactiveAudio) {
    q = vec2.add(q, { x: 0, y: -ctx.audio * (18 + ctx.axes.pulse * 30) });
  }

  if (b.cellularGrowth) {
    q = vec2.add(q, {
      x: Math.sin(ctx.t + q.y * 0.03 + idx) * ctx.axes.tension * 4,
      y: Math.cos(ctx.t * 0.8 + q.x * 0.025) * ctx.axes.tension * 3,
    });
  }

  return q;
}
