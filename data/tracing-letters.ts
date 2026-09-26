import { dot, stroke } from "./tracing-engine";
import type { TraceLetter } from "./tracing-engine";

const boat = (y: number) =>
  `M 244 ${83 + y} C 259 ${110 + y} 283 ${143 + y} 246 ${166 + y} C 207 ${193 + y} 104 ${200 + y} 73 ${173 + y} C 54 ${159 + y} 52 ${134 + y} 60 ${110 + y}`;
const boatHint = "Start on the right. Curve down and left, then curl up.";
const bowl = (y = 0) => stroke(boat(y), boatHint);
const threeDots = (
  right: number,
  left: number,
  top: number,
  bottomX: number,
  bottomY: number,
) => [
  dot(right, top, "the right dot"),
  dot(left, top, "the left dot"),
  dot(bottomX, bottomY, "the last dot"),
];
const smallToay = (path: string) =>
  stroke(
    path,
    "Start at the top of the little mark. Go down, loop right, then back left.",
    "Add the little ط mark",
  );
const jeem =
  "M 84 68 C 137 45 201 101 238 92 C 185 92 94 117 81 178 C 64 250 158 282 242 248";
const jeemHint =
  "Across the top to the right. Sweep back left and down, then curl right.";
const seenHint =
  "Start at the right. Follow each little tooth, then curve down, left and up.";
const suadHint =
  "Start at the loop’s top. Curve right, sweep left, rise up, then trace the big bowl.";
const ainHint =
  "Start at the upper right. Curl left and down, cross right, then sweep left into the bowl.";
const faHint =
  "Start at the loop’s upper right. Circle down and left, around the top, then sweep down, left and up.";
const make = (
  id: string,
  letter: string,
  name: string,
  source: number,
  sources: number[],
  steps: TraceLetter["steps"],
): TraceLetter => ({ id, letter, name, source, sources, steps });

/** Centerlines authored against the supplied artwork in its normalized 320×320 frame.
 * Sources are variants, not separate letters. Their original numbering is retained.
 * Body precedes marks/dots; each listed step requires its own touch gesture.
 */
export const tracingLetters: TraceLetter[] = [
  make(
    "alif",
    "ا",
    "Alif",
    1,
    [1, 2, 3],
    [
      stroke(
        "M 160 58 L 160 260",
        "Start at the top. Draw a straight line down.",
      ),
    ],
  ),
  make(
    "bay",
    "ب",
    "Bay",
    4,
    [4, 5, 6],
    [bowl(), dot(161, 240, "the dot below")],
  ),
  make(
    "pay",
    "پ",
    "Pay",
    7,
    [7, 8, 9],
    [bowl(-24), ...threeDots(186, 140, 222, 163, 260)],
  ),
  make(
    "tay",
    "ت",
    "Tay",
    10,
    [10, 11, 12],
    [
      bowl(25),
      dot(177, 107, "the right dot above"),
      dot(132, 107, "the left dot above"),
    ],
  ),
  make(
    "ttay",
    "ٹ",
    "Ttay",
    13,
    [13, 14, 15],
    [
      bowl(42),
      smallToay(
        "M 137 82 L 139 127 C 150 96 166 103 178 122 C 165 145 133 139 119 131",
      ),
    ],
  ),
  make(
    "say",
    "ث",
    "Say",
    16,
    [16, 17, 18],
    [
      bowl(45),
      dot(178, 127, "the right dot"),
      dot(133, 127, "the left dot"),
      dot(156, 86, "the top dot"),
    ],
  ),
  make(
    "jeem",
    "ج",
    "Jeem",
    19,
    [19, 20, 21],
    [stroke(jeem, jeemHint), dot(160, 185, "the dot inside")],
  ),
  make(
    "chay",
    "چ",
    "Chay",
    22,
    [22, 23, 24],
    [stroke(jeem, jeemHint), ...threeDots(193, 160, 167, 177, 196)],
  ),
  make(
    "khay",
    "خ",
    "Khay",
    25,
    [25, 26, 27],
    [
      stroke(
        "M 98 105 C 144 86 205 135 235 125 C 184 125 111 147 96 196 C 80 255 166 284 238 250",
        jeemHint,
      ),
      dot(166, 57, "the dot above"),
    ],
  ),
  make(
    "dal",
    "د",
    "Dal",
    28,
    [28, 29, 30],
    [
      stroke(
        "M 163 77 C 208 123 247 169 231 218 C 218 259 165 261 91 243",
        "Start at the top. Curve down to the right, then sweep left.",
      ),
    ],
  ),
  make(
    "ddal",
    "ڈ",
    "Ddal",
    31,
    [31, 32, 33],
    [
      stroke(
        "M 163 139 C 195 173 223 207 203 238 C 186 264 147 259 111 249",
        "Start at the upper tip. Curve down and back to the left.",
      ),
      smallToay(
        "M 138 45 L 142 82 C 156 63 165 70 173 80 C 160 97 139 91 121 84",
      ),
    ],
  ),
  make(
    "zaal",
    "ذ",
    "Zaal",
    34,
    [34, 35, 36],
    [
      stroke(
        "M 165 128 C 195 162 231 203 207 240 C 188 266 144 259 110 248",
        "Start at the upper tip. Curve down and back to the left.",
      ),
      dot(151, 63, "the dot above"),
    ],
  ),
  make(
    "ray",
    "ر",
    "Ray",
    37,
    [37, 38, 39],
    [
      stroke(
        "M 231 72 C 228 194 186 238 89 256",
        "Start at the top right. Curve down and sweep left.",
      ),
    ],
  ),
  make(
    "rray",
    "ڑ",
    "Rray",
    40,
    [40, 41, 42],
    [
      stroke(
        "M 204 131 C 198 222 166 243 106 264",
        "Start on the right. Curve down and sweep left.",
      ),
      smallToay(
        "M 193 44 L 198 77 C 209 60 221 68 226 81 C 209 91 193 84 182 79",
      ),
    ],
  ),
  make(
    "zhay",
    "ژ",
    "Zhay",
    43,
    [43, 44, 45],
    [
      stroke(
        "M 201 140 C 195 223 165 243 102 264",
        "Start on the right. Curve down and sweep left.",
      ),
      dot(222.5, 87.5, "the right dot"),
      dot(183.5, 87.5, "the left dot"),
      dot(203, 52.5, "the top dot"),
    ],
  ),
  make(
    "seen",
    "س",
    "Seen",
    46,
    [46, 47, 48],
    [
      stroke(
        "M 255 91 C 279 127 274 155 239 153 C 207 152 208 121 207 104 C 209 136 216 157 191 164 C 163 171 158 138 150 111 C 159 145 181 196 145 224 C 111 250 36 234 53 169 L 63 135",
        seenHint,
      ),
    ],
  ),
  make(
    "sheen",
    "ش",
    "Sheen",
    49,
    [49, 50, 51],
    [
      stroke(
        "M 255 121 C 279 157 274 185 239 183 C 207 182 208 151 207 134 C 209 166 216 187 191 194 C 163 201 158 168 150 141 C 159 175 181 226 145 254 C 111 280 36 264 53 199 L 63 165",
        seenHint,
      ),
      dot(221, 89, "the right dot"),
      dot(185, 88.5, "the left dot"),
      dot(203, 56, "the top dot"),
    ],
  ),
  make(
    "suad",
    "ص",
    "Suad",
    52,
    [52, 53],
    [
      stroke(
        "M 236 96 C 257 96 274 117 273 132 C 267 161 211 165 182 151 C 159 148 156 126 146 99 C 159 147 173 192 142 220 C 108 248 42 235 50 187 L 63 124",
        suadHint,
      ),
      stroke(
        "M 180 148 C 196 116 216 95 236 96",
        "From the middle, curve up and right to close the loop.",
        "Close the upper loop",
      ),
    ],
  ),
  make(
    "zuad",
    "ض",
    "Zuad",
    54,
    [54],
    [
      stroke(
        "M 236 115 C 257 115 274 136 273 151 C 267 180 211 184 182 170 C 159 167 156 145 146 118 C 159 166 173 211 142 239 C 108 267 42 254 50 206 L 63 143",
        suadHint,
      ),
      stroke(
        "M 180 167 C 196 135 216 114 236 115",
        "From the middle, curve up and right to close the loop.",
        "Close the upper loop",
      ),
      dot(223.5, 78, "the dot above"),
    ],
  ),
  make(
    "toay",
    "ط",
    "Toay",
    55,
    [55, 56, 57],
    [
      stroke(
        "M 111 63 L 111 254",
        "Start at the top. Draw the tall line down.",
        "Draw the tall line",
      ),
      stroke(
        "M 111 258 C 139 216 155 188 178 180 C 219 160 256 190 254 227 C 236 279 123 280 71 250",
        "From the foot of the line, loop up and right, then sweep back left.",
        "Trace the loop",
      ),
    ],
  ),
  make(
    "zoay",
    "ظ",
    "Zoay",
    58,
    [58, 59, 60],
    [
      stroke(
        "M 111 63 L 111 246",
        "Start at the top. Draw the tall line down.",
        "Draw the tall line",
      ),
      stroke(
        "M 111 249 C 139 207 155 179 178 171 C 219 151 256 181 254 218 C 236 270 123 271 71 241",
        "From the foot of the line, loop up and right, then sweep back left.",
        "Trace the loop",
      ),
      dot(198, 109, "the dot above"),
    ],
  ),
  make(
    "ain",
    "ع",
    "Ain",
    61,
    [61, 62, 63],
    [
      stroke(
        "M 191 62 C 136 38 93 99 116 124 L 143 144 C 174 137 190 133 207 134 C 151 137 107 166 100 198 C 81 253 159 284 217 250",
        ainHint,
      ),
    ],
  ),
  make(
    "ghain",
    "غ",
    "Ghain",
    64,
    [64, 65, 66],
    [
      stroke(
        "M 184 102 C 140 83 108 125 126 145 L 148 163 C 174 158 190 154 194 158 C 146 163 114 184 111 211 C 96 258 162 286 211 254",
        ainHint,
      ),
      dot(159, 53, "the dot above"),
    ],
  ),
  make(
    "fay",
    "ف",
    "Fay",
    67,
    [67, 68, 69],
    [
      stroke(
        "M 250 139 C 260 156 264 177 243 187 C 218 201 176 191 179 151 C 178 110 227 101 250 139 C 284 204 250 245 201 249 C 159 257 72 259 61 218 C 55 204 57 187 62 175",
        faHint,
      ),
      dot(221, 69, "the dot above"),
    ],
  ),
  make(
    "qaaf",
    "ق",
    "Qaaf",
    70,
    [70, 71, 72],
    [
      stroke(
        "M 230 131 C 242 147 245 177 225 190 C 201 207 156 194 157 151 C 155 109 202 89 230 131 C 258 194 235 266 174 265 C 108 272 54 224 94 158",
        faHint,
      ),
      dot(220, 59, "the right dot above"),
      dot(172, 59, "the left dot above"),
    ],
  ),
  make(
    "laam",
    "ل",
    "Laam",
    74,
    [73, 74, 75],
    [
      stroke(
        "M 219 57 L 219 200 C 217 260 170 282 122 258 C 91 242 96 206 109 184",
        "Start at the top. Draw down, curve left, then curl up.",
      ),
    ],
  ),
  make(
    "meem",
    "م",
    "Meem",
    76,
    [76, 77, 78],
    [
      stroke(
        "M 139 109 C 154 52 182 44 208 91 C 246 163 206 184 155 154 C 117 129 95 154 95 187 L 95 259",
        "Start at the top of the loop. Circle right and down, curl left, then draw the tail down.",
      ),
    ],
  ),
  make(
    "noon",
    "ن",
    "Noon",
    79,
    [79, 80, 81],
    [
      stroke(
        "M 230 100 C 258 167 257 224 213 247 C 176 268 113 263 91 238 C 64 209 73 165 88 133",
        boatHint,
      ),
      dot(157, 62, "the dot above"),
    ],
  ),
  make(
    "wao",
    "و",
    "Wao",
    82,
    [82, 83, 84],
    [
      stroke(
        "M 162 62 C 191 76 208 119 207 151 C 197 179 150 176 133 158 C 106 141 116 75 162 62 C 234 82 243 182 186 235 C 157 258 134 260 102 252",
        "Start at the top. Circle right, down and left, then sweep down to the left.",
      ),
    ],
  ),
  make(
    "gol-hay",
    "ہ",
    "Gol Hay",
    86,
    [85, 86, 87],
    [
      stroke(
        "M 161 58 C 117 76 86 147 88 201 C 91 277 230 291 232 202 C 237 147 205 77 161 58",
        "Start at the top. Circle down the left, around the bottom, and back up.",
      ),
    ],
  ),
  make(
    "choti-yay",
    "ی",
    "Choti Yay",
    88,
    [88, 89, 90],
    [
      stroke(
        "M 226 59 C 198 67 175 120 181 141 C 186 163 213 145 215 176 C 226 252 168 288 126 267 C 88 251 82 208 97 165",
        "Start at the upper right. Curl left, bend right, then sweep down, left and up.",
      ),
    ],
  ),
  make(
    "bari-yay",
    "ے",
    "Bari Yay",
    91,
    [91, 92, 93],
    [
      stroke(
        "M 158 98 C 151 130 121 144 104 153 C 83 164 64 187 57 206 C 44 231 157 213 265 209",
        "Start at the upper tip. Curve down and left, then sweep along the bottom to the right.",
      ),
    ],
  ),
];
