# Stories & Poems — Quiet Media Shelf

## Approved direction

The dashboard is a calm media library with portrait poems first and landscape stories second. Poems use a horizontal, touch-scrollable shelf. At least three poems ship in the initial data set, and the next cover peeks in from the right to communicate that the shelf can be swiped.

The initial phone viewport should show the complete poems shelf, the Stories heading, and most or all of the first landscape story card. Supporting copy is kept inside the reader instead of repeated on the dashboard.

## Design tokens

| Token             | Value     | Purpose                      |
| ----------------- | --------- | ---------------------------- |
| `canvas`          | `#FAFBFF` | Quiet page background        |
| `surface`         | `#FFFFFF` | Cards and controls           |
| `ink`             | `#121B46` | Primary type                 |
| `muted`           | `#64709A` | Secondary metadata           |
| `audio`           | `#0875A4` | Poems and listen affordances |
| `audioSoft`       | `#EDF8FF` | Audio icon surfaces          |
| `video`           | `#7026E9` | Stories and play affordances |
| `videoSoft`       | `#F5EEFF` | Video icon surfaces          |
| `line`            | `#E5E7F2` | Low-contrast boundaries      |
| `pageX`           | `20`      | Phone page inset             |
| `sectionGap`      | `22`      | Poems-to-stories rhythm      |
| `cardGap`         | `12`      | Carousel and grid gap        |
| `poemCardMin`     | `142`     | Small-phone cover width      |
| `poemCardMax`     | `156`     | Large-phone cover width      |
| `poemCoverRatio`  | `4 / 5`   | Portrait poem art            |
| `storyCoverRatio` | `16 / 9`  | Landscape story art          |
| `cardRadius`      | `22`      | Main media cards             |
| `mediaRadius`     | `18`      | Poster corners               |
| `touch`           | `48`      | Minimum primary control      |

## Component structure

```text
StoriesScreen
├── Compact page header
└── StoryMediaLibrary
    ├── MediaSectionHeading (Poems + count)
    ├── HorizontalPoemShelf
    │   └── AudioPoemCard × 3+
    ├── MediaSectionHeading (Stories + count)
    └── VideoStoryGrid
        └── VideoStoryCard × n
```

`HorizontalPoemShelf` uses a native horizontal `ScrollView`, touch momentum, card snapping on phones, no visible scrollbar, and enough trailing inset for the final card. Card width is calculated from the available width so two covers and part of the next cover are visible.

## Content rules

- Dashboard: Urdu title, English title, and useful page/verse count only.
- Reader: transcripts, learning prompts, playback state, and discovery content remain available.
- Remove dashboard slogans, introductory explanation, section descriptions, fake waveforms, repeated media-type badges, and the closing note.
- Cards are fully pressable. The play symbol is an affordance, not a nested control.

## Responsive and accessibility rules

- No horizontal page overflow; only the poem shelf scrolls horizontally.
- Phone shelf shows roughly 2.25 poem cards. Tablet and desktop cards retain a capped width.
- At large font scale the cards widen, titles wrap, and snapping remains usable.
- Every media card has one complete accessible label and hint.
- Decorative icons and illustrations are hidden from the accessibility tree when their card already supplies the description.
- Counts pluralize correctly: `1 poem`, `3 poems`, `1 story`, `2 stories`.
- Loading, empty, and error states reuse the same compact section footprint.
