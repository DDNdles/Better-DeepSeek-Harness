import json
import pathlib
import re
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
FONTS_DIR = pathlib.Path(r"C:\Windows\Fonts")

FONT_CACHE = {}


def load_font(filename: str, font_number: int = 0):
    key = (filename, font_number)
    if key not in FONT_CACHE:
        path = FONTS_DIR / filename
        font = TTFont(str(path), fontNumber=font_number)
        FONT_CACHE[key] = (
            font,
            font.getBestCmap(),
            font.getGlyphSet(),
            font["hmtx"].metrics,
            font["head"].unitsPerEm,
        )
    return FONT_CACHE[key]


def font_stack(style: str):
    if style == "mono_bold":
        return [load_font("consolab.ttf"), load_font("msyhbd.ttc", 0)]
    if style == "mono":
        return [load_font("consola.ttf"), load_font("msyh.ttc", 0)]
    if style == "sans_bold":
        return [load_font("segoeuib.ttf"), load_font("msyhbd.ttc", 0)]
    if style == "sans_semi":
        return [load_font("seguisb.ttf") if (FONTS_DIR / "seguisb.ttf").exists() else load_font("segoeuib.ttf"), load_font("msyhbd.ttc", 0)]
    if style == "sans":
        return [load_font("segoeui.ttf"), load_font("msyh.ttc", 0)]
    if style == "zh_bold":
        return [load_font("msyhbd.ttc", 0), load_font("segoeuib.ttf")]
    if style == "zh":
        return [load_font("msyh.ttc", 0), load_font("segoeui.ttf")]
    raise ValueError(f"Unknown font style: {style}")


def pick_glyph(ch: str, stack):
    cp = ord(ch)
    for item in stack:
        _, cmap, _, _, _ = item
        if cp in cmap:
            return item, cmap[cp]
    return stack[0], ".notdef"


def measure_text(content: str, size: float, style: str, tracking: float = 0.0) -> float:
    stack = font_stack(style)
    width = 0.0
    for idx, ch in enumerate(content):
        (_, _, _, hmtx, upem), gname = pick_glyph(ch, stack)
        width += hmtx[gname][0] * (size / upem)
        if idx < len(content) - 1:
            width += tracking
    return width


def text_path(
    content: str,
    x: float,
    y: float,
    size: float,
    fill: str,
    style: str,
    tracking: float = 0.0,
    anchor: str = "start",
) -> tuple[str, float, float]:
    total_w = measure_text(content, size, style, tracking)
    if anchor == "middle":
        start_x = x - total_w / 2.0
    elif anchor == "end":
        start_x = x - total_w
    else:
        start_x = x

    stack = font_stack(style)
    cursor = start_x
    parts = []
    for idx, ch in enumerate(content):
        (_, _, glyph_set, hmtx, upem), gname = pick_glyph(ch, stack)
        scale = size / upem
        pen = SVGPathPen(glyph_set)
        tpen = TransformPen(pen, (scale, 0, 0, -scale, cursor, y))
        glyph_set[gname].draw(tpen)
        d = pen.getCommands()
        if d:
            parts.append(d)
        cursor += hmtx[gname][0] * scale
        if idx < len(content) - 1:
            cursor += tracking

    path_d = "".join(parts)
    elem = f'<path fill="{fill}" d="{path_d}"/>' if path_d else ""
    return elem, start_x, start_x + total_w


def load_icon_inner(dark: bool) -> str:
    raw = (ROOT / "icon.svg").read_text(encoding="utf-8").strip()
    inner = "".join(line.strip() for line in raw.splitlines()[1:-1])
    if dark:
        inner = (
            inner.replace('stroke="#1f5fc9"', 'stroke="#5B95F0"')
            .replace('stroke="#93b4eb"', 'stroke="#4874B8"')
            .replace('fill="#fff" stroke="#5B95F0"', 'fill="#18202B" stroke="#5B95F0"')
            .replace('fill="#3a7be0"/>', 'fill="#84B3F8"/>', 1)
            .replace('fill="#3a7be0"', 'fill="#5B95F0"')
            .replace('fill="#fff" stroke="#fff"', 'fill="#11161D" stroke="#11161D"')
        )
    return inner


def icon_group(x: float, y: float, size: float, dark: bool = False) -> str:
    scale = size / 64.0
    return f'<g transform="translate({x:.2f},{y:.2f}) scale({scale:.4f})" fill="none">{load_icon_inner(dark)}</g>'


def build_hero(lang: str, dark: bool, version: str) -> str:
    if dark:
        c = {
            "bg": "#11161D",
            "border": "#232A33",
            "rings": "#1B222B",
            "accent": "#5B95F0",
            "eyebrow": "#8B929B",
            "badge_bg": "#18202B",
            "badge_border": "#2A3340",
            "ink": "#ECEEF1",
            "mid": "#C9CDD3",
            "dim": "#8B929B",
            "div": "#252D38",
            "rail_dash": "#3B4452",
            "leader": "#2F3845",
            "foot": "#7D8590",
        }
    else:
        c = {
            "bg": "#F7F6F2",
            "border": "#E3E1DA",
            "rings": "#E8E6DE",
            "accent": "#1F5FC9",
            "eyebrow": "#6B6F76",
            "badge_bg": "#FFFFFF",
            "badge_border": "#DFDDD5",
            "ink": "#15181E",
            "mid": "#2B2F36",
            "dim": "#7A7E85",
            "div": "#DAD7CE",
            "rail_dash": "#B9B6AC",
            "leader": "#CFCCC2",
            "foot": "#8A8E95",
        }

    is_zh = lang == "zh"
    subtitle = "同回合双模型编排 · 规划与执行各司其职" if is_zh else "Same-Turn Dual-Model Orchestration"
    desc = (
        "模型菜单启用 · 只读规划交接 · 独立推理强度 · 卡点回退"
        if is_zh
        else "Model menu · Read-only hand-off · Per-role effort · Bounded replan"
    )
    stats = [
        ("2", "MODEL ROLES", 56, None),
        ("1", "NATIVE CHAT", 204, 180),
        ("2", "MAX REPLAN", 346, 322),
        ("0", "EXTRA AGENTS", 482, 458),
    ]
    stages = (
        [
            ("PLAN", "只读规划调研", "READ-ONLY"),
            ("RELAY", "同回合原地交接", "IN-PLACE"),
            ("VERIFY", "执行验证与回退", "BOUNDED"),
        ]
        if is_zh
        else [
            ("PLAN", "Read-only plan", "READ-ONLY"),
            ("RELAY", "Same-turn hand-off", "IN-PLACE"),
            ("VERIFY", "Execute & replan", "BOUNDED"),
        ]
    )
    footer = (
        "默认关闭 · 保留原生权限 · 结束自动恢复原模型"
        if is_zh
        else "Off by default · Native permissions · Restores prior route"
    )

    lines = [
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1040 340" width="1040" height="340">',
        f'<rect x="0.5" y="0.5" width="1039" height="339" rx="16" fill="{c["bg"]}" stroke="{c["border"]}"/>',
        '<clipPath id="card"><rect x="0.5" y="0.5" width="1039" height="339" rx="16"/></clipPath>',
        (
            f'<g clip-path="url(#card)" fill="none" stroke="{c["rings"]}" stroke-width="1.2">'
            '<circle cx="1040" cy="340" r="64"/>'
            '<circle cx="1040" cy="340" r="96"/>'
            '<circle cx="1040" cy="340" r="128" stroke-dasharray="2 6" stroke-linecap="round"/>'
            "</g>"
        ),
        f'<rect x="56" y="50" width="8" height="8" fill="{c["accent"]}"/>',
        text_path(f"DEEPSEEK HARNESS · PLUGIN · v{version}", 76, 59, 12.0, c["eyebrow"], "mono_bold", tracking=1.4)[0],
        (
            f'<rect x="56" y="82" width="54" height="54" rx="12" fill="{c["badge_bg"]}" stroke="{c["badge_border"]}" stroke-width="1.2"/>'
            + icon_group(63, 89, 40, dark=dark)
        ),
        text_path("dsh-orchestrator", 127, 126, 45.0, c["ink"], "sans_bold", tracking=-0.8)[0],
        text_path(subtitle, 56, 176, 20.5 if is_zh else 21.0, c["mid"], "zh_bold" if is_zh else "sans_bold", tracking=0.0 if is_zh else -0.2)[0],
        text_path(desc, 56, 204, 14.0 if is_zh else 13.5, c["dim"], "zh" if is_zh else "sans")[0],
    ]

    for num, label, sx, div_x in stats:
        if div_x is not None:
            lines.append(f'<line x1="{div_x}" y1="236" x2="{div_x}" y2="292" stroke="{c["div"]}"/>')
        lines.append(text_path(num, sx, 264, 30.0, c["ink"], "sans_bold")[0])
        lines.append(text_path(label, sx, 289, 10.2, c["dim"], "mono_bold", tracking=0.9)[0])

    lines.append(f'<circle cx="640" cy="58" r="3.5" fill="{c["accent"]}"/>')
    lines.append(text_path("ORCHESTRATION · SAME-TURN", 658, 62, 11.0, c["dim"], "mono_bold", tracking=1.1)[0])
    lines.append(f'<line x1="640" y1="58" x2="640" y2="206" stroke="{c["accent"]}" stroke-width="2"/>')
    lines.append(f'<line x1="640" y1="206" x2="640" y2="258" stroke="{c["rail_dash"]}" stroke-width="1.5" stroke-dasharray="3 4"/>')

    for idx, (tag, title, badge) in enumerate(stages):
        cy = 106 + idx * 50
        lines.append(f'<circle cx="640" cy="{cy}" r="6.5" fill="{c["bg"]}" stroke="{c["accent"]}" stroke-width="2"/>')
        lines.append(text_path(tag, 660, cy + 4.5, 11.0, c["accent"], "mono_bold", tracking=0.6)[0])
        title_el, _, title_end = text_path(
            title,
            724,
            cy + 5.0,
            15.5 if is_zh else 15.0,
            c["ink"],
            "zh_bold" if is_zh else "sans_bold",
        )
        lines.append(title_el)
        badge_el, badge_start, _ = text_path(
            badge,
            984,
            cy + 4.5,
            11.0,
            c["mid"],
            "mono_bold",
            tracking=0.7,
            anchor="end",
        )
        lx1 = title_end + 12.0
        lx2 = badge_start - 12.0
        if lx2 > lx1 + 8.0:
            lines.append(
                f'<line x1="{lx1:.1f}" y1="{cy + 1}" x2="{lx2:.1f}" y2="{cy + 1}" '
                f'stroke="{c["leader"]}" stroke-width="1.2" stroke-dasharray="1 4" stroke-linecap="round"/>'
            )
        lines.append(badge_el)

    lines.append(f'<circle cx="640" cy="258" r="6.5" fill="{c["bg"]}" stroke="{c["rail_dash"]}" stroke-width="1.5" stroke-dasharray="3 3"/>')
    lines.append(text_path(footer, 660, 262.5, 12.5, c["foot"], "zh" if is_zh else "sans")[0])
    lines.append("</svg>\n")
    return "\n".join(lines)


def build_route(active: int) -> str:
    labels = ["ARCHITECTURE", "QUICK START", "COMPOSER", "BEHAVIOR", "DEVELOPMENT"]
    points = [96, 306, 516, 726, 936]
    blue = "#3A7BE0"
    muted = "#8B949E"

    lines = [
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 60" width="960" height="60">',
        text_path(f"{active + 1:02d}", 2, 48, 29.0, blue, "sans_bold", tracking=0.5)[0],
    ]

    # Leading line from number to first dot
    first_x2 = 85 if active == 0 else 90
    lines.append(f'<line x1="58" y1="38" x2="{first_x2}" y2="38" stroke="{blue}" stroke-width="2"/>')

    # Segments between the 5 stops
    for idx in range(len(points) - 1):
        p1, p2 = points[idx], points[idx + 1]
        x1 = p1 + (11 if idx == active else 6)
        x2 = p2 - (11 if idx + 1 == active else 6)
        if idx < active:
            lines.append(f'<line x1="{x1}" y1="38" x2="{x2}" y2="38" stroke="{blue}" stroke-width="2"/>')
        else:
            lines.append(
                f'<line x1="{x1}" y1="38" x2="{x2}" y2="38" stroke="{muted}" '
                'stroke-width="1.2" stroke-dasharray="3 5" opacity="0.7"/>'
            )

    # Stop circles
    for idx, cx in enumerate(points):
        if idx < active:
            lines.append(f'<circle cx="{cx}" cy="38" r="4.5" fill="{blue}"/>')
        elif idx == active:
            lines.append(f'<circle cx="{cx}" cy="38" r="9.5" fill="none" stroke="{blue}" stroke-width="2"/>')
            lines.append(f'<circle cx="{cx}" cy="38" r="4.5" fill="{blue}"/>')
        else:
            lines.append(f'<circle cx="{cx}" cy="38" r="4.5" fill="none" stroke="{muted}" stroke-width="1.5" opacity="0.8"/>')

    anchor = "end" if active == len(points) - 1 else ("start" if active == 0 else "middle")
    label_x = 946 if active == len(points) - 1 else (58 if active == 0 else points[active])
    lines.append(text_path(labels[active], label_x, 14, 11.2, blue, "mono_bold", tracking=1.3, anchor=anchor)[0])
    lines.append("</svg>\n")
    return "\n".join(lines)


def build_preview(lang: str) -> str:
    is_zh = lang == "zh"
    blue = "#3A7BE0"
    accent = "#1F5FC9"
    ink = "#16243A"
    muted = "#596C84"
    border = "#E4EAF6"

    copy = (
        {
            "title": "模型编排",
            "enable": "在此会话中启用",
            "planner": "规划模型",
            "executor": "执行模型",
            "save": "保存模型组合",
            "prompt": "分析项目结构，完成修改并运行测试。",
            "model": "模型",
            "effort": "推理等级",
            "team": "启用智能体团队协作",
            "on": "已开启",
            "tune": "推理：高",
            "standard": "推理：默认",
            "next": "更改从下一个新回合开始生效",
        }
        if is_zh
        else {
            "title": "Orchestrator",
            "enable": "Enable in this conversation",
            "planner": "Planner",
            "executor": "Executor",
            "save": "Save model pair",
            "prompt": "Inspect the project, apply the change, and run tests.",
            "model": "Model",
            "effort": "Reasoning effort",
            "team": "Enable agent teams",
            "on": "On",
            "tune": "Reasoning: high",
            "standard": "Reasoning: default",
            "next": "Changes take effect on the next new turn",
        }
    )

    f_bold = "zh_bold" if is_zh else "sans_bold"
    f_reg = "zh" if is_zh else "sans"

    lines = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="300" viewBox="0 0 640 300" fill="none">',
        '<rect x="0" y="0" width="640" height="300" rx="14" fill="#F5F6FC"/>',
        # Sidebar
        f'<rect x="18" y="18" width="126" height="264" rx="12" fill="#FFFFFF" stroke="{border}"/>',
        f'<circle cx="36" cy="36" r="7" fill="{blue}"/>',
        text_path("DSH", 48, 40, 10.5, ink, "sans_bold")[0],
        '<rect x="28" y="55" width="106" height="22" rx="6" fill="#F8FAFC"/>',
        '<rect x="38" y="63" width="53" height="6" rx="3" fill="#CBD5E1"/>',
        '<rect x="28" y="83" width="106" height="22" rx="6" fill="#F8FAFC"/>',
        '<rect x="38" y="91" width="44" height="6" rx="3" fill="#CBD5E1"/>',
        '<rect x="28" y="111" width="106" height="22" rx="6" fill="#F8FAFC"/>',
        '<rect x="38" y="119" width="60" height="6" rx="3" fill="#CBD5E1"/>',
        '<rect x="28" y="154" width="69" height="5" rx="2.5" fill="#E8EDF5"/>',
        '<rect x="28" y="168" width="94" height="5" rx="2.5" fill="#E8EDF5"/>',
        '<rect x="28" y="182" width="72" height="5" rx="2.5" fill="#E8EDF5"/>',
        # Main chat container
        '<rect x="156" y="18" width="466" height="264" rx="12" fill="#FFFFFF" stroke="#D5DFF8"/>',
        '<rect x="174" y="33" width="148" height="29" rx="8" fill="#F1F5FD"/>',
        text_path("DeepSeek Harness", 185, 51, 10.5, muted, "sans_bold")[0],
        '<rect x="174" y="78" width="198" height="37" rx="9" fill="#F6F8FE"/>',
        text_path(copy["prompt"], 183, 100, 8.2 if is_zh else 7.4, ink, f_reg)[0],
        '<rect x="192" y="119" width="182" height="104" rx="11" fill="#EAF0FC"/>',
        '<rect x="189" y="116" width="182" height="104" rx="11" fill="#FFFFFF" stroke="#DCE5F5"/>',
        text_path(copy["model"], 199, 134, 9, ink, f_reg)[0],
        text_path("Model A", 345, 134, 8.6, muted, "sans", anchor="end")[0],
        text_path(copy["effort"], 199, 156, 9, ink, f_reg)[0],
        text_path("High", 345, 156, 8.6, muted, "sans", anchor="end")[0],
        text_path(copy["team"], 199, 178, 9, ink, f_reg)[0],
        '<rect x="332" y="168" width="22" height="12" rx="6" fill="#DCE5F5"/>',
        '<circle cx="339" cy="174" r="4" fill="#FFFFFF"/>',
        '<rect x="195" y="187" width="170" height="24" rx="7" fill="#EBF3FF"/>',
        icon_group(200, 191, 15),
        text_path(copy["title"], 220, 202, 9.4, accent, f_bold)[0],
        text_path(copy["on"], 345, 202, 8.5, accent, f_reg, anchor="end")[0],
        f'<path d="m353 129 2.5 2.5-2.5 2.5m0 17 2.5 2.5-2.5 2.5m0 43 2.5 2.5-2.5 2.5" stroke="{muted}" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/>',
        # Composer
        '<rect x="174" y="224" width="198" height="39" rx="10" fill="#FFFFFF" stroke="#DCE5F5"/>',
        '<rect x="183" y="235" width="107" height="20" rx="6" fill="#F1F5FD"/>',
        text_path("Model A  ·  High", 191, 248, 8.8, ink, "sans")[0],
        f'<path d="m277 247 2.5-2.5 2.5 2.5" stroke="{muted}" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/>',
        f'<rect x="335" y="235" width="27" height="22" rx="7" fill="{blue}"/>',
        '<path d="M348.5 251v-10m-4 4 4-4 4 4" stroke="white" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>',
        f'<path d="M367 199h21" stroke="{blue}" stroke-width="1.3" stroke-dasharray="3 3" stroke-linecap="round"/>',
        f'<circle cx="367" cy="199" r="2.2" fill="{blue}"/>',
        # Floating modal card + subtle shadow
        '<rect x="391" y="39" width="214" height="221" rx="12" fill="#EAF0FC"/>',
        '<rect x="388" y="34" width="214" height="221" rx="12" fill="#FFFFFF" stroke="#CCDCF8"/>',
        icon_group(402, 47, 18),
        text_path(copy["title"], 425, 61, 13.0, ink, f_bold)[0],
        f'<path d="M401 73L588 73" stroke="{border}" stroke-width="1"/>',
        text_path(copy["enable"], 402, 94, 10.0 if is_zh else 9.6, ink, f_bold)[0],
        f'<rect x="557" y="82" width="29" height="16" rx="8" fill="{blue}"/>',
        '<circle cx="577" cy="90" r="5.5" fill="#FFFFFF"/>',
        text_path(copy["next"], 402, 112, 8.0, muted, f_reg)[0],
        # Planner & Executor cards
        f'<rect x="401" y="122" width="89" height="77" rx="8" fill="#F8FAFF" stroke="{border}"/>',
        f'<rect x="499" y="122" width="89" height="77" rx="8" fill="#F8FAFF" stroke="{border}"/>',
        text_path(copy["planner"], 409, 143, 9.8, ink, f_bold)[0],
        text_path(copy["executor"], 507, 143, 9.8, ink, f_bold)[0],
        '<rect x="408" y="152" width="75" height="20" rx="5" fill="#FFFFFF" stroke="#DCE5F5"/>',
        '<rect x="506" y="152" width="75" height="20" rx="5" fill="#FFFFFF" stroke="#DCE5F5"/>',
        text_path("Model A", 414, 165.5, 8.4, ink, "sans")[0],
        text_path("Model B", 512, 165.5, 8.4, ink, "sans")[0],
        f'<path d="m472 161 3 3 3-3m92 0 3 3 3-3" stroke="{muted}" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>',
        text_path(copy["tune"], 409, 187, 7.5, muted, f_reg)[0],
        text_path(copy["standard"], 507, 187, 7.5, muted, f_reg)[0],
        f'<rect x="401" y="213" width="96" height="24" rx="7" fill="{blue}"/>',
        text_path(copy["save"], 449, 228.5, 9.0, "#FFFFFF", f_bold, anchor="middle")[0],
        "</svg>\n",
    ]
    return "\n".join(lines)


def main():
    pkg = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))
    version = pkg["version"]

    assets_dir = ROOT / ".github" / "assets"
    docs_dir = ROOT / "docs"
    assets_dir.mkdir(parents=True, exist_ok=True)
    docs_dir.mkdir(parents=True, exist_ok=True)

    for lang in ("zh", "en"):
        for dark in (False, True):
            suffix = ("-en" if lang == "en" else "") + ("-dark" if dark else "")
            (assets_dir / f"hero{suffix}.svg").write_text(build_hero(lang, dark, version), encoding="utf-8")
        preview_name = "preview.zh.svg" if lang == "zh" else "preview.svg"
        (docs_dir / preview_name).write_text(build_preview(lang), encoding="utf-8")

    for idx in range(5):
        (assets_dir / f"route-0{idx + 1}.svg").write_text(build_route(idx), encoding="utf-8")

    print(f"Generated artwork for dsh-orchestrator v{version}")


if __name__ == "__main__":
    main()
