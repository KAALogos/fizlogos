# Karta wzorów CKE: wzory działu, wyszukiwanie, cała karta, opisy symboli (ukryte w trybie egzaminu), telefon
from os import environ
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
target = (root / "fizLOGOS-termodynamika.html").as_uri()
edge = Path("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe")
browser_path = environ.get("FIZLOGOS_BROWSER") or (str(edge) if edge.exists() else None)
shots = environ.get("FIZLOGOS_SHOTS")

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=browser_path, headless=True)
    page = browser.new_page(viewport={"width": 1390, "height": 900})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(target + "#prad"); page.locator("#part-tabs button").first.wait_for()
    n_karta, n_stale = page.evaluate("[KARTA.length, STALE.length]")
    assert n_karta == 121 and n_stale == 30, (n_karta, n_stale)
    assert page.evaluate("new Set(KARTA.map(r=>r[0])).size") == n_karta
    slugs = page.evaluate("SECTIONS.map(s=>s.slug)")
    assert page.evaluate("KARTA.every(r=>r[2].split(' ').every(s=>SECTIONS.some(x=>x.slug===s)))")
    for slug in slugs:
        assert page.evaluate(f"KARTA.some(r=>r[2].split(' ').includes('{slug}'))"), slug
    page.locator("#formulas-open").click()
    dlg = page.locator("#formulas")
    assert dlg.is_visible() and "VIII. Prąd elektryczny" in page.locator("#formulas-title").inner_text()
    n_prad = page.evaluate("KARTA.filter(r=>r[2].split(' ').includes('prad')).length+STALE.filter(r=>r[2].split(' ').includes('prad')).length")
    assert dlg.locator(".formula").count() == n_prad, n_prad
    assert page.evaluate("KARTA.every(r=>KARTA_OPISY[r[0]])")
    assert "ℰ = U + IR" in dlg.inner_text() and "Kinematyka" not in dlg.locator("h3").all_inner_texts()
    if shots: page.screenshot(path=f"{shots}/wzory-prad.png")
    page.locator("#formulas-q").fill("moc")
    names = dlg.locator(".f-name").all_inner_texts()
    assert "moc" in names and any(n.startswith("moc prądu") for n in names) and not any("wzmocnienia" in n for n in names), names
    page.locator("#formulas-q").fill("R_w")
    assert any("siły elektromotorycznej" in n for n in dlg.locator(".f-name").all_inner_texts())
    page.locator("#formulas-q").fill("xyzq")
    assert dlg.locator(".f-empty").is_visible()
    page.locator("#formulas-q").fill("")
    dlg.locator('.formulas-scope [data-scope="all"]').click()
    assert dlg.locator(".formula").count() == n_karta + n_stale
    assert dlg.locator(".vec").count() > 10
    page.locator("[data-formulas-close]").click()
    assert not dlg.is_visible()
    # opisy symboli: rozwijane w trybie nauki, ukryte w trybie egzaminu
    page.locator("#formulas-open").click()
    item = dlg.locator('[data-formula="p-sem"]')
    item.locator("summary").click()
    assert item.locator(".f-symbols").is_visible() and "opór wewnętrzny źródła" in item.inner_text() and "Kiedy stosować" in item.inner_text()
    if shots: page.screenshot(path=f"{shots}/wzory-opis.png")
    page.locator("[data-formulas-close]").click()
    page.locator("#mode").click()
    page.locator("#formulas-open").click()
    assert dlg.locator('[data-formula="p-sem"] details').count() == 0 and dlg.is_visible()
    page.locator("[data-formulas-close]").click(); page.locator("#mode").click()
    mobile = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
    mobile.goto(target + "#grawitacja"); mobile.locator("#part-tabs button").first.wait_for()
    mobile.locator("#formulas-open").click()
    mdlg = mobile.locator("#formulas")
    assert mdlg.evaluate("e=>e.scrollWidth<=e.clientWidth+1 && e.getBoundingClientRect().width<=391")
    assert mobile.locator("#formulas-list").evaluate("e=>e.scrollWidth<=e.clientWidth+1")
    if shots: mobile.screenshot(path=f"{shots}/wzory-tel.png")
    assert not errors, errors
    print(f"OK karta wzorów: {n_karta} wzorów i {n_stale} stałych, wszystkie działy, wyszukiwanie, tryb egzaminu, telefon")
    browser.close()
