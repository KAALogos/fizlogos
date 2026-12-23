"""Rysuje schematy SVG działu Elektrostatyka: wstępy (src/figures/e-*.svg) i wiązki fizLOGOS (src/assets/e0N.svg)."""
import math
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import intro_figures  # noqa: E402
from intro_figures import ACC, FILL, GREEN, GRID, INK, METAL, Axes, line, rect, svg, text  # noqa: E402
from mech_figures import (  # noqa: E402
    RED, arrow, dot, poly, polygon, panel_title,
    _Q_PAPER, _Q_INK, _Q_MUTED, _Q_FRAME, _Q_GRID,
    _QB, _QF, _QO, _QW, _QG, _QGF, _QSTONE,
    _qsvg, _qpanel, _qtxt, _qln, _qbadge, _qcard, _qdim_h,
)
from bryla_figures import circle  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
MUTED = "#6E685E"
PALE = "#A8B9C6"
POS_FILL, NEG_FILL = "#F4DCD5", "#D7E4EE"


def fmt(t):
    return f"{t:g}".replace(".", ",").replace("-", "−")


intro_figures.fmt = fmt


class S:
    """Skala: współrzędne w cm (lub innych jednostkach) → piksele."""

    def __init__(self, ox, oy, s):
        self.ox, self.oy, self.s = ox, oy, s

    def __call__(self, x, y):
        return self.ox + x * self.s, self.oy - y * self.s


def charge(x, y, sign, r=13, size=17):
    c, f = (RED, POS_FILL) if sign == "+" else (ACC, NEG_FILL)
    return circle(x, y, r, f, c, 1.8) + text(x, y + size * 0.42, "+" if sign == "+" else "−", size=size, c=c, weight="bold")


def sign(x, y, s, size=15):
    return text(x, y + size * 0.4, "+" if s == "+" else "−", size=size, c=RED if s == "+" else ACC, weight="bold")


def vdim(x, y0, y1, label, side=1, size=14, c=INK):
    """Pionowa linia wymiarowa z podpisem po stronie side (+1 prawa, −1 lewa)."""
    return (line(x, y0, x, y1, c, 1.1, arrow=True) + line(x, y1, x, y0, c, 1.1, arrow=True)
            + line(x - 5, y0, x + 5, y0, c, 1) + line(x - 5, y1, x + 5, y1, c, 1)
            + text(x + 8 * side, (y0 + y1) / 2 + 5, label, "start" if side > 0 else "end", size, c))


def hdim(x0, x1, y, label, size=14, c=INK, dy=-7):
    return (line(x0, y, x1, y, c, 1.1, arrow=True) + line(x1, y, x0, y, c, 1.1, arrow=True)
            + line(x0, y - 5, x0, y + 5, c, 1) + line(x1, y - 5, x1, y + 5, c, 1)
            + text((x0 + x1) / 2, y + dy, label, size=size, c=c))


def grid(P, x0, x1, y0, y1, step=1.0, c=GRID):
    out = []
    n = round((x1 - x0) / step)
    for i in range(n + 1):
        x = x0 + i * step
        out.append(line(*P(x, y0), *P(x, y1), c, 1))
    n = round((y1 - y0) / step)
    for i in range(n + 1):
        y = y0 + i * step
        out.append(line(*P(x0, y), *P(x1, y), c, 1))
    return "".join(out)


def stand(x, ytop, ybot, w=10):
    """Izolująca nóżka: prostokąt z podstawą."""
    return rect(x - w / 2, ytop, w, ybot - ytop, "#E9DFC9", MUTED, 1.2) + line(x - 26, ybot, x + 26, ybot, INK, 2.2)


def dual(s):
    return s.replace("<svg ", '<svg data-dual-style="quanta" ', 1)


def with_hatches(s):
    pat = (
        '<pattern id="drg-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'
        '<line x1="0" y1="0" x2="0" y2="7" stroke="#171614" stroke-width="1.1" stroke-opacity="0.32"/></pattern>'
        '<pattern id="hatch-alt" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">'
        '<line x1="0" y1="0" x2="0" y2="7" stroke="#171614" stroke-width="1.1" stroke-opacity="0.38"/></pattern>'
    )
    return s.replace("</defs>", pat + "</defs>", 1)


def qarrow(x0, y0, x1, y1, c=ACC, w=2.4, dash="", cls="q-construct"):
    return arrow(x0, y0, x1, y1, c, w, dash).replace("<line ", f'<line class="{cls}" ', 1)


def qline(x1, y1, x2, y2, c=INK, w=1.6, arrow_end=False, dash="", cls="q-construct"):
    return line(x1, y1, x2, y2, c, w, arrow_end, dash).replace("<line ", f'<line class="{cls}" ', 1)


def qpoly(pts, c=INK, w=2.4, fill="none", dash="", cls="q-accent"):
    return poly(pts, c, w, fill, dash).replace("<polyline ", f'<polyline class="{cls}" ', 1)


def qpolygon(pts, fill, c="none", w=1.0, cls="q-drg-hatch"):
    return f'<polygon class="{cls}" points="{" ".join("%.1f,%.1f" % p for p in pts)}" fill="{fill}" stroke="{c}" stroke-width="{w}"/>'


def qtext(x, y, s, anchor="middle", size=15, c=INK, italic=False, weight="", cls="q-construct-text"):
    return text(x, y, s, anchor, size, c, italic, weight).replace("<text ", f'<text class="{cls}" ', 1)


def qdot(x, y, r=4.5, c=INK, cls="q-solid"):
    return f'<circle class="{cls}" cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{c}"/>'


def qsign(x, y, s, size=15):
    return sign(x, y, s, size).replace("<text ", f'<text class="{"q-accent-text" if s == "+" else "q-construct-text"}" ', 1)


def qcharge(x, y, s, r=13, size=17):
    c, f = (RED, POS_FILL) if s == "+" else (ACC, NEG_FILL)
    cls_t = "q-accent-text" if s == "+" else "q-construct-text"
    return (circle(x, y, r, f, c, 1.8).replace("<circle ", '<circle class="q-badge" ', 1)
            + qtext(x, y + size * 0.42, "+" if s == "+" else "−", size=size, c=c, weight="bold", cls=cls_t))


def qstand(x, ytop, ybot, w=10):
    return rect(x - w / 2, ytop, w, ybot - ytop, "#E9DFC9", MUTED, 1.2).replace("<rect ", '<rect class="q-fill" ', 1) + line(x - 26, ybot, x + 26, ybot, INK, 2.2)


# ---------- Temat 1 ----------

def f_zachowanie():
    b = []
    for k, (title, na, nb) in enumerate([("I · przed przeniesieniem", 4, 4), ("II · po przeniesieniu elektronu", 3, 5)]):
        ox = 30 + k * 450
        b += [panel_title(ox, 34, title)]
        for j, (name, nneg, q) in enumerate([("A", na, "Q_A"), ("B", nb, "Q_B")]):
            x = ox + 20 + j * 200
            b += [rect(x, 90, 150, 100, FILL, INK, 1.6, 6).replace("<rect ", '<rect class="q-fill" ', 1), text(x + 75, 82, name, size=16, weight="bold")]
            for i in range(4):
                b += [qsign(x + 22 + i * 35, 118, "+", 17)]
            for i in range(nneg):
                b += [qsign(x + 22 + i * (106 / max(nneg - 1, 1)) if nneg > 4 else x + 22 + i * 35, 162, "−", 17)]
        if k == 0:
            b += [text(ox + 195, 230, "Q_A = 0,  Q_B = 0", size=16)]
        else:
            b += [qarrow(ox + 140, 64, ox + 250, 64, ACC, 2.2, cls="q-construct"),
                  qtext(ox + 195, 56, "elektron", size=14, c=ACC, cls="q-construct-text"),
                  text(ox + 195, 230, "Q_A = +e,  Q_B = −e", size=16)]
    return dual(svg(900, 250, "".join(b)))


def f_coulomb():
    p = "ecoul"
    xa, xb = 192.0, 418.0
    rch = 17.0
    L = 74.0

    def charge_disk(cx, cy, sgn):
        if sgn == "+":
            fill, stroke, tcol, tcls = _QW, _QO, _QO, "q-accent-text"
        else:
            fill, stroke, tcol, tcls = _QF, _QB, _QB, "q-construct-text"
        return (
            f'<circle class="q-badge" cx="{cx:.1f}" cy="{cy:.1f}" r="{rch:.1f}" fill="{fill}" stroke="{stroke}" stroke-width="1.9"/>'
            + _qtxt(cx, cy + 6.0, "+" if sgn == "+" else "−", "middle", 17.5, tcol, "bold", tcls)
        )

    b = [
        _qpanel(10, 10, 590, 148, "(a) I · ładunki jednoimienne (+, +) — odpychanie"),
        _qpanel(10, 168, 590, 148, "(b) II · ładunki różnoimienne (+, −) — przyciąganie"),
    ]

    rows = [
        (86.0, "+", False),
        (244.0, "−", True),
    ]
    for y, sb, inward in rows:
        b += [
            _qln(46, y, 564, y, _Q_GRID, 1.2, dash="4 3"),
            # Strzałki sił Coulomba F_A i F_B (jednakowe długości, przeciwne zwroty)
        ]
        if inward:
            ax0, ax1 = xa + rch + 3, xa + rch + 3 + L
            bx0, bx1 = xb - rch - 3, xb - rch - 3 - L
        else:
            ax0, ax1 = xa - rch - 3, xa - rch - 3 - L
            bx0, bx1 = xb + rch + 3, xb + rch + 3 + L
        b += [
            _qln(ax0, y, ax1, y, _QO, 2.7, cls="q-accent", arrow="end", prefix=p),
            _qln(bx0, y, bx1, y, _QO, 2.7, cls="q-accent", arrow="end", prefix=p),
            _qtxt((ax0 + ax1) / 2, y - 12, "F_A", "middle", 11.4, _QO, "bold", "q-accent-text", italic=True),
            _qtxt((bx0 + bx1) / 2, y - 12, "F_B", "middle", 11.4, _QO, "bold", "q-accent-text", italic=True),
            charge_disk(xa, y, "+"),
            charge_disk(xb, y, sb),
            _qtxt(xa, y + 34, "A", "middle", 11.6, _Q_INK, "bold"),
            _qtxt(xb, y + 34, "B", "middle", 11.6, _Q_INK, "bold"),
            _qln(xa, y + 39, xa, y + 52, _Q_FRAME, 1.0, dash="2 2"),
            _qln(xb, y + 39, xb, y + 52, _Q_FRAME, 1.0, dash="2 2"),
            _qdim_h(xa, xb, y + 48, "r = 6 cm", p, _Q_MUTED, dy=-6, size=10.2),
        ]

    # Dolny pasek z prawem Coulomba
    b += [
        _qpanel(10, 326, 590, 36),
        _qbadge(22, 332, 184, 24, "F = k·|Q_1·Q_2| / r²", _QF, _QB, _QB, "q-construct-text", 10.4),
        _qtxt(222, 348, "|F_A| = |F_B| = F", "start", 10.6, _QO, "bold", "q-accent-text"),
        _qtxt(332, 348, "(III zasada dynamiki — równe wartości, przeciwne zwroty)", "start", 9.6, _Q_MUTED),
    ]
    return _qsvg(p, 610, 372, "Dwa ładunki A i B w odległości r = 6 cm: odpychanie jednoimiennych i przyciąganie różnoimiennych", b)


def f_skladowe():
    P = S(260, 340, 60)
    b = [grid(P, -3, 5, -1, 5),
         line(*P(-3, 0), P(5, 0)[0] + 14, P(5, 0)[1], INK, 1.4, arrow=True), line(*P(0, -1), P(0, 5)[0], P(0, 5)[1] - 14, INK, 1.4, arrow=True),
         text(P(5, 0)[0] + 20, P(5, 0)[1] + 5, "x [mN]", "start", 13), text(P(0, 5)[0] + 8, P(0, 5)[1] - 22, "y [mN]", "start", 13)]
    for t in range(-3, 6):
        if t:
            b += [text(P(t, 0)[0], P(t, 0)[1] + 18, fmt(t), size=11, c=MUTED)]
    for t in range(-1, 6):
        if t:
            b += [text(P(0, t)[0] - 7, P(0, t)[1] + 4, fmt(t), "end", 11, MUTED)]
    b += [text(P(0, 0)[0] - 7, P(0, 0)[1] + 18, "O", "end", 14, weight="bold")]
    b += [line(*P(2, 4), *P(2, 0), MUTED, 1.2, dash="4 4"), line(*P(2, 4), *P(0, 4), MUTED, 1.2, dash="4 4")]
    b += [qarrow(*P(0, 0), *P(4, 3), ACC, 2.6, cls="q-construct"),
          qarrow(*P(0, 0), *P(-2, 1), ACC, 2.6, cls="q-construct"),
          qarrow(*P(4, 3), *P(2, 4), ACC, 2.2, "7 5", cls="q-construct"),
          qarrow(*P(0, 0), *P(2, 4), GREEN, 3, cls="q-accent")]
    b += [qtext(P(4, 3)[0] + 10, P(4, 3)[1] + 8, "F_1 = (4, 3) mN", "start", 15, ACC, True, cls="q-construct-text"),
          qtext(P(-2, 1)[0] - 8, P(-2, 1)[1] - 8, "F_2 = (−2, 1) mN", "end", 15, ACC, True, cls="q-construct-text"),
          qtext(P(3.1, 3.75)[0] + 6, P(3.1, 3.75)[1] - 10, "F_2", "start", 14, ACC, True, cls="q-construct-text"),
          qtext(P(2, 4)[0] + 4, P(2, 4)[1] - 16, "F_w = (2, 4) mN", "middle", 15, GREEN, True, cls="q-accent-text")]
    return dual(svg(700, 420, "".join(b)))


def f_linie_pola():
    b = []
    s = 45
    for k, (sg, title) in enumerate([("+", "I · ładunek dodatni"), ("−", "II · ładunek ujemny")]):
        cx, cy = 150 + k * 300, 190
        b += [panel_title(20 + k * 300, 34, title),
              circle(cx, cy, s, "none", MUTED, 1, "3 4"), circle(cx, cy, 2 * s, "none", MUTED, 1, "3 4")]
        for i in range(8):
            a = math.radians(45 * i)
            x0, y0 = cx + 0.4 * s * math.cos(a), cy - 0.4 * s * math.sin(a)
            x1, y1 = cx + 2.6 * s * math.cos(a), cy - 2.6 * s * math.sin(a)
            b += [line(x0, y0, x1, y1, INK, 1.5)]
            xm, ym = cx + 1.55 * s * math.cos(a), cy - 1.55 * s * math.sin(a)
            d = 1 if sg == "+" else -1
            b += [arrow(xm - d * 6 * math.cos(a), ym + d * 6 * math.sin(a), xm + d * 6 * math.cos(a), ym - d * 6 * math.sin(a), INK, 1.5)]
        b += [qcharge(cx, cy, sg, 15)]
        a = math.radians(45)
        x0, y0 = cx + 2.1 * s * math.cos(a), cy - 2.1 * s * math.sin(a)
        d = 1 if sg == "+" else -1
        b += [qarrow(x0, y0, x0 + d * 36 * math.cos(a), y0 - d * 36 * math.sin(a), GREEN, 3, cls="q-accent"),
              qtext(x0 + 20, y0 + 22 if sg == "+" else y0 + 10, "E", "start", 16, GREEN, True, cls="q-accent-text")]
    # III: pole jednorodne
    P = S(650, 305, s)
    b += [panel_title(620, 34, "III · pole jednorodne")]
    b += [rect(P(0, 5)[0] - 8, P(0, 5)[1], 8, 5 * s, POS_FILL, RED, 1.6).replace("<rect ", '<rect class="q-badge" ', 1),
          rect(P(5, 5)[0], P(5, 5)[1], 8, 5 * s, NEG_FILL, ACC, 1.6).replace("<rect ", '<rect class="q-badge" ', 1)]
    for i in range(5):
        y = 0.5 + i
        b += [qsign(P(0, y)[0] - 20, P(0, y)[1], "+", 15), qsign(P(5, y)[0] + 20, P(5, y)[1], "−", 15),
              line(*P(0, y), *P(5, y), INK, 1.5), arrow(P(2.3, y)[0], P(2.3, y)[1], P(2.7, y)[0], P(2.7, y)[1], INK, 1.5)]
    b += [qarrow(P(3.3, 3.5)[0], P(3.3, 3.5)[1], P(4.3, 3.5)[0], P(4.3, 3.5)[1], GREEN, 3, cls="q-accent"),
          qtext(P(3.8, 3.5)[0], P(3.8, 3.5)[1] - 10, "E", size=16, c=GREEN, italic=True, cls="q-accent-text")]
    return dual(svg(930, 340, "".join(b)))


def f_sfera():
    p = "esfr"
    ox, oy = 142.0, 172.0
    R = 62.0
    px = 296.0  # punkt P na zewnątrz kuli (r > R)

    b = [
        _qpanel(10, 10, 384, 324, "(a) Pole poza kulą o symetrii sferycznej"),
        _qpanel(408, 10, 192, 324, "(b) Model dla r > R"),

        # Oś pozioma x przez środek O i punkt P
        _qln(28, oy, 378, oy, _Q_GRID, 1.2, arrow="end", prefix=p),
        _qtxt(378, oy - 8, "x", "end", 10.6, _Q_MUTED, "bold", italic=True),
    ]

    # Promieniowe linie pola wokół kuli
    for deg in (45, 90, 135, 180, 225, 270, 315):
        a = math.radians(deg)
        r0, r1 = R + 6, R + 37
        b.append(_qln(
            ox + r0 * math.cos(a), oy - r0 * math.sin(a),
            ox + r1 * math.cos(a), oy - r1 * math.sin(a),
            _Q_MUTED, 1.45, arrow="end", prefix=p,
        ))
    # Linia pola po prawej (zatrzymuje się przed punktem P)
    b.append(_qln(ox + R + 6, oy, ox + R + 37, oy, _Q_MUTED, 1.45, arrow="end", prefix=p))

    # Kula przewodząca/naładowana z miękkim gradientem (w trybie Feynman biała z obrysem)
    b += [
        f'<circle class="q-star-fill" cx="{ox:.1f}" cy="{oy:.1f}" r="{R:.1f}" fill="url(#{p}-sphere)" stroke="{_Q_INK}" stroke-width="1.9"/>',
        f'<circle cx="{ox:.1f}" cy="{oy:.1f}" r="{R - 14:.1f}" fill="none" stroke="{_Q_FRAME}" stroke-width="1.0" stroke-dasharray="3 3"/>',
    ]

    # 12 równomiernie rozłożonych znaków "+" na powierzchni kuli
    for i in range(12):
        a = math.radians(30 * i + 15)
        sx = ox + (R - 11.5) * math.cos(a)
        sy = oy - (R - 11.5) * math.sin(a)
        b.append(_qtxt(sx, sy + 4.2, "+", "middle", 11.6, _QO, "bold", "q-accent-text"))

    # Promień R (kąt 120° — między znakami "+" oraz między liniami pola)
    ra = math.radians(120)
    rx, ry = ox + R * math.cos(ra), oy - R * math.sin(ra)
    b += [
        _qln(ox, oy, rx, ry, _Q_INK, 1.45),
        _qtxt(ox + 0.48 * R * math.cos(ra) - 9, oy - 0.48 * R * math.sin(ra) + 2, "R", "end", 11.6, _Q_INK, "bold", italic=True),
    ]

    # Środek O, punkt P i wektor E w punkcie P
    b += [
        f'<circle class="q-solid" cx="{ox:.1f}" cy="{oy:.1f}" r="3.8" fill="{_Q_INK}"/>',
        _qtxt(ox - 7, oy + 17, "O", "end", 11.6, _Q_INK, "bold"),
        _qln(px + 3, oy, px + 60, oy, _QG, 2.8, cls="q-accent", arrow="end", prefix=p),
        _qtxt(px + 31, oy - 12, "E", "middle", 12.6, _QG, "bold", "q-accent-text", italic=True),
        f'<circle class="q-solid" cx="{px:.1f}" cy="{oy:.1f}" r="4.2" fill="{_Q_INK}"/>',
        _qtxt(px, oy + 18, "P", "middle", 11.6, _Q_INK, "bold"),

        # Linie pomocnicze i wymiar r (od środka O do punktu P)
        _qln(ox, oy + R + 3, ox, 297, _Q_FRAME, 1.0, dash="3 3"),
        _qln(px, oy + 23, px, 297, _Q_FRAME, 1.0, dash="3 3"),
        _qdim_h(ox, px, 292, "r", p, _QB, "q-construct", "q-construct-text", dy=17, size=11.6),
        _qtxt((ox + px) / 2, 285, "od środka O", "middle", 9.0, _Q_MUTED),

        # --- Panel (b): model i wzór ---
        _qtxt(422, 58, "Rozkład równomierny (Q > 0):", "start", 9.3, _Q_MUTED, "bold"),
        _qcard(420, 68, 168, 66, _QF, _QB, 1.0),
        _qtxt(430, 89, "Poza kulą pole jest takie,", "start", 9.4, _Q_INK),
        _qtxt(430, 106, "jakby cały ładunek Q", "start", 9.4, _Q_INK),
        _qtxt(430, 123, "był w środku O.", "start", 9.4, _Q_INK, "bold"),

        _qtxt(422, 162, "Natężenie pola dla r > R:", "start", 9.3, _Q_MUTED, "bold"),
        _qbadge(420, 172, 168, 32, "E = k·|Q| / r²", _QW, _QO, _QO, "q-accent-text", 11.0),

        _qtxt(422, 226, "r to odległość od środka O,", "start", 9.1, _Q_MUTED),
        _qtxt(422, 241, "a nie od powierzchni kuli.", "start", 9.1, _Q_MUTED, "bold"),

        _qln(422, 257, 586, 257, _Q_FRAME, 1.0),
        _qbadge(420, 270, 168, 28, "E ∥ OP, od kuli (Q > 0)", _QGF, _QG, _QG, "q-construct-text", 9.6),
        _qtxt(504, 317, "k = 8,99·10^{9} N·m²/C²", "middle", 9.0, _Q_MUTED),
    ]
    return _qsvg(p, 610, 344, "Kula o promieniu R z równomiernym ładunkiem dodatnim, promieniowe linie pola i wektor E w punkcie P", b)


def sphere_q(cx, cy, r, signs, around=False, side=None):
    out = [circle(cx, cy, r, "url(#sphere-grad)", INK, 1.8)]
    if around:
        for i in range(len(signs)):
            a = math.radians(360 * i / len(signs) + 90)
            out.append(sign(cx + 0.72 * r * math.cos(a), cy - 0.72 * r * math.sin(a), signs[i], 14))
    elif side is not None:
        for i, a in enumerate((-50, -25, 0, 25, 50)):
            aa = math.radians(a + (180 if side < 0 else 0))
            out.append(sign(cx + 0.72 * r * math.cos(aa), cy - 0.72 * r * math.sin(aa), signs[i % len(signs)], 14))
    return "".join(out)


def qsphere_q(cx, cy, r, signs, around=False, side=None):
    out = [circle(cx, cy, r, "url(#sphere-grad)", INK, 1.8).replace("<circle ", '<circle class="q-fill" ', 1)]
    if around:
        for i in range(len(signs)):
            a = math.radians(360 * i / len(signs) + 90)
            out.append(qsign(cx + 0.72 * r * math.cos(a), cy - 0.72 * r * math.sin(a), signs[i], 14))
    elif side is not None:
        for i, a in enumerate((-50, -25, 0, 25, 50)):
            aa = math.radians(a + (180 if side < 0 else 0))
            out.append(qsign(cx + 0.72 * r * math.cos(aa), cy - 0.72 * r * math.sin(aa), signs[i % len(signs)], 14))
    return "".join(out)


def f_indukcja():
    s, r = 42, 42
    b = []
    rows = [("I · kule stykają się, obok pręt ujemny", 2.0, True), ("II · kule rozsunięte przy obecnym pręcie", 4.0, True),
            ("III · pręt usunięty", 4.0, False)]
    for k, (title, dx, rod) in enumerate(rows):
        oy = 110 + k * 190
        P = S(250, oy, s)
        b += [panel_title(20, oy - 74, title)]
        if rod:
            b += [rect(P(-3, 0)[0] - 8, oy - 48, 16, 96, NEG_FILL, ACC, 1.6, 4).replace("<rect ", '<rect class="q-badge" ', 1)]
            for j in range(5):
                b += [qsign(P(-3, 0)[0], oy - 36 + j * 18, "−", 14)]
            b += [text(P(-3, 0)[0], oy + 68, "pręt", size=13, c=MUTED)]
        ax, bx = P(0, 0)[0], P(dx, 0)[0]
        b += [qstand(ax, oy + r, oy + r + 30), qstand(bx, oy + r, oy + r + 30)]
        if k < 2:
            b += [qsphere_q(ax, oy, r, "+", side=-1), qsphere_q(bx, oy, r, "−", side=1)]
        else:
            b += [qsphere_q(ax, oy, r, "++++++", around=True), qsphere_q(bx, oy, r, "−−−−−−", around=True),
                  text(ax, oy - r - 12, "Q_A = +18 nC", size=14), text(bx, oy - r - 12, "Q_B = −18 nC", size=14)]
        b += [text(ax - 32, oy + r + 26, "A", "end", 15, weight="bold"), text(bx + 32, oy + r + 26, "B", "start", 15, weight="bold")]
        if k == 0:
            b += [qarrow(ax + 10, oy - 4, bx - 10, oy - 4, ACC, 2.4, cls="q-construct"),
                  qtext((ax + bx) / 2, oy + r + 22, "elektrony", size=12, c=ACC, cls="q-construct-text")]
    return dual(svg(640, 600, "".join(b)))


def shell(P, hole=True):
    (x0, y0), (x1, y1) = P(0, 4), P(6, 0)
    (i0, j0), (i1, j1) = P(0.4, 3.6), P(5.6, 0.4)
    return rect(x0, y0, x1 - x0, y1 - y0, METAL, INK, 1.6) + rect(i0, j0, i1 - i0, j1 - j0, "#FCFBF8", INK, 1.2)


def qshell(P):
    (x0, y0), (x1, y1) = P(0, 4), P(6, 0)
    (i0, j0), (i1, j1) = P(0.4, 3.6), P(5.6, 0.4)
    return (rect(x0, y0, x1 - x0, y1 - y0, METAL, INK, 1.6).replace("<rect ", '<rect class="q-drg-hatch" ', 1)
            + rect(i0, j0, i1 - i0, j1 - j0, "#FCFBF8", INK, 1.2).replace("<rect ", '<rect class="q-badge" ', 1))


def f_klatka():
    s = 42
    P = S(150, 270, s)
    b = [panel_title(20, 34, "I · powłoka w polu płytki dodatniej")]
    b += [rect(P(-2, 5)[0] - 8, P(-2, 5)[1], 8, 6 * s, POS_FILL, RED, 1.6).replace("<rect ", '<rect class="q-badge" ', 1)]
    for j in range(6):
        b += [qsign(P(-2, 0)[0] - 20, P(-2, 4.6 - j * 0.9)[1], "+", 14)]
    b += [qshell(P)]
    for y in (0.5, 1.25, 2, 2.75, 3.5):
        b += [line(*P(-2, y), *P(0, y), INK, 1.5), arrow(P(-1.2, y)[0], P(-1.2, y)[1], P(-0.8, y)[0], P(-0.8, y)[1], INK, 1.5),
              qsign(P(0.2, y)[0], P(0.2, y)[1], "−", 13), qsign(P(5.8, y)[0], P(5.8, y)[1], "+", 13),
              arrow(*P(6, y), *P(7.4, y), INK, 1.5)]
    for yy, top in ((4.7, True), (-0.7, False)):
        xs, ys = P(-2, yy)
        xe, ye = P(1.5, 4 if top else 0)
        cx, cy = xe, ys
        b += [f'<path d="M{xs:.1f} {ys:.1f} Q{cx:.1f} {cy:.1f} {xe:.1f} {ye:.1f}" fill="none" stroke="{INK}" stroke-width="1.5" marker-end="url(#ar)"/>']
    b += [qtext(P(3, 2)[0], P(3, 2)[1] + 6, "E = 0", size=17, c=GREEN, weight="bold", cls="q-accent-text"),
          text(P(3, 4)[0], P(3, 4)[1] - 10, "metal: E = 0", size=13, c=MUTED)]
    Q = S(600, 270, s)
    b += [panel_title(560, 34, "II · powłoka bez źródła zewnętrznego"), qshell(Q)]
    for i, (x, y) in enumerate([(1.4, 2.8), (3.2, 1.2), (4.6, 2.6)]):
        b += [dot(*Q(x, y), 4.5), text(Q(x, y)[0] + 8, Q(x, y)[1] - 6, f"P_{i + 1}", "start", 14)]
    b += [qtext(Q(3, -0.7)[0], Q(3, -0.7)[1] + 6, "E = 0 we wnęce", size=16, c=GREEN, weight="bold", cls="q-accent-text")]
    return dual(with_hatches(svg(900, 320, "".join(b))))


def f_ostrze():
    p = "eost"
    # Geometria przewodnika w kształcie kropli: dwa okręgi połączone gładkimi stycznymi
    cx1, cy, R1 = 132.0, 166.0, 58.0
    cx2, R2 = 286.0, 9.0
    D = cx2 - cx1
    cos_a = (R1 - R2) / D
    sin_a = math.sqrt(1.0 - cos_a * cos_a)

    # Punkty styczności (górny i dolny na dużym i małym okręgu)
    t1u = (cx1 + R1 * cos_a, cy - R1 * sin_a)
    t1d = (cx1 + R1 * cos_a, cy + R1 * sin_a)
    t2u = (cx2 + R2 * cos_a, cy - R2 * sin_a)
    t2d = (cx2 + R2 * cos_a, cy + R2 * sin_a)

    drop_d = (
        f"M{t1u[0]:.1f} {t1u[1]:.1f} "
        f"A{R1:.1f} {R1:.1f} 0 1 0 {t1d[0]:.1f} {t1d[1]:.1f} "
        f"L{t2d[0]:.1f} {t2d[1]:.1f} "
        f"A{R2:.1f} {R2:.1f} 0 0 0 {t2u[0]:.1f} {t2u[1]:.1f} Z"
    )

    b = [
        _qpanel(10, 10, 396, 318, "(a) Rozkład ładunku i linie pola na przewodniku"),
        _qpanel(420, 10, 180, 318, "(b) Gęstość ładunku i pole"),

        # Korpus metalowego przewodnika
        f'<path class="q-fill" d="{drop_d}" fill="{_QSTONE}" stroke="none"/>',
        f'<path d="{drop_d}" fill="none" stroke="{_Q_INK}" stroke-width="2.0" stroke-linejoin="round"/>',
    ]

    # Rzadziej rozmieszczone znaki "+" i krótsze rzadsze linie pola na części zaokrąglonej
    for deg in (105, 142, 180, 218, 255):
        a = math.radians(deg)
        nx, ny = math.cos(a), -math.sin(a)
        b.append(_qtxt(cx1 + (R1 - 12.5) * nx, cy + (R1 - 12.5) * ny + 4.0, "+", "middle", 11.4, _QO, "bold", "q-accent-text"))
        b.append(_qln(
            cx1 + (R1 + 4) * nx, cy + (R1 + 4) * ny,
            cx1 + (R1 + 30) * nx, cy + (R1 + 30) * ny,
            _QB, 1.35, cls="q-construct", arrow="end", prefix=p,
        ))

    # Gęstniejące znaki "+" i coraz dłuższe linie pola wzdłuż obu zboczy
    # Normalne zewnętrzne do górnej i dolnej stycznej: (cos_a, -sin_a) i (cos_a, +sin_a)
    for f, arrow_len in ((0.28, 30.0), (0.56, 35.0), (0.78, 41.0)):
        for sgn in (-1.0, 1.0):
            px0 = t1u[0] + (t2u[0] - t1u[0]) * f
            py0 = cy + sgn * ((cy - t1u[1]) + (t1u[1] - t2u[1]) * f)
            nx, ny = cos_a, sgn * sin_a
            # Przesunięcie wewnętrzne mniejsze bliżej ostrza (zachowanie luzu)
            d_in = 11.5 if f < 0.7 else 8.6
            b.append(_qtxt(px0 - d_in * nx, py0 - d_in * ny + 3.8, "+", "middle", 10.8, _QO, "bold", "q-accent-text"))
            b.append(_qln(
                px0 + 3.5 * nx, py0 + 3.5 * ny,
                px0 + (3.5 + arrow_len) * nx, py0 + (3.5 + arrow_len) * ny,
                _QB, 1.35 if f < 0.7 else 1.6, cls="q-construct", arrow="end", prefix=p,
            ))

    # Zagęszczone znaki "+" przy samym ostrzu i najdłuższe, gęstsze linie pola
    b.append(_qtxt(cx2 - 12.0, cy + 3.8, "+", "middle", 10.6, _QO, "bold", "q-accent-text"))
    b.append(_qtxt(cx2 - 2.0, cy + 3.6, "+", "middle", 9.8, _QO, "bold", "q-accent-text"))
    for deg in (-46, -22, 0, 22, 46):
        a = math.radians(deg)
        nx, ny = math.cos(a), math.sin(a)
        L_tip = 50.0 if abs(deg) <= 22 else 45.0
        b.append(_qln(
            cx2 + (R2 + 3.5) * nx, cy + (R2 + 3.5) * ny,
            cx2 + (R2 + 3.5 + L_tip) * nx, cy + (R2 + 3.5 + L_tip) * ny,
            _QB, 1.8, cls="q-construct", arrow="end", prefix=p,
        ))

    # Podpisy pod obiema częściami przewodnika
    b += [
        _qtxt(cx1, 294, "część zaokrąglona", "middle", 10.2, _Q_MUTED, "bold"),
        _qtxt(cx2 + 6, 294, "ostrze", "middle", 10.2, _Q_MUTED, "bold"),
        _qtxt(cx2 + 6, 309, "(duża krzywizna)", "middle", 8.8, _Q_MUTED),
        _qtxt(cx1, 309, "(mała krzywizna)", "middle", 8.8, _Q_MUTED),

        # --- Panel (b): wniosek fizyczny ---
        _qcard(432, 52, 156, 62, _QF, _QB, 1.0),
        _qtxt(442, 72, "Część zaokrąglona", "start", 9.5, _QB, "bold", "q-construct-text"),
        _qtxt(442, 89, "• ładunek rzadszy", "start", 9.1, _Q_INK),
        _qtxt(442, 105, "• mniejsze natężenie E", "start", 9.1, _Q_INK),

        _qcard(432, 128, 156, 62, _QW, _QO, 1.0),
        _qtxt(442, 148, "Ostrze", "start", 9.5, _QO, "bold", "q-accent-text"),
        _qtxt(442, 165, "• ładunek gęstszy", "start", 9.1, _Q_INK),
        _qtxt(442, 181, "• większe natężenie E", "start", 9.1, _Q_INK),

        _qln(432, 206, 588, 206, _Q_FRAME, 1.0),
        _qbadge(432, 218, 156, 28, "V = const na powierzchni", _QGF, _QG, _QG, "q-construct-text", 9.2),
        _qtxt(432, 266, "Linie pola wychodzą", "start", 9.0, _Q_MUTED),
        _qtxt(432, 280, "prostopadle do powierzchni.", "start", 9.0, _Q_MUTED),
        _qtxt(432, 300, "Silne pole przy ostrzu może", "start", 8.9, _Q_MUTED),
        _qtxt(432, 314, "jonizować powietrze (ulot).", "start", 8.9, _Q_MUTED),
    ]
    return _qsvg(p, 610, 338, "Naładowany dodatnio przewodnik w kształcie kropli z większą gęstością ładunku i pola przy ostrzu", b)


def f_dielektryk():
    s = 55
    b = []
    for k, title in enumerate(["I · bez pola zewnętrznego", "II · w polu zewnętrznym"]):
        P = S(60 + k * 450, 280, s)
        b += [panel_title(20 + k * 450, 34, title)]
        if k:
            for y in (-0.6, 0.5, 1.5, 2.5, 3.6):
                b += [qarrow(P(-0.6, y)[0], P(-0.6, y)[1], P(6.6, y)[0], P(6.6, y)[1], PALE, 1.6, cls="q-ghost-faint")]
            b += [qtext(P(6.6, 3.6)[0] - 4, P(6.6, 3.6)[1] - 10, "E_zew", "end", 15, ACC, True, cls="q-construct-text")]
        x0, y0 = P(0, 3)
        b += [rect(x0, y0, 6 * s, 3 * s, "#F3EEE3" if not k else "#F3EEE3CC", INK, 1.6, 4).replace("<rect ", '<rect class="q-badge" ', 1)]
        for i in range(3):
            for j in range(2):
                cx, cy = P(1 + 2 * i, 0.7 + 1.6 * j)
                b += [f'<ellipse cx="{cx:.1f}" cy="{cy:.1f}" rx="34" ry="20" fill="#FCFBF8" stroke="{MUTED}" stroke-width="1.2"/>']
                if k == 0:
                    b += [dot(cx, cy, 3, INK), qsign(cx - 10, cy - 1, "+", 13), qsign(cx + 10, cy - 1, "−", 13)]
                else:
                    turn = 75 if (i + j) % 2 else -60
                    spin = ";".join(f"{a} {cx:.1f} {cy:.1f}" for a in (turn, 0, 0, turn))
                    b += ["<g>", qsign(cx - 0.2 * s, cy, "−", 15), qsign(cx + 0.2 * s, cy, "+", 15),
                          f'<animateTransform class="fig-motion" attributeName="transform" type="rotate" values="{spin}" '
                          'keyTimes="0;0.35;0.85;1" dur="5s" repeatCount="indefinite"/></g>']
        if k:
            for j in range(4):
                y = 0.4 + j * 0.75
                b += [qsign(P(0.18, y)[0], P(0.18, y)[1], "−", 14), qsign(P(5.82, y)[0], P(5.82, y)[1], "+", 14)]
            b += [qarrow(*P(4, 1.5), *P(2, 1.5), RED, 2.8, cls="q-accent"),
                  qtext(P(3, 1.5)[0], P(3, 1.5)[1] - 14, "E_pol", size=15, c=RED, italic=True, cls="q-accent-text")]
    return dual(svg(900, 330, "".join(b)))


# ---------- Temat 3 ----------

def f_odchylenie():
    P = S(90, 220, 60)
    b = []
    for x in [0.5 + i for i in range(6)]:
        b += [qline(*P(x, 3), *P(x, -3), PALE, 1.4, cls="q-ghost-faint"),
              qarrow(P(x, 0.9)[0], P(x, 0.9)[1], P(x, 0.4)[0], P(x, 0.4)[1], PALE, 1.4, cls="q-ghost-faint"),
              qarrow(P(x, -2.1)[0], P(x, -2.1)[1], P(x, -2.6)[0], P(x, -2.6)[1], PALE, 1.4, cls="q-ghost-faint")]
    b += [qtext(P(0.9, 3.3)[0], P(0.9, 3.3)[1], "linie pola E", "start", 13, "#5D7A8E", cls="q-construct-text")]
    b += [line(*P(-0.6, 0), P(6.6, 0)[0], P(6.6, 0)[1], INK, 1.3, arrow=True), line(*P(0, -3.2), P(0, 3.3)[0], P(0, 3.3)[1], INK, 1.3, arrow=True),
          text(P(6.6, 0)[0] + 4, P(6.6, 0)[1] + 5, "x", "start", 15, italic=True), text(P(0, 3.3)[0] + 8, P(0, 3.3)[1], "y", "start", 15, italic=True),
          text(P(0, 0)[0] - 8, P(0, 0)[1] + 20, "O", "end", 15, weight="bold")]
    pts_p = [P(x / 20, -(x / 20) ** 2 / 12) for x in range(121)]
    pts_n = [P(x / 20, (x / 20) ** 2 / 12) for x in range(121)]
    b += [qpoly(pts_p, RED, 2.6, cls="q-accent"), qpoly(pts_n, ACC, 2.6, cls="q-construct")]
    b += [qarrow(*P(0, 0), *P(1, 0), GREEN, 3, cls="q-construct"),
          qtext(P(0.45, 0.45)[0], P(0.45, 0.45)[1], "v_A", size=15, c=GREEN, italic=True, cls="q-construct-text")]
    for sg, c, cls_l, cls_t in ((-1, RED, "q-accent", "q-accent-text"), (1, ACC, "q-construct", "q-construct-text")):
        x, y = 3, sg * 9 / 12
        b += [qdot(*P(x, y), 5, c, "q-solid"), qarrow(*P(x, y), *P(x, y + sg * 0.85), c, 2.4, cls=cls_l),
              qarrow(*P(x, y), *P(x + 1.1, y + sg * 0.55), GREEN, 2.4, cls="q-construct"),
              qtext(P(x, y + sg * 0.85)[0] - 8, P(x, y + sg * 0.85)[1] + (14 if sg < 0 else -2), "a", "end", 15, c, True, cls=cls_t),
              qtext(P(x + 1.1, y + sg * 0.55)[0] + 6, P(x + 1.1, y + sg * 0.55)[1] + 5, "v", "start", 15, GREEN, True, cls="q-construct-text")]
    b += [qtext(P(6, -3)[0] + 6, P(6, -3)[1] + 6, "+q", "start", 17, RED, weight="bold", cls="q-accent-text"),
          qtext(P(6, 3)[0] + 6, P(6, 3)[1] + 6, "−q", "start", 17, ACC, weight="bold", cls="q-construct-text")]
    return dual(svg(560, 430, "".join(b)))


def f_ekwipotencjalne():
    P = S(90, 262, 64)
    b = [grid(P, 0, 6, -2, 3, 1)]
    for x, v in zip((0, 2, 4, 6), (30, 20, 10, 0)):
        b += [qline(*P(x, -2), *P(x, 3), GREEN, 1.8, dash="7 5", cls="q-construct"),
              qtext(P(x, 3)[0], P(x, 3)[1] - 24, f"V = {v} V", size=14, c=GREEN, cls="q-construct-text")]
    for y in (-1, 0, 1, 2):
        b += [qarrow(P(-0.4, y)[0], P(-0.4, y)[1], P(6.4, y)[0], P(6.4, y)[1], ACC, 1.6, cls="q-accent")]
    b += [qtext(P(6.45, 2.5)[0], P(6.45, 2.5)[1], "E = 500 N/C", "end", 14, ACC, cls="q-accent-text")]
    A, B, C = P(0, 0), P(4, 2), P(4, -1)
    b += [line(*A, *B, INK, 1.6, dash="5 4"), qline(*A, *P(4, 0), RED, 2.4, cls="q-accent")]
    b += [qtext(P(1, 0)[0], P(1, 0)[1] + 22, "4 cm", size=14, c=RED, cls="q-accent-text")]
    for (x, y), name, dx in ((A, "A", -10), (B, "B", 10), (C, "C", 10)):
        b += [dot(x, y, 5), text(x + dx, y - 9, name, "end" if dx < 0 else "start", 16, weight="bold")]
    for t in range(0, 7):
        b += [text(P(t, -2)[0], P(t, -2)[1] + 18, fmt(t), size=11, c=MUTED)]
    for t in range(-2, 4):
        b += [text(P(-0.5, t)[0] - 6, P(-0.5, t)[1] + 4, fmt(t), "end", 11, MUTED)]
    b += [text(P(6.5, -2)[0], P(6.5, -2)[1] + 36, "x [cm]", "end", 13), text(P(-0.5, 3)[0] - 6, P(-0.5, 3)[1] - 8, "y [cm]", "end", 13)]
    return dual(svg(560, 440, "".join(b)))


def f_praca_wykres():
    a = Axes(80, 320, 480, 260, (0, 6), (0, 5.4))
    b = [qpolygon([a.p(0, 0), a.p(0, 1), a.p(2, 1), a.p(2, 0)], "#D7E4EE", "none", 1.0, "q-drg-hatch"),
         qpolygon([a.p(2, 0), a.p(2, 1), a.p(4, 5), a.p(4, 0)], "#DCE8DF", "none", 1.0, "q-hatch-alt"),
         a.draw(range(7), range(6), "s [cm]", "F [mN]"),
         qpoly([a.p(0, 1), a.p(2, 1), a.p(4, 5), a.p(6, 3)], RED, 2.8, cls="q-accent"),
         line(*a.p(2, 0), *a.p(2, 1), INK, 1, dash="4 3"), line(*a.p(4, 0), *a.p(4, 5), INK, 1, dash="4 3"),
         qtext(*a.p(1, 0.42), "1", size=17, c=ACC, weight="bold", cls="q-construct-text"),
         qtext(*a.p(3.25, 1.2), "2", size=17, c=GREEN, weight="bold", cls="q-accent-text")]
    b += [arrow(*a.p(4.4, 1.6), *a.p(5.8, 1.6), INK, 1.6), text(*a.p(5.1, 1.9), "siła zgodna z ruchem", size=13)]
    return dual(with_hatches(svg(620, 370, "".join(b))))


def f_kondensator():
    p = "ekon"
    x_l, x_r = 132.0, 274.0   # wewnętrzne ścianki okładek (odstęp d = 142 px)
    pw = 18.0
    y_top, y_bot = 68.0, 236.0
    y_mid = (y_top + y_bot) / 2  # 152

    b = [
        _qpanel(10, 10, 384, 336, "(a) Kondensator płaski — pole między okładkami"),
        _qpanel(408, 10, 192, 336, "(b) Natężenie pola"),

        # Przewody doprowadzające napięcie U z zaciskami
        _qln(58, y_mid, x_l - pw, y_mid, _Q_INK, 1.6),
        _qln(x_r + pw, y_mid, 348, y_mid, _Q_INK, 1.6),
        f'<circle cx="54" cy="{y_mid:.1f}" r="4.0" fill="{_Q_PAPER}" stroke="{_QO}" stroke-width="1.6" class="q-badge"/>',
        f'<circle cx="352" cy="{y_mid:.1f}" r="4.0" fill="{_Q_PAPER}" stroke="{_QB}" stroke-width="1.6" class="q-badge"/>',
        _qtxt(54, y_mid - 11, "+", "middle", 12.2, _QO, "bold", "q-accent-text"),
        _qtxt(352, y_mid - 11, "−", "middle", 12.2, _QB, "bold", "q-construct-text"),

        # Okładka dodatnia (lewa) i ujemna (prawa)
        f'<rect class="q-badge" x="{x_l - pw:.1f}" y="{y_top:.1f}" width="{pw:.1f}" height="{y_bot - y_top:.1f}" rx="2" fill="{_QW}" stroke="{_QO}" stroke-width="1.7"/>',
        f'<rect class="q-badge" x="{x_r:.1f}" y="{y_top:.1f}" width="{pw:.1f}" height="{y_bot - y_top:.1f}" rx="2" fill="{_QF}" stroke="{_QB}" stroke-width="1.7"/>',
    ]

    # Znaki "+" i "−" równomiernie wewnątrz okładek
    for i in range(6):
        sy = y_top + 16.0 + i * ((y_bot - y_top - 32.0) / 5.0)
        b.append(_qtxt(x_l - pw / 2, sy + 4.4, "+", "middle", 11.8, _QO, "bold", "q-accent-text"))
        b.append(_qtxt(x_r + pw / 2, sy + 4.4, "−", "middle", 11.8, _QB, "bold", "q-construct-text"))

    # Równoległe linie pola jednorodnego (z wolnym kanałem na wektor E w środku)
    for ly in (92.0, 122.0, 182.0, 212.0):
        b.append(_qln(x_l + 4, ly, (x_l + x_r) / 2 + 5, ly, _Q_MUTED, 1.35, arrow="end", prefix=p))
        b.append(_qln((x_l + x_r) / 2 + 5, ly, x_r - 4, ly, _Q_MUTED, 1.35))

    # Zakrzywione linie pola przy górnym i dolnym brzegu
    for y0, bend in ((y_top + 1, -1.0), (y_bot - 1, 1.0)):
        cy = y0 + bend * 38.0
        mx = (x_l + x_r) / 2
        b.append(
            f'<path d="M{x_l - 4:.1f} {y0:.1f} Q{mx:.1f} {cy:.1f} {x_r + 4:.1f} {y0:.1f}" '
            f'fill="none" stroke="{_Q_MUTED}" stroke-width="1.2" stroke-dasharray="5 3" marker-end="url(#{p}-arrow)"/>'
        )
        b.append(_qln(mx - 6, y0 + bend * 19.0, mx + 6, y0 + bend * 19.0, _Q_MUTED, 1.2, arrow="end", prefix=p))

    # Wyróżniony wektor E w środku (wolny pas y = 152)
    b += [
        _qln(166, y_mid, 240, y_mid, _QG, 3.0, cls="q-accent", arrow="end", prefix=p),
        _qtxt(203, y_mid - 11, "E", "middle", 13.0, _QG, "bold", "q-accent-text", italic=True),

        # Wymiar d = 3 cm oraz podpis napięcia U = 120 V
        _qln(x_l, y_bot + 4, x_l, 291, _Q_FRAME, 1.0, dash="3 3"),
        _qln(x_r, y_bot + 4, x_r, 291, _Q_FRAME, 1.0, dash="3 3"),
        _qdim_h(x_l, x_r, 286, "d = 3 cm", p, _Q_INK, dy=16, size=10.6),
        _qbadge(146, 311, 114, 24, "U = 120 V", _QSTONE, _Q_FRAME, _Q_INK, "", 10.2),

        # --- Panel (b): wzór i obliczenie ---
        _qtxt(422, 58, "Dane z rysunku:", "start", 9.3, _Q_MUTED, "bold"),
        _qtxt(422, 78, "d = 3 cm = 0,030 m", "start", 9.8, _Q_INK),
        _qtxt(422, 97, "U = 120 V", "start", 9.8, _Q_INK),

        _qln(422, 113, 586, 113, _Q_FRAME, 1.0),
        _qtxt(422, 134, "Pole jednorodne między płytami:", "start", 9.2, _Q_MUTED, "bold"),
        _qbadge(420, 144, 168, 30, "E = |U| / d", _QF, _QB, _QB, "q-construct-text", 11.0),
        _qtxt(504, 193, "E = 120 / 0,030 V/m", "middle", 9.6, _Q_INK),
        _qbadge(420, 204, 168, 30, "E = 4,0 kV/m", _QW, _QO, _QO, "q-accent-text", 10.8),
        _qtxt(504, 249, "(4000 V/m)", "middle", 9.0, _Q_MUTED),

        _qln(422, 265, 586, 265, _Q_FRAME, 1.0),
        _qcard(420, 276, 168, 42, _QGF, _QG, 1.0),
        _qtxt(504, 294, "zwrot E: od + do −", "middle", 9.5, _QG, "bold", "q-construct-text"),
        _qtxt(504, 310, "przy brzegach: łuki", "middle", 8.9, _Q_MUTED),
    ]
    return _qsvg(p, 610, 356, "Kondensator płaski: płyta dodatnia po lewej, ujemna po prawej, d = 3 cm, U = 120 V, pole E = 4,0 kV/m", b)


# ---------- Wiązki ----------

def e01():
    s = 400  # px na metr
    b = []
    for k in range(2):
        P = S(200 + k * 520, 220, s)
        b += [panel_title(20 + k * 520, 30, "I · ładunki A i B" if k == 0 else "II · dodany ładunek C")]
        b += [grid(P, -0.4, 0.7, -0.3, 0.4, 0.1),
              line(*P(-0.4, 0), P(0.7, 0)[0] + 12, P(0.7, 0)[1], INK, 1.3, arrow=True),
              line(*P(0, -0.3), P(0, 0.4)[0], P(0, 0.4)[1] - 12, INK, 1.3, arrow=True),
              text(P(0.7, 0)[0] + 10, P(0.7, 0)[1] + 20, "x [m]", "end", 13), text(P(0, 0.4)[0] + 8, P(0, 0.4)[1] - 4, "y [m]", "start", 13)]
        for t in (-0.4, -0.2, 0.2, 0.4, 0.6):
            b += [text(P(t, -0.3)[0], P(t, -0.3)[1] + 16, fmt(t), size=11, c=MUTED)]
        for t in (-0.2, 0.2, 0.4):
            b += [text(P(-0.4, t)[0] - 5, P(-0.4, t)[1] + 4, fmt(t), "end", 11, MUTED)]
        b += [charge(*P(-0.3, 0), "+", 14), text(P(-0.3, 0)[0], P(-0.3, 0)[1] - 22, "A: +30 nC", size=13, c=RED, weight="bold"),
              charge(*P(0, 0.3), "−", 14), text(P(0, 0.3)[0] + 20, P(0, 0.3)[1] + 5, "B: −40 nC", "start", 13, ACC, weight="bold"),
              circle(*P(0, 0), 5, "#FCFBF8", INK, 1.8), text(P(0, 0)[0] + 8, P(0, 0)[1] + 18, "O", "start", 14, weight="bold"),
              hdim(P(-0.3, 0)[0] + 16, P(0, 0)[0] - 6, P(0, -0.08)[1], "0,30 m", 12, MUTED, dy=16),
              vdim(P(-0.08, 0)[0], P(0, 0.3)[1] + 16, P(0, 0)[1] - 6, "0,30 m", -1, 12, MUTED)]
        if k == 0:
            b += [text(P(0.3, -0.22)[0], P(0.3, -0.22)[1], "O: miejsce ładunku próbnego w 1.1", size=12, c=MUTED)]
        else:
            b += [charge(*P(0.6, 0), "+", 14), text(P(0.6, 0)[0], P(0.6, 0)[1] - 22, "C: +120 nC", size=13, c=RED, weight="bold"),
                  hdim(P(0, 0)[0] + 6, P(0.6, 0)[0] - 16, P(0, -0.16)[1], "0,60 m", 12, MUTED, dy=16)]
    return svg(1040, 380, "".join(b))


def e02():
    s = 40
    P = S(230, 330, s)
    b = [panel_title(20, 30, "I · metalowa czasza nad kulką")]
    cx, cy = P(0, 5)
    r = 3 * s
    th = 0.35 * s
    b += [f'<path d="M{cx - r:.1f} {cy:.1f} A{r:.1f} {r:.1f} 0 0 0 {cx + r:.1f} {cy:.1f} L{cx + r - th:.1f} {cy:.1f} '
          f'A{r - th:.1f} {r - th:.1f} 0 0 1 {cx - r + th:.1f} {cy:.1f} Z" fill="{METAL}" stroke="{INK}" stroke-width="1.6"/>']
    hx = cx + r - th / 2
    b += [line(hx, cy, hx + 70, cy, INK, 1.6), rect(hx + 64, cy - 6, 12, P(0, -0.4)[1] - cy + 6, "#E9DFC9", MUTED, 1.2),
          line(hx + 40, P(0, -0.4)[1], hx + 100, P(0, -0.4)[1], INK, 2.2), text(hx + 84, cy - 14, "izolujący uchwyt", "start", 12, MUTED)]
    b += [line(*P(0, -0.8), *P(0, 6.2), MUTED, 1, dash="4 4"), text(P(0, 6.2)[0] + 6, P(0, 6.2)[1] + 4, "oś symetrii", "start", 12, MUTED),
          charge(*P(0, 0), "−", 12, 15), text(P(0, 0)[0] + 18, P(0, 0)[1] + 5, "kulka", "start", 14)]
    Q = S(700, 300, 500)  # 1 cm na rysunku = 0,10 m
    b += [panel_title(560, 30, "II · model z dwoma ładunkami punktowymi"),
          line(*Q(0, -0.05), Q(0, 0.48)[0], Q(0, 0.48)[1], INK, 1.3, arrow=True), text(Q(0, 0.48)[0] + 8, Q(0, 0.48)[1] + 4, "y", "start", 15, italic=True),
          charge(*Q(0, 0), "−", 13), text(Q(0, 0)[0] + 20, Q(0, 0)[1] + 5, "−q (y = 0)", "start", 13, ACC),
          charge(*Q(0, 0.2), "+", 13), text(Q(0, 0.2)[0] + 20, Q(0, 0.2)[1] + 5, "+8 nC (y = 0,20 m)", "start", 13, RED),
          charge(*Q(0, 0.4), "−", 13), text(Q(0, 0.4)[0] + 20, Q(0, 0.4)[1] + 5, "−Q (y = 0,40 m)", "start", 13, ACC),
          vdim(Q(-0.08, 0)[0], Q(0, 0.2)[1] + 14, Q(0, 0)[1] - 14, "0,20 m", -1, 12, MUTED),
          vdim(Q(-0.2, 0)[0], Q(0, 0.4)[1] + 14, Q(0, 0)[1] - 14, "0,40 m", -1, 12, MUTED)]
    return svg(1000, 360, "".join(b))


def e03():
    b = [panel_title(20, 30, "I · mikrocząstka w polu jednorodnym")]
    u = 15
    x0, y0 = 75, 70
    b += [rect(x0, y0 - 8, 13 * u, 8, POS_FILL, RED, 1.4), rect(x0, y0 + 16 * u, 13 * u, 8, NEG_FILL, ACC, 1.4)]
    for i in range(6):
        b += [sign(x0 + 12 + i * 34, y0 - 18, "+", 13), sign(x0 + 12 + i * 34, y0 + 16 * u + 20, "−", 13)]
    for i in range(1, 6):
        x = x0 + i * 13 * u / 6
        b += [line(x, y0, x, y0 + 16 * u, PALE, 1.4), arrow(x, y0 + 5 * u, x, y0 + 6.5 * u, PALE, 1.4), arrow(x, y0 + 11 * u, x, y0 + 12.5 * u, PALE, 1.4)]
    b += [text(x0 + 13 * u + 8, y0 + 8 * u - 10, "E", "start", 15, ACC, True), arrow(x0 + 13 * u + 12, y0 + 8 * u - 4, x0 + 13 * u + 12, y0 + 8 * u + 24, ACC, 2)]
    b += [dot(x0, y0 + 8 * u, 5), text(x0 - 4, y0 + 8 * u + 24, "A", "end", 15, weight="bold"),
          dot(x0 + 13 * u, y0 + 6 * u, 5), text(x0 + 13 * u - 8, y0 + 6 * u - 8, "B", "end", 15, weight="bold"),
          arrow(x0 - 46, y0 + 8 * u, x0 - 12, y0 + 8 * u, GREEN, 2.4)]
    g = 24
    gx, gy = 330, 340  # lewy dolny róg siatki
    G = S(gx, gy, g)
    b += [grid(G, 0, 15, 0, 12, 1), dot(*G(1, 2), 5), text(G(1, 2)[0] - 8, G(1, 2)[1] + 18, "B", "end", 15, weight="bold")]
    b += [arrow(*G(1, 10), *G(13, 10), ACC, 2.8), text(G(7, 10)[0], G(7, 10)[1] - 10, "p_A", size=15, c=ACC, italic=True),
          text(G(15, 12)[0], G(15, 12)[1] - 10, "1 kratka = 1 nN·s", "end", 13, MUTED),
          arrow(G(15, 0)[0] + 20, G(15, 0)[1], G(15, 0)[0] + 20, G(15, 0)[1] - 40, INK, 1.4), text(G(15, 0)[0] + 26, G(15, 0)[1] - 34, "y", "start", 14, italic=True)]
    oy = 420
    b += [panel_title(20, oy, "II · odpychające się kulki")]
    for k, (rr, name) in enumerate(((0.10, "A"), (0.30, "B"))):
        y = oy + 60 + k * 70
        R = S(60, y, 1000)
        b += [line(*R(0, 0), R(0.34, 0)[0], R(0.34, 0)[1], INK, 1.2, arrow=True), text(R(0.34, 0)[0], R(0.34, 0)[1] + 18, "r", "end", 14, italic=True),
              charge(*R(0, 0), "+", 11, 14), charge(*R(rr, 0), "+", 11, 14), text(R(rr, 0)[0], R(rr, 0)[1] - 18, f"{name}: r = {fmt(rr)}0 m", size=13)]
    b += [text(60, oy + 190, "kulka po lewej nieruchoma", "start", 12, MUTED)]
    a = Axes(500, oy + 230, 450, 190, (10, 31), (0, 0.65))
    b += [a.draw([10 + 2 * i for i in range(11)], [0.1 * i for i in range(7)], "r [cm]", "F [mN]")]
    for t in [0.05 + 0.1 * i for i in range(6)]:
        _, y = a.p(10, t)
        b += [line(a.x0, y, a.x0 + a.w, y, "#EEE9DE", 1)]
    b += [poly([a.p(10 + i / 10, 60 / (10 + i / 10) ** 2) for i in range(201)], RED, 2.6)]
    for rr, name in ((10, "A"), (30, "B")):
        x, y = a.p(rr, 60 / rr ** 2)
        b += [dot(x, y, 5, RED), text(x + (10 if rr == 10 else -4), y - (8 if rr == 10 else 26), name, "start" if rr == 10 else "middle", 15, RED, weight="bold")]
    return svg(1000, 680, "".join(b))


# ---------- Ruch na planszach (SMIL) ----------

ACCEL = 'keyPoints="0;0.0625;0.25;0.5625;1" keyTimes="0;0.25;0.5;0.75;1" calcMode="linear"'


def mover(path, dur, sg="+", r=7, begin=0.0, extra=""):
    """Ładunek (+ lub −) poruszający się po ścieżce; bez znaku, gdy r < 6."""
    c = RED if sg == "+" else ACC
    label = ""
    if r >= 6:
        label = f'<text y="{r * 0.55:.1f}" text-anchor="middle" font-size="{r * 1.7:.0f}" font-weight="bold" fill="#FFFFFF" stroke="none">{"+" if sg == "+" else "−"}</text>'
    return (f'<g class="fig-motion"><circle r="{r}" fill="{c}" stroke="none"/>{label}'
            f'<animateMotion path="{path}" dur="{dur}s" begin="-{begin:.2f}s" repeatCount="indefinite" {extra}/></g>')


def seg(x0, y0, x1, y1):
    return f"M{x0:.1f} {y0:.1f}L{x1:.1f} {y1:.1f}"


def by_time(pts):
    """Ścieżka przez punkty osiągane w równych odstępach czasu."""
    d = [0.0]
    for a, b in zip(pts, pts[1:]):
        d.append(d[-1] + math.dist(a, b))
    path = "M" + "L".join("%.1f %.1f" % q for q in pts)
    kp = ";".join(f"{v / d[-1]:.4f}" for v in d)
    kt = ";".join(f"{i / (len(pts) - 1):.4f}" for i in range(len(pts)))
    return path, f'keyPoints="{kp}" keyTimes="{kt}" calcMode="linear"'


def along_arrows(src, color, dur, r=3.5):
    """Kropka biegnąca wzdłuż każdej strzałki w podanym kolorze."""
    out = []
    for tag in re.findall(r"<line [^>]*>", src):
        if "marker-end" not in tag or f'stroke="{color}"' not in tag:
            continue
        v = {k: float(x) for k, x in re.findall(r' (x1|y1|x2|y2)="([-0-9.]+)"', tag)}
        out.append(mover(seg(v["x1"], v["y1"], v["x2"], v["y2"]), dur, r=r))
    return "".join(out)


def m_zachowanie(src):
    return mover(seg(620, 64, 730, 64), 2.4, "−", 8)


def m_coulomb(src):
    out = []
    for y, a, b in ((86, (172, 98), (438, 512)), (244, (212, 286), (398, 324))):
        for x0, x1 in (a, b):
            out.append(f'<line class="fig-motion" x1="{x0}" y1="{y}" x2="{x1}" y2="{y}" stroke="{_QO}" stroke-width="9" stroke-linecap="round" opacity="0.1">'
                       '<animate attributeName="opacity" values="0;0.38;0" dur="1.8s" repeatCount="indefinite"/></line>')
    return "".join(out)


def m_skladowe(src):
    return (f'<g class="fig-motion" opacity="0.6">{arrow(260, 340, 140, 280, ACC, 4)}'
            '<animateTransform attributeName="transform" type="translate" values="0 0;0 0;240 -180;240 -180" '
            'keyTimes="0;0.15;0.65;1" dur="4.5s" repeatCount="indefinite"/></g>')


def m_linie(src):
    out = []
    for cx, d in ((150, 1), (450, -1)):
        for i in range(8):
            c, s_ = math.cos(math.radians(45 * i)), math.sin(math.radians(45 * i))
            a, b = (cx + 18 * c, 190 - 18 * s_), (cx + 117 * c, 190 - 117 * s_)
            if d < 0:
                a, b = b, a
            out.append(mover(seg(*a, *b), 2.4, r=3.5))
    for i in range(5):
        y = 305 - 45 * (0.5 + i)
        out.append(mover(seg(650, y, 875, y), 2.6, r=4, begin=0.3 * i))
    return "".join(out)


def m_sfera(src):
    return along_arrows(src, _Q_MUTED, 1.6)


def m_indukcja(src):
    return "".join(mover(seg(258, 106, 326, 106), 1.8, "−", 6, begin=0.6 * i) for i in range(3))


def m_klatka(src):
    out = []
    for i, y in enumerate((0.5, 1.25, 2, 2.75, 3.5)):
        py = 270 - 42 * y
        out.append(mover(seg(66, py, 148, py), 1.8, r=3.5, begin=0.25 * i))
        out.append(mover(seg(404, py, 461, py), 1.3, r=3.5, begin=0.25 * i))
    return "".join(out)


def m_ostrze(src):
    return along_arrows(src, _QB, 1.5)


def m_odchylenie(src):
    P = S(90, 220, 60)
    out = []
    for sg, k in (("+", -1), ("−", 1)):
        path, timing = by_time([P(i / 2, k * (i / 2) ** 2 / 12) for i in range(13)])
        out.append(mover(path, 3.2, sg, 8, extra=timing))
    return "".join(out)


def m_ekwipotencjalne(src):
    return mover(seg(90, 262, 474, 262), 3.2, "+", 8, extra=ACCEL)


def m_praca(src):
    a = Axes(80, 320, 480, 260, (0, 6), (0, 5.4))
    force = lambda x: 1 if x <= 2 else (1 + 2 * (x - 2) if x <= 4 else 5 - (x - 4))
    path, timing = by_time([a.p(i / 2, force(i / 2)) for i in range(13)])
    x0, y0 = a.p(0, 0)
    x1, _ = a.p(6, 0)
    _, top = a.p(0, 5.4)
    cursor = (f'<line class="fig-motion" x1="{x0:.1f}" y1="{y0:.1f}" x2="{x0:.1f}" y2="{top:.1f}" stroke="{MUTED}" stroke-width="1.4" stroke-dasharray="3 3">'
              + "".join(f'<animate attributeName="{n}" values="{x0:.1f};{x1:.1f}" dur="5s" repeatCount="indefinite"/>' for n in ("x1", "x2"))
              + "</line>")
    return cursor + mover(path, 5, "+", 5, extra=timing)


def m_kondensator(src):
    return mover(seg(140, 167, 266, 167), 2.4, "+", 8, extra=ACCEL)


MOTION = {
    "e-zachowanie-ladunku": m_zachowanie, "e-coulomb": m_coulomb, "e-skladowe-sily": m_skladowe,
    "e-linie-pola": m_linie, "e-sfera": m_sfera, "e-indukcja-rozdzielenie": m_indukcja,
    "e-klatka-faradaya": m_klatka, "e-ostrze": m_ostrze, "e-odchylenie": m_odchylenie,
    "e-ekwipotencjalne": m_ekwipotencjalne, "e-praca-wykres": m_praca, "e-kondensator": m_kondensator,
}


def animated(key, src):
    if key not in MOTION:
        return src
    head, tail = src.rsplit("</svg>", 1)
    return head + MOTION[key](src) + "</svg>" + tail


FIGURES = {
    "e-zachowanie-ladunku": f_zachowanie, "e-coulomb": f_coulomb, "e-skladowe-sily": f_skladowe,
    "e-linie-pola": f_linie_pola, "e-sfera": f_sfera, "e-indukcja-rozdzielenie": f_indukcja,
    "e-klatka-faradaya": f_klatka, "e-ostrze": f_ostrze, "e-dielektryk": f_dielektryk,
    "e-odchylenie": f_odchylenie, "e-ekwipotencjalne": f_ekwipotencjalne, "e-praca-wykres": f_praca_wykres,
    "e-kondensator": f_kondensator,
}
ASSETS = {"e01": e01, "e02": e02, "e03": e03}

if __name__ == "__main__":
    for key, fn in FIGURES.items():
        (ROOT / "src" / "figures" / f"{key}.svg").write_text(animated(key, fn()), encoding="utf8")
    for key, fn in ASSETS.items():
        (ROOT / "src" / "assets" / f"{key}.svg").write_text(fn(), encoding="utf8")
    print(len(FIGURES), "rysunków,", len(ASSETS), "ilustracji wiązek")
