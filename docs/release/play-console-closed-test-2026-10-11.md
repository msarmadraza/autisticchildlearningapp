# Closed testing update — 11 October 2026

## Result

Submitted `1.0.18 - Closed testing`, version code **19**, to the existing **Closed testing - Alpha** track for **Urdu for Kids: Learn & Trace** (`com.orbly.urduforkids`). Dashboard update status: **In review**. Publishing overview showed automated quick checks running, with the change queued for review once checks succeed.

Managed publishing was already **on** and was preserved. The release is not yet available to closed testers; once approved, it must be published through Publishing overview.

## Testing continuity

Before and after submission, the app dashboard displayed exactly:

> 12 testers have currently been opted in for 7 days continuously

No tester enrollment settings, countries, opt-in links, or track status were changed. The existing active Alpha test was updated, rather than creating or pausing a track. Seven additional continuous days remain toward the 14-day criterion, provided at least 12 qualifying testers remain continuously opted in. Google controls eligibility and the counter.

Google's official documentation bases this requirement on continuous tester opt-in and explicitly recommends updating the app during closed testing:
https://support.google.com/googleplay/android-developer/answer/14151465?hl=en

## Bundle selection and checks

The browser already contained a draft with a failed duplicate upload: version code 19 had already been used. Removed that failed upload entry and added the existing **19 (1.0.18)** bundle from Play Console's library. No rebuild or additional version code was necessary.

- Existing track ID: `4699811027543540505`.
- Existing served release before submission: `1.0.8 - Closed testing`, code 9, released 1 October.
- Selected bundle artifact ID: `4860239499988117439`.
- Selected bundle: API 24+, target SDK 36, ARM64 and ARMv7, all four screen layouts.
- Play Console reported **Supports 16 KB**.
- Release comparison showed zero devices losing support across all listed form factors.
- Two nonblocking warnings: missing deobfuscation mapping and missing native debug symbols. These affect crash diagnosis; submission remained enabled.
- Rollout percentage: 100% of the existing Alpha track.
- Only one change was submitted: the Alpha release update.

Release notes (en-GB):

```text
Improved Learn layouts across phone and tablet sizes.
Android system bars hide for an immersive experience and hide again when returning to the app.
```

## Evidence

- `output/play-console-2026-10-11/alpha-submission.jpg`: publishing overview showing the Alpha change in review and managed publishing on.
- `output/play-console-2026-10-11/testing-continuity.jpg`: post-submission dashboard showing 12 testers and seven continuous days.

No production release was submitted. No native runtime testing was performed during this Console operation.
