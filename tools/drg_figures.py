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


# ---------- Temat 1: ruch harmoniczny i jego wykresy ----------

def f_membrana():
    b = []
    for k, (xm, title) in enumerate([(-4, "x = −4 cm"), (0, "x = 0"), (2, "x = +2 cm")]):
        y = 70 + k * 112
        a = Axes(130, y + 40, 540, 80, (-6, 6), (0, 1))
        px = lambda x: a.p(x, 0)[0]  # noqa: E731
        b += [wall(px(-6.6), y - 18, y + 18, -1), wall(px(6.6), y - 18, y + 18, 1),
              spring(px(-6.6), y, px(xm), y, 8, 6), spring(px(xm), y, px(6.6), y, 8, 6),
              f'<rect class="q-soft-glow" x="{px(xm) - 8:.1f}" y="{y - 24:.1f}" width="16" height="48" rx="4" fill="#1B4D6E18"/>',
              line(px(0), y - 30, px(0), y + 46, MUTED, 1.2, dash="5 4"),
              f'<line class="q-construct" x1="{px(xm):.1f}" y1="{y - 22:.1f}" x2="{px(xm):.1f}" y2="{y + 22:.1f}" stroke="{ACC}" stroke-width="5" stroke-linecap="round"/>']
        b += [line(px(-6), y + 40, px(6) + 12, y + 40, INK, 1.2, arrow=True), text(px(6) + 14, y + 36, "x [cm]", "start", 12)]
        for t in range(-6, 7, 2):
            b += [line(px(t), y + 36, px(t), y + 44, INK, 1), text(px(t), y + 58, fmt(t) if t <= 0 else "+" + fmt(t), size=11, c=MUTED)]
        b += [panel_title(20, y + 4, title)]
        if xm == -4:
            b += [f'<line class="q-accent" x1="{px(xm):.1f}" y1="{y - 32:.1f}" x2="{px(xm + 4):.1f}" y2="{y - 32:.1f}" stroke="{RED}" stroke-width="2.6" marker-end="url(#ar)"/>',
                  qtext(px(xm + 4) + 6, y - 28, "F_w", "q-accent-text", "start", 14, RED, True)]
        elif xm == 2:
            b += [f'<line class="q-accent" x1="{px(xm):.1f}" y1="{y - 32:.1f}" x2="{px(xm - 2):.1f}" y2="{y - 32:.1f}" stroke="{RED}" stroke-width="2.6" marker-end="url(#ar)"/>',
                  qtext(px(xm - 2) - 6, y - 28, "F_w", "q-accent-text", "end", 14, RED, True)]
        else:
            b += [qtext(px(0) + 10, y - 28, "F_w = 0", "q-construct-text", "start", 14, ACC, True)]
    return dual(svg(760, 400, "".join(b)))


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
    a = Axes(60, 405, 560, 380, (-22, 30), (-7, 32))
    x0_sup, y_sup = a.p(0, 30)
    b = [hline_hatch(x0_sup - 48, x0_sup + 48, y_sup),
         f'<circle cx="{x0_sup:.1f}" cy="{y_sup:.1f}" r="3.2" fill="{INK}"/>',
         spring(x0_sup, y_sup, *a.p(0, 3.6), 12, 8, INK, 1.7),
         f'<line x1="{x0_sup:.1f}" y1="{a.p(0, 3.6)[1]:.1f}" x2="{x0_sup:.1f}" y2="{a.p(0, 2.5)[1]:.1f}" stroke="{INK}" stroke-width="1.6"/>',
         seg(a, (-6, 10), (7, 10), MUTED, 1.2, dash="5 4"),
         lab(a, 7.6, 10, "koniec sprężyny bez obciążenia", "start", 12, MUTED, dy=4)]
    cx, cy = a.p(0, 0)
    r = a.p(1.9, 0)[0] - cx
    # Oprawka lampy + klosz w środku masy (0, 0)
    b += [f'<rect class="q-construct" x="{cx - 5:.1f}" y="{cy - r - 6:.1f}" width="10" height="7" rx="1.5" fill="{ACC}" stroke="{INK}" stroke-width="1.2"/>',
          f'<circle class="q-star-fill" cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="url(#sphere-grad)" stroke="{INK}" stroke-width="1.5"/>',
          dot(cx, cy, 2.8),
          seg(a, (-16, 0), (16, 0), MUTED, 1.2, dash="5 4"),
          lab(a, 16.6, 0, "równowaga", "start", 12, MUTED, dy=4),
          # Równe długości wektorów w równowadze: |F_s| = |F_g| = 6,5 jedn.
          f'<line class="q-construct" x1="{cx:.1f}" y1="{cy:.1f}" x2="{a.p(0, 6.5)[0]:.1f}" y2="{a.p(0, 6.5)[1]:.1f}" stroke="{ACC}" stroke-width="2.6" marker-end="url(#ar)"/>',
          f'<text class="q-construct-text" x="{a.p(-2.2, 5.6)[0]:.1f}" y="{a.p(-2.2, 5.6)[1]:.1f}" text-anchor="end" font-size="14" fill="{ACC}" font-style="italic" font-weight="bold">F<tspan baseline-shift="sub" font-size="72%">s</tspan></text>',
          f'<line class="q-accent" x1="{cx:.1f}" y1="{cy:.1f}" x2="{a.p(0, -6.5)[0]:.1f}" y2="{a.p(0, -6.5)[1]:.1f}" stroke="{RED}" stroke-width="2.6" marker-end="url(#ar)"/>',
          f'<text class="q-accent-text" x="{a.p(1.0, -5.8)[0]:.1f}" y="{a.p(1.0, -5.8)[1]:.1f}" font-size="14" fill="{RED}" font-style="italic" font-weight="bold">F<tspan baseline-shift="sub" font-size="72%">g</tspan></text>']
    def vdim(x, y0, y1, s):
        (px, p0), (_, p1) = a.p(x, y0), a.p(x, y1)
        return (line(px, p0, px, p1, INK, 1.3, arrow=True) + line(px, p1, px, p0, INK, 1.3, arrow=True)
                + text(px - 8, (p0 + p1) / 2 + 5, s, "end", 13))
    b += [vdim(-10, 30, 10, "l_0 = 20 cm"), vdim(-10, 10, 0, "Δl_0 = 10 cm"),
          seg(a, (-11.5, 30), (-6, 30), MUTED, 1, dash="3 3"),
          seg(a, (-11.5, 10), (-6, 10), MUTED, 1, dash="3 3"),
          seg(a, (-11.5, 0), (-16, 0), MUTED, 1, dash="3 3")]
    b += [vec(a, (24, 0), (24, 8), INK, 1.6), lab(a, 24.6, 7, "y", "start", 14, italic=True),
          lab(a, 24.6, 0, "0", "start", 12, MUTED, dy=4)]
    return svg(700, 430, "".join(b)).replace("<svg ", '<svg data-dual-style="quanta" ', 1)


def f_wahadlo():
    s = 3.4
    ox, oy = 330, 42
    th = math.radians(8)
    P = lambda X, Y: (ox + X * s, oy + Y * s)  # noqa: E731
    bx, by = P(100 * math.sin(th), 100 * math.cos(th))
    ex, ey = P(0, 100)
    b = [line(ox - 74, oy, ox + 74, oy, INK, 2.2)]
    xx = ox - 70
    while xx < ox + 72:
        b.append(line(xx, oy, xx + 8, oy - 8, "#A89F90", 1))
        xx += 9
    # Uchwyt wahadła w punkcie O
    b += [f'<polygon class="q-fill" points="{ox-8},{oy} {ox+8},{oy} {ox},{oy+9}" fill="{FILL}" stroke="{INK}" stroke-width="1.2"/>',
          line(ox, oy + 5, ex, ey, MUTED, 1.2, dash="5 4"),
          line(ox, oy + 5, bx, by, INK, 1.7),
          dot(ox, oy + 5, 4),
          text(ox - 12, oy + 20, "O", "end", 14, weight="bold")]
    # łuk toru i kąt wychylenia
    pts = [P(100 * math.sin(math.radians(d / 4)), 100 * math.cos(math.radians(d / 4))) for d in range(-40, 41)]
    b += [poly(pts, MUTED, 1.2, dash="3 4"),
          arc(ox, oy + 5, 68, -90, -82, INK, 1.3),
          text(ox + 9, oy + 95, "θ", "middle", 14, italic=True)]
    b += [f'<circle class="q-ghost" cx="{ex:.1f}" cy="{ey:.1f}" r="11" fill="none" stroke="{MUTED}" stroke-width="1.2" stroke-dasharray="3 3"/>',
          f'<circle class="q-star-fill" cx="{bx:.1f}" cy="{by:.1f}" r="11.5" fill="url(#sphere-grad)" stroke="{INK}" stroke-width="1.4"/>']
    L = 40 * s
    b += [f'<line class="q-accent" x1="{bx:.1f}" y1="{by:.1f}" x2="{bx:.1f}" y2="{by + L:.1f}" stroke="{RED}" stroke-width="2.6" marker-end="url(#ar)"/>',
          f'<text class="q-accent-text" x="{bx + 9:.1f}" y="{by + L - 4:.1f}" font-size="14" fill="{RED}" font-style="italic" font-weight="bold">F<tspan baseline-shift="sub" font-size="72%">g</tspan></text>']
    tx, ty = -math.cos(th), math.sin(th)
    ft = L * math.sin(th)
    b += [f'<line class="q-construct" x1="{bx:.1f}" y1="{by:.1f}" x2="{bx + tx * ft * 3.2:.1f}" y2="{by + ty * ft * 3.2:.1f}" stroke="{ACC}" stroke-width="2.6" marker-end="url(#ar)"/>',
          f'<text class="q-construct-text" x="{bx + tx * ft * 1.6:.1f}" y="{by + ty * ft * 1.6 + 26:.1f}" text-anchor="middle" font-size="14" fill="{ACC}" font-style="italic" font-weight="bold">F<tspan baseline-shift="sub" font-size="72%">t</tspan></text>']
    nx, ny = (ox - bx), (oy + 5 - by)
    n = math.hypot(nx, ny)
    b += [arrow(bx, by, bx + nx / n * 90, by + ny / n * 90, GREEN, 2.4),
          text(bx + nx / n * 90 + 10, by + ny / n * 90 + 4, "F_n", "start", 14, GREEN, True)]
    b += [text(ox - 18, (oy + ey) / 2 + 40, "l = 100 cm", "end", 13),
          text(ex - 16, ey + 34, "równowaga", "end", 12, MUTED),
          text(20, 560, "Strzałka F_t narysowana w powiększeniu (×3,2) względem F_g.", "start", 11, MUTED)]
    return svg(660, 574, "".join(b)).replace("<svg ", '<svg data-dual-style="quanta" ', 1)


def f_pomiar_wahadla():
    a = Axes(80, 320, 560, 280, (0, 1.2), (0, 5))
    tri = " ".join("%.1f,%.1f" % a.p(x, y) for x, y in [(0.25, 1), (1, 1), (1, 4)])
    (px0, py0), (px1, py1) = a.p(0, 0), a.p(1.2, 4.8)
    b = [a.draw([0, 0.2, 0.4, 0.6, 0.8, 1.0, 1.2], [0, 1, 2, 3, 4, 5], "l [m]", "T² [s²]"),
         f'<polygon class="q-fill" points="{tri}" fill="#1B4D6E18" stroke="none"/>',
         f'<line class="q-construct" x1="{px0:.1f}" y1="{py0:.1f}" x2="{px1:.1f}" y2="{py1:.1f}" stroke="{ACC}" stroke-width="2.6"/>',
         seg(a, (0.25, 1), (1, 1), INK, 1.3, dash="5 4"),
         seg(a, (1, 1), (1, 4), INK, 1.3, dash="5 4"), lab(a, 0.625, 1, "Δl = 0,75 m", "middle", 13, dy=20),
         lab(a, 1.02, 2.5, "Δ(T²) = 3,00 s²", "start", 13)]
    for q in [(0.25, 1), (0.5, 2), (0.75, 3), (1, 4)]:
        b += [qdot(*a.p(*q), 5, ACC)]
    return dual(svg(720, 360, "".join(b)))


# ---------- Temat 3: energia drgań i zderzenia ----------

def f_energia_sprezyny():
    a = Axes(80, 320, 560, 280, (0, 10), (0, 12))
    tri = " ".join("%.1f,%.1f" % a.p(x, y) for x, y in [(0, 0), (6, 0), (6, 7.2)])
    (px0, py0), (px1, py1) = a.p(0, 0), a.p(10, 12)
    b = [f'<polygon class="q-drg-hatch" points="{tri}" fill="#1B4D6E26" stroke="{ACC}" stroke-width="1"/>',
         a.draw([0, 2, 4, 6, 8, 10], [0, 2, 4, 6, 8, 10, 12], "u = |Δl| [cm]", "F [N]"),
         f'<line class="q-construct" x1="{px0:.1f}" y1="{py0:.1f}" x2="{px1:.1f}" y2="{py1:.1f}" stroke="{ACC}" stroke-width="2.7"/>',
         seg(a, (6, 0), (6, 7.2), INK, 1.4, dash="5 4"),
         qdot(*a.p(6, 7.2), 4.8, ACC),
         lab(a, 5.8, 7.6, "F = 7,2 N", "end", 13),
         qlab(a, 4.3, 1.6, "E_s", "q-construct-text", "middle", 16, ACC, True, weight="bold"),
         qlab(a, 9.6, 12, "k = 120 N/m", "q-construct-text", "end", 13, ACC, dy=-6)]
    return with_hatch(dual(svg(720, 360, "".join(b))))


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


FIGURES = {
    "d-membrana": f_membrana, "d-fazy": f_fazy, "d-wykresy-faza": f_wykresy_faza,
    "d-sprezyna-pionowa": f_sprezyna_pionowa, "d-wahadlo": f_wahadlo, "d-pomiar-wahadla": f_pomiar_wahadla,
    "d-energia-sprezyny": f_energia_sprezyny, "d-energia-drgan": f_energia_drgan, "d-bilans-zderzenia": f_bilans_zderzenia,
}
ASSETS = {"d01": d01, "d02": d02, "d03": d03}

if __name__ == "__main__":
    for key, fn in FIGURES.items():
        (ROOT / "src" / "figures" / f"{key}.svg").write_text(fn(), encoding="utf8")
    for key, fn in ASSETS.items():
        (ROOT / "src" / "assets" / f"{key}.svg").write_text(fn(), encoding="utf8")
    print(len(FIGURES), "rysunków,", len(ASSETS), "ilustracji wiązek")
