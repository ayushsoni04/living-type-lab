"use client";

import { useEffect, useRef } from "react";
import { useEditorStore } from "@/store/editorStore";
import { getGlyphOutline } from "@/font-engine/procedural/latin";
import { modulateLoop, fragmentLoop, type ModulateContext } from "@/font-engine/modulate";
import { applyLivingOffsets, type LivingContext } from "@/animations/living";
import { layoutLinesEmu, LINE_HEIGHT_EMU } from "@/font-engine/layoutText";
import type { Vec2 } from "@/font-engine/math";

export function TypographyLabCanvas({
  width,
  height,
  onFrameCanvas,
}: {
  width: number;
  height: number;
  onFrameCanvas?: (ctx: CanvasRenderingContext2D) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const text = useEditorStore((s) => s.text);
  const axes = useEditorStore((s) => s.axes);
  const behaviors = useEditorStore((s) => s.behaviors);
  const postFx = useEditorStore((s) => s.postFx);
  const pointer = useEditorStore((s) => s.pointer);
  const pointerVelocity = useEditorStore((s) => s.pointerVelocity);
  const audioLevel = useEditorStore((s) => s.audioLevel);
  const letterSpacing = useEditorStore((s) => s.letterSpacing);
  const zoom = useEditorStore((s) => s.zoom);
  const pan = useEditorStore((s) => s.pan);
  const hoveredCharIndex = useEditorStore((s) => s.hoveredCharIndex);
  const motion = useEditorStore((s) => s.motionFromMood);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    const start = performance.now();

    const draw = (now: number) => {
      const t = (now - start) / 1000;
      const dt = 1 / 60;

      const effAxes = { ...axes };
      if (!behaviors.noiseInjection) effAxes.noise = 0;
      if (!behaviors.gravitySim) effAxes.gravity = 0;
      if (!behaviors.liquidDistortion) effAxes.distortion *= 0.15;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.save();
      ctx.translate(width / 2 + pan.x, height / 2 + pan.y);
      ctx.scale(zoom, zoom);

      const { lines, maxLineWidth } = layoutLinesEmu(text, letterSpacing);
      const totalHeight = lines.length * LINE_HEIGHT_EMU;
      const originX = -maxLineWidth / 2;
      const originY = totalHeight / 2 - LINE_HEIGHT_EMU * 0.72;

      ctx.fillStyle = "rgba(240,240,245,0.96)";
      ctx.globalCompositeOperation = "lighter";
      ctx.shadowColor = `rgba(200, 220, 255, ${0.22 + postFx.glow * 0.55})`;
      ctx.shadowBlur = 8 + postFx.glow * 42;

      for (let li = 0; li < lines.length; li++) {
        const row = lines[li]!;
        const baseY = originY - li * LINE_HEIGHT_EMU;
        for (const cell of row) {
          if (cell.char === " ") continue;
          const outline = getGlyphOutline(cell.char);
          const gx = originX + cell.x;
          const gy = baseY;

          const modCtx: ModulateContext = {
            time: t * motion.speed,
            pointerFont: behaviors.magneticCursor ? pointer : null,
            pointerVelocity: behaviors.velocityWarp ? pointerVelocity : { x: 0, y: 0 },
            audioLevel: behaviors.reactiveAudio ? audioLevel : 0,
            moodChaos: motion.chaos,
          };

          const liveCtxBase: LivingContext = {
            t: t * motion.speed,
            dt,
            pointer,
            pointerVelocity: behaviors.velocityWarp ? pointerVelocity : { x: 0, y: 0 },
            hoveredCharIndex,
            audio: behaviors.reactiveAudio ? audioLevel : 0,
            behaviors,
            axes: effAxes,
            moodSpeed: motion.speed,
          };

          for (let ci = 0; ci < outline.contours.length; ci++) {
            let loop = outline.contours[ci]!.map((p) => ({ x: p.x + gx, y: p.y + gy }));
            loop = modulateLoop(loop, effAxes, modCtx, gx);

            if (behaviors.fragmentationFx && effAxes.fragmentation > 0.06) {
              const frags = fragmentLoop(loop, effAxes.fragmentation, t * motion.speed, cell.index + ci);
              for (const frag of frags) {
                drawFrag(ctx, frag, cell.index, liveCtxBase, postFx.chromaticAberration);
              }
            } else {
              drawFrag(ctx, loop, cell.index, liveCtxBase, postFx.chromaticAberration);
            }
          }
        }
      }

      ctx.restore();

      if (postFx.scanlines > 0.02) {
        ctx.save();
        ctx.globalCompositeOperation = "multiply";
        ctx.translate(0, (now * 0.03) % 3);
        for (let y = 0; y < height; y += 3) {
          ctx.fillStyle = `rgba(0,0,0,${postFx.scanlines * 0.08})`;
          ctx.fillRect(0, y, width, 1);
        }
        ctx.restore();
      }

      if (postFx.vignette > 0) {
        const g = ctx.createRadialGradient(
          width / 2,
          height / 2,
          Math.min(width, height) * 0.25,
          width / 2,
          height / 2,
          Math.max(width, height) * 0.65,
        );
        g.addColorStop(0, "rgba(0,0,0,0)");
        g.addColorStop(1, `rgba(0,0,0,${0.25 + postFx.vignette * 0.5})`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, width, height);
      }

      onFrameCanvas?.(ctx);
      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [
    width,
    height,
    text,
    axes,
    behaviors,
    postFx,
    pointer,
    pointerVelocity,
    audioLevel,
    letterSpacing,
    zoom,
    pan,
    hoveredCharIndex,
    motion,
    onFrameCanvas,
  ]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="h-full w-full touch-none rounded-2xl bg-neutral-950/20"
    />
  );
}

function drawFrag(
  ctx: CanvasRenderingContext2D,
  loop: Vec2[],
  charIndex: number,
  live: LivingContext,
  aberration: number,
) {
  if (loop.length < 3) return;

  const moved = loop.map((p) =>
    applyLivingOffsets(p, charIndex, live),
  );

  const path = new Path2D();
  path.moveTo(moved[0]!.x, -moved[0]!.y);
  for (let i = 1; i < moved.length; i++) path.lineTo(moved[i]!.x, -moved[i]!.y);
  path.closePath();

  if (aberration > 0.02) {
    ctx.save();
    ctx.fillStyle = "rgba(80,160,255,0.18)";
    ctx.translate(aberration * 6, 0);
    ctx.fill(path);
    ctx.restore();
    ctx.save();
    ctx.fillStyle = "rgba(255,80,120,0.16)";
    ctx.translate(-aberration * 6, 0);
    ctx.fill(path);
    ctx.restore();
  }

  ctx.fillStyle = "rgba(235,236,240,0.94)";
  ctx.fill(path);
}
