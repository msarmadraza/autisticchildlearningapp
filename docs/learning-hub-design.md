# Guided Learning Hub

## Design intent

The Learning page is a simple, balanced lesson menu. It keeps the existing purple, sky, cream, Bhalu, Urdu typography, and glossy lesson art while making every lesson equally prominent in one consistent grid.

## Design tokens

- Canvas: `#F8F6FF` fading through `#F3FAFF` to `#FFF9EC`
- Primary ink: `#121B46`
- Brand purple: `#7026E9`
- Purple pressed: `#4E1CB4`
- Secondary ink: `#48557F`
- Quiet border: `#E1D9F4`
- White surface: `#FFFFFF`
- Success: `#2E7D4F`
- Error: `#B4233E`
- Spacing scale: 4, 8, 12, 16, 20, 24, 32
- Radius scale: 14 control, 20 card, full pill
- Minimum touch target: 48 × 48
- Phone title: 30/36, section title: 21/28, card title: 15/20, Urdu card title: 20/34

## Component structure

- `LearnScreen`: connects application progress and navigation to the presentation components.
- `LearningHub`: scrollable responsive grid and ready/loading/empty/error state switch.
- `LearningHubHeader`: personalized title and compact Bhalu cue.
- `LessonCategoryCard`: compact full-card lesson action using artwork, English title, and Urdu title.
- `LearningHubState`: reusable loading, empty, and recoverable error presentation.

## Content rules

- Lesson menu cards never show the descriptive third line.
- Lesson menu cards never show a visible “Start” label or a floating arrow control; the full card retains a complete accessibility label.
- Completed cards expose their Done status through the card’s accessibility label.
- Long titles and translated text wrap without truncation; narrow screens and large font scales fall back to one column.
- The saved nickname is used when available.

