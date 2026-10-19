# Android bundle 1.0.19 — 17 October 2026

Signed Play upload artifact: `artifacts/urdu-learning-for-kids-1.0.19.aab`.

- Package: `com.orbly.urduforkids`
- Version: **1.0.19**, version code **20**
- Size: **91,288,671 bytes** (91.29 MB)
- SHA-256: `F7CC97DDEFDD16DBEE216D5BEED0A2F6A3A3C106F02E6A1A104DF6F7B0748857`
- Existing upload certificate matches the previous 1.0.18 release.

This release packages the current balloon UI, sound effects, dashboard music and updated teacher recordings. App code, artwork and audio were preserved: all 1,478 recorded source/content files match their starting hashes. Only release version configuration changed.

## Verified

- TypeScript passed; all 294 tests passed.
- Android release build, JAR signature and official bundletool validation passed.
- Compiled manifest matches the release package/version and is not debuggable.
- All 108 bundled project source files match the current workspace. The packaged Hermes bundle also matches the verified generated build output byte for byte.
- All 252 referenced audio assets are present in the AAB with identical SHA-256 hashes: 24 effects, one dashboard loop, 82 game cues, 96 Learn recordings, 10 number lessons, 37 tracing cues and two poem MP3s.
- The fresh generated resource directory contains 250 current WAV files and the two poem MP3s. Cached MP3 outputs from the older build were moved aside before the successful build to avoid resource-name conflicts with their WAV replacements.
- The existing ARM64 and ARMv7 release architectures remain included. Private signing/environment files are absent from the archive.

Evidence is in `output/play-release-1.0.19/`: `release-metadata.json`, `audio-audit.json`, `packaged-source-verification.json`, and `bundle/bundle-verification.json`. The release mapping is `artifacts/mapping-1.0.19.txt`.

The bundle was built and verified locally. Upload and installation through Play Console have not been performed in this task.
