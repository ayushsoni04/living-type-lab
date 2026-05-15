"use client";

import { Font, Glyph, Path } from "opentype.js";
import { getGlyphOutline } from "@/font-engine/procedural/latin";
import { modulateLoop, type ModulateContext } from "@/font-engine/modulate";
import type { AxisState } from "@/types/axes";

const CHARSET =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 .,!?-_:;'\"()[]";

function glyphPostScriptName(ch: string): string {
  const cp = ch.codePointAt(0)!;
  if (ch === " ") return "space";
  return `uni${cp.toString(16).toUpperCase().padStart(4, "0")}`;
}

function outlinesForChar(ch: string, axes: AxisState) {
  const g = getGlyphOutline(ch);
  const modCtx: ModulateContext = {
    time: 0,
    pointerFont: null,
    pointerVelocity: { x: 0, y: 0 },
    audioLevel: 0,
    moodChaos: 0,
  };
  return {
    advance: g.advance,
    contours: g.contours.map((loop) => modulateLoop(loop, axes, modCtx, 0)),
  };
}

export function buildOpenTypeFont(axes: AxisState, familyName = "Living Organ", styleName = "Display") {
  const glyphs: InstanceType<typeof Glyph>[] = [];
  const notdefPath = new Path();
  notdefPath.moveTo(50, 0);
  notdefPath.lineTo(650, 0);
  notdefPath.lineTo(650, 700);
  notdefPath.lineTo(50, 700);
  notdefPath.closePath();
  glyphs.push(
    new Glyph({
      name: ".notdef",
      unicode: 0,
      advanceWidth: 700,
      path: notdefPath,
    }),
  );

  for (const ch of CHARSET) {
    if (ch === " ") {
      glyphs.push(
        new Glyph({
          name: "space",
          unicode: 32,
          advanceWidth: Math.round(outlinesForChar(" ", axes).advance),
          path: new Path(),
        }),
      );
      continue;
    }
    const { advance, contours } = outlinesForChar(ch, axes);
    const path = new Path();
    for (const loop of contours) {
      if (loop.length < 2) continue;
      path.moveTo(loop[0]!.x, loop[0]!.y);
      for (let i = 1; i < loop.length; i++) path.lineTo(loop[i]!.x, loop[i]!.y);
      path.closePath();
    }
    glyphs.push(
      new Glyph({
        name: glyphPostScriptName(ch),
        unicode: ch.codePointAt(0)!,
        advanceWidth: Math.round(advance),
        path,
      }),
    );
  }

  return new Font({
    familyName,
    styleName,
    unitsPerEm: 1000,
    ascender: 800,
    descender: -200,
    glyphs,
  });
}

export function downloadTtf(axes: AxisState, filename = "living-organ-display.ttf") {
  const font = buildOpenTypeFont(axes);
  font.download(filename);
}
