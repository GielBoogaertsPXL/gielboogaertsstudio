
import csv
import json
import math
import re
import shutil
import subprocess

from pathlib import Path
from collections import Counter

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
OUTPUT = ROOT / "reports" / "media-audit"

IMAGE_EXTENSIONS = {
    ".webp", ".jpg", ".jpeg", ".png",
    ".avif", ".gif", ".tif", ".tiff",
    ".svg", ".heic"
}

VIDEO_EXTENSIONS = {
    ".mp4", ".webm", ".mov", ".m4v",
    ".avi", ".mkv"
}

OUTPUT.mkdir(parents=True, exist_ok=True)

HAS_FFPROBE = shutil.which("ffprobe") is not None


def image_info(path):
    result = subprocess.run(
        [
            "sips",
            "-g", "pixelWidth",
            "-g", "pixelHeight",
            str(path)
        ],
        capture_output=True,
        text=True
    )

    width = re.search(
        r"pixelWidth:\s*(\d+)", result.stdout
    )

    height = re.search(
        r"pixelHeight:\s*(\d+)", result.stdout
    )

    return {
        "width": int(width.group(1)) if width else None,
        "height": int(height.group(1)) if height else None
    }


def video_info(path):
    if not HAS_FFPROBE:
        return {}

    result = subprocess.run(
        [
            "ffprobe",
            "-v", "error",
            "-show_streams",
            "-show_format",
            "-of", "json",
            str(path)
        ],
        capture_output=True,
        text=True
    )

    try:
        data = json.loads(result.stdout)
    except json.JSONDecodeError:
        return {}

    stream = next(
        (
            s for s in data.get("streams", [])
            if s.get("codec_type") == "video"
        ),
        {}
    )

    format_info = data.get("format", {})

    return {
        "width": stream.get("width"),
        "height": stream.get("height"),
        "codec": stream.get("codec_name"),
        "fps": stream.get("avg_frame_rate"),
        "duration": format_info.get("duration"),
        "bitrate": format_info.get("bit_rate"),
        "has_audio": any(
            s.get("codec_type") == "audio"
            for s in data.get("streams", [])
        )
    }


def aspect_ratio(width, height):
    if not width or not height:
        return None

    divisor = math.gcd(width, height)

    return f"{width // divisor}:{height // divisor}"


if not PUBLIC.is_dir():
    raise SystemExit("Public directory not found.")


media = []

for path in sorted(PUBLIC.rglob("*")):
    if not path.is_file():
        continue

    extension = path.suffix.lower()

    if extension in IMAGE_EXTENSIONS:
        media_type = "image"
        info = image_info(path)

    elif extension in VIDEO_EXTENSIONS:
        media_type = "video"
        info = video_info(path)

    else:
        continue

    width = info.get("width")
    height = info.get("height")
    size = path.stat().st_size

    flags = []

    if media_type == "image":
        if size > 1024 * 1024:
            flags.append("IMAGE_OVER_1_MIB")

        if width and width > 3000:
            flags.append("WIDTH_OVER_3000")

        if height and height > 3000:
            flags.append("HEIGHT_OVER_3000")

    if media_type == "video":
        if size > 10 * 1024 * 1024:
            flags.append("VIDEO_OVER_10_MIB")

    if not width or not height:
        flags.append("DIMENSIONS_UNKNOWN")

    item = {
        "path": str(path.relative_to(PUBLIC)),
        "url": "/" + path.relative_to(PUBLIC).as_posix(),
        "type": media_type,
        "extension": extension,
        "bytes": size,
        "size_kib": round(size / 1024, 2),
        "size_mib": round(size / 1024**2, 3),
        "width": width,
        "height": height,
        "aspect_ratio": aspect_ratio(width, height),
        "megapixels": (
            round(width * height / 1_000_000, 2)
            if width and height else None
        ),
        "codec": info.get("codec"),
        "fps": info.get("fps"),
        "duration": info.get("duration"),
        "bitrate": info.get("bitrate"),
        "has_audio": info.get("has_audio"),
        "flags": ", ".join(flags)
    }

    media.append(item)

    print(
        f"{media_type.upper():5} | "
        f"{item['size_mib']:8.3f} MiB | "
        f"{str(width):>5} x {str(height):<5} | "
        f"{item['path']}"
    )


if not media:
    raise SystemExit("No media files found.")


media.sort(
    key=lambda item: item["bytes"],
    reverse=True
)

images = [
    item for item in media
    if item["type"] == "image"
]

videos = [
    item for item in media
    if item["type"] == "video"
]

flagged = [
    item for item in media
    if item["flags"]
]


def write_csv(filename, items):
    with open(
        OUTPUT / filename,
        "w",
        newline="",
        encoding="utf-8"
    ) as file:
        writer = csv.DictWriter(
            file,
            fieldnames=list(media[0].keys())
        )

        writer.writeheader()
        writer.writerows(items)


write_csv("all-media.csv", media)
write_csv("images.csv", images)
write_csv("videos.csv", videos)
write_csv("flagged-media.csv", flagged)


with open(
    OUTPUT / "all-media.json",
    "w",
    encoding="utf-8"
) as file:
    json.dump(
        media,
        file,
        indent=2,
        ensure_ascii=False
    )


def total_mib(items):
    return sum(
        item["bytes"] for item in items
    ) / 1024**2


summary = [
    "MEDIA AUDIT",
    "=" * 60,
    "",
    f"Total media files: {len(media)}",
    f"Total images: {len(images)}",
    f"Total videos: {len(videos)}",
    f"Total size: {total_mib(media):.2f} MiB",
    f"Image size: {total_mib(images):.2f} MiB",
    f"Video size: {total_mib(videos):.2f} MiB",
    f"Flagged files: {len(flagged)}",
    f"FFprobe available: {HAS_FFPROBE}",
    "",
    "FILE FORMATS",
    "-" * 60
]

for extension, count in Counter(
    item["extension"] for item in media
).most_common():
    summary.append(f"{extension}: {count}")


summary.extend([
    "",
    "TOP 20 LARGEST FILES",
    "-" * 60
])

for item in media[:20]:
    summary.append(
        f"{item['size_mib']:8.3f} MiB | "
        f"{item['width']} x {item['height']} | "
        f"{item['path']}"
    )


summary.extend([
    "",
    "FLAGGED FILES",
    "-" * 60
])

for item in flagged:
    summary.append(
        f"{item['path']} | {item['flags']}"
    )


summary_text = "\n".join(summary)

(OUTPUT / "summary.txt").write_text(
    summary_text,
    encoding="utf-8"
)

print("\n" + summary_text)
print(f"\nReports saved to: {OUTPUT}")
