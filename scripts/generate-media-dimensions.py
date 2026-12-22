
import json
import re
import shutil
import subprocess

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
OUTPUT = ROOT / "src" / "data" / "media-dimensions.json"

IMAGE_EXTENSIONS = {
    ".webp", ".jpg", ".jpeg", ".png",
    ".avif", ".gif", ".tif", ".tiff", ".heic"
}

VIDEO_EXTENSIONS = {
    ".mp4", ".webm", ".mov", ".m4v",
    ".avi", ".mkv"
}


def image_dimensions(path):
    result = subprocess.run(
        [
            "sips",
            "-g", "pixelWidth",
            "-g", "pixelHeight",
            str(path)
        ],
        capture_output=True,
        text=True,
        check=True
    )

    width = re.search(
        r"pixelWidth:\s*(\d+)", result.stdout
    )

    height = re.search(
        r"pixelHeight:\s*(\d+)", result.stdout
    )

    if not width or not height:
        raise ValueError("Could not read image dimensions")

    return {
        "width": int(width.group(1)),
        "height": int(height.group(1))
    }


def video_dimensions(path):
    result = subprocess.run(
        [
            "ffprobe",
            "-v", "error",
            "-select_streams", "v:0",
            "-show_entries", "stream=width,height",
            "-of", "json",
            str(path)
        ],
        capture_output=True,
        text=True,
        check=True
    )

    data = json.loads(result.stdout)
    stream = data["streams"][0]

    return {
        "width": stream["width"],
        "height": stream["height"]
    }


if not PUBLIC.is_dir():
    raise SystemExit("Public directory not found.")

if not shutil.which("sips"):
    raise SystemExit("sips is required.")

if not shutil.which("ffprobe"):
    raise SystemExit("ffprobe is required.")


dimensions = {}
errors = []

for path in sorted(PUBLIC.rglob("*")):
    if not path.is_file():
        continue

    extension = path.suffix.lower()

    try:
        if extension in IMAGE_EXTENSIONS:
            info = image_dimensions(path)

        elif extension in VIDEO_EXTENSIONS:
            info = video_dimensions(path)

        else:
            continue

        if info["width"] <= 0 or info["height"] <= 0:
            raise ValueError("Invalid dimensions")

        url = "/" + path.relative_to(PUBLIC).as_posix()

        dimensions[url] = info

        print(
            f"{info['width']:>5} x "
            f"{info['height']:<5} | {url}"
        )

    except Exception as error:
        errors.append(f"{path}: {error}")


if errors:
    print("\nERRORS:")

    for error in errors:
        print(error)

    raise SystemExit(
        "Generation failed. Existing JSON preserved."
    )


if not dimensions:
    raise SystemExit("No media found.")


OUTPUT.parent.mkdir(
    parents=True,
    exist_ok=True
)

OUTPUT.write_text(
    json.dumps(
        dimensions,
        indent=2,
        ensure_ascii=False,
        sort_keys=True
    ) + "\n",
    encoding="utf-8"
)

print(f"\nGenerated {len(dimensions)} media entries.")
print(f"Saved to: {OUTPUT}")
