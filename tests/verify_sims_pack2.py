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

        # 1. M2 — Równia pochyła i tarcie
        lab = open_topic(page, "M2")
        assert lab.locator('[data-result="a"]').inner_text() == "4,91 m/s²", lab.locator('[data-result="a"]').inner_text()
        assert lab.locator('[data-result="state"]').inner_text() == "zsuw (kinetyczne)"
        if SHOTS:
            lab.locator(".sim-card").screenshot(path=str(SHOTS / "M2-smooth.png"))

        # Przypadek kontrolny: α = 20°, μ = 0,50 -> spoczynek, a = 0, T = Fs
        lab.locator('[data-preset="rest"]').click()
        assert lab.locator('[data-result="a"]').inner_text() == "0,00 m/s²"
        assert lab.locator('[data-result="state"]').inner_text() == "spoczynek (statyczne)"
        fs_txt = lab.locator('[data-result="fs"]').inner_text()
        t_txt = lab.locator('[data-result="t"]').inner_text()
        assert t_txt.startswith(fs_txt.replace(" N", " /")), (fs_txt, t_txt)
        if SHOTS:
            lab.locator(".sim-card").screenshot(path=str(SHOTS / "M2-rest.png"))

        # Zsuw z tarciem i reset
        lab.locator('[data-preset="slide"]').click()
        assert lab.locator('[data-result="state"]').inner_text() == "zsuw (kinetyczne)"
        check_mode_and_theme(page, lab, "M2")
        lab.get_by_role("button", name="Od początku").click()
        assert lab.locator('[data-result="a"]').inner_text() == "4,91 m/s²"

        # 2. FO02 — Załamanie światła i całkowite wewnętrzne odbicie
        lab = open_topic(page, "FO02")
        assert lab.locator('[data-result="beta"]').inner_text() == "19,5°", lab.locator('[data-result="beta"]').inner_text()
        assert lab.locator('[data-result="crit"]').inner_text() == "brak (n₁ ≤ n₂)"
        if SHOTS:
            lab.locator(".sim-card").screenshot(path=str(SHOTS / "FO02-air-glass.png"))

        # Szkło -> powietrze, kąt 45° -> CWO, α_gr = 41,8°
        lab.locator('[data-preset="tir"]').click()
        assert lab.locator('[data-result="crit"]').inner_text() == "41,8°", lab.locator('[data-result="crit"]').inner_text()
        assert "brak" in lab.locator('[data-result="beta"]').inner_text()
        assert "całkowite wewn. odbicie" in lab.locator('[data-result="state"]').inner_text()
        assert lab.locator('[data-result="refl"]').inner_text() == "100%"
        if SHOTS:
            lab.locator(".sim-card").screenshot(path=str(SHOTS / "FO02-tir.png"))

        # Szybki przycisk ośrodka n1 = woda (1,33)
        lab.locator('[data-n1="1.33"]').click()
        assert lab.locator('[data-value="n1"]').inner_text() == "1,33"
        check_mode_and_theme(page, lab, "FO02")
        lab.get_by_role("button", name="Od początku").click()
        assert lab.locator('[data-result="beta"]').inner_text() == "19,5°"

        # 3. FA01 — Widmo wodoru (model Bohra)
        lab = open_topic(page, "FA01")
        assert lab.locator('[data-result="type"]').inner_text() == "emisja fotonu"
        assert lab.locator('[data-result="de"]').inner_text() == "1,89 eV", lab.locator('[data-result="de"]').inner_text()
        assert lab.locator('[data-result="lambda"]').inner_text() == "656 nm", lab.locator('[data-result="lambda"]').inner_text()
        assert "Balmera" in lab.locator('[data-result="series"]').inner_text()
        if SHOTS:
            lab.locator(".sim-card").screenshot(path=str(SHOTS / "FA01-Ha.png"))

        # Hβ: 4 -> 2
        lab.locator('[data-preset="hb"]').click()
        assert lab.locator('[data-result="de"]').inner_text() == "2,55 eV", lab.locator('[data-result="de"]').inner_text()
        assert lab.locator('[data-result="lambda"]').inner_text() == "486 nm", lab.locator('[data-result="lambda"]').inner_text()
        if SHOTS:
            lab.locator(".sim-card").screenshot(path=str(SHOTS / "FA01-Hb.png"))

        # Lyman: 2 -> 1
        lab.locator('[data-preset="ly"]').click()
        assert "Lymana" in lab.locator('[data-result="series"]').inner_text()

        # Absorpcja: 2 -> 3
        lab.locator('[data-preset="abs"]').click()
        assert lab.locator('[data-result="type"]').inner_text() == "absorpcja fotonu"
        assert lab.locator('[data-result="de"]').inner_text() == "1,89 eV"
        check_mode_and_theme(page, lab, "FA01")
        lab.get_by_role("button", name="Od początku").click()
        assert lab.locator('[data-result="lambda"]').inner_text() == "656 nm"

        # Widok mobilny bez poziomego przewijania
        mobile = browser.new_page(viewport={"width": 390, "height": 844}, offline=True)
        mobile.on("pageerror", lambda e: errors.append(str(e)))
        mobile.goto(URI + "#mechanika")
        mobile.locator("#part-tabs button").first.wait_for()
        for code in ("M2", "FO02", "FA01"):
            mlab = open_topic(mobile, code)
            assert mobile.evaluate("document.documentElement.scrollWidth === window.innerWidth"), code
            if SHOTS:
                mlab.locator(".sim-card").screenshot(path=str(SHOTS / f"{code}-mobile.png"))

        assert not errors, errors
        browser.close()
        print("OK sims pack 2: M2, FO02, FA01 (przypadki kontrolne, Animacja|Statyczna, antracyt, mobile, brak błędów JS)")


if __name__ == "__main__":
    main()
