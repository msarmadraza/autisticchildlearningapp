# Playroom Gallery

## Direction

The game hub uses the selected **Playroom Gallery** direction: one immersive
featured adventure followed by a compact, collectible gallery. The featured
adventure is Urdu Balloon Pop and merges Bhalu with the game world in artwork
generated with ChatGPT. Text, Urdu glyphs, progress, and controls remain native
React Native elements so they stay sharp, localizable, and accessible.

## Component structure

```text
GamesScreen
└── GamesGallery
    ├── GamesGalleryHeader
    ├── FeaturedGameCard
    │   ├── generated hero artwork
    │   ├── native Urdu balloon labels
    │   └── native title and play affordance
    ├── GallerySectionHeader
    ├── GameTile × remaining games
    │   └── GameTileArtwork
    └── GamesGalleryState
        ├── loading skeleton
        ├── empty message
        └── recoverable error
```

`GamesGallery` accepts data and navigation callbacks. It does not know about
the app router. The screen maps existing routes and completion data into the
component model, preserving every existing destination.

## Tokens

The source of truth is `theme/games.ts`.

- Brand ink: `#121B46`
- Brand purple: `#7026E9`
- Brand yellow: `#FFC132`
- Supporting teal/coral/green retain the existing brand family.
- Spacing uses a 4/8/12/16/20/24/32 scale.
- Cards use 22–28 px radii; controls use at least 48 px targets.
- The phone gallery is two columns, changing to one column below 360 px or at
  a font scale of 1.25 and above. Text is never truncated.

## States

- Loading: announced progress state with a featured skeleton and tile grid.
- Empty: friendly “new games are growing” message and route back home.
- Error: alert semantics, retained-progress reassurance, and retry action.
- Long content: one-column reflow, wrapping titles, flexible-height cards, and
  no `numberOfLines` clipping.

## Generated feature artwork

Project asset: `assets/games/playroom-balloon-hero.png`

The prompt used Bhalu’s `curious-pointing.png` identity and the existing
Balloon Pop meadow as references. It requested exactly one bear and three plain
balloons, with no text or symbols; Urdu letters are overlaid by the app.
