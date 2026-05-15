"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { TypographyLabCanvas } from "@/components/canvas/TypographyLabCanvas";
import { LeftSidebar } from "@/components/editor/LeftSidebar";
import { RightSidebar } from "@/components/editor/RightSidebar";
import { useEditorStore } from "@/store/editorStore";
import { layoutLinesEmu, cellMetrics } from "@/font-engine/layoutText";
import { canvasToPngBlob, downloadBlob } from "@/export/png";
import { downloadTtf } from "@/export/ttf";
import { downloadVariableDescriptorJson } from "@/export/variable";
import { recordCanvasMp4 } from "@/export/mp4";
import { glyphToSvgPath } from "@/export/svg";
import { kernPair } from "@/font-engine/kerning";

export function EditorShell() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 960, h: 560 });
  const hiddenCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const setPointer = useEditorStore((s) => s.setPointer);
  const setPointerVelocity = useEditorStore((s) => s.setPointerVelocity);
  const setHoveredChar = useEditorStore((s) => s.setHoveredChar);
  const setPan = useEditorStore((s) => s.setPan);
  const pan = useEditorStore((s) => s.pan);
  const zoom = useEditorStore((s) => s.zoom);
  const text = useEditorStore((s) => s.text);
  const letterSpacing = useEditorStore((s) => s.letterSpacing);
  const axes = useEditorStore((s) => s.axes);
  const exportAxesJson = useEditorStore((s) => s.exportAxesJson);

  const dragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0, panX: 0, panY: 0 });

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect();
      setSize({ w: Math.max(320, Math.floor(r.width)), h: Math.max(380, Math.floor(r.height)) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const lastPtr = useRef({ x: 0, y: 0, t: 0 });

  const pickHoveredCharIndex = useCallback(
    (fx: number, fyFontUp: number) => {
      const { lines, maxLineWidth } = layoutLinesEmu(text, letterSpacing);
      let best = Infinity;
      let bestIdx: number | null = null;
      for (let li = 0; li < lines.length; li++) {
        const row = lines[li]!;
        for (const cell of row) {
          const { cx, cy } = cellMetrics(lines, maxLineWidth, li, cell);
          const d = (fx - cx) ** 2 + (fyFontUp - cy) ** 2;
          if (d < best) {
            best = d;
            bestIdx = cell.index;
          }
        }
      }
      return best < 140_000 ? bestIdx : null;
    },
    [letterSpacing, text],
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      const mx = e.clientX - rect.left - rect.width / 2;
      const my = e.clientY - rect.top - rect.height / 2;
      const fx = (mx - pan.x) / zoom;
      const fyDraw = (my - pan.y) / zoom;
      const fyFontUp = -fyDraw;
      setPointer({ x: fx, y: fyFontUp });

      const now = performance.now();
      const dt = Math.max(8, now - lastPtr.current.t);
      const vx = ((fx - lastPtr.current.x) / dt) * 1000 * 0.06;
      const vy = ((fyFontUp - lastPtr.current.y) / dt) * 1000 * 0.06;
      lastPtr.current = { x: fx, y: fyFontUp, t: now };
      setPointerVelocity({ x: vx, y: vy });

      setHoveredChar(pickHoveredCharIndex(fx, fyFontUp));

      if (dragging.current) {
        setPan({
          x: dragStart.current.panX + (e.clientX - dragStart.current.x),
          y: dragStart.current.panY + (e.clientY - dragStart.current.y),
        });
      }
    },
    [pan.x, pan.y, pickHoveredCharIndex, setHoveredChar, setPan, setPointer, setPointerVelocity, zoom],
  );

  const exportSvgStatic = () => {
    let x = 40;
    const y = 320;
    const flat = text.split("\n").join("");
    const parts: string[] = [];
    let prev = "";
    for (const ch of flat) {
      if (prev) x += kernPair(prev, ch);
      const { d, advance } = glyphToSvgPath(ch, axes, x, y);
      if (ch !== " ") parts.push(`<path d="${d}"/>`);
      x += advance;
      prev = ch;
    }
    const svg = `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="1200" height="640" viewBox="0 0 1200 640" fill="#eceff4">${parts.join("")}</svg>`;
    downloadBlob(new Blob([svg], { type: "image/svg+xml" }), "living-organ-static.svg");
  };

  const exportPng = async () => {
    const c = hiddenCanvasRef.current;
    if (!c) return;
    const b = await canvasToPngBlob(c);
    if (b) downloadBlob(b, "living-organ-frame.png");
  };

  return (
    <div className="flex h-[calc(100dvh-0px)] min-h-[640px] w-full flex-col gap-3 p-3 md:flex-row md:gap-4 md:p-5">
      <LeftSidebar />
      <motion.div
        className="relative flex min-h-[420px] min-w-0 flex-1 flex-col rounded-3xl border border-white/10 bg-gradient-to-br from-neutral-950/80 via-neutral-900/70 to-black/90 p-3 shadow-[0_0_80px_rgba(120,200,255,0.06)] backdrop-blur-xl"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-white/55">
          <span className="tracking-[0.25em] text-[10px] uppercase">Living type system</span>
          <div className="flex flex-wrap gap-2">
            <ToolbarBtn label="PNG" onClick={() => void exportPng()} />
            <ToolbarBtn label="SVG" onClick={exportSvgStatic} />
            <ToolbarBtn label="TTF" onClick={() => downloadTtf(axes)} />
            <ToolbarBtn label="Var JSON" onClick={downloadVariableDescriptorJson} />
            <ToolbarBtn
              label="Preset JSON"
              onClick={() =>
                downloadBlob(new Blob([exportAxesJson()], { type: "application/json" }), "living-organ-preset.json")
              }
            />
            <ToolbarBtn
              label="WebM"
              onClick={() => {
                const c = hiddenCanvasRef.current;
                if (c) void recordCanvasMp4(c, 4000, "living-organ-motion.webm");
              }}
            />
          </div>
        </div>
        <div
          ref={stageRef}
          className="relative min-h-0 flex-1 overflow-hidden rounded-2xl border border-white/5 bg-black/40"
          onPointerMove={onPointerMove}
          onPointerLeave={() => {
            setPointer(null);
            setHoveredChar(null);
            dragging.current = false;
          }}
          onPointerDown={(e) => {
            if (e.button === 1 || e.altKey || e.metaKey) {
              dragging.current = true;
              (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
              dragStart.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
            }
          }}
          onPointerUp={(e) => {
            dragging.current = false;
            try {
              (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
            } catch {
              /* noop */
            }
          }}
          onWheel={(e) => {
            e.preventDefault();
            const dz = Math.exp(-e.deltaY * 0.001);
            const z = useEditorStore.getState().zoom;
            useEditorStore.getState().setZoom(z * dz);
          }}
        >
          <TypographyLabCanvas
            width={size.w}
            height={size.h}
            onFrameCanvas={(ctx) => {
              hiddenCanvasRef.current = ctx.canvas;
            }}
          />
        </div>
        <p className="mt-2 text-[10px] text-white/35">
          Pan: ⌥ drag or middle mouse · Zoom: scroll · Motion exports as WebM (VP9 when supported)
        </p>
      </motion.div>
      <RightSidebar />
    </div>
  );
}

function ToolbarBtn({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-[10px] font-medium tracking-wide text-white/80 transition hover:border-cyan-400/40 hover:text-white"
    >
      {label}
    </button>
  );
}
