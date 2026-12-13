"""Rysuje schematy SVG do wstępów i lekcji o pracy (src/figures/*.svg)."""
import base64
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


def cylinder(x, y, w, h, piston_y, prev_y=None, n=12, seed=1, label=None):
    out = [f'<path d="M{x} {y}V{y + h}H{x + w}V{y}" fill="none" stroke="{INK}" stroke-width="2.2"/>',
           rect(x + 2, piston_y, w - 4, 12, "url(#hatch)", INK, 1.4)]
    if prev_y is not None:
        out.append(line(x + 2, prev_y + 6, x + w - 2, prev_y + 6, ACC, 1.6, dash="6 4"))
    rnd = random.Random(seed)
    top = max(piston_y, prev_y or 0) + 22
    for cx, cy in scatter(rnd, x + 8, top, w - 16, y + h - top - 8, 4, 3):
        out.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="3.2" fill="{HEAT}"/>')
    if label:
        out.append(text(x + w / 2, y + h + 22, label, size=14))
    return "".join(out)


def f_cylinders():
    b = []
    b.append(cylinder(60, 40, 110, 170, 110, prev_y=70, seed=2, label="A: tłok w dół"))
    b.append(line(115, 84, 115, 104, ACC, 2, arrow=True))
    b.append(line(205, 140, 178, 140, GREEN, 2.4, arrow=True))
    b.append(text(212, 136, "energia", "start", 13, GREEN))
    b.append(text(212, 152, "do gazu", "start", 13, GREEN))
    b.append(cylinder(330, 40, 110, 170, 70, prev_y=110, seed=3, label="B: tłok w górę"))
    b.append(line(385, 104, 385, 84, ACC, 2, arrow=True))
    b.append(line(446, 140, 474, 140, GREEN, 2.4, arrow=True))
    b.append(text(480, 136, "energia", "start", 13, GREEN))
    b.append(text(480, 152, "od gazu", "start", 13, GREEN))
    return svg(560, 240, "".join(b))


def f_piston_area():
    x, y, w = 150, 30, 150
    b = [f'<path d="M{x} {y}V230H{x + w}V{y}" fill="none" stroke="{INK}" stroke-width="2.2"/>',
         rect(x + 2, 140, w - 4, 12, "#EAE4D8", INK, 1.2, dash="5 4"),
         f'<rect x="{x + 2}" y="76" width="{w - 4}" height="64" fill="{FILL}" stroke="none"/>',
         rect(x + 2, 64, w - 4, 12, "url(#hatch)", INK, 1.4),
         line(x + w + 22, 76, x + w + 22, 140, ACC, 1.4), line(x + w + 15, 76, x + w + 29, 76, ACC, 1.4),
         line(x + w + 15, 140, x + w + 29, 140, ACC, 1.4), text(x + w + 34, 113, "h", "start", 16, ACC, True),
         text(x + w / 2, 114, "ΔV = S·h", size=15),
         line(x + w / 2, 58, x + w / 2, 18, GREEN, 2.4, arrow=True), text(x + w / 2 + 10, 28, "F = p·S", "start", 15, GREEN),
         text(x - 10, 72, "S", "end", 16, italic=True), line(x - 6, 70, x + 8, 70, INK, 1)]
    return svg(460, 250, "".join(b))


def f_pv_curve():
    a = Axes(70, 250, 380, 205, (0, 5), (0, 180))
    b = [a.draw(range(0, 6), range(0, 181, 30), "V [dm³]", "p [kPa]")]
    for i in range(8):
        v0 = 2 + i * 0.25
        x0, y0 = a.p(v0, 0)
        x1, y1 = a.p(v0 + 0.25, 300 / (v0 + 0.125))
        b.append(f'<rect x="{x0:.1f}" y="{y1:.1f}" width="{x1 - x0:.1f}" height="{y0 - y1:.1f}" fill="{FILL}" stroke="{ACC}" stroke-width=".8"/>')
    pts = " ".join("%.1f,%.1f" % a.p(v, 300 / v) for v in [1.6 + k * 0.05 for k in range(65)])
    b.append(f'<polyline points="{pts}" fill="none" stroke="{INK}" stroke-width="2.4"/>')
    for v in (2, 4):
        x, y = a.p(v, 300 / v)
        b += [line(x, y, x, a.y0, INK, 1.2, dash="4 3"), f'<circle cx="{x:.1f}" cy="{y:.1f}" r="4.5" fill="{INK}"/>']
    b += [text(*map(lambda t: t, (a.p(2, 150)[0] + 10, a.p(2, 150)[1] - 6)), "X", "start", 15, weight="bold"),
          text(a.p(4, 75)[0] + 10, a.p(4, 75)[1] - 6, "Y", "start", 15, weight="bold")]
    x1, y1 = a.p(3.35, 300 / 3.35)
    x2, y2 = a.p(2.75, 300 / 2.75)
    b.append(line(x1 + 6, y1 - 10, x2 + 6, y2 - 10, ACC, 2.2, arrow=True))
    return svg(480, 280, "".join(b))


def f_energy_box(w_label, q_label, inside):
    b = [rect(190, 60, 140, 90, "#F6F2E9", INK, 2, 10), text(260, 98, "GAZ", size=17, weight="bold"),
         text(260, 124, inside, size=15),
         line(60, 105, 186, 105, GREEN, 3, arrow=True), text(118, 94, w_label, size=15, c=GREEN),
         line(334, 105, 460, 105, ACC, 3, arrow=True), text(400, 94, q_label, size=15, c=ACC)]
    return svg(520, 200, "".join(b))


def f_temperature():
    a = Axes(70, 230, 380, 180, (0, 90), (280, 340))
    b = [a.draw(range(0, 91, 15), range(280, 341, 10), "t [s]", "T [K]")]
    pts = [(0, 295), (35, 325), (90, 295)]
    b.append(f'<polyline points="{" ".join("%.1f,%.1f" % a.p(*q) for q in pts)}" fill="none" stroke="{INK}" stroke-width="2.4"/>')
    for t, T in pts:
        x, y = a.p(t, T)
        b += [f'<circle cx="{x:.1f}" cy="{y:.1f}" r="4.5" fill="{ACC}"/>', text(x + (10 if t == 0 else -10 if t == 90 else 0), y + (22 if t == 0 else -12), f"{T} K", "start" if t == 0 else "end" if t == 90 else "middle", 14, ACC)]
    return svg(480, 262, "".join(b))


def f_cycle():
    a = Axes(70, 250, 360, 205, (0, 5), (0, 200))
    b = [a.draw(range(0, 6), range(0, 201, 40), "V [dm³]", "p [kPa]")]
    K, M, N, P = a.p(2, 160), a.p(3.5, 160), a.p(3.5, 100), a.p(2, 100)
    b.append(f'<polygon points="{K[0]},{K[1]} {M[0]},{M[1]} {N[0]},{N[1]} {P[0]},{P[1]}" fill="{FILL}" stroke="{INK}" stroke-width="2.4"/>')
    for (p1, p2) in ((K, M), (M, N), (N, P), (P, K)):
        mx, my = (p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2
        dx, dy = (p2[0] - p1[0]), (p2[1] - p1[1])
        L = math.hypot(dx, dy)
        b.append(line(mx - dx / L * 9, my - dy / L * 9, mx + dx / L * 9, my + dy / L * 9, ACC, 3, arrow=True))
    for name, p_, dx, dy in (("K", K, -8, -8), ("M", M, 8, -8), ("N", N, 8, 18), ("P", P, -8, 18)):
        b.append(text(p_[0] + dx, p_[1] + dy, name, "end" if dx < 0 else "start", 15, weight="bold"))
    return svg(460, 280, "".join(b))


def f_molecules():
    b = []
    for i, (T, scale, seed) in enumerate((("T_1 = 280 K", 14, 4), ("T_2 = 340 K", 26, 5))):
        x0 = 40 + i * 260
        b.append(rect(x0, 30, 200, 150, "#F6F2E9", INK, 2.4, 4))
        rnd = random.Random(seed)
        for cx, cy in scatter(rnd, x0 + 15, 45, 170, 120, 4, 3, 0.2):
            ang = rnd.random() * 2 * math.pi
            L = scale * (0.75 + rnd.random() * 0.5)
            b += [f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="4" fill="{ACC}"/>',
                  line(cx, cy, cx + L * math.cos(ang), cy + L * math.sin(ang), GREEN, 1.6, arrow=True)]
        b.append(text(x0 + 100, 205, T, size=15))
    b.append(text(270, 232, "V = const, n = const", size=14))
    return svg(540, 245, "".join(b))


def f_isochores():
    a = Axes(70, 250, 360, 205, (0, 500), (0, 250))
    b = [a.draw(range(0, 501, 100), range(0, 251, 50), "T [K]", "p [kPa]")]
    for slope, name in ((0.5, "V_1"), (0.3, "V_2")):
        p0, p1, p2 = a.p(0, 0), a.p(200, 200 * slope), a.p(450, 450 * slope)
        b += [line(*p0, *p1, ACC, 2, dash="6 4"), line(*p1, *p2, ACC, 2.6),
              text(p2[0] + 8, p2[1] + 5, name, "start", 16, ACC, True)]
    return svg(470, 280, "".join(b))


def f_cp_split():
    x, w = 70, 140
    b = [f'<path d="M{x} 30V210H{x + w}V30" fill="none" stroke="{INK}" stroke-width="2.2"/>',
         rect(x + 2, 70, w - 4, 12, "url(#hatch)", INK, 1.4), rect(x + 45, 48, 50, 22, "#9E9587", INK, 1.2),
         text(x + w / 2, 150, "ΔU", size=17, italic=True),
         line(x + w / 2, 250, x + w / 2, 214, ACC, 2.6, arrow=True), text(x + w / 2 + 10, 246, "Q", "start", 16, ACC, True),
         line(x + w + 10, 90, x + w + 10, 50, GREEN, 2.6, arrow=True), text(x + w + 18, 62, "W_g", "start", 16, GREEN, True),
         text(420, 70, "Q", size=18, c=ACC, italic=True),
         line(410, 80, 360, 140, INK, 1.6, arrow=True), line(430, 80, 480, 140, INK, 1.6, arrow=True),
         text(355, 162, "ΔU", size=17, italic=True), text(485, 162, "W_g", size=17, c=GREEN, italic=True),
         text(420, 196, "Q = ΔU + W_g", size=15)]
    return svg(540, 262, "".join(b))


def f_two_bodies():
    b = [rect(30, 30, 460, 150, "none", INK, 1.6, 12, "8 5"),
         rect(70, 65, 140, 80, "#F8E3DC", INK, 1.8, 8), text(140, 100, "A", size=17, weight="bold"), text(140, 124, "65°C", size=15),
         rect(310, 65, 140, 80, "#DCE8F0", INK, 1.8, 8), text(380, 100, "B", size=17, weight="bold"), text(380, 124, "18°C", size=15),
         line(216, 105, 304, 105, ACC, 3, arrow=True), text(260, 94, "Q", size=16, c=ACC, italic=True),
         text(140, 168, "Q_1 &lt; 0", size=15), text(380, 168, "Q_2 &gt; 0", size=15)]
    return svg(520, 205, "".join(b))


def f_phases():
    b = []
    rnd = random.Random(7)
    for i, title in enumerate(("ciało stałe", "ciało stałe i ciecz", "ciecz")):
        x0 = 20 + i * 190
        b.append(rect(x0, 30, 140, 120, "#F6F2E9", INK, 1.8, 6))
        for r in range(5):
            for c in range(6):
                cx, cy = x0 + 22 + c * 19.5, 50 + r * 20
                lattice = i == 0 or (i == 1 and c < 3)
                if not lattice:
                    cx += (rnd.random() - 0.5) * 9 + (6 if i == 1 else 0)
                    cy += (rnd.random() - 0.5) * 12
                b.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="6" fill="{ACC}" fill-opacity=".8"/>')
        b += [text(x0 + 70, 172, title, size=14), text(x0 + 70, 194, "T = T_top", size=14, italic=True)]
        if i < 2:
            b.append(line(x0 + 146, 90, x0 + 184, 90, GREEN, 2.6, arrow=True))
    b.append(text(285, 222, "dopływ energii", size=13, c=GREEN))
    return svg(570, 232, "".join(b))


def f_heater():
    b = [rect(20, 85, 120, 56, "#F6EAD4", INK, 1.8, 8), text(80, 118, "GRZAŁKA", size=14, weight="bold"),
         line(140, 113, 220, 113, INK, 3), text(180, 103, "E", size=16, italic=True),
         f'<path d="M220 113C255 113 255 60 290 60" fill="none" stroke="{GREEN}" stroke-width="3" marker-end="url(#ar)"/>',
         f'<path d="M220 113C255 113 255 166 290 166" fill="none" stroke="{HEAT}" stroke-width="3" marker-end="url(#ar)"/>',
         rect(295, 34, 160, 52, "#DCECE4", INK, 1.8, 8), text(375, 58, "PRÓBKA", size=14, weight="bold"), text(375, 78, "Q_pob", size=14, c=GREEN, italic=True),
         rect(295, 140, 250, 52, "#F6F2E9", INK, 1.8, 8), text(420, 164, "NACZYNIE I OTOCZENIE", size=13, weight="bold"), text(420, 184, "E_strat", size=14, c=HEAT, italic=True)]
    return svg(560, 210, "".join(b))


def f_pv_point():
    a = Axes(70, 210, 330, 165, (0, 5), (0, 200))
    b = [a.draw(range(0, 6), range(0, 201, 50), "V [dm³]", "p [kPa]")]
    x, y = a.p(3, 120)
    b += [line(x, y, x, a.y0, ACC, 1.2, dash="4 3"), line(a.x0, y, x, y, ACC, 1.2, dash="4 3"),
          f'<circle cx="{x:.1f}" cy="{y:.1f}" r="5.5" fill="{ACC}"/>', text(x + 10, y - 8, "stan gazu", "start", 14, ACC)]
    return svg(440, 240, "".join(b))


def f_first_law():
    b = [rect(160, 50, 160, 90, "#F6F2E9", INK, 2, 10, "8 5"), text(240, 90, "GAZ", size=17, weight="bold"), text(240, 116, "ΔU", size=16, italic=True),
         line(40, 95, 156, 95, ACC, 3, arrow=True), text(95, 84, "Q", size=16, c=ACC, italic=True),
         line(240, 200, 240, 144, GREEN, 3, arrow=True), text(250, 186, "W", "start", 16, GREEN, True),
         text(240, 230, "ΔU = Q + W,  W = −W_g", size=15)]
    return svg(480, 245, "".join(b))



def band(x1, y1, x2, y2, w, c, head=None):
    """Szeroka strzałka pozioma lub pionowa o grubości w."""
    head = head or max(12, w * 0.9)
    L = math.hypot(x2 - x1, y2 - y1); ux, uy = (x2 - x1) / L, (y2 - y1) / L; nx, ny = -uy, ux
    bx, by = x2 - ux * head, y2 - uy * head
    hw, hh = w / 2, w / 2 + max(6, w * 0.45)
    pts = [(x1 + nx * hw, y1 + ny * hw), (bx + nx * hw, by + ny * hw), (bx + nx * hh, by + ny * hh), (x2, y2),
           (bx - nx * hh, by - ny * hh), (bx - nx * hw, by - ny * hw), (x1 - nx * hw, y1 - ny * hw)]
    return f'<polygon points="{" ".join("%.1f,%.1f" % q for q in pts)}" fill="{c}" fill-opacity=".85"/>'


def box(x, y, w, h, title, sub="", fill="#F6F2E9", size=13):
    out = [rect(x, y, w, h, fill, INK, 1.8, 8), text(x + w / 2, y + h / 2 + (-4 if sub else 5), title, size=size, weight="bold")]
    if sub:
        out.append(text(x + w / 2, y + h / 2 + 16, sub, size=size, italic=True))
    return "".join(out)


HOT, COLD = "#F8E3DC", "#DCE8F0"


def f_adiabatic():
    b = [cylinder(60, 40, 110, 170, 70, seed=5, label="stan 1: T_1"),
         line(195, 125, 285, 125, INK, 1.8, arrow=True), text(240, 114, "sprężanie", size=13),
         cylinder(310, 40, 110, 170, 115, prev_y=70, seed=6, label="stan 2: T_2 &gt; T_1"),
         line(365, 58, 365, 108, GREEN, 2.6, arrow=True), text(436, 78, "W &gt; 0", "start", 14, GREEN),
         text(48, 140, "Q = 0", "end", 14, ACC), text(432, 160, "Q = 0", "start", 14, ACC),
         text(240, 262, "ΔU = W &gt; 0", size=15)]
    for x in (60, 170, 310, 420):
        b.append(line(x, 40, x, 210, "#9E9587", 6))
    return svg(500, 275, "".join(b))


def f_adiabat_isotherm():
    a = Axes(60, 250, 380, 210, (0, 5), (0, 5))
    b = [a.draw([], [], "V", "p")]
    k = 5 / 3
    iso = " ".join("%.1f,%.1f" % a.p(v, 4 / v) for v in [1 + i * 0.05 for i in range(51)])
    adi = " ".join("%.1f,%.1f" % a.p(v, 4 / v ** k) for v in [1 + i * 0.05 for i in range(51)])
    b += [f'<polyline points="{iso}" fill="none" stroke="{GREEN}" stroke-width="2.4"/>',
          f'<polyline points="{adi}" fill="none" stroke="{ACC}" stroke-width="2.4"/>']
    K = a.p(1, 4); b += [f'<circle cx="{K[0]:.1f}" cy="{K[1]:.1f}" r="5" fill="{INK}"/>', text(K[0] + 10, K[1] - 6, "K", "start", 15, weight="bold")]
    x4, yi = a.p(3.5, 4 / 3.5); _, ya = a.p(3.5, 4 / 3.5 ** k)
    b += [line(x4, yi, x4, a.y0, INK, 1.1, dash="4 3"), f'<circle cx="{x4:.1f}" cy="{yi:.1f}" r="4" fill="{GREEN}"/>',
          f'<circle cx="{x4:.1f}" cy="{ya:.1f}" r="4" fill="{ACC}"/>',
          text(x4 + 10, yi - 4, "izoterma", "start", 14, GREEN), text(x4 + 10, ya + 4, "adiabata", "start", 14, ACC),
          text(a.p(2.1, 4 / 2.1)[0] + 6, a.p(2.1, 4 / 2.1)[1] - 8, "p·V = const", "start", 13, GREEN),
          text(a.p(1.75, 4 / 1.75 ** k)[0] - 8, a.p(1.75, 4 / 1.75 ** k)[1] + 26, "p·Vᵏ = const", "end", 13, ACC)]
    for f in (lambda v: 4 / v, lambda v: 4 / v ** k):
        x1, y1 = a.p(2.6, f(2.6)); x2, y2 = a.p(2.9, f(2.9))
        b.append(line(x1, y1, x2, y2, INK, 2, arrow=True))
    return svg(540, 280, "".join(b))


def f_engine():
    b = [box(150, 20, 180, 52, "GRZEJNIK", "T_gor", HOT), box(150, 150, 180, 56, "CZYNNIK ROBOCZY"), box(150, 284, 180, 52, "CHŁODNICA", "T_zim", COLD),
         band(240, 74, 240, 148, 30, HEAT), text(266, 116, "Q_pob", "start", 15, HEAT, True),
         band(240, 208, 240, 282, 18, ACC), text(260, 250, "Q_odd", "start", 15, ACC, True),
         band(332, 178, 420, 178, 12, GREEN), text(426, 172, "W_{g,cykl}", "start", 15, GREEN, True),
         text(240, 362, "W_{g,cykl} = Q_pob − Q_odd", size=15)]
    # mała pętla p(V)
    x0, y0 = 480, 345
    b += [line(x0, y0, x0 + 110, y0, INK, 1.2, arrow=True), line(x0, y0, x0, y0 - 100, INK, 1.2, arrow=True),
          text(x0 + 110, y0 + 18, "V", "end", 13), text(x0 - 6, y0 - 92, "p", "end", 13),
          f'<path d="M{x0 + 20} {y0 - 30}C{x0 + 20} {y0 - 90} {x0 + 95} {y0 - 90} {x0 + 95} {y0 - 50}C{x0 + 95} {y0 - 15} {x0 + 20} {y0 - 10} {x0 + 20} {y0 - 30}Z" fill="{FILL}" stroke="{INK}" stroke-width="1.8"/>',
          line(x0 + 50, y0 - 79, x0 + 66, y0 - 79, ACC, 2.4, arrow=True), line(x0 + 70, y0 - 19, x0 + 54, y0 - 17, ACC, 2.4, arrow=True)]
    return svg(610, 385, "".join(b))


def f_efficiency():
    b = []
    for i, (w, label) in enumerate(((20, "silnik 1"), (40, "silnik 2"))):
        y = 40 + i * 80
        W = 420 * w / 100
        b += [text(20, y + 24, label, "start", 14),
              rect(110, y, W, 36, "#DCECE4", INK, 1.4), text(110 + W / 2, y + 24, f"{w}%", size=14, c=GREEN, weight="bold"),
              rect(110 + W, y, 420 - W, 36, "#E1ECF3", INK, 1.4), text(110 + W + (420 - W) / 2, y + 24, f"{100 - w}%", size=14, c=ACC, weight="bold")]
    b += [line(110, 20, 530, 20, INK, 1.2), line(110, 14, 110, 26, INK, 1.2), line(530, 14, 530, 26, INK, 1.2), text(320, 14, "Q_pob = 100%", size=13),
          rect(120, 214, 18, 14, "#DCECE4", INK, 1), text(146, 226, "praca użyteczna", "start", 13),
          rect(320, 214, 18, 14, "#E1ECF3", INK, 1), text(346, 226, "ciepło oddane", "start", 13)]
    return svg(560, 245, "".join(b))


def f_heats():
    b = [line(40, 120, 560, 120, INK, 1.6, arrow=True)]
    for i, (name, kind) in enumerate((("I", "in"), ("II", "out"), ("III", "in"), ("IV", "zero"))):
        x = 100 + i * 125
        b += [line(x, 114, x, 126, INK, 1.4), text(x, 148 if kind != "out" else 98, name, size=15, weight="bold")]
        if kind == "in":
            b += [line(x, 40, x, 110, HEAT, 3, arrow=True), text(x + 8, 60, "Q &gt; 0", "start", 13, HEAT)]
        elif kind == "out":
            b += [line(x, 130, x, 200, ACC, 3, arrow=True), text(x + 10, 192, "Q &lt; 0", "start", 13, ACC)]
        else:
            b.append(text(x, 92, "Q = 0", size=13))
    b += [text(300, 232, "Q_pob = Q(I) + Q(III)", size=14), text(300, 256, "Q_odd = |Q(II)|", size=14),
          text(300, 280, "Q_netto = Q_pob − Q_odd", size=14)]
    return svg(600, 295, "".join(b))


def f_reversed():
    b = []
    for y0, title, cold, csub, hot, goal_cold in ((10, "lodówka", "WNĘTRZE", "lodówki", "POMIESZCZENIE", True),
                                                   (190, "pompa ciepła", "OTOCZENIE", "", "BUDYNEK", False)):
        b += [text(20, y0 + 16, title, "start", 14, weight="bold"),
              box(20, y0 + 60, 140, 54, cold, csub, COLD), box(200, y0 + 60, 140, 54, "CZYNNIK"),
              box(380, y0 + 60, 140, 54, hot, "", HOT, 11.5),
              line(162, y0 + 87, 197, y0 + 87, ACC, 3, arrow=True), line(342, y0 + 87, 377, y0 + 87, HEAT, 3, arrow=True),
              text(180, y0 + 78, "Q", "middle", 13, ACC, True), text(360, y0 + 78, "Q", "middle", 13, HEAT, True),
              line(270, y0 + 12, 270, y0 + 56, GREEN, 3, arrow=True), text(278, y0 + 32, "W", "start", 15, GREEN, True)]
        gx = 90 if goal_cold else 450
        b += [line(gx, y0 + 118, gx, y0 + 134, ACC, 1.4), text(gx, y0 + 152, "efekt użyteczny", size=13, c=ACC, weight="bold")]
    return svg(540, 360, "".join(b))

def f_cop():
    b = []
    for i, (q, label) in enumerate(((300, "pompa 1"), (180, "pompa 2"))):
        y = 30 + i * 70
        b += [text(20, y + 24, label, "start", 14),
              rect(100, y, 100, 36, "#DCECE4", INK, 1.4), text(150, y + 24, "W", size=14, c=GREEN, italic=True, weight="bold"),
              rect(200, y, q, 36, "#E1ECF3", INK, 1.4), text(200 + q / 2, y + 24, "Q_pob", size=14, c=ACC, italic=True, weight="bold"),
              line(100, y + 46, 200 + q, y + 46, HEAT, 1.4), line(100, y + 41, 100, y + 51, HEAT, 1.4), line(200 + q, y + 41, 200 + q, y + 51, HEAT, 1.4),
              text(150 + q / 2 + 50, y + 63, "Q_odd", size=13, c=HEAT, italic=True)]
    b += [text(320, 186, "praca dostarczona W  +  ciepło pobrane Q_pob  =  ciepło oddane Q_odd", size=13)]
    return svg(640, 200, "".join(b))


def f_cop_limit():
    a = Axes(70, 250, 400, 215, (250, 310), (0, 35))
    b = [a.draw(range(250, 311, 10), range(0, 36, 5), "T_1 [K]", "EPC_max")]
    xs = [250 + i * 0.25 for i in range(241)]
    pts = [a.p(x, 320 / (320 - x)) for x in xs]
    area = f'<polygon points="{a.x0:.1f},{a.y0:.1f} {" ".join("%.1f,%.1f" % q for q in pts)} {pts[-1][0]:.1f},{a.y0:.1f}" fill="{FILL}" fill-opacity=".7"/>'
    b += [area, f'<polyline points="{" ".join("%.1f,%.1f" % q for q in pts)}" fill="none" stroke="{ACC}" stroke-width="2.4"/>']
    for x, y in ((256, 5), (280, 8), (300, 16), (310, 32)):
        X, Y = a.p(x, y)
        b += [f'<circle cx="{X:.1f}" cy="{Y:.1f}" r="4.5" fill="{INK}"/>', text(X + 8, Y + 20, f"({x} K; {y})", "start", 13) if x == 256 else text(X - 8, Y - 8, f"({x} K; {y})", "end", 13)]
    b += [text(a.p(293, 4)[0], a.p(293, 4)[1], "EPC ≤ EPC_max", size=14, c=ACC), text(a.p(252, 30)[0], a.p(252, 30)[1], "T_2 = 320 K", "start", 14)]
    return svg(520, 280, "".join(b))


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
                  line(372, y + 27, 408, y + 27, col, 3, arrow=True), line(532, y + 27, 568, y + 27, HEAT, 3, arrow=True),
                  line(470, y - 22, 470, y - 2, GREEN, 3, arrow=True), text(478, y - 8, "W", "start", 14, GREEN, True)]
        else:
            b += [box(490, y, 120, 54, *c, size=12), line(372, y + 27, 488, y + 27, col, 3, arrow=True),
                  text(430, y + 18, "Q", size=14, c=col, italic=True)]
            if crossed:
                b += [line(414, y + 12, 446, y + 42, HEAT, 3), line(446, y + 12, 414, y + 42, HEAT, 3)]
    return svg(710, 305, "".join(b))


def course_figure_svg(code, height, title, body):
    content = [f"<title>{title}</title>", f'<rect width="610" height="{height}" fill="{PAPER}"/>', *body]
    return re.sub(r'(?<=id=")[\w-]+|(?<=url\(#)[\w-]+',
                  lambda match: f"{code}-{'arrow' if match[0] == 'ar' else match[0]}",
                  svg(610, height, "\n".join(content)))


def f_motion_data():
    times = (1, 3, 5, 7, 9)
    positions = (2, 8, 14, 10, 6)
    axis = Axes(71, 231, 470, 160, (0, 10), (0, 16))
    body = [rect(12, 12, 586, 258, PAPER, GRID, 1, 4),
            text(28, 40, "A. Położenie w funkcji czasu", "start", 18, weight="bold"),
            axis.draw([1, 3, 5, 7, 9], [0, 4, 8, 12, 16], "", "x [m]"),
            text(568, 253, "t [s]", "end", 12)]
    points = [axis.p(t, x) for t, x in zip(times, positions)]
    body += [line(*points[0], *points[2], ACC, 2.8),
             line(*points[2], *points[-1], HEAT, 2.8),
             text(195, 115, "+3 m/s", size=13, c=ACC, weight="bold"),
             text(435, 104, "−2 m/s", size=13, c=HEAT, weight="bold")]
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
    body += [line(start, 497, turn, 497, ACC, 2.8, arrow=True),
             line(turn, 525, end, 525, HEAT, 2.8, arrow=True)]
    for x, label in ((start, "2"), (end, "6"), (turn, "14")):
        body += [line(x, 541, x, 554, INK, 1.3), text(x, 572, label, size=13)]
    return course_figure_svg("w01", 599, "Dane tego samego ruchu na wykresie, w tabeli i na osi", body)


def f_spring_measurements():
    body = [rect(12, 12, 586, 238, PAPER, GRID, 1, 4),
            text(28, 40, "A. Pomiar wydłużenia sprężyny", "start", 18, weight="bold"),
            line(116, 72, 299, 72, INK, 3),
            line(116, 72, 116, 216, INK, 3),
            line(86, 216, 145, 216, INK, 3),
            line(265, 72, 265, 84, INK, 1.7),
            rect(331, 84, 27, 128, FILL, INK, 1.2)]
    spring = ["265,84", "265,92"]
    for turn in range(13):
        x = 252 if turn % 2 == 0 else 278
        spring.append(f"{x},{95 + turn * 6}")
    spring += ["265,176", "265,185"]
    body += [f'<polyline points="{" ".join(spring)}" fill="none" stroke="{ACC}" stroke-width="2.4"/>',
             rect(243, 185, 44, 28, "#E4EDF2", INK, 1.4, 2),
             line(287, 185, 355, 185, HEAT, 1.7),
             line(252, 131, 355, 131, METAL, 1.3, dash="5 4")]
    for index in range(13):
        y = 86 + index * 9
        body.append(line(332, y, 343 if index % 3 == 0 else 338, y, INK, 1))
    body += [text(370, 135, "odczyt bez obciążenia", "start", 12),
             text(370, 189, "odczyt z obciążeniem", "start", 12, HEAT),
             text(184, 203, "obciążnik", size=12),
             line(224, 199, 240, 199, INK, 1.4, arrow=True),
             text(304, 235, "Wydłużenie to różnica dwóch odczytów.", size=12)]

    axis = Axes(75, 521, 469, 183, (0, 2.2), (0, 4.5))
    body += [rect(12, 262, 586, 333, PAPER, GRID, 1, 4),
             text(28, 290, "B. Wyniki i model proporcjonalny", "start", 18, weight="bold"),
             axis.draw([0, 0.5, 1, 1.5, 2], [0, 1, 2, 3, 4], "", "Δl [cm]"),
             line(*axis.p(0, 0), *axis.p(2.15, 4.3), ACC, 2.2),
             text(562, 542, "F [N]", "end", 12)]
    uncertainty = 0.10
    for force, extension in ((0.5, 1.04), (1.0, 1.93), (1.5, 3.06), (2.0, 4.02)):
        x, y = axis.p(force, extension)
        _, low = axis.p(force, extension - uncertainty)
        _, high = axis.p(force, extension + uncertainty)
        body += [line(x, low, x, high, HEAT, 1.9),
                 line(x - 5, low, x + 5, low, HEAT, 1.6),
                 line(x - 5, high, x + 5, high, HEAT, 1.6),
                 f'<circle cx="{x}" cy="{y}" r="3" fill="{HEAT}"/>']
    body += [line(36, 567, 53, 567, ACC, 2.2),
             text(60, 571, "model 2,00 cm/N", "start", 12),
             line(339, 559, 339, 574, HEAT, 1.8),
             line(335, 559, 343, 559, HEAT, 1.4),
             line(335, 574, 343, 574, HEAT, 1.4),
             text(350, 571, "niepewność ±0,10 cm", "start", 12)]
    return course_figure_svg("w02", 607, "Pomiar wydłużenia i porównanie z modelem sprężyny", body)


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
            body += [f'<circle cx="{emission_x}" cy="{center_y}" r="{age * wave_step}"'
                     f' fill="none" stroke="{ACC}" stroke-width="2.4"/>']
            if drift:
                body.append(f'<circle cx="{emission_x}" cy="{center_y}" r="2.3" fill="{ACC}"/>')
        body += [f'<circle cx="{center_x}" cy="{center_y}" r="5" fill="{HEAT}"/>',
                 text(center_x + 6, center_y + 15, "S", "start", 13, HEAT, weight="bold")]
        if drift:
            body += [line(416, center_y, 494, center_y, HEAT, 2.4, arrow=True),
                     text(455, center_y - 11, "prędkość vₛ", size=13, c=HEAT, italic=True)]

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
    return course_figure_svg("fo01", 550, "Efekt Dopplera dla punktowego źródła dźwięku", body)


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
        body += [rect(x - 126, y, 252, 67, FILL, "none"),
                 line(x - 126, y, x + 126, y, INK, 1.5),
                 line(x, y - 64, x, y + 67, METAL, 1.4, dash="5 3"),
                 text(x - 120, y - 8, "powietrze", "start", 12),
                 text(x - 120, y + 57, "szkło", "start", 12),
                 line(x - dx, y + dy, x, y, ACC, 2.6, arrow=True),
                 line(x, y, x + dx, y + dy, ACC, 2.6, arrow=True),
                 line(x, y, x + 78 * math.sin(beta), y - 78 * math.cos(beta), HEAT, 2.6, arrow=True),
                 text(x - 36, y + 25, "α", size=13, c=ACC, italic=True),
                 text(x, 230, label, size=13)]
        if angle < critical:
            body.append(text(x + 54, y - 25, "β ≈ 48,6°", "start", 12, HEAT))
        else:
            body.append(text(x + 35, y - 13, "β = 90°", "start", 12, HEAT))

    left, right, center_y, core_height, run = 56, 548, 369, 34, 160
    upper, lower = center_y - core_height / 2, center_y + core_height / 2
    body += [rect(12, 262, 586, 204, PAPER, GRID, 1, 4),
             text(28, 290, "B. Światłowód", "start", 18, weight="bold"),
             rect(left, 327, right - left, 84, FILL, INK, 1.2),
             rect(left, upper, right - left, core_height, "#E4EDF2", INK, 1.2),
             text(left, 319, "Płaszcz n = 1,44", "start", 13),
             text(right, 319, "Rdzeń n = 1,48", "end", 13)]
    ray = [(left, center_y), (left + run / 2, upper), (left + 1.5 * run, lower),
           (left + 2.5 * run, upper), (right, upper + (right - left - 2.5 * run) * core_height / run)]
    for start, end in zip(ray, ray[1:]):
        body.append(line(*start, *end, ACC, 2.6, arrow=True))
    body += [line(ray[2][0], lower - 32, ray[2][0], lower + 20, INK, 1, dash="4 4"),
             text(302, 443, "Kąt padania ≈ 78° > kąt graniczny ≈ 76,6°", size=13)]

    body += [rect(12, 478, 586, 170, PAPER, GRID, 1, 4),
             text(28, 507, "C. Dwa polaryzatory", "start", 18, weight="bold")]
    for y, crossed in ((545, False), (608, True)):
        for x, horizontal in ((196, False), (350, crossed)):
            body.append(rect(x - 22, y - 20, 44, 40, FILL, INK, 1.3, 2))
            body.append(line(x - 15, y, x + 15, y, ACC, 2.7) if horizontal
                        else line(x, y - 15, x, y + 15, ACC, 2.7))
        body += [line(82, y, 165, y, ACC, 2.4, arrow=True),
                 line(222, y, 319, y, ACC, 2.4, arrow=True),
                 text(263, y - 8, "I₁", size=13),
                 text(378, y - 12, "90°" if crossed else "0°", "start", 12)]
        if crossed:
            body.append(text(497, y + 5, "I = 0", size=14, weight="bold"))
        else:
            body += [line(380, y, 448, y, ACC, 2.4, arrow=True),
                     text(497, y + 5, "I = I₁", size=14, weight="bold")]
    return course_figure_svg("fo02", 660, "Załamanie, światłowód i polaryzacja", body)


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
    body += [line(113, 133, screen, center_y - pitch, ACC, 2.6),
             line(113, 223, screen, center_y - pitch, HEAT, 2.6),
             text(197, 138, "r₁", size=13, c=ACC, weight="bold"),
             text(197, 207, "r₂", size=13, c=HEAT, weight="bold"),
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
        stops.append(f'<stop offset="{(4 - u) / 8:.5f}" stop-color="{ACC}"'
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
             f'<polyline points="{" ".join(curve)}" fill="none" stroke="{ACC}" stroke-width="2.5"/>',
             text(303, 336, "Idealizacja wąskich szczelin. Geometria po lewej poza skalą.", size=11)]

    body += [rect(12, 356, 586, 260, PAPER, GRID, 1, 4),
             text(28, 385, "B. Siatka dyfrakcyjna", "start", 18, weight="bold"),
             text(28, 409, "Przykład: λ/d = 0,40, padanie prostopadłe", "start", 13),
             line(54, 512, 157, 512, ACC, 2.6, arrow=True),
             line(164, 435, 164, 589, INK, 2.4, dash="6 3")]
    # The origin sits in the grating plane, with the positive order above the axis.
    for order in (-2, -1, 0, 1, 2):
        angle = math.asin(0.4 * order)
        dx = 95 * math.cos(angle)
        dy = 95 * math.sin(angle)
        body += [line(164, 512, 164 + dx, 512 - dy, ACC, 2.4, arrow=True),
                 text(177 + dx, 517 - dy, f"m = {order:+d}" if order else "m = 0", "start", 13)]
    body += [text(390, 487, "d sin θ = mλ", "start", 15),
             text(390, 514, "|mλ/d| ≤ 1", "start", 14),
             text(390, 545, "Rząd 3 jest niemożliwy", "start", 12)]
    return course_figure_svg("fo03", 628, "Interferencja i rzędy siatki dyfrakcyjnej", body)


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

        def segment(start, end, color, width=2, arrow=False, dash=""):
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
            body += [rect(screen_x, top + 64, 5, 151, FILL, INK, 1),
                     text(screen_x + 13, top + 82, "ekran", "start", 12)]
            central_end = refracted_end = (image_s, image_h)
        else:
            body += [segment((image_s, image_h), tip, ACC, 2, dash="6 4"),
                     segment((image_s, image_h), (0, object_height), ACC, 2, dash="6 4")]
            central_end = (15, -object_height * 15 / distance)
            refracted_end = (27, object_height * (1 - 27 / focal_length))

        body += [segment((-distance, 0), tip, HEAT, 2.4, arrow=True),
                 segment((image_s, 0), (image_s, image_h), HEAT, 2.4,
                         arrow=True, dash="" if is_real else "5 3"),
                 '<g data-fo04-ray="central">' + segment(tip, central_end, ACC, 2.7) + '</g>',
                 '<g data-fo04-ray="parallel">' + segment(tip, (0, object_height), ACC, 2.7)
                 + segment((0, object_height), refracted_end, ACC, 2.7) + '</g>',
                 segment((-4, object_height), (-2, object_height), ACC, 2, arrow=True),
                 segment((5, -object_height * 5 / distance), (7, -object_height * 7 / distance),
                         ACC, 2, arrow=True),
                 segment((5, object_height * (1 - 5 / focal_length)),
                         (7, object_height * (1 - 7 / focal_length)), ACC, 2, arrow=True)]
        for s, label in ((-focal_length, "F₁"), (focal_length, "F₂")):
            x, y = point(s, 0)
            body += [f'<circle cx="{x}" cy="{y}" r="3" fill="{INK}"/>',
                     text(x - 7, y - 10, label, "end", 14, italic=True)]
        body.append("</g>")

    body += [line(22, 532, 54, 532, ACC, 2.6),
             text(61, 537, "promień", "start", 13),
             line(156, 532, 188, 532, ACC, 2, dash="6 4"),
             text(195, 537, "przedłużenie", "start", 13),
             line(355, 532, 383, 532, HEAT, 2.4, arrow=True),
             text(391, 537, "przedmiot lub obraz", "start", 13)]
    return course_figure_svg("fo04", 552, "Soczewka skupiająca. Obraz rzeczywisty i pozorny", body)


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
        body.append(line(x, y + 2, x, final_y - 2, color, 3, arrow=True))
    body.append(text(125, 311, "Zakres osi od −4 eV. Stan podstawowy ma E = −13,6 eV.", "start", 11))

    left, right, base = 62, 544, 470
    axis = Axes(left, base, right - left, 60, (400, 700), (0, 1))
    body += [rect(12, 334, 586, 188, PAPER, GRID, 1, 4),
             text(28, 362, "B. Trzy linie serii Balmera", "start", 18, weight="bold"),
             rect(left, 415, right - left, 38, "#171923", "none", 0, 2),
             line(left, base, right + 13, base, INK, 1.5, arrow=True),
             text(566, 507, "λ [nm]", "end", 12)]
    for tick in range(400, 701, 50):
        x, _ = axis.p(tick, 0)
        body += [line(x, base - 4, x, base + 4, INK, 1.2), text(x, base + 22, str(tick), size=12)]
    for n, _, color, spectrum_color in transitions:
        wavelength = 1240 / (energies[n] - energies[2])
        x, _ = axis.p(wavelength, 0)
        body += [line(x, 415, x, 453, spectrum_color, 4),
                 text(x, 390, f"{n} → 2", size=13, c=color, weight="bold"),
                 text(x, 407, f"{wavelength:.0f} nm", size=11, c=color)]
    return course_figure_svg("fa01", 534, "Wodór. Poziomy energetyczne i widmo Balmera", body)


def f_photoelectric():
    body = [rect(12, 12, 586, 199, PAPER, GRID, 1, 4),
            text(28, 40, "A. Emisja w fotokomórce", "start", 18, weight="bold"),
            rect(172, 65, 346, 91, "#E4EDF2", INK, 1.4, 36),
            text(344, 83, "próżnia", size=11),
            line(238, 95, 238, 143, INK, 4),
            line(465, 95, 465, 143, INK, 4),
            line(60, 75, 235, 109, HEAT, 2.8, arrow=True),
            text(119, 68, "foton hf", size=13, c=HEAT, italic=True),
            line(242, 119, 445, 119, ACC, 2.8, arrow=True),
            text(352, 109, "elektron", size=13, c=ACC),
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
    body += [line(x0, y0, x1, y1, ACC, 2.8),
             f'<circle cx="{x0:.1f}" cy="{y0:.1f}" r="3.8" fill="{ACC}"/>',
             text(x0, 458, f"próg ≈ {fmt(round(threshold, 2))}", size=12, c=ACC),
             text(167, 368, "Brak emisji", size=12, c=HEAT)]

    body += [rect(12, 489, 586, 220, PAPER, GRID, 1, 4),
             text(28, 517, "C. Pojedyncze trafienia elektronów", "start", 18, weight="bold"),
             rect(55, 539, 500, 94, "#E4EDF2", METAL, 1.2),
             text(55, 691, "Gęstość trafień rośnie w położeniach maksimów interferencji.", "start", 12)]
    rng = random.Random(72)
    count = 0
    while count < 280:
        x = rng.random()
        if rng.random() <= math.cos(5 * math.pi * x) ** 2:
            y = rng.uniform(543, 629)
            body.append(f'<circle cx="{58 + x * 494:.2f}" cy="{y:.2f}" r="1.25" fill="{ACC}"/>')
            count += 1
    for maximum in range(6):
        x = 58 + maximum * 494 / 5
        body.append(line(x, 636, x, 650, ACC, 1.6))
    body.append(text(305, 668, "położenia maksimów modelu", size=11, c=ACC))
    return course_figure_svg("fa02", 721, "Fotoefekt zewnętrzny i interferencja elektronów", body)


def f_light_clock():
    def sub(v):
        return f'<tspan baseline-shift="sub" font-size="72%">{v}</tspan>'

    def sup(v):
        return f'<tspan baseline-shift="super" font-size="72%">{v}</tspan>'

    def clock_housing(cx, y_top, y_bot, half_w=27, active=True):
        glass = "#F3EFE6" if active else "#F8F6F0"
        wall_col = METAL if active else GRID
        mirror_col = INK if active else "#6E685E"
        return [
            rect(cx - half_w + 4, y_top, 2 * half_w - 8, y_bot - y_top, glass, wall_col, 1.0, 0),
            rect(cx - half_w, y_top - 7, 2 * half_w, 7, "url(#clock-mirror)", mirror_col, 1.2, 1),
            rect(cx - half_w, y_bot, 2 * half_w, 7, "url(#clock-mirror)", mirror_col, 1.2, 1),
        ]

    def badge(cx, cy, label, fill=ACC):
        return (
            f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="8.5" fill="{fill}" stroke="{PAPER}" stroke-width="1.4"/>'
            + text(cx, cy + 4.2, label, "middle", 9.8, PAPER, weight="bold")
        )

    y_top, y_bot = 104, 188
    h = y_bot - y_top  # 84 px
    beta = 0.8
    gamma = 1.0 / math.sqrt(1.0 - beta ** 2)  # 5/3
    drift = h * beta * gamma  # 112.0 px

    body = [
        '<defs>'
        '<linearGradient id="clock-mirror" x1="0%" y1="0%" x2="0%" y2="100%">'
        '<stop offset="0%" stop-color="#D7DFE4"/><stop offset="50%" stop-color="#FCFBF8"/><stop offset="100%" stop-color="#9FB1BE"/>'
        '</linearGradient>'
        '<radialGradient id="photon-glow" cx="50%" cy="50%" r="50%">'
        '<stop offset="0%" stop-color="#B83B24" stop-opacity="0.45"/><stop offset="100%" stop-color="#B83B24" stop-opacity="0"/>'
        '</radialGradient>'
        '</defs>',
        rect(12, 12, 586, 344, PAPER, GRID, 1, 4),
        text(28, 40, "A. Zegar świetlny · te same trzy zdarzenia", "start", 17.5, weight="bold"),
        text(99, 67, "Układ zegara (v = 0)", size=12.5, c=ACC, weight="bold"),
        text(388, 67, "Układ obserwatora (v = 0,8c)", size=12.5, c=HEAT, weight="bold"),
        line(186, 54, 186, 310, GRID, 1.1),
    ]

    # Lewy zegar (spoczynek)
    cx0 = 102
    body += clock_housing(cx0, y_top, y_bot, half_w=29, active=True)
    body += [
        line(cx0 - 44, y_top, cx0 - 44, y_bot, INK, 1.3),
        line(cx0 - 49, y_top, cx0 - 39, y_top, INK, 1.3),
        line(cx0 - 49, y_bot, cx0 - 39, y_bot, INK, 1.3),
        text(cx0 - 54, (y_top + y_bot) / 2 + 5, "h", "end", 13, italic=True),
        line(cx0 - 8, y_bot - 6, cx0 - 8, y_top + 8, HEAT, 2.5, arrow=True),
        line(cx0 + 8, y_top + 6, cx0 + 8, y_bot - 8, HEAT, 2.5, arrow=True),
        badge(cx0 - 11, y_bot, "1"),
        badge(cx0, y_top, "2"),
        badge(cx0 + 11, y_bot, "3"),
        text(cx0, 248, "droga = 2h", size=12),
        text(cx0, 270, "Δτ = 2h / c", size=12),
        text(cx0, 293, "przykład: 6,0 μs", size=12, c=ACC, weight="bold"),
    ]

    # Prawy zegar (ruch v = 0,8c) w trzech chwilach
    x1, x2, x3 = 256, 256 + drift, 256 + 2 * drift  # 256, 368, 480
    for idx, (cx, tlabel, active) in enumerate((
        (x1, "t = 0", False),
        (x2, "t = Δt/2", True),
        (x3, "t = Δt", False),
    )):
        body += clock_housing(cx, y_top, y_bot, half_w=27, active=active)
        body.append(text(cx, 88, tlabel, size=11.5, c=INK if active else "#5E5950", weight="bold" if active else ""))

    # Trójkąt prostokątny geometrii + wektor ruchu
    body += [
        line(x2, y_top, x2, y_bot, "#6E685E", 1.4, dash="4 3"),
        f'<polyline points="{x2 - 9:.1f},{y_bot:.1f} {x2 - 9:.1f},{y_bot - 9:.1f} {x2:.1f},{y_bot - 9:.1f}" fill="none" stroke="#6E685E" stroke-width="1.2"/>',
        text(x2 + 8, (y_top + y_bot) / 2 + 5, "h", "start", 12.5, "#6E685E", italic=True),
        line(x1, y_bot + 19, x2, y_bot + 19, ACC, 1.5, arrow=True),
        line(x1, y_bot + 14, x1, y_bot + 24, ACC, 1.3),
        text((x1 + x2) / 2 - 4, y_bot + 36, "v·Δt/2 = (4/3)h", size=11.2, c=ACC),
        line(x2 + 16, y_bot + 19, x3 - 8, y_bot + 19, HEAT, 2.0, arrow=True),
        text((x2 + 16 + x3 - 8) / 2, y_bot + 36, "ruch (v = 0,8c)", size=11.2, c=HEAT),
    ]

    # Droga impulsu i groty w połowie obu ramion
    mx1, my1 = (x1 + x2) / 2, (y_bot + y_top) / 2
    mx2, my2 = (x2 + x3) / 2, (y_top + y_bot) / 2
    body += [
        line(x1, y_bot, x2, y_top, HEAT, 2.8),
        line(x2, y_top, x3, y_bot, HEAT, 2.8),
        line(x1 + (x2 - x1) * 0.42, y_bot + (y_top - y_bot) * 0.42,
             x1 + (x2 - x1) * 0.56, y_bot + (y_top - y_bot) * 0.56, HEAT, 2.6, arrow=True),
        line(x2 + (x3 - x2) * 0.42, y_top + (y_bot - y_top) * 0.42,
             x2 + (x3 - x2) * 0.56, y_top + (y_bot - y_top) * 0.56, HEAT, 2.6, arrow=True),
        f'<circle cx="{x2:.1f}" cy="{y_top:.1f}" r="15" fill="url(#photon-glow)"/>',
        f'<g transform="rotate(-36.9 {mx1 - 12:.1f} {my1 - 11:.1f})">'
        + text(mx1 - 12, my1 - 11, "c·Δt/2 = (5/3)h", size=11.2, c=HEAT, weight="bold")
        + "</g>",
        badge(x1, y_bot, "1"),
        badge(x2, y_top, "2"),
        badge(x3, y_bot, "3"),
        text(x2, 248, "droga = (10/3)h ≈ 3,33h", size=12),
        text(x2, 270, "Δt = γΔτ = (5/3)Δτ", size=12),
        text(x2, 293, "przykład: 10,0 μs", size=12, c=HEAT, weight="bold"),
        line(28, 312, 582, 312, GRID, 1),
        badge(132, 333, "1"),
        text(147, 338, "emisja impulsu", "start", 11.5),
        badge(282, 333, "2"),
        text(297, 338, "odbicie od górnego lustra", "start", 11.5),
        badge(478, 333, "3"),
        text(493, 338, "powrót", "start", 11.5),
    ]

    # Panel B: Bilans energii elektronu przy v = 0,8c (gamma = 5/3 -> 3/5 i 2/5)
    rest = 511.0
    total = rest * gamma
    kinetic = total - rest
    bar_x, bar_w, bar_y, bar_h = 56, 498, 452, 42
    rest_w = bar_w / gamma  # dokładnie 3/5 = 298.8 px
    kin_w = bar_w - rest_w  # dokładnie 2/5 = 199.2 px

    body += [
        rect(12, 368, 586, 214, PAPER, GRID, 1, 4),
        text(28, 396, "B. Bilans energii elektronu przy v = 0,8c (γ = 5/3)", "start", 17.5, weight="bold"),
        # Klamra całkowita u góry
        f'<path d="M{bar_x} {bar_y - 10}V{bar_y - 16}H{bar_x + bar_w}V{bar_y - 10}" fill="none" stroke="{INK}" stroke-width="1.3"/>',
        text(bar_x + bar_w / 2, bar_y - 23, f"E = γmc² = (5/3)mc² ≈ {total:.0f} keV", size=12.5, weight="bold"),
        # Pasek w dokładnej proporcji 3:2
        rect(bar_x, bar_y, rest_w, bar_h, "#E2ECF2", ACC, 1.5),
        rect(bar_x + rest_w, bar_y, kin_w, bar_h, "#F7DCD4", HEAT, 1.5),
        text(bar_x + rest_w / 2, bar_y + 26, f"E₀ = mc² = {rest:.0f} keV", size=12.5, c=ACC, weight="bold"),
        text(bar_x + rest_w + kin_w / 2, bar_y + 26, f"E{sub('k')} ≈ {kinetic:.0f} keV", size=12.5, c=HEAT, weight="bold"),
        # Podziałka keV
        line(bar_x, bar_y + bar_h + 6, bar_x, bar_y + bar_h + 12, INK, 1.2),
        text(bar_x, bar_y + bar_h + 25, "0", size=11),
        line(bar_x + rest_w, bar_y + bar_h + 6, bar_x + rest_w, bar_y + bar_h + 12, INK, 1.2),
        text(bar_x + rest_w, bar_y + bar_h + 25, "511 keV", size=11),
        line(bar_x + bar_w, bar_y + bar_h + 6, bar_x + bar_w, bar_y + bar_h + 12, INK, 1.2),
        text(bar_x + bar_w, bar_y + bar_h + 25, "852 keV", "end", 11),
        text(305, 558, f"W spoczynku (v = 0): E = E₀ = mc².   Tworzenie pary e{sup('−')}e{sup('+')}: 2m{sub('e')}c² = 1,022 MeV.", size=11.5),
    ]
    return course_figure_svg("fj01", 594, "Zegar świetlny dla v = 0,8c i bilans energii elektronu", body)


def f_nuclear_energy():
    def sub(v):
        return f'<tspan baseline-shift="sub" font-size="72%">{v}</tspan>'

    def sup(v):
        return f'<tspan baseline-shift="super" font-size="72%">{v}</tspan>'

    def nucleon(cx, cy, r, kind):
        grad = "proton" if kind == "p" else "neutron"
        stroke = "#6D1E10" if kind == "p" else "#103147"
        return f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="url(#{grad})" stroke="{stroke}" stroke-width="0.7"/>'

    def cluster(cx, cy, count, r_ball, seed, proton_ratio=0.4):
        rng = random.Random(seed)
        pts = [(0.0, 0.0)]
        ring = 1
        while len(pts) < count:
            rad = ring * r_ball * 1.38
            n_ring = max(6, int(round(2 * math.pi * rad / (r_ball * 1.45))))
            phase = rng.uniform(0, 2 * math.pi)
            for k in range(n_ring):
                if len(pts) >= count:
                    break
                ang = phase + 2 * math.pi * k / n_ring + rng.uniform(-0.12, 0.12)
                pts.append((rad * math.cos(ang), rad * math.sin(ang)))
            ring += 1
        kinds = ["p" if i < round(count * proton_ratio) else "n" for i in range(len(pts))]
        rng.shuffle(kinds)
        order = sorted(zip(pts, kinds), key=lambda item: math.hypot(item[0][0], item[0][1]), reverse=True)
        out = []
        for (dx, dy), kind in order:
            out.append(nucleon(cx + dx, cy + dy, r_ball, kind))
        return out

    def starburst(cx, cy, r_out=22, r_in=10, spikes=10):
        pts = []
        for i in range(spikes * 2):
            r = r_out if i % 2 == 0 else r_in
            ang = i * math.pi / spikes - math.pi / 2
            pts.append(f"{cx + r * math.cos(ang):.1f},{cy + r * math.sin(ang):.1f}")
        return f'<polygon points="{" ".join(pts)}" fill="url(#energy-glow)" stroke="{HEAT}" stroke-width="1.2"/>'

    def medallion(cx, cy, r, img_b64, ring_color, cid):
        return [
            f'<clipPath id="{cid}"><circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}"/></clipPath>',
            f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r + 2.5:.1f}" fill="#0E1525" stroke="{ring_color}" stroke-width="2.2"/>',
            f'<image href="data:image/webp;base64,{img_b64}" x="{cx - r:.1f}" y="{cy - r:.1f}" '
            f'width="{2 * r:.1f}" height="{2 * r:.1f}" clip-path="url(#{cid})" preserveAspectRatio="xMidYMid slice"/>',
        ]

    assets_dir = Path(__file__).resolve().parent / "assets" / "fj04"
    imgs = {
        name: base64.b64encode((assets_dir / f"{name}.webp").read_bytes()).decode("ascii")
        for name in ("sun", "red_giant", "white_dwarf", "massive_star", "supernova", "neutron_star", "black_hole")
    }

    body = [
        '<defs>'
        '<radialGradient id="proton" cx="32%" cy="28%" r="70%">'
        '<stop offset="0%" stop-color="#F29B82"/><stop offset="48%" stop-color="#B83B24"/><stop offset="100%" stop-color="#6B1B0D"/>'
        '</radialGradient>'
        '<radialGradient id="neutron" cx="32%" cy="28%" r="70%">'
        '<stop offset="0%" stop-color="#87B5D1"/><stop offset="48%" stop-color="#1B4D6E"/><stop offset="100%" stop-color="#0C2638"/>'
        '</radialGradient>'
        '<radialGradient id="energy-glow" cx="50%" cy="50%" r="55%">'
        '<stop offset="0%" stop-color="#FFF9DC"/><stop offset="60%" stop-color="#F2B84B"/><stop offset="100%" stop-color="#D96B27"/>'
        '</radialGradient>'
        '<radialGradient id="plasma-halo" cx="50%" cy="50%" r="50%">'
        '<stop offset="0%" stop-color="#F7DCD4" stop-opacity="0.85"/><stop offset="100%" stop-color="#FCFBF8" stop-opacity="0"/>'
        '</radialGradient>'
        '</defs>',
        # Panel A: Rozszczepienie U-235
        rect(12, 12, 586, 266, PAPER, GRID, 1, 4),
        text(28, 40, "A. Rozszczepienie ciężkiego jądra", "start", 17.5, weight="bold"),
        text(58, 127, "n", size=13, c=ACC, weight="bold"),
        nucleon(58, 148, 6.2, "n"),
        line(71, 148, 114, 148, ACC, 2.2, arrow=True),
        *cluster(164, 148, 25, 6.2, seed=235, proton_ratio=0.40),
        text(164, 206, f"{sup('235')}{sub('92')}U", size=14, weight="bold"),
        line(214, 148, 268, 148, INK, 2.2, arrow=True),
        *cluster(328, 108, 15, 5.8, seed=141, proton_ratio=0.40),
        line(362, 102, 392, 92, ACC, 1.8, arrow=True),
        text(416, 112, f"{sup('141')}{sub('56')}Ba", size=13.5, weight="bold"),
        *cluster(328, 190, 11, 5.8, seed=92, proton_ratio=0.42),
        line(356, 195, 388, 204, ACC, 1.8, arrow=True),
        text(414, 194, f"{sup('92')}{sub('36')}Kr", size=13.5, weight="bold"),
        nucleon(456, 128, 5.5, "n"),
        line(465, 126, 488, 118, ACC, 1.7, arrow=True),
        nucleon(456, 150, 5.5, "n"),
        line(465, 150, 490, 150, ACC, 1.7, arrow=True),
        nucleon(456, 172, 5.5, "n"),
        line(465, 174, 488, 182, ACC, 1.7, arrow=True),
        text(476, 206, "3 n", size=12.5, c=ACC, weight="bold"),
        starburst(542, 134, 21, 10, 10),
        text(542, 173, "+ energia", size=12.5, c=HEAT, weight="bold"),
        text(542, 191, "ok. 200 MeV", size=11.5, c=HEAT),
        line(28, 232, 582, 232, GRID, 1),
        nucleon(42, 255, 5.5, "p"),
        text(54, 260, "proton", "start", 11.5),
        nucleon(120, 255, 5.5, "n"),
        text(132, 260, "neutron", "start", 11.5),
        text(576, 260, f"n + {sup('235')}U → {sup('141')}Ba + {sup('92')}Kr + 3n  (ΣA = 236, ΣZ = 92)", "end", 11.5, c=INK),

        # Panel B: Synteza lekkich jąder
        rect(12, 290, 586, 216, PAPER, GRID, 1, 4),
        text(28, 318, "B. Synteza lekkich jąder (wypadkowo w Słońcu)", "start", 17.5, weight="bold"),
        f'<circle cx="116" cy="382" r="52" fill="url(#plasma-halo)"/>',
        nucleon(64, 358, 7.0, "p"),
        nucleon(64, 406, 7.0, "p"),
        nucleon(104, 344, 7.0, "p"),
        nucleon(104, 420, 7.0, "p"),
        line(74, 362, 118, 378, HEAT, 1.8, arrow=True),
        line(74, 402, 118, 386, HEAT, 1.8, arrow=True),
        line(113, 350, 132, 372, HEAT, 1.8, arrow=True),
        line(113, 414, 132, 392, HEAT, 1.8, arrow=True),
        text(28, 452, "4 p  (gorąca plazma · tunelowanie)", "start", 11.2, c=HEAT),
        line(198, 382, 254, 382, INK, 2.2, arrow=True),
        # Jądro 4He
        nucleon(308, 375, 7.5, "p"),
        nucleon(322, 376, 7.5, "n"),
        nucleon(309, 389, 7.5, "n"),
        nucleon(321, 389, 7.5, "p"),
        text(315, 422, f"{sup('4')}{sub('2')}He", size=14, weight="bold"),
        line(342, 372, 382, 354, ACC, 1.7, arrow=True),
        text(414, 356, f"2 e{sup('+')}", size=13, c=ACC, weight="bold"),
        line(342, 392, 382, 410, GREEN, 1.7, arrow=True),
        text(414, 415, f"2 ν{sub('e')}", size=13, c=GREEN, weight="bold"),
        starburst(522, 368, 22, 10, 10),
        text(522, 408, "+ energia", size=12.5, c=HEAT, weight="bold"),
        text(522, 426, "Q > 0", size=11.5, c=HEAT),
        text(305, 488, "Jądro helu jest silniej związane niż swobodne protony — różnica mas uwalnia się jako energia.", size=11.2),

        # Panel C: Ewolucja gwiazd
        rect(12, 518, 586, 398, PAPER, GRID, 1, 4),
        text(28, 546, "C. Dwie ścieżki ewolucji gwiazd", "start", 17.5, weight="bold"),
        text(28, 574, "1. Masa podobna do Słońca", "start", 12.5, c=ACC, weight="bold"),
        *medallion(92, 624, 34, imgs["sun"], ACC, "clip-sun"),
        text(92, 678, "Gwiazda jak Słońce", size=11.5),
        line(134, 624, 214, 624, ACC, 2.2, arrow=True),
        *medallion(264, 624, 38, imgs["red_giant"], ACC, "clip-giant"),
        text(264, 678, "Czerwony olbrzym", size=11.5),
        line(310, 624, 412, 624, ACC, 2.2, arrow=True),
        text(361, 608, "odrzucenie warstw", size=10.8, c=ACC),
        *medallion(464, 624, 36, imgs["white_dwarf"], ACC, "clip-dwarf"),
        text(464, 678, "Mgławica planetarna", size=11.5),
        text(464, 695, "i biały karzeł", size=11.5, c=ACC, weight="bold"),

        line(28, 712, 582, 712, GRID, 1),
        text(28, 738, "2. Masywna gwiazda", "start", 12.5, c=HEAT, weight="bold"),
        *medallion(92, 810, 35, imgs["massive_star"], HEAT, "clip-massive"),
        text(92, 864, "Masywna gwiazda", size=11.5),
        line(134, 810, 212, 810, HEAT, 2.2, arrow=True),
        *medallion(262, 810, 38, imgs["supernova"], HEAT, "clip-sn"),
        text(262, 866, "Zapadnięcie jądra", size=11.5, weight="bold"),
        text(262, 883, "(możliwy wybuch supernowej)", size=10.5, c=HEAT),
        f'<path d="M308 803 Q348 764 388 764" fill="none" stroke="{HEAT}" stroke-width="2.2" marker-end="url(#ar)"/>',
        f'<path d="M308 817 Q348 856 388 856" fill="none" stroke="{HEAT}" stroke-width="2.2" marker-end="url(#ar)"/>',
        *medallion(426, 764, 31, imgs["neutron_star"], HEAT, "clip-ns"),
        text(468, 760, "Gwiazda", "start", 11.5, weight="bold"),
        text(468, 777, "neutronowa", "start", 11.5, weight="bold"),
        *medallion(426, 856, 31, imgs["black_hole"], HEAT, "clip-bh"),
        text(468, 861, "Czarna dziura", "start", 11.5, weight="bold"),
    ]
    return course_figure_svg("fj04", 928, "Rozszczepienie, synteza i dwie ścieżki ewolucji gwiazd", body)


def f_reversibility():
    b = [cylinder(60, 40, 110, 170, 100, seed=8, label="bez tarcia, powoli"),
         line(115, 92, 115, 70, ACC, 2, arrow=True), line(115, 120, 115, 142, ACC, 2, arrow=True),
         text(115, 262, "idealizacja procesu odwracalnego", size=13, c=ACC),
         cylinder(330, 40, 110, 170, 100, seed=9, label="z tarciem"),
         text(385, 262, "proces nieodwracalny", size=13, c=HEAT)]
    for y in (96, 104, 112):
        b += [line(318, y, 330, y + 4, HEAT, 1.6), line(440, y + 4, 452, y, HEAT, 1.6)]
    b += [line(322, 128, 302, 140, HEAT, 2, arrow=True), line(448, 128, 468, 140, HEAT, 2, arrow=True),
          text(296, 160, "energia", "end", 12, HEAT), text(474, 160, "do ścianek", "start", 12, HEAT)]
    return svg(570, 280, "".join(b))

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
    "fj04-energia-gwiazd": (f_nuclear_energy, "Rozszczepienie U-235, synteza w łańcuchu protonowym i dwa główne tory ewolucji gwiazd."),
    "t3-cylindry": (f_cylinders, "Dwa cylindry z gazem. W cylindrze A tłok przesuwa się w dół, energia przez pracę dopływa do gazu. W cylindrze B tłok przesuwa się w górę, energia odpływa od gazu."),
    "t3-tlok": (lambda: f_piston_area(), "Cylinder z tłokiem o powierzchni S przesuniętym o h. Dodatkowa objętość ΔV = S·h, siła gazu F = p·S skierowana w górę."),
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
