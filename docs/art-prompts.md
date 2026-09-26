# Art assets and generation record

All final raster art was created with the **built-in imagegen tool**, not the fallback CLI/API. The sole character identity reference is the supplied golden bear turnaround, `G:/orbly software/dac92c66-9eac-48da-aeba-c44020650a9e.jfif`. The reference was visually inspected first. Generated originals remain under `C:/Users/My PC/.codex/generated_images/01a080e7-8578-7be2-826a-2da78144c807/`; selected production files are copied into the project.

## Production assets

| Asset | Dimensions | Format | Purpose |
| --- | --- | --- | --- |
| `assets/art/mascot-emotions.png` | 1536 × 1024 | 32-bit RGBA PNG | Six 512 × 512 mascot cells |
| `assets/art/meadow.png` | 1536 × 1024 | RGB PNG | Open sunny meadow background |
| `assets/art/story-garden.png` | 1536 × 1024 | RGB PNG | Bear, bird, and flower story scene |

Mascot sprite order, indexed left-to-right and then top-to-bottom: **happy/waving, gentle/encouraging, curious/pointing, sleepy, celebrating, thinking**. There are three columns and two rows, without visible cell boundaries. Full bodies fit within their cells. The final alpha channel was explicitly verified: background corners and cell gaps have alpha 0, while face pixels are opaque or almost opaque. The tool preview can show hidden RGB colors under transparent pixels; consumers must preserve PNG alpha.

## Mascot generation prompt

Use case: stylized-concept. Asset type: production mascot sprite sheet for preschool Urdu learning app. The attached image is the sole CHARACTER IDENTITY REFERENCE: preserve this exact cute fluffy golden bear cub, large glossy brown eyes, small brown nose, blond forelock, bright cyan hoodie, blue denim bib overalls with yellow buttons and bare golden paws. Make one landscape PNG with TRUE TRANSPARENT ALPHA background, arranged as exactly 3 equal columns x 2 equal rows, no visible grid. Each cell contains one and only one full-body version of the same bear at consistent camera scale, generous clear padding, centered, all fur/paws/props entirely inside its own cell with no overlaps. Cell order: top-left happy smiling waving hello; top-center gentle encouraging smile with paws together over heart; top-right curious pointing to its right; bottom-left sleepy eyes cuddling a small lavender pillow; bottom-center celebrating with arms raised jumping and a few colorful confetti pieces confined inside cell; bottom-right thinking with paw at chin and friendly wondering expression. Maintain exact same outfit anatomy fur colors face proportions and polished soft toy-like 3D render finish across all six. Soft bright studio light. No text, no labels, no watermark, no border, no backdrop, no pedestal, no gray checkerboard baked into image. Output at 1536x1024 or similar 3:2 landscape ratio.

The first output baked in checkerboard, so it was not used. The following targeted edit created the final genuinely transparent asset:

Use case: background-extraction. EDIT TARGET is attached 3×2 bear sprite sheet. Preserve all six golden bear poses, outfits, faces, colors, full body framing and their exact positions, scale and layout. Remove the gray checkerboard pattern COMPLETELY from all surrounding and between-subject areas. Background must be genuinely transparent with actual alpha=0, NOT a gray and white checkerboard. If genuine alpha is not available, use a perfectly uniform solid white (#FFFFFF) background, never a checkerboard. No other changes. Keep landscape 1536x1024 pixels.

## Meadow prompt

Use case: illustration-story. Asset type: wide landscape background for a polished preschool Urdu learning mobile app, no UI. Create a joyful dreamy sunny meadow in a premium soft toy-like 3D children's storybook render style. Pale cyan blue sky in upper 60%, a few soft puffy white clouds, subtle warm sunlight from upper left. Lower 40% soft layered rolling lime and emerald green hills, tiny colorful pink yellow cream and lavender flowers around bottom corners, friendly round stylized trees at far left and right borders, distant muted green hills. Uncluttered center with plenty of open sky and lawn so UI overlays can be added. All edges rounded, lovely soft materials, cheerful saturated palette but calm pale cyan central area. Eye-level landscape composition, 1536x1024. No people, no animals, no characters, no text, no letters, no logo, no watermark, no border, no interface. Golden sunshine, cyan sky and jewel green grass must harmonize with a golden fluffy bear wearing cyan hoodie and denim-blue overalls.

## Story garden prompt

Use case: illustration-story. Asset type: full-bleed wide storybook illustration for preschool Urdu learning app, no UI. Attached image is the CHARACTER IDENTITY REFERENCE for the one golden bear in this scene. Preserve exact face, fluffy golden fur, large brown eyes, blond forelock, cyan hoodie and blue denim overalls with yellow buttons. Show the bear seated on soft grass at left-center smiling kindly and looking down as it waters one small pink flower sprouting from rich brown soil with a little turquoise watering can. A tiny adorable blue bird with cream belly and golden beak stands on grass to the right of the plant looking at the flower with delight. Soft toy-like premium 3D storybook render, round shapes, harmonious cyan blue green golden yellow palette. Sunny pale cyan sky, a few puffy clouds, emerald rolling green hills, two round trees in the softly defocused distance. Clear simple educational composition with only the bear, one bird and one little plant as the focus. Warm morning sunshine. Entire characters within frame. 1536x1024 landscape, no text, no words, no typography, no logos, no borders, no watermark.

## Visual QA

- All images inspected visually after generation.
- All mascot poses retain the cyan hoodie, blue overalls, golden fur, brown eyes, and reference proportions.
- The sprite sheet has six distinct requested expressions, with no cropped body parts or overlapping cells.
- Backgrounds contain no generated text or UI.
- Garden illustration supplies a consistent blue bird character and gentle helping narrative.
- No programmatic image edits were used; the alpha extraction was performed by imagegen.

## Learning object atlas

Additional production assets:

| Asset | Actual dimensions | Format | Purpose |
| --- | --- | --- | --- |
| `assets/art/learning-objects.png` | 1254 × 1254 | 32-bit RGBA PNG | Thirty-six matching toy-like learning pictures |
| `assets/art/learning-object-bounds.json` | 36 rectangles | JSON | Actual alpha bounds in row-major order, with 3 px padding |
| `assets/art/app-icon.png` | 1254 × 1254 | RGB PNG, fully opaque | Bear face and shoulders on mint |

The tool returned 1254 px square artwork despite the requested 1536/1024 px sizes. The learning atlas contains the correct six rows and six columns, but vertical spacing is slightly unequal. **Use the supplied bounds JSON rather than equal cell crops.** Each rectangle has `{x, y, width, height}` in source image pixels. Bounds were read from the PNG alpha pixels (threshold 24), grouping connected object components and their detached details, adding 3 px of transparent padding. This was read-only analysis; image pixels were not edited. Weather rays and raindrops are included with their weather icon. All final visible objects were visually inspected. Actual transparent PNG corners have alpha 0.

### Atlas index map

| Row | Indices and objects |
| --- | --- |
| 1 | 0 egg · 1 orange cat · 2 kite · 3 blue butterfly · 4 toy airplane · 5 strawberry |
| 2 | 6 red apple · 7 mango · 8 banana · 9 purple grapes · 10 watermelon · 11 sunflower |
| 3 | 12 leaf sprig · 13 pink five-petal flower · 14 elephant · 15 white bunny · 16 orange fish · 17 blue bird |
| 4 | 18 waving hand · 19 brown eye · 20 ear · 21 nose · 22 foot · 23 green sprout |
| 5 | 24 pink tulip · 25 tree · 26 rainbow · 27 teddy bear · 28 snowman · 29 scarf |
| 6 | 30 yellow daisy · 31 rain cloud and sun · 32 smiling sun · 33 cyan backpack · 34 autumn leaves · 35 blue snowflake |

### Atlas generation prompt

Use case: stylized-concept. Asset type: production learning-object sprite sheet for a preschool learning app. Input image is a STYLE REFERENCE ONLY for premium cute rounded toy-like 3D rendering, saturated warm colors, gentle soft materials, friendly expressive faces. Do not replicate the reference bear except the teddy bear cell. Generate exactly ONE 1536x1536 square sprite sheet, precise 6 columns × 6 rows, equal 256x256 square cells, no visible grid. Each cell contains exactly one listed object centered, all content inside central 76% of its cell (about 194px maximum extent), generous empty padding, consistent front/three-quarter camera, no overlap, NO text/letters/numbers/labels. Each object clearly recognizable by toddlers. TRUE transparent alpha background with alpha=0 between objects, never a fake checkerboard. If actual alpha cannot be output, use solid pure white background instead, never checkerboard. Exact row-major layout required: ROW 1 (left to right): one white egg; friendly orange kitten; colorful diamond kite with tail; blue butterfly; small blue toy airplane; red strawberry. ROW 2: glossy red apple with green leaf; yellow mango; curved yellow banana; bunch purple grapes; watermelon slice; golden sunflower with brown center. ROW 3: green leaf sprig; pink flower with exactly five round petals; friendly baby elephant; white bunny; orange fish; blue bird with cream belly. ROW 4: waving hand, clearly human cartoon hand; cartoon brown eye; friendly cartoon ear; cute human nose; small human foot; tiny green two-leaf sprout. ROW 5: pink tulip; full leafy green tree; rainbow arch; adorable golden teddy bear in cyan hoodie and denim overalls like reference; cheerful white snowman; soft knitted cyan and pink scarf. ROW 6: yellow daisy; weather icon combining rain cloud and small sun; smiling sunny sun; cyan school backpack; cluster of orange red autumn leaves; blue six-pointed snowflake. Polish: lovely molded clay/plush toy 3D educational icon finish, broad rounded forms, rich color, soft ambient light. Isolated individual objects. No shadows outside object bounds, no platform, no backdrop, no border, no watermark, no extra objects.

### Atlas alpha extraction prompt

Use case: background-extraction. EDIT TARGET is attached 6×6 sprite sheet of 36 learning objects. Preserve every object exactly, including faces, colors, shape, cell, pose, scale, and six columns by six rows arrangement. Remove the white background COMPLETELY from all surrounding and between-object areas. Background must be genuinely transparent with actual alpha=0, NOT a checkerboard or white. Preserve the opacity of each object, especially white egg, bunny, snowman, and cloud; only background is removed. Maintain exact square canvas and original arrangement. No other changes. Keep all 36 separate objects; no cropping, no text, no extra objects. Production PNG with real RGBA transparency.

### App icon prompt

Use case: logo-brand. Asset type: polished square mobile app icon for a preschool Urdu learning app. The attached reference is the sole identity reference for the mascot. Preserve this exact adorable fluffy golden bear cub's face with large glossy brown eyes, small brown nose, round ears, blond tuft, friendly open smile, cyan hoodie and glimpse of blue denim overalls. Tight portrait crop of face and shoulders only, centered with both ears and tuft wholly inside the frame; golden face fills about 76% of width, shoulders at bottom. Put the bear on a soft pale mint background with subtle pastel mint vignette and soft studio lighting. Modern premium soft toy-like 3D render, extremely warm and welcoming, clear silhouette recognizable at small icon size. Full square edge-to-edge canvas 1024x1024, fully opaque. Background fills all corners, no transparent border and no exterior padding; app OS will handle rounded corners. No text, no letters, no logo marks, no watermark, no frame, no extra objects.
