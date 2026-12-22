from os import environ
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
URI = (ROOT / "index.html").as_uri()
EDGE = Path("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe")
BROWSER = environ.get("FIZLOGOS_BROWSER") or (str(EDGE) if EDGE.exists() else None)
DEFAULT_SHOTS = Path(r"C:\Users\krzys\.gemini\antigravity\brain\ecc8b8b2-a473-4e7b-a1ae-35375459ec41\scratch\sims_pack4")
SHOTS = Path(environ.get("FIZLOGOS_SHOTS", str(DEFAULT_SHOTS)))
SHOTS.mkdir(parents=True, exist_ok=True)


def parse_pl_float(txt):
    clean = txt.replace("−", "-").replace(" ", "").replace(",", ".")
    out = ""
    for ch in clean:
        if ch.isdigit() or ch in ".-":
            out += ch
        elif out:
            break
    return float(out)


def open_topic(page, code):
    page.evaluate(
        "code => goTo(bundles.findIndex(b => b.code === code), 'theory', {scroll:false})",
        code,
    )
    lab = page.locator("#sim-lab")
    lab.wait_for(state="visible")
    lab.locator("canvas").scroll_into_view_if_needed()
    return lab


def check_mode_and_theme(page, lab, code, save_antracyt=True):
    stat_btn = lab.get_by_role("button", name="Statyczna")
    anim_btn = lab.get_by_role("button", name="Animacja")
    play_btn = lab.locator('[data-action="play"]')

    stat_btn.click()
    assert stat_btn.get_attribute("aria-pressed") == "true"
    assert anim_btn.get_attribute("aria-pressed") == "false"
    assert play_btn.is_disabled()

    anim_btn.click()
    assert anim_btn.get_attribute("aria-pressed") == "true"
    assert not play_btn.is_disabled()

    play_btn.click()
    assert play_btn.inner_text().strip() == "Wznów"
    play_btn.click()
    assert play_btn.inner_text().strip() == "Pauza"

    page.locator('[data-theme-pick="laboratorium"]').click()
    assert page.locator("html").get_attribute("data-theme") == "laboratorium"
    page.wait_for_timeout(60)

    page.locator('[data-theme-pick="antracyt"]').click()
    assert page.locator("html").get_attribute("data-theme") == "antracyt"
    page.wait_for_timeout(120)
    if save_antracyt:
        lab.locator(".sim-card").screenshot(path=str(SHOTS / f"{code}-antracyt.png"))

    page.locator('[data-theme-pick="monografia"]').click()
    assert page.locator("html").get_attribute("data-theme") == "monografia"
    page.wait_for_timeout(60)

    # Tryb egzaminu chowa symulacje
    page.locator("#mode").click()
    assert lab.is_hidden()
    page.locator("#mode").click()
    assert lab.is_visible()


def main():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=BROWSER, headless=True)
        page = browser.new_page(viewport={"width": 1390, "height": 960}, offline=True)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)

        page.goto(URI + "#termodynamika")
        page.locator("#part-tabs button").first.wait_for()

        # ── 1. 03 — Przemiany gazu doskonałego ──
        lab = open_topic(page, "03")
        p1 = parse_pl_float(lab.locator('[data-result="p"]').inner_text())
        assert lab.locator('[data-result="R"]').inner_text() == "8,31 J/(mol·K)", lab.locator('[data-result="R"]').inner_text()
        assert lab.locator('[data-result="ratio"]').inner_text() == "1,00"
        lab.locator(".sim-card").screenshot(path=str(SHOTS / "03-iso.png"))

        # 2× V przy T = const -> dokładnie 0,5× p
        lab.locator('[data-preset="iso2"]').click()
        p2 = parse_pl_float(lab.locator('[data-result="p"]').inner_text())
        assert abs(p2 - p1 / 2) <= 0.2, f"Boyle: p1={p1}, p2={p2}"
        assert lab.locator('[data-result="ratio"]').inner_text() == "1,00"

        # Izochora: 2× T (w K) przy V = const -> dokładnie 2× p
        lab.locator('[data-preset="isoc1"]').click()
        p_t1 = parse_pl_float(lab.locator('[data-result="p"]').inner_text())
        lab.locator('[data-preset="isoc2"]').click()
        p_t2 = parse_pl_float(lab.locator('[data-result="p"]').inner_text())
        assert abs(p_t2 - 2 * p_t1) <= 0.2, f"Charles: p1={p_t1}, p2={p_t2}"
        assert lab.locator('[data-result="ratio"]').inner_text() == "1,00"
        lab.locator(".sim-card").screenshot(path=str(SHOTS / "03-isochore.png"))

        # Izobara
        lab.locator('[data-preset="isob1"]').click()
        assert lab.locator('[data-result="ratio"]').inner_text() == "1,00"
        assert lab.locator('[data-result="p"]').inner_text() == "100,0 kPa"

        check_mode_and_theme(page, lab, "03", save_antracyt=True)
        lab.get_by_role("button", name="Od początku").click()
        assert lab.locator('[data-result="V"]').inner_text() == "20,0 dm³"

        # ── 2. D3 — Energia w ruchu harmonicznym ──
        lab = open_topic(page, "D3")
        lab.get_by_role("button", name="Statyczna").click()

        # x = A/2
        lab.locator('[data-preset="half"]').click()
        assert "0,25" in lab.locator('[data-result="ep"]').inner_text(), lab.locator('[data-result="ep"]').inner_text()
        assert "0,75" in lab.locator('[data-result="ek"]').inner_text(), lab.locator('[data-result="ek"]').inner_text()
        ek = parse_pl_float(lab.locator('[data-result="ek"]').inner_text())
        ep = parse_pl_float(lab.locator('[data-result="ep"]').inner_text())
        ec = parse_pl_float(lab.locator('[data-result="ec"]').inner_text())
        assert abs((ek + ep) - ec) <= 0.2, f"Ek+Ep != Ec: {ek}+{ep} vs {ec}"
        lab.locator(".sim-card").screenshot(path=str(SHOTS / "D3-energy.png"))

        # x = A -> Ek = 0, Ep = Ec
        lab.locator('[data-preset="max"]').click()
        assert "0,0 mJ" in lab.locator('[data-result="ek"]').inner_text()
        assert "1,00" in lab.locator('[data-result="ep"]').inner_text()

        # x = 0 -> Ep = 0, Ek = Ec
        lab.locator('[data-preset="eq"]').click()
        assert "0,0 mJ" in lab.locator('[data-result="ep"]').inner_text()
        assert "1,00" in lab.locator('[data-result="ek"]').inner_text()

        check_mode_and_theme(page, lab, "D3", save_antracyt=True)

        # ── 3. E1 — Prawo Coulomba i pole ładunków ──
        lab = open_topic(page, "E1")
        lab.locator('[data-preset="same"]').click()
        f_same = parse_pl_float(lab.locator('[data-result="F"]').inner_text())
        assert abs(f_same - 0.40) <= 0.01, f_same
        assert lab.locator('[data-result="kind"]').inner_text() == "odpychanie"
        assert lab.locator('[data-result="Emag"]').inner_text() == "0,0 kN/C"
        lab.locator(".sim-card").screenshot(path=str(SHOTS / "E1-same.png"))

        lab.locator('[data-preset="dipole"]').click()
        f_dip = parse_pl_float(lab.locator('[data-result="F"]').inner_text())
        e_dip = parse_pl_float(lab.locator('[data-result="Emag"]').inner_text())
        assert abs(f_dip - 0.40) <= 0.01, f_dip
        assert lab.locator('[data-result="kind"]').inner_text() == "przyciąganie"
        assert 1590 <= e_dip <= 1605, e_dip
        lab.locator(".sim-card").screenshot(path=str(SHOTS / "E1-dipole.png"))

        lab.locator('[data-preset="asym"]').click()
        e_asym = parse_pl_float(lab.locator('[data-result="Emag"]').inner_text())
        assert e_asym < 1.0, f"Punkt zerowy asym +4/+1: {e_asym}"

        check_mode_and_theme(page, lab, "E1", save_antracyt=False)

        # ── 4. P4 — Opór przewodnika i R(T) ──
        lab = open_topic(page, "P4")
        assert lab.locator('[data-result="r"]').inner_text() == "0,344 Ω", lab.locator('[data-result="r"]').inner_text()
        r_base = parse_pl_float(lab.locator('[data-result="r"]').inner_text())
        lab.locator(".sim-card").screenshot(path=str(SHOTS / "P4-wire.png"))

        # 2× S -> 0,5× R
        s_in = lab.locator('[data-param="area"]')
        s_in.fill("1")
        s_in.dispatch_event("input")
        r_half = parse_pl_float(lab.locator('[data-result="r"]').inner_text())
        assert abs(r_half - r_base / 2) <= 0.002, (r_base, r_half)

        # 0,5× l -> 0,5× R
        l_in = lab.locator('[data-param="len"]')
        l_in.fill("5")
        l_in.dispatch_event("input")
        r_quarter = parse_pl_float(lab.locator('[data-result="r"]').inner_text())
        assert abs(r_quarter - r_base / 4) <= 0.002, (r_base, r_quarter)

        # Konstantan ΔT = +200 K -> ΔR/R0 < 0,5%
        lab.locator('[data-mat="kon"]').click()
        t_in = lab.locator('[data-param="temp"]')
        t_in.fill("220")
        t_in.dispatch_event("input")
        d_kon = parse_pl_float(lab.locator('[data-result="delta"]').inner_text())
        assert abs(d_kon) < 0.5, d_kon

        # Wolfram ΔT = +200 K -> +90%
        lab.locator('[data-mat="w"]').click()
        d_w = parse_pl_float(lab.locator('[data-result="delta"]').inner_text())
        assert abs(d_w - 90.0) <= 0.5, d_w

        check_mode_and_theme(page, lab, "P4", save_antracyt=False)

        # ── 5. MG01 — Źródła pola magnetycznego ──
        lab = open_topic(page, "MG01")
        lab.locator('[data-preset="w2"]').click()
        assert lab.locator('[data-result="B"]').inner_text() == "50,0 μT", lab.locator('[data-result="B"]').inner_text()
        n_pos = lab.locator('[data-result="needle"]').inner_text()
        lab.locator(".sim-card").screenshot(path=str(SHOTS / "MG01-wire.png"))

        lab.locator('[data-preset="w4"]').click()
        assert lab.locator('[data-result="B"]').inner_text() == "25,0 μT"

        lab.locator('[data-preset="wrev"]').click()
        n_neg = lab.locator('[data-result="needle"]').inner_text()
        assert n_pos != n_neg and "270°" in n_neg, (n_pos, n_neg)

        lab.locator('[data-preset="zero"]').click()
        assert "0,0" in lab.locator('[data-result="B"]').inner_text()

        lab.locator('[data-preset="coilref"]').click()
        assert lab.locator('[data-result="B"]').inner_text() == "5,03 mT", lab.locator('[data-result="B"]').inner_text()
        lab.locator(".sim-card").screenshot(path=str(SHOTS / "MG01-coil.png"))

        check_mode_and_theme(page, lab, "MG01", save_antracyt=True)

        # ── 6. FJ02 — Przemiany jądrowe (α, β⁻, γ) ──
        lab = open_topic(page, "FJ02")
        assert "²³⁸₉₂U → ²³⁴₉₀Th + ⁴₂He" in lab.locator('[data-result="eq"]').inner_text(), lab.locator('[data-result="eq"]').inner_text()
        assert lab.locator('[data-result="balA"]').inner_text() == "238 = 234 + 4 ✓"
        assert lab.locator('[data-result="balZ"]').inner_text() == "92 = 90 + 2 ✓"
        lab.locator(".sim-card").screenshot(path=str(SHOTS / "FJ02-alpha.png"))

        lab.locator('[data-start="C14"]').click()
        assert "¹⁴₆C → ¹⁴₇N + ⁰₋₁e" in lab.locator('[data-result="eq"]').inner_text(), lab.locator('[data-result="eq"]').inner_text()
        assert lab.locator('[data-result="balA"]').inner_text() == "14 = 14 + 0 ✓"
        assert lab.locator('[data-result="balZ"]').inner_text() == "6 = 7 − 1 ✓"
        lab.locator(".sim-card").screenshot(path=str(SHOTS / "FJ02-beta.png"))

        lab.locator('[data-start="Co60"]').click()
        assert "⁶⁰₂₇Co* → ⁶⁰₂₇Co + γ" in lab.locator('[data-result="eq"]').inner_text()
        assert lab.locator('[data-result="balA"]').inner_text() == "60 = 60 + 0 ✓"
        assert lab.locator('[data-result="balZ"]').inner_text() == "27 = 27 + 0 ✓"

        check_mode_and_theme(page, lab, "FJ02", save_antracyt=False)

        # ── Mobile 390×844 bez przewijania poziomego ──
        mobile = browser.new_page(viewport={"width": 390, "height": 844}, offline=True)
        mobile.on("pageerror", lambda e: errors.append(str(e)))
        mobile.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        mobile.goto(URI + "#termodynamika")
        mobile.locator("#part-tabs button").first.wait_for()
        for code in ("03", "D3", "E1", "P4", "MG01", "FJ02"):
            mlab = open_topic(mobile, code)
            page_wait = 80
            mobile.wait_for_timeout(page_wait)
            overflow = mobile.evaluate("document.documentElement.scrollWidth - window.innerWidth")
            assert overflow <= 0, f"{code}: horizontal overflow {overflow}px"
            mlab.locator(".sim-card").screenshot(path=str(SHOTS / f"{code}-mobile.png"))

        assert not errors, errors
        browser.close()
        print("OK sims pack 4: 03, D3, E1, P4, MG01, FJ02 (przypadki kontrolne, Animacja|Statyczna, Pauza/Wznów, motywy, mobile 390x844, 0 błędów JS)")


if __name__ == "__main__":
    main()
