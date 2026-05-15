import type { AxisState } from "@/types/axes";
import { getGlyphOutline } from "@/font-engine/procedural/latin";
import { modulateLoop, type ModulateContext } from "@/font-engine/modulate";

function svgPathFromLoops(contours: { x: number; y: number }[][], flipY = true): string {
  const fy = (y: number) => (flipY ? -y : y);
  return contours
    .map((loop) => {
      if (loop.length < 2) return "";
      const d = loop
        .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(2)} ${fy(p.y).toFixed(2)}`)
        .join(" ");
      return `${d} Z`;
    })
    .join(" ");
}

export function glyphToSvgPath(ch: string, axes: AxisState, originX: number, originY: number) {
  const g = getGlyphOutline(ch);
  const modCtx: ModulateContext = {
    time: 0,
    pointerFont: null,
    pointerVelocity: { x: 0, y: 0 },
    audioLevel: 0,
    moodChaos: 0,
  };
  const contours = g.contours.map((loop) =>
    modulateLoop(loop, axes, modCtx, 0).map((p) => ({ x: p.x + originX, y: p.y + originY })),
  );
  return { d: svgPathFromLoops(contours, true), advance: g.advance };
}

export function buildAnimatedSvgKeyframes(
  text: string,
  axisFrames: AxisState[],
  width: number,
  height: number,
) {
  const frames = axisFrames.length;
  const keyTimes = axisFrames.map((_, i) => (i / Math.max(1, frames - 1)).toFixed(3)).join(";");
  const values = axisFrames
    .map((axes) => {
      let x = 80;
      const y = height / 2;
      const parts: string[] = [];
      for (const ch of text) {
        if (ch === "\n") continue;
        const { d, advance } = glyphToSvgPath(ch === " " ? " " : ch, axes, x, y);
        if (ch !== " ") parts.push(`<path d="${d}" fill="currentColor"/>`);
        x += advance;
      }
      return parts.join("");
    })
    .join(";");
  return { keyTimes, values, frameCount: frames, width, height };
}
