import { AXIS_REGISTRY, AXIS_IDS, type AxisId } from "@/types/axes";

export type VariableFontDescriptor = {
  version: 1;
  familyName: string;
  axes: Array<{
    tag: string;
    id: AxisId;
    min: number;
    max: number;
    default: number;
  }>;
  /** Suggested external build: masters at axis extremes as static TTF snapshots */
  masters: { label: string; instance: Record<AxisId, number> }[];
  note: string;
};

export function buildVariableDescriptor(): VariableFontDescriptor {
  return {
    version: 1,
    familyName: "Living Organ",
    axes: AXIS_IDS.map((id) => ({
      tag: tagFromId(id),
      id,
      min: AXIS_REGISTRY[id].min,
      max: AXIS_REGISTRY[id].max,
      default: AXIS_REGISTRY[id].default,
    })),
    masters: [
      { label: "default", instance: Object.fromEntries(AXIS_IDS.map((id) => [id, AXIS_REGISTRY[id].default])) as Record<AxisId, number> },
      { label: "thin-wide", instance: mergeAxis({ weight: 0.2, width: 1.35 }) },
      { label: "black-narrow", instance: mergeAxis({ weight: 0.95, width: 0.65 }) },
    ],
    note:
      "OpenType variable tables (fvar/gvar) require a desktop toolchain (e.g. fontmake, fontTools) merging exported static masters. This descriptor captures axis semantics for that pipeline.",
  };
}

function mergeAxis(partial: Partial<Record<AxisId, number>>): Record<AxisId, number> {
  const out = Object.fromEntries(AXIS_IDS.map((id) => [id, AXIS_REGISTRY[id].default])) as Record<AxisId, number>;
  for (const k of Object.keys(partial) as AxisId[]) {
    if (partial[k] !== undefined) out[k] = partial[k]!;
  }
  return out;
}

function tagFromId(id: AxisId): string {
  const map: Partial<Record<AxisId, string>> = {
    weight: "wght",
    width: "wdth",
    slant: "slnt",
    contrast: "CONT",
    noise: "NOIS",
    distortion: "DIST",
    tension: "TENS",
    organicFlow: "OFLW",
    pulse: "PULS",
    edgeSharpness: "EDGE",
    compression: "COMP",
    chaos: "CHAO",
    gravity: "GRVT",
    elasticity: "ELAS",
    melt: "MELT",
    wave: "WAVE",
    pixelDrift: "PXDR",
    fragmentation: "FRAG",
  };
  return map[id] ?? id.slice(0, 4).toUpperCase();
}

export function downloadVariableDescriptorJson() {
  const desc = buildVariableDescriptor();
  const blob = new Blob([JSON.stringify(desc, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "living-organ-variable-descriptor.json";
  a.click();
  URL.revokeObjectURL(url);
}
