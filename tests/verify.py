from os import environ
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
target = (root / "index.html").as_uri() + "#termodynamika"
edge = Path("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe")
browser_path = environ.get("FIZLOGOS_BROWSER") or (str(edge) if edge.exists() else None)
def go(pg, topic, part="cke"):
    pg.evaluate(f"document.querySelector('#toc .toc-step[data-toc-go=\"{topic}:{part}\"]').click()")
    pg.locator(f'#part-tabs button[data-part="{part}"][aria-pressed="true"]').wait_for()


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=browser_path, headless=True)
    page = browser.new_page(viewport={"width": 1440, "height": 1024})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(target)
    page.locator("#part-tabs button").first.wait_for()
    assert page.title() == "fizLOGOS · Termodynamika"
    tabs = page.locator("#part-tabs")
    assert tabs.locator('[data-part="theory"]').get_attribute("aria-pressed") == "true"
    assert "6 sekcji" in tabs.inner_text() and "0/3 sprawdzone" in tabs.inner_text()
    assert tabs.locator("button").count() == 5  # + krok „Zbiór 2015”
    assert page.locator("#toc").inner_text().count("0/5 kroków") == 3 and "0/7 kroków" in page.locator("#toc").inner_text()
    assert page.locator("#toc").is_visible() and page.locator("#toc-toggle").is_hidden()
    assert page.locator("#toc details[open]").count() == 1
    assert page.locator("#toc [data-subtask]").count() == 0 and page.locator("#toc [data-section]").count() == 6
    assert page.locator("#panels").is_hidden() and page.locator("#compare").is_hidden()
    intro = page.locator(".intro-box")
    assert intro.locator(".intro-question details").first.get_attribute("open") is None
    intro.locator(".intro-question summary").first.click()
    assert "Z wody" in intro.locator(".intro-question details").first.inner_text()
    assert intro.locator(".intro-figure svg").count() == 3
    page.mouse.wheel(0, 3000)
    page.wait_for_function("document.getElementById('part-tabs').getBoundingClientRect().y < 20")
    assert tabs.is_visible() and tabs.bounding_box()["y"] < 20
    intro.locator(".intro-next [data-go]").click()
    assert page.locator("#topic-intro").is_hidden()
    assert page.locator(".panel").count() == 1 and page.locator(".panel.cke").is_visible()
    assert tabs.locator('[data-part="cke"]').get_attribute("aria-pressed") == "true"
    assert tabs.locator('[data-part="theory"]').get_attribute("data-done") == "true"
    assert "1/5 kroków" in page.locator('#toc [data-topic-sum="0"]').inner_text()
    assert "Dalej: CKE · czerwiec 2025" in page.locator("#next-step").inner_text()
    gap = page.evaluate("document.getElementById('panels').getBoundingClientRect().top - document.getElementById('part-tabs').getBoundingClientRect().bottom")
    assert 0 <= gap < 40, gap
    page.reload()
    assert page.locator(".panel.cke").is_visible()
    page.locator("#next-step [data-go]").click()
    assert page.locator(".panel").count() == 1 and page.locator('.panel[data-side="cke2"]').is_visible()
    assert page.locator("#compare").is_hidden()
    assert "Dalej: CKE · Zbiór 2015" in page.locator("#next-step").inner_text()
    page.locator("#next-step [data-go]").click()
    assert page.locator(".panel").count() == 1 and page.locator('.panel[data-side="cke3"]').is_visible()
    assert "Dalej: Zadania fizLOGOS" in page.locator("#next-step").inner_text()
    page.locator("#next-step [data-go]").click()
    assert page.locator(".panel").count() == 1 and page.locator(".panel.own").is_visible()
    assert "Dalej: Temat 2: Praca i pierwsza zasada" in page.locator("#next-step").inner_text()
    page.locator("#next-step [data-go]").click()
    assert page.locator('#toc [data-topic-sum="1"]').get_attribute("aria-current") == "true"
    assert page.locator("#topic-intro").is_visible()
    page.locator("#compare").wait_for(state="hidden")
    go(page, 2)
    page.locator("#compare").click()
    assert page.locator(".panel").count() == 2
    for image in page.locator(".diagram img").all():
        assert image.evaluate("(img) => img.complete && img.naturalWidth > 100")

    cke = page.locator(".panel.cke")
    own = page.locator(".panel.own")
    cke.locator("[data-action=check]").click()
    assert "Uzupełnij" in cke.locator("[data-message]").inner_text()
    assert page.locator("#progress").inner_text() == "0 / 98 oddanych"
    for i, token in enumerate(("P", "F", "P")):
        cke.locator(f'input[data-value="{i}"][value="{token}"]').check()
    cke.locator("[data-action=check]").click()
    assert "2/2 pkt" in cke.locator("[data-message]").inner_text()
    assert page.locator("#progress").inner_text() == "1 / 98 oddanych"
    cke.locator("[data-action=hint]").click()
    assert "V ∝ T/p" in cke.locator(".hint").inner_text()
    own.locator('[data-task="1"]').click()
    own.locator("[data-value]").fill("4/9")
    own.locator("[data-note]").fill("W stanie A i D T jest identyczne, więc V ∝ 1/p.")
    own.locator("[data-action=check]").click()
    assert "1/1 poprawnych" in own.locator("[data-message]").inner_text()
    own.locator("[data-value]").fill("2,25")
    own.locator("[data-action=check]").click()
    assert "odwrotny stosunek" in own.locator("[data-message]").inner_text()
    own.locator("[data-value]").fill("x")
    own.locator("[data-action=check]").click()
    assert "Wpisz liczbę" in own.locator("[data-message]").inner_text()
    own.locator("[data-value]").fill("4/9")
    own.locator("[data-action=check]").click()
    page.reload()
    assert own.locator("[data-value]").input_value() == "4/9"
    assert "identyczne" in own.locator("[data-note]").input_value()
    assert page.locator("#progress").inner_text() == "2 / 98 oddanych"

    cke.locator('[data-task="1"]').click()
    box = cke.locator(".sketch canvas").bounding_box()
    page.mouse.move(box["x"] + 30, box["y"] + 30)
    page.mouse.down()
    page.mouse.move(box["x"] + 100, box["y"] + 65, steps=3)
    page.mouse.up()
    assert page.evaluate("JSON.parse(localStorage.getItem('fizlogos.postep.v3')).answers['03:maj-2025:6.2'].strokes[0].length") > 1
    cke.locator("[data-action=clear-sketch]").click()
    assert page.evaluate("JSON.parse(localStorage.getItem('fizlogos.postep.v3')).answers['03:maj-2025:6.2'].strokes.length") == 0
    page.locator("#mode").click()
    assert page.locator(".solution, [data-action=hint], .meta-links a:nth-child(2)").count() == 0
    own.locator("[data-action=check]").click()
    assert "Odpowiedź zapisana" in own.locator("[data-message]").inner_text()
    page.locator("#mode").click()
    page.locator("#compare").click()
    assert page.locator(".panel").count() == 1
    page.locator("#compare").click()
    go(page, 0)
    assert page.locator("#science-lesson").is_hidden()
    assert page.locator("#bridge").is_hidden()
    cke.locator('[data-task="2"]').click()
    assert cke.locator(".diagram").count() == 2
    cke.locator(".diagram.task-extra").click()
    assert page.locator("#zoom").is_visible()
    page.keyboard.press("Escape")
    assert not page.locator("#zoom").is_visible()
    cke.locator('input[value="D"]').check()
    cke.locator("[data-action=check]").click()
    assert "1/1 pkt" in cke.locator("[data-message]").inner_text()
    assert page.locator(".phase-chart").is_visible()
    assert page.locator("#bridge").is_hidden()

    for i in range(3):
        go(page, i)
        for side in (cke, own):
            for j in range(3):
                side.locator(f'[data-task="{j}"]').click()
                assert side.locator(".prompt").inner_text()
    def answer(panel, task, values):
        panel.locator(f'[data-task="{task}"]').click()
        for i, value in enumerate(values):
            panel.locator(f'input[data-value="{i}"]').fill(value)
        panel.locator("[data-action=check]").click()
        return panel.locator("[data-message]").inner_text()

    cases = [
        (2, cke, 2, ["5"], "1/1 poprawnych"),
        (2, cke, 2, ["-5"], "Wartość bezwzględna jest poprawna"),
        (2, cke, 2, ["3"], "użyj Cp = Cv + R"),
        (0, cke, 0, ["336000"], "Wartość jest poprawna w J/kg"),
        (0, cke, 0, ["3,36·10^5"], "podziel wynik przez 1000"),
        (0, cke, 0, ["378"], "Sprawdź jeden krok"),
        (0, cke, 1, ["2,05"], "1/1 poprawnych"),
        (0, cke, 1, ["1,9"], "1/1 poprawnych"),
        (0, cke, 1, ["0,5"], "Sprawdź jeden krok"),
        (0, own, 1, ["100000"], "Wartość jest poprawna w J/kg"),
        (0, own, 1, ["120"], "Sprawdź jeden krok"),
        (0, own, 2, ["1,3"], "1/1 poprawnych"),
        (0, own, 2, ["0,75"], "Sprawdź jeden krok"),
        (1, cke, 2, ["2,1"], "Wartość jest poprawna w kJ"),
        (1, cke, 2, ["2625"], "Sprawdź jeden krok"),
        (1, cke, 2, ["1050"], "Sprawdź jeden krok"),
        (1, own, 0, ["6,25"], "Sprawdź jeden krok"),
        (1, own, 0, ["2,5"], "Sprawdź jeden krok"),
        (1, own, 2, ["1650", "600"], "Sprawdź jeden krok"),
        (1, own, 2, ["1650", "1200"], "Sprawdź jeden krok"),
        (1, own, 2, ["1,65", "1,8"], "Wartość jest poprawna w kJ"),
        (1, own, 2, ["1650", "1800"], "2/2 poprawnych"),
    ]
    for topic, side, task, values, expected in cases:
        go(page, topic)
        text = answer(side, task, values)
        assert expected in text, (topic, task, values, text)

    go(page, 0)
    assert page.locator("#bridge").is_hidden()
    answer(own, 0, ["1"] * own.locator("input[data-value]").count())
    assert page.locator("#bridge").is_visible()
    page.reload()
    assert page.locator("#bridge").is_visible()
    go(page, 0, "theory")
    assert page.locator("#topic-intro").is_visible() and page.locator("#science-lesson").is_hidden()
    page.locator('#part-tabs [data-part="cke"]').click()
    assert page.locator("#phase-title").inner_text() == "Topnienie substancji"
    page.locator('[data-phase="2"]').click()
    assert "Ogrzewanie cieczy" in page.locator("#phase-title").inner_text()
    assert "Zaznaczony odcinek CD" in page.locator(".phase-chart figcaption").inner_text()
    page.locator('[data-phase="1"]').click()
    own.locator('[data-task="1"]').click()
    assert "jeden kilogram" in own.locator(".plain-brief").inner_text()
    own.locator('[data-action="theory"]').click()
    assert "dżul na sekundę" in own.locator(".why p").inner_text()
    assert own.locator(".hint-ladder li").count() == 0
    for level in range(1, 4):
        own.locator('[data-action="hint"]').click()
        assert own.locator(".hint-ladder li").count() == level
    assert own.locator('[data-action="hint"]').is_disabled()
    text = answer(own, 1, ["120"])
    assert "0/1 poprawnych" in text
    assert "moc całej grzałki" not in text
    own.locator('[data-probe="0"]').fill("200")
    own.locator('[data-probe-check="0"]').click()
    assert "Dobrze odczytujesz" in own.locator('.probe-step').nth(0).locator('[role=status]').inner_text()
    own.locator('[data-probe="1"]').fill("48")
    own.locator('[data-probe-check="1"]').click()
    assert "Wpisałeś pełną moc grzałki" in own.locator('.probe-step').nth(1).locator('[role=status]').inner_text()
    own.locator('[data-probe="1"]').fill("40")
    own.locator('[data-probe-check="1"]').click()
    assert "Poprawnie uwzględniasz straty" in own.locator('.probe-step').nth(1).locator('[role=status]').inner_text()
    own.locator('[data-probe="2"]').fill("8000")
    own.locator('[data-probe-check="2"]').click()
    own.locator('[data-action="retry"]').click()
    assert own.locator("[data-value]").evaluate("(el) => el === document.activeElement")
    assert "1/1 poprawnych" in answer(own, 1, ["100"])
    assert own.locator('.probe-result[data-ok="true"]').count() == 3
    own.locator('[data-reason="1"]').check()
    assert "Moc grzałki przez cały czas wynosi 48 W" in own.locator("[data-reason-feedback]").inner_text()
    own.locator('[data-reason="0"]').check()
    assert "40 J w każdej sekundzie" in own.locator("[data-reason-feedback]").inner_text()
    page.reload()
    assert own.locator('.probe-step .probe-result[data-ok="true"]').count() == 3
    assert own.locator('[data-reason="0"]').is_checked()
    own.locator("[data-related]").click()
    assert cke.locator("[aria-current=step]").inner_text().startswith("21.1")
    page.locator("#mode").click()
    assert page.locator(".plain-brief, .phase-chart, .probe-card, .solution, [data-action=hint]").count() == 0
    page.locator("#mode").click()
    assert own.locator('.probe-step .probe-result[data-ok="true"]').count() == 3

    go(page, 1, "theory")
    assert "2.8 Energia wewnętrzna jako funkcja stanu" in page.locator(".intro-box").inner_text()
    page.locator('#part-tabs [data-part="cke"]').click()
    assert "Współrzędne stanu gazu" in page.locator("#phase-title").inner_text()
    assert page.locator(".phase-chart svg").is_visible()
    page.locator('[data-phase="1"]').click()
    assert "Siła nacisku na tłok" in page.locator(".phase-chart figcaption").inner_text()
    page.locator('[data-phase="2"]').click()
    assert "ΔU = Q + W" in page.locator(".phase-equation").inner_text()
    lesson_text = page.locator("#science-lesson").inner_text()
    assert "ACB" not in lesson_text and "trapez" not in lesson_text
    cke.locator('[data-task="2"]').click()
    assert "pracę" in cke.locator(".plain-brief").inner_text()
    cke.locator('[data-action="hint"]').click()
    assert cke.locator(".hint-ladder li").count() == 1
    cke.locator('[data-action="hint"]').click()
    assert "trapezu" in cke.locator(".hint-ladder li").last.inner_text()

    assert "1/2 poprawnych" in answer(own, 1, ["400", "600"])
    assert "1/2 poprawnych" in answer(own, 2, ["1610", "1800"])
    assert not own.locator(".carried").is_visible()
    assert "1/2 poprawnych" in answer(own, 2, ["1600", "1800"])
    assert "1200 J + 400 J" in own.locator(".carried").inner_text()
    assert "Na drodze AB" in own.locator(".carried").inner_text()
    assert "Na drodze ACB" not in own.locator(".carried").inner_text()
    own.locator('[data-action="previous-work"]').click()
    assert own.locator("[aria-current=step]").inner_text().startswith("2.2")
    assert "2/2 poprawnych" in answer(own, 1, ["450", "600"])
    own.locator('[data-task="2"]').click()
    assert own.locator('input[data-value="0"]').input_value() == "1600"
    assert not own.locator(".carried").is_visible()
    assert "2/2 poprawnych" in answer(own, 2, ["1650", "1800"])
    own.locator('[data-reason="0"]').check()
    assert "150 J" in own.locator("[data-reason-feedback]").inner_text()
    own.locator("[data-related]").click()
    assert cke.locator("[aria-current=step]").inner_text().startswith("6.3")
    page.locator("#mode").click()
    assert page.locator(".phase-chart, .intro-box, .plain-brief, .carried, .reason-card").count() == 0
    assert page.locator('#part-tabs [data-part="theory"]').count() == 0
    page.locator("#mode").click()
    go(page, 3)
    assert page.locator("#part-tabs button").count() == 7 and page.locator("#topic-intro").is_hidden()
    assert page.locator("#science-lesson").is_hidden() and page.locator("#compare").is_visible()
    assert "PDF" not in page.locator(".panel.cke .meta-links").inner_text()
    def answer4(side, task, values):
        go(page, 3, side)
        panel = page.locator(f'.panel[data-side="{side}"]')
        panel.locator(f'[data-task="{task}"]').click()
        for i, value in enumerate(values):
            panel.locator(f'input[data-value="{i}"]').fill(value)
        panel.locator("[data-action=check]").click()
        return panel.locator("[data-message]").inner_text()
    assert "1/1 poprawnych" in answer4("cke", 3, ["4/27"])
    assert "1/1 poprawnych" in answer4("cke", 3, ["14,8 %"])
    assert "względem ciepła pobranego" in answer4("cke", 3, ["0,174"])
    assert "dopisz znak %" in answer4("cke", 3, ["14,8"])
    assert "względem ciepła pobranego" in answer4("cke", 3, ["17,4%"])
    assert "1/1 poprawnych" in answer4("cke2", 2, ["0,12"])
    assert "1/1 poprawnych" in answer4("cke2", 2, ["12%"])
    assert "Cp = 5R/2" in answer4("cke2", 2, ["0,19"])
    assert "1/1 poprawnych" in answer4("cke3", 1, ["660"])
    assert "1/1 poprawnych" in answer4("cke4", 2, ["4290"])
    assert "Wpisz liczbę" in answer4("cke4", 2, ["4290%"])
    assert "kelwinach" in answer4("cke4", 2, ["51180"])
    assert "Wpisz liczbę" in answer4("own", 0, ["1200", "6000", "20%"])
    assert "2/2 poprawnych" in answer4("own", 2, ["4", "10"])
    assert "Cp" in answer4("own", 0, ["1200", "4200", "0,2"])
    assert "przeciwne znaki" in answer4("own", 1, ["1200", "1800"])
    go(page, 3, "cke2")
    coach = page.locator('.panel[data-side="cke2"]')
    coach.locator('[data-task="2"]').click()
    assert "Co masz zrobić?" in coach.inner_text()
    coach.locator("[data-action=hint]").click()
    assert coach.locator(".hint-ladder li").count() == 1
    go(page, 3, "theory")
    intro4 = page.locator("#topic-intro")
    assert "4.8 Procesy odwracalne" in intro4.inner_text() and intro4.locator(".intro-figure svg").count() == 8
    go(page, 1, "theory")
    assert "2.9 Przemiana adiabatyczna" in page.locator("#topic-intro").inner_text()
    go(page, 3, "cke3")
    proof = page.locator('.panel[data-side="cke3"]')
    proof.locator('[data-task="0"]').click()
    proof.locator("[data-action=check]").click()
    assert "Zapisz uzasadnienie" in proof.locator("[data-message]").inner_text()
    proof.locator("[data-note]").fill("ΔU = 0 w cyklu, pole pod sprężaniem większe.")
    proof.locator("[data-action=check]").click()
    assert "Uzasadnienie zapisane" in proof.locator("[data-message]").inner_text()
    go(page, 1, "cke2")
    adiab = page.locator('.panel[data-side="cke2"]')
    for i, v in enumerate("PFP"):
        adiab.locator(f'input[data-value="{i}"][value="{v}"]').check()
    adiab.locator("[data-action=check]").click()
    assert "2/2 pkt" in adiab.locator("[data-message]").inner_text()
    assert not errors, errors

    # Odpowiedzi przepisane z oficjalnych kluczy, z jednostkami wskazanymi w polach.
    cke_tasks = [
        (0, "cke", [("21.1", ("336",)), ("21.2", ("2",)), ("21.3", "D")]),
        (0, "cke2", [("6", ("0,47",))]),
        (1, "cke", [("6.1", "PP"), ("6.2", ("25/4",)), ("6.3", ("2100",))]),
        (1, "cke2", [("7.1", "PFP"), ("7.2", ("1,67",)), ("7.3", ("124",))]),
        (2, "cke", [("6.1", "PFP"), ("6.2", ("1", "3", "3/2")), ("6.3", ("5",))]),
        (2, "cke2", [("7.1", "PP"), ("7.2", ("1203",)), ("7.3", "C")]),
        (3, "cke", [("6.1", "B"), ("6.2", "PP"), ("6.3", ("2/3",)), ("6.4", ("14,8%",))]),
        (3, "cke2", [("5.1", "PP"), ("5.2", ("1/2",)), ("5.3", ("12%",))]),
        (3, "cke3", [
            ("22.1", "ΔU = 0; |W_spr| > |W_roz|, więc |Q_odd| > |Q_pob|."),
            ("22.2", ("660",)),
        ]),
        (3, "cke4", [("23.1", "A"), ("23.2", "PFF"), ("23.3", ("4290",))]),
    ]
    official = browser.new_page(viewport={"width": 1440, "height": 1024})
    official.goto(target)
    for topic, side, entries in cke_tasks:
        go(official, topic, side)
        panel = official.locator(f'.panel[data-side="{side}"]')
        assert panel.locator("[data-task]").count() == len(entries)
        for i, (number, expected) in enumerate(entries):
            step = panel.locator(f'[data-task="{i}"]')
            step.click()
            assert step.inner_text().split()[0] == number, (topic, side, number)
            maximum = panel.locator(".points").inner_text().split("–")[-1].split()[0]
            if isinstance(expected, tuple):
                for j, value in enumerate(expected):
                    panel.locator(f'input[data-value="{j}"]').fill(value)
                result = f"{len(expected)}/{len(expected)} poprawnych wyników"
            elif number == "22.1":
                panel.locator("[data-note]").fill(expected)
                result = "Uzasadnienie zapisane"
            else:
                for j, choice in enumerate(expected):
                    panel.locator(f'input[data-value="{j}"][value="{choice}"]').check()
                result = f"{maximum}/{maximum} pkt"
            panel.locator("[data-action=check]").click()
            message = panel.locator("[data-message]").inner_text()
            assert result in message, (topic, side, number, message)
    assert official.locator("#progress").inner_text() == "28 / 98 oddanych"
    panel.locator(".solution summary").click()
    assert "w nagłówku zadania" in panel.locator(".solution .task-standard").inner_text().lower()
    assert "przy 2 pkt" in panel.locator(".solution .task-standard").inner_text()
    panel.locator('[data-task="0"]').click()
    panels_alt = panel.locator(".task-extra img").get_attribute("alt")
    assert "B: kierunki prac jak w A" in panels_alt
    assert "C: praca rozprężania wpływa, praca sprężania wypływa" in panels_alt
    go(official, 2)
    sketch = official.locator(".panel.cke")
    sketch.locator('[data-task="1"]').click()
    assert sketch.locator("canvas").is_visible()
    sketch.locator(".solution summary").click()
    assert "łuku izotermy przechodzącego przez X" in sketch.locator(".solution .task-standard").inner_text()
    author_answers = (
        (("200",), ("100",), ("4/3",)),
        (("5",), ("450", "600"), ("1650", "1800")),
        ("PFF", ("4/9",), "0−"),
        (("1200", "6000", "0,20"), ("600", "1800"), ("4", "10")),
    )
    for topic, tasks in enumerate(author_answers):
        go(official, topic, "own")
        panel = official.locator('.panel[data-side="own"]')
        assert panel.locator("[data-task]").count() == len(tasks)
        for task, values in enumerate(tasks):
            panel.locator(f'[data-task="{task}"]').click()
            if isinstance(values, tuple):
                for i, value in enumerate(values):
                    panel.locator(f'input[data-value="{i}"]').fill(value)
                expected = f"{len(values)}/{len(values)} poprawnych wyników"
            else:
                for i, value in enumerate(values):
                    panel.locator(f'input[data-value="{i}"][value="{value}"]').check()
                expected = f"{len(values)}/{len(values)} poprawnych wskazań"
            panel.locator("[data-action=check]").click()
            assert expected in panel.locator("[data-message]").inner_text(), (topic, task, expected)
            if values == "0−":
                panel.locator(".solution summary").click()
                assert panel.locator("[data-method]").count() == 2
    assert official.locator("#progress").inner_text() == "40 / 98 oddanych"
    official.close()

    mobile = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
    mobile.goto(target)
    mobile.locator('#part-tabs [data-part="cke"]').click()
    assert mobile.evaluate("document.documentElement.scrollWidth") == 390
    mobile.locator("#compare").click()
    assert mobile.evaluate("document.documentElement.scrollWidth") == 390
    boxes = mobile.locator(".panel").all()
    assert boxes[1].bounding_box()["y"] > boxes[0].bounding_box()["y"]
    go(mobile, 0)
    assert mobile.locator("#science-lesson").is_hidden()
    mobile_cke = mobile.locator(".panel.cke")
    mobile_cke.locator('[data-task="2"]').click()
    mobile_cke.locator('input[value="D"]').check()
    mobile_cke.locator("[data-action=check]").click()
    assert mobile.evaluate("document.documentElement.scrollWidth") == 390
    assert mobile.locator(".phase-chart").is_visible()
    go(mobile, 1)
    mobile.locator('button[data-phase="2"]').click()
    assert mobile.evaluate("document.documentElement.scrollWidth") == 390
    assert mobile.locator(".phase-chart svg").is_visible()
    for topic in range(3):
        go(mobile, topic, "theory")
        mobile.locator(".intro-why summary").first.click()
        assert mobile.evaluate("document.documentElement.scrollWidth") == 390, topic
    nav = browser.new_page(viewport={"width": 1440, "height": 900})
    nav.goto(target)
    toc = nav.locator("#toc")
    assert toc.is_visible() and toc.locator("details[open]").count() == 1
    assert toc.locator('[data-toc-go="0:theory"][data-section]').count() == 6
    toc.locator('[data-toc-go="0:theory"][data-section="2"]').click()
    head = nav.locator("#topic-intro h4").nth(2)
    assert "1.3" in head.inner_text()
    top = head.bounding_box()["y"]
    assert 0 < top - nav.locator("#part-tabs").bounding_box()["height"] < 60, top
    nav.mouse.wheel(0, 10)
    nav.wait_for_timeout(100)
    assert toc.locator('[data-toc-go="0:theory"][data-section="2"]').get_attribute("aria-current") == "true"
    assert toc.bounding_box()["y"] < 20
    toc.locator('summary[data-topic-sum="1"]').click()
    assert toc.locator('[data-topic-sum="1"]').get_attribute("aria-current") == "true"
    assert nav.locator('#part-tabs [aria-pressed="true"]').count() == 1
    assert nav.evaluate("document.body.dataset.mode") == "study" and nav.evaluate("document.body.dataset.section") == "termodynamika"
    toc.locator('.toc-step[data-toc-go="1:cke"]').click()
    toc.locator('[data-toc-go="1:cke"][data-subtask="1"]').click()
    assert toc.locator('[data-topic-sum="1"]').get_attribute("aria-current") == "true"
    assert nav.locator(".panel.cke [aria-current=step]").inner_text().startswith("6.2")
    assert toc.locator("details[open]").count() == 1
    nav.close()
    small = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
    small.goto(target)
    assert not small.locator("#toc").is_visible()
    small.locator("#toc-toggle").click()
    small.wait_for_timeout(300)
    assert small.locator("#toc").is_visible()
    assert small.evaluate("document.documentElement.scrollWidth") == 390
    small.locator('#toc .toc-step[data-toc-go="0:own"]').click()
    small.wait_for_timeout(300)
    small.locator("#toc-toggle").click()
    small.wait_for_timeout(300)
    small.locator('#toc [data-toc-go="0:own"][data-subtask="2"]').click()
    small.wait_for_timeout(300)
    assert not small.locator("#toc").is_visible()
    assert small.locator(".panel.own [aria-current=step]").inner_text().startswith("1.3")
    small.locator("#toc-toggle").click()
    small.wait_for_timeout(300)
    small.mouse.click(370, 400)
    small.wait_for_timeout(300)
    assert not small.locator("#toc").is_visible()
    small.close()
    old = browser.new_page()
    old.goto(target)
    old.evaluate("""localStorage.removeItem('fizlogos.postep.v3'); localStorage.setItem('fizlogos.termolab.v1', JSON.stringify({topic:1, view:'both',
      answers:{'1-cke-0':{values:{0:'336'},note:'',checked:true,hint:false,method:{},strokes:[]}, '0-own-1':{values:{0:'4/9'},note:'',checked:true,hint:false,method:{},strokes:[]}},
      parts:{1:'tasks'}}))""")
    old.reload()
    assert old.locator('#toc [data-topic-sum="0"]').get_attribute("aria-current") == "true"
    assert old.locator(".panel.cke [data-value]").input_value() == "336"
    saved = old.evaluate("JSON.parse(localStorage.getItem('fizlogos.postep.v3'))")
    assert saved["ver"] == 3 and "03:own:3.2" in saved["answers"] and saved["attempted"]["01:informator-21:21.1"], saved
    browser.close()
print("OK: 40 podzadań (28 CKE sprawdzone z kluczami), wstęp do tematu 4, wskazówki do zadań CKE, wiązka T04, kroki teoria/CKE/fizLOGOS, spis treści, przeniesienie starych zapisów, wstępy do 3 tematów, 2 lekcje, stopnie pomocy, błędna odpowiedź i błąd przeniesiony, przejście do CKE, zapis odpowiedzi, tryby i telefon")
