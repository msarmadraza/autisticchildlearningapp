// Local inspection helper. Run with sharp available in NODE_PATH.
const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");
const source =
  process.argv[2] || path.join(__dirname, "../assets/tracing/source");
const out = path.join(__dirname, "../docs/tracing-review");
fs.mkdirSync(out, { recursive: true });
(async () => {
  const tiles = [];
  for (let n = 1; n <= 93; n++) {
    const svg = fs.readFileSync(path.join(source, `${n}.svg`));
    const thumbnail = await sharp(svg)
      .resize(160, 190, { fit: "contain", background: "white" })
      .png()
      .toBuffer();
    const label = Buffer.from(
      `<svg width="180" height="220"><rect width="180" height="220" fill="white"/><text x="10" y="212" font-size="16">${n}.svg</text></svg>`,
    );
    tiles.push(
      await sharp(label)
        .composite([{ input: thumbnail, left: 10, top: 0 }])
        .png()
        .toBuffer(),
    );
  }
  for (let page = 0; page < 3; page++) {
    const section = tiles.slice(page * 35, (page + 1) * 35);
    await sharp({
      create: {
        width: 7 * 180,
        height: 5 * 220,
        channels: 3,
        background: "#ddd",
      },
    })
      .composite(
        section.map((input, i) => ({
          input,
          left: (i % 7) * 180,
          top: Math.floor(i / 7) * 220,
        })),
      )
      .png()
      .toFile(path.join(out, `sources-${page + 1}.png`));
  }
  console.log("Rendered all 93 source SVGs.");
})();
