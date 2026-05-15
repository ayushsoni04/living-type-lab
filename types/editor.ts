import type { AxisId } from "./axes";

export type BehaviorId =
  | "breathing"
  | "neuralPulse"
  | "liquidDistortion"
  | "magneticCursor"
  | "velocityWarp"
  | "noiseInjection"
  | "gravitySim"
  | "organicMutation"
  | "fragmentationFx"
  | "reactiveAudio"
  | "windPhysics"
  | "hoverInstability"
  | "timeDecay"
  | "digitalCorruption"
  | "cellularGrowth";

export type BehaviorFlags = Partial<Record<BehaviorId, boolean>>;

export type Keyframe = {
  id: string;
  t: number; // 0–1 along timeline
  axes: Partial<Record<AxisId, number>>;
};

export type TimelineState = {
  durationMs: number;
  loop: boolean;
  keyframes: Keyframe[];
  playhead: number; // 0–1
  playing: boolean;
};

export type RenderPostFX = {
  glow: number;
  chromaticAberration: number;
  scanlines: number;
  motionBlur: number; // sim via trail strength 0–1
  vignette: number;
};

export type Layer = {
  id: string;
  name: string;
  visible: boolean;
  locked: boolean;
  text: string;
  blendMode: GlobalCompositeOperation;
  opacity: number;
};
