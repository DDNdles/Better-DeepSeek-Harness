#!/usr/bin/env python3
"""
Reusable generator for DSH plugin editorial transit-map Hero SVGs (1040x340, zh/en x light/dark)
and 5-station section divider SVGs (route-01..05.svg, 960x60).

Converts all text to pure SVG <path> outlines via fontTools so GitHub renders CJK & Latin
identically across every OS without webfont fallback drift.

Usage:
  python generate_hero_routes.py --config hero-config.json --out .github/assets

Example hero-config.json:
{
  "title": "dsh-example",
  "kicker": "DEEPSEEK HARNESS · PLUGIN",
  "zh": {
    "sub1": "一句话核心价值说明",
    "sub2": "次级架构亮点与原生主题说明",
    "kpis": [["21", "指标一"], ["1 .tgz", "指标二"], ["0", "指标三"], ["5", "指标四"]],
    "rail_head": "ARCHITECTURE · 核心架构",
    "stops": [["01", "层级一", "Component A"], ["02", "层级二", "Component B"], ["03", "层级三", "Component C"]],
    "foot": "DSH 0.2.x · Native UI · Apache-2.0"
  },
  "en": {
    "sub1": "One-line core value proposition",
    "sub2": "Secondary architecture and native UI highlights",
    "kpis": [["21", "Metric 1"], ["1 .tgz", "Metric 2"], ["0", "Metric 3"], ["5", "Metric 4"]],
    "rail_head": "ARCHITECTURE · PIPELINE",
    "stops": [["01", "Layer 1", "Component A"], ["02", "Layer 2", "Component B"], ["03", "Layer 3", "Component C"]],
    "foot": "DSH 0.2.x · Native UI · Apache-2.0"
  },
  "routes": ["ARCHITECTURE", "INSTALLATION", "CAPABILITIES", "ISOLATION & CI", "REPOSITORY"]
}
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

DEFAULT_FONT_CANDIDATES = {
    "latin_reg": [r"C:\Windows\Fonts\segoeui.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"],
    "latin_bold": [r"C:\Windows\Fonts\segoeuib.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"],
    "cjk_reg": [r"C:\Windows\Fonts\msyh.ttc", "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc"],
    "cjk_bold": [r"C:\Windows\Fonts\msyhbd.ttc", "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc"],
}


def load_fonts() -> dict[str, TTFont]:
    loaded: dict[str, TTFont] = {}
    for key, paths in DEFAULT_FONT_CANDIDATES.items():
        for raw in paths:
            p = Path(raw)
            if p.exists():
                loaded[key] = TTFont(str(p), fontNumber=0) if p.suffix.lower() == ".ttc" else TTFont(str(p))
                break
        if key not in loaded:
            raise FileNotFoundError(f"No font found for {key}; tried: {paths}")
    return loaded


def pick_font(fonts: dict[str, TTFont], ch: str, bold: bool) -> TTFont:
    is_cjk = ord(ch) > 0x2E7F
    key = ("cjk_bold" if bold else "cjk_reg") if is_cjk else ("latin_bold" if bold else "latin_reg")
    return fonts[key]


def measure_text(fonts: dict[str, TTFont], text: str, size: float, bold: bool = False, tracking: float = 0.0) -> float:
    x = 0.0
    for idx, ch in enumerate(text):
        font = pick_font(fonts, ch, bold)
        cmap = font.getBestCmap()
        glyph_name = cmap.get(ord(ch)) or ".notdef"
        scale = size / font["head"].unitsPerEm
        adv, _ = font["hmtx"][glyph_name]
        x += adv * scale
        if idx < len(text) - 1:
            x += tracking
    return x


def text_to_path(
    fonts: dict[str, TTFont],
    text: str,
    x: float,
    y: float,
    size: float,
    fill: str,
    bold: bool = False,
    tracking: float = 0.0,
) -> tuple[str, float]:
    parts: list[str] = []
    cur_x = x
    for idx, ch in enumerate(text):
        font = pick_font(fonts, ch, bold)
        cmap = font.getBestCmap()
        glyph_name = cmap.get(ord(ch)) or ".notdef"
        scale = size / font["head"].unitsPerEm
        glyph_set = font.getGlyphSet()
        pen = SVGPathPen(glyph_set)
        tpen = TransformPen(pen, (scale, 0, 0, -scale, cur_x, y))
        glyph_set[glyph_name].draw(tpen)
        d = pen.getCommands()
        if d:
            parts.append(d)
        adv, _ = font["hmtx"][glyph_name]
        cur_x += adv * scale
        if idx < len(text) - 1:
            cur_x += tracking
    return (f'<path fill="{fill}" d="{"".join(parts)}"/>' if parts else ""), cur_x


def build_hero(fonts: dict[str, TTFont], cfg: dict, lang: str, dark: bool) -> str:
    palette = (
        {
            "bg": "#11161D", "border": "#232A33", "ring": "#1B222B",
            "accent": "#5B95F0", "accent_soft": "#93C5FD", "kicker": "#8B929B",
            "icon_bg": "#18202B", "icon_border": "#2A3340",
            "title": "#F3F5F8", "sub1": "#D0D7E0", "sub2": "#8B929B",
            "divider": "#232A33", "rail_muted": "#3C4654", "leader": "#303845",
            "stop_title": "#F3F5F8", "stop_val": "#B6C0CD", "foot": "#7E8691",
        }
        if dark
        else {
            "bg": "#F7F6F2", "border": "#E3E1DA", "ring": "#E8E6DE",
            "accent": "#1F5FC9", "accent_soft": "#7AA9F4", "kicker": "#6B6F76",
            "icon_bg": "#FFFFFF", "icon_border": "#DFDDD5",
            "title": "#15181E", "sub1": "#2B2F36", "sub2": "#7A7E85",
            "divider": "#DAD7CE", "rail_muted": "#B9B6AC", "leader": "#CFCCC2",
            "stop_title": "#15181E", "stop_val": "#2B2F36", "foot": "#8A8E95",
        }
    )

    loc = cfg[lang]
    kicker = cfg.get("kicker", "DEEPSEEK HARNESS · PLUGIN")
    title = cfg["title"]
    kpi_xs = cfg.get("kpi_xs", [56, 204, 370, 490])
    dividers = cfg.get("dividers", [184, 350, 470])

    lines = [
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1040 340" width="1040" height="340">',
        f'<rect x="0.5" y="0.5" width="1039" height="339" rx="16" fill="{palette["bg"]}" stroke="{palette["border"]}"/>',
        '<clipPath id="card"><rect x="0.5" y="0.5" width="1039" height="339" rx="16"/></clipPath>',
        (
            f'<g clip-path="url(#card)" fill="none" stroke="{palette["ring"]}" stroke-width="1.2">'
            '<circle cx="1040" cy="340" r="64"/><circle cx="1040" cy="340" r="96"/>'
            '<circle cx="1040" cy="340" r="128" stroke-dasharray="2 6" stroke-linecap="round"/></g>'
        ),
        f'<rect x="56" y="50" width="8" height="8" fill="{palette["accent"]}"/>',
    ]

    p_kicker, _ = text_to_path(fonts, kicker, 76, 59, 11.0, palette["kicker"], bold=True, tracking=1.4)
    lines.append(p_kicker)

    # 54x54 icon tile (default 2x2 grid emblem; customize per plugin if desired)
    lines.append(
        f'<rect x="56" y="82" width="54" height="54" rx="12" fill="{palette["icon_bg"]}" stroke="{palette["icon_border"]}" stroke-width="1.2"/>'
        f'<g transform="translate(68,94)">'
        f'<rect x="0" y="0" width="13" height="13" rx="3.2" fill="{palette["accent"]}"/>'
        f'<rect x="17" y="0" width="13" height="13" rx="3.2" fill="{palette["accent_soft"]}" opacity="0.72"/>'
        f'<rect x="0" y="17" width="13" height="13" rx="3.2" fill="{palette["accent_soft"]}" opacity="0.72"/>'
        f'<rect x="17" y="17" width="13" height="13" rx="3.2" fill="{palette["accent"]}"/>'
        "</g>"
    )

    p_title, _ = text_to_path(fonts, title, 126, 122, 34.0, palette["title"], bold=True, tracking=-0.4)
    p_sub1, _ = text_to_path(fonts, loc["sub1"], 56, 174, 15.5, palette["sub1"], bold=False)
    p_sub2, _ = text_to_path(fonts, loc["sub2"], 56, 200, 12.8, palette["sub2"], bold=False)
    lines.extend([p_title, p_sub1, p_sub2])

    for i, ((val, label), kx) in enumerate(zip(loc["kpis"], kpi_xs)):
        p_val, _ = text_to_path(fonts, val, kx, 263, 27.0, palette["title"], bold=True, tracking=-0.3)
        p_lbl, _ = text_to_path(fonts, label, kx, 287, 12.0, palette["sub2"], bold=False)
        lines.extend([p_val, p_lbl])
        if i < len(dividers):
            dx = dividers[i]
            lines.append(f'<line x1="{dx}" y1="236" x2="{dx}" y2="292" stroke="{palette["divider"]}"/>')

    lines.append(f'<circle cx="640" cy="58" r="3.5" fill="{palette["accent"]}"/>')
    p_rhead, _ = text_to_path(fonts, loc["rail_head"], 664, 62, 10.5, palette["sub2"], bold=True, tracking=1.2)
    lines.append(p_rhead)
    lines.append(f'<line x1="640" y1="58" x2="640" y2="206" stroke="{palette["accent"]}" stroke-width="2"/>')
    lines.append(
        f'<line x1="640" y1="206" x2="640" y2="258" stroke="{palette["rail_muted"]}" stroke-width="1.5" stroke-dasharray="3 4"/>'
    )

    for (num, label, tag), sy in zip(loc["stops"], [106, 156, 206]):
        lines.append(f'<circle cx="640" cy="{sy}" r="6.5" fill="{palette["bg"]}" stroke="{palette["accent"]}" stroke-width="2"/>')
        p_num, _ = text_to_path(fonts, num, 664, sy + 4.5, 13.0, palette["accent"], bold=True, tracking=0.5)
        p_label, end_x = text_to_path(fonts, label, 704, sy + 5.0, 14.5, palette["stop_title"], bold=True)
        tag_w = measure_text(fonts, tag, 12.5, bold=False)
        tag_x = 988.0 - tag_w
        p_tag, _ = text_to_path(fonts, tag, tag_x, sy + 4.5, 12.5, palette["stop_val"], bold=False)
        lines.extend([p_num, p_label])
        if tag_x - 12.0 > end_x + 20.0:
            lines.append(
                f'<line x1="{end_x + 12.0:.1f}" y1="{sy + 1}" x2="{tag_x - 12.0:.1f}" y2="{sy + 1}" '
                f'stroke="{palette["leader"]}" stroke-width="1.2" stroke-dasharray="1 4" stroke-linecap="round"/>'
            )
        lines.append(p_tag)

    lines.append(
        f'<circle cx="640" cy="258" r="6.5" fill="{palette["bg"]}" stroke="{palette["rail_muted"]}" stroke-width="1.5" stroke-dasharray="3 3"/>'
    )
    p_foot, _ = text_to_path(fonts, loc["foot"], 664, 262, 12.0, palette["foot"], bold=False)
    lines.append(p_foot)
    lines.append("</svg>\n")
    return "\n".join(lines)


def build_route(fonts: dict[str, TTFont], index: int, label: str) -> str:
    stations = [96, 306, 516, 726, 936]
    active_x = stations[index - 1]
    accent = "#3A7BE0"
    muted = "#8B949E"

    lines = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 60" width="960" height="60">']
    p_num, _ = text_to_path(fonts, f"{index:02d}", 2, 48, 28.0, accent, bold=True)
    lines.append(p_num)

    segments = [
        (58, 85, index >= 1),
        (107, 300, index >= 2),
        (312, 510, index >= 3),
        (522, 720, index >= 4),
        (732, 930, index >= 5),
    ]
    for idx_seg, (x1, x2, reached) in enumerate(segments):
        sx1 = active_x + 11 if idx_seg > 0 and stations[idx_seg - 1] == active_x else x1
        sx2 = active_x - 11 if stations[idx_seg] == active_x else x2
        if reached:
            lines.append(f'<line x1="{sx1}" y1="38" x2="{sx2}" y2="38" stroke="{accent}" stroke-width="2"/>')
        else:
            lines.append(
                f'<line x1="{sx1}" y1="38" x2="{sx2}" y2="38" stroke="{muted}" stroke-width="1.2" stroke-dasharray="3 5" opacity="0.7"/>'
            )

    for i_st, cx in enumerate(stations, start=1):
        if i_st == index:
            lines.append(f'<circle cx="{cx}" cy="38" r="9.5" fill="none" stroke="{accent}" stroke-width="2"/>')
            lines.append(f'<circle cx="{cx}" cy="38" r="4.5" fill="{accent}"/>')
        elif i_st < index:
            lines.append(f'<circle cx="{cx}" cy="38" r="4.5" fill="{accent}"/>')
        else:
            lines.append(f'<circle cx="{cx}" cy="38" r="4.5" fill="none" stroke="{muted}" stroke-width="1.5" opacity="0.8"/>')

    lbl_w = measure_text(fonts, label, 10.5, bold=True, tracking=1.3)
    lbl_x = max(58.0, min(942.0 - lbl_w, active_x - lbl_w / 2.0))
    p_lbl, _ = text_to_path(fonts, label, lbl_x, 14.0, 10.5, accent, bold=True, tracking=1.3)
    lines.append(p_lbl)
    lines.append("</svg>\n")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate outlined DSH plugin Hero & Route SVGs.")
    parser.add_argument("--config", required=True, help="Path to hero-config.json")
    parser.add_argument("--out", required=True, help="Output directory (e.g. .github/assets)")
    args = parser.parse_args()

    cfg = json.loads(Path(args.config).read_text(encoding="utf-8"))
    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)
    fonts = load_fonts()

    (out_dir / "hero.svg").write_text(build_hero(fonts, cfg, "zh", False), encoding="utf-8")
    (out_dir / "hero-dark.svg").write_text(build_hero(fonts, cfg, "zh", True), encoding="utf-8")
    (out_dir / "hero-en.svg").write_text(build_hero(fonts, cfg, "en", False), encoding="utf-8")
    (out_dir / "hero-en-dark.svg").write_text(build_hero(fonts, cfg, "en", True), encoding="utf-8")

    for idx, label in enumerate(cfg.get("routes", ["ARCHITECTURE", "INSTALLATION", "CAPABILITIES", "ISOLATION", "REPOSITORY"]), start=1):
        (out_dir / f"route-0{idx}.svg").write_text(build_route(fonts, idx, label), encoding="utf-8")

    print(f"Generated 4 hero SVGs and 5 route SVGs in {out_dir}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
