# Category asset prompts — approval pack v2

Generation mode: built-in image_gen, one call per individual asset or targeted edit. No CLI fallback and no programmatic pixel editing. PNG files are saved in this directory. All artwork is pending user approval; no app code was changed.

References: `G:/orbly software/ChatGPT Image Jul 5, 2026, 09_12_50 PM.png` (category composition and art style), `G:/orbly software/ChatGPT Image Jul 5, 2026, 09_38_17 PM (1).png` (easel materials). Generated transparent alphabets-easel.png was used as a sibling consistency reference for later objects.

## QA

All final PNGs visually inspected. Alpha channel presence and extrema checked read-only with Pillow. Seven files have alpha 0–255; words-apple has alpha 0–254 with soft feathering flagged in manifest. Easel contains correct Urdu ا. Number board preserves reference ۱ ۲ ۳ shapes and green/orange/blue placement. Days contains 7 blank tiles. Months shows snowman, heart and flower only. Colors contains 5 crayons and 5 paint dabs. Body parts has one boy plus hand (5 fingers), ear and brown eye. Bluebird preserves bright blue/cream character style and leafy brown branch.

Body parts required removing a baked background to white using imagegen, then re-extracting using imagegen; final PNG has true transparency. Failed checkerboard versions were not copied into this final directory. Apple was regenerated after two checkerboard outputs and now has true alpha, with visual feathering retained for review.

## Prompts in execution order

### alphabets-easel

Use case: stylized-concept. Asset type: single reusable transparent PNG category illustration for an Urdu preschool app. The attached image is the precise appearance reference; reproduce the same warm honey wood mini easel, rounded bevelled ivory board, dimensional glossy royal violet Urdu letter ا, and chunky matching purple crayon leaning at the left. This must match the reference's polished saturated preschool toy 3D render, soft top-left highlights, round edges, beautiful plastic specular highlights and warm natural wood grain. The entire easel including all legs and the whole crayon must fit inside a square canvas with a clear 10% margin around the outermost objects. Isolate just this easel and crayon assembly. No UI card container, no room, no backdrop, no new words. Only the exact single Urdu glyph ا on the board, shaped like the reference. Preserve the cream opaque board and purple letter. Background must be genuinely transparent with alpha=0 outside the object, not white and not a rendered checkerboard. Export an RGBA PNG, minimum 1024x1024.

### numbers-board

Use case: stylized-concept. Asset type: single transparent PNG category object for Urdu preschool app. Input image 1 is the category-screen style and exact number-board subject reference; input image 2 is the same universe's close-up materials reference. Generate ONLY the Numbers tile object from the upper right category: a beautifully bevelled glossy ivory rounded rectangular board, near-front view with subtle depth at the right and bottom edges. On the board three raised glossy plastic Urdu numerals, spatially from left to right: green ۱, orange ۲, blue ۳. Exactly these shapes, with blue ۳ having the three-point upper curve as shown in the screen, no Western 123. Large balanced spacing. Premium polished preschool toy 3D render with soft top-left light, bright clean highlights, rich rounded bevels, saturated green orange cyan-blue, same craft quality as the easel reference. Isolated object with gentle contact shading only. No UI card, no label, no cloud, no scenery. Board and numbers opaque; entire outer background genuinely transparent alpha=0, never a checkerboard or white backdrop. Square PNG 1024 or larger, fully centered with 12% clear space all around.

### words-apple

Use case: stylized-concept. Asset type: single transparent PNG category illustration for a preschool Urdu learning app. Reference image 1 is the exact desired 3D category style. Reference image 2 shows the premium toy render material style. Recreate ONLY the apple and blank flashcard assembly from the Words category: a big gorgeous glossy red apple to the left with golden-brown stem and one fresh vivid green leaf; to its right a creamy ivory upright rounded thick flashcard leaning slightly clockwise. Flashcard is COMPLETELY BLANK no words no symbols no logo. Apple overlaps its lower left. Polished whimsical preschool 3D product render, smooth round shapes, delicious red surface with fine subtle natural apple texture, clean white top-left highlight, cream softly bevelled card. Soft top-left studio illumination, saturated bright colors consistent with the supplied easel. All objects completely inside a square canvas with 10% clear space around them, entire stem leaf and flashcard visible. No UI tile outer frame, no scenery, no labels. Output genuine transparent RGBA PNG: alpha=0 outside the objects, no white background and no checkerboard pattern.

### words-apple-background-fix

Use case: background-extraction. Edit this exact apple and blank cream flashcard image. Remove the entire gray checkerboard background and its texture completely, replacing it with REAL transparent alpha=0 pixels. The checkerboard is a mistake and must not remain anywhere. Preserve the foreground apple, red color, green leaf, stem, cream blank card and composition exactly. Keep objects fully opaque and preserve clean smooth antialiased edges. Return a genuine RGBA cutout PNG. No checkerboard, no backdrop, no extra objects.

### words-apple-regenerate

Create a transparent-background PNG game asset. Isolated glossy red apple, fresh green leaf, brown stem; a completely blank ivory rounded flashcard stands just behind it at the right. Match the Words category object in the first image and the closeup easel materials in the second image. Beautiful shiny preschool toy 3D, rounded edges, bright saturated red, softly bevelled thick ivory card, top-left studio highlights, both objects completely inside the image with a 15% margin. No typography. The surrounding canvas must be empty and transparent.

### colors-palette

Use case: stylized-concept. Asset type: transparent PNG illustration for the Colors category in a preschool Urdu app. First input is the exact category illustration reference. Second input is a verified transparent sibling asset; match its polished premium toy 3D materials, soft top-left illumination and real alpha transparency behavior. Generate only this crayon and palette assembly: a round-edged violet crayon box holding five chunky rainbow crayons with points up, red orange yellow green blue. Slight three-quarter view. At front right an ivory artist palette tilted slightly clockwise, with five big glossy paint dabs in red yellow blue purple green and a thumb hole. Large friendly forms, rich saturated colors, beautiful rounded bevels and white specular highlights exactly like the glossy reference. Crayon box has completely blank violet front, no letters no words no labels. All objects fit in frame, centered square composition with 10% clear margin. No UI frame or scenery. True transparent background matching the second image, alpha zero around the assembly, opaque crayons and palette; no cast glow around edges.

### body-parts

Use case: stylized-concept. Asset type: transparent PNG category illustration for Body Parts, Urdu app for children 2-6. Reference 1 is the exact intended subject and style: recreate the Body Parts category's friendly brown-haired preschool boy bust at lower-left, large expressive brown eyes, smiling small open mouth, blue crewneck shirt, warm medium light skin. To the right of the boy float three separate matching friendly 3D objects arranged vertically: at top one waving open hand with exactly 5 fingers, in middle one ear, at bottom one large brown eye. These are cute stylized toy-like visual teaching objects as shown in reference, absolutely no scary anatomical detail, no photorealism. Second reference is the sibling category asset for polished 3D quality, soft top-left highlights and real alpha background behavior. Rich warm brown hair with sculpted locks, same rounded preschool character universe, saturated blue shirt, crisp dimensional highlights and soft shading. Center entire assembly with 12% clear margin in square PNG. No text no labels no circles no lines no UI card. Canvas outside the boy and three icons genuinely transparent, same alpha behavior as reference2. All body-part icons visually separated from boy, all fully within frame.

### body-parts-background-fix

Remove the entire patterned background from image1 to make a clean transparent PNG cutout, using the same true alpha background as image2. Keep image1's exact boy and three floating objects (hand, ear, brown eye), their colors, positions, lighting and sizes. Only remove the background. Foreground must remain fully opaque. No surrounding glow.

### days-calendar

Use case: stylized-concept. Single 3D toy object asset on a transparent background: a purple desktop spiral calendar, reference-close recreation of the Days category object in image1. The thick saturated violet frame stands in a shallow three-quarter view, five chunky rounded purple binding rings above, ivory inset page. On the page exactly SEVEN blank glossy rounded-square colored tiles organized in two rows, four tiles in the top row (gold, coral pink, lime green, sky blue), three centered in the bottom row (lavender, peach, mint). The tiles are COMPLETELY BLANK, no dates, no words, no letters, no numbers. Friendly preschool toy materials, beautifully bevelled edges, soft top-left studio illumination, rounded dimensional highlights. Match image2 sibling asset's glossy 3D style and real transparent background. Square composition, calendar is fully inside canvas with a 12% outer margin, no other objects. Export a transparent-background RGBA PNG, opaque object with crisp smooth edges.

### months-calendars

Create a premium preschool toy 3D illustration on a TRANSPARENT BACKGROUND. The requested object is the Months category illustration shown bottom-left of reference image1. Three tiny freestanding spiral calendar cards grouped side-by-side, gentle overlapping stagger: left calendar glossy coral-pink frame with a cute tiny snowman icon; middle calendar glossy cyan-blue frame with a plump glossy red heart icon; right calendar glossy lime-green frame with a cheerful pink daisy flower icon and green leaves. Every calendar has two chunky round binder loops at top and creamy ivory inset page. Leave the lower page area blank, absolutely no words, letters, dates or numbers anywhere. Same beautiful bevelled dimensional preschool 3D render as reference image2, round edges, bright saturated colors and soft white top-left highlights. Entire assembly centered within a square with 12% empty margin. No background decorations, no outer UI card. Use genuine alpha-transparent PNG output matching the easel cutout reference, opaque calendar objects with clean edges.

### animals-bird

Use case: stylized-concept. Recreate the adorable bluebird character on the branch shown bottom right of input image1, as a single isolated PNG asset. Same round chubby proportions, vivid sky-blue plumage, creamy ivory face and fluffy chest, huge gleaming warm eyes, tiny shiny golden-orange beak open in a friendly smile, orange feet gripping a gently curved warm brown branch. Both little wings raised happily, tail fans to the right. Two short sprigs of fresh green leaves on the branch, one each side. Premium preschool 3D character render, soft feathery detail mixed with rounded toy forms, rich saturated blue and cream, golden highlights, top-left soft studio light. Match the supplied category illustration style precisely and image2's clean transparent alpha output. This is a PNG game asset, no labels, no outer card, no background scene. Entire bird wings tail branch and all leaves fit comfortably inside a square frame with 12% transparent margin. Real alpha-transparent background, opaque character, no cast glow.

### body-parts-regenerate

Create a clean transparent-background PNG cutout for a children's app. Isolated 3D preschool boy bust, smiling brown eyes, brown sculpted hair, blue shirt. To his right are three small matching 3D teaching icons stacked top to bottom: open hand, ear, brown eye. Copy the Body Parts illustration in the category-screen reference closely. Match the glossy rounded 3D style and clean transparent background of the easel reference. All four elements fully opaque and completely inside a square canvas. Just these four isolated elements and empty transparent surrounding space. No pattern, no scenery, no glow, no outlines or frames, no text.

### body-parts-white-background-intermediate

Change only the background of this illustration to solid pure white #FFFFFF. Keep the exact boy, hand, ear and eye unchanged. Remove every trace of the gray pattern. Background is one perfectly uniform white color, no texture, no gradient, no shadow.

### body-parts-final-extraction

Create a transparent PNG cutout of image1. Remove only its white surrounding background, keeping the boy and the separate hand, ear, and eye all fully opaque. Preserve the foreground illustration exactly. Use real PNG alpha transparency and smooth clean antialiased edges, just like transparent reference image2.
