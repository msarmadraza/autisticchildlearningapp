# Words apple alpha correction attempt

Result: **not resolved**. The original `words-apple.png` remains unchanged and its manifest warning remains accurate. It is additionally preserved as `words-apple-before-correction.png`. Six built-in imagegen variants were attempted, each separately inspected. No Python, deterministic image manipulation, API fallback or application edits were used.

The exact original issue was a broad colored feathered alpha halo around red apple, leaf and ivory card. Attempts alternated between actual alpha with broad colored bloom and opaque RGB with a generated checkerboard. A white-background intermediate achieved a visually crisp object silhouette but is opaque, so it was not substituted silently for the requested alpha asset. Root was informed of this limitation. No success status or dimensions in the category manifest were changed.

Generated intermediate files remain at `C:/Users/My PC/.codex/generated_images/01a08154-06b5-7e63-9971-fa9d6728a77a/`. These are failed/discarded variants, not approval-pack assets.

## Targeted glow removal

- Built-in imagegen mode: edit/reference-based render, one image per call.
- Output: `exec-1bd0532c-e4ad-41a3-b61d-4f16eb70ca89.png`
- QA: Broad halo removed; opaque checkerboard generated instead of alpha.

### Full prompt

Use case: background-extraction. Edit the first image. Keep the glossy red apple, its brown stem, green leaf and blank ivory rounded flashcard unchanged in form, relative scale, composition, material and highlights. There is currently a very broad colored glow/halo surrounding these objects. REMOVE every bit of this outer colored glow, bloom, soft background, reflected haze and exterior shadow. Keep ONLY the physical solid apple, stem, leaf and card silhouette with a precise crisp cutout edge and natural one-pixel antialiasing. All pixels beyond the actual physical object silhouettes must have alpha ZERO immediately, with no broad feathering. Image 2 is solely the reference for isolated alpha output: a solid clearly defined object against genuine transparent background, no bloom. No cast shadow or floor. Do not add any text to the blank ivory card. Do not draw black, white, checkerboard or any background in output. Output PNG with TRUE alpha transparency; clean compositing must work on pale violet or black equally well. Do not change the glossy artwork inside the silhouette. Do not create a different asset or add objects. Leave generous transparent margins. One image only.

## Clean white intermediate

- Built-in imagegen mode: edit/reference-based render, one image per call.
- Output: `exec-aaca809c-557b-4a1b-8b86-1a88ad6166c8.png`
- QA: Clean white RGB backdrop, crisp silhouette, original object appearance retained. Useful opaque fallback, not transparent.

### Full prompt

Use case: precise-object-edit. Edit this image of glossy red apple beside blank ivory card. Keep physical apple, leaf, stem and card exactly unchanged. Replace the entire gray patterned background with perfectly uniform pure solid white #FFFFFF. Remove every checker pattern, all glow, all bloom, haze, gradients, cast shadows and reflections beyond the physical outlines. Clean catalog product isolation on completely uniform WHITE backdrop. Sharp physical object silhouette, no feathered colored halo. Do not add text, lines or symbols to card. Do not alter apple or card material. Keep 1536x1024 framing. White background ONLY; this intermediate is intentionally opaque.

## Detailed alpha extraction

- Built-in imagegen mode: edit/reference-based render, one image per call.
- Output: `exec-4b3b3fb2-deb9-4ea9-8821-5a68de0bd7b8.png`
- QA: Opaque patterned gray backdrop; System.Drawing Format24bppRgb / corner alpha255 confirmed.

### Full prompt

Use case: background-extraction. Precisely remove ONLY the uniform white background from this apple and blank ivory flashcard illustration. Return a PNG with actual alpha channel transparency. Preserve the complete red apple, brown stem, green leaf and complete blank cream flashcard as solid objects; do not make their white highlights or ivory card face transparent. The transparency edge must follow physical object contour crisply with ordinary one-pixel antialiasing, absolutely NO external glow, colored blur, bloom, feathering, haze, rim aura, background shadow or reflections. No background pixels may remain outside object outlines. Do NOT draw or render a checkerboard; outside must truly be transparent alpha zero. Keep composition and illustration unchanged, same 1536x1024 dimensions. No changes to colors, materials, internal reflections or blank card. This is a clean background removal, not a new artwork.

## Simple alpha extraction

- Built-in imagegen mode: edit/reference-based render, one image per call.
- Output: `exec-108d92ba-2a2e-4fe6-b76a-1266ac23d05f.png`
- QA: Transparent presentation but large colored bloom returned; rejected visually.

### Full prompt

Remove the background from this image, leaving only the red apple, stem, green leaf and cream card. Deliver a transparent-background PNG cutout. Keep all four objects and the blank card exactly unchanged. No glow or shadow.

## Square icon re-render

- Built-in imagegen mode: edit/reference-based render, one image per call.
- Output: `exec-74a6ebda-bb2c-4d7a-a957-ebc2c9ab0c4d.png`
- QA: Square composition but checkerboard background; rejected visually.

### Full prompt

Create this same red apple with brown stem, green leaf and blank ivory flashcard as an isolated glossy 3D category icon on a TRANSPARENT BACKGROUND. Make the output SQUARE, 1024x1024, with object occupying the central 70 percent and generous clear padding. Match the apple and card appearance in first reference, but make a freshly rendered square composition. Second reference is the exact required cutout presentation: a standalone clean 3D icon with transparent background. Keep apple on left and card behind on right. No text on card. Crisp physical silhouettes. Studio lighting, rich glossy red apple and green leaf, smooth ivory card. No glowing objects, no bloom, no aura, no colored haze, no cast shadows, no background surface, no background decoration. Alpha-channel PNG, transparent outside physical contours. One square icon only.

## Square extraction

- Built-in imagegen mode: edit/reference-based render, one image per call.
- Output: `exec-1e729196-e00f-40e4-9da2-3fd308bdd37b.png`
- QA: Checkerboard persisted; rejected visually.

### Full prompt

Remove the checkerboard background. Output transparent-background PNG, keep only the apple with leaf and stem and ivory card. No glow, no shadow. Preserve exact square framing and artwork.


