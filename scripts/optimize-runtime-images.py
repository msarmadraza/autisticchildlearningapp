"""Create compact WebP copies for PNGs referenced by the shipped app.

The original PNG files stay in the repository as editable source assets. Only
static require() calls in runtime TypeScript are switched to WebP when the
encoded file is at least 15% smaller.
"""

from __future__ import annotations

import argparse
import re
from pathlib import Path

from PIL import Image, ImageOps


ROOT = Path(__file__).resolve().parents[1]
SOURCE_DIRS = [ROOT / name for name in ("components", "context", "data", "screens", "theme")]
SOURCE_FILES = [ROOT / "App.tsx", ROOT / "index.ts"]
REQUIRE_PNG = re.compile(r'require\((?P<quote>["\'])(?P<path>[^"\']+\.png)(?P=quote)\)')


def sources() -> list[Path]:
    files = [path for path in SOURCE_FILES if path.exists()]
    for directory in SOURCE_DIRS:
        files.extend(directory.rglob("*.ts"))
        files.extend(directory.rglob("*.tsx"))
    return sorted(set(files))


def encode(source: Path, destination: Path) -> None:
    with Image.open(source) as opened:
        image = ImageOps.exif_transpose(opened)
        has_alpha = image.mode in {"RGBA", "LA"} or "transparency" in image.info
        if has_alpha:
            image = image.convert("RGBA")
        else:
            image = image.convert("RGB")
        destination.parent.mkdir(parents=True, exist_ok=True)
        image.save(
            destination,
            "WEBP",
            quality=86 if has_alpha else 82,
            alpha_quality=92,
            method=6,
            exact=has_alpha,
        )


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--apply", action="store_true", help="rewrite runtime require() calls")
    args = parser.parse_args()

    replacements: dict[Path, Path] = {}
    files = sources()
    for code_file in files:
        text = code_file.read_text(encoding="utf-8")
        for match in REQUIRE_PNG.finditer(text):
            png = (code_file.parent / match.group("path")).resolve()
            if not png.is_file() or ROOT not in png.parents:
                continue
            webp = png.with_suffix(".webp")
            encode(png, webp)
            if webp.stat().st_size <= png.stat().st_size * 0.85:
                replacements[png] = webp
            else:
                webp.unlink(missing_ok=True)

    if args.apply:
        for code_file in files:
            text = code_file.read_text(encoding="utf-8")

            def replace(match: re.Match[str]) -> str:
                png = (code_file.parent / match.group("path")).resolve()
                if png not in replacements:
                    return match.group(0)
                quote = match.group("quote")
                return f"require({quote}{match.group('path')[:-4]}.webp{quote})"

            updated = REQUIRE_PNG.sub(replace, text)
            if updated != text:
                code_file.write_text(updated, encoding="utf-8", newline="\n")

    original_bytes = sum(path.stat().st_size for path in replacements)
    webp_bytes = sum(path.stat().st_size for path in replacements.values())
    print(f"Optimized runtime images: {len(replacements)}")
    print(f"Referenced PNG bytes: {original_bytes}")
    print(f"WebP bytes: {webp_bytes}")
    print(f"Saved bytes in packaged assets: {original_bytes - webp_bytes}")
    if not args.apply:
        print("Dry run only; rerun with --apply to update runtime references.")


if __name__ == "__main__":
    main()
