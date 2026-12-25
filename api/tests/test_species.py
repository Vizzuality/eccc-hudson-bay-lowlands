"""Tests for the species lookup endpoints."""

import io
import json
from types import SimpleNamespace

import boto3
import pytest
from botocore.response import StreamingBody
from botocore.stub import Stubber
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


IMAGE_REQUEST = {"Bucket": "test-bucket", "Key": "data/processed/species_images/A.webp"}


@pytest.fixture
def s3_stub(monkeypatch):
    s3 = boto3.client("s3", region_name="ca-central-1", aws_access_key_id="x", aws_secret_access_key="x")
    monkeypatch.setattr(species_service, "get_s3_client", lambda: s3)
    with Stubber(s3) as stubber:
        yield stubber
        stubber.assert_no_pending_responses()


@pytest.fixture
def proxied_client(tmp_path, monkeypatch):
    lookup = write_lookup(tmp_path, {"A": {"en": "Wolf", "fr": "Loup", "gbifKey": 1, "image": IMAGE}})
    monkeypatch.setattr(species_service, "SPECIES", load_species(lookup))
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
    assert load_species(lookup)["A"].model_dump() == {
        "name": {"en": None, "fr": "Loup"},
        "gbif_key": None,
        "image": None,
    }


def test_load_species_builds_image_url_from_key(tmp_path):
    entry = {"en": None, "fr": None, "gbifKey": 1, "image": IMAGE}
    assert load_species(write_lookup(tmp_path, {"A": entry}))["A"].image.model_dump() == {
        "url": "/species/images/A.webp",
        "license": None,
        "rights_holder": "Ada",
        "source": "https://example.org/a.jpg",
    }


def test_load_species_fails_when_lookup_is_missing(tmp_path):
    with pytest.raises(RuntimeError, match="not found"):
        load_species(tmp_path / "missing.json")


def test_image_is_read_from_s3_behind_proxy_root_path(proxied_client, s3_stub):
    body = StreamingBody(io.BytesIO(b"webp-bytes"), len(b"webp-bytes"))
    s3_stub.add_response("get_object", {"Body": body}, IMAGE_REQUEST)
    response = proxied_client.get("/species/images/A.webp")
    assert response.status_code == 200
    assert response.content == b"webp-bytes"
    assert response.headers["content-type"] == "image/webp"
    assert response.headers["cache-control"] == "public, max-age=604800"


def test_image_missing_from_s3_returns_404(proxied_client, s3_stub):
    s3_stub.add_client_error("get_object", "NoSuchKey", http_status_code=404, expected_params=IMAGE_REQUEST)
    assert proxied_client.get("/species/images/A.webp").status_code == 404


def test_image_returns_503_without_bucket(proxied_client, monkeypatch):
    monkeypatch.setattr(species_router, "get_settings", lambda: SimpleNamespace(s3_bucket_name=""))
    assert proxied_client.get("/species/images/A.webp").status_code == 503


def test_unknown_image_returns_404(client):
    assert client.get("/species/images/unknown.webp").status_code == 404
