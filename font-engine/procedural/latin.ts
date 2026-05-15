import type { Vec2 } from "../math";
import { cubicBez, rectLoop } from "../math";

/** Procedural Latin: original high-contrast display skeletons (y-up font coords). */

const CAP = 700;
const BASELINE = 0;
const capY = (yNorm: number) => BASELINE + yNorm * CAP;

export type GlyphOutline = {
  contours: Vec2[][];
  advance: number;
};

function barThin(left: number, right: number, y0: number, y1: number): Vec2[] {
  const yb = Math.min(y0, y1);
  const yt = Math.max(y0, y1);
  return rectLoop(left, yb, right - left, yt - yb);
}

function stemHeavy(cx: number, halfW: number, yb: number, yt: number): Vec2[] {
  return rectLoop(cx - halfW, yb, halfW * 2, yt - yb);
}

function wedgeTop(x: number, wStem: number, depth: number, yTop: number): Vec2[] {
  return [
    { x: x - wStem, y: yTop - depth },
    { x: x + wStem, y: yTop - depth },
    { x: x + wStem * 0.15, y: yTop },
    { x: x - wStem * 0.15, y: yTop },
  ];
}

function wedgeBottom(x: number, wStem: number, depth: number, yBot: number): Vec2[] {
  return [
    { x: x - wStem * 0.15, y: yBot },
    { x: x + wStem * 0.15, y: yBot },
    { x: x + wStem, y: yBot + depth },
    { x: x - wStem, y: yBot + depth },
  ];
}

function bowlOuter(cx: number, rx: number, ry: number, yMid: number, flip: 1 | -1): Vec2[] {
  const p0: Vec2 = { x: cx - rx, y: yMid };
  const p1: Vec2 = { x: cx - rx, y: yMid + flip * ry };
  const p2: Vec2 = { x: cx + rx, y: yMid + flip * ry };
  const p3: Vec2 = { x: cx + rx, y: yMid };
  return cubicBez(p0, p1, p2, p3, 18);
}

function ringO(outerRx: number, outerRy: number, innerRx: number, innerRy: number): GlyphOutline {
  const cx = 500;
  const y0 = capY(0.08);
  const y1 = capY(0.92);
  const yc = (y0 + y1) / 2;
  const outer: Vec2[] = [];
  const steps = 36;
  for (let i = 0; i < steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    outer.push({ x: cx + Math.cos(t) * outerRx, y: yc + Math.sin(t) * outerRy });
  }
  const inner: Vec2[] = [];
  for (let i = steps; i >= 0; i--) {
    const t = (i / steps) * Math.PI * 2;
    inner.push({ x: cx + Math.cos(t) * innerRx, y: yc + Math.sin(t) * innerRy });
  }
  return { contours: [outer, inner], advance: 980 };
}

const B: () => GlyphOutline = () => ({
  contours: [
    stemHeavy(210, 95, capY(0), capY(1)),
    barThin(260, 520, capY(0.46), capY(0.54)),
    bowlOuter(455, 210, 230, capY(0.68), 1),
    bowlOuter(455, 140, 155, capY(0.68), 1).slice().reverse(),
    bowlOuter(455, 210, 210, capY(0.35), -1),
    bowlOuter(455, 135, 145, capY(0.35), -1).slice().reverse(),
  ],
  advance: 880,
});

function mirrorContoursX(contours: Vec2[][], axisX: number): Vec2[][] {
  return contours.map((c) => c.map((p) => ({ x: axisX - p.x, y: p.y })));
}

function parenLeft(): GlyphOutline {
  const cx = 520;
  const rx = 120;
  const ry = 360;
  const pts: Vec2[] = [];
  for (let i = 0; i <= 24; i++) {
    const t = Math.PI * 0.65 + (Math.PI * 0.7 * i) / 24;
    pts.push({ x: cx + Math.cos(t) * rx, y: 360 + Math.sin(t) * ry });
  }
  return { contours: [pts], advance: 560 };
}

function bracketLeft(): GlyphOutline {
  return {
    contours: [
      [
        { x: 520, y: capY(1) },
        { x: 320, y: capY(1) },
        { x: 320, y: capY(0) },
        { x: 520, y: capY(0) },
      ],
    ],
    advance: 560,
  };
}

const GLYPH_BUILDERS: Record<string, () => GlyphOutline> = {
  A: () => {
    const xTop = 400;
    const yTop = capY(1);
    const yBot = capY(0);
    const xL = 140;
    const xR = 660;
    const thick = 88;
    const thin = 26;
    const barY0 = capY(0.38);
    const barY1 = capY(0.46);
    const leftLeg = [
      { x: xTop, y: yTop },
      ...wedgeTop(xTop, thick * 0.55, 42, yTop),
      { x: xL + thin, y: yBot + 120 },
      ...wedgeBottom(xL + thin * 2, thin, 32, yBot),
      { x: xL, y: yBot + 40 },
    ].reverse();
    const rightLeg = [
      { x: xTop, y: yTop },
      ...wedgeTop(xTop, thick * 0.55, 42, yTop),
      { x: xR - thin, y: yBot + 120 },
      ...wedgeBottom(xR - thin * 2, thin, 32, yBot),
      { x: xR, y: yBot + 40 },
    ];
    return { contours: [leftLeg, rightLeg, barThin(210, 590, barY0, barY1)], advance: 820 };
  },
  B,
  C: () => {
    const cx = 520;
    const yc = capY(0.5);
    const rx = 280;
    const ry = 310;
    const start = Math.PI * 0.35;
    const end = Math.PI * 2 * 0.65;
    const pts: Vec2[] = [];
    const n = 44;
    for (let i = 0; i <= n; i++) {
      const t = start + (end - start) * (i / n);
      pts.push({ x: cx + Math.cos(t) * rx, y: yc + Math.sin(t) * ry });
    }
    const gapW = 110;
    const bridge: Vec2[] = [
      pts[pts.length - 1]!,
      { x: pts[pts.length - 1]!.x + gapW * 0.4, y: pts[pts.length - 1]!.y + 40 },
      { x: pts[0]!.x + gapW, y: pts[0]!.y + 30 },
      pts[0]!,
    ];
    return { contours: [pts.concat(bridge.slice(1, -1))], advance: 900 };
  },
  D: () => ({
    contours: [
      stemHeavy(200, 95, capY(0), capY(1)),
      bowlOuter(520, 260, 330, capY(0.52), 1),
      bowlOuter(520, 165, 210, capY(0.52), 1).slice().reverse(),
    ],
    advance: 880,
  }),
  E: () => ({
    contours: [
      stemHeavy(200, 95, capY(0), capY(1)),
      barThin(200, 620, capY(0.82), capY(0.92)),
      barThin(200, 560, capY(0.44), capY(0.54)),
      barThin(200, 640, capY(0), capY(0.1)),
    ],
    advance: 760,
  }),
  F: () => ({
    contours: [
      stemHeavy(200, 95, capY(0), capY(1)),
      barThin(200, 620, capY(0.82), capY(0.92)),
      barThin(200, 520, capY(0.44), capY(0.54)),
    ],
    advance: 700,
  }),
  G: () => {
    const cx = 520;
    const yc = capY(0.5);
    const rx = 290;
    const ry = 320;
    const pts: Vec2[] = [];
    const n = 48;
    const a0 = Math.PI * 0.32;
    const a1 = Math.PI * 2 * 0.78;
    for (let i = 0; i <= n; i++) {
      const t = a0 + (a1 - a0) * (i / n);
      pts.push({ x: cx + Math.cos(t) * rx, y: yc + Math.sin(t) * ry });
    }
    const notch: Vec2[] = [
      { x: 700, y: capY(0.45) },
      { x: 700, y: capY(0.34) },
      { x: 520, y: capY(0.34) },
      { x: 520, y: capY(0.45) },
    ];
    return { contours: [pts.concat(notch, pts[0]!)], advance: 920 };
  },
  H: () => ({
    contours: [
      stemHeavy(180, 95, capY(0), capY(1)),
      stemHeavy(620, 95, capY(0), capY(1)),
      barThin(150, 650, capY(0.42), capY(0.52)),
    ],
    advance: 820,
  }),
  I: () => ({
    contours: [
      stemHeavy(400, 85, capY(0), capY(1)),
      barThin(280, 520, capY(0.88), capY(1)),
      barThin(280, 520, capY(0), capY(0.12)),
    ],
    advance: 620,
  }),
  J: () => ({
    contours: [
      stemHeavy(520, 88, capY(0.18), capY(1)),
      barThin(380, 640, capY(0.88), capY(0.96)),
      cubicBez({ x: 520, y: capY(0.18) }, { x: 380, y: capY(0.05) }, { x: 260, y: capY(0.12) }, { x: 220, y: capY(0.32) }, 14),
    ],
    advance: 720,
  }),
  K: () => ({
    contours: [
      stemHeavy(210, 92, capY(0), capY(1)),
      [
        { x: 300, y: capY(0.48) },
        { x: 670, y: capY(1) },
        { x: 720, y: capY(1) },
        { x: 360, y: capY(0.52) },
        { x: 740, y: capY(0) },
        { x: 640, y: capY(0) },
      ],
    ],
    advance: 820,
  }),
  L: () => ({
    contours: [stemHeavy(220, 95, capY(0), capY(1)), barThin(220, 640, capY(0), capY(0.1))],
    advance: 700,
  }),
  M: () => ({
    contours: [
      stemHeavy(160, 88, capY(0), capY(1)),
      stemHeavy(840, 88, capY(0), capY(1)),
      [
        { x: 248, y: capY(1) },
        { x: 160, y: capY(1) },
        { x: 500, y: capY(0.34) },
        { x: 752, y: capY(1) },
        { x: 840, y: capY(1) },
        { x: 500, y: capY(0.2) },
      ],
    ],
    advance: 980,
  }),
  N: () => ({
    contours: [
      stemHeavy(200, 92, capY(0), capY(1)),
      stemHeavy(680, 92, capY(0), capY(1)),
      [
        { x: 292, y: capY(1) },
        { x: 210, y: capY(1) },
        { x: 588, y: capY(0) },
        { x: 670, y: capY(0) },
      ],
    ],
    advance: 860,
  }),
  O: () => ringO(290, 330, 170, 205),
  P: () => ({
    contours: [
      stemHeavy(210, 95, capY(0), capY(1)),
      bowlOuter(520, 230, 255, capY(0.72), 1),
      bowlOuter(520, 150, 170, capY(0.72), 1).slice().reverse(),
    ],
    advance: 810,
  }),
  Q: () => {
    const base = ringO(290, 330, 170, 205);
    const tail: Vec2[] = [
      { x: 520, y: capY(0.12) },
      { x: 700, y: capY(-0.12) },
      { x: 640, y: capY(-0.05) },
      { x: 500, y: capY(0.08) },
    ];
    return { contours: [...base.contours, tail], advance: 980 };
  },
  R: () => ({
    contours: [
      stemHeavy(210, 92, capY(0), capY(1)),
      bowlOuter(530, 220, 245, capY(0.68), 1),
      bowlOuter(530, 145, 165, capY(0.68), 1).slice().reverse(),
      [
        { x: 330, y: capY(0.35) },
        { x: 430, y: capY(0.35) },
        { x: 720, y: capY(0) },
        { x: 620, y: capY(0) },
      ],
    ],
    advance: 860,
  }),
  S: () => {
    const a = cubicBez({ x: 720, y: capY(0.88) }, { x: 640, y: capY(1.05) }, { x: 320, y: capY(0.95) }, { x: 260, y: capY(0.78) }, 16);
    const b = cubicBez({ x: 260, y: capY(0.78) }, { x: 320, y: capY(0.55) }, { x: 660, y: capY(0.52) }, { x: 720, y: capY(0.32) }, 20);
    const c = cubicBez({ x: 720, y: capY(0.32) }, { x: 640, y: capY(0.02) }, { x: 300, y: capY(-0.02) }, { x: 240, y: capY(0.1) }, 16);
    const spine = [...a.slice(0, -1), ...b.slice(0, -1), ...c];
    return { contours: [spine], advance: 880 };
  },
  T: () => ({
    contours: [barThin(140, 680, capY(0.86), capY(0.96)), stemHeavy(410, 78, capY(0), capY(0.9))],
    advance: 760,
  }),
  U: () => ({
    contours: [
      stemHeavy(210, 88, capY(0.18), capY(1)),
      stemHeavy(640, 88, capY(0.18), capY(1)),
      cubicBez({ x: 210, y: capY(0.18) }, { x: 260, y: capY(0.02) }, { x: 590, y: capY(0.02) }, { x: 640, y: capY(0.18) }, 18),
    ],
    advance: 820,
  }),
  V: () => ({
    contours: [
      [
        { x: 400, y: capY(0) },
        { x: 470, y: capY(0) },
        { x: 720, y: capY(1) },
        { x: 620, y: capY(1) },
        { x: 400, y: capY(0.22) },
        { x: 180, y: capY(1) },
        { x: 80, y: capY(1) },
      ],
    ],
    advance: 780,
  }),
  W: () => ({
    contours: [
      [
        { x: 60, y: capY(1) },
        { x: 150, y: capY(1) },
        { x: 260, y: capY(0.2) },
        { x: 420, y: capY(0.72) },
        { x: 580, y: capY(0.2) },
        { x: 690, y: capY(1) },
        { x: 780, y: capY(1) },
        { x: 640, y: capY(0) },
        { x: 540, y: capY(0) },
        { x: 420, y: capY(0.5) },
        { x: 300, y: capY(0) },
        { x: 200, y: capY(0) },
      ],
    ],
    advance: 860,
  }),
  X: () => ({
    contours: [
      [
        { x: 160, y: capY(0) },
        { x: 240, y: capY(0) },
        { x: 420, y: capY(0.42) },
        { x: 600, y: capY(1) },
        { x: 680, y: capY(1) },
        { x: 500, y: capY(0.48) },
        { x: 700, y: capY(0) },
        { x: 620, y: capY(0) },
        { x: 420, y: capY(0.38) },
        { x: 220, y: capY(1) },
        { x: 140, y: capY(1) },
        { x: 340, y: capY(0.44) },
      ],
    ],
    advance: 840,
  }),
  Y: () => ({
    contours: [
      stemHeavy(400, 82, capY(0), capY(0.45)),
      [
        { x: 400, y: capY(0.42) },
        { x: 180, y: capY(1) },
        { x: 80, y: capY(1) },
        { x: 380, y: capY(0.48) },
        { x: 620, y: capY(1) },
        { x: 720, y: capY(1) },
      ],
    ],
    advance: 760,
  }),
  Z: () => ({
    contours: [
      barThin(160, 680, capY(0.86), capY(0.96)),
      barThin(160, 680, capY(0), capY(0.1)),
      [
        { x: 620, y: capY(0.88) },
        { x: 680, y: capY(0.78) },
        { x: 220, y: capY(0.12) },
        { x: 160, y: capY(0.22) },
      ],
    ],
    advance: 780,
  }),
  "0": () => ringO(260, 310, 130, 180),
  "1": () => ({
    contours: [stemHeavy(480, 78, capY(0), capY(1)), barThin(340, 540, capY(0.88), capY(0.98))],
    advance: 640,
  }),
  "2": () => ({
    contours: [
      barThin(160, 640, capY(0.86), capY(0.96)),
      cubicBez({ x: 600, y: capY(0.88) }, { x: 640, y: capY(0.55) }, { x: 300, y: capY(0.55) }, { x: 200, y: capY(0.2) }, 18),
      barThin(160, 620, capY(0), capY(0.1)),
    ],
    advance: 720,
  }),
  "3": () => ({
    contours: [
      cubicBez({ x: 220, y: capY(0.88) }, { x: 640, y: capY(0.82) }, { x: 620, y: capY(0.58) }, { x: 400, y: capY(0.52) }, 14),
      cubicBez({ x: 400, y: capY(0.52) }, { x: 660, y: capY(0.46) }, { x: 640, y: capY(0.12) }, { x: 220, y: capY(0.06) }, 16),
      barThin(180, 660, capY(0), capY(0.08)),
    ],
    advance: 740,
  }),
  "4": () => ({
    contours: [
      stemHeavy(600, 86, capY(0), capY(0.65)),
      barThin(140, 620, capY(0.34), capY(0.44)),
      [
        { x: 610, y: capY(0.34) },
        { x: 610, y: capY(1) },
        { x: 520, y: capY(1) },
        { x: 520, y: capY(0.44) },
      ],
    ],
    advance: 780,
  }),
  "5": () => ({
    contours: [
      barThin(200, 660, capY(0.86), capY(0.96)),
      barThin(200, 580, capY(0.5), capY(0.6)),
      [
        { x: 220, y: capY(0.56) },
        { x: 620, y: capY(0.48) },
        { x: 600, y: capY(0.06) },
        { x: 200, y: capY(0.08) },
        { x: 200, y: capY(0.18) },
        { x: 520, y: capY(0.16) },
        { x: 520, y: capY(0.4) },
      ],
    ],
    advance: 740,
  }),
  "6": () => ({
    contours: [
      cubicBez({ x: 520, y: capY(0.2) }, { x: 320, y: capY(-0.05) }, { x: 200, y: capY(0.25) }, { x: 200, y: capY(0.55) }, 20).concat(
        cubicBez({ x: 200, y: capY(0.55) }, { x: 240, y: capY(0.95) }, { x: 540, y: capY(0.92) }, { x: 580, y: capY(0.62) }, 18).slice(1),
      ),
    ],
    advance: 780,
  }),
  "7": () => ({
    contours: [
      barThin(160, 680, capY(0.86), capY(0.96)),
      [
        { x: 220, y: capY(0.88) },
        { x: 640, y: capY(0.88) },
        { x: 320, y: capY(0) },
        { x: 240, y: capY(0) },
      ],
    ],
    advance: 720,
  }),
  "8": () => ({
    contours: [
      bowlOuter(480, 210, 240, capY(0.72), 1),
      bowlOuter(480, 130, 165, capY(0.72), 1).slice().reverse(),
      bowlOuter(480, 210, 235, capY(0.3), -1),
      bowlOuter(480, 130, 160, capY(0.3), -1).slice().reverse(),
    ],
    advance: 820,
  }),
  "9": () => ({
    contours: [
      cubicBez({ x: 280, y: capY(0.78) }, { x: 560, y: capY(1.02) }, { x: 620, y: capY(0.65) }, { x: 620, y: capY(0.35) }, 20).concat(
        cubicBez({ x: 620, y: capY(0.35) }, { x: 560, y: capY(0.05) }, { x: 300, y: capY(0.05) }, { x: 240, y: capY(0.32) }, 18).slice(1),
      ),
    ],
    advance: 780,
  }),
  ".": () => ({ contours: [rectLoop(380, capY(0), 90, 90)], advance: 420 }),
  ",": () => ({
    contours: [
      [
        { x: 400, y: capY(0) },
        { x: 470, y: capY(0) },
        { x: 420, y: capY(-0.12) },
      ],
    ],
    advance: 420,
  }),
  "!": () => ({
    contours: [stemHeavy(430, 78, capY(0.18), capY(1)), rectLoop(385, capY(0), 90, 90)],
    advance: 520,
  }),
  "?": () => ({
    contours: [
      cubicBez({ x: 260, y: capY(0.78) }, { x: 520, y: capY(1.02) }, { x: 600, y: capY(0.78) }, { x: 520, y: capY(0.55) }, 14),
      stemHeavy(480, 70, capY(0), capY(0.35)),
      rectLoop(435, capY(0), 90, 90),
    ],
    advance: 680,
  }),
  "-": () => ({ contours: [barThin(220, 620, capY(0.44), capY(0.5))], advance: 640 }),
  _: () => ({ contours: [barThin(120, 720, capY(-0.06), capY(0.02))], advance: 760 }),
  ":": () => ({
    contours: [rectLoop(390, capY(0.62), 90, 90), rectLoop(390, capY(0.08), 90, 90)],
    advance: 520,
  }),
  ";": () => ({
    contours: [
      rectLoop(390, capY(0.62), 90, 90),
      [
        { x: 400, y: capY(0.08) },
        { x: 470, y: capY(0.08) },
        { x: 420, y: capY(-0.08) },
      ],
    ],
    advance: 520,
  }),
  "'": () => ({ contours: [rectLoop(430, capY(0.74), 70, 200)], advance: 420 }),
  '"': () => ({
    contours: [rectLoop(340, capY(0.74), 70, 200), rectLoop(480, capY(0.74), 70, 200)],
    advance: 620,
  }),
  "(": () => parenLeft(),
  ")": () => {
    const g = parenLeft();
    return { contours: mirrorContoursX(g.contours, 1040), advance: g.advance };
  },
  "[": () => bracketLeft(),
  "]": () => {
    const g = bracketLeft();
    return { contours: mirrorContoursX(g.contours, 840), advance: g.advance };
  },
  space: () => ({ contours: [], advance: 380 }),
};

function blockGlyph(ch: string): GlyphOutline {
  const code = ch.charCodeAt(0) % 7;
  const w = 520 + code * 10;
  return {
    contours: [rectLoop(500 - w / 2, capY(0), w, capY(0.72) - capY(0))],
    advance: w + 200,
  };
}

function lowercaseFromUpper(ch: string): GlyphOutline {
  const u = ch.toUpperCase();
  const g = GLYPH_BUILDERS[u]!();
  const ox = 420;
  const base = capY(0);
  const scaled = g.contours.map((loop) =>
    loop.map((p) => ({
      x: ox + (p.x - ox) * 0.9,
      y: base + (p.y - base) * 0.68,
    })),
  );
  return { contours: scaled, advance: g.advance * 0.9 };
}

export function getGlyphOutline(ch: string): GlyphOutline {
  if (ch === " ") return GLYPH_BUILDERS.space();
  if (/[a-z]/.test(ch)) {
    const u = ch.toUpperCase();
    if (GLYPH_BUILDERS[u]) return lowercaseFromUpper(ch);
    return blockGlyph(ch);
  }
  const g = GLYPH_BUILDERS[ch];
  if (g) return g();
  return blockGlyph(ch);
}

export function estimateTextWidth(text: string, letterSpacingEmu: number): number {
  let w = 0;
  for (let i = 0; i < text.length; i++) {
    w += getGlyphOutline(text[i] ?? " ").advance + letterSpacingEmu;
  }
  return w;
}
