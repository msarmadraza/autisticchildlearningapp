# Consistent game controls — 1.0.17 (18)

All five games now use `GameHeader`: the existing Learn white circular ToyButtons, an accessible centred dot indicator, back at the left, and hint/sound in fixed right-side positions. Controls remain at least 48dp. Only game components and Android release configuration changed; all 73 recorded Learn/shared responsive system files match their starting hashes.

Balloon Pop's reference is a compact cream letter card with three hit markers below the controls. The intro uses the same clean card appearance. A clipped play field begins below that card, so flying balloons never pass behind the toolbar. Stationary balloons also fit within the field. The enlarged object preview accepts dismissal from a fresh gesture, preventing the opening tap's delayed compatibility click from closing it.

Urdu Letter Match uses smaller header controls and wider equal-size letter/picture cards. At 844×390, cards are about 224×92dp instead of167×85dp. Card bounds, drag handles, connectors and drop targets share the updated coordinates. Missing Letter removes its extra speaker badge below the picture; sound and hints stay in the common header. Picture Pals and Peekaboo also use that header, with the memory peek action in the hint slot. Replay controls enable muted sound before playing their recorded cues.

## Verification

- TypeScript passed; all 227 tests passed. Focused header, gesture and release-version checks passed after final changes.
- All 21 game/viewport scenarios passed across 568×320,640×360,844×390,952×428,1024×768,320×568 and393×852. Assertions cover circular 48dp controls, common action ordering, centred accessible progress, no toolbar overlap/overflow, balloon play-area separation, equal matching cards and aligned handles. Sound/hint/back used actual emulated touches.
- Four actual touch drags matched correct pictures at 568×320 and844×390; the latter completed the first three pairs and advanced the progress indicator to stage 2.
- All 12 golden objects opened on their first touch with motion on at 844×390 and off at 640×360, with ordinary matching-balloon taps advancing the rounds.
- Picture Pals and Peekaboo completed successfully with motion enabled and returned to the menu without the prior audio-release error.
- Reports/screenshots are in `output/game-consistency/headers-final`, `balloon-moving`, `balloon-still` and `completion`. Protected-file checks are recorded in `protected-system-verification.json`.

The Android release build and signature verification passed. The packaged manifest confirms `com.orbly.urduforkids`, version 1.0.17, code 18; all 13 checked packaged sources match the workspace, including the fixed games and unchanged Learn/shared stages. The signed release is `artifacts/urdu-learning-for-kids-1.0.17.aab`, 69,448,502 bytes. SHA-256: `078F6ED64225E90AE8A61AFC7FC7BE6A876FAFBF62322666BAB0EA0BD69A3D1F`. Metadata and source verification are recorded in `output/game-consistency/release-metadata.json` and `release-verification.json`.

No physical Android phone is attached; the AAB still needs a Play internal-testing install check.


