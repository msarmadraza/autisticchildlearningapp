# Trace and Write — 1.0.12 (13)

The tracing mascot is slightly larger and farther left. The layout reserves separate space for the square tracing canvas, mascot, palette and navigation controls, including narrow landscape phones. The full garden background, immersive Android system bars and larger lesson text from the previous releases remain included.

Completing every stroke and dot now opens a centered card with Next and Redo. The card shows the current attempt's accuracy and one, two or three filled stars. Three stars require at least 90% accuracy, two require at least 70%, and every completed letter earns at least one. Accuracy compares the fixed letter length against off-path movement and incorrect starting taps, using the authored coordinates rather than phone pixels. Finger lifts, pauses and correctly tracing the path incur no penalty; extra on-path movement cannot increase the score. Watch mode does not count as tracing.

Redo clears the letter and attempt score. Next clears the score and opens the next letter; on the last letter, it opens the letter menu. A repeated letter shows its current attempt's stars but does not award duplicate saved stars or stickers. One- and two-star results use a neutral recorded Urdu completion cue so the teacher does not incorrectly announce three stars.

## Verification

- TypeScript checking passed.
- All 204 automated tests passed, including accurate tracing of all 32 letters at three input frequencies, lower ratings for wrong starts and off-path movement, interruption/resume, duplicate reward prevention, and layout bounds at seven phone/tablet sizes.
- Browser interaction checks passed at 568×320, 844×390, 952×428 and 1280×720. Real pointer gestures completed Alif, Bay and the final letter at each size, including the ordered dot. One-, two- and three-star cards appeared correctly; Redo reset progress; Next advanced; final-letter Next opened the menu. The popup was centered, button bounds were visible, the mascot/canvas/palette did not overlap, and no horizontal overflow occurred.
- Browser screenshots and reports: `output/tracing-completion/`.
- Android release build, release lint checks and AAB signature verification passed. The bundle's manifest confirms `com.orbly.urduforkids`, version `1.0.12`, code `13`. Packager source contents match the final tracing screen, layout, scoring, shared background and app source files.
- Physical Android device verification remains pending; no device is connected to this workspace.

## Android artifact

Version: **1.0.12**, version code **13**.

- Signed bundle: `artifacts/urdu-learning-for-kids-1.0.12.aab`
- Size: 69,434,382 bytes
- SHA-256: `51C20BF0B4E10348AD646F74E32279F9710737080AB904452930807D1A3519A2`
- Obfuscation mapping: `artifacts/mapping-1.0.12.txt`
- Build log: `output/android-tracing-1.0.12-build.log`
