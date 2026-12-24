from os import environ
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
target = (root / "index.html").as_uri() + "#mechanika"
edge = Path("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe")
browser_path = environ.get("FIZLOGOS_BROWSER") or (str(edge) if edge.exists() else None)
shots = environ.get("FIZLOGOS_SHOTS")

# CKE answer keys, in subtask order. None marks a self-assessed response.
CKE_ANSWERS = {
    ("M1", "cke"): [(36, "0,8"), ("F", "F", "P"), (16, 0, -8)],
    ("M1", "cke2"): [("F", "P"), ("7,85",), ("1,8",)],
    ("M1", "cke3"): [("F", "P", "F"), (16,)],
    ("M1", "cke4"): [("P", "F"), ("1,5",)],
    ("M2", "cke"): [("A",), ("B", "1"), (35,), (140,)],
    ("M2", "cke2"): [(8, 3), ("A", "3"), ("P", "F")],
    ("M3", "cke"): [None, ("P", "P", "F"), (14,)],
    ("M3", "cke2"): [(10,), ("B",), (7,)],
    ("M3", "cke3"): [("B",), None],
    ("M4", "cke"): [("C",), (56,)],
    ("M4", "cke2"): [("0,36",), ("6,7",), (633,)],
    ("M4", "cke3"): [None, (3,)],
    ("M4", "cke4"): [(250,), ("0,74",)],
    ("M5", "cke"): [(6, 8, 8), ("9/8",)],
    ("M5", "cke2"): [("A", "3"), None, ("762,3",)],
}

# Numerical results calculated from the original exercise statements.
OWN_ANSWERS = {
    "M1": [(2, 6, 4), (1, 6), ("0,5", "6,131")],
    "M2": [(2, -4, 10), (27,), ("15,70", "11,77", "12,56")],
    "M3": [(5, "4,93", "0,79"), ("2,333", 4), ("5,886", 4, "0,637")],
    "M4": [(12, 16, 20), (4, "0,6"), (1, 10, 8, "94,91")],
    "M5": [("1,2", 800, "11,772"), (30000, 90), ("1,000·10^3", 1001)],
}

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=browser_path, headless=True)
    page = browser.new_page(viewport={"width": 1390, "height": 1024}, offline=True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(target)
    page.locator("#part-tabs button").first.wait_for()
    assert page.title() == "fizLOGOS · Mechanika", page.title()
    assert page.locator("#section-title").inner_text() == "Mechanika"
    assert page.locator("#toc .toc-sections button").count() == 12
    assert page.locator("#progress").inner_text() == "0 / 141 oddanych", page.locator("#progress").inner_text()
    toc = page.locator("#toc .toc-topics > li")
    assert toc.count() == 5
    if shots: page.screenshot(path=f"{shots}/mech-start.png", full_page=True)
    topics = page.evaluate("ORDER.filter(t=>sectionOf(t)==='Mechanika')")
    checked = 0
    official_checked = 0
    for t in topics:
        code = page.evaluate(f"bundles[{t}].code")
        sides = page.evaluate(f"sidesOf(bundles[{t}]).filter(s=>!bundles[{t}][s].book)")  # zbiór CKE 2015: verify_zbior_cke.py
        for side in sides:
            page.evaluate(f"goTo({t},'{side}',{{scroll:false}})")
            n = page.evaluate(f"bundles[{t}]['{side}'].tasks.length")
            answers = OWN_ANSWERS[code] if side == "own" else CKE_ANSWERS[code, side]
            assert len(answers) == n, (code, side, n)
            info = page.locator(f'#part-tabs [data-part="{side}"] small').inner_text()
            assert info == f"0/{n} sprawdzone", info
            for j in range(n):
                page.evaluate(f"state.tabs['{t}-{side}']={j};update()")
                task = page.evaluate(f"bundles[{t}]['{side}'].tasks[{j}]")
                panel = page.locator(f'.panel[data-side="{side}"]')
                values = answers[j]
                if task.get("correct"):
                    assert values is not None and len(values) == len(task["correct"]), (code, side, j)
                    for i, ch in enumerate(values):
                        panel.locator(f'input[name="{side}-{i}"][value="{ch}"]').check()
                elif task["fields"]:
                    assert values is not None and len(values) == len(task["fields"]), (code, side, j)
                    for i, value in enumerate(values):
                        panel.locator(f'[data-value="{i}"]').fill(str(value).replace(".", ","))
                else:
                    assert values is None, (code, side, j)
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
                checked += 1
                if side != "own":
                    official_checked += 1
            if shots:
                page.evaluate(f"state.tabs['{t}-{side}']=0;update()")
                page.screenshot(path=f"{shots}/mech-{t}-{side}.png", full_page=True)
    assert checked == 54, checked
    assert official_checked == 39, official_checked
    assert page.locator("#progress").inner_text() == "54 / 141 oddanych"  # 87 ze zbioru CKE 2015 nieoddanych
    # CKE rounding variants and the required precision of individual fields.
    for t, side, j, field, full_count, cases in (
        (4, "cke4", 1, 0, 1, [("1,46", True), ("1,5", True), ("1,6", False)]),
        (7, "cke2", 1, 0, 1, [("6,75", True), ("6,7", True), ("6,6", False)]),
        (8, "cke2", 2, 0, 1, [("762,3", True), ("7,623·10^2", True), ("762,2", False),
                              ("762,4", False), ("762,314", True)]),  # niezaokrąglony wynik też jest poprawny
        (4, "own", 2, 1, 2, [("6,130", False), ("6,132", False), ("6,131", True)]),
        (5, "own", 2, 0, 3, [("15,69", False), ("15,71", False), ("15,70", True)]),
        (6, "own", 0, 2, 3, [("0,78", False), ("0,80", False), ("0,79", True)]),
        (7, "own", 2, 3, 4, [("94,90", False), ("94,905", True), ("94,91", True)]),
        (8, "own", 2, 1, 2, [("1000,51", False), ("1001,04", False), ("1001", True)]),
    ):
        page.evaluate(f"goTo({t},'{side}',{{scroll:false}});state.tabs['{t}-{side}']={j};update()")
        panel = page.locator(f'.panel[data-side="{side}"]')
        for value, accepted in cases:
            panel.locator(f'[data-value="{field}"]').fill(value)
            panel.locator('[data-action="check"]').click()
            msg = panel.locator("[data-message]").inner_text()
            assert (f"{full_count}/{full_count} poprawnych" in msg) == accepted, (t, side, j, value, msg)
    # common error diagnosis
    page.evaluate("goTo(5,'cke',{scroll:false});state.tabs['5-cke']=2;update()")
    panel = page.locator('.panel[data-side="cke"]')
    panel.locator('[data-value="0"]').fill("15")
    panel.locator('[data-action="check"]').click()
    assert "siły wypadkowej FW2" in panel.locator("[data-message]").inner_text()
    page.evaluate("goTo(4,'own',{scroll:false});state.tabs['4-own']=0;update()")
    panel = page.locator('.panel[data-side="own"]')
    panel.locator('[data-value="1"]').fill("4")
    panel.locator('[data-action="check"]').click()
    assert "Ujemny fragment prędkości" in panel.locator("[data-message]").inner_text()
    assert panel.locator("img").first.evaluate("i=>i.complete&&i.naturalWidth>0")
    # theory: sections and figures
    figs = 0
    for t in topics:
        page.evaluate(f"goTo({t},'theory',{{scroll:false}})")
        box = page.locator("#topic-intro")
        assert box.locator("h4").count() >= 4
        figs += box.locator(".intro-figure svg").count()
        assert "_" not in box.inner_text()
        if shots: page.screenshot(path=f"{shots}/mech-{t}-theory.png", full_page=True)
    assert figs == 17, figs
    # navigation across sections
    page.evaluate("goTo(8,'own',{scroll:false})")
    assert "Bryła sztywna · Temat 1" in page.locator("#next-step").inner_text(), page.locator("#next-step").inner_text()
    page.locator("#toc .toc-sections [data-section-go='Termodynamika']").click()
    assert page.title() == "fizLOGOS · Termodynamika" and page.url.endswith("#termodynamika")
    assert page.locator("#progress").inner_text() == "0 / 98 oddanych"  # 40 + 58 ze zbioru CKE 2015
    page.locator("#toc .toc-sections [data-section-go='Mechanika']").click()
    assert page.evaluate("state.topic") == 8
    page.reload(); page.locator("#part-tabs button").first.wait_for()
    assert page.evaluate("state.topic") == 8 and page.locator("#progress").inner_text() == "54 / 141 oddanych"
    mobile = browser.new_page(viewport={"width": 390, "height": 839}, offline=True)
    mobile.goto(target); mobile.locator("#part-tabs button").first.wait_for()
    if shots: mobile.screenshot(path=f"{shots}/mech-mobile.png", full_page=True)
    mobile.locator("#toc-toggle").click()
    if shots: mobile.screenshot(path=f"{shots}/mech-mobile-toc.png")
    assert not errors, errors
    print(f"OK mechanika: {checked} podzadań, w tym {official_checked} przypadków CKE, nawigacja między działami")
    browser.close()
