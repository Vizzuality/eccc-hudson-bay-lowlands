"""Tests for the species lookup endpoints."""

import json

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from routers import species as species_router
from services import species as species_service
from services.species import load_species

IMAGE = {"filename": "A.jpg", "source": "https://example.org/a.jpg", "license": None, "rightsHolder": "Ada"}


def write_lookup(tmp_path, entries):
    path = tmp_path / "lookup.json"
    path.write_text(json.dumps(entries), encoding="utf-8")
    return path


@pytest.fixture
def proxied_client(tmp_path, monkeypatch):
    (tmp_path / "A.webp").write_bytes(b"webp-bytes")
    lookup = write_lookup(tmp_path, {"A": {"en": "Wolf", "fr": "Loup", "gbifKey": 1, "image": IMAGE}})
    monkeypatch.setattr(species_service, "IMAGES_DIR", tmp_path)
    monkeypatch.setattr(species_service, "SPECIES", load_species(lookup, tmp_path))
    app = FastAPI(root_path="/api")
    app.include_router(species_router.router, prefix="/species")
    return TestClient(app)


def test_returns_only_known_species(client):
    response = client.get("/species", params={"keys": "33TCJ,unknown"})
    assert response.status_code == 200
    assert list(response.json()) == ["33TCJ"]


def test_rejects_more_than_500_keys(client):
    keys = ",".join(f"K{i}" for i in range(501))
    assert client.get("/species", params={"keys": keys}).status_code == 422


def test_blank_and_repeated_keys_do_not_count_towards_the_limit(client):
    keys = ",".join([" 33TCJ ", ""] * 300)
    response = client.get("/species", params={"keys": keys})
    assert response.status_code == 200
    assert list(response.json()) == ["33TCJ"]


def test_load_species_maps_nullable_fields(tmp_path):
    lookup = write_lookup(tmp_path, {"A": {"en": None, "fr": "Loup", "gbifKey": None, "image": None}})
    assert load_species(lookup, tmp_path)["A"].model_dump() == {
        "name": {"en": None, "fr": "Loup"},
        "gbif_key": None,
        "image": None,
    }


def test_load_species_drops_image_without_thumbnail(tmp_path):
    (tmp_path / "A.webp").write_bytes(b"webp-bytes")
    entry = {"en": None, "fr": None, "gbifKey": 1, "image": IMAGE}
    index = load_species(write_lookup(tmp_path, {"A": entry, "B": entry}), tmp_path)
    assert index["A"].image.model_dump() == {
        "url": "/species/images/A.webp",
        "license": None,
        "rights_holder": "Ada",
        "source": "https://example.org/a.jpg",
    }
    assert index["B"].image is None


def test_load_species_fails_when_lookup_is_missing(tmp_path):
    with pytest.raises(RuntimeError, match="not found"):
        load_species(tmp_path / "missing.json", tmp_path)


def test_image_loads_behind_proxy_root_path(proxied_client):
    response = proxied_client.get("/species/images/A.webp")
    assert response.status_code == 200
    assert response.headers["content-type"] == "image/webp"
    assert response.headers["cache-control"] == "public, max-age=604800"


def test_unknown_image_returns_404(client):
    assert client.get("/species/images/unknown.webp").status_code == 404
