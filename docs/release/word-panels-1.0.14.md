# Little Words alignment — 1.0.14 (15)

Both lesson panels now share a narrower width, normally 60% of the available content width, capped at 620 points. Very small screens retain enough width for readable spelling and labelled navigation. The teaching stack is vertically centered, and the spelling panel's height follows its tiles and padding rather than stretching into unused space.

The object uses a square frame and remains aligned with the connected Urdu word. Listen and Next buttons are narrower and stay aligned below the two panels. Urdu font metrics and reading order from the previous release are retained.

The bear moves right into the space created beside the panels and down to the floor. It is no longer raised by a control-row-height bottom inset; its feet and shadow sit on the floor instead of the books and cushions in the background. The two panels remain separate from the mascot.

The bear is also about 15–20% larger on normal phones and tablets following the requested size adjustment. Its image keeps its original proportions and the same floor alignment. On exceptionally small screens, column width remains constrained so the lesson and buttons stay readable.

## Verification

- TypeScript checking and all 204 tests passed. Layout checks cover all 12 words at 14 landscape sizes, from 320×240 to 1920×1080, including panel width, centered stack, square picture bounds, spelling tiles, font metrics and navigation.
- Browser interaction checks passed for all 12 words at nine sizes: 320×240, 480×280, 568×320, 640×360, 740×320, 844×390, 952×428, 1024×600 and 1280×720. Both cards share their width, the picture frame is square, the mascot stays beside the panels at floor level, text is unclipped, tiles read right to left, and all controls fit. Previous/Next, narration start/stop and exit-to-lessons passed at each size. Browser review and screenshots: `output/words-slim/`.
- Physical Android testing remains pending; no device is connected to this workspace.

## Android artifact

Version **1.0.14**, version code **15**. Earlier fullscreen, text-size, background and tracing updates are included.

- Signed bundle: `artifacts/urdu-learning-for-kids-1.0.14.aab` (69,434,608 bytes).
- SHA-256: `609545A20DCC1518B22D90883701E4BCF4199DF73EAA0999F5F3E37848894A17`.
- Obfuscation mapping: `artifacts/mapping-1.0.14.txt`.
- Build log: `output/android-words-1.0.14-build.log`.
- Android release build and release lint passed; the bundle signature was verified. Packaged manifest verification confirms `com.orbly.urduforkids`, version 1.0.14 and code 15. Packaged source-map contents match the final workspace versions of the word activity, word layout, lesson controls, activity stage and app entry point.
