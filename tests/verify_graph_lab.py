# Wykresy CKE: 6 doświadczeń, losowanie serii, dopasowanie prostej 6/6, ocena 4/4 pkt, pułapki CKE, obwiednia i telefon 390px
import re
from os import environ
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
target = (root / "index.html").as_uri()
edge = Path("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe")
browser_path = environ.get("FIZLOGOS_BROWSER") or (str(edge) if edge.exists() else None)
shots = environ.get("FIZLOGOS_SHOTS")

def parse_pl(s):
    return float(s.strip().replace(",", ".").replace("−", "-"))

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=browser_path, headless=True)
    page = browser.new_page(viewport={"width": 1390, "height": 900}, offline=True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(target + "#prad")
    page.locator("#part-tabs button").first.wait_for()

    page.locator("#trainer-open").click()
    dlg = page.locator("#trainer")
    assert dlg.is_visible()
    dlg.locator('[role="tab"][data-tr-tab="graph"]').click()
    gl = dlg.locator("#graph-lab-root")
    assert gl.is_visible()

    # 1. Wszystkie 6 doświadczeń działają i rysują 6 prostokątów niepewności
    scenarios = ["pendulum", "spring", "cell", "photo", "snell", "wire"]
    for sid in scenarios:
        gl.locator(f'[data-gl-sc="{sid}"]').click()
        assert gl.locator(".gl-svg [data-gl-rect]").count() == 6, sid
        assert gl.locator(".gl-table tbody tr").count() == 6, sid

    # 2. Losowanie nowej serii danych zmienia wartości w tabeli
    gl.locator('[data-gl-sc="pendulum"]').click()
    t1 = gl.locator(".gl-table tbody").inner_text()
    gl.locator("[data-gl-new]").click()
    t2 = gl.locator(".gl-table tbody").inner_text()
    # Zabezpieczenie na wypadek identycznego zaokrąglenia przy pierwszym losowaniu
    if t1 == t2:
        gl.locator("[data-gl-new]").click()
        t2 = gl.locator(".gl-table tbody").inner_text()
    assert t1 != t2

    # 3. Pułapka jednostek cm -> m w sprężynie
    gl.locator('[data-gl-sc="spring"]').click()
    # przed próbą nie ma podglądu dopasowania
    assert gl.locator("[data-gl-autofit]").count() == 0
    gl.locator("[data-gl-giveup]").click()
    gl.locator("[data-gl-autofit]").click()
    assert gl.locator("[data-gl-hit-count]").inner_text().strip() == "6 / 6"
    tri_txt = gl.locator("[data-gl-tri-readout]").inner_text()
    num_re = r"([−-]?\d+(?:,\d+)?)"
    m_dx = re.search(rf"Δx\s*=\s*{num_re}", tri_txt)
    m_dy = re.search(rf"Δy\s*=\s*{num_re}", tri_txt)
    a_spring = parse_pl(m_dy.group(1)) / parse_pl(m_dx.group(1))
    gl.locator('[data-gl-field="a"]').fill(f"{a_spring:.3f}".replace(".", ","))
    # Świadomie wpisujemy wartość w N/cm zamiast N/m
    gl.locator('[data-gl-field="val"]').fill(f"{a_spring:.3f}".replace(".", ","))
    gl.locator('[data-gl-field="unc"]').fill("3,0")
    gl.locator("[data-gl-check]").click()
    assert "pomnóż a przez 100" in gl.locator(".gl-trap").inner_text()

    # 4. Pełne 4/4 pkt na charakterystyce ogniwa U(I) wyłącznie z odczytu na wykresie
    gl.locator('[data-gl-sc="cell"]').click()
    # przed próbą nie ma podglądu dopasowania
    assert gl.locator("[data-gl-autofit]").count() == 0
    gl.locator("[data-gl-giveup]").click()
    gl.locator("[data-gl-autofit]").click()
    assert gl.locator("[data-gl-hit-count]").inner_text().strip() == "6 / 6"
    assert gl.locator("[data-gl-hit-count]").get_attribute("data-ok") == "true"

    # Najpierw sprawdzamy pułapkę znaku (dodatnie a)
    readout = gl.locator("[data-gl-tri-readout]").inner_text()
    m_ab = re.search(rf"A\s*=\s*\({num_re};\s*{num_re}\).*?Δx\s*=\s*{num_re}.*?Δy\s*=\s*{num_re}", readout)
    assert m_ab, readout
    xA, yA, dx, dy = map(parse_pl, m_ab.groups())
    a_cell = dy / dx
    rw_cell = -a_cell
    eps_cell = yA - a_cell * xA
    assert a_cell < 0 and rw_cell > 0

    gl.locator('[data-gl-field="a"]').fill(f"{abs(a_cell):.2f}".replace(".", ","))
    gl.locator('[data-gl-field="val"]').fill(f"{rw_cell:.2f}".replace(".", ","))
    gl.locator('[data-gl-field="unc"]').fill(f"{eps_cell:.2f}".replace(".", ","))
    gl.locator("[data-gl-check]").click()
    assert "Znak nachylenia" in gl.locator(".gl-trap").inner_text()

    # Teraz poprawiamy znak i zdobywamy 4 / 4 pkt + włączamy obwiednie skrajne
    gl.locator('[data-gl-field="a"]').fill(f"{a_cell:.2f}".replace(".", ","))
    gl.locator("[data-gl-check]").click()
    assert "4 / 4 pkt" in gl.locator(".gl-feedback").inner_text()
    gl.locator("[data-gl-env-toggle]").check()
    assert gl.locator(".gl-svg [data-gl-ols]").count() == 1
    assert gl.locator(".gl-svg [data-gl-emax]").count() == 1
    assert gl.locator(".gl-svg [data-gl-emin]").count() == 1
    if shots:
        page.screenshot(path=f"{shots}/graph-lab-desktop.png")

    # 5. Sprawdź ruch suwaka y1 (zmienia prostą i liczbę trafień)
    gl.locator('[data-gl-slider="y1"]').fill("0")
    gl.locator('[data-gl-slider="y1"]').dispatch_event("input")
    assert gl.locator("[data-gl-hit-count]").inner_text().strip() != "6 / 6"

    dlg.locator("[data-tr-close]").click()

    # 6. Widok mobilny 390x844
    mobile = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, offline=True)
    mobile.on("pageerror", lambda e: errors.append(str(e)))
    mobile.goto(target + "#prad")
    mobile.locator("#part-tabs button").first.wait_for()
    mobile.locator("#trainer-open").click()
    mdlg = mobile.locator("#trainer")
    mdlg.locator('[role="tab"][data-tr-tab="graph"]').click()
    assert mdlg.locator(".tr-tabs").evaluate("e => e.scrollWidth <= e.clientWidth + 1")
    assert mdlg.locator(".tr-body").evaluate("e => e.scrollWidth <= e.clientWidth + 1")
    assert mdlg.locator("#graph-lab-root").evaluate("e => e.scrollWidth <= e.clientWidth + 1")
    mdlg.locator('[data-gl-sc="photo"]').click()
    # przed próbą nie ma podglądu dopasowania
    assert mdlg.locator("[data-gl-autofit]").count() == 0
    mdlg.locator("[data-gl-giveup]").click()
    mdlg.locator("[data-gl-autofit]").click()
    assert mdlg.locator("[data-gl-hit-count]").inner_text().strip() == "6 / 6"
    if shots:
        mobile.screenshot(path=f"{shots}/graph-lab-mobile.png")

    assert not errors, errors
    print("OK graph-lab: 6 doświadczeń, losowanie, pułapki CKE, 4/4 pkt z odczytu, obwiednia skrajna i telefon 390px")
    browser.close()
