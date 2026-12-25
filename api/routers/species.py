"""Species lookup endpoints: names, GBIF keys and photo thumbnails."""

from typing import Annotated

from botocore.exceptions import ClientError
from fastapi import APIRouter, HTTPException, Query, Response

from config import get_settings
from schemas.species import Species
from services import species as species_service

router = APIRouter()

MAX_KEYS = 500


@router.get(
    "",
    summary="Look up species by key",
    description=(
        "Returns the common names, GBIF backbone key and photo of each requested species, "
        f"indexed by species key. Unknown keys are left out. Accepts up to {MAX_KEYS} different keys."
    ),
    response_model=dict[str, Species],
    responses={422: {"description": f"`keys` is missing or holds more than {MAX_KEYS} different keys"}},
)
def get_species(
    response: Response,
    keys: Annotated[str, Query(description="Comma-separated species keys", examples=["33TCJ,34HXS"])],
) -> dict[str, Species]:
    """Return the known species among the requested keys."""
    unique_keys = list(dict.fromkeys(key.strip() for key in keys.split(",") if key.strip()))
    if len(unique_keys) > MAX_KEYS:
        raise HTTPException(status_code=422, detail=f"At most {MAX_KEYS} species keys are allowed")

    response.headers["Cache-Control"] = "public, max-age=3600"
    return species_service.select_species(species_service.SPECIES, unique_keys)


@router.get(
    "/images/{key}.webp",
    summary="Species photo thumbnail",
    response_class=Response,
    responses={
        200: {"content": {"image/webp": {}}, "description": "WebP thumbnail"},
        404: {"description": "The species is unknown or has no photo"},
        503: {"description": "S3 bucket not configured"},
    },
)
def get_species_image(key: str) -> Response:
    """Return the thumbnail of a species that has one, read from S3."""
    species = species_service.SPECIES.get(key)
    if species is None or species.image is None:
        raise HTTPException(status_code=404, detail="Species image not found")

    bucket = get_settings().s3_bucket_name
    if not bucket:
        raise HTTPException(status_code=503, detail="S3 bucket not configured")

    try:
        obj = species_service.get_s3_client().get_object(Bucket=bucket, Key=f"{species_service.IMAGES_PREFIX}/{key}.webp")
    except ClientError as error:
        if error.response["Error"]["Code"] == "NoSuchKey":
            raise HTTPException(status_code=404, detail="Species image not found") from error
        raise

    return Response(
        content=obj["Body"].read(),
        media_type="image/webp",
        headers={"Cache-Control": "public, max-age=604800"},
    )
