# Asset QA record

This is a read-only QA record for the approval collection. The inventory is regenerated with `node design-review/build-inventory.cjs` and records PNG dimensions, color mode, alpha range, transparent-pixel percentage, byte size and SHA-256.

## Current findings

- 39 entries are visible in the review gallery.
- All backgrounds in `scenes/` are intentionally opaque.
- Foreground lesson objects, feature graphics and navigation controls have real transparent PNG alpha and were checked on white, checker and violet gallery surfaces.
- The apple/flashcard artwork was regenerated as a crisp square cutout after the first version showed a broad coloured halo. The earlier file remains only as a documented correction artifact.
- `gentle-heart.png` is a visual candidate whose generated checkerboard must be replaced with a clean alpha cutout before it is used in the Expo build. It remains visible so you can judge the pose and request a revision.

The gallery never silently upgrades a candidate to approved. The `status` field and the per-asset review buttons are separate: your final direction belongs in the conversation.

## Recommended approval pass

1. Open the gallery on a phone-sized viewport and inspect the lesson grid, scenes, Bhalu poses and assembly proofs.
2. Use Violet and Check surfaces on every cutout group. Checkerboard patterns inside a mascot or object mean the source needs correction; the checker preview behind a clean object is expected.
3. Mark only visual decisions in the browser and export the local review JSON if useful.
4. Reply with approval or changes. The app rebuild begins only after that decision.
