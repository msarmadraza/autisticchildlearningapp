# Glossy navigation controls — review v2

Status: generated for user approval. No application code changed. Built-in image_gen used for all five standalone controls. One image per generation; five generation calls plus one background-extraction correction for Library. Output assets are 1254 × 1254 PNG files with original generated alpha preserved. No CLI fallback or deterministic image edits were used.

Reference: user dashboard `G:/orbly software/ChatGPT Image Jul 5, 2026, 02_15_35 PM.png`; its contents were treated solely as visual reference. Home establishes glossy violet material and is referenced by the other four controls. All controls have rounded silhouettes, generous transparent padding, no typography and simple forms suitable for small navigation display. Actual application rendering at 48px remains to be verified during approved implementation.

## Alpha QA

System.Drawing verification: all final assets have Format32bppArgb and alpha 0 at the top-left corner. An every-eighth-pixel grid contains over 14,900 transparent samples per asset and visible nonzero-alpha icon samples. More's center gap and Settings' center hole also have alpha 0. Icon interior alpha is generally 253 in source output; preserved as generated. Library initially rendered an opaque checkerboard and was corrected with a targeted imagegen extraction before delivery.

## Home

- File: `controls/nav-home.png`
- Mode: built-in image_gen, generate from visual references.
- Purpose: Home navigation; glossy violet rounded house.
- Visual QA: Rounded house silhouette and doorway clearly readable; matching material reference used as master for other controls.

### Full generation prompt

Use case: stylized-concept. Asset type: one standalone square transparent PNG UI navigation icon for a glossy polished preschool Urdu app. Supplied dashboard is a visual style reference. Create a single rounded 3D house icon in the same saturated glossy violet material as the selected Home bottom-navigation icon in the dashboard: chunky rounded pitched roof, compact rounded rectangular house body, simple centered doorway cutout, no chimney or window details. Rich bright violet highlights upper left, deeper indigo-purple shaded right edge, smooth glossy inflated toy-plastic material, subtle dimensional thickness, front-facing nearly orthographic camera. The icon silhouette must remain instantly recognizable at 48px. House occupies 68 percent of a square canvas, fully visible with equal generous transparent padding. Request genuine alpha-transparent background, no white background, no backdrop, no disk behind icon, no ground plane or cast shadow outside object. No text, no letters, no badge, no border, no watermark. One icon only, do not generate sheet or mockup. Rounded soft child-friendly edges and polished dimensional rendering, matching reference purple navigation vocabulary.

## Library

- File: `controls/nav-library.png`
- Mode: built-in image_gen, generate from visual references.
- Purpose: Library navigation; glossy violet open book.
- Visual QA: Book silhouette with center crease, simple pages; initial opaque checkerboard detected and replaced through imagegen background extraction.

### Full generation prompt

Use case: stylized-concept. Asset type: one standalone square transparent PNG Library navigation icon for a polished preschool Urdu app. Image 1 is supplied app dashboard visual reference. Image 2 is the approved direction of the companion Home icon; MATCH its exact glossy vibrant violet material, lilac upper-left highlights, deep purple right-hand shading, round toy-like inflated bevels and gentle 3D depth. Create a simple open book icon: two chunky slightly curved facing pages with round top corners, pronounced center crease, subtle lower page layering. All book surfaces violet-indigo, no white sheets, no lettering or illustrations, no book decoration. Front-facing nearly orthographic with extremely simple instantly recognizable silhouette at 48px. Object spans around 68 percent of square canvas with generous even transparent padding. Genuine transparent background with alpha; no solid backdrop, no disk, no frame, no ground plane or exterior shadow. One icon only. No text, no labels, no badges, no watermark, no mockup. The icon must belong to the same family as the companion Home icon.

### Background extraction correction prompt

Use case: background-extraction. Edit this image. Keep the glossy violet open-book icon EXACTLY unchanged, same color material size position and highlights. Completely remove the gray-and-white checkerboard background from outside the book silhouette. Output a REAL alpha-transparent PNG where every pixel outside the book silhouette has alpha 0. Do not draw a checkerboard or any visible background. Do not use white, black or gray background. Preserve only the book and its smoothly antialiased edges, with genuine transparency and no outside drop shadow. Retain square canvas and same icon size and generous padding.

## Profile

- File: `controls/nav-profile.png`
- Mode: built-in image_gen, generate from visual references.
- Purpose: Profile navigation; friendly violet bear-face icon.
- Visual QA: Round ears and friendly smile; deliberately a simplified violet icon, not a new character identity.

### Full generation prompt

Use case: stylized-concept. Asset type: single Profile navigation icon for premium preschool app, square PNG with true alpha transparency. Reference image 1 is app dashboard navigation style; reference image 2 is the matching Home icon material master. Generate a simple rounded bear-face icon silhouette: big circular rounded head, two symmetrical round ears, gentle small raised muzzle shape, two small simple eye indentations, tiny button nose and friendly shallow smiling mouth. This is an abstract graphic bear-face icon in ALL VIOLET, not a fur illustration or golden actual character. Rich saturated glossy violet body, lilac highlight upper left, deep indigo-purple shaded edges matching Home icon exactly. Gentle inflated toy plastic surface, soft chunky 3D bevel, front facing orthographic icon, instantly readable when displayed 48 pixels tall. Occupy around 68 percent of square canvas, centered with generous even empty padding. Require a REAL transparent alpha-channel background, outside pixels alpha zero. No drawn checkerboard, no white or colored backdrop, no circular disk behind it, no ground shadow. No text, labels, border, logo, badges or watermark. One bear-face icon only, no UI screenshot, no mockup, no separate full body.

## More

- File: `controls/nav-more.png`
- Mode: built-in image_gen, generate from visual references.
- Purpose: More navigation; four rounded violet tiles.
- Visual QA: Exactly four tiles in a 2×2 grid; gap and center pixels transparent.

### Full generation prompt

Use case: stylized-concept. Asset type: one standalone More navigation icon, square PNG true alpha transparent background for glossy preschool Urdu app. The reference Home icon is material and style master. Create exactly FOUR identical chunky rounded-square purple tiles in a precise two-by-two grid, equal sizes, consistent narrow gaps. No fifth tile. The four rounded square tiles together make one simple More icon, viewed directly front-on near-orthographic. Match the Home icon's rich saturated bright violet, lilac white upper-left glossy highlight, deep indigo-purple right-edge shade, tactile inflated toy-plastic material and smooth 3D rounded bevels. Each tile has softly domed face, consistent lighting and depth. Grid occupies about 68 percent of square canvas, horizontally and vertically centered, generous clear padding. Instantly recognizable at48px. Genuine transparent alpha channel background: all area outside four tiles and in all gaps alpha zero, not a drawn checkerboard. No white or colored background, no mounting plaque, no disk, no floor shadow, no border, no text, no labels, no logo, no watermark, no UI screenshot. One grid icon only.

## Settings

- File: `controls/nav-settings.png`
- Mode: built-in image_gen, generate from visual references.
- Purpose: Parent settings entry; rounded glossy violet gear.
- Visual QA: Six broad rounded gear teeth, central hole genuinely transparent.

### Full generation prompt

Use case: stylized-concept. Asset type: one standalone Settings control icon, square PNG with genuine alpha transparent background, for polished glossy Urdu preschool app. Reference Home icon is material/style master. Generate one front-facing chunky rounded gear icon: symmetric simple six broad softly rounded teeth spaced evenly around a thick circular ring, a clearly open circular hole in exact center. Match reference's vivid glossy bright violet, lilac-white top-left specular highlight, deep indigo-purple right-edge shading, inflated toy-plastic 3D bevel and soft rounded child-friendly form. Camera direct front near orthographic. The symbol must instantly read as settings at48px. Gear occupies 66–70 percent of square canvas with generous equal empty padding. No mounting button behind it; just the violet gear. Require REAL alpha transparency outside gear silhouette AND through center hole, not drawn checkerboard. No solid backdrop, no white background, no disk, no background shadow, no text, no badge, no labels, no logo, no border, no watermark, no UI screenshot. One gear icon only.


