"""Rysuje schematy SVG do wstępów i lekcji o pracy (src/figures/*.svg)."""
import math
import re
import random
from pathlib import Path

OUT = Path(__file__).resolve().parents[1] / "src" / "figures"
INK, ACC, GREEN, GRID, FILL = "#171614", "#1B4D6E", "#235C46", "#DDD6C9", "#EFEAE0"
HEAT, METAL, PAPER = "#B83B24", "#C9C0B1", "#FCFBF8"
FONT = 'font-family="Georgia,serif"'


def svg(w, h, body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img" '
            f'font-size="15" {FONT} fill="{INK}">'
            '<defs>'
            '<marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">'
            '<path d="M0 0.8L9.5 5L0 9.2L2.2 5z" fill="context-stroke"/></marker>'
            '<pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'
            '<line x1="0" y1="0" x2="0" y2="7" stroke="#A89F90" stroke-width="1"/></pattern>'
            '<radialGradient id="sphere-grad" cx="35%" cy="32%" r="68%">'
            '<stop offset="0%" stop-color="#FCFBF8"/><stop offset="55%" stop-color="#EAE3D5"/><stop offset="100%" stop-color="#CFC6B4"/></radialGradient>'
            '</defs>' + body + "</svg>")


def line(x1, y1, x2, y2, c=INK, w=1.6, arrow=False, dash=""):
    return (f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{c}" stroke-width="{w}"'
            + (f' stroke-dasharray="{dash}"' if dash else "") + (' marker-end="url(#ar)"' if arrow else "") + "/>")


SUB = re.compile(r"_\{([^}]+)\}|_([A-Za-z0-9ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]+)")


def text(x, y, s, anchor="middle", size=15, c=INK, italic=False, weight=""):
    size = round(size * 1.2, 1)
    s = SUB.sub(lambda m: f'<tspan baseline-shift="sub" font-size="72%">{m.group(1) or m.group(2)}</tspan>', s)
    return (f'<text x="{x:.1f}" y="{y:.1f}" text-anchor="{anchor}" font-size="{size}" fill="{c}"'
            + (' font-style="italic"' if italic else "") + (f' font-weight="{weight}"' if weight else "") + f">{s}</text>")


def rect(x, y, w, h, fill="none", c=INK, sw=1.6, rx=0, dash=""):
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" stroke="{c}" stroke-width="{sw}"'
            + (f' stroke-dasharray="{dash}"' if dash else "") + "/>")


class Axes:
    def __init__(self, x0, y0, w, h, xlim, ylim):
        self.x0, self.y0, self.w, self.h, self.xlim, self.ylim = x0, y0, w, h, xlim, ylim

    def p(self, x, y):
        return (self.x0 + (x - self.xlim[0]) / (self.xlim[1] - self.xlim[0]) * self.w,
                self.y0 - (y - self.ylim[0]) / (self.ylim[1] - self.ylim[0]) * self.h)

    def draw(self, xticks, yticks, xlabel, ylabel):
        out = []
        for t in xticks:
            x, _ = self.p(t, self.ylim[0])
            out += [line(x, self.y0, x, self.y0 - self.h, GRID, 1), text(x, self.y0 + 19, fmt(t), size=13)]
        for t in yticks:
            _, y = self.p(self.xlim[0], t)
            out += [line(self.x0, y, self.x0 + self.w, y, GRID, 1), text(self.x0 - 8, y + 4, fmt(t), "end", 13)]
        out += [line(self.x0, self.y0, self.x0 + self.w + 14, self.y0, arrow=True),
                line(self.x0, self.y0, self.x0, self.y0 - self.h - 14, arrow=True),
                text(self.x0 + self.w + 14, self.y0 - 9, xlabel, "end", 14, italic=False),
                text(self.x0 + 6, self.y0 - self.h - 16, ylabel, "start", 14)]
        return "".join(out)


def fmt(t):
    return f"{t:g}".replace(".", ",")


def scatter(rnd, x0, y0, w, h, cols, rows, jitter=0.3):
    pts = []
    for r in range(rows):
        for c in range(cols):
            pts.append((x0 + (c + 0.5 + (rnd.random() - 0.5) * jitter * 2) * w / cols,
                        y0 + (r + 0.5 + (rnd.random() - 0.5) * jitter * 2) * h / rows))
    return pts


def qline(x1, y1, x2, y2, c=INK, w=1.6, arrow=False, dash="", cls="q-construct"):
    return line(x1, y1, x2, y2, c, w, arrow, dash).replace("<line ", f'<line class="{cls}" ', 1)


def qtext(x, y, s, anchor="middle", size=15, c=INK, italic=False, weight="", cls="q-construct-text"):
    return text(x, y, s, anchor, size, c, italic, weight).replace("<text ", f'<text class="{cls}" ', 1)


def qrect(x, y, w, h, fill="none", c=INK, sw=1.6, rx=0, dash="", cls="q-fill"):
    return rect(x, y, w, h, fill, c, sw, rx, dash).replace("<rect ", f'<rect class="{cls}" ', 1)


def dual_svg(w, h, body, hatches=False):
    out = svg(w, h, body).replace("<svg ", '<svg data-dual-style="quanta" ', 1)
    if hatches:
        pat = (
            '<pattern id="drg-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'
            '<line x1="0" y1="0" x2="0" y2="7" stroke="#171614" stroke-width="1.1" stroke-opacity="0.32"/></pattern>'
            '<pattern id="hatch-alt" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">'
            '<line x1="0" y1="0" x2="0" y2="7" stroke="#171614" stroke-width="1.1" stroke-opacity="0.38"/></pattern>'
        )
        out = out.replace("</defs>", pat + "</defs>", 1)
    return out


def cylinder(x, y, w, h, piston_y, prev_y=None, n=12, seed=1, label=None):
    out = [f'<path d="M{x} {y}V{y + h}H{x + w}V{y}" fill="none" stroke="{INK}" stroke-width="2.2"/>',
           rect(x + 2, piston_y, w - 4, 12, "url(#hatch)", INK, 1.4)]
    if prev_y is not None:
        out.append(qline(x + 2, prev_y + 6, x + w - 2, prev_y + 6, ACC, 1.6, dash="6 4", cls="q-construct"))
    rnd = random.Random(seed)
    top = max(piston_y, prev_y or 0) + 22
    for cx, cy in scatter(rnd, x + 8, top, w - 16, y + h - top - 8, 4, 3):
        out.append(f'<circle class="q-accent-text" cx="{cx:.1f}" cy="{cy:.1f}" r="3.2" fill="{HEAT}"/>')
    if label:
        out.append(text(x + w / 2, y + h + 22, label, size=14))
    return "".join(out)


def f_cylinders():
    b = []
    b.append(cylinder(60, 40, 110, 170, 110, prev_y=70, seed=2, label="A: tłok w dół"))
    b.append(qline(115, 84, 115, 104, ACC, 2, arrow=True, cls="q-construct"))
    b.append(qline(205, 140, 178, 140, GREEN, 2.4, arrow=True, cls="q-accent"))
    b.append(qtext(212, 136, "energia", "start", 13, GREEN, cls="q-accent-text"))
    b.append(qtext(212, 152, "do gazu", "start", 13, GREEN, cls="q-accent-text"))
    b.append(cylinder(330, 40, 110, 170, 70, prev_y=110, seed=3, label="B: tłok w górę"))
    b.append(qline(385, 104, 385, 84, ACC, 2, arrow=True, cls="q-construct"))
    b.append(qline(446, 140, 474, 140, GREEN, 2.4, arrow=True, cls="q-accent"))
    b.append(qtext(480, 136, "energia", "start", 13, GREEN, cls="q-accent-text"))
    b.append(qtext(480, 152, "od gazu", "start", 13, GREEN, cls="q-accent-text"))
    return dual_svg(560, 240, "".join(b))


def f_t3_tlok():
    from mech_figures import (
        _Q_PAPER, _Q_INK, _Q_MUTED, _Q_FRAME,
        _QB, _QF, _QO, _QW, _QG, _QGF, _QSTONE,
        _qsvg, _qpanel, _qtxt, _qln, _qbadge, _qcard, _qdim_v,
    )
    p = "t3t"
    # Cylinder (wewnętrzny prześwit x = 112..250, dno y = 268)
    xi0, xi1 = 112.0, 250.0
    wt = 10.0
    y_top, y_floor = 80.0, 270.0
    y_p1 = 216.0   # początkowa dolna powierzchnia tłoka
    y_p2 = 146.0   # końcowa dolna powierzchnia tłoka (h = 70 px)
    ph = 14.0      # grubość tłoka
    cx = (xi0 + xi1) / 2

    # Punkty cząsteczek gazu pod tłokiem
    gas_pts = [
        (128, 236), (156, 228), (186, 237), (218, 229), (236, 243),
        (136, 256), (168, 252), (198, 258), (228, 257), (152, 242),
    ]

    b = [
        _qpanel(10, 10, 360, 314, "(a) Cylinder z tłokiem i ciężarkiem"),
        _qpanel(384, 10, 216, 314, "(b) Praca gazu (p = const)"),

        # Gaz (obszar początkowy) + przyrost objętości ΔV = S·h (kreskowany w Feynman)
        f'<rect class="q-fill" x="{xi0:.1f}" y="{y_p1:.1f}" width="{xi1 - xi0:.1f}" height="{y_floor - y_p1:.1f}" fill="{_QW}" stroke="none"/>',
        f'<rect class="q-fill" x="{xi0:.1f}" y="{y_p2:.1f}" width="{xi1 - xi0:.1f}" height="{y_p1 - y_p2:.1f}" fill="{_QF}" stroke="none"/>',
        f'<rect class="q-hatch-alt" x="{xi0:.1f}" y="{y_p2:.1f}" width="{xi1 - xi0:.1f}" height="{y_p1 - y_p2:.1f}" fill="none" stroke="none"/>',

        # Cząsteczki gazu
        *[f'<circle class="q-solid" cx="{gx:.1f}" cy="{gy:.1f}" r="2.7" fill="{_QO}" opacity="0.85"/>' for gx, gy in gas_pts],

        # Ścianki i dno cylindra (izolowane/metalowe kreskowanie)
        f'<rect class="q-fill" x="{xi0 - wt:.1f}" y="{y_top:.1f}" width="{wt:.1f}" height="{y_floor - y_top + wt:.1f}" fill="{_QSTONE}" stroke="none"/>',
        f'<rect class="q-drg-hatch" x="{xi0 - wt:.1f}" y="{y_top:.1f}" width="{wt:.1f}" height="{y_floor - y_top + wt:.1f}" fill="none" stroke="none"/>',
        f'<rect class="q-fill" x="{xi1:.1f}" y="{y_top:.1f}" width="{wt:.1f}" height="{y_floor - y_top + wt:.1f}" fill="{_QSTONE}" stroke="none"/>',
        f'<rect class="q-drg-hatch" x="{xi1:.1f}" y="{y_top:.1f}" width="{wt:.1f}" height="{y_floor - y_top + wt:.1f}" fill="none" stroke="none"/>',
        f'<rect class="q-fill" x="{xi0 - wt:.1f}" y="{y_floor:.1f}" width="{xi1 - xi0 + 2 * wt:.1f}" height="{wt:.1f}" fill="{_QSTONE}" stroke="none"/>',
        f'<rect class="q-drg-hatch" x="{xi0 - wt:.1f}" y="{y_floor:.1f}" width="{xi1 - xi0 + 2 * wt:.1f}" height="{wt:.1f}" fill="none" stroke="none"/>',
        f'<path d="M{xi0 - wt:.1f} {y_top:.1f} V{y_floor + wt:.1f} H{xi1 + wt:.1f} V{y_top:.1f}" fill="none" stroke="{_Q_INK}" stroke-width="1.6"/>',
        f'<path d="M{xi0:.1f} {y_top:.1f} V{y_floor:.1f} H{xi1:.1f} V{y_top:.1f}" fill="none" stroke="{_Q_INK}" stroke-width="1.8"/>',

        # Położenie początkowe tłoka (przerywana linia)
        _qln(xi0 + 1, y_p1, xi1 - 1, y_p1, _QB, 1.5, dash="6 4", cls="q-construct"),
        _qtxt(xi0 - wt - 8, y_p1 + 4, "stan 1", "end", 9.0, _Q_MUTED, "bold"),
        _qtxt(xi0 - wt - 8, y_p2 + 8, "stan 2", "end", 9.0, _Q_MUTED, "bold"),

        # Etykieta przyrostu objętości ΔV = S·h na czystej plakietce
        _qbadge(cx - 43, (y_p1 + y_p2) / 2 - 11, 86, 22, "ΔV = S·h", _Q_PAPER, _QB, _QB, "q-construct-text", 10.2),

        # Tłok w położeniu końcowym
        f'<rect class="q-fill" x="{xi0 + 1:.1f}" y="{y_p2 - ph:.1f}" width="{xi1 - xi0 - 2:.1f}" height="{ph:.1f}" fill="{_QSTONE}" stroke="none"/>',
        f'<rect class="q-drg-hatch" x="{xi0 + 1:.1f}" y="{y_p2 - ph:.1f}" width="{xi1 - xi0 - 2:.1f}" height="{ph:.1f}" fill="none" stroke="none"/>',
        f'<rect x="{xi0 + 1:.1f}" y="{y_p2 - ph:.1f}" width="{xi1 - xi0 - 2:.1f}" height="{ph:.1f}" fill="none" stroke="{_Q_INK}" stroke-width="1.8"/>',

        # Ciężarek na tłoku (trapez z uchwytem)
        f'<path class="q-fill" d="M{cx - 32:.1f} {y_p2 - ph:.1f} L{cx - 25:.1f} {y_p2 - ph - 30:.1f} H{cx + 25:.1f} L{cx + 32:.1f} {y_p2 - ph:.1f} Z" fill="#D9D2C5" stroke="none"/>',
        f'<path d="M{cx - 32:.1f} {y_p2 - ph:.1f} L{cx - 25:.1f} {y_p2 - ph - 30:.1f} H{cx + 25:.1f} L{cx + 32:.1f} {y_p2 - ph:.1f} Z" fill="none" stroke="{_Q_INK}" stroke-width="1.6" stroke-linejoin="round"/>',
        f'<path d="M{cx - 10:.1f} {y_p2 - ph - 30:.1f} A10 8 0 0 1 {cx + 10:.1f} {y_p2 - ph - 30:.1f}" fill="none" stroke="{_Q_INK}" stroke-width="1.8"/>',
        _qtxt(cx, y_p2 - ph - 10, "m", "middle", 11.4, _Q_INK, "bold", italic=True),

        # Siła gazu F = p·S skierowana w górę (etykieta wyraźnie nad ścianką cylindra, zero kolizji)
        _qln(232, y_p2 - ph - 2, 232, 66, _QO, 2.8, cls="q-accent", arrow="end", prefix=p),
        _qtxt(232, 57, "F = p·S", "middle", 10.6, _QO, "bold", "q-accent-text"),

        # Etykieta powierzchni tłoka S (wyraźny odstęp powyżej "stan 2")
        _qln(84, y_p2 - ph + 2, xi0 - 2, y_p2 - ph + 2, _Q_MUTED, 1.1, dash="2 2"),
        _qtxt(79, y_p2 - ph + 5, "S", "end", 11.4, _Q_INK, "bold", italic=True),

        # Wymiar przesunięcia h
        _qln(xi1 + wt + 3, y_p2, 290, y_p2, _Q_FRAME, 1.0, dash="3 3"),
        _qln(xi1 + wt + 3, y_p1, 290, y_p1, _Q_FRAME, 1.0, dash="3 3"),
        _qdim_v(286, y_p2, y_p1, "h", p, _QB, "q-construct", "q-construct-text", side=1, size=11.6, text_dx=9),

        _qtxt(cx, 302, "stały ciężarek utrzymuje stałe ciśnienie p", "middle", 9.2, _Q_MUTED),

        # --- Panel (b): wzory pracy gazu ---
        _qtxt(398, 58, "Siła nacisku gazu na tłok:", "start", 9.3, _Q_MUTED, "bold"),
        _qcard(398, 68, 188, 34, _QW, _QO, 1.0),
        _qtxt(492, 89, "F = p·S   (w górę)", "middle", 10.6, _QO, "bold", "q-accent-text"),

        _qtxt(398, 124, "Przyrost objętości przy ruchu o h:", "start", 9.3, _Q_MUTED, "bold"),
        _qcard(398, 134, 188, 36, _QF, _QB, 1.0),
        _qtxt(492, 156, "ΔV = V_2 − V_1 = S·h", "middle", 10.4, _QB, "bold", "q-construct-text"),

        _qln(398, 186, 586, 186, _Q_FRAME, 1.0),
        _qtxt(398, 206, "Praca wykonana przez gaz:", "start", 9.3, _Q_MUTED, "bold"),
        _qbadge(398, 216, 188, 32, "W_g = F·h = p·ΔV", _QW, _QO, _QO, "q-accent-text", 10.8),

        _qtxt(398, 268, "Praca wykonana nad gazem:", "start", 9.1, _Q_MUTED, "bold"),
        _qbadge(398, 278, 188, 30, "W = −p·ΔV", _QGF, _QG, _QG, "q-construct-text", 10.6),
    ]
    return _qsvg(p, 610, 334, "Cylinder z tłokiem o powierzchni S i ciężarkiem przesunięty o h; przyrost objętości ΔV = S·h i siła gazu F = p·S", b)


def f_piston_area():
    x, y, w = 150, 30, 150
    b = [f'<path d="M{x} {y}V230H{x + w}V{y}" fill="none" stroke="{INK}" stroke-width="2.2"/>',
         qrect(x + 2, 140, w - 4, 12, "#EAE4D8", INK, 1.2, dash="5 4", cls="q-fill"),
         f'<rect class="q-drg-hatch" x="{x + 2}" y="76" width="{w - 4}" height="64" fill="{FILL}" stroke="none" stroke-width="0.8"/>',
         rect(x + 2, 64, w - 4, 12, "url(#hatch)", INK, 1.4),
         qline(x + w + 22, 76, x + w + 22, 140, ACC, 1.4, cls="q-construct"),
         qline(x + w + 15, 76, x + w + 29, 76, ACC, 1.4, cls="q-construct"),
         qline(x + w + 15, 140, x + w + 29, 140, ACC, 1.4, cls="q-construct"),
         qtext(x + w + 34, 113, "h", "start", 16, ACC, True, cls="q-construct-text"),
         text(x + w / 2, 114, "ΔV = S·h", size=15),
         qline(x + w / 2, 58, x + w / 2, 18, GREEN, 2.4, arrow=True, cls="q-accent"),
         qtext(x + w / 2 + 10, 28, "F = p·S", "start", 15, GREEN, cls="q-accent-text"),
         text(x - 10, 72, "S", "end", 16, italic=True), line(x - 6, 70, x + 8, 70, INK, 1)]
    return dual_svg(460, 250, "".join(b), hatches=True)


def f_pv_curve():
    a = Axes(70, 250, 380, 205, (0, 5), (0, 180))
    b = [a.draw(range(0, 6), range(0, 181, 30), "V [dm³]", "p [kPa]")]
    for i in range(8):
        v0 = 2 + i * 0.25
        x0, y0 = a.p(v0, 0)
        x1, y1 = a.p(v0 + 0.25, 300 / (v0 + 0.125))
        b.append(f'<rect class="q-drg-hatch" x="{x0:.1f}" y="{y1:.1f}" width="{x1 - x0:.1f}" height="{y0 - y1:.1f}" fill="{FILL}" stroke="{ACC}" stroke-width=".8"/>')
    pts = " ".join("%.1f,%.1f" % a.p(v, 300 / v) for v in [1.6 + k * 0.05 for k in range(65)])
    b.append(f'<polyline points="{pts}" fill="none" stroke="{INK}" stroke-width="2.4"/>')
    for v in (2, 4):
        x, y = a.p(v, 300 / v)
        b += [line(x, y, x, a.y0, INK, 1.2, dash="4 3"), f'<circle cx="{x:.1f}" cy="{y:.1f}" r="4.5" fill="{INK}"/>']
    b += [text(*map(lambda t: t, (a.p(2, 150)[0] + 10, a.p(2, 150)[1] - 6)), "X", "start", 15, weight="bold"),
          text(a.p(4, 75)[0] + 10, a.p(4, 75)[1] - 6, "Y", "start", 15, weight="bold")]
    x1, y1 = a.p(3.35, 300 / 3.35)
    x2, y2 = a.p(2.75, 300 / 2.75)
    b.append(qline(x1 + 6, y1 - 10, x2 + 6, y2 - 10, ACC, 2.2, arrow=True, cls="q-accent"))
    return dual_svg(480, 280, "".join(b), hatches=True)


def f_energy_box(w_label, q_label, inside):
    b = [qrect(190, 60, 140, 90, "#F6F2E9", INK, 2, 10, cls="q-fill"), text(260, 98, "GAZ", size=17, weight="bold"),
         text(260, 124, inside, size=15),
         qline(60, 105, 186, 105, GREEN, 3, arrow=True, cls="q-accent"), qtext(118, 94, w_label, size=15, c=GREEN, cls="q-accent-text"),
         qline(334, 105, 460, 105, ACC, 3, arrow=True, cls="q-construct"), qtext(400, 94, q_label, size=15, c=ACC, cls="q-construct-text")]
    return dual_svg(520, 200, "".join(b))


def f_temperature():
    a = Axes(70, 230, 380, 180, (0, 90), (280, 340))
    b = [a.draw(range(0, 91, 15), range(280, 341, 10), "t [s]", "T [K]")]
    pts = [(0, 295), (35, 325), (90, 295)]
    b.append(f'<polyline points="{" ".join("%.1f,%.1f" % a.p(*q) for q in pts)}" fill="none" stroke="{INK}" stroke-width="2.4"/>')
    for t, T in pts:
        x, y = a.p(t, T)
        b += [f'<circle class="q-solid" cx="{x:.1f}" cy="{y:.1f}" r="4.5" fill="{ACC}"/>',
              qtext(x + (10 if t == 0 else -10 if t == 90 else 0), y + (22 if t == 0 else -12), f"{T} K", "start" if t == 0 else "end" if t == 90 else "middle", 14, ACC, cls="q-accent-text")]
    return dual_svg(480, 262, "".join(b))


def f_cycle():
    a = Axes(70, 250, 360, 205, (0, 5), (0, 200))
    b = [a.draw(range(0, 6), range(0, 201, 40), "V [dm³]", "p [kPa]")]
    K, M, N, P = a.p(2, 160), a.p(3.5, 160), a.p(3.5, 100), a.p(2, 100)
    b.append(f'<polygon class="q-drg-hatch" points="{K[0]},{K[1]} {M[0]},{M[1]} {N[0]},{N[1]} {P[0]},{P[1]}" fill="{FILL}" stroke="{INK}" stroke-width="2.4"/>')
    for (p1, p2) in ((K, M), (M, N), (N, P), (P, K)):
        mx, my = (p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2
        dx, dy = (p2[0] - p1[0]), (p2[1] - p1[1])
        L = math.hypot(dx, dy)
        b.append(qline(mx - dx / L * 9, my - dy / L * 9, mx + dx / L * 9, my + dy / L * 9, ACC, 3, arrow=True, cls="q-accent"))
    for name, p_, dx, dy in (("K", K, -8, -8), ("M", M, 8, -8), ("N", N, 8, 18), ("P", P, -8, 18)):
        b.append(text(p_[0] + dx, p_[1] + dy, name, "end" if dx < 0 else "start", 15, weight="bold"))
    return dual_svg(460, 280, "".join(b), hatches=True)


def f_molecules():
    b = []
    for i, (T, scale, seed) in enumerate((("T_1 = 280 K", 14, 4), ("T_2 = 340 K", 26, 5))):
        x0 = 40 + i * 260
        b.append(qrect(x0, 30, 200, 150, "#F6F2E9", INK, 2.4, 4, cls="q-fill"))
        rnd = random.Random(seed)
        for cx, cy in scatter(rnd, x0 + 15, 45, 170, 120, 4, 3, 0.2):
            ang = rnd.random() * 2 * math.pi
            L = scale * (0.75 + rnd.random() * 0.5)
            b += [f'<circle class="q-accent-text" cx="{cx:.1f}" cy="{cy:.1f}" r="4" fill="{ACC}"/>',
                  qline(cx, cy, cx + L * math.cos(ang), cy + L * math.sin(ang), GREEN, 1.6, arrow=True, cls="q-accent")]
        b.append(text(x0 + 100, 205, T, size=15))
    b.append(text(270, 232, "V = const, n = const", size=14))
    return dual_svg(540, 245, "".join(b))


def f_isochores():
    a = Axes(70, 250, 360, 205, (0, 500), (0, 250))
    b = [a.draw(range(0, 501, 100), range(0, 251, 50), "T [K]", "p [kPa]")]
    for slope, name, cls_l, cls_t in ((0.5, "V_1", "q-accent", "q-accent-text"), (0.3, "V_2", "q-construct", "q-construct-text")):
        p0, p1, p2 = a.p(0, 0), a.p(200, 200 * slope), a.p(450, 450 * slope)
        b += [qline(*p0, *p1, ACC, 2, dash="6 4", cls=cls_l), qline(*p1, *p2, ACC, 2.6, cls=cls_l),
              qtext(p2[0] + 8, p2[1] + 5, name, "start", 16, ACC, True, cls=cls_t)]
    return dual_svg(470, 280, "".join(b))


def f_cp_split():
    x, w = 70, 140
    b = [f'<path d="M{x} 30V210H{x + w}V30" fill="none" stroke="{INK}" stroke-width="2.2"/>',
         rect(x + 2, 70, w - 4, 12, "url(#hatch)", INK, 1.4), qrect(x + 45, 48, 50, 22, "#9E9587", INK, 1.2, cls="q-drg-hatch"),
         text(x + w / 2, 150, "ΔU", size=17, italic=True),
         qline(x + w / 2, 250, x + w / 2, 214, ACC, 2.6, arrow=True, cls="q-construct"),
         qtext(x + w / 2 + 10, 246, "Q", "start", 16, ACC, True, cls="q-construct-text"),
         qline(x + w + 10, 90, x + w + 10, 50, GREEN, 2.6, arrow=True, cls="q-accent"),
         qtext(x + w + 18, 62, "W_g", "start", 16, GREEN, True, cls="q-accent-text"),
         qtext(420, 70, "Q", size=18, c=ACC, italic=True, cls="q-construct-text"),
         line(410, 80, 360, 140, INK, 1.6, arrow=True), line(430, 80, 480, 140, INK, 1.6, arrow=True),
         text(355, 162, "ΔU", size=17, italic=True),
         qtext(485, 162, "W_g", size=17, c=GREEN, italic=True, cls="q-accent-text"),
         text(420, 196, "Q = ΔU + W_g", size=15)]
    return dual_svg(540, 262, "".join(b), hatches=True)


def f_two_bodies():
    from mech_figures import (
        _Q_PAPER, _Q_INK, _Q_MUTED, _Q_FRAME,
        _QB, _QF, _QO, _QW, _QG, _QGF,
        _qsvg, _qpanel, _qtxt, _qln, _qbadge, _qcard,
    )
    p = "t2c"
    b = [
        _qpanel(10, 10, 384, 246, "(a) Wymiana ciepła w układzie izolowanym"),
        _qpanel(408, 10, 192, 246, "(b) Konwencja znaków"),

        # Izolowana obudowa (brak wymiany ciepła z otoczeniem)
        f'<rect class="q-ghost" x="30" y="50" width="344" height="164" rx="10" fill="none" stroke="{_Q_MUTED}" stroke-width="1.6" stroke-dasharray="7 5"/>',
        _qtxt(202, 232, "izolacja termiczna · brak wymiany z otoczeniem (Q_zew = 0)", "middle", 9.0, _Q_MUTED),

        # Ciało A (cieplejsze, 65°C)
        f'<rect class="q-fill" x="54" y="78" width="116" height="88" rx="7" fill="{_QW}" stroke="none"/>',
        f'<rect class="q-ghost" x="54" y="78" width="116" height="88" rx="7" fill="none" stroke="{_QO}" stroke-width="1.9"/>',
        _qtxt(112, 114, "A", "middle", 18.0, _Q_INK, "bold"),
        _qtxt(112, 142, "65°C", "middle", 13.0, _QO, "bold", "q-accent-text"),
        _qtxt(112, 193, "Q_1 < 0", "middle", 11.4, _QO, "bold", "q-accent-text"),

        # Ciało B (chłodniejsze, 18°C)
        f'<rect class="q-fill" x="234" y="78" width="116" height="88" rx="7" fill="{_QF}" stroke="none"/>',
        f'<rect class="q-ghost" x="234" y="78" width="116" height="88" rx="7" fill="none" stroke="{_QB}" stroke-width="1.9"/>',
        _qtxt(292, 114, "B", "middle", 18.0, _Q_INK, "bold"),
        _qtxt(292, 142, "18°C", "middle", 13.0, _QB, "bold", "q-construct-text"),
        _qtxt(292, 193, "Q_2 > 0", "middle", 11.4, _QB, "bold", "q-construct-text"),

        # Strzałka przepływu ciepła Q z A do B
        _qln(176, 122, 228, 122, _QO, 3.2, cls="q-accent", arrow="end", prefix=p),
        _qtxt(202, 108, "Q", "middle", 13.6, _QO, "bold", "q-accent-text", italic=True),

        # --- Panel (b): konwencja znaków i bilans ---
        _qcard(420, 52, 168, 56, _QW, _QO, 1.0),
        _qtxt(432, 72, "Ciało A (65°C)", "start", 9.6, _QO, "bold", "q-accent-text"),
        _qtxt(432, 92, "Q_1 < 0  ·  oddaje ciepło", "start", 9.4, _Q_INK),

        _qcard(420, 120, 168, 56, _QF, _QB, 1.0),
        _qtxt(432, 140, "Ciało B (18°C)", "start", 9.6, _QB, "bold", "q-construct-text"),
        _qtxt(432, 160, "Q_2 > 0  ·  pobiera ciepło", "start", 9.4, _Q_INK),

        _qln(422, 191, 586, 191, _Q_FRAME, 1.0),
        _qbadge(420, 203, 168, 30, "Q_1 + Q_2 = 0", _QGF, _QG, _QG, "q-construct-text", 10.8),
        _qtxt(504, 246, "bilans układu izolowanego", "middle", 8.8, _Q_MUTED),
    ]
    return _qsvg(p, 610, 266, "Układ izolowany: ciało A (65°C) przekazuje ciepło Q ciału B (18°C); Q_1 < 0, Q_2 > 0", b)


def f_phases():
    b = []
    rnd = random.Random(7)
    for i, title in enumerate(("ciało stałe", "ciało stałe i ciecz", "ciecz")):
        x0 = 20 + i * 190
        b.append(qrect(x0, 30, 140, 120, "#F6F2E9", INK, 1.8, 6, cls="q-fill"))
        for r in range(5):
            for c in range(6):
                cx, cy = x0 + 22 + c * 19.5, 50 + r * 20
                lattice = i == 0 or (i == 1 and c < 3)
                if not lattice:
                    cx += (rnd.random() - 0.5) * 9 + (6 if i == 1 else 0)
                    cy += (rnd.random() - 0.5) * 12
                b.append(f'<circle class="q-star-fill" cx="{cx:.1f}" cy="{cy:.1f}" r="6" fill="{ACC}" fill-opacity=".8"/>')
        b += [text(x0 + 70, 172, title, size=14), text(x0 + 70, 194, "T = T_top", size=14, italic=True)]
        if i < 2:
            b.append(qline(x0 + 146, 90, x0 + 184, 90, GREEN, 2.6, arrow=True, cls="q-accent"))
    b.append(qtext(285, 222, "dopływ energii", size=13, c=GREEN, cls="q-accent-text"))
    return dual_svg(570, 232, "".join(b))


def f_heater():
    from mech_figures import (
        _Q_PAPER, _Q_INK, _Q_MUTED, _Q_FRAME,
        _QB, _QF, _QO, _QW, _QG, _QGF, _QWATER, _QSTONE,
        _qsvg, _qpanel, _qtxt, _qln, _qbadge, _qcard,
    )
    p = "t2g"
    # Kalorymetr: zewnętrzna izolowana obudowa i wewnętrzne naczynie z cieczą
    ox0, ox1 = 58.0, 258.0
    oy0, oy1 = 98.0, 252.0
    wall = 15.0
    ix0, ix1 = ox0 + wall, ox1 - wall
    iy1 = oy1 - wall
    y_liq = 132.0
    cx = (ox0 + ox1) / 2  # 158

    # Spirala grzałki zanurzona w cieczy
    coil_d = (
        f"M{cx - 14:.1f} {154:.1f} "
        f"V168 "
        f"C{cx - 32:.1f} 170 {cx - 32:.1f} 182 {cx - 14:.1f} 184 "
        f"L{cx + 14:.1f} 184 "
        f"C{cx + 32:.1f} 186 {cx + 32:.1f} 198 {cx + 14:.1f} 200 "
        f"L{cx - 14:.1f} 200 "
        f"C{cx - 30:.1f} 202 {cx - 30:.1f} 214 {cx - 14:.1f} 216 "
        f"L{cx + 14:.1f} 216 "
        f"V154"
    )

    b = [
        _qpanel(10, 10, 344, 274, "(a) Kalorymetr z grzałką w cieczy"),
        _qpanel(368, 10, 232, 274, "(b) Podział energii z grzałki"),

        # Ścianki izolowane kalorymetru
        f'<rect class="q-fill" x="{ox0:.1f}" y="{oy0:.1f}" width="{ox1 - ox0:.1f}" height="{oy1 - oy0:.1f}" rx="4" fill="{_QSTONE}" stroke="none"/>',
        f'<rect class="q-drg-hatch" x="{ox0:.1f}" y="{oy0:.1f}" width="{ox1 - ox0:.1f}" height="{oy1 - oy0:.1f}" rx="4" fill="none" stroke="none"/>',
        f'<rect x="{ox0:.1f}" y="{oy0:.1f}" width="{ox1 - ox0:.1f}" height="{oy1 - oy0:.1f}" rx="4" fill="none" stroke="{_Q_INK}" stroke-width="1.6"/>',

        # Wnętrze (powietrze nad cieczą + ciecz)
        f'<rect x="{ix0:.1f}" y="{oy0:.1f}" width="{ix1 - ix0:.1f}" height="{iy1 - oy0:.1f}" fill="{_Q_PAPER}" stroke="{_Q_INK}" stroke-width="1.3"/>',
        f'<rect class="q-fill" x="{ix0 + 0.8:.1f}" y="{y_liq:.1f}" width="{ix1 - ix0 - 1.6:.1f}" height="{iy1 - y_liq - 0.8:.1f}" fill="{_QWATER}" stroke="none"/>',
        _qln(ix0, y_liq, ix1, y_liq, _QB, 1.5, cls="q-construct"),

        # Pokrywa kalorymetru
        f'<rect class="q-fill" x="{ox0 - 4:.1f}" y="{oy0 - 11:.1f}" width="{ox1 - ox0 + 8:.1f}" height="11" rx="2" fill="{_QSTONE}" stroke="none"/>',
        f'<rect class="q-drg-hatch" x="{ox0 - 4:.1f}" y="{oy0 - 11:.1f}" width="{ox1 - ox0 + 8:.1f}" height="11" rx="2" fill="none" stroke="none"/>',
        f'<rect x="{ox0 - 4:.1f}" y="{oy0 - 11:.1f}" width="{ox1 - ox0 + 8:.1f}" height="11" rx="2" fill="none" stroke="{_Q_INK}" stroke-width="1.5"/>',

        # Przewody zasilające grzałkę (energia E)
        _qln(cx - 14, 58, cx - 14, 154, _Q_INK, 2.0),
        _qln(cx + 14, 58, cx + 14, 154, _Q_INK, 2.0),
        f'<circle cx="{cx - 14:.1f}" cy="56" r="3.6" fill="{_Q_PAPER}" stroke="{_Q_INK}" stroke-width="1.5"/>',
        f'<circle cx="{cx + 14:.1f}" cy="56" r="3.6" fill="{_Q_PAPER}" stroke="{_Q_INK}" stroke-width="1.5"/>',
        _qln(cx + 28, 60, cx + 28, 82, _Q_INK, 1.6, arrow="end", prefix=p),
        _qtxt(cx + 36, 74, "E (zasilanie)", "start", 9.6, _Q_INK, "bold"),

        # Element grzejny (spirala zanurzona w cieczy)
        f'<path class="q-accent" d="{coil_d}" fill="none" stroke="{_QO}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>',

        # Ciepło pobrane przez próbkę (Q_pob) — strzałki od spirali do cieczy
        _qln(cx - 34, 192, ix0 + 8, 192, _QG, 2.2, cls="q-construct", arrow="end", prefix=p),
        _qln(cx + 34, 192, ix1 - 8, 192, _QG, 2.2, cls="q-construct", arrow="end", prefix=p),
        _qtxt(ix0 + 10, 152, "próbka", "start", 9.4, _QB, "bold", "q-construct-text"),
        _qtxt(ix0 + 10, 165, "(ciecz)", "start", 8.6, _Q_MUTED),
        _qtxt(cx, 230, "Q_pob", "middle", 9.6, _QG, "bold", "q-construct-text"),
        _qtxt(cx + 42, 152, "grzałka", "start", 8.8, _QO, "bold", "q-accent-text"),

        # Straty energii do naczynia i otoczenia (E_strat)
        _qln(ox1 - 4, 158, ox1 + 36, 158, _QO, 2.1, dash="5 3", cls="q-accent q-dash", arrow="end", prefix=p),
        _qln(ox1 - 4, 210, ox1 + 36, 210, _QO, 2.1, dash="5 3", cls="q-accent q-dash", arrow="end", prefix=p),
        _qtxt(ox1 + 42, 182, "E_strat", "start", 10.0, _QO, "bold", "q-accent-text"),
        _qtxt(ox1 + 42, 195, "straty", "start", 8.6, _Q_MUTED),

        _qtxt(cx, 269, "kalorymetr (naczynie izolowane)", "middle", 9.2, _Q_MUTED),

        # --- Panel (b): bilans energii ---
        _qbadge(386, 52, 196, 28, "Energia z grzałki: E", _QSTONE, _Q_FRAME, _Q_INK, "", 10.0),

        # Rozgałęzienie E -> Q_pob i E_strat
        _qln(484, 80, 484, 96, _Q_INK, 1.8),
        f'<path class="q-construct" d="M484 96 C484 110 434 102 434 122" fill="none" stroke="{_QG}" stroke-width="2.4" marker-end="url(#{p}-arrow)"/>',
        f'<path class="q-accent q-dash" d="M484 96 C484 110 536 102 536 122" fill="none" stroke="{_QO}" stroke-width="2.2" stroke-dasharray="5 3" marker-end="url(#{p}-arrow)"/>',

        _qcard(382, 126, 102, 42, _QGF, _QG, 1.1),
        _qtxt(433, 144, "Q_pob", "middle", 10.8, _QG, "bold", "q-construct-text"),
        _qtxt(433, 160, "próbka", "middle", 8.8, _Q_MUTED),
        _qcard(492, 126, 94, 42, _QW, _QO, 1.1),
        _qtxt(539, 144, "E_strat", "middle", 10.6, _QO, "bold", "q-accent-text"),
        _qtxt(539, 160, "otoczenie", "middle", 8.8, _Q_MUTED),

        # Symboliczny pasek podziału energii (bez zmyślonych liczb; etykiety pod paskiem bez kolizji z kreskowaniem)
        f'<rect class="q-drg-hatch" x="386" y="182" width="150" height="16" rx="2" fill="{_QGF}" stroke="{_QG}" stroke-width="1.2"/>',
        f'<rect class="q-hatch-alt" x="536" y="182" width="46" height="16" rx="2" fill="{_QW}" stroke="{_QO}" stroke-width="1.2"/>',
        _qtxt(461, 211, "Q_pob", "middle", 9.0, _QG, "bold", "q-construct-text"),
        _qtxt(559, 211, "E_strat", "middle", 9.0, _QO, "bold", "q-accent-text"),

        _qln(386, 222, 582, 222, _Q_FRAME, 1.0),
        _qbadge(386, 231, 196, 27, "E = Q_pob + E_strat", _QF, _QB, _QB, "q-construct-text", 10.3),
        _qtxt(484, 273, "dla stałej mocy: P = P_próbki + P_strat", "middle", 8.8, _Q_MUTED),
    ]
    return _qsvg(p, 610, 294, "Kalorymetr z grzałką zanurzoną w cieczy oraz podział energii E na Q_pob i E_strat", b)


def f_pv_point():
    a = Axes(70, 210, 330, 165, (0, 5), (0, 200))
    b = [a.draw(range(0, 6), range(0, 201, 50), "V [dm³]", "p [kPa]")]
    x, y = a.p(3, 120)
    b += [qline(x, y, x, a.y0, ACC, 1.2, dash="4 3", cls="q-construct"),
          qline(a.x0, y, x, y, ACC, 1.2, dash="4 3", cls="q-construct"),
          f'<circle class="q-solid" cx="{x:.1f}" cy="{y:.1f}" r="5.5" fill="{ACC}"/>',
          qtext(x + 10, y - 8, "stan gazu", "start", 14, ACC, cls="q-accent-text")]
    return dual_svg(440, 240, "".join(b))


def f_first_law():
    b = [qrect(160, 50, 160, 90, "#F6F2E9", INK, 2, 10, "8 5", cls="q-fill"), text(240, 90, "GAZ", size=17, weight="bold"), text(240, 116, "ΔU", size=16, italic=True),
         qline(40, 95, 156, 95, ACC, 3, arrow=True, cls="q-construct"), qtext(95, 84, "Q", size=16, c=ACC, italic=True, cls="q-construct-text"),
         qline(240, 200, 240, 144, GREEN, 3, arrow=True, cls="q-accent"), qtext(250, 186, "W", "start", 16, GREEN, True, cls="q-accent-text"),
         text(240, 230, "ΔU = Q + W,  W = −W_g", size=15)]
    return dual_svg(480, 245, "".join(b))



def band(x1, y1, x2, y2, w, c, head=None, cls="q-drg-hatch"):
    """Szeroka strzałka pozioma lub pionowa o grubości w."""
    head = head or max(12, w * 0.9)
    L = math.hypot(x2 - x1, y2 - y1); ux, uy = (x2 - x1) / L, (y2 - y1) / L; nx, ny = -uy, ux
    bx, by = x2 - ux * head, y2 - uy * head
    hw, hh = w / 2, w / 2 + max(6, w * 0.45)
    pts = [(x1 + nx * hw, y1 + ny * hw), (bx + nx * hw, by + ny * hw), (bx + nx * hh, by + ny * hh), (x2, y2),
           (bx - nx * hh, by - ny * hh), (bx - nx * hw, by - ny * hw), (x1 - nx * hw, y1 - ny * hw)]
    return f'<polygon class="{cls}" points="{" ".join("%.1f,%.1f" % q for q in pts)}" fill="{c}" fill-opacity=".85" stroke="none" stroke-width="1.3"/>'


def box(x, y, w, h, title, sub="", fill="#F6F2E9", size=13):
    out = [qrect(x, y, w, h, fill, INK, 1.8, 8, cls="q-fill"), text(x + w / 2, y + h / 2 + (-4 if sub else 5), title, size=size, weight="bold")]
    if sub:
        out.append(text(x + w / 2, y + h / 2 + 16, sub, size=size, italic=True))
    return "".join(out)


HOT, COLD = "#F8E3DC", "#DCE8F0"


def f_adiabatic():
    b = [cylinder(60, 40, 110, 170, 70, seed=5, label="stan 1: T_1"),
         line(195, 125, 285, 125, INK, 1.8, arrow=True), text(240, 114, "sprężanie", size=13),
         cylinder(310, 40, 110, 170, 115, prev_y=70, seed=6, label="stan 2: T_2 &gt; T_1"),
         qline(365, 58, 365, 108, GREEN, 2.6, arrow=True, cls="q-accent"), qtext(436, 78, "W &gt; 0", "start", 14, GREEN, cls="q-accent-text"),
         qtext(48, 140, "Q = 0", "end", 14, ACC, cls="q-construct-text"), qtext(432, 160, "Q = 0", "start", 14, ACC, cls="q-construct-text"),
         text(240, 262, "ΔU = W &gt; 0", size=15)]
    for x in (60, 170, 310, 420):
        b.append(line(x, 40, x, 210, "#9E9587", 6))
    return dual_svg(500, 275, "".join(b))


def f_adiabat_isotherm():
    a = Axes(60, 250, 380, 210, (0, 5), (0, 5))
    b = [a.draw([], [], "V", "p")]
    k = 5 / 3
    iso = " ".join("%.1f,%.1f" % a.p(v, 4 / v) for v in [1 + i * 0.05 for i in range(51)])
    adi = " ".join("%.1f,%.1f" % a.p(v, 4 / v ** k) for v in [1 + i * 0.05 for i in range(51)])
    b += [f'<polyline class="q-dash" points="{iso}" fill="none" stroke="{GREEN}" stroke-width="2.4"/>',
          f'<polyline class="q-accent" points="{adi}" fill="none" stroke="{ACC}" stroke-width="2.4"/>']
    K = a.p(1, 4); b += [f'<circle cx="{K[0]:.1f}" cy="{K[1]:.1f}" r="5" fill="{INK}"/>', text(K[0] + 10, K[1] - 6, "K", "start", 15, weight="bold")]
    x4, yi = a.p(3.5, 4 / 3.5); _, ya = a.p(3.5, 4 / 3.5 ** k)
    b += [line(x4, yi, x4, a.y0, INK, 1.1, dash="4 3"),
          f'<circle class="q-star-fill" cx="{x4:.1f}" cy="{yi:.1f}" r="4" fill="{GREEN}" stroke="{INK}" stroke-width="1.2"/>',
          f'<circle class="q-solid" cx="{x4:.1f}" cy="{ya:.1f}" r="4" fill="{ACC}"/>',
          qtext(x4 + 10, yi - 4, "izoterma", "start", 14, GREEN, cls="q-construct-text"),
          qtext(x4 + 10, ya + 4, "adiabata", "start", 14, ACC, cls="q-accent-text"),
          qtext(a.p(2.1, 4 / 2.1)[0] + 6, a.p(2.1, 4 / 2.1)[1] - 8, "p·V = const", "start", 13, GREEN, cls="q-construct-text"),
          qtext(a.p(1.75, 4 / 1.75 ** k)[0] - 8, a.p(1.75, 4 / 1.75 ** k)[1] + 26, "p·Vᵏ = const", "end", 13, ACC, cls="q-accent-text")]
    for f in (lambda v: 4 / v, lambda v: 4 / v ** k):
        x1, y1 = a.p(2.6, f(2.6)); x2, y2 = a.p(2.9, f(2.9))
        b.append(line(x1, y1, x2, y2, INK, 2, arrow=True))
    return dual_svg(540, 280, "".join(b))


def f_engine():
    b = [box(150, 20, 180, 52, "GRZEJNIK", "T_gor", HOT), box(150, 150, 180, 56, "CZYNNIK ROBOCZY"), box(150, 284, 180, 52, "CHŁODNICA", "T_zim", COLD),
         band(240, 74, 240, 148, 30, HEAT, cls="q-drg-hatch"), qtext(266, 116, "Q_pob", "start", 15, HEAT, True, cls="q-accent-text"),
         band(240, 208, 240, 282, 18, ACC, cls="q-hatch-alt"), qtext(260, 250, "Q_odd", "start", 15, ACC, True, cls="q-construct-text"),
         band(332, 178, 420, 178, 12, GREEN, cls="q-badge"), qtext(426, 172, "W_{g,cykl}", "start", 15, GREEN, True, cls="q-accent-text"),
         text(240, 362, "W_{g,cykl} = Q_pob − Q_odd", size=15)]
    # mała pętla p(V)
    x0, y0 = 480, 345
    b += [line(x0, y0, x0 + 110, y0, INK, 1.2, arrow=True), line(x0, y0, x0, y0 - 100, INK, 1.2, arrow=True),
          text(x0 + 110, y0 + 18, "V", "end", 13), text(x0 - 6, y0 - 92, "p", "end", 13),
          f'<path class="q-drg-hatch" d="M{x0 + 20} {y0 - 30}C{x0 + 20} {y0 - 90} {x0 + 95} {y0 - 90} {x0 + 95} {y0 - 50}C{x0 + 95} {y0 - 15} {x0 + 20} {y0 - 10} {x0 + 20} {y0 - 30}Z" fill="{FILL}" stroke="{INK}" stroke-width="1.8"/>',
          qline(x0 + 50, y0 - 79, x0 + 66, y0 - 79, ACC, 2.4, arrow=True, cls="q-accent"),
          qline(x0 + 70, y0 - 19, x0 + 54, y0 - 17, ACC, 2.4, arrow=True, cls="q-accent")]
    return dual_svg(610, 385, "".join(b), hatches=True)


def f_efficiency():
    b = []
    for i, (w, label) in enumerate(((20, "silnik 1"), (40, "silnik 2"))):
        y = 40 + i * 80
        W = 420 * w / 100
        b += [text(20, y + 24, label, "start", 14),
              qrect(110, y, W, 36, "#DCECE4", INK, 1.4, cls="q-drg-hatch"),
              qtext(110 + W / 2, y + 24, f"{w}%", size=14, c=GREEN, weight="bold", cls="q-accent-text"),
              qrect(110 + W, y, 420 - W, 36, "#E1ECF3", INK, 1.4, cls="q-fill"),
              qtext(110 + W + (420 - W) / 2, y + 24, f"{100 - w}%", size=14, c=ACC, weight="bold", cls="q-construct-text")]
    b += [line(110, 20, 530, 20, INK, 1.2), line(110, 14, 110, 26, INK, 1.2), line(530, 14, 530, 26, INK, 1.2), text(320, 14, "Q_pob = 100%", size=13),
          qrect(120, 214, 18, 14, "#DCECE4", INK, 1, cls="q-drg-hatch"), text(146, 226, "praca użyteczna", "start", 13),
          qrect(320, 214, 18, 14, "#E1ECF3", INK, 1, cls="q-fill"), text(346, 226, "ciepło oddane", "start", 13)]
    return dual_svg(560, 245, "".join(b), hatches=True)


def f_heats():
    b = [line(40, 120, 560, 120, INK, 1.6, arrow=True)]
    for i, (name, kind) in enumerate((("I", "in"), ("II", "out"), ("III", "in"), ("IV", "zero"))):
        x = 100 + i * 125
        b += [line(x, 114, x, 126, INK, 1.4), text(x, 148 if kind != "out" else 98, name, size=15, weight="bold")]
        if kind == "in":
            b += [qline(x, 40, x, 110, HEAT, 3, arrow=True, cls="q-accent"),
                  qtext(x + 8, 60, "Q &gt; 0", "start", 13, HEAT, cls="q-accent-text")]
        elif kind == "out":
            b += [qline(x, 130, x, 200, ACC, 3, arrow=True, cls="q-dash"),
                  qtext(x + 10, 192, "Q &lt; 0", "start", 13, ACC, cls="q-construct-text")]
        else:
            b.append(text(x, 92, "Q = 0", size=13))
    b += [text(300, 232, "Q_pob = Q(I) + Q(III)", size=14), text(300, 256, "Q_odd = |Q(II)|", size=14),
          text(300, 280, "Q_netto = Q_pob − Q_odd", size=14)]
    return dual_svg(600, 295, "".join(b))


def f_reversed():
    b = []
    for y0, title, cold, csub, hot, goal_cold in ((10, "lodówka", "WNĘTRZE", "lodówki", "POMIESZCZENIE", True),
                                                   (190, "pompa ciepła", "OTOCZENIE", "", "BUDYNEK", False)):
        b += [text(20, y0 + 16, title, "start", 14, weight="bold"),
              box(20, y0 + 60, 140, 54, cold, csub, COLD), box(200, y0 + 60, 140, 54, "CZYNNIK"),
              box(380, y0 + 60, 140, 54, hot, "", HOT, 11.5),
              qline(162, y0 + 87, 197, y0 + 87, ACC, 3, arrow=True, cls="q-construct"),
              qline(342, y0 + 87, 377, y0 + 87, HEAT, 3, arrow=True, cls="q-accent"),
              qtext(180, y0 + 78, "Q", "middle", 13, ACC, True, cls="q-construct-text"),
              qtext(360, y0 + 78, "Q", "middle", 13, HEAT, True, cls="q-accent-text"),
              qline(270, y0 + 12, 270, y0 + 56, GREEN, 3, arrow=True, cls="q-construct"),
              qtext(278, y0 + 32, "W", "start", 15, GREEN, True, cls="q-construct-text")]
        gx = 90 if goal_cold else 450
        b += [qline(gx, y0 + 118, gx, y0 + 134, ACC, 1.4, cls="q-accent"),
              qtext(gx, y0 + 152, "efekt użyteczny", size=13, c=ACC, weight="bold", cls="q-accent-text")]
    return dual_svg(540, 360, "".join(b))

def f_cop():
    b = []
    for i, (q, label) in enumerate(((300, "pompa 1"), (180, "pompa 2"))):
        y = 30 + i * 70
        b += [text(20, y + 24, label, "start", 14),
              qrect(100, y, 100, 36, "#DCECE4", INK, 1.4, cls="q-drg-hatch"),
              qtext(150, y + 24, "W", size=14, c=GREEN, italic=True, weight="bold", cls="q-accent-text"),
              qrect(200, y, q, 36, "#E1ECF3", INK, 1.4, cls="q-fill"),
              qtext(200 + q / 2, y + 24, "Q_pob", size=14, c=ACC, italic=True, weight="bold", cls="q-construct-text"),
              qline(100, y + 46, 200 + q, y + 46, HEAT, 1.4, cls="q-accent"),
              qline(100, y + 41, 100, y + 51, HEAT, 1.4, cls="q-accent"),
              qline(200 + q, y + 41, 200 + q, y + 51, HEAT, 1.4, cls="q-accent"),
              qtext(150 + q / 2 + 50, y + 63, "Q_odd", size=13, c=HEAT, italic=True, cls="q-accent-text")]
    b += [text(320, 186, "praca dostarczona W  +  ciepło pobrane Q_pob  =  ciepło oddane Q_odd", size=13)]
    return dual_svg(640, 200, "".join(b), hatches=True)


def f_cop_limit():
    a = Axes(70, 250, 400, 215, (250, 310), (0, 35))
    b = [a.draw(range(250, 311, 10), range(0, 36, 5), "T_1 [K]", "EPC_max")]
    xs = [250 + i * 0.25 for i in range(241)]
    pts = [a.p(x, 320 / (320 - x)) for x in xs]
    area = f'<polygon class="q-drg-hatch" points="{a.x0:.1f},{a.y0:.1f} {" ".join("%.1f,%.1f" % q for q in pts)} {pts[-1][0]:.1f},{a.y0:.1f}" fill="{FILL}" fill-opacity=".7" stroke="none" stroke-width="1"/>'
    b += [area, f'<polyline class="q-accent" points="{" ".join("%.1f,%.1f" % q for q in pts)}" fill="none" stroke="{ACC}" stroke-width="2.4"/>']
    for x, y in ((256, 5), (280, 8), (300, 16), (310, 32)):
        X, Y = a.p(x, y)
        b += [f'<circle cx="{X:.1f}" cy="{Y:.1f}" r="4.5" fill="{INK}"/>', text(X + 8, Y + 20, f"({x} K; {y})", "start", 13) if x == 256 else text(X - 8, Y - 8, f"({x} K; {y})", "end", 13)]
    b += [qtext(a.p(293, 4)[0], a.p(293, 4)[1], "EPC ≤ EPC_max", size=14, c=ACC, cls="q-accent-text"),
          text(a.p(252, 30)[0], a.p(252, 30)[1], "T_2 = 320 K", "start", 14)]
    return dual_svg(520, 280, "".join(b), hatches=True)


def f_second_law():
    b = []
    rows = ((("FILIŻANKA", "gorąca", HOT), None, ("POWIETRZE", "chłodne", COLD), HEAT, "samorzutnie", False),
            (("CIAŁO", "chłodniejsze", COLD), None, ("CIAŁO", "cieplejsze", HOT), ACC, "jako jedyny skutek: niemożliwe", True),
            (("CIAŁO", "chłodniejsze", COLD), ("URZĄDZENIE", "", "#F6F2E9"), ("CIAŁO", "cieplejsze", HOT), ACC, "z dopływem pracy: możliwe", False))
    for i, (a, mid, c, col, caption, crossed) in enumerate(rows):
        y = 30 + i * 95
        b += [text(20, y + 32, caption, "start", 13), box(250, y, 120, 54, *a, size=12)]
        if mid:
            b += [box(410, y, 120, 54, *mid, size=12), box(570, y, 120, 54, *c, size=12),
                  qline(372, y + 27, 408, y + 27, col, 3, arrow=True, cls="q-construct"),
                  qline(532, y + 27, 568, y + 27, HEAT, 3, arrow=True, cls="q-accent"),
                  qline(470, y - 22, 470, y - 2, GREEN, 3, arrow=True, cls="q-construct"),
                  qtext(478, y - 8, "W", "start", 14, GREEN, True, cls="q-construct-text")]
        else:
            b += [box(490, y, 120, 54, *c, size=12), qline(372, y + 27, 488, y + 27, col, 3, arrow=True, cls="q-accent"),
                  qtext(430, y + 18, "Q", size=14, c=col, italic=True, cls="q-accent-text")]
            if crossed:
                b += [qline(414, y + 12, 446, y + 42, HEAT, 3, cls="q-accent"),
                      qline(446, y + 12, 414, y + 42, HEAT, 3, cls="q-accent")]
    return dual_svg(710, 305, "".join(b))


def course_figure_svg(code, height, title, body, dual=False, hatches=False):
    content = [f"<title>{title}</title>", f'<rect width="610" height="{height}" fill="{PAPER}"/>', *body]
    out = re.sub(r'(?<=id=")[\w-]+|(?<=url\(#)[\w-]+',
                 lambda match: f"{code}-{'arrow' if match[0] == 'ar' else match[0]}",
                 svg(610, height, "\n".join(content)))
    if dual and 'data-dual-style="' not in out:
        out = out.replace("<svg ", '<svg data-dual-style="quanta" ', 1)
    if hatches:
        pat = ('<pattern id="drg-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'
               '<line x1="0" y1="0" x2="0" y2="7" stroke="#171614" stroke-width="1.1" stroke-opacity="0.32"/></pattern>')
        out = out.replace("</defs>", pat + "</defs>", 1)
    return out


def f_motion_data():
    times = (1, 3, 5, 7, 9)
    positions = (2, 8, 14, 10, 6)
    axis = Axes(71, 231, 470, 160, (0, 10), (0, 16))
    body = [rect(12, 12, 586, 258, PAPER, GRID, 1, 4),
            text(28, 40, "A. Położenie w funkcji czasu", "start", 18, weight="bold"),
            axis.draw([1, 3, 5, 7, 9], [0, 4, 8, 12, 16], "", "x [m]"),
            text(568, 253, "t [s]", "end", 12)]
    points = [axis.p(t, x) for t, x in zip(times, positions)]
    body += [qline(*points[0], *points[2], ACC, 2.8, cls="q-accent"),
             qline(*points[2], *points[-1], HEAT, 2.8, cls="q-dash"),
             qtext(195, 115, "+3 m/s", size=13, c=ACC, weight="bold", cls="q-accent-text"),
             qtext(435, 104, "−2 m/s", size=13, c=HEAT, weight="bold", cls="q-construct-text")]
    for x, y in points:
        body.append(f'<circle cx="{x}" cy="{y}" r="4" fill="{PAPER}" stroke="{INK}" stroke-width="1.5"/>')

    body += [rect(12, 282, 586, 142, PAPER, GRID, 1, 4),
             text(28, 310, "B. Dane z wykresu", "start", 18, weight="bold"),
             line(31, 371, 575, 371, GRID, 1.2),
             text(36, 355, "t [s]", "start", 13, weight="bold"),
             text(36, 398, "x [m]", "start", 13, weight="bold")]
    for index, (t, x) in enumerate(zip(times, positions)):
        column = 168 + index * 92
        body += [text(column, 355, str(t), size=14), text(column, 398, str(x), size=14)]

    body += [rect(12, 436, 586, 151, PAPER, GRID, 1, 4),
             text(28, 464, "C. Zwrot ruchu na osi położenia", "start", 18, weight="bold")]
    axis = Axes(70, 548, 470, 1, (0, 16), (0, 1))
    body += [line(70, 548, 555, 548, INK, 1.5, arrow=True),
             text(570, 572, "x [m]", "end", 12)]
    start, turn, end = [axis.p(value, 0)[0] for value in (positions[0], positions[2], positions[-1])]
    body += [qline(start, 497, turn, 497, ACC, 2.8, arrow=True, cls="q-accent"),
             qline(turn, 525, end, 525, HEAT, 2.8, arrow=True, cls="q-dash")]
    for x, label in ((start, "2"), (end, "6"), (turn, "14")):
        body += [line(x, 541, x, 554, INK, 1.3), text(x, 572, label, size=13)]
    return course_figure_svg("w01", 599, "Dane tego samego ruchu na wykresie, w tabeli i na osi", body, dual=True)


def f_spring_measurements():
    body = [rect(12, 12, 586, 238, PAPER, GRID, 1, 4),
            text(28, 40, "A. Pomiar wydłużenia sprężyny", "start", 18, weight="bold"),
            line(116, 72, 299, 72, INK, 3),
            line(116, 72, 116, 216, INK, 3),
            line(86, 216, 145, 216, INK, 3),
            line(265, 72, 265, 84, INK, 1.7),
            qrect(331, 84, 27, 128, FILL, INK, 1.2, cls="q-fill")]
    spring = ["265,84", "265,92"]
    for turn in range(13):
        x = 252 if turn % 2 == 0 else 278
        spring.append(f"{x},{95 + turn * 6}")
    spring += ["265,176", "265,185"]
    body += [f'<polyline class="q-accent" points="{" ".join(spring)}" fill="none" stroke="{ACC}" stroke-width="2.4"/>',
             qrect(243, 185, 44, 28, "#E4EDF2", INK, 1.4, 2, cls="q-fill"),
             qline(287, 185, 355, 185, HEAT, 1.7, cls="q-accent"),
             line(252, 131, 355, 131, METAL, 1.3, dash="5 4")]
    for index in range(13):
        y = 86 + index * 9
        body.append(line(332, y, 343 if index % 3 == 0 else 338, y, INK, 1))
    body += [text(370, 135, "odczyt bez obciążenia", "start", 12),
             qtext(370, 189, "odczyt z obciążeniem", "start", 12, HEAT, cls="q-accent-text"),
             text(184, 203, "obciążnik", size=12),
             line(224, 199, 240, 199, INK, 1.4, arrow=True),
             text(304, 235, "Wydłużenie to różnica dwóch odczytów.", size=12)]

    axis = Axes(75, 521, 469, 183, (0, 2.2), (0, 4.5))
    body += [rect(12, 262, 586, 333, PAPER, GRID, 1, 4),
             text(28, 290, "B. Wyniki i model proporcjonalny", "start", 18, weight="bold"),
             axis.draw([0, 0.5, 1, 1.5, 2], [0, 1, 2, 3, 4], "", "Δl [cm]"),
             qline(*axis.p(0, 0), *axis.p(2.15, 4.3), ACC, 2.2, cls="q-construct"),
             text(562, 542, "F [N]", "end", 12)]
    uncertainty = 0.10
    for force, extension in ((0.5, 1.04), (1.0, 1.93), (1.5, 3.06), (2.0, 4.02)):
        x, y = axis.p(force, extension)
        _, low = axis.p(force, extension - uncertainty)
        _, high = axis.p(force, extension + uncertainty)
        body += [qline(x, low, x, high, HEAT, 1.9, cls="q-accent"),
                 qline(x - 5, low, x + 5, low, HEAT, 1.6, cls="q-accent"),
                 qline(x - 5, high, x + 5, high, HEAT, 1.6, cls="q-accent"),
                 f'<circle class="q-accent-text" cx="{x}" cy="{y}" r="3" fill="{HEAT}"/>']
    body += [qline(36, 567, 53, 567, ACC, 2.2, cls="q-construct"),
             text(60, 571, "model 2,00 cm/N", "start", 12),
             qline(339, 559, 339, 574, HEAT, 1.8, cls="q-accent"),
             qline(335, 559, 343, 559, HEAT, 1.4, cls="q-accent"),
             qline(335, 574, 343, 574, HEAT, 1.4, cls="q-accent"),
             text(350, 571, "niepewność ±0,10 cm", "start", 12)]
    return course_figure_svg("w02", 607, "Pomiar wydłużenia i porównanie z modelem sprężyny", body, dual=True)


def f_doppler():
    center_x, wave_step = 322, 27
    body = []
    for top, drift, title in (
        (12, 0, "A. Źródło nieruchome"),
        (280, 9, "B. Źródło porusza się w prawo"),
    ):
        center_y = top + 139
        body += [rect(12, top, 586, 258, PAPER, GRID, 1, 4),
                 text(28, top + 28, title, "start", 18, weight="bold"),
                 line(92, center_y, 552, center_y, GRID, 1.2, dash="5 4")]
        for age in (3, 2, 1):
            emission_x = center_x - age * drift
            body += [f'<circle class="q-construct" cx="{emission_x}" cy="{center_y}" r="{age * wave_step}"'
                     f' fill="none" stroke="{ACC}" stroke-width="2.4"/>']
            if drift:
                body.append(f'<circle class="q-accent-text" cx="{emission_x}" cy="{center_y}" r="2.3" fill="{ACC}"/>')
        body += [f'<circle class="q-solid" cx="{center_x}" cy="{center_y}" r="5" fill="{HEAT}"/>',
                 qtext(center_x + 6, center_y + 15, "S", "start", 13, HEAT, weight="bold", cls="q-accent-text")]
        if drift:
            body += [qline(416, center_y, 494, center_y, HEAT, 2.4, arrow=True, cls="q-accent"),
                     qtext(455, center_y - 11, "prędkość vₛ", size=13, c=HEAT, italic=True, cls="q-accent-text")]

        for sign, step, label in (
            (-1, wave_step + drift, "λ za źródłem" if drift else "λ₀"),
            (1, wave_step - drift, "λ przed źródłem" if drift else "λ₀"),
        ):
            start = center_x + sign * 2 * step
            end = center_x + sign * 3 * step
            for x in (start, end):
                body.append(line(x, center_y + 4, x, top + 226, METAL, 1, dash="4 4"))
                body.append(line(x, top + 222, x, top + 230, INK, 1.5))
            body += [line(start, top + 226, end, top + 226, INK, 1.8),
                     text((start + end) / 2, top + 247, label, size=13)]
    return course_figure_svg("fo01", 550, "Efekt Dopplera dla punktowego źródła dźwięku", body, dual=True)


def f_refraction():
    n_glass, n_air = 1.5, 1.0
    critical = math.asin(n_air / n_glass)
    body = [rect(12, 12, 586, 238, PAPER, GRID, 1, 4),
            text(28, 40, "A. Od szkła do powietrza", "start", 18, weight="bold")]
    for x, angle, label in (
        (172, math.radians(30), "Padanie pod kątem 30°"),
        (444, critical, "Kąt graniczny ≈ 41,8°"),
    ):
        y = 137
        beta = math.asin(min(1, n_glass * math.sin(angle) / n_air))
        dx, dy = 62 * math.sin(angle), 62 * math.cos(angle)
        body += [qrect(x - 126, y, 252, 67, FILL, "none", 0.8, cls="q-drg-hatch"),
                 line(x - 126, y, x + 126, y, INK, 1.5),
                 line(x, y - 64, x, y + 67, METAL, 1.4, dash="5 3"),
                 text(x - 120, y - 8, "powietrze", "start", 12),
                 text(x - 120, y + 57, "szkło", "start", 12),
                 qline(x - dx, y + dy, x, y, ACC, 2.6, arrow=True, cls="q-construct"),
                 qline(x, y, x + dx, y + dy, ACC, 2.6, arrow=True, cls="q-construct"),
                 qline(x, y, x + 78 * math.sin(beta), y - 78 * math.cos(beta), HEAT, 2.6, arrow=True, cls="q-accent"),
                 qtext(x - 36, y + 25, "α", size=13, c=ACC, italic=True, cls="q-construct-text"),
                 text(x, 230, label, size=13)]
        if angle < critical:
            body.append(qtext(x + 54, y - 25, "β ≈ 48,6°", "start", 12, HEAT, cls="q-accent-text"))
        else:
            body.append(qtext(x + 35, y - 13, "β = 90°", "start", 12, HEAT, cls="q-accent-text"))

    left, right, center_y, core_height, run = 56, 548, 369, 34, 160
    upper, lower = center_y - core_height / 2, center_y + core_height / 2
    body += [rect(12, 262, 586, 204, PAPER, GRID, 1, 4),
             text(28, 290, "B. Światłowód", "start", 18, weight="bold"),
             qrect(left, 327, right - left, 84, FILL, INK, 1.2, cls="q-drg-hatch"),
             qrect(left, upper, right - left, core_height, "#E4EDF2", INK, 1.2, cls="q-badge"),
             text(left, 319, "Płaszcz n = 1,44", "start", 13),
             text(right, 319, "Rdzeń n = 1,48", "end", 13)]
    ray = [(left, center_y), (left + run / 2, upper), (left + 1.5 * run, lower),
           (left + 2.5 * run, upper), (right, upper + (right - left - 2.5 * run) * core_height / run)]
    for start, end in zip(ray, ray[1:]):
        body.append(qline(*start, *end, ACC, 2.6, arrow=True, cls="q-accent"))
    body += [line(ray[2][0], lower - 32, ray[2][0], lower + 20, INK, 1, dash="4 4"),
             text(302, 443, "Kąt padania ≈ 78° > kąt graniczny ≈ 76,6°", size=13)]

    body += [rect(12, 478, 586, 170, PAPER, GRID, 1, 4),
             text(28, 507, "C. Dwa polaryzatory", "start", 18, weight="bold")]
    for y, crossed in ((545, False), (608, True)):
        for x, horizontal in ((196, False), (350, crossed)):
            body.append(qrect(x - 22, y - 20, 44, 40, FILL, INK, 1.3, 2, cls="q-fill"))
            body.append(qline(x - 15, y, x + 15, y, ACC, 2.7, cls="q-accent") if horizontal
                        else qline(x, y - 15, x, y + 15, ACC, 2.7, cls="q-accent"))
        body += [qline(82, y, 165, y, ACC, 2.4, arrow=True, cls="q-accent"),
                 qline(222, y, 319, y, ACC, 2.4, arrow=True, cls="q-accent"),
                 text(263, y - 8, "I₁", size=13),
                 text(378, y - 12, "90°" if crossed else "0°", "start", 12)]
        if crossed:
            body.append(text(497, y + 5, "I = 0", size=14, weight="bold"))
        else:
            body += [qline(380, y, 448, y, ACC, 2.4, arrow=True, cls="q-accent"),
                     text(497, y + 5, "I = I₁", size=14, weight="bold")]
    return course_figure_svg("fo02", 660, "Załamanie, światłowód i polaryzacja", body, dual=True, hatches=True)


def f_interference():
    screen, center_y, pitch = 303, 178, 26
    body = [rect(12, 12, 586, 332, PAPER, GRID, 1, 4),
            text(28, 40, "A. Dwie spójne szczeliny", "start", 18, weight="bold"),
            text(113, 65, "Szczeliny", size=13),
            text(screen + 5, 65, "Ekran", size=13),
            text(456, 65, "Profil natężenia", size=13),
            line(56, center_y, 566, center_y, METAL, 1.1, dash="5 4")]
    for start, end in ((71, 127), (139, 217), (229, 285)):
        body.append(line(113, start, 113, end, INK, 3))
    body += [qline(113, 133, screen, center_y - pitch, ACC, 2.6, cls="q-accent"),
             qline(113, 223, screen, center_y - pitch, HEAT, 2.6, cls="q-dash"),
             qtext(197, 138, "r₁", size=13, c=ACC, weight="bold", cls="q-accent-text"),
             qtext(197, 207, "r₂", size=13, c=HEAT, weight="bold", cls="q-construct-text"),
             text(316, center_y - pitch - 7, "P", "start", 13, weight="bold"),
             text(143, 321, "Δr = r₂ − r₁", size=13),
             text(444, 321, "I / Iₘₐₓ", size=13)]
    profile_origin, profile_width = 373, 184
    curve, stops = [], []
    for step in range(-52, 53):
        u = step / 13
        y = center_y - u * pitch
        intensity = math.cos(math.pi * u) ** 2
        curve.append(f"{profile_origin + intensity * profile_width:.1f},{y:.1f}")
        stops.append(f'<stop class="q-stop-ink" offset="{(4 - u) / 8:.5f}" stop-color="{ACC}"'
                     f' stop-opacity="{1 - intensity:.3f}"/>')
    body += ['<defs><linearGradient id="screen-light" x2="0%" y2="100%">'
             + "".join(reversed(stops)) + "</linearGradient></defs>",
             rect(screen, center_y - 4 * pitch, 12, 8 * pitch, "url(#screen-light)", METAL, 1),
             f'<circle cx="{screen}" cy="{center_y - pitch}" r="3.2" fill="{INK}"/>',
             line(profile_origin, 73, profile_origin, 283, INK, 1),
             line(profile_origin, 294, profile_origin + profile_width + 12, 294, INK, 1.4, arrow=True),
             text(profile_origin, 313, "0", size=12),
             text(profile_origin + profile_width, 313, "1", size=12),
             text(353, center_y + 5, "m = 0", "end", 12),
             f'<polyline class="q-accent" points="{" ".join(curve)}" fill="none" stroke="{ACC}" stroke-width="2.5"/>',
             text(303, 336, "Idealizacja wąskich szczelin. Geometria po lewej poza skalą.", size=11)]

    body += [rect(12, 356, 586, 260, PAPER, GRID, 1, 4),
             text(28, 385, "B. Siatka dyfrakcyjna", "start", 18, weight="bold"),
             text(28, 409, "Przykład: λ/d = 0,40, padanie prostopadłe", "start", 13),
             qline(54, 512, 157, 512, ACC, 2.6, arrow=True, cls="q-accent"),
             line(164, 435, 164, 589, INK, 2.4, dash="6 3")]
    # The origin sits in the grating plane, with the positive order above the axis.
    for order in (-2, -1, 0, 1, 2):
        angle = math.asin(0.4 * order)
        dx = 95 * math.cos(angle)
        dy = 95 * math.sin(angle)
        body += [qline(164, 512, 164 + dx, 512 - dy, ACC, 2.4, arrow=True, cls="q-accent"),
                 text(177 + dx, 517 - dy, f"m = {order:+d}" if order else "m = 0", "start", 13)]
    body += [text(390, 487, "d sin θ = mλ", "start", 15),
             text(390, 514, "|mλ/d| ≤ 1", "start", 14),
             text(390, 545, "Rząd 3 jest niemożliwy", "start", 12)]
    return course_figure_svg("fo03", 628, "Interferencja i rzędy siatki dyfrakcyjnej", body, dual=True)


def f_lens_images():
    focal_length, object_height = 12, 4
    scale, origin_x = 8, 240
    body = []

    for top, distance, title, result in (
        (12, 18, "A. Obraz rzeczywisty", "Odwrócony, wysokość 2× · ekran 36 cm za soczewką"),
        (266, 6, "B. Obraz pozorny", "Prosty, wysokość 2× · 12 cm przed soczewką"),
    ):
        origin_y = top + 139

        def point(s, h):
            return origin_x + scale * s, origin_y - scale * h

        def segment(start, end, color, width=2, arrow=False, dash="", cls=""):
            if cls:
                return qline(*point(*start), *point(*end), color, width, arrow, dash, cls=cls)
            return line(*point(*start), *point(*end), color, width, arrow, dash)

        image_s = focal_length * distance / (distance - focal_length)
        image_h = -object_height * image_s / distance
        is_real = image_s > 0
        panel = "real" if is_real else "virtual"
        tip = (-distance, object_height)
        body += [f'<g data-fo04-panel="{panel}">',
                 rect(12, top, 586, 246, PAPER, GRID, 1, 4),
                 text(28, top + 27, title, "start", 18, weight="bold"),
                 text(28, top + 49, result, "start", 13)]

        for s in (-18, -12, -6, 6, 12, 18, 24, 30, 36):
            body.append(segment((s, -10), (s, 9), GRID, 1))
            body.append(segment((s, -0.5), (s, 0.5), INK, 1))
            if s == 36:
                body.append(text(point(s, 0)[0] - 8, origin_y + 20, "36", "end", size=13))
            elif s not in (6, 18, 30):
                body.append(text(point(s, 0)[0], origin_y + 20, str(s).replace("-", "−"), size=13))
        for h in (-8, -4, 4, 8):
            _, y = point(0, h)
            body += [segment((-24, h), (41, h), GRID, 1),
                     text(43, y + 5, str(h).replace("-", "−"), "end", 12)]

        body += [segment((-24, 0), (42, 0), INK, 1.6, arrow=True),
                 text(585, origin_y + 22, "s [cm]", "end", 13),
                 text(origin_x + 14, top + 69, "h [cm]", "start", 12),
                 f'<path d="M{origin_x} {top+61}V{top+223} '
                 f'M{origin_x-7} {top+72}l7 -11 7 11 '
                 f'M{origin_x-7} {top+212}l7 11 7 -11" '
                 f'fill="none" stroke="{INK}" stroke-width="2"/>',
                 text(origin_x - 8, origin_y + 19, "O", "end", 13, italic=True)]

        if is_real:
            screen_x = point(image_s, 0)[0]
            body += [qrect(screen_x, top + 64, 5, 151, FILL, INK, 1, cls="q-drg-hatch"),
                     text(screen_x + 13, top + 82, "ekran", "start", 12)]
            central_end = refracted_end = (image_s, image_h)
        else:
            body += [segment((image_s, image_h), tip, ACC, 2, dash="6 4", cls="q-construct"),
                     segment((image_s, image_h), (0, object_height), ACC, 2, dash="6 4", cls="q-construct")]
            central_end = (15, -object_height * 15 / distance)
            refracted_end = (27, object_height * (1 - 27 / focal_length))

        body += [segment((-distance, 0), tip, HEAT, 2.4, arrow=True, cls="q-accent"),
                 segment((image_s, 0), (image_s, image_h), HEAT, 2.4,
                         arrow=True, dash="" if is_real else "5 3", cls="q-accent"),
                 '<g data-fo04-ray="central">' + segment(tip, central_end, ACC, 2.7, cls="q-construct") + '</g>',
                 '<g data-fo04-ray="parallel">' + segment(tip, (0, object_height), ACC, 2.7, cls="q-construct")
                 + segment((0, object_height), refracted_end, ACC, 2.7, cls="q-construct") + '</g>',
                 segment((-4, object_height), (-2, object_height), ACC, 2, arrow=True, cls="q-construct"),
                 segment((5, -object_height * 5 / distance), (7, -object_height * 7 / distance),
                         ACC, 2, arrow=True, cls="q-construct"),
                 segment((5, object_height * (1 - 5 / focal_length)),
                         (7, object_height * (1 - 7 / focal_length)), ACC, 2, arrow=True, cls="q-construct")]
        for s, label in ((-focal_length, "F₁"), (focal_length, "F₂")):
            x, y = point(s, 0)
            body += [f'<circle cx="{x}" cy="{y}" r="3" fill="{INK}"/>',
                     text(x - 7, y - 10, label, "end", 14, italic=True)]
        body.append("</g>")

    body += [qline(22, 532, 54, 532, ACC, 2.6, cls="q-construct"),
             text(61, 537, "promień", "start", 13),
             qline(156, 532, 188, 532, ACC, 2, dash="6 4", cls="q-construct"),
             text(195, 537, "przedłużenie", "start", 13),
             qline(355, 532, 383, 532, HEAT, 2.4, arrow=True, cls="q-accent"),
             text(391, 537, "przedmiot lub obraz", "start", 13)]
    return course_figure_svg("fo04", 552, "Soczewka skupiająca. Obraz rzeczywisty i pozorny", body, dual=True, hatches=True)


def f_hydrogen_spectrum():
    energies = {n: -13.6 / n ** 2 for n in range(2, 6)}
    transitions = [(3, 232, "#B62D31", "#F56164"),
                   (4, 313, "#08798D", "#62D4E1"),
                   (5, 394, "#6243A1", "#AB87FB")]
    axis = Axes(71, 296, 485, 222, (0, 1), (-4, 0))
    body = [rect(12, 12, 586, 310, PAPER, GRID, 1, 4),
            text(28, 40, "A. Poziomy energetyczne wodoru", "start", 18, weight="bold"),
            line(71, 296, 71, 61, INK, 1.6, arrow=True),
            text(82, 65, "E [eV]", "start", 13)]
    for energy in (0, -1, -2, -3, -4):
        x, y = axis.p(0, energy)
        body += [line(x, y, x + 485, y, GRID, 1, dash="4 4"),
                 text(x - 9, y + 4, fmt(energy), "end", 12)]
    body += [line(124, 74, 438, 74, METAL, 1.4, dash="6 4"),
             text(449, 78, "próg jonizacji", "start", 13)]
    for n, energy in energies.items():
        _, y = axis.p(0, energy)
        body += [line(124, y, 438, y, INK, 1.6),
                 text(449, y + 4, f"n = {n}", "start", 13)]
    _, final_y = axis.p(0, energies[2])
    for n, x, color, _ in transitions:
        _, y = axis.p(0, energies[n])
        body.append(qline(x, y + 2, x, final_y - 2, color, 3, arrow=True, cls="q-accent"))
    body.append(text(125, 311, "Zakres osi od −4 eV. Stan podstawowy ma E = −13,6 eV.", "start", 11))

    left, right, base = 62, 544, 470
    axis = Axes(left, base, right - left, 60, (400, 700), (0, 1))
    body += [rect(12, 334, 586, 188, PAPER, GRID, 1, 4),
             text(28, 362, "B. Trzy linie serii Balmera", "start", 18, weight="bold"),
             qrect(left, 415, right - left, 38, "#171923", "none", 1.2, 2, cls="q-badge"),
             line(left, base, right + 13, base, INK, 1.5, arrow=True),
             text(566, 507, "λ [nm]", "end", 12)]
    for tick in range(400, 701, 50):
        x, _ = axis.p(tick, 0)
        body += [line(x, base - 4, x, base + 4, INK, 1.2), text(x, base + 22, str(tick), size=12)]
    for n, _, color, spectrum_color in transitions:
        wavelength = 1240 / (energies[n] - energies[2])
        x, _ = axis.p(wavelength, 0)
        body += [qline(x, 415, x, 453, spectrum_color, 4, cls="q-accent"),
                 qtext(x, 390, f"{n} → 2", size=13, c=color, weight="bold", cls="q-accent-text"),
                 qtext(x, 407, f"{wavelength:.0f} nm", size=11, c=color, cls="q-accent-text")]
    return course_figure_svg("fa01", 534, "Wodór. Poziomy energetyczne i widmo Balmera", body, dual=True)


def f_photoelectric():
    body = [rect(12, 12, 586, 199, PAPER, GRID, 1, 4),
            text(28, 40, "A. Emisja w fotokomórce", "start", 18, weight="bold"),
            qrect(172, 65, 346, 91, "#E4EDF2", INK, 1.4, 36, cls="q-fill"),
            text(344, 83, "próżnia", size=11),
            line(238, 95, 238, 143, INK, 4),
            line(465, 95, 465, 143, INK, 4),
            qline(60, 75, 235, 109, HEAT, 2.8, arrow=True, cls="q-dash"),
            qtext(119, 68, "foton hf", size=13, c=HEAT, italic=True, cls="q-accent-text"),
            qline(242, 119, 445, 119, ACC, 2.8, arrow=True, cls="q-accent"),
            qtext(352, 109, "elektron", size=13, c=ACC, cls="q-construct-text"),
            line(238, 143, 238, 166, INK, 1.3),
            line(465, 143, 465, 166, INK, 1.3),
            text(238, 187, "oświetlona katoda", size=13),
            text(465, 187, "anoda", size=13)]

    body += [rect(12, 223, 586, 254, PAPER, GRID, 1, 4),
             text(28, 251, "B. Energia kinetyczna fotoelektronów", "start", 18, weight="bold"),
             text(330, 300, "Praca wyjścia W = 2,20 eV", "start", 12)]
    axis = Axes(77, 419, 452, 117, (0, 10), (0, 2))
    body += [axis.draw([0, 2, 4, 6, 8, 10], [0, 1, 2], "", "E_{k,max} [eV]"),
             text(548, 457, "f [10¹⁴ Hz]", "end", 12)]
    h, work = 0.41356677, 2.20
    threshold = work / h
    x0, y0 = axis.p(threshold, 0)
    x1, y1 = axis.p(10, h * 10 - work)
    body += [qline(x0, y0, x1, y1, ACC, 2.8, cls="q-accent"),
             f'<circle class="q-solid" cx="{x0:.1f}" cy="{y0:.1f}" r="3.8" fill="{ACC}"/>',
             qtext(x0, 458, f"próg ≈ {fmt(round(threshold, 2))}", size=12, c=ACC, cls="q-construct-text"),
             qtext(167, 368, "Brak emisji", size=12, c=HEAT, cls="q-accent-text")]

    body += [rect(12, 489, 586, 220, PAPER, GRID, 1, 4),
             text(28, 517, "C. Pojedyncze trafienia elektronów", "start", 18, weight="bold"),
             qrect(55, 539, 500, 94, "#E4EDF2", METAL, 1.2, cls="q-fill"),
             text(55, 691, "Gęstość trafień rośnie w położeniach maksimów interferencji.", "start", 12)]
    rng = random.Random(72)
    count = 0
    while count < 280:
        x = rng.random()
        if rng.random() <= math.cos(5 * math.pi * x) ** 2:
            y = rng.uniform(543, 629)
            body.append(f'<circle class="q-accent-text" cx="{58 + x * 494:.2f}" cy="{y:.2f}" r="1.25" fill="{ACC}"/>')
            count += 1
    for maximum in range(6):
        x = 58 + maximum * 494 / 5
        body.append(qline(x, 636, x, 650, ACC, 1.6, cls="q-construct"))
    body.append(qtext(305, 668, "położenia maksimów modelu", size=11, c=ACC, cls="q-construct-text"))
    return course_figure_svg("fa02", 721, "Fotoefekt zewnętrzny i interferencja elektronów", body, dual=True)


def f_light_clock():
    def sub(v):
        return f'<tspan baseline-shift="sub" font-size="72%">{v}</tspan>'

    def sup(v):
        return f'<tspan baseline-shift="super" font-size="72%">{v}</tspan>'

    quanta_blue = "#244F7A"
    quanta_orange = "#C45123"
    quanta_fill = "#EDF3F8"
    quanta_warm = "#FAE7DF"
    quanta_shadow = "#E9E4DA"
    muted = "#6A645B"

    def open_clock(cx, y_top, y_bot, half_w=26, ghost=False):
        cls_stroke = "q-ghost" if ghost else "q-construct"
        dash = ' stroke-dasharray="5 3"' if ghost else ""
        op = ' opacity="0.62"' if ghost else ""
        mirror_fill = "none" if ghost else quanta_blue
        out = []
        if not ghost:
            out.append(
                f'<ellipse class="q-shadow" cx="{cx:.1f}" cy="{y_bot + 13:.1f}" rx="{half_w + 5:.1f}" ry="4" fill="{quanta_shadow}"/>'
            )
            out.append(
                f'<rect class="q-fill" x="{cx - half_w + 4:.1f}" y="{y_top:.1f}" '
                f'width="{2 * half_w - 8}" height="{y_bot - y_top}" fill="{quanta_fill}" stroke="none"/>'
            )
        out += [
            f'<line class="{cls_stroke}" x1="{cx - half_w + 4:.1f}" y1="{y_top:.1f}" x2="{cx - half_w + 4:.1f}" y2="{y_bot:.1f}" stroke="{quanta_blue}" stroke-width="1.0"{dash}{op}/>',
            f'<line class="{cls_stroke}" x1="{cx + half_w - 4:.1f}" y1="{y_top:.1f}" x2="{cx + half_w - 4:.1f}" y2="{y_bot:.1f}" stroke="{quanta_blue}" stroke-width="1.0"{dash}{op}/>',
            f'<rect class="{cls_stroke}" x="{cx - half_w:.1f}" y="{y_top - 5:.1f}" width="{2 * half_w}" height="5" rx="1" fill="{mirror_fill}" stroke="{quanta_blue}" stroke-width="1.2"{dash}{op}/>',
            f'<rect class="{cls_stroke}" x="{cx - half_w:.1f}" y="{y_bot:.1f}" width="{2 * half_w}" height="5" rx="1" fill="{mirror_fill}" stroke="{quanta_blue}" stroke-width="1.2"{dash}{op}/>',
        ]
        return out

    def badge(cx, cy, label):
        return (
            f'<circle class="q-badge" cx="{cx:.1f}" cy="{cy:.1f}" r="7.5" fill="{quanta_blue}" stroke="{PAPER}" stroke-width="1.4"/>'
            + f'<text class="q-badge-text" x="{cx:.1f}" y="{cy + 3.6:.1f}" text-anchor="middle" font-size="11.2" font-family="Segoe UI,system-ui,sans-serif" font-weight="bold" fill="{PAPER}">{label}</text>'
        )

    def label_sans(x, y, s, anchor="middle", size=12, c=INK, weight="", cls=""):
        cls_attr = f' class="{cls}"' if cls else ""
        w_attr = f' font-weight="{weight}"' if weight else ""
        return (
            f'<text{cls_attr} x="{x:.1f}" y="{y:.1f}" text-anchor="{anchor}" font-size="{size}" '
            f'font-family="Segoe UI,system-ui,sans-serif" fill="{c}"{w_attr}>{s}</text>'
        )

    # Strefa (a): Układ zegara (v = 0)
    h = 84
    y1_top, y1_bot = 74, 74 + h
    cx0 = 148
    body = [
        label_sans(20, 32, "(a) Układ zegara (v = 0)", "start", 13.5, quanta_blue, "bold", "q-construct-text"),
        *open_clock(cx0, y1_top, y1_bot, half_w=27, ghost=False),
        f'<line class="q-muted" x1="88" y1="{y1_top}" x2="88" y2="{y1_bot}" stroke="{muted}" stroke-width="1.2"/>',
        f'<line class="q-muted" x1="83" y1="{y1_top}" x2="93" y2="{y1_top}" stroke="{muted}" stroke-width="1.2"/>',
        f'<line class="q-muted" x1="83" y1="{y1_bot}" x2="93" y2="{y1_bot}" stroke="{muted}" stroke-width="1.2"/>',
        text(74, (y1_top + y1_bot) / 2 + 5, "h", "end", 13.5, muted, italic=True),
        f'<line class="q-accent" x1="{cx0 - 8}" y1="{y1_bot - 6}" x2="{cx0 - 8}" y2="{y1_top + 8}" stroke="{quanta_orange}" stroke-width="2.4" marker-end="url(#ar)"/>',
        f'<line class="q-accent" x1="{cx0 + 8}" y1="{y1_top + 6}" x2="{cx0 + 8}" y2="{y1_bot - 8}" stroke="{quanta_orange}" stroke-width="2.4" marker-end="url(#ar)"/>',
        badge(cx0 - 10, y1_bot, "1"),
        badge(cx0, y1_top, "2"),
        badge(cx0 + 10, y1_bot, "3"),
        label_sans(276, 94, "Droga impulsu:", "start", 13, muted),
        label_sans(416, 94, "2h", "start", 13.5, INK, "bold"),
        label_sans(276, 122, "Czas własny:", "start", 13, muted),
        label_sans(416, 122, "Δτ = 2h / c", "start", 13.5, INK, "bold"),
        label_sans(276, 150, "Przykład z lekcji:", "start", 13, muted),
        label_sans(416, 150, "6,0 μs", "start", 13.5, quanta_blue, "bold", "q-construct-text"),
        line(20, 196, 590, 196, GRID, 1),
    ]

    # Strefa (b): Układ obserwatora (v = 0,8c -> gamma = 5/3, drift = 112)
    y2_top, y2_bot = 276, 276 + h
    x1, x2, x3 = 193, 305, 417
    body += [
        label_sans(20, 226, "(b) Układ obserwatora (v = 0,8c)", "start", 13.5, quanta_orange, "bold", "q-accent-text"),
        *open_clock(x1, y2_top, y2_bot, half_w=26, ghost=True),
        *open_clock(x2, y2_top, y2_bot, half_w=26, ghost=False),
        *open_clock(x3, y2_top, y2_bot, half_w=26, ghost=True),
        label_sans(x1, y2_top - 22, "t = 0", "middle", 12, muted),
        label_sans(x2, y2_top - 22, "t = Δt / 2", "middle", 12.5, INK, "bold"),
        label_sans(x3, y2_top - 22, "t = Δt", "middle", 12, muted),
        f'<line class="q-muted" x1="{x2}" y1="{y2_top}" x2="{x2}" y2="{y2_bot}" stroke="{muted}" stroke-width="1.2" stroke-dasharray="4 3"/>',
        f'<polyline class="q-muted" points="{x2 - 9},{y2_bot} {x2 - 9},{y2_bot - 9} {x2},{y2_bot - 9}" fill="none" stroke="{muted}" stroke-width="1.1"/>',
        text(x2 + 11, (y2_top + y2_bot) / 2 + 5, "h", "start", 13, muted, italic=True),
        f'<line class="q-accent" x1="{x1}" y1="{y2_bot}" x2="{x2}" y2="{y2_top}" stroke="{quanta_orange}" stroke-width="2.5"/>',
        f'<line class="q-accent" x1="{x2}" y1="{y2_top}" x2="{x3}" y2="{y2_bot}" stroke="{quanta_orange}" stroke-width="2.5"/>',
        f'<line class="q-accent" x1="{x1 + (x2 - x1) * 0.44:.1f}" y1="{y2_bot + (y2_top - y2_bot) * 0.44:.1f}" x2="{x1 + (x2 - x1) * 0.56:.1f}" y2="{y2_bot + (y2_top - y2_bot) * 0.56:.1f}" stroke="{quanta_orange}" stroke-width="2.5" marker-end="url(#ar)"/>',
        f'<line class="q-accent" x1="{x2 + (x3 - x2) * 0.44:.1f}" y1="{y2_top + (y2_bot - y2_top) * 0.44:.1f}" x2="{x2 + (x3 - x2) * 0.56:.1f}" y2="{y2_top + (y2_bot - y2_top) * 0.56:.1f}" stroke="{quanta_orange}" stroke-width="2.5" marker-end="url(#ar)"/>',
        f'<g transform="rotate(-36.9 {x1 + 38:.1f} {y2_bot - 62:.1f})">'
        + label_sans(x1 + 38, y2_bot - 62, "c·Δt / 2", "middle", 12.5, quanta_orange, "bold", "q-accent-text")
        + "</g>",
        badge(x1, y2_bot, "1"),
        badge(x2, y2_top, "2"),
        badge(x3, y2_bot, "3"),
        f'<line class="q-construct" x1="{x1}" y1="{y2_bot + 26}" x2="{x2}" y2="{y2_bot + 26}" stroke="{quanta_blue}" stroke-width="1.4" marker-end="url(#ar)"/>',
        f'<line class="q-construct" x1="{x1}" y1="{y2_bot + 21}" x2="{x1}" y2="{y2_bot + 31}" stroke="{quanta_blue}" stroke-width="1.3"/>',
        label_sans((x1 + x2) / 2, y2_bot + 45, "v·Δt / 2", "middle", 12.5, quanta_blue, "bold", "q-construct-text"),
        f'<line class="q-accent" x1="{x2 + 24}" y1="{y2_bot + 26}" x2="{x3 - 6}" y2="{y2_bot + 26}" stroke="{quanta_orange}" stroke-width="1.8" marker-end="url(#ar)"/>',
        label_sans((x2 + 24 + x3 - 6) / 2, y2_bot + 45, "v = 0,8c", "middle", 12.5, quanta_orange, "bold", "q-accent-text"),
        line(20, 428, 590, 428, GRID, 1),
    ]

    # Strefa (c): Wyizolowany trójkąt (lewo) i bilans energii elektronu (prawo)
    tx0, ty0, tw, th = 56, 550, 112, 84
    bar_x, bar_w, bar_y, bar_h = 326, 256, 502, 34
    gamma = 5.0 / 3.0
    rest_w = bar_w / gamma
    kin_w = bar_w - rest_w
    body += [
        label_sans(20, 456, "(c) Trójkąt prędkości i dróg", "start", 13.5, quanta_blue, "bold", "q-construct-text"),
        f'<ellipse class="q-shadow" cx="{tx0 + tw / 2:.1f}" cy="{ty0 + 8:.1f}" rx="56" ry="3.5" fill="{quanta_shadow}"/>',
        f'<polygon class="q-fill" points="{tx0},{ty0} {tx0 + tw},{ty0} {tx0 + tw},{ty0 - th}" fill="{quanta_warm}" stroke="none"/>',
        f'<line class="q-construct" x1="{tx0}" y1="{ty0}" x2="{tx0 + tw}" y2="{ty0}" stroke="{quanta_blue}" stroke-width="1.6"/>',
        f'<line class="q-muted" x1="{tx0 + tw}" y1="{ty0}" x2="{tx0 + tw}" y2="{ty0 - th}" stroke="{muted}" stroke-width="1.5" stroke-dasharray="4 3"/>',
        f'<line class="q-accent" x1="{tx0}" y1="{ty0}" x2="{tx0 + tw}" y2="{ty0 - th}" stroke="{quanta_orange}" stroke-width="2.4"/>',
        f'<polyline class="q-muted" points="{tx0 + tw - 9},{ty0} {tx0 + tw - 9},{ty0 - 9} {tx0 + tw},{ty0 - 9}" fill="none" stroke="{muted}" stroke-width="1.1"/>',
        label_sans(tx0 + tw + 10, ty0 - th / 2 + 4, "h", "start", 12.5, muted),
        label_sans(tx0 + tw / 2, ty0 + 21, "(4/3)h", "middle", 12, quanta_blue, "bold", "q-construct-text"),
        f'<g transform="rotate(-36.9 {tx0 + 44:.1f} {ty0 - 48:.1f})">'
        + label_sans(tx0 + 44, ty0 - 48, "(5/3)h", "middle", 12, quanta_orange, "bold", "q-accent-text")
        + "</g>",
        label_sans(214, 502, "Δt = γΔτ", "start", 12.5, INK, "bold"),
        label_sans(214, 523, "Δt = (5/3)Δτ", "start", 12, muted),
        label_sans(214, 544, "→ 10,0 μs", "start", 13, quanta_orange, "bold", "q-accent-text"),

        line(302, 444, 302, 578, GRID, 1),
        label_sans(326, 456, "Bilans energii elektronu", "start", 13.5, quanta_blue, "bold", "q-construct-text"),
        f'<path class="q-muted" d="M{bar_x} {bar_y - 7}V{bar_y - 12}H{bar_x + bar_w}V{bar_y - 7}" fill="none" stroke="{muted}" stroke-width="1.1"/>',
        label_sans(bar_x + bar_w / 2, bar_y - 18, "E = γmc² ≈ 852 keV", "middle", 12, INK, "bold"),
        f'<rect class="q-bar-rest" x="{bar_x}" y="{bar_y}" width="{rest_w:.1f}" height="{bar_h}" fill="{quanta_fill}" stroke="{quanta_blue}" stroke-width="1.4"/>',
        f'<rect class="q-bar-kin" x="{bar_x + rest_w:.1f}" y="{bar_y}" width="{kin_w:.1f}" height="{bar_h}" fill="{quanta_warm}" stroke="{quanta_orange}" stroke-width="1.4"/>',
        label_sans(bar_x + rest_w / 2, bar_y + 21, "E₀ = 511 keV", "middle", 11.5, quanta_blue, "bold", "q-construct-text"),
        label_sans(bar_x + rest_w + kin_w / 2, bar_y + 21, f"E{sub('k')} ≈ 341 keV", "middle", 11.5, quanta_orange, "bold", "q-accent-text"),
        label_sans(bar_x, bar_y + bar_h + 18, "0", "middle", 11, muted),
        label_sans(bar_x + rest_w, bar_y + bar_h + 18, "511", "middle", 11, muted),
        label_sans(bar_x + bar_w, bar_y + bar_h + 18, "852 keV", "end", 11, muted),
    ]
    svg_text = course_figure_svg("fj01", 596, "Zegar świetlny dla v = 0,8c i bilans energii elektronu", body)
    return svg_text.replace("<svg ", '<svg data-dual-style="quanta" ', 1)


def f_nuclides():
    def sub(v):
        return f'<tspan baseline-shift="sub" font-size="72%">{v}</tspan>'

    def sup(v):
        return f'<tspan baseline-shift="super" font-size="72%">{v}</tspan>'

    quanta_blue = "#244F7A"
    quanta_orange = "#C45123"
    quanta_fill = "#EDF3F8"
    quanta_warm = "#FAE7DF"
    quanta_shadow = "#E9E4DA"
    muted = "#6A645B"
    sans = "Segoe UI,system-ui,sans-serif"

    def label_sans(x, y, s, anchor="middle", size=12, c=INK, weight="", cls=""):
        cls_attr = f' class="{cls}"' if cls else ""
        w_attr = f' font-weight="{weight}"' if weight else ""
        return (
            f'<text{cls_attr} x="{x:.1f}" y="{y:.1f}" text-anchor="{anchor}" font-size="{size}" '
            f'font-family="{sans}" fill="{c}"{w_attr}>{s}</text>'
        )

    def nucleus_circle(cx, cy, r, lbl="", excited=False):
        out = [
            f'<ellipse class="q-shadow" cx="{cx:.1f}" cy="{cy + r + 5:.1f}" rx="{r * 0.85:.1f}" ry="2.8" fill="{quanta_shadow}"/>',
            f'<circle class="q-fill" cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="{quanta_fill}" stroke="none"/>',
            f'<circle class="q-construct" cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="none" stroke="{quanta_blue}" stroke-width="1.6"/>',
        ]
        if excited:
            out.append(
                f'<circle class="q-ghost" cx="{cx:.1f}" cy="{cy:.1f}" r="{r + 5:.1f}" fill="none" stroke="{quanta_blue}" stroke-width="1.2" stroke-dasharray="4 3"/>'
            )
        if lbl:
            out.append(label_sans(cx, cy + 4, lbl, "middle", 11, INK, "bold"))
        return out

    body = [
        label_sans(20, 32, "(a) Zapis nuklidu i trzy przemiany jądrowe", "start", 13.5, quanta_blue, "bold", "q-construct-text"),
        # Anatomia zapisu 238/92 U
        f'<ellipse class="q-shadow" cx="122" cy="120" rx="44" ry="3.5" fill="{quanta_shadow}"/>',
        label_sans(104, 80, "238", "end", 15.5, quanta_orange, "bold", "q-accent-text"),
        label_sans(104, 110, "92", "end", 15.5, quanta_blue, "bold", "q-construct-text"),
        label_sans(110, 102, "U", "start", 33, INK, "bold"),
        f'<line class="q-accent" x1="112" y1="74" x2="216" y2="66" stroke="{quanta_orange}" stroke-width="1.1"/>',
        label_sans(224, 70, "A = 238 · liczba masowa (protony + neutrony)", "start", 12, INK),
        f'<line class="q-construct" x1="112" y1="104" x2="216" y2="92" stroke="{quanta_blue}" stroke-width="1.1"/>',
        label_sans(224, 96, "Z = 92 · liczba atomowa (protony)", "start", 12, INK),
        f'<line class="q-muted" x1="142" y1="116" x2="216" y2="118" stroke="{muted}" stroke-width="1.1"/>',
        label_sans(224, 122, "A − Z = 146 · liczba neutronów", "start", 12, muted),
        line(20, 138, 590, 138, GRID, 1),
    ]

    # Wiersz 1: rozpad alfa
    y1 = 169
    body += [
        label_sans(30, y1 + 4, "α", "middle", 15, quanta_orange, "bold", "q-accent-text"),
        *nucleus_circle(84, y1, 15, "A, Z"),
        f'<line class="q-construct" x1="106" y1="{y1}" x2="144" y2="{y1}" stroke="{quanta_blue}" stroke-width="1.5" marker-end="url(#ar)"/>',
        *nucleus_circle(174, y1, 12.5, ""),
        label_sans(174, y1 + 24, "A−4, Z−2", "middle", 10.2, muted),
        label_sans(202, y1 + 4, "+", "middle", 13, muted),
        f'<circle class="q-accent q-fill" cx="223" cy="{y1 - 3}" r="3.4" fill="{quanta_warm}" stroke="{quanta_orange}" stroke-width="1.2"/>',
        f'<circle class="q-construct q-fill" cx="230" cy="{y1 - 3}" r="3.4" fill="{quanta_fill}" stroke="{quanta_blue}" stroke-width="1.2"/>',
        f'<circle class="q-construct q-fill" cx="223" cy="{y1 + 4}" r="3.4" fill="{quanta_fill}" stroke="{quanta_blue}" stroke-width="1.2"/>',
        f'<circle class="q-accent q-fill" cx="230" cy="{y1 + 4}" r="3.4" fill="{quanta_warm}" stroke="{quanta_orange}" stroke-width="1.2"/>',
        label_sans(244, y1 + 4, f"{sup('4')}{sub('2')}He", "start", 12, quanta_orange, "bold", "q-accent-text"),
        label_sans(348, y1 + 4, "A − 4,   Z − 2", "start", 12.5, INK, "bold"),
        label_sans(458, y1 + 4, f"{sup('238')}U → {sup('234')}Th + {sup('4')}He", "start", 11.5, muted),
        line(20, 199, 590, 199, "#ECE7DC", 0.9),
    ]

    # Wiersz 2: rozpad beta-
    y2 = 228
    body += [
        label_sans(30, y2 + 4, f"β{sup('−')}", "middle", 15, quanta_orange, "bold", "q-accent-text"),
        *nucleus_circle(84, y2, 14, "A, Z"),
        f'<line class="q-construct" x1="106" y1="{y2}" x2="144" y2="{y2}" stroke="{quanta_blue}" stroke-width="1.5" marker-end="url(#ar)"/>',
        *nucleus_circle(174, y2, 14, ""),
        label_sans(174, y2 + 25, "A, Z+1", "middle", 10.2, muted),
        label_sans(202, y2 + 4, "+", "middle", 13, muted),
        f'<circle class="q-accent q-solid" cx="222" cy="{y2 - 5}" r="3.2" fill="{quanta_orange}"/>',
        label_sans(232, y2 - 1, f"e{sup('−')}", "start", 12, quanta_orange, "bold", "q-accent-text"),
        f'<path class="q-muted" d="M220 {y2 + 9} q 4 -5 8 0 t 8 0 t 8 0" fill="none" stroke="{muted}" stroke-width="1.2"/>',
        label_sans(250, y2 + 12, f"ν̄{sub('e')}", "start", 11.5, muted),
        label_sans(348, y2 + 4, "A bez zmiany,   Z + 1", "start", 12.5, INK, "bold"),
        label_sans(500, y2 + 4, f"(w β{sup('+')}: Z − 1)", "start", 11.5, muted),
        line(20, 256, 590, 256, "#ECE7DC", 0.9),
    ]

    # Wiersz 3: emisja gamma
    y3 = 285
    body += [
        label_sans(30, y3 + 4, "γ", "middle", 15, quanta_orange, "bold", "q-accent-text"),
        *nucleus_circle(84, y3, 13.5, "A, Z*", excited=True),
        f'<line class="q-construct" x1="108" y1="{y3}" x2="144" y2="{y3}" stroke="{quanta_blue}" stroke-width="1.5" marker-end="url(#ar)"/>',
        *nucleus_circle(174, y3, 13.5, "A, Z"),
        label_sans(202, y3 + 4, "+", "middle", 13, muted),
        f'<path class="q-accent" d="M218 {y3} q 5 -7 10 0 t 10 0 t 10 0 t 10 0" fill="none" stroke="{quanta_orange}" stroke-width="1.8" marker-end="url(#ar)"/>',
        label_sans(266, y3 + 4, "γ", "start", 12.5, quanta_orange, "bold", "q-accent-text"),
        label_sans(348, y3 + 4, "A i Z bez zmiany", "start", 12.5, INK, "bold"),
        line(20, 316, 590, 316, GRID, 1),
    ]

    # Strefa (b): Krzywa energii wiązania (AME2020)
    axis = Axes(68, 578, 494, 192, (0, 250), (0, 10))
    ame_pts = (
        (1, 0.000), (2, 1.112), (3, 2.827), (4, 7.074), (6, 5.332), (7, 5.606),
        (12, 7.680), (16, 7.976), (28, 8.448), (40, 8.551), (56, 8.790), (62, 8.795),
        (90, 8.710), (120, 8.505), (160, 8.180), (208, 7.867), (238, 7.570),
    )
    body += [
        label_sans(20, 344, "(b) Energia wiązania na nukleon (AME2020)", "start", 13.5, quanta_blue, "bold", "q-construct-text"),
        axis.draw([0, 50, 100, 150, 200], [0, 2, 4, 6, 8, 10], "", ""),
        label_sans(78, 376, f"E{sub('w')} / A [MeV]", "start", 12, INK, "bold"),
        label_sans(572, 598, "A", "end", 12, INK, "bold"),
    ]
    poly_pts = [axis.p(a, e) for a, e in ame_pts]
    area_pts = [axis.p(1, 0), *poly_pts, axis.p(238, 0)]
    body += [
        f'<polygon class="q-fill" points="{" ".join(f"{x:.1f},{y:.1f}" for x, y in area_pts)}" fill="{quanta_fill}" opacity="0.6" stroke="none"/>',
        f'<polyline class="q-construct" points="{" ".join(f"{x:.1f},{y:.1f}" for x, y in poly_pts)}" fill="none" stroke="{quanta_blue}" stroke-width="2.3"/>',
    ]

    # Punkty i czyste etykiety z odsyłaczami (zero nakładania)
    x_h2, y_h2 = axis.p(2, 1.112)
    x_he4, y_he4 = axis.p(4, 7.074)
    x_o16, y_o16 = axis.p(16, 7.976)
    x_ni62, y_ni62 = axis.p(62, 8.795)
    x_pb, y_pb = axis.p(208, 7.867)
    x_u, y_u = axis.p(238, 7.570)
    body += [
        f'<circle class="q-construct q-solid" cx="{x_h2:.1f}" cy="{y_h2:.1f}" r="3" fill="{quanta_blue}"/>',
        f'<line class="q-muted" x1="{x_h2 + 4:.1f}" y1="{y_h2:.1f}" x2="{x_h2 + 22:.1f}" y2="{y_h2 - 2:.1f}" stroke="{muted}" stroke-width="1"/>',
        label_sans(x_h2 + 26, y_h2 + 2, f"{sup('2')}H", "start", 11.5, INK),

        f'<circle class="q-accent q-solid" cx="{x_he4:.1f}" cy="{y_he4:.1f}" r="3.4" fill="{quanta_orange}"/>',
        f'<line class="q-muted" x1="{x_he4 + 4:.1f}" y1="{y_he4 - 2:.1f}" x2="{x_he4 + 24:.1f}" y2="{y_he4 - 12:.1f}" stroke="{muted}" stroke-width="1"/>',
        label_sans(x_he4 + 28, y_he4 - 9, f"{sup('4')}He", "start", 11.5, quanta_orange, "bold", "q-accent-text"),

        f'<circle class="q-construct q-solid" cx="{x_o16:.1f}" cy="{y_o16:.1f}" r="3" fill="{quanta_blue}"/>',
        f'<line class="q-muted" x1="{x_o16 + 3:.1f}" y1="{y_o16 - 3:.1f}" x2="{x_o16 + 18:.1f}" y2="{y_o16 - 20:.1f}" stroke="{muted}" stroke-width="1"/>',
        label_sans(x_o16 + 22, y_o16 - 18, f"{sup('16')}O", "start", 11.5, INK),

        f'<circle class="q-accent q-solid" cx="{x_ni62:.1f}" cy="{y_ni62:.1f}" r="4.2" fill="{quanta_orange}" stroke="{PAPER}" stroke-width="1.2"/>',
        f'<line class="q-accent" x1="{x_ni62:.1f}" y1="{y_ni62 - 6:.1f}" x2="{x_ni62 + 12:.1f}" y2="{y_ni62 - 26:.1f}" stroke="{quanta_orange}" stroke-width="1.1"/>',
        label_sans(x_ni62 + 16, y_ni62 - 24, f"maksimum: {sup('56')}Fe, {sup('62')}Ni (~8,8 MeV)", "start", 11.5, quanta_orange, "bold", "q-accent-text"),

        f'<circle class="q-construct q-solid" cx="{x_pb:.1f}" cy="{y_pb:.1f}" r="3" fill="{quanta_blue}"/>',
        label_sans(x_pb, y_pb - 11, f"{sup('208')}Pb", "middle", 11.5, INK),

        f'<circle class="q-construct q-solid" cx="{x_u:.1f}" cy="{y_u:.1f}" r="3.2" fill="{quanta_blue}"/>',
        label_sans(x_u, y_u - 11, f"{sup('238')}U", "middle", 11.5, INK),

        # Kierunki uwalniania energii w stronę maksimum
        f'<line class="q-accent" x1="128" y1="518" x2="184" y2="518" stroke="{quanta_orange}" stroke-width="1.7" marker-end="url(#ar)"/>',
        label_sans(156, 536, "synteza lekkich jąder", "middle", 11.2, quanta_orange, "bold", "q-accent-text"),
        f'<line class="q-construct" x1="472" y1="518" x2="366" y2="518" stroke="{quanta_blue}" stroke-width="1.7" marker-end="url(#ar)"/>',
        label_sans(419, 536, "rozszczepienie ciężkich jąder", "middle", 11.2, quanta_blue, "bold", "q-construct-text"),
        label_sans(305, 636, "Punkty wyznaczono na podstawie tablic mas atomowych AME2020.", "middle", 11.2, muted),
    ]
    svg_text = course_figure_svg("fj02", 652, "Zapis nuklidu, przemiany jądrowe i energia wiązania (AME2020)", body)
    return svg_text.replace("<svg ", '<svg data-dual-style="quanta" ', 1)


def f_radioactive_decay():
    def sub(v):
        return f'<tspan baseline-shift="sub" font-size="72%">{v}</tspan>'

    def sup(v):
        return f'<tspan baseline-shift="super" font-size="72%">{v}</tspan>'

    quanta_blue = "#244F7A"
    quanta_orange = "#C45123"
    quanta_fill = "#EDF3F8"
    quanta_warm = "#FAE7DF"
    muted = "#6A645B"
    sans = "Segoe UI,system-ui,sans-serif"

    def label_sans(x, y, s, anchor="middle", size=12, c=INK, weight="", cls=""):
        cls_attr = f' class="{cls}"' if cls else ""
        w_attr = f' font-weight="{weight}"' if weight else ""
        return (
            f'<text{cls_attr} x="{x:.1f}" y="{y:.1f}" text-anchor="{anchor}" font-size="{size}" '
            f'font-family="{sans}" fill="{c}"{w_attr}>{s}</text>'
        )

    axis = Axes(78, 294, 434, 212, (0, 4), (0, 1))
    body = [
        label_sans(20, 32, "(a) Zanik wykładniczy i graficzny odczyt czasu", "start", 13.5, quanta_blue, "bold", "q-construct-text"),
        f'<line x1="78" y1="294" x2="544" y2="294" stroke="{INK}" stroke-width="1.5" marker-end="url(#ar)"/>',
        f'<line x1="78" y1="294" x2="78" y2="66" stroke="{INK}" stroke-width="1.5" marker-end="url(#ar)"/>',
        label_sans(88, 72, f"N / N{sub('0')}", "start", 12.5, INK, "bold"),
        label_sans(584, 315, f"t / T{sub('1/2')}", "end", 12, INK, "bold"),
    ]
    for tick in range(5):
        x, _ = axis.p(tick, 0)
        body += [
            line(x, 294, x, 82, "#ECE7DC", 0.9),
            line(x, 294, x, 299, INK, 1.1),
            label_sans(x, 315, str(tick), "middle", 12, INK, "bold" if tick == 2 else ""),
        ]
    for frac, txt in ((0.125, "1/8"), (0.25, "1/4"), (0.5, "1/2"), (1.0, "1")):
        _, y = axis.p(0, frac)
        body += [
            line(78, y, 512, y, "#ECE7DC", 0.9),
            line(73, y, 78, y, INK, 1.1),
            label_sans(68, y + 4, txt, "end", 11.5, quanta_orange if frac == 0.25 else INK, "bold" if frac == 0.25 else ""),
        ]

    curve_pts = [axis.p(i / 30, 2 ** (-i / 30)) for i in range(121)]
    area_pts = [axis.p(0, 0), *curve_pts, axis.p(4, 0)]
    body += [
        f'<polygon class="q-fill" points="{" ".join(f"{x:.1f},{y:.1f}" for x, y in area_pts)}" fill="{quanta_fill}" opacity="0.55" stroke="none"/>',
        f'<polyline class="q-construct" points="{" ".join(f"{x:.1f},{y:.1f}" for x, y in curve_pts)}" fill="none" stroke="{quanta_blue}" stroke-width="2.5"/>',
        label_sans(364, 120, f"N / N{sub('0')} = 2{sup('−t / T')}", "start", 13.5, quanta_blue, "bold", "q-construct-text"),
        label_sans(364, 140, f"(gdzie T = T{sub('1/2')})", "start", 11.2, muted),
    ]

    for period, frac in ((1, "1/2"), (2, "1/4"), (3, "1/8")):
        x, y = axis.p(period, 2 ** (-period))
        if period == 2:
            body += [
                f'<line class="q-accent" x1="78" y1="{y:.1f}" x2="{x - 7:.1f}" y2="{y:.1f}" stroke="{quanta_orange}" stroke-width="1.6" stroke-dasharray="5 3" marker-end="url(#ar)"/>',
                f'<line class="q-accent" x1="{x:.1f}" y1="{y + 6:.1f}" x2="{x:.1f}" y2="288" stroke="{quanta_orange}" stroke-width="1.6" stroke-dasharray="5 3" marker-end="url(#ar)"/>',
                f'<circle class="q-accent q-solid" cx="{x:.1f}" cy="{y:.1f}" r="4.8" fill="{quanta_orange}" stroke="{PAPER}" stroke-width="1.3"/>',
                label_sans(x + 16, y - 13, f"N/N{sub('0')} = 1/4  →  t = 2 T{sub('1/2')}", "start", 12, quanta_orange, "bold", "q-accent-text"),
            ]
        else:
            body += [
                f'<line class="q-muted" x1="78" y1="{y:.1f}" x2="{x:.1f}" y2="{y:.1f}" stroke="{muted}" stroke-width="1" stroke-dasharray="3 3"/>',
                f'<line class="q-muted" x1="{x:.1f}" y1="{y:.1f}" x2="{x:.1f}" y2="294" stroke="{muted}" stroke-width="1" stroke-dasharray="3 3"/>',
                f'<circle class="q-construct q-solid" cx="{x:.1f}" cy="{y:.1f}" r="3.4" fill="{quanta_blue}"/>',
                label_sans(x + 10, y - 9, frac, "start", 11.5, quanta_blue, "bold", "q-construct-text"),
            ]

    # Strefa (b): Small multiples + przykład datowania C-14
    body += [
        line(20, 344, 590, 344, GRID, 1),
        label_sans(20, 370, f"(b) Połowienie próbki i przykład datowania {sup('14')}C", "start", 13.5, quanta_blue, "bold", "q-construct-text"),
    ]
    bar_w, bar_h = 98, 22
    for idx, (t_lbl, frac_val, pct_lbl, highlight) in enumerate((
        ("t = 0", 1.0, "100%", False),
        (f"t = T{sub('1/2')}", 0.5, "50%", False),
        (f"t = 2 T{sub('1/2')}", 0.25, "25%", True),
        (f"t = 3 T{sub('1/2')}", 0.125, "12,5%", False),
    )):
        bx = 44 + idx * 138
        by = 398
        stroke_c = quanta_orange if highlight else quanta_blue
        fill_c = quanta_warm if highlight else quanta_fill
        cls_f = "q-accent" if highlight else "q-construct"
        body += [
            f'<rect class="q-ghost" x="{bx}" y="{by}" width="{bar_w}" height="{bar_h}" rx="2" fill="none" stroke="{GRID}" stroke-width="1.2"/>',
            f'<rect class="{cls_f} q-fill" x="{bx}" y="{by}" width="{bar_w * frac_val:.1f}" height="{bar_h}" rx="1.5" fill="{fill_c}" stroke="{stroke_c}" stroke-width="1.4"/>',
            label_sans(bx + bar_w / 2, by - 8, t_lbl, "middle", 11.5, quanta_orange if highlight else INK, "bold" if highlight else ""),
            label_sans(bx + bar_w / 2, by + bar_h + 17, pct_lbl, "middle", 11.2, quanta_orange if highlight else muted, "bold" if highlight else ""),
        ]

    body.append(
        label_sans(305, 470, f"Dla {sup('14')}C (T{sub('1/2')} ≈ 5730 lat) przy N/N{sub('0')} = 1/4 wiek próbki wynosi ok. 11 460 lat.", "middle", 12, INK)
    )
    svg_text = course_figure_svg("fj03", 488, "Krzywa rozpadu wykładniczego i wiek próbki węgla-14", body)
    return svg_text.replace("<svg ", '<svg data-dual-style="quanta" ', 1)


def f_nuclear_energy():
    def sub(v):
        return f'<tspan baseline-shift="sub" font-size="72%">{v}</tspan>'

    def sup(v):
        return f'<tspan baseline-shift="super" font-size="72%">{v}</tspan>'

    quanta_blue = "#244F7A"
    quanta_orange = "#C45123"
    quanta_gold = "#C98A1C"
    quanta_fill = "#EDF3F8"
    quanta_warm = "#FAE7DF"
    quanta_shadow = "#E9E4DA"
    muted = "#6A645B"
    sans = "Segoe UI,system-ui,sans-serif"

    def label_sans(x, y, s, anchor="middle", size=12, c=INK, weight="", cls=""):
        cls_attr = f' class="{cls}"' if cls else ""
        w_attr = f' font-weight="{weight}"' if weight else ""
        return (
            f'<text{cls_attr} x="{x:.1f}" y="{y:.1f}" text-anchor="{anchor}" font-size="{size}" '
            f'font-family="{sans}" fill="{c}"{w_attr}>{s}</text>'
        )

    def energy_glyph(cx, cy, r_in=5, r_out=15):
        out = [f'<circle class="q-accent q-fill" cx="{cx:.1f}" cy="{cy:.1f}" r="{r_in}" fill="{quanta_warm}" stroke="{quanta_orange}" stroke-width="1.4"/>']
        for i in range(8):
            a = i * math.pi / 4
            x1 = cx + (r_in + 3) * math.cos(a)
            y1 = cy + (r_in + 3) * math.sin(a)
            x2 = cx + r_out * math.cos(a)
            y2 = cy + r_out * math.sin(a)
            out.append(f'<line class="q-accent" x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{quanta_orange}" stroke-width="1.6" stroke-linecap="round"/>')
        return out

    def flat_nucleus(cx, cy, r, seed, n_dots=7):
        rng = random.Random(seed)
        out = [
            f'<ellipse class="q-shadow" cx="{cx:.1f}" cy="{cy + r + 7:.1f}" rx="{r * 0.9:.1f}" ry="3" fill="{quanta_shadow}"/>',
            f'<circle class="q-fill" cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="{quanta_fill}" stroke="none"/>',
            f'<circle class="q-construct" cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="none" stroke="{quanta_blue}" stroke-width="1.7"/>',
        ]
        pts = [(0.0, 0.0)]
        for k in range(n_dots - 1):
            a = k * 2 * math.pi / (n_dots - 1) + rng.uniform(-0.2, 0.2)
            rr = r * 0.52
            pts.append((rr * math.cos(a), rr * math.sin(a)))
        for idx, (dx, dy) in enumerate(pts):
            is_p = idx % 2 == 0
            c = quanta_orange if is_p else quanta_blue
            f = quanta_warm if is_p else quanta_fill
            cls = "q-accent q-fill" if is_p else "q-construct q-fill"
            out.append(f'<circle class="{cls}" cx="{cx + dx:.1f}" cy="{cy + dy:.1f}" r="3.6" fill="{f}" stroke="{c}" stroke-width="1.0"/>')
        return out

    # Definicje tonalnych gradientów (Quanta editorial; w trybie Feynmana ukrywane klasą q-soft-glow)
    defs = (
        '<defs>'
        '<radialGradient id="q-sun-halo" cx="50%" cy="50%" r="50%">'
        '<stop offset="0%" stop-color="#FFF5CF" stop-opacity="0.95"/>'
        '<stop offset="55%" stop-color="#F2BF4A" stop-opacity="0.34"/>'
        '<stop offset="100%" stop-color="#F2BF4A" stop-opacity="0"/>'
        '</radialGradient>'
        '<radialGradient id="q-sun-body" cx="36%" cy="34%" r="68%">'
        '<stop offset="0%" stop-color="#FFFCE6"/>'
        '<stop offset="45%" stop-color="#F5C347"/>'
        '<stop offset="85%" stop-color="#D47B17"/>'
        '<stop offset="100%" stop-color="#AD5B10"/>'
        '</radialGradient>'
        '<radialGradient id="q-giant-halo" cx="50%" cy="50%" r="50%">'
        '<stop offset="0%" stop-color="#FBDCC8" stop-opacity="0.8"/>'
        '<stop offset="60%" stop-color="#DC6839" stop-opacity="0.28"/>'
        '<stop offset="100%" stop-color="#DC6839" stop-opacity="0"/>'
        '</radialGradient>'
        '<radialGradient id="q-giant-body" cx="36%" cy="32%" r="70%">'
        '<stop offset="0%" stop-color="#FCE4D2"/>'
        '<stop offset="40%" stop-color="#E77643"/>'
        '<stop offset="82%" stop-color="#BC441C"/>'
        '<stop offset="100%" stop-color="#872910"/>'
        '</radialGradient>'
        '<radialGradient id="q-nebula-a" cx="50%" cy="50%" r="50%">'
        '<stop offset="0%" stop-color="#DCEBF7" stop-opacity="0"/>'
        '<stop offset="38%" stop-color="#89B4DC" stop-opacity="0.20"/>'
        '<stop offset="72%" stop-color="#487AA9" stop-opacity="0.52"/>'
        '<stop offset="88%" stop-color="#244F7A" stop-opacity="0.32"/>'
        '<stop offset="100%" stop-color="#244F7A" stop-opacity="0"/>'
        '</radialGradient>'
        '<radialGradient id="q-nebula-b" cx="50%" cy="50%" r="50%">'
        '<stop offset="45%" stop-color="#F4C7A9" stop-opacity="0"/>'
        '<stop offset="76%" stop-color="#D9784F" stop-opacity="0.34"/>'
        '<stop offset="92%" stop-color="#C45123" stop-opacity="0.14"/>'
        '<stop offset="100%" stop-color="#C45123" stop-opacity="0"/>'
        '</radialGradient>'
        '<radialGradient id="q-blue-halo" cx="50%" cy="50%" r="50%">'
        '<stop offset="0%" stop-color="#E5F1FB" stop-opacity="0.9"/>'
        '<stop offset="58%" stop-color="#5B8EC0" stop-opacity="0.30"/>'
        '<stop offset="100%" stop-color="#5B8EC0" stop-opacity="0"/>'
        '</radialGradient>'
        '<radialGradient id="q-blue-body" cx="36%" cy="34%" r="68%">'
        '<stop offset="0%" stop-color="#F3F8FD"/>'
        '<stop offset="42%" stop-color="#6B9DCE"/>'
        '<stop offset="85%" stop-color="#2A5888"/>'
        '<stop offset="100%" stop-color="#193A5B"/>'
        '</radialGradient>'
        '<radialGradient id="q-sn-core" cx="50%" cy="50%" r="50%">'
        '<stop offset="0%" stop-color="#FFFFFF" stop-opacity="1"/>'
        '<stop offset="28%" stop-color="#FFE8B0" stop-opacity="0.88"/>'
        '<stop offset="62%" stop-color="#E06834" stop-opacity="0.42"/>'
        '<stop offset="100%" stop-color="#C45123" stop-opacity="0"/>'
        '</radialGradient>'
        '<linearGradient id="q-jet-top" x1="0" y1="1" x2="0" y2="0">'
        '<stop offset="0%" stop-color="#3E73A8" stop-opacity="0.58"/>'
        '<stop offset="65%" stop-color="#7EAEDB" stop-opacity="0.18"/>'
        '<stop offset="100%" stop-color="#7EAEDB" stop-opacity="0"/>'
        '</linearGradient>'
        '<linearGradient id="q-jet-bot" x1="0" y1="0" x2="0" y2="1">'
        '<stop offset="0%" stop-color="#3E73A8" stop-opacity="0.58"/>'
        '<stop offset="65%" stop-color="#7EAEDB" stop-opacity="0.18"/>'
        '<stop offset="100%" stop-color="#7EAEDB" stop-opacity="0"/>'
        '</linearGradient>'
        '<radialGradient id="q-bh-halo" cx="50%" cy="50%" r="50%">'
        '<stop offset="35%" stop-color="#FFE196" stop-opacity="0.65"/>'
        '<stop offset="68%" stop-color="#D97224" stop-opacity="0.28"/>'
        '<stop offset="100%" stop-color="#D97224" stop-opacity="0"/>'
        '</radialGradient>'
        '<linearGradient id="q-bh-disk" x1="0%" y1="50%" x2="100%" y2="50%">'
        '<stop offset="0%" stop-color="#A63F18" stop-opacity="0.85"/>'
        '<stop offset="25%" stop-color="#E38A35" stop-opacity="0.95"/>'
        '<stop offset="50%" stop-color="#FFF3C6" stop-opacity="1"/>'
        '<stop offset="75%" stop-color="#E38A35" stop-opacity="0.95"/>'
        '<stop offset="100%" stop-color="#A63F18" stop-opacity="0.85"/>'
        '</linearGradient>'
        '</defs>'
    )

    # Strefa (a): Rozszczepienie U-235
    body = [
        defs,
        label_sans(20, 30, "(a) Rozszczepienie ciężkiego jądra", "start", 13.5, quanta_blue, "bold", "q-construct-text"),
        f'<circle class="q-construct q-solid" cx="56" cy="108" r="4.5" fill="{quanta_blue}"/>',
        label_sans(56, 94, "n", "middle", 12, quanta_blue, "bold", "q-construct-text"),
        f'<line class="q-construct" x1="68" y1="108" x2="116" y2="108" stroke="{quanta_blue}" stroke-width="1.8" marker-end="url(#ar)"/>',
        *flat_nucleus(158, 108, 24, seed=235, n_dots=9),
        label_sans(158, 152, f"{sup('235')}{sub('92')}U", "middle", 12.5, INK, "bold"),
        f'<line class="q-construct" x1="196" y1="108" x2="246" y2="108" stroke="{quanta_blue}" stroke-width="1.8" marker-end="url(#ar)"/>',
        *flat_nucleus(294, 78, 17, seed=141, n_dots=7),
        f'<line class="q-construct" x1="316" y1="74" x2="342" y2="68" stroke="{quanta_blue}" stroke-width="1.4" marker-end="url(#ar)"/>',
        label_sans(350, 82, f"{sup('141')}{sub('56')}Ba", "start", 12, INK, "bold"),
        *flat_nucleus(294, 138, 14, seed=92, n_dots=6),
        f'<line class="q-construct" x1="312" y1="142" x2="342" y2="148" stroke="{quanta_blue}" stroke-width="1.4" marker-end="url(#ar)"/>',
        label_sans(350, 143, f"{sup('92')}{sub('36')}Kr", "start", 12, INK, "bold"),
        f'<circle class="q-construct q-solid" cx="424" cy="90" r="3.8" fill="{quanta_blue}"/>',
        f'<line class="q-construct" x1="432" y1="88" x2="454" y2="82" stroke="{quanta_blue}" stroke-width="1.4" marker-end="url(#ar)"/>',
        f'<circle class="q-construct q-solid" cx="424" cy="108" r="3.8" fill="{quanta_blue}"/>',
        f'<line class="q-construct" x1="432" y1="108" x2="456" y2="108" stroke="{quanta_blue}" stroke-width="1.4" marker-end="url(#ar)"/>',
        f'<circle class="q-construct q-solid" cx="424" cy="126" r="3.8" fill="{quanta_blue}"/>',
        f'<line class="q-construct" x1="432" y1="128" x2="454" y2="134" stroke="{quanta_blue}" stroke-width="1.4" marker-end="url(#ar)"/>',
        label_sans(438, 154, "3 n", "middle", 12, quanta_blue, "bold", "q-construct-text"),
        *energy_glyph(534, 98),
        label_sans(534, 130, "+ energia", "middle", 12, quanta_orange, "bold", "q-accent-text"),
        label_sans(534, 147, "ok. 200 MeV", "middle", 11.2, quanta_orange, "", "q-accent-text"),
        label_sans(305, 190, f"n + {sup('235')}U → {sup('141')}Ba + {sup('92')}Kr + 3n   (ΣA = 236, ΣZ = 92)", "middle", 11.5, muted),
        line(20, 210, 590, 210, GRID, 1),
    ]

    # Strefa (b): Synteza lekkich jąder
    body += [
        label_sans(20, 236, "(b) Synteza lekkich jąder (wypadkowo w Słońcu)", "start", 13.5, quanta_blue, "bold", "q-construct-text"),
        f'<circle class="q-accent q-fill" cx="62" cy="282" r="6" fill="{quanta_warm}" stroke="{quanta_orange}" stroke-width="1.4"/>',
        f'<circle class="q-accent q-fill" cx="62" cy="328" r="6" fill="{quanta_warm}" stroke="{quanta_orange}" stroke-width="1.4"/>',
        f'<circle class="q-accent q-fill" cx="98" cy="268" r="6" fill="{quanta_warm}" stroke="{quanta_orange}" stroke-width="1.4"/>',
        f'<circle class="q-accent q-fill" cx="98" cy="342" r="6" fill="{quanta_warm}" stroke="{quanta_orange}" stroke-width="1.4"/>',
        f'<line class="q-accent" x1="72" y1="286" x2="118" y2="302" stroke="{quanta_orange}" stroke-width="1.4" marker-end="url(#ar)"/>',
        f'<line class="q-accent" x1="72" y1="324" x2="118" y2="308" stroke="{quanta_orange}" stroke-width="1.4" marker-end="url(#ar)"/>',
        f'<line class="q-accent" x1="106" y1="274" x2="128" y2="296" stroke="{quanta_orange}" stroke-width="1.4" marker-end="url(#ar)"/>',
        f'<line class="q-accent" x1="106" y1="336" x2="128" y2="314" stroke="{quanta_orange}" stroke-width="1.4" marker-end="url(#ar)"/>',
        label_sans(104, 368, "4 p  (gorąca plazma · tunelowanie)", "middle", 11.2, muted),
        f'<line class="q-construct" x1="178" y1="305" x2="230" y2="305" stroke="{quanta_blue}" stroke-width="1.8" marker-end="url(#ar)"/>',
        f'<ellipse class="q-shadow" cx="276" cy="332" rx="22" ry="2.8" fill="{quanta_shadow}"/>',
        f'<circle class="q-accent q-fill" cx="270" cy="299" r="6.5" fill="{quanta_warm}" stroke="{quanta_orange}" stroke-width="1.3"/>',
        f'<circle class="q-construct q-fill" cx="282" cy="299" r="6.5" fill="{quanta_fill}" stroke="{quanta_blue}" stroke-width="1.3"/>',
        f'<circle class="q-construct q-fill" cx="270" cy="311" r="6.5" fill="{quanta_fill}" stroke="{quanta_blue}" stroke-width="1.3"/>',
        f'<circle class="q-accent q-fill" cx="282" cy="311" r="6.5" fill="{quanta_warm}" stroke="{quanta_orange}" stroke-width="1.3"/>',
        label_sans(276, 354, f"{sup('4')}{sub('2')}He", "middle", 12.5, INK, "bold"),
        f'<line class="q-construct" x1="302" y1="296" x2="346" y2="278" stroke="{quanta_blue}" stroke-width="1.5" marker-end="url(#ar)"/>',
        label_sans(356, 281, f"2 e{sup('+')}", "start", 12.5, quanta_blue, "bold", "q-construct-text"),
        f'<line class="q-muted" x1="302" y1="314" x2="346" y2="332" stroke="{muted}" stroke-width="1.5" marker-end="url(#ar)"/>',
        label_sans(356, 337, f"2 ν{sub('e')}", "start", 12.5, muted, "bold"),
        *energy_glyph(534, 294),
        label_sans(534, 326, "+ energia", "middle", 12, quanta_orange, "bold", "q-accent-text"),
        label_sans(534, 343, "Q > 0", "middle", 11.2, quanta_orange, "", "q-accent-text"),
        line(20, 388, 590, 388, GRID, 1),
    ]

    # Strefa (c): Dwie ścieżki ewolucji gwiazd (tonalna grafika Quanta + czysta forma pod tryb Feynmana)
    sn_rays = "".join(
        f'<line class="q-accent" x1="{262 + 7.5 * math.cos(a):.1f}" y1="{628 + 7.5 * math.sin(a):.1f}" '
        f'x2="{262 + r * math.cos(a):.1f}" y2="{628 + r * math.sin(a):.1f}" '
        f'stroke="{quanta_orange}" stroke-width="{w}" stroke-linecap="round" opacity="{op}"/>'
        for a, r, w, op in [
            (0.18, 25, 1.3, 0.78), (0.76, 19, 1.0, 0.55), (1.32, 27, 1.4, 0.82),
            (1.94, 20, 1.0, 0.55), (2.52, 26, 1.3, 0.78), (3.12, 18, 1.0, 0.50),
            (3.72, 27, 1.4, 0.82), (4.35, 20, 1.0, 0.55), (4.94, 25, 1.3, 0.76),
            (5.58, 21, 1.0, 0.58),
        ]
    )
    body += [
        label_sans(20, 412, "(c) Dwie ścieżki ewolucji gwiazd", "start", 13.5, quanta_blue, "bold", "q-construct-text"),
        label_sans(20, 436, "1. MASA PODOBNA DO SŁOŃCA", "start", 11, quanta_blue, "bold", "q-construct-text"),

        # 1a. Gwiazda jak Słońce (miękkie halo + gradientowa kula bez czarnej obwódki)
        '<circle class="q-soft-glow" cx="104" cy="482" r="28" fill="url(#q-sun-halo)"/>',
        f'<circle class="q-star-fill" cx="104" cy="482" r="15.5" fill="url(#q-sun-body)" stroke="none"/>',

        f'<line class="q-construct" x1="146" y1="482" x2="212" y2="482" stroke="{quanta_blue}" stroke-width="1.35" marker-end="url(#ar)"/>',

        # 1b. Czerwony olbrzym (rozległa ciepła atmosfera + gradient)
        '<circle class="q-soft-glow" cx="272" cy="482" r="38" fill="url(#q-giant-halo)"/>',
        '<circle class="q-star-fill" cx="272" cy="482" r="24.5" fill="url(#q-giant-body)" stroke="none"/>',

        f'<line class="q-construct" x1="322" y1="482" x2="400" y2="482" stroke="{quanta_blue}" stroke-width="1.35" marker-end="url(#ar)"/>',
        label_sans(361, 466, "odrzucenie warstw", "middle", 10.8, muted),

        # 1c. Mgławica planetarna (warstwowa półprzezroczysta otoczka + subtelny kontur w trybie Feynmana + biały karzeł)
        '<circle class="q-soft-glow" cx="456" cy="482" r="35" fill="url(#q-nebula-b)"/>',
        '<circle class="q-soft-glow" cx="456" cy="482" r="28" fill="url(#q-nebula-a)"/>',
        f'<ellipse class="q-star-ring" cx="456" cy="482" rx="22" ry="17" transform="rotate(-18 456 482)" fill="none" stroke="{quanta_blue}" stroke-width="0.9" stroke-dasharray="4 3" opacity="0.45"/>',
        f'<ellipse class="q-star-ring" cx="456" cy="482" rx="16" ry="21" transform="rotate(24 456 482)" fill="none" stroke="{quanta_orange}" stroke-width="0.8" opacity="0.28"/>',
        '<circle class="q-soft-glow" cx="456" cy="482" r="9.5" fill="#FFFFFF" opacity="0.65"/>',
        f'<circle class="q-star-fill" cx="456" cy="482" r="4.4" fill="#FFFFFF" stroke="{quanta_blue}" stroke-width="0.9"/>',

        label_sans(104, 534, "Gwiazda jak Słońce", "middle", 11.8, INK),
        label_sans(272, 534, "Czerwony olbrzym", "middle", 11.8, INK),
        label_sans(456, 534, "Mgławica planetarna", "middle", 11.8, INK),
        label_sans(456, 550, "i biały karzeł", "middle", 11.8, quanta_blue, "bold", "q-construct-text"),

        line(20, 566, 590, 566, "#E6E1D6", 1),
        label_sans(20, 588, "2. MASYWNA GWIAZDA", "start", 11, quanta_orange, "bold", "q-accent-text"),

        # 2a. Masywny błękitny nadolbrzym
        '<circle class="q-soft-glow" cx="104" cy="628" r="31" fill="url(#q-blue-halo)"/>',
        '<circle class="q-star-fill" cx="104" cy="628" r="18.5" fill="url(#q-blue-body)" stroke="none"/>',

        f'<line class="q-accent" x1="146" y1="628" x2="212" y2="628" stroke="{quanta_orange}" stroke-width="1.35" marker-end="url(#ar)"/>',

        # 2b. Zapadnięcie jądra / supernowa (poświata + falista fala uderzeniowa + asymetryczne promienie)
        '<circle class="q-soft-glow" cx="262" cy="628" r="32" fill="url(#q-sn-core)"/>',
        f'<path class="q-accent" d="M236 628 C236 610, 248 601, 262 601 C277 601, 289 612, 288 628 C287 643, 276 655, 262 654 C246 653, 236 643, 236 628 Z" fill="none" stroke="{quanta_orange}" stroke-width="1.05" stroke-dasharray="5 3" opacity="0.58"/>',
        f'<path class="q-accent" d="M245 628 C245 617, 253 610, 262 610 C272 610, 279 618, 279 628 C279 637, 272 645, 262 645 C252 645, 245 637, 245 628 Z" fill="none" stroke="{quanta_orange}" stroke-width="0.9" opacity="0.42"/>',
        sn_rays,
        f'<circle class="q-star-fill" cx="262" cy="628" r="5.2" fill="#FFFDF6" stroke="{quanta_orange}" stroke-width="1.3"/>',

        f'<path class="q-accent" d="M304 619 Q342 590 382 590" fill="none" stroke="{quanta_orange}" stroke-width="1.35" marker-end="url(#ar)"/>',
        f'<path class="q-accent" d="M304 637 Q342 666 382 666" fill="none" stroke="{quanta_orange}" stroke-width="1.35" marker-end="url(#ar)"/>',

        # 2c1. Gwiazda neutronowa (pulsar: zwężające się stożki wiązek + gładkie linie pola dipolowego)
        f'<g transform="rotate(24 418 590)">'
        f'<polygon class="q-soft-glow" points="418,590 409,557 427,557" fill="url(#q-jet-top)"/>'
        f'<polygon class="q-soft-glow" points="418,590 409,623 427,623" fill="url(#q-jet-bot)"/>'
        f'<path class="q-star-ring" d="M418 585 C393 566, 393 614, 418 595" fill="none" stroke="{quanta_blue}" stroke-width="1.05" opacity="0.72"/>'
        f'<path class="q-star-ring" d="M418 585 C443 566, 443 614, 418 595" fill="none" stroke="{quanta_blue}" stroke-width="1.05" opacity="0.72"/>'
        f'<path class="q-star-ring" d="M418 586 C401 575, 401 605, 418 594" fill="none" stroke="{quanta_blue}" stroke-width="0.8" opacity="0.45"/>'
        f'<path class="q-star-ring" d="M418 586 C435 575, 435 605, 418 594" fill="none" stroke="{quanta_blue}" stroke-width="0.8" opacity="0.45"/>'
        f'<line class="q-star-ring" x1="418" y1="560" x2="418" y2="620" stroke="{quanta_blue}" stroke-width="1.25" opacity="0.85"/>'
        f'<circle class="q-star-fill" cx="418" cy="590" r="4.6" fill="url(#q-blue-body)" stroke="none"/>'
        f'</g>',

        # 2c2. Czarna dziura (poświata + tylny łuk soczewkowany + horyzont zdarzeń + przedni dysk akrecyjny)
        '<circle class="q-soft-glow" cx="418" cy="666" r="24" fill="url(#q-bh-halo)"/>',
        f'<path class="q-star-ring" d="M402 664 A16 14 0 0 1 434 664" fill="none" stroke="{quanta_gold}" stroke-width="2.2" opacity="0.78"/>',
        f'<ellipse class="q-star-ring" cx="418" cy="666" rx="31" ry="7.2" transform="rotate(-14 418 666)" fill="none" stroke="url(#q-bh-disk)" stroke-width="3.0" opacity="0.88"/>',
        f'<circle cx="418" cy="666" r="11.2" fill="{INK}"/>',
        f'<circle class="q-soft-glow" cx="418" cy="666" r="11.8" fill="none" stroke="#FFE7AE" stroke-width="0.9" opacity="0.78"/>',
        f'<path class="q-star-ring" d="M388 673.5 A31 7.2 -14 0 0 448 658.5" fill="none" stroke="url(#q-bh-disk)" stroke-width="3.4"/>',
        f'<path class="q-soft-glow" d="M393 672.2 A26 5.6 -14 0 0 443 659.8" fill="none" stroke="#FFF4CE" stroke-width="0.95" opacity="0.82"/>',

        label_sans(104, 678, "Masywna gwiazda", "middle", 11.8, INK),
        label_sans(262, 676, "Zapadnięcie jądra", "middle", 11.8, INK, "bold"),
        label_sans(262, 692, "(możliwa supernowa)", "middle", 11, quanta_orange, "", "q-accent-text"),
        label_sans(462, 594, "Gwiazda neutronowa", "start", 12, INK, "bold"),
        label_sans(462, 670, "Czarna dziura", "start", 12, INK, "bold"),
    ]
    svg_text = course_figure_svg("fj04", 710, "Rozszczepienie, synteza i dwie ścieżki ewolucji gwiazd", body)
    return svg_text.replace("<svg ", '<svg data-dual-style="quanta" ', 1)


def f_wire_resistance():
    def sub(v):
        return f'<tspan baseline-shift="sub" font-size="72%">{v}</tspan>'

    def sup(v):
        return f'<tspan baseline-shift="super" font-size="72%">{v}</tspan>'

    qb, qo = "#244F7A", "#C45123"
    qf, qw = "#EDF3F8", "#FAE7DF"
    muted = "#6A645B"
    sans = "Segoe UI,system-ui,sans-serif"

    def ls(x, y, s, anchor="middle", size=11.5, c=INK, weight="", cls="", italic=False):
        ca = f' class="{cls}"' if cls else ""
        wa = f' font-weight="{weight}"' if weight else ""
        ia = ' font-style="italic"' if italic else ""
        return (
            f'<text{ca} x="{x:.1f}" y="{y:.1f}" text-anchor="{anchor}" font-size="{size}" '
            f'font-family="{sans}" fill="{c}"{wa}{ia}>{s}</text>'
        )

    def wire(x, y, length, height, fill, stroke, cls_stroke, cls_fill="q-fill", hatch=False):
        rx = 5.2
        ry = height / 2
        cy = y + ry
        out = [
            f'<rect class="{cls_fill}" x="{x:.1f}" y="{y:.1f}" width="{length:.1f}" height="{height:.1f}" fill="{fill}" stroke="none"/>',
        ]
        if hatch:
            out.append(f'<rect class="q-drg-hatch" x="{x:.1f}" y="{y:.1f}" width="{length:.1f}" height="{height:.1f}" fill="none" stroke="none"/>')
        out += [
            f'<line class="{cls_stroke}" x1="{x:.1f}" y1="{y:.1f}" x2="{x + length:.1f}" y2="{y:.1f}" stroke="{stroke}" stroke-width="1.5"/>',
            f'<line class="{cls_stroke}" x1="{x:.1f}" y1="{y + height:.1f}" x2="{x + length:.1f}" y2="{y + height:.1f}" stroke="{stroke}" stroke-width="1.5"/>',
            f'<ellipse class="{cls_stroke} {cls_fill}" cx="{x:.1f}" cy="{cy:.1f}" rx="{rx:.1f}" ry="{ry:.1f}" fill="{fill}" stroke="{stroke}" stroke-width="1.4"/>',
            f'<path class="{cls_stroke}" d="M{x + length:.1f} {y:.1f} A{rx:.1f} {ry:.1f} 0 0 1 {x + length:.1f} {y + height:.1f}" fill="none" stroke="{stroke}" stroke-width="1.5"/>',
            f'<path class="{cls_stroke}" d="M{x + length:.1f} {y:.1f} A{rx:.1f} {ry:.1f} 0 0 0 {x + length:.1f} {y + height:.1f}" fill="none" stroke="{stroke}" stroke-width="0.9" stroke-dasharray="2.5 2"/>',
        ]
        return "".join(out)

    body = [
        rect(10, 10, 286, 336, PAPER, GRID, 1, 5),
        rect(314, 10, 286, 336, PAPER, GRID, 1, 5),
        ls(22, 34, "(a) Wymiary przewodnika: R = ρl / S", "start", 12.2, qb, "bold", "q-construct-text"),
        ls(326, 34, "(b) Zależność oporu od temperatury", "start", 12.2, qb, "bold", "q-construct-text"),

        # 1. Bazowy przewodnik (l, S)
        ls(26, 67, "bazowy", "start", 10.5, muted, "bold"),
        wire(38, 76, 86, 20, qf, qb, "q-construct"),
        f'<line class="q-muted" x1="38" y1="106" x2="124" y2="106" stroke="{muted}" stroke-width="1" marker-start="url(#ar)" marker-end="url(#ar)"/>',
        ls(81, 118, "l,  S", "middle", 10.2, INK),
        ls(222, 91, f"R = R{sub('0')}", "start", 12.2, qb, "bold", "q-construct-text"),

        # 2. 2x dłuższy (2l, S)
        ls(26, 141, "2× dłuższy", "start", 10.5, qo, "bold", "q-accent-text"),
        wire(38, 150, 172, 20, qw, qo, "q-accent", hatch=True),
        f'<line class="q-muted" x1="38" y1="180" x2="210" y2="180" stroke="{muted}" stroke-width="1" marker-start="url(#ar)" marker-end="url(#ar)"/>',
        ls(124, 192, "2l,  S", "middle", 10.2, INK),
        ls(222, 165, f"R = 2R{sub('0')}", "start", 12.2, qo, "bold", "q-accent-text"),

        # 3. 2x większy przekrój (l, 2S)
        ls(26, 213, "2× większy przekrój", "start", 10.5, qb, "bold", "q-construct-text"),
        wire(38, 222, 86, 40, qf, qb, "q-construct"),
        f'<line class="q-muted" x1="38" y1="272" x2="124" y2="272" stroke="{muted}" stroke-width="1" marker-start="url(#ar)" marker-end="url(#ar)"/>',
        ls(81, 284, "l,  2S", "middle", 10.2, INK),
        ls(222, 247, f"R = R{sub('0')}/2", "start", 12.2, qb, "bold", "q-construct-text"),

        # Podsumowanie lewego panelu
        line(24, 297, 282, 297, GRID, 1),
        ls(153, 315, f"S = πd{sup('2')}/4   ⇒   R = 4ρl / (πd{sup('2')})", "middle", 10.8, INK, "bold"),
        ls(153, 333, f"2× większa średnica (2d) → pole 4S → R{sub('0')}/4", "middle", 9.6, muted),

        # Prawy panel: wykres R(T)
        line(354, 278, 578, 278, INK, 1.5, arrow=True),
        line(354, 278, 354, 60, INK, 1.5, arrow=True),
        ls(363, 66, "R", "start", 12, INK, "bold", italic=True),
        ls(578, 296, "T", "end", 12, INK, "bold", italic=True),

        # Siatka lekka
        line(354, 222, 566, 222, "#ECE7DC", 0.9),
        line(354, 166, 566, 166, "#ECE7DC", 0.9),
        line(354, 110, 566, 110, "#ECE7DC", 0.9),
        line(406, 278, 406, 76, "#ECE7DC", 0.9),
        line(476, 278, 476, 76, "#ECE7DC", 0.9),
        line(546, 278, 546, 76, "#ECE7DC", 0.9),

        # Krzywa metalu (prosta rosnąca przechodząca przez (406, 186))
        f'<line class="q-construct" x1="354" y1="210" x2="562" y2="114" stroke="{qb}" stroke-width="2.5"/>',
        # Krzywa półprzewodnika / NTC (malejąca wykładniczo, przerywana w obu stylach)
        f'<path class="q-accent q-dash" d="M358 76 C374 134, 392 170, 406 186 C432 216, 480 242, 562 254" fill="none" stroke="{qo}" stroke-width="2.4" stroke-dasharray="7 4"/>',

        # Punkt odniesienia (T0, R0)
        f'<line class="q-muted" x1="354" y1="186" x2="406" y2="186" stroke="{muted}" stroke-width="1" stroke-dasharray="3 3"/>',
        f'<line class="q-muted" x1="406" y1="186" x2="406" y2="278" stroke="{muted}" stroke-width="1" stroke-dasharray="3 3"/>',
        f'<circle class="q-solid" cx="406" cy="186" r="4.2" fill="{INK}" stroke="{PAPER}" stroke-width="1.3"/>',
        ls(347, 190, f"R{sub('0')}", "end", 11, INK, "bold"),
        ls(406, 294, f"T{sub('0')}", "middle", 11, INK, "bold"),

        # Etykiety krzywych (w czystej przestrzeni, bez przecinania linii)
        ls(559, 98, "metal (α > 0)", "end", 10.8, qb, "bold", "q-construct-text"),
        ls(495, 118, f"R = R{sub('0')}(1 + αΔT)", "end", 10.0, qb, "", "q-construct-text"),
        ls(559, 206, "termistor NTC", "end", 10.8, qo, "bold", "q-accent-text"),
        ls(559, 220, "półprzewodnik (α < 0)", "end", 9.6, qo, "", "q-accent-text"),

        # Legenda na dole prawego panelu
        line(326, 305, 588, 305, GRID, 1),
        f'<line class="q-construct" x1="330" y1="322" x2="360" y2="322" stroke="{qb}" stroke-width="2.4"/>',
        ls(366, 326, "silniejsze drgania sieci", "start", 9.7, INK),
        f'<line class="q-accent q-dash" x1="472" y1="322" x2="502" y2="322" stroke="{qo}" stroke-width="2.4" stroke-dasharray="6 3"/>',
        ls(508, 326, "więcej nośników", "start", 9.7, INK),
    ]
    return course_figure_svg("p4", 356, "Zależność oporu od wymiarów przewodnika i od temperatury", body, dual=True, hatches=True)


def f_electrical_measurements():
    def sub(v):
        return f'<tspan baseline-shift="sub" font-size="72%">{v}</tspan>'

    qb, qo = "#244F7A", "#C45123"
    qf, qw = "#EDF3F8", "#FAE7DF"
    muted = "#6A645B"
    sans = "Segoe UI,system-ui,sans-serif"

    def ls(x, y, s, anchor="middle", size=11.5, c=INK, weight="", cls="", italic=False):
        ca = f' class="{cls}"' if cls else ""
        wa = f' font-weight="{weight}"' if weight else ""
        ia = ' font-style="italic"' if italic else ""
        return (
            f'<text{ca} x="{x:.1f}" y="{y:.1f}" text-anchor="{anchor}" font-size="{size}" '
            f'font-family="{sans}" fill="{c}"{wa}{ia}>{s}</text>'
        )

    def meter(cx, cy, ch, stroke, fill, cls_stroke):
        return (
            f'<circle class="{cls_stroke} q-fill" cx="{cx:.1f}" cy="{cy:.1f}" r="14" fill="{fill}" stroke="{stroke}" stroke-width="1.6"/>'
            + ls(cx, cy + 4.5, ch, "middle", 12.5, stroke, "bold",
                 "q-accent-text" if cls_stroke == "q-accent" else "q-construct-text")
        )

    def resistor(x, y, w=50, h=18, label="R"):
        return (
            f'<rect class="q-fill" x="{x:.1f}" y="{y - h / 2:.1f}" width="{w:.1f}" height="{h:.1f}" fill="{PAPER}" stroke="{INK}" stroke-width="1.7"/>'
            + ls(x + w / 2, y + 4.2, label, "middle", 11.2, INK, "bold", italic=True)
        )

    def dot(x, y):
        return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="2.7" fill="{INK}"/>'

    # Punkty pomiarowe dla U(I) przy R = 10 Ω
    ax = Axes(360, 286, 214, 198, (0, 0.56), (0, 6))
    pts = [(0.10, 1.05, 0.015, 0.25), (0.20, 1.92, 0.015, 0.25),
           (0.30, 3.08, 0.015, 0.25), (0.40, 3.95, 0.015, 0.25),
           (0.50, 5.05, 0.015, 0.25)]
    grid_lines = []
    for tx in (0.1, 0.2, 0.3, 0.4, 0.5):
        px, _ = ax.p(tx, 0)
        grid_lines += [line(px, 286, px, 88, "#ECE7DC", 0.9), ls(px, 302, fmt(tx), "middle", 9.8, INK)]
    for ty in (1, 2, 3, 4, 5, 6):
        _, py = ax.p(0, ty)
        grid_lines += [line(360, py, 574, py, "#ECE7DC", 0.9), ls(353, py + 3.5, str(ty), "end", 9.8, INK)]

    p0 = ax.p(0, 0)
    p_end = ax.p(0.55, 5.5)
    t1 = ax.p(0.10, 1.0)
    t2 = ax.p(0.40, 1.0)
    t3 = ax.p(0.40, 4.0)

    err_marks = []
    for iv, uv, di, du in pts:
        cx, cy = ax.p(iv, uv)
        x_l, _ = ax.p(iv - di, uv)
        x_r, _ = ax.p(iv + di, uv)
        _, y_b = ax.p(iv, uv - du)
        _, y_t = ax.p(iv, uv + du)
        err_marks += [
            f'<line class="q-accent" x1="{x_l:.1f}" y1="{cy:.1f}" x2="{x_r:.1f}" y2="{cy:.1f}" stroke="{qo}" stroke-width="1.25"/>',
            f'<line class="q-accent" x1="{cx:.1f}" y1="{y_b:.1f}" x2="{cx:.1f}" y2="{y_t:.1f}" stroke="{qo}" stroke-width="1.25"/>',
            f'<line class="q-accent" x1="{cx - 2.6:.1f}" y1="{y_b:.1f}" x2="{cx + 2.6:.1f}" y2="{y_b:.1f}" stroke="{qo}" stroke-width="1.1"/>',
            f'<line class="q-accent" x1="{cx - 2.6:.1f}" y1="{y_t:.1f}" x2="{cx + 2.6:.1f}" y2="{y_t:.1f}" stroke="{qo}" stroke-width="1.1"/>',
            f'<circle class="q-accent q-solid" cx="{cx:.1f}" cy="{cy:.1f}" r="2.9" fill="{qo}" stroke="{PAPER}" stroke-width="0.9"/>',
        ]

    body = [
        rect(10, 10, 286, 356, PAPER, GRID, 1, 5),
        rect(314, 10, 286, 356, PAPER, GRID, 1, 5),
        ls(22, 34, "(a) Układy pomiaru oporu", "start", 12.2, qb, "bold", "q-construct-text"),
        ls(326, 34, "(b) Odczyt R z wykresu U(I)", "start", 12.2, qb, "bold", "q-construct-text"),

        # Schemat 1: poprawny pomiar napięcia (mały opór R << R_V)
        rect(22, 48, 262, 128, "#FCFBF8", "#E3DDD0", 1, 4),
        ls(32, 66, f"1. Mały opór: R ≪ R{sub('V')}", "start", 10.8, qb, "bold", "q-construct-text"),
        ls(274, 66, "V na samym R", "end", 9.6, muted),
        line(42, 130, 84, 130, INK, 1.5),
        line(112, 130, 168, 130, INK, 1.5),
        line(218, 130, 264, 130, INK, 1.5),
        meter(98, 130, "A", qb, qf, "q-construct"),
        resistor(168, 130, 50, 18, "R"),
        # Woltomierz na samym R
        qline(146, 130, 146, 94, qb, 1.4, cls="q-construct"),
        qline(146, 94, 179, 94, qb, 1.4, cls="q-construct"),
        qline(207, 94, 240, 94, qb, 1.4, cls="q-construct"),
        qline(240, 94, 240, 130, qb, 1.4, cls="q-construct"),
        meter(193, 94, "V", qo, qw, "q-accent"),
        dot(146, 130), dot(240, 130),
        f'<circle cx="42" cy="130" r="3" fill="{PAPER}" stroke="{INK}" stroke-width="1.4"/>',
        f'<circle cx="264" cy="130" r="3" fill="{PAPER}" stroke="{INK}" stroke-width="1.4"/>',
        ls(153, 164, f"Brak błędu od U{sub('A')}; prąd I{sub('V')} jest pomijalny.", "middle", 9.8, muted),

        # Schemat 2: poprawny pomiar natężenia (duży opór R >> R_A)
        rect(22, 188, 262, 128, "#FCFBF8", "#E3DDD0", 1, 4),
        ls(32, 206, f"2. Duży opór: R ≫ R{sub('A')}", "start", 10.8, qo, "bold", "q-accent-text"),
        ls(274, 206, "V na parze A + R", "end", 9.6, muted),
        line(42, 270, 96, 270, INK, 1.5),
        line(124, 270, 168, 270, INK, 1.5),
        line(218, 270, 264, 270, INK, 1.5),
        meter(110, 270, "A", qb, qf, "q-construct"),
        resistor(168, 270, 50, 18, "R"),
        # Woltomierz na A + R
        qline(68, 270, 68, 234, qb, 1.4, cls="q-construct"),
        qline(68, 234, 140, 234, qb, 1.4, cls="q-construct"),
        qline(168, 234, 240, 234, qb, 1.4, cls="q-construct"),
        qline(240, 234, 240, 270, qb, 1.4, cls="q-construct"),
        meter(154, 234, "V", qo, qw, "q-accent"),
        dot(68, 270), dot(240, 270),
        f'<circle cx="42" cy="270" r="3" fill="{PAPER}" stroke="{INK}" stroke-width="1.4"/>',
        f'<circle cx="264" cy="270" r="3" fill="{PAPER}" stroke="{INK}" stroke-width="1.4"/>',
        ls(153, 304, f"Amperomierz mierzy dokładnie I{sub('R')}; U{sub('A')} pomijalne.", "middle", 9.8, muted),

        # Pigułka idealnych mierników
        f'<rect class="q-badge" x="22" y="328" width="262" height="26" rx="4" fill="{qf}" stroke="{qb}" stroke-width="1.1"/>',
        ls(153, 345, f"Ideał:  R{sub('A')} → 0 (szeregowo)   ·   R{sub('V')} → ∞ (równolegle)", "middle", 9.9, qb, "bold", "q-construct-text"),

        # Prawy panel: wykres U(I)
        *grid_lines,
        line(360, 286, 586, 286, INK, 1.5, arrow=True),
        line(360, 286, 360, 68, INK, 1.5, arrow=True),
        ls(368, 72, "U [V]", "start", 11, INK, "bold"),
        ls(584, 319, "I [A]", "end", 11, INK, "bold"),

        # Trójkąt nachylenia
        f'<polygon class="q-fill" points="{t1[0]:.1f},{t1[1]:.1f} {t2[0]:.1f},{t2[1]:.1f} {t3[0]:.1f},{t3[1]:.1f}" fill="{qw}" opacity="0.65" stroke="none"/>',
        f'<polyline class="q-accent q-dash" points="{t1[0]:.1f},{t1[1]:.1f} {t2[0]:.1f},{t2[1]:.1f} {t3[0]:.1f},{t3[1]:.1f}" fill="none" stroke="{qo}" stroke-width="1.5" stroke-dasharray="5 3"/>',
        ls((t1[0] + t2[0]) / 2, t1[1] + 15, "ΔI = 0,30 A", "middle", 10.1, qo, "bold", "q-accent-text"),
        ls(t2[0] + 6, (t2[1] + t3[1]) / 2 + 4, "ΔU = 3,0 V", "start", 10.1, qo, "bold", "q-accent-text"),

        # Dopasowana prosta
        f'<line class="q-construct" x1="{p0[0]:.1f}" y1="{p0[1]:.1f}" x2="{p_end[0]:.1f}" y2="{p_end[1]:.1f}" stroke="{qb}" stroke-width="2.4"/>',
        *err_marks,

        # Oznaczenie punktów z prostej
        f'<circle class="q-construct q-solid" cx="{t1[0]:.1f}" cy="{t1[1]:.1f}" r="3.4" fill="{qb}" stroke="{PAPER}" stroke-width="1"/>',
        f'<circle class="q-construct q-solid" cx="{t3[0]:.1f}" cy="{t3[1]:.1f}" r="3.4" fill="{qb}" stroke="{PAPER}" stroke-width="1"/>',

        # Wynik i reguła
        f'<rect class="q-badge" x="326" y="328" width="262" height="26" rx="4" fill="{qw}" stroke="{qo}" stroke-width="1.1"/>',
        ls(457, 345, "R = ΔU / ΔI = 3,0 V / 0,30 A = 10 Ω", "middle", 10.4, qo, "bold", "q-accent-text"),
        ls(457, 56, "Dwa odległe punkty z prostej (nie z tabeli)", "middle", 9.8, muted),
    ]
    return course_figure_svg("p5", 376, "Schematy pomiaru oporu i wyznaczanie R z wykresu U(I)", body, dual=True, hatches=True)


def f_ionizing_radiation():
    def sub(v):
        return f'<tspan baseline-shift="sub" font-size="72%">{v}</tspan>'

    def sup(v):
        return f'<tspan baseline-shift="super" font-size="72%">{v}</tspan>'

    qb, qo, qg = "#244F7A", "#C45123", "#235C46"
    qf, qw = "#EDF3F8", "#FAE7DF"
    muted = "#6A645B"
    sans = "Segoe UI,system-ui,sans-serif"

    def ls(x, y, s, anchor="middle", size=11.5, c=INK, weight="", cls="", italic=False):
        ca = f' class="{cls}"' if cls else ""
        wa = f' font-weight="{weight}"' if weight else ""
        ia = ' font-style="italic"' if italic else ""
        return (
            f'<text{ca} x="{x:.1f}" y="{y:.1f}" text-anchor="{anchor}" font-size="{size}" '
            f'font-family="{sans}" fill="{c}"{wa}{ia}>{s}</text>'
        )

    def wave(x1, x2, y0, amp=4.8, periods=7):
        steps = periods * 12
        pts = []
        for i in range(steps + 1):
            t = i / steps
            x = x1 + t * (x2 - x1)
            y = y0 - amp * math.sin(2 * math.pi * periods * t)
            pts.append(f"{x:.1f},{y:.1f}")
        return " ".join(pts)

    # Skala logarytmiczna dawek: 0.01 mSv -> x=336, 100 mSv -> x=582 (4 dekady)
    def dose_x(msv):
        return 336 + (math.log10(msv) + 2.0) / 4.0 * 246

    dose_grid = []
    for val, lbl in ((0.01, "0,01"), (0.1, "0,1"), (1, "1"), (10, "10"), (100, "100")):
        gx = dose_x(val)
        dose_grid += [
            line(gx, 72, gx, 232, "#ECE7DC", 0.9),
            line(gx, 232, gx, 237, INK, 1.1),
            ls(gx, 250, lbl, "middle", 9.6, INK),
        ]

    # Ionization sparks along alpha track
    alpha_ions = "".join(
        f'<circle class="q-accent" cx="{ix}" cy="{109 + dy}" r="1.9" fill="none" stroke="{qo}" stroke-width="1"/>'
        for ix, dy in ((68, -6), (76, 6), (84, -5), (92, 5), (100, -4))
    )
    beta_ions = "".join(
        f'<circle class="q-construct" cx="{ix}" cy="{175 + dy}" r="1.6" fill="none" stroke="{qb}" stroke-width="0.9"/>'
        for ix, dy in ((82, -6), (126, 6), (154, -5))
    )

    body = [
        rect(10, 10, 286, 356, PAPER, GRID, 1, 5),
        rect(314, 10, 286, 356, PAPER, GRID, 1, 5),
        ls(22, 34, "(a) Przenikliwość i pochłanianie", "start", 12.2, qb, "bold", "q-construct-text"),
        ls(326, 34, "(b) Orientacyjna skala dawek i ochrona", "start", 12.2, qb, "bold", "q-construct-text"),

        # Przegrody: Papier (x=108), Blacha Al (x=170), Ołów/beton (x=226..270)
        f'<rect class="q-fill" x="108" y="70" width="6" height="190" fill="#F3EFE6" stroke="{INK}" stroke-width="1.2"/>',
        f'<rect class="q-fill" x="168" y="70" width="14" height="190" fill="#D5DEE6" stroke="{qb}" stroke-width="1.3"/>',
        f'<rect class="q-drg-hatch" x="168" y="70" width="14" height="190" fill="none" stroke="none"/>',
        f'<rect class="q-fill" x="224" y="70" width="44" height="190" fill="#C4C9CE" stroke="{INK}" stroke-width="1.4"/>',
        f'<rect class="q-hatch-alt" x="224" y="70" width="44" height="190" fill="none" stroke="none"/>',

        ls(111, 61, "papier", "middle", 9.8, INK, "bold"),
        ls(175, 61, "Al (mm)", "middle", 9.8, qb, "bold", "q-construct-text"),
        ls(246, 61, "Pb / beton", "middle", 9.8, INK, "bold"),

        # Tor alfa (bez q-solid, aby litera α nie znikała w stylu Feynman!)
        f'<circle class="q-accent q-fill" cx="38" cy="109" r="9.5" fill="{qw}" stroke="{qo}" stroke-width="1.6"/>',
        ls(38, 113, "α", "middle", 12.5, qo, "bold", "q-accent-text"),
        f'<line class="q-accent" x1="50" y1="109" x2="107" y2="109" stroke="{qo}" stroke-width="3.2" marker-end="url(#ar)"/>',
        alpha_ions,
        ls(118, 113, "zatrzymane", "start", 9.0, qo, "bold", "q-accent-text"),
        ls(26, 134, "silna jonizacja", "start", 8.6, muted),

        # Tor beta (bez q-solid!)
        f'<circle class="q-construct q-fill" cx="38" cy="175" r="9.5" fill="{qf}" stroke="{qb}" stroke-width="1.6"/>',
        ls(38, 179, "β", "middle", 12.5, qb, "bold", "q-construct-text"),
        f'<line class="q-construct q-dash" x1="50" y1="175" x2="168" y2="175" stroke="{qb}" stroke-width="2.1" stroke-dasharray="6 3" marker-end="url(#ar)"/>',
        beta_ions,
        ls(186, 179, "zatrzymane", "start", 9.0, qb, "bold", "q-construct-text"),
        ls(26, 200, "średnia jonizacja", "start", 8.4, muted),

        # Tor gamma
        f'<circle class="q-construct q-fill" cx="38" cy="240" r="9.5" fill="{PAPER}" stroke="{INK}" stroke-width="1.6"/>',
        ls(38, 244, "γ", "middle", 12.5, INK, "bold"),
        f'<polyline class="q-construct" points="{wave(50, 224, 240, 4.8, 7)}" fill="none" stroke="{qb}" stroke-width="1.8"/>',
        f'<polyline class="q-construct q-dash" points="{wave(224, 286, 240, 2.2, 3)}" fill="none" stroke="{qb}" stroke-width="1.2" stroke-dasharray="3 2"/>',
        ls(153, 277, "γ: stopniowe osłabienie wykładnicze (nie spada ostro do zera)", "middle", 8.5, muted),

        # Pigułka jednostek w lewym panelu
        f'<rect class="q-badge" x="22" y="294" width="262" height="56" rx="4" fill="{qf}" stroke="{qb}" stroke-width="1.1"/>',
        ls(153, 312, "Bq — aktywność (1 rozpad/s)", "middle", 9.7, INK, "bold"),
        ls(153, 327, "Gy — dawka pochłonięta (1 J/kg)", "middle", 9.7, INK),
        ls(153, 342, f"Sv — dawka równoważna / efektywna (w{sub('R')}, w{sub('T')})", "middle", 9.5, qb, "bold", "q-construct-text"),

        # Prawy panel: oś logarytmiczna dawek (mSv)
        ls(457, 62, "Dawka skuteczna [mSv] · skala logarytmiczna", "middle", 9.9, muted, "bold"),
        *dose_grid,
        line(336, 232, 582, 232, INK, 1.4),

        # Pasek 1: RTG klatki piersiowej (~0,02–0,1 mSv)
        ls(336, 86, "RTG klatki piersiowej  (~0,02–0,1 mSv)", "start", 9.8, INK, "bold"),
        f'<rect class="q-fill" x="{dose_x(0.02):.1f}" y="92" width="{dose_x(0.1) - dose_x(0.02):.1f}" height="15" rx="2" fill="{qf}" stroke="none"/>',
        f'<rect class="q-ghost" x="{dose_x(0.02):.1f}" y="92" width="{dose_x(0.1) - dose_x(0.02):.1f}" height="15" rx="2" fill="none" stroke="{qb}" stroke-width="1.3"/>',

        # Pasek 2: Tło naturalne (rok) (~2,4–3 mSv) — pasek kończy się dokładnie na 3,0 mSv, zakres [2,4–3,0] wewnątrz końcówki
        ls(336, 130, "Tło naturalne / rok  (~2,4–3 mSv)", "start", 9.8, qb, "bold", "q-construct-text"),
        f'<rect class="q-fill" x="{dose_x(0.01):.1f}" y="136" width="{dose_x(3.0) - dose_x(0.01):.1f}" height="15" rx="2" fill="{qf}" stroke="none"/>',
        f'<rect class="q-drg-hatch" x="{dose_x(0.01):.1f}" y="136" width="{dose_x(3.0) - dose_x(0.01):.1f}" height="15" rx="2" fill="none" stroke="none"/>',
        f'<rect class="q-construct" x="{dose_x(2.4):.1f}" y="136.6" width="{dose_x(3.0) - dose_x(2.4):.1f}" height="13.8" rx="1" fill="{qb}" fill-opacity="0.28" stroke="none"/>',
        f'<rect class="q-ghost" x="{dose_x(0.01):.1f}" y="136" width="{dose_x(3.0) - dose_x(0.01):.1f}" height="15" rx="2" fill="none" stroke="{qb}" stroke-width="1.3"/>',
        f'<line class="q-construct" x1="{dose_x(2.4):.1f}" y1="136" x2="{dose_x(2.4):.1f}" y2="151" stroke="{qb}" stroke-width="1.2"/>',

        # Pasek 3: Tomografia (TK) klatki (~5–8 mSv) — pasek kończy się dokładnie na 8,0 mSv, zakres [5,0–8,0] wewnątrz końcówki
        ls(336, 174, "Tomografia (TK) klatki  (~5–8 mSv)", "start", 9.8, qo, "bold", "q-accent-text"),
        f'<rect class="q-fill" x="{dose_x(0.01):.1f}" y="180" width="{dose_x(8.0) - dose_x(0.01):.1f}" height="15" rx="2" fill="{qw}" stroke="none"/>',
        f'<rect class="q-hatch-alt" x="{dose_x(0.01):.1f}" y="180" width="{dose_x(8.0) - dose_x(0.01):.1f}" height="15" rx="2" fill="none" stroke="none"/>',
        f'<rect class="q-accent" x="{dose_x(5.0):.1f}" y="180.6" width="{dose_x(8.0) - dose_x(5.0):.1f}" height="13.8" rx="1" fill="{qo}" fill-opacity="0.28" stroke="none"/>',
        f'<rect class="q-ghost" x="{dose_x(0.01):.1f}" y="180" width="{dose_x(8.0) - dose_x(0.01):.1f}" height="15" rx="2" fill="none" stroke="{qo}" stroke-width="1.3"/>',
        f'<line class="q-accent" x1="{dose_x(5.0):.1f}" y1="180" x2="{dose_x(5.0):.1f}" y2="195" stroke="{qo}" stroke-width="1.2"/>',

        # Linia referencyjna: limit zawodowy 20 mSv/rok
        f'<line class="q-accent q-dash" x1="{dose_x(20):.1f}" y1="74" x2="{dose_x(20):.1f}" y2="232" stroke="{qo}" stroke-width="1.5" stroke-dasharray="4 3"/>',
        ls(dose_x(20) + 4, 214, "20 mSv/rok", "start", 8.8, qo, "bold", "q-accent-text"),
        ls(dose_x(20) + 4, 224, "limit zawod.", "start", 8.3, muted),

        # Pasek 4: 3 zasady ochrony radiologicznej
        line(326, 266, 588, 266, GRID, 1),
        ls(457, 285, "Zasady ochrony radiologicznej", "middle", 10.8, INK, "bold"),

        f'<rect class="q-badge" x="326" y="294" width="82" height="56" rx="4" fill="{qf}" stroke="{qb}" stroke-width="1.2"/>',
        ls(367, 314, "Czas", "middle", 10.6, qb, "bold", "q-construct-text"),
        ls(367, 330, "jak najkrócej", "middle", 9.0, INK),
        ls(367, 342, "(D ∝ t)", "middle", 8.9, muted),

        f'<rect class="q-badge" x="416" y="294" width="82" height="56" rx="4" fill="{qw}" stroke="{qo}" stroke-width="1.2"/>',
        ls(457, 314, "Odległość", "middle", 10.6, qo, "bold", "q-accent-text"),
        ls(457, 330, "jak najdalej", "middle", 9.0, INK),
        ls(457, 342, f"(I ∝ 1/r{sup('2')})", "middle", 8.9, muted),

        f'<rect class="q-badge" x="506" y="294" width="82" height="56" rx="4" fill="{qf}" stroke="{INK}" stroke-width="1.2"/>',
        ls(547, 314, "Osłona", "middle", 10.6, INK, "bold"),
        ls(547, 330, "właściwy", "middle", 9.0, INK),
        ls(547, 342, "materiał", "middle", 9.0, muted),
    ]
    out = course_figure_svg("fj05", 376, "Przenikliwość promieniowania jonizującego, skala dawek i zasady ochrony", body, dual=True, hatches=True)
    alt_pat = ('<pattern id="hatch-alt" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">'
               '<line x1="0" y1="0" x2="0" y2="7" stroke="#171614" stroke-width="1.1" stroke-opacity="0.38"/></pattern>')
    return out.replace("</defs>", alt_pat + "</defs>", 1)


def f_reversibility():
    b = [cylinder(60, 40, 110, 170, 100, seed=8, label="bez tarcia, powoli"),
         qline(115, 92, 115, 70, ACC, 2, arrow=True, cls="q-construct"),
         qline(115, 120, 115, 142, ACC, 2, arrow=True, cls="q-construct"),
         qtext(115, 262, "idealizacja procesu odwracalnego", size=13, c=ACC, cls="q-construct-text"),
         cylinder(330, 40, 110, 170, 100, seed=9, label="z tarciem"),
         qtext(385, 262, "proces nieodwracalny", size=13, c=HEAT, cls="q-accent-text")]
    for y in (96, 104, 112):
        b += [qline(318, y, 330, y + 4, HEAT, 1.6, cls="q-accent"), qline(440, y + 4, 452, y, HEAT, 1.6, cls="q-accent")]
    b += [qline(322, 128, 302, 140, HEAT, 2, arrow=True, cls="q-accent"), qline(448, 128, 468, 140, HEAT, 2, arrow=True, cls="q-accent"),
          qtext(296, 160, "energia", "end", 12, HEAT, cls="q-accent-text"),
          qtext(474, 160, "do ścianek", "start", 12, HEAT, cls="q-accent-text")]
    return dual_svg(570, 280, "".join(b))

FIGURES = {
    "w01-ruch-z-danych": (f_motion_data, "Wykres, tabela oraz tor tego samego ruchu."),
    "w02-pomiar-sprezyny": (f_spring_measurements, "Wydłużenie sprężyny i niepewność pomiarowa."),
    "fo01-doppler": (f_doppler, "Czoła fal emitowanych przez nieruchome i poruszające się źródła."),
    "fo02-zalamanie": (f_refraction, "Załamanie, całkowite wewnętrzne odbicie i polaryzacja."),
    "fo03-interferencja": (f_interference, "Interferencja w układzie dwóch szczelin i rzędy siatki."),
    "fo04-soczewka": (f_lens_images, "Konstrukcja obrazu rzeczywistego i pozornego w soczewce skupiającej."),
    "fa01-widmo-wodoru": (f_hydrogen_spectrum, "Poziomy wodoru i trzy widzialne linie Balmera."),
    "fa02-fotoefekt": (f_photoelectric, "Fotokomórka, próg fotoemisji i rozkład trafień elektronów."),
    "fj01-zegar-swietlny": (f_light_clock, "Zegar świetlny dla v = 0,8c w dwóch układach odniesienia oraz bilans energii elektronu."),
    "fj02-nuklidy": (f_nuclides, "Zapis nuklidu, bilans przemian α, β⁻, γ oraz krzywa energii wiązania na nukleon (AME2020)."),
    "fj03-krzywa-rozpadu": (f_radioactive_decay, "Krzywa rozpadu wykładniczego N/N₀ z graficznym odczytem t = 2T₁/₂ dla węgla-14."),
    "fj04-energia-gwiazd": (f_nuclear_energy, "Rozszczepienie U-235, synteza w łańcuchu protonowym i dwie ścieżki ewolucji gwiazd."),
    "p4-opor-przewodnika": (f_wire_resistance, "Wpływ wymiarów przewodnika na opór elektryczny oraz zależność oporu metalu i półprzewodnika od temperatury."),
    "p5-pomiary-elektryczne": (f_electrical_measurements, "Układy pomiaru oporu z woltomierzem i amperomierzem oraz graficzne wyznaczenie R z wykresu U(I)."),
    "fj05-promieniowanie-jonizujace": (f_ionizing_radiation, "Przenikliwość i pochłanianie promieniowania α, β, γ, orientacyjna skala dawek w mSv i zasady ochrony radiologicznej."),
    "t3-cylindry": (f_cylinders, "Dwa cylindry z gazem. W cylindrze A tłok przesuwa się w dół, energia przez pracę dopływa do gazu. W cylindrze B tłok przesuwa się w górę, energia odpływa od gazu."),
    "t3-tlok": (f_t3_tlok, "Cylinder z tłokiem o powierzchni S przesuniętym o h. Dodatkowa objętość ΔV = S·h, siła gazu F = p·S skierowana w górę."),
    "t3-pole": (f_pv_curve, "Wykres p(V): krzywa od X (2 dm³; 150 kPa) do Y (4 dm³; 75 kPa), kierunek od Y do X. Obszar pod krzywą przybliżony wąskimi prostokątami."),
    "t3-bilans": (lambda: f_energy_box("W = +90 J", "Q = −35 J", "ΔU = ?"), "Schemat gazu: praca nad gazem W = +90 J dopływa, ciepło Q = −35 J odpływa, zmiana energii wewnętrznej nieznana."),
    "t3-temperatura": (f_temperature, "Wykres T(t): temperatura rośnie od 295 K w chwili 0 s do 325 K w chwili 35 s, potem spada do 295 K w chwili 90 s."),
    "t3-cykl": (f_cycle, "Wykres p(V): prostokątny cykl K (2; 160) → M (3,5; 160) → N (3,5; 100) → P (2; 100) → K, zgodnie z ruchem wskazówek zegara."),
    "t1-czasteczki": (f_molecules, "Dwa jednakowe sztywne naczynia z 12 cząsteczkami. W naczyniu o temperaturze 340 K strzałki prędkości są średnio dłuższe niż w naczyniu o temperaturze 280 K."),
    "t1-izochory": (f_isochores, "Wykres p(T) z dwiema prostymi przez początek układu: V_1 przez (200 K; 100 kPa), V_2 przez (200 K; 60 kPa). Prosta V_1 jest bardziej stroma."),
    "t1-cp": (f_cp_split, "Cylinder z obciążonym tłokiem: ciepło Q dopływa do gazu, gaz zwiększa energię wewnętrzną ΔU i wykonuje pracę W_g. Obok podział Q na ΔU i W_g."),
    "t2-ciala": (f_two_bodies, "Układ izolowany: ciało A o temperaturze 65°C przekazuje ciepło ciału B o temperaturze 18°C. Q_1 < 0, Q_2 > 0."),
    "t2-fazy": (f_phases, "Trzy schematy cząstek w temperaturze topnienia: uporządkowane ciało stałe, ciało stałe razem z cieczą oraz ciecz. Między nimi dopływ energii."),
    "t2-grzalka": (f_heater, "Energia E z grzałki dzieli się na ciepło pobrane przez próbkę Q_pob i energię przekazaną naczyniu i otoczeniu E_strat."),
    "lekcja-punkt": (f_pv_point, "Osie wykresu p(V) z jednym punktem oznaczającym stan gazu."),
    "lekcja-tlok": (lambda: f_piston_area(), "Cylinder z tłokiem o powierzchni S, siła gazu F = p·S."),
    "lekcja-bilans": (f_first_law, "Granica gazu: ciepło Q i praca nad gazem W zmieniają energię wewnętrzną ΔU."),
    "t2-adiabata": (f_adiabatic, "Dwa stany gazu w cylindrze o izolowanych ściankach (Q = 0). Tłok przesuwa się w dół, nad gazem wykonywana jest praca W > 0, temperatura rośnie: T_2 > T_1, ΔU = W > 0."),
    "t2-adiabata-izoterma": (f_adiabat_isotherm, "Wykres p(V): ze wspólnego punktu K wychodzą izoterma p·V = const (wyżej) i adiabata p·Vᵏ = const (niżej). Przy tej samej objętości końcowej ciśnienie na adiabacie jest mniejsze."),
    "t4-silnik": (f_engine, "Schemat silnika cieplnego: ciepło Q_pob płynie z grzejnika do czynnika roboczego, ciepło Q_odd z czynnika do chłodnicy, a praca W_{g,cykl} na zewnątrz. Szerokości strzałek w proporcji 5 : 3 : 2. Obok pętla p(V) obiegana zgodnie z ruchem wskazówek zegara."),
    "t4-sprawnosc": (f_efficiency, "Dwa paski oznaczające ciepło pobrane Q_pob = 100%. Silnik 1: 20% praca użyteczna, 80% ciepło oddane. Silnik 2: 40% praca użyteczna, 60% ciepło oddane."),
    "t4-ciepla": (f_heats, "Cztery etapy cyklu: w etapach I i III ciepło dopływa do czynnika (Q > 0), w etapie II odpływa (Q < 0), w etapie IV Q = 0. Q_pob = Q(I) + Q(III), Q_odd = |Q(II)|, Q_netto = Q_pob − Q_odd."),
    "t4-odwrocony": (f_reversed, "Lodówka i pompa ciepła: ciepło płynie z obszaru chłodniejszego (wnętrze lodówki, otoczenie) przez czynnik do obszaru cieplejszego (pomieszczenie, budynek), a do czynnika dopływa praca W. W lodówce efektem użytecznym jest odbiór ciepła z wnętrza, w pompie oddawanie ciepła do budynku."),
    "t4-epc": (f_cop, "Dwie pompy z taką samą pracą dostarczoną W. Pompa 1 pobiera z otoczenia więcej ciepła Q_pob niż pompa 2, więc oddaje więcej ciepła Q_odd = W + Q_pob."),
    "t4-granica-epc": (f_cop_limit, "Wykres EPC_max w funkcji T_1 przy T_2 = 320 K: rosnąca krzywa 320/(320 − T_1) przez punkty (256 K; 5), (280 K; 8), (300 K; 16) i (310 K; 32). Obszar pod krzywą oznaczono EPC ≤ EPC_max."),
    "t4-druga-zasada": (f_second_law, "Trzy schematy: ciepło samorzutnie płynie od gorącej filiżanki do chłodnego powietrza; przepływ od ciała chłodnego do cieplejszego jako jedyny skutek jest przekreślony; urządzenie z dopływem pracy W przenosi ciepło od ciała chłodnego do cieplejszego."),
    "t4-odwracalnosc": (f_reversibility, "Dwa cylindry: po lewej tłok bez tarcia przesuwany powoli w obie strony (idealizacja procesu odwracalnego), po prawej tłok trący o ścianki, energia przechodzi do ścianek (proces nieodwracalny)."),
}

if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    for key, (fn, _) in FIGURES.items():
        (OUT / f"{key}.svg").write_text(fn(), encoding="utf8")
    print(len(FIGURES), "rysunków")
