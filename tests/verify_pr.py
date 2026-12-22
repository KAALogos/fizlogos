from os import environ
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
target = (root / "index.html").as_uri()
edge = Path("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe")
browser_path = environ.get("FIZLOGOS_BROWSER") or (str(edge) if edge.exists() else None)
shots = environ.get("FIZLOGOS_SHOTS")
SOURCE_ANSWERS = {
    ("P1", "cke"): (("C", "3"), (45,), ("0,4",)),
    ("P1", "cke2"): (("1,67",),),
    ("P1", "own"): ((4, "4,5"), (9, "1,5", 3), ("13,5", "30,375")),
    ("P2", "cke"): (("B",), (8, 10), ("0,8",)),
    ("P2", "cke2"): ((), ("-1,3", "4,8"), ("1,3", "4,8")),
    ("P2", "cke3"): (("2,97",), ("B", "3")),
    ("P2", "own"): ((9, 2), (9, "4,5", "66,7"), ("maleje", "rośnie")),
    ("P3", "cke"): (
        ("AB i DC", "CB i DA", "od W do Z"),
        ("dwa pełne okresy sinusoidy", "cztery jednakowe łuki o tym samym znaku", "U_{max}"),
    ),
    ("P3", "cke2"): (("C",),),
    ("P3", "own"): (("6,5", 100), (10, 30, 20), ("1,2",)),
}
THEORY = (
    ("Prawa Kirchhoffa i opór zastępczy", 4, 2, "6,0 V"),
    ("Siła elektromotoryczna i opór wewnętrzny", 4, 2, "12 W"),
    ("Półprzewodniki i dioda", 3, 2, "+3,0 V"),
)

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=browser_path, headless=True)
    page = browser.new_page(viewport={"width": 1390, "height": 1024}, offline=True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(target + "#prad")
    page.locator("#part-tabs button").first.wait_for()
    assert page.title() == "fizLOGOS · Prąd elektryczny", page.title()
    assert page.locator("#section-title").inner_text() == "Prąd elektryczny"
    assert page.locator("#toc .toc-sections button").count() == 12
    total = page.evaluate("ORDER.filter(t=>sectionOf(t)==='Prąd elektryczny').reduce((n,t)=>n+sidesOf(bundles[t]).reduce((m,s)=>m+bundles[t][s].tasks.length,0),0)")
    assert total == 24 + 58, total  # 24 zadania własne i CKE 2025–2026 + 58 ze zbioru CKE 2015
    assert page.locator("#progress").inner_text() == f"0 / {total} oddanych", page.locator("#progress").inner_text()
    toc = page.locator("#toc .toc-topics > li")
    assert toc.count() == 5  # P4 i P5: tematy ze zbioru CKE 2015
    if shots: page.screenshot(path=f"{shots}/pr-start.png", full_page=True)
    intro = page.locator("#topic-intro")
    for i, (title, sections, figures, answer) in enumerate(THEORY):
        page.locator("#toc summary", has_text=title).click()
        assert intro.is_visible(), f"Brak wstępu: {title}"
        assert page.locator("#panels").is_hidden()
        assert intro.locator("h4").count() == sections
        assert intro.locator(".intro-question").count() == 2 * sections
        assert intro.locator("figure svg[role='img'][aria-label]").count() == figures
        assert page.locator("#toc details", has_text=title).first.locator("[data-section]").count() == sections
        last_answer = intro.locator(".intro-question details").last
        assert last_answer.locator("p").is_hidden()
        last_answer.locator("summary").focus()
        last_answer.locator("summary").press("Enter")
        assert last_answer.locator("p").is_visible()
        assert answer in last_answer.locator("p").inner_text()
        intro.get_by_role("button", name="Dalej: Zadania CKE").click()
        assert intro.is_hidden()
        assert page.locator("#panels").is_visible()
    page.locator("#toc summary", has_text="Prawa Kirchhoffa").click()
    page.locator("#part-tabs [data-part='theory']").click()
    page.locator("#mode").click()
    assert intro.is_hidden()
    assert page.locator("#part-tabs [data-part='theory']").count() == 0
    page.locator("#mode").click()
    assert intro.is_visible()

    topics = page.evaluate("ORDER.filter(t=>sectionOf(t)==='Prąd elektryczny')")
    checked = 0
    for t in topics:
        sides = page.evaluate(f"sidesOf(bundles[{t}])")
        for side in sides:
            page.evaluate(f"goTo({t},'{side}',{{scroll:false}})")
            n = page.evaluate(f"bundles[{t}]['{side}'].tasks.length")
            code = page.evaluate(f"bundles[{t}].code")
            if page.evaluate(f"bundles[{t}]['{side}'].tasks.some(x=>x.zbior)"): continue  # sprawdza verify_pr_zbior.py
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
                elif task["fields"]:
                    assert len(answers[j]) == len(task["fields"])
                    for i, value in enumerate(answers[j]):
                        panel.locator(f'[data-value="{i}"]').fill(str(value))
                else:
                    panel.locator("[data-note]").fill("Idealny suwak zwiera Y z Z, więc U_YZ = 0 i U_XZ = U_XY.")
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
    assert checked == total - 58, checked
    assert page.locator("#progress").inner_text() == f"{checked} / {total} oddanych"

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
    assert page.locator("#progress").inner_text() == f"{checked} / {total} oddanych"
    mobile = browser.new_page(viewport={"width": 390, "height": 839}, offline=True)
    mobile.goto(target + "#prad"); mobile.locator("#part-tabs button").first.wait_for()
    mobile.locator("#toc-toggle").click()
    mobile.locator("#toc summary", has_text=THEORY[0][0]).click()
    mobile.locator("#toc").wait_for(state="hidden")
    assert mobile.locator("#topic-intro").is_visible()
    mobile.locator("#toc-toggle").click()
    mobile.locator("#toc summary", has_text=THEORY[-1][0]).click()
    mobile.locator("#toc").wait_for(state="hidden")
    assert mobile.locator("#topic-intro h4").last.inner_text() == "3.3 Prostownik mostkowy"
    assert mobile.locator("#topic-intro figure svg").last.is_visible()
    assert mobile.evaluate("document.documentElement.scrollWidth === window.innerWidth")
    if shots: mobile.screenshot(path=f"{shots}/pr-mobile.png", full_page=True)
    assert not errors, errors
    print(f"OK prąd elektryczny: {checked} podzadań, {imgs} ilustracji, 3 wstępy i 6 schematów teorii")
    browser.close()
