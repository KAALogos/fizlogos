from os import environ
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
URI = (ROOT / "index.html").as_uri()
EDGE = Path("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe")
BROWSER = environ.get("FIZLOGOS_BROWSER") or (str(EDGE) if EDGE.exists() else None)
SHOTS = Path(environ["FIZLOGOS_SHOTS"]) if environ.get("FIZLOGOS_SHOTS") else None

if SHOTS:
    SHOTS.mkdir(parents=True, exist_ok=True)


def open_topic(page, code):
    page.evaluate(
        "code => goTo(bundles.findIndex(b => b.code === code), 'theory', {scroll:false})",
        code,
    )
    lab = page.locator("#sim-lab")
    lab.wait_for(state="visible")
    lab.locator("canvas").scroll_into_view_if_needed()
    return lab


def check_mode_and_theme(page, lab, code):
    # Przełącznik Animacja | Statyczna
    stat_btn = lab.get_by_role("button", name="Statyczna")
    anim_btn = lab.get_by_role("button", name="Animacja")
    play_btn = lab.locator('[data-action="play"]')
    stat_btn.click()
    assert stat_btn.get_attribute("aria-pressed") == "true"
    assert anim_btn.get_attribute("aria-pressed") == "false"
    assert play_btn.is_disabled()
    if SHOTS:
        lab.locator(".sim-card").screenshot(path=str(SHOTS / f"{code}-static-light.png"))

    anim_btn.click()
    assert anim_btn.get_attribute("aria-pressed") == "true"
    assert not play_btn.is_disabled()

    # Pauza / Wznów
    play_btn.click()
    assert play_btn.inner_text().strip() == "Wznów"
    play_btn.click()
    assert play_btn.inner_text().strip() == "Pauza"

    # Motyw laboratorium
    page.locator('[data-theme-pick="laboratorium"]').click()
    assert page.locator("html").get_attribute("data-theme") == "laboratorium"
    page.wait_for_timeout(80)

    # Motyw antracyt
    page.locator('[data-theme-pick="antracyt"]').click()
    assert page.locator("html").get_attribute("data-theme") == "antracyt"
    page.wait_for_timeout(120)
    if SHOTS:
        lab.locator(".sim-card").screenshot(path=str(SHOTS / f"{code}-antracyt.png"))

    # Powrót do motywu monografia
    page.locator('[data-theme-pick="monografia"]').click()
    assert page.locator("html").get_attribute("data-theme") == "monografia"
    page.wait_for_timeout(80)

    # Ukrywanie w trybie egzaminu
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
        page.goto(URI + "#mechanika")
        page.locator("#part-tabs button").first.wait_for()

        # 1. M5 — Ciśnienie hydrostatyczne i siła wyporu
        lab = open_topic(page, "M5")
        assert lab.locator('[data-result="sub"]').inner_text() == "60%", lab.locator('[data-result="sub"]').inner_text()
        assert lab.locator('[data-result="fg"]').inner_text() == lab.locator('[data-result="fw"]').inner_text()
        assert lab.locator('[data-result="n"]').inner_text() == "0,00 N"
        assert lab.locator('[data-result="state"]').inner_text() == "pływa częściowo"
        if SHOTS:
            lab.locator(".sim-card").screenshot(path=str(SHOTS / "M5-wood.png"))

        # Lód 920 / woda
        lab.locator('[data-preset="ice"]').click()
        assert lab.locator('[data-result="sub"]').inner_text() == "92%"
        assert lab.locator('[data-result="state"]').inner_text() == "pływa częściowo"

        # Stal 2000 / woda -> 100%, tonie
        lab.locator('[data-preset="steel"]').click()
        assert lab.locator('[data-result="sub"]').inner_text() == "100%"
        assert lab.locator('[data-result="state"]').inner_text() == "tonie (spoczywa na dnie)"
        assert lab.locator('[data-result="fg"]').inner_text() == "39,24 N"
        assert lab.locator('[data-result="fw"]').inner_text() == "19,62 N"
        assert lab.locator('[data-result="n"]').inner_text() == "19,62 N"
        if SHOTS:
            lab.locator(".sim-card").screenshot(path=str(SHOTS / "M5-steel.png"))

        # Słona woda 1030 -> zawieszone w cieczy
        lab.locator('[data-preset="salt"]').click()
        assert lab.locator('[data-result="sub"]').inner_text() == "100%"
        assert lab.locator('[data-result="state"]').inner_text() == "zawieszone w cieczy"
        assert lab.locator('[data-result="n"]').inner_text() == "0,00 N"

        check_mode_and_theme(page, lab, "M5")
        lab.get_by_role("button", name="Od początku").click()
        assert lab.locator('[data-result="sub"]').inner_text() == "60%"

        # 2. G1 — Orbity kołowe i prędkości kosmiczne
        lab = open_topic(page, "G1")
        assert lab.locator('[data-result="v1"]').inner_text() == "7,91 km/s", lab.locator('[data-result="v1"]').inner_text()
        assert lab.locator('[data-result="v2"]').inner_text() == "11,19 km/s", lab.locator('[data-result="v2"]').inner_text()
        assert "koło" in lab.locator('[data-result="shape"]').inner_text()
        if SHOTS:
            lab.locator(".sim-card").screenshot(path=str(SHOTS / "G1-circle.png"))

        lab.locator('[data-preset="ellipse"]').click()
        assert "elipsa" in lab.locator('[data-result="shape"]').inner_text()
        if SHOTS:
            lab.locator(".sim-card").screenshot(path=str(SHOTS / "G1-ellipse.png"))

        lab.locator('[data-preset="escape-edge"]').click()
        assert "parabola" in lab.locator('[data-result="shape"]').inner_text()
        assert lab.locator('[data-result="eps"]').inner_text() == "0,00 MJ/kg", lab.locator('[data-result="eps"]').inner_text()

        lab.locator('[data-preset="escape"]').click()
        assert "hiperbola" in lab.locator('[data-result="shape"]').inner_text()

        check_mode_and_theme(page, lab, "G1")
        lab.get_by_role("button", name="Od początku").click()
        assert lab.locator('[data-result="v1"]').inner_text() == "7,91 km/s"

        # 3. FO01 — Efekt Dopplera
        lab = open_topic(page, "FO01")
        assert lab.locator('[data-result="fFront"]').inner_text() == "800 Hz", lab.locator('[data-result="fFront"]').inner_text()
        assert lab.locator('[data-result="fBack"]').inner_text() == "267 Hz", lab.locator('[data-result="fBack"]').inner_text()
        assert lab.locator('[data-result="lFront"]').inner_text() == "0,50"
        assert lab.locator('[data-result="lBack"]').inner_text() == "1,50"
        if SHOTS:
            lab.locator(".sim-card").screenshot(path=str(SHOTS / "FO01-fast.png"))

        lab.locator('[data-preset="still"]').click()
        assert lab.locator('[data-result="fFront"]').inner_text() == "400 Hz"
        assert lab.locator('[data-result="fBack"]').inner_text() == "400 Hz"

        lab.locator('[data-preset="near"]').click()
        assert lab.locator('[data-result="fFront"]').inner_text() == "2000 Hz"
        assert lab.locator('[data-result="fBack"]').inner_text() == "222 Hz"
        if SHOTS:
            lab.locator(".sim-card").screenshot(path=str(SHOTS / "FO01-near.png"))

        check_mode_and_theme(page, lab, "FO01")
        lab.get_by_role("button", name="Od początku").click()
        assert lab.locator('[data-result="fFront"]').inner_text() == "800 Hz"

        # 4. P1 — Prawa Kirchhoffa i obwód szeregowo-równoległy
        lab = open_topic(page, "P1")
        assert lab.locator('[data-result="rz"]').inner_text() == "6,00 Ω", lab.locator('[data-result="rz"]').inner_text()
        assert lab.locator('[data-result="i"]').inner_text() == "2,00 A", lab.locator('[data-result="i"]').inner_text()
        assert lab.locator('[data-result="i23"]').inner_text() == "1,00 / 1,00 A", lab.locator('[data-result="i23"]').inner_text()
        assert lab.locator('[data-result="u123"]').inner_text() == "8,0 / 4,0 V", lab.locator('[data-result="u123"]').inner_text()
        assert lab.locator('[data-result="pz"]').inner_text() == "24,0 W", lab.locator('[data-result="pz"]').inner_text()
        if SHOTS:
            lab.locator(".sim-card").screenshot(path=str(SHOTS / "P1-sym.png"))

        lab.locator('[data-preset="asym"]').click()
        assert lab.locator('[data-result="rz"]').inner_text() == "4,00 Ω", lab.locator('[data-result="rz"]').inner_text()
        assert lab.locator('[data-result="i"]').inner_text() == "3,00 A"
        assert lab.locator('[data-result="i23"]').inner_text() == "1,00 / 2,00 A"

        lab.locator('[data-preset="dom"]').click()
        assert lab.locator('[data-result="rz"]').inner_text() == "3,80 Ω"
        if SHOTS:
            lab.locator(".sim-card").screenshot(path=str(SHOTS / "P1-dom.png"))

        check_mode_and_theme(page, lab, "P1")
        lab.get_by_role("button", name="Od początku").click()
        assert lab.locator('[data-result="rz"]').inner_text() == "6,00 Ω"

        # 5. FJ04 — Rozszczepienie i synteza jądrowa
        lab = open_topic(page, "FJ04")
        assert lab.locator('[data-result="az"]').inner_text() == "A = 236 · Z = 92"
        assert lab.locator('[data-result="dm"]').inner_text() == "0,1860 u"
        assert lab.locator('[data-result="q"]').inner_text() == "173,3 MeV"
        assert lab.locator('[data-result="perN"]').inner_text() == "0,73 MeV/nukl."
        if SHOTS:
            lab.locator(".sim-card").screenshot(path=str(SHOTS / "FJ04-fission.png"))

        lab.locator('[data-rxn="fusion"]').click()
        assert lab.locator('[data-result="az"]').inner_text() == "A = 5 · Z = 2"
        assert lab.locator('[data-result="dm"]').inner_text() == "0,0189 u"
        assert lab.locator('[data-result="q"]').inner_text() == "17,6 MeV"
        assert lab.locator('[data-result="perN"]').inner_text() == "3,52 MeV/nukl."
        if SHOTS:
            lab.locator(".sim-card").screenshot(path=str(SHOTS / "FJ04-fusion.png"))

        check_mode_and_theme(page, lab, "FJ04")
        lab.get_by_role("button", name="Od początku").click()
        assert lab.locator('[data-result="az"]').inner_text() == "A = 236 · Z = 92"

        # Widok mobilny bez poziomego przewijania
        mobile = browser.new_page(viewport={"width": 390, "height": 844}, offline=True)
        mobile.on("pageerror", lambda e: errors.append(str(e)))
        mobile.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        mobile.goto(URI + "#mechanika")
        mobile.locator("#part-tabs button").first.wait_for()
        for code in ("M5", "G1", "FO01", "P1", "FJ04"):
            mlab = open_topic(mobile, code)
            overflow = mobile.evaluate("document.documentElement.scrollWidth - window.innerWidth")
            assert overflow <= 0, f"{code}: horizontal overflow {overflow}px"
            if SHOTS:
                mlab.locator(".sim-card").screenshot(path=str(SHOTS / f"{code}-mobile.png"))

        assert not errors, errors
        browser.close()
        print("OK sims pack 3: M5, G1, FO01, P1, FJ04 (przypadki kontrolne, Animacja|Statyczna, Pauza/Wznów, motywy, mobile 390x844, 0 błędów JS)")


if __name__ == "__main__":
    main()
