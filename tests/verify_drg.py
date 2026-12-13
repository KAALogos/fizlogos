from os import environ
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
target = (root / "index.html").as_uri()
edge = Path("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe")
browser_path = environ.get("FIZLOGOS_BROWSER") or (str(edge) if edge.exists() else None)
shots = environ.get("FIZLOGOS_SHOTS")

SOURCE_ANSWERS = {
    ("D1", "cke"): (("F", "P", "P"), (">",), ("1,92",)),
    ("D1", "cke2"): (("F", "F", "P"), ("0,025", "0,3125"), ("0,13",)),
    ("D2", "cke"): ((2, -1, 1, -1), ("0,45",)),
    ("D2", "cke2"): ((20,), ("9,8",)),
    ("D3", "cke"): (("P", "P"), (10,)),
    ("D1", "own"): (("1,571", 4), ("0,5", 2), (-1, "-0,3")),
    ("D2", "own"): (("9,81", "2,905", "-1,095"), ("0,628", "0,314"), (2, "9,87")),
    ("D3", "own"): ((2, 5), (300, 20), (-1500, 25)),
}
SKETCH_CRITERIA = {
    ("D1", "cke", "3.2"): ("1 pkt:", "2 pkt:"),
    ("D2", "cke", "5.1"): ("Siła sprężystości:", "Siła ciężkości:", "Siła wypadkowa:"),
    ("D2", "own", "2.1"): ("Siła sprężystości:", "Siła ciężkości:", "Siła wypadkowa:"),
}

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=browser_path, headless=True)
    page = browser.new_page(viewport={"width": 1390, "height": 1024}, offline=True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(target + "#drgania")
    page.locator("#part-tabs button").first.wait_for()
    assert page.title() == "fizLOGOS · Drgania", page.title()
    assert page.locator("#section-title").inner_text() == "Drgania"
    assert page.locator("#toc .toc-sections button").count() == 12
    total = page.evaluate("ORDER.filter(t=>sectionOf(t)==='Drgania').reduce((n,t)=>n+sidesOf(bundles[t]).filter(s=>!bundles[t][s].book).reduce((m,s)=>m+bundles[t][s].tasks.length,0),0)")  # bez kroku „Zbiór 2015” (sprawdza go verify_zbior_cke.py)
    zb = page.evaluate("ORDER.filter(t=>sectionOf(t)==='Drgania').reduce((n,t)=>n+sidesOf(bundles[t]).filter(s=>bundles[t][s].book).reduce((m,s)=>m+bundles[t][s].tasks.length,0),0)")
    assert total == 21, total
    assert page.locator("#progress").inner_text() == f"0 / {total + zb} oddanych", page.locator("#progress").inner_text()
    toc = page.locator("#toc .toc-topics > li")
    assert toc.count() == 3
    if shots: page.screenshot(path=f"{shots}/drg-start.png", full_page=True)
    topics = page.evaluate("ORDER.filter(t=>sectionOf(t)==='Drgania')")
    regressions = []
    checked = 0
    for t in topics:
        code = page.evaluate(f"bundles[{t}].code")
        sides = page.evaluate(f"sidesOf(bundles[{t}]).filter(s=>!bundles[{t}][s].book)")
        for side in sides:
            page.evaluate(f"goTo({t},'{side}',{{scroll:false}})")
            n = page.evaluate(f"bundles[{t}]['{side}'].tasks.length")
            answers = SOURCE_ANSWERS[code, side]
            assert len(answers) == n
            info = page.locator(f'#part-tabs [data-part="{side}"] small').inner_text()
            assert info == f"0/{n} sprawdzone", info
            for j in range(n):
                page.evaluate(f"state.tabs['{t}-{side}']={j};update()")
                task = page.evaluate(f"bundles[{t}]['{side}'].tasks[{j}]")
                panel = page.locator(f'.panel[data-side="{side}"]')
                if task.get("correct"):
                    for i, ch in enumerate(answers[j]):
                        panel.locator(f'input[name="{side}-{i}"][value="{ch}"]').check()
                else:
                    assert len(answers[j]) == len(task["fields"])
                    for i, value in enumerate(answers[j]):
                        panel.locator(f'[data-value="{i}"]').fill(str(value))
                panel.locator('[data-action="check"]').click()
                msg = panel.locator("[data-message]").inner_text()
                case = (code, side, task["id"])
                if case == ("D1", "cke", "3.2"):
                    if "Punkty zależą też od szkicu" not in msg or "2/2 pkt" in msg:
                        regressions.append(f"Punktacja bez szkicu: {msg}")
                elif task.get("correct"):
                    assert f"{task['max']}/{task['max']} pkt" in msg, (t, side, j, msg)
                else:
                    k = len(answers[j])
                    assert f"{k}/{k} poprawnych" in msg, (t, side, j, msg)
                sketch_criteria = SKETCH_CRITERIA.get(case)
                if sketch_criteria and (
                    panel.locator(".sketch canvas").count() != 1
                    or panel.locator("[data-method]").count() != len(sketch_criteria)
                    or any(label not in panel.locator(".solution").text_content() for label in sketch_criteria)
                ):
                    regressions.append(f"Brak szkicu lub kryteriów w {case}")
                if case == ("D1", "cke", "3.3") and "prawo Hooke'a" not in panel.locator(".solution").text_content():
                    regressions.append("Brak metody z prawem Hooke'a w zadaniu 3.3")
                assert "^{" not in page.locator("main").text_content(), (t, side, j)
                checked += 1
            if shots:
                page.evaluate(f"state.tabs['{t}-{side}']=0;update()")
                page.screenshot(path=f"{shots}/drg-{t}-{side}.png", full_page=True)
    assert checked == total, checked
    assert page.locator("#progress").inner_text() == f"{total} / {total + zb} oddanych"
    for t, j, field, values in ((15, 0, 0, ("1,570", "1,572")), (16, 2, 1, ("9,86", "9,88"))):
        page.evaluate(f"goTo({t},'own',{{scroll:false}});state.tabs['{t}-own']={j};update()")
        panel = page.locator('.panel[data-side="own"]')
        for value in values:
            panel.locator(f'[data-value="{field}"]').fill(value)
            panel.locator('[data-action="check"]').click()
            msg = panel.locator("[data-message]").inner_text()
            if "1/2 poprawnych wyników" not in msg:
                regressions.append(f"Nieprawidłowa akceptacja {value}: {msg}")
    assert not regressions, "\n".join(regressions)
    # typowe błędy i rysunki
    for t, side, j, i, val, frag in ((15,'cke',2,0,"0,981","siły grawitacji"),(15,'cke2',1,1,"3,2","okres"),(16,'cke',1,0,"0,634","5 cm"),(17,'cke',1,0,"14,1","energię kinetyczną"),
                                     (15,'own',1,1,"0,5","ωA zamiast ω²A"),(16,'own',2,1,"19,74","do kwadratu"),(17,'own',1,0,"180","platformy A")):
        page.evaluate(f"goTo({t},'{side}',{{scroll:false}});state.tabs['{t}-{side}']={j};update()")
        panel = page.locator(f'.panel[data-side="{side}"]')
        panel.locator(f'[data-value="{i}"]').fill(val)
        panel.locator('[data-action="check"]').click()
        assert frag in panel.locator("[data-message]").inner_text(), (t, side, panel.locator("[data-message]").inner_text())
    page.evaluate("goTo(15,'cke',{scroll:false});state.tabs['15-cke']=1;update()")
    assert "Wymagania egzaminacyjne 2023–2024" in page.locator('.panel[data-side="cke"]').inner_text()
    page.evaluate("goTo(16,'cke',{scroll:false});state.tabs['16-cke']=1;update()")
    assert "Podstawa programowa 2024" in page.locator('.panel[data-side="cke"] .skill-note small').inner_text()
    page.evaluate("goTo(16,'own',{scroll:false});state.tabs['16-own']=0;update()")
    panel = page.locator('.panel[data-side="own"]')
    canvas = panel.locator(".sketch canvas")
    canvas.scroll_into_view_if_needed()
    bounds = canvas.bounding_box()
    x, y = bounds["x"] + 20, bounds["y"] + 30
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + 85, y + 40, steps=5)
    page.mouse.up()
    panel.locator(".solution summary").click()
    panel.locator("[data-method]").first.check()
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
    assert imgs >= 14, imgs
    figs = 0
    for t in topics:
        page.evaluate(f"goTo({t},'theory',{{scroll:false}})")
        box = page.locator("#topic-intro")
        assert box.locator("h4").count() >= 3
        figs += box.locator(".intro-figure svg").count()
        assert "_" not in box.inner_text(), t
        assert "^{" not in box.text_content(), t
        if shots: page.screenshot(path=f"{shots}/drg-{t}-theory.png", full_page=True)
    assert figs == 9, figs
    page.evaluate("goTo(17,'own',{scroll:false})")
    assert "Termodynamika · Temat 1" in page.locator("#next-step").inner_text(), page.locator("#next-step").inner_text()
    page.reload(); page.locator("#part-tabs button").first.wait_for()
    assert page.locator("#progress").inner_text() == f"{total} / {total + zb} oddanych"
    page.evaluate("goTo(16,'own',{scroll:false});state.tabs['16-own']=0;update()")
    assert page.evaluate("answerFor('own').strokes.length") == 1
    panel.locator(".solution summary").click()
    assert panel.locator("[data-method]").first.is_checked()
    mobile = browser.new_page(viewport={"width": 390, "height": 839}, offline=True)
    mobile.goto(target + "#drgania"); mobile.locator("#part-tabs button").first.wait_for()
    if shots: mobile.screenshot(path=f"{shots}/drg-mobile.png", full_page=True)
    assert not errors, errors
    print(f"OK drgania: {checked} podzadań sprawdzonych kluczem, {imgs} ilustracji, {figs} rysunków teorii")
    browser.close()
