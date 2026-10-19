# Android App Bundle 1.0.18 — build and testing record

This release packages the shared responsive Learn layouts and the central Android immersive-mode implementation. The owner selected **keep the existing landscape behavior** on 11 October 2026: lessons remain landscape and the Learn menu remains portrait. No artwork, learning content, audio logic, or orientation policy was changed for this build.

## Upload artifact

The completed signed artifact is `artifacts/urdu-learning-for-kids-1.0.18.aab`, package `com.orbly.urduforkids`, version **1.0.18 / code 19**. It is **69,450,731 bytes (69.45 MB decimal / 66.23 MiB)**. Code 19 is greater than all previous local release codes; the current highest code in Play Console has not been inspected in this turn. Do not replace or re-upload an older code-18 bundle expecting it to contain the immersive changes.

SHA-256: `023DCE66D265BDD159AB14781686DDC80FB3A76E6DDA143E1319073A0883C662`.

The signed bundle is built with Hermes, R8 minification, and resource shrinking. Its ARM architectures are `arm64-v8a` and `armeabi-v7a`; minimum Android API is 24 and target API is 36. The existing private upload key is used. Private signing files must stay outside any shared ZIP/report.

An AAB is the upload format. Google Play generates and signs the device APKs from it; it is not a file to install by tapping on a phone. New Google Play apps have required AAB publication since August 2021. [Android App Bundle documentation](https://developer.android.com/guide/app-bundle).

The current mobile-app target requirement is Android 16 / API 36 for new apps and updates from 31 August 2026, with possible extensions. This bundle targets 36. That checks one technical requirement; it does not establish approval of the account, listing, Families declarations, or production access. [Current target API requirements](https://support.google.com/googleplay/android-developer/answer/11926878).

## Reproduce the build and validation

Run sequentially from the workspace in PowerShell:

```powershell
& .\scripts\build-android-bundle.ps1 `
  -SdkRoot 'D:\CodexAndroidBuild\sdk' `
  -JavaRoot 'D:\CodexAndroidBuild\jdk\jdk-17.0.20.1+1' `
  -BundleName 'urdu-learning-for-kids-1.0.18.aab'

& .\scripts\verify-android-bundle.ps1 `
  -BundlePath '.\artifacts\urdu-learning-for-kids-1.0.18.aab'
```

The build stages the project at `D:\CodexAndroidBuild\project` because native build paths with spaces are unreliable on this host. It cleans only the staged application build directory, compiles `:app:bundleRelease`, copies the new bundle and release mapping into `artifacts`, and verifies its JAR signature. Run one native build at a time because APK and AAB scripts share this staging directory.

The verification utility uses the downloaded official bundletool 1.18.3. It verifies signature and bundle structure; reads compiled package/version/API metadata; checks ARM64 inclusion and release debuggability; checks that no signing/environment file was packaged; and records compressed size contributors. It never uploads, installs, or modifies a device. [Official bundletool documentation](https://developer.android.com/tools/bundletool).

Detailed outputs live in `output/aab-release/`: build log, compiled manifest, bundle config, signature output, and `bundle-verification.json`. The JSON hash identifies the exact bundle checked. Its compressed entry totals are archive sizes, not the final per-device Play download size.

## Android layout parity

Both platforms already use the same responsive calculations, bundled fonts, illustrations, and stage components. The useful target is matching composition, element proportions, and safe placement at the same **app-window size in dp**, rather than comparing a native screenshot's raw pixels against a CSS screenshot without accounting for density.

The 136 browser previews are 17 states × four sizes × two orientations. Where Android honors the retained orientation requests, each state has one requested orientation. The proposed baseline is **17 states × four sizes × two navigation modes = 136 native capture cases**, plus separate startup, resume, modal, cutout, and transient-bar checks. These captures have not been run.

Android 16 adds an important tablet exception: for apps targeting API 36, orientation restrictions are ignored on displays whose smallest width is at least 600dp. This manifest has no temporary compatibility opt-out. Preserve the app's existing orientation requests, but also test the Android 16 tablet in both orientations: **34 supplementary cases**, making 170 planned cases when that platform rule applies. The opposite-orientation browser tablet references become relevant there. The platform behavior has been checked in documentation, not observed on a device in this session. [Android 16 adaptive-layout changes](https://developer.android.com/about/versions/16/behavior-changes-16#adaptive-layouts).

Use the [native comparison guide](../android-layout-parity-testing.md), `output/aab-release/android-layout-capture-plan.json`, and `scripts/capture-android-layout.ps1`. They identify each browser reference, expected orientation, logical size, and device evidence. Android-specific font/SVG positioning must be checked with later letters as well as the first letter shown in the browser gallery.

Do not remove cutout insets or shrink controls to force a pixel match. Compare the corresponding safe region, confirm Urdu dots are visible, and require at least 48dp tappable bounds. Transient bars are allowed to overlay the app temporarily; check that layout and usable controls recover after they disappear.

## Recommended real-device release test

1. Upload this exact AAB to **Play Console → Test and release → Testing → Internal testing → Create release**. Verify the package and code 19 before saving. Use the existing upload certificate registered for this app. Review any validation errors and the app bundle explorer's device compatibility details before distributing it.
2. Add your testing accounts, publish the internal test, and install through the tester opt-in link. Google recommends internal testing before expanding to closed/open testing. This verifies Play-generated splits, app signing, assets, and installation rather than only a separately assembled APK. [Play testing documentation](https://support.google.com/googleplay/android-developer/answer/9845334).
3. Use a real low-end phone, a current phone, and a tablet. Run both three-button and gesture navigation wherever the test device supports them. Confirm cold launch, lesson loading, back, Next, Listen/Stop, quizzes, completion, progress after restart, background/resume, system dialogs, and offline launch.
4. Capture the Learn states with the supplied script and compare their matching browser references. Record API level, effective size/density, font scale, cutout and navigation mode. Check first/last/long words and the later letters whose SVG positions have native corrections.
5. Review Play's pre-launch report in addition to your hands-on checks. An automated device report does not replace checking the exact Learn composition and audio behavior.

The archive is ARM-only. For an Intel Windows x86_64 emulator, build a **separate test APK** with `scripts/build-android.ps1 -Architectures 'x86_64' -ApkName 'urdu-1.0.18-emulator.apk'` and the same SDK/JDK arguments. Do not rename the ARM AAB/APK and assume it has x86_64 libraries. Keep the ARM AAB as the upload artifact. The current host has no configured emulator or enabled accelerator; a connected phone is the shortest route to genuine native evidence.

## Performance checks after installation

Use the release app, not Expo Go. Choose the connected serial explicitly:

```powershell
$taskAdb = 'D:\CodexAndroidBuild\sdk\platform-tools\adb.exe'
$taskSerial = 'YOUR_CONNECTED_SERIAL'
$taskPackage = 'com.orbly.urduforkids'
& $taskAdb -s $taskSerial shell dumpsys gfxinfo $taskPackage reset
& $taskAdb -s $taskSerial shell dumpsys meminfo $taskPackage
& $taskAdb -s $taskSerial shell dumpsys battery
& $taskAdb -s $taskSerial shell dumpsys thermalservice

# After two minutes idle, then ten minutes of lessons/audio/games and resume:
& $taskAdb -s $taskSerial shell dumpsys gfxinfo $taskPackage framestats
& $taskAdb -s $taskSerial shell dumpsys meminfo $taskPackage
& $taskAdb -s $taskSerial shell dumpsys battery
& $taskAdb -s $taskSerial shell dumpsys thermalservice
```

Record before/after values and conditions; charging, battery level, ambient temperature, screen brightness, and OEM thermal reporting affect interpretation. Some older Android builds do not expose `thermalservice`. This release has no measured temperature, battery, frame-rate, or memory-soak result yet.

## Final verification

| Check | Result |
| --- | --- |
| `:app:bundleRelease` | Passed: BUILD SUCCESSFUL in 15m44s; 307 tasks, 62 executed. |
| Signature | Verified; upload certificate SHA-256 matches the previous signed 1.0.17 bundle. Live Play upload-certificate matching has not been rechecked. |
| bundletool 1.18.3 | Validation passed; compiled manifest confirms package, 1.0.18/code 19, min 24, target 36 and release debuggability. |
| Architectures | ARM64 and ARMv7 present. |
| Packaging hygiene | Zero keystore/environment files matched the packaged-file check. This is not a complete secret/security audit. |
| Staged source identity | All 29 checked layout, root, orientation and native-bridge files match the workspace SHA-256. |
| R8 bridge retention | Release mapping retains `ImmersiveSystemUIModule` and `hideSystemBars(Promise)`. |
| Version consistency | Code-19 Expo/native release-version test passed. The last full code test suite passed 240/240 before this version-only bump. |
| Generated APKs | bundletool generated a universal APK from this exact AAB for structural inspection; its compiled package/version/APIs/ABIs match. It is debug-signed for inspection only, not the distributed upload artifact or a device test. |
| ZIP alignment | Bundle requests `PAGE_ALIGNMENT_16K`; the derived APK passes `zipalign -c -P 16 -v 4`. |
| ARM64 load segments | All 14 libraries match the inspected prior APK byte-for-byte; 43/43 PT_LOAD checks pass. |
| Strict RELRO criterion | 13/14 libraries fail the current guide's exact end-modulo rule; measured rounded protection ranges show zero conflicts with non-RELRO writable bytes. Runtime failure is unproven. |
| Device layout/audio/lifecycle/performance checks | NOT RUN; no connected device or configured emulator. |
| Play-generated installation / Console acceptance | NOT RUN; no upload or release submission performed in this task. |

The 16 KiB check is not fully closed. The strict RELRO findings are preserved even though the examined AOSP linker source and binary ranges do not demonstrate the described writable-tail crash. Do not treat successful compilation, ZIP alignment, or React Native's support statement as proof of runtime compatibility. Before production, run the exact release on a confirmed 16 KiB kernel (`adb shell getconf PAGE_SIZE` reports `16384`) with compatibility fallback disabled and inspect startup/linker logs plus native-dependent images/audio/navigation. See `output/aab-release/compatibility-final-aab/report.md` and the accompanying detailed investigation. [Android page-size guidance](https://developer.android.com/guide/practices/page-sizes).

The largest compressed AAB groups are images/illustrations **22.03 MB**, recorded audio/video **20.77 MB**, build metadata/symbols **11.41 MB**, native libraries **8.81 MB**, compiled Android code **3.60 MB**, JavaScript/other assets **1.23 MB**, and fonts **0.61 MB**. Archive metadata and signing overhead account for the remaining difference. Build symbols and obfuscation mapping are useful diagnostics and are not the same as a user's installed asset download; this archive size is not a measured Play per-device download size. No learning assets were removed to reduce it.

Machine-readable checks are in `output/aab-release/bundle-verification.json`, `release-summary.json`, `source-snapshot.json`, and the compatibility report. Native capture cases remain planned, with zero native screenshots collected.
