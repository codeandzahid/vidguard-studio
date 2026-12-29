# VidGuard Studio — Test Report (2026-12-29)

Environment: this VM (no phone browser). Real sample video generated with
ffmpeg: 7.0s 1280×720@30 testsrc2 + 440Hz tone, 1s black+silence at 3–4s,
first clip repeated (duplicate section). Browser-only steps that need a
real phone/desktop browser are marked Not Supported here, not faked.

## Passed
- JS syntax: extracted module script `node --check` OK.
- Sample probe: h264 1280×720 30fps + aac, duration 7.02s, bitrate measured.
- Black detection on sample (ffmpeg blackdetect): black 3.02–4.02s found.
- Scene detection on sample: scene change at 3.02s found.
- Export filter graph (same trim/concat/eq/scale/volume/afade chain the app
  builds) on real ffmpeg: 720p MP4 OK, 1080p MP4 OK, WebM (VP9/Opus) OK,
  audio-only M4A OK. Outputs playable (ffprobe-verified inputs/outputs exist).
- pHash logic (node): near-identical frames distance 0, different frame 58.
- Auto cut logic (node): black 2.6–4.4s of 7s → keep [0–2.6, 4.4–7].
- SRT time formatting: 65.5s → 00:01:05,500.
- Live site after deploy: home 200 + COOP/COEP, FFmpeg same-origin files
  200, wrong path 404 (checked post-deploy, see deploy log).

## Failed
- None in the tests above.

## Not Supported (honest, in-app labelled)
- Android file picker / phone upload-edit-export: needs user's phone test.
- OCR accuracy: Tesseract.js CDN in browser; not run on VM.
- Voice/music separation, song/voice ownership identification: unsupported.
- True optical flow: frame-difference approximation only.
- Scene recognition (content labels): unsupported; scene-change times only.
- 4K export: only when source is 4K and device memory allows; not tested
  with a 4K sample here.
- FPS estimate: only where requestVideoFrameCallback exists.
