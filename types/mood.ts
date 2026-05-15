import type { AxisState } from "./axes";
import { defaultAxes } from "./axes";

export const MOODS = [
  "aggressive",
  "calm",
  "mechanical",
  "alien",
  "liquid",
  "chaotic",
  "dreamlike",
  "industrial",
  "glitch",
  "organic",
] as const;

export type MoodId = (typeof MOODS)[number];

export type MoodProfile = {
  id: MoodId;
  label: string;
  axes: Partial<AxisState>;
  motion: {
    speed: number;
    breathing: number;
    pulse: number;
    chaos: number;
    aberration: number;
    glow: number;
    scanlines: number;
  };
};

export const MOOD_REGISTRY: Record<MoodId, MoodProfile> = {
  aggressive: {
    id: "aggressive",
    label: "Aggressive",
    axes: {
      weight: 0.82,
      contrast: 0.95,
      tension: 0.9,
      edgeSharpness: 0.92,
      chaos: 0.22,
      slant: 0.08,
      fragmentation: 0.12,
    },
    motion: { speed: 1.65, breathing: 0.35, pulse: 0.55, chaos: 0.25, aberration: 0.08, glow: 0.15, scanlines: 0.2 },
  },
  calm: {
    id: "calm",
    label: "Calm",
    axes: {
      weight: 0.42,
      organicFlow: 0.55,
      wave: 0.08,
      chaos: 0.02,
      noise: 0.04,
    },
    motion: { speed: 0.55, breathing: 0.65, pulse: 0.12, chaos: 0.02, aberration: 0.02, glow: 0.08, scanlines: 0 },
  },
  mechanical: {
    id: "mechanical",
    label: "Mechanical",
    axes: {
      edgeSharpness: 0.95,
      organicFlow: 0.05,
      wave: 0,
      slant: 0,
      pixelDrift: 0.02,
    },
    motion: { speed: 1, breathing: 0.1, pulse: 0.2, chaos: 0.04, aberration: 0.04, glow: 0.05, scanlines: 0.45 },
  },
  alien: {
    id: "alien",
    label: "Alien",
    axes: {
      distortion: 0.55,
      organicFlow: 0.75,
      wave: 0.45,
      contrast: 0.55,
      pixelDrift: 0.22,
    },
    motion: { speed: 0.85, breathing: 0.4, pulse: 0.35, chaos: 0.18, aberration: 0.22, glow: 0.45, scanlines: 0.15 },
  },
  liquid: {
    id: "liquid",
    label: "Liquid",
    axes: {
      melt: 0.55,
      wave: 0.65,
      elasticity: 0.85,
      edgeSharpness: 0.25,
      organicFlow: 0.7,
    },
    motion: { speed: 1.1, breathing: 0.55, pulse: 0.45, chaos: 0.08, aberration: 0.12, glow: 0.35, scanlines: 0 },
  },
  chaotic: {
    id: "chaotic",
    label: "Chaotic",
    axes: {
      chaos: 0.75,
      noise: 0.55,
      fragmentation: 0.35,
      distortion: 0.55,
      pulse: 0.55,
    },
    motion: { speed: 1.45, breathing: 0.25, pulse: 0.65, chaos: 0.85, aberration: 0.18, glow: 0.25, scanlines: 0.35 },
  },
  dreamlike: {
    id: "dreamlike",
    label: "Dreamlike",
    axes: {
      organicFlow: 0.85,
      melt: 0.25,
      wave: 0.35,
      contrast: 0.45,
      gravity: 0.08,
    },
    motion: { speed: 0.45, breathing: 0.85, pulse: 0.18, chaos: 0.1, aberration: 0.28, glow: 0.55, scanlines: 0.05 },
  },
  industrial: {
    id: "industrial",
    label: "Industrial",
    axes: {
      weight: 0.7,
      compression: 0.65,
      contrast: 0.8,
      tension: 0.75,
      edgeSharpness: 0.88,
    },
    motion: { speed: 0.9, breathing: 0.2, pulse: 0.25, chaos: 0.06, aberration: 0.05, glow: 0.12, scanlines: 0.55 },
  },
  glitch: {
    id: "glitch",
    label: "Glitch",
    axes: {
      pixelDrift: 0.72,
      fragmentation: 0.45,
      chaos: 0.45,
      distortion: 0.42,
    },
    motion: { speed: 1.25, breathing: 0.15, pulse: 0.55, chaos: 0.65, aberration: 0.35, glow: 0.22, scanlines: 0.7 },
  },
  organic: {
    id: "organic",
    label: "Organic",
    axes: {
      organicFlow: 0.8,
      elasticity: 0.72,
      noise: 0.22,
      wave: 0.38,
      edgeSharpness: 0.35,
    },
    motion: { speed: 0.95, breathing: 0.75, pulse: 0.32, chaos: 0.12, aberration: 0.1, glow: 0.28, scanlines: 0 },
  },
};

export function mergeMoodAxes(mood: MoodId): AxisState {
  const base = defaultAxes();
  const p = MOOD_REGISTRY[mood].axes;
  for (const k of Object.keys(p) as (keyof AxisState)[]) {
    if (p[k] !== undefined) base[k] = p[k]!;
  }
  return base;
}
