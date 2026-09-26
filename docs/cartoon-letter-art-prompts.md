# Cartoon alphabet object illustrations

Created with the built-in `image_gen.imagegen` tool on 2026-09-12. All four generated originals were copied unchanged into the project. The earlier `objects-*.png` assets remain preserved. These atlases supply all 40 word pictures in lesson order. Alpha and crop bounds were inspected read-only; no pixel editing was used.

The first Alif word was changed from Egg to Pomegranate (`انار`, Anaar) so a prominent ruby-red object and letter can be paired. All other lesson meanings are preserved. `letterArtColors` in `data/little-letter-art.ts` records the main illustration hue for each Urdu glyph.

| Atlas | Workspace asset | Original generated output | Subjects |
| --- | --- | --- | --- |
| 1 | `assets/little-letters/cartoon-objects-1.png` | `C:\Users\My PC\.codex\generated_images\01a09602-a8cd-72d0-9d82-70e9dca0a7ff\exec-13b99b54-c58c-421d-a17e-4d6247beb880.png` | Pomegranate, mango, cat, kite; butterfly, tomato, grapes (fruit), aeroplane; spoon, pool, rabbit, tree. |
| 2 | `assets/little-letters/cartoon-objects-2.png` | `C:\Users\My PC\.codex\generated_images\01a09602-a8cd-72d0-9d82-70e9dca0a7ff\exec-2245384d-e040-4291-ab8c-3eaa54c92e7b.png` | Drum, stored provisions, rope, mountain; giraffe, hail, apple, lion; soap, grandfather (elderly), parrot, vessel. |
| 3 | `assets/little-letters/cartoon-objects-3.png` | `C:\Users\My PC\.codex\generated_images\01a09602-a8cd-72d0-9d82-70e9dca0a7ff\exec-35899a24-915f-4100-9091-479d068b513c.png` | Glasses, balloon, fountain, pen; book, rose, lemon, fish; coconut, mother, van, elephant. |
| 4 | `assets/little-letters/cartoon-objects-4.png` | `C:\Users\My PC\.codex\generated_images\01a09602-a8cd-72d0-9d82-70e9dca0a7ff\exec-5dca5a23-3c3b-427e-8ac2-68e36e97615b.png` | Flower, mirror; ice, pillows. |

The first three atlases use four columns and three rows; the last uses two columns and two rows. Runtime crop bounds follow the actual object silhouettes, with transparent padding. Do not replace them with equal grid cells: generated atlas spacing differs slightly from the nominal grid.

## Validation

All four atlases were visually inspected after generation. Their dimensions are 1448 × 1086 for atlases 1–3, and 1254 × 1254 for atlas 4. Read-only alpha inspection confirmed all four corners have alpha 0 for every image, with fully transparent pixels covering respectively 53.0%, 55.8%, 57.6%, and 58.6% of each atlas. Crop bounds use connected silhouette components at alpha > 24 with 6 px of padding; detached hailstones, soap bubbles and fountain droplets are included with their objects. No source pixels were modified. The existing `tests/little-letters.test.cjs` checks passed (4/4), including all 40 crop bounds staying within their bundled atlas dimensions.

## Exact prompt: atlas 1

```text
Use case: illustration-story.
Asset type: transparent illustrated object sprite atlas for a young child's Urdu alphabet learning app.
Primary request: Create one production-quality atlas of twelve separate charming cartoon objects, arranged EXACTLY in a regular four-column by three-row grid, in the order stated below, with one complete illustration per equal-size cell. Landscape 4:3 canvas. Each object centered at its cell center, at most 72 percent of the cell width and 78 percent of cell height, with generous transparent separation; no object crosses its cell. Make the bounding sizes visually balanced and each silhouette easy for a preschooler to recognize.
Style/medium: beautifully simple rounded children's storybook illustrations, like a plump animated red apple toy: soft full shapes, smooth hand-painted color, broad gentle highlights, charming slightly exaggerated proportions. Rich prominent saturated main color per object. NOT photorealistic, NOT realistic textures, NOT photographic shading. Soft painterly cartoon volume with no heavy black outline. Objects and animals sweet and appealing; tiny friendly eyes and a smile on fruits where natural, simple kind expressions on animals and people.
Scene/backdrop: genuinely transparent alpha background everywhere outside the objects, including all margins and gaps. NO solid background and NO checkerboard baked into image. No ground, no cast shadows, no surrounding scenes, no frames or grid lines.
Text: none. No text, letters, numbers, watermark, UI, labels or legend.
Subjects in exact LEFT-TO-RIGHT row order:
Row 1: (1) a plump ruby-red pomegranate, whole fruit with crown calyx and one leaf, small smiling face; (2) a plump golden-orange mango with bright green leaf and tiny happy face; (3) a cute sitting ginger-orange kitten with round cheeks and friendly large eyes; (4) a single vivid violet-purple diamond kite with a short curving purple ribbon tail.
Row 2: (5) a coral-pink butterfly with big round wings and tiny sweet face; (6) a ripe vibrant red tomato with green star leaves and friendly small smile; (7) a simple bunch of plump purple grapes and one green leaf, representing fruit; (8) a bright sky-blue toy aeroplane with rounded stubby wings.
Row 3: (9) a chunky smooth blue spoon, clearly a spoon with oval bowl and handle, diagonal; (10) a compact turquoise round swimming pool with low turquoise rim, cheerful blue water and two simple ripple marks, no background; (11) a lavender-purple rabbit sitting with long ears and round cheeks; (12) a lush apple-green leafy tree, rounded cloudlike canopy and a short warm brown trunk.
Keep every item recognizable, complete and separated in its own regular grid cell.
```

## Exact prompt: atlas 2

```text
Use case: illustration-story.
Asset type: transparent illustrated object sprite atlas for a young child's Urdu alphabet learning app.
Primary request: Create one production-quality atlas of twelve separate charming cartoon objects, arranged EXACTLY in a regular four-column by three-row grid, in the order stated below, with one complete illustration per equal-size cell. Landscape 4:3 canvas. Each object centered at its cell center, at most 72 percent of the cell width and 78 percent of cell height, with generous transparent separation; no object crosses its cell. Make the bounding sizes visually balanced and each silhouette easy for a preschooler to recognize.
Style/medium: beautifully simple rounded children's storybook illustrations, like a plump animated red apple toy: soft full shapes, smooth hand-painted color, broad gentle highlights, charming slightly exaggerated proportions. Rich prominent saturated main color per object. NOT photorealistic, NOT realistic textures, NOT photographic shading. Soft painterly cartoon volume with no heavy black outline. Objects and animals sweet and appealing; tiny friendly eyes and a smile on fruits where natural, simple kind expressions on animals and people.
Scene/backdrop: genuinely transparent alpha background everywhere outside the objects, including all margins and gaps. NO solid background and NO checkerboard baked into image. No ground, no cast shadows, no surrounding scenes, no frames or grid lines.
Text: none. No text, letters, numbers, watermark, UI, labels or legend.
Subjects in exact LEFT-TO-RIGHT row order:
Row 1: (1) a vibrant coral-red little barrel drum with pale cream drumhead and a pair of small wooden drumsticks; (2) stored provisions shown as one small golden-orange crate containing a tied sack of grains and two simple jam jars, a single compact arrangement; (3) a neatly coiled golden-orange rope with one loose rounded end; (4) a friendly rounded turquoise mountain with a small cream snowcap, a single mountain.
Row 2: (5) a cute golden-yellow giraffe, simple full body with short charming proportions and cinnamon spots; (6) a rounded pale periwinkle cloud dropping a few clearly solid round blue hailstones, compact icon-like arrangement; (7) one plump vibrant coral-red apple with green leaf and tiny friendly eyes and smile; (8) a cute sitting amber-orange lion with an oversized rounded mane and sweet expression.
Row 3: (9) a pastel turquoise rounded soap bar with three bubbles, small cute face; (10) a kind elderly South Asian grandfather with white hair and beard, round glasses, wearing a lilac-purple kurta and holding a small cane, respectful cheerful cartoon full body; (11) a cute bright leaf-green parrot with orange beak, perched on a tiny branch; (12) a plump turquoise ceramic jug with round handle and small pouring spout, a clear vessel.
Keep every item recognizable, complete and separated in its own regular grid cell.
```

## Exact prompt: atlas 3

```text
Use case: illustration-story.
Asset type: transparent illustrated object sprite atlas for a young child's Urdu alphabet learning app.
Primary request: Create one production-quality atlas of twelve separate charming cartoon objects, arranged EXACTLY in a regular four-column by three-row grid, in the order stated below, with one complete illustration per equal-size cell. Landscape 4:3 canvas. Each object centered at its cell center, at most 72 percent of the cell width and 78 percent of cell height, with generous transparent separation; no object crosses its cell. Make the bounding sizes visually balanced and each silhouette easy for a preschooler to recognize.
Style/medium: beautifully simple rounded children's storybook illustrations, like a plump animated red apple toy: soft full shapes, smooth hand-painted color, broad gentle highlights, charming slightly exaggerated proportions. Rich prominent saturated main color per object. NOT photorealistic, NOT realistic textures, NOT photographic shading. Soft painterly cartoon volume with no heavy black outline. Objects and animals sweet and appealing; tiny friendly eyes and a smile on fruits where natural, simple kind expressions on animals and people.
Scene/backdrop: genuinely transparent alpha background everywhere outside the objects, including all margins and gaps. NO solid background and NO checkerboard baked into image. No ground, no cast shadows, no surrounding scenes, no frames or grid lines.
Text: none. No text, letters, numbers, watermark, UI, labels or legend.
Subjects in exact LEFT-TO-RIGHT row order:
Row 1: (1) chunky violet-purple round spectacles with clear lenses; (2) a single plump coral-pink balloon with a short curled string; (3) a simple turquoise-blue fountain with a small rounded basin and three graceful blue streams of water, compact isolated object; (4) one chunky cobalt-blue writing pen with rounded barrel and visible nib, diagonal.
Row 2: (5) a closed purple children's book with thick cream pages and blank purple cover, no writing; (6) a single plump coral-pink rose blossom with green stem and two leaves; (7) a vibrant golden-yellow lemon with green leaf and tiny happy face; (8) a cute bright orange goldfish with rounded fins and sweet large eyes.
Row 3: (9) a whole cocoa-brown coconut beside one half showing cream flesh, smooth cartoon surface without realistic fibers, a single compact arrangement; (10) a warm smiling South Asian mother in a coral-pink dupatta gently holding her small child, upper-body compact cartoon portrait; (11) a friendly bright turquoise-blue minivan with simple white windows and dark rounded wheels, three-quarter view; (12) a cute lilac-purple baby elephant with big rounded ears, short trunk and sweet eyes.
Keep every item recognizable, complete and separated in its own regular grid cell.
```

## Exact prompt: atlas 4

```text
Use case: illustration-story.
Asset type: transparent illustrated object sprite atlas for a young child's Urdu alphabet learning app.
Create one production-quality atlas of FOUR separate charming cartoon objects in an EXACT regular two-column by two-row grid on a square canvas. Equal square cells. Each object centered at its cell center, at most 72 percent cell width and 78 percent cell height. Generous transparent separation, no cell overlap.
Style: beautifully simple rounded children's storybook illustrations, like a plump animated red apple toy: soft full shapes, smooth painted color, broad gentle highlights, charming slightly exaggerated proportions and prominent saturated main color. NOT photorealistic, NOT realistic textures. Soft painterly cartoon volume with no heavy black outline.
Subjects in exact LEFT-TO-RIGHT row order:
Row 1: (1) a single cute coral-pink flower with five plump rounded petals, sunny yellow center, green stem and two leaves; (2) a rounded violet-purple handheld mirror with a chunky purple oval frame and short purple handle, pale blue reflection in glass.
Row 2: (3) a compact stack of three rounded translucent sky-blue ice cubes with soft white highlights, clear recognizable ice; (4) two plump soft coral-pink pillows, one propped against the other, velvety smooth cartoon cushions with no seams emphasized.
Scene/backdrop: genuinely transparent alpha background everywhere outside the objects, including margins and gaps. NO solid background, NO checkerboard baked in. No ground, no cast shadows, no scene, no frames or grid lines.
Text: none. No text, letters, numbers, watermark, UI, labels or legend. Each object is completely visible and separate in its own cell.
```
