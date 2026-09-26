"""Derive border-to-border fill geometry from the supplied tracing guides.

Build-time only: requires numpy, Pillow and opencv-python-headless.
Run from the repository root after build-tracing-assets.cjs.
"""
import json
import subprocess
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
SCALE = 3
SIZE = 960
BUCKET_SIZE = 2  # canvas units; fine enough to reveal smoothly on a phone


def path_for(mask):
    contours, _ = cv2.findContours(mask.astype(np.uint8), cv2.RETR_LIST, cv2.CHAIN_APPROX_SIMPLE)
    parts = []
    for contour in contours:
        if len(contour) < 3:
            continue
        poly = cv2.approxPolyDP(contour, .6, True).reshape(-1, 2)
        if len(poly) < 3:
            continue
        parts.append('M' + 'L'.join(f'{x / SCALE:.2f},{y / SCALE:.2f}' for x, y in poly) + 'Z')
    return ''.join(parts)


def main():
    letters = json.loads(subprocess.check_output([
        'node', '-e', 'require("./scripts/register-typescript.cjs");process.stdout.write(JSON.stringify(require("./data/tracing-letters.ts").tracingLetters))'
    ], cwd=ROOT, encoding='utf-8'))
    output, silhouettes, reports, tiles = {}, {}, [], []
    review = ROOT / 'docs/tracing-review'
    review.mkdir(exist_ok=True, parents=True)
    for letter in letters:
        rgba = np.array(Image.open(ROOT / f'assets/tracing/guides/{letter["source"]}.png').convert('RGBA'))
        boundary = cv2.morphologyEx((rgba[:, :, 3] > 90).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
        if letter['id'] in ('suad', 'zuad'):
            # These source outlines have two small open joins at the loop/bowl neck.
            # Close only those joins in the derived mask; keep the original SVG untouched.
            dy = 19 if letter['id'] == 'zuad' else 0
            for a, b in [((177.5, 132.5), (184, 126)), ((177.3, 161), (184, 164))]:
                start = tuple(round(v * SCALE) for v in (a[0], a[1] + dy))
                end = tuple(round(v * SCALE) for v in (b[0], b[1] + dy))
                cv2.line(boundary, start, end, 1, 9)
        count, regions, stats, _ = cv2.connectedComponentsWithStats(1 - boundary, connectivity=4)
        exterior = int(regions[0, 0])
        selected = set()
        votes_report = []
        seeds = np.ones((SIZE, SIZE), np.uint8)
        seed_steps = np.full((SIZE, SIZE), -1, np.int16)
        seed_travel = np.zeros((SIZE, SIZE), np.float32)
        for n, step in enumerate(letter['steps']):
            points = np.array([[p['x'], p['y']] for p in step['points']])
            lengths = np.array(step['lengths'])
            distances = np.arange(0, step['length'], 1.0) if step['length'] else np.array([0.])
            distances = np.append(distances, step['length'])
            samples = np.stack([np.interp(distances, lengths, points[:, i]) for i in (0, 1)], axis=1)
            votes = {}
            for (x, y), travel in zip(np.rint(samples * SCALE).astype(int), distances):
                # Revisited loop crossings belong to the first pass. Slight differences
                # between two sampled visits must not produce alternating unfilled strips.
                radius = 4 * SCALE
                y0, y1, x0, x1 = max(0, y-radius), min(SIZE, y+radius+1), max(0, x-radius), min(SIZE, x+radius+1)
                gy, gx = np.ogrid[y0:y1, x0:x1]
                revisited = np.any((seed_steps[y0:y1, x0:x1] == n)
                    & (seed_travel[y0:y1, x0:x1] < travel - 24)
                    & ((gx-x)**2 + (gy-y)**2 <= radius**2))
                if seed_steps[y, x] < 0 and not revisited:
                    seeds[y, x] = 0
                    seed_steps[y, x], seed_travel[y, x] = n, travel
                region = int(regions[y, x])
                if region == 0:
                    # A source dash/arrow can cover the centerline. Look just beyond that ink.
                    candidates = regions[max(0, y-8):y+9, max(0, x-8):x+9]
                    ids, counts = np.unique(candidates, return_counts=True)
                    valid = [(int(c), int(r)) for r, c in zip(ids, counts) if r not in (0, exterior)]
                    region = max(valid)[1] if valid else 0
                if region not in (0, exterior):
                    votes[region] = votes.get(region, 0) + 1
            chosen = [r for r, v in votes.items() if stats[r, cv2.CC_STAT_AREA] >= 25 and (v >= 3 or step['kind'] == 'dot')]
            if not chosen:
                raise RuntimeError(f'No enclosed ink area for {letter["id"]} step {n}: {votes}')
            selected.update(chosen)
            votes_report.append({str(r): {'votes': votes[r], 'area': int(stats[r, cv2.CC_STAT_AREA])} for r in chosen})
        interiors = np.isin(regions, list(selected))
        # Include the actual outline and interior guide marks, without widening the artwork.
        _, ink_regions = cv2.connectedComponents(boundary, connectivity=8)
        adjacent = cv2.dilate(interiors.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
        selected_ink = np.unique(ink_regions[adjacent & (boundary > 0)])
        silhouette = interiors | (np.isin(ink_regions, selected_ink) & (boundary > 0))
        silhouettes[letter['id']] = path_for(silhouette)
        # Assign each filled pixel to its nearest writing position. This prevents a wide
        # brush from coloring neighboring teeth, loops, later marks or dots prematurely.
        _, nearest = cv2.distanceTransformWithLabels(seeds, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
        ys, xs = np.where(seeds == 0)
        lookup_step = np.zeros(len(ys) + 1, np.int16)
        lookup_travel = np.zeros(len(ys) + 1, np.float32)
        lookup_step[nearest[ys, xs]] = seed_steps[ys, xs]
        lookup_travel[nearest[ys, xs]] = seed_travel[ys, xs]
        owner = lookup_step[nearest]
        travel_map = lookup_travel[nearest]
        fills = []
        for n, step in enumerate(letter['steps']):
            mask = silhouette & (owner == n)
            full = path_for(mask)
            if not full:
                raise RuntimeError(f'Empty fill for {letter["id"]} step {n}')
            buckets = max(1, int(np.ceil(step['length'] / BUCKET_SIZE)))
            indices = np.minimum(buckets - 1, (travel_map / max(step['length'], 1) * buckets).astype(int))
            slices = [path_for(mask & (indices == b)) for b in range(buckets)] if step['kind'] == 'stroke' else []
            fills.append({'path': full, 'slices': slices, 'pixels': int(mask.sum())})
        output[letter['id']] = fills
        reports.append({'letter': letter['id'], 'selectedRegions': votes_report, 'fillPixels': int(silhouette.sum())})
        filled = np.full((SIZE, SIZE, 3), 255, np.uint8)
        filled[silhouette] = [139, 103, 190]
        # The original artwork is shown beside the completed silhouette for review.
        original = Image.new('RGBA', (SIZE, SIZE), 'white')
        original.alpha_composite(Image.fromarray(rgba))
        tile = Image.new('RGB', (640, 354), 'white')
        tile.paste(original.convert('RGB').resize((320, 320)), (0, 0))
        tile.paste(Image.fromarray(filled).resize((320, 320)), (320, 0))
        ImageDraw.Draw(tile).text((12, 329), f'{letter["name"]} — source / full fill', fill='#503964')
        tile.save(review / f'fill-{letter["id"]}.png')
        tiles.append(tile)
    (ROOT / 'data/tracing-fills.json').write_text(json.dumps(output, separators=(',', ':')), encoding='utf-8')
    (ROOT / 'data/tracing-silhouettes.json').write_text(json.dumps(silhouettes, separators=(',', ':')), encoding='utf-8')
    (review / 'fill-geometry-report.json').write_text(json.dumps(reports, indent=2), encoding='utf-8')
    for page in range(4):
        sheet = Image.new('RGB', (1280, 1416), 'white')
        for i, tile in enumerate(tiles[page*8:(page+1)*8]):
            sheet.paste(tile, ((i % 2) * 640, (i // 2) * 354))
        sheet.save(review / f'fills-{page+1}.png')
    print(f'Built exact fill silhouettes and ordered reveal slices for {len(output)} letters.')


if __name__ == '__main__':
    main()
