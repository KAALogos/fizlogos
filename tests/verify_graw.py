from os import environ
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
target = (root / "index.html").as_uri()
edge = Path("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe")
browser_path = environ.get("FIZLOGOS_BROWSER") or (str(edge) if edge.exists() else None)
shots = environ.get("FIZLOGOS_SHOTS")
AUTHOR_ANSWERS = {
    "G1": (("4", "16"), ("6283",), ("200", "4")),
    "G2": (("4000", "16000"), ("1",), ("8",)),
    "G3": (("60", "3600"), ("60", "72"), ("0,01", "2985")),
}

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=browser_path, headless=True)
    page = browser.new_page(viewport={"width": 1390, "height": 1024}, offline=True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(target + "#grawitacja")
    page.locator("#part-tabs button").first.wait_for()
    assert page.title() == "fizLOGOS · Grawitacja", page.title()
    assert page.locator("#section-title").inner_text() == "Grawitacja"
    assert page.locator("#toc .toc-sections button").count() == 12
    total = page.evaluate("ORDER.filter(t=>sectionOf(t)==='Grawitacja').reduce((n,t)=>n+sidesOf(bundles[t]).filter(s=>!bundles[t][s].book).reduce((m,s)=>m+bundles[t][s].tasks.length,0),0)")  # bez kroku „Zbiór 2015” (sprawdza go verify_zbior_cke.py)
    zb = page.evaluate("ORDER.filter(t=>sectionOf(t)==='Grawitacja').reduce((n,t)=>n+sidesOf(bundles[t]).filter(s=>bundles[t][s].book).reduce((m,s)=>m+bundles[t][s].tasks.length,0),0)")
    assert total == 39, total
    assert page.locator("#progress").inner_text() == f"0 / {total + zb} oddanych", page.locator("#progress").inner_text()
    toc = page.locator("#toc .toc-topics > li")
    assert toc.count() == 3
    if shots: page.screenshot(path=f"{shots}/graw-start.png", full_page=True)
    topics = page.evaluate("ORDER.filter(t=>sectionOf(t)==='Grawitacja')")
    checked = 0
    for t in topics:
        code = page.evaluate(f"bundles[{t}].code")
        sides = page.evaluate(f"sidesOf(bundles[{t}]).filter(s=>!bundles[{t}][s].book)")
        for side in sides:
            page.evaluate(f"goTo({t},'{side}',{{scroll:false}})")
            n = page.evaluate(f"bundles[{t}]['{side}'].tasks.length")
            if side == "own":
                assert len(AUTHOR_ANSWERS[code]) == n
            info = page.locator(f'#part-tabs [data-part="{side}"] small').inner_text()
            assert info == f"0/{n} sprawdzone", info
            for j in range(n):
                page.evaluate(f"state.tabs['{t}-{side}']={j};update()")
                task = page.evaluate(f"bundles[{t}]['{side}'].tasks[{j}]")
                panel = page.locator(f'.panel[data-side="{side}"]')
                if side == "own":
                    values = AUTHOR_ANSWERS[code][j]
                    assert len(values) == len(task["fields"])
                    for i, value in enumerate(values):
                        panel.locator(f'[data-value="{i}"]').fill(value)
                elif task.get("correct"):
                    for i, ch in enumerate(task["correct"]):
                        panel.locator(f'input[name="{side}-{i}"][value="{ch}"]').check()
                elif task["fields"]:
                    for i, f in enumerate(task["fields"]):
                        panel.locator(f'[data-value="{i}"]').fill(str(f["expected"]).replace(".", ","))
                else:
                    panel.locator("[data-note]").fill("Opis rozwiązania.")
                if task.get("drawing"):
                    assert panel.locator(".sketch canvas").count() == 1
                panel.locator('[data-action="check"]').click()
                msg = panel.locator("[data-message]").inner_text()
                if task.get("correct"):
                    assert f"{task['max']}/{task['max']} pkt" in msg, (t, side, j, msg)
                elif task["fields"]:
                    k = len(task["fields"])
                    assert f"{k}/{k} poprawnych" in msg, (t, side, j, msg)
                else:
                    assert "Uzasadnienie zapisane" in msg, msg
                assert "^{" not in page.locator("main").text_content(), (t, side, j)
                checked += 1
            if shots:
                page.evaluate(f"state.tabs['{t}-{side}']=0;update()")
                page.screenshot(path=f"{shots}/graw-{t}-{side}.png", full_page=True)
    assert checked == total, checked
    assert page.locator("#progress").inner_text() == f"{total} / {total + zb} oddanych"

    # Oba polecenia autorskie wymagają zaokrąglenia do jedności.
    for topic, task, field, count, neighbors in (
        (12, 1, 0, "0/1", ("6282", "6284")),
        (14, 2, 1, "1/2", ("2984", "2986")),
    ):
        page.evaluate(f"goTo({topic},'own',{{scroll:false}});state.tabs['{topic}-own']={task};update()")
        panel = page.locator('.panel[data-side="own"]')
        for value in neighbors:
            panel.locator(f'[data-value="{field}"]').fill(value)
            panel.locator('[data-action="check"]').click()
            message = panel.locator("[data-message]").inner_text()
            assert f"{count} poprawnych wyników" in message, (value, message)

    # Informator CKE 5.1 i 5.2 dopuszcza wartości wewnątrz przedziałów otwartych.
    page.evaluate("goTo(12,'cke2',{scroll:false})")
    panel = page.locator('.panel[data-side="cke2"]')
    for task, cases in enumerate((("0,60", "0,62", "0,64"), ("34", "35,23", "36"))):
        panel.locator(f'[data-task="{task}"]').click()
        for value, expected_correct in zip(cases, (0, 1, 0)):
            panel.locator('[data-value="0"]').fill(value)
            panel.locator('[data-action="check"]').click()
            message = panel.locator("[data-message]").inner_text()
            assert f"{expected_correct}/1 poprawnych wyników" in message, (value, message)

    # CKE czerwiec 2025, 4.2: oba sposoby są samodzielnymi rozwiązaniami.
    page.evaluate("goTo(13,'cke4',{scroll:false});state.tabs['13-cke4']=1;update()")
    panel = page.locator('.panel[data-side="cke4"]')
    for first, second, expected in (
        ("", "", "co najmniej jedno pole"), ("5,15", "", "1/1 poprawnych wyników"),
        ("", "6,3", "1/1 poprawnych wyników"), ("5,15", "6,31", "2/2 poprawnych wyników"),
        ("5,15", "błąd", "Wpisz liczbę"), ("4", "6,3", "1/2 poprawnych wyników"),
    ):
        panel.locator('[data-value="0"]').fill(first)
        panel.locator('[data-value="1"]').fill(second)
        panel.locator('[data-action="check"]').click()
        message = panel.locator('[data-message]').inner_text()
        assert expected in message, (first, second, message)
    panel.locator('[data-value="0"]').fill("")
    panel.locator('[data-action="check"]').click()
    page.reload()
    page.locator("#part-tabs button").first.wait_for()
    page.evaluate("goTo(13,'cke4',{scroll:false});state.tabs['13-cke4']=1;update()")
    assert "1/1 poprawnych wyników" in panel.locator('[data-message]').inner_text()

    # W zadaniach z wymaganą precyzją sprawdź wynik po zaokrągleniu.
    for topic, side, task, raw, rounded in (
        (12, "cke", 2, "2,67", "2,7"), (13, "cke5", 0, "0,442", "0,44"),
        (13, "cke5", 1, "67,697", "67,7"), (14, "cke3", 2, "371,4", "370"),
    ):
        page.evaluate(f"goTo({topic},'{side}',{{scroll:false}});state.tabs['{topic}-{side}']={task};update()")
        panel = page.locator(f'.panel[data-side="{side}"]')
        for value, expected_correct in ((raw, 0), (rounded, 1)):
            panel.locator('[data-value="0"]').fill(value)
            panel.locator('[data-action="check"]').click()
            message = panel.locator('[data-message]').inner_text()
            assert f"{expected_correct}/1 poprawnych wyników" in message, (value, message)

    page.evaluate("goTo(14,'cke3',{scroll:false});state.tabs['14-cke3']=1;update()")
    panel = page.locator('.panel[data-side="cke3"]')
    for value, expected in (("25800", "km/s"), ("0,0864", "prędkości światła"), ("10", "różni się od klucza")):
        panel.locator('[data-value="0"]').fill(value)
        panel.locator('[data-action="check"]').click()
        message = panel.locator('[data-message]').inner_text()
        assert expected in message, (value, message)

    # common errors and figures
    page.evaluate("goTo(12,'cke',{scroll:false});state.tabs['12-cke']=2;update()")
    panel = page.locator('.panel[data-side="cke"]')
    panel.locator('[data-value="0"]').fill("0,67")
    panel.locator('[data-action="check"]').click()
    assert "promienia orbity" in panel.locator("[data-message]").inner_text(), panel.locator("[data-message]").inner_text()
    page.evaluate("goTo(13,'cke2',{scroll:false});state.tabs['13-cke2']=2;update()")
    panel = page.locator('.panel[data-side="cke2"]')
    panel.locator('[data-value="0"]').fill("82,2")
    panel.locator('[data-action="check"]').click()
    assert "półoś" in panel.locator("[data-message]").inner_text()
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
    assert imgs >= 18, imgs
    page.evaluate("goTo(12,'own',{scroll:false});state.tabs['12-own']=2;update()")
    panel = page.locator('.panel[data-side="own"]')
    panel.locator('[data-value="1"]').fill("2,828")
    panel.locator('[data-action="check"]').click()
    assert "prędkość kołowa" in panel.locator("[data-message]").inner_text(), panel.locator("[data-message]").inner_text()
    page.evaluate("goTo(13,'own',{scroll:false});state.tabs['13-own']=1;update()")
    panel = page.locator('.panel[data-side="own"]')
    panel.locator('[data-value="0"]').fill("16")
    panel.locator('[data-action="check"]').click()
    assert "Odwrócono stosunek" in panel.locator("[data-message]").inner_text(), panel.locator("[data-message]").inner_text()
    page.evaluate("goTo(14,'own',{scroll:false});state.tabs['14-own']=2;update()")
    panel = page.locator('.panel[data-side="own"]')
    panel.locator('[data-value="1"]').fill("3000")
    panel.locator('[data-action="check"]').click()
    assert "przybliżenie" in panel.locator("[data-message]").inner_text(), panel.locator("[data-message]").inner_text()
    figs = 0
    for t in topics:
        page.evaluate(f"goTo({t},'theory',{{scroll:false}})")
        box = page.locator("#topic-intro")
        assert box.locator("h4").count() >= 3
        figs += box.locator(".intro-figure svg").count()
        assert "_" not in box.inner_text(), t
        assert "^{" not in box.text_content(), t
        if shots: page.screenshot(path=f"{shots}/graw-{t}-theory.png", full_page=True)
    assert figs == 11, figs
    page.evaluate("goTo(14,'own',{scroll:false})")
    assert "Drgania · Temat 1" in page.locator("#next-step").inner_text(), page.locator("#next-step").inner_text()
    page.reload(); page.locator("#part-tabs button").first.wait_for()
    assert page.locator("#progress").inner_text() == f"{total} / {total + zb} oddanych"
    mobile = browser.new_page(viewport={"width": 390, "height": 839})
    mobile.goto(target + "#grawitacja"); mobile.locator("#part-tabs button").first.wait_for()
    if shots: mobile.screenshot(path=f"{shots}/graw-mobile.png", full_page=True)
    assert not errors, errors
    print(f"OK grawitacja: {checked} podzadań sprawdzonych kluczem, {imgs} rysunków")
    browser.close()
