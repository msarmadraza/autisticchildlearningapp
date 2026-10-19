# Complete Learn layout batch

The Learn menu, all eight activities, letter library, number picker/counting objects, matching quizzes, success/replay/finish states and Learn loading screen use the shared responsive system. The existing artwork, colors, copy, fonts, recorded audio sources and timings, progress IDs and native orientation locking are retained.

The same stage fits phone, tablet, desktop and square windows. Narrow viewports reflow vertically; Urdu sequences use explicit right-to-left rows and intrinsic line boxes with a 1.2 font multiplier cap. Controls and selectable objects compensate for the stage transform to retain at least 48dp targets. Content grids scroll within their safe viewport when inset/display-size combinations leave insufficient height.

The menu computes exact columns and gaps from its measured parent width, including the desktop sidebar. Long labels grow naturally. Safe-area padding is consumed once; decorative backgrounds keep full viewport coverage.

## Checks and evidence

- TypeScript and the 220-test suite passed.
- Pure layout tests cover the full 24-entry orientation matrix, all four inset edges, 15% larger display sizing, all ten object counts, calendar ordering and minimum target sizes.
- Browser matrix screenshots/reports: `output/responsive-learn/matrix/`.
- Interactive flow screenshots/reports: `output/responsive-learn/interaction/`.
- Physical Android/iOS cutouts, system font/display settings and navigation modes remain not run; see [verification plan](responsive-verification.md).

The user authorized this complete Learn batch without additional page approvals. Dashboard, games, stories, garden, parent settings and other non-Learn routes are outside this batch.
