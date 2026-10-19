import type { ImageSourcePropType } from "react-native";

// Main object hues tie each teaching glyph to its illustrated word.
export const letterArtColors = [
  "#E83C52", // pomegranate
  "#F4AE21", // mango
  "#E99A37", // kitten
  "#A13CE2", // kite
  "#F26684", // butterfly
  "#F24536", // tomato
  "#974EC5", // grapes / fruit
  "#159CD9", // aeroplane
  "#168AD4", // spoon
  "#20B7C1", // pool
  "#AD86CF", // rabbit
  "#79AE36", // tree
  "#EF6736", // drum
  "#E49B31", // stored provisions
  "#EAA025", // rope
  "#28A6AD", // mountain
  "#EFB837", // giraffe
  "#86B0E0", // hail
  "#F25444", // apple
  "#D98D30", // lion
  "#3DC0C3", // soap
  "#9D7DD0", // grandfather
  "#81B835", // parrot
  "#26AAB4", // vessel
  "#9144D2", // glasses
  "#F36B86", // balloon
  "#37AFE0", // fountain
  "#2169CE", // pen
  "#A054D2", // book
  "#F36276", // rose
  "#EEC421", // lemon
  "#EF9B21", // fish
  "#AE713D", // coconut
  "#E97875", // mother
  "#21ACCA", // van
  "#AA8AD2", // elephant
  "#F27387", // flower
  "#A258DB", // mirror
  "#67B7E3", // ice
  "#F1748B", // pillows
] as const;

// Individual 3D cutouts take precedence over the legacy atlas crops. Shared
// `letter-art:*` references mean these automatically appear in Little Words as
// well as Little Letters wherever the vocabulary overlaps.
export const letterArtOverrides: Record<number, ImageSourcePropType> = {
  0: require("../assets/learning-objects-3d/pomegranate-v1.webp"),
  1: require("../assets/learning-objects-3d/mango-v1.webp"),
  2: require("../assets/learning-objects-3d/cat-v1.webp"),
  3: require("../assets/learning-objects-3d/kite-v1.webp"),
  4: require("../assets/learning-objects-3d/butterfly-v1.webp"),
  5: require("../assets/learning-objects-3d/tomato-v1.webp"),
  6: require("../assets/learning-objects-3d/fruit-v1.webp"),
  7: require("../assets/learning-objects-3d/aeroplane-v1.webp"),
  8: require("../assets/learning-objects-3d/spoon-v1.webp"),
  9: require("../assets/learning-objects-3d/pool-v1.webp"),
  10: require("../assets/learning-objects-3d/rabbit-v1.webp"),
  11: require("../assets/learning-objects-3d/tree-v1.webp"),
  12: require("../assets/learning-objects-3d/drum-v1.webp"),
  13: require("../assets/learning-objects-3d/stored-provisions-v1.webp"),
  14: require("../assets/learning-objects-3d/rope-v1.webp"),
  15: require("../assets/learning-objects-3d/mountain-v1.webp"),
  16: require("../assets/learning-objects-3d/giraffe-v1.webp"),
  17: require("../assets/learning-objects-3d/hail-v1.webp"),
  18: require("../assets/learning-objects-3d/apple-v1.webp"),
  19: require("../assets/learning-objects-3d/lion-v1.webp"),
  20: require("../assets/learning-objects-3d/soap-v1.webp"),
  21: require("../assets/learning-objects-3d/elderly-v1.webp"),
  22: require("../assets/learning-objects-3d/parrot-v1.webp"),
  23: require("../assets/learning-objects-3d/vessel-v1.webp"),
  24: require("../assets/learning-objects-3d/glasses-v1.webp"),
  25: require("../assets/learning-objects-3d/balloon-v1.webp"),
  26: require("../assets/learning-objects-3d/fountain-v1.webp"),
  27: require("../assets/learning-objects-3d/pen-v1.webp"),
  28: require("../assets/learning-objects-3d/book-v1.webp"),
  29: require("../assets/learning-objects-3d/rose-v1.webp"),
  30: require("../assets/learning-objects-3d/lemon-v1.webp"),
  31: require("../assets/learning-objects-3d/fish-v1.webp"),
  32: require("../assets/learning-objects-3d/coconut-v1.webp"),
  33: require("../assets/learning-objects-3d/mother-v1.webp"),
  34: require("../assets/learning-objects-3d/van-v1.webp"),
  35: require("../assets/learning-objects-3d/elephant-v1.webp"),
  36: require("../assets/learning-objects-3d/flower-v1.webp"),
  37: require("../assets/learning-objects-3d/mirror-v1.webp"),
  38: require("../assets/learning-objects-3d/ice-v1.webp"),
  39: require("../assets/learning-objects-3d/pillows-v1.webp"),
};

// Runtime atlas crops keep the AI originals untouched and share one decoded image.
export const letterArtSheets = [
  {
    width: 1448,
    height: 1086,
    source: require("../assets/little-letters/cartoon-objects-1.webp"),
  },
  {
    width: 1448,
    height: 1086,
    source: require("../assets/little-letters/cartoon-objects-2.webp"),
  },
  {
    width: 1448,
    height: 1086,
    source: require("../assets/little-letters/cartoon-objects-3.webp"),
  },
  {
    width: 1254,
    height: 1254,
    source: require("../assets/little-letters/cartoon-objects-4.webp"),
  },
];

export const letterArtBounds = [
  [34, 16, 324, 340],
  [406, 14, 299, 343],
  [775, 15, 301, 350],
  [1148, 12, 282, 346],
  [27, 386, 333, 304],
  [390, 386, 313, 305],
  [752, 374, 291, 324],
  [1079, 401, 357, 284],
  [32, 720, 327, 334],
  [377, 783, 367, 234],
  [771, 702, 270, 365],
  [1095, 702, 340, 362],
  [49, 57, 300, 267],
  [375, 41, 340, 283],
  [749, 68, 324, 273],
  [1089, 63, 337, 260],
  [70, 335, 265, 374],
  [369, 373, 341, 298],
  [758, 374, 285, 306],
  [1114, 364, 305, 338],
  [40, 736, 315, 292],
  [447, 681, 187, 371],
  [754, 699, 290, 354],
  [1121, 722, 288, 327],
  [24, 120, 376, 198],
  [438, 14, 218, 348],
  [755, 28, 300, 328],
  [1124, 47, 292, 290],
  [26, 411, 338, 288],
  [426, 378, 240, 333],
  [765, 389, 286, 324],
  [1121, 407, 306, 281],
  [21, 769, 332, 269],
  [381, 718, 318, 355],
  [724, 783, 358, 258],
  [1104, 746, 332, 313],
  [92, 45, 454, 588],
  [760, 54, 350, 586],
  [70, 718, 490, 464],
  [621, 722, 603, 460],
].map(([x, y, width, height], index) => ({
  x,
  y,
  width,
  height,
  sheet: Math.min(3, Math.floor(index / 12)),
}));
