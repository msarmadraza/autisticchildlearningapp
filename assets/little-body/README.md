# Body-parts asset pack

Nine matching illustrations generated with the built-in imagegen tool for the body-parts learning page, now integrated into Discover > Wonderful me.

- Character: [boy.png](boy.png), a full-body boy with open hands and visible bare feet.
- Cards: [Head / سر](head.png), [Eye / آنکھ](eye.png), [Ear / کان](ear.png), [Nose / ناک](nose.png), [Mouth / منہ](mouth.png), [Hand / ہاتھ](hand.png), [Leg / ٹانگ](leg.png), [Foot / پاؤں](foot.png).
- Each selected image is a 1254 × 1254 RGBA PNG with actual transparent background.
- [manifest.json](manifest.json) maps image files to Urdu words, Roman Urdu and English.
- [prompts.md](prompts.md) records the exact built-in generation prompts and correction history.
- [preview.html](preview.html) shows the assets in the requested boy-left, four-column/two-row composition. This is an asset review, not the integrated app screen.

## Intended app behavior

Keep Urdu text and speaker icons as native UI elements. Make the entire card a large touch target; pressing provides visual feedback, selects that part and plays its Urdu name. Use an Urdu voice and the existing sound and reduced-motion preferences. Keep the boy on the left and all eight cards on the right in the landscape activity. Reflow cards to two columns for a narrow portrait viewport.

## Integrated lesson

The app now uses these assets plus `background.png`, a generated classroom matching the supplied reference. The lesson has no heading or footer and includes a home button. Tap a card to select and hear its Urdu name through an installed Urdu voice. See `docs/little-body.md` for behavior and verification. The HTML file remains a standalone artwork preview.

