# Android fullscreen release 1.0.9

- Package: `com.orbly.urduforkids`
- Version: `1.0.9`
- Version code: `10`
- Bundle: `artifacts/urdu-learning-for-kids-1.0.9.aab`
- Bundle size: `69,431,135` bytes.
- SHA-256: `3F4492021FAD38CACE37CDDEF4B399F1A1F233B2657FE6110BD79EF2D54438C8`.

## Fix

The white strip in the supplied landscape screenshots is Android's three-button navigation bar. Edge-to-edge layout and React Native's `StatusBar` component did not hide this bar.

`MainActivity` now hides all system bars with AndroidX's immersive-mode controller on startup, resume, window focus and orientation changes. Transient bars can still be revealed by an edge swipe and automatically disappear. The native launch theme hides the status bar and disables the navigation-bar contrast scrim. React Native no longer restores the status bar on Android's portrait pages or during font loading. Parent and session-reminder dialogs use translucent system-bar layouts and inherit the activity's hidden bars.

The activity backgrounds retain their safe-area handling for camera cutouts.

## Validation

- TypeScript: passed (`npm run typecheck`).
- Existing tests: 200 passed (`npm test`).
- Signed Android release build: passed (`scripts/build-android-bundle.ps1`), including Kotlin compilation, release lint, R8 optimization and both ARM architectures.
- AAB signature verification: passed (`jarsigner -verify`).
- Packaged Android manifest: confirmed version `1.0.9`, code `10`, minimum SDK `24`, target SDK `36`.
- Physical device verification is pending; `adb devices` reported no connected devices.

## Phone verification after installing the update

1. Cold-launch the app with three-button Android navigation enabled; check the initial loading screen.
2. Check the home page and each landscape lesson or game, including the Animals screen from the screenshot.
3. Return to the home page, background and reopen the app, and check portrait/landscape transitions.
4. Open and close the parent gate and session reminder.
5. Swipe from the navigation edge: Back/Home/Recent should appear temporarily and then disappear.
6. Repeat with gesture navigation and a device with a camera cutout.

Reference: [Android's immersive-mode guidance](https://developer.android.com/develop/ui/views/layout/immersive).
