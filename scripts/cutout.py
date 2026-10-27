#!/usr/bin/env python3
"""Cut the six T'RASA packshots out of their studio backgrounds.

The packshots are 3D renders of white/silver pouches on a warm-grey gradient, so
chroma or luminance keying cannot work. This uses rembg's segmentation models
instead, then hands RGBA PNGs to `scripts/cutout.mjs`, which trims them to the
pouch bounds, normalises every pack to one height, and exports web-ready WebP.

Install (outside the repo, so nothing pollutes the project):

    python3 -m venv /tmp/rembg-env
    /tmp/rembg-env/bin/pip install "rembg[cpu]"

Usage:

    /tmp/rembg-env/bin/python scripts/cutout.py
    /tmp/rembg-env/bin/python scripts/cutout.py --model u2net --only matcha --force
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

try:
    from rembg import new_session, remove
except ImportError:  # pragma: no cover - guidance beats a traceback
    sys.exit(
        "rembg is not installed for this interpreter.\n"
        "  python3 -m venv /tmp/rembg-env\n"
        '  /tmp/rembg-env/bin/pip install "rembg[cpu]"\n'
        "  /tmp/rembg-env/bin/python scripts/cutout.py"
    )

SOURCE_DIR = Path("src/media/products")
IMAGE_SUFFIXES = {".png", ".jpg", ".jpeg", ".webp", ".avif"}


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument(
        "--model",
        default="isnet-general-use",
        help="rembg model: isnet-general-use (default), u2net, u2netp, sam …",
    )
    parser.add_argument(
        "--out",
        default="/tmp/khan-cutouts",
        help="staging directory for the RGBA PNGs",
    )
    parser.add_argument(
        "--only",
        default=None,
        help="substring filter on the source filename, e.g. 'matcha'",
    )
    parser.add_argument(
        "--alpha-matting",
        action="store_true",
        help="refine edges with alpha matting (much slower, softer hair-like edges)",
    )
    parser.add_argument(
        "--mask-post-process",
        action="store_true",
        help="clean up the mask (small holes, stray blobs)",
    )
    parser.add_argument("--force", action="store_true", help="re-cut files that already exist")
    return parser


def main() -> int:
    args = build_parser().parse_args()

    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)

    sources = sorted(
        path
        for path in SOURCE_DIR.iterdir()
        if path.suffix.lower() in IMAGE_SUFFIXES and (args.only is None or args.only in path.stem)
    )

    if not sources:
        print(f"No packshots matched in {SOURCE_DIR} (filter: {args.only})")
        return 1

    print(f"model: {args.model}{' + alpha matting' if args.alpha_matting else ''}")
    session = new_session(args.model)

    for source in sources:
        target = out_dir / f"{source.stem}.png"

        if target.exists() and not args.force:
            print(f"skip   {target.name}")
            continue

        print(f"cutout {source.name} -> {target.name} ", end="", flush=True)
        result = remove(
            source.read_bytes(),
            session=session,
            alpha_matting=args.alpha_matting,
            alpha_matting_foreground_threshold=240,
            alpha_matting_background_threshold=10,
            alpha_matting_erode_size=8,
            post_process_mask=args.mask_post_process,
        )
        target.write_bytes(result)
        print(f"ok ({target.stat().st_size // 1024} KB)")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
