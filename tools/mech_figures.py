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
    a = Axes(60, 280, 400, 230, (0, 5.2), (0, 4.6))
    b = [a.draw(range(0, 6), range(0, 5), "x [m]", "y [m]")]
    xs = [k * 4.52 / 60 for k in range(61)]
    b.append(poly([a.p(x, max(0, 4 - 9.81 * x * x / 50)) for x in xs], INK, 2.4))
    b += [dot(*a.p(0, 4)), qvec(a, (0, 4), (1.25, 4), GREEN, cls="q-construct"),
          qtext(*a.p(0.65, 4.32), "v_0x = 5 m/s", size=12, c=GREEN, cls="q-construct-text")]
    P = a.p(2, 3.2152)
    b += [dot(*P), text(P[0] - 8, P[1] - 8, "P", "end", 15, weight="bold"),
          qvec(a, (2, 3.2152), (3.25, 2.2342), ACC, cls="q-construct"),
          qtext(*a.p(3.35, 2.45), "v", "start", 16, ACC, True, cls="q-construct-text"),
          qarrow(P[0], P[1] + 4, P[0], P[1] + 62, RED, cls="q-accent"),
          qtext(P[0] - 8, P[1] + 52, "a, a_y = −g", "end", 14, RED, True, cls="q-accent-text")]
    b.append(text(*a.p(4.4, 0.35), "x = 4,52 m", "end", 12))
    return dual(svg(500, 315, "".join(b)))


# ---------- Temat 2 ----------

def f_forces_top():
    a = Axes(140, 270, 280, 240, (-1.5, 4), (-1, 4.5))
    b = [rect(*a.p(-1, 0.5), a.p(1, 0)[0] - a.p(-1, 0)[0], a.p(0, -0.5)[1] - a.p(0, 0.5)[1], "#EFEAE0", INK, 1.6, 6).replace("<rect ", '<rect class="q-fill" ', 1)]
    b += [seg(a, (3, 0), (3, 4), INK, 1.2, "5 4"), seg(a, (0, 4), (3, 4), INK, 1.2, "5 4")]
    b += [qvec(a, (0, 0), (3, 0), ACC, cls="q-construct"), qvec(a, (0, 0), (0, 4), GREEN, cls="q-construct"),
          qvec(a, (0, 0), (3, 4), RED, 2.4, "8 5", cls="q-accent"), dot(*a.p(0, 0), 4)]
    b += [qtext(*a.p(3.1, -0.35), "F_1 = 6 N", "start", 14, ACC, True, cls="q-construct-text"),
          qtext(*a.p(0.15, 4.15), "F_2 = 8 N", "start", 14, GREEN, True, cls="q-construct-text"),
          qtext(*a.p(3.1, 4.15), "F_W = 10 N", "start", 14, RED, True, cls="q-accent-text")]
    b += [text(20, 270, "widok z góry", "start", 13), text(20, 288, "skala: 1 jednostka = 2 N", "start", 12)]
    return dual(svg(470, 300, "".join(b)))


def f_incline():
    s = 80
    ox, oy = 50, 290
    P = lambda x, y: (ox + x * s, oy - y * s)  # noqa: E731
    b = [f'<polygon class="q-fill" points="{P(0,0)[0]:.1f},{P(0,0)[1]:.1f} {P(4,3)[0]:.1f},{P(4,3)[1]:.1f} {P(4,0)[0]:.1f},{P(4,0)[1]:.1f}" fill="#EFEAE0" stroke="{INK}" stroke-width="1.6"/>']
    b.append(arc(*P(0, 0), 46, 0, 36.87))
    b.append(text(P(0, 0)[0] + 58, P(0, 0)[1] - 10, "α", "start", 16, italic=True))
    B_mid = P(2, 1.5)
    up = (0.8, 0.6)    # w górę wzdłuż zbocza (canvas: dx = +0.8, dy = -0.6)
    nrm = (-0.6, 0.8)  # normalna na zewnątrz (canvas: dx = -0.6, dy = -0.8)
    bw, bh = 28.0, 15.0  # połówki szerokości i wysokości klocka w px
    c_pts = [
        (B_mid[0] - up[0] * bw, B_mid[1] + up[1] * bw),
        (B_mid[0] + up[0] * bw, B_mid[1] - up[1] * bw),
        (B_mid[0] + up[0] * bw + nrm[0] * (2 * bh), B_mid[1] - up[1] * bw - nrm[1] * (2 * bh)),
        (B_mid[0] - up[0] * bw + nrm[0] * (2 * bh), B_mid[1] + up[1] * bw - nrm[1] * (2 * bh)),
    ]
    b.append(f'<polygon class="q-fill" points="{" ".join(f"{x:.1f},{y:.1f}" for x, y in c_pts)}" fill="#E1EDF4" stroke="{INK}" stroke-width="1.6"/>')
    S = (B_mid[0] + nrm[0] * bh, B_mid[1] - nrm[1] * bh)
    k = 15.0
    def pt(vx, vy):
        return (S[0] + vx * k, S[1] - vy * k)
    g = pt(0, -9.81 / 2)
    along = pt(-up[0] * 5.886 / 2, -up[1] * 5.886 / 2)
    into = pt(-nrm[0] * 7.848 / 2, -nrm[1] * 7.848 / 2)
    out = pt(nrm[0] * 7.848 / 2, nrm[1] * 7.848 / 2)
    b += [
        f'<line class="q-accent" x1="{S[0]:.1f}" y1="{S[1]:.1f}" x2="{g[0]:.1f}" y2="{g[1]:.1f}" stroke="{RED}" stroke-width="2.4" marker-end="url(#ar)"/>',
        f'<line class="q-accent" x1="{S[0]:.1f}" y1="{S[1]:.1f}" x2="{along[0]:.1f}" y2="{along[1]:.1f}" stroke="{RED}" stroke-width="1.8" stroke-dasharray="6 4" marker-end="url(#ar)"/>',
        f'<line class="q-accent" x1="{S[0]:.1f}" y1="{S[1]:.1f}" x2="{into[0]:.1f}" y2="{into[1]:.1f}" stroke="{RED}" stroke-width="1.8" stroke-dasharray="6 4" marker-end="url(#ar)"/>',
        line(*along, *g, INK, 1, dash="3 3"), line(*into, *g, INK, 1, dash="3 3"),
        arrow(*S, *out, GREEN), dot(*S, 4),
    ]
    b += [
        f'<text class="q-accent-text" x="{g[0] - 8:.1f}" y="{g[1] + 10:.1f}" text-anchor="end" font-size="15" fill="{RED}" font-style="italic" font-weight="bold">F<tspan baseline-shift="sub" font-size="72%">g</tspan></text>',
        f'<text class="q-accent-text" x="{along[0] - 8:.1f}" y="{along[1] + 2:.1f}" text-anchor="end" font-size="14" fill="{RED}" font-style="italic" font-weight="bold">F<tspan baseline-shift="sub" font-size="72%">gx</tspan></text>',
        f'<text class="q-accent-text" x="{into[0] + 8:.1f}" y="{into[1] + 12:.1f}" text-anchor="start" font-size="14" fill="{RED}" font-style="italic" font-weight="bold">F<tspan baseline-shift="sub" font-size="72%">gy</tspan></text>',
        text(out[0] - 6, out[1] - 4, "F_r", "end", 15, GREEN, True),
    ]
    b += [arrow(S[0] + 120, S[1] - 110, S[0] + 120 - up[0] * 50, S[1] - 110 + up[1] * 50, INK, 1.4),
          arrow(S[0] + 120, S[1] - 110, S[0] + 120 + nrm[0] * 50, S[1] - 110 - nrm[1] * 50, INK, 1.4),
          text(S[0] + 120 - up[0] * 50 - 4, S[1] - 110 + up[1] * 50 + 16, "x", "middle", 14, italic=True),
          text(S[0] + 120 + nrm[0] * 50 - 8, S[1] - 110 - nrm[1] * 50, "y", "end", 14, italic=True)]
    return svg(440, 325, "".join(b)).replace("<svg ", '<svg data-dual-style="quanta" ', 1)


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
    a = Axes(70, 300, 270, 270, (-0.8, 0.8), (-0.8, 0.8))
    O = a.p(0, 0)
    r = a.p(0.6, 0)[0] - O[0]
    b = [seg(a, (-0.8, 0), (0.8, 0), GRID, 1), seg(a, (0, -0.8), (0, 0.8), GRID, 1),
         f'<circle cx="{O[0]:.1f}" cy="{O[1]:.1f}" r="{r:.1f}" fill="none" stroke="{INK}" stroke-width="1.8"/>',
         qarc(*O, r, 8, 82, ACC, 2.6, True, cls="q-construct"), seg(a, (0, 0), (0.6, 0), INK, 1.2), seg(a, (0, 0), (0, 0.6), INK, 1.2),
         arc(*O, 30, 0, 90, INK, 1.2), text(O[0] + 28, O[1] - 26, "φ", "start", 15, italic=True), dot(*O, 4)]
    A, B = a.p(0.6, 0), a.p(0, 0.6)
    b += [dot(*A), dot(*B), qarrow(A[0], A[1], A[0], A[1] - 70, GREEN, cls="q-accent"),
          qarrow(B[0], B[1], B[0] - 70, B[1], GREEN, cls="q-accent"),
          text(A[0] + 10, A[1] + 18, "A", "start", 15, weight="bold"), text(B[0] + 8, B[1] - 8, "B", "start", 15, weight="bold"),
          qtext(A[0] + 8, A[1] - 60, "v", "start", 16, GREEN, True, cls="q-accent-text"),
          qtext(B[0] - 64, B[1] - 8, "v", "start", 16, GREEN, True, cls="q-accent-text"),
          text(O[0] - 8, O[1] + 18, "O", "end", 15, weight="bold"), text(O[0] + r / 2, O[1] + 18, "r = 0,6 m", size=12)]
    return dual(svg(400, 330, "".join(b)))


def f_braking():
    O = (60, 260)
    r = 200
    b = [arc(*O, r, -5, 60, INK, 2), qarc(*O, r + 0.01, 2, 28, ACC, 2.6, True, cls="q-construct"), dot(*O, 4),
         text(O[0] - 8, O[1] + 18, "O", "end", 15, weight="bold"), line(*O, O[0] + r, O[1], INK, 1.1, dash="5 4"),
         text(O[0] + r / 2, O[1] + 18, "R = 25 m", size=12)]
    P = (O[0] + r, O[1])
    b += [dot(*P), text(P[0] + 10, P[1] + 18, "P", "start", 15, weight="bold"),
          qarrow(P[0], P[1], P[0], P[1] - 70, GREEN, cls="q-accent"),
          qtext(P[0] + 8, P[1] - 60, "v", "start", 16, GREEN, True, cls="q-accent-text")]
    c = (500, 90)
    k = 34
    b += [rect(380, 30, 180, 175, "white", GRID, 1.2, 8).replace("<rect ", '<rect class="q-badge" ', 1),
          text(470, 52, "przyspieszenia w P", size=12)]
    b += [rect(c[0] - 4 * k, c[1], 4 * k, 3 * k, "none", INK, 1, dash="4 3")]
    b += [qarrow(*c, c[0] - 4 * k, c[1], ACC, cls="q-construct"),
          qarrow(*c, c[0], c[1] + 3 * k, GREEN, cls="q-construct"),
          qarrow(*c, c[0] - 4 * k, c[1] + 3 * k, RED, 2.8, cls="q-accent"), dot(*c, 3.5)]
    b += [qtext(c[0] - 2 * k, c[1] - 6, "a_r = 4 m/s²", size=12, c=ACC, cls="q-construct-text"),
          qtext(c[0] + 6, c[1] + 1.5 * k, "a_s =", "start", 12, GREEN, cls="q-construct-text"),
          qtext(c[0] + 6, c[1] + 1.5 * k + 16, "3 m/s²", "start", 12, GREEN, cls="q-construct-text"),
          qtext(c[0] - 2.6 * k, c[1] + 3 * k + 18, "a = 5 m/s²", size=12, c=RED, cls="q-accent-text")]
    return dual(svg(580, 290, "".join(b)))


def f_vertical_side():
    a = Axes(60, 300, 280, 280, (-0.7, 0.75), (-0.7, 0.75))
    S = a.p(0, 0)
    r = a.p(0.5, 0)[0] - S[0]
    P = a.p(0.5, 0)
    b = [f'<circle cx="{S[0]:.1f}" cy="{S[1]:.1f}" r="{r:.1f}" fill="none" stroke="{INK}" stroke-width="1.4" stroke-dasharray="5 4"/>',
         line(*S, *P, INK, 1.8), dot(*S, 4),
         f'<circle class="q-star-fill" cx="{P[0]:.1f}" cy="{P[1]:.1f}" r="7" fill="{ACC}" stroke="{INK}" stroke-width="1.2"/>',
         text(S[0] - 8, S[1] - 8, "S", "end", 15, weight="bold"),
         text(P[0] + 10, P[1] + 22, "P", "start", 15, weight="bold")]
    b += [qarrow(P[0] - 6, P[1], P[0] - 6 - 1.6 * 38, P[1], GREEN, cls="q-construct"),
          qtext(P[0] - 40, P[1] - 18, "F_n = 1,6 N", "middle", 12, GREEN, cls="q-construct-text"),
          qarrow(P[0], P[1] + 6, P[0], P[1] + 6 + 1.962 * 38, RED, cls="q-accent"),
          qtext(P[0] + 8, P[1] + 70, "F_g = 1,962 N", "start", 12, RED, cls="q-accent-text"),
          qarrow(P[0], P[1] - 8, P[0], P[1] - 70, ACC, 2, cls="q-construct"),
          qtext(P[0] + 8, P[1] - 58, "v", "start", 16, ACC, True, cls="q-construct-text")]
    b.append(text(S[0], S[1] + r + 24, "r = 0,5 m", size=12))
    return dual(svg(420, 330, "".join(b)))


def f_conical():
    s = 300
    O = (200, 260)
    P = (O[0], O[1] - 0.8 * s)
    K = (O[0] + 0.6 * s, O[1])
    b = [f'<ellipse class="q-ghost" cx="{O[0]}" cy="{O[1]}" rx="{0.6 * s}" ry="{0.15 * s}" fill="none" stroke="{INK}" stroke-width="1.3" stroke-dasharray="6 4"/>',
         line(O[0] - 40, P[1], O[0] + 40, P[1], INK, 3), line(*P, *O, INK, 1, dash="4 3"), line(*P, *K, INK, 1.8),
         line(*O, *K, INK, 1.1, dash="4 3"), dot(*O, 3.5),
         f'<circle class="q-star-fill" cx="{K[0]:.1f}" cy="{K[1]:.1f}" r="7.5" fill="{ACC}" stroke="{INK}" stroke-width="1.2"/>']
    b += [arc(*P, 46, -90, -90 + 36.87), text(P[0] + 12, P[1] + 62, "θ", "start", 15, italic=True)]
    b += [text(P[0] - 48, P[1] + 6, "P", "end", 15, weight="bold"), text(O[0] - 10, O[1] + 18, "O", "end", 15, weight="bold"),
          text(K[0] + 12, K[1] + 18, "K", "start", 15, weight="bold"), text((O[0] + K[0]) / 2, O[1] + 18, "r = 0,6 m", size=12),
          text((P[0] + K[0]) / 2 + 12, (P[1] + K[1]) / 2, "l = 1 m", "start", 12)]
    ux, uy = (P[0] - K[0]) / s, (P[1] - K[1]) / s
    L = 110
    T = (K[0] + ux * L, K[1] + uy * L)
    b += [arrow(*K, *T, GREEN), arrow(*K, T[0], K[1], GREEN, 1.6, "6 4"), arrow(*K, K[0], T[1], GREEN, 1.6, "6 4"),
          line(T[0], K[1], *T, INK, 0.9, dash="3 3"), line(K[0], T[1], *T, INK, 0.9, dash="3 3"),
          f'<line class="q-accent" x1="{K[0]:.1f}" y1="{K[1] + 6:.1f}" x2="{K[0]:.1f}" y2="{K[1] + 6 + L * 0.8:.1f}" stroke="{RED}" stroke-width="2.4" marker-end="url(#ar)"/>']
    b += [text(T[0] - 6, T[1] - 6, "F_n", "end", 15, GREEN, True),
          f'<text class="q-accent-text" x="{K[0] + 8:.1f}" y="{K[1] + 80:.1f}" text-anchor="start" font-size="15" fill="{RED}" font-style="italic" font-weight="bold">F<tspan baseline-shift="sub" font-size="72%">g</tspan></text>']
    return svg(440, 380, "".join(b)).replace("<svg ", '<svg data-dual-style="quanta" ', 1)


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


def f_merge():
    k = 20
    b = [panel_title(20, 28, "Przed zderzeniem"), line(20, 116, 520, 116, INK, 1.4)]
    b += [cart(90, 110, 70, "A · 2 kg", "#E1EDF4"), cart(450, 110, 90, "B · 4 kg", "#F5E4DE"),
          f'<line class="q-construct" x1="128" y1="80" x2="{128 + 6 * k}" y2="80" stroke="{ACC}" stroke-width="2.4" marker-end="url(#ar)"/>',
          f'<text class="q-construct-text" x="{128 + 3 * k}" y="65" text-anchor="middle" font-size="12" fill="{ACC}" font-style="italic" font-weight="bold">v<tspan baseline-shift="sub" font-size="72%">A</tspan> = 6 m/s</text>',
          arrow(402, 80, 402 - 3 * k, 80, GREEN), text(402 - 1.5 * k, 65, "v_B = 3 m/s", size=12, c=GREEN)]
    b += [panel_title(20, 168, "Po zderzeniu"), line(20, 256, 520, 256, INK, 1.4),
          cart(225, 250, 70, "A", "#E1EDF4"), cart(305, 250, 90, "B", "#F5E4DE"),
          text(400, 236, "spoczynek", "start", 13)]
    return svg(540, 280, "".join(b)).replace("<svg ", '<svg data-dual-style="quanta" ', 1)


# ---------- Temat 5 ----------

def f_u_tube():
    s = 400
    y0, top, surf = 300, 300 - 0.62 * s, 300 - 0.5 * s
    lx0, lx1, rx0, rx1 = 80, 80 + 0.1 * s, 260, 260 + 0.2 * s
    inner = y0 - 0.08 * s
    path = (f"M{lx0} {top}V{y0}H{rx1}V{top}M{rx0} {top}V{inner}H{lx1}V{top}")
    b = [f'<path class="q-fill" d="M{lx0} {surf}V{y0}H{rx1}V{surf}H{rx0}V{inner}H{lx1}V{surf}Z" fill="{WATER}"/>',
         f'<path d="{path}" fill="none" stroke="{INK}" stroke-width="2.2" stroke-linejoin="round"/>',
         f'<line class="q-construct" x1="{lx0}" y1="{surf}" x2="{lx1}" y2="{surf}" stroke="{ACC}" stroke-width="1.8"/>',
         f'<line class="q-construct" x1="{rx0}" y1="{surf}" x2="{rx1}" y2="{surf}" stroke="{ACC}" stroke-width="1.8"/>']
    yA = y0 - 0.2 * s
    A, B = ((lx0 + lx1) / 2, yA), ((rx0 + rx1) / 2, yA)
    b += [f'<line class="q-construct" x1="{lx0 - 20}" y1="{yA}" x2="{rx1 + 20}" y2="{yA}" stroke="{ACC}" stroke-width="1.3" stroke-dasharray="6 4"/>',
          f'<circle class="q-solid" cx="{A[0]:.1f}" cy="{A[1]:.1f}" r="4.5" fill="{ACC}"/>',
          f'<circle class="q-solid" cx="{B[0]:.1f}" cy="{B[1]:.1f}" r="4.5" fill="{ACC}"/>',
          f'<text class="q-construct-text" x="{A[0] + 10:.1f}" y="{A[1] - 8:.1f}" text-anchor="start" font-size="15" fill="{ACC}" font-weight="bold">A</text>',
          f'<text class="q-construct-text" x="{B[0] + 10:.1f}" y="{B[1] - 8:.1f}" text-anchor="start" font-size="15" fill="{ACC}" font-weight="bold">B</text>',
          bar(rx1 + 30, surf, rx1 + 30, yA, "h = 0,3 m", INK),
          text(lx0 + 20, surf - 14, "p_0", size=14, italic=True),
          text((rx0 + rx1) / 2, surf - 14, "p_0", size=14, italic=True),
          text(lx1 + 8, top + 14, "0,1 m", "start", 11),
          text(rx1 + 8, top + 14, "0,2 m", "start", 11)]
    return svg(480, 330, "".join(b)).replace("<svg ", '<svg data-dual-style="quanta" ', 1)


def f_press():
    b = [f'<path class="q-fill" d="M62 120V228H398V120H332V192H98V120Z" fill="{WATER}"/>',
         f'<path d="M60 70V230H400V70M100 70V190H330V70" fill="none" stroke="{INK}" stroke-width="2.2" stroke-linejoin="round"/>',
         # Tłoki z tłoczyskami i pozycje przemieszczenia
         rect(77, 82, 6, 26, "#D5CFC4", INK, 1.2),
         rect(361, 66, 8, 42, "#D5CFC4", INK, 1.2),
         rect(62, 108, 36, 12, "url(#hatch)", INK, 1.4),
         rect(332, 108, 66, 12, "url(#hatch)", INK, 1.4),
         f'<rect class="q-ghost" x="62" y="160" width="36" height="10" fill="none" stroke="{INK}" stroke-width="1" stroke-dasharray="4 3"/>',
         f'<rect class="q-ghost" x="332" y="98" width="66" height="10" fill="none" stroke="{INK}" stroke-width="1" stroke-dasharray="4 3"/>']
    b += [f'<line class="q-construct" x1="80" y1="36" x2="80" y2="82" stroke="{ACC}" stroke-width="2.4" marker-end="url(#ar)"/>',
          f'<text class="q-construct-text" x="92" y="48" text-anchor="start" font-size="15" fill="{ACC}" font-style="italic" font-weight="bold">F<tspan baseline-shift="sub" font-size="72%">1</tspan></text>',
          arrow(365, 64, 365, 22, GREEN),
          text(377, 36, "F_2", "start", 15, GREEN, True)]
    b += [text(80, 250, "S_1 = 4 cm²", size=12), text(365, 250, "S_2 = 20 cm²", size=12),
          bar(40, 114, 40, 165, "d_1 = 5 cm", INK, -1), bar(420, 114, 420, 103, "d_2 = 1 cm", INK, 1)]
    return svg(560, 270, '<g transform="translate(50 0)">' + "".join(b) + "</g>").replace("<svg ", '<svg data-dual-style="quanta" ', 1)


def f_submerged():
    s = 440
    X = lambda x: 50 + x * s  # noqa: E731
    Y = lambda y: 290 - y * s * 0.9  # noqa: E731
    b = [f'<rect class="q-fill" x="{X(0)}" y="{Y(0.5):.1f}" width="{0.5 * s}" height="{Y(0) - Y(0.5):.1f}" fill="{WATER}"/>',
         f'<path d="M{X(0)} {Y(0.6):.1f}V{Y(0):.1f}H{X(0.5)}V{Y(0.6):.1f}" fill="none" stroke="{INK}" stroke-width="2.2"/>',
         f'<line class="q-construct" x1="{X(0)}" y1="{Y(0.5):.1f}" x2="{X(0.5)}" y2="{Y(0.5):.1f}" stroke="{ACC}" stroke-width="1.8"/>',
         f'<rect class="q-fill" x="{X(0.2):.1f}" y="{Y(0.25):.1f}" width="{0.1 * s:.1f}" height="{Y(0.15) - Y(0.25):.1f}" fill="#C9C0B1" stroke="{INK}" stroke-width="1.6"/>']
    xm, top_, bot_ = X(0.25), Y(0.25), Y(0.15)
    xp = X(0.225)
    b += [arrow(xp, top_ - 34, xp, top_ - 2, INK, 1.8), arrow(xp, bot_ + 52, xp, bot_ + 2, INK, 1.8)]
    for yy in (Y(0.22), Y(0.18)):
        b += [arrow(X(0.2) - 32, yy, X(0.2) - 2, yy, INK, 1.4), arrow(X(0.3) + 32, yy, X(0.3) + 2, yy, INK, 1.4)]
    xw = X(0.275)
    b += [arrow(xw, (top_ + bot_) / 2 + 8, xw, top_ - 40, GREEN, 2.6), text(xw + 8, top_ - 26, "F_w", "start", 15, GREEN, True)]
    b += [text(X(0.5) + 10, Y(0.5) + 4, "woda", "start", 12), text(X(0.3) + 40, Y(0.2) + 4, "V = 1 dm³", "start", 12)]
    return svg(330, 310, "".join(b)).replace("<svg ", '<svg data-dual-style="quanta" ', 1)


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
    return svg(420, 330, barometer(180, 260, 190, "h = 1 m", "p_pary", "p_at")).replace("<svg ", '<svg data-dual-style="quanta" ', 1)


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
