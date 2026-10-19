# Android layout parity testing

**Native layout and interaction checks: NOT RUN.** There is no connected ADB device, installed emulator/system image or AVD on this host. Hardware acceleration is disabled. The browser screenshots and automated layout calculations do not establish Android rendering, touch behavior, audio, cutout safety or system-bar visibility.

Use this guide to test the final native release independently of the browser review. The intended release is `com.orbly.urduforkids`, version **1.0.18 / code 19**, minimum API **24**, target API **36**, with **arm64-v8a** and **armeabi-v7a** libraries. Final AAB build, signature, packaged-source and hash results belong to the release verification record. The earlier `artifacts/urdu-immersive-mode.apk` is **1.0.17 / code 18** and cannot validate the final code-19 bundle.

## Reference set and supported native matrix

The source of truth is `output/learn-device-screens/manifest.json`, generated from `design-review/build-learn-screen-gallery.cjs` and the browser walkthrough in `design-review/capture-learn-flow.cjs`. It contains **136 browser PNGs: 17 screens × 4 sizes × 2 orientations**, captured at CSS pixel sizes with browser device scale factor 1. These are browser viewport previews, not physical device captures.

The existing native orientation **requests** are preserved: the Learn menu requests `PORTRAIT_UP`; lessons, their library/quiz/completion states and lesson loading request `LANDSCAPE`. `App.tsx`, `data/activity-layout.ts` and `components/useActivityOrientation.ts` make these requests. Keep them unchanged while testing.

On **Android 16 / API 36**, apps targeting API 36 have orientation restrictions ignored by default on displays with **smallest width ≥600 dp**, including runtime `setRequestedOrientation()`. The checked manifest has no restricted-resizability opt-out or game-category exception. Accordingly, test tablet portrait lessons and landscape menus on that OS; record any user compatibility setting affecting the observed result. This is documented platform behavior, not a device observation from this workspace. [Android 16 adaptive layouts](https://developer.android.com/about/versions/16/behavior-changes-16#adaptive-layouts).

| Device family | Baseline Learn menu target, dp | Baseline other 16 Learn states target, dp |
| --- | --- | --- |
| Small phone | 360 × 640 | 640 × 360 |
| Phone | 390 × 844 | 844 × 390 |
| Large phone | 430 × 932 | 932 × 430 |
| Tablet | 768 × 1024 | 1024 × 768 |
| Android 16 tablet supplement | 1024 × 768 | 768 × 1024 |

The requested-orientation baseline is **17 states × 4 sizes × 2 navigation modes = 136 native capture cases**, matching **68 distinct browser reference images**. This is the complete orientation matrix where the platform honors the requests. Android 16 large-screen coverage adds **34 conditional cases**: the tablet's 16 portrait lesson/state previews plus landscape menu, each in both navigation modes. The plan therefore contains **170 potential cases**, referencing **85 distinct browser images**, with explicit OS conditions. The full 272-case, both-orientation native matrix does not apply universally; the phone opposite-orientation previews remain browser-only where locks are honored.

`output/aab-release/android-layout-capture-plan.json` lists the 136 baseline and 34 Android 16 large-screen supplemental cases, including applicability, expected logical window dimensions, matching browser PNG, navigation mode and `captureScriptState`. Every entry starts with `status: "planned"`; none represents a captured screenshot or passed test. Mark a supplemental case not applicable on a device outside its platform condition. Both landscape directions, startup/preloader rotation, transient bars, lifecycle, font/display stress, split-screen/window resize and alternate item selections are further cases outside this count.

## Match logical dimensions before comparing images

Android screenshot pixels are physical pixels. React Native layouts use logical units: a density of 480 dpi gives a scale of 3, so a 1080 × 1920 display is approximately 360 × 640 dp. Screen resolution alone is insufficient; app window bounds, inset consumption, display scaling and split-screen can change the usable area. React Native exposes density and font scaling through `PixelRatio`. [React Native 0.81 PixelRatio](https://reactnative.dev/docs/0.81/pixelratio).

For each case record the screenshot's pixel size, logical density, actual React Native window width/height and `fontScale`, measured `ActivityStage`/`ScreenStage` safe viewport, all four safe-area insets, API level, navigation mode, cutout location and installed version. Use a custom development build and its inspector to read the live dimensions/insets when diagnosing a mismatch. The opt-in `ScreenStage debug` overlay reports window/safe dimensions and stage scale in development; it does not expose every inset or exist in a release build. Do not call the screenshot utility's estimated full-display dp the measured app viewport.

For baseline comparison use font scale 1 and default display size on a dedicated test setup. Choose devices or already configured test emulators with the matching logical sizes. If a physical device has different dimensions, record those dimensions and compare with a newly captured browser viewport at that size; mark the exact planned size case unrun. Do not silently resize a screenshot or change a physical user's display/navigation settings to claim a match.

Compare the background crop, illustration proportions, board/grid shape, margins, alignment, gaps, footer placement and text bounds. Convert measured coordinates to dp or normalize them within the measured safe viewport. A proposed review tolerance is 1–2 dp for placement/size differences at an equivalent viewport; clipping, overlaps, missing controls and distorted aspect ratios always fail. Font rasterization and antialiasing require visual judgement rather than a zero-pixel image diff. Keep the original full screenshot alongside any cropped or resized comparison image.

On notched devices, compare against the equivalent safe viewport or an explicitly recorded browser inset fixture. The existing gallery does not simulate Android cutouts. Native insets must remain live even when system bars are hidden. A cutout can move between landscape sides and reduce usable bounds. [Android display-cutout guidance](https://developer.android.com/develop/ui/views/layout/display-cutout).

## Install the final bundle through a native test channel

An AAB is not installed directly with `adb install`. Prefer a Play **internal testing** release of the final AAB so the installed app uses Play's device-specific APK delivery. Testers join through the track's opt-in link; confirm the installed package reports **code 19**. Internal testing supports up to 100 testers. [Play Console internal testing](https://support.google.com/googleplay/android-developer/answer/9845334?hl=en).

For local testing, use `bundletool` to generate a device-specific `.apks` set from `artifacts/urdu-learning-for-kids-1.0.18.aab`, then `install-apks`. Supply the appropriate signing configuration through the existing protected signing workflow. The default debug signature may not update an existing release-signed installation; treat an install failure as a blocker, not a reason to uninstall or clear app data. [Android bundletool](https://developer.android.com/tools/bundletool).

After a chosen test build has been installed, run these read-only identity checks from PowerShell:

```powershell
$taskAdb = 'D:\CodexAndroidBuild\sdk\platform-tools\adb.exe'
& $taskAdb devices -l
$taskSerial = 'REPLACE_WITH_AUTHORIZED_SERIAL'
& $taskAdb -s $taskSerial shell dumpsys package com.orbly.urduforkids |
  Select-String 'versionName|versionCode|minSdk|targetSdk'
& $taskAdb -s $taskSerial shell getprop ro.product.cpu.abilist
& $taskAdb -s $taskSerial shell wm size
& $taskAdb -s $taskSerial shell wm density
```

The current ARM release needs a compatible ARM device. An x86/x86_64 emulator requires a separately built compatible native artifact; do not count that different artifact as a final ARM-AAB installation test. Use a fresh native release or custom development build: Expo Go does not contain the app's `OrblySystemUI` bridge.

## Capture reproducible native evidence

Navigate manually to the intended screen, selection and playback state. Use the plan's state name:

```powershell
pwsh -NoProfile -File .\scripts\capture-android-layout.ps1 `
  -Serial $taskSerial `
  -State 'small-landscape-640x360-words-threebutton' `
  -NavigationMode threebutton `
  -ExpectedVersionCode 19 `
  -OutputRoot '.\output\android-layout-parity' `
  -Notes 'Words: first item; playback stopped; fontScale 1; record measured window and four insets here.'
```

Use `-NavigationMode gesture` for that mode and `-IncludeLogs` only when an app-process log snapshot is useful. `-AdbPath` overrides the default SDK path. The navigation-mode label is supplied by the tester: verify the rendered mode in Settings and the captured overlay output; the raw secure setting is only supporting evidence.

The utility validates the selected transport, installed package and optional expected version code. It stops on disconnected/unauthorized devices, stale builds and required ADB command failures. Each run creates a unique evidence folder containing `screen.png`, its SHA-256, `capture.json`, package identity, display/density/window/activity dumps and a window summary; logs are optional. It only reads settings and window data. It does not install/launch apps, tap controls, change navigation/display settings, clear logs or delete application data. It creates one GUID-named PNG in `/data/local/tmp`, pulls and validates the local copy, then removes only that invocation's exact temporary file behind a fixed-prefix ownership guard. It preserves the local PNG. Cleanup failure records a warning and the retained remote path in `capture.json`; no recursive deletion is used.

The screenshot is taken before the slower dumps; the dump and image are **not atomic**. For a brief loader or transient reveal, observe the actual frame and use a screen recording or repeated prompt captures on the chosen test device. Verify the PNG depicts the named state before changing its plan status. A screenshot labelled `loading` after the loader has finished does not cover the loader.

Attach the evidence directory and measured viewport/insets to the corresponding plan case. Keep verdicts separate: `captured`, `passed`, `failed` or `not-run`, with reviewer notes and a reproduction path. Capturing files alone is not a pass.

## Per-screen visual and interaction checks

Run each row at the four size families in both supported navigation modes, then both orientations on an Android 16 large-screen tablet where adaptive behavior applies. Match the gallery's initial selection, stopped/playing state and visible scroll position for the baseline; test the listed extra states separately.

| Gallery page(s) | What to verify on Android |
| --- | --- |
| `menu` | Menu margins, eight category cards, title/mascot proportions, scroll reachability, card taps and return from lessons; include landscape on Android 16 large screens. |
| `alphabets` | Picture/letter board and letter strip; Previous/Listen/Next/exit; first and last items; later letters with dots/descenders such as tay, ttay, say, seen, choti-ye and bari-ye. |
| `numbers` | Numeral/image proportions; all ten numerals reachable; selected-state alignment; footer and next-to-quiz transition. |
| `words` | Image/Urdu board, RTL letter sequence, letter tile fit, long joined words, playback/highlight synchronization, Previous/Next and listen/stop state. |
| `colors` | Swatch/card grid, selected outline, Urdu labels, illustration scale, every card reachable and playback selection stays aligned. |
| `animals` | Animal illustration proportions, card/label clearance, selected state, every card and listen/next behavior. |
| `body` | Body illustration and labels, card grid, selected marker, text clearance and synchronized audio. |
| `days` | Explicit RTL weekday order, consistent calendar cells, current/selected day, label clearance, replay and finish behavior. |
| `months` | Explicit RTL month order, all twelve cells and illustrations, Urdu label clearance, selected month and replay/finish controls. |
| `letter-library` | Open from Letters; heading/grid fit, all letters reachable, selection closes correctly, exit/back works, no overlap with underlying footer. |
| `alphabets-quiz` | Prompt, choices, touch targets, incorrect-answer feedback, correct answer and completion transition. |
| `numbers-quiz` | Same checks with numeral/picture choices and retained numeral typography. |
| `words-quiz` | Same checks with joined Urdu words and their picture choices. |
| `alphabets-success` | Completion illustration/copy, reward/finish controls, no clipping, once-only reward and return to menu in the platform's permitted orientation. |
| `numbers-success` | Completion layout and finish/reward behavior after the numbers quiz. |
| `words-success` | Completion layout and finish/reward behavior after the words quiz. |
| `loading` | Lesson-loader board, activity title/progress placement, assets arriving, transition to the lesson with no stuck inset; include portrait on Android 16 large screens. |

Bundled Nunito and Noto Naskh Arabic font files are shared between platforms, but native font padding, fitting and glyph metrics can differ from CSS. Preserve Urdu joining, dots, ascenders/descenders and the intended 1.8 line-height allowance; ensure no invisible clipping. The letter data intentionally applies a native vertical adjustment to some letters (`data/little-letters.ts`); the gallery's initial Alif does not exercise it. Compare readable text bounds and baselines rather than requiring identical glyph pixels. [React Native 0.81 Text properties](https://reactnative.dev/docs/0.81/text).

Android 16 also disables the `elegantTextHeight` override for target-36 apps and calls out Arabic layout compatibility. Compare Urdu dots, joined words, baselines and clipping on Android 15 and 16, including the bundled font; the documentation alone does not establish whether this app's custom-font bounds change. [Android 16 font behavior](https://developer.android.com/about/versions/16/behavior-changes-16).

## Additional device acceptance checks

1. On a small notched phone and a tablet, start with API 35/36 and the final ARM release. Repeat a focused compatibility pass on an older supported Android device; record its exact API. Exercise both three-button and gesture modes where supported by the selected test device. Use dedicated test setups rather than automated changes to a user's device.
2. Check actual transformed touch bounds: essential controls need at least **48 × 48 dp** and must remain independently tappable. Confirm real edge taps, scrolling, RTL shelf movement and back handling rather than assuming a visually large tile has a large hit area.
3. Check both landscape directions with the cutout on each side. Where locks are honored, menu stays portrait-up and lessons landscape. On Android 16 displays ≥600 dp, rotate the menu and all lesson/loading/library/quiz/completion states through both orientations without changing app requests. Confirm geometry, selected items and playback state survive rotation and window resize; capture the actual window/insets rather than assuming the request was honored.
4. Capture hidden bars, immediately revealed bars and the settled hidden state. Android's transient bars can overlay content and auto-hide; identical reflow during a reveal is not required. Persistent cutout protection, recoverable controls after hiding and safe geometry after resume are required. [Android immersive-mode behavior](https://developer.android.com/develop/ui/views/layout/immersive).
5. Play/stop/replay audio, change selected items while playing, finish a lesson, background with Home/Recents and resume. Confirm playback/focus/selection behavior and once-only rewards; a screenshot does not test audio synchronization.
6. Open and dismiss available app dialogs/system surfaces, restore focus and return through navigation. Exercise startup font loading, lesson preload, asset/audio failure and recoverable error states using a controlled test setup. Record unreproduced cases as not run. Brief rotation/preload frames are extra evidence, not another baseline screenshot.
7. Repeat small-phone and tablet checks at font scales **1.2 and 1.3**, plus larger system display size on a dedicated test setup. The Urdu text cap is 1.2; system scale 1.3 verifies the cap and other UI behavior. Record actual `fontScale` and window dp after changes. Check long labels, joined words, footer clearance and safe touch targets, then restore the tester's chosen setup manually.

## Evidence and status

The **170-case potential plan (136 baseline +34 conditional Android 16 tablet cases)** is preparation only. No native screenshots or native pass verdicts have been produced for it, and the Android 16 orientation exception has not been observed on a device here. The capture script's PowerShell syntax check is separate from device execution; its runtime capture path remains unverified without a connected device.

For each completed case retain the build/version identity, exact measured viewport/insets, navigation mode, original PNG, dump/log evidence, matching browser reference, interaction notes, verdict and reviewer. Treat the final AAB build validation, browser gallery review, simulated inset tests and native visual/behavior checks as separate records. Android layout parity is established only after the supported native cases and material stress checks have been reviewed on the installed native release.
