"""Rysuje schematy i wykresy do wstępów z prądu elektrycznego."""

import math

from intro_figures import ACC, FILL, GREEN, HEAT, INK, OUT, PAPER, Axes, line, rect, svg, text


def dot(x, y, color=INK):
    return f'<circle cx="{x}" cy="{y}" r="3.5" fill="{color}"/>'


def resistor(x, y, label, vertical=False):
    if vertical:
        return rect(x - 9, y - 22, 18, 44, FILL) + text(x + 17, y + 5, label, "start")
    return rect(x - 26, y - 9, 52, 18, FILL) + text(x, y - 16, label)


def meter(x, y, symbol):
    return (
        f'<circle cx="{x}" cy="{y}" r="17" fill="{PAPER}" stroke="{INK}" stroke-width="1.6"/>'
        + text(x, y + 6, symbol)
    )


def connections():
    return svg(494, 237, "".join([
        text(247, 25, "Połączenie szeregowe", weight="bold"),
        line(60, 67, 434, 67),
        f'<rect class="q-fill" x="148" y="58" width="52" height="18" fill="{FILL}" stroke="{INK}" stroke-width="1.5"/>',
        text(174, 48, "R_1"),
        f'<rect class="q-fill" x="294" y="58" width="52" height="18" fill="{FILL}" stroke="{INK}" stroke-width="1.5"/>',
        text(320, 48, "R_2"),
        dot(60, 67), dot(434, 67), text(43, 73, "A"), text(451, 73, "B"),
        text(247, 115, "Połączenie równoległe", weight="bold"),
        f'<line class="q-construct" x1="112" y1="150" x2="382" y2="150" stroke="{ACC}" stroke-width="1.8"/>',
        f'<line class="q-accent" x1="112" y1="212" x2="382" y2="212" stroke="{HEAT}" stroke-width="1.8"/>',
        line(112, 150, 112, 212), line(382, 150, 382, 212),
        line(60, 181, 112, 181), line(382, 181, 434, 181),
        f'<rect class="q-fill" x="221" y="141" width="52" height="18" fill="{FILL}" stroke="{ACC}" stroke-width="1.5"/>',
        text(247, 131, "R_1"),
        f'<rect class="q-fill" x="221" y="203" width="52" height="18" fill="{FILL}" stroke="{HEAT}" stroke-width="1.5"/>',
        text(247, 193, "R_2"),
        dot(60, 181), dot(112, 181), dot(382, 181), dot(434, 181),
        text(43, 187, "A"), text(451, 187, "B"),
    ])).replace("<svg ", '<svg data-dual-style="quanta" ', 1)


def bridge_dividers():
    body = [
        line(71, 34, 400, 34), line(71, 235, 400, 235),
        f'<text class="q-accent-text" x="62" y="40" text-anchor="end" font-size="15" fill="{HEAT}" font-weight="bold">9 V</text>',
        f'<text class="q-construct-text" x="62" y="241" text-anchor="end" font-size="15" fill="{ACC}" font-weight="bold">0 V</text>',
        f'<line class="q-construct" x1="144" y1="135" x2="344" y2="135" stroke="{ACC}" stroke-width="1.6"/>',
        f'<circle class="q-star-fill" cx="244" cy="135" r="17" fill="{PAPER}" stroke="{ACC}" stroke-width="1.8"/>',
        f'<text class="q-construct-text" x="244" y="141" text-anchor="middle" font-size="15" fill="{ACC}" font-weight="bold">V</text>',
        text(128, 141, "M", weight="bold"), text(360, 141, "N", weight="bold"),
    ]
    for x, upper, lower in [(144, "10 Ω", "15 Ω"), (344, "14 Ω", "21 Ω")]:
        body.extend([
            line(x, 34, x, 235),
            f'<rect class="q-fill" x="{x - 9}" y="{77 - 22}" width="18" height="44" fill="{FILL}" stroke="{INK}" stroke-width="1.5"/>',
            text(x + 17, 77 + 5, upper, "start"),
            f'<rect class="q-fill" x="{x - 9}" y="{191 - 22}" width="18" height="44" fill="{FILL}" stroke="{INK}" stroke-width="1.5"/>',
            text(x + 17, 191 + 5, lower, "start"),
            dot(x, 34), dot(x, 135), dot(x, 235),
        ])
    return svg(450, 259, "".join(body)).replace("<svg ", '<svg data-dual-style="quanta" ', 1)


def source_plot():
    axes = Axes(51, 212, 378, 163, (0, 4), (0, 10))
    body = [
        axes.draw(range(5), range(0, 11, 2), "I [A]", "U [V]"),
        f'<line class="q-construct" x1="{axes.p(0, 10)[0]:.1f}" y1="{axes.p(0, 10)[1]:.1f}" x2="{axes.p(4, 0)[0]:.1f}" y2="{axes.p(4, 0)[1]:.1f}" stroke="{ACC}" stroke-width="2.8"/>',
    ]
    for label, current, voltage in [("P", 0.8, 8), ("Q", 2.4, 4)]:
        x, y = axes.p(current, voltage)
        body.extend([
            f'<circle class="q-solid" cx="{x:.1f}" cy="{y:.1f}" r="4.2" fill="{HEAT}"/>',
            f'<text class="q-accent-text" x="{x + 8:.1f}" y="{y - 8:.1f}" text-anchor="start" font-size="14" fill="{HEAT}" font-weight="bold">{label}</text>',
        ])
    return svg(466, 248, "".join(body)).replace("<svg ", '<svg data-dual-style="quanta" ', 1)


def instruments():
    body = [
        # Górna gałąź równoległa: woltomierz V na zaciskach źródła
        line(65, 53, 400, 53), line(65, 53, 65, 220), line(400, 53, 400, 220),
        f'<text class="q-construct-text" x="232" y="25" text-anchor="middle" font-size="12" fill="{ACC}" font-weight="bold">połączenie równoległe (zaciski źródła)</text>',
        f'<circle class="q-star-fill" cx="230" cy="53" r="17" fill="{PAPER}" stroke="{ACC}" stroke-width="1.8"/>',
        f'<text class="q-construct-text" x="230" y="58.5" text-anchor="middle" font-size="14" fill="{ACC}" font-weight="bold">V</text>',
        # Środkowa gałąź odbiornika: regulowany opornik R + amperomierz A (szeregowo)
        line(65, 143, 400, 143),
        f'<rect class="q-fill" x="134" y="134" width="52" height="18" fill="{FILL}" stroke="{INK}" stroke-width="1.5"/>',
        text(160, 124, "R"),
        f'<line class="q-accent" x1="143" y1="164" x2="177" y2="123" stroke="{HEAT}" stroke-width="1.6" marker-end="url(#ar)"/>',
        f'<circle class="q-star-fill" cx="310" cy="143" r="17" fill="{PAPER}" stroke="{HEAT}" stroke-width="1.8"/>',
        f'<text class="q-accent-text" x="310" y="148.5" text-anchor="middle" font-size="14" fill="{HEAT}" font-weight="bold">A</text>',
        text(310, 174, "szeregowo", size=11, c="#6A645B"),
        # Dolna gałąź: źródło rzeczywiste (ramka SEM)
        line(65, 220, 219, 220), line(241, 220, 400, 220),
        f'<rect class="q-ghost" x="195" y="196" width="70" height="46" rx="4" fill="none" stroke="{INK}" stroke-width="1.1" stroke-dasharray="4 3"/>',
        line(219, 212, 219, 228, INK, 2.6), line(241, 204, 241, 236, INK, 1.8),
        text(210, 254, "−"), text(250, 254, "+"),
        text(274, 211, "źródło", "start"),
        dot(65, 143), dot(400, 143),
    ]
    return svg(460, 268, "".join(body)).replace("<svg ", '<svg data-dual-style="quanta" ', 1)


def diode():
    body = []
    for y, title, left, right, cls_line in [
        (82, "Polaryzacja w kierunku przewodzenia", "+", "−", "q-construct"),
        (201, "Polaryzacja w kierunku zaporowym", "−", "+", "q-accent"),
    ]:
        body.extend([
            text(247, y - 52, title, weight="bold"), line(99, y, 395, y),
            f'<path class="q-fill" d="M225 {y-16} L257 {y} L225 {y+16} Z" fill="{FILL}" stroke="{INK}" stroke-width="1.6"/>',
            line(257, y - 16, 257, y + 16, INK, 2.2),
            dot(99, y), dot(395, y),
            f'<text class="{cls_line}-text" x="75" y="{y + 7}" text-anchor="middle" font-size="20" fill="{HEAT if left == "+" else ACC}" font-weight="bold">{left}</text>',
            f'<text class="{cls_line}-text" x="419" y="{y + 7}" text-anchor="middle" font-size="20" fill="{HEAT if right == "+" else ACC}" font-weight="bold">{right}</text>',
            text(99, y + 28, "anoda"), text(395, y + 28, "katoda"),
        ])
    body.extend([
        f'<line class="q-construct" x1="182" y1="59" x2="312" y2="59" stroke="{ACC}" stroke-width="2.0" marker-end="url(#ar)"/>',
        f'<text class="q-construct-text" x="247" y="50" text-anchor="middle" font-size="14" fill="{ACC}" font-style="italic" font-weight="bold">I</text>',
    ])
    return svg(494, 247, "".join(body)).replace("<svg ", '<svg data-dual-style="quanta" ', 1)


def rectification():
    body = []
    for bottom, extent, is_output in [(150, (-6, 6), False), (316, (0, 6), True)]:
        axes = Axes(59, bottom, 368, 92, (0, 20), extent)
        label = "U_{pn} [V]" if is_output else "U_{ab} [V]"
        body.append(axes.draw(range(0, 21, 5), (0, 6) if is_output else (-6, 0, 6), "", label))
        body.append(text(427, bottom + 42, "t [ms]", "end"))
        if not is_output:
            body.append(line(*axes.p(0, 0), *axes.p(20, 0), INK, 1, dash="4 4"))
        curve = []
        for i in range(81):
            wave = 6 * math.sin(i * math.tau / 80)
            curve.append(axes.p(i / 4, abs(wave) if is_output else wave))
        points = " ".join(f"{x:.1f},{y:.1f}" for x, y in curve)
        color = GREEN if is_output else ACC
        cls = "q-accent" if is_output else "q-construct"
        body.append(f'<polyline class="{cls}" points="{points}" fill="none" stroke="{color}" stroke-width="2.8"/>')
    return svg(465, 372, "".join(body)).replace("<svg ", '<svg data-dual-style="quanta" ', 1)


if __name__ == "__main__":
    for key, draw in {
        "p-polaczenia": connections,
        "p-mostek-oporowy": bridge_dividers,
        "p-zrodlo-wykres": source_plot,
        "p-mierniki": instruments,
        "p-dioda": diode,
        "p-prostowanie": rectification,
    }.items():
        (OUT / f"{key}.svg").write_text(draw(), encoding="utf-8")
