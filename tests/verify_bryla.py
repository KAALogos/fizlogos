from os import environ
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
target = (root / "index.html").as_uri()
edge = Path("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe")
browser_path = environ.get("FIZLOGOS_BROWSER") or (str(edge) if edge.exists() else None)
shots = environ.get("FIZLOGOS_SHOTS")

# CKE keys by subtask. Numeric values for the two formula exercises and the
# irrational ratio are independent checks of the app's numerical prompts.
CKE_ANSWERS = {
    ("B1", "cke"): [("A", "1"), ("1,75",)],                    # January 2026, pp. 13–14
    ("B2", "cke"): [("A",), ("4,905",)],                      # May 2026, pp. 15–20
    ("B2", "cke2"): [("B",), ("0,12",)],                      # Informator, pp. 25–27
    ("B3", "cke"): [("C",), ("3,724",), ("9/10",)],           # June 2025, pp. 8–9
    ("B3", "cke2"): [("A",), ("D",), ("F", "F"), None, ("0,17",)],  # June 2026, pp. 11–14
    ("B3", "cke3"): [(5, "3,5"), ("1/3",)],                   # December 2024, pp. 10–14
    ("B3", "cke4"): [("P", "P", "F"), ("5/9",)],              # May 2025, pp. 11–14
}

# Results calculated from the original exercise statements.
OWN_ANSWERS = {
    "B1": [(700,), (175, 325), (325, 175)],
    "B2": [("7,848",), (2, 10), ("47,24",)],
    "B3": [(2, 4), (10, 3), (56, "1,6")],
}

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=browser_path, headless=True)
    page = browser.new_page(viewport={"width": 1390, "height": 1024}, offline=True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(target + "#bryla")
    page.locator("#part-tabs button").first.wait_for()
    assert page.title() == "fizLOGOS · Bryła sztywna", page.title()
    assert page.locator("#section-title").inner_text() == "Bryła sztywna"
    assert page.locator("#toc .toc-sections button").count() == 12
    total = page.evaluate("ORDER.filter(t=>sectionOf(t)==='Bryła sztywna').reduce((n,t)=>n+sidesOf(bundles[t]).filter(s=>!bundles[t][s].book).reduce((m,s)=>m+bundles[t][s].tasks.length,0),0)")  # bez kroku „Zbiór 2015” (sprawdza go verify_zbior_cke.py)
    zb = page.evaluate("ORDER.filter(t=>sectionOf(t)==='Bryła sztywna').reduce((n,t)=>n+sidesOf(bundles[t]).filter(s=>bundles[t][s].book).reduce((m,s)=>m+bundles[t][s].tasks.length,0),0)")
    assert total == 27, total
    assert page.locator("#progress").inner_text() == f"0 / {total + zb} oddanych", page.locator("#progress").inner_text()
    toc = page.locator("#toc .toc-topics > li")
    assert toc.count() == 3
    if shots: page.screenshot(path=f"{shots}/bryla-start.png", full_page=True)
    topics = page.evaluate("ORDER.filter(t=>sectionOf(t)==='Bryła sztywna')")
    checked = 0
    official_checked = 0
    for t in topics:
        code = page.evaluate(f"bundles[{t}].code")
        sides = page.evaluate(f"sidesOf(bundles[{t}]).filter(s=>!bundles[{t}][s].book)")
        for side in sides:
            page.evaluate(f"goTo({t},'{side}',{{scroll:false}})")
            n = page.evaluate(f"bundles[{t}]['{side}'].tasks.length")
            answers = OWN_ANSWERS[code] if side == "own" else CKE_ANSWERS[code, side]
            assert len(answers) == n, (code, side, n)
            info = page.locator(f'#part-tabs [data-part="{side}"] small').inner_text()
            assert info == f"0/{n} sprawdzone", info
            for j, values in enumerate(answers):
                page.evaluate(f"state.tabs['{t}-{side}']={j};update()")
                task = page.evaluate(f"bundles[{t}]['{side}'].tasks[{j}]")
                panel = page.locator(f'.panel[data-side="{side}"]')
                if task.get("correct"):
                    assert values is not None and len(values) == len(task["correct"]), (code, side, j)
                    for i, ch in enumerate(values):
                        panel.locator(f'input[name="{side}-{i}"][value="{ch}"]').check()
                    if (code, side, j) == ("B2", "cke2", 0):
                        panel.locator("[data-note]").fill("0,981 N·m < 1,1772 N·m, więc m₁ się wznosi.")
                elif task["fields"]:
                    assert values is not None and len(values) == len(task["fields"]), (code, side, j)
                    for i, value in enumerate(values):
                        panel.locator(f'[data-value="{i}"]').fill(str(value))
                else:
                    assert values is None, (code, side, j)
                    panel.locator("[data-note]").fill("Opis rozwiązania.")
                if task.get("drawing"):
                    assert panel.locator(".sketch canvas").count() == 1
                panel.locator('[data-action="check"]').click()
                msg = panel.locator("[data-message]").inner_text()
                if (code, side, j) == ("B2", "cke2", 0):
                    assert "1/1 poprawnych wskazań. Punkty zależą też od uzasadnienia." in msg, msg
                    assert panel.locator("[data-note]").input_value().endswith("m₁ się wznosi.")
                    panel.locator(".solution summary").click()
                    assert panel.locator("[data-method]").count() == 2
                elif task.get("correct"):
                    assert f"{task['max']}/{task['max']} pkt" in msg, (t, side, j, msg)
                elif task["fields"]:
                    k = len(task["fields"])
                    assert f"{k}/{k} poprawnych" in msg, (t, side, j, msg)
                else:
                    assert "Uzasadnienie zapisane" in msg, msg
                checked += 1
                if side != "own":
                    official_checked += 1
            if shots:
                page.evaluate(f"state.tabs['{t}-{side}']=0;update()")
                page.screenshot(path=f"{shots}/bryla-{t}-{side}.png", full_page=True)
    assert checked == total, checked
    assert official_checked == 18, official_checked
    assert page.locator("#progress").inner_text() == f"{total} / {total + zb} oddanych"
    page.evaluate("goTo(11,'cke3',{scroll:false});state.tabs['11-cke3']=0;update()")
    panel = page.locator('.panel[data-side="cke3"]')
    for speed, correct in (("3,54", True), ("3,536", True), ("3,4", False), ("3,6", False)):
        panel.locator('[data-value="1"]').fill(speed)
        panel.locator('[data-action="check"]').click()
        msg = panel.locator("[data-message]").inner_text()
        assert ("2/2 poprawnych" in msg) == correct, (speed, msg)
    # common errors and figures
    page.evaluate("goTo(11,'cke',{scroll:false});state.tabs['11-cke']=1;update()")
    panel = page.locator('.panel[data-side="cke"]')
    panel.locator('[data-value="0"]').fill("3,14")
    panel.locator('[data-action="check"]').click()
    assert "πR" in panel.locator("[data-message]").inner_text(), panel.locator("[data-message]").inner_text()
    page.evaluate("goTo(11,'cke3',{scroll:false});state.tabs['11-cke3']=1;update()")
    panel = page.locator('.panel[data-side="cke3"]')
    panel.locator('[data-value="0"]').fill("-0,333")
    panel.locator('[data-action="check"]').click()
    assert "znak" in panel.locator("[data-message]").inner_text()
    imgs = 0
    for t in topics:
        for side in page.evaluate(f"sidesOf(bundles[{t}]).filter(s=>!bundles[{t}][s].book)"):
            page.evaluate(f"goTo({t},'{side}',{{scroll:false}})")
            for j in range(page.evaluate(f"bundles[{t}]['{side}'].tasks.length")):
                page.evaluate(f"state.tabs['{t}-{side}']={j};update()")
                for im in page.locator("main img").all():
                    if im.is_visible():
                        assert im.evaluate("i=>i.complete&&i.naturalWidth>0"), (t, side, j)
                        imgs += 1
    assert imgs >= 10, imgs
    page.evaluate("goTo(10,'cke2',{scroll:false});state.tabs['10-cke2']=1;update()")
    panel = page.locator('.panel[data-side="cke2"]')
    panel.locator('[data-value="0"]').fill("0,069")
    panel.locator('[data-action="check"]').click()
    assert "MR²/2" in panel.locator("[data-message]").inner_text(), panel.locator("[data-message]").inner_text()
    figs = 0
    for t in topics:
        page.evaluate(f"goTo({t},'theory',{{scroll:false}})")
        box = page.locator("#topic-intro")
        assert box.locator("h4").count() >= 3
        figs += box.locator(".intro-figure svg").count()
        assert "_" not in box.inner_text(), t
        if shots: page.screenshot(path=f"{shots}/bryla-{t}-theory.png", full_page=True)
    assert figs == 7, figs
    page.evaluate("goTo(11,'own',{scroll:false})")
    assert "Grawitacja · Temat 1" in page.locator("#next-step").inner_text(), page.locator("#next-step").inner_text()
    page.reload(); page.locator("#part-tabs button").first.wait_for()
    assert page.locator("#progress").inner_text() == f"{total} / {total + zb} oddanych"
    mobile = browser.new_page(viewport={"width": 390, "height": 839}, offline=True)
    mobile.goto(target + "#bryla"); mobile.locator("#part-tabs button").first.wait_for()
    if shots: mobile.screenshot(path=f"{shots}/bryla-mobile.png", full_page=True)
    assert not errors, errors
    print(f"OK bryła: {checked} podzadań, w tym {official_checked} CKE, {imgs} rysunków, teoria {figs} schematów")
    browser.close()
