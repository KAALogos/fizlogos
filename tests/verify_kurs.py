from os import environ
from pathlib import Path

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
URI = (ROOT / "index.html").as_uri()
EDGE = Path("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe")
BROWSER = environ.get("FIZLOGOS_BROWSER") or (str(EDGE) if EDGE.exists() else None)

# Results checked against the exercise data or the published CKE key.
OWN = {
    "W01": ((0.4, -0.2), (1.4, 0.2), (0.8,)),
    "W02": ((2, 0.1, 5), (3.8, 4.2), None),
    "MG01": ((6.667,), (4,), None),
    "MG02": ((12.8, 2), (1,), (0.12,)),
    "MG03": ((2, 4), None, (23, 23 * 2**0.5, 0.15, 34.5)),
    "FO01": ((0.5, 1000 / 680), (16, 4), (722.5, 320 / 680)),
    "FO02": ((19.47, 400), (41.81,), (20,)),
    "FO03": ((16.26, 700), (3, 0.811), (125,)),
    "FO04": ((30, 10 / 3), (-60, 3), None),
    "FA01": ((2.55, 1240 / 2.55), (1.36,), (5800, 16)),
    "FA02": ((1240 / 2.3,), (0.8,), (3,)),
    "FJ01": ((10, 8), (1.1 / 1.3,), (511, 180)),
    "FJ02": ((222, 87, 135), (0.00239, 2.226), (-4.6575,)),
    "FJ03": ((6,), (35,), (17190,)),
    "FJ04": ((2,), (224, 1120), None),
}
CKE = {
    "MG03": (("P", "P", "P"), None),
    "FO02": ((5,),),
    "FO03": ((0.064,),),
    "FA01": ((0.145,), None, (24.2,)),
    "FA02": (("maleją", "maleje"), (1.334,), (0.0106,), None),
    "FJ03": (None, (0.21,), (164.23793,)),
}


def verify_panel(page, side, expected):
    page.locator(f'#part-tabs [data-part="{side}"]').click()
    panel = page.locator(f'.panel[data-side="{side}"]')
    if side == "cke":
        links = panel.locator(".meta-links a")
        # przed próbą bez klucza i rozwiązania
        assert links.count() == 1 and panel.locator(".solution").count() == 0
        panel.locator('[data-action="give-up"]').click()
        assert links.count() == 2
        assert all(
            "bip.cke.gov.pl/attachments/download/10000#page=" in href
            for href in links.evaluate_all("anchors => anchors.map(a => a.href)")
        )
    assert panel.locator("[data-task]").count() == len(expected)
    for index, values in enumerate(expected):
        panel.locator(f'[data-task="{index}"]').click()
        if values is None:
            panel.locator("[data-note]").fill("Zapis próby i ocena według jawnych kryteriów.")
        elif isinstance(values[0], str):
            for n, value in enumerate(values):
                panel.locator(f'input[name="{side}-{n}"][value="{value}"]').check()
        else:
            for n, value in enumerate(values):
                panel.locator(f'[data-value="{n}"]').fill(f"{value:.8g}".replace(".", ","))
        panel.locator('[data-action="hint"]').click()
        assert panel.locator("[data-message]").inner_text().strip()
        panel.locator('[data-action="check"]').click()
        message = panel.locator("[data-message]").inner_text()
        if values is None:
            assert "Uzasadnienie zapisane" in message, message
        elif isinstance(values[0], str):
            assert " pkt" in message and "0/" not in message, message
        else:
            assert f"{len(values)}/{len(values)} poprawnych" in message, message
        solution = panel.locator(".solution")
        solution.locator("summary").click()
        assert solution.locator("p").first.is_visible()
        assert "^{" not in panel.inner_text()
    page.locator("#part-tabs [data-part='theory']").click()


def verify_magnetism(page):
    def show_topic(code):
        page.evaluate(
            """code => goTo(bundles.findIndex(bundle => bundle.code === code),
              'theory', {scroll:false})""",
            code,
        )
        figure = page.locator("#topic-intro .intro-figure-wide svg")
        assert figure.is_visible()
        assert figure.get_attribute("aria-label")
        assert figure.evaluate(
            "svg => svg.parentElement.scrollWidth === svg.parentElement.clientWidth"
        )

    lab = page.locator("#sim-lab")
    show_topic("MG01")
    assert lab.is_visible() and lab.locator("canvas").is_visible()

    show_topic("MG02")
    for theme in ("laboratorium", "antracyt", "monografia"):
        page.locator(f'[data-theme-pick="{theme}"]').click()
        assert page.locator("html").get_attribute("data-theme") == theme
        assert lab.locator("svg").is_visible()

    lab.get_by_role("button", name="Od początku").click()  # symulacja rusza sama
    assert "Fᵧ = 2,000 mN" in lab.locator(".mg-summary").inner_text()
    lab.get_by_role("combobox", name="Znak ładunku").select_option("-1")
    assert "Fᵧ = −2,000 mN" in lab.locator(".mg-summary").inner_text()
    field = lab.get_by_role("slider", name="Indukcja B")
    field.press("Home")
    assert "Siła wynosi zero" in lab.locator(".mg-summary").inner_text()
    field.press("End")
    lab.get_by_role("slider", name="Kąt α względem osi pola").press("End")
    assert "Siła wynosi zero" in lab.locator(".mg-summary").inner_text()
    assert "2,000 mJ" in lab.locator(".mg-read").inner_text()

    show_topic("MG03")
    page.clock.install()
    position = lab.get_by_role("slider", name="Położenie magnesu x")
    speed = lab.get_by_role("slider", name="Prędkość ruchu u")
    lab.get_by_role("button", name="Od początku").click()
    speed.press("Home")
    assert "SEM dodatnia" in lab.locator(".mg-summary").inner_text()
    speed.press("End")
    assert "SEM ujemna" in lab.locator(".mg-summary").inner_text()
    speed.fill("0")
    assert "SEM = 0" in lab.locator(".mg-summary").inner_text()

    # From the left edge, 0.01 m/s advances ~0.00017 m per frame at 60 Hz.
    # Rounding to the slider step after each frame would leave x at −0.4 m.
    position.press("Home")
    speed.press("ArrowRight")
    lab.get_by_role("button", name="Odtwórz").press("Enter")
    page.clock.run_for(600)
    assert -0.396 <= float(position.input_value()) <= -0.393
    lab.get_by_role("button", name="Pauza").press("Enter")
    paused = position.input_value()
    page.clock.run_for(400)
    assert position.input_value() == paused
    position.fill("0.399")
    speed.press("End")
    lab.get_by_role("button", name="Odtwórz").press("Enter")
    page.clock.run_for(100)
    assert float(position.input_value()) == 0.4
    assert float(speed.input_value()) == 0
    # Po dojściu do brzegu „Odtwórz” prowadzi magnes z powrotem.
    lab.get_by_role("button", name="Odtwórz").press("Enter")
    page.clock.run_for(100)
    assert float(speed.input_value()) < 0 and float(position.input_value()) < 0.4

    lab.get_by_role("button", name="Od początku").click()
    lab.get_by_role("button", name="Odtwórz").click()
    page.locator("#mode").click()
    assert lab.is_hidden()
    assert lab.locator(".mg-lab").count() == 0
    page.clock.run_for(100)
    page.locator("#mode").click()
    show_topic("MG03")
    assert lab.get_by_role("button", name="Pauza").is_visible()
    lab.get_by_role("button", name="Odtwórz").click()
    show_topic("MG01")
    page.clock.run_for(100)
    assert lab.is_visible() and lab.locator("canvas").is_visible()
    assert lab.locator(".mg-lab").count() == 0


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=BROWSER, headless=True)
    page = browser.new_page(viewport={"width": 1400, "height": 940}, offline=True)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(URI + "#metody")
    page.locator("#part-tabs button").first.wait_for()
    assert page.locator("#section-title").inner_text() == "Metody i pomiary"
    labels = page.locator("#toc .toc-sections button").all_text_contents()
    assert not page.locator("#sections").is_visible()
    assert [label.split(".")[0] for label in labels] == [
        "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII",
    ]
    counts = page.evaluate("""
      [intros.filter(Boolean).length, bundles.length, allKeys.length,
       allKeys.filter(key => key.includes('-own-')).length]
    """)
    assert counts == [42, 42, 282 + 479, 117], counts  # zbiór CKE 2015: 479 podzadań (Partia 1: 209, Partia 2: 270), teoria dla wszystkich 42 tematów w tym P4, P5, FJ05

    theory_figures = {
        "W01": "Ten sam ruch przedstawiony",
        "W02": "Pomiar wydłużenia sprężyny",
        "FO01": "Czoła fal emitowanych",
        "FO02": "Załamanie na granicy",
        "FO03": "Interferencja za dwiema szczelinami",
        "FO04": "Dwa układy z soczewką",
        "FA01": "Poziomy wodoru od",
        "FA02": "Fotoemisja z katody",
        "FJ01": "Zegar świetlny dla v = 0,8c",
        "FJ02": "Zapis nuklidu z liczbą masową A",
        "FJ03": "Krzywa rozpadu wykładniczego",
        "FJ04": "Rozszczepienie jądra uranu-235",
    }
    for code, expected in OWN.items():
        topic = page.evaluate("code => bundles.findIndex(bundle => bundle.code === code)", code)
        assert topic >= 24
        page.evaluate("topic => goTo(topic, 'theory', {scroll:false})", topic)
        intro = page.locator("#topic-intro")
        assert intro.is_visible()
        title = page.locator("#topic-title").inner_text()
        assert page.evaluate("topic => intros[topic].title", topic) == title
        assert intro.locator("h4").count() >= 2
        assert "^{" not in intro.inner_text()
        if code in theory_figures:
            figure = intro.get_by_role("img", name=theory_figures[code], exact=False)
            assert figure.is_visible()
            assert figure.evaluate("node => node.localName") == "svg"
        if code == "W02":
            lab = page.locator("#sim-lab")
            assert lab.get_by_role("img", name="Symulacja podziałki przyrządu", exact=False).is_visible()
            assert lab.locator('[data-result="unc"]').inner_text() == "±0,10 cm"
            lab.locator('[data-res="0.50"]').click()
            assert lab.locator('[data-result="unc"]').inner_text() == "±0,50 cm"
            lab.get_by_role("button", name="Nowa seria").click()
            assert lab.locator('[data-result="unc"]').is_visible()
            lab.get_by_role("button", name="Od początku").click()
            assert lab.locator('[data-result="unc"]').inner_text() == "±0,10 cm"
            page.locator("#mode").click()
            assert lab.is_hidden()
            page.locator("#mode").click()
            assert lab.is_visible()
        if code == "FO03":
            lab = page.locator("#sim-lab")
            assert lab.get_by_role("img", name="Wykres względnego natężenia", exact=False).is_visible()
            assert lab.locator('[data-result="light"]').inner_text() == "100,0%"
            assert lab.locator('[data-result="spacing"]').inner_text() == "2,00 mm"
            probe = lab.get_by_role("slider", name="Punkt pomiaru", exact=False)
            for _ in range(10):
                probe.press("ArrowLeft")
            assert probe.get_attribute("aria-valuetext") == "1,0 mm"
            assert lab.locator('[data-result="light"]').inner_text() == "0,0%"
            lab.get_by_role("slider", name="Rozstaw szczelin", exact=False).press("End")
            assert lab.locator('[data-result="spacing"]').inner_text() == "1,33 mm"
            lab.get_by_role("button", name="Ustawienia początkowe").click()
            assert lab.locator('[data-result="light"]').inner_text() == "100,0%"
            page.locator("#mode").click()
            assert lab.is_hidden()
            page.locator("#mode").click()
            assert lab.is_visible()
        if code == "FO04":
            lab = page.locator("#sim-lab")
            assert lab.get_by_role("img", name="Interaktywna konstrukcja biegu promieni", exact=False).is_visible()
            assert lab.locator('[data-result="y"]').inner_text() == "+36,0 cm"
            assert lab.locator('[data-result="m"]').inner_text() == "−2,00"
            lab.locator('[data-preset="virtual"]').click()
            assert lab.locator('[data-result="y"]').inner_text() == "−12,0 cm"
            assert lab.locator('[data-result="m"]').inner_text() == "+2,00"
            lab.locator('[data-preset="focus"]').click()
            assert lab.locator('[data-result="y"]').inner_text() == "∞"
            lab.locator('[data-preset="div"]').click()
            assert lab.locator('[data-result="y"]').inner_text() == "−7,2 cm"
            assert lab.locator('[data-result="m"]').inner_text() == "+0,40"
            lab.get_by_role("button", name="Statyczna").click()
            assert lab.get_by_role("button", name="Statyczna").get_attribute("aria-pressed") == "true"
            lab.get_by_role("button", name="Animacja").click()
            lab.get_by_role("button", name="Od początku").click()
            assert lab.locator('[data-result="y"]').inner_text() == "+36,0 cm"
            page.locator("#mode").click()
            assert lab.is_hidden()
            page.locator("#mode").click()
            assert lab.is_visible()
        if code == "FA02":
            lab = page.locator("#sim-lab")
            assert lab.get_by_role("img", name="Symulacja fotokomórki", exact=False).is_visible()
            assert lab.locator('[data-result="ek"]').inner_text() == "1,11 eV"
            assert lab.locator('[data-result="emission"]').inner_text() == "60%"
            lab.locator('[data-preset="below"]').click()
            assert lab.locator('[data-result="ek"]').inner_text() == "0,00 eV"
            assert lab.locator('[data-result="emission"]').inner_text() == "0% (brak emisji)"
            lab.locator('[data-preset="bright"]').click()
            assert lab.locator('[data-result="ek"]').inner_text() == "1,11 eV"
            assert lab.locator('[data-result="emission"]').inner_text() == "100%"
            lab.get_by_role("button", name="Cynk", exact=False).click()
            assert lab.locator('[data-result="ek"]').inner_text() == "0,00 eV"
            assert lab.locator('[data-result="emission"]').inner_text() == "0% (brak emisji)"
            lab.get_by_role("button", name="Statyczna").click()
            assert lab.get_by_role("button", name="Statyczna").get_attribute("aria-pressed") == "true"
            lab.get_by_role("button", name="Animacja").click()
            lab.get_by_role("button", name="Od początku").click()
            assert lab.locator('[data-result="ek"]').inner_text() == "1,11 eV"
            assert lab.locator('[data-result="emission"]').inner_text() == "60%"
            page.locator("#mode").click()
            assert lab.is_hidden()
            page.locator("#mode").click()
            assert lab.is_visible()
        if code == "FJ01":
            fig_wrap = intro.locator("figure.intro-figure").first
            assert fig_wrap.get_attribute("data-fig-style") == "quanta"
            fig_wrap.get_by_role("button", name="Feynman").click()
            assert fig_wrap.get_attribute("data-fig-style") == "feynman"
            fig_wrap.get_by_role("button", name="Quanta").click()
            assert fig_wrap.get_attribute("data-fig-style") == "quanta"

            lab = page.locator("#sim-lab")
            assert lab.get_by_role("img", name="Symulacja zegara świetlnego", exact=False).is_visible()
            assert lab.locator('[data-result="ratio"]').inner_text() == "1,67"
            assert lab.locator('[data-result="observed"]').inner_text() == "10,0 μs"
            lab.locator('[data-preset="0"]').click()
            assert lab.locator('[data-result="ratio"]').inner_text() == "1,00"
            assert lab.locator('[data-result="observed"]').inner_text() == "6,0 μs"
            lab.locator('[data-preset="0.60"]').click()
            assert lab.locator('[data-result="ratio"]').inner_text() == "1,25"
            assert lab.locator('[data-result="observed"]').inner_text() == "7,5 μs"
            lab.get_by_role("button", name="Statyczna").click()
            assert lab.get_by_role("button", name="Statyczna").get_attribute("aria-pressed") == "true"
            lab.get_by_role("button", name="Animacja").click()
            assert lab.get_by_role("button", name="Animacja").get_attribute("aria-pressed") == "true"
            lab.get_by_role("button", name="Od początku").click()
            assert lab.locator('[data-result="observed"]').inner_text() == "10,0 μs"
            page.locator("#mode").click()
            assert lab.is_hidden()
            page.locator("#mode").click()
            assert lab.is_visible()
        if code == "FJ03":
            lab = page.locator("#sim-lab")
            assert lab.get_by_role("img", name="Symulacja losowego rozpadu", exact=False).is_visible()
            assert lab.locator('[data-result="half"]').inner_text() == "100"
            assert lab.locator('[data-result="quarter"]').inner_text() == "50"
            lab.get_by_role("button", name="Pauza").click()
            t_slider = lab.locator('[data-param="time"]')
            t_slider.fill("0")
            t_slider.dispatch_event("input")
            n_start = int(lab.locator('[data-result="remaining"]').inner_text())
            assert n_start == 200
            t_slider.fill("100")
            t_slider.dispatch_event("input")
            n_t1 = int(lab.locator('[data-result="remaining"]').inner_text())
            t_slider.fill("200")
            t_slider.dispatch_event("input")
            n_t2 = int(lab.locator('[data-result="remaining"]').inner_text())
            assert 0 <= n_t2 <= n_t1 <= n_start
            lab.locator('[data-param="count"]').press("End")
            assert lab.locator('[data-result="half"]').inner_text() == "200"
            assert lab.locator('[data-result="quarter"]').inner_text() == "100"
            lab.get_by_role("button", name="Statyczna").click()
            assert lab.get_by_role("button", name="Statyczna").get_attribute("aria-pressed") == "true"
            lab.get_by_role("button", name="Nowa próba").click()
            lab.get_by_role("button", name="Animacja").click()
            lab.get_by_role("button", name="Od początku").click()
            assert lab.locator('[data-result="half"]').inner_text() == "100"
            page.locator("#mode").click()
            assert lab.is_hidden()
            page.locator("#mode").click()
            assert lab.is_visible()
        answer = intro.locator(".intro-question details")
        assert answer.count() >= 1
        answer.first.locator("summary").click()
        assert answer.first.locator("p").is_visible()
        zbior = page.evaluate("topic => !!bundles[topic].cke?.book", topic)  # krok zbioru CKE 2015 jako pierwsza strona
        nxt = "Dalej: Zadania CKE" if code in CKE else "Dalej: Zbiór CKE 2015" if zbior else "Dalej: Zadania fizLOGOS"
        intro.get_by_role("button", name=nxt).click()
        assert page.locator(f'.panel[data-side="{"cke" if code in CKE or zbior else "own"}"]').is_visible()
        page.locator("#part-tabs [data-part='theory']").click()
        if code in CKE:
            verify_panel(page, "cke", CKE[code])
        verify_panel(page, "own", expected)

    page.locator("#part-tabs [data-part='own']").click()
    page.locator("#mode").click()
    assert page.locator("#topic-intro").is_hidden()
    assert page.locator(".solution, [data-action=hint]").count() == 0
    page.locator("#mode").click()
    page.reload()
    assert page.locator("#section-title").inner_text() == "Fizyka jądrowa"
    assert page.locator('#part-tabs [data-part="own"][aria-pressed="true"]').is_visible()
    assert page.locator("#progress").inner_text() == "15 / 40 oddanych"  # dział: 15 zadań kursu + 25 ze zbioru CKE 2015
    assert page.locator("#next-step").is_visible()  # zostały zadania ze zbioru, więc jest dalszy krok

    mobile = browser.new_page(viewport={"width": 390, "height": 830}, offline=True)
    mobile.goto(URI + "#fale-optyka")
    mobile.locator("#toc-toggle").click()
    mobile.locator("#toc summary", has_text="Soczewki").click()
    mobile.locator("#toc").wait_for(state="hidden")
    lens_figure = mobile.get_by_role("img", name="Dwa układy z soczewką", exact=False)
    assert lens_figure.is_visible()
    assert lens_figure.locator("[data-fo04-panel]").count() == 2
    assert mobile.evaluate("document.documentElement.scrollWidth === window.innerWidth")
    mobile.locator("#part-tabs [data-part='own']").click()
    assert lens_figure.is_hidden()
    mobile.locator('.panel [data-task="2"]').click()
    assert mobile.locator(".sketch canvas").is_visible()
    assert mobile.evaluate("document.documentElement.scrollWidth === window.innerWidth")

    magnetism = browser.new_page(viewport={"width": 1400, "height": 940}, offline=True)
    magnetism.on("pageerror", lambda error: errors.append(str(error)))
    magnetism.goto(URI + "#magnetyzm")
    verify_magnetism(magnetism)

    mobile = browser.new_page(
        viewport={"width": 390, "height": 830}, is_mobile=True, has_touch=True, offline=True,
    )
    mobile.on("pageerror", lambda error: errors.append(str(error)))
    mobile.goto(URI + "#magnetyzm")
    mobile.evaluate("goTo(bundles.findIndex(b => b.code === 'MG02'), 'theory', {scroll:false})")
    for selector in (".mg-visual", "#topic-intro .intro-figure-wide"):
        assert mobile.locator(selector).evaluate("area => area.scrollWidth > area.clientWidth")
    assert mobile.evaluate("document.documentElement.scrollWidth === window.innerWidth")
    mobile.get_by_role("button", name="Pauza").tap()  # symulacja rusza sama
    mobile.get_by_role("button", name="Odtwórz").tap()
    assert mobile.get_by_role("button", name="Pauza").is_visible()
    mobile.get_by_role("button", name="Pauza").tap()
    assert not errors, errors
    browser.close()
    print("OK kurs: 12 działów, 42 tematy, 45 nowych zadań autorskich i 14 podzadań CKE")
    print("OK magnetyzm: 3 plansze, 3 symulacje, 3 motywy, sterowanie, tryb egzaminu i telefon")
