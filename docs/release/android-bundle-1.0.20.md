# Android bundle 1.0.20 — 17 October 2026

Signed Play upload artifact: `artifacts/urdu-learning-for-kids-1.0.20.aab`.

- Package: `com.orbly.urduforkids`
- Version: **1.0.20**, version code **21**
- Size: **62,314,645 bytes** (62.31 MB), down from 91,288,671 bytes (91.29 MB) in 1.0.19: **31.74% smaller**.
- SHA-256: `F253D4AED6DD6596FD7F121C85B30DBC51510F9F9C74081F77A103B381847DA7`
- Existing upload certificate matches the previous release.

This release replaces 249 runtime WAV imports with verified MP3 copies: 225 speech clips at 64 kbps mono, 23 one-shot effects at 96 kbps mono, and dashboard music at 128 kbps stereo. The tiny pencil loop remains WAV for seamless repeating playback, and both existing poem MP3s are retained without re-encoding. All 252 audio assets remain present. All 250 original WAV masters remain unchanged on disk; they are preserved for future editing and regeneration.

The converted files total 8,247,852 bytes, versus 48,148,210 bytes of WAV masters. Inside the AAB, all packaged audio including the retained poems totals 13,604,920 compressed bytes, versus 42,588,247 in 1.0.19. No older or duplicate audio copies are packaged. See [audio compression](../audio-compression.md) for profiles and regeneration instructions.

## Verified

- TypeScript passed; all 297 tests passed.
- All 249 MP3 copies passed FFmpeg and browser decoding checks. Maximum decoded duration difference was under 2 ms, and minimum browser waveform correlation was 0.9818. Authored word and number highlighting timestamps are unchanged. MP3 encoding is lossy; small amounts of headroom were applied only to avoid encoding clipping.
- Only audio import paths changed in the existing app code/content. Layouts, gameplay, controller behavior, artwork, WAV masters, and alignment data were preserved against the 1.0.19 baseline.
- Android release build, JAR signature, official bundletool validation, and compiled manifest checks passed. Package/version match release configuration, and the app is not debuggable.
- All 108 bundled project source files match the workspace. The packaged Hermes bundle matches the generated build output byte for byte. All 1,728 snapshotted app source/content files remained unchanged during the build.
- All 252 runtime audio files match their packaged SHA-256 hashes. Exactly one packaged audio file is WAV; the other 251 are MP3.
- Existing ARM64 and ARMv7 architectures remain included. No private signing or environment files are packaged.

Evidence: `output/play-release-1.0.20/release-metadata.json`, `audio-audit.json`, `packaged-source-verification.json`, `size-comparison.json`, and `bundle/bundle-verification.json`. Compression evidence is under `output/audio-compression/`; durable per-file hashes and codec metrics are in `data/runtime-audio-compression.json`. Release mapping: `artifacts/mapping-1.0.20.txt`.

The bundle was built and verified locally. Installation on an Android device and upload through Play Console were not performed in this task.
