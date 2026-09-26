# Happy days — seventh learning feature

Open Discover → Happy days. This uses the actual app lesson route, with the existing Bhalu mascot on the left and seven white menu cards on the right: four on top and three centered below. No headline or footer is displayed. A blue home button returns to the dashboard.

## Artwork and labels

| Day | Urdu | Graphic |
| --- | --- | --- |
| Monday | پیر | Smiling sun |
| Tuesday | منگل | Stack of blank books |
| Wednesday | بدھ | Paint palette and brush |
| Thursday | جمعرات | Football |
| Friday | جمعہ | Mosque with turquoise domes |
| Saturday | ہفتہ | Picnic basket |
| Sunday | اتوار | Smiling crescent moon and stars |

Eight new images (seven card illustrations plus the classroom background) were generated with built-in imagegen. Files and exact prompts are in `assets/little-days/`. The background was visually checked: no writing on its chalkboard, books, shelves or wall. Day names and speaker controls are native UI, separate from the images. The existing mascot image is `assets/review-v2/mascots/curious-pointing.png`.

## Interaction

The whole card is a touch target. Selection adds a green border and plays that day's Urdu name using an installed Urdu voice. Tapping the speaking card stops it; quick changes cancel earlier requests. Sound stops on home navigation, unmount, backgrounding, portrait rotation and sound-preference changes. Press animation respects reduced motion. No other-language voice is substituted when Urdu is unavailable; feedback appears inside the selected card.

Visiting all seven cards saves `lesson-days` once using the existing completion logic, with no reward overlay. The existing landscape stage, safe areas and portrait rotation prompt are preserved. Narrow cards position their speaker icon over the illustration so long Urdu names remain fully visible.

## Verification

TypeScript passed. All 114 automated tests passed, including weekday order, Friday's mosque mapping, all bundled images and layout bounds from 568×320 to 1920×1080. Web export passed. Browser review confirmed desktop layout, full Urdu labels at 568×320, Friday selection, the unavailable-Urdu-voice message and home navigation. Actual spoken Urdu was not heard because this browser has no installed Urdu voice.
