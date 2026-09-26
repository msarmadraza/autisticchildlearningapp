# Urdu learning for kids — asset collection 02

Status: **prepared for review; not approved or integrated into the Expo app.**

This collection responds to the four UI/art references supplied in the latest request. The visual direction is bright white, rich violet/royal blue, glossy rounded toy objects, detailed golden fur, pale coloured beveled cards and lush 3D gardens. The original golden bear in a cyan hoodie and blue denim overalls remains the character master.

## Review the collection

Run from the project root:

```powershell
node design-review/build-inventory.cjs
node design-review/serve.cjs
```

Open http://localhost:8787/design-review/ . The existing Expo app is separate at port 8081. The review gallery also opens directly through `design-review/index.html` with the generated `assets.js` inventory, although browser storage/download behaviour can vary for local files.

- Inspect each asset at full size and compare it on white, checker and violet surfaces.
- Use the Bhalu, lesson, background, icon and navigation filters.
- Assembly proofs show how the actual assets fit together. They are static art compositions with illustrative copy/progress, not the rebuilt app.
- Your references are included for side-by-side comparison.
- “Looks good”, “Needs changes” and notes are stored only in this browser. Export creates a local JSON file. It never sends a message, changes the app or submits approval.
- Final approval belongs in the conversation. No selections are pre-approved.

## Deliverables

| Group | Intended files | Purpose |
| --- | ---: | --- |
| Bhalu poses | 11 PNGs | Welcome, four feature poses, listening, celebration, gentle encouragement, sleepy, thinking, pointing |
| Lesson artwork | 8 PNGs | Alphabet easel, numbers, apple/word card, colours, body parts, days, months, animals |
| Backgrounds | 6 PNGs | Welcome hero, clean garden, onboarding path, story night, sticker garden, celebration stage |
| Feature graphics | 8 PNGs | Learn tile, pencil, controller, book, gift, trophy, microphone, Urdu wordmark |
| Navigation graphics | 5 PNGs | Home, library, profile, more, settings |
| Existing learning art | 1 PNG sheet + bounds JSON | 36 vocabulary objects from the earlier build, clearly labelled as a retained candidate for your review |

The machine-readable `inventory.json` contains the actual delivered file list, dimensions, alpha statistics, byte sizes and SHA-256 hashes. The new art is under `assets/review-v2/`. Reference copies and a local Nunito font are in its `references/` directory. No existing app screen or component is modified during this stage.

## Screen coverage after approval

| Screen / state | Assets to use |
| --- | --- |
| Welcome onboarding | hello-backpack + onboarding-path |
| Choose learner / first hello | curious-pointing + clean garden + colourful category objects |
| Home dashboard | hero-garden, feature icons, trophy, 4 activity poses, Urdu wordmark |
| Lesson selection | 8 category illustrations, small hello avatar, navigation |
| Alphabet / word / number lesson | curious-pointing and gentle-heart; easel/card props and vocabulary sheet |
| Tracing | trace-pencil mascot and pink pencil icon; real Urdu character paths and tracing controls stay in code |
| Game library / activity | games-goggles, controller, category/vocabulary objects |
| Story library / reader | stories-book mascot, book icon, story-night and garden backgrounds |
| Speaking practice | speak-listening, microphone, gentle-heart |
| Progress / sticker garden | sticker-garden, gift, trophy, learning objects |
| Profile / parents | small hello or thinking avatar, navigation controls |
| Loading | thinking pose + future subtle breathing/eye movement |
| Correct answer / milestone | celebrate-star + celebration-stage and trophy |
| Wrong answer / retry | gentle-heart, soft encouraging bubble |
| Session finished / rest | sleepy-pillow + story-night |

## Material and layout specification

- **Primary violet:** #7026E9. **Royal blue:** #1745DA. **Dark ink / navy controls:** #121B46.
- **Bear cyan:** #08B7E8. **Golden fur / rewards:** #FFC132. **Candy pink:** #FF3598. **Leaf green:** #77BB29.
- **Page background:** pure white. Pastel card tints only: lavender #F5EEFF, sky #EDF6FF, lime #F4F9E7, cream #FFF5E5, blush #FFF0F5.
- Large rounded cards have a thin coloured outer border, a bright white inner rim and a soft grey-lavender grounding shadow. Round navy arrow controls have a subtle gloss and white icon. The progress panel has a violet gradient and gold trophy.
- 3D characters retain fluffy fur, large brown eyes, cream muzzle, cyan hoodie and denim overall texture. New poses may change expression, hand placement and props; outfit and identity stay stable.
- Keep artwork prominent. Dashboard uses the lush hero and horizontal activity banners; lessons use a two-column grid of large 3D objects. Icon-first navigation, generous tap targets and brief mascot instructions remain priorities in the eventual app.
- All interactive arrows, close/replay/pause/check icons, speech bubbles, card surfaces and progress tracks should be responsive code primitives in the eventual Expo rebuild. Their geometry/material is demonstrated in the assembly proofs; they do not need baked screenshot images.
- Urdu lesson labels, day/month names, counters and body labels remain real selectable text. The generated wordmark and reference alif/numeral prop are the only deliberate decorative type baked into the new artwork. Blank label cards/calendar tiles are intentional.

## Asset use rules

Use the individual PNG cutouts with `contain`, preserving aspect ratio. Place them over tinted cards or the clean garden plate. Waist-up feature poses are composed for bottom alignment and can be gently cropped by the banner edge; full-body poses retain feet. Landscape heroes crop responsively while retaining the bear at right and copy at left. Preserve original masters and make delivery-size derivatives only during the approved app integration stage.

Backgrounds are intentionally opaque. Foreground PNG transparency is inspected from actual PNG pixel data, not inferred from filename or an image generation claim. Source prompts and retry details are included per group. The gallery displays any asset-specific QA notes.

## Generation records

- `assets/review-v2/mascots/prompts.md`
- `assets/review-v2/categories/prompts.md`
- `assets/review-v2/scenes/prompts.md`
- `assets/review-v2/graphics/prompts.md`
- `assets/review-v2/controls/prompts.md`

New raster artwork was created through the built-in ImageGen tool using the supplied images as visual references. No external model, stock library or downloaded replacement mascot was used. The learning-object sheet is earlier generated art, not a new generation in this pack.

## Approval boundary

This stage delivers assets and a review gallery only. The user's latest instruction requires approval before rebuilding the app, so the Expo UI remains unchanged. After approval, the agreed art will be integrated into every app page with consistent typography, spacing, depth, responsive layouts and touch feedback. Motion and voice production instructions will be updated against the approved poses when that complete interface is delivered.

