"use client";

import { create } from "zustand";
import {
  AXIS_IDS,
  AXIS_REGISTRY,
  defaultAxes,
  type AxisId,
  type AxisState,
} from "@/types/axes";
import type { BehaviorFlags, Layer, RenderPostFX, TimelineState } from "@/types/editor";
import { MOOD_REGISTRY, mergeMoodAxes, type MoodId } from "@/types/mood";
import type { Vec2 } from "@/font-engine/math";

export type AllBehaviors = Required<BehaviorFlags>;

export type EditorStore = {
  text: string;
  axes: AxisState;
  mood: MoodId;
  motionFromMood: (typeof MOOD_REGISTRY)[MoodId]["motion"];
  layers: Layer[];
  activeLayerId: string;
  behaviors: AllBehaviors;
  postFx: RenderPostFX;
  pointer: Vec2 | null;
  pointerVelocity: Vec2;
  audioLevel: number;
  timeline: TimelineState;
  zoom: number;
  pan: Vec2;
  letterSpacing: number;
  hoveredCharIndex: number | null;
  presets: { id: string; name: string; data: AxisState }[];

  setText: (t: string) => void;
  setAxis: (id: AxisId, v: number) => void;
  randomizeAxes: (strength?: number) => void;
  setMood: (m: MoodId) => void;
  toggleBehavior: (id: keyof AllBehaviors) => void;
  setBehaviors: (b: Partial<BehaviorFlags>) => void;
  setPostFx: (p: Partial<RenderPostFX>) => void;
  setPointer: (p: Vec2 | null) => void;
  setPointerVelocity: (v: Vec2) => void;
  setAudioLevel: (n: number) => void;
  setZoom: (z: number) => void;
  setPan: (p: Vec2) => void;
  setLetterSpacing: (n: number) => void;
  setHoveredChar: (i: number | null) => void;
  savePreset: (name: string) => void;
  loadPreset: (id: string) => void;
  exportAxesJson: () => string;
};

const defaultBehaviors: AllBehaviors = {
  breathing: true,
  neuralPulse: true,
  liquidDistortion: true,
  magneticCursor: true,
  velocityWarp: true,
  noiseInjection: true,
  gravitySim: false,
  organicMutation: true,
  fragmentationFx: false,
  reactiveAudio: false,
  windPhysics: true,
  hoverInstability: true,
  timeDecay: false,
  digitalCorruption: false,
  cellularGrowth: false,
};

const defaultLayers: Layer[] = [
  {
    id: "layer-main",
    name: "Main",
    visible: true,
    locked: false,
    text: "ORGANIC TYPE\nLAB",
    blendMode: "lighter",
    opacity: 1,
  },
];

function createTimeline(): TimelineState {
  return {
    durationMs: 8000,
    loop: true,
    keyframes: [
      { id: "a", t: 0, axes: {} },
      { id: "b", t: 0.5, axes: { weight: 0.75, wave: 0.45 } },
    ],
    playhead: 0,
    playing: false,
  };
}

export const useEditorStore = create<EditorStore>((set, get) => ({
  text: defaultLayers[0]!.text,
  axes: defaultAxes(),
  mood: "organic",
  motionFromMood: MOOD_REGISTRY.organic.motion,
  layers: defaultLayers,
  activeLayerId: defaultLayers[0]!.id,
  behaviors: defaultBehaviors,
  postFx: {
    glow: 0.35,
    chromaticAberration: 0.08,
    scanlines: 0.12,
    motionBlur: 0.15,
    vignette: 0.45,
  },
  pointer: null,
  pointerVelocity: { x: 0, y: 0 },
  audioLevel: 0,
  timeline: createTimeline(),
  zoom: 1,
  pan: { x: 0, y: 0 },
  letterSpacing: 0,
  hoveredCharIndex: null,
  presets: [],

  setText: (t) => set({ text: t }),
  setAxis: (id, v) =>
    set((s) => {
      const m = AXIS_REGISTRY[id];
      const clamped = Math.min(Math.max(v, m.min), m.max);
      return { axes: { ...s.axes, [id]: clamped } };
    }),
  randomizeAxes: (strength = 0.35) =>
    set((s) => {
      const next = { ...s.axes };
      for (const id of AXIS_IDS) {
        const { min, max, default: d } = AXIS_REGISTRY[id];
        const jitter = (Math.random() - 0.5) * (max - min) * strength;
        next[id] = Math.min(max, Math.max(min, d + jitter));
      }
      return { axes: next };
    }),
  setMood: (m) => {
    const axes = mergeMoodAxes(m);
    set({
      mood: m,
      axes,
      motionFromMood: MOOD_REGISTRY[m].motion,
      postFx: {
        ...get().postFx,
        glow: MOOD_REGISTRY[m].motion.glow * 0.6 + 0.1,
        chromaticAberration: MOOD_REGISTRY[m].motion.aberration,
        scanlines: MOOD_REGISTRY[m].motion.scanlines,
      },
    });
  },
  toggleBehavior: (id) =>
    set((s) => ({ behaviors: { ...s.behaviors, [id]: !s.behaviors[id] } })),
  setBehaviors: (b) => set((s) => ({ behaviors: { ...s.behaviors, ...b } })),
  setPostFx: (p) => set((s) => ({ postFx: { ...s.postFx, ...p } })),
  setPointer: (p) => set({ pointer: p }),
  setPointerVelocity: (v) => set({ pointerVelocity: v }),
  setAudioLevel: (n) => set({ audioLevel: n }),
  setZoom: (z) => set({ zoom: Math.min(3, Math.max(0.25, z)) }),
  setPan: (p) => set({ pan: p }),
  setLetterSpacing: (n) => set({ letterSpacing: Math.max(-80, Math.min(400, n)) }),
  setHoveredChar: (i) => set({ hoveredCharIndex: i }),
  savePreset: (name) =>
    set((s) => {
      const id = `preset-${Date.now()}`;
      return { presets: [...s.presets, { id, name, data: { ...s.axes } }] };
    }),
  loadPreset: (id) => {
    const p = get().presets.find((x) => x.id === id);
    if (p) set({ axes: { ...p.data } });
  },
  exportAxesJson: () =>
    JSON.stringify(
      {
        mood: get().mood,
        axes: get().axes,
        behaviors: get().behaviors,
        postFx: get().postFx,
        letterSpacing: get().letterSpacing,
      },
      null,
      2,
    ),
}));
