"""Rysuje schematy SVG działu Grawitacja: wstępy (src/figures/g-*.svg) i wiązki fizLOGOS (src/assets/g0N.svg)."""
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from intro_figures import ACC, FILL, GREEN, GRID, INK, Axes, line, rect, svg, text  # noqa: E402
from mech_figures import (  # noqa: E402
    RED, _QB, _QF, _QG, _QGF, _QO, _QSTONE, _QW,
    _Q_FRAME, _Q_GRID, _Q_INK, _Q_MUTED, _Q_PAPER,
    _QPlotBox, _qarc, _qbadge, _qcard, _qdim_h, _qln, _qpanel,
    _qright_angle, _qsvg, _qtxt,
    arc, arrow, dot, panel_title, poly, polygon,
)
from bryla_figures import circle, hdim  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
STAR = "#C98A1C"


def vec(a, p0, p1, c=ACC, w=2.4, dash=""):
    (x0, y0), (x1, y1) = a.p(*p0), a.p(*p1)
    return arrow(x0, y0, x1, y1, c, w, dash)


def seg(a, p0, p1, c=INK, w=1.6, dash=""):
    (x0, y0), (x1, y1) = a.p(*p0), a.p(*p1)
    return line(x0, y0, x1, y1, c, w, dash=dash)


def ell(a, cx, cy, ra, rb, c=INK, w=1.8, dash="", fill="none"):
    (x, y) = a.p(cx, cy)
    sx = a.w / (a.xlim[1] - a.xlim[0])
    sy = a.h / (a.ylim[1] - a.ylim[0])
    return (f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{ra * sx:.1f}" ry="{rb * sy:.1f}" fill="{fill}" stroke="{c}" stroke-width="{w}"'
            + (f' stroke-dasharray="{dash}"' if dash else "") + "/>")


def body(a, cx, cy, r, fill="url(#sphere-grad)", c=INK):
    return ell(a, cx, cy, r, r, c, 1.6, fill=fill)


def lab(a, x, y, s, anchor="middle", size=14, c=INK, italic=False, weight="", dx=0, dy=0):
    px, py = a.p(x, y)
    return text(px + dx, py + dy, s, anchor, size, c, italic, weight)


def star(a, x, y, r=9):
    px, py = a.p(x, y)
    pts = [(px + (r if k % 2 == 0 else r * 0.45) * math.cos(math.pi / 2 + k * math.pi / 5),
            py - (r if k % 2 == 0 else r * 0.45) * math.sin(math.pi / 2 + k * math.pi / 5)) for k in range(10)]
    return polygon(pts, STAR, INK, 0.8)


def sq(a, x0, x1, y0, y1, w, h):
    """Osie o jednakowej skali: zwraca Axes dopasowane do prostokąta (w, h) w pikselach."""
    s = min(w / (x1 - x0), h / (y1 - y0))
    return s


def dual(s):
    return s.replace("<svg ", '<svg data-dual-style="quanta" ', 1)


def with_hatches(s):
    pat = ('<pattern id="drg-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'
           '<line x1="0" y1="0" x2="0" y2="7" stroke="#171614" stroke-width="1.1" stroke-opacity="0.32"/></pattern>')
    return s.replace("</defs>", pat + "</defs>", 1)


def qvec(a, p0, p1, c=ACC, w=2.4, dash="", cls="q-construct"):
    return vec(a, p0, p1, c, w, dash).replace("<line ", f'<line class="{cls}" ', 1)


def qseg(a, p0, p1, c=INK, w=1.6, dash="", cls="q-construct"):
    return seg(a, p0, p1, c, w, dash).replace("<line ", f'<line class="{cls}" ', 1)


def qbody(a, cx, cy, r, fill="url(#sphere-grad)", c=INK):
    return body(a, cx, cy, r, fill, c).replace("<ellipse ", '<ellipse class="q-fill" ', 1)


def qlab(a, x, y, s, anchor="middle", size=14, c=INK, italic=False, weight="", dx=0, dy=0, cls="q-construct-text"):
    return lab(a, x, y, s, anchor, size, c, italic, weight, dx, dy).replace("<text ", f'<text class="{cls}" ', 1)


def qstar(a, x, y, r=9):
    return star(a, x, y, r).replace("<polygon ", '<polygon class="q-star-fill" ', 1)


def qpoly(pts, c=INK, w=2.4, fill="none", dash="", cls="q-accent"):
    return poly(pts, c, w, fill, dash).replace("<polyline ", f'<polyline class="{cls}" ', 1)


def qpolygon(pts, fill, c="none", w=1.2, cls="q-drg-hatch"):
    return polygon(pts, fill, c, w).replace("<polygon ", f'<polygon class="{cls}" ', 1)


def qdot(x, y, r=4.5, c=ACC, cls="q-solid"):
    return f'<circle class="{cls}" cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{c}"/>'


def qarc(cx, cy, r, a0, a1, c=INK, w=1.4, arrow_end=False, cls="q-construct"):
    return arc(cx, cy, r, a0, a1, c, w, arrow_end).replace("<path ", f'<path class="{cls}" ', 1)


def qline(x1, y1, x2, y2, c=INK, w=1.6, arrow_end=False, dash="", cls="q-construct"):
    return line(x1, y1, x2, y2, c, w, arrow_end, dash).replace("<line ", f'<line class="{cls}" ', 1)


def qspectrum_bar(x0, y0, w, h, lo, hi, lines_nm, step):
    out, p = spectrum_bar(x0, y0, w, h, lo, hi, lines_nm, step)
    return out.replace("<rect ", '<rect class="q-fill" ', 1), p


# ---------- Temat 1 ----------

def _qstar_svg(cx, cy, r=10.0):
    pts = [
        (
            cx + (r if k % 2 == 0 else r * 0.44) * math.cos(math.pi / 2 + k * math.pi / 5),
            cy - (r if k % 2 == 0 else r * 0.44) * math.sin(math.pi / 2 + k * math.pi / 5),
        )
        for k in range(10)
    ]
    pts_s = " ".join(f"{x:.1f},{y:.1f}" for x, y in pts)
    return (
        f'<circle class="q-soft-glow" cx="{cx:.1f}" cy="{cy:.1f}" r="{r * 1.55:.1f}" fill="#F6E6BA" opacity="0.55"/>'
        f'<polygon class="q-star-fill" points="{pts_s}" fill="{STAR}" stroke="{_Q_INK}" stroke-width="1.1" stroke-linejoin="round"/>'
    )


def _qplanet(cx, cy, r, prefix, tilt_arcs=True):
    """Stylizowana planeta (Quanta: cieniowana sfera z równoleżnikami; Feynman: biała z czarnym obrysem i kreskami)."""
    out = [
        f'<circle class="q-star-fill" cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="url(#{prefix}-sphere)" stroke="{_Q_INK}" stroke-width="1.6"/>'
    ]
    if tilt_arcs:
        out += [
            f'<ellipse class="q-ghost-faint" cx="{cx:.1f}" cy="{cy:.1f}" rx="{r:.1f}" ry="{r * 0.34:.1f}" fill="none" stroke="{_Q_MUTED}" stroke-width="0.9" stroke-dasharray="3 2"/>',
            f'<ellipse class="q-ghost-faint" cx="{cx:.1f}" cy="{cy:.1f}" rx="{r * 0.46:.1f}" ry="{r:.1f}" fill="none" stroke="{_Q_MUTED}" stroke-width="0.9"/>',
        ]
    return "".join(out)


def _qsat(cx, cy, angle_deg=0.0):
    """Mały satelita z dwoma panelami słonecznymi (obrócony względem środka)."""
    return (
        f'<g transform="translate({cx:.1f},{cy:.1f}) rotate({angle_deg:.1f})">'
        f'<rect class="q-fill" x="-16" y="-4" width="11" height="8" rx="1" fill="{_QF}" stroke="none"/>'
        f'<rect class="q-ghost" x="-16" y="-4" width="11" height="8" rx="1" fill="none" stroke="{_QB}" stroke-width="1.2"/>'
        f'<rect class="q-fill" x="5" y="-4" width="11" height="8" rx="1" fill="{_QF}" stroke="none"/>'
        f'<rect class="q-ghost" x="5" y="-4" width="11" height="8" rx="1" fill="none" stroke="{_QB}" stroke-width="1.2"/>'
        f'<rect class="q-star-fill" x="-5" y="-5" width="10" height="10" rx="2" fill="{_QSTONE}" stroke="{_Q_INK}" stroke-width="1.3"/>'
        f'</g>'
    )


def f_sila_centralna():
    p = "gsc"
    cy = 122.0
    xM, xm = 92.0, 324.0  # odległość między środkami = 232 px (reprezentuje r = 6 m)
    rM, rm = 28.0, 15.0
    alen = 78.0  # identyczna długość obu strzałek!

    b = [
        _qpanel(10, 10, 392, 218, "(a) Wzajemne przyciąganie ciał M i m"),
        _qpanel(416, 10, 214, 218, "(b) III zasada dynamiki"),

        # Linia łącząca środki mas
        _qln(xM, cy, xm, cy, _Q_GRID, 1.4, dash="5 4"),

        # Planeta/ciało M oraz mniejsze ciało m
        _qplanet(xM, cy, rM, p, tilt_arcs=False),
        _qplanet(xm, cy, rm, p, tilt_arcs=False),
        f'<circle class="q-solid" cx="{xM:.1f}" cy="{cy:.1f}" r="3.0" fill="{_Q_INK}"/>',
        f'<circle class="q-solid" cx="{xm:.1f}" cy="{cy:.1f}" r="2.8" fill="{_Q_INK}"/>',
        _qtxt(xM, cy - rM - 10, "M", "middle", 12.6, _Q_INK, "bold", italic=True),
        _qtxt(xm, cy - rm - 10, "m", "middle", 12.6, _Q_INK, "bold", italic=True),

        # Dwie równe siły wzajemnego oddziaływania skierowane ku sobie (start od środków!)
        _qln(xM, cy, xM + alen, cy, _QO, 2.8, cls="q-accent", arrow="end", prefix=p),
        _qtxt(xM + alen * 0.68, cy - 12, "F_m", "middle", 11.2, _QO, "bold", "q-accent-text", italic=True),

        _qln(xm, cy, xm - alen, cy, _QO, 2.8, cls="q-accent", arrow="end", prefix=p),
        _qtxt(xm - alen * 0.68, cy - 12, "F_M", "middle", 11.2, _QO, "bold", "q-accent-text", italic=True),

        # Linie pomocnicze i wymiar r = 6 m między środkami
        _qln(xM, cy + 5, xM, 196, _Q_MUTED, 0.9, dash="3 3"),
        _qln(xm, cy + 5, xm, 196, _Q_MUTED, 0.9, dash="3 3"),
        _qdim_h(xM, xm, 188, "r = 6 m", p, _Q_INK, "", "", -7, 10.2),
        _qtxt((xM + xm) / 2, 209, "odległość między środkami mas", "middle", 8.8, _Q_MUTED),

        # --- Panel (b): podsumowanie ---
        _qtxt(432, 56, "Wartość każdej z sił:", "start", 9.2, _Q_MUTED, "bold"),
        _qbadge(430, 66, 186, 32, "|F_m| = |F_M| = G·M·m / r²", _QW, _QO, _QO, "q-accent-text", 10.2),

        _qtxt(432, 122, "Równe długości, przeciwne zwroty,", "start", 9.2, _Q_INK, "bold"),
        _qtxt(432, 138, "ale działają na różne ciała!", "start", 9.2, _Q_INK, "bold"),

        _qln(432, 154, 614, 154, _Q_FRAME, 1.0),
        _qtxt(432, 174, "Przyspieszenia mogą się różnić:", "start", 8.8, _Q_MUTED, "bold"),
        _qtxt(432, 194, "a_M = F/M   ·   a_m = F/m", "start", 9.8, _QB, "bold", "q-construct-text"),
        _qtxt(432, 211, "siły się wzajemnie nie równoważą", "start", 8.6, _Q_MUTED),
    ]
    return _qsvg(p, 640, 238, "Dwa ciała M i m oddalone o 6 m przyciągające się równymi siłami Fm i FM", b)


def f_pole():
    a = Axes(30, 300, 280, 280, (-3.6, 3.6), (-3.6, 3.6))
    b = [panel_title(20, 24, "A"), qbody(a, 0, 0, 1)]
    for ang in (0, 90, 180, 270):
        c, s = math.cos(math.radians(ang)), math.sin(math.radians(ang))
        for r, L in ((1.5, 1.2), (3, 0.3)):
            b += [dot(*a.p(r * c, r * s), 3.5), qvec(a, (r * c, r * s), ((r - L) * c, (r - L) * s), GREEN, 1.8, cls="q-accent")]
    b += [lab(a, 1.5, -0.15, "1,5R", "middle", 11, dy=18), lab(a, 3, -0.15, "3R", "middle", 11, dy=18)]
    g = Axes(400, 270, 260, 220, (1, 4.4), (0, 1))
    b += [panel_title(370, 24, "B"), g.draw([1, 2, 3, 4], [0, 0.25, 0.5, 0.75, 1], "r/R", "γ/g")]
    b += [qpoly([g.p(1 + k * 0.03, 1 / (1 + k * 0.03) ** 2) for k in range(101)], ACC, 2.6, cls="q-accent")]
    for x in (1, 2, 3, 4):
        b += [qdot(*g.p(x, 1 / x ** 2), 4, ACC, cls="q-solid")]
    return dual(svg(700, 310, "".join(b)))


def f_orbita_kolowa():
    p = "gok"
    ox, oy = 172.0, 184.0
    R = 38.0
    r = 128.0
    S = (ox + r, oy)
    vlen = 72.0

    b = [
        _qpanel(10, 10, 376, 336, "(a) Satelita S na orbicie kołowej"),
        _qpanel(400, 10, 220, 336, "(b) Siła dośrodkowa i prędkość"),

        # Orbita kołowa
        f'<circle cx="{ox:.1f}" cy="{oy:.1f}" r="{r:.1f}" fill="none" stroke="{_Q_MUTED}" stroke-width="1.5" stroke-dasharray="6 4"/>',
        # Strzałka kierunku obiegu przeciwnie do wskazówek zegara
        _qarc(ox, oy, r + 13, 22, 68, _QB, 2.0, cls="q-construct", arrow_end=True, prefix=p),
        _qtxt(ox + (r + 22) * math.cos(math.radians(48)), oy - (r + 22) * math.sin(math.radians(48)), "obieg", "start", 8.8, _QB, "bold", "q-construct-text"),

        # Promień orbity r (od O do S) i promień planety R
        _qln(ox, oy, S[0], S[1], _Q_MUTED, 1.3, dash="4 3"),
        _qtxt(ox + r * 0.56, oy + 46, "r", "middle", 11.4, _Q_INK, "bold", italic=True),
        _qln(ox + r * 0.56, oy + 32, ox + r * 0.56, oy + 2, _Q_MUTED, 0.8),

        # Planeta
        _qplanet(ox, oy, R, p, tilt_arcs=True),
        _qln(ox, oy, ox, oy - R, _Q_INK, 1.5),
        _qtxt(ox - 8, oy - R * 0.52, "R", "end", 10.6, _Q_INK, "bold", italic=True),
        f'<circle class="q-solid" cx="{ox:.1f}" cy="{oy:.1f}" r="3.4" fill="{_Q_INK}"/>',
        _qtxt(ox - 8, oy + 15, "O", "end", 11.4, _Q_INK, "bold"),

        # Kąt prosty v ⊥ r w S
        _qright_angle(S[0], S[1], (-1, 0), (0, -1), 10, _Q_MUTED, 1.1),

        # Wektory w punkcie S: v (styczny w górę), F_g (do środka O, wyżej), a_d (do środka O, niżej)
        _qln(S[0], S[1] - 6, S[0], S[1] - vlen, _QB, 2.7, cls="q-construct", arrow="end", prefix=p),
        _qtxt(S[0] + 10, S[1] - vlen + 10, "v", "start", 12.6, _QB, "bold", "q-construct-text", italic=True),

        _qln(S[0] - 8, S[1] - 14, S[0] - 68, S[1] - 14, _QO, 2.6, cls="q-accent", arrow="end", prefix=p),
        _qtxt(S[0] - 38, S[1] - 23, "F_g", "middle", 11.2, _QO, "bold", "q-accent-text", italic=True),

        _qln(S[0] - 8, S[1] + 14, S[0] - 54, S[1] + 14, _QG, 2.4, dash="5 3", cls="q-construct q-dash", arrow="end", prefix=p),
        _qtxt(S[0] - 31, S[1] + 29, "a_d", "middle", 11.2, _QG, "bold", "q-construct-text", italic=True),

        # Satelita S
        _qsat(S[0], S[1], 90),
        _qtxt(S[0] + 14, S[1] + 20, "S", "start", 11.6, _Q_INK, "bold"),

        # --- Panel (b): wzory ---
        _qtxt(416, 58, "Rola siły grawitacji:", "start", 9.2, _Q_MUTED, "bold"),
        _qcard(414, 68, 192, 34, _QW, _QO, 1.0),
        _qtxt(510, 89, "GMm / r² = mv² / r", "middle", 10.6, _QO, "bold", "q-accent-text"),

        _qtxt(416, 128, "Prędkość orbitalna (v ⊥ r):", "start", 9.2, _Q_MUTED, "bold"),
        _qbadge(414, 138, 192, 32, "v = √(GM / r)", _QF, _QB, _QB, "q-construct-text", 11.0),
        _qtxt(510, 187, "|v| = const, ale kierunek się zmienia", "middle", 8.6, _Q_MUTED),

        _qln(416, 204, 604, 204, _Q_FRAME, 1.0),
        _qtxt(416, 226, "Przyspieszenie dośrodkowe:", "start", 9.2, _Q_MUTED, "bold"),
        _qtxt(416, 246, "a_d = v² / r = GM / r²", "start", 10.4, _QG, "bold", "q-construct-text"),
        _qtxt(416, 263, "skierowane zawsze od S ku O", "start", 8.6, _Q_MUTED),

        _qln(416, 278, 604, 278, _Q_FRAME, 1.0),
        _qtxt(416, 300, "Okres obiegu:", "start", 9.2, _Q_MUTED, "bold"),
        _qtxt(416, 321, "T = 2π·√(r³ / (GM))", "start", 10.4, _Q_INK, "bold"),
    ]
    return _qsvg(p, 630, 356, "Planeta o promieniu R i satelita S na orbicie kołowej o promieniu r z wektorami v, Fg i ad", b)


def f_geostacjonarna():
    p = "gge"
    b = [
        _qpanel(10, 10, 298, 286, "(a) Chwila t = 0"),
        _qpanel(322, 10, 298, 286, "(b) Chwila t = T/4  (+90°)"),
    ]
    R = 34.0
    r_orb = 104.0

    for i, (cx, cy) in enumerate(((159.0, 162.0), (471.0, 162.0))):
        if i == 0:
            P = (cx + R, cy)
            S = (cx + r_orb, cy)
            p_lbl, s_lbl = "P", "S"
            p_dx, p_dy, p_anc = 7, -9, "start"
            s_dx, s_dy, s_anc = 13, 4, "start"
            sat_ang = 90
        else:
            P = (cx, cy - R)
            S = (cx, cy - r_orb)
            p_lbl, s_lbl = "P'", "S'"
            p_dx, p_dy, p_anc = 9, -7, "start"
            s_dx, s_dy, s_anc = 18, 4, "start"
            sat_ang = 0

        # Widok z góry nad biegunem planety: okrągłe równoleżniki i promienie południków
        b += [
            f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r_orb:.1f}" fill="none" stroke="{_Q_MUTED}" stroke-width="1.4" stroke-dasharray="6 4"/>',
        ]
        if i == 1:
            # Ślad przesunięcia o 90° względem położenia z t = 0
            b += [
                _qln(cx, cy, cx + r_orb, cy, _Q_GRID, 1.1, dash="3 3"),
                _qarc(cx, cy, 58, 0, 90, _Q_MUTED, 1.1, dash="3 2"),
                _qtxt(cx + 46, cy - 42, "90°", "start", 9.6, _Q_MUTED, "bold"),
            ]

        # Planeta widziana z bieguna
        b += [
            f'<circle class="q-star-fill" cx="{cx:.1f}" cy="{cy:.1f}" r="{R:.1f}" fill="url(#{p}-sphere)" stroke="{_Q_INK}" stroke-width="1.6"/>',
            f'<circle class="q-ghost-faint" cx="{cx:.1f}" cy="{cy:.1f}" r="{R * 0.56:.1f}" fill="none" stroke="{_Q_MUTED}" stroke-width="0.9"/>',
            _qln(cx - R, cy, cx + R, cy, _Q_GRID, 0.9),
            _qln(cx, cy - R, cx, cy + R, _Q_GRID, 0.9),
            # Linia promienia łącząca środek O, punkt P i satelitę S
            _qln(cx, cy, S[0], S[1], _QB, 1.6, dash="5 3", cls="q-construct q-dash"),
            f'<circle class="q-solid" cx="{cx:.1f}" cy="{cy:.1f}" r="3.0" fill="{_Q_INK}"/>',
            _qtxt(cx - 8, cy + 15, "O", "end", 10.2, _Q_INK, "bold"),

            # Strzałka obrotu planety i obiegu satelity (ten sam zwrot: CCW!)
            _qarc(cx, cy, R + 12, 198, 266, _QO, 2.0, cls="q-accent", arrow_end=True, prefix=p),
            _qarc(cx, cy, r_orb + 11, 108, 160, _QB, 2.0, cls="q-construct", arrow_end=True, prefix=p),

            # Punkt P na powierzchni (nadajnik/antena) i satelita S
            f'<circle class="q-solid" cx="{P[0]:.1f}" cy="{P[1]:.1f}" r="4.6" fill="{_QO}" stroke="{_Q_PAPER}" stroke-width="1.2"/>',
            _qtxt(P[0] + p_dx, P[1] + p_dy, p_lbl, p_anc, 11.4, _QO, "bold", "q-accent-text"),
            _qsat(S[0], S[1], sat_ang),
            _qtxt(S[0] + s_dx, S[1] + s_dy, s_lbl, s_anc, 11.8, _Q_INK, "bold"),
        ]

    b += [
        _qcard(10, 308, 610, 40, _QF, _Q_FRAME, 1.0),
        _qtxt(315, 326, "Orbita geostacjonarna:  T = T_planety   ·   orbita kołowa nad równikiem   ·   ten sam zwrot obiegu", "middle", 9.6, _QB, "bold", "q-construct-text"),
        _qtxt(315, 341, "P i S stale leżą na jednym promieniu (widok w płaszczyźnie równika, bez zachowania skali).", "middle", 8.6, _Q_MUTED),
    ]
    return _qsvg(p, 630, 358, "Orbita geostacjonarna: położenie P i S w chwili t = 0 oraz P' i S' po czasie T/4", b)


def f_energia():
    a = Axes(80, 320, 460, 280, (1, 5), (-1, 0.6))
    b = [a.draw([1, 2, 3, 4, 5], [-1, -0.5, 0, 0.5], "r/R", "E / (GMm/R)"), seg(a, (1, 0), (5, 0), INK, 1.2, dash="6 4")]
    xs = [1 + k * 0.04 for k in range(101)]
    for f, c, name, xl, cls_l, cls_t in (
        (lambda x: -1 / x, RED, "E_p", 4.4, "q-accent", "q-accent-text"),
        (lambda x: 1 / (2 * x), GREEN, "E_k", 4.4, "q-dash", "q-construct-text"),
        (lambda x: -1 / (2 * x), ACC, "E", 4.4, "q-dash-dot", "q-construct-text"),
    ):
        b += [qpoly([a.p(x, f(x)) for x in xs], c, 2.4, cls=cls_l),
              qlab(a, xl, f(xl), name, "start", 14, c, True, dy=22 if name == "E_p" else -8, cls=cls_t)]
    for x in (1, 2, 4):
        b += [qdot(*a.p(x, -1 / x), 4.5, RED, cls="q-solid")]
    return dual(svg(600, 350, "".join(b)))


def f_przeciazenie():
    return None


# ---------- Temat 2 ----------

def ellipse_axes(x0=30, y0=300, w=520, h=260):
    return Axes(x0, y0, w, h, (-6.2, 6.2), (-5.2, 5.2))


def f_elipsa():
    p = "gel"
    # Elipsa: a = 5, b = 4, c = 3 (skala jednakowa w obu osiach: 29 px/jedn.)
    cx, cy = 208.0, 168.0
    unit = 29.0
    rx, ry = 5 * unit, 4 * unit
    P = (cx - 5 * unit, cy)
    A = (cx + 5 * unit, cy)
    B = (cx, cy - 4 * unit)
    F = (cx - 3 * unit, cy)
    F2 = (cx + 3 * unit, cy)
    y_rp = cy + 36.0
    y_ra = cy + 62.0
    y_a = cy + ry + 26.0
    y_c = cy + ry + 52.0

    b = [
        _qpanel(10, 10, 396, 356, "(a) Elipsa orbity: półosie a = 5, b = 4, ogniska F i F'"),
        _qpanel(420, 10, 200, 356, "(b) Parametry Keplera"),

        # Osie wielka i mała
        _qln(P[0] - 18, cy, A[0] + 18, cy, _Q_GRID, 1.1),
        _qln(cx, cy - ry - 14, cx, cy + ry + 14, _Q_GRID, 1.1),

        # Elipsa
        f'<ellipse class="q-fill" cx="{cx:.1f}" cy="{cy:.1f}" rx="{rx:.1f}" ry="{ry:.1f}" fill="{_QF}" opacity="0.32" stroke="none"/>',
        f'<ellipse cx="{cx:.1f}" cy="{cy:.1f}" rx="{rx:.1f}" ry="{ry:.1f}" fill="none" stroke="{_Q_INK}" stroke-width="2.1"/>',

        # Półoś mała b = 4
        _qln(cx, cy, B[0], B[1], _QB, 2.2, cls="q-construct"),
        _qtxt(cx + 8, cy - ry * 0.50, "b = 4", "start", 10.2, _QB, "bold", "q-construct-text"),
        _qright_angle(cx, cy, (1, 0), (0, -1), 8, _Q_MUTED, 1.0),

        # Gwiazda w ognisku F, puste ognisko F', środek O
        _qstar_svg(F[0], F[1], 11.5),
        _qtxt(F[0], F[1] - 18, "F", "middle", 11.8, _Q_INK, "bold"),
        f'<circle class="q-star-fill" cx="{F2[0]:.1f}" cy="{F2[1]:.1f}" r="4.5" fill="{_Q_PAPER}" stroke="{_Q_INK}" stroke-width="1.4"/>',
        _qtxt(F2[0], F2[1] - 12, "F' (puste)", "middle", 9.0, _Q_MUTED),
        f'<circle class="q-solid" cx="{cx:.1f}" cy="{cy:.1f}" r="3.4" fill="{_Q_INK}"/>',
        _qtxt(cx + 8, cy + 14, "O", "start", 10.8, _Q_INK, "bold"),

        # Punkty P (perycentrum), A (apocentrum), B
        f'<circle class="q-solid" cx="{P[0]:.1f}" cy="{P[1]:.1f}" r="5.0" fill="{_QO}" stroke="{_Q_PAPER}" stroke-width="1.2"/>',
        _qtxt(P[0] - 8, P[1] - 10, "P", "end", 12.0, _QO, "bold", "q-accent-text"),
        f'<circle class="q-solid" cx="{A[0]:.1f}" cy="{A[1]:.1f}" r="5.0" fill="{_QB}" stroke="{_Q_PAPER}" stroke-width="1.2"/>',
        _qtxt(A[0] + 8, A[1] - 10, "A", "start", 12.0, _QB, "bold", "q-construct-text"),
        f'<circle class="q-solid" cx="{B[0]:.1f}" cy="{B[1]:.1f}" r="4.2" fill="{_Q_INK}"/>',
        _qtxt(B[0] + 8, B[1] - 4, "B", "start", 11.0, _Q_INK, "bold"),

        # Wymiary wewnątrz elipsy: r_P = 2 i r_A = 8
        _qln(P[0], cy + 6, P[0], y_rp + 6, _Q_MUTED, 0.8, dash="2 2"),
        _qln(F[0], cy + 12, F[0], y_ra + 6, _Q_MUTED, 0.8, dash="2 2"),
        _qln(A[0], cy + 6, A[0], y_ra + 6, _Q_MUTED, 0.8, dash="2 2"),
        _qdim_h(P[0], F[0], y_rp, "r_P = 2", p, _QO, "q-accent", "q-accent-text", -6, 9.0),
        _qdim_h(F[0], A[0], y_ra, "r_A = 8", p, _QB, "q-construct", "q-construct-text", -6, 9.6),

        # Wymiary pod elipsą: a = 5, a = 5 oraz c = 3
        _qln(P[0], cy + 6, P[0], y_a + 6, _Q_MUTED, 0.7, dash="2 2"),
        _qln(cx, cy + ry + 6, cx, y_c + 6, _Q_MUTED, 0.7, dash="2 2"),
        _qln(F[0], y_ra + 6, F[0], y_c + 6, _Q_MUTED, 0.7, dash="2 2"),
        _qln(A[0], y_ra + 6, A[0], y_a + 6, _Q_MUTED, 0.7, dash="2 2"),
        _qdim_h(P[0], cx, y_a, "a = 5", p, _Q_INK, "", "", -6, 9.6),
        _qdim_h(cx, A[0], y_a, "a = 5", p, _Q_INK, "", "", -6, 9.6),
        _qdim_h(F[0], cx, y_c, "c = 3", p, _QG, "q-construct", "q-construct-text", 14, 9.6),

        # --- Panel (b): wzory ---
        _qtxt(436, 58, "Półosie i ognisko:", "start", 9.2, _Q_MUTED, "bold"),
        _qtxt(436, 78, "a = 5   ·   b = 4", "start", 10.2, _Q_INK, "bold"),
        _qtxt(436, 99, "c = √(a² − b²) = 3", "start", 10.2, _QG, "bold", "q-construct-text"),
        _qbadge(434, 112, 172, 28, "e = c / a = 0,6", _QF, _QB, _QB, "q-construct-text", 10.4),

        _qln(436, 158, 604, 158, _Q_FRAME, 1.0),
        _qtxt(436, 180, "Odległości od ogniska F:", "start", 9.2, _Q_MUTED, "bold"),
        _qcard(434, 190, 172, 54, _QW, _QO, 1.0),
        _qtxt(446, 212, "r_P = a − c = 2  (najbliżej)", "start", 9.6, _QO, "bold", "q-accent-text"),
        _qtxt(446, 232, "r_A = a + c = 8  (najdalej)", "start", 9.6, _QB, "bold", "q-construct-text"),

        _qtxt(436, 272, "Suma (długość osi wielkiej):", "start", 9.0, _Q_MUTED, "bold"),
        _qbadge(434, 282, 172, 30, "r_P + r_A = 2a = 10", _QGF, _QG, _QG, "q-construct-text", 10.4),

        _qtxt(520, 336, "Gwiazda leży w F, nie w środku O.", "middle", 8.6, _Q_MUTED),
    ]
    return _qsvg(p, 630, 376, "Elipsa o półosiach a = 5, b = 4, ogniskach F i F' (c = 3) oraz rP = 2 i rA = 8", b)


def kepler_point(E):
    return (-5 * math.cos(E), 4 * math.sin(E))


def solve_E(M, e=0.6):
    E = M
    for _ in range(50):
        E -= (E - e * math.sin(E) - M) / (1 - e * math.cos(E))
    return E


def f_moment_pedu():
    p = "gmp"
    # Dwa identyczne pola widoku elipsy (a = 5, b = 4, F = (-3, 0))
    # Panel (a): Q = (0, 4), r = Q - F = (3, 4), v poziomo w lewo
    a1 = _QPlotBox(28, 286, 276, 236, (-6.2, 6.2), (-4.6, 6.0))
    Q, F = (0, 4), (-3, 0)
    k = 1.65
    v_end = (Q[0] - 2.0 * k, Q[1])
    tip_perp = (Q[0] - 1.28 * k, Q[1] + 0.96 * k)  # składowa prostopadła do r (u_⊥ = (-0.8, 0.6))
    f_end = (-0.96, 2.72)  # długość ~1.6 w stronę F
    qp, fp = a1.p(*Q), a1.p(*F)
    vp, tp, fep = a1.p(*v_end), a1.p(*tip_perp), a1.p(*f_end)

    # Kąt prosty między (tip_perp -> Q) oraz (tip_perp -> v_end) w ekranie
    dx1, dy1 = qp[0] - tp[0], qp[1] - tp[1]
    l1 = math.hypot(dx1, dy1)
    dx2, dy2 = vp[0] - tp[0], vp[1] - tp[1]
    l2 = math.hypot(dx2, dy2)

    rx1 = 5 * (a1.w / 12.4)
    ry1 = 4 * (a1.h / 10.6)
    cx1, cy1 = a1.p(0, 0)

    # Panel (b): II prawo Keplera — dokładnie równe pola w równych czasach (ΔM = 0,28 rad)
    a2 = _QPlotBox(332, 286, 276, 236, (-6.2, 6.2), (-4.6, 6.0))
    rx2 = 5 * (a2.w / 12.4)
    ry2 = 4 * (a2.h / 10.6)
    cx2, cy2 = a2.p(0, 0)
    fp2 = a2.p(*F)
    Pp2, Ap2 = a2.p(-5, 0), a2.p(5, 0)

    sectors = []
    for M0, M1 in ((-0.14, 0.14), (math.pi - 0.14, math.pi + 0.14)):
        pts = [fp2] + [a2.p(*kepler_point(solve_E(M0 + (M1 - M0) * j / 32))) for j in range(33)]
        pts_s = " ".join(f"{x:.1f},{y:.1f}" for x, y in pts)
        sectors.append(
            f'<polygon class="q-drg-hatch" points="{pts_s}" fill="#DCE8F0" stroke="{_QB}" stroke-width="1.35" stroke-linejoin="round"/>'
        )

    b = [
        _qpanel(10, 10, 306, 300, "(a) Rozkład prędkości w punkcie Q"),
        _qpanel(324, 10, 306, 300, "(b) II prawo Keplera — równe pola"),

        # --- Panel (a) ---
        f'<ellipse cx="{cx1:.1f}" cy="{cy1:.1f}" rx="{rx1:.1f}" ry="{ry1:.1f}" fill="none" stroke="{_Q_INK}" stroke-width="1.9"/>',
        _qln(fp[0], fp[1], qp[0], qp[1], _Q_MUTED, 1.35, dash="5 3"),
        _qtxt((fp[0] + qp[0]) / 2 - 12, (fp[1] + qp[1]) / 2 + 2, "r", "end", 11.4, _Q_INK, "bold", italic=True),

        # Siła F skierowana ku gwieździe
        _qln(qp[0], qp[1], fep[0], fep[1], _QO, 2.5, cls="q-accent", arrow="end", prefix=p),
        _qtxt(fep[0] + 8, fep[1] + 6, "F", "start", 11.4, _QO, "bold", "q-accent-text", italic=True),

        # Składowe prędkości: v_⊥ (od Q do tp) i v_r (od tp do vp, czyli wzdłuż -r)
        _qright_angle(tp[0], tp[1], (dx1 / l1, dy1 / l1), (dx2 / l2, dy2 / l2), 7.5, _QG, 1.15),
        _qln(qp[0], qp[1], tp[0], tp[1], _QG, 2.0, dash="4 3", cls="q-construct q-dash", arrow="end", prefix=p),
        _qln(tp[0], tp[1], vp[0], vp[1], _QG, 2.0, dash="4 3", cls="q-construct q-dash", arrow="end", prefix=p),
        _qtxt((qp[0] + tp[0]) / 2 + 7, (qp[1] + tp[1]) / 2 - 12, "v_{⊥}", "start", 10.6, _QG, "bold", "q-construct-text", italic=True),
        _qtxt((tp[0] + vp[0]) / 2 - 11, (tp[1] + vp[1]) / 2 - 4, "v_r", "end", 10.6, _QG, "bold", "q-construct-text", italic=True),

        # Wektor prędkości całkowitej v (poziomy w lewo)
        _qln(qp[0], qp[1], vp[0], vp[1], _QB, 2.8, cls="q-construct", arrow="end", prefix=p),
        _qtxt(vp[0] - 8, vp[1] + 4, "v", "end", 12.2, _QB, "bold", "q-construct-text", italic=True),

        # Gwiazda F i ciało Q
        _qstar_svg(fp[0], fp[1], 10.5),
        _qtxt(fp[0], fp[1] + 22, "F", "middle", 10.8, _Q_INK, "bold"),
        f'<circle class="q-solid" cx="{qp[0]:.1f}" cy="{qp[1]:.1f}" r="4.8" fill="{_Q_INK}"/>',
        _qtxt(qp[0] + 10, qp[1] - 8, "Q", "start", 11.4, _Q_INK, "bold"),

        _qtxt(163, 294, "v_r zmienia |v|  ·  v_{⊥} daje moment pędu L = m·r·v_{⊥}", "middle", 8.6, _Q_MUTED),

        # --- Panel (b) ---
        f'<ellipse cx="{cx2:.1f}" cy="{cy2:.1f}" rx="{rx2:.1f}" ry="{ry2:.1f}" fill="none" stroke="{_Q_INK}" stroke-width="1.9"/>',
        *sectors,
        _qstar_svg(fp2[0], fp2[1], 10.5),
        _qtxt(fp2[0], fp2[1] + 22, "F", "middle", 10.8, _Q_INK, "bold"),
        f'<circle class="q-solid" cx="{Pp2[0]:.1f}" cy="{Pp2[1]:.1f}" r="4.2" fill="{_QO}"/>',
        _qtxt(Pp2[0] - 8, Pp2[1] + 4, "P", "end", 11.0, _QO, "bold", "q-accent-text"),
        f'<circle class="q-solid" cx="{Ap2[0]:.1f}" cy="{Ap2[1]:.1f}" r="4.2" fill="{_QB}"/>',
        _qtxt(Ap2[0] + 8, Ap2[1] + 4, "A", "start", 11.0, _QB, "bold", "q-construct-text"),
        _qtxt(a2.p(-3.2, 2.0)[0], a2.p(-3.2, 2.0)[1], "ΔA_P", "start", 9.6, _QB, "bold", "q-construct-text"),
        _qln(a2.p(-3.25, 1.7)[0], a2.p(-3.25, 1.7)[1], a2.p(-4.0, 0.45)[0], a2.p(-4.0, 0.45)[1], _Q_MUTED, 0.9, dash="2 2"),
        _qtxt((fp2[0] + Ap2[0]) / 2 + 12, fp2[1] - 26, "ΔA_A", "middle", 9.6, _QB, "bold", "q-construct-text"),
        _qtxt(477, 294, "ΔA_P = ΔA_A  w jednakowych czasach Δt", "middle", 9.0, _QB, "bold", "q-construct-text"),

        # Wspólny pasek podsumowania na dole
        _qcard(10, 320, 620, 36, _QF, _Q_FRAME, 1.0),
        _qtxt(320, 342, "L = m·r·v·sin φ = m·r·v_{⊥} = const   ·   ΔA / Δt = L / (2m) = const   ·   v_P > v_A", "middle", 9.8, _Q_INK, "bold"),
    ]
    return _qsvg(p, 640, 366, "Moment pędu na elipsie: rozkład prędkości w punkcie Q i równe pola Keplera", b)


def f_energia_elipsy():
    a = Axes(30, 352, 400, 332, (-6.5, 6.5), (-5.4, 5.4))
    F = (-3, 0)
    b = [ell(a, 0, 0, 5, 4, INK, 2), qstar(a, *F), lab(a, *F, "F", "middle", 13, weight="bold", dy=22)]
    for Q, name, v in (((0, 4), "Q", (-2, 4)), ((0, -4), "Q'", (2, -4))):
        d = (F[0] - Q[0], F[1] - Q[1]); L = math.hypot(*d)
        b += [seg(a, F, Q, INK, 1.2, dash="5 4"), dot(*a.p(*Q), 5), lab(a, *Q, name, "start", 14, weight="bold", dx=6, dy=-8 if Q[1] > 0 else 22),
              qvec(a, Q, v, ACC, 2.6, cls="q-accent"), qvec(a, Q, (Q[0] + 1.2 * d[0] / L, Q[1] + 1.2 * d[1] / L), RED, 2.2, cls="q-accent")]
    b += [lab(a, -1.5, 2.0, "r_Q = 5", "end", 12, dx=-6), lab(a, -1.5, -2.0, "r_{Q'} = 5", "end", 12, dx=-6, dy=10),
          dot(*a.p(-5, 0), 4.5), dot(*a.p(5, 0), 4.5), lab(a, -5, 0, "P", "end", 14, weight="bold", dx=-8, dy=5), lab(a, 5, 0, "A", "start", 14, weight="bold", dx=8, dy=5),
          qlab(a, -2, 4, "v", "end", 13, ACC, True, dx=-6, dy=5, cls="q-accent-text"),
          qlab(a, 2, -4, "v", "start", 13, ACC, True, dx=6, dy=5, cls="q-accent-text")]
    return dual(svg(460, 370, "".join(b)))


# ---------- Temat 3 ----------

def f_skala_przestrzeni():
    b = []
    sets = ({"A": (-2, -1), "B": (1, -1), "C": (-1, 2), "D": (2, 2)}, {"A'": (-4, -2), "B'": (2, -2), "C'": (-2, 4), "D'": (4, 4)})
    for i, pts in enumerate(sets):
        a = Axes(30 + i * 340, 310, 280, 280, (-6, 6), (-6, 6))
        b += [panel_title(20 + i * 340, 24, "chwila t" if i == 0 else "chwila t'")]
        for x in range(-6, 7, 2):
            b += [seg(a, (x, -6), (x, 6), GRID, 1), seg(a, (-6, x), (6, x), GRID, 1)]
        k = list(pts)
        b += [qseg(a, pts[k[0]], pts[k[1]], ACC, 1.6, dash="6 4", cls="q-accent"),
              qseg(a, pts[k[2]], pts[k[3]], ACC, 1.6, dash="6 4", cls="q-accent")]
        for n, p in pts.items():
            b += [dot(*a.p(*p), 5.5), lab(a, *p, n, "start", 13, weight="bold", dx=6, dy=-6)]
        mid = ((pts[k[0]][0] + pts[k[1]][0]) / 2, pts[k[0]][1])
        b += [qlab(a, *mid, "s(t)" if i == 0 else "s(t') = 2s(t)", size=13, c=ACC, dy=20, cls="q-accent-text")]
    return dual(svg(680, 330, "".join(b)))


def f_hubble():
    a = Axes(90, 300, 460, 260, (0, 150), (0, 10000))
    b = [a.draw(range(0, 151, 25), range(0, 10001, 2000), "d [Mpc]", "v [km/s]"), qpoly([a.p(0, 0), a.p(150, 9000)], ACC, 2.6, cls="q-construct"),
         qlab(a, 120, 7200, "v = Hd, H = 60 km/(s·Mpc)", "end", 13, ACC, dy=-14, cls="q-construct-text")]
    for x in (50, 100, 150):
        b += [qdot(*a.p(x, 60 * x), 4, ACC, cls="q-solid")]
    px_m, py_m = a.p(100, 6100)
    b += [f'<circle class="q-star-fill" cx="{px_m:.1f}" cy="{py_m:.1f}" r="5.5" fill="{RED}" stroke="{INK}" stroke-width="1.2"/>',
          qlab(a, 100, 6100, "pomiar (100 Mpc; 6100 km/s)", "start", 12, RED, dx=12, dy=20, cls="q-accent-text")]
    return dual(svg(640, 330, "".join(b)))


def spectrum_bar(x0, y0, w, h, lo, hi, lines_nm, step):
    out = [rect(x0, y0, w, h, "#F4F0E7", INK, 1.2)]
    p = lambda lam: x0 + (lam - lo) / (hi - lo) * w
    for lam in range(lo, hi + 1, step):
        out += [line(p(lam), y0 + h, p(lam), y0 + h + 5, INK, 1)]
    for lam in lines_nm:
        out += [line(p(lam), y0 + 3, p(lam), y0 + h - 3, INK, 3)]
    return "".join(out), p


def f_widmo():
    x0, w = 60, 520
    top, p = qspectrum_bar(x0, 50, w, 46, 380, 700, (400, 480, 560), 20)
    bot, _ = qspectrum_bar(x0, 170, w, 46, 380, 700, (440, 528, 616), 20)
    b = [top, bot, text(x0 - 8, 78, "λ_emit", "end", 13), text(x0 - 8, 198, "λ_obs", "end", 13)]
    for l1, l2 in ((400, 440), (480, 528), (560, 616)):
        b += [qline(p(l1), 96, p(l2), 170, ACC, 1.4, dash="5 4", cls="q-accent"), text(p(l1), 40, f"{l1}", size=11), text(p(l2), 236, f"{l2}", size=11)]
    b += [text(x0 + w, 262, "λ [nm]", "end", 13)]
    for lam in range(380, 701, 40):
        b += [text(p(lam), 116, str(lam), size=10, c="#6E685E")]
    return dual(svg(620, 275, "".join(b)))


# ---------- Wiązki fizLOGOS ----------

def g01():
    a = Axes(30, 330, 320, 320, (-10, 10), (-10, 10))
    b = [ell(a, 0, 0, 4, 4, INK, 1.6), ell(a, 0, 0, 8, 8, INK, 1.6, dash="7 4"), body(a, 0, 0, 2), dot(*a.p(0, 0), 3.5),
         lab(a, -2.8, 2.8, "A", "end", 14, weight="bold", dx=-2), lab(a, -5.7, 5.7, "B", "end", 14, weight="bold", dx=-2),
         dot(*a.p(4, 0), 6), lab(a, 4, 0, "S", "start", 14, weight="bold", dx=8, dy=18),
         vec(a, (4, 0), (4, 2.6), ACC, 2.6), lab(a, 4, 2.6, "v_A", "start", 14, ACC, True, dx=6, dy=4),
         vec(a, (4, 0), (2.7, 0), GREEN, 2.4), lab(a, 3.1, 0, "a_d", "middle", 13, GREEN, True, dy=24)]
    for ang, r, name in ((225, 2, "R"), (270, 4, "r_A"), (315, 8, "r_B")):
        c, s = math.cos(math.radians(ang)), math.sin(math.radians(ang))
        b += [vec(a, (0, 0), (r * c, r * s), INK, 1.3), lab(a, r * c, r * s, name, "start" if c > 0.1 else "end", 13, italic=True, dx=6 if c > 0.1 else -6, dy=6)]
    b += [text(370, 120, "R = 2000 km", "start", 13), text(370, 146, "r_A = 4000 km", "start", 13), text(370, 172, "r_B = 8000 km", "start", 13), text(370, 198, "v_A = 4 km/s", "start", 13, ACC)]
    return svg(520, 345, "".join(b))


def g02():
    a = Axes(30, 440, 560, 403, (-12.5, 12.5), (-9, 9))
    F = (-6, 0)
    b = [ell(a, 0, 0, 10, 8, INK, 2), seg(a, (-10, 0), (10, 0), GRID, 1.2), ell(a, *F, 2.5, 2.5, ACC, 1.6, dash="6 4"),
         body(a, *F, 1.5), dot(*a.p(*F), 3), dot(*a.p(0, 0), 3.5), lab(a, 0, 0, "O", "start", 13, dx=5, dy=-6),
         dot(*a.p(-10, 0), 5.5), dot(*a.p(10, 0), 5.5),
         lab(a, -10, 0, "P", "end", 15, weight="bold", dx=-8, dy=5), lab(a, 10, 0, "A", "start", 15, weight="bold", dx=8, dy=5),
         vec(a, (-10, 0), (-10, 3.2), ACC, 2.6), lab(a, -10, 3.2, "v_P", "middle", 14, ACC, True, dy=-10),
         lab(a, -6, -2.5, "orbita kołowa, r = 2500 km", "middle", 12, ACC, dy=20)]
    def dim(x0, x1, y, t):
        (p0, q), (p1, _) = a.p(x0, y), a.p(x1, y)
        return hdim(p0, p1, q, t, size=12)
    b += [dim(-10, 0, -8.6, "a = 10 000 km"), dim(-6, 0, 1.4, "c = ae"), text(590, 30, "e = 0,60", "end", 14), text(590, 54, "v_P = 4 km/s", "end", 14, ACC)]
    return svg(620, 460, "".join(b))


def g03():
    a = Axes(60, 250, 330, 182, (0, 100), (0, 55))
    pts = {"K": (0, 0), "L": (30, 40), "M": (90, 40)}
    b = [panel_title(20, 24, "A · położenia [Mpc]"), a.draw([0, 30, 60, 90], [0, 20, 40], "x", "y"),
         seg(a, pts["K"], pts["L"], INK, 1.2, dash="5 4"), seg(a, pts["L"], pts["M"], INK, 1.2, dash="5 4"),
         vec(a, pts["L"], (36, 48), ACC, 2.4), lab(a, 36, 48, "v_L", "start", 13, ACC, True, dx=4)]
    for n, q in pts.items():
        b += [dot(*a.p(*q), 6), lab(a, *q, n, "end" if n == "K" else "middle", 14, weight="bold", dx=-8 if n == "K" else 0, dy=-8 if n == "K" else 22)]
    x0, w = 470, 300
    bar, p = spectrum_bar(x0, 90, w, 46, 490, 510, (505,), 5)
    b += [panel_title(450, 24, "B · źródło N"), bar, line(p(500), 92, p(500), 134, "#9E9587", 3, dash="4 3"),
          text(p(500), 80, "500", size=12, c="#6E685E"), text(p(505), 80, "505", size=12), text(x0 + w, 168, "λ [nm]", "end", 12)]
    for lam in (490, 495, 500, 505, 510):
        b += [text(p(lam), 152, str(lam), size=10, c="#6E685E")]
    b += [text(x0, 200, "szara: λ_emit, czarna: λ_obs", "start", 12)]
    return svg(800, 290, "".join(b))


# ---------- Ruch na planszach (SMIL) ----------

TAU = 2 * math.pi
_HINT = "#6E685E"


def _anim(attr, f, dur, n=72):
    values = ";".join(f(i / n) for i in range(n + 1))
    return f'<animate class="fig-motion" attributeName="{attr}" values="{values}" dur="{dur}s" repeatCount="indefinite"/>'


def _spin(cx, cy, start, dur):
    """Pełny obrót przeciwnie do wskazówek zegara."""
    return (f'<animateTransform class="fig-motion" attributeName="transform" type="rotate" '
            f'values="{-start} {cx} {cy};{-start - 360} {cx} {cy}" dur="{dur}s" repeatCount="indefinite"/>')


def _dot(xf, yf, dur, c, r=6.0, n=72):
    return (f'<circle class="fig-motion" cx="{xf(0):.1f}" cy="{yf(0):.1f}" r="{r}" fill="{c}" stroke="#FFFFFF" stroke-width="1.6">'
            + _anim("cx", lambda s: f"{xf(s):.1f}", dur, n) + _anim("cy", lambda s: f"{yf(s):.1f}", dur, n) + "</circle>")


def _seg(p0, p1, dur, c, w=1.4, dash="", arrow_end=False, n=72):
    """Odcinek o ruchomych końcach: p0(faza), p1(faza) w pikselach."""
    extra = (f' stroke-dasharray="{dash}"' if dash else "") + (' marker-end="url(#ar)"' if arrow_end else "")
    out = f'<line class="fig-motion" x1="{p0(0)[0]:.1f}" y1="{p0(0)[1]:.1f}" x2="{p1(0)[0]:.1f}" y2="{p1(0)[1]:.1f}" stroke="{c}" stroke-width="{w}"{extra}>'
    for attr, f, k in (("x1", p0, 0), ("y1", p0, 1), ("x2", p1, 0), ("y2", p1, 1)):
        out += _anim(attr, lambda s, f=f, k=k: f"{f(s)[k]:.1f}", dur, n)
    return out + "</line>"


def _close(src, extra):
    head, tail = src.rsplit("</svg>", 1)
    return head + extra + "</svg>" + tail


def _orbit(s):
    """Punkt elipsy a = 5, b = 4 w chwili s·T (II prawo Keplera), obieg przeciwny do zegara."""
    x, y = kepler_point(solve_E(TAU * s))
    return x, -y


def _ramp(s, end=0.7):
    return min(1.0, s / end)


def m_sila(src):
    out = []
    for x0, x1 in ((92, 170), (324, 246)):
        out.append(f'<line class="fig-motion" x1="{x0}" y1="122" x2="{x1}" y2="122" stroke="{_QO}" stroke-width="10" stroke-linecap="round" opacity="0.1">'
                   '<animate attributeName="opacity" values="0;0.36;0" dur="1.8s" repeatCount="indefinite"/></line>')
    return _close(src, "".join(out))


def m_pole(src):
    """Swobodny spadek z 3R do R: punkty przyspieszają jak γ ∝ 1/r²; ten sam r na wykresie."""
    a = Axes(30, 300, 280, 280, (-3.6, 3.6), (-3.6, 3.6))
    g = Axes(400, 270, 260, 220, (1, 4.4), (0, 1))
    end = math.acos(-1 / 3)
    t_end = end + math.sin(end)

    def radius(s):
        lo, hi = 0.0, end
        for _ in range(40):
            mid = (lo + hi) / 2
            lo, hi = (mid, hi) if mid + math.sin(mid) < s * t_end else (lo, mid)
        return 1.5 * (1 + math.cos(lo))

    out = []
    for c, d in ((1, 0), (0, 1), (-1, 0), (0, -1)):
        out.append(_dot(lambda s, c=c, d=d: a.p(radius(s) * c, radius(s) * d)[0],
                        lambda s, c=c, d=d: a.p(radius(s) * c, radius(s) * d)[1], 3.0, GREEN, 5.5))
    out.append(_dot(lambda s: g.p(radius(s), 0)[0], lambda s: g.p(1, 1 / radius(s) ** 2)[1], 3.0, RED, 6.5))
    return _close(src, "".join(out))


def m_orbita(src):
    ghost = ('<g class="fig-motion" opacity="0.6">'
             + arrow(300, 184, 300, 126, _QB, 2.4) + arrow(300, 184, 244, 184, _QO, 2.4)
             + f'<circle cx="300" cy="184" r="8" fill="{_QB}"/>' + _spin(172, 184, 0, 8) + "</g>")
    return _close(src, ghost)


def m_geo(src):
    out = []
    for cx, start in ((159, 0), (471, 90)):
        out.append(f'<g class="fig-motion" opacity="0.6" transform="rotate({-start} {cx} 162)">'
                   f'<line x1="{cx}" y1="162" x2="{cx + 104}" y2="162" stroke="{_QO}" stroke-width="2.4"/>'
                   f'<circle cx="{cx + 34}" cy="162" r="6" fill="{_QO}"/><circle cx="{cx + 104}" cy="162" r="8" fill="{_QB}"/>'
                   + _spin(cx, 162, start, 8) + "</g>")
    return _close(src, "".join(out))


def m_energia(src):
    a = Axes(80, 320, 460, 280, (1, 5), (-1, 0.6))
    dur = 8.0
    r = lambda s: 3 - 2 * math.cos(TAU * s)  # noqa: E731
    xf = lambda s: a.p(r(s), 0)[0]  # noqa: E731
    out = [_seg(lambda s: a.p(r(s), -1), lambda s: a.p(r(s), 0.6), dur, _HINT, 1.3, "3 3")]
    for f, c in ((lambda x: -1 / x, RED), (lambda x: 1 / (2 * x), GREEN), (lambda x: -1 / (2 * x), ACC)):
        out.append(_dot(xf, lambda s, f=f: a.p(1, f(r(s)))[1], dur, c))
    return _close(src, "".join(out))


def m_elipsa(src):
    px = lambda s: (208 + 29 * _orbit(s)[0], 168 - 29 * _orbit(s)[1])  # noqa: E731
    out = [_seg(lambda s: (121, 168), px, 7, _QO, 1.6, "5 3"),
           _dot(lambda s: px(s)[0], lambda s: px(s)[1], 7, _QB, 7.0)]
    return _close(src, "".join(out))


def m_moment(src):
    """Panel (b): wycinek zakreślany w stałym czasie Δt — zmienia kształt, pole zostaje."""
    a2 = _QPlotBox(332, 286, 276, 236, (-6.2, 6.2), (-4.6, 6.0))
    dur = 8.0

    def pts(s):
        ring = [a2.p(-3, 0)] + [a2.p(*_orbit(s + (j / 24 - 0.5) * 0.28 / TAU)) for j in range(25)]
        return " ".join(f"{x:.1f},{y:.1f}" for x, y in ring)

    sector = (f'<polygon class="fig-motion" points="{pts(0.25)}" fill="{_QO}" fill-opacity="0.32" stroke="{_QO}" stroke-width="1">'
              + _anim("points", pts, dur) + "</polygon>")
    return _close(src, sector + _dot(lambda s: a2.p(*_orbit(s))[0], lambda s: a2.p(*_orbit(s))[1], dur, _QO, 5.5))


def m_energia_elipsy(src):
    a = Axes(30, 352, 400, 332, (-6.5, 6.5), (-5.4, 5.4))
    dur, ds = 7.0, 1e-4
    pos = lambda s: a.p(*_orbit(s))  # noqa: E731

    def tip(s):  # długość strzałki proporcjonalna do v (w Q tyle, co na rysunku)
        (x0, y0), (x1, y1) = _orbit(s - ds), _orbit(s + ds)
        x, y = _orbit(s)
        k = 0.4 / (2 * ds * TAU)
        return a.p(x + (x1 - x0) * k, y + (y1 - y0) * k)

    out = [_seg(lambda s: a.p(-3, 0), pos, dur, _HINT, 1.3, "4 3"),
           _seg(pos, tip, dur, ACC, 2.6, arrow_end=True),
           _dot(lambda s: pos(s)[0], lambda s: pos(s)[1], dur, ACC, 7.0)]
    return _close(src, "".join(out))


def m_skala(src):
    """Lewy panel: odległości rosną od 1× do 2× we wszystkich kierunkach."""
    a = Axes(30, 310, 280, 280, (-6, 6), (-6, 6))
    dur = 5.0
    f = lambda s: 1 + _ramp(s)  # noqa: E731
    pts = ((-2, -1), (1, -1), (-1, 2), (2, 2))
    at = [lambda s, x=x, y=y: a.p(x * f(s), y * f(s)) for x, y in pts]
    out = [_seg(at[0], at[1], dur, RED, 1.6, "6 4"), _seg(at[2], at[3], dur, RED, 1.6, "6 4")]
    out += [_dot(lambda s, q=q: q(s)[0], lambda s, q=q: q(s)[1], dur, RED, 5.0) for q in at]
    return _close(src, "".join(out))


def m_hubble(src):
    a = Axes(90, 300, 460, 260, (0, 150), (0, 10000))
    d = lambda s: 150 * _ramp(s, 0.85)  # noqa: E731
    here = lambda s: a.p(d(s), 60 * d(s))  # noqa: E731
    out = [_seg(lambda s: a.p(d(s), 0), here, 5, _HINT, 1.2, "3 3"),
           _seg(lambda s: a.p(0, 60 * d(s)), here, 5, _HINT, 1.2, "3 3"),
           _dot(lambda s: here(s)[0], lambda s: here(s)[1], 5, ACC, 6.0)]
    return _close(src, "".join(out))


def m_widmo(src):
    """Prążki przesuwają się od λ_emit do λ_obs = 1,1·λ_emit."""
    out = []
    for lam in (400, 480, 560):
        x = lambda s, lam=lam: 60 + (lam * (1 + 0.1 * _ramp(s)) - 380) / 320 * 520  # noqa: E731
        out.append(_seg(lambda s, x=x: (x(s), 173), lambda s, x=x: (x(s), 213), 4, RED, 4))
    return _close(src, "".join(out))


MOTION = {
    "g-sila-centralna": m_sila, "g-pole": m_pole, "g-orbita-kolowa": m_orbita, "g-geostacjonarna": m_geo,
    "g-energia": m_energia, "g-elipsa": m_elipsa, "g-moment-pedu": m_moment, "g-energia-elipsy": m_energia_elipsy,
    "g-skala-przestrzeni": m_skala, "g-hubble": m_hubble, "g-widmo": m_widmo,
}


def animated(key, src):
    return MOTION[key](src) if key in MOTION else src


FIGURES = {
    "g-sila-centralna": f_sila_centralna, "g-pole": f_pole, "g-orbita-kolowa": f_orbita_kolowa, "g-geostacjonarna": f_geostacjonarna,
    "g-energia": f_energia, "g-elipsa": f_elipsa, "g-moment-pedu": f_moment_pedu, "g-energia-elipsy": f_energia_elipsy,
    "g-skala-przestrzeni": f_skala_przestrzeni, "g-hubble": f_hubble, "g-widmo": f_widmo,
}
ASSETS = {"g01": g01, "g02": g02, "g03": g03}

if __name__ == "__main__":
    for key, fn in FIGURES.items():
        (ROOT / "src" / "figures" / f"{key}.svg").write_text(animated(key, fn()), encoding="utf8")
    for key, fn in ASSETS.items():
        (ROOT / "src" / "assets" / f"{key}.svg").write_text(fn(), encoding="utf8")
    print(len(FIGURES), "rysunków,", len(ASSETS), "ilustracji wiązek")
