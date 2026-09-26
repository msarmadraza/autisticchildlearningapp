const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");
const root = path.join(__dirname, "..");
const ids = [
  1, 4, 7, 10, 13, 16, 19, 22, 25, 28, 31, 34, 37, 40, 43, 46, 49, 52, 54, 55,
  58, 61, 64, 67, 70, 74, 76, 79, 82, 86, 88, 91,
];
(async () => {
  const metadata = {};
  const tiles = [];
  for (const n of ids) {
    const source = fs.readFileSync(
      path.join(root, `assets/tracing/source/${n}.svg`),
    );
    const { data, info } = await sharp(source)
      .resize(810)
      .flatten({ background: "white" })
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    let x0 = info.width,
      y0 = info.height,
      x1 = 0,
      y1 = 0;
    for (let y = 0; y < info.height; y++)
      for (let x = 0; x < info.width; x++) {
        if (data[(y * info.width + x) * 3] < 160) {
          x0 = Math.min(x0, x);
          x1 = Math.max(x1, x);
          y0 = Math.min(y0, y);
          y1 = Math.max(y1, y);
        }
      }
    const width = x1 - x0 + 1,
      height = y1 - y0 + 1,
      scale = 250 / Math.max(width, height);
    const left = (320 - width * scale) / 2,
      top = (320 - height * scale) / 2;
    metadata[n] = { bounds: { x: x0, y: y0, width, height }, scale, left, top };
    // Rasterize only for native compatibility: the supplied SVGs include Canva masks and embedded bitmaps.
    // All geometry, aspect ratios and source files are retained, with no font glyph substitution.
    const full = await sharp(source).resize(810).png().toBuffer();
    const cropped = await sharp(full)
      .extract({ left: x0, top: y0, width, height })
      .resize(Math.round(width * scale * 3), Math.round(height * scale * 3))
      .flatten({ background: "white" })
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const rgba = Buffer.alloc(cropped.info.width * cropped.info.height * 4);
    for (let i = 0; i < rgba.length / 4; i++) {
      rgba[i * 4] = 125;
      rgba[i * 4 + 1] = 100;
      rgba[i * 4 + 2] = 159;
      rgba[i * 4 + 3] = 255 - cropped.data[i * 3];
    }
    const tinted = await sharp(rgba, {
      raw: {
        width: cropped.info.width,
        height: cropped.info.height,
        channels: 4,
      },
    })
      .png()
      .toBuffer();
    const png = await sharp({
      create: { width: 960, height: 960, channels: 4, background: "#ffffff00" },
    })
      .composite([
        { input: tinted, left: Math.round(left * 3), top: Math.round(top * 3) },
      ])
      .png()
      .toBuffer();
    fs.mkdirSync(path.join(root, "assets/tracing/guides"), { recursive: true });
    fs.writeFileSync(path.join(root, `assets/tracing/guides/${n}.png`), png);
    const grid = `<svg width="320" height="350"><rect width="320" height="350" fill="white"/>${Array.from({ length: 7 }, (_, i) => `<path d="M ${i * 40 + 40} 0 V320 M 0 ${i * 40 + 40} H320" stroke="#dfe8e8"/><text x="${i * 40 + 41}" y="12" font-size="10">${i * 40 + 40}</text><text x="2" y="${i * 40 + 39}" font-size="10">${i * 40 + 40}</text>`).join("")}<text x="10" y="340" font-size="17">${n}.svg</text></svg>`;
    tiles.push(
      await sharp(Buffer.from(grid))
        .composite([
          {
            input: await sharp(png).resize(320, 320).toBuffer(),
            left: 0,
            top: 0,
          },
        ])
        .png()
        .toBuffer(),
    );
  }
  fs.writeFileSync(
    path.join(root, "assets/tracing/asset-map.json"),
    JSON.stringify(metadata, null, 2),
  );
  for (let page = 0; page < 2; page++)
    await sharp({
      create: { width: 1600, height: 1400, channels: 3, background: "white" },
    })
      .composite(
        tiles
          .slice(page * 20, (page + 1) * 20)
          .map((input, i) => ({
            input,
            left: (i % 5) * 320,
            top: Math.floor(i / 5) * 350,
          })),
      )
      .png()
      .toFile(path.join(root, `docs/tracing-review/grid-${page + 1}.png`));
  console.log(`Built ${ids.length} faithful guides.`);
})();
