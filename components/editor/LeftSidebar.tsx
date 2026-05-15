"use client";

import { motion } from "framer-motion";
import { MOODS, MOOD_REGISTRY } from "@/types/mood";
import { useEditorStore } from "@/store/editorStore";
import type { BehaviorId } from "@/types/editor";

const BEHAVIOR_LABELS: { id: BehaviorId; label: string }[] = [
  { id: "breathing", label: "Breathing" },
  { id: "neuralPulse", label: "Neural pulse" },
  { id: "liquidDistortion", label: "Liquid" },
  { id: "magneticCursor", label: "Magnetic cursor" },
  { id: "velocityWarp", label: "Velocity warp" },
  { id: "noiseInjection", label: "Noise" },
  { id: "gravitySim", label: "Gravity" },
  { id: "organicMutation", label: "Mutation" },
  { id: "fragmentationFx", label: "Fragment" },
  { id: "reactiveAudio", label: "Audio" },
  { id: "windPhysics", label: "Wind" },
  { id: "hoverInstability", label: "Hover" },
  { id: "timeDecay", label: "Decay" },
  { id: "digitalCorruption", label: "Glitch" },
  { id: "cellularGrowth", label: "Growth" },
];

export function LeftSidebar() {
  const text = useEditorStore((s) => s.text);
  const setText = useEditorStore((s) => s.setText);
  const mood = useEditorStore((s) => s.mood);
  const setMood = useEditorStore((s) => s.setMood);
  const behaviors = useEditorStore((s) => s.behaviors);
  const toggleBehavior = useEditorStore((s) => s.toggleBehavior);
  const randomizeAxes = useEditorStore((s) => s.randomizeAxes);
  const savePreset = useEditorStore((s) => s.savePreset);
  const presets = useEditorStore((s) => s.presets);
  const loadPreset = useEditorStore((s) => s.loadPreset);
  const setBehaviors = useEditorStore((s) => s.setBehaviors);

  return (
    <motion.aside
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
      className="flex w-full shrink-0 flex-col gap-4 rounded-3xl border border-white/10 bg-black/50 p-4 backdrop-blur-2xl md:w-72"
    >
      <header>
        <p className="text-[10px] font-semibold uppercase tracking-[0.35em] text-cyan-200/70">
          Organism
        </p>
        <h1 className="mt-1 text-lg font-light text-white/90">Living Type Lab</h1>
        <p className="mt-2 text-[11px] leading-relaxed text-white/45">
          Original procedural variable geometry — not derived from third-party font outlines. EXPOSURE.zip is
          third-party and all-rights-reserved; this engine only echoes abstract brutalist display energy.
        </p>
      </header>

      <section className="space-y-2">
        <label className="text-[10px] uppercase tracking-wider text-white/40">Typography</label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={4}
          className="w-full resize-none rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white/90 outline-none ring-cyan-400/30 placeholder:text-white/25 focus:ring-2"
          spellCheck={false}
        />
      </section>

      <section className="space-y-2">
        <label className="text-[10px] uppercase tracking-wider text-white/40">Mood engine</label>
        <div className="flex flex-wrap gap-2">
          {MOODS.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMood(m)}
              className={`rounded-full border px-2 py-1 text-[10px] font-medium transition ${
                mood === m
                  ? "border-cyan-400/60 bg-cyan-500/15 text-cyan-100"
                  : "border-white/10 bg-white/5 text-white/60 hover:border-white/25"
              }`}
            >
              {MOOD_REGISTRY[m].label}
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-[10px] uppercase tracking-wider text-white/40">Behaviors</label>
          <button
            type="button"
            onClick={() =>
              setBehaviors(
                Object.fromEntries(BEHAVIOR_LABELS.map(({ id }) => [id, true])) as Partial<
                  Record<BehaviorId, boolean>
                >,
              )
            }
            className="text-[9px] text-cyan-300/70 hover:text-cyan-200"
          >
            all on
          </button>
        </div>
        <div className="grid max-h-48 grid-cols-2 gap-1.5 overflow-y-auto pr-1 text-[10px]">
          {BEHAVIOR_LABELS.map(({ id, label }) => (
            <label key={id} className="flex cursor-pointer items-center gap-2 text-white/60">
              <input
                type="checkbox"
                checked={behaviors[id]}
                onChange={() => toggleBehavior(id)}
                className="rounded border-white/20 bg-black/40"
              />
              {label}
            </label>
          ))}
        </div>
      </section>

      <section className="space-y-2">
        <label className="text-[10px] uppercase tracking-wider text-white/40">Presets</label>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => randomizeAxes(0.4)}
            className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-[10px] text-white/75"
          >
            Randomize
          </button>
          <button
            type="button"
            onClick={() => savePreset(`Preset ${presets.length + 1}`)}
            className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-[10px] text-white/75"
          >
            Save axes
          </button>
        </div>
        {presets.length > 0 && (
          <ul className="max-h-24 space-y-1 overflow-y-auto text-[10px] text-white/55">
            {presets.map((p) => (
              <li key={p.id}>
                <button type="button" className="hover:text-cyan-200" onClick={() => loadPreset(p.id)}>
                  {p.name}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </motion.aside>
  );
}
