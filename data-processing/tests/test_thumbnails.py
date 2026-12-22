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


def test_shorter_side_is_144_and_ratio_is_kept(tmp_path):
    save_photo(tmp_path / "in" / "A.jpg")
    assert make_thumbnails(tmp_path / "in", tmp_path / "out") == []
    assert thumbnail_size(tmp_path / "out" / "A.webp") == (288, 144)


def test_applies_exif_rotation(tmp_path):
    save_photo(tmp_path / "in" / "A.jpg", orientation=6)
    make_thumbnails(tmp_path / "in", tmp_path / "out")
    assert thumbnail_size(tmp_path / "out" / "A.webp") == (144, 288)


def test_reports_unreadable_file_and_continues(tmp_path):
    save_photo(tmp_path / "in" / "good.jpg")
    (tmp_path / "in" / "bad.jpg").write_text("not an image")
    assert make_thumbnails(tmp_path / "in", tmp_path / "out") == ["bad.jpg"]
    assert (tmp_path / "out" / "good.webp").is_file()
