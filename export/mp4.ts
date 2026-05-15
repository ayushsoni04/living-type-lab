"use client";

export async function recordCanvasMp4(
  canvas: HTMLCanvasElement,
  durationMs: number,
  filename = "living-type-animation.webm",
): Promise<void> {
  const stream = canvas.captureStream(60);
  const mime = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
    ? "video/webm;codecs=vp9"
    : "video/webm";
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 8_000_000 });
  const chunks: BlobPart[] = [];
  rec.ondataavailable = (e) => chunks.push(e.data);
  const done = new Promise<void>((resolve) => {
    rec.onstop = () => resolve();
  });
  rec.start();
  await new Promise((r) => setTimeout(r, durationMs));
  rec.stop();
  await done;
  const blob = new Blob(chunks, { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
