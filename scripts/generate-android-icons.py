"""Gera os ícones do APK a partir da arte do PWA.

Uso: python scripts/generate-android-icons.py
"""

from pathlib import Path
import math

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
ICONS = ROOT / "public" / "icons"
RES = ROOT / "android" / "app" / "src" / "main" / "res"

SQUARE = Image.open(ICONS / "icon-512.png").convert("RGBA")
FULL = Image.open(ICONS / "icon-maskable-512.png").convert("RGBA")


def resize(image, size):
    return image.resize((size, size), Image.LANCZOS)


def round_icon(image, size):
    big = size * 4
    icon = resize(image, big)
    mask = Image.new("L", (big, big), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, big - 1, big - 1), fill=255)
    output = Image.new("RGBA", (big, big), (0, 0, 0, 0))
    output.paste(icon, (0, 0), mask)
    return output.resize((size, size), Image.LANCZOS)


def monochrome(size):
    """Estrela sorridente em branco; o Android aplica a cor do tema."""
    big = size * 4
    mask = Image.new("L", (big, big), 0)
    draw = ImageDraw.Draw(mask)
    center = big / 2
    outer = big * 0.38
    inner = big * 0.16
    points = []
    for index in range(10):
        angle = -math.pi / 2 + index * math.pi / 5
        radius = outer if index % 2 == 0 else inner
        points.append((center + radius * math.cos(angle), center + radius * math.sin(angle)))
    draw.polygon(points, fill=255)

    eye = big * 0.022
    for x in (center - big * 0.075, center + big * 0.075):
        draw.ellipse(
            (x - eye, center - big * 0.015 - eye, x + eye, center - big * 0.015 + eye),
            fill=0,
        )
    draw.arc(
        (center - big * 0.125, center + big * 0.01, center + big * 0.125, center + big * 0.13),
        start=20,
        end=160,
        fill=0,
        width=max(1, round(big * 0.018)),
    )

    alpha = mask.resize((size, size), Image.LANCZOS)
    output = Image.new("RGBA", (size, size), (255, 255, 255, 0))
    output.putalpha(alpha)
    return output


def main():
    densities = {
        "mdpi": 1.0,
        "hdpi": 1.5,
        "xhdpi": 2.0,
        "xxhdpi": 3.0,
        "xxxhdpi": 4.0,
    }
    for density, scale in densities.items():
        folder = RES / f"mipmap-{density}"
        folder.mkdir(parents=True, exist_ok=True)
        legacy_size = round(48 * scale)
        resize(SQUARE, legacy_size).save(folder / "ic_launcher.png")
        round_icon(SQUARE, legacy_size).save(folder / "ic_launcher_round.png")
        foreground_size = round(108 * scale)
        resize(FULL, foreground_size).save(folder / "ic_launcher_foreground.png")
        monochrome(foreground_size).save(folder / "ic_launcher_monochrome.png")

    print("Ícones gerados em", RES)


if __name__ == "__main__":
    main()
