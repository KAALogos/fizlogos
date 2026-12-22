"""Rysuje schematy SVG działu Bryła sztywna: wstępy (src/figures/b-*.svg) i wiązki fizLOGOS (src/assets/b0N.svg)."""
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from intro_figures import ACC, FILL, GREEN, GRID, INK, Axes, line, rect, svg, text  # noqa: E402
from mech_figures import (  # noqa: E402
    RED, _QB, _QF, _QG, _QGF, _QO, _QSTONE, _QW,
    _Q_CARD_BORDER, _Q_FRAME, _Q_GRID, _Q_INK, _Q_MUTED, _Q_PAPER,
    _QPlotBox, _qarc, _qbadge, _qcard, _qdim_h, _qdim_v, _qln, _qpanel,
    _qright_angle, _qsvg, _qtxt,
    arc, arrow, bar, dot, panel_title, poly, polygon,
)

ROOT = Path(__file__).resolve().parents[1]


def circle(cx, cy, r, fill="none", c=INK, w=1.8, dash=""):
    return (f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="{fill}" stroke="{c}" stroke-width="{w}"'
            + (f' stroke-dasharray="{dash}"' if dash else "") + "/>")


def ground(x0, x1, y, hatch=True):
    out = [line(x0, y, x1, y, INK, 2.2)]
    if hatch:
        out += [line(x, y, x - 10, y + 10, INK, 1) for x in range(int(x0) + 10, int(x1), 14)]
    return "".join(out)


def hdim(x0, x1, y, label, c=INK, size=13):
    """Wymiar poziomy z podpisem nad linią."""
    return line(x0, y, x1, y, c, 1.3, arrow=True) + line(x1, y, x0, y, c, 1.3, arrow=True) + text((x0 + x1) / 2, y - 7, label, size=size, c=c)


def dual(s):
    return s.replace("<svg ", '<svg data-dual-style="quanta" ', 1)


def qcircle(cx, cy, r, fill="none", c=INK, w=1.8, dash="", cls="q-fill"):
    return circle(cx, cy, r, fill, c, w, dash).replace("<circle ", f'<circle class="{cls}" ', 1)


def qarrow(x0, y0, x1, y1, c=ACC, w=2.4, dash="", cls="q-construct"):
    return arrow(x0, y0, x1, y1, c, w, dash).replace("<line ", f'<line class="{cls}" ', 1)


def qline(x1, y1, x2, y2, c=INK, w=1.6, arrow_end=False, dash="", cls="q-construct"):
    return line(x1, y1, x2, y2, c, w, arrow_end, dash).replace("<line ", f'<line class="{cls}" ', 1)


def qarc(cx, cy, r, a0, a1, c=INK, w=1.4, arrow_end=False, cls="q-construct"):
    return arc(cx, cy, r, a0, a1, c, w, arrow_end).replace("<path ", f'<path class="{cls}" ', 1)


def qpoly(pts, c=INK, w=2.4, fill="none", dash="", cls="q-accent"):
    return poly(pts, c, w, fill, dash).replace("<polyline ", f'<polyline class="{cls}" ', 1)


def qtext(x, y, s, anchor="middle", size=15, c=INK, italic=False, weight="", cls="q-construct-text"):
    return text(x, y, s, anchor, size, c, italic, weight).replace("<text ", f'<text class="{cls}" ', 1)


def qdot(x, y, r=4.5, c=ACC, cls="q-solid"):
    return f'<circle class="{cls}" cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{c}"/>'


# ---------- Temat 1: moment siły i równowaga ----------

def f_srodek_masy():
    p = "bsm"
    # Siatka: x in [0, 3.4], y in [0, 3.4], jedna skala w obu osiach (52 px/m)
    ax = _QPlotBox(68, 224, 182, 182, (0, 3.5), (0, 3.5))
    scale = 52.0  # px / m (182 / 3.5 = 52)
    A, B, C = ax.p(0, 0), ax.p(3, 0), ax.p(0, 3)
    S = ax.p(0.5, 1.5)
    # Skala wektorów ciężaru: 1 kg = 14 px -> B: 14, A: 28, C: 42, wypadkowy S: 84
    wunit = 14.0

    grid = []
    for i in range(0, 4):
        gx, _ = ax.p(i, 0)
        if i > 0:
            grid.append(_qln(gx, 224, gx, 42, _Q_GRID, 0.9))
            grid.append(_qtxt(gx, 240, str(i), "middle", 9.6, _Q_MUTED))
    for j in range(1, 4):
        _, gy = ax.p(0, j)
        grid.append(_qln(68, gy, 250, gy, _Q_GRID, 0.9))
        grid.append(_qtxt(51 if j == 3 else 58, gy + 3.5, str(j), "end", 9.6, _Q_MUTED))

    def mass_ball(pt, r):
        return (
            f'<circle class="q-star-fill" cx="{pt[0]:.1f}" cy="{pt[1]:.1f}" r="{r:.1f}" '
            f'fill="url(#{p}-sphere)" stroke="{_Q_INK}" stroke-width="1.5"/>'
        )

    b = [
        _qpanel(10, 10, 362, 344, "(a) Układ mas i środek masy S"),
        _qpanel(386, 10, 234, 344, "(b) Obliczenie współrzędnych S"),

        # Siatka
        *grid,
        # Osie współrzędnych (x do 3,65 m, y do 3,65 m)
        _qln(68, 224, 286, 224, _Q_INK, 1.45, arrow="end", prefix=p),
        _qln(68, 224, 68, 38, _Q_INK, 1.45, arrow="end", prefix=p),
        _qtxt(292, 228, "x [m]", "start", 10.2, _Q_INK, "bold"),
        _qtxt(77, 46, "y [m]", "start", 10.2, _Q_INK, "bold"),
        _qtxt(57, 236, "0", "end", 9.4, _Q_MUTED),

        # Nieważki sztywny szkielet (ramka kątowa A-B i A-C + pręt pomocniczy B-C)
        _qln(A[0], A[1], B[0], B[1], _Q_MUTED, 5.2),
        _qln(A[0], A[1], C[0], C[1], _Q_MUTED, 5.2),
        _qln(B[0], B[1], C[0], C[1], _Q_MUTED, 1.2, dash="5 4", cls="q-dash"),

        # Rzuty środka masy S na obie osie
        _qln(S[0], S[1], S[0], A[1], _QB, 1.35, dash="5 3", cls="q-construct q-dash"),
        _qln(S[0], S[1], A[0], S[1], _QB, 1.35, dash="5 3", cls="q-construct q-dash"),
        _qtxt(S[0] - 4, A[1] + 15, "0,5", "end", 8.8, _QB, "bold", "q-construct-text"),
        _qtxt(A[0] - 8, S[1] + 3.5, "1,5", "end", 9.2, _QB, "bold", "q-construct-text"),

        # Wektory ciężaru poszczególnych mas w proporcji 2 : 1 : 3 (od środków z lekkim przesunięciem przy C)
        _qln(A[0], A[1] + 8, A[0], A[1] + 2 * wunit + 8, _QG, 2.5, cls="q-construct", arrow="end", prefix=p),
        _qtxt(A[0] + 9, A[1] + 2 * wunit + 6, "2m_0g", "start", 8.8, _QG, "bold", "q-construct-text"),

        _qln(B[0], B[1] + 7, B[0], B[1] + 1 * wunit + 7, _QG, 2.5, cls="q-construct", arrow="end", prefix=p),
        _qtxt(B[0] + 9, B[1] + 1 * wunit + 6, "1m_0g", "start", 8.8, _QG, "bold", "q-construct-text"),

        _qln(C[0] + 18, C[1], C[0] + 18, C[1] + 3 * wunit, _QG, 2.5, cls="q-construct", arrow="end", prefix=p),
        _qln(C[0] + 10, C[1], C[0] + 18, C[1], _Q_MUTED, 0.9, dash="2 2"),
        _qtxt(C[0] + 25, C[1] + 1.5 * wunit - 3, "3m_0g", "start", 8.8, _QG, "bold", "q-construct-text"),

        # Wypadkowy ciężar w S (w tej samej skali: 6 * 14 = 84 px; przerywany — równoważnik!)
        _qln(S[0], S[1] + 7, S[0], S[1] + 6 * wunit + 7, _QO, 2.7, dash="6 3", cls="q-accent q-dash", arrow="end", prefix=p),
        _qtxt(S[0] + 10, S[1] + 3.0 * wunit + 2, "wypadkowy", "start", 9.0, _QO, "bold", "q-accent-text"),
        _qtxt(S[0] + 10, S[1] + 3.0 * wunit + 15, "ciężar (6m_0g)", "start", 8.8, _QO, "bold", "q-accent-text"),

        # Kule mas A, B, C
        mass_ball(A, 9.5),
        mass_ball(B, 7.2),
        mass_ball(C, 11.8),
        _qtxt(A[0] - 12, A[1] - 10, "A (2 kg)", "end", 9.8, _Q_INK, "bold"),
        _qtxt(B[0] + 4, B[1] - 14, "B (1 kg)", "start", 9.8, _Q_INK, "bold"),
        _qtxt(C[0] + 18, C[1] - 9, "C (3 kg)", "start", 9.8, _Q_INK, "bold"),

        # Punkt S (środek masy) — dyskretne tło pod podpisem, aby nie kolidował z linią pomocniczą B-C
        f'<circle class="q-solid" cx="{S[0]:.1f}" cy="{S[1]:.1f}" r="5.4" fill="{_QO}" stroke="{_Q_PAPER}" stroke-width="1.3"/>',
        f'<rect x="{S[0] + 8:.1f}" y="{S[1] - 20:.1f}" width="60" height="16" rx="2" fill="{_Q_PAPER}"/>',
        _qtxt(S[0] + 10, S[1] - 8, "S (0,5; 1,5)", "start", 9.8, _QO, "bold", "q-accent-text"),

        # Notatka o skali wektorów na dole panelu (a)
        _qcard(24, 294, 334, 46, _QGF, _QG, 0.9),
        _qtxt(36, 313, "Wektory ciężaru (m_0 = 1 kg):  A : B : C = 2 : 1 : 3", "start", 9.2, _QG, "bold", "q-construct-text"),
        _qtxt(36, 329, "Przerywana strzałka w S to wypadkowa — nie dodatkowa siła.", "start", 8.8, _Q_MUTED),

        # --- Panel (b): obliczenia ---
        _qtxt(402, 58, "Masa całkowita układu:", "start", 9.2, _Q_MUTED, "bold"),
        _qtxt(402, 78, "M = 2 + 1 + 3 = 6 kg", "start", 10.6, _Q_INK, "bold"),

        _qln(402, 94, 604, 94, _Q_FRAME, 1.0),
        _qtxt(402, 116, "Współrzędna x_S:", "start", 9.2, _Q_MUTED, "bold"),
        _qtxt(402, 136, "x_S = (2·0 + 1·3 + 3·0) / 6", "start", 10.0, _Q_INK),
        _qtxt(402, 156, "x_S = 3 / 6 m = 0,5 m", "start", 10.2, _QB, "bold", "q-construct-text"),

        _qtxt(402, 186, "Współrzędna y_S:", "start", 9.2, _Q_MUTED, "bold"),
        _qtxt(402, 206, "y_S = (2·0 + 1·0 + 3·3) / 6", "start", 10.0, _Q_INK),
        _qtxt(402, 226, "y_S = 9 / 6 m = 1,5 m", "start", 10.2, _QB, "bold", "q-construct-text"),

        _qln(402, 244, 604, 244, _Q_FRAME, 1.0),
        _qtxt(402, 266, "Środek masy układu:", "start", 9.2, _Q_MUTED, "bold"),
        _qbadge(402, 276, 202, 34, "S = (0,5; 1,5) m", _QW, _QO, _QO, "q-accent-text", 11.4),
        _qtxt(503, 330, "S leży najbliżej największej masy C.", "middle", 8.8, _Q_MUTED),
    ]
    return _qsvg(p, 630, 364, "Układ trzech mas A, B, C na lekkim szkielecie i ich środek masy S = (0,5; 1,5) m", b)


def f_klucz():
    p = "bkl"
    # Układ współrzędnych (skala: 1 m = 420 px -> 0,4 m = 168 px; wektor F = 25 N -> 105 px ~ 2,5 cm przy 1 cm = 10 N)
    s = 420.0
    ox, oy = 108.0, 184.0
    P = lambda x, y: (ox + x * s, oy - y * s)  # noqa: E731
    O = P(0, 0)
    A = P(0.4, 0)
    H = P(0.1, -0.1732)  # dokładny spodek prostopadłej z O do prostej działania F

    ang = math.radians(30)
    ca, sa = math.cos(ang), math.sin(ang)
    F_len = 100.0  # 25 N -> 100 px (czytelna skala: 40 px = 10 N)
    F_end = (A[0] + F_len * ca, A[1] - F_len * sa)

    # Przedłużenie prostej działania F w obie strony (przez H aż poza A)
    line_a = (A[0] - 0.39 * s * ca, A[1] + 0.39 * s * sa)
    line_b = (A[0] + 0.25 * s * ca, A[1] - 0.25 * s * sa)

    # Kontur sześciokątnej śruby w O
    bolt_r = 12.0
    bolt_pts = " ".join(
        f"{O[0] + bolt_r * math.cos(math.pi / 6 + k * math.pi / 3):.1f},{O[1] + bolt_r * math.sin(math.pi / 6 + k * math.pi / 3):.1f}"
        for k in range(6)
    )
    # Sylwetka klucza płaskiego: głowica w O + rękojeść + zaokrąglony koniec w A
    wrench_head = f'<circle class="q-fill" cx="{O[0]:.1f}" cy="{O[1]:.1f}" r="22" fill="{_QSTONE}" stroke="none"/>'
    wrench_head_o = f'<circle class="q-ghost" cx="{O[0]:.1f}" cy="{O[1]:.1f}" r="22" fill="none" stroke="{_Q_INK}" stroke-width="1.6"/>'
    wrench_end = f'<circle class="q-fill" cx="{A[0]:.1f}" cy="{A[1]:.1f}" r="13" fill="{_QSTONE}" stroke="none"/>'
    wrench_end_o = f'<circle class="q-ghost" cx="{A[0]:.1f}" cy="{A[1]:.1f}" r="13" fill="none" stroke="{_Q_INK}" stroke-width="1.5"/>'

    # Wektory jednostkowe w H do symbolu kąta prostego (ekranowo)
    # kierunek H -> O: (-0,5; -0,866); kierunek prostej -> A: (0,866; -0,5)
    u_ho = (-0.5, -0.866)
    u_line = (ca, -sa)

    b = [
        _qpanel(10, 10, 412, 316, "(a) Klucz, prosta działania siły F i ramię d"),
        _qpanel(436, 10, 194, 316, "(b) Moment siły względem O"),

        # Osie pomocnicze x, y
        _qln(O[0] - 58, oy, A[0] + 108, oy, _Q_GRID, 1.1, arrow="end", prefix=p),
        _qln(ox, 296, ox, 66, _Q_GRID, 1.1, arrow="end", prefix=p),
        _qtxt(A[0] + 110, oy + 14, "x [m]", "end", 9.6, _Q_MUTED, "bold"),
        _qtxt(ox + 8, 72, "y [m]", "start", 9.6, _Q_MUTED, "bold"),

        # Przedłużenie prostej działania siły F
        _qln(line_a[0], line_a[1], line_b[0], line_b[1], _Q_MUTED, 1.35, dash="6 4", cls="q-dash"),
        _qtxt(line_a[0] + 4, line_a[1] + 14, "prosta działania F", "start", 8.6, _Q_MUTED),

        # Klucz płaski (głowica, rękojeść, końcówka) + śruba sześciokątna w O
        wrench_head,
        wrench_end,
        f'<rect class="q-fill" x="{O[0] + 10:.1f}" y="{O[1] - 9.5:.1f}" width="{A[0] - O[0] - 10:.1f}" height="19" fill="{_QSTONE}" stroke="none"/>',
        wrench_head_o,
        wrench_end_o,
        f'<rect class="q-fill" x="{O[0] + 10:.1f}" y="{O[1] - 8.5:.1f}" width="{A[0] - O[0] - 10:.1f}" height="17" fill="{_QSTONE}" stroke="none"/>',
        _qln(O[0] + 19, O[1] - 9.5, A[0] - 8, A[1] - 9.5, _Q_INK, 1.6),
        _qln(O[0] + 19, O[1] + 9.5, A[0] - 8, A[1] + 9.5, _Q_INK, 1.6),
        # Śruba w O
        f'<polygon class="q-star-fill" points="{bolt_pts}" fill="{_Q_PAPER}" stroke="{_Q_INK}" stroke-width="1.5" stroke-linejoin="round"/>',
        f'<circle class="q-solid" cx="{O[0]:.1f}" cy="{O[1]:.1f}" r="3.4" fill="{_Q_INK}"/>',

        # Łuk dodatniego obrotu wokół O (przeciwnie do wskazówek zegara)
        _qarc(O[0], O[1], 36, 128, 226, _QB, 2.0, cls="q-construct", arrow_end=True, prefix=p),
        _qtxt(O[0] - 43, O[1] + 6, "+", "end", 15.0, _QB, "bold", "q-construct-text"),
        _qtxt(O[0] - 20, O[1] - 27, "O", "end", 11.4, _Q_INK, "bold"),

        # Ramię siły d = OH (prostopadłe do prostej działania F)
        _qln(O[0], O[1], H[0], H[1], _QG, 2.5, cls="q-construct"),
        _qright_angle(H[0], H[1], u_ho, u_line, 9, _QG, 1.3),
        f'<circle class="q-solid" cx="{H[0]:.1f}" cy="{H[1]:.1f}" r="3.8" fill="{_QG}"/>',
        _qtxt(H[0] + 8, H[1] + 14, "H (0,1; −0,173)", "start", 8.8, _QG, "bold", "q-construct-text"),
        _qtxt((O[0] + H[0]) / 2 + 8, (O[1] + H[1]) / 2 - 4, "d = 0,2 m", "start", 10.0, _QG, "bold", "q-construct-text"),

        # Punkt A i wektor siły F = 25 N pod kątem 30°
        f'<circle class="q-solid" cx="{A[0]:.1f}" cy="{A[1]:.1f}" r="4.0" fill="{_Q_INK}"/>',
        _qtxt(A[0] + 2, A[1] + 26, "A (0,4; 0)", "middle", 9.2, _Q_INK, "bold"),
        _qln(A[0], A[1], F_end[0], F_end[1], _QO, 2.9, cls="q-accent", arrow="end", prefix=p),
        _qtxt(F_end[0] - 2, F_end[1] - 10, "F = 25 N", "end", 10.8, _QO, "bold", "q-accent-text"),

        # Kąt 30° między osią +x i wektorem F
        _qarc(A[0], A[1], 44, 0, 30, _Q_INK, 1.4),
        _qtxt(A[0] + 50, A[1] - 7, "30°", "start", 9.8, _Q_INK, "bold"),

        # Wymiar długości klucza r = 0,4 m
        _qdim_h(O[0], A[0], O[1] - 58, "r = 0,4 m", p, _Q_INK, "", "", -8, 10.0),
        _qln(O[0], O[1] - 24, O[0], O[1] - 62, _Q_MUTED, 0.9, dash="3 3"),
        _qln(A[0], A[1] - 16, A[0], A[1] - 62, _Q_MUTED, 0.9, dash="3 3"),

        # --- Panel (b): obliczenia ---
        _qtxt(452, 58, "Dane z rysunku:", "start", 9.2, _Q_MUTED, "bold"),
        _qtxt(452, 78, "r = 0,4 m   ·   α = 30°", "start", 10.0, _Q_INK),
        _qtxt(452, 98, "F = 25 N", "start", 10.2, _QO, "bold", "q-accent-text"),

        _qln(452, 114, 616, 114, _Q_FRAME, 1.0),
        _qtxt(452, 136, "Ramię siły d:", "start", 9.2, _Q_MUTED, "bold"),
        _qtxt(452, 156, "d = r·sin 30° = 0,4·0,5", "start", 9.8, _Q_INK),
        _qbadge(452, 166, 164, 28, "d = |OH| = 0,2 m", _QGF, _QG, _QG, "q-construct-text", 10.2),

        _qtxt(452, 218, "Moment siły względem O:", "start", 9.2, _Q_MUTED, "bold"),
        _qtxt(452, 238, "M = +F·d = +25·0,2", "start", 9.8, _Q_INK),
        _qbadge(452, 248, 164, 32, "M = +5 N·m", _QW, _QO, _QO, "q-accent-text", 11.4),

        _qtxt(534, 299, "zwrot (+) przeciwnie do wskazówek", "middle", 8.4, _Q_MUTED),
        _qtxt(534, 313, "nie 25·0,4 = 10 N·m (to dla α = 90°)", "middle", 8.2, _Q_MUTED),
    ]
    return _qsvg(p, 640, 336, "Klucz o długości 0,4 m, siła 25 N pod kątem 30 stopni i ramię siły d = 0,2 m", b)


def f_para():
    p = "bpa"
    b = [
        _qpanel(10, 10, 304, 276, "(a) Punkt odniesienia O = (0; 0)"),
        _qpanel(326, 10, 304, 276, "(b) Punkt odniesienia O' = (−0,3; 0)"),
    ]
    k = 270.0  # 0,3 m = 81 px, 0,6 m = 162 px
    cy = 148.0

    for i, (cx, ref_x, ref_lbl, arm_mode) in enumerate(((162.0, 0.0, "O", "mid"), (478.0, -0.3, "O'", "left"))):
        xA = cx - 0.3 * k
        xB = cx + 0.3 * k
        rx = cx + ref_x * k

        # Osie lokalne (dyskretne)
        b += [
            _qln(cx - 126, cy, cx + 126, cy, _Q_GRID, 1.0, arrow="end", prefix=p),
            _qln(cx, cy + 74, cx, cy - 78, _Q_GRID, 1.0),
            # Pręt/ramię z uchwytami A i B (widok z góry)
            f'<rect class="q-fill" x="{xA - 10:.1f}" y="{cy - 9:.1f}" width="{xB - xA + 20:.1f}" height="18" rx="9" fill="{_QSTONE}" stroke="none"/>',
            f'<rect class="q-ghost" x="{xA - 10:.1f}" y="{cy - 9:.1f}" width="{xB - xA + 20:.1f}" height="18" rx="9" fill="none" stroke="{_Q_INK}" stroke-width="1.6"/>',
            # Uchwyty końcowe (kółka chwytów A i B)
            f'<circle class="q-star-fill" cx="{xA:.1f}" cy="{cy:.1f}" r="5.5" fill="{_Q_PAPER}" stroke="{_Q_INK}" stroke-width="1.4"/>',
            f'<circle class="q-star-fill" cx="{xB:.1f}" cy="{cy:.1f}" r="5.5" fill="{_Q_PAPER}" stroke="{_Q_INK}" stroke-width="1.4"/>',
            _qtxt(xA - 14, cy + ( -12 if i == 0 else 19), "A", "end", 11.2, _Q_INK, "bold"),
            _qtxt(xB + 14, cy + 19, "B", "start", 11.2, _Q_INK, "bold"),

            # Para sił: równe długości (68 px = 10 N), przeciwne zwroty
            _qln(xA, cy + 6, xA, cy + 74, _QO, 2.8, cls="q-accent", arrow="end", prefix=p),
            _qtxt(xA + 10, cy + 64, "F_A = 10 N", "start", 9.8, _QO, "bold", "q-accent-text"),
            _qln(xB, cy - 6, xB, cy - 74, _QO, 2.8, cls="q-accent", arrow="end", prefix=p),
            _qtxt(xB - 10, cy - 60, "F_B = 10 N", "end", 9.8, _QO, "bold", "q-accent-text"),

            # Punkt odniesienia O / O' i łuki dodatnich momentów (CCW)
            f'<circle class="q-solid" cx="{rx:.1f}" cy="{cy:.1f}" r="4.8" fill="{_QB}" stroke="{_Q_PAPER}" stroke-width="1.2"/>',
            _qtxt(rx + (10 if i == 0 else -12), cy - 16, ref_lbl, "start" if i == 0 else "end", 11.4, _QB, "bold", "q-construct-text"),
        ]

        if arm_mode == "mid":
            b += [
                # Dwa łuki CCW wokół O (od F_A i F_B)
                _qarc(rx, cy, 30, 14, 152, _QG, 1.8, cls="q-construct", arrow_end=True, prefix=p),
                _qarc(rx, cy, 30, 194, 332, _QG, 1.8, cls="q-construct", arrow_end=True, prefix=p),
                _qtxt(rx + 26, cy - 30, "+", "start", 11.6, _QG, "bold", "q-construct-text"),
                _qtxt(rx - 26, cy + 38, "+", "end", 11.6, _QG, "bold", "q-construct-text"),
                # Wymiary ramion 0,3 m + 0,3 m
                _qln(xA, cy + 80, xA, cy + 104, _Q_MUTED, 0.9, dash="2 2"),
                _qln(rx, cy + 14, rx, cy + 104, _Q_MUTED, 0.9, dash="2 2"),
                _qln(xB, cy + 12, xB, cy + 104, _Q_MUTED, 0.9, dash="2 2"),
                _qdim_h(xA, rx, cy + 98, "0,3 m", p, _Q_INK, "", "", 15, 9.6),
                _qdim_h(rx, xB, cy + 98, "0,3 m", p, _Q_INK, "", "", 15, 9.6),
            ]
        else:
            b += [
                # Tylko F_B daje moment wokół O' (CCW)
                _qarc(rx, cy, 36, 12, 130, _QG, 1.8, cls="q-construct", arrow_end=True, prefix=p),
                _qtxt(rx + 30, cy - 34, "+", "start", 11.6, _QG, "bold", "q-construct-text"),
                # Wymiar ramienia 0,6 m i podpis d_A = 0
                _qln(rx, cy + 80, rx, cy + 104, _Q_MUTED, 0.9, dash="2 2"),
                _qln(xB, cy + 12, xB, cy + 104, _Q_MUTED, 0.9, dash="2 2"),
                _qdim_h(rx, xB, cy + 98, "0,6 m", p, _Q_INK, "", "", 15, 9.6),
                _qtxt(rx + 10, cy + 124, "ramię F_A = 0", "start", 8.8, _Q_MUTED, "bold"),
            ]

    # Wspólny pasek podsumowania na dole
    b += [
        _qcard(10, 298, 620, 52, _QF, _Q_FRAME, 1.0),
        _qtxt(162, 319, "M_O = 10·0,3 + 10·0,3 = +6 N·m", "middle", 10.2, _QB, "bold", "q-construct-text"),
        _qtxt(478, 319, "M_{O'} = 10·0 + 10·0,6 = +6 N·m", "middle", 10.2, _QB, "bold", "q-construct-text"),
        _qln(320, 306, 320, 324, _Q_FRAME, 1.0),
        _qtxt(320, 340, "Wypadkowa siła ΣF = 0, ale moment pary sił nie zależy od wyboru punktu odniesienia.", "middle", 9.0, _Q_MUTED),
    ]
    return _qsvg(p, 640, 360, "Para sił 10 N na pręcie o długości 0,6 m względem punktów O i O'", b)


def f_tarcza():
    cx, cy, R = 150, 160, 120
    xA, xB = cx + 0.4 * R, cx + R
    b = [panel_title(20, 24, "A"), qcircle(cx, cy, R, FILL, cls="q-fill"), dot(cx, cy, 5), text(cx - 8, cy + 20, "O", "end", 14, weight="bold"),
         line(cx, cy, xB, cy, INK, 1.2), dot(xA, cy, 4.5), dot(xB, cy, 4.5), text(xA, cy + 22, "A", size=14, weight="bold"),
         text(xB + 8, cy + 22, "B", "start", 14, weight="bold"),
         qarrow(xA, cy, xA, cy - 40, ACC, 2.4, cls="q-accent"),
         qarrow(xB, cy, xB, cy - 100, ACC, 2.4, cls="q-accent"),
         qtext(xB + 6, cy - 92, "v_B", "start", 14, ACC, True, cls="q-accent-text"),
         qtext(xA + 6, cy - 34, "v_A", "start", 14, ACC, True, cls="q-accent-text"),
         line(xA, cy, xA, cy + 30, GRID, 1, dash="3 3"), line(xB, cy, xB, cy + 54, GRID, 1, dash="3 3"),
         qarrow(xA, cy + 30, xA - 26, cy + 30, GREEN, 2, cls="q-construct"),
         qarrow(xB, cy + 54, xB - 65, cy + 54, GREEN, 2, cls="q-construct"),
         qtext(xB - 70, cy + 59, "a_d", "end", 14, GREEN, True, cls="q-construct-text"),
         qarc(cx, cy, 40, 100, 220, ACC, 1.6, True, cls="q-construct")]
    cx2, R2 = 380, 70
    b += [panel_title(300, 24, "B"), qcircle(cx2, cy, R2, FILL, cls="q-fill"), dot(cx2, cy, 4), line(cx2, cy, cx2 + R2, cy, INK, 1.2),
          dot(cx2 + 0.4 * R2, cy, 4), dot(cx2 + R2, cy, 4),
          qarrow(cx2 + 0.4 * R2, cy, cx2 + 0.4 * R2, cy - 24, RED, 2.2, cls="q-accent"),
          qarrow(cx2 + R2, cy, cx2 + R2, cy - 60, RED, 2.2, cls="q-accent"),
          qtext(cx2 + R2 + 6, cy - 54, "a_t", "start", 14, RED, True, cls="q-accent-text"),
          text(cx2, cy + R2 + 26, "ε > 0", size=14)]
    a = Axes(520, 270, 220, 200, (0, 3.3), (0, 9))
    b += [panel_title(500, 24, "C"), a.draw(range(0, 4), range(0, 10, 2), "t [s]", "ω [rad/s]"),
          qpoly([a.p(0, 2), a.p(3, 8)], ACC, 2.6, cls="q-accent")]
    return dual(svg(780, 300, "".join(b)))


def f_nawiniecie():
    p = "bnaw"
    cx, cy = 148.0, 148.0
    R = 64.0  # skala: 0,15 m = 64 px
    xA = cx + R
    # Odcinek nici B=(0,15; -0,5) -> dł. ~0,5 m = 178 px (bez ciężarka!)
    y_bot = cy + 178.0
    # Położenia znacznika: przed (y = -0,4 -> niżej) i po (y = -0,1 -> wyżej)
    y_before = cy + 148.0
    y_after = y_before - 102.0

    b = [
        _qpanel(10, 10, 398, 340, "(a) Bęben (R = 0,15 m) i pionowa nić"),
        _qpanel(422, 10, 198, 340, "(b) Więzy kinematyczne"),

        # Osie współrzędnych x, y (dyskretne, dużo luzu pod nagłówkiem)
        _qln(cx - R - 34, cy, xA + 44, cy, _Q_GRID, 1.0, arrow="end", prefix=p),
        _qln(cx, cy + R + 34, cx, cy - R - 28, _Q_GRID, 1.0, arrow="end", prefix=p),
        _qtxt(xA + 48, cy + 4, "x", "start", 9.8, _Q_MUTED, "bold", italic=True),
        _qtxt(cx + 8, cy - R - 20, "y", "start", 9.8, _Q_MUTED, "bold", italic=True),

        # Bęben (tarcza z kołnierzem, subtelnymi szprychami i piastą)
        f'<circle class="q-fill" cx="{cx:.1f}" cy="{cy:.1f}" r="{R:.1f}" fill="{_QSTONE}" stroke="none"/>',
        f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{R:.1f}" fill="none" stroke="{_Q_INK}" stroke-width="2.1"/>',
        f'<circle class="q-fill" cx="{cx:.1f}" cy="{cy:.1f}" r="{R - 9:.1f}" fill="{_Q_PAPER}" stroke="{_Q_FRAME}" stroke-width="1.2"/>',
        f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{R - 9:.1f}" fill="none" stroke="{_Q_MUTED}" stroke-width="0.9"/>',
        # 4 subtelne szprychy
        _qln(cx - R + 16, cy, cx + R - 16, cy, _Q_FRAME, 1.4),
        _qln(cx, cy - R + 16, cx, cy + R - 16, _Q_FRAME, 1.4),
        # Piasta osi O
        f'<circle class="q-star-fill" cx="{cx:.1f}" cy="{cy:.1f}" r="11" fill="{_Q_PAPER}" stroke="{_Q_INK}" stroke-width="1.6"/>',
        f'<circle class="q-solid" cx="{cx:.1f}" cy="{cy:.1f}" r="3.4" fill="{_Q_INK}"/>',
        _qtxt(cx - 12, cy - 12, "O", "end", 11.2, _Q_INK, "bold"),

        # Promień OA prostopadły do nici + kąt prosty w A
        _qln(cx, cy, xA, cy, _Q_INK, 1.9),
        _qtxt((cx + xA) / 2, cy - 10, "R = 0,15 m", "middle", 9.0, _Q_INK, "bold"),
        _qright_angle(xA, cy, (-1, 0), (0, 1), 9, _Q_INK, 1.2),

        # Nawinięty odcinek nici na bębnie + pionowa nić AB (bez ciężarka!)
        _qarc(cx, cy, R, 0, 145, _QO, 2.6, cls="q-accent"),
        _qln(xA, cy, xA, y_bot, _Q_INK, 2.3),
        f'<circle class="q-solid" cx="{xA:.1f}" cy="{cy:.1f}" r="4.0" fill="{_Q_INK}"/>',
        _qtxt(xA + 10, cy - 9, "A (styk)", "start", 9.8, _Q_INK, "bold"),
        f'<circle class="q-star-fill" cx="{xA:.1f}" cy="{y_bot:.1f}" r="3.0" fill="{_Q_PAPER}" stroke="{_Q_INK}" stroke-width="1.4"/>',
        _qtxt(xA + 10, y_bot + 4, "B (bez ciężarka)", "start", 8.8, _Q_MUTED),

        # Łuk dodatniego obrotu (przeciwnie do wskazówek zegara)
        _qarc(cx, cy, R + 18, 118, 224, _QB, 2.2, cls="q-construct", arrow_end=True, prefix=p),
        _qtxt(cx - R - 26, cy - 28, "Δφ > 0", "end", 9.8, _QB, "bold", "q-construct-text"),
        _qtxt(cx - R - 26, cy - 14, "(+)", "end", 10.6, _QB, "bold", "q-construct-text"),

        # Znacznik PRZED (pusty prostokąt) i PO (pełny prostokąt) na nici
        f'<rect class="q-badge" x="{xA - 8:.1f}" y="{y_before - 5:.1f}" width="16" height="10" rx="2" fill="{_Q_PAPER}" stroke="{_QO}" stroke-width="1.7"/>',
        _qtxt(xA + 16, y_before + 4, "znacznik przed", "start", 9.4, _QO, "bold", "q-accent-text"),
        f'<rect class="q-construct" x="{xA - 8:.1f}" y="{y_after - 5:.1f}" width="16" height="10" rx="2" fill="{_QO}" stroke="{_QO}" stroke-width="1.5"/>',
        _qtxt(xA + 16, y_after + 4, "znacznik po", "start", 9.4, _QO, "bold", "q-accent-text"),

        # Wymiar przesunięcia q = 0,3 m oraz dodatnia oś q skierowana w górę
        _qln(xA + 92, y_before, xA + 114, y_before, _Q_MUTED, 0.9, dash="2 2"),
        _qln(xA + 92, y_after, xA + 114, y_after, _Q_MUTED, 0.9, dash="2 2"),
        _qdim_v(xA + 108, y_after, y_before, "s = 0,3 m", p, _Q_INK, "", "", 1, 9.2, 7),

        _qln(xA + 178, y_bot - 12, xA + 178, cy + 8, _QG, 2.0, cls="q-construct", arrow="end", prefix=p),
        _qtxt(xA + 178, cy - 3, "+q", "middle", 10.6, _QG, "bold", "q-construct-text"),

        # --- Panel (b): wzory ---
        _qtxt(436, 58, "Dane z rysunku:", "start", 9.2, _Q_MUTED, "bold"),
        _qtxt(436, 78, "R = 0,15 m", "start", 10.2, _Q_INK),
        _qtxt(436, 98, "Δφ = +2 rad", "start", 10.2, _QB, "bold", "q-construct-text"),

        _qln(436, 114, 606, 114, _Q_FRAME, 1.0),
        _qtxt(436, 136, "Przesunięcie nici (bez poślizgu):", "start", 9.2, _Q_MUTED, "bold"),
        _qtxt(436, 156, "s = R·|Δφ| = 0,15·2", "start", 10.0, _Q_INK),
        _qbadge(436, 168, 170, 32, "q = 0,3 m  (w górę)", _QW, _QO, _QO, "q-accent-text", 10.4),

        _qln(436, 224, 606, 224, _Q_FRAME, 1.0),
        _qtxt(436, 246, "Dla stałego ω = 4 rad/s:", "start", 9.2, _Q_MUTED, "bold"),
        _qtxt(436, 266, "v = R·|ω| = 0,15·4", "start", 10.0, _Q_INK),
        _qbadge(436, 276, 170, 28, "v = 0,6 m/s", _QGF, _QG, _QG, "q-construct-text", 10.4),

        _qtxt(521, 326, "OA ⊥ AB · stały kierunek nici", "middle", 8.4, _Q_MUTED),
    ]
    return _qsvg(p, 630, 360, "Bęben o promieniu 0,15 m nawijający pionową nić i przesunięcie znacznika q = 0,3 m", b)


def f_punkt_wewnetrzny():
    gy, k = 270, 300
    cx, R = 170, 0.4 * k
    S, P, C = (cx, gy - R), (cx, gy - 0.6 * k), (cx, gy)
    u = 40
    b = [ground(30, 330, gy), qcircle(cx, gy - R, R, FILL, cls="q-fill"), qarc(cx, gy - R, 40, 150, 30, ACC, 1.6, True, cls="q-construct"),
         dot(*S, 5), text(S[0] - 8, S[1] + 18, "S", "end", 14, weight="bold"), dot(*P, 4.5), text(P[0] - 8, P[1] + 4, "P", "end", 14, weight="bold"),
         dot(*C, 4.5), text(C[0] + 10, C[1] - 18, "C", "start", 14, weight="bold"),
         qarrow(S[0], S[1], S[0] + 2 * u, S[1], ACC, 2.4, cls="q-accent"),
         qtext(S[0] + 2 * u + 4, S[1] + 5, "v_S", "start", 13, ACC, True, cls="q-accent-text"),
         qarrow(P[0], P[1] - 5, P[0] + 2 * u, P[1] - 5, ACC, 2.2, cls="q-accent"),
         qarrow(P[0], P[1] + 5, P[0] + u, P[1] + 5, GREEN, 2.2, cls="q-dash"),
         qtext(P[0] + 2 * u + 4, P[1] - 4, "v_S", "start", 13, ACC, True, cls="q-accent-text"),
         qtext(P[0] + u + 4, P[1] + 16, "ω·|SP|", "start", 12, GREEN, cls="q-construct-text"),
         qarrow(C[0], C[1] - 7, C[0] + 2 * u, C[1] - 7, ACC, 2, cls="q-accent"),
         qarrow(C[0], C[1] - 20, C[0] - 2 * u, C[1] - 20, GREEN, 2, cls="q-dash")]
    b += [panel_title(380, 40, "Punkt P"),
          qarrow(390, 100, 390 + 2 * u, 100, ACC, 2.2, cls="q-accent"),
          qarrow(390 + 2 * u, 100, 390 + 3 * u, 100, GREEN, 2.2, cls="q-dash"),
          arrow(390, 130, 390 + 3 * u, 130, INK, 2.8), text(390, 155, "v_P = 3 m/s", "start", 13, INK, True), text(380, 200, "skala: 40 px = 1 m/s", "start", 11)]
    return dual(svg(560, 300, "".join(b)))


def f_naped():
    gy, R = 230, 90
    cx = 160
    S, C = (cx, gy - R), (cx, gy)
    b = [panel_title(20, 24, "A"), ground(30, 300, gy), qcircle(cx, gy - R, R, FILL, cls="q-fill"), dot(*S, 5), dot(*C, 4.5),
         text(S[0] + 10, S[1] + 20, "S", "start", 14, weight="bold"), text(C[0] - 8, C[1] + 22, "C", "end", 14, weight="bold"),
         qarc(cx, gy - R, 36, 150, 30, ACC, 1.8, True, cls="q-construct"),
         qtext(cx, gy - R - 46, "M_napędowy", size=12, c=ACC, cls="q-construct-text"),
         qarrow(C[0], C[1] - 4, C[0] + 70, C[1] - 4, RED, 2.6, cls="q-accent"),
         qtext(C[0] + 60, C[1] - 12, "T", "middle", 14, RED, True, cls="q-accent-text"),
         qarrow(C[0] - 12, C[1], C[0] - 12, C[1] - 70, GREEN, 2.4, cls="q-construct"),
         qtext(C[0] - 18, C[1] - 60, "N", "end", 14, GREEN, True, cls="q-construct-text"),
         arrow(S[0], S[1], S[0], S[1] + 70, INK, 2.4), text(S[0] + 6, S[1] + 66, "mg", "start", 14, INK, True)]
    cx2 = 450
    b += [panel_title(330, 24, "B · bez tarcia"), ground(340, 560, gy), qcircle(cx2, gy - R, R, FILL, cls="q-fill"), dot(cx2, gy - R, 5),
          qarc(cx2, gy - R, 36, 150, 30, ACC, 1.8, True, cls="q-construct"),
          qarrow(cx2, gy - 6, cx2 - 60, gy - 6, ACC, 2, dash="6 4", cls="q-accent"),
          qtext(cx2, gy + 34, "dolna powierzchnia: poślizg w lewo", size=11, c=ACC, cls="q-accent-text")]
    return dual(svg(580, 290, "".join(b)))


# ---------- Wiązki fizLOGOS ----------

def b01():
    k, x0, y0 = 110, 70, 150
    p = lambda x: (x0 + x * k, y0)
    A, B, S, K, K2 = p(0), p(4), p(2), p(1), p(3)
    b = [rect(x0 - 26, 40, 20, 200, "url(#hatch)", INK, 1.2), rect(A[0], y0 - 7, 4 * k, 14, FILL, INK, 1.4, 4), circle(*A, 7, "#ffffff"),
         text(A[0] - 2, y0 + 34, "A", "end", 14, weight="bold"), text(B[0] + 8, y0 + 26, "B", "start", 14, weight="bold"),
         dot(*S, 4), text(S[0] + 6, y0 - 12, "S", "start", 14), dot(*K, 4), text(K[0] + 6, y0 - 12, "K", "start", 14),
         arrow(S[0], y0, S[0], y0 + 70, INK, 2.4), text(S[0] + 6, y0 + 70, "Q = 200 N", "start", 13),
         arrow(K[0], y0, K[0], y0 + 90, INK, 2.4), text(K[0] + 6, y0 + 90, "Q_K = 300 N", "start", 13),
         line(B[0], y0, B[0], 20, INK, 1.4), arrow(B[0], y0, B[0], y0 - 80, ACC, 2.6), text(B[0] - 8, y0 - 66, "T", "end", 15, ACC, True),
         arrow(A[0], y0, A[0] + 50, y0 - 2, GREEN, 2.2), text(A[0] + 30, y0 + 22, "H_x", size=13, c=GREEN, italic=True),
         arrow(A[0] + 2, y0, A[0] + 2, y0 - 60, GREEN, 2.2), text(A[0] + 8, y0 - 50, "H_y", "start", 13, GREEN, True),
         circle(*K2, 8, "none", RED, 1.4, "4 3"), text(K2[0], y0 - 16, "K'", size=13, c=RED),
         hdim(A[0], K[0], 272, "1 m"), hdim(A[0], S[0], 300, "2 m"), hdim(A[0], B[0], 328, "4 m")]
    return svg(560, 345, "".join(b))


def b02():
    cx, cy, k = 120, 100, 300
    R = 0.2 * k
    xA, yK = cx + R, cy + 0.45 * k
    b = [line(cx - 50, 14, cx + 50, 14, INK, 2), line(cx, 14, cx, cy, INK, 3), circle(cx, cy, R, FILL), dot(cx, cy, 5),
         text(cx - 8, cy + 20, "O", "end", 14, weight="bold"), line(cx, cy, xA, cy, INK, 1.2), text((cx + xA) / 2, cy - 8, "R", size=13, italic=True),
         line(xA, cy, xA, yK - 18, INK, 2), dot(xA, cy, 4), text(xA + 6, cy - 6, "A", "start", 13, weight="bold"),
         arc(cx, cy, R + 16, 100, 220, ACC, 1.8, True), text(cx - R - 22, cy - 30, "M_s", "end", 13, ACC, True),
         arrow(xA, cy, xA, cy + 50, RED, 2.2), text(xA + 6, cy + 46, "T", "start", 13, RED, True),
         rect(xA - 24, yK - 18, 48, 36, "#EAE4D8", INK, 1.4), arrow(xA, yK - 18, xA, yK - 56, RED, 2.4), text(xA - 6, yK - 44, "T", "end", 13, RED, True),
         arrow(xA, yK + 18, xA, yK + 62, INK, 2.4), text(xA + 6, yK + 58, "mg", "start", 13, INK, True),
         arrow(xA + 90, yK + 40, xA + 90, yK - 50, GREEN, 1.8), text(xA + 96, yK - 44, "q", "start", 14, GREEN, True), text(xA + 34, yK + 5, "4 kg", "start", 12)]
    return svg(330, 320, "".join(b))


def b03():
    beta = math.asin(2.8 / 9.81)
    u = (math.cos(beta), math.sin(beta))      # w dół pochylni (ekran: y w dół)
    n = (math.sin(beta), -math.cos(beta))     # prostopadle od pochylni
    at = lambda o, d, l: (o[0] + d[0] * l, o[1] + d[1] * l)
    # Panel A: kula z siłami
    O = (30, 120)
    R = 70
    P = at(O, u, 200)
    S = at(P, n, R)
    U = at(P, n, 1.5 * R)
    b = [panel_title(20, 24, "A"), line(*O, *at(O, u, 380), INK, 2.2), line(*O, O[0] + 200, O[1], GRID, 1.4, dash="6 4"),
         arc(O[0], O[1], 60, -math.degrees(beta), 0, INK, 1.2), text(O[0] + 66, O[1] - 8, "β ≈ 16,6°", "start", 12),
         circle(*S, R, FILL), line(*S, *U, INK, 1, dash="3 3")]
    sh = lambda pt, k: at(pt, u, k)
    b += [arrow(*S, S[0], S[1] + 120, INK, 2.4), text(S[0] + 6, S[1] + 122, "mg", "start", 14, INK, True),
          arrow(*S, *at(S, u, 34), GREEN, 2, dash="5 3"), text(*at(at(S, u, 40), n, -14), "mg·sin β", "start", 12, GREEN),
          arrow(*sh(S, -12), *at(sh(S, -12), n, -115), GREEN, 2, dash="5 3"), text(*at(at(S, n, -122), u, -22), "mg·cos β", "end", 12, GREEN),
          arrow(*sh(P, 12), *at(sh(P, 12), n, 110), ACC, 2.4), text(*at(at(P, n, 104), u, 24), "N", "start", 14, ACC, True),
          arrow(*P, *at(P, u, -70), RED, 2.6), text(*at(at(P, u, -50), n, 16), "T", "end", 14, RED, True),
          arc(S[0], S[1], 30, 200, 100, ACC, 1.6, True),
          dot(*S, 5), dot(*P, 4), dot(*U, 4.5, RED), text(S[0] - 10, S[1] + 4, "S", "end", 14, weight="bold"),
          text(*at(at(P, u, 30), n, -20), "P", "start", 14, weight="bold"), text(U[0] - 10, U[1] + 2, "U", "end", 14, RED, weight="bold")]
    # Panel B: cała pochylnia
    O2, k2 = (420, 80), 55
    b += [panel_title(410, 24, "B"), line(*at(O2, u, -10), *at(O2, u, 4.6 * k2), INK, 2.2)]
    for x, lab in ((0, "start"), (4, "po 4 m")):
        c = at(at(O2, u, x * k2 + 8), n, 0.2 * k2)
        b += [circle(*c, 0.2 * k2, FILL), dot(*c, 3), text(c[0], c[1] - 20, lab, size=12)]
    d0, d1 = at(at(O2, u, 8), n, -26), at(at(O2, u, 4 * k2 + 8), n, -26)
    b += [line(*d0, *d1, INK, 1.3, arrow=True), line(*d1, *d0, INK, 1.3, arrow=True),
          text(*at(at(O2, u, 2 * k2 + 8), n, -46), "4 m", size=13)]
    return svg(680, 280, "".join(b))


FIGURES = {
    "b-srodek-masy": f_srodek_masy, "b-klucz": f_klucz, "b-para": f_para, "b-tarcza": f_tarcza,
    "b-nawiniecie": f_nawiniecie, "b-punkt-wewnetrzny": f_punkt_wewnetrzny, "b-naped": f_naped,
}
ASSETS = {"b01": b01, "b02": b02, "b03": b03}

if __name__ == "__main__":
    for key, fn in FIGURES.items():
        (ROOT / "src" / "figures" / f"{key}.svg").write_text(fn(), encoding="utf8")
    for key, fn in ASSETS.items():
        (ROOT / "src" / "assets" / f"{key}.svg").write_text(fn(), encoding="utf8")
    print(len(FIGURES), "rysunków,", len(ASSETS), "ilustracji wiązek")
