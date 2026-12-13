# Znaczki stanu: ✓ tylko za poprawny wynik, ✗ za błędny; jedna lista działów; kroki na telefonie bez przewijania w bok
from os import environ
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
target = (root / "index.html").as_uri()
edge = Path("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe")
browser_path = environ.get("FIZLOGOS_BROWSER") or (str(edge) if edge.exists() else None)

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=browser_path, headless=True)
    page = browser.new_page(viewport={"width": 1390, "height": 900})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(target + "#prad"); page.locator("#part-tabs button").first.wait_for()
    assert not page.locator("#sections").is_visible()
    assert page.locator("#toc .toc-sections button").count() == 12
    t = page.evaluate("topicsIn('Prąd elektryczny')[0]")
    page.evaluate(f"goTo({t},'cke2',{{scroll:false}})")
    panel = page.locator('.panel[data-side="cke2"]')
    panel.locator('[data-value="0"]').fill("10"); panel.locator('[data-action="check"]').click()
    assert panel.locator(".task-nav .done.is-bad").count() == 1
    tab = page.locator('#part-tabs [data-part="cke2"]')
    assert tab.get_attribute("data-done") == "bad" and "1 do poprawy" in tab.inner_text()
    sub = page.locator(f'#toc [data-toc-go="{t}:cke2"][data-subtask="0"]')
    assert sub.locator(".is-bad").count() == 1 and sub.locator(".is-ok").count() == 0, sub.inner_html()
    panel.locator('[data-value="0"]').fill("1,67"); panel.locator('[data-action="check"]').click()
    assert panel.locator(".task-nav .done.is-ok").count() == 1
    assert tab.get_attribute("data-done") == "true" and "do poprawy" not in tab.inner_text()
    mobile = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
    mobile.goto(target + "#prad"); mobile.locator("#part-tabs button").first.wait_for()
    tabs = mobile.locator("#part-tabs")
    assert tabs.evaluate("e=>e.scrollWidth<=e.clientWidth+1")
    for b in tabs.locator("button").all():
        box = b.bounding_box(); assert box["x"] >= 0 and box["x"] + box["width"] <= 391, box
    mobile.locator("[data-open-sections]").click()
    assert mobile.locator("#toc").evaluate("e=>e.classList.contains('open')")
    mobile.locator("#toc .toc-sections button").first.wait_for(state="visible", timeout=5000)
    assert mobile.locator("#toc .toc-sections button").first.is_visible()
    mobile.locator("#toc .toc-sections [data-section-go='Drgania']").click()
    assert mobile.locator("#section-title").inner_text() == "Drgania"
    assert not errors, errors
    print("OK statusy: ✓/✗ według wyniku, jedna lista działów, kroki na telefonie bez przewijania")
    browser.close()
