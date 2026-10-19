require("./register-typescript.cjs");
const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");
const { tracingLetters } = require("../data/tracing-letters.ts");
const {
  tracingFills,
  tracingSilhouettes,
  revealedFill,
} = require("../data/tracing-fill.ts");
const root = path.join(__dirname, "..");
(async () => {
  for (const id of [
    "ddal",
    "seen",
    "sheen",
    "suad",
    "zuad",
    "fay",
    "qaaf",
    "wao",
    "gol-hay",
  ]) {
    const letter = tracingLetters.find((l) => l.id === id);
    const guide = fs
      .readFileSync(
        path.join(root, `assets/tracing/guides/${letter.source}.png`),
      )
      .toString("base64");
    const tiles = [];
    for (const progress of [0.15, 0.45, 0.75, 1]) {
      const fill = tracingFills[id][0];
      const inks =
        progress === 1
          ? `<path d="${tracingSilhouettes[id]}" fill="#8B67BE" fill-rule="evenodd"/>`
          : `<defs><clipPath id="fill"><path d="${fill.path}" clip-rule="evenodd"/></clipPath></defs><path clip-path="url(#fill)" d="${revealedFill(fill, letter.steps[0].length * progress, letter.steps[0].length)}" fill="#8B67BE" stroke="#8B67BE" stroke-width="2" stroke-linejoin="round"/>`;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="350"><rect width="320" height="350" fill="white"/><image href="data:image/png;base64,${guide}" width="320" height="320" opacity=".38"/>${inks}<text x="12" y="338" fill="#654888" font-size="13">${letter.name} · ${Math.round(progress * 100)}%</text></svg>`;
      tiles.push(await sharp(Buffer.from(svg)).png().toBuffer());
    }
    await sharp({
      create: { width: 1280, height: 350, channels: 3, background: "white" },
    })
      .composite(tiles.map((input, i) => ({ input, left: i * 320, top: 0 })))
      .png()
      .toFile(path.join(root, `docs/tracing-review/reveal-${id}.png`));
  }
})();

