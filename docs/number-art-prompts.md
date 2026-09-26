# Number learning artwork

Created with the built-in `image_gen.imagegen` tool in generate mode. Both assets are saved in the project; originals remain under the Codex generated-images directory.

## Counting garden

- Asset: `assets/little-numbers/counting-garden.png`
- Purpose: distinct outdoor background for numbers learning, with room for the interactive lesson board.
- Final prompt:

```text
Use case: illustration-story
Asset type: background bitmap for a responsive preschool numbers learning app, landscape 16:9.
Primary request: a sunny pastel garden pavilion beside a little duck pond, warm and inviting like a polished children's picture book. This is the background behind an interactive cream learning board, so keep the central 70 percent extremely calm and open.
Scene/backdrop: softly painted pale blue sky, distant rounded mint trees at the far left and right, a few white clouds near top corners, a gentle sunny cream glow, very pale green lawn across lower third. Frame only the extreme outer edges with tiny rounded flowers, low wooden garden fence, and a glimpse of turquoise pond at lower far right. Suggest a whimsical garden play space, outdoors and clearly different from an indoor classroom.
Style/medium: high quality softly shaded storybook cartoon illustration, rounded organic forms, subtle painterly texture, pastel colors, cheerful but quiet. No photorealism.
Composition/framing: wide panoramic eye-level composition, all visual detail concentrated in the outer 15 percent border. Huge uncluttered empty center and quiet top middle for app content. No dominant foreground objects.
Color palette: mint, soft sky blue, pale butter cream, peach accents, meadow greens; gentle daylight.
Constraints: no text, no numbers, no letters, no UI, no board, no cards, no buttons, no humans, no characters, no animals, no ducklings, no logos, no watermark. Background only. No strong dark outlines. Deliver landscape 16:9.
```

## Duckling

- Asset: `assets/little-numbers/duckling.png`
- Purpose: transparent cartoon sprite repeated by code to render the exact number of objects from 1 to 10.
- Final prompt:

```text
Use case: illustration-story
Asset type: single isolated cartoon duckling sprite for a preschool counting app, square transparent PNG.
Primary request: one adorable bright golden yellow duckling, with the friendly rounded look of a children's learning app. It will be repeated by code to show an exact count of 1 to 10.
Subject: full-body little yellow duck, front three-quarter view facing left; plump round belly, rounded head, tiny curl of feathers on top, vivid orange bill and two orange webbed feet, two simple shiny black eyes with tiny white highlights, one softly curved visible wing and short upturned tail. Happy open bill, friendly calm expression. No clothing.
Style/medium: smooth soft painted cartoon shading, toy-like rounded forms, clean silhouette, rich prominent yellow with warm gentle shading. Closely matches the cute simplified yellow ducklings in the provided visual concept: no realistic feathers, no anatomical detail, no heavy outline, no harsh extrusion.
Composition/framing: single complete full body duck only, centered and large within the square with 8 percent transparent padding on every side. Readable at small sprite size.
Scene/backdrop: genuinely transparent alpha background. The transparent space is actually empty, not a checkerboard painted into the image.
Constraints: exactly one duck. No other objects, no scenery, no surface, no ground shadow, no oval shadow, no text, no labels, no numbers, no frame, no border, no watermark. Preserve a true transparent alpha channel.
```

## Verification

Visually inspected both generated assets. The garden has a calm central space, edge flowers/fence/pond and no UI, text, or animals. The duckling is one complete rounded yellow cartoon character with a transparent background and no ground shadow. PNG alpha inspection confirmed transparent corner pixels and an opaque subject.

