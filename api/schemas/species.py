"""Pydantic schemas for the species lookup."""

from pydantic import BaseModel


class SpeciesName(BaseModel):
    """Common names; null when the species has none in that language."""

    en: str | None
    fr: str | None


class SpeciesImage(BaseModel):
    """Thumbnail location and the credit of the original photo."""

    url: str
    license: str | None
    rights_holder: str | None
    source: str


class Species(BaseModel):
    """Names, GBIF backbone key and photo of one species."""

    name: SpeciesName
    gbif_key: int | None
    image: SpeciesImage | None
