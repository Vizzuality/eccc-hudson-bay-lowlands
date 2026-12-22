"""WebP thumbnails of the GBIF species photos."""

import logging
from pathlib import Path

from PIL import Image, ImageOps

LOGGER = logging.getLogger(__name__)

SCALE_16_TO_8_BITS = 1 / 257


def _to_rgb(photo: Image.Image) -> Image.Image:
    if photo.mode.startswith("I"):
        photo = photo.convert("I").point(lambda value: value * SCALE_16_TO_8_BITS)
    if photo.has_transparency_data:
        photo = photo.convert("RGBA")
        background = Image.new("RGBA", photo.size, "white")
        photo = Image.alpha_composite(background, photo)
    return photo.convert("RGB")


def make_thumbnails(
    images_dir: Path, output_dir: Path, filenames: list[str], size: int = 144
) -> list[str]:
    """Replace the thumbnails in output_dir and return the filenames that could not be converted."""
    output_dir.mkdir(parents=True, exist_ok=True)
    for old_thumbnail in output_dir.glob("*.webp"):
        old_thumbnail.unlink()

    failed = []
    for filename in filenames:
        try:
            with Image.open(images_dir / filename) as original:
                photo = _to_rgb(ImageOps.exif_transpose(original))
            scale = min(1, size / min(photo.size))
            width, height = (round(side * scale) for side in photo.size)
            thumbnail = photo.resize((width, height), Image.Resampling.LANCZOS)
            thumbnail.save(output_dir / f"{Path(filename).stem}.webp", quality=80)
        except (OSError, SyntaxError, ValueError, Image.DecompressionBombError) as exc:
            LOGGER.warning("Failed to convert %s: %s", filename, exc)
            failed.append(filename)

    return failed
