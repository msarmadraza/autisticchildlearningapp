# Dashboard cards and balloon object taps — 1.0.16 (17)

The four dashboard paths share the height required by their longest title and description. Their existing colours, icons, mascot artwork and portrait/landscape designs are preserved. Text measurements are refreshed when available width or system font scale changes; larger system fonts use full-width cards.

Golden learning objects in Balloon Pop now move their layout bounds with their visible position, keeping Android touch targets aligned during ascent, drift and sway. Touch-down opens the existing centred image/word preview. A short dismissal guard prevents the opening gesture's web compatibility click from immediately closing that preview.

## Scope preserved

Production changes are confined to `components/Dashboard.tsx`, `screens/HomeScreen.tsx`, and the golden-object interaction in `components/UrduBalloonPopGame.tsx`, plus Android release version configuration. All 73 files recorded in `output/dashboard-balloon/protected-system-baseline.json` match their starting hashes, including `App.tsx`, shared responsive utilities, stages, and Learn activity components. The separate “build responsive layout system” implementation is unchanged.

## Verification

- TypeScript check passed; all 224 tests passed, including layout-position, first-touch, inactive-object and opening-gesture dismissal regressions.
- Dashboard browser rendering passed at 320×568, 360×800, 393×852, 412×915, 768×1024, 820×1180, 800×360 and 1024×768: four equal card heights and widths within each layout, no clipped card text or horizontal overflow.
- Real emulated touch events at 844×390 opened all 12 golden objects on their first tap, both with movement enabled and disabled. Each round advanced by touching three matching letter balloons. Reports and screenshots are in `output/dashboard-balloon/balloon-moving` and `output/dashboard-balloon/balloon-still`.
- No Android device is attached. Browser touch checks and Android-oriented component tests do not replace installing the release through Play internal testing on a physical phone.

The signed Android bundle is `artifacts/urdu-learning-for-kids-1.0.16.aab`, version code 17, 69,449,286 bytes. The Android release build and JAR signature verification passed. The packaged manifest confirms `com.orbly.urduforkids`, version 1.0.16 and code 17; nine critical packaged sources match the workspace, including the fixed components and the preserved shared stages, responsive utilities, Learn Words activity and App entry.

SHA-256: `D7B54BD67EDE4878A3DF371D58CE19A52F11E003C4B691901FCAF49FA5AD0EFA`.

Release metadata and packaged-source verification are saved as `output/dashboard-balloon/release-metadata.json` and `output/dashboard-balloon/release-verification.json`.
