"""In-memory species lookup backed by the GBIF names and photos file."""

import json
from functools import lru_cache
from pathlib import Path

import boto3

from config import get_settings
from schemas.species import Species, SpeciesImage, SpeciesName

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
IMAGES_PREFIX = "data/processed/species_images"


@lru_cache
def get_s3_client():
    """Return a shared S3 client for reading species thumbnails."""
    return boto3.client("s3", region_name=get_settings().aws_region)


def _build_image(key: str, image: dict | None) -> SpeciesImage | None:
    if image is None:
        return None
    return SpeciesImage(
        url=f"/species/images/{key}.webp",
        license=image["license"],
        rights_holder=image["rightsHolder"],
        source=image["source"],
    )


def load_species(lookup_path: Path) -> dict[str, Species]:
    """Read the lookup file."""
    if not lookup_path.is_file():
        raise RuntimeError(f"Species lookup file not found at {lookup_path}")

    entries = json.loads(lookup_path.read_text(encoding="utf-8"))
    return {
        key: Species(
            name=SpeciesName(en=entry["en"], fr=entry["fr"]),
            gbif_key=entry["gbifKey"],
            image=_build_image(key, entry["image"]),
        )
        for key, entry in entries.items()
    }


def select_species(index: dict[str, Species], keys: list[str]) -> dict[str, Species]:
    """Return the known species among ``keys``."""
    return {key: index[key] for key in keys if key in index}


SPECIES: dict[str, Species] = load_species(DATA_DIR / "gbif_species.json")
