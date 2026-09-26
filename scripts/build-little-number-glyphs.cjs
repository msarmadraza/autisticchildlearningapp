const fs = require("node:fs");
const path = require("node:path");
const opentype = require("opentype.js");

const numerals = ["۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹", "۱۰"];

const font = opentype.parse(
  fs.readFileSync(
    path.resolve(
      __dirname,
      "../node_modules/@expo-google-fonts/noto-naskh-arabic/700Bold/NotoNaskhArabic_700Bold.ttf",
    ),
  ),
);

const distance = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);

// Unicode alone does not select Urdu forms: Noto's URD locl feature replaces
// the default 4, 6 and 7. Apply its single substitutions before making paths.
const gsub = font.tables.gsub;
const urdu = gsub.scripts
  .find(({ tag }) => tag === "arab")
  .script.langSysRecords.find(({ tag }) => tag === "URD ").langSys;
const localizedDigits = new Map();
for (const featureIndex of urdu.featureIndexes) {
  const feature = gsub.features[featureIndex];
  if (feature.tag !== "locl") continue;
  for (const lookupIndex of feature.feature.lookupListIndexes) {
    const lookup = gsub.lookups[lookupIndex];
    for (const table of lookup.subtables) {
      if (
        lookup.lookupType !== 1 ||
        table.substFormat !== 2 ||
        table.coverage.format !== 1
      )
        throw new Error(
          "Unsupported Urdu localization table; inspect the updated font.",
        );
      table.coverage.glyphs.forEach((source, index) =>
        localizedDigits.set(source, table.substitute[index]),
      );
    }
  }
}
if (!localizedDigits.size) throw new Error("Missing Urdu numeral localization");
const mix = (a, b, t) => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
});

// De Casteljau subdivision retains the original font curves. Only the little
// lengths adjoining a sharp corner are replaced with a rounded quadratic.
// This modifies the filled silhouette itself: no outline, duplicate or filter.
function split(points, t) {
  const left = [points[0]];
  const right = [points.at(-1)];
  let row = points;
  while (row.length > 1) {
    row = row.slice(1).map((point, index) => mix(row[index], point, t));
    left.push(row[0]);
    right.unshift(row.at(-1));
  }
  return [left, right];
}

function arcTable(points) {
  const table = [{ t: 0, length: 0 }];
  let previous = points[0];
  for (let index = 1; index <= 32; index++) {
    const t = index / 32;
    const point = split(points, t)[0].at(-1);
    table.push({ t, length: table.at(-1).length + distance(previous, point) });
    previous = point;
  }
  return table;
}

function atLength(table, length) {
  const index = table.findIndex((entry) => entry.length >= length);
  if (index <= 0) return index === 0 ? 0 : 1;
  const before = table[index - 1];
  const after = table[index];
  return (
    before.t +
    ((length - before.length) / (after.length - before.length)) *
      (after.t - before.t)
  );
}

function softenOutline(outline) {
  const contours = [];
  let contour;
  let current;
  for (const command of outline.commands) {
    if (command.type === "M") {
      contour = [];
      contours.push(contour);
      current = { x: command.x, y: command.y };
      continue;
    }
    if (command.type === "Z") continue;
    const end = { x: command.x, y: command.y };
    const points = [current];
    if (command.type === "Q" || command.type === "C") {
      points.push({ x: command.x1, y: command.y1 });
    }
    if (command.type === "C") {
      points.push({ x: command.x2, y: command.y2 });
    }
    points.push(end);
    // OpenType emits repeated points between adjoining curves.
    if (points.some((point) => distance(current, point) > 0.001)) {
      contour.push(points);
    }
    current = end;
  }

  const result = new opentype.Path();
  for (const segments of contours) {
    if (!segments.length) continue;
    const first = segments[0][0];
    const last = segments.at(-1).at(-1);
    if (distance(first, last) > 0.001) segments.push([last, first]);
    const tables = segments.map(arcTable);
    const lengths = tables.map((table) => table.at(-1).length);
    const corners = segments.map((segment, index) => {
      const previousIndex = (index + segments.length - 1) % segments.length;
      const previous = segments[previousIndex];
      const vertex = segment[0];
      const before = previous
        .slice(0, -1)
        .reverse()
        .find((point) => distance(vertex, point) > 0.001);
      const after = segment
        .slice(1)
        .find((point) => distance(vertex, point) > 0.001);
      const cosine =
        ((vertex.x - before.x) * (after.x - vertex.x) +
          (vertex.y - before.y) * (after.y - vertex.y)) /
        (distance(vertex, before) * distance(vertex, after));
      // Leave flowing joins, counters and the overall numeral structure
      // intact. Short segments set their own safe rounding limit.
      return cosine < 0.9
        ? Math.min(7, lengths[previousIndex] * 0.28, lengths[index] * 0.28)
        : 0;
    });
    const trimmed = segments.map((segment, index) => {
      const start = atLength(tables[index], corners[index]);
      const end = atLength(
        tables[index],
        lengths[index] - corners[(index + 1) % segments.length],
      );
      const head = split(segment, end)[0];
      return start > 0 ? split(head, start / end)[1] : head;
    });
    result.moveTo(trimmed[0][0].x, trimmed[0][0].y);
    for (let index = 0; index < trimmed.length; index++) {
      const points = trimmed[index];
      const end = points.at(-1);
      if (points.length === 2) result.lineTo(end.x, end.y);
      else if (points.length === 3) {
        result.quadraticCurveTo(points[1].x, points[1].y, end.x, end.y);
      } else {
        result.curveTo(
          points[1].x,
          points[1].y,
          points[2].x,
          points[2].y,
          end.x,
          end.y,
        );
      }
      const next = (index + 1) % segments.length;
      if (corners[next] > 0) {
        const vertex = segments[next][0];
        const target = trimmed[next][0];
        result.quadraticCurveTo(vertex.x, vertex.y, target.x, target.y);
      }
    }
    result.close();
  }
  return result;
}

const output = {};
for (const [index, numeral] of numerals.entries()) {
  const value = index + 1;
  const combined = new opentype.Path();
  let cursor = 0;
  // Numerals are a left-to-right run even within Urdu text. Build the run
  // explicitly so ten stays ۱ followed by ۰ and never becomes zero-one.
  for (const digit of numeral) {
    const base = font.charToGlyph(digit);
    const glyph = font.glyphs.get(
      localizedDigits.get(base.index) ?? base.index,
    );
    if (!glyph.index) throw new Error(`Missing Urdu numeral glyph: ${digit}`);
    combined.extend(glyph.getPath(cursor, 0, 320));
    cursor += (glyph.advanceWidth / font.unitsPerEm) * 320;
  }
  const outline = softenOutline(combined);
  const bounds = outline.getBoundingBox();
  output[value] = {
    numeral,
    path: outline.toPathData(2),
    viewBox: `${bounds.x1 - 10} ${bounds.y1 - 10} ${bounds.x2 - bounds.x1 + 20} ${bounds.y2 - bounds.y1 + 20}`,
  };
}
const outputPath = path.resolve(
  __dirname,
  "../assets/little-numbers/glyphs.json",
);
fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, JSON.stringify(output, null, 2) + "\n");
console.log(
  `Built ${Object.keys(output).length} softened Urdu numeral silhouettes.`,
);
