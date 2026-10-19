# Game navigation and cards — 1.0.15 (16)

Missing letter and Urdu Letter Match no longer pause the Expo audio player from unmount cleanup. Expo owns player release. The shared recorded-audio hook invalidates pending starts in layout cleanup before native release, and prevents stale stop callbacks, AppState events and replay seek completions from touching a released player. Explicit in-game stop and exit controls still stop narration while the player is live.

Screen transitions now belong to their mounted destination view. The native fade begins after media preloading and view attachment, rather than running on a detached shell view during the loader. This avoids leaving Picture pals and Peekaboo pairs invisible. Each destination and route revision gets its own transition instance.

The four secondary game cards use matching artwork, compact Urdu title space, padding and play controls. The English title and play button share one row, removing the empty vertical slots and bottom button area. Card layout uses the measured space inside the page, including tablet navigation. Descriptive third lines are removed from all cards, including the featured card. The “No timers. No losing. Just learning.” footer is removed. Skill descriptions remain available in accessibility labels. Narrow screens and larger system fonts retain the single-column layout; other phone sizes use two columns. Larger system fonts use stacked artwork and text for additional reading room.

## Verification

- TypeScript passed and all 209 tests passed. New behavioral checks simulate native player release, a queued playback timer, stale AppState/stop callbacks, replay completion after unmount, mounted playback, and transition start/cleanup with motion enabled or disabled.
- Browser review passed at 320×640, 360×740, 393×852, 412×915, 768×1024 and 844×390 using trusted taps and motion enabled. It checks equal dimensions for all four secondary cards, compact phone card proportions, unclipped titles, removed visible descriptions/footer, launching and twice exiting each game, all four Picture pals rounds (including a wrong answer), and Peekaboo hint/three pairs. The landscape games rotate to the corresponding landscape viewport before launch. Results and screenshots are in `output/game-fixes/`.
- Physical Android testing remains pending; `adb devices` lists no connected devices.

## Android artifact

Version 1.0.15, version code 16. Earlier fullscreen, readable text, tracing, word-panel and mascot improvements are retained.

- Signed bundle: `artifacts/urdu-learning-for-kids-1.0.15.aab` (69,434,994 bytes).
- SHA-256: `847EB2E62FAD70D53CB7EA5AC4A17D9B9D63D602946F74953F3C36BD3F0ED07F`.
- Obfuscation mapping: `artifacts/mapping-1.0.15.txt`.
- Build log: `output/android-games-1.0.15-build.log`.
- Android release build and release lint passed. Bundle signature verification passed. The packaged manifest confirms `com.orbly.urduforkids`, version 1.0.15 and code 16. Packaged source-map contents match the final workspace versions of the recorded audio hooks, Missing letter, Urdu Letter Match, route transition, gallery, picture/memory games and app entry point.
