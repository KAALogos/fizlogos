"""Rysuje schematy SVG działu Bryła sztywna: wstępy (src/figures/b-*.svg) i wiązki fizLOGOS (src/assets/b0N.svg)."""
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from intro_figures import ACC, FILL, GREEN, GRID, INK, Axes, line, rect, svg, text  # noqa: E402
from mech_figures import RED, arc, arrow, bar, dot, panel_title, poly, polygon  # noqa: E402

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
    a = Axes(110, 330, 330, 270, (0, 3.6), (0, 3.6))
    b = [a.draw(range(0, 4), range(0, 4), "x [m]", "y [m]")]
    A, B, C, S = a.p(0, 0), a.p(3, 0), a.p(0, 3), a.p(0.5, 1.5)
    b += [line(*A, *B, INK, 3), line(*A, *C, INK, 3)]
    for p, lab, m, dx, dy, anc in ((A, "A", 2, -14, -14, "end"), (B, "B", 1, -12, 44, "end"), (C, "C", 3, 34, -10, "start")):
        b += [dot(*p, 6), qarrow(p[0] + 22, p[1], p[0] + 22, p[1] + 18 * m, GREEN, 2.2, cls="q-construct"),
              text(p[0] + dx, p[1] + dy, f"{lab} ({m} kg)", anc, 14, weight="bold")]
    b += [qline(S[0], S[1], S[0], A[1], ACC, 1.2, dash="5 4", cls="q-construct"),
          qline(S[0], S[1], A[0], S[1], ACC, 1.2, dash="5 4", cls="q-construct"),
          f'<circle class="q-star-fill" cx="{S[0]:.1f}" cy="{S[1]:.1f}" r="6" fill="{ACC}" stroke="{INK}" stroke-width="1.4"/>',
          qtext(S[0] + 10, S[1] - 8, "S", "start", 15, ACC, weight="bold", cls="q-accent-text"),
          qarrow(S[0] + 3, S[1], S[0] + 3, S[1] + 108, ACC, 2.4, dash="7 4", cls="q-accent"),
          qtext(S[0] + 12, S[1] + 60, "wypadkowy ciężar", "start", 12, ACC, cls="q-accent-text")]
    return dual(svg(500, 400, "".join(b)))


def f_klucz():
    a = Axes(70, 250, 400, 240, (-0.05, 0.55), (-0.25, 0.11))
    O, A, H = a.p(0, 0), a.p(0.4, 0), a.p(0.1, -0.1732)
    c, s = math.cos(math.radians(30)), math.sin(math.radians(30))
    k = 400 / 0.6
    b = [rect(O[0] - 6, O[1] - 9, A[0] - O[0] + 12, 18, FILL, INK, 1.4, 7).replace("<rect ", '<rect class="q-fill" ', 1),
         dot(*O, 5), text(O[0] + 6, O[1] - 14, "O", "start", 15, weight="bold"),
         dot(*A, 4.5), text(A[0] + 4, A[1] + 26, "A", "start", 15, weight="bold")]
    L1, L2 = -0.42, 0.16
    b += [line(A[0] + L1 * k * c, A[1] - L1 * k * s, A[0] + L2 * k * c, A[1] - L2 * k * s, GRID, 1.6, dash="6 5")]
    b += [qarrow(A[0], A[1], A[0] + 100 * c, A[1] - 100 * s, ACC, 2.8, cls="q-accent"),
          qtext(A[0] + 100 * c - 10, A[1] - 100 * s - 12, "F = 25 N", "end", 14, ACC, True, cls="q-accent-text")]
    b += [qline(*O, *H, GREEN, 2, cls="q-construct"),
          qtext((O[0] + H[0]) / 2 + 10, (O[1] + H[1]) / 2 + 2, "d = 0,2 m", "start", 13, GREEN, True, cls="q-construct-text"),
          qdot(*H, 3.5, GREEN, "q-solid"),
          qtext(H[0] + 6, H[1] + 18, "H", "start", 14, GREEN, cls="q-construct-text")]
    b += [arc(A[0], A[1], 40, 0, 30, INK, 1.4), text(A[0] + 46, A[1] + 2, "30°", "start", 13),
          hdim(O[0], A[0], O[1] - 40, "0,4 m"), qarc(O[0], O[1], 30, 120, 240, ACC, 1.6, True, cls="q-construct"),
          qtext(O[0] - 40, O[1] + 6, "+", "end", 15, ACC, cls="q-construct-text")]
    return dual(svg(560, 290, "".join(b)))


def f_para():
    b = []
    for i, (px, ref, lab, arms) in enumerate(((0, 0.0, "O", ("0,3 m", "0,3 m")), (300, -0.3, "O'", ("0", "0,6 m")))):
        cx, cy, k = 150 + px, 140, 300
        xA, xB = cx - 0.3 * k, cx + 0.3 * k
        b += [panel_title(20 + px, 24, "A" if i == 0 else "B"),
              rect(xA, cy - 6, xB - xA, 12, FILL, INK, 1.4, 5).replace("<rect ", '<rect class="q-fill" ', 1),
              text(xA - 6, cy - 12, "A", "end", 14, weight="bold"), text(xB + 6, cy - 12, "B", "start", 14, weight="bold"),
              qarrow(xA, cy, xA, cy + 70, ACC, 2.6, cls="q-accent"),
              qtext(xA + 8, cy + 66, "F_A = 10 N", "start", 13, ACC, cls="q-accent-text"),
              qarrow(xB, cy, xB, cy - 70, ACC, 2.6, cls="q-accent"),
              qtext(xB - 6, cy - 62, "F_B = 10 N", "end", 13, ACC, cls="q-accent-text")]
        rx = cx + ref * k
        b += [f'<circle class="q-star-fill" cx="{rx:.1f}" cy="{cy:.1f}" r="5" fill="{GREEN}" stroke="{INK}" stroke-width="1.4"/>',
              qtext(rx + (0 if i == 0 else 12), cy + 28, lab, "middle" if i == 0 else "start", 14, GREEN, weight="bold", cls="q-construct-text")]
        if i == 0:
            b += [hdim(xA, rx, cy + 105, arms[0]), hdim(rx, xB, cy + 105, arms[1])]
        else:
            b += [hdim(rx, xB, cy + 105, arms[1]), text(rx, cy + 128, "ramię F_A = 0", "start", 12)]
        b += [qarc(rx, cy, 34, 20, 160, GREEN, 1.6, True, cls="q-construct")]
    return dual(svg(600, 280, "".join(b)))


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
    cx, cy, k = 170, 90, 400
    R = 0.15 * k
    xA = cx + R
    b = [qcircle(cx, cy, R, FILL, cls="q-fill"), dot(cx, cy, 5), text(cx - 8, cy - 8, "O", "end", 14, weight="bold"),
         line(cx, cy, xA, cy, INK, 1.4), text((cx + xA) / 2, cy - 8, "R", size=14, italic=True),
         line(xA, cy, xA, cy + 0.5 * k, INK, 2), dot(xA, cy, 4), text(xA + 8, cy - 8, "A", "start", 14, weight="bold"),
         rect(xA - 4, cy + 4, 8, 8, "none", INK, 1), qarc(cx, cy, R + 16, 100, 220, ACC, 1.6, True, cls="q-construct"),
         qtext(cx - R - 26, cy - 30, "+", "end", 16, ACC, cls="q-construct-text")]
    y0, y1 = cy + 0.4 * k, cy + 0.1 * k
    b += [rect(xA - 7, y0 - 4, 14, 8, "#ffffff", RED, 1.4).replace("<rect ", '<rect class="q-badge" ', 1),
          qtext(xA + 14, y0 + 5, "znacznik przed", "start", 12, RED, cls="q-accent-text"),
          rect(xA - 7, y1 - 4, 14, 8, RED, RED, 1.4).replace("<rect ", '<rect class="q-construct" ', 1),
          qtext(xA + 14, y1 + 5, "znacznik po", "start", 12, RED, cls="q-accent-text"),
          bar(xA + 150, y0, xA + 150, y1, "q = 0,3 m", INK),
          qarrow(xA + 270, cy + 0.45 * k, xA + 270, cy + 0.05 * k, GREEN, 1.8, cls="q-construct"),
          qtext(xA + 276, cy + 0.05 * k + 6, "q", "start", 14, GREEN, True, cls="q-construct-text")]
    return dual(svg(540, 310, "".join(b)))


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
