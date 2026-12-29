# VidGuard Studio

Browser-local video diagnostic + editor. Videos are processed on the user's
device and are never uploaded to a server. Legal diagnostic only: no YouTube
Content ID access, no copyright clearance, no monetization guarantee, no
bypass/watermark/fingerprint-spoof features.

## Run locally
Serve the `site/` folder over HTTP (module workers + FFmpeg need http/https):
`python3 -m http.server -d site 8000` — note: the `/ffmpeg/` same-origin proxy
is provided by the Cloudflare Pages `_worker.js` (Advanced Mode); plain static
hosting without that worker cannot load FFmpeg.wasm export.

## Deploy (Cloudflare Pages)
- Build output directory: `site`
- `_worker.js` deploys in Advanced Mode (top level of output)
- `_headers` sets COOP/COEP for cross-origin isolation (FFmpeg multi-thread)

GitHub Pages: static UI works, but FFmpeg export needs the `/ffmpeg/` proxy,
so Cloudflare Pages is the supported deployment.

## What works
Library (multi-upload, drag-drop, thumbnails, search/sort/rename/delete,
IndexedDB autosave), per-video editor (trim, split segments, merge, crop/zoom,
rotate, brightness/contrast/saturation, speed, volume/fades, transitions,
text overlay, captions + SRT, undo/redo), frame sampling with dHash duplicate
detection, scene/black/frozen detection, motion estimate, audio waveform /
RMS / peak / clipping / silence / energy regions / local fingerprint,
library repetition comparison, OCR (Tesseract.js lazy CDN), findings with
approval-based fixes, originality checklist, licensed-asset register,
before/after preview, re-scan of exported file, QC, JSON + print/PDF report,
MP4 export 720p/1080p (4K only from 4K source) via FFmpeg.wasm, WebM export
with burned text (real-time), audio-only export.

## Honest limitations
- Motion is frame-difference approximation, not true optical flow.
- Voice/music separation and song/voice identification: unsupported; the app
  reports sound-energy regions only and never claims identification.
- Text overlay is burned into WebM export; MP4 export carries captions via SRT.
- Browser codec limits apply (e.g. some MOV/HEVC files may not decode).
- Large files are limited by device memory; Android works for short clips.
- Similarity scores are local diagnostics, not clearance.

## Test checklist
1. Upload 2 videos → both appear with thumbnail/metadata.
2. Open Editor → trim/speed/color changes preview live; undo/redo works.
3. Analyze → scenes/black/frozen/duplicates/audio stats show measured values.
4. OCR scan → timestamped text or honest failure message.
5. Findings → apply a fix only after approval; original unchanged.
6. Export MP4 → progress, playable verified output, download.
7. Re-scan exported → new scan entry; JSON/PDF report downloads.
8. Reload page → projects restored from IndexedDB.

## Automatic mode (default ON)
Upload only: the app then runs analyze → OCR → findings + legal suggestions →
deterministic safe-fix plan (measured black/frozen/long-silence cuts, volume
normalisation, 0.3s fades; never random, never superficial disguise edits) →
approval preview (Approve & export / Export without fixes / Cancel) → MP4
export → re-scan of exported file → report. Final card shows a playable
preview of the edited video with Download MP4 + JSON report buttons.
Existing videos: "Auto run" on the library card or in the Editor.

## Fix pass (2026-12-29)
- Exact honest statement now shown on first launch (modal), dashboard,
  approval preview, before manual export (acknowledgement), JSON/PDF report
  and repetition report.
- pHash (32×32 DCT, 64-bit) added alongside dHash; duplicate detection uses
  dHash ≤5 or pHash ≤8. Frame samples show both hashes.
- FPS estimate via requestVideoFrameCallback where supported (else honest
  "not measurable"), bitrate from file size/duration.
- Speech-like energy regions (zero-crossing heuristic, labelled not
  identification); OCR repeated-text detection.
- Library: Export quick action, unsupported-file message, >500MB warning.
- Editor: microphone voice-over recording (used as replacement audio).
- Assets: license document file name + unverified / verified-by-user status.
- Channel repetition: fingerprint similarity + downloadable JSON report.
- Before/after: applied edits list + before vs re-scan numbers.
- Export: failure shows Retry button; never labels WebM as MP4; 4K only
  from 4K source.
See TEST-REPORT.md for Passed / Failed / Not Supported.
