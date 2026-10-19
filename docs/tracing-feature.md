# Guided Urdu tracing

The Trace & Write screen now supports all **32 distinct letter designs in the 93 supplied SVGs**. The files represent letter variants rather than 93 different letters. Every original is retained in `assets/tracing/source/`; `data/tracing-letters.ts` records the source numbers for each letter, its ordered centerlines, dots and writing hints.

## Behavior

- One clear arrow blinks through three spaced checkpoints before a stroke. While the child draws, a single arrow stays a useful distance ahead and rotates to the local curve tangent; it disappears near the endpoint instead of bunching up. A golden star marks the start or the place to resume.
- Accepted movement fills the complete stroke width from border to border. Each stroke and dot uses a silhouette derived from the supplied artwork; the ink stays inside that shape and leaves inner openings clear. Fill advances in writing order, including through tight curves and repeated loop crossings. A finished letter uses one complete silhouette to avoid seams between steps.
- Only the current stroke can advance. A wrong start, backward attempt or shortcut does not complete the letter. Small wobbles and sparse touch events are tolerated; accepted ink follows the guide.
- Lifting mid-stroke keeps progress. Resume at the star. Finishing a stroke requires lifting before the next stroke or dot; dragging across dots cannot collect them.
- Dots are tapped individually after the body. Ttay, Ddal and Rray include a separate small ط mark. Wao, Fay, Qaaf, Suad and Zuad begin at the body/loop join and continue around the loop into the tail or bowl in Urdu writing order; Suad and Zuad keep that body as one continuous stroke.
- Watch demonstrates every step without changing progress or earning rewards. It can be stopped at any time. Reduced motion uses static numbered arrows and a manual next-step demonstration.
- Completing every step automatically saves the letter and awards three stars once. Replays keep the existing reward. Restart, next/previous, the complete letter library and eight always-visible crayon colors are available.
- Touch handling uses the actual measured canvas size. Page scrolling is disabled while a stroke is engaged. Timers stop when the app is backgrounded, the screen unmounts, the library opens or the letter completes. The tracing scene places every white, untraced letter directly over the full-color garden with a slim white border and fine dark outer line, a separately layered large Bhalu coach standing higher on the grass, and an always-open vertical rail of eight crayon colors.

## Artwork

The original guides are not replaced by font glyphs. Several supplied SVGs contain Canva masks and embedded raster images. To render consistently on Android, iOS and web, `scripts/build-tracing-assets.cjs` makes cropped, proportionally scaled 960×960 transparent guides from those files. The app displays these with vector ink and animated vector arrows above them. `assets/tracing/asset-map.json` records the crop and scale for every guide.

Centerlines are authored against the normalized artwork. Their visual review overlays are in `docs/tracing-review/paths-1.png` and `paths-2.png`. The originals stay unchanged. `52.svg` and `53.svg` are identical Suad variants; Zuad has only `54.svg`.

`scripts/build-tracing-fills.py` generates `data/tracing-fills.json` and `data/tracing-silhouettes.json` from the normalized guides and writing paths. It needs Python with NumPy, Pillow and OpenCV only at build time; the app adds no runtime graphics dependency. It closes two small open joins in the derived Suad/Zuad masks and preserves their inner openings. Those letters' centerlines begin at the loop/body join, rise around the upper loop, and then continue through the bowl. The original files are unchanged. Completed shapes are reviewed in `fills-1.png` through `fills-4.png`; `reveal-*.png` shows advancing fills rendered with the same clipping and overlap as the app.

Supplied designs: Alif, Bay, Pay, Tay, Ttay, Say, Jeem, Chay, Khay, Dal, Ddal, Zaal, Ray, Rray, Zhay, Seen, Sheen, Suad, Zuad, Toay, Zoay, Ain, Ghain, Fay, Qaaf, Laam, Meem, Noon, Wao, Gol Hay, Choti Yay and Bari Yay.

The attachments do not include separate designs for ح، ز، ک، گ، ں، ھ، ء. Those have not been silently substituted with unrelated artwork.

## Run and verify

```sh
npm install
npm run web
npm run typecheck
npm test
npx expo export --platform all
```

The standard Expo entry point supports Expo Go. Native Android source is generated in `android/`; standalone release builds package the JS, fonts and art and do not need a development server. The generated Android release configuration currently uses a development signing key for local installation, not store distribution.

### Rebuild the local Android APK

Run `npm run android:apk` in PowerShell after installing dependencies. `scripts/build-android.ps1` stages the project under `D:\CodexAndroidBuild\project`, outside the workspace's path with spaces, and uses JDK 17, Android SDK 36 and Gradle 8.14.3. It accepts `-BuildRoot`, `-SdkRoot`, `-JavaRoot`, `-Architectures` and `-ApkName` overrides. Rebuild this update with `npm run android:apk -- -ApkName urdu-tracing-border-fill.apk`. The local SDK and JDK used for this delivery are under `D:\CodexAndroidBuild`.

The default build includes `arm64-v8a` and `armeabi-v7a`, copies the APK to `artifacts/urdu-tracing-full.apk`, verifies its signature and prints its SHA-256 hash. Minimum supported Android is 7.0 (API 24). No Metro server is needed to run this standalone APK.

## Validation

- 90 automated tests pass: 15 existing reward/persistence tests, 72 tracing tests and 3 fill-geometry/reveal tests.
- Every letter completes with dense, sparse and gently wobbled inputs. Tests cover wrong-direction tracing, skipped dots, shortcuts, mid-stroke lifting, off-trail recovery, shared loop start/end points, invalid coordinates and reset isolation.
- TypeScript checks and production web, Android Hermes and iOS Hermes exports pass.
- Browser tests cover Bay and Pay tracing with real pointer drags, lifting/resuming, all three Pay dots in order, early-dot rejection, Ttay's separate ط mark, automatic completion, saved stars after a full reload, demonstration isolation and the complete letter library; phone layout is checked at 390×844.
- All 93 archived SVGs were verified byte-for-byte against the supplied Downloads files.
- The original SVGs and centerline overlays have been visually inspected. Writing hints are English; this feature does not add voice recordings.
- The border-fill update is checked in Chrome using the Sheen and Ddal demonstrations, plus Fay's loop opening; stopping demonstration preserves the user's saved stars and tracing progress. All 32 full silhouettes and representative 15%, 45%, 75% and complete renders are visually reviewed.

## Android delivery

The standalone local test APK is `artifacts/urdu-tracing-border-fill.apk` (78,030,176 bytes, about 74.4 MiB). The native release build completed successfully, including Android's release lint checks. APK v2 signature verification and 16 KB ZIP alignment checks passed. Its resource table contains all 32 expected tracing guides, and the package includes the offline Hermes bundle and native app libraries for both ARM architectures.

Package: `com.orbly.urduforkids`, version `1.0.1` (version code 2). SHA-256: `e2957507b54b0876673708863bfcd31875432dbf841e430fa38a3e9af0205efc`. The checksum is also saved beside the APK; structured verification results are in `docs/tracing-review/apk-border-fill-verification.json`. The earlier `urdu-tracing-full.apk` is retained as the previous version.

Physical Android testing was not performed because no Android device was connected. Browser interaction checks and native build/package verification are complete; installation, launch and touch behavior on a physical phone remain to be checked.
