"""Rysuje schematy SVG działu Mechanika: wstępy (src/figures/mech-*.svg) i wiązki fizLOGOS (src/assets/m0N.svg)."""
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from intro_figures import ACC, FILL, GREEN, GRID, INK, Axes, line, rect, svg, text  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
RED = "#B83B24"
WATER = "#E1EDF4"


def arrow(x0, y0, x1, y1, c=ACC, w=2.4, dash=""):
    return line(x0, y0, x1, y1, c, w, arrow=True, dash=dash)


def vec(a, p0, p1, c=ACC, w=2.4, dash=""):
    (x0, y0), (x1, y1) = a.p(*p0), a.p(*p1)
    return arrow(x0, y0, x1, y1, c, w, dash)


def seg(a, p0, p1, c=INK, w=1.6, dash=""):
    (x0, y0), (x1, y1) = a.p(*p0), a.p(*p1)
    return line(x0, y0, x1, y1, c, w, dash=dash)


def dot(x, y, r=4.5, c=INK):
    return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{c}"/>'


def poly(pts, c=INK, w=2.4, fill="none", dash=""):
    return (f'<polyline points="{" ".join("%.1f,%.1f" % p for p in pts)}" fill="{fill}" stroke="{c}" stroke-width="{w}"'
            + (f' stroke-dasharray="{dash}"' if dash else "") + "/>")


def polygon(pts, fill, c="none", w=1.2):
    return f'<polygon points="{" ".join("%.1f,%.1f" % p for p in pts)}" fill="{fill}" stroke="{c}" stroke-width="{w}"/>'


def arc(cx, cy, r, a0, a1, c=INK, w=1.4, arrow_end=False):
    """Łuk od kąta a0 do a1 (stopnie, matematycznie: przeciwnie do wskazówek zegara, oś y w górę)."""
    x0, y0 = cx + r * math.cos(math.radians(a0)), cy - r * math.sin(math.radians(a0))
    x1, y1 = cx + r * math.cos(math.radians(a1)), cy - r * math.sin(math.radians(a1))
    large = 1 if abs(a1 - a0) > 180 else 0
    sweep = 0 if a1 > a0 else 1
    return (f'<path d="M{x0:.1f} {y0:.1f}A{r} {r} 0 {large} {sweep} {x1:.1f} {y1:.1f}" fill="none" stroke="{c}" stroke-width="{w}"'
            + (' marker-end="url(#ar)"' if arrow_end else "") + "/>")


def bar(x0, y0, x1, y1, label, c=INK, side=1):
    """Wymiar z dwiema strzałkami i podpisem."""
    mx, my = (x0 + x1) / 2, (y0 + y1) / 2
    return (line(x0, y0, x1, y1, c, 1.3, arrow=True) + line(x1, y1, x0, y0, c, 1.3, arrow=True)
            + text(mx + 8 * side, my + 5, label, "start" if side > 0 else "end", 13, c))


def panel_title(x, y, s):
    return text(x, y, s, "start", 13, INK, weight="bold")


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


def qvec(a, p0, p1, c=ACC, w=2.4, dash="", cls="q-construct"):
    (x0, y0), (x1, y1) = a.p(*p0), a.p(*p1)
    return qarrow(x0, y0, x1, y1, c, w, dash, cls)


def qseg(a, p0, p1, c=INK, w=1.6, dash="", cls="q-construct"):
    return seg(a, p0, p1, c, w, dash).replace("<line ", f'<line class="{cls}" ', 1)


def qtext(x, y, s, anchor="middle", size=15, c=INK, italic=False, weight="", cls="q-construct-text"):
    return text(x, y, s, anchor, size, c, italic, weight).replace("<text ", f'<text class="{cls}" ', 1)


def qarc(cx, cy, r, a0, a1, c=INK, w=1.4, arrow_end=False, cls="q-construct"):
    return arc(cx, cy, r, a0, a1, c, w, arrow_end).replace("<path ", f'<path class="{cls}" ', 1)


def qpolygon(pts, fill, c="none", w=1.0, cls="q-drg-hatch"):
    return f'<polygon class="{cls}" points="{" ".join("%.1f,%.1f" % p for p in pts)}" fill="{fill}" stroke="{c}" stroke-width="{w}"/>'


def qdot(x, y, r=4.5, c=ACC, cls="q-solid"):
    return f'<circle class="{cls}" cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{c}"/>'


# ---------- Styl Quanta | Feynman dla 12 plansz stanowiskowych/scenowych ----------
import re as _re

_Q_PAPER = "#FCFBF8"
_Q_INK = "#171614"
_Q_MUTED = "#6A645B"
_Q_FRAME = "#DDD6C9"
_Q_CARD_BORDER = "#E3DDD0"
_Q_GRID = "#ECE7DC"
_QB = "#244F7A"
_QF = "#EDF3F8"
_QO = "#C45123"
_QW = "#FAE7DF"
_QG = "#235C46"
_QGF = "#EAF3EE"
_QWATER = "#DFECF4"
_QSTONE = "#EAE4D8"
_QSANS = "Segoe UI,system-ui,sans-serif"
_QSUB = _re.compile(r"_\{([^}]+)\}|_([A-Za-z0-9ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]+)")
_QSUP = _re.compile(r"\^\{([^}]+)\}")


def _qrich(s):
    s = _QSUP.sub(lambda m: f'<tspan baseline-shift="super" font-size="72%">{m.group(1)}</tspan>', s)
    return _QSUB.sub(lambda m: f'<tspan baseline-shift="sub" font-size="72%">{m.group(1) or m.group(2)}</tspan>', s)


def _qfmt(v):
    return f"{v:g}".replace(".", ",").replace("-", "−")


def _qsvg(prefix, w, h, title, body):
    defs = (
        f'<defs>'
        f'<marker id="{prefix}-arrow" viewBox="0 0 10 10" refX="9" refY="5" '
        f'markerWidth="7" markerHeight="7" orient="auto-start-reverse">'
        f'<path d="M0 0.8L9.5 5L0 9.2L2.2 5z" fill="context-stroke"/></marker>'
        f'<pattern id="drg-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'
        f'<line x1="0" y1="0" x2="0" y2="7" stroke="{_Q_INK}" stroke-width="1.1" stroke-opacity="0.34"/></pattern>'
        f'<pattern id="hatch-alt" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">'
        f'<line x1="0" y1="0" x2="0" y2="7" stroke="{_Q_INK}" stroke-width="1.1" stroke-opacity="0.36"/></pattern>'
        f'<radialGradient id="{prefix}-sphere" cx="35%" cy="32%" r="68%">'
        f'<stop offset="0%" stop-color="#FCFBF8"/><stop offset="55%" stop-color="#E8E1D3"/><stop offset="100%" stop-color="#C8BFA9"/>'
        f'</radialGradient>'
        f'</defs>'
    )
    return (
        f'<svg data-dual-style="quanta" xmlns="http://www.w3.org/2000/svg" '
        f'viewBox="0 0 {w} {h}" role="img" font-size="14" font-family="{_QSANS}" fill="{_Q_INK}">'
        f'{defs}<title>{title}</title>'
        f'<rect width="{w}" height="{h}" fill="{_Q_PAPER}"/>'
        + "".join(body)
        + '</svg>'
    )


def _qpanel(x, y, w, h, heading=None, hcls="q-construct-text", hc=_QB):
    out = [f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="5" fill="{_Q_PAPER}" stroke="{_Q_FRAME}" stroke-width="1"/>']
    if heading:
        out.append(_qtxt(x + 12, y + 23, heading, "start", 11.4, hc, "bold", hcls))
    return "".join(out)


def _qtxt(x, y, s, anchor="middle", size=10.8, c=_Q_INK, weight="", cls="", italic=False):
    ca = f' class="{cls}"' if cls else ""
    wa = f' font-weight="{weight}"' if weight else ""
    ia = ' font-style="italic"' if italic else ""
    return (
        f'<text{ca} x="{x:.1f}" y="{y:.1f}" text-anchor="{anchor}" font-size="{size}" '
        f'font-family="{_QSANS}" fill="{c}"{wa}{ia}>{_qrich(s)}</text>'
    )


def _qln(x1, y1, x2, y2, c=_Q_INK, w=1.5, dash="", cls="", arrow="", prefix=""):
    ca = f' class="{cls}"' if cls else ""
    da = f' stroke-dasharray="{dash}"' if dash else ""
    ma = ""
    if arrow == "end":
        ma = f' marker-end="url(#{prefix}-arrow)"'
    elif arrow == "both":
        ma = f' marker-start="url(#{prefix}-arrow)" marker-end="url(#{prefix}-arrow)"'
    return f'<line{ca} x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{c}" stroke-width="{w}"{da}{ma}/>'


def _qbadge(x, y, w, h, s, fill=_QF, stroke=_QB, tc=_QB, tcls="q-construct-text", size=9.8):
    return (
        f'<rect class="q-badge" x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="4" fill="{fill}" stroke="{stroke}" stroke-width="1.1"/>'
        + _qtxt(x + w / 2, y + h / 2 + 3.5, s, "middle", size, tc, "bold", tcls)
    )


def _qcard(x, y, w, h, fill=_QF, stroke=_Q_FRAME, sw=1.0):
    return (
        f'<rect class="q-fill" x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="4" fill="{fill}" stroke="none"/>'
        f'<rect class="q-ghost" x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="4" fill="none" stroke="{stroke}" stroke-width="{sw}"/>'
    )


def _qhbeam(x0, x1, y, h=9):
    """Sztywna belka pozioma z kreskowaniem od góry."""
    return (
        f'<rect class="q-fill" x="{x0:.1f}" y="{y - h:.1f}" width="{x1 - x0:.1f}" height="{h:.1f}" fill="{_QSTONE}" stroke="none"/>'
        f'<rect class="q-drg-hatch" x="{x0:.1f}" y="{y - h:.1f}" width="{x1 - x0:.1f}" height="{h:.1f}" fill="none" stroke="none"/>'
        + _qln(x0, y, x1, y, _Q_INK, 2.0)
    )


def _qground(x0, x1, y, h=8):
    """Sztywne podłoże z kreskowaniem poniżej linii styku."""
    return (
        f'<rect class="q-fill" x="{x0:.1f}" y="{y:.1f}" width="{x1 - x0:.1f}" height="{h:.1f}" fill="{_QSTONE}" stroke="none"/>'
        f'<rect class="q-drg-hatch" x="{x0:.1f}" y="{y:.1f}" width="{x1 - x0:.1f}" height="{h:.1f}" fill="none" stroke="none"/>'
        + _qln(x0, y, x1, y, _Q_INK, 2.0)
    )


def _qarc(cx, cy, r, a0, a1, c=_Q_INK, w=1.4, dash="", cls="", arrow_end=False, prefix=""):
    x0, y0 = cx + r * math.cos(math.radians(a0)), cy - r * math.sin(math.radians(a0))
    x1, y1 = cx + r * math.cos(math.radians(a1)), cy - r * math.sin(math.radians(a1))
    large = 1 if abs(a1 - a0) > 180 else 0
    sweep = 0 if a1 > a0 else 1
    ca = f' class="{cls}"' if cls else ""
    da = f' stroke-dasharray="{dash}"' if dash else ""
    ma = f' marker-end="url(#{prefix}-arrow)"' if arrow_end else ""
    return f'<path{ca} d="M{x0:.1f} {y0:.1f}A{r:.1f} {r:.1f} 0 {large} {sweep} {x1:.1f} {y1:.1f}" fill="none" stroke="{c}" stroke-width="{w}"{da}{ma}/>'


def _qright_angle(px, py, u1, u2, size=8, c=_Q_INK, w=1.1):
    """Symbol kąta prostego w rogu (px, py) wzdłuż wektorów jednostkowych (ekranowych) u1, u2."""
    p1 = (px + u1[0] * size, py + u1[1] * size)
    p2 = (p1[0] + u2[0] * size, p1[1] + u2[1] * size)
    p3 = (px + u2[0] * size, py + u2[1] * size)
    return f'<polyline points="{p1[0]:.1f},{p1[1]:.1f} {p2[0]:.1f},{p2[1]:.1f} {p3[0]:.1f},{p3[1]:.1f}" fill="none" stroke="{c}" stroke-width="{w}"/>'


def _qdim_v(x, y0, y1, label, prefix, c=_Q_INK, cls="", tcls="", side=-1, size=9.6, text_dx=7):
    """Pionowy wymiar z krótkimi kreskami pomocniczymi."""
    anchor = "end" if side < 0 else "start"
    return (
        _qln(x - 4, y0, x + 4, y0, c, 1.0, cls=cls)
        + _qln(x - 4, y1, x + 4, y1, c, 1.0, cls=cls)
        + _qln(x, y0, x, y1, c, 1.25, cls=cls, arrow="both", prefix=prefix)
        + _qtxt(x + side * text_dx, (y0 + y1) / 2 + 3.5, label, anchor, size, c, "bold", tcls)
    )


def _qdim_h(x0, x1, y, label, prefix, c=_Q_INK, cls="", tcls="", dy=-7, size=9.6):
    return (
        _qln(x0, y - 4, x0, y + 4, c, 1.0, cls=cls)
        + _qln(x1, y - 4, x1, y + 4, c, 1.0, cls=cls)
        + _qln(x0, y, x1, y, c, 1.25, cls=cls, arrow="both", prefix=prefix)
        + _qtxt((x0 + x1) / 2, y + dy, label, "middle", size, c, "bold", tcls)
    )


class _QPlotBox:
    def __init__(self, x0, y0, w, h, xlim, ylim):
        self.x0, self.y0, self.w, self.h = x0, y0, w, h
        self.xlim, self.ylim = xlim, ylim

    def p(self, x, y):
        px = self.x0 + (x - self.xlim[0]) / (self.xlim[1] - self.xlim[0]) * self.w
        py = self.y0 - (y - self.ylim[0]) / (self.ylim[1] - self.ylim[0]) * self.h
        return px, py


# ---------- Temat 1 ----------

def f_tor():
    a = Axes(60, 300, 400, 260, (0, 8), (0, 6.5))
    b = [a.draw(range(0, 9), range(0, 7), "x [m]", "y [m]")]
    A, B, C = a.p(1, 1), a.p(5, 1), a.p(5, 4)
    b += [arrow(*A, *B, INK, 2.6), arrow(*B, *C, INK, 2.6), qarrow(*A, *C, ACC, 2.2, dash="7 5", cls="q-accent")]
    b += [dot(*A), dot(*B), dot(*C)]
    b += [text(A[0] - 10, A[1] + 20, "A", "end", 15, weight="bold"), text(B[0] + 10, B[1] + 20, "B", "start", 15, weight="bold"),
          text(C[0] + 10, C[1] - 6, "C", "start", 15, weight="bold")]
    b += [text((A[0] + B[0]) / 2, A[1] + 22, "4 m", size=13), text(B[0] + 10, (B[1] + C[1]) / 2 + 4, "3 m", "start", 13),
          qtext((A[0] + C[0]) / 2 - 14, (A[1] + C[1]) / 2 - 8, "Δr, |Δr| = 5 m", "end", 14, ACC, True, cls="q-accent-text"),
          text(*a.p(2.2, 1.25), "tor", "start", 14)]
    return dual(svg(500, 335, "".join(b)))


def f_acc_graphs():
    top = Axes(70, 150, 380, 115, (0, 6.4), (-2, 3))
    bot = Axes(70, 375, 380, 165, (0, 6.4), (0, 8))
    b = [top.draw(range(0, 7), range(-2, 4), "t [s]", "a_x [m/s²]"), bot.draw(range(0, 7), range(0, 9, 2), "t [s]", "v_x [m/s]")]
    b.append(seg(top, (0, 0), (6.4, 0), INK, 1.2))
    b.append(qpolygon([top.p(0, 0), top.p(0, 2), top.p(2, 2), top.p(2, 0)], FILL, "none", 1.0, "q-drg-hatch"))
    b.append(qpolygon([top.p(2, 0), top.p(2, -1), top.p(6, -1), top.p(6, 0)], "#DCECE4", "none", 1.0, "q-hatch-alt"))
    b += [qseg(top, (0, 2), (2, 2), ACC, 2.6, cls="q-construct"), qseg(top, (2, -1), (6, -1), GREEN, 2.6, cls="q-accent"),
          f'<circle class="q-badge" cx="{top.p(2, 2)[0]:.1f}" cy="{top.p(2, 2)[1]:.1f}" r="4" fill="white" stroke="{ACC}" stroke-width="1.6"/>',
          qdot(*top.p(2, -1), 4, GREEN, "q-solid")]
    b += [text(*top.p(1, 1.0), "Δv_x = +4 m/s", size=12), text(*top.p(4, -0.65), "Δv_x = −4 m/s", size=12)]
    b.append(poly([bot.p(0, 3), bot.p(2, 7), bot.p(6, 3)], INK, 2.6))
    for t in (2, 6):
        b.append(line(top.p(t, 0)[0], top.y0 - top.h, bot.p(t, 0)[0], bot.y0, INK, 1, dash="4 3"))
    b += [dot(*bot.p(0, 3), 4), dot(*bot.p(2, 7), 4), dot(*bot.p(6, 3), 4)]
    return dual(with_hatches(svg(500, 405, "".join(b))))


def f_projectile():
    p = "mrzut"
    ax = _QPlotBox(68, 286, 294, 212, (0, 5.25), (0, 4.75))
    x_hit = math.sqrt(4.0 * 50.0 / 9.81)  # 4,5152 m
    y_p = 4.0 - 9.81 * 2.0 * 2.0 / 50.0   # 3,2152 m
    vy_p = -9.81 * 2.0 / 5.0              # -3,924 m/s

    grid = []
    for ix in range(0, 6):
        px, _ = ax.p(ix, 0)
        if ix > 0:
            grid.append(_qln(px, 286, px, 74, _Q_GRID, 0.9))
        grid.append(_qtxt(px, 303, _qfmt(ix), "middle", 9.6, _Q_INK))
    for iy in range(0, 5):
        _, py = ax.p(0, iy)
        if iy > 0:
            grid.append(_qln(68, py, 362, py, _Q_GRID, 0.9))
        grid.append(_qtxt(60, py + 3.5, _qfmt(iy), "end", 9.6, _Q_INK))

    pts = [ax.p(k * x_hit / 72.0, max(0.0, 4.0 - 9.81 * (k * x_hit / 72.0) ** 2 / 50.0)) for k in range(73)]
    traj_d = " ".join(f"{x:.1f},{y:.1f}" for x, y in pts)

    O0 = ax.p(0, 4)
    P = ax.p(2, y_p)
    Phit = ax.p(x_hit, 0)
    # Skala wektora prędkości: 5 m/s -> 1,05 jednostki x (ok. 59 px)
    vs = 0.21
    v0_end = ax.p(5.0 * vs, 4.0)
    v_end = ax.p(2.0 + 5.0 * vs, y_p + vy_p * vs)
    vx_end = ax.p(2.0 + 5.0 * vs, y_p)
    # Półka startowa (podest)
    ledge_x0, ledge_y0 = 40, O0[1] + 2

    b = [
        _qpanel(10, 10, 384, 326, "(a) Tor rzutu poziomego i wektory w punkcie P"),
        _qpanel(408, 10, 192, 326, "(b) Równania i odczyt"),

        # Siatka
        *grid,
        # Podest startowy po lewej od osi y
        f'<rect class="q-fill" x="{ledge_x0}" y="{ledge_y0:.1f}" width="{68 - ledge_x0}" height="{286 - ledge_y0:.1f}" fill="{_QSTONE}" stroke="none"/>',
        f'<rect class="q-drg-hatch" x="{ledge_x0}" y="{ledge_y0:.1f}" width="{68 - ledge_x0}" height="{286 - ledge_y0:.1f}" fill="none" stroke="none"/>',
        _qln(ledge_x0, ledge_y0, 68, ledge_y0, _Q_INK, 1.8),
        # Podłoże
        _qground(68, 366, 286, 6),

        # Osie
        _qln(68, 286, 376, 286, _Q_INK, 1.45, arrow="end", prefix=p),
        _qln(68, 286, 68, 56, _Q_INK, 1.45, arrow="end", prefix=p),
        _qtxt(76, 63, "y [m]", "start", 10.4, _Q_INK, "bold"),
        _qtxt(376, 319, "x [m]", "end", 10.4, _Q_INK, "bold"),

        # Rzutowanie punktu P na osie
        _qln(P[0], P[1], P[0], 286, _Q_MUTED, 1.0, dash="3 3"),
        _qln(68, P[1], P[0], P[1], _Q_MUTED, 1.0, dash="3 3"),

        # Parabola toru
        f'<polyline points="{traj_d}" fill="none" stroke="{_Q_INK}" stroke-width="2.5" stroke-linejoin="round"/>',

        # Punkt startowy i v_0x
        _qln(O0[0], O0[1], v0_end[0], v0_end[1], _QG, 2.4, cls="q-construct", arrow="end", prefix=p),
        f'<circle class="q-star-fill" cx="{O0[0]:.1f}" cy="{O0[1]:.1f}" r="5.5" fill="url(#{p}-sphere)" stroke="{_Q_INK}" stroke-width="1.3"/>',
        _qtxt((O0[0] + v0_end[0]) / 2 + 8, O0[1] - 11, "v_{0x} = 5 m/s", "middle", 9.8, _QG, "bold", "q-construct-text"),

        # Składowe pomocnicze v w punkcie P (subtelna linia przerywana)
        _qln(P[0], P[1], vx_end[0], vx_end[1], _QB, 1.3, dash="4 3", cls="q-construct q-dash"),
        _qln(vx_end[0], vx_end[1], v_end[0], v_end[1], _QB, 1.3, dash="4 3", cls="q-construct q-dash"),
        _qtxt((P[0] + vx_end[0]) / 2, P[1] - 8, "v_x = const", "middle", 8.8, _QB, "bold", "q-construct-text"),
        _qtxt(vx_end[0] + 6, (vx_end[1] + v_end[1]) / 2 + 3, "v_y", "start", 9.2, _QB, "bold", "q-construct-text", italic=True),

        # Wektor prędkości stycznej v i przyspieszenia a = g w punkcie P
        _qln(P[0], P[1], v_end[0], v_end[1], _QB, 2.5, cls="q-construct", arrow="end", prefix=p),
        _qtxt(v_end[0] + 7, v_end[1] + 5, "v", "start", 11.4, _QB, "bold", "q-construct-text", italic=True),
        _qln(P[0], P[1] + 5, P[0], P[1] + 66, _QO, 2.5, cls="q-accent", arrow="end", prefix=p),
        _qtxt(P[0] - 9, P[1] + 36, "a", "end", 11.0, _QO, "bold", "q-accent-text", italic=True),
        _qtxt(P[0] - 9, P[1] + 51, "a_y = −g", "end", 9.8, _QO, "bold", "q-accent-text"),

        # Punkt P i punkt uderzenia
        f'<circle class="q-star-fill" cx="{P[0]:.1f}" cy="{P[1]:.1f}" r="5.5" fill="url(#{p}-sphere)" stroke="{_Q_INK}" stroke-width="1.3"/>',
        _qtxt(P[0] - 10, P[1] + 16, "P(2; 3,22)", "end", 9.4, _Q_INK, "bold"),
        f'<circle class="q-solid" cx="{Phit[0]:.1f}" cy="{Phit[1]:.1f}" r="4.0" fill="{_QO}" stroke="{_Q_PAPER}" stroke-width="1.0"/>',
        _qtxt(Phit[0] - 12, Phit[1] - 14, "x ≈ 4,52 m", "end", 9.4, _QO, "bold", "q-accent-text"),

        # --- Panel (b): dane i wzory ---
        _qtxt(422, 58, "Warunki początkowe:", "start", 9.4, _Q_MUTED, "bold"),
        _qtxt(422, 76, "y_0 = 4 m   ·   x_0 = 0", "start", 10.0, _Q_INK),
        _qtxt(422, 94, "v_{0x} = 5 m/s   ·   v_{0y} = 0", "start", 10.0, _QG, "bold", "q-construct-text"),
        _qtxt(422, 112, "a_x = 0   ·   a_y = −g", "start", 10.0, _QO, "bold", "q-accent-text"),

        _qln(422, 126, 586, 126, _Q_FRAME, 1.0),
        _qtxt(422, 148, "Równanie toru:", "start", 9.4, _Q_MUTED, "bold"),
        _qbadge(420, 158, 168, 30, "y = y_0 − g·x² / (2v_{0x}²)", _QF, _QB, _QB, "q-construct-text", 9.7),

        _qtxt(422, 212, "W punkcie P (x = 2 m):", "start", 9.4, _Q_MUTED, "bold"),
        _qtxt(422, 230, "Δy = −0,7848 m", "start", 9.8, _Q_INK),
        _qtxt(422, 248, "y = 3,2152 m ≈ 3,22 m", "start", 9.8, _Q_INK, "bold"),

        _qln(422, 262, 586, 262, _Q_FRAME, 1.0),
        _qtxt(422, 282, "Zasięg rzutu (y = 0):", "start", 9.4, _Q_MUTED, "bold"),
        _qbadge(420, 292, 168, 30, "x ≈ 4,52 m", _QW, _QO, _QO, "q-accent-text", 10.6),
    ]
    return _qsvg(p, 610, 346, "Tor rzutu poziomego z wysokości 4 m z prędkością 5 m/s", b)


# ---------- Temat 2 ----------

def f_forces_top():
    p = "msily"
    # Siatka: 1 jednostka = 2 N = 40 px; początek O w środku wózka
    unit = 40.0
    ox, oy = 148.0, 260.0
    P = lambda fx, fy: (ox + (fx / 2.0) * unit, oy - (fy / 2.0) * unit)  # noqa: E731

    grid = []
    for i in range(-2, 5):
        gx = ox + i * unit
        grid.append(_qln(gx, 60, gx, 300, _Q_GRID, 0.9))
    for j in range(-1, 6):
        gy = oy - j * unit
        grid.append(_qln(48, gy, 348, gy, _Q_GRID, 0.9))

    # Wózek widziany z góry (korpus + 4 koła wystające po bokach + osie)
    cw, ch = 88, 50
    f1_end = P(6, 0)
    f2_end = P(0, 8)
    fw_end = P(6, 8)

    b = [
        _qpanel(10, 10, 376, 316, "(a) Wózek widziany z góry — równoległobok sił"),
        _qpanel(400, 10, 200, 316, "(b) Składowe i wypadkowa"),

        # Siatka pomocnicza
        *grid,
        # Osie odniesienia (subtelne)
        _qln(50, oy, 354, oy, _Q_MUTED, 1.0, dash="2 2"),
        _qln(ox, 302, ox, 54, _Q_MUTED, 1.0, dash="2 2"),

        # Koła wózka (4 czarne prostokąty po bokach korpusu)
        *[f'<rect class="q-solid" x="{ox + dx - 11:.1f}" y="{oy + dy - 4.5:.1f}" width="22" height="9" rx="2.5" fill="{_Q_MUTED}" stroke="{_Q_INK}" stroke-width="1.2"/>'
          for dx in (-26, 26) for dy in (-ch / 2 - 4, ch / 2 + 4)],
        # Korpus wózka
        f'<rect class="q-fill" x="{ox - cw / 2:.1f}" y="{oy - ch / 2:.1f}" width="{cw}" height="{ch}" rx="6" fill="{_QSTONE}" stroke="none"/>',
        f'<rect class="q-ghost" x="{ox - cw / 2:.1f}" y="{oy - ch / 2:.1f}" width="{cw}" height="{ch}" rx="6" fill="none" stroke="{_Q_INK}" stroke-width="1.7"/>',
        _qln(ox - cw / 2 + 8, oy - ch / 2 + 7, ox - cw / 2 + 8, oy + ch / 2 - 7, _Q_FRAME, 1.2),
        _qln(ox + cw / 2 - 8, oy - ch / 2 + 7, ox + cw / 2 - 8, oy + ch / 2 - 7, _Q_FRAME, 1.2),

        # Dopełnienie równoległoboku (prostokąta)
        f'<polygon class="q-fill" points="{ox:.1f},{oy:.1f} {f1_end[0]:.1f},{f1_end[1]:.1f} {fw_end[0]:.1f},{fw_end[1]:.1f} {f2_end[0]:.1f},{f2_end[1]:.1f}" fill="{_QF}" opacity="0.55" stroke="none"/>',
        _qln(f1_end[0], f1_end[1], fw_end[0], fw_end[1], _Q_MUTED, 1.25, dash="5 3", cls="q-dash"),
        _qln(f2_end[0], f2_end[1], fw_end[0], fw_end[1], _Q_MUTED, 1.25, dash="5 3", cls="q-dash"),
        _qright_angle(ox, oy, (1, 0), (0, -1), 10, _Q_MUTED, 1.1),

        # Wektory sił
        _qln(ox, oy, f1_end[0], f1_end[1], _QB, 2.7, cls="q-construct", arrow="end", prefix=p),
        _qln(ox, oy, f2_end[0], f2_end[1], _QG, 2.7, cls="q-construct", arrow="end", prefix=p),
        _qln(ox, oy, fw_end[0], fw_end[1], _QO, 2.9, dash="7 4", cls="q-accent q-dash", arrow="end", prefix=p),
        f'<circle class="q-solid" cx="{ox:.1f}" cy="{oy:.1f}" r="4.2" fill="{_Q_INK}"/>',

        # Podpisy sił (daleko od linii siatki i korpusu)
        _qtxt(f1_end[0] + 6, f1_end[1] + 19, "F_1 = 6 N", "middle", 10.6, _QB, "bold", "q-construct-text"),
        _qtxt(f2_end[0] - 10, f2_end[1] + 4, "F_2 = 8 N", "end", 10.6, _QG, "bold", "q-construct-text"),
        _qtxt(fw_end[0] + 9, fw_end[1] - 6, "F_W = 10 N", "start", 10.8, _QO, "bold", "q-accent-text"),

        # Skala
        _qln(50, 310, 50 + unit, 310, _Q_INK, 1.4),
        _qln(50, 306, 50, 314, _Q_INK, 1.2),
        _qln(50 + unit, 306, 50 + unit, 314, _Q_INK, 1.2),
        _qtxt(50 + unit + 8, 314, "1 jedn. = 2 N", "start", 9.2, _Q_MUTED, "bold"),

        # --- Panel (b): podsumowanie ---
        _qtxt(414, 58, "Widok z góry (siły poziome):", "start", 9.4, _Q_MUTED, "bold"),
        _qcard(414, 70, 172, 74, _QF, _QB, 1.1),
        _qtxt(426, 92, "F_1 = [6; 0] N", "start", 10.2, _QB, "bold", "q-construct-text"),
        _qtxt(426, 112, "F_2 = [0; 8] N", "start", 10.2, _QG, "bold", "q-construct-text"),
        _qtxt(426, 132, "F_1 ⊥ F_2", "start", 9.6, _Q_MUTED, "bold"),

        _qtxt(414, 170, "Wypadkowa (suma wektorowa):", "start", 9.4, _Q_MUTED, "bold"),
        _qtxt(500, 192, "F_W = √(6² + 8²) N", "middle", 10.2, _Q_INK, "bold"),
        _qbadge(414, 204, 172, 32, "F_W = 10 N  ([6; 8] N)", _QW, _QO, _QO, "q-accent-text", 10.4),

        _qln(414, 254, 586, 254, _Q_FRAME, 1.0),
        _qtxt(414, 274, "Dla m = 2,5 kg:", "start", 9.4, _Q_MUTED, "bold"),
        _qtxt(414, 293, "a = F_W / m = 4 m/s²", "start", 10.2, _Q_INK, "bold"),
        _qtxt(414, 310, "zwrot a zgodny z F_W", "start", 9.2, _Q_MUTED),
    ]
    return _qsvg(p, 610, 336, "Wózek widziany z góry z siłami F1 = 6 N, F2 = 8 N i wypadkową FW = 10 N", b)


def f_incline():
    p = "mrow"
    # Trójkąt 3-4-5: sin α = 0,6, cos α = 0,8, α ≈ 36,87°
    s = 74.0
    ox, oy = 48.0, 298.0
    P = lambda x, y: (ox + x * s, oy - y * s)  # noqa: E731
    A_pt, B_pt, C_pt = P(0, 0), P(4, 3), P(4, 0)

    up = (0.8, -0.6)     # w górę zbocza (ekranowo)
    dn = (-0.8, 0.6)     # w dół zbocza (oś x)
    nrm = (-0.6, -0.8)   # prostopadle na zewnątrz (oś y)

    # Klocek na środku zbocza
    base = P(2.05, 1.5375)
    bw, bh = 30.0, 17.0
    block = [
        (base[0] - up[0] * bw, base[1] - up[1] * bw),
        (base[0] + up[0] * bw, base[1] + up[1] * bw),
        (base[0] + up[0] * bw + nrm[0] * (2 * bh), base[1] + up[1] * bw + nrm[1] * (2 * bh)),
        (base[0] - up[0] * bw + nrm[0] * (2 * bh), base[1] - up[1] * bw + nrm[1] * (2 * bh)),
    ]
    block_d = " ".join(f"{x:.1f},{y:.1f}" for x, y in block)
    wedge_d = f"{A_pt[0]:.1f},{A_pt[1]:.1f} {B_pt[0]:.1f},{B_pt[1]:.1f} {C_pt[0]:.1f},{C_pt[1]:.1f}"

    # Środek masy S
    S = (base[0] + nrm[0] * bh, base[1] + nrm[1] * bh)
    Lg = 88.0  # dokładna długość F_g = 88 px -> F_gx = 52,8 px, F_gy = 70,4 px = F_r
    fg_end = (S[0], S[1] + Lg)
    fgx_end = (S[0] + dn[0] * Lg * 0.6, S[1] + dn[1] * Lg * 0.6)
    fgy_end = (S[0] - nrm[0] * Lg * 0.8, S[1] - nrm[1] * Lg * 0.8)
    fr_end = (S[0] + nrm[0] * Lg * 0.8, S[1] + nrm[1] * Lg * 0.8)

    # Układ osi (x w dół równi, y prostopadle na zewnątrz) w wolnym górnym-lewym rogu
    ax_o = (76.0, 122.0)
    ax_x = (ax_o[0] + dn[0] * 38, ax_o[1] + dn[1] * 38)
    ax_y = (ax_o[0] + nrm[0] * 38, ax_o[1] + nrm[1] * 38)

    b = [
        _qpanel(10, 10, 384, 346, "(a) Klocek na równi nachylonej (sin α = 0,6)"),
        _qpanel(408, 10, 192, 346, "(b) Rozkład sił na osie x, y"),

        # Podłoże i klin równi
        _qground(28, 374, oy, 8),
        f'<polygon class="q-fill" points="{wedge_d}" fill="{_QSTONE}" stroke="none"/>',
        f'<polygon class="q-drg-hatch" points="{wedge_d}" fill="none" stroke="none"/>',
        f'<polygon points="{wedge_d}" fill="none" stroke="{_Q_INK}" stroke-width="1.8" stroke-linejoin="round"/>',
        _qright_angle(C_pt[0], C_pt[1], (-1, 0), (0, -1), 10, _Q_INK, 1.1),

        # Kąt α
        _qarc(A_pt[0], A_pt[1], 44, 0, 36.87, _Q_INK, 1.3),
        _qtxt(A_pt[0] + 54, A_pt[1] - 11, "α", "start", 13.0, _Q_INK, "bold", italic=True),
        _qtxt(A_pt[0] + 92, A_pt[1] - 8, "sin α = 0,6", "start", 9.0, _Q_MUTED),

        # Klocek
        f'<polygon class="q-fill" points="{block_d}" fill="{_QF}" stroke="none"/>',
        f'<polygon class="q-ghost" points="{block_d}" fill="none" stroke="{_QB}" stroke-width="1.8" stroke-linejoin="round"/>',

        # Prostokąt rozkładu F_g
        _qln(fgx_end[0], fgx_end[1], fg_end[0], fg_end[1], _Q_MUTED, 1.0, dash="3 3"),
        _qln(fgy_end[0], fgy_end[1], fg_end[0], fg_end[1], _Q_MUTED, 1.0, dash="3 3"),

        # Wektory: F_r (zielony construct), F_g (pomarańczowy accent), składowe F_gx, F_gy (przerywane accent)
        _qln(S[0], S[1], fr_end[0], fr_end[1], _QG, 2.5, cls="q-construct", arrow="end", prefix=p),
        _qln(S[0], S[1], fg_end[0], fg_end[1], _QO, 2.7, cls="q-accent", arrow="end", prefix=p),
        _qln(S[0], S[1], fgx_end[0], fgx_end[1], _QO, 1.9, dash="5 3", cls="q-accent q-dash", arrow="end", prefix=p),
        _qln(S[0], S[1], fgy_end[0], fgy_end[1], _QO, 1.9, dash="5 3", cls="q-accent q-dash", arrow="end", prefix=p),
        f'<circle class="q-solid" cx="{S[0]:.1f}" cy="{S[1]:.1f}" r="3.8" fill="{_Q_INK}"/>',

        # Etykiety sił
        _qtxt(fr_end[0] - 8, fr_end[1] - 4, "F_r", "end", 12.0, _QG, "bold", "q-construct-text", italic=True),
        _qtxt(fg_end[0] - 6, fg_end[1] + 15, "F_g", "middle", 12.2, _QO, "bold", "q-accent-text", italic=True),
        _qtxt(fgx_end[0] - 8, fgx_end[1] - 2, "F_{gx}", "end", 11.2, _QO, "bold", "q-accent-text", italic=True),
        _qtxt(fgy_end[0] + 8, fgy_end[1] + 4, "F_{gy}", "start", 11.2, _QO, "bold", "q-accent-text", italic=True),

        # Układ współrzędnych x, y
        _qln(ax_o[0], ax_o[1], ax_x[0], ax_x[1], _Q_INK, 1.4, arrow="end", prefix=p),
        _qln(ax_o[0], ax_o[1], ax_y[0], ax_y[1], _Q_INK, 1.4, arrow="end", prefix=p),
        _qright_angle(ax_o[0], ax_o[1], dn, nrm, 7, _Q_INK, 1.0),
        _qtxt(ax_x[0] - 6, ax_x[1] + 15, "x", "middle", 11.8, _Q_INK, "bold", italic=True),
        _qtxt(ax_y[0] - 8, ax_y[1] + 2, "y", "end", 11.8, _Q_INK, "bold", italic=True),
        _qtxt(68, 68, "układ osi", "middle", 8.8, _Q_MUTED),

        # --- Panel (b): opis rozkładu ---
        _qtxt(422, 58, "Geometria trójkąta 3 : 4 : 5:", "start", 9.2, _Q_MUTED, "bold"),
        _qbadge(420, 68, 168, 28, "sin α = 0,6  ·  cos α = 0,8", _QF, _QB, _QB, "q-construct-text", 9.6),

        _qtxt(422, 120, "Składowe siły grawitacji F_g:", "start", 9.2, _Q_MUTED, "bold"),
        _qcard(420, 130, 168, 56, _QW, _QO, 1.0),
        _qtxt(432, 152, "F_{gx} = mg·sin α", "start", 10.2, _QO, "bold", "q-accent-text"),
        _qtxt(432, 173, "F_{gy} = −mg·cos α", "start", 10.2, _QO, "bold", "q-accent-text"),

        _qtxt(422, 212, "Prostopadle do równi (a_y = 0):", "start", 9.2, _Q_MUTED, "bold"),
        _qbadge(420, 222, 168, 28, "F_r = mg·cos α", _QGF, _QG, _QG, "q-construct-text", 10.2),

        _qln(422, 268, 586, 268, _Q_FRAME, 1.0),
        _qtxt(422, 290, "Wzdłuż równi (bez tarcia):", "start", 9.2, _Q_MUTED, "bold"),
        _qtxt(422, 310, "a_x = g·sin α", "start", 10.4, _Q_INK, "bold"),
        _qtxt(422, 333, "Składowe nie są nowymi siłami.", "start", 8.8, _Q_MUTED),
    ]
    return _qsvg(p, 610, 366, "Klocek na równi nachylonej z rozkładem siły grawitacji i reakcją podłoża", b)


def f_force_time():
    a = Axes(70, 250, 380, 210, (0, 5.4), (-4, 8))
    b = [a.draw(range(0, 6), range(-4, 9, 2), "t [s]", "F_Wx [N]"), seg(a, (0, 0), (5.4, 0), INK, 1.2)]
    b.append(qpolygon([a.p(0, 0), a.p(0, 6), a.p(2, 6), a.p(2, 0)], FILL, "none", 1.0, "q-drg-hatch"))
    b.append(qpolygon([a.p(2, 0), a.p(2, -2), a.p(5, -2), a.p(5, 0)], "#F8E3DC", "none", 1.0, "q-hatch-alt"))
    b += [qseg(a, (0, 6), (2, 6), ACC, 2.6, cls="q-construct"), qseg(a, (2, -2), (5, -2), RED, 2.6, cls="q-accent")]
    b += [qtext(*a.p(1, 3), "popęd > 0", size=13, c=ACC, cls="q-construct-text"),
          qtext(*a.p(3.5, -1.15), "popęd < 0", size=13, c=RED, cls="q-accent-text")]
    return dual(with_hatches(svg(500, 285, "".join(b))))


# ---------- Temat 3 ----------

def f_circle_arc():
    p = "mokr"
    ox, oy = 186.0, 206.0
    r = 96.0
    A = (ox + r, oy)
    B = (ox, oy - r)
    vlen = 66.0

    b = [
        _qpanel(10, 10, 376, 326, "(a) Ruch jednostajny po okręgu (r = 0,6 m)"),
        _qpanel(400, 10, 200, 326, "(b) Łuk, kąt i prędkość"),

        # Osie współrzędnych x, y
        _qln(ox - r - 28, oy, ox + r + 34, oy, _Q_GRID, 1.1, arrow="end", prefix=p),
        _qln(ox, oy + r + 24, ox, oy - r - 34, _Q_GRID, 1.1, arrow="end", prefix=p),
        _qtxt(ox + r + 36, oy + 4, "x", "start", 10.2, _Q_MUTED, "bold", italic=True),
        _qtxt(ox + 8, oy - r - 28, "y", "start", 10.2, _Q_MUTED, "bold", italic=True),

        # Pełny okrąg (tło) + wycinek kątowy
        f'<path class="q-fill" d="M{ox:.1f} {oy:.1f} L{A[0]:.1f} {A[1]:.1f} A{r:.1f} {r:.1f} 0 0 0 {B[0]:.1f} {B[1]:.1f} Z" fill="{_QF}" opacity="0.65" stroke="none"/>',
        f'<circle cx="{ox:.1f}" cy="{oy:.1f}" r="{r:.1f}" fill="none" stroke="{_Q_MUTED}" stroke-width="1.5" stroke-dasharray="4 3"/>',

        # Promienie OA, OB + zaznaczony kąt prosty φ = π/2
        _qln(ox, oy, A[0], A[1], _Q_INK, 1.5),
        _qln(ox, oy, B[0], B[1], _Q_INK, 1.5),
        _qarc(ox, oy, 32, 0, 90, _Q_INK, 1.3),
        _qtxt(ox + 34, oy - 28, "φ = π/2", "start", 10.0, _Q_INK, "bold"),

        # Wyróżniony łuk A -> B ze strzałką kierunku ruchu
        _qarc(ox, oy, r, 3, 83, _QB, 3.0, cls="q-construct", arrow_end=True, prefix=p),
        _qtxt(ox + r * 0.74 + 12, oy - r * 0.74 - 8, "łuk s", "start", 9.8, _QB, "bold", "q-construct-text"),

        # Kąty proste między promieniem a prędkością styczną
        _qright_angle(A[0], A[1], (-1, 0), (0, -1), 9, _Q_MUTED, 1.0),
        _qright_angle(B[0], B[1], (0, 1), (-1, 0), 9, _Q_MUTED, 1.0),

        # Wektory prędkości stycznej v w A (w górę) i w B (w lewo)
        _qln(A[0], A[1], A[0], A[1] - vlen, _QO, 2.7, cls="q-accent", arrow="end", prefix=p),
        _qln(B[0], B[1], B[0] - vlen, B[1], _QO, 2.7, cls="q-accent", arrow="end", prefix=p),
        _qtxt(A[0] + 10, A[1] - vlen + 10, "v", "start", 12.2, _QO, "bold", "q-accent-text", italic=True),
        _qtxt(B[0] - vlen + 4, B[1] - 10, "v", "middle", 12.2, _QO, "bold", "q-accent-text", italic=True),

        # Punkty O, A, B
        f'<circle class="q-solid" cx="{ox:.1f}" cy="{oy:.1f}" r="3.8" fill="{_Q_INK}"/>',
        f'<circle class="q-star-fill" cx="{A[0]:.1f}" cy="{A[1]:.1f}" r="5.8" fill="url(#{p}-sphere)" stroke="{_Q_INK}" stroke-width="1.3"/>',
        f'<circle class="q-star-fill" cx="{B[0]:.1f}" cy="{B[1]:.1f}" r="5.8" fill="url(#{p}-sphere)" stroke="{_Q_INK}" stroke-width="1.3"/>',
        _qtxt(ox - 10, oy + 18, "O", "end", 11.8, _Q_INK, "bold"),
        _qtxt(A[0] + 9, A[1] + 18, "A", "start", 11.8, _Q_INK, "bold"),
        _qtxt(B[0] + 10, B[1] - 6, "B", "start", 11.8, _Q_INK, "bold"),
        _qtxt(ox + r / 2, oy + 18, "r = 0,6 m", "middle", 9.8, _Q_INK, "bold"),

        # --- Panel (b): wzory i odczyt ---
        _qtxt(414, 58, "Dane z rysunku:", "start", 9.4, _Q_MUTED, "bold"),
        _qtxt(414, 78, "r = 0,6 m", "start", 10.2, _Q_INK),
        _qtxt(414, 98, "Δφ = π/2 rad  (¼ obrotu)", "start", 10.0, _Q_INK),

        _qln(414, 114, 586, 114, _Q_FRAME, 1.0),
        _qtxt(414, 136, "Długość łuku AB:", "start", 9.4, _Q_MUTED, "bold"),
        _qbadge(414, 146, 172, 32, "s = r·|Δφ| = 0,3π m", _QF, _QB, _QB, "q-construct-text", 10.0),
        _qtxt(500, 195, "s ≈ 0,942 m", "middle", 9.6, _QB, "bold", "q-construct-text"),

        _qln(414, 212, 586, 212, _Q_FRAME, 1.0),
        _qtxt(414, 234, "Wektor prędkości v:", "start", 9.4, _Q_MUTED, "bold"),
        _qcard(414, 244, 172, 72, _QW, _QO, 1.0),
        _qtxt(426, 266, "v ⊥ r  (styczny do okręgu)", "start", 9.4, _QO, "bold", "q-accent-text"),
        _qtxt(426, 286, "|v_A| = |v_B| = ω·r", "start", 9.6, _Q_INK),
        _qtxt(426, 304, "ale kierunek się zmienia!", "start", 9.0, _Q_MUTED),
    ]
    return _qsvg(p, 610, 346, "Ruch po okręgu od A do B przez kąt pi/2 z prędkościami stycznymi", b)


def f_braking():
    p = "mham"
    ox, oy = 68.0, 268.0
    r = 188.0
    P = (ox + r, oy)
    # Pasek zakrętu drogi (szerokość pasa 28 px)
    r_in, r_out = r - 14, r + 14

    # Panel (b): wektory przyspieszenia w P (skala 1 m/s² = 26 px)
    c = (526.0, 96.0)
    k = 26.0
    ar_end = (c[0] - 4 * k, c[1])
    as_end = (c[0], c[1] + 3 * k)
    a_end = (c[0] - 4 * k, c[1] + 3 * k)

    b = [
        _qpanel(10, 10, 316, 306, "(a) Pojazd na zakręcie (R = 25 m)"),
        _qpanel(340, 10, 260, 306, "(b) Przyspieszenia w punkcie P"),

        # Pas jezdni (łuk z obrysem i linią środkową)
        f'<path class="q-fill" d="M{ox + r_in:.1f} {oy:.1f} A{r_in:.1f} {r_in:.1f} 0 0 0 {ox + r_in * math.cos(math.radians(66)):.1f} {oy - r_in * math.sin(math.radians(66)):.1f} '
        f'L{ox + r_out * math.cos(math.radians(66)):.1f} {oy - r_out * math.sin(math.radians(66)):.1f} '
        f'A{r_out:.1f} {r_out:.1f} 0 0 1 {ox + r_out:.1f} {oy:.1f} Z" fill="{_QSTONE}" stroke="none"/>',
        _qarc(ox, oy, r_in, -3, 66, _Q_INK, 1.4),
        _qarc(ox, oy, r_out, -3, 66, _Q_INK, 1.4),
        _qarc(ox, oy, r, -3, 66, _Q_MUTED, 1.2, dash="5 4"),

        # Promień R = 25 m
        _qln(ox, oy, P[0], P[1], _Q_INK, 1.25, dash="5 3"),
        _qtxt(ox + r * 0.48, oy + 17, "R = 25 m", "middle", 10.2, _Q_INK, "bold"),
        f'<circle class="q-solid" cx="{ox:.1f}" cy="{oy:.1f}" r="4.0" fill="{_Q_INK}"/>',
        _qtxt(ox - 8, oy + 18, "O", "end", 11.8, _Q_INK, "bold"),

        # Kierunek jazdy wzdłuż zakrętu
        _qarc(ox, oy, r, 14, 42, _QB, 2.4, cls="q-construct", arrow_end=True, prefix=p),

        # Sylwetka samochodu z góry w punkcie P (przodem w górę)
        f'<rect class="q-fill" x="{P[0] - 11:.1f}" y="{P[1] - 20:.1f}" width="22" height="40" rx="6" fill="{_QF}" stroke="none"/>',
        f'<rect class="q-ghost" x="{P[0] - 11:.1f}" y="{P[1] - 20:.1f}" width="22" height="40" rx="6" fill="none" stroke="{_QB}" stroke-width="1.6"/>',
        f'<rect class="q-fill" x="{P[0] - 7.5:.1f}" y="{P[1] - 11:.1f}" width="15" height="9" rx="2" fill="{_Q_PAPER}" stroke="{_QB}" stroke-width="0.9"/>',
        f'<rect class="q-fill" x="{P[0] - 7.5:.1f}" y="{P[1] + 5:.1f}" width="15" height="6" rx="1.5" fill="{_Q_PAPER}" stroke="{_QB}" stroke-width="0.9"/>',
        f'<circle class="q-solid" cx="{P[0]:.1f}" cy="{P[1]:.1f}" r="3.0" fill="{_Q_INK}"/>',
        _qtxt(P[0] + 19, P[1] + 14, "P", "start", 11.8, _Q_INK, "bold"),

        # Wektor prędkości v skierowany w górę
        _qln(P[0], P[1] - 22, P[0], P[1] - 84, _QG, 2.6, cls="q-construct", arrow="end", prefix=p),
        _qtxt(P[0] + 9, P[1] - 66, "v", "start", 12.2, _QG, "bold", "q-construct-text", italic=True),
        _qtxt(P[0] + 14, P[1] - 50, "hamuje", "start", 8.8, _Q_MUTED),

        # --- Panel (b): trójkąt/prostokąt przyspieszeń ---
        _qtxt(470, 56, "v skierowana w górę  ⇒  a_s w dół", "middle", 9.0, _Q_MUTED),
        f'<polygon class="q-fill" points="{c[0]:.1f},{c[1]:.1f} {ar_end[0]:.1f},{ar_end[1]:.1f} {a_end[0]:.1f},{a_end[1]:.1f} {as_end[0]:.1f},{as_end[1]:.1f}" fill="{_QF}" opacity="0.55" stroke="none"/>',
        _qln(ar_end[0], ar_end[1], a_end[0], a_end[1], _Q_MUTED, 1.1, dash="4 3", cls="q-dash"),
        _qln(as_end[0], as_end[1], a_end[0], a_end[1], _Q_MUTED, 1.1, dash="4 3", cls="q-dash"),
        _qright_angle(c[0], c[1], (-1, 0), (0, 1), 9, _Q_MUTED, 1.1),

        _qln(c[0], c[1], ar_end[0], ar_end[1], _QB, 2.7, cls="q-construct", arrow="end", prefix=p),
        _qln(c[0], c[1], as_end[0], as_end[1], _QG, 2.7, cls="q-construct", arrow="end", prefix=p),
        _qln(c[0], c[1], a_end[0], a_end[1], _QO, 2.9, cls="q-accent", arrow="end", prefix=p),
        f'<circle class="q-solid" cx="{c[0]:.1f}" cy="{c[1]:.1f}" r="4.0" fill="{_Q_INK}"/>',
        _qtxt(c[0] + 8, c[1] + 4, "P", "start", 11.2, _Q_INK, "bold"),

        _qtxt((c[0] + ar_end[0]) / 2, c[1] - 9, "a_r = 4 m/s²", "middle", 9.8, _QB, "bold", "q-construct-text"),
        _qtxt(c[0] + 8, (c[1] + as_end[1]) / 2 - 4, "a_s =", "start", 9.6, _QG, "bold", "q-construct-text"),
        _qtxt(c[0] + 8, (c[1] + as_end[1]) / 2 + 10, "3 m/s²", "start", 9.6, _QG, "bold", "q-construct-text"),
        _qtxt((c[0] + a_end[0]) / 2 - 4, a_end[1] + 19, "a = 5 m/s²", "middle", 10.6, _QO, "bold", "q-accent-text"),
        _qtxt(ar_end[0] + 7, ar_end[1] + 15, "do O", "start", 8.6, _Q_MUTED),

        _qln(354, 218, 586, 218, _Q_FRAME, 1.0),
        _qtxt(470, 240, "a_r ⊥ a_s   ⇒   tw. Pitagorasa:", "middle", 9.2, _Q_MUTED, "bold"),
        _qbadge(354, 252, 232, 34, "a = √(4² + 3²) = 5 m/s²", _QW, _QO, _QO, "q-accent-text", 10.4),
        _qtxt(470, 303, "a_r zmienia kierunek v · a_s zmienia szybkość", "middle", 8.4, _Q_MUTED),
    ]
    return _qsvg(p, 610, 326, "Pojazd hamujący na zakręcie oraz składowe przyspieszenia w punkcie P", b)


def f_vertical_side():
    p = "mbok"
    sx, sy = 166.0, 184.0
    r = 104.0
    P = (sx + r, sy)
    # Skala sił: 1 N = 40 px -> F_n = 64 px, F_g = 78,48 px (dokładne proporcje!)
    fs = 40.0
    fn_len = 1.6 * fs
    fg_len = 1.962 * fs

    b = [
        _qpanel(10, 10, 384, 336, "(a) Położenie boczne na okręgu pionowym"),
        _qpanel(408, 10, 192, 336, "(b) Składowe sił w P"),

        # Pionowa linia pomocnicza i okrąg toru
        _qln(sx, sy - r - 18, sx, sy + r + 18, _Q_GRID, 1.1, dash="4 3"),
        f'<circle cx="{sx:.1f}" cy="{sy:.1f}" r="{r:.1f}" fill="none" stroke="{_Q_MUTED}" stroke-width="1.5" stroke-dasharray="5 4"/>',
        # Strzałka kierunku ruchu w górnej ćwiartce
        _qarc(sx, sy, r, 10, 42, _QB, 1.6, dash="3 2", cls="q-construct", arrow_end=True, prefix=p),

        # Napięta nić SP (pozioma) i oś S
        _qln(sx, sy, P[0], P[1], _Q_INK, 1.9),
        f'<circle class="q-star-fill" cx="{sx:.1f}" cy="{sy:.1f}" r="6.0" fill="{_QSTONE}" stroke="{_Q_INK}" stroke-width="1.5"/>',
        f'<circle class="q-solid" cx="{sx:.1f}" cy="{sy:.1f}" r="2.6" fill="{_Q_INK}"/>',
        _qtxt(sx - 12, sy - 8, "S", "end", 11.8, _Q_INK, "bold"),
        _qtxt(sx + r * 0.42, sy + 18, "r = 0,5 m", "middle", 9.6, _Q_MUTED, "bold"),

        # Wektory w punkcie P: v (niebieski w górę), F_n (zielony do S), F_g (pomarańczowy w dół)
        _qln(P[0], P[1] - 8, P[0], P[1] - 72, _QB, 2.5, cls="q-construct", arrow="end", prefix=p),
        _qtxt(P[0] + 10, P[1] - 58, "v", "start", 12.2, _QB, "bold", "q-construct-text", italic=True),

        _qln(P[0] - 8, P[1], P[0] - fn_len, P[1], _QG, 2.6, cls="q-construct", arrow="end", prefix=p),
        _qtxt(P[0] - fn_len * 0.62, P[1] - 15, "F_n = 1,6 N", "middle", 9.8, _QG, "bold", "q-construct-text"),

        _qln(P[0], P[1] + 8, P[0], P[1] + fg_len, _QO, 2.7, cls="q-accent", arrow="end", prefix=p),
        _qtxt(P[0] + 10, P[1] + fg_len * 0.62, "F_g = 1,962 N", "start", 9.8, _QO, "bold", "q-accent-text"),

        # Kąt prosty F_n ⊥ v
        _qright_angle(P[0], P[1], (-1, 0), (0, -1), 10, _Q_MUTED, 1.0),

        # Kulka P
        f'<circle class="q-star-fill" cx="{P[0]:.1f}" cy="{P[1]:.1f}" r="9.0" fill="url(#{p}-sphere)" stroke="{_Q_INK}" stroke-width="1.5"/>',
        _qtxt(P[0] + 14, P[1] + 4, "P", "start", 12.0, _Q_INK, "bold"),

        # Przypis na dole
        _qtxt(24, 330, "Długości strzałek F_n i F_g są w dokładnej proporcji (1,6 : 1,962).", "start", 8.8, _Q_MUTED),

        # --- Panel (b): bilans w położeniu bocznym ---
        _qtxt(422, 58, "Położenie boczne (θ = 90°):", "start", 9.2, _Q_MUTED, "bold"),
        _qtxt(422, 76, "cos 90° = 0   ·   m = 0,2 kg", "start", 9.8, _Q_INK),

        _qtxt(422, 108, "Kierunek promieniowy (do S):", "start", 9.2, _Q_MUTED, "bold"),
        _qbadge(420, 118, 168, 30, "F_{Wr} = F_n = mv²/l", _QGF, _QG, _QG, "q-construct-text", 9.8),
        _qtxt(504, 166, "F_n = 1,6 N  (v = 2 m/s)", "middle", 9.4, _QG, "bold", "q-construct-text"),

        _qtxt(422, 198, "Kierunek styczny (pion):", "start", 9.2, _Q_MUTED, "bold"),
        _qbadge(420, 208, 168, 30, "F_{Ws} = −F_g", _QW, _QO, _QO, "q-accent-text", 10.0),
        _qtxt(504, 256, "F_g = 1,962 N  (hamuje)", "middle", 9.4, _QO, "bold", "q-accent-text"),

        _qln(422, 274, 586, 274, _Q_FRAME, 1.0),
        _qtxt(504, 296, "F_n ⊥ v  ⇒  W_{Fn} = 0", "middle", 9.6, _QB, "bold", "q-construct-text"),
        _qtxt(504, 316, "Wypadkowa nie jest", "middle", 8.8, _Q_MUTED),
        _qtxt(504, 330, "wyłącznie radialna.", "middle", 8.8, _Q_MUTED),
    ]
    return _qsvg(p, 610, 356, "Ruch kulki na nici po okręgu pionowym w położeniu bocznym", b)


def f_conical():
    p = "mstoz"
    # Dokładna geometria: l = 1 m -> 225 px, sin θ = 0,6 (r = 135 px), cos θ = 0,8 (h = 180 px)
    L_px = 225.0
    ox, oy = 182.0, 248.0
    P = (ox, oy - 0.8 * L_px)       # (182, 68)
    K = (ox + 0.6 * L_px, oy)       # (317, 248)
    rx, ry = 0.6 * L_px, 32.0

    # Siły w K: F_n = 100 px -> F_n·cos θ = 80 px = F_g, F_n·sin θ = 60 px
    ux, uy = (P[0] - K[0]) / L_px, (P[1] - K[1]) / L_px  # (-0.6, -0.8)
    fn_len = 100.0
    fn_end = (K[0] + ux * fn_len, K[1] + uy * fn_len)
    fny_end = (K[0], fn_end[1])
    fnx_end = (fn_end[0], K[1])
    fg_end = (K[0], K[1] + 80.0)

    b = [
        _qpanel(10, 10, 384, 366, "(a) Wahadło stożkowe w przekroju"),
        _qpanel(408, 10, 192, 366, "(b) Równania ruchu"),

        # Tylna połowa elipsy toru (delikatniejsza) + przednia połowa (wyraźniejsza)
        f'<path d="M{ox - rx:.1f} {oy:.1f} A{rx:.1f} {ry:.1f} 0 0 1 {ox + rx:.1f} {oy:.1f}" fill="none" stroke="{_Q_MUTED}" stroke-width="1.2" stroke-dasharray="5 4" stroke-opacity="0.65"/>',
        f'<path d="M{ox - rx:.1f} {oy:.1f} A{rx:.1f} {ry:.1f} 0 0 0 {ox + rx:.1f} {oy:.1f}" fill="none" stroke="{_Q_INK}" stroke-width="1.5" stroke-dasharray="6 4"/>',

        # Belka sufitowa i zawieszenie P
        _qhbeam(116, 248, P[1], 10),
        f'<polygon class="q-fill" points="{P[0] - 8},{P[1]} {P[0] + 8},{P[1]} {P[0]},{P[1] + 9}" fill="{_QF}" stroke="{_Q_INK}" stroke-width="1.2"/>',

        # Oś pionowa PO, promień OK i nić PK
        _qln(P[0], P[1] + 6, ox, oy, _Q_MUTED, 1.2, dash="5 4"),
        _qln(ox, oy, K[0], K[1], _Q_MUTED, 1.2, dash="5 4"),
        _qright_angle(ox, oy, (0, -1), (1, 0), 9, _Q_MUTED, 1.0),
        _qln(P[0], P[1] + 6, K[0], K[1], _Q_INK, 1.9),

        # Kąt θ przy P
        _qarc(P[0], P[1] + 6, 42, -90, -90 + 36.87, _Q_INK, 1.3),
        _qtxt(P[0] + 10, P[1] + 62, "θ", "start", 12.2, _Q_INK, "bold", italic=True),

        # Prostokąt rozkładu F_n
        _qln(fnx_end[0], fnx_end[1], fn_end[0], fn_end[1], _Q_MUTED, 1.0, dash="3 3"),
        _qln(fny_end[0], fny_end[1], fn_end[0], fn_end[1], _Q_MUTED, 1.0, dash="3 3"),

        # Wektory sił w K
        _qln(K[0], K[1], fn_end[0], fn_end[1], _QG, 2.5, cls="q-construct", arrow="end", prefix=p),
        _qln(K[0], K[1], fnx_end[0], fnx_end[1], _QB, 2.0, dash="5 3", cls="q-construct q-dash", arrow="end", prefix=p),
        _qln(K[0], K[1], fny_end[0], fny_end[1], _QG, 2.0, dash="5 3", cls="q-construct q-dash", arrow="end", prefix=p),
        _qln(K[0], K[1] + 8, fg_end[0], fg_end[1], _QO, 2.7, cls="q-accent", arrow="end", prefix=p),

        # Kulka K i punkty P, O
        f'<circle class="q-solid" cx="{P[0]:.1f}" cy="{P[1] + 6:.1f}" r="3.2" fill="{_Q_INK}"/>',
        f'<circle class="q-solid" cx="{ox:.1f}" cy="{oy:.1f}" r="3.6" fill="{_Q_INK}"/>',
        f'<circle class="q-star-fill" cx="{K[0]:.1f}" cy="{K[1]:.1f}" r="9.5" fill="url(#{p}-sphere)" stroke="{_Q_INK}" stroke-width="1.5"/>',

        # Podpisy
        _qtxt(P[0] - 13, P[1] + 19, "P", "end", 11.4, _Q_INK, "bold"),
        _qtxt(ox - 10, oy + 14, "O", "end", 11.4, _Q_INK, "bold"),
        _qtxt(K[0] + 14, K[1] + 5, "K", "start", 11.8, _Q_INK, "bold"),
        _qtxt(ox + rx * 0.36, oy + 19, "r = 0,6 m", "middle", 9.6, _Q_INK, "bold"),
        _qtxt((P[0] + K[0]) / 2 + 10, (P[1] + K[1]) / 2 - 4, "l = 1 m", "start", 9.8, _Q_INK, "bold"),
        _qtxt(ox - 8, (P[1] + oy) / 2 + 6, "h = 0,8 m", "end", 8.8, _Q_MUTED),

        _qtxt(fn_end[0] - 11, fn_end[1] - 6, "F_n", "end", 11.6, _QG, "bold", "q-construct-text", italic=True),
        _qtxt(fny_end[0] + 8, (K[1] + fny_end[1]) / 2 + 2, "F_n cos θ", "start", 9.2, _QG, "bold", "q-construct-text"),
        _qtxt((K[0] + fnx_end[0]) / 2 + 2, K[1] - 9, "F_n sin θ", "middle", 8.8, _QB, "bold", "q-construct-text"),
        _qtxt(K[0] + 10, K[1] + 56, "F_g", "start", 11.6, _QO, "bold", "q-accent-text", italic=True),

        _qtxt(24, 360, "Pozioma składowa F_n sin θ pełni rolę siły dośrodkowej (skierowana do O).", "start", 8.4, _Q_MUTED),

        # --- Panel (b): równania i wynik przykładowy ---
        _qtxt(422, 58, "Geometria stożka:", "start", 9.2, _Q_MUTED, "bold"),
        _qtxt(422, 76, "l = 1 m  ·  r = l·sin θ = 0,6 m", "start", 9.4, _Q_INK),
        _qtxt(422, 94, "sin θ = 0,6  ·  cos θ = 0,8", "start", 9.4, _Q_INK, "bold"),

        _qln(422, 110, 586, 110, _Q_FRAME, 1.0),
        _qtxt(422, 132, "Równowaga w pionie:", "start", 9.2, _Q_MUTED, "bold"),
        _qbadge(420, 142, 168, 30, "F_n·cos θ = mg", _QGF, _QG, _QG, "q-construct-text", 10.2),

        _qtxt(422, 198, "Ruch po okręgu w poziomie:", "start", 9.2, _Q_MUTED, "bold"),
        _qbadge(420, 208, 168, 30, "F_n·sin θ = mv² / r", _QF, _QB, _QB, "q-construct-text", 10.0),

        _qtxt(422, 264, "Iloraz obu równań:", "start", 9.2, _Q_MUTED, "bold"),
        _qbadge(420, 274, 168, 30, "tan θ = v² / (r·g)", _QW, _QO, _QO, "q-accent-text", 10.2),

        _qln(422, 320, 586, 320, _Q_FRAME, 1.0),
        _qtxt(504, 340, "Dla m = 0,4 kg:", "middle", 9.0, _Q_MUTED, "bold"),
        _qtxt(504, 358, "F_n = 4,905 N · F_r = 2,943 N", "middle", 8.8, _Q_INK, "bold"),
    ]
    return _qsvg(p, 610, 386, "Wahadło stożkowe w przekroju z rozkładem siły napięcia nici", b)


# ---------- Temat 4 ----------

def f_momentum():
    a = Axes(60, 300, 330, 250, (-5, 3), (-1, 6))
    b = [a.draw(range(-5, 4), range(-1, 7), "p_x [kg·m/s]", "p_y [kg·m/s]"), seg(a, (0, -1), (0, 6), INK, 1.2), seg(a, (-5, 0), (3, 0), INK, 1.2)]
    b += [qvec(a, (0, 0), (2, 5), ACC, cls="q-construct"),
          qvec(a, (2, 5), (-4, 5), RED, 2.4, "8 5", cls="q-accent"),
          qvec(a, (0, 0), (-4, 5), GREEN, cls="q-construct")]
    b += [qtext(*a.p(1.4, 2.4), "p_przed", "start", 14, ACC, True, cls="q-construct-text"),
          qtext(*a.p(-1, 5.3), "J_W", "middle", 14, RED, True, cls="q-accent-text"),
          qtext(*a.p(-2.4, 2.4), "p_po", "end", 14, GREEN, True, cls="q-construct-text")]
    return dual(svg(430, 330, "".join(b)))


def f_momentum_sum():
    a = Axes(60, 310, 210, 270, (-3, 4), (-7, 7))
    b = [a.draw(range(-3, 5), range(-6, 7, 2), "p_x", "p_y"), seg(a, (0, -7), (0, 7), INK, 1.2), seg(a, (-3, 0), (4, 0), INK, 1.2)]
    b += [qvec(a, (0, 0), (3, 4), ACC, cls="q-construct"),
          qvec(a, (0, 0), (-1, 2), GREEN, cls="q-construct"),
          qvec(a, (0, 0), (-2, -6), RED, cls="q-accent")]
    b += [qtext(*a.p(3.1, 4.2), "p_1", "start", 15, ACC, True, cls="q-construct-text"),
          qtext(*a.p(-1.1, 2.3), "p_2", "end", 15, GREEN, True, cls="q-construct-text"),
          qtext(*a.p(-2.1, -6.1), "p_3", "end", 15, RED, True, cls="q-accent-text")]
    c = Axes(320, 260, 140, 200, (-0.5, 3.5), (-0.5, 6.5))
    b += [qvec(c, (0, 0), (3, 4), ACC, cls="q-construct"),
          qvec(c, (3, 4), (2, 6), GREEN, cls="q-construct"),
          qvec(c, (2, 6), (0, 0), RED, cls="q-accent"), dot(*c.p(0, 0), 3.5),
          qtext(*c.p(2.2, 1.6), "p_1", "start", 14, ACC, True, cls="q-construct-text"),
          qtext(*c.p(2.7, 5.3), "p_2", "start", 14, GREEN, True, cls="q-construct-text"),
          qtext(*c.p(0.7, 3.4), "p_3", "end", 14, RED, True, cls="q-accent-text"),
          text(390, 300, "suma = 0", size=14, weight="bold")]
    return dual(svg(500, 340, "".join(b)))


def cart(x, y, w, label, fill="#EAE4D8"):
    return (f'<rect class="q-fill" x="{x - w / 2:.1f}" y="{y - 34:.1f}" width="{w}" height="30" rx="5" fill="{fill}" stroke="{INK}" stroke-width="1.6"/>'
            + f'<circle cx="{x - w / 4:.1f}" cy="{y:.1f}" r="6" fill="white" stroke="{INK}" stroke-width="1.6"/>'
            + f'<circle cx="{x + w / 4:.1f}" cy="{y:.1f}" r="6" fill="white" stroke="{INK}" stroke-width="1.6"/>'
            + text(x, y - 14, label, size=12, weight="bold"))


def _qcart(cx, rail_y, w, h, top_label, sub_label, fill, stroke, tcls, bumper_side=None, hatch=False):
    """Wózek laboratoryjny na szynie z kołami i opcjonalnym zderzakiem/sprzęgiem."""
    wy = rail_y - 7.0
    body_y = wy - 4.0 - h
    out = [
        f'<rect class="q-fill" x="{cx - w / 2:.1f}" y="{body_y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="5" fill="{fill}" stroke="none"/>',
    ]
    if hatch:
        out.append(f'<rect class="q-drg-hatch" x="{cx - w / 2:.1f}" y="{body_y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="5" fill="none" stroke="none"/>')
    out += [
        f'<rect class="q-ghost" x="{cx - w / 2:.1f}" y="{body_y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="5" fill="none" stroke="{stroke}" stroke-width="1.8"/>',
        # Koła z piastami
        f'<circle class="q-star-fill" cx="{cx - w * 0.28:.1f}" cy="{wy:.1f}" r="6.8" fill="{_Q_PAPER}" stroke="{_Q_INK}" stroke-width="1.7"/>',
        f'<circle class="q-solid" cx="{cx - w * 0.28:.1f}" cy="{wy:.1f}" r="2.2" fill="{_Q_INK}"/>',
        f'<circle class="q-star-fill" cx="{cx + w * 0.28:.1f}" cy="{wy:.1f}" r="6.8" fill="{_Q_PAPER}" stroke="{_Q_INK}" stroke-width="1.7"/>',
        f'<circle class="q-solid" cx="{cx + w * 0.28:.1f}" cy="{wy:.1f}" r="2.2" fill="{_Q_INK}"/>',
        _qtxt(cx, body_y + h * 0.44 + 2, top_label, "middle", 12.2, stroke, "bold", tcls),
    ]
    if sub_label:
        out.append(_qtxt(cx, body_y + h * 0.78 + 2, sub_label, "middle", 9.6, _Q_MUTED, "bold"))
    if bumper_side in ("right", "left"):
        bx = cx + w / 2 if bumper_side == "right" else cx - w / 2
        sgn = 1 if bumper_side == "right" else -1
        out.append(_qln(bx, body_y + h / 2, bx + sgn * 8, body_y + h / 2, _Q_INK, 2.0))
        out.append(f'<rect class="q-solid" x="{bx + sgn * 8 - 2.2:.1f}" y="{body_y + h / 2 - 7:.1f}" width="4.4" height="14" rx="1" fill="{_Q_INK}"/>')
    return "".join(out)


def f_merge():
    p = "mzderz"
    # Skala prędkości: 1 m/s = 19 px -> v_A = 114 px, v_B = 57 px (dokładne 2 : 1!)
    vs = 19.0
    rail1, rail2 = 138.0, 294.0

    b = [
        _qpanel(10, 10, 590, 152, "(a) Przed zderzeniem — zderzenie czołowe niesprężyste"),
        _qpanel(10, 174, 590, 162, "(b) Po zderzeniu — połączone wózki (v_{po} = 0)", "q-accent-text", _QO),

        # --- Panel (a): przed zderzeniem ---
        _qtxt(584, 33, "p = 2·6 + 4·(−3) = 0 kg·m/s", "end", 9.6, _Q_MUTED, "bold"),
        _qground(32, 578, rail1, 8),
        # Szyna pomiarowa / oś x
        _qln(504, 58, 566, 58, _Q_INK, 1.3, arrow="end", prefix=p),
        _qtxt(573, 62, "x", "start", 11.2, _Q_INK, "bold", italic=True),

        _qcart(104, rail1, 84, 42, "A", "m_A = 2 kg", _QF, _QB, "q-construct-text", bumper_side="right", hatch=False),
        _qcart(492, rail1, 112, 42, "B", "m_B = 4 kg", _QW, _QO, "q-accent-text", bumper_side="left", hatch=True),

        # Wektory prędkości w dokładnej proporcji 2 : 1
        _qln(156, 102, 156 + 6 * vs, 102, _QB, 2.7, cls="q-construct", arrow="end", prefix=p),
        _qtxt(156 + 3 * vs, 91, "v_A = 6 m/s", "middle", 10.6, _QB, "bold", "q-construct-text"),
        _qln(426, 102, 426 - 3 * vs, 102, _QO, 2.7, cls="q-accent", arrow="end", prefix=p),
        _qtxt(426 - 1.5 * vs, 91, "v_B = −3 m/s", "middle", 10.6, _QO, "bold", "q-accent-text"),

        # --- Panel (b): po zderzeniu ---
        _qground(32, 578, rail2, 8),
        # Połączone wózki A + B z widocznym sprzęgiem
        _qcart(230, rail2, 84, 42, "A", "2 kg", _QF, _QB, "q-construct-text", hatch=False),
        _qcart(344, rail2, 112, 42, "B", "4 kg", _QW, _QO, "q-accent-text", hatch=True),
        # Złączony sprzęg magnetyczny między wózkami
        f'<rect class="q-solid" x="272" y="{rail2 - 40:.1f}" width="16" height="16" rx="2" fill="{_Q_INK}"/>',
        _qln(280, rail2 - 42, 280, rail2 - 66, _Q_MUTED, 1.0, dash="2 2"),
        _qtxt(280, rail2 - 72, "trwałe połączenie (6 kg)", "middle", 9.6, _Q_INK, "bold"),

        # Etykieta spoczynku + bilans pędu i energii
        _qbadge(420, 250, 152, 34, "v_{po} = 0  (spoczynek)", _QGF, _QG, _QG, "q-construct-text", 10.2),
        _qbadge(32, 250, 134, 34, "E_k: 54 J → 0 J", _QW, _QO, _QO, "q-accent-text", 9.8),
        _qtxt(305, 323, "Pęd całego układu zachowany (p_{przed} = p_{po} = 0), ale energia kinetyczna maleje.", "middle", 9.0, _Q_MUTED),
    ]
    return _qsvg(p, 610, 346, "Zderzenie niesprężyste dwóch wózków z ich trwałym połączeniem", b)


# ---------- Temat 5 ----------

def f_u_tube():
    p = "mutube"
    # Dokładna proporcja szerokości ramion: 0,1 m = 36 px, 0,2 m = 72 px (1 : 2)
    # Poziom dna: y0 = 294, powierzchnia cieczy: surf = 122, głębokość h = 0,3 m -> yA = 230
    lx0, lx1 = 68.0, 104.0     # lewe ramię 36 px (0,1 m)
    rx0, rx1 = 214.0, 286.0    # prawe ramię 72 px (0,2 m)
    top = 86.0
    surf = 128.0
    inner_y = 260.0
    y0 = 296.0
    yA = 230.0
    ax_x, bx_x = (lx0 + lx1) / 2, (rx0 + rx1) / 2

    liq_d = f"M{lx0:.1f} {surf:.1f} V{y0:.1f} H{rx1:.1f} V{surf:.1f} H{rx0:.1f} V{inner_y:.1f} H{lx1:.1f} V{surf:.1f} Z"
    wall_d = f"M{lx0 - 6:.1f} {top - 6:.1f} H{lx0:.1f} V{y0:.1f} H{rx1:.1f} V{top:.1f} H{rx1 + 6:.1f} M{lx1 + 6:.1f} {top - 6:.1f} H{lx1:.1f} V{inner_y:.1f} H{rx0:.1f} V{top:.1f} H{rx0 - 6:.1f}"

    b = [
        _qpanel(10, 10, 384, 326, "(a) Naczynie połączone w kształcie litery U"),
        _qpanel(408, 10, 192, 326, "(b) Ciśnienie hydrostatyczne"),

        # Ciecz wewnątrz rurki U
        f'<path class="q-fill" d="{liq_d}" fill="{_QWATER}" stroke="none"/>',
        f'<path class="q-drg-hatch" d="{liq_d}" fill="none" stroke="none"/>',

        # Ścianki szklane U-rurki (z drobnymi kołnierzami u góry)
        f'<path d="{wall_d}" fill="none" stroke="{_Q_INK}" stroke-width="2.2" stroke-linejoin="round"/>',
        _qln(lx0, surf, lx1, surf, _QB, 2.2, cls="q-construct"),
        _qln(rx0, surf, rx1, surf, _QB, 2.2, cls="q-construct"),

        # Strzałki ciśnienia atmosferycznego p_0 nad obiema powierzchniami
        _qln(ax_x, 96, ax_x, surf - 4, _QO, 1.9, cls="q-accent", arrow="end", prefix=p),
        _qtxt(ax_x, 89, "p_0", "middle", 11.2, _QO, "bold", "q-accent-text", italic=True),
        _qln(bx_x, 96, bx_x, surf - 4, _QO, 1.9, cls="q-accent", arrow="end", prefix=p),
        _qtxt(bx_x, 89, "p_0", "middle", 11.2, _QO, "bold", "q-accent-text", italic=True),

        # Wymiary szerokości ramion (podpis nad wylotami)
        _qdim_h(lx0, lx1, 66, "0,1 m", p, _Q_MUTED, "", "", -6, 9.2),
        _qdim_h(rx0, rx1, 66, "0,2 m", p, _Q_MUTED, "", "", -6, 9.2),

        # Pozioma linia porównawcza punktów A i B
        _qln(46, yA, 314, yA, _QB, 1.35, dash="5 3", cls="q-construct q-dash"),
        f'<circle class="q-solid" cx="{ax_x:.1f}" cy="{yA:.1f}" r="4.6" fill="{_QB}"/>',
        f'<circle class="q-solid" cx="{bx_x:.1f}" cy="{yA:.1f}" r="4.6" fill="{_QB}"/>',
        _qtxt(ax_x, yA - 9, "A", "middle", 11.4, _QB, "bold", "q-construct-text"),
        _qtxt(bx_x, yA - 9, "B", "middle", 11.4, _QB, "bold", "q-construct-text"),

        # Wymiar głębokości h = 0,3 m po prawej
        _qln(rx1 + 4, surf, 326, surf, _Q_MUTED, 0.9, dash="2 2"),
        _qln(rx1 + 4, yA, 326, yA, _Q_MUTED, 0.9, dash="2 2"),
        _qdim_v(320, surf, yA, "h = 0,3 m", p, _Q_INK, "", "", 1, 9.4, 7),

        # Etykieta wspólnego poziomu i podstawy
        _qtxt(176, 318, "Ten sam poziom swobodnej powierzchni w obu ramionach", "middle", 8.8, _Q_MUTED),

        # --- Panel (b): wzór i wniosek ---
        _qtxt(422, 58, "Jednorodna ciecz w równowadze:", "start", 9.0, _Q_MUTED, "bold"),
        _qbadge(420, 70, 168, 32, "p = p_0 + ρ·g·h", _QF, _QB, _QB, "q-construct-text", 11.0),

        _qtxt(422, 128, "Na jednej poziomej linii:", "start", 9.2, _Q_MUTED, "bold"),
        _qbadge(420, 140, 168, 32, "p_A = p_B", _QW, _QO, _QO, "q-accent-text", 11.2),

        _qln(422, 192, 586, 192, _Q_FRAME, 1.0),
        _qtxt(422, 214, "Woda (ρ = 1000 kg/m³):", "start", 9.2, _Q_MUTED, "bold"),
        _qtxt(422, 233, "h_A = h_B = 0,3 m", "start", 9.6, _Q_INK),
        _qtxt(422, 253, "p_h = ρ·g·h = 2943 Pa", "start", 9.6, _QB, "bold", "q-construct-text"),

        _qln(422, 272, 586, 272, _Q_FRAME, 1.0),
        _qtxt(504, 294, "Ciśnienie nie zależy od", "middle", 8.8, _Q_MUTED),
        _qtxt(504, 310, "szerokości ani kształtu", "middle", 8.8, _Q_MUTED),
        _qtxt(504, 326, "naczynia.", "middle", 8.8, _Q_INK, "bold"),
    ]
    return _qsvg(p, 610, 346, "Naczynie U-kształtne o różnych szerokościach ramion z punktami A i B na jednym poziomie", b)


def f_press():
    p = "mprasa"
    # Mały cylinder po lewej (36 px, S_1 = 4 cm²), duży po prawej (96 px, S_2 = 20 cm²)
    lx0, lx1 = 88.0, 124.0
    rx0, rx1 = 212.0, 308.0
    top = 104.0
    bot = 276.0
    inner_bot = 236.0
    p1_y = 148.0   # początkowy poziom dolnej krawędzi lewego tłoka
    p2_y = 148.0   # początkowy poziom dolnej krawędzi prawego tłoka
    p_h = 13.0
    d1 = 55.0      # przemieszczenie małego tłoka w dół (5 cm -> 55 px)
    d2 = 11.0      # przemieszczenie dużego tłoka w górę (1 cm -> 11 px, dokładne 5 : 1!)
    lcx = (lx0 + lx1) / 2
    rcx = (rx0 + rx1) / 2

    liq_d = f"M{lx0:.1f} {p1_y:.1f} V{bot:.1f} H{rx1:.1f} V{p2_y:.1f} H{rx0:.1f} V{inner_bot:.1f} H{lx1:.1f} V{p1_y:.1f} Z"
    wall_d = f"M{lx0:.1f} {top:.1f} V{bot:.1f} H{rx1:.1f} V{top:.1f} M{lx1:.1f} {top:.1f} V{inner_bot:.1f} H{rx0:.1f} V{top:.1f}"

    b = [
        _qpanel(10, 10, 384, 316, "(a) Prasa hydrauliczna (przekrój)"),
        _qpanel(408, 10, 192, 316, "(b) Prawo Pascala"),

        # Ciecz wewnątrz prasy
        f'<path class="q-fill" d="{liq_d}" fill="{_QWATER}" stroke="none"/>',
        f'<path class="q-drg-hatch" d="{liq_d}" fill="none" stroke="none"/>',

        # Strzałki rozchodzenia się przyrostu ciśnienia Δp w cieczy
        _qln(lcx, 218, lcx, 256, _QB, 1.1, dash="3 2", cls="q-construct", arrow="end", prefix=p),
        _qln(lcx + 14, 256, rcx - 24, 256, _QB, 1.1, dash="3 2", cls="q-construct", arrow="end", prefix=p),
        _qln(rcx, 256, rcx, 174, _QB, 1.1, dash="3 2", cls="q-construct", arrow="end", prefix=p),
        _qtxt((lx1 + rx0) / 2, 249, "Δp wszędzie równe", "middle", 8.2, _QB, "bold", "q-construct-text"),

        # Ścianki cylindrów
        f'<path d="{wall_d}" fill="none" stroke="{_Q_INK}" stroke-width="2.3" stroke-linejoin="round"/>',

        # Tłoczyska i tłoki (z kreskowaniem i linią uszczelki)
        f'<rect class="q-fill" x="{lcx - 3.5:.1f}" y="94" width="7" height="{p1_y - p_h - 94:.1f}" fill="{_QSTONE}" stroke="none"/>',
        f'<rect class="q-ghost" x="{lcx - 3.5:.1f}" y="94" width="7" height="{p1_y - p_h - 94:.1f}" fill="none" stroke="{_Q_INK}" stroke-width="1.3"/>',
        f'<rect class="q-fill" x="{lx0 + 1.5:.1f}" y="{p1_y - p_h:.1f}" width="{lx1 - lx0 - 3:.1f}" height="{p_h:.1f}" fill="{_QSTONE}" stroke="none"/>',
        f'<rect class="q-hatch-alt" x="{lx0 + 1.5:.1f}" y="{p1_y - p_h:.1f}" width="{lx1 - lx0 - 3:.1f}" height="{p_h:.1f}" fill="none" stroke="{_Q_INK}" stroke-width="1.4"/>',

        f'<rect class="q-fill" x="{rcx - 5:.1f}" y="94" width="10" height="{p2_y - p_h - 94:.1f}" fill="{_QSTONE}" stroke="none"/>',
        f'<rect class="q-ghost" x="{rcx - 5:.1f}" y="94" width="10" height="{p2_y - p_h - 94:.1f}" fill="none" stroke="{_Q_INK}" stroke-width="1.3"/>',
        f'<rect class="q-fill" x="{rx0 + 1.5:.1f}" y="{p2_y - p_h:.1f}" width="{rx1 - rx0 - 3:.1f}" height="{p_h:.1f}" fill="{_QSTONE}" stroke="none"/>',
        f'<rect class="q-hatch-alt" x="{rx0 + 1.5:.1f}" y="{p2_y - p_h:.1f}" width="{rx1 - rx0 - 3:.1f}" height="{p_h:.1f}" fill="none" stroke="{_Q_INK}" stroke-width="1.4"/>',

        # Przerywane położenia końcowe tłoków
        f'<rect class="q-ghost" x="{lx0 + 2:.1f}" y="{p1_y - p_h + d1:.1f}" width="{lx1 - lx0 - 4:.1f}" height="{p_h:.1f}" fill="none" stroke="{_Q_INK}" stroke-width="1.15" stroke-dasharray="4 3"/>',
        f'<rect class="q-ghost" x="{rx0 + 2:.1f}" y="{p2_y - p_h - d2:.1f}" width="{rx1 - rx0 - 4:.1f}" height="{p_h:.1f}" fill="none" stroke="{_Q_INK}" stroke-width="1.15" stroke-dasharray="4 3"/>',

        # Wymiary przemieszczeń d_1 = 5 cm i d_2 = 1 cm (dokładna proporcja 5 : 1)
        _qln(lx0 - 16, p1_y - p_h / 2, lx0, p1_y - p_h / 2, _Q_MUTED, 0.8, dash="2 2"),
        _qln(lx0 - 16, p1_y - p_h / 2 + d1, lx0, p1_y - p_h / 2 + d1, _Q_MUTED, 0.8, dash="2 2"),
        _qdim_v(lx0 - 14, p1_y - p_h / 2, p1_y - p_h / 2 + d1, "d_1 = 5 cm", p, _Q_INK, "", "", -1, 8.8, 6),

        _qln(rx1, p2_y - p_h / 2, rx1 + 16, p2_y - p_h / 2, _Q_MUTED, 0.8, dash="2 2"),
        _qln(rx1, p2_y - p_h / 2 - d2, rx1 + 16, p2_y - p_h / 2 - d2, _Q_MUTED, 0.8, dash="2 2"),
        _qdim_v(rx1 + 14, p2_y - p_h / 2 - d2, p2_y - p_h / 2, "d_2 = 1 cm", p, _Q_INK, "", "", 1, 8.8, 6),

        # Siły F_1 (w dół) i F_2 (w górę)
        _qln(lcx, 48, lcx, 92, _QB, 2.6, cls="q-construct", arrow="end", prefix=p),
        _qtxt(lcx + 10, 68, "F_1", "start", 12.2, _QB, "bold", "q-construct-text", italic=True),
        _qln(rcx, 92, rcx, 44, _QO, 3.2, cls="q-accent", arrow="end", prefix=p),
        _qtxt(rcx + 12, 66, "F_2", "start", 12.6, _QO, "bold", "q-accent-text", italic=True),

        # Podpisy pól powierzchni tłoków
        _qtxt(lcx, 297, "S_1 = 4 cm²", "middle", 10.0, _QB, "bold", "q-construct-text"),
        _qtxt(rcx, 297, "S_2 = 20 cm²", "middle", 10.0, _QO, "bold", "q-accent-text"),

        # --- Panel (b): zależności ---
        _qtxt(422, 58, "Przekazanie ciśnienia:", "start", 9.2, _Q_MUTED, "bold"),
        _qbadge(420, 70, 168, 32, "F_1 / S_1 = F_2 / S_2", _QF, _QB, _QB, "q-construct-text", 10.4),

        _qtxt(422, 128, "Nieściśliwa ciecz (V = const):", "start", 9.0, _Q_MUTED, "bold"),
        _qbadge(420, 140, 168, 32, "S_1·d_1 = S_2·d_2", _QGF, _QG, _QG, "q-construct-text", 10.4),

        _qln(422, 192, 586, 192, _Q_FRAME, 1.0),
        _qtxt(422, 214, "Przełożenie tej prasy:", "start", 9.2, _Q_MUTED, "bold"),
        _qtxt(422, 234, "S_2 / S_1 = 20 / 4 = 5", "start", 9.8, _Q_INK, "bold"),
        _qtxt(422, 254, "d_1 / d_2 = 5 / 1 = 5", "start", 9.8, _Q_INK),
        _qbadge(420, 268, 168, 32, "F_2 = 5·F_1  (bez strat)", _QW, _QO, _QO, "q-accent-text", 9.9),
    ]
    return _qsvg(p, 610, 336, "Prasa hydrauliczna z małym tłokiem 4 cm² i dużym tłokiem 20 cm²", b)


def f_submerged():
    p = "mwyp"
    tx0, tx1 = 80.0, 320.0
    t_top, t_bot = 68.0, 300.0
    surf = 98.0
    # Sześcian całkowicie zanurzony (bez kontaktu z dnem)
    cx0, cx1 = 166.0, 234.0
    cy0, cy1 = 176.0, 240.0
    cmx = (cx0 + cx1) / 2
    cmy = (cy0 + cy1) / 2

    b = [
        _qpanel(10, 10, 384, 326, "(a) Siły nacisku na sześcian w wodzie"),
        _qpanel(408, 10, 192, 326, "(b) Siła wyporu (Archimedes)"),

        # Woda w naczyniu
        f'<rect class="q-fill" x="{tx0:.1f}" y="{surf:.1f}" width="{tx1 - tx0:.1f}" height="{t_bot - surf:.1f}" fill="{_QWATER}" stroke="none"/>',
        f'<rect class="q-drg-hatch" x="{tx0:.1f}" y="{surf:.1f}" width="{tx1 - tx0:.1f}" height="{t_bot - surf:.1f}" fill="none" stroke="none"/>',

        # Ścianki zlewki (z kołnierzami u góry)
        f'<path d="M{tx0 - 8:.1f} {t_top:.1f} H{tx0:.1f} V{t_bot:.1f} H{tx1:.1f} V{t_top:.1f} H{tx1 + 8:.1f}" fill="none" stroke="{_Q_INK}" stroke-width="2.2" stroke-linejoin="round"/>',
        _qln(tx0, surf, tx1, surf, _QB, 2.2, cls="q-construct"),
        _qtxt(tx1 - 10, surf + 16, "woda", "end", 9.6, _QB, "bold", "q-construct-text"),

        # Sześcian zanurzony (szary / biały w Feynman)
        f'<rect class="q-fill" x="{cx0:.1f}" y="{cy0:.1f}" width="{cx1 - cx0:.1f}" height="{cy1 - cy0:.1f}" rx="2" fill="#D5CCB9" stroke="none"/>',
        f'<rect class="q-badge" x="{cx0:.1f}" y="{cy0:.1f}" width="{cx1 - cx0:.1f}" height="{cy1 - cy0:.1f}" rx="2" fill="#D5CCB9" stroke="{_Q_INK}" stroke-width="1.8"/>',
        _qtxt(cmx, cmy + 4, "V = 1 dm³", "middle", 9.8, _Q_INK, "bold"),

        # Siły nacisku na ściany boczne (wszystkie 4 jednakowej długości zgodnie z podpisem)
        *[_qln(cx0 - 38, yy, cx0 - 3, yy, _Q_INK, 1.8, arrow="end", prefix=p) for yy in (cy0 + 18, cy1 - 18)],
        *[_qln(cx1 + 38, yy, cx1 + 3, yy, _Q_INK, 1.8, arrow="end", prefix=p) for yy in (cy0 + 18, cy1 - 18)],
        _qtxt(cx0 - 44, cmy + 3, "znoszą się", "end", 8.2, _Q_MUTED),

        # Siła nacisku na górną ścianę (krótsza) i dolną ścianę (dłuższa)
        _qln(cmx - 14, cy0 - 34, cmx - 14, cy0 - 3, _Q_INK, 1.9, arrow="end", prefix=p),
        _qtxt(cmx - 21, cy0 - 20, "F_{góra}", "end", 8.8, _Q_INK, "bold"),

        _qln(cmx, cy1 + 52, cmx, cy1 + 3, _Q_INK, 2.3, arrow="end", prefix=p),
        _qtxt(cmx + 9, cy1 + 34, "F_{dół} > F_{góra}", "start", 8.8, _Q_INK, "bold"),

        # Wypadkowa siła wyporu F_w skierowana w górę (przesunięta w prawo od F_góra)
        _qln(cmx + 16, cy0 - 4, cmx + 16, cy0 - 62, _QO, 3.0, cls="q-accent", arrow="end", prefix=p),
        _qtxt(cmx + 25, cy0 - 40, "F_w", "start", 12.6, _QO, "bold", "q-accent-text", italic=True),

        # Przypis
        _qtxt(200, 319, "Sześcian nie dotyka dna — wypadkowa nacisków to F_w.", "middle", 8.8, _Q_MUTED),

        # --- Panel (b): prawo Archimedesa ---
        _qtxt(422, 58, "Wartość siły wyporu:", "start", 9.2, _Q_MUTED, "bold"),
        _qbadge(420, 70, 168, 34, "F_w = ρ_{płynu}·g·V_{zan}", _QW, _QO, _QO, "q-accent-text", 9.8),

        _qtxt(422, 130, "Bilans nacisków:", "start", 9.2, _Q_MUTED, "bold"),
        _qtxt(422, 150, "poziom: F_{lewa} = F_{prawa}", "start", 9.4, _Q_INK),
        _qtxt(422, 170, "pion: F_w = F_{dół} − F_{góra}", "start", 9.4, _Q_INK, "bold"),

        _qln(422, 190, 586, 190, _Q_FRAME, 1.0),
        _qtxt(422, 212, "Dla V = 1 dm³ = 0,001 m³:", "start", 9.0, _Q_MUTED, "bold"),
        _qtxt(422, 231, "woda: ρ = 1000 kg/m³", "start", 9.2, _Q_INK),
        _qbadge(420, 244, 168, 30, "F_w = 9,81 N", _QF, _QB, _QB, "q-construct-text", 10.6),

        _qtxt(504, 298, "W jednorodnej cieczy F_w", "middle", 8.6, _Q_MUTED),
        _qtxt(504, 314, "nie zależy od głębokości.", "middle", 8.6, _Q_MUTED),
    ]
    return _qsvg(p, 610, 346, "Sześcian 1 dm³ całkowicie zanurzony w wodzie i siła wyporu", b)


def barometer(cx, base, scale, h_label, top_label, atm_label, hide_scale=False):
    tube_w = 16
    surf = base
    h = 1.0 * scale
    top = surf - 1.2 * scale
    b = [f'<rect class="q-fill" x="{cx - 90}" y="{surf}" width="180" height="50" fill="{WATER}"/>',
         f'<path d="M{cx - 90} {surf - 20}V{surf + 50}H{cx + 90}V{surf - 20}" fill="none" stroke="{INK}" stroke-width="2.2"/>',
         f'<rect class="q-fill" x="{cx - tube_w / 2}" y="{surf - h:.1f}" width="{tube_w}" height="{h + 30:.1f}" fill="{WATER}"/>',
         f'<path d="M{cx - tube_w / 2} {surf + 30}V{top:.1f}H{cx + tube_w / 2}V{surf + 30}" fill="none" stroke="{INK}" stroke-width="1.8"/>',
         line(cx - 130, surf, cx + 130, surf, INK, 1, dash="5 4"),
         f'<line class="q-construct" x1="{cx - tube_w / 2}" y1="{surf - h:.1f}" x2="{cx + tube_w / 2}" y2="{surf - h:.1f}" stroke="{ACC}" stroke-width="1.8"/>',
         f'<circle class="q-solid" cx="{cx}" cy="{surf}" r="3.5" fill="{ACC}"/>',
         f'<circle class="q-solid" cx="{cx + 55}" cy="{surf}" r="3.5" fill="{ACC}"/>',
         bar(cx - 40, surf, cx - 40, surf - h, h_label, INK, -1),
         text(cx + 14, (top + surf - h) / 2 + 5, top_label, "start", 12, ACC), text(cx + 40, surf - 28, atm_label, "start", 12, ACC),
         text(cx + 134, surf + 4, "y = 0", "start", 12)]
    del hide_scale
    return "".join(b)


def f_barometer():
    p = "mbar"
    cx = 196.0
    surf = 256.0
    h = 158.0            # h = 1 m
    tw = 24.0            # szerokość rurki
    tube_top = 60.0      # zaokrąglona góra rurki zamkniętej
    dish_hw = 104.0
    dish_bot = 304.0
    dish_top = 236.0

    # Przestrzeń nad słupem (para)
    vap_d = f"M{cx - tw / 2:.1f} {surf - h:.1f} V{tube_top + tw / 2:.1f} A{tw / 2:.1f} {tw / 2:.1f} 0 0 1 {cx + tw / 2:.1f} {tube_top + tw / 2:.1f} V{surf - h:.1f} Z"
    tube_d = f"M{cx - tw / 2:.1f} {surf + 32:.1f} V{tube_top + tw / 2:.1f} A{tw / 2:.1f} {tw / 2:.1f} 0 0 1 {cx + tw / 2:.1f} {tube_top + tw / 2:.1f} V{surf + 32:.1f}"

    b = [
        _qpanel(10, 10, 384, 326, "(a) Barometr cieczowy (Torricellego)"),
        _qpanel(408, 10, 192, 326, "(b) Równowaga ciśnień"),

        # Ciecz w zbiorniku
        f'<rect class="q-fill" x="{cx - dish_hw:.1f}" y="{surf:.1f}" width="{2 * dish_hw:.1f}" height="{dish_bot - surf:.1f}" fill="{_QWATER}" stroke="none"/>',
        f'<rect class="q-drg-hatch" x="{cx - dish_hw:.1f}" y="{surf:.1f}" width="{2 * dish_hw:.1f}" height="{dish_bot - surf:.1f}" fill="none" stroke="none"/>',
        # Ciecz w rurce
        f'<rect class="q-fill" x="{cx - tw / 2:.1f}" y="{surf - h:.1f}" width="{tw:.1f}" height="{h + 32:.1f}" fill="{_QWATER}" stroke="none"/>',
        f'<rect class="q-drg-hatch" x="{cx - tw / 2:.1f}" y="{surf - h:.1f}" width="{tw:.1f}" height="{h + 32:.1f}" fill="none" stroke="none"/>',
        # Przestrzeń pary nad słupem (lekki ciepły odcień)
        f'<path class="q-fill" d="{vap_d}" fill="{_QW}" stroke="none"/>',
        # Kropki pary (czytelne również w Feynman)
        *[f'<circle class="q-solid" cx="{cx + dx:.1f}" cy="{dy:.1f}" r="1.4" fill="{_QO}"/>'
          for dx, dy in ((-5, 72), (4, 76), (-2, 84), (6, 89), (-6, 91))],

        # Ścianki zbiornika i zamkniętej rurki
        f'<path d="M{cx - dish_hw - 6:.1f} {dish_top:.1f} H{cx - dish_hw:.1f} V{dish_bot:.1f} H{cx + dish_hw:.1f} V{dish_top:.1f} H{cx + dish_hw + 6:.1f}" fill="none" stroke="{_Q_INK}" stroke-width="2.2" stroke-linejoin="round"/>',
        f'<path d="{tube_d}" fill="none" stroke="{_Q_INK}" stroke-width="2.0" stroke-linejoin="round"/>',

        # Powierzchnia cieczy w zbiorniku i na czole słupa
        _qln(cx - dish_hw, surf, cx - tw / 2, surf, _QB, 2.0, cls="q-construct"),
        _qln(cx + tw / 2, surf, cx + dish_hw, surf, _QB, 2.0, cls="q-construct"),
        _qln(cx - tw / 2, surf - h, cx + tw / 2, surf - h, _QB, 2.2, cls="q-construct"),

        # Poziom odniesienia y = 0 + punkty równych ciśnień
        _qln(46, surf, 344, surf, _QB, 1.25, dash="5 3", cls="q-construct q-dash"),
        f'<circle class="q-solid" cx="{cx:.1f}" cy="{surf:.1f}" r="4.0" fill="{_QB}"/>',
        f'<circle class="q-solid" cx="{cx + 62:.1f}" cy="{surf:.1f}" r="4.0" fill="{_QB}"/>',
        _qtxt(348, surf + 4, "y = 0", "start", 9.6, _Q_INK, "bold"),

        # Strzałki ciśnienia atmosferycznego p_at na otwartej powierzchni
        _qln(cx - 64, 212, cx - 64, surf - 4, _QO, 2.0, cls="q-accent", arrow="end", prefix=p),
        _qtxt(cx - 64, 204, "p_{at}", "middle", 10.6, _QO, "bold", "q-accent-text", italic=True),
        _qln(cx + 62, 212, cx + 62, surf - 4, _QO, 2.0, cls="q-accent", arrow="end", prefix=p),
        _qtxt(cx + 62, 204, "p_{at}", "middle", 10.6, _QO, "bold", "q-accent-text", italic=True),

        # Etykieta pary nad słupem (z odnośnikiem)
        _qln(cx + tw / 2 + 2, 80, cx + 44, 80, _QO, 1.0, cls="q-accent"),
        _qtxt(cx + 49, 84, "p_{pary}", "start", 10.8, _QO, "bold", "q-accent-text", italic=True),
        _qtxt(cx + 49, 99, "(para nasycona)", "start", 8.4, _Q_MUTED),

        # Wymiar wysokości słupa h = 1 m
        _qln(120, surf - h, cx - tw / 2 - 2, surf - h, _Q_MUTED, 0.9, dash="2 2"),
        _qdim_v(122, surf - h, surf, "h = 1 m", p, _Q_INK, "", "", -1, 10.2, 7),

        _qtxt(196, 322, "Różnica poziomów odpowiada różnicy p_{at} − p_{pary}", "middle", 8.6, _Q_MUTED),

        # --- Panel (b): równanie barometru ---
        _qtxt(422, 58, "Na poziomie y = 0:", "start", 9.2, _Q_MUTED, "bold"),
        _qbadge(420, 70, 168, 34, "p_{at} = p_{pary} + ρ·g·h", _QW, _QO, _QO, "q-accent-text", 10.0),

        _qtxt(422, 130, "Przekształcenie:", "start", 9.2, _Q_MUTED, "bold"),
        _qbadge(420, 142, 168, 32, "ρ·g·h = p_{at} − p_{pary}", _QF, _QB, _QB, "q-construct-text", 9.8),

        _qln(422, 194, 586, 194, _Q_FRAME, 1.0),
        _qtxt(422, 216, "Przykład z lekcji:", "start", 9.2, _Q_MUTED, "bold"),
        _qtxt(422, 236, "ρ = 9000 kg/m³  ·  h = 1 m", "start", 9.2, _Q_INK),
        _qtxt(422, 255, "p_{pary} = 100 Pa", "start", 9.2, _Q_INK),
        _qtxt(422, 276, "p_{at} = 88 390 Pa", "start", 10.0, _QO, "bold", "q-accent-text"),

        _qtxt(504, 304, "Nad słupem nie musi", "middle", 8.6, _Q_MUTED),
        _qtxt(504, 319, "panować próżnia idealna.", "middle", 8.6, _Q_MUTED),
    ]
    return _qsvg(p, 610, 346, "Barometr cieczowy z wysokością słupa 1 m, ciśnieniem pary i ciśnieniem atmosferycznym", b)


# ---------- Wiązki fizLOGOS ----------

def m01():
    a = Axes(60, 200, 230, 160, (0, 4.3), (-3, 3))
    b = [panel_title(20, 22, "A"), a.draw(range(0, 5), range(-3, 4), "t [s]", "v_x [m/s]"), seg(a, (0, 0), (4.3, 0), INK, 1.2),
         poly([a.p(0, -2), a.p(2, 2), a.p(4, 2)], ACC, 2.6)]
    g = 350
    b += [panel_title(g + 30, 22, "B"), line(g + 40, 225, g + 230, 225, INK, 2), line(g + 50, 225, g + 50, 40, INK, 1.4, arrow=True),
          line(g + 50, 225, g + 240, 225, INK, 1.4, arrow=True), text(g + 240, 214, "x [m]", "end", 12), text(g + 56, 42, "y [m]", "start", 12),
          dot(g + 50, 95), arrow(g + 50, 95, g + 120, 95, GREEN), text(g + 85, 84, "6 m/s", size=12, c=GREEN), bar(g + 34, 225, g + 34, 95, "4,905 m", INK, -1)]
    g = 620
    b += [panel_title(g + 10, 22, "C"), line(g + 20, 225, g + 150, 225, INK, 2), dot(g + 70, 95), arrow(g + 70, 95, g + 70, 40, GREEN),
          text(g + 80, 56, "4,905 m/s", "start", 12, GREEN), bar(g + 54, 225, g + 54, 95, "4,905 m", INK, -1)]
    return svg(800, 250, "".join(b))


def m02():
    a = Axes(60, 220, 260, 180, (0, 5.3), (0, 20))
    b = [panel_title(20, 22, "A"), a.draw(range(0, 6), range(0, 21, 4), "t [s]", "p_x [kg·m/s]"),
         poly([a.p(0, 4), a.p(3, 16), a.p(5, 8)], ACC, 2.6), dot(*a.p(3, 16), 4), dot(*a.p(5, 8), 4)]
    s = 62
    ox, oy = 410, 225
    P = lambda x, y: (ox + x * s, oy - y * s)  # noqa: E731
    b += [panel_title(380, 22, "B"), polygon([P(0, 0), P(4, 3), P(4, 0)], "#EFEAE0", INK, 1.6), arc(*P(0, 0), 40, 0, 36.87),
          text(P(0, 0)[0] + 50, P(0, 0)[1] - 8, "α", "start", 15, italic=True)]
    c = P(2, 1.5)
    ang = math.atan2(3, 4)
    w, h = 54, 22
    b.append(f'<g transform="translate({c[0]:.1f} {c[1]:.1f}) rotate({-math.degrees(ang):.2f})">'
             + rect(-w / 2, -h - 8, w, h, "#EAE4D8", INK, 1.6, 4)
             + f'<circle cx="{-w / 4}" cy="-5" r="5" fill="#777" stroke="{INK}"/><circle cx="{w / 4}" cy="-5" r="5" fill="#777" stroke="{INK}"/>'
             + "</g>")
    base = (ox + 30, 80)
    b += [arrow(*base, base[0] - 0.8 * 48, base[1] + 0.6 * 48, INK, 1.4), arrow(*base, base[0] - 0.6 * 48, base[1] - 0.8 * 48, INK, 1.4),
          text(base[0] - 0.8 * 48 - 4, base[1] + 0.6 * 48 + 14, "x′", "middle", 13, italic=True),
          text(base[0] - 0.6 * 48 - 6, base[1] - 0.8 * 48, "y′", "end", 13, italic=True)]
    return svg(680, 260, "".join(b))


def m03():
    b = [panel_title(20, 22, "A")]
    O = (110, 140)
    r = 70
    b += [f'<circle cx="{O[0]}" cy="{O[1]}" r="{r}" fill="#EFEAE0" stroke="{INK}" stroke-width="1.8"/>', dot(*O, 3.5), dot(O[0] + r, O[1], 5, ACC),
          line(*O, O[0] + r, O[1], INK, 1.1, dash="4 3"), text(O[0] + r / 2, O[1] + 16, "R = 0,5 m", size=11),
          text(O[0] + r + 8, O[1] - 6, "P", "start", 14, weight="bold"), arc(*O, r + 16, 20, 80, ACC, 2, True), text(O[0] - 6, O[1] + 16, "O", "end", 13)]
    b += [panel_title(230, 22, "B")]
    C = (320, 140)
    R = 80
    b += [f'<circle cx="{C[0]}" cy="{C[1]}" r="{R}" fill="none" stroke="{INK}" stroke-width="1.8"/>', dot(*C, 3.5), line(*C, C[0], C[1] - R, INK, 1, dash="4 3"),
          dot(C[0], C[1] + R, 5, ACC), dot(C[0], C[1] - R, 5, ACC), text(C[0] + 10, C[1] + R + 4, "D (dół)", "start", 12),
          text(C[0] + 10, C[1] - R - 6, "G (góra)", "start", 12), text(C[0] + 6, C[1] - R / 2, "l = 1 m", "start", 11), text(C[0] - 6, C[1] + 16, "O", "end", 13)]
    b += [panel_title(450, 22, "C")]
    P = (520, 50)
    L = 150
    K = (P[0] + L * math.sin(math.radians(45)), P[1] + L * math.cos(math.radians(45)))
    Oc = (P[0], K[1])
    b += [line(P[0] - 30, P[1], P[0] + 30, P[1], INK, 3), line(*P, *K, INK, 1.8), line(*P, *Oc, INK, 1, dash="4 3"), line(*Oc, *K, INK, 1, dash="4 3"),
          f'<ellipse cx="{Oc[0]:.1f}" cy="{Oc[1]:.1f}" rx="{K[0] - Oc[0]:.1f}" ry="22" fill="none" stroke="{INK}" stroke-width="1.2" stroke-dasharray="6 4"/>',
          dot(*K, 6, ACC), dot(*Oc, 3), arc(*P, 36, -90, -45), text(P[0] + 10, P[1] + 52, "θ", "start", 14, italic=True),
          text(P[0] - 36, P[1] + 5, "P", "end", 13, weight="bold"), text(K[0] + 10, K[1] + 4, "K", "start", 13, weight="bold"),
          text(Oc[0] - 8, Oc[1] + 4, "O", "end", 13), text((Oc[0] + K[0]) / 2, Oc[1] + 16, "r", size=13, italic=True),
          text((P[0] + K[0]) / 2 + 10, (P[1] + K[1]) / 2 - 4, "l = 0,981 m", "start", 11)]
    return svg(700, 250, "".join(b))


def m04():
    a = Axes(50, 230, 180, 180, (-1, 6), (-1, 6))
    b = [panel_title(20, 22, "A"), a.draw(range(-1, 7), range(-1, 7), "v_x", "v_y"), seg(a, (-1, 0), (6, 0), INK, 1.2), seg(a, (0, -1), (0, 6), INK, 1.2),
         vec(a, (0, 0), (1, 1), GREEN), vec(a, (0, 0), (4, 5), ACC), text(*a.p(1.2, 0.2), "przed", "start", 11, GREEN),
         text(*a.p(4.1, 5.1), "po 0,5 s", "start", 11, ACC)]
    k = 24
    b += [panel_title(280, 22, "B"), text(290, 48, "przed", "start", 12)]
    A0, B0 = (300, 110), (450, 110)
    b += [dot(*A0, 5), dot(*B0, 5), arrow(*A0, A0[0] + 5 * k, A0[1], ACC), text(A0[0], A0[1] + 20, "A", size=13, weight="bold"),
          text(B0[0], B0[1] + 20, "B", size=13, weight="bold"), text(A0[0] + 60, A0[1] - 10, "5 m/s", size=11, c=ACC)]
    A1, B1 = (310, 190), (410, 190)
    b += [text(290, 150, "po", "start", 12), dot(*A1, 5), dot(*B1, 5), arrow(*A1, A1[0] + 1 * k, A1[1] + 2 * k, ACC),
          arrow(*B1, B1[0] + 2 * k, B1[1] - 1 * k, GREEN), text(A1[0] - 10, A1[1] - 6, "A", "end", 13, weight="bold"),
          text(B1[0] - 10, B1[1] - 6, "B", "end", 13, weight="bold"), text(A1[0] + 30, A1[1] + 50, "[1; −2] m/s", "start", 11, ACC),
          text(B1[0] + 52, B1[1] - 30, "[2; 1] m/s", "start", 11, GREEN), arrow(470, 60, 500, 60, INK, 1.2), arrow(470, 60, 470, 30, INK, 1.2),
          text(504, 64, "x", "start", 12, italic=True), text(476, 34, "y", "start", 12, italic=True)]
    g = 610
    b += [panel_title(g, 22, "C"), line(g + 10, 225, g + 200, 225, INK, 2), dot(g + 40, 60, 6, ACC), arrow(g + 40, 66, g + 40, 100, ACC),
          text(g + 48, 92, "v_0", "start", 13, ACC, True), bar(g + 22, 225, g + 22, 60, "5,095 m", INK, -1),
          dot(g + 120, 210, 6, ACC), arrow(g + 120, 140, g + 120, 200, RED), text(g + 112, 160, "v_1", "end", 13, RED, True),
          dot(g + 170, 210, 6, ACC), arrow(g + 170, 200, g + 170, 150, GREEN), text(g + 178, 160, "v_2", "start", 13, GREEN, True),
          text(g + 145, 245, "kontakt Δt = 0,1 s", size=11)]
    return svg(830, 260, "".join(b))


def m05():
    b = [panel_title(20, 22, "A")]
    for i, (x0, lab, depth) in enumerate(((30, "woda", 60), (150, "ciecz X", 75))):
        b += [f'<rect x="{x0}" y="{150}" width="100" height="80" fill="{WATER}"/>', f'<path d="M{x0} 90V230H{x0 + 100}V90" fill="none" stroke="{INK}" stroke-width="2"/>',
              rect(x0 + 35, 150 - (100 - depth), 30, 100, "#d8cfb8", INK, 1.4), text(x0 + 50, 250, lab, size=12)]
    b += [text(215, 86, "V_zan = 1,5 dm³", size=11, c=ACC), text(105, 50, "pływak: 0,01 m² × 0,2 m", size=11)]
    b += [panel_title(280, 22, "B"), f'<path d="M290 70V210H520V70M320 70V180H440V70" fill="none" stroke="{INK}" stroke-width="2.2"/>',
          f'<path d="M292 112V208H518V112H442V182H318V112Z" fill="{WATER}"/>', rect(292, 100, 26, 12, "url(#hatch)", INK, 1.4),
          rect(442, 100, 76, 12, "url(#hatch)", INK, 1.4), arrow(305, 44, 305, 96, ACC), text(314, 52, "F_1 = 15 N", "start", 12, ACC),
          text(305, 232, "S_1 = 5 cm²", size=11), text(480, 232, "S_2 = 30 cm²", size=11)]
    b += [panel_title(560, 22, "C"), barometer(680, 200, 130, "h", "p_pary = 50 Pa", "p_at = 98 150 Pa")]
    return svg(900, 270, "".join(b))


FIGURES = {
    "mech-1-1-tor": f_tor, "mech-1-4-przyspieszenie": f_acc_graphs, "mech-1-6-rzut": f_projectile,
    "mech-2-1-sily": f_forces_top, "mech-2-2-rownia": f_incline, "mech-2-4-sila": f_force_time,
    "mech-3-1-okrag": f_circle_arc, "mech-3-2-hamowanie": f_braking, "mech-3-5-bok": f_vertical_side, "mech-3-6-stozek": f_conical,
    "mech-4-1-ped": f_momentum, "mech-4-2-uklad": f_momentum_sum, "mech-4-4-laczenie": f_merge,
    "mech-5-1-naczynia": f_u_tube, "mech-5-2-prasa": f_press, "mech-5-3-zanurzenie": f_submerged, "mech-5-4-barometr": f_barometer,
}
ASSETS = {"m01": m01, "m02": m02, "m03": m03, "m04": m04, "m05": m05}

if __name__ == "__main__":
    for key, fn in FIGURES.items():
        (ROOT / "src" / "figures" / f"{key}.svg").write_text(fn(), encoding="utf8")
    for key, fn in ASSETS.items():
        (ROOT / "src" / "assets" / f"{key}.svg").write_text(fn(), encoding="utf8")
    print(len(FIGURES), "rysunków,", len(ASSETS), "ilustracji wiązek")
