"use client";

import { motion } from "framer-motion";
import { AXIS_IDS } from "@/types/axes";
import { AxisSlider } from "@/components/editor/AxisSlider";
import { useEditorStore } from "@/store/editorStore";
import { useEffect, useRef } from "react";

export function RightSidebar() {
  const postFx = useEditorStore((s) => s.postFx);
  const setPostFx = useEditorStore((s) => s.setPostFx);
  const letterSpacing = useEditorStore((s) => s.letterSpacing);
  const setLetterSpacing = useEditorStore((s) => s.setLetterSpacing);
  const timeline = useEditorStore((s) => s.timeline);
  const audioLevel = useEditorStore((s) => s.audioLevel);
  const setAudioLevel = useEditorStore((s) => s.setAudioLevel);
  const behaviors = useEditorStore((s) => s.behaviors);

  const audioCtx = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const raf = useRef<number>(0);

  useEffect(() => {
    if (!behaviors.reactiveAudio) {
      audioCtx.current?.close();
      audioCtx.current = null;
      analyserRef.current = null;
      cancelAnimationFrame(raf.current);
      return;
    }

    let alive = true;
    void (async () => {
      try {
        const ctx = new AudioContext();
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (!alive) return;
        const src = ctx.createMediaStreamSource(stream);
        const an = ctx.createAnalyser();
        an.fftSize = 256;
        src.connect(an);
        audioCtx.current = ctx;
        analyserRef.current = an;
        const data = new Uint8Array(an.frequencyBinCount);
        const tick = () => {
          if (!analyserRef.current) return;
          analyserRef.current.getByteFrequencyData(data);
          let s = 0;
          for (let i = 0; i < data.length; i++) s += data[i]!;
          const norm = s / (data.length * 255);
          setAudioLevel(norm);
          raf.current = requestAnimationFrame(tick);
        };
        tick();
      } catch {
        setAudioLevel(0);
      }
    })();

    return () => {
      alive = false;
      cancelAnimationFrame(raf.current);
      void audioCtx.current?.close();
    };
  }, [behaviors.reactiveAudio, setAudioLevel]);

  return (
    <motion.aside
      initial={{ opacity: 0, x: 12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
      className="flex max-h-[calc(100dvh-2rem)] w-full shrink-0 flex-col gap-4 overflow-hidden rounded-3xl border border-white/10 bg-black/50 p-4 backdrop-blur-2xl md:w-96"
    >
      <header className="shrink-0">
        <p className="text-[10px] font-semibold uppercase tracking-[0.35em] text-violet-200/70">Axes</p>
        <p className="mt-1 text-[11px] text-white/45">Inference-grade controls with spring smoothing</p>
      </header>

      <section className="grid shrink-0 grid-cols-2 gap-3 text-[10px] text-white/55">
        <label className="col-span-2 flex flex-col gap-1">
          <span className="text-white/40">Letter spacing (UPM)</span>
          <input
            type="range"
            min={-40}
            max={240}
            value={letterSpacing}
            onChange={(e) => setLetterSpacing(Number.parseInt(e.target.value, 10))}
            className="h-1 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-violet-400"
          />
        </label>
        <label className="flex flex-col gap-1">
          Glow
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={postFx.glow}
            onChange={(e) => setPostFx({ glow: Number.parseFloat(e.target.value) })}
            className="h-1 w-full accent-violet-400"
          />
        </label>
        <label className="flex flex-col gap-1">
          Aberration
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={postFx.chromaticAberration}
            onChange={(e) => setPostFx({ chromaticAberration: Number.parseFloat(e.target.value) })}
            className="h-1 w-full accent-violet-400"
          />
        </label>
        <label className="flex flex-col gap-1">
          Scanlines
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={postFx.scanlines}
            onChange={(e) => setPostFx({ scanlines: Number.parseFloat(e.target.value) })}
            className="h-1 w-full accent-violet-400"
          />
        </label>
        <label className="flex flex-col gap-1">
          Vignette
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={postFx.vignette}
            onChange={(e) => setPostFx({ vignette: Number.parseFloat(e.target.value) })}
            className="h-1 w-full accent-violet-400"
          />
        </label>
      </section>

      {behaviors.reactiveAudio && (
        <div className="shrink-0 rounded-xl border border-white/10 bg-white/5 px-2 py-2 text-[10px] text-white/50">
          Mic reactor · level {audioLevel.toFixed(2)}
        </div>
      )}

      <section className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
        {AXIS_IDS.map((id) => (
          <AxisSlider key={id} id={id} />
        ))}
      </section>

      <footer className="shrink-0 rounded-xl border border-dashed border-white/10 p-2 text-[10px] text-white/35">
        Timeline scaffold · {timeline.keyframes.length} keys · playhead {(timeline.playhead * 100).toFixed(0)}%
      </footer>
    </motion.aside>
  );
}
