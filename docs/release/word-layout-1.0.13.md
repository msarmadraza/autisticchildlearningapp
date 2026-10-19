# Responsive Little Words — 1.0.13 (14)

The landscape phone layout previously used `guideWidth = 0` for screens shorter than 400 points, hiding the presenting bear and stretching the lesson cards across the screen. The full-word text also used font fitting with a line height shorter than the bundled Noto Naskh font's native metrics.

The lesson now reserves a separate left column for a medium-sized bear at every landscape size. The picture and full Urdu word sit beside each other in the top card; the letter tiles remain in their own panel below, in right-to-left reading order. The bear, cards and controls have separate bounds. Width and height calculations include the cards' borders and padding.

The word uses an explicit responsive font size, a 1.75-em line box and no automatic font shrinking. The back-to-lessons button is anchored 6 points from the safe content's top-left edge, independently of the centered lesson board. Bottom controls no longer translate sideways, and Listen/Next captions use larger text. Existing recorded narration, letter-by-letter highlights, navigation and sound/motion preferences remain intact.

## Verification

- TypeScript checking and all 204 tests passed. Layout checks cover all 12 words at 11 landscape sizes, from 320×240 through 1920×1080, including a visible mascot, separate columns, font metrics, tiles, controls and back-button placement.
- Browser checks covered every word at 568×320, 844×390, 952×428 and 1280×720. Words were readable and unclipped, the mascot remained visible to the left of the cards, letter tiles appeared in reading order, and all controls stayed within the viewport. Previous/Next, narration start/stop and exit-to-lessons passed at every size.
- Screenshots and the full report: `output/words-responsive/`.
- Android release build, release lint checks and bundle signature verification passed. The packaged manifest confirms version `1.0.13`, code `14`, package `com.orbly.urduforkids`. Packager source contents match the final word activity, layout, lesson controls, shared stage and app files.
- Physical Android verification remains pending; no device is connected.

## Android artifact

Version **1.0.13**, version code **14**. This release includes the preceding fullscreen, text-size, full-background and tracing-completion changes.

- Signed bundle: `artifacts/urdu-learning-for-kids-1.0.13.aab`
- Size: 69,434,377 bytes
- SHA-256: `43AE458AE2A66251575B93881435E632CB3513789EB914C70AD5CC6D44E935B4`
- Obfuscation mapping: `artifacts/mapping-1.0.13.txt`
- Build log: `output/android-words-1.0.13-build.log`
