"""Rysuje schematy SVG działu Drgania: wstępy (src/figures/d-*.svg) i wiązki fizLOGOS (src/assets/d0N.svg)."""
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import intro_figures  # noqa: E402
from intro_figures import ACC, FILL, GREEN, GRID, INK, Axes, line, rect, svg, text  # noqa: E402
from mech_figures import RED, arc, arrow, dot, panel_title, poly, polygon  # noqa: E402
from bryla_figures import circle, hdim  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]


def fmt(t):
    return f"{t:g}".replace(".", ",").replace("-", "−")


intro_figures.fmt = fmt  # minus typograficzny także w Axes.draw
MUTED = "#6E685E"


def vec(a, p0, p1, c=ACC, w=2.4, dash=""):
    (x0, y0), (x1, y1) = a.p(*p0), a.p(*p1)
    return arrow(x0, y0, x1, y1, c, w, dash)


def seg(a, p0, p1, c=INK, w=1.6, dash=""):
    (x0, y0), (x1, y1) = a.p(*p0), a.p(*p1)
    return line(x0, y0, x1, y1, c, w, dash=dash)


def lab(a, x, y, s, anchor="middle", size=14, c=INK, italic=False, weight="", dx=0, dy=0):
    px, py = a.p(x, y)
    return text(px + dx, py + dy, s, anchor, size, c, italic, weight)


def curve(a, f, t0, t1, c=ACC, w=2.4, dash="", n=240, cls=""):
    pts = [a.p(t0 + (t1 - t0) * i / n, f(t0 + (t1 - t0) * i / n)) for i in range(n + 1)]
    return (f'<polyline{(f" class=\"{cls}\"") if cls else ""} points="{" ".join("%.1f,%.1f" % p for p in pts)}" '
            f'fill="none" stroke="{c}" stroke-width="{w}"' + (f' stroke-dasharray="{dash}"' if dash else "") + "/>")


def dual(s):
    return s.replace("<svg ", '<svg data-dual-style="quanta" ', 1)


def with_hatch(s):
    pat = ('<pattern id="drg-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'
           '<line x1="0" y1="0" x2="0" y2="7" stroke="#171614" stroke-width="1.2" stroke-opacity="0.45"/></pattern>')
    return s.replace("</defs>", pat + "</defs>", 1)


def qtext(x, y, s, cls="q-accent-text", anchor="middle", size=14, c=RED, italic=False, weight=""):
    return text(x, y, s, anchor, size, c, italic, weight).replace("<text ", f'<text class="{cls}" ', 1)


def qdot(x, y, r=4.0, c=ACC):
    return f'<circle class="q-solid" cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{c}"/>'


def qlab(a, x, y, s, cls="q-construct-text", anchor="middle", size=14, c=ACC, italic=False, weight="", dx=0, dy=0):
    px, py = a.p(x, y)
    return qtext(px + dx, py + dy, s, cls, anchor, size, c, italic, weight)


def spring(x0, y0, x1, y1, n=9, amp=7, c=INK, w=1.6, lead=10):
    """Sprężyna jako zygzak między punktami (x0, y0) i (x1, y1), w pikselach."""
    L = math.hypot(x1 - x0, y1 - y0)
    ux, uy = (x1 - x0) / L, (y1 - y0) / L
    nx, ny = -uy, ux
    lead = min(lead, L / 5)
    pts = [(x0, y0), (x0 + ux * lead, y0 + uy * lead)]
    step = (L - 2 * lead) / (2 * n)
    for i in range(1, 2 * n):
        s = lead + i * step
        k = amp if i % 2 else -amp
        pts.append((x0 + ux * s + nx * k, y0 + uy * s + ny * k))
    pts += [(x1 - ux * lead, y1 - uy * lead), (x1, y1)]
    return poly(pts, c, w)


def wall(x, y0, y1, side=-1):
    """Nieruchoma rama: pionowa linia z kreskowaniem po stronie side (−1 lewa, +1 prawa)."""
    out = [line(x, y0, x, y1, INK, 2.2)]
    yy = y0 + 4
    while yy < y1:
        out.append(line(x, yy, x + 8 * side, yy + 8, "#A89F90", 1))
        yy += 9
    return "".join(out)


def hline_hatch(x0, x1, y):
    out = [line(x0, y, x1, y, INK, 2.2)]
    xx = x0 + 4
    while xx < x1:
        out.append(line(xx, y, xx - 8, y + 8, "#A89F90", 1))
        xx += 9
    return "".join(out)


def zero_axes(a, xticks, yticks, xlabel, ylabel, xfmt=fmt, yfmt=fmt, fs=12):
    """Osie z poziomą osią w y = 0 (dla wykresów o wartościach ujemnych)."""
    out = []
    for t in xticks:
        x, _ = a.p(t, 0)
        out += [line(x, a.y0, x, a.y0 - a.h, GRID, 1)]
    for t in yticks:
        _, y = a.p(a.xlim[0], t)
        out += [line(a.x0, y, a.x0 + a.w, y, GRID, 1), text(a.x0 - 8, y + 4, yfmt(t), "end", fs)]
    x0, y0 = a.p(a.xlim[0], 0)
    out += [line(x0, y0, a.x0 + a.w + 14, y0, arrow=True), line(a.x0, a.y0, a.x0, a.y0 - a.h - 14, arrow=True),
            text(a.x0 + a.w + 14, y0 - 9, xlabel, "end", 13), text(a.x0 + 6, a.y0 - a.h - 16, ylabel, "start", 13)]
    for t in xticks:
        if t == a.xlim[0]:
            continue
        x, _ = a.p(t, 0)
        out += [line(x, y0 - 4, x, y0 + 4, INK, 1.2), text(x, a.y0 + 17 + (fs - 12), xfmt(t), size=fs)]
    return "".join(out)


# ---------- Styl Quanta | Feynman dla 5 plansz stanowiskowych (p4/p5) ----------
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
_QSANS = "Segoe UI,system-ui,sans-serif"
_QSUB = _re.compile(r"_\{([^}]+)\}|_([A-Za-z0-9ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]+)")
_QSUP = _re.compile(r"\^\{([^}]+)\}")


def _qrich(s):
    s = _QSUP.sub(lambda m: f'<tspan baseline-shift="super" font-size="72%">{m.group(1)}</tspan>', s)
    return _QSUB.sub(lambda m: f'<tspan baseline-shift="sub" font-size="72%">{m.group(1) or m.group(2)}</tspan>', s)


def _qsvg(prefix, w, h, title, body):
    defs = (
        f'<defs>'
        f'<marker id="{prefix}-arrow" viewBox="0 0 10 10" refX="9" refY="5" '
        f'markerWidth="7" markerHeight="7" orient="auto-start-reverse">'
        f'<path d="M0 0.8L9.5 5L0 9.2L2.2 5z" fill="context-stroke"/></marker>'
        f'<pattern id="drg-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'
        f'<line x1="0" y1="0" x2="0" y2="7" stroke="{_Q_INK}" stroke-width="1.1" stroke-opacity="0.32"/></pattern>'
        f'<pattern id="hatch-alt" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">'
        f'<line x1="0" y1="0" x2="0" y2="7" stroke="{_Q_INK}" stroke-width="1.1" stroke-opacity="0.35"/></pattern>'
        f'<radialGradient id="{prefix}-sphere" cx="35%" cy="32%" r="68%">'
        f'<stop offset="0%" stop-color="#FCFBF8"/><stop offset="55%" stop-color="#EAE3D5"/><stop offset="100%" stop-color="#CFC6B4"/>'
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


def _qhbeam(x0, x1, y, h=9):
    """Sztywna belka pozioma z kreskowaniem od góry."""
    out = [
        f'<rect class="q-fill" x="{x0:.1f}" y="{y - h:.1f}" width="{x1 - x0:.1f}" height="{h:.1f}" fill="#EAE4D8" stroke="none"/>',
        f'<rect class="q-drg-hatch" x="{x0:.1f}" y="{y - h:.1f}" width="{x1 - x0:.1f}" height="{h:.1f}" fill="none" stroke="none"/>',
        _qln(x0, y, x1, y, _Q_INK, 2.0),
    ]
    return "".join(out)


def _qwall(x, y0, y1, side=-1, w=9):
    rx = x + w * side if side == -1 else x
    return (
        f'<rect class="q-fill" x="{rx:.1f}" y="{y0:.1f}" width="{w:.1f}" height="{y1 - y0:.1f}" fill="#EAE4D8" stroke="none"/>'
        f'<rect class="q-drg-hatch" x="{rx:.1f}" y="{y0:.1f}" width="{w:.1f}" height="{y1 - y0:.1f}" fill="none" stroke="none"/>'
        + _qln(x, y0, x, y1, _Q_INK, 2.0)
    )


def _qspring(x0, y0, x1, y1, n=9, amp=6.5, c=_Q_INK, w=1.55, lead=9):
    L = math.hypot(x1 - x0, y1 - y0)
    ux, uy = (x1 - x0) / L, (y1 - y0) / L
    nx, ny = -uy, ux
    lead = min(lead, L / 5)
    pts = [(x0, y0), (x0 + ux * lead, y0 + uy * lead)]
    step = (L - 2 * lead) / (2 * n)
    for i in range(1, 2 * n):
        s = lead + i * step
        k = amp if i % 2 else -amp
        pts.append((x0 + ux * s + nx * k, y0 + uy * s + ny * k))
    pts += [(x1 - ux * lead, y1 - uy * lead), (x1, y1)]
    return f'<polyline points="{" ".join(f"{px:.1f},{py:.1f}" for px, py in pts)}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linejoin="round"/>'


# ---------- Temat 1: ruch harmoniczny i jego wykresy ----------

def f_membrana():
    p = "dmem"
    ax_x0, ax_w = 166, 366  # skala x in [-6, 6] cm -> 30.5 px / cm (lewa kolumna ma pełne 126 px!)
    px = lambda x: ax_x0 + (x + 6) / 12.0 * ax_w  # noqa: E731
    row_y = [92, 206, 320]
    configs = [
        ("(a)  x = −4 cm", -4, "w prawo (ku równowadze)"),
        ("(b)  x = 0", 0, "równowaga"),
        ("(c)  x = +2 cm", 2, "w lewo (½ długości z a)"),
    ]
    b = [
        _qpanel(10, 10, 590, 386),
        _qtxt(24, 32, "Trzy położenia membrany na sprężystym zawieszeniu", "start", 11.4, _QB, "bold", "q-construct-text"),
        _qtxt(586, 32, "F_{wx} = −kx", "end", 11.0, _QO, "bold", "q-accent-text", italic=True),
        # Wspólna pionowa linia położenia równowagi x = 0
        _qln(px(0), 50, px(0), 366, _Q_MUTED, 1.2, dash="5 4"),
        _qtxt(px(0), 46, "x = 0", "middle", 9.6, _Q_MUTED, "bold"),
    ]
    for (title, xm, subtitle), y in zip(configs, row_y):
        b.append(f'<rect x="22" y="{y - 42}" width="566" height="98" rx="4" fill="{_Q_PAPER}" stroke="{_Q_CARD_BORDER}" stroke-width="0.9"/>')
        b.append(_qtxt(32, y - 5, title, "start", 11.2, _Q_INK, "bold"))
        b.append(_qtxt(32, y + 13, subtitle, "start", 8.6, _Q_MUTED))

        # Sztywne ramy obudowy głośnika
        xl, xr = px(-6.4), px(6.4)
        b.append(_qwall(xl, y - 22, y + 22, -1, 8))
        b.append(_qwall(xr, y - 22, y + 22, 1, 8))

        # Sprężyny zawieszenia (ściśnięta gęstsza, rozciągnięta rzadsza — stała liczba zwojów n=8)
        mx = px(xm)
        b.append(_qspring(xl, y, mx - 6, y, 8, 6.2, _Q_INK, 1.5, 6))
        b.append(_qspring(mx + 6, y, xr, y, 8, 6.2, _Q_INK, 1.5, 6))

        # Membrana (q-fill + q-ghost -> monochromatyczna w Feynman!)
        b.append(f'<rect class="q-soft-glow" x="{mx - 10:.1f}" y="{y - 26:.1f}" width="20" height="52" rx="4" fill="#244F7A18"/>')
        b.append(f'<rect class="q-fill" x="{mx - 5.5:.1f}" y="{y - 23:.1f}" width="11" height="46" rx="2.5" fill="{_QF}" stroke="none"/>')
        b.append(f'<rect class="q-ghost" x="{mx - 5.5:.1f}" y="{y - 23:.1f}" width="11" height="46" rx="2.5" fill="none" stroke="{_QB}" stroke-width="2.0"/>')
        b.append(f'<circle class="q-solid" cx="{mx:.1f}" cy="{y:.1f}" r="2.8" fill="{_QB}"/>')

        # Wektor siły wypadkowej F_w (skala dokładna: x = -4 -> +4 jedn., x = +2 -> -2 jedn.)
        if xm == -4:
            x_end = px(xm + 4)
            b.append(_qln(mx, y - 31, x_end, y - 31, _QO, 2.5, cls="q-accent", arrow="end", prefix=p))
            b.append(_qtxt(x_end + 8, y - 27, "F_w", "start", 11.2, _QO, "bold", "q-accent-text", italic=True))
        elif xm == 2:
            x_end = px(xm - 2)
            b.append(_qln(mx, y - 31, x_end, y - 31, _QO, 2.5, cls="q-accent", arrow="end", prefix=p))
            b.append(_qtxt(x_end - 8, y - 27, "F_w", "end", 11.2, _QO, "bold", "q-accent-text", italic=True))
        else:
            b.append(_qtxt(mx + 12, y - 27, "F_w = 0", "start", 10.6, _QB, "bold", "q-construct-text"))

        # Oś x [cm] pod membraną
        ay = y + 36
        b.append(_qln(px(-6), ay, px(6) + 14, ay, _Q_INK, 1.2, arrow="end", prefix=p))
        b.append(_qtxt(px(6) + 18, ay + 4, "x [cm]", "start", 9.0, _Q_INK, "bold"))
        for t in range(-6, 7, 2):
            tx = px(t)
            b.append(_qln(tx, ay - 3, tx, ay + 3, _Q_INK, 1.0))
            lbl = fmt(t) if t <= 0 else "+" + fmt(t)
            b.append(_qtxt(tx, ay + 14, lbl, "middle", 8.9, _Q_MUTED))

    return _qsvg(p, 610, 406, "Trzy położenia membrany i zwrot siły harmonicznej", b)


def f_fazy():
    a = Axes(70, 260, 620, 220, (0, 0.4), (-7, 8.6))
    xt = [i * 0.05 for i in range(9)]
    sx0, sy_top = a.p(0, 8.2)
    sx1, sy_bot = a.p(0.05, -7)
    b = [f'<rect class="q-soft-glow" x="{sx0:.1f}" y="{sy_top:.1f}" width="{sx1 - sx0:.1f}" height="{sy_bot - sy_top:.1f}" fill="#1B4D6E12"/>',
         zero_axes(a, xt, [-6, -3, 0, 3, 6], "t [s]", "x [mm]"),
         curve(a, lambda t: 6 * math.cos(10 * math.pi * t), 0, 0.4, ACC, 2.7, cls="q-construct"),
         curve(a, lambda t: 6 * math.cos(10 * math.pi * t - math.pi / 2), 0, 0.4, RED, 2.7, dash="8 5", cls="q-accent"),
         qdot(*a.p(0, 6), 4.0, ACC), qdot(*a.p(0.05, 6), 4.0, RED)]
    (x0, y), (x1, _) = a.p(0, 7.3), a.p(0.05, 7.3)
    b += [line(x0, y, x1, y, INK, 1.3, arrow=True), line(x1, y, x0, y, INK, 1.3, arrow=True), text((x0 + x1) / 2, y - 8, "T/4", size=13)]
    b += [f'<line class="q-construct" x1="560" y1="26" x2="600" y2="26" stroke="{ACC}" stroke-width="2.7"/>',
          qtext(608, 31, "A", "q-construct-text", "start", 14, ACC, weight="bold"),
          f'<line class="q-accent" x1="640" y1="26" x2="680" y2="26" stroke="{RED}" stroke-width="2.7" stroke-dasharray="8 5"/>',
          qtext(688, 31, "B", "q-accent-text", "start", 14, RED, weight="bold")]
    return dual(svg(760, 300, "".join(b)))


def f_wykresy_faza():
    rows = [("x/A", lambda u: math.cos(2 * math.pi * u), ACC, "q-construct", ""),
            ("v_x/v_max", lambda u: -math.sin(2 * math.pi * u), GREEN, "q-construct", "8 4"),
            ("a_x/a_max", lambda u: -math.cos(2 * math.pi * u), RED, "q-accent", "")]
    b = []
    xt = [0, 0.25, 0.5, 0.75, 1, 1.25]
    for k, (name, f, c, cls, dash) in enumerate(rows):
        a = Axes(90, 150 + k * 180, 600, 110, (0, 1.25), (-1.15, 1.15))
        sx0, sy_top = a.p(0, 1.15)
        sx1, sy_bot = a.p(0.25, -1.15)
        b += [f'<rect class="q-soft-glow" x="{sx0:.1f}" y="{sy_top:.1f}" width="{sx1 - sx0:.1f}" height="{sy_bot - sy_top:.1f}" fill="#1B4D6E10"/>',
              zero_axes(a, xt, [-1, -0.5, 0, 0.5, 1], "t/T" if k == 2 else "", name),
              curve(a, f, 0, 1.25, c, 2.6, dash=dash, cls=cls)]
        for u in xt:
            b += [qdot(*a.p(u, round(f(u), 9)), 3.8, c)]
    return dual(svg(760, 530, "".join(b)))


# ---------- Temat 2: siła sprężystości i okres ----------

def f_sprezyna_pionowa():
    p = "dspr"
    # Wspólna skala pionowa: sufit y_top = 64 (l = 0 cm), 1 cm = 7.4 px
    scale = 7.4
    y_top = 66
    y_l0 = y_top + 20 * scale       # 214.0 (koniec bez obciążenia)
    y_eq = y_top + 30 * scale       # 288.0 (środek masy lampy w równowadze)
    x_free = 132                    # sprężyna swobodna
    x_load = 258                    # sprężyna obciążona
    r_lamp = 15.5
    vec_len = 56                    # dokładnie równe długości |F_s| = |F_g|

    b = [
        _qpanel(10, 10, 404, 396, "(a) Lampa na pionowej sprężynie w równowadze"),
        _qpanel(428, 10, 172, 396, "(b) Bilans sił i osie"),

        # Wspólna belka sufitowa (sztywne zamocowanie)
        _qhbeam(72, 336, y_top, 10),

        # Linie odniesienia poziome (l0, równowaga)
        _qln(78, y_l0, 344, y_l0, _Q_MUTED, 1.0, dash="4 3"),
        _qln(78, y_eq, 384, y_eq, _Q_MUTED, 1.0, dash="4 3"),

        # --- Sprężyna bez obciążenia (po lewej) ---
        f'<circle cx="{x_free}" cy="{y_top}" r="3.0" fill="{_Q_INK}"/>',
        _qspring(x_free, y_top, x_free, y_l0, 11, 7.2, _Q_MUTED, 1.4, 8),
        f'<circle class="q-star-fill" cx="{x_free}" cy="{y_l0}" r="3.2" fill="{_Q_PAPER}" stroke="{_Q_MUTED}" stroke-width="1.3"/>',
        _qtxt(x_free, y_l0 + 18, "bez obciążenia", "middle", 9.2, _Q_MUTED),

        # Wymiar l0 = 20 cm (po lewej od wolnej sprężyny, z wygodnym marginesem)
        _qln(88, y_top, 88, y_l0, _Q_INK, 1.2, arrow="both", prefix=p),
        _qtxt(82, (y_top + y_l0) / 2 + 4, "l_0 = 20 cm", "end", 9.3, _Q_INK, "bold"),

        # --- Sprężyna z lampą w równowadze (po prawej) ---
        f'<circle cx="{x_load}" cy="{y_top}" r="3.0" fill="{_Q_INK}"/>',
        _qspring(x_load, y_top, x_load, y_eq - r_lamp - 7, 11, 7.6, _Q_INK, 1.65, 9),
        _qln(x_load, y_eq - r_lamp - 7, x_load, y_eq - r_lamp - 2, _Q_INK, 1.6),
        # Oprawka lampy + klosz
        f'<rect class="q-fill" x="{x_load - 6:.1f}" y="{y_eq - r_lamp - 6:.1f}" width="12" height="7" rx="1.5" fill="{_QF}" stroke="{_Q_INK}" stroke-width="1.3"/>',
        f'<circle class="q-star-fill" cx="{x_load}" cy="{y_eq}" r="{r_lamp}" fill="url(#{p}-sphere)" stroke="{_Q_INK}" stroke-width="1.5"/>',
        f'<circle cx="{x_load}" cy="{y_eq}" r="2.6" fill="{_Q_INK}"/>',

        # Wektory sił w równowadze: |F_s| = |F_g| = 56 px
        _qln(x_load, y_eq, x_load, y_eq - vec_len, _QB, 2.5, cls="q-construct", arrow="end", prefix=p),
        _qtxt(x_load - 16, y_eq - vec_len + 6, "F_s", "end", 11.4, _QB, "bold", "q-construct-text", italic=True),
        _qln(x_load, y_eq, x_load, y_eq + vec_len, _QO, 2.5, cls="q-accent", arrow="end", prefix=p),
        _qtxt(x_load + 12, y_eq + vec_len - 2, "F_g", "start", 11.4, _QO, "bold", "q-accent-text", italic=True),

        # Wymiar Δl0 = 10 cm
        _qln(314, y_l0, 314, y_eq, _QO, 1.3, cls="q-accent", arrow="both", prefix=p),
        _qtxt(320, (y_l0 + y_eq) / 2 + 4, "Δl_0 = 10 cm", "start", 9.0, _QO, "bold", "q-accent-text"),

        # Etykiety linii poziomych
        _qtxt(194, y_l0 - 6, "koniec swobodny", "middle", 8.6, _Q_MUTED),
        _qtxt(280, y_eq + 14, "równowaga", "start", 9.0, _Q_MUTED),

        # Oś pionowa y (w górę, początek 0 w położeniu równowagi)
        _qln(376, y_eq + 16, 376, y_eq - 72, _Q_INK, 1.4, arrow="end", prefix=p),
        _qtxt(383, y_eq - 66, "y", "start", 11.4, _Q_INK, "bold", italic=True),
        _qln(371, y_eq, 381, y_eq, _Q_INK, 1.2),
        _qtxt(386, y_eq + 4, "0", "start", 9.8, _Q_MUTED, "bold"),

        # Opis skali na dole
        _qbadge(24, 366, 376, 26, "Wektor F_s i wektor F_g mają jednakową długość (F_s = F_g).", _QF, _QB, _QB, "q-construct-text", 9.4),

        # --- Panel (b): diagram ciała swobodnego i wzory ---
        _qtxt(514, 56, "Diagram sił (równowaga)", "middle", 9.5, _Q_MUTED, "bold"),
        _qln(514, 126, 514, 78, _QB, 2.5, cls="q-construct", arrow="end", prefix=p),
        _qtxt(524, 88, "F_s = k·Δl_0", "start", 9.6, _QB, "bold", "q-construct-text"),
        _qln(514, 126, 514, 174, _QO, 2.5, cls="q-accent", arrow="end", prefix=p),
        _qtxt(524, 168, "F_g = mg", "start", 9.6, _QO, "bold", "q-accent-text"),
        f'<circle class="q-solid" cx="514" cy="126" r="5" fill="{_Q_INK}"/>',

        _qln(442, 198, 586, 198, _Q_FRAME, 1.0),
        _qtxt(442, 222, "Dane na rysunku:", "start", 9.6, _Q_MUTED, "bold"),
        _qtxt(442, 240, "l_0 = 20 cm", "start", 10.2, _Q_INK),
        _qtxt(442, 258, "Δl_0 = 10 cm", "start", 10.2, _QO, "bold", "q-accent-text"),

        _qln(442, 276, 586, 276, _Q_FRAME, 1.0),
        _qtxt(442, 298, "W równowadze:", "start", 9.6, _Q_MUTED, "bold"),
        _qbadge(440, 308, 148, 28, "k·Δl_0 = mg", _QW, _QO, _QO, "q-accent-text", 10.2),
        _qtxt(442, 356, "Po wychyleniu o y:", "start", 9.4, _Q_MUTED, "bold"),
        _qbadge(440, 366, 148, 28, "F_{wy} = −k·y", _QF, _QB, _QB, "q-construct-text", 10.2),
    ]
    return _qsvg(p, 610, 416, "Lampa na pionowej sprężynie w położeniu równowagi", b)


def f_wahadlo():
    p = "dwah"
    # Główny rysunek w panelu (a): dokładny kąt θ = 8°, l = 100 cm
    s = 2.45
    ox, oy = 188, 62
    th = math.radians(8)
    P = lambda X, Y: (ox + X * s, oy + Y * s)  # noqa: E731
    ex, ey = P(0, 100)
    bx, by = P(100 * math.sin(th), 100 * math.cos(th))
    # Łuk toru
    arc_pts = [P(100 * math.sin(math.radians(d / 4)), 100 * math.cos(math.radians(d / 4))) for d in range(-44, 45)]
    arc_d = " ".join(f"{x:.1f},{y:.1f}" for x, y in arc_pts)
    # Długości wektorów (skala spójna z oryginałem: F_t ×3,2 względem F_g)
    Lg = 72
    Fg_end = (bx, by + Lg)
    nx, ny = (ox - bx), (oy + 5 - by)
    nn = math.hypot(nx, ny)
    Fn_end = (bx + nx / nn * 74, by + ny / nn * 74)
    tx, ty = -math.cos(th), math.sin(th)
    ft_len = Lg * math.sin(th) * 3.2  # powiększenie ×3,2
    Ft_end = (bx + tx * ft_len, by + ty * ft_len)

    # Panel (b): powiększony poglądowo trójkąt rozkładu siły F_g (kąt poglądowy 26°)
    tx0, ty0 = 492, 92
    phi = math.radians(26)
    H = 98
    t_fg = (tx0, ty0 + H)
    t_fn = (tx0 + H * math.cos(phi) * math.sin(phi), ty0 + H * math.cos(phi) * math.cos(phi))
    # symbol kąta prostego przy t_fn
    ux_n, uy_n = math.sin(phi), math.cos(phi)
    ux_t, uy_t = -math.cos(phi), math.sin(phi)
    sq = 9
    rp1 = (t_fn[0] - ux_n * sq, t_fn[1] - uy_n * sq)
    rp2 = (rp1[0] + ux_t * sq, rp1[1] + uy_t * sq)
    rp3 = (t_fn[0] + ux_t * sq, t_fn[1] + uy_t * sq)

    b = [
        _qpanel(10, 10, 384, 426, "(a) Wahadło matematyczne (θ = 8°)"),
        _qpanel(408, 10, 192, 426, "(b) Rozkład siły F_g"),

        # Sztywny statyw laboratoryjny (belka pozioma + uchwyt trójkątny w O)
        _qhbeam(104, 272, oy, 10),
        f'<polygon class="q-fill" points="{ox - 9},{oy} {ox + 9},{oy} {ox},{oy + 10}" fill="{_QF}" stroke="{_Q_INK}" stroke-width="1.3"/>',

        # Pionowa linia równowagi i nić
        _qln(ox, oy + 6, ex, ey + 14, _Q_MUTED, 1.15, dash="5 4"),
        _qln(ox, oy + 6, bx, by, _Q_INK, 1.7),
        f'<circle cx="{ox}" cy="{oy + 6}" r="3.6" fill="{_Q_INK}"/>',
        _qtxt(ox - 13, oy + 20, "O", "end", 11.4, _Q_INK, "bold"),

        # Łuk toru i kąt wychylenia θ = 8°
        f'<polyline points="{arc_d}" fill="none" stroke="{_Q_MUTED}" stroke-width="1.1" stroke-dasharray="3 3"/>',
        arc(ox, oy + 6, 66, -90, -82, _Q_INK, 1.3),
        _qtxt(ox + 15, oy + 87, "θ = 8°", "start", 10.2, _Q_INK, "bold", italic=False),

        # Duch kulki w położeniu równowagi + rzeczywista kulka
        f'<circle class="q-ghost" cx="{ex:.1f}" cy="{ey:.1f}" r="10.5" fill="none" stroke="{_Q_MUTED}" stroke-width="1.2" stroke-dasharray="3 3"/>',
        _qtxt(ex - 16, ey + 24, "równowaga", "end", 9.4, _Q_MUTED),
        f'<circle class="q-star-fill" cx="{bx:.1f}" cy="{by:.1f}" r="11.2" fill="url(#{p}-sphere)" stroke="{_Q_INK}" stroke-width="1.45"/>',

        # Długość l = 100 cm
        _qtxt(ox - 14, (oy + ey) / 2 + 12, "l = 100 cm", "end", 10.4, _Q_INK, "bold"),

        # Siły działające na kulkę
        _qln(bx, by, Fn_end[0], Fn_end[1], _QG, 2.3, cls="q-construct", arrow="end", prefix=p),
        _qtxt(Fn_end[0] + 10, Fn_end[1] + 2, "F_n", "start", 11.2, _QG, "bold", "q-construct-text", italic=True),
        _qln(bx, by, Fg_end[0], Fg_end[1], _QO, 2.5, cls="q-accent", arrow="end", prefix=p),
        _qtxt(Fg_end[0] + 9, Fg_end[1] - 2, "F_g", "start", 11.2, _QO, "bold", "q-accent-text", italic=True),
        _qln(bx, by, Ft_end[0], Ft_end[1], _QB, 2.5, cls="q-construct", arrow="end", prefix=p),
        _qtxt((bx + Ft_end[0]) / 2 - 4, Ft_end[1] + 19, "F_t", "middle", 11.2, _QB, "bold", "q-construct-text", italic=True),

        # Przypis o skali strzałki F_t
        _qtxt(24, 422, "Strzałka F_t narysowana w powiększeniu (×3,2) względem F_g.", "start", 9.0, _Q_MUTED),

        # --- Panel (b): powiększony trójkąt rozkładu F_g ---
        _qtxt(504, 56, "kąt θ powiększony poglądowo", "middle", 9.1, _Q_MUTED),
        _qln(tx0, ty0, t_fn[0], t_fn[1], _Q_MUTED, 1.3, dash="4 3"),
        _qln(tx0, ty0, t_fg[0], t_fg[1], _QO, 2.4, cls="q-accent", arrow="end", prefix=p),
        _qln(t_fn[0], t_fn[1], t_fg[0], t_fg[1], _QB, 2.3, cls="q-construct", arrow="end", prefix=p),
        f'<polyline points="{rp1[0]:.1f},{rp1[1]:.1f} {rp2[0]:.1f},{rp2[1]:.1f} {rp3[0]:.1f},{rp3[1]:.1f}" fill="none" stroke="{_Q_INK}" stroke-width="1.1"/>',
        arc(tx0, ty0, 30, 90 - 26, 90, _Q_INK, 1.2),
        _qtxt(tx0 + 8, ty0 + 46, "θ", "start", 10.6, _Q_INK, "bold", italic=True),
        _qtxt(tx0 - 8, ty0 + H * 0.56, "F_g", "end", 10.8, _QO, "bold", "q-accent-text", italic=True),
        _qtxt(t_fn[0] + 6, ty0 + H * 0.44, "F_g cos θ", "start", 9.4, _Q_MUTED),
        _qtxt((t_fn[0] + t_fg[0]) / 2 + 2, (t_fn[1] + t_fg[1]) / 2 + 16, "F_t", "middle", 10.8, _QB, "bold", "q-construct-text", italic=True),

        _qln(422, 224, 586, 224, _Q_FRAME, 1.0),
        _qtxt(422, 246, "Składowa styczna:", "start", 9.5, _Q_MUTED, "bold"),
        _qbadge(420, 256, 168, 28, "F_t = −mg·sin θ", _QF, _QB, _QB, "q-construct-text", 10.0),
        _qtxt(504, 304, "Dla małych kątów (θ ≪ 1 rad):", "middle", 8.9, _Q_MUTED),
        _qtxt(504, 321, "sin θ ≈ θ   ⇒   ruch harmoniczny", "middle", 9.0, _Q_INK, "bold"),

        _qln(422, 338, 586, 338, _Q_FRAME, 1.0),
        _qtxt(422, 358, "Okres małych drgań:", "start", 9.5, _Q_MUTED, "bold"),
        _qbadge(420, 368, 168, 30, "T = 2π√(l / g)", _QW, _QO, _QO, "q-accent-text", 10.8),
        _qtxt(504, 417, "l mierzymy do środka masy kulki", "middle", 8.8, _Q_MUTED),
    ]
    return _qsvg(p, 610, 446, "Wahadło matematyczne i rozkład siły grawitacji", b)


def f_pomiar_wahadla():
    p = "dpom"
    a = Axes(60, 274, 300, 198, (0, 1.24), (0, 5.2))
    tri = " ".join("%.1f,%.1f" % a.p(x, y) for x, y in [(0.25, 1), (1, 1), (1, 4)])
    (px0, py0), (px1, py1) = a.p(0, 0), a.p(1.2, 4.8)

    grid = []
    for tx in (0, 0.2, 0.4, 0.6, 0.8, 1.0, 1.2):
        gx, _ = a.p(tx, 0)
        if tx > 0:
            grid.append(_qln(gx, 274, gx, 76, _Q_GRID, 0.9))
        grid.append(_qtxt(gx, 290, fmt(tx), "middle", 9.6, _Q_INK))
    for ty in (0, 1, 2, 3, 4, 5):
        _, gy = a.p(0, ty)
        if ty > 0:
            grid.append(_qln(60, gy, 360, gy, _Q_GRID, 0.9))
        grid.append(_qtxt(52, gy + 3.5, fmt(ty), "end", 9.6, _Q_INK))

    # Mini-tabela punktów w panelu (b)
    tbl_y = 66
    rows = [("l [m]", "T² [s²]"), ("0,25", "1,00"), ("0,50", "2,00"), ("0,75", "3,00"), ("1,00", "4,00")]
    tbl = []
    for i, (c1, c2) in enumerate(rows):
        ry = tbl_y + i * 20
        bg = _QF if i == 0 else _Q_PAPER
        wgt = "bold" if i == 0 else ""
        tbl.append(f'<rect class="q-fill" x="424" y="{ry}" width="160" height="20" fill="{bg}" stroke="{_Q_FRAME}" stroke-width="0.9"/>')
        tbl.append(_qln(504, ry, 504, ry + 20, _Q_FRAME, 0.9))
        tbl.append(_qtxt(464, ry + 13.5, c1, "middle", 9.4, _Q_INK, wgt))
        tbl.append(_qtxt(544, ry + 13.5, c2, "middle", 9.4, _Q_INK, wgt))

    b = [
        _qpanel(10, 10, 384, 316, "(a) Wykres T²(l) z trójkątem nachylenia"),
        _qpanel(408, 10, 192, 316, "(b) Wyznaczenie g z prostej"),

        *grid,
        _qln(60, 274, 376, 274, _Q_INK, 1.45, arrow="end", prefix=p),
        _qln(60, 274, 60, 56, _Q_INK, 1.45, arrow="end", prefix=p),
        _qtxt(68, 63, "T² [s²]", "start", 10.6, _Q_INK, "bold"),
        _qtxt(376, 307, "l [m]", "end", 10.6, _Q_INK, "bold"),

        # Trójkąt nachylenia
        f'<polygon class="q-fill" points="{tri}" fill="{_QW}" opacity="0.65" stroke="none"/>',
        f'<polyline class="q-accent q-dash" points="{" ".join("%.1f,%.1f" % a.p(x, y) for x, y in [(0.25, 1), (1, 1), (1, 4)])}" fill="none" stroke="{_QO}" stroke-width="1.5" stroke-dasharray="5 3"/>',
        _qtxt(*a.p(0.625, 1), "Δl = 0,75 m", "middle", 9.6, _QO, "bold", "q-accent-text"),
        _qtxt(a.p(1.03, 2.5)[0], a.p(1.03, 2.5)[1] + 4, "Δ(T²) = 3,00 s²", "start", 9.0, _QO, "bold", "q-accent-text"),

        # Prosta T² = (4π²/g)·l
        _qln(px0, py0, px1, py1, _QB, 2.5, cls="q-construct"),
        # Punkty pomiarowe
        *[f'<circle class="q-solid" cx="{a.p(*q)[0]:.1f}" cy="{a.p(*q)[1]:.1f}" r="4.4" fill="{_QO}" stroke="{_Q_PAPER}" stroke-width="1.1"/>'
          for q in [(0.25, 1), (0.5, 2), (0.75, 3), (1, 4)]],

        # Przesunięcie etykiety Δl pod bok trójkąta (usuwamy poprzednią nakładkę powyżej)
        # --- Panel (b): tabela + rachunek ---
        _qtxt(504, 56, "Punkty pomiarowe", "middle", 9.4, _Q_MUTED, "bold"),
        *tbl,
        _qtxt(424, 186, "Zależność liniowa:", "start", 9.4, _Q_MUTED, "bold"),
        _qtxt(424, 204, "T² = (4π² / g)·l", "start", 10.6, _QB, "bold", "q-construct-text"),
        _qtxt(424, 228, "Współczynnik kierunkowy:", "start", 9.4, _Q_MUTED, "bold"),
        _qtxt(424, 246, "a = Δ(T²) / Δl = 3,00 / 0,75", "start", 9.6, _Q_INK),
        _qtxt(424, 263, "a = 4,00 s²/m", "start", 10.2, _Q_INK, "bold"),
        _qbadge(422, 278, 164, 34, "g = 4π² / a ≈ 9,87 m/s²", _QW, _QO, _QO, "q-accent-text", 9.9),
    ]
    # Poprawka pozycji etykiety Δl = 0,75 m pod dolną krawędzią trójkąta
    dl_x, dl_y = a.p(0.625, 1)
    old_dl = _qtxt(dl_x, dl_y, "Δl = 0,75 m", "middle", 9.6, _QO, "bold", "q-accent-text")
    new_dl = _qtxt(dl_x, dl_y + 15, "Δl = 0,75 m", "middle", 9.6, _QO, "bold", "q-accent-text")
    svg_out = _qsvg(p, 610, 336, "Wykres T²(l) dla wahadła matematycznego i wyznaczenie g", b)
    return svg_out.replace(old_dl, new_dl, 1)


# ---------- Temat 3: energia drgań i zderzenia ----------

def f_energia_sprezyny():
    p = "dene"
    a = Axes(60, 274, 300, 198, (0, 10.5), (0, 12.8))
    tri = " ".join("%.1f,%.1f" % a.p(x, y) for x, y in [(0, 0), (6, 0), (6, 7.2)])
    (px0, py0), (px1, py1) = a.p(0, 0), a.p(10, 12)
    (qx, qy) = a.p(6, 7.2)
    (_, qy0) = a.p(0, 0)
    (qx0, _) = a.p(0, 0)

    grid = []
    for tx in (0, 2, 4, 6, 8, 10):
        gx, _ = a.p(tx, 0)
        if tx > 0:
            grid.append(_qln(gx, 274, gx, 76, _Q_GRID, 0.9))
        grid.append(_qtxt(gx, 290, fmt(tx), "middle", 9.6, _Q_INK))
    for ty in (0, 2, 4, 6, 8, 10, 12):
        _, gy = a.p(0, ty)
        if ty > 0:
            grid.append(_qln(60, gy, 360, gy, _Q_GRID, 0.9))
        grid.append(_qtxt(52, gy + 3.5, fmt(ty), "end", 9.6, _Q_INK))

    ex, ey = a.p(4.2, 1.85)

    b = [
        _qpanel(10, 10, 384, 316, "(a) Wykres F(u) — pole trójkąta to E_s"),
        _qpanel(408, 10, 192, 316, "(b) Obliczenie energii"),

        *grid,
        # Wypełnienie + kreskowanie trójkąta energii E_s
        f'<polygon class="q-fill" points="{tri}" fill="{_QF}" stroke="none"/>',
        f'<polygon class="q-drg-hatch" points="{tri}" fill="none" stroke="none"/>',

        # Osie
        _qln(60, 274, 376, 274, _Q_INK, 1.45, arrow="end", prefix=p),
        _qln(60, 274, 60, 56, _Q_INK, 1.45, arrow="end", prefix=p),
        _qtxt(68, 63, "F [N]", "start", 10.6, _Q_INK, "bold"),
        _qtxt(376, 307, "u = |Δl| [cm]", "end", 10.2, _Q_INK, "bold"),

        # Projekcja do punktu (6 cm; 7,2 N)
        _qln(qx, qy0, qx, qy, _QO, 1.4, dash="4 3", cls="q-accent q-dash"),
        _qln(qx0, qy, qx, qy, _QO, 1.4, dash="4 3", cls="q-accent q-dash"),

        # Prosta Hooke'a F = k·u
        _qln(px0, py0, px1, py1, _QB, 2.6, cls="q-construct"),
        f'<circle class="q-solid" cx="{qx:.1f}" cy="{qy:.1f}" r="4.5" fill="{_QO}" stroke="{_Q_PAPER}" stroke-width="1.1"/>',

        # Etykiety na wykresie (E_s w małej białej ramce, żeby kreski jej nie zakrywały!)
        f'<rect class="q-badge" x="{ex - 17:.1f}" y="{ey - 12:.1f}" width="34" height="24" rx="3" fill="{_Q_PAPER}" stroke="{_QB}" stroke-width="1"/>',
        _qtxt(ex, ey + 3.2, "E_s", "middle", 11.4, _QB, "bold", "q-construct-text", italic=True),
        _qtxt(qx - 6, qy - 9, "F = 7,2 N", "end", 9.8, _QO, "bold", "q-accent-text"),
        _qtxt(px1 - 4, py1 - 8, "k = 120 N/m", "end", 9.6, _QB, "bold", "q-construct-text"),

        # --- Panel (b): mini-schemat sprężyny + obliczenia ---
        _qwall(428, 56, 108, -1, 7),
        # swobodna u = 0
        _qspring(428, 70, 514, 70, 7, 4.8, _Q_MUTED, 1.3, 6),
        _qtxt(522, 74, "u = 0", "start", 9.0, _Q_MUTED),
        # rozciągnięta u = 6 cm
        _qspring(428, 96, 548, 96, 7, 5.2, _Q_INK, 1.5, 6),
        _qln(548, 96, 576, 96, _QO, 2.0, cls="q-accent", arrow="end", prefix=p),
        _qtxt(563, 89, "F", "middle", 9.8, _QO, "bold", "q-accent-text", italic=True),
        # linia pomiaru u
        _qln(514, 70, 514, 114, _Q_MUTED, 0.9, dash="2 2"),
        _qln(514, 112, 548, 112, _QB, 1.2, cls="q-construct", arrow="both", prefix=p),
        _qtxt(531, 124, "u = 6 cm", "middle", 8.8, _QB, "bold", "q-construct-text"),

        _qln(422, 138, 586, 138, _Q_FRAME, 1.0),
        _qtxt(424, 160, "Dane:", "start", 9.4, _Q_MUTED, "bold"),
        _qtxt(424, 178, "k = 120 N/m", "start", 10.0, _Q_INK),
        _qtxt(424, 196, "u = 0,06 m", "start", 10.0, _Q_INK),
        _qtxt(424, 214, "F = k·u = 7,2 N", "start", 10.0, _QO, "bold", "q-accent-text"),

        _qln(422, 228, 586, 228, _Q_FRAME, 1.0),
        _qtxt(504, 248, "Pole trójkąta pod wykresem:", "middle", 9.1, _Q_MUTED, "bold"),
        _qtxt(504, 266, "E_s = ½·F·u = ½·k·u²", "middle", 10.0, _QB, "bold", "q-construct-text"),
        _qbadge(422, 278, 164, 34, "E_s = 0,216 J", _QF, _QB, _QB, "q-construct-text", 10.8),
    ]
    return _qsvg(p, 610, 336, "Wykres siły F(u) i energia potencjalna sprężystości", b)


def f_energia_drgan():
    a = Axes(80, 320, 580, 270, (-1, 1), (0, 1.12))
    (px0, py0), (px1, py1) = a.p(-1, 1), a.p(1, 1)
    b = [a.draw([-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1], [0, 0.25, 0.5, 0.75, 1], "x/A", "E/E_całk"),
         curve(a, lambda u: u * u, -1, 1, RED, 2.7, cls="q-accent"),
         curve(a, lambda u: 1 - u * u, -1, 1, GREEN, 2.7, dash="8 5", cls="q-construct"),
         f'<line class="q-construct" x1="{px0:.1f}" y1="{py0:.1f}" x2="{px1:.1f}" y2="{py1:.1f}" stroke="{ACC}" stroke-width="2.4" stroke-dasharray="2 4"/>']
    for u in (-1, -0.5, 0, 0.5, 1):
        b += [qdot(*a.p(u, u * u), 4.0, RED), qdot(*a.p(u, 1 - u * u), 4.0, GREEN)]
    b += [qlab(a, 0.5, 0.25, "E_p", "q-accent-text", "start", 14, RED, True, dx=12, dy=12),
          qlab(a, -0.5, 0.75, "E_k", "q-construct-text", "end", 14, GREEN, True, dx=-12, dy=-2),
          qlab(a, 0.15, 1, "E_całk", "q-construct-text", "start", 14, ACC, True, dy=-10)]
    return dual(svg(720, 350, "".join(b)))


def f_bilans_zderzenia():
    b = []
    panels = [("przed kontaktem", 1, 0), ("podczas kontaktu", 0.75, 0.25), ("po rozłączeniu", 1, 0)]
    H = 200
    for k, (title, ek, es) in enumerate(panels):
        x0 = 90 + k * 225
        y0 = 280
        if k == 0:
            for v in (0, 0.25, 0.5, 0.75, 1):
                yy = y0 - v * H
                b += [line(60, yy, 720, yy, GRID, 1), text(52, yy + 4, fmt(v), "end", 12)]
            b += [text(14, 60, "E/E_pocz", "start", 13)]
        b += [f'<rect class="q-bar-rest" x="{x0 + 20}" y="{y0 - ek * H:.1f}" width="60" height="{ek * H:.1f}" fill="{GREEN}CC" stroke="{GREEN}" stroke-width="1.4"/>']
        if es > 0:
            b += [f'<rect class="q-drg-hatch" x="{x0 + 100}" y="{y0 - es * H:.1f}" width="60" height="{es * H:.1f}" fill="{RED}CC" stroke="{RED}" stroke-width="1.4"/>']
        else:
            b += [f'<line class="q-accent" x1="{x0 + 100}" y1="{y0}" x2="{x0 + 160}" y2="{y0}" stroke="{RED}" stroke-width="2.2"/>']
        b += [qtext(x0 + 50, y0 + 20, "E_k", "q-construct-text", size=14, c=GREEN, italic=True),
              qtext(x0 + 130, y0 + 20, "E_s", "q-accent-text", size=14, c=RED, italic=True),
              text(x0 + 90, y0 + 50, title, size=13, weight="bold"),
              text(x0 + 50, y0 - ek * H - 8, fmt(ek), size=12),
              text(x0 + 130, y0 - es * H - 8, fmt(es), size=12)]
    b += [line(60, 280, 720, 280, INK, 1.6), qtext(390, 40, "E_k + E_s = 1 w każdej chwili", "q-construct-text", size=14, c=ACC)]
    return with_hatch(dual(svg(740, 350, "".join(b))))


# ---------- Wiązki fizLOGOS ----------

def d01():
    b = [panel_title(20, 24, "A · platforma")]
    cx, y = 220, 120
    b += [line(40, y + 34, 400, y + 34, INK, 2), wall(40, y - 40, y + 30, -1), wall(400, y - 40, y + 30, 1),
          spring(40, y, cx - 50, y, 8, 7), spring(cx + 50, y, 400, y, 8, 7),
          rect(cx - 50, y - 26, 100, 52, FILL, INK, 1.6, 4), line(cx, y - 52, cx, y + 60, MUTED, 1.2, dash="5 4"),
          text(cx, y + 76, "x = 0", size=15, c=MUTED), arrow(330, y + 60, 390, y + 60, INK, 1.4), text(392, y + 64, "x", "start", 17, italic=True)]
    a = Axes(500, 370, 520, 290, (0, math.pi), (-16, 16))
    xt = [i * math.pi / 8 for i in range(9)]
    names = ["0", "π/8", "π/4", "3π/8", "π/2", "5π/8", "3π/4", "7π/8", "π"]
    b += [panel_title(470, 24, "B · wykres x(t)"),
          zero_axes(a, xt, [-15, -12.5, -10, -7.5, -5, -2.5, 0, 2.5, 5, 7.5, 10, 12.5, 15], "t [s]", "x [cm]",
                    xfmt=lambda t: names[round(t / (math.pi / 8))], fs=15),
          curve(a, lambda t: 12.5 * math.cos(4 * t), 0, math.pi, ACC, 2.6)]
    (px, py0), (_, py1) = a.p(math.pi / 12, 0), a.p(math.pi / 12, 6.25)
    b += [line(px, py0, px, py1, MUTED, 1.2, dash="3 3"), dot(px, py1, 3.6, ACC), text(px, py0 + 32, "π/12", size=15, c=MUTED)]
    return svg(1060, 410, "".join(b))


def d02():
    b = [panel_title(20, 24, "A · czujnik sprężynowy")]
    a = Axes(40, 380, 400, 340, (-14, 30), (-16, 24))  # oś pionowa: −z w cm (z w dół)
    P = lambda x, z: a.p(x, -z)  # noqa: E731
    top = -20  # punkt zamocowania 20 cm nad z = 0
    b += [hline_hatch(P(-12, top)[0], P(22, top)[0], P(0, top)[1])]
    for xc, z, lenlab in [(-6, 4, "24 cm"), (10, 12, "32 cm")]:
        b += [spring(*P(xc, top), *P(xc, z - 1.6), 11, 7), rect(P(xc - 2.4, 0)[0], P(0, z - 1.6)[1], P(2.4, 0)[0] - P(-2.4, 0)[0], P(0, z + 1.6)[1] - P(0, z - 1.6)[1], FILL, INK, 1.6, 3),
              dot(*P(xc, z), 3)]
        b += [text(P(xc + 3, 0)[0], (P(0, top)[1] + P(0, z)[1]) / 2, lenlab, "start", 15, MUTED)]
    b += [seg(a, (-12, 0), (22, 0), MUTED, 1.2, dash="5 4")]
    ax = 26
    b += [line(P(ax, -2)[0], P(ax, -2)[1], P(ax, 14)[0], P(ax, 14)[1], INK, 1.4, arrow=True), lab(a, ax + 1.2, -14, "z [cm]", "start", 16, italic=False)]
    for z in range(0, 13, 2):
        x, y = P(ax, z)
        b += [line(x - 4, y, x + 4, y, INK, 1), text(x + 8, y + 4, str(z), "start", 14, MUTED)]
        b += [line(P(-12, z)[0], y, P(22, z)[0], y, GRID, 0.8)] if z in (4, 12) else []
    # wahadło
    ox, oy, s = 640, 60, 2.2
    th = math.radians(5)
    bx, by = ox + 100 * s * math.sin(th), oy + 100 * s * math.cos(th)
    b += [panel_title(500, 24, "B · wahadło"), line(ox - 50, oy, ox + 50, oy, INK, 2.2), dot(ox, oy, 4), text(ox - 10, oy + 18, "O", "end", 17, weight="bold"),
          line(ox, oy, ox, oy + 100 * s, MUTED, 1.2, dash="5 4"), line(ox, oy, bx, by, INK, 1.6), circle(bx, by, 13, "url(#sphere-grad)")]
    pts = [(ox + 100 * s * math.sin(math.radians(d / 4)), oy + 100 * s * math.cos(math.radians(d / 4))) for d in range(-20, 21)]
    b += [poly(pts, MUTED, 1.2, dash="3 4"), text(ox + 22, oy + 112, "l = 1,00 m", "start", 15), text(ox + 14, oy + 76, "5°", "start", 15)]
    tx, ty = 760, 120
    rows = [("seria", "n", "czas [s]"), ("1", "20", "39,8"), ("2", "20", "40,0"), ("3", "20", "40,2")]
    for i, r in enumerate(rows):
        yy = ty + i * 28
        b += [rect(tx, yy, 210, 28, FILL if i == 0 else "none", INK, 1)]
        for j, (cell, w) in enumerate(zip(r, (60, 50, 100))):
            xs = tx + sum((60, 50, 100)[:j])
            b += [text(xs + w / 2, yy + 19, cell, size=15, weight="bold" if i == 0 else "")]
            if j:
                b += [line(xs, yy, xs, yy + 28, INK, 1)]
    return svg(1000, 400, "".join(b))


def d03():
    b = []
    panels = [("przed zwolnieniem blokady", -1, 1, True), ("w trakcie rozprężania", -1.6, 1.4, False), ("po rozdzieleniu", -3.4, 2.6, False)]
    s = 52
    for k, (title, el, er, lock) in enumerate(panels):
        y = 100 + k * 140
        X = lambda x: 470 + x * s  # noqa: E731
        b += [panel_title(20, y - 66, title), line(60, y + 28, 900, y + 28, "#9FB7C6", 3)]
        b += [rect(X(el - 4), y - 26, 4 * s, 52, FILL, INK, 1.6, 10), rect(X(er), y - 26, 4 * s, 52, FILL, INK, 1.6, 10),
              text(X(el - 2), y + 6, "A (40 kg)", size=16, weight="bold"), text(X(er + 2), y + 6, "B (60 kg)", size=16, weight="bold")]
        if k < 2:
            b += [spring(X(el), y, X(er), y, 7, 9, ACC, 1.8, 4)]
        else:
            b += [spring(X(-2.4), y, X(1.6), y, 7, 9, ACC, 1.8, 4)]
        if lock:
            b += [rect(X(el) + 6, y - 22, X(er) - X(el) - 12, 8, "#B83B2440", RED, 1.2), text(X(0), y - 34, "blokada", size=15, c=RED),
                  text(X(er + 4) + 20, y + 6, "v_A = v_B = 0", "start", 16)]
        if k == 2:
            b += [arrow(X(el - 2) + 40, y - 40, X(el - 2) - 50, y - 40, ACC, 2.6), text(X(el - 2) - 56, y - 36, "v_A = −3 m/s", "end", 16, ACC),
                  arrow(X(er + 2) - 40, y - 40, X(er + 2) + 50, y - 40, ACC, 2.6), text(X(er + 2) + 56, y - 36, "v_B", "start", 16, ACC)]
    b += [arrow(780, 450, 860, 450, INK, 1.4), text(864, 455, "x", "start", 17, italic=True)]
    return svg(920, 470, "".join(b))


# ---------- Ruch na planszach (SMIL) ----------

TAU = 2 * math.pi


def _anim(attr, f, dur, n=48, extra=""):
    """Animacja atrybutu: f(faza 0…1) próbkowana w n + 1 punktach."""
    values = ";".join(f(i / n) for i in range(n + 1))
    return f'<animate class="fig-motion" attributeName="{attr}" values="{values}" dur="{dur:.3f}s" repeatCount="indefinite" {extra}/>'


def _turn(kind, f, dur, n=48):
    values = ";".join(f(i / n) for i in range(n + 1))
    return f'<animateTransform class="fig-motion" attributeName="transform" type="{kind}" values="{values}" dur="{dur:.3f}s" repeatCount="indefinite"/>'


def _dot(xf, yf, dur, c, r=6.0, n=48):
    return (f'<circle class="fig-motion" cx="{xf(0):.1f}" cy="{yf(0):.1f}" r="{r}" fill="{c}" stroke="#FFFFFF" stroke-width="1.6">'
            + _anim("cx", lambda s: f"{xf(s):.1f}", dur, n) + _anim("cy", lambda s: f"{yf(s):.1f}", dur, n) + "</circle>")


def _cursor(xf, y0, y1f, dur, n=1):
    """Pionowy kursor: położenie xf(faza), dolny koniec y0, górny y1f(faza)."""
    return (f'<line class="fig-motion" x1="{xf(0):.1f}" y1="{y0:.1f}" x2="{xf(0):.1f}" y2="{y1f(0):.1f}" stroke="{MUTED}" stroke-width="1.3" stroke-dasharray="3 3">'
            + _anim("x1", lambda s: f"{xf(s):.1f}", dur, n) + _anim("x2", lambda s: f"{xf(s):.1f}", dur, n)
            + _anim("y2", lambda s: f"{y1f(s):.1f}", dur, n) + "</line>")


def _animate_inside(element, children):
    """Dokłada animacje do samozamykającego się elementu SVG."""
    tag = element[1:].split(" ", 1)[0]
    return element[:-2] + ">" + children + f"</{tag}>"


def _close(src, extra):
    head, tail = src.rsplit("</svg>", 1)
    return head + extra + "</svg>" + tail


def _swap(src, old, new):
    assert src.count(old) == 1, old
    return src.replace(old, new)


def m_membrana(src):
    """Czwarty wiersz: membrana drga z amplitudą 4 cm, F_w = −kx."""
    px = lambda x: 166 + (x + 6) / 12.0 * 366  # noqa: E731
    y, dur, p = 434, 3.0, "dmem"
    x = lambda s: -4 * math.cos(TAU * s)  # noqa: E731
    mx = lambda s: px(x(s))  # noqa: E731
    xl, xr = px(-6.4), px(6.4)
    for old, new in (('viewBox="0 0 610 406"', 'viewBox="0 0 610 508"'),
                     ('<rect width="610" height="406"', '<rect width="610" height="508"'),
                     ('<rect x="10" y="10" width="590" height="386"', '<rect x="10" y="10" width="590" height="488"')):
        src = _swap(src, old, new)

    def spr(a, b):
        return _qspring(a, y, b, y, 8, 6.2, _Q_INK, 1.5, 6)

    def pts(a, b):
        return spr(a, b).split('points="')[1].split('"')[0]

    out = [f'<rect x="22" y="{y - 42}" width="566" height="98" rx="4" fill="{_Q_PAPER}" stroke="{_Q_CARD_BORDER}" stroke-width="0.9"/>',
           _qtxt(32, y - 5, "(d)  drgania", "start", 11.2, _Q_INK, "bold"),
           _qtxt(32, y + 13, "siła zawsze ku x = 0", "start", 8.6, _Q_MUTED),
           _qwall(xl, y - 22, y + 22, -1, 8), _qwall(xr, y - 22, y + 22, 1, 8),
           _qln(px(0), 392, px(0), 480, _Q_MUTED, 1.2, dash="5 4"),
           _animate_inside(spr(xl, mx(0) - 6), _anim("points", lambda s: pts(xl, mx(s) - 6), dur)),
           _animate_inside(spr(mx(0) + 6, xr), _anim("points", lambda s: pts(mx(s) + 6, xr), dur))]
    body = (f'<rect class="q-fill" x="{px(0) - 5.5:.1f}" y="{y - 23}" width="11" height="46" rx="2.5" fill="{_QF}" stroke="none"/>'
            f'<rect class="q-ghost" x="{px(0) - 5.5:.1f}" y="{y - 23}" width="11" height="46" rx="2.5" fill="none" stroke="{_QB}" stroke-width="2"/>'
            f'<circle class="q-solid" cx="{px(0):.1f}" cy="{y}" r="2.8" fill="{_QB}"/>')
    out.append(f'<g transform="translate({mx(0) - px(0):.1f} 0)">' + body
               + _turn("translate", lambda s: f"{mx(s) - px(0):.1f} 0", dur) + "</g>")
    force = _qln(mx(0), y - 28, px(0), y - 28, _QO, 2.5, cls="q-accent", arrow="end", prefix=p)
    out.append(_animate_inside(force, _anim("x1", lambda s: f"{mx(s):.1f}", dur)
                               + _anim("opacity", lambda s: "1" if abs(x(s)) > 0.6 else "0", dur)))
    head, tail = _qtxt(mx(0), y - 35, "F_w", "middle", 11.2, _QO, "bold", "q-accent-text", italic=True).split(">", 1)
    out.append(head + ">" + _anim("x", lambda s: f"{mx(s):.1f}", dur)
               + _anim("opacity", lambda s: "1" if abs(x(s)) > 0.6 else "0", dur) + tail)
    ay = y + 36
    out.append(_qln(px(-6), ay, px(6) + 14, ay, _Q_INK, 1.2, arrow="end", prefix=p))
    out.append(_qtxt(px(6) + 18, ay + 4, "x [cm]", "start", 9.0, _Q_INK, "bold"))
    for t in range(-6, 7, 2):
        out.append(_qln(px(t), ay - 3, px(t), ay + 3, _Q_INK, 1.0))
        out.append(_qtxt(px(t), ay + 14, fmt(t) if t <= 0 else "+" + fmt(t), "middle", 8.9, _Q_MUTED))
    return _close(src, "".join(out))


def m_fazy(src):
    a = Axes(70, 260, 620, 220, (0, 0.4), (-7, 8.6))
    dur, n = 8.0, 96
    xa = lambda s: 6 * math.cos(10 * math.pi * 0.4 * s)  # noqa: E731
    xb = lambda s: 6 * math.cos(10 * math.pi * 0.4 * s - math.pi / 2)  # noqa: E731
    tx = lambda s: a.p(0.4 * s, 0)[0]  # noqa: E731
    out = [_cursor(tx, a.p(0, -7)[1], lambda s: a.p(0, 7)[1], dur)]
    side = ['<g class="fig-motion">']
    for x, f, c, name in ((722, xa, ACC, "A"), (746, xb, RED, "B")):
        cy = lambda s, f=f: a.p(0, f(s))[1]  # noqa: E731
        out.append(_dot(tx, cy, dur, c, 6.0, n))
        side += [line(x, a.p(0, 6)[1], x, a.p(0, -6)[1], GRID, 2),
                 _dot(lambda s, x=x: x, cy, dur, c, 8.0, n),
                 text(x, a.p(0, -7)[1] + 14, name, size=12, c=c, weight="bold")]
    return _close(src, "".join(out) + "".join(side) + "</g>")


def m_wykresy_faza(src):
    axes = [Axes(90, 150 + k * 180, 600, 110, (0, 1.25), (-1.15, 1.15)) for k in range(3)]
    funcs = [(lambda u: math.cos(TAU * u), ACC), (lambda u: -math.sin(TAU * u), GREEN), (lambda u: -math.cos(TAU * u), RED)]
    dur, n = 7.5, 100
    tx = lambda s: axes[0].p(1.25 * s, 0)[0]  # noqa: E731
    out = [_cursor(tx, axes[2].p(0, -1.15)[1], lambda s: axes[0].p(0, 1.15)[1], dur)]
    for a, (f, c) in zip(axes, funcs):
        out.append(_dot(tx, lambda s, a=a, f=f: a.p(0, f(1.25 * s))[1], dur, c, 6.5, n))
    return _close(src, "".join(out))


def m_sprezyna(src):
    """Cień lampy drga wokół równowagi; okres 2π√(Δl₀/g) = 0,63 s."""
    dur = TAU * math.sqrt(0.10 / 9.81)
    cy = lambda s: 288 - 3 * 7.4 * math.cos(TAU * s)  # noqa: E731
    ghost = (f'<circle class="fig-motion" cx="258" cy="{cy(0):.1f}" r="15.5" fill="{_QB}" fill-opacity="0.14" stroke="{_QB}" '
             f'stroke-width="1.5" stroke-dasharray="4 3">' + _anim("cy", lambda s: f"{cy(s):.1f}", dur, 24) + "</circle>")
    return _close(src, ghost + _dot(lambda s: 376, cy, dur, _QB, 5.0, 24))


def m_wahadlo(src):
    """Cień wahadła: kąt ±8,2° (jak na rysunku), okres 2,0 s dla l = 100 cm."""
    ghost = (f'<g class="fig-motion" opacity="0.45" transform="rotate(-8.2 188 68)">'
             f'<line x1="188" y1="68" x2="188" y2="307" stroke="{_QB}" stroke-width="1.6"/>'
             f'<circle cx="188" cy="307" r="11" fill="{_QB}"/>'
             + _turn("rotate", lambda s: f"{-8.2 * math.cos(TAU * s):.2f} 188 68", 2.0) + "</g>")
    return _close(src, ghost)


def m_pomiar(src):
    """Cztery wahadła o długościach z tabeli, w czasie rzeczywistym."""
    out = ['<g class="fig-motion">', line(74, 86, 196, 86, _Q_INK, 2)]
    for k, x in enumerate((84, 114, 146, 182), start=1):
        length, period = 22 * k, math.sqrt(k)  # T² = 1, 2, 3, 4 s²
        out.append(_qtxt(x, 80, f"{period:.2f} s".replace(".", ","), "middle", 8.6, _Q_INK, "bold"))
        out.append(f'<g transform="rotate(-12 {x} 86)"><line x1="{x}" y1="86" x2="{x}" y2="{86 + length}" stroke="{_Q_INK}" stroke-width="1.2"/>'
                   f'<circle cx="{x}" cy="{86 + length}" r="5" fill="{_QO}"/>'
                   + _turn("rotate", lambda s, x=x: f"{-12 * math.cos(TAU * s):.2f} {x} 86", period) + "</g>")
    return _close(src, "".join(out) + "</g>")


def m_sprezyna_energia(src):
    """Rozciąganie od 0 do 6 cm: sprężyna, siła, punkt na prostej i pole pod wykresem."""
    a = Axes(60, 274, 300, 198, (0, 10.5), (0, 12.8))
    dur, n, p = 5.0, 50, "dene"

    def u(s):  # najpierw stan z rysunku (6 cm), powrót do 0 i ponowne rozciąganie
        if s <= 0.3:
            return 6.0
        if s <= 0.4:
            return 6.0 * (0.4 - s) / 0.1
        return 6.0 * (s - 0.4) / 0.6

    end = lambda s: 514 + 34 * u(s) / 6  # noqa: E731

    def spr(x1):
        return _qspring(428, 96, x1, 96, 7, 5.2, _Q_INK, 1.5, 6)

    src = _swap(src, spr(548), _animate_inside(spr(548), _anim("points", lambda s: spr(end(s)).split('points="')[1].split('"')[0], dur, n)))
    force = _qln(548, 96, 576, 96, _QO, 2.0, cls="q-accent", arrow="end", prefix=p)
    src = _swap(src, force, _animate_inside(force, _anim("x1", lambda s: f"{end(s):.1f}", dur, n)
                                            + _anim("x2", lambda s: f"{end(s) + 28 * u(s) / 6:.1f}", dur, n)
                                            + _anim("opacity", lambda s: "1" if u(s) > 0.4 else "0", dur, n)))

    label = _qtxt(563, 89, "F", "middle", 9.8, _QO, "bold", "q-accent-text", italic=True)
    head, tail = label.split(">", 1)
    moving = head + ">" + _anim("x", lambda s: f"{end(s) + 15:.1f}", dur, n) + _anim("opacity", lambda s: "1" if u(s) > 0.4 else "0", dur, n) + tail
    src = _swap(src, label, moving)

    def area(s):
        return " ".join("%.1f,%.1f" % a.p(x, y) for x, y in ((0, 0), (u(s), 0), (u(s), 1.2 * u(s))))

    out = (f'<polygon class="fig-motion" points="{area(0)}" fill="{_QB}" fill-opacity="0.2">' + _anim("points", area, dur, n) + "</polygon>"
           + _dot(lambda s: a.p(u(s), 0)[0], lambda s: a.p(0, 1.2 * u(s))[1], dur, _QB, 6.0, n))
    return _close(src, out)


def m_energia_drgan(src):
    """x = A·cos ωt: punkt na osi, punkty na obu krzywych i słupki energii."""
    a = Axes(80, 320, 580, 270, (-1, 1), (0, 1.12))
    dur = 4.0
    u = lambda s: math.cos(TAU * s)  # noqa: E731
    xf = lambda s: a.p(u(s), 0)[0]  # noqa: E731
    base, full = a.p(0, 0)[1], a.p(0, 0)[1] - a.p(0, 1)[1]
    src = _swap(src, 'viewBox="0 0 720 350"', 'viewBox="0 0 752 350"')
    out = [_cursor(xf, base, lambda s: a.p(0, 1)[1], dur, 48),
           _dot(xf, lambda s: a.p(0, u(s) ** 2)[1], dur, RED),
           _dot(xf, lambda s: a.p(0, 1 - u(s) ** 2)[1], dur, GREEN),
           _dot(xf, lambda s: base, dur, INK, 8.0),
           '<g class="fig-motion">']
    for x, part, c, name in ((704, lambda s: u(s) ** 2, RED, "E_p"), (728, lambda s: 1 - u(s) ** 2, GREEN, "E_k")):
        h = lambda s, part=part: full * part(s)  # noqa: E731
        out.append(f'<rect x="{x}" y="{base - h(0):.1f}" width="16" height="{h(0):.1f}" fill="{c}" fill-opacity="0.8">'
                   + _anim("y", lambda s, h=h: f"{base - h(s):.1f}", dur) + _anim("height", lambda s, h=h: f"{h(s):.1f}", dur) + "</rect>")
        out.append(f'<rect x="{x}" y="{base - full:.1f}" width="16" height="{full:.1f}" fill="none" stroke="{MUTED}" stroke-width="1"/>')
        out.append(text(x + 8, base + 17, name, size=12, c=c, italic=True))
    return _close(src, "".join(out) + "</g>")


def m_bilans(src):
    """Podświetla kolejno: przed kontaktem, podczas kontaktu, po rozłączeniu."""
    mark = (f'<rect class="fig-motion" x="90" y="62" width="180" height="278" rx="6" fill="{ACC}" fill-opacity="0.09">'
            '<animate class="fig-motion" attributeName="x" values="90;315;540" dur="4.5s" calcMode="discrete" repeatCount="indefinite"/></rect>')
    return _swap(src, "</defs>", "</defs>" + mark)


MOTION = {
    "d-membrana": m_membrana, "d-fazy": m_fazy, "d-wykresy-faza": m_wykresy_faza,
    "d-sprezyna-pionowa": m_sprezyna, "d-wahadlo": m_wahadlo, "d-pomiar-wahadla": m_pomiar,
    "d-energia-sprezyny": m_sprezyna_energia, "d-energia-drgan": m_energia_drgan, "d-bilans-zderzenia": m_bilans,
}


def animated(key, src):
    return MOTION[key](src) if key in MOTION else src


FIGURES = {
    "d-membrana": f_membrana, "d-fazy": f_fazy, "d-wykresy-faza": f_wykresy_faza,
    "d-sprezyna-pionowa": f_sprezyna_pionowa, "d-wahadlo": f_wahadlo, "d-pomiar-wahadla": f_pomiar_wahadla,
    "d-energia-sprezyny": f_energia_sprezyny, "d-energia-drgan": f_energia_drgan, "d-bilans-zderzenia": f_bilans_zderzenia,
}
ASSETS = {"d01": d01, "d02": d02, "d03": d03}

if __name__ == "__main__":
    for key, fn in FIGURES.items():
        (ROOT / "src" / "figures" / f"{key}.svg").write_text(animated(key, fn()), encoding="utf8")
    for key, fn in ASSETS.items():
        (ROOT / "src" / "assets" / f"{key}.svg").write_text(fn(), encoding="utf8")
    print(len(FIGURES), "rysunków,", len(ASSETS), "ilustracji wiązek")
