"""Rysuje schematy SVG działu Grawitacja: wstępy (src/figures/g-*.svg) i wiązki fizLOGOS (src/assets/g0N.svg)."""
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from intro_figures import ACC, FILL, GREEN, GRID, INK, Axes, line, rect, svg, text  # noqa: E402
from mech_figures import RED, arc, arrow, dot, panel_title, poly, polygon  # noqa: E402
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

def f_sila_centralna():
    a = Axes(40, 150, 540, 130, (-1, 8), (-1.1, 1.1))
    b = [qbody(a, 0, 0, 0.7), qbody(a, 6, 0, 0.3), lab(a, 0, 0, "M", size=15, weight="bold", dy=30), lab(a, 6, 0.55, "m", size=15, weight="bold"),
         qvec(a, (0, 0), (1.5, 0), ACC, 2.6, cls="q-accent"), qlab(a, 1.0, 0.12, "F_m", "start", 14, ACC, True, dy=-14, cls="q-accent-text"),
         qvec(a, (6, 0), (4.5, 0), ACC, 2.6, cls="q-accent"), qlab(a, 4.6, 0.12, "F_M", "start", 14, ACC, True, dy=-14, cls="q-accent-text")]
    (x0, y0), (x1, _) = a.p(0, -0.95), a.p(6, -0.95)
    b += [hdim(x0, x1, y0, "r = 6 m")]
    return dual(svg(600, 170, "".join(b)))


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
    a = Axes(30, 310, 300, 300, (-3.6, 3.6), (-3.6, 3.6))
    b = [ell(a, 0, 0, 3, 3, GRID, 1.6, dash="6 4"), qbody(a, 0, 0, 1), dot(*a.p(0, 0), 3.5), lab(a, 0, 0, "O", "end", 13, weight="bold", dx=-6, dy=16),
         seg(a, (0, 0), (3, 0), INK, 1.2), lab(a, 1.25, 0, "r", size=14, italic=True, dy=18), seg(a, (0, 0), (0, 1), INK, 1.2),
         lab(a, 0, 0.5, "R", "start", 13, italic=True, dx=5),
         dot(*a.p(3, 0), 6, INK), lab(a, 3, 0, "S", "start", 14, weight="bold", dx=8, dy=20),
         qvec(a, (3, 0), (3, 2), ACC, 2.6, cls="q-accent"), qlab(a, 3, 2, "v", "start", 15, ACC, True, dx=6, cls="q-accent-text"),
         qvec(a, (3, 0.35), (1.4, 0.35), RED, 2.4, cls="q-accent"), qlab(a, 1.4, 0.35, "F_g", "end", 13, RED, True, dx=-4, dy=5, cls="q-accent-text"),
         qvec(a, (3, -0.35), (1.9, -0.35), GREEN, 2.4, cls="q-dash"), qlab(a, 1.9, -0.35, "a_d", "end", 13, GREEN, True, dx=-4, dy=8, cls="q-construct-text")]
    cx, cy = a.p(0, 0)
    b += [qarc(cx, cy, 3 * a.w / 7.2 + 14, 20, 70, ACC, 1.6, True, cls="q-construct")]
    return dual(svg(360, 330, "".join(b)))


def f_geostacjonarna():
    b = []
    for i, (P, S) in enumerate((((1, 0), (5, 0)), ((0, 1), (0, 5)))):
        a = Axes(30 + i * 330, 310, 280, 280, (-6.2, 6.2), (-6.2, 6.2))
        px_p, py_p = a.p(*P)
        b += [panel_title(20 + i * 330, 24, "A · t = 0" if i == 0 else "B · t = T/4"), ell(a, 0, 0, 5, 5, GRID, 1.4, dash="6 4"), qbody(a, 0, 0, 1),
              seg(a, (0, 0), S, INK, 1.2, dash="5 4"),
              f'<circle class="q-star-fill" cx="{px_p:.1f}" cy="{py_p:.1f}" r="4.5" fill="{RED}" stroke="{INK}" stroke-width="1.2"/>',
              dot(*a.p(*S), 6),
              qlab(a, *P, "P'" if i else "P", "start", 13, RED, weight="bold", dx=6, dy=-6, cls="q-accent-text"),
              lab(a, *S, "S'" if i else "S", "start", 14, weight="bold", dx=8, dy=-6)]
        cx, cy = a.p(0, 0)
        k = a.w / 12.4
        b += [qarc(cx, cy, 1.45 * k, 200, 260, RED, 1.4, True, cls="q-accent"),
              qarc(cx, cy, 5 * k + 12, 100, 150, ACC, 1.6, True, cls="q-construct")]
    return dual(svg(660, 320, "".join(b)))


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
    a = Axes(30, 392, 440, 372, (-6.5, 6.5), (-5.8, 5.2))
    b = [ell(a, 0, 0, 5, 4, INK, 2), seg(a, (-5, 0), (5, 0), GRID, 1.2), seg(a, (0, -4), (0, 4), GRID, 1.2), qstar(a, -3, 0), dot(*a.p(3, 0), 3.5),
         dot(*a.p(0, 0), 3.5), lab(a, 0, 0, "O", "start", 13, dx=5, dy=-6), lab(a, -3, 0, "F", "middle", 13, weight="bold", dy=-14),
         lab(a, 3, 0, "F'", "middle", 13, dy=-10), dot(*a.p(-5, 0), 4.5), dot(*a.p(5, 0), 4.5), dot(*a.p(0, 4), 4.5),
         lab(a, -5, 0, "P", "end", 14, weight="bold", dx=-8, dy=5), lab(a, 5, 0, "A", "start", 14, weight="bold", dx=8, dy=5),
         lab(a, 0, 4, "B", "start", 14, weight="bold", dx=6, dy=-6), qseg(a, (0, 0), (0, 4), ACC, 1.8, cls="q-accent"),
         qlab(a, 0, 2, "b = 4", "start", 12, ACC, dx=6, cls="q-accent-text")]
    def dim(x0, x1, y, s):
        (p0, q), (p1, _) = a.p(x0, y), a.p(x1, y)
        return hdim(p0, p1, q, s, size=12)
    b += [dim(-5, 0, -4.4, "a = 5"), dim(0, 5, -4.4, "a = 5"), dim(-3, 0, -5.3, "c = 3"), dim(-5, -3, -0.8, "r_P = 2"), dim(-3, 5, -1.7, "r_A = 8")]
    return dual(svg(500, 410, "".join(b)))


def kepler_point(E):
    return (-5 * math.cos(E), 4 * math.sin(E))


def solve_E(M, e=0.6):
    E = M
    for _ in range(50):
        E -= (E - e * math.sin(E) - M) / (1 - e * math.cos(E))
    return E


def f_moment_pedu():
    a = Axes(20, 330, 330, 298, (-6.2, 6.2), (-5, 6.2))
    Q, F = (0, 4), (-3, 0)
    k = 1.6
    tip_p = (Q[0] - 1.28 * k, Q[1] + 0.96 * k)
    b = [panel_title(20, 24, "A"), ell(a, 0, 0, 5, 4, INK, 1.8), qstar(a, *F), seg(a, F, Q, INK, 1.2, dash="5 4"), lab(a, -1.6, 2.2, "r", "end", 14, italic=True, dx=-4),
         dot(*a.p(*Q), 5), lab(a, *Q, "Q", "start", 14, weight="bold", dx=6, dy=-8),
         qvec(a, Q, (-2 * k, 4), ACC, 2.6, cls="q-accent"), qlab(a, -2 * k, 4, "v", "end", 14, ACC, True, dx=-6, dy=5, cls="q-accent-text"),
         qvec(a, Q, tip_p, GREEN, 1.8, dash="5 3", cls="q-construct"), qvec(a, tip_p, (-2 * k, 4), GREEN, 1.8, dash="5 3", cls="q-construct"),
         qlab(a, *tip_p, "v_{⊥}", "start", 12, GREEN, dx=6, dy=-2, cls="q-construct-text"),
         qlab(a, -1.9 * k, 4.6, "v_r", "end", 12, GREEN, dx=-8, cls="q-construct-text"),
         qvec(a, Q, (-0.75, 3.0), RED, 2.2, cls="q-accent"), qlab(a, -0.75, 3.0, "F", "start", 13, RED, True, dx=6, dy=10, cls="q-accent-text")]
    # Panel B: równe pola
    a2 = Axes(380, 330, 330, 298, (-6.2, 6.2), (-5, 6.2))
    b += [panel_title(380, 24, "B"), ell(a2, 0, 0, 5, 4, INK, 1.8), qstar(a2, *F)]
    for M0, M1 in ((-0.1, 0.1), (math.pi - 0.1, math.pi + 0.1)):
        pts = [a2.p(*F)] + [a2.p(*kepler_point(solve_E(M0 + (M1 - M0) * k / 30))) for k in range(31)]
        b += [qpolygon(pts, "#DCE8F0", ACC, 1.2, cls="q-drg-hatch")]
    b += [lab(a2, -5, 0, "P", "end", 13, weight="bold", dx=-8, dy=5), lab(a2, 5, 0, "A", "start", 13, weight="bold", dx=8, dy=5),
          lab(a2, 0, -4.6, "jednakowe pola w jednakowych czasach", size=11, dy=6)]
    return dual(with_hatches(svg(730, 345, "".join(b))))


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


FIGURES = {
    "g-sila-centralna": f_sila_centralna, "g-pole": f_pole, "g-orbita-kolowa": f_orbita_kolowa, "g-geostacjonarna": f_geostacjonarna,
    "g-energia": f_energia, "g-elipsa": f_elipsa, "g-moment-pedu": f_moment_pedu, "g-energia-elipsy": f_energia_elipsy,
    "g-skala-przestrzeni": f_skala_przestrzeni, "g-hubble": f_hubble, "g-widmo": f_widmo,
}
ASSETS = {"g01": g01, "g02": g02, "g03": g03}

if __name__ == "__main__":
    for key, fn in FIGURES.items():
        (ROOT / "src" / "figures" / f"{key}.svg").write_text(fn(), encoding="utf8")
    for key, fn in ASSETS.items():
        (ROOT / "src" / "assets" / f"{key}.svg").write_text(fn(), encoding="utf8")
    print(len(FIGURES), "rysunków,", len(ASSETS), "ilustracji wiązek")
