# Trening i próbna matura: konfiguracja, losowy arkusz z zegarem, Karta wzorów, diagnoza, kolejka "Do poprawy", telefon 390px
from os import environ
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
target = (root / "index.html").as_uri()
edge = Path("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe")
browser_path = environ.get("FIZLOGOS_BROWSER") or (str(edge) if edge.exists() else None)
shots = environ.get("FIZLOGOS_SHOTS")

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=browser_path, headless=True)
    page = browser.new_page(viewport={"width": 1390, "height": 900}, offline=True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(target + "#prad")
    page.locator("#part-tabs button").first.wait_for()

    # 1. Przycisk otwierający i brak odznaki na czystym stanie
    open_btn = page.locator("#trainer-open")
    assert open_btn.is_visible()
    assert not open_btn.locator(".trainer-badge").is_visible()

    # 2. Konfiguracja arkusza: wybór 2 działów (Prąd + Drgania), preset Mini (5 zadań, 15 min)
    open_btn.click()
    dlg = page.locator("#trainer")
    assert dlg.is_visible()
    dlg.locator("[data-tr-sec-none]").click()
    dlg.locator('[data-tr-sec="Prąd elektryczny"]').check()
    dlg.locator('[data-tr-sec="Drgania"]').check()
    dlg.locator('[data-tr-preset="mini"]').click()
    if shots:
        page.screenshot(path=f"{shots}/trainer-setup.png")

    dlg.locator("[data-tr-start]").click()
    assert dlg.locator(".tr-nav-pill").count() == 5
    # Brak wskazówek i rozwiązań podczas trwania arkusza
    assert dlg.locator(".hint").count() == 0
    assert dlg.locator(".solution").count() == 0
    assert dlg.locator('[data-action="hint"]').count() == 0

    # 3. Karta wzorów otwierana bezpośrednio znad #trainer
    dlg.locator("[data-tr-formulas]").click()
    fdlg = page.locator("#formulas")
    assert fdlg.is_visible()
    page.locator("[data-formulas-close]").click()
    assert not fdlg.is_visible()
    assert dlg.is_visible()

    # 4. Zegar działa i odlicza czas
    t1 = dlg.locator(".tr-timer").inner_text()
    assert ":" in t1
    page.wait_for_timeout(1200)
    t2 = dlg.locator(".tr-timer").inner_text()
    assert t2 != t1, (t1, t2)

    if shots:
        page.screenshot(path=f"{shots}/trainer-active.png")

    # 5. Wypełnienie 1 zadania poprawnie i 1 błędnie (deterministycznie po kluczu zadania)
    def fill_current_answer(correct=True):
        key = dlg.locator(".tr-task-card").get_attribute("data-tr-key")
        plan = page.evaluate("""([key, wantCorrect]) => {
            const [t, side, idx] = key.split('-');
            const task = bundles[Number(t)][side].tasks[Number(idx)];
            if (task.correct) {
                const choices = task.correct.map((c, i) => {
                    if (wantCorrect) return c;
                    const opts = task.rowChoices?.[i] || task.choices || ['P', 'F'];
                    return opts.find(x => x !== c) || c;
                });
                return { kind: 'radio', values: choices };
            }
            return {
                kind: 'fields',
                values: task.fields.map(f => wantCorrect ? String(f.expected).replace('.', ',') : String(Number(f.expected) + 999))
            };
        }""", [key, correct])
        if plan["kind"] == "radio":
            rows = dlg.locator(".tr-task-card fieldset.choice-row")
            for r, val in enumerate(plan["values"]):
                rows.nth(r).locator(f'input[type="radio"][value="{val}"]').check()
        else:
            for f, val in enumerate(plan["values"]):
                dlg.locator(f'.tr-task-card input[data-value="{f}"]').fill(val)

    fill_current_answer(correct=True)
    dlg.locator("[data-tr-next]").click()
    fill_current_answer(correct=False)

    # Zakończ i oceń arkusz -> raport i diagnoza działowa
    dlg.locator("[data-tr-finish]").click()
    assert dlg.locator(".tr-summary-grid").is_visible()
    assert dlg.locator(".tr-review-item.is-ok").count() == 1
    assert dlg.locator(".tr-review-item.is-bad").count() == 1
    assert dlg.locator(".tr-diag-row").count() >= 1
    assert dlg.locator(".tr-review-item").count() == 5
    assert dlg.locator(".tr-review-item .solution").count() == 5
    if shots:
        page.screenshot(path=f"{shots}/trainer-report.png")

    # Zamknij i zweryfikuj, że główny postęp kursu #progress NIE został zabrudzony próbną maturą
    dlg.locator("[data-tr-close]").click()
    assert page.locator("#progress").inner_text().startswith("0 / ")

    # 6. Przepływ kolejki "Do poprawy" z głównego kursu (błąd -> kolejka -> poprawa -> ✓ w kursie)
    t_prad = page.evaluate("topicsIn('Prąd elektryczny')[0]")
    page.evaluate(f"goTo({t_prad}, 'cke2', {{scroll:false}})")
    panel = page.locator('.panel[data-side="cke2"]')
    panel.locator('[data-value="0"]').fill("999")
    panel.locator('[data-action="check"]').click()
    assert panel.locator(".task-nav .done.is-bad").count() == 1
    assert open_btn.locator(".trainer-badge").is_visible()

    open_btn.click()
    dlg.locator('[role="tab"][data-tr-tab="review"]').click()
    assert dlg.locator(".tr-review-list, .tr-nav-strip").first.is_visible()
    if shots:
        page.screenshot(path=f"{shots}/trainer-review.png")

    # Przejdź do ostatnio dodanego błędnego zadania z głównego kursu (w tym przykładzie to może być w kolejce razem z błędnym z arkusza)
    # Znajdźmy w kolejce dokładnie zadanie t_prad-cke2-0 (ma id t.id z bundles[t_prad].cke2.tasks[0].id)
    target_id = page.evaluate(f"bundles[{t_prad}].cke2.tasks[0].id")
    pills = dlg.locator(".tr-nav-strip .tr-nav-pill")
    found_idx = None
    for k in range(pills.count()):
        if target_id in pills.nth(k).inner_text():
            found_idx = k
            break
    assert found_idx is not None, f"Brak {target_id} w kolejce Do poprawy"
    pills.nth(found_idx).click()
    dlg.locator('.tr-task-card [data-value="0"]').fill("1,67")
    dlg.locator("[data-tr-rev-check]").click()
    assert "zaliczone" in dlg.locator(".tr-notice.is-good").inner_text()
    # W głównym kursie wskaźnik zmienił się na ✓
    assert panel.locator(".task-nav .done.is-ok").count() == 1
    assert panel.locator(".task-nav .done.is-bad").count() == 0

    dlg.locator("[data-tr-close]").click()

    # 7. Widok mobilny 390x844 (brak poziomego przewijania .controls i #trainer)
    mobile = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, offline=True)
    mobile.on("pageerror", lambda e: errors.append(str(e)))
    mobile.goto(target + "#prad")
    mobile.locator("#part-tabs button").first.wait_for()
    assert mobile.locator(".controls").evaluate("e => e.scrollWidth <= e.clientWidth + 1")
    mobile.locator("#trainer-open").click()
    mdlg = mobile.locator("#trainer")
    assert mdlg.is_visible()
    assert mdlg.evaluate("e => e.scrollWidth <= e.clientWidth + 1")
    assert mobile.locator("#trainer .tr-body").evaluate("e => e.scrollWidth <= e.clientWidth + 1")
    if shots:
        mobile.screenshot(path=f"{shots}/trainer-mobile-setup.png")
    mdlg.locator("[data-tr-sec-none]").click()
    mdlg.locator('[data-tr-sec="Drgania"]').check()
    mdlg.locator("[data-tr-start]").click()
    assert mdlg.locator(".tr-body").evaluate("e => e.scrollWidth <= e.clientWidth + 1")
    if shots:
        mobile.screenshot(path=f"{shots}/trainer-mobile-active.png")

    assert not errors, errors
    print("OK trainer: konfiguracja, losowy arkusz, zegar, karta wzorów, diagnoza, kolejka Do poprawy i telefon 390px")
    browser.close()
