from os import environ
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
target = (root / "index.html").as_uri()
edge = Path("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe")
browser_path = environ.get("FIZLOGOS_BROWSER") or (str(edge) if edge.exists() else None)
shots = environ.get("FIZLOGOS_SHOTS")
SOURCE_ANSWERS = {
    ("E1", "cke"): (("A",), ("0,9142",)),
    ("E1", "cke2"): ((2,),),
    ("E2", "cke"): (("B", "2"), ("dodatni",)),
    ("E3", "cke"): ((8,), (63,)),
    ("E3", "cke2"): (("A", "1"), ("0,089",)),
    ("E1", "own"): (("-59,93", "-79,91", "99,89"), ("2,997", "3,996", "4,994"), ("3,996",)),
    ("E2", "own"): (("dodatni", "przyciągają się"), (32, -24), ("ujemny",)),
    ("E3", "own"): ((5, 13), ("1,25", "2,5"), (9, 20)),
}
METHOD_TASKS = {("E2", "cke", "15.2"): 3, ("E2", "own", "2.1"): 2, ("E2", "own", "2.3"): 2}

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=browser_path, headless=True)
    page = browser.new_page(viewport={"width": 1390, "height": 1024}, offline=True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(target + "#elektrostatyka")
    page.locator("#part-tabs button").first.wait_for()
    assert page.title() == "fizLOGOS · Elektrostatyka", page.title()
    assert page.locator("#section-title").inner_text() == "Elektrostatyka"
    assert page.locator("#toc .toc-sections button").count() == 12
    total = page.evaluate("ORDER.filter(t=>sectionOf(t)==='Elektrostatyka').reduce((n,t)=>n+sidesOf(bundles[t]).filter(s=>!bundles[t][s].book).reduce((m,s)=>m+bundles[t][s].tasks.length,0),0)")  # bez kroku „Zbiór 2015” (sprawdza go verify_zbior_cke.py)
    zb = page.evaluate("ORDER.filter(t=>sectionOf(t)==='Elektrostatyka').reduce((n,t)=>n+sidesOf(bundles[t]).filter(s=>bundles[t][s].book).reduce((m,s)=>m+bundles[t][s].tasks.length,0),0)")
    assert total == 18, total
    assert page.locator("#progress").inner_text() == f"0 / {total + zb} oddanych", page.locator("#progress").inner_text()
    toc = page.locator("#toc .toc-topics > li")
    assert toc.count() == 3
    if shots: page.screenshot(path=f"{shots}/el-start.png", full_page=True)
    topics = page.evaluate("ORDER.filter(t=>sectionOf(t)==='Elektrostatyka')")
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
                case = (code, side, task["id"])
                if case in {("E1", "cke2", "6"), ("E3", "cke", "9.1"), ("E1", "own", "1.1"),
                            ("E1", "own", "1.3"), ("E3", "own", "3.1")}:
                    assert panel.locator(".sketch canvas").count() == 1
                    sketched = True
                else:
                    sketched = False
                panel.locator('[data-action="check"]').click()
                # kryteria stoją w rozwiązaniu, które pojawia się po próbie
                if sketched and panel.locator("[data-method]").count() == 0:
                    regressions.append(f"Brak kryteriów szkicu w {case}")
                msg = panel.locator("[data-message]").inner_text()
                criteria = METHOD_TASKS.get(case)
                if criteria:
                    k = len(answers[j])
                    if (f"{k}/{k} poprawnych wskazań" not in msg or "pkt" in msg
                        or panel.locator("[data-note]").count() != 1
                        or panel.locator("[data-method]").count() != criteria):
                        regressions.append(f"Punktacja lub brak kryteriów uzasadnienia w {case}: {msg}")
                elif task.get("correct"):
                    assert f"{task['max']}/{task['max']} pkt" in msg, (t, side, j, msg)
                else:
                    k = len(answers[j])
                    assert f"{k}/{k} poprawnych" in msg, (t, side, j, msg)
                assert "^{" not in page.locator("main").text_content(), (t, side, j)
                checked += 1
            if shots:
                page.evaluate(f"state.tabs['{t}-{side}']=0;update()")
                page.screenshot(path=f"{shots}/el-{t}-{side}.png", full_page=True)
    assert checked == total, checked
    assert not regressions, "\n".join(regressions)
    assert page.locator("#progress").inner_text() == f"{total} / {total + zb} oddanych"
    # typowe błędy i rysunki
    for t, side, j, i, val, frag in ((18,'cke',1,0,"1,914","odjąć"),(18,'cke2',0,0,"0,5","a√2/2"),(20,'cke',1,0,"104","0,6"),(20,'cke2',1,0,"0,126","pole pod wykresem"),
                                     (18,'own',0,2,"139,844","prostopadłych sił"),(19,'own',1,0,"16","od jej kwadratu"),(20,'own',2,1,"34,641","stałą siłę")):
        page.evaluate(f"goTo({t},'{side}',{{scroll:false}});state.tabs['{t}-{side}']={j};update()")
        panel = page.locator(f'.panel[data-side="{side}"]')
        panel.locator(f'[data-value="{i}"]').fill(val)
        panel.locator('[data-action="check"]').click()
        assert frag in panel.locator("[data-message]").inner_text(), (t, side, panel.locator("[data-message]").inner_text())
    page.evaluate("goTo(18,'cke2',{scroll:false})")
    assert "Wymagania egzaminacyjne 2023–2024" in page.locator('.panel[data-side="cke2"]').inner_text()
    page.evaluate("goTo(18,'cke',{scroll:false})")
    assert "Podstawa" in page.locator('.panel[data-side="cke"]').inner_text()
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
    assert imgs >= 20, imgs
    figs = 0
    for t in topics:
        page.evaluate(f"goTo({t},'theory',{{scroll:false}})")
        box = page.locator("#topic-intro")
        assert box.locator("h4").count() >= 4
        figs += box.locator(".intro-figure svg").count()
        assert "_" not in box.inner_text(), t
        assert "^{" not in box.text_content(), t
        if shots: page.screenshot(path=f"{shots}/el-{t}-theory.png", full_page=True)
    assert figs == 13, figs
    page.evaluate("goTo(3,'own',{scroll:false})")
    assert "Elektrostatyka · Temat 1" in page.locator("#next-step").inner_text(), page.locator("#next-step").inner_text()
    page.evaluate("goTo(18,'cke',{scroll:false})")
    page.reload(); page.locator("#part-tabs button").first.wait_for()
    assert page.locator("#progress").inner_text() == f"{total} / {total + zb} oddanych"
    mobile = browser.new_page(viewport={"width": 390, "height": 839}, offline=True)
    mobile.goto(target + "#elektrostatyka"); mobile.locator("#part-tabs button").first.wait_for()
    if shots: mobile.screenshot(path=f"{shots}/el-mobile.png", full_page=True)
    assert not errors, errors
    print(f"OK elektrostatyka: {checked} podzadań sprawdzonych kluczem, {imgs} ilustracji, {figs} rysunków teorii")
    browser.close()
