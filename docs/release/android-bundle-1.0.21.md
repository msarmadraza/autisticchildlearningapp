# Android compatibility — 1.0.21 (22)

The Android build keeps Expo SDK 54 and React Native 0.81.5. It targets API 36 and supports API 24 and later. The package remains `com.orbly.urduforkids`.

- **Edge-to-edge:** the Android build migrates the three reported `Window` color APIs out of the React Native AAR. The existing inset, cutout and immersive behavior stays in place. Android 14 and earlier use theme colors; Android 15 and later use platform edge-to-edge behavior. The Gradle migration is pinned to the current React Native version so a dependency upgrade requires reviewing it.
- **Large screens:** `MainActivity` has no manifest orientation lock and is resizable. Android retains the app's existing orientation preferences on compact fullscreen phones. Tablets, unfolded foldables and multi-window sessions are free to adapt. Trace, game controls, launch artwork and poem playback fit portrait or narrow windows without new artwork.
- **Media playback:** Expo Audio's unused foreground media permission and service are excluded from the native manifest. Audio still plays while the app is open; the app does not offer background or lock-screen playback. Do not select a foreground service use case for this build. Check Play's analysis after uploading; active older bundles may still declare the permission.

Official references: [Android edge-to-edge](https://developer.android.com/develop/ui/views/layout/edge-to-edge), [Android 16 large screens](https://developer.android.com/about/versions/16/behavior-changes-16), [Expo permission removal](https://docs.expo.dev/guides/permissions/), [Play foreground service declarations](https://support.google.com/googleplay/android-developer/answer/13392821).

## Verification

The signed bundle is `artifacts/urdu-learning-for-kids-1.0.21.aab` (61,934,885 bytes). Its signature and bundletool validation passed, and it uses the same upload certificate as 1.0.20. The final manifest has no fixed orientation or foreground service declarations or permissions. The final DEX scan found zero calls to the three reported Window APIs. All 560 packaged images and fonts match the previous release byte for byte. Evidence is in `output/android-compat-1.0.21/`. The bundle was not uploaded.

TypeScript and all 308 automated tests passed. The suite checks lesson geometry, Android orientation request dispatch, compact and split-screen game controls, and a partial Trace drawing surviving a window resize. Tests are not screenshots or native-device runs.

The prior signed 1.0.20 bundle contains six direct invocations of the three flagged APIs, a portrait orientation attribute, and the foreground service permission. The build verifier checks the replacement bundle's manifest and scans every base DEX file for the three API calls. Use the existing local signing setup:

```powershell
npm run android:aab
pwsh -NoProfile -File scripts/verify-android-bundle.ps1 -BundlePath artifacts/urdu-learning-for-kids-1.0.21.aab -CheckAdaptiveAndroid -OutputRoot output/android-compat-1.0.21/bundle
```

## Device checks before rollout

1. **Android 14 or 15 phone:** open Home, Learn, Trace, and a game. Verify familiar portrait menus and landscape activities. Reveal and dismiss system bars with gestures and with three-button navigation; check edge buttons and cutouts.
2. **Android 16 tablet or unfolded foldable:** rotate in Home, a lesson, Trace, and each game. Check portrait and landscape layouts, split screen, and folded/unfolded transitions. Trace a stroke before resizing; check the drawing, crayon and Back behavior afterward.
3. **Media:** play a lesson clip and a poem. Return to Home or background the app during playback, then reopen. Check that in-app sound works, there is no media foreground notification, and there is no unexpected background playback.

No Android device was attached and no emulator was configured in the build environment. Native visual checks and Play Console analysis remain separate from local bundle verification.
