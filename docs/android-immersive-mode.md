# Android immersive system UI

The app requests hidden Android status and navigation bars from one root owner, including launch, font loading, activity loading, normal routes, and the app error boundary. Android edge swipes can still reveal transient system controls. This implementation adds **no dependencies**.

## Implementation and compatibility

The project uses Expo SDK 54 and React Native 0.81.5. Android edge-to-edge remains enabled in `app.json` and `android/gradle.properties`; compile/target SDK is 36 and minimum SDK is 24.

Expo SDK 54 documents that `NavigationBar.setBehaviorAsync()` requires edge-to-edge to be disabled, and that its navigation-bar APIs do not affect devices using gesture navigation. Those constraints make that API unsuitable for this project's combined edge-to-edge and gesture-navigation requirement. [Expo NavigationBar, SDK 54](https://docs.expo.dev/versions/v54.0.0/sdk/navigation-bar/).

The implementation instead uses the AndroidX window-insets controller already available in the native project. Android documents `hide(WindowInsetsCompat.Type.systemBars())` for hiding both bars and `BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE` for temporary, overlaid bars that hide again after a timeout. [Android immersive-mode guidance](https://developer.android.com/develop/ui/views/layout/immersive).

Ownership is shared through one native operation:

- `App.tsx` mounts `components/useImmersiveSystemUI.ts` once, before font loading can return a loading screen. Android owns bar visibility through this hook and the native activity, without route-level status-bar overrides.
- The hook calls `NativeModules.OrblySystemUI.hideSystemBars()` on mount and on a transition back to active AppState. It serializes overlapping requests, handles rejected promises, removes its listener on cleanup, and prevents queued work after unmount. iOS and web do not call the bridge.
- `android/app/src/main/java/com/orbly/urduforkids/ImmersiveSystemUIModule.kt` implements `OrblySystemUI`. It validates the current activity, runs on the UI thread, and calls `MainActivity.enterImmersiveMode()` rather than defining another bar policy. `MainApplication.kt` registers its package.
- `MainActivity.enterImmersiveMode()` uses `WindowCompat.setDecorFitsSystemWindows(window, false)`, requests hidden `systemBars()`, and sets transient swipe behavior. Activity creation, resume, restored window focus, and configuration changes reapply this same operation as native lifecycle fallbacks.

The existing `SafeAreaProvider`, live `useSafeAreaInsets()`, activity bounds, and responsive stage remain in use. Hiding bars must not replace device insets with hardcoded zeroes: cutouts, rounded corners, transient system UI, and rotation can still affect the safe region. `ActivityStage` and `ScreenStage` continue consuming the applicable live insets exactly once. App navigation and existing native orientation locks remain unchanged.

Story video fullscreen uses the installed `expo-video` native fullscreen activity. Its `FullscreenPlayerActivity.kt` already hides both bars and uses transient swipe behavior, with a compatibility implementation before API 30. This was checked in installed SDK source; actual fullscreen-video visibility and return-to-app behavior remain part of the device checklist.

## Fresh native build required

The bridge must be compiled into a new Android binary. Expo Go does not include `OrblySystemUI`; a JavaScript reload cannot add it. Missing-bridge and request failures are logged explicitly. A release build or custom development build from this native project is required for meaningful verification.

The SDK on this host is `D:\CodexAndroidBuild\sdk`; Java is `D:\CodexAndroidBuild\jdk\jdk-17.0.20.1+1`. Earlier archived APKs and the archived 1.0.17 AAB predate this change. Use the newly built APK, not an older artifact or an AAB passed directly to `adb install`. For an x86_64 emulator, a separate APK build must include x86_64 native libraries; the verified release APK below contains ARM libraries.

The fresh signed release APK is `artifacts/urdu-immersive-mode.apk`: package `com.orbly.urduforkids`, version **1.0.17 / code 18**, minimum API **24**, target API **36**, and ABIs **arm64-v8a** and **armeabi-v7a**. It is **74,082,625 bytes**. The build completed with **BUILD SUCCESSFUL in 15m47s**, recorded in `output/android-immersive-build.log`, and its **v2 signature was verified**.

SHA-256: `A60ECE30BBB10A46C8D0A38213F172666CE93D22B3D8AFB931066ADC90DBF16D`.

A subsequent signed Play bundle is available at `artifacts/urdu-learning-for-kids-1.0.18.aab` (code 19), containing this implementation and the existing responsive layouts. See `docs/release/android-bundle-1.0.18.md` for its exact hash, bundle validation, native compatibility findings, and outstanding device tests. The code-18 APK below cannot substitute for testing the final code-19 Play release.

## Install, launch, and lifecycle commands

Run from the workspace in PowerShell. Choose the serial returned by `devices -l`; do not leave `emulator-5554` unchanged when targeting another test device.

```powershell
$taskAdb = 'D:\CodexAndroidBuild\sdk\platform-tools\adb.exe'
$taskSerial = 'emulator-5554'
$taskPackage = 'com.orbly.urduforkids'
$taskActivity = 'com.orbly.urduforkids/.MainActivity'
$taskApk = (Resolve-Path '.\artifacts\urdu-immersive-mode.apk').Path
$taskEvidence = Join-Path (Get-Location) 'output\android-immersive-mode'
New-Item -ItemType Directory -Force -Path $taskEvidence | Out-Null

& $taskAdb devices -l
& $taskAdb -s $taskSerial shell getprop ro.build.version.sdk
& $taskAdb -s $taskSerial shell getprop ro.product.cpu.abi
& $taskAdb -s $taskSerial install -r $taskApk
if ($LASTEXITCODE -ne 0) {
  throw "APK installation failed (exit $LASTEXITCODE); stop before testing a possibly stale APK."
}
& $taskAdb -s $taskSerial shell dumpsys package $taskPackage |
  Select-String 'versionName|versionCode|minSdk|targetSdk'

# Cold launch, preserving saved application data.
& $taskAdb -s $taskSerial shell am force-stop $taskPackage
& $taskAdb -s $taskSerial shell am start -W -n $taskActivity

# Background with Home, then bring the existing app back to the foreground.
& $taskAdb -s $taskSerial shell input keyevent KEYCODE_HOME
& $taskAdb -s $taskSerial shell am start -W -n $taskActivity
```

Confirm launch, Home, and foreground visibly. Also return through Recents, open and dismiss a system surface, and rotate through existing route transitions. These exercise native focus/configuration fallbacks as well as the root AppState listener.

## Navigation mode on a test emulator

On a physical device, use its existing mode or change it manually as part of an explicitly chosen test setup. The following automated changes are guarded for an emulator and must not alter a physical user's navigation settings. Inspect available overlays first; OEMs and system images can use different names. If either listed overlay is absent, select the mode through that test emulator's Settings UI instead.

```powershell
if ($taskSerial -notlike 'emulator-*') {
  throw 'Automated navigation-mode changes are restricted to the test emulator.'
}
& $taskAdb -s $taskSerial shell cmd overlay list |
  Select-String 'navbar'
& $taskAdb -s $taskSerial shell settings get secure navigation_mode

# Run the checklist in three-button mode.
& $taskAdb -s $taskSerial shell cmd overlay enable-exclusive --category com.android.internal.systemui.navbar.threebutton
& $taskAdb -s $taskSerial shell am start -W -n $taskActivity

# Repeat the same checklist in gesture mode.
& $taskAdb -s $taskSerial shell cmd overlay enable-exclusive --category com.android.internal.systemui.navbar.gestural
& $taskAdb -s $taskSerial shell am start -W -n $taskActivity
```

Record the active mode shown in Settings and the overlay output. A secure setting alone is not enough to establish the rendered navigation mode on every Android implementation.

## Window state, screenshots, and logs

Repeat this evidence capture after each relevant state. Set `$taskState` to a distinct name such as `threebutton-cold-launch`, `gesture-resume`, `landscape-cutout`, or `activity-loader`. Capture immediately after a transient reveal and again after it settles.

```powershell
$taskState = 'threebutton-cold-launch'
& $taskAdb -s $taskSerial shell wm size
& $taskAdb -s $taskSerial shell wm density
& $taskAdb -s $taskSerial shell dumpsys window |
  Set-Content -LiteralPath (Join-Path $taskEvidence "$taskState-window.txt") -Encoding utf8
& $taskAdb -s $taskSerial shell dumpsys window |
  Select-String 'mCurrentFocus|mFocusedApp|com.orbly|RequestedVisibleTypes|InsetsState|statusBars|navigationBars|displayCutout'

# Pull the PNG instead of relying on shell redirection to preserve binary bytes.
$taskDeviceShot = "/sdcard/orbly-$taskState.png"
& $taskAdb -s $taskSerial shell screencap -p $taskDeviceShot
& $taskAdb -s $taskSerial pull $taskDeviceShot (Join-Path $taskEvidence "$taskState.png")

$taskAppPid = (& $taskAdb -s $taskSerial shell pidof -s $taskPackage).Trim()
& $taskAdb -s $taskSerial logcat -d "--pid=$taskAppPid" -v threadtime |
  Set-Content -LiteralPath (Join-Path $taskEvidence "$taskState-logcat.txt") -Encoding utf8
Get-Content -LiteralPath (Join-Path $taskEvidence "$taskState-logcat.txt") |
  Select-String 'OrblySystemUI|immersive|system-bar|E_NO_ACTIVITY|E_ACTIVITY_DESTROYED|E_ACTIVITY_UNAVAILABLE|E_SYSTEM_UI|AndroidRuntime|ReactNativeJS'
```

For a live log during reproduction, run `& $taskAdb -s $taskSerial logcat "--pid=$taskAppPid" -v threadtime` in a separate terminal and stop it after the case. Refresh the PID after restarting the app. A hidden-bar request in a window dump demonstrates requested state; it does not by itself prove the system rendered both bars hidden. Evaluate the app's window/insets state together with native screenshots and direct interaction.

## Manual acceptance checklist

Run every applicable row in both **three-button** and **gesture** navigation. Include a notched phone and a tablet, portrait and both landscape directions where the existing route policy permits them, and transitions into or out of landscape activities. Inspect cutouts on the left and right rather than testing only one landscape direction.

| Case                          | Expected result                                                                                                                                                   | Evidence                                                                |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Cold launch and splash        | Android status/navigation bars hide as the app takes focus; system exit gestures remain usable.                                                                   | Launch screenshot, package version, window dump.                        |
| Fonts and app loading         | The root policy still applies while fonts and initial assets load.                                                                                                | Loading screenshot and app log.                                         |
| Home and foreground           | Returning through launcher or Recents reapplies immersive mode without duplicate listeners or repeated errors.                                                    | Before/after screenshots and log.                                       |
| Transient edge swipe          | System controls can appear temporarily above the app and settle back; content does not become permanently inset or obstructed.                                    | Immediate and settled screenshots.                                      |
| Window focus loss/restoration | Dismissing a system surface returns to the intended bar state.                                                                                                    | Focus/restore screenshots and window dump.                              |
| Rotation and cutout           | Background fills the screen; back, tiles, and footer controls stay inside current safe bounds.                                                                    | Portrait and both landscape screenshots with insets.                    |
| Tablet                        | Centered content and full-screen backgrounds remain correct at tablet ratios in both orientations.                                                                | Tablet screenshots, mode, viewport, and density.                        |
| Route changes                 | Home, Discover, every Learn category, lesson quiz, tracing, games, stories/poems, profile, parent gate, garden, celebration, and rest preserve the common policy. | Representative route screenshots and transition log.                    |
| Activity loading and errors   | Loader, unavailable media/audio feedback, recoverable screen errors, and the app error boundary remain within the root policy.                                    | Controlled test-state screenshots; record unavailable cases as not run. |
| Keyboard and modal dismissal  | Profile/parent input and reminder/gate dialogs remain usable; returning to the app restores the intended system UI and safe bounds.                               | Open/dismiss screenshots and log.                                       |
| Resize/font/display stress    | System font scale 1.3 and larger display size do not cause Urdu clipping or buttons to occupy cutout/system-control space.                                        | Settings recorded alongside screenshots.                                |

Transient system controls are intentional behavior, not a permanent-visibility failure. Record any platform-controlled exceptions separately. Native gesture-handle appearance and actual system visibility require device observation; simulated safe-area values do not establish either.

## Verification status

**Native device visual checks: NOT RUN.** The checked host has no connected ADB device, no installed emulator/system image or AVD, and no enabled hardware accelerator. WHPX, Virtual Machine Platform, and Hyper-V are disabled; no AEHD/HAXM driver was found. Therefore neither three-button nor gesture visibility, native cutout behavior, nor tablet rendering has been verified on a device.

| Validation                                                               | Result                                                                                            |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| TypeScript typecheck                                                     | Passed (`npm run typecheck`).                                                                     |
| Hook lifecycle tests (`tests/immersive-system-ui.test.cjs`)              | 7 passed: mount/resume, request coalescing, cleanup, failure handling, platform guards.           |
| Simulated inset/layout tests (`tests/immersive-layout.test.cjs`)         | 6 passed, covering 144 Learn stage evaluations with persistent cutouts and both navigation modes. |
| Full test suite                                                          | 240 passed, 0 failed (`npm test`).                                                                |
| Fresh native release build, artifact path, ABIs, version, signature/hash | Passed: signed `artifacts/urdu-immersive-mode.apk`, 1.0.17/code 18, ARM ABIs; BUILD SUCCESSFUL in 15m47s, v2 signature verified. Size and SHA-256 recorded above. |
| Three-button/gesture native screenshots and lifecycle checks             | Not run; a connected test device or configured emulator is required.                              |

Automated lifecycle tests exercise scheduling, foreground reapplication, cleanup, and failure handling. Simulated inset tests exercise application layout calculations. Compilation and these tests are separate from proving Android's actual bar visibility or native rendering.
