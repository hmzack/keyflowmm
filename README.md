# KeyFlowMM — Typing Tutor & Speed Test

Live at **[https://keyflowmm.com](https://keyflowmm.com)**

A fast, zero-lag, 100% client-side **English (QWERTY)** and **Myanmar Unicode (Myanmar3)** typing tutor and speed test built with React, TypeScript, Vite, Tailwind CSS, and Cloudflare Workers Static Assets.

## Features
- **Speed Test Mode:** Time (`15s`, `30s`, `60s`, `180s`), Words (`10`, `25`, `50`, `100`), Quotes, and Custom Text with Punctuation & Numbers toggles.
- **Structured Lessons (Modules 1–6):** Progressive curriculum from Home Row, Top Row, Bottom Row, Shift & Capitals, Numbers & Punctuation, to **Myanmar Unicode Basics**, with 1–3 star mastery tracking.
- **Adaptive Weak-Key Trainer:** Dynamically builds targeted practice drills from your slowest and most mistyped keys.
- **Interactive Finger-Guide Keyboard & Heatmap:** Real-time next-key + opposite-hand Shift highlights, color-coded finger hints, built-in QWERTY-to-Myanmar3 mapping, and a per-key accuracy/latency heatmap dashboard.
- **Post-Test Analytics & PNG Export:** Standard Gross/Net WPM, Accuracy %, Consistency %, interactive WPM/Errors timeline chart, Practice Missed Words drill, and downloadable PNG Result Card.
- **Privacy-First:** Runs 100% in the browser with automatic `localStorage` persistence and synthesized Web Audio API mechanical key sounds.

## Local Development

```bash
npm install
npm run dev
```

## Build & Deploy (Cloudflare Workers Static Assets)

```bash
npm run build
npm run deploy
```

Configuration lives in [`wrangler.jsonc`](./wrangler.jsonc) and production security headers in [`public/_headers`](./public/_headers).
