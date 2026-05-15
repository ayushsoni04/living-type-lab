"use client";

import { AXIS_REGISTRY, type AxisId } from "@/types/axes";
import { useEditorStore } from "@/store/editorStore";

export function AxisSlider({ id }: { id: AxisId }) {
  const meta = AXIS_REGISTRY[id];
  const value = useEditorStore((s) => s.axes[id]);
  const setAxis = useEditorStore((s) => s.setAxis);

  return (
    <label className="flex flex-col gap-1.5 text-[11px] text-white/55">
      <div className="flex items-center justify-between gap-2">
        <span className="text-white/75">{meta.label}</span>
        <span className="tabular-nums text-cyan-200/80">{value.toFixed(3)}</span>
      </div>
      <input
        type="range"
        min={meta.min}
        max={meta.max}
        step={meta.step}
        value={value}
        onChange={(e) => setAxis(id, Number.parseFloat(e.target.value))}
        className="h-1 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-cyan-400"
      />
    </label>
  );
}
