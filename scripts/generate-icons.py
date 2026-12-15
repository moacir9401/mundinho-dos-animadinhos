"""Gera os ícones PNG do PWA do Mundinho dos Animadinhos.

Uso: python scripts/generate-icons.py
Requer Pillow (já usado no ambiente de desenvolvimento). Os PNGs gerados ficam
em public/icons e são versionados junto com o app.
"""
from PIL import Image, ImageDraw, ImageFilter
import math
import os

OUT = os.path.join(os.path.dirname(__file__), "..", "public", "icons")
os.makedirs(OUT, exist_ok=True)

SUPERSAMPLE = 4


def star_points(cx, cy, outer, inner, points=5, rotation=-math.pi / 2):
    result = []
    for index in range(points * 2):
        radius = outer if index % 2 == 0 else inner
        angle = rotation + index * math.pi / points
        result.append((cx + math.cos(angle) * radius, cy + math.sin(angle) * radius))
    return result


def rounded_mask(size, radius):
    mask = Image.new("L", (size, size), 0)
    draw = ImageDraw.Draw(mask)
    draw.rounded_rectangle((0, 0, size - 1, size - 1), radius=radius, fill=255)
    return mask


def make_icon(size, maskable=False):
    scale = size * SUPERSAMPLE
    image = Image.new("RGBA", (scale, scale), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)

    # Fundo em degradê quente.
    top = (255, 226, 105)
    bottom = (255, 183, 3)
    for y in range(scale):
        t = y / max(1, scale - 1)
        color = tuple(int(top[i] + (bottom[i] - top[i]) * t) for i in range(3))
        draw.line([(0, y), (scale, y)], fill=color + (255,))

    # Bolinhas e estrelinhas de fundo.
    sparkle = (255, 255, 255, 160)
    for x, y, r in ((0.16, 0.19, 0.038), (0.82, 0.24, 0.024), (0.74, 0.78, 0.03)):
        draw.ellipse(
            (
                (x - r) * scale,
                (y - r) * scale,
                (x + r) * scale,
                (y + r) * scale,
            ),
            fill=sparkle,
        )

    # A estrelinha-personagem. No maskable ela fica menor, na zona segura.
    star_scale = 0.62 if maskable else 0.7
    outer = scale * star_scale * 0.5
    inner = outer * 0.46
    cx = cy = scale * 0.5
    margin = 3 * SUPERSAMPLE
    outline = max(3, int(size * 0.018)) * SUPERSAMPLE
    draw.polygon(
        star_points(cx, cy, outer + outline, inner + outline, rotation=-math.pi / 2),
        fill=(154, 97, 0, 255),
    )
    draw.polygon(
        star_points(cx, cy, outer, inner, rotation=-math.pi / 2),
        fill=(255, 236, 120, 255),
    )

    # Rosto fofo.
    eye_r = scale * 0.016
    eye_y = cy + scale * 0.012
    eye_dx = scale * 0.062
    for dx in (-eye_dx, eye_dx):
        draw.ellipse(
            (cx + dx - eye_r, eye_y - eye_r, cx + dx + eye_r, eye_y + eye_r),
            fill=(64, 50, 92, 255),
        )
        glint = eye_r * 0.38
        draw.ellipse(
            (
                cx + dx - eye_r * 0.35 - glint,
                eye_y - eye_r * 0.35 - glint,
                cx + dx - eye_r * 0.35 + glint,
                eye_y - eye_r * 0.35 + glint,
            ),
            fill=(255, 255, 255, 235),
        )

    cheek_r = scale * 0.02
    for dx in (-scale * 0.11, scale * 0.11):
        draw.ellipse(
            (
                cx + dx - cheek_r,
                eye_y + scale * 0.038 - cheek_r,
                cx + dx + cheek_r,
                eye_y + scale * 0.038 + cheek_r,
            ),
            fill=(255, 137, 165, 170),
        )

    smile_box = (
        cx - scale * 0.045,
        eye_y + scale * 0.028,
        cx + scale * 0.045,
        eye_y + scale * 0.085,
    )
    draw.arc(smile_box, start=15, end=165, fill=(64, 50, 92, 255), width=max(2, int(size * 0.011)) * SUPERSAMPLE)

    # Respiro de luz.
    gloss = Image.new("RGBA", (scale, scale), (0, 0, 0, 0))
    gdraw = ImageDraw.Draw(gloss)
    gdraw.ellipse(
        (-scale * 0.25, -scale * 0.5, scale * 0.75, scale * 0.25),
        fill=(255, 255, 255, 34),
    )
    gloss = gloss.filter(ImageFilter.GaussianBlur(scale * 0.04))
    image = Image.alpha_composite(image, gloss)

    if not maskable:
        image.putalpha(rounded_mask(scale, int(scale * 0.23)))

    return image.resize((size, size), Image.LANCZOS)


for dimension in (192, 512, 180, 32):
    icon = make_icon(dimension)
    icon.save(os.path.join(OUT, f"icon-{dimension}.png"), "PNG", optimize=True)

make_icon(512, maskable=True).save(
    os.path.join(OUT, "icon-maskable-512.png"), "PNG", optimize=True
)

print("Ícones gerados em public/icons")
