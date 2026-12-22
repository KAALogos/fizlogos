"""Rysuje schematy i wykresy do wstępów z prądu elektrycznego (styl Quanta | Feynman)."""

import math
import re

from intro_figures import OUT

# Paleta spójna z p4-opor-przewodnika.svg i p5-pomiary-elektryczne.svg
PAPER = "#FCFBF8"
INK = "#171614"
MUTED = "#6A645B"
FRAME = "#DDD6C9"
CARD_BORDER = "#E3DDD0"
GRID_SOFT = "#ECE7DC"
QB = "#244F7A"    # akcent konstrukcyjny (niebieski)
QF = "#EDF3F8"    # jasne tło konstrukcyjne
QO = "#C45123"    # akcent główny / wynik (ceglasto-pomarańczowy)
QW = "#FAE7DF"    # jasne tło akcentu
QG = "#235C46"    # trzeci kolor kontrastowy (np. napięcie wyjściowe)
QGF = "#EAF3EE"
SANS = "Segoe UI,system-ui,sans-serif"

_SUB = re.compile(r"_\{([^}]+)\}|_([A-Za-z0-9ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]+)")
_SUP = re.compile(r"\^\{([^}]+)\}")


def rich(s):
    s = _SUP.sub(lambda m: f'<tspan baseline-shift="super" font-size="72%">{m.group(1)}</tspan>', s)
    return _SUB.sub(lambda m: f'<tspan baseline-shift="sub" font-size="72%">{m.group(1) or m.group(2)}</tspan>', s)


def fmt(v):
    return f"{v:g}".replace(".", ",").replace("-", "−")


def build_svg(prefix, w, h, title, body):
    defs = (
        f'<defs>'
        f'<marker id="{prefix}-arrow" viewBox="0 0 10 10" refX="9" refY="5" '
        f'markerWidth="7" markerHeight="7" orient="auto-start-reverse">'
        f'<path d="M0 0.8L9.5 5L0 9.2L2.2 5z" fill="context-stroke"/></marker>'
        f'<pattern id="drg-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'
        f'<line x1="0" y1="0" x2="0" y2="7" stroke="{INK}" stroke-width="1.1" stroke-opacity="0.32"/></pattern>'
        f'<pattern id="hatch-alt" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">'
        f'<line x1="0" y1="0" x2="0" y2="7" stroke="{INK}" stroke-width="1.1" stroke-opacity="0.35"/></pattern>'
        f'</defs>'
    )
    return (
        f'<svg data-dual-style="quanta" xmlns="http://www.w3.org/2000/svg" '
        f'viewBox="0 0 {w} {h}" role="img" font-size="14" font-family="{SANS}" fill="{INK}">'
        f'{defs}<title>{title}</title>'
        f'<rect width="{w}" height="{h}" fill="{PAPER}"/>'
        + "".join(body)
        + '</svg>'
    )


def panel(x, y, w, h, heading=None, heading_cls="q-construct-text", heading_color=QB):
    out = [f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="5" fill="{PAPER}" stroke="{FRAME}" stroke-width="1"/>']
    if heading:
        out.append(txt(x + 12, y + 24, heading, "start", 11.8, heading_color, "bold", heading_cls))
    return "".join(out)


def txt(x, y, s, anchor="middle", size=11, c=INK, weight="", cls="", italic=False):
    ca = f' class="{cls}"' if cls else ""
    wa = f' font-weight="{weight}"' if weight else ""
    ia = ' font-style="italic"' if italic else ""
    return (
        f'<text{ca} x="{x:.1f}" y="{y:.1f}" text-anchor="{anchor}" font-size="{size}" '
        f'font-family="{SANS}" fill="{c}"{wa}{ia}>{rich(s)}</text>'
    )


def ln(x1, y1, x2, y2, c=INK, w=1.5, dash="", cls="", arrow="", prefix=""):
    ca = f' class="{cls}"' if cls else ""
    da = f' stroke-dasharray="{dash}"' if dash else ""
    ma = ""
    if arrow == "end":
        ma = f' marker-end="url(#{prefix}-arrow)"'
    elif arrow == "both":
        ma = f' marker-start="url(#{prefix}-arrow)" marker-end="url(#{prefix}-arrow)"'
    return f'<line{ca} x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{c}" stroke-width="{w}"{da}{ma}/>'


def node(x, y, r=2.9, c=INK):
    return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{c}"/>'


def terminal(x, y, r=3.3):
    return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{PAPER}" stroke="{INK}" stroke-width="1.5"/>'


def resistor_h(cx, cy, w=50, h=18, label="", stroke=INK, fill=PAPER, label_dy=-15, label_cls="", label_color=INK, cls="q-ghost"):
    out = [
        f'<rect class="q-fill" x="{cx - w / 2:.1f}" y="{cy - h / 2:.1f}" width="{w:.1f}" height="{h:.1f}" fill="{fill}" stroke="none"/>',
        f'<rect class="{cls}" x="{cx - w / 2:.1f}" y="{cy - h / 2:.1f}" width="{w:.1f}" height="{h:.1f}" fill="none" stroke="{stroke}" stroke-width="1.6"/>',
    ]
    if label:
        out.append(txt(cx, cy + label_dy, label, "middle", 11.2, label_color, "bold", label_cls, italic=False))
    return "".join(out)


def resistor_v(cx, cy, w=18, h=46, label="", stroke=INK, fill=PAPER, label_dx=15, anchor="start", label_cls="", label_color=INK):
    out = [
        f'<rect class="q-fill" x="{cx - w / 2:.1f}" y="{cy - h / 2:.1f}" width="{w:.1f}" height="{h:.1f}" fill="{fill}" stroke="none"/>',
        f'<rect class="q-ghost" x="{cx - w / 2:.1f}" y="{cy - h / 2:.1f}" width="{w:.1f}" height="{h:.1f}" fill="none" stroke="{stroke}" stroke-width="1.6"/>',
    ]
    if label:
        out.append(txt(cx + label_dx, cy + 4, label, anchor, 11.2, label_color, "bold", label_cls))
    return "".join(out)


def meter(cx, cy, ch, stroke=QB, fill=QF, cls="q-construct", r=15):
    tcls = "q-accent-text" if "q-accent" in cls else "q-construct-text"
    return (
        f'<circle class="{cls} q-star-fill" cx="{cx:.1f}" cy="{cy:.1f}" r="{r}" fill="{fill}" stroke="{stroke}" stroke-width="1.7"/>'
        + txt(cx, cy + 4.8, ch, "middle", 13.0, stroke, "bold", tcls)
    )


def badge(x, y, w, h, s, fill=QF, stroke=QB, text_c=QB, text_cls="q-construct-text", size=10.0):
    return (
        f'<rect class="q-badge" x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="4" fill="{fill}" stroke="{stroke}" stroke-width="1.1"/>'
        + txt(x + w / 2, y + h / 2 + 3.6, s, "middle", size, text_c, "bold", text_cls)
    )


def diode_symbol(cx, cy, size=15, stroke=INK, fill=QF, cls="q-construct"):
    """Dioda: anoda po lewej (trójkąt), katoda po prawej (pionowa kreska)."""
    x0 = cx - size
    x1 = cx + size * 0.9
    return (
        f'<path class="q-fill" d="M{x0:.1f} {cy - size:.1f} L{x1:.1f} {cy:.1f} L{x0:.1f} {cy + size:.1f} Z" '
        f'fill="{fill}" stroke="none"/>'
        f'<path class="q-ghost" d="M{x0:.1f} {cy - size:.1f} L{x1:.1f} {cy:.1f} L{x0:.1f} {cy + size:.1f} Z" '
        f'fill="none" stroke="{stroke}" stroke-width="1.8" stroke-linejoin="round"/>'
        + ln(x1, cy - size, x1, cy + size, stroke, 2.5, cls=cls)
    )


class PlotBox:
    def __init__(self, x0, y0, w, h, xlim, ylim):
        self.x0, self.y0, self.w, self.h = x0, y0, w, h
        self.xlim, self.ylim = xlim, ylim

    def p(self, x, y):
        px = self.x0 + (x - self.xlim[0]) / (self.xlim[1] - self.xlim[0]) * self.w
        py = self.y0 - (y - self.ylim[0]) / (self.ylim[1] - self.ylim[0]) * self.h
        return px, py


def connections():
    p = "ppol"
    body = [
        panel(10, 10, 286, 294, "(a) Połączenie szeregowe"),
        panel(314, 10, 286, 294, "(b) Połączenie równoległe"),

        # --- Panel (a): szeregowe ---
        txt(153, 62, "jedna droga dla prądu — bez rozgałęzień", "middle", 9.8, MUTED),
        # przewód główny (przerwany pod R1 i R2)
        ln(44, 146, 86, 146, INK, 1.6),
        ln(136, 146, 170, 146, INK, 1.6),
        ln(220, 146, 262, 146, INK, 1.6),
        resistor_h(111, 146, 50, 18, "R_1", QB, QF, -14, "q-construct-text", QB),
        resistor_h(195, 146, 50, 18, "R_2", QO, QW, -14, "q-accent-text", QO),
        # strzałka prądu I
        ln(50, 126, 82, 126, QB, 1.6, cls="q-construct", arrow="end", prefix=p),
        txt(66, 118, "I", "middle", 11.2, QB, "bold", "q-construct-text", italic=True),
        # spadki napięć U1, U2 pod opornikami
        ln(86, 176, 136, 176, QB, 1.2, cls="q-construct", arrow="both", prefix=p),
        txt(111, 191, "U_1", "middle", 10.6, QB, "bold", "q-construct-text"),
        ln(170, 176, 220, 176, QO, 1.2, cls="q-accent", arrow="both", prefix=p),
        txt(195, 191, "U_2", "middle", 10.6, QO, "bold", "q-accent-text"),
        # całkowite napięcie U
        ln(44, 212, 262, 212, MUTED, 1.1, dash="4 3", arrow="both", prefix=p),
        txt(153, 227, "U = U_1 + U_2", "middle", 10.2, INK, "bold"),
        # zaciski A, B
        terminal(44, 146), terminal(262, 146),
        txt(31, 150, "A", "middle", 12, INK, "bold"),
        txt(275, 150, "B", "middle", 12, INK, "bold"),
        # pigułka podsumowująca
        badge(22, 250, 262, 40, "I = const  ·  R_z = R_1 + R_2", QF, QB, QB, "q-construct-text", 10.4),

        # --- Panel (b): równoległe ---
        txt(457, 62, "dwie drogi między tymi samymi punktami", "middle", 9.8, MUTED),
        # przewody doprowadzające od A i B do węzłów
        ln(348, 150, 384, 150, INK, 1.6),
        ln(530, 150, 566, 150, INK, 1.6),
        # pionowe szyny rozgałęzienia
        ln(384, 112, 384, 188, INK, 1.6),
        ln(530, 112, 530, 188, INK, 1.6),
        # górna gałąź R1 (niebieska)
        ln(384, 112, 432, 112, QB, 1.8, cls="q-construct"),
        ln(482, 112, 530, 112, QB, 1.8, cls="q-construct"),
        resistor_h(457, 112, 50, 18, "R_1", QB, QF, -14, "q-construct-text", QB),
        ln(392, 99, 422, 99, QB, 1.4, cls="q-construct", arrow="end", prefix=p),
        txt(407, 92, "I_1", "middle", 10.2, QB, "bold", "q-construct-text"),
        # dolna gałąź R2 (ceglasta, przerywana tylko w konturze opornika w Feynman? nie, etykieta i układ rozróżniają)
        ln(384, 188, 432, 188, QO, 1.8, cls="q-accent"),
        ln(482, 188, 530, 188, QO, 1.8, cls="q-accent"),
        resistor_h(457, 188, 50, 18, "R_2", QO, QW, 23, "q-accent-text", QO),
        ln(392, 175, 422, 175, QO, 1.4, cls="q-accent", arrow="end", prefix=p),
        txt(407, 168, "I_2", "middle", 10.2, QO, "bold", "q-accent-text"),
        # prąd całkowity I
        ln(352, 134, 378, 134, INK, 1.4, arrow="end", prefix=p),
        txt(365, 126, "I", "middle", 10.8, INK, "bold", italic=True),
        # oznaczenie równego napięcia U
        ln(384, 224, 530, 224, MUTED, 1.1, dash="4 3", arrow="both", prefix=p),
        txt(457, 238, "U jednakowe w obu gałęziach", "middle", 9.6, MUTED),
        # węzły i zaciski
        node(384, 150), node(530, 150),
        terminal(348, 150), terminal(566, 150),
        txt(335, 154, "A", "middle", 12, INK, "bold"),
        txt(579, 154, "B", "middle", 12, INK, "bold"),
        # pigułka podsumowująca
        badge(326, 250, 262, 40, "I = I_1 + I_2  ·  1/R_z = 1/R_1 + 1/R_2", QW, QO, QO, "q-accent-text", 10.2),
    ]
    return build_svg(p, 610, 314, "Połączenie szeregowe i równoległe oporników", body)


def bridge_dividers():
    p = "pmost"
    # Prawy panel: wizualny słupek potencjałów 0..9 V
    bar_y_top, bar_y_bot = 74, 254  # wysokość 180 px -> 20 px / V
    bar_h = bar_y_bot - bar_y_top
    split_y = bar_y_bot - 5.4 / 9.0 * bar_h  # 146.0

    body = [
        panel(10, 10, 336, 326, "(a) Dwa dzielniki napięcia (mostek)"),
        panel(360, 10, 240, 326, "(b) Równowaga potencjałów"),

        # --- Panel (a): schemat mostka ---
        # Szyna górna +9 V
        ln(66, 72, 306, 72, QO, 2.0, cls="q-accent"),
        f'<rect class="q-badge" x="22" y="60" width="42" height="24" rx="4" fill="{QW}" stroke="{QO}" stroke-width="1.2"/>',
        txt(43, 76, "9 V", "middle", 10.8, QO, "bold", "q-accent-text"),
        # Szyna dolna 0 V + symbol masy
        ln(66, 272, 306, 272, QB, 2.0, cls="q-construct"),
        f'<rect class="q-badge" x="22" y="260" width="42" height="24" rx="4" fill="{QF}" stroke="{QB}" stroke-width="1.2"/>',
        txt(43, 276, "0 V", "middle", 10.8, QB, "bold", "q-construct-text"),
        # symbol masy pod szyną
        ln(186, 272, 186, 286, QB, 1.4, cls="q-construct"),
        ln(172, 286, 200, 286, QB, 1.8, cls="q-construct"),
        ln(177, 291, 195, 291, QB, 1.4, cls="q-construct"),
        ln(182, 296, 190, 296, QB, 1.1, cls="q-construct"),

        # Lewa gałąź x = 112
        ln(112, 72, 112, 99, INK, 1.6),
        ln(112, 145, 112, 199, INK, 1.6),
        ln(112, 245, 112, 272, INK, 1.6),
        resistor_v(112, 122, 18, 46, "10 Ω", INK, PAPER, -14, "end"),
        resistor_v(112, 222, 18, 46, "15 Ω", INK, PAPER, -14, "end"),
        node(112, 72), node(112, 172), node(112, 272),
        txt(98, 176, "M", "end", 12.2, QB, "bold", "q-construct-text"),

        # Prawa gałąź x = 260
        ln(260, 72, 260, 99, INK, 1.6),
        ln(260, 145, 260, 199, INK, 1.6),
        ln(260, 245, 260, 272, INK, 1.6),
        resistor_v(260, 122, 18, 46, "14 Ω", INK, PAPER, 14, "start"),
        resistor_v(260, 222, 18, 46, "21 Ω", INK, PAPER, 14, "start"),
        node(260, 72), node(260, 172), node(260, 272),
        txt(274, 176, "N", "start", 12.2, QB, "bold", "q-construct-text"),

        # Gałąź pomiarowa M–N z woltomierzem
        ln(112, 172, 169, 172, QB, 1.7, cls="q-construct"),
        ln(203, 172, 260, 172, QB, 1.7, cls="q-construct"),
        meter(186, 172, "V", QB, QF, "q-construct", r=17),
        txt(186, 148, "U_MN = 0 V", "middle", 10.2, QB, "bold", "q-construct-text"),
        txt(186, 203, "I_V = 0", "middle", 9.8, MUTED),

        # Pigułka opisu pod schematem
        txt(186, 319, "φ_M = 5,4 V   ·   φ_N = 5,4 V", "middle", 10.0, INK, "bold"),

        # --- Panel (b): słupki podziału napięcia ---
        txt(480, 56, "podział napięcia 9 V w gałęziach", "middle", 9.8, MUTED),
        # skala pionowa 0 / 5,4 / 9 V
        ln(396, bar_y_top, 396, bar_y_bot, INK, 1.3),
        ln(391, bar_y_top, 396, bar_y_top, INK, 1.3),
        txt(388, bar_y_top + 4, "9", "end", 9.8, QO, "bold", "q-accent-text"),
        ln(391, bar_y_bot, 396, bar_y_bot, INK, 1.3),
        txt(388, bar_y_bot + 4, "0", "end", 9.8, QB, "bold", "q-construct-text"),
        ln(391, split_y, 396, split_y, INK, 1.3),
        txt(388, split_y + 4, "5,4", "end", 9.8, INK, "bold"),

        # Lewy słupek (10 Ω + 15 Ω)
        f'<rect class="q-fill" x="418" y="{bar_y_top}" width="46" height="{split_y - bar_y_top:.1f}" fill="{QW}" stroke="none"/>',
        f'<rect class="q-ghost" x="418" y="{bar_y_top}" width="46" height="{split_y - bar_y_top:.1f}" fill="none" stroke="{QO}" stroke-width="1.3"/>',
        f'<rect class="q-fill" x="418" y="{split_y:.1f}" width="46" height="{bar_y_bot - split_y:.1f}" fill="{QF}" stroke="none"/>',
        f'<rect class="q-drg-hatch" x="418" y="{split_y:.1f}" width="46" height="{bar_y_bot - split_y:.1f}" fill="none" stroke="none"/>',
        f'<rect class="q-ghost" x="418" y="{split_y:.1f}" width="46" height="{bar_y_bot - split_y:.1f}" fill="none" stroke="{QB}" stroke-width="1.3"/>',
        txt(441, (bar_y_top + split_y) / 2 + 4, "10 Ω", "middle", 9.8, QO, "bold", "q-accent-text"),
        txt(441, (split_y + bar_y_bot) / 2 + 4, "15 Ω", "middle", 9.8, QB, "bold", "q-construct-text"),
        txt(441, bar_y_bot + 16, "M", "middle", 11.2, INK, "bold"),

        # Prawy słupek (14 Ω + 21 Ω)
        f'<rect class="q-fill" x="506" y="{bar_y_top}" width="46" height="{split_y - bar_y_top:.1f}" fill="{QW}" stroke="none"/>',
        f'<rect class="q-ghost" x="506" y="{bar_y_top}" width="46" height="{split_y - bar_y_top:.1f}" fill="none" stroke="{QO}" stroke-width="1.3"/>',
        f'<rect class="q-fill" x="506" y="{split_y:.1f}" width="46" height="{bar_y_bot - split_y:.1f}" fill="{QF}" stroke="none"/>',
        f'<rect class="q-drg-hatch" x="506" y="{split_y:.1f}" width="46" height="{bar_y_bot - split_y:.1f}" fill="none" stroke="none"/>',
        f'<rect class="q-ghost" x="506" y="{split_y:.1f}" width="46" height="{bar_y_bot - split_y:.1f}" fill="none" stroke="{QB}" stroke-width="1.3"/>',
        txt(529, (bar_y_top + split_y) / 2 + 4, "14 Ω", "middle", 9.8, QO, "bold", "q-accent-text"),
        txt(529, (split_y + bar_y_bot) / 2 + 4, "21 Ω", "middle", 9.8, QB, "bold", "q-construct-text"),
        txt(529, bar_y_bot + 16, "N", "middle", 11.2, INK, "bold"),

        # Linia wyrównania potencjałów
        ln(396, split_y, 566, split_y, INK, 1.2, dash="4 3", cls="q-dash"),
        txt(572, split_y + 3, "V", "start", 9.5, MUTED),

        # Wynik proporcji
        badge(372, 282, 216, 40, "10/15 = 14/21 = 2/3  ⇒  φ_M = φ_N", QF, QB, QB, "q-construct-text", 9.9),
    ]
    return build_svg(p, 610, 346, "Dwa dzielniki napięcia i równowaga mostka oporowego", body)


def source_plot():
    p = "psrc"
    ax = PlotBox(76, 258, 272, 186, (0, 4.7), (0, 11.2))
    grid = []
    for ix in range(5):
        px, _ = ax.p(ix, 0)
        if ix > 0:
            grid.append(ln(px, 258, px, 72, GRID_SOFT, 0.9))
        grid.append(txt(px, 275, fmt(ix), "middle", 10.0, INK))
    for iy in range(0, 11, 2):
        _, py = ax.p(0, iy)
        if iy > 0:
            grid.append(ln(76, py, 348, py, GRID_SOFT, 0.9))
        grid.append(txt(68, py + 3.5, fmt(iy), "end", 10.0, INK))

    p0 = ax.p(0, 10)
    pz = ax.p(4, 0)
    pp = ax.p(0.8, 8)
    pq = ax.p(2.4, 4)
    pc = ax.p(0.8, 4)

    body = [
        panel(10, 10, 376, 306, "(a) Charakterystyka U(I) źródła"),
        panel(400, 10, 200, 306, "(b) Odczyt ℰ, R_w i I_z"),

        # Siatka i osie
        *grid,
        ln(76, 258, 368, 258, INK, 1.5, arrow="end", prefix=p),
        ln(76, 258, 76, 54, INK, 1.5, arrow="end", prefix=p),
        txt(85, 62, "U [V]", "start", 11.0, INK, "bold"),
        txt(368, 292, "I [A]", "end", 11.0, INK, "bold"),

        # Trójkąt nachylenia P–Q
        f'<polygon class="q-fill" points="{pp[0]:.1f},{pp[1]:.1f} {pc[0]:.1f},{pc[1]:.1f} {pq[0]:.1f},{pq[1]:.1f}" fill="{QW}" opacity="0.65" stroke="none"/>',
        f'<polyline class="q-accent q-dash" points="{pp[0]:.1f},{pp[1]:.1f} {pc[0]:.1f},{pc[1]:.1f} {pq[0]:.1f},{pq[1]:.1f}" fill="none" stroke="{QO}" stroke-width="1.5" stroke-dasharray="5 3"/>',
        txt(pc[0] - 4, (pp[1] + pc[1]) / 2 + 4, "ΔU = −4 V", "end", 8.4, QO, "bold", "q-accent-text"),
        txt((pc[0] + pq[0]) / 2, pc[1] + 15, "ΔI = 1,6 A", "middle", 9.6, QO, "bold", "q-accent-text"),

        # Prosta U(I)
        ln(p0[0], p0[1], pz[0], pz[1], QB, 2.7, cls="q-construct"),

        # Przecięcia z osiami
        f'<circle class="q-construct q-star-fill" cx="{p0[0]:.1f}" cy="{p0[1]:.1f}" r="4.0" fill="{PAPER}" stroke="{QB}" stroke-width="1.8"/>',
        txt(p0[0] + 10, p0[1] - 4, "ℰ = 10 V", "start", 10.2, QB, "bold", "q-construct-text"),
        f'<circle class="q-construct q-star-fill" cx="{pz[0]:.1f}" cy="{pz[1]:.1f}" r="4.0" fill="{PAPER}" stroke="{QB}" stroke-width="1.8"/>',
        txt(pz[0] + 7, pz[1] - 10, "I_z = 4 A", "start", 9.8, QB, "bold", "q-construct-text"),

        # Punkty P i Q
        f'<circle class="q-solid" cx="{pp[0]:.1f}" cy="{pp[1]:.1f}" r="4.2" fill="{QO}" stroke="{PAPER}" stroke-width="1.1"/>',
        txt(pp[0] + 8, pp[1] - 6, "P (0,8; 8)", "start", 10.2, QO, "bold", "q-accent-text"),
        f'<circle class="q-solid" cx="{pq[0]:.1f}" cy="{pq[1]:.1f}" r="4.2" fill="{QO}" stroke="{PAPER}" stroke-width="1.1"/>',
        txt(pq[0] + 8, pq[1] - 6, "Q (2,4; 4)", "start", 10.2, QO, "bold", "q-accent-text"),

        # --- Panel (b): podsumowanie ---
        f'<rect class="q-fill" x="414" y="50" width="172" height="36" rx="4" fill="{QF}" stroke="{CARD_BORDER}" stroke-width="1"/>',
        txt(500, 72, "U = ℰ − I·R_w", "middle", 11.8, QB, "bold", "q-construct-text"),

        txt(416, 112, "Nachylenie (z P i Q):", "start", 9.8, MUTED, "bold"),
        txt(416, 130, "a = ΔU / ΔI = −4 V / 1,6 A", "start", 9.8, INK),
        txt(416, 146, "a = −2,5 Ω", "start", 10.2, INK, "bold"),
        badge(414, 156, 172, 28, "R_w = −a = 2,5 Ω", QW, QO, QO, "q-accent-text", 10.4),

        txt(416, 206, "Przecięcie z osią U (I = 0):", "start", 9.8, MUTED, "bold"),
        badge(414, 216, 172, 28, "ℰ = 10 V", QF, QB, QB, "q-construct-text", 10.4),

        txt(416, 266, "Prąd zwarcia (U = 0):", "start", 9.8, MUTED, "bold"),
        badge(414, 276, 172, 28, "I_z = ℰ / R_w = 4 A", QF, INK, INK, "", 10.2),
    ]
    return build_svg(p, 610, 326, "Wykres napięcia zaciskowego U(I) źródła z oporem wewnętrznym", body)


def instruments():
    p = "pmier"
    body = [
        panel(10, 10, 366, 306, "(a) Układ do badania źródła"),
        panel(390, 10, 210, 306, "(b) Rola przyrządów"),

        # --- Panel (a): trzy poziome gałęzie ---
        # Szyny pionowe: lewa x = 58 (−), prawa x = 328 (+)
        ln(58, 78, 58, 250, INK, 1.6),
        ln(328, 78, 328, 250, INK, 1.6),

        # Górna gałąź: woltomierz V równolegle na zaciskach źródła
        ln(58, 78, 176, 78, QB, 1.7, cls="q-construct"),
        ln(210, 78, 328, 78, QB, 1.7, cls="q-construct"),
        meter(193, 78, "V", QB, QF, "q-construct", r=17),
        txt(193, 53, "woltomierz V (równolegle)", "middle", 9.8, QB, "bold", "q-construct-text"),

        # Środkowa gałąź: regulowany opornik R + amperomierz A szeregowo
        ln(58, 162, 104, 162, INK, 1.6),
        ln(158, 162, 241, 162, INK, 1.6),
        ln(275, 162, 328, 162, INK, 1.6),
        # Regulowany opornik R (etykieta nad lewą stroną, z daleka od strzałki regulacji)
        resistor_h(131, 162, 54, 18, "R", INK, PAPER, -22),
        ln(114, 182, 148, 144, QO, 1.5, cls="q-accent", arrow="end", prefix=p),
        txt(131, 198, "opornik regulowany", "middle", 9.2, MUTED),
        # Amperomierz A
        meter(258, 162, "A", QO, QW, "q-accent", r=17),
        txt(258, 198, "szeregowo", "middle", 9.4, QO, "bold", "q-accent-text"),
        # Strzałka kierunku prądu I (wypływa z + po prawej, płynie w lewo górą odbiornika)
        ln(316, 146, 286, 146, QO, 1.6, cls="q-accent", arrow="end", prefix=p),
        txt(301, 138, "I", "middle", 10.6, QO, "bold", "q-accent-text", italic=True),

        # Dolna gałąź: źródło rzeczywiste w przerywanej ramce (SEM + R_w)
        ln(58, 250, 142, 250, INK, 1.6),
        ln(158, 250, 200, 250, INK, 1.6),
        ln(246, 250, 328, 250, INK, 1.6),
        f'<rect class="q-ghost" x="114" y="220" width="158" height="62" rx="4" fill="none" stroke="{INK}" stroke-width="1.2" stroke-dasharray="5 3"/>',
        # Ogniwo: krótka gruba (−) po lewej, długa cienka (+) po prawej
        ln(142, 240, 142, 260, INK, 3.0),
        ln(158, 232, 158, 268, INK, 1.8),
        txt(134, 236, "−", "end", 12, INK, "bold"),
        txt(166, 236, "+", "start", 12, QO, "bold", "q-accent-text"),
        txt(150, 276, "ℰ", "middle", 10.6, INK, "bold"),
        # Opór wewnętrzny R_w
        resistor_h(223, 250, 46, 16, "R_w", INK, PAPER, 21),
        txt(193, 213, "źródło rzeczywiste (ℰ, R_w)", "middle", 9.3, MUTED),

        # Zaciski źródła i węzły
        terminal(58, 250, 3.6), terminal(328, 250, 3.6),
        node(58, 162), node(328, 162),
        txt(44, 254, "−", "end", 12, INK, "bold"),
        txt(342, 254, "+", "start", 12, QO, "bold", "q-accent-text"),

        # --- Panel (b): role przyrządów ---
        f'<rect class="q-fill" x="404" y="50" width="182" height="90" rx="4" fill="{QF}" stroke="none"/>',
        f'<rect class="q-ghost" x="404" y="50" width="182" height="90" rx="4" fill="none" stroke="{QB}" stroke-width="1.1"/>',
        meter(430, 79, "V", QB, PAPER, "q-construct", r=14),
        txt(454, 75, "Woltomierz", "start", 10.8, QB, "bold", "q-construct-text"),
        txt(454, 91, "równolegle", "start", 9.4, MUTED, "bold"),
        txt(416, 114, "Mierzy napięcie zaciskowe U.", "start", 9.1, INK),
        txt(416, 129, "Ideał: R_V → ∞ (prąd I_V → 0).", "start", 8.8, MUTED),

        f'<rect class="q-fill" x="404" y="154" width="182" height="90" rx="4" fill="{QW}" stroke="none"/>',
        f'<rect class="q-ghost" x="404" y="154" width="182" height="90" rx="4" fill="none" stroke="{QO}" stroke-width="1.1"/>',
        meter(430, 183, "A", QO, PAPER, "q-accent", r=14),
        txt(454, 179, "Amperomierz", "start", 10.8, QO, "bold", "q-accent-text"),
        txt(454, 195, "szeregowo", "start", 9.4, MUTED, "bold"),
        txt(416, 218, "Mierzy natężenie prądu I.", "start", 9.1, INK),
        txt(416, 233, "Ideał: R_A → 0 (U_A → 0).", "start", 8.8, MUTED),

        badge(404, 260, 182, 42, "U = ℰ − I·R_w  (idealny A)", QF, INK, INK, "", 9.6),
    ]
    return build_svg(p, 610, 326, "Układ pomiarowy do badania źródła z amperomierzem i woltomierzem", body)


def diode():
    p = "pdio"
    body = [
        panel(10, 10, 286, 286, "(a) Kierunek przewodzenia", "q-construct-text", QB),
        panel(314, 10, 286, 286, "(b) Kierunek zaporowy", "q-accent-text", QO),

        # --- Panel (a): przewodzenie ---
        txt(153, 62, "φ_anody > φ_katody", "middle", 10.6, QB, "bold", "q-construct-text"),
        # strzałka umownego zwrotu prądu I
        ln(98, 96, 208, 96, QB, 2.2, cls="q-construct", arrow="end", prefix=p),
        txt(153, 86, "I > 0  (umowny zwrot)", "middle", 10.0, QB, "bold", "q-construct-text"),
        # przewody + symbol diody
        ln(56, 146, 134, 146, INK, 1.8),
        ln(170, 146, 250, 146, INK, 1.8),
        diode_symbol(152, 146, 18, QB, QF, "q-construct"),
        # zaciski i bieguny
        terminal(56, 146, 4.0), terminal(250, 146, 4.0),
        txt(56, 126, "+", "middle", 20, QO, "bold", "q-accent-text"),
        txt(250, 126, "−", "middle", 20, QB, "bold", "q-construct-text"),
        txt(56, 178, "anoda", "middle", 10.4, INK, "bold"),
        txt(250, 178, "katoda", "middle", 10.4, INK, "bold"),
        txt(170, 198, "kreska = katoda", "middle", 9.3, MUTED),
        badge(24, 232, 258, 46, "Dioda idealna: zwarcie (U_D = 0)", QF, QB, QB, "q-construct-text", 10.2),

        # --- Panel (b): zaporowy ---
        txt(457, 62, "φ_katody > φ_anody", "middle", 10.6, QO, "bold", "q-accent-text"),
        # symbol braku prądu (krzyżyk na przerwanej strzałce)
        ln(402, 96, 512, 96, QO, 1.6, dash="4 3", cls="q-accent q-dash"),
        ln(450, 88, 464, 104, QO, 2.3, cls="q-accent"),
        ln(464, 88, 450, 104, QO, 2.3, cls="q-accent"),
        txt(457, 81, "I = 0  (brak przepływu)", "middle", 10.0, QO, "bold", "q-accent-text"),
        # przewody + symbol diody
        ln(360, 146, 438, 146, INK, 1.8),
        ln(474, 146, 554, 146, INK, 1.8),
        diode_symbol(456, 146, 18, QO, QW, "q-accent"),
        # zaciski i bieguny
        terminal(360, 146, 4.0), terminal(554, 146, 4.0),
        txt(360, 126, "−", "middle", 20, QB, "bold", "q-construct-text"),
        txt(554, 126, "+", "middle", 20, QO, "bold", "q-accent-text"),
        txt(360, 178, "anoda", "middle", 10.4, INK, "bold"),
        txt(554, 178, "katoda", "middle", 10.4, INK, "bold"),
        txt(474, 198, "kreska = katoda", "middle", 9.3, MUTED),
        badge(328, 232, 258, 46, "Dioda idealna: przerwa w obwodzie", QW, QO, QO, "q-accent-text", 10.2),
    ]
    return build_svg(p, 610, 306, "Polaryzacja diody w kierunku przewodzenia i w kierunku zaporowym", body)


def rectification():
    p = "ppro"
    ax_in = PlotBox(68, 186, 480, 96, (0, 21), (-6.8, 6.8))
    ax_out = PlotBox(68, 396, 480, 90, (0, 21), (-0.4, 7.2))

    # Wspólne pionowe linie czasu 5, 10, 15, 20 ms
    time_guides = []
    for t in (5, 10, 15, 20):
        tx, _ = ax_in.p(t, 0)
        time_guides.append(ln(tx, 76, tx, 400, "#DCD5C8", 1.0, dash="3 3"))

    # Krzywe
    in_pts = [ax_in.p(i * 0.25, 6 * math.sin(i * math.tau / 80)) for i in range(81)]
    out_pts = [ax_out.p(i * 0.25, abs(6 * math.sin(i * math.tau / 80))) for i in range(81)]
    out_fill_pts = [ax_out.p(0, 0)] + out_pts + [ax_out.p(20, 0)]

    in_d = " ".join(f"{x:.1f},{y:.1f}" for x, y in in_pts)
    out_d = " ".join(f"{x:.1f},{y:.1f}" for x, y in out_pts)
    fill_d = " ".join(f"{x:.1f},{y:.1f}" for x, y in out_fill_pts)

    # Ticks wejścia
    in_ticks = []
    for v in (-6, 0, 6):
        _, py = ax_in.p(0, v)
        in_ticks.append(ln(68, py, ax_in.p(20, v)[0], py, GRID_SOFT, 0.9))
        in_ticks.append(txt(59, py + 3.5, fmt(v), "end", 10.0, INK))
    for t in (5, 10, 15, 20):
        px, py0 = ax_in.p(t, 0)
        in_ticks.append(ln(px, py0 - 3, px, py0 + 3, INK, 1.0))
        in_ticks.append(txt(px, py0 + 15 if t in (5, 10, 20) else py0 - 7, fmt(t), "middle", 9.6, MUTED))

    # Ticks wyjścia
    out_ticks = []
    for v in (0, 6):
        _, py = ax_out.p(0, v)
        out_ticks.append(ln(68, py, ax_out.p(20, v)[0], py, GRID_SOFT, 0.9))
        out_ticks.append(txt(59, py + 3.5, fmt(v), "end", 10.0, INK))
    for t in (0, 5, 10, 15, 20):
        px, py0 = ax_out.p(t, 0)
        out_ticks.append(ln(px, py0 - 3, px, py0 + 3, INK, 1.1))
        out_ticks.append(txt(px, py0 + 16, fmt(t), "middle", 10.0, INK))

    # Położenia maksimów
    p5_in = ax_in.p(5, 6)
    p15_in = ax_in.p(15, -6)
    p5_out = ax_out.p(5, 6)
    p15_out = ax_out.p(15, 6)
    x0_t, y0_in = ax_in.p(0, 0)
    x20_t, _ = ax_in.p(20, 0)
    x10_t, y0_out = ax_out.p(10, 0)

    body = [
        panel(10, 10, 590, 196, "(a) Napięcie wejściowe U_ab(t) — sinusoida przemienna"),
        panel(10, 220, 590, 206, "(b) Napięcie wyjściowe U_pn(t) = |U_ab(t)| — idealny mostek", "q-accent-text", QG),

        # Wspólne linie czasu
        *time_guides,

        # --- Górny panel ---
        *in_ticks,
        ln(68, y0_in, 566, y0_in, INK, 1.4, arrow="end", prefix=p),
        ln(68, 190, 68, 68, INK, 1.4, arrow="end", prefix=p),
        txt(76, 75, "U_ab [V]", "start", 10.2, INK, "bold"),
        txt(572, y0_in + 4, "t [ms]", "start", 10.0, INK, "bold"),
        f'<polyline class="q-construct" points="{in_d}" fill="none" stroke="{QB}" stroke-width="2.6"/>',
        f'<circle class="q-solid" cx="{p5_in[0]:.1f}" cy="{p5_in[1]:.1f}" r="3.4" fill="{QB}"/>',
        f'<circle class="q-solid" cx="{p15_in[0]:.1f}" cy="{p15_in[1]:.1f}" r="3.4" fill="{QB}"/>',
        txt(p5_in[0], p5_in[1] - 9, "+6 V", "middle", 9.6, QB, "bold", "q-construct-text"),
        txt(p15_in[0], p15_in[1] + 15, "−6 V", "middle", 9.6, QB, "bold", "q-construct-text"),
        txt(ax_in.p(5, 2.3)[0], ax_in.p(5, 2.3)[1], "para diod I", "middle", 9.2, QB, "bold", "q-construct-text"),
        txt(ax_in.p(15, -2.5)[0], ax_in.p(15, -2.5)[1], "para diod II", "middle", 9.2, QB, "bold", "q-construct-text"),
        ln(x0_t, 61, x20_t, 61, QB, 1.1, dash="3 2", cls="q-construct", arrow="both", prefix=p),
        txt((x0_t + x20_t) / 2, 55, "T = 20 ms  (f = 50 Hz)", "middle", 9.4, QB, "bold", "q-construct-text"),

        # --- Dolny panel ---
        *out_ticks,
        ln(68, y0_out, 566, y0_out, INK, 1.4, arrow="end", prefix=p),
        ln(68, 400, 68, 286, INK, 1.4, arrow="end", prefix=p),
        txt(76, 293, "U_pn [V]", "start", 10.2, INK, "bold"),
        txt(572, y0_out + 4, "t [ms]", "start", 10.0, INK, "bold"),
        f'<polygon class="q-fill" points="{fill_d}" fill="{QGF}" stroke="none"/>',
        f'<polygon class="q-drg-hatch" points="{fill_d}" fill="none" stroke="none"/>',
        f'<polyline class="q-accent" points="{out_d}" fill="none" stroke="{QG}" stroke-width="2.7"/>',
        f'<circle class="q-solid" cx="{p5_out[0]:.1f}" cy="{p5_out[1]:.1f}" r="3.4" fill="{QG}"/>',
        f'<circle class="q-solid" cx="{p15_out[0]:.1f}" cy="{p15_out[1]:.1f}" r="3.4" fill="{QG}"/>',
        txt(p5_out[0], p5_out[1] - 9, "+6 V", "middle", 9.6, QG, "bold", "q-accent-text"),
        txt(p15_out[0], p15_out[1] - 9, "+6 V", "middle", 9.6, QG, "bold", "q-accent-text"),
        # Wskaźnik okresu pulsującego T_wyj = 10 ms — duży odstęp od nagłówka (y=243 vs y=274)!
        ln(x0_t, 276, x10_t, 276, QG, 1.1, dash="3 2", cls="q-accent", arrow="both", prefix=p),
        txt((x0_t + x10_t) / 2, 269, "T_wyj = 10 ms  (f_wyj = 100 Hz)", "middle", 9.2, QG, "bold", "q-accent-text"),
        txt(ax_out.p(15, 2.3)[0], ax_out.p(15, 2.3)[1], "obie połówki", "middle", 9.3, QG, "bold", "q-accent-text"),
        txt(ax_out.p(15, 1.0)[0], ax_out.p(15, 1.0)[1], "dodatnie (stały znak)", "middle", 8.6, MUTED),
    ]
    return build_svg(p, 610, 436, "Prostowanie dwupołówkowe w idealnym mostku Graetza", body)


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
    print("Wygenerowano 6 plansz prądu elektrycznego")
