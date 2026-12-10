#!/usr/bin/env python3
"""Generate clean 1200x630 Open Graph PNG cards for blog posts."""
import json
import os
import sys
import textwrap
from PIL import Image, ImageDraw, ImageFont

FONT_BOLD_CANDIDATES = [
    "/usr/share/fonts/liberation-sans-fonts/LiberationSans-Bold.ttf",
    "/usr/share/fonts/dejavu-sans-fonts/DejaVuSans-Bold.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
]
FONT_REG_CANDIDATES = [
    "/usr/share/fonts/liberation-sans-fonts/LiberationSans-Regular.ttf",
    "/usr/share/fonts/dejavu-sans-fonts/DejaVuSans.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
]


def load_font(candidates, size):
    for p in candidates:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def wrap_text(draw, text, font, max_width):
    words = text.split()
    lines = []
    cur = []
    for w in words:
        trial = " ".join(cur + [w])
        bbox = draw.textbbox((0, 0), trial, font=font)
        if bbox[2] - bbox[0] <= max_width or not cur:
            cur.append(w)
        else:
            lines.append(" ".join(cur))
            cur = [w]
    if cur:
        lines.append(" ".join(cur))
    return lines


def render_card(out_path, title, subtitle="", meta="", footer_url="sanskar10100.dev/blog"):
    W, H = 1200, 630
    bg = (17, 19, 23)
    card_border = (42, 47, 56)
    fg = (242, 244, 248)
    muted = (152, 162, 179)
    accent = (125, 166, 255)

    img = Image.new("RGB", (W, H), bg)
    draw = ImageDraw.Draw(img)

    # Subtle outer frame & top accent strip
    draw.rectangle([0, 0, W, 8], fill=accent)
    draw.rounded_rectangle([40, 44, W - 40, H - 44], radius=20, outline=card_border, width=2)

    pad_x = 96
    max_w = W - pad_x * 2

    # Site header
    font_brand = load_font(FONT_BOLD_CANDIDATES, 28)
    draw.text((pad_x, 92), "Sanskar Agrawal", fill=accent, font=font_brand)

    # Title (auto-scale slightly for long titles)
    title_size = 58 if len(title) <= 48 else 48 if len(title) <= 78 else 42
    font_title = load_font(FONT_BOLD_CANDIDATES, title_size)
    title_lines = wrap_text(draw, title, font_title, max_w)[:4]

    y = 164
    line_h = int(title_size * 1.24)
    for line in title_lines:
        draw.text((pad_x, y), line, fill=fg, font=font_title)
        y += line_h

    # Optional subtitle / description
    if subtitle:
        font_sub = load_font(FONT_REG_CANDIDATES, 26)
        sub_lines = wrap_text(draw, subtitle, font_sub, max_w)[:2]
        y += 18
        for line in sub_lines:
            draw.text((pad_x, y), line, fill=muted, font=font_sub)
            y += 36

    # Footer bar
    font_meta = load_font(FONT_REG_CANDIDATES, 24)
    draw.line([(pad_x, H - 122), (W - pad_x, H - 122)], fill=card_border, width=2)
    draw.text((pad_x, H - 98), footer_url, fill=muted, font=font_meta)

    if meta:
        bbox = draw.textbbox((0, 0), meta, font=font_meta)
        mw = bbox[2] - bbox[0]
        draw.text((W - pad_x - mw, H - 98), meta, fill=muted, font=font_meta)

    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    img.save(out_path, format="PNG", optimize=True)


def main():
    payload = json.loads(sys.stdin.read())
    for item in payload:
        render_card(
            item["outPath"],
            item["title"],
            item.get("subtitle", ""),
            item.get("meta", ""),
            item.get("footerUrl", "sanskar10100.dev/blog"),
        )


if __name__ == "__main__":
    main()
