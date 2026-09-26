require("./register-typescript.cjs");
const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");
const { tracingLetters } = require("../data/tracing-letters.ts");
const { pointAt } = require("../data/tracing-engine.ts");
(async () => {
  const tiles = [];
  for (const letter of tracingLetters) {
    const guide = fs
      .readFileSync(
        path.join(__dirname, `../assets/tracing/guides/${letter.source}.png`),
      )
      .toString("base64");
    const markup = `<svg width="320" height="350" xmlns="http://www.w3.org/2000/svg"><rect width="320" height="350" fill="white"/><image href="data:image/png;base64,${guide}" width="320" height="320" opacity=".55"/>${letter.steps
      .map((s, i) => {
        const p = s.points[0];
        return (
          (s.kind === "dot"
            ? `<circle cx="${p.x}" cy="${p.y}" r="7" fill="#e48c20"/>`
            : `<path d="${s.path}" fill="none" stroke="#099884" stroke-width="3"/>${[
                0.1, 0.4, 0.7,
              ]
                .map((t) => {
                  const a = pointAt(s, s.length * t);
                  return `<path d="M-5 -4 L0 0 L-5 4" fill="none" stroke="#00594e" stroke-width="2" transform="translate(${a.x} ${a.y}) rotate(${a.angle})"/>`;
                })
                .join("")}`) +
          `<circle cx="${p.x}" cy="${p.y}" r="6" fill="#e48c20"/><text x="${p.x + 8}" y="${p.y - 7}" font-size="12" fill="#bd5900">${i + 1}</text>`
        );
      })
      .join(
        "",
      )}<text x="10" y="339" font-size="17">${letter.source}.svg · ${letter.name}</text></svg>`;
    const png = await sharp(Buffer.from(markup)).png().toBuffer();
    fs.writeFileSync(
      path.join(__dirname, `../docs/tracing-review/path-${letter.id}.png`),
      png,
    );
    tiles.push(png);
  }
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
      .toFile(
        path.join(__dirname, `../docs/tracing-review/paths-${page + 1}.png`),
      );
  console.log("Rendered 32 centerline overlays for visual verification.");
})();
