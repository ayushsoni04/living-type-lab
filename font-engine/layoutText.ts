import { getGlyphOutline } from "@/font-engine/procedural/latin";
import { kernPair } from "@/font-engine/kerning";

export const LINE_HEIGHT_EMU = 820;

export type LayoutCell = {
  char: string;
  x: number;
  index: number;
};

/**
 * Lays out glyph cells per line (y-up font coords, advances in UPM space).
 */
export function layoutLinesEmu(text: string, letterSpacingEmu: number): {
  lines: LayoutCell[][];
  maxLineWidth: number;
} {
  const rawLines = text.split("\n");
  const lines: LayoutCell[][] = [];
  let maxLineWidth = 0;
  let globalIndex = 0;
  for (const raw of rawLines) {
    const row: LayoutCell[] = [];
    let x = 0;
    let prev = "";
    for (let i = 0; i < raw.length; i++) {
      const ch = raw[i]!;
      const g = getGlyphOutline(ch);
      if (prev) x += kernPair(prev, ch);
      row.push({ char: ch, x, index: globalIndex });
      x += g.advance + letterSpacingEmu;
      prev = ch;
      globalIndex += 1;
    }
    maxLineWidth = Math.max(maxLineWidth, x);
    lines.push(row);
  }
  return { lines, maxLineWidth };
}

export function cellMetrics(
  lines: LayoutCell[][],
  maxLineWidth: number,
  li: number,
  cell: LayoutCell,
) {
  const g = getGlyphOutline(cell.char);
  const totalHeight = lines.length * LINE_HEIGHT_EMU;
  const originX = -maxLineWidth / 2;
  const originY = totalHeight / 2 - LINE_HEIGHT_EMU * 0.72;
  const baseY = originY - li * LINE_HEIGHT_EMU;
  const gx = originX + cell.x;
  const cx = gx + g.advance / 2;
  const cy = baseY + 350;
  return { gx, gy: baseY, cx, cy, advance: g.advance };
}
