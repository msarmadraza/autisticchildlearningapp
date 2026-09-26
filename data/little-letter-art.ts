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

// Runtime atlas crops keep the AI originals untouched and share one decoded image.
export const letterArtSheets = [
  {
    width: 1448,
    height: 1086,
    source: require("../assets/little-letters/cartoon-objects-1.png"),
  },
  {
    width: 1448,
    height: 1086,
    source: require("../assets/little-letters/cartoon-objects-2.png"),
  },
  {
    width: 1448,
    height: 1086,
    source: require("../assets/little-letters/cartoon-objects-3.png"),
  },
  {
    width: 1254,
    height: 1254,
    source: require("../assets/little-letters/cartoon-objects-4.png"),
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
