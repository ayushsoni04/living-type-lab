# Living Type Lab

Futuristic, **living** procedural typography lab built with **Next.js**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **Zustand**, **Canvas2D**, **simplex-noise**, and **opentype.js**. The “variable font” is defined by a rich axis system; static **TTF** instances export from the current axis snapshot.

## Important: originality and EXPOSURE.zip

`EXPOSURE.zip` bundles `EXPOSURE.ttf` with **“All Rights Reserved”** (weknow). **Do not** extract or trace that file into this project. This codebase generates **original** Bézier-based outlines and procedural modulation only. Any resemblance to commercial fonts is limited to **abstract** brutalist / high-contrast display *feeling*, not outline copying.

## Features

- **18 axes** (weight, width, contrast, slant, noise, distortion, tension, organic flow, pulse, edge sharpness, compression, chaos, gravity, elasticity, melt, wave, pixel drift, fragmentation).
- **Mood engine** presets (aggressive, calm, mechanical, alien, liquid, chaotic, dreamlike, industrial, glitch, organic).
- **Living behaviors**: breathing, neural pulse, liquid distortion, magnetic cursor, velocity warp, fragmentation, reactive mic (Web Audio), wind, hover instability, mutation, glitch, etc.
- **Real exports**: PNG (current frame), static SVG paths, **TTF** (subset charset), **variable descriptor JSON** (for external fvar/gvar compilation), preset JSON, **WebM** screen capture via `MediaRecorder` (VP9 when supported).
- **Pan / zoom** (⌥/meta drag or middle mouse + scroll).

## Scripts

```bash
npm install
npm run dev
```

```bash
npm run build
npm start
```

## Deploy on Vercel

Connect the `living-type-lab` folder as a Next.js project. No server secrets required. Microphone access only runs when **Audio** behavior is enabled (user gesture / permission).

## Stack notes

- **WebGL**: post passes are kept lightweight; heavy grading is in Canvas2D + CSS. You can extend `components/canvas` with a WebGL composite pass feeding the 2D buffer.
- **fontkit / paper.js**: not wired by default to keep the bundle lean; add where you need server-side parsing or Paper-style vector ops.
- **GSAP / @use-gesture**: installed for timeline extensions; pan/zoom uses native wheel + pointer for predictability.

## Project structure

```
app/              # Next.js routes
components/       # Editor shell, canvas, sidebars
font-engine/      # Layout, modulation, procedural Latin, kerning
animations/       # Living offsets
export/           # TTF, SVG, PNG, WebM, variable JSON
store/            # Zustand
types/            # Axes, editor, moods
public/presets/   # Sample JSON presets
```

## Variable fonts

True OpenType **variable** binaries (`fvar` / `gvar` / `HVAR`) are not emitted in-browser. Export **variable descriptor JSON** plus multiple **static TTF masters** (via repeated export at axis extremes) and merge with **fontmake** / **fontTools** in your CI.

---

Original engine for experimental motion, branding, and type research.
