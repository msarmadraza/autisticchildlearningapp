# Release verification — Urdu for Kids: Learn & Trace 1.0.3

## Android bundle

- Package: `com.orbly.urduforkids`
- Version name: `1.0.3`
- Version code: `4`
- Minimum SDK: `24`
- Target SDK: `36`
- Signed AAB: `artifacts/urdu-learning-for-kids-1.0.3.aab`
- AAB size: `70,940,250` bytes (approximately `67.65 MiB`)
- AAB SHA-256: `9C36A396C6AA9602B1A0425DEFB9539F2BA74A8F44606D1EF5433FFE8259F31B`
- Upload certificate SHA-256: `69:8B:45:D5:30:B0:14:5F:A9:74:E5:BD:B9:7E:DF:68:70:85:44:9F:D8:80:E9:69:4A:FD:54:30:DF:AB:17:D1` (same key as version-code-3 bundle)
- The staged Android launcher icon matches `assets/art/app-icon-bhalu-v3.png`.

## Checks

- TypeScript typecheck: passed.
- Node test suite: 191/191 passed.
- Android `bundleRelease`: passed, including resource shrinking and release signing.
- AAB signature verification: passed.
- Merged manifest: package, version and target SDK confirmed.

## Play Console

- Target app: Orbly Studios draft **Urdu for Kids: Learn & Trace**, Play Console app ID `4972848427332984742`, package `com.orbly.urduforkids`.
- Play Console has already used version code 3. Upload this code-4 AAB instead of reusing or renaming a code-3 file.
- Internal-testing upload was attempted but blocked before file transmission: Chrome's ChatGPT browser extension does not have “Allow access to file URLs” enabled. No code-4 bundle has been uploaded or rolled out.
- Before wider release, host the privacy policy publicly, complete the Families and Data safety declarations, and verify the Play-generated build on physical devices.
