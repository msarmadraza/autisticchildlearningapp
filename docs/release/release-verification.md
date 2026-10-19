# Release verification — Urdu Learning for Kids 1.0.2

## Identity

- Package: `com.orbly.urduforkids`
- Version: `1.0.2`
- Version code: `3`
- Minimum SDK: `24`
- Target SDK: `36`
- Upload-key alias: `orbly-upload`
- Upload certificate SHA-256: `69:8B:45:D5:30:B0:14:5F:A9:74:E5:BD:B9:7E:DF:68:70:85:44:9F:D8:80:E9:69:4A:FD:54:30:DF:AB:17:D1`
- Final AAB size: `71,060,734` bytes (`67.77 MiB`)
- Final AAB SHA-256: `B340DD9A6EC4FEC62A3832F17D660D079A71B1FB269703800C5D736CF22D6466`

## Automated checks

- TypeScript typecheck: passed
- Node test suite: 191/191 passed
- Android release build: passed with R8 minification and resource shrinking
- AAB signature verification: passed
- Final merged manifest: version code 3, target API 36, microphone permission absent
- Expo Doctor: 17/18 checks passed; the remaining notice concerns native folders requiring manual app-config synchronization, which is handled in this release's Android manifest and Gradle files
- Upload signing refuses to fall back to the debug key
- Runtime image pass: 211 referenced PNG assets converted to WebP; referenced image bytes reduced from 232,161,629 to 23,183,634

## Reviewed behavior

- Responsive level progress now advances through multiple levels instead of remaining at level 1.
- Level number is exposed consistently on dashboard/profile avatar accessibility labels.
- Poem audio has visible, accessible back/forward 10-second controls. Two illustrated stories are marked coming soon.
- Local persistence covers profile, progress, settings, rewards and garden state.
- No cloud backend or account service is configured; this is intentional for the current local-first release.
- Microphone, camera, location, contacts, external storage and advertising-ID permissions are absent from the release manifest.
- Android backup and device transfer are disabled for app-private data.
- Store-facing “no ads” promises were removed so later compliant monetization does not contradict current marketing copy.

## Manual checks still required

- Confirm the public contact email and the provider name shown in the legal documents.
- Host the privacy policy at a public URL.
- Create a separate Play Console app for `com.orbly.urduforkids`; leave the existing `com.orblystudios.urduforkids` draft untouched.
- Run Play Internal testing and inspect the Play pre-launch report.
- Verify the Play-generated install on physical devices; no physical Android device was attached during this build review.
- Confirm the store screenshots and feature graphic match version 1.0.2 exactly.
