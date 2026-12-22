import pytest
from PIL import Image

from data_processing.thumbnails import make_thumbnails

EXIF_ORIENTATION = 0x0112


def save_photo(path, orientation=None):
    exif = Image.Exif()
    if orientation:
        exif[EXIF_ORIENTATION] = orientation
    path.parent.mkdir(exist_ok=True)
    Image.new("RGB", (600, 300), "green").save(path, exif=exif)


def thumbnail_size(path):
    with Image.open(path) as image:
        assert image.format == "WEBP"
        return image.size


def centre_pixel(path):
    with Image.open(path) as image:
        return image.convert("RGB").getpixel((image.width // 2, image.height // 2))


def test_shorter_side_is_144_and_ratio_is_kept(tmp_path):
    save_photo(tmp_path / "in" / "A.jpg")
    assert make_thumbnails(tmp_path / "in", tmp_path / "out", ["A.jpg"]) == []
    assert thumbnail_size(tmp_path / "out" / "A.webp") == (288, 144)


def test_applies_exif_rotation(tmp_path):
    save_photo(tmp_path / "in" / "A.jpg", orientation=6)
    make_thumbnails(tmp_path / "in", tmp_path / "out", ["A.jpg"])
    assert thumbnail_size(tmp_path / "out" / "A.webp") == (144, 288)


def test_reports_unreadable_file_and_continues(tmp_path):
    save_photo(tmp_path / "in" / "good.jpg")
    (tmp_path / "in" / "bad.jpg").write_text("not an image")
    failed = make_thumbnails(tmp_path / "in", tmp_path / "out", ["bad.jpg", "good.jpg"])
    assert failed == ["bad.jpg"]
    assert (tmp_path / "out" / "good.webp").is_file()


def test_transparent_areas_become_white(tmp_path):
    Image.new("RGBA", (300, 300), (0, 0, 0, 0)).save(tmp_path / "A.png")
    make_thumbnails(tmp_path, tmp_path / "out", ["A.png"])
    assert centre_pixel(tmp_path / "out" / "A.webp") == pytest.approx((255, 255, 255), abs=5)


def test_16_bit_greyscale_keeps_its_brightness(tmp_path):
    Image.new("I;16", (300, 300), 30000).save(tmp_path / "A.png")
    make_thumbnails(tmp_path, tmp_path / "out", ["A.png"])
    assert centre_pixel(tmp_path / "out" / "A.webp") == pytest.approx((117, 117, 117), abs=5)


def test_photo_from_an_earlier_run_is_ignored(tmp_path):
    Image.new("RGB", (300, 300), "red").save(tmp_path / "A.jpg")
    Image.new("RGB", (300, 300), "blue").save(tmp_path / "A.png")
    make_thumbnails(tmp_path, tmp_path / "out", ["A.jpg"])
    assert centre_pixel(tmp_path / "out" / "A.webp") == pytest.approx((255, 0, 0), abs=10)


def test_old_thumbnail_is_deleted_when_the_new_photo_fails(tmp_path):
    save_photo(tmp_path / "in" / "A.jpg")
    make_thumbnails(tmp_path / "in", tmp_path / "out", ["A.jpg"])
    (tmp_path / "in" / "A.jpg").write_text("not an image")
    assert make_thumbnails(tmp_path / "in", tmp_path / "out", ["A.jpg"]) == ["A.jpg"]
    assert not (tmp_path / "out" / "A.webp").exists()
