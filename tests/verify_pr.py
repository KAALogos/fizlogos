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
    page = browser.new_page(viewport={"width": 1390, "height": 1024})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(target + "#prad")
    page.locator("#part-tabs button").first.wait_for()
    assert page.title() == "fizLOGOS · Prąd elektryczny", page.title()
    assert page.locator("#section-title").inner_text() == "Prąd elektryczny"
    assert page.locator("#sections button").count() == 7
    total = page.evaluate("ORDER.filter(t=>sectionOf(t)==='Prąd elektryczny').reduce((n,t)=>n+sidesOf(bundles[t]).reduce((m,s)=>m+bundles[t][s].tasks.length,0),0)")
    assert total == 15, total
    assert page.locator("#progress").inner_text() == f"0 / {total} oddanych", page.locator("#progress").inner_text()
    toc = page.locator("#toc .toc-topics > li")
    assert toc.count() == 3
    if shots: page.screenshot(path=f"{shots}/pr-start.png", full_page=True)
    topics = page.evaluate("ORDER.filter(t=>sectionOf(t)==='Prąd elektryczny')")
    checked = 0
    for t in topics:
        sides = page.evaluate(f"sidesOf(bundles[{t}])")
        for side in sides:
            page.evaluate(f"goTo({t},'{side}',{{scroll:false}})")
            n = page.evaluate(f"bundles[{t}]['{side}'].tasks.length")
            info = page.locator(f'#part-tabs [data-part="{side}"] small').inner_text()
            assert info == f"0/{n} sprawdzone", info
            for j in range(n):
                page.evaluate(f"state.tabs['{t}-{side}']={j};update()")
                task = page.evaluate(f"bundles[{t}]['{side}'].tasks[{j}]")
                panel = page.locator(f'.panel[data-side="{side}"]')
                if task.get("correct"):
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
                if task.get("correct") and task.get("method"):
                    k = len(task["correct"])
                    assert f"{k}/{k} poprawnych" in msg, (t, side, j, msg)
                elif task.get("correct"):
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
                page.screenshot(path=f"{shots}/pr-{t}-{side}.png", full_page=True)
    assert checked == total, checked
    assert page.locator("#progress").inner_text() == f"{total} / {total} oddanych"

    # Klucz CKE, czerwiec 2025, zadanie 8.1: przedział domknięty [2,9; 3,0] W.
    page.locator("#toc summary", has_text="Siła elektromotoryczna i opór wewnętrzny").click()
    page.locator('#part-tabs [data-part="cke3"]').click()
    panel = page.locator('.panel[data-side="cke3"]')
    panel.locator('[data-task="0"]').click()
    for value, expected_correct in (("2,9", 1), ("2,97", 1), ("3,0", 1), ("2,899", 0), ("3,001", 0)):
        panel.locator('[data-value="0"]').fill(value)
        panel.locator('[data-action="check"]').click()
        message = panel.locator("[data-message]").inner_text()
        assert f"{expected_correct}/1 poprawnych wyników" in message, (value, message)

    # typowe błędy i rysunki
    for t, side, j, i, val, frag in ((21,'cke',1,0,"20","Odwrócono"),(21,'cke',2,0,"0,9","całe napięcie"),(21,'cke2',0,0,"10","Pominięto"),(21,'cke2',0,0,"11,67","jednej z gałęzi"),(21,'cke2',0,0,"-1,67","Sprawdź znak w równaniu"),
                                     (22,'cke',1,0,"6,4","przedłuż"),(22,'cke',2,0,"0,2","opornika 𝒯"),(22,'cke2',1,1,"2,5","osi U"),(22,'cke2',1,0,"-0,0013","amperach"),(22,'cke3',0,0,"3,5","znamionową"),(22,'cke3',0,0,"3,22","ℰ·I")):
        page.evaluate(f"goTo({t},'{side}',{{scroll:false}});state.tabs['{t}-{side}']={j};update()")
        panel = page.locator(f'.panel[data-side="{side}"]')
        panel.locator(f'[data-value="{i}"]').fill(val)
        panel.locator('[data-action="check"]').click()
        assert frag in panel.locator("[data-message]").inner_text(), (t, side, panel.locator("[data-message]").inner_text())
    page.evaluate("goTo(21,'cke',{scroll:false})")
    assert "Podstawa" in page.locator('.panel[data-side="cke"]').inner_text()
    imgs = 0
    for t in topics:
        for side in page.evaluate(f"sidesOf(bundles[{t}])"):
            page.evaluate(f"goTo({t},'{side}',{{scroll:false}})")
            for j in range(page.evaluate(f"bundles[{t}]['{side}'].tasks.length")):
                page.evaluate(f"state.tabs['{t}-{side}']={j};update()")
                for im in page.locator("main img").all():
                    if im.is_visible():
                        assert im.evaluate("i=>i.complete&&i.naturalWidth>0"), (t, side, j)
                        imgs += 1
    assert imgs >= 12, imgs
    page.evaluate("goTo(20,'own',{scroll:false})")
    assert "Prąd elektryczny · Temat 1" in page.locator("#next-step").inner_text(), page.locator("#next-step").inner_text()
    page.evaluate("goTo(21,'cke',{scroll:false})")
    page.reload(); page.locator("#part-tabs button").first.wait_for()
    assert page.locator("#progress").inner_text() == f"{total} / {total} oddanych"
    mobile = browser.new_page(viewport={"width": 390, "height": 839})
    mobile.goto(target + "#prad"); mobile.locator("#part-tabs button").first.wait_for()
    if shots: mobile.screenshot(path=f"{shots}/pr-mobile.png", full_page=True)
    assert not errors, errors
    print(f"OK prąd elektryczny: {checked} podzadań sprawdzonych kluczem, {imgs} ilustracji")
    browser.close()
