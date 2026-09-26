# Scene asset prompts — review v2

Status: generated for user approval. No app implementation has been changed. All six assets were generated with the built-in image_gen tool; no CLI/API fallback, vector placeholders or image atlases were used. One tool call per asset; six calls in total. The garden clean plate is an image edit of the hero.

References were inspected as visual art references only. Original character identity remains golden fur, cyan hoodie and blue denim overalls. Backgrounds are opaque RGB PNGs and intentionally contain no UI labels, controls or app text. Generated output dimensions are preserved rather than destructively resampled. Documentation dimensions were verified by opening each file through System.Drawing.

## Welcome garden

- File: `scenes/hero-garden.png`
- Actual dimensions: 1774 × 887
- Mode: Built-in image_gen, generate with style and character references.
- Intended use: Home hero; waving backpack bear at right with clear sky at left.
- Visual QA: Checked: exact golden bear clothing and warm face, full wave visible, left side remains available for copy. No baked text/UI.

### Full prompt

Use case: stylized-concept. Asset type: landscape hero illustration for a premium Urdu preschool app, 1536 x 768 wide aspect. Generate one standalone raster asset, no labels and no UI. Input image 1 is the visual style and composition reference: its sunny garden hero banner, saturated glossy rich 3D animation rendering, rounded trees and colorful flowers. Image 2 is the ONLY character identity reference: golden fluffy bear cub with big glossy brown eyes, cream muzzle, tufted golden hair, cyan blue hoodie, dark royal-blue denim overalls with golden round buckles. Preserve his exact identity, proportions and clothing. Scene: vibrant sunny garden, rounded lush emerald trees at extreme far left and right, low distant blue-green mountains, clear vivid cyan blue sky, soft white clouds high at edges, warm golden sunlight, flower clusters around bottom edge and side borders, soft rich 3D depth. Subject: same bear, happy and waving at viewer, small ochre backpack, waist up occupying rightmost 42 percent, face around x=78 percent, head and waving paw fully visible. Left 55 percent remains clean bright sky and softly distant lawn for future app copy; foreground details stay on boundaries. Palette: fresh saturated emerald green, cyan sky, golden sunshine, little pink and yellow flowers. Premium polished 3D animated children's movie look, fine fluffy fur, cloth stitching, soft tactile round objects, glossy eyes, excellent natural bright lighting. Constraints: artwork fills rectangular canvas edge to edge. No text, no letters, no logo, no buttons, no border, no rounded clipping, no watermark, no interface, no extra character. Do not create a screenshot or device mockup. Make background behind bear fully present and attractive.

## Garden clean plate

- File: `scenes/garden-background.png`
- Actual dimensions: 1774 × 887
- Mode: Built-in image_gen, precise-object-edit of hero-garden; remove only bear and backpack.
- Intended use: Reusable background behind any transparent mascot pose.
- Visual QA: Checked: no character remains; original lighting, edge trees and flower borders preserved, reconstructed garden has coherent depth.

### Full prompt

Use case: precise-object-edit. Asset type: landscape reusable background for preschool app. Input is edit target hero-garden.png. Remove ONLY the golden bear and its backpack from the right side. Reconstruct that area as the same lush sunny garden: grass sloping gently into distant green rolling hills, blue distant mountain, and continuation of bright cyan blue sky. Keep the rest of this image unchanged: exact rounded trees at far edges, sunny warm lighting, glossy toy-like 3D flower borders, saturated emerald greenery, landscape 2:1 aspect ratio, clear open central sky. No characters, no animals, no text, no logo, no UI, no borders. The result should be the clean plate of this exact garden, with consistent perspective and a broad clear center so different mascot poses can later be composited over it.

## A path to discovery

- File: `scenes/onboarding-path.png`
- Actual dimensions: 1536 × 1024
- Mode: Built-in image_gen, generate from matching garden and UI style references.
- Intended use: Onboarding scenery with central stepping stone path and rainbow; center crop works for portrait.
- Visual QA: Checked: central path and rainbow are readable at small size, open sky, edge flower clusters, no character or baked text.

### Full prompt

Use case: stylized-concept. Asset type: standalone onboarding background illustration, landscape 1536 x 1024, composition also works as a central vertical crop. Input images are style references only. Match the exact beautifully lush glossy 3D preschool world of the garden reference, rich bright emerald grass, golden sun, rounded lush trees, blue mountains, soft depth, cyan sky, pink and yellow and white toy-like flower blossoms. Generate a sunny magical flower meadow. A soft curving path of rounded cream stepping stones begins in the bottom center and gently winds toward a small friendly rainbow over distant green rolling hills in the central distance. Keep the middle 50 percent of composition open and uncluttered except for the simple path, central sky clear for future mascot and readable overlay text. Full soft canopy trees frame the extreme left and right edges, flowers along edges and the path edges, beautiful soft sun rays entering upper left. Premium polished 3D animated family-film look, tactile foliage and dimensional soft petals, cheerful alive saturated color, warm inviting magic, thoughtful simple child-readable geometry. Artwork fills rectangle edge to edge. No characters or animals, no lettering, no logo, no text, no buttons, no borders, no UI mockup, no watermark, no buildings. Do not draw reference bear. Consistent garden universe with reference.

## Moonlit story time

- File: `scenes/story-night.png`
- Actual dimensions: 1774 × 887
- Mode: Built-in image_gen, generate from original bear identity and generated hero style references.
- Intended use: Story hero; seated bear and glowing moon storybook at right, spacious sky at left.
- Visual QA: Checked: bear identity/clothing consistent, moon/star book has no letters, all bear features visible, warm friendly face against welcoming twilight.

### Full prompt

Use case: stylized-concept. Asset type: landscape cozy story illustration for a polished Urdu preschool app, wide 1536 x 768. Input image 1 is ONLY the character identity reference. Preserve exact golden fluffy bear cub, big glossy brown eyes, round ears, swept golden head tuft, small rounded brown nose, cream muzzle, cyan hoodie, royal blue denim overalls with gold buttons. Image 2 is reference for the premium beautifully rendered 3D children's animation universe and rounded garden shapes. Create one standalone twilight storybook scene: gentle magical blue and violet rolling hills, small softly rounded trees only at far edges, a huge softly luminous pale golden moon high in right-side sky, a few glowing tiny stars and fireflies, lavender-blue flowers confined to lower corners. SAME bear sits comfortably cross-legged on the grassy right third facing viewer at slight angle, lovingly reading an open navy blue hardback picture storybook decorated with simple golden moon and star illustrations, no letters. Warm golden light from book gently illuminates his fur and happy curious face, all body and ears visible. Left 55 percent should be spacious clear dusky blue-violet sky above soft hills for future reading captions. Night should be bright, cozy and welcoming, a bedtime dream, never dark or scary. Saturated royal blue, cyan rim lighting, gentle violet distance, warm glowing gold moon, realistic plush fur and fabric textures, soft rich 3D depth. No additional characters. No text, no lettering, no logo, no UI, no buttons, no border, no watermark. Canvas must be filled edge to edge.

## My sticker garden

- File: `scenes/sticker-garden.png`
- Actual dimensions: 1536 × 1024
- Mode: Built-in image_gen, generate from garden-background style reference.
- Intended use: Reward garden with a broad empty central lawn ready for interactive sticker placement.
- Visual QA: Checked: genuinely clear central lawn; no path, plots, characters or incidental central objects; decorative elements limited to edges.

### Full prompt

Use case: stylized-concept. Asset type: standalone landscape sticker-garden background for a premium preschool app, 1536 x 1024. Use reference garden as the exact universe/style guide, lush colorful polished 3D animation environment with tactile round dimensional leaves and toy-like glossy flowers. Create a fresh composition: a big gently curved low green lawn clearing occupies the central 70 percent horizontally and the lower two thirds vertically. That lawn should be clean, flat and open with only subtle fine grass texture, unobstructed usable space for sticker placement. The sky occupies upper third, bright cyan with a couple of soft white clouds. Place low distant rolling green hills under sky. Rounded leafy tree canopies at far upper left and right edges. Pink, yellow, white and violet flower clusters act as a lush decorative border along the extreme left edge, right edge and bottom edge, ONLY edges, no flowers cluttering central lawn. Warm golden sun from upper left, emerald green rich grass, beautiful 3D depth and soft shadows, bright crisp highly polished children's 3D game art consistent with reference. Inviting rounded forms, no hard corners. Canvas fills rectangle edge to edge, no frame. No bear, no other characters, no animals, no objects placed on lawn, no path, no planting plots, no dirt patches, no text, no lettering, no buttons, no UI, no watermark. Lawn should stay clearly empty for future sticker graphics.

## A little star's stage

- File: `scenes/celebration-stage.png`
- Actual dimensions: 1536 × 1024
- Mode: Built-in image_gen, generate from dashboard style reference.
- Intended use: Lesson completion and reward backdrop; place transparent celebrating mascot on gold platform.
- Visual QA: Checked: gold platform center clear, large empty central sky, glossy star balloons and confetti at edges; no character, text or UI.

### Full prompt

Use case: stylized-concept. Asset type: standalone landscape celebration-stage background for a premium preschool app, 1536 x 1024. The supplied image is a style reference only for glossy dimensional friendly 3D preschool app asset quality, saturation and soft rounded shapes. Create a fantastical bright celebratory sky scene with a smooth circular golden yellow pedestal platform at bottom center, top surface in gentle perspective and front face softly curved. Platform bottom centered and wide enough for one bear to stand later, NO character on it now. Background is airy luminous cyan blue sky blending into light lavender near edges, soft fluffy rounded white clouds in lower left and lower right corners. Glossy warm golden star-shaped balloons on strings float near left and right outer edges, alongside one violet and one cyan round balloon. Small gold, pink, violet and cyan confetti ribbons cluster only along upper corners and side edges, keeping central 60 percent sky completely clean for future mascot and text. The clear area above center platform is dominant. High end tactile toy materials, gorgeous rich 3D rendering, golden sunshine, soft shadows, round inflated star points, polished cheerful child-friendly visual. Same colorful glossy universe as reference. No bear, no characters or animals, no gifts, no text, no logo, no buttons, no UI, no border, no watermark, no frame, do not make a screenshot. Artwork fills rectangular canvas edge to edge. Avoid dark colors and clutter.


