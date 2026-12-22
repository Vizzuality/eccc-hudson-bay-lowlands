"""WebP thumbnails of the GBIF species photos."""

import logging
from pathlib import Path

from PIL import Image, ImageOps

LOGGER = logging.getLogger(__name__)


def make_thumbnails(images_dir: Path, output_dir: Path, size: int = 144) -> list[str]:
    """Write a WebP thumbnail per photo and return the filenames that could not be converted."""
    output_dir.mkdir(parents=True, exist_ok=True)
    failed = []

    for path in sorted(p for p in images_dir.iterdir() if p.is_file()):
        try:
            with Image.open(path) as original:
                photo = ImageOps.exif_transpose(original).convert("RGB")
            scale = min(1, size / min(photo.size))
            width, height = (round(side * scale) for side in photo.size)
            thumbnail = photo.resize((width, height), Image.Resampling.LANCZOS)
            thumbnail.save(output_dir / f"{path.stem}.webp", quality=80)
        except (OSError, SyntaxError, ValueError, Image.DecompressionBombError) as exc:
            LOGGER.warning("Failed to convert %s: %s", path.name, exc)
            failed.append(path.name)

    return failed
