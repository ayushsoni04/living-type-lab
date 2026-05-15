/** Original axis set — procedural modulation only (no third-party glyph data). */

export const AXIS_IDS = [
  "weight",
  "width",
  "contrast",
  "slant",
  "noise",
  "distortion",
  "tension",
  "organicFlow",
  "pulse",
  "edgeSharpness",
  "compression",
  "chaos",
  "gravity",
  "elasticity",
  "melt",
  "wave",
  "pixelDrift",
  "fragmentation",
] as const;

export type AxisId = (typeof AXIS_IDS)[number];

export type AxisMeta = {
  id: AxisId;
  label: string;
  min: number;
  max: number;
  default: number;
  /** UI curve: easier control in 0–1 normalized feel */
  step: number;
};

export const AXIS_REGISTRY: Record<AxisId, AxisMeta> = {
  weight: { id: "weight", label: "Weight", min: 0, max: 1, default: 0.55, step: 0.005 },
  width: { id: "width", label: "Width", min: 0.55, max: 1.45, default: 1, step: 0.005 },
  contrast: { id: "contrast", label: "Contrast", min: 0, max: 1, default: 0.72, step: 0.005 },
  slant: { id: "slant", label: "Slant", min: -0.22, max: 0.22, default: 0, step: 0.002 },
  noise: { id: "noise", label: "Noise", min: 0, max: 1, default: 0.12, step: 0.005 },
  distortion: { id: "distortion", label: "Distortion", min: 0, max: 1, default: 0.18, step: 0.005 },
  tension: { id: "tension", label: "Tension", min: 0, max: 1, default: 0.45, step: 0.005 },
  organicFlow: { id: "organicFlow", label: "Organic flow", min: 0, max: 1, default: 0.2, step: 0.005 },
  pulse: { id: "pulse", label: "Pulse", min: 0, max: 1, default: 0.25, step: 0.005 },
  edgeSharpness: {
    id: "edgeSharpness",
    label: "Edge sharpness",
    min: 0,
    max: 1,
    default: 0.65,
    step: 0.005,
  },
  compression: { id: "compression", label: "Compression", min: 0, max: 1, default: 0.35, step: 0.005 },
  chaos: { id: "chaos", label: "Chaos", min: 0, max: 1, default: 0.08, step: 0.005 },
  gravity: { id: "gravity", label: "Gravity", min: 0, max: 1, default: 0.15, step: 0.005 },
  elasticity: { id: "elasticity", label: "Elasticity", min: 0, max: 1, default: 0.35, step: 0.005 },
  melt: { id: "melt", label: "Melt", min: 0, max: 1, default: 0, step: 0.005 },
  wave: { id: "wave", label: "Wave", min: 0, max: 1, default: 0.12, step: 0.005 },
  pixelDrift: { id: "pixelDrift", label: "Pixel drift", min: 0, max: 1, default: 0.06, step: 0.005 },
  fragmentation: { id: "fragmentation", label: "Fragmentation", min: 0, max: 1, default: 0, step: 0.005 },
};

export type AxisState = Record<AxisId, number>;

export function defaultAxes(): AxisState {
  const a = {} as AxisState;
  for (const id of AXIS_IDS) a[id] = AXIS_REGISTRY[id].default;
  return a;
}
