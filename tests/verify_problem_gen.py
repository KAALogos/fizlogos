# Generator zadań parametryzowanych (Paczka C): 10 wzorców PP/PR, licencje, pułapki, passa, losowanie, filtry, antracyt, mobile 390x844
from os import environ
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
target = (root / "index.html").as_uri()
edge = Path("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe")
browser_path = environ.get("FIZLOGOS_BROWSER") or (str(edge) if edge.exists() else None)
shots_dir = Path(
    environ.get(
        "FIZLOGOS_GEN_SHOTS",
        r"C:\Users\krzys\.gemini\antigravity\brain\ecc8b8b2-a473-4e7b-a1ae-35375459ec41\scratch\paczka_c_gen",
    )
)
shots_dir.mkdir(parents=True, exist_ok=True)


def fmt_pl(val, use_comma=True):
    s = f"{val:.4f}".rstrip("0").rstrip(".")
    return s.replace(".", ",") if use_comma else s


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=browser_path, headless=True)
    page = browser.new_page(viewport={"width": 1390, "height": 900}, offline=True)
    errors = []
    page.on("pageerror", lambda e: (errors.append(str(e)), print("PAGEERROR:", e)))
    page.goto(target + "#prad")
    page.locator("#part-tabs button").first.wait_for()

    # 1. Otwórz #trainer i przejdź do zakładki Generator zadań
    page.locator("#trainer-open").click()
    dlg = page.locator("#trainer")
    assert dlg.is_visible()
    gen_tab = dlg.locator('[role="tab"][data-tr-tab="gen"]')
    assert gen_tab.is_visible()
    assert "Generator zadań" in gen_tab.inner_text()
    gen_tab.click()
    assert gen_tab.get_attribute("aria-selected") == "true"
    assert dlg.locator("#problem-gen-root .pg-wrap").is_visible()

    # 2. Walidacja licencji FizLicenses.validateMeta dla wszystkich 24 wzorców (12 działów × 2)
    meta_report = page.evaluate("""() => {
        const tpls = window.FizProblemGen.TEMPLATES;
        return tpls.map(t => ({
            id: t.id,
            code: t.code,
            section: t.section,
            level: t.level,
            tier: t.meta?.tier,
            license: t.meta?.license,
            valid: window.FizLicenses.validateMeta(t.meta),
            allowedCommercial: window.FizLicenses.isAllowed(t.meta, "commercial"),
            badge: window.FizLicenses.badgeText(t.meta),
        }));
    }""")
    assert len(meta_report) == 24, f"Oczekiwano 24 wzorców, jest {len(meta_report)}"
    by_sec = {}
    for item in meta_report:
        by_sec[item["section"]] = by_sec.get(item["section"], 0) + 1
    assert len(by_sec) == 12 and all(v == 2 for v in by_sec.values()), f"Zły rozkład po działach: {by_sec}"
    for item in meta_report:
        assert item["valid"]["ok"] is True, f"Błąd licencji dla {item['id']}: {item['valid']}"
        assert item["tier"] == "commercial", f"Zły tier dla {item['id']}: {item['tier']}"
        assert item["allowedCommercial"] is True, f"Niedozwolony komercyjnie: {item['id']}"
        assert "Autorskie fizLOGOS" in item["badge"]

    page.screenshot(path=str(shots_dir / "gen-light.png"))

    # 3. Przejście przez wszystkie 10 wzorców: pułapka, poprawna odpowiedź, Passa, rozwiązanie, wskazówka, losowanie
    expected_streak = 0
    for idx, item in enumerate(meta_report):
        tpl_id = item["id"]
        dlg.locator(f'[data-pg-tpl="{tpl_id}"]').click()
        assert dlg.locator(".pg-wrap").get_attribute("data-pg-current") == tpl_id
        assert "Autorskie fizLOGOS" in dlg.locator("[data-pg-license]").inner_text()

        # Pobierz bieżące dane, odpowiedź i pułapkę
        info = page.evaluate("""() => {
            const st = window.FizProblemGen.getState();
            const tpl = st.template;
            const ans = tpl.answer(st.params);
            const traps = tpl.traps(st.params);
            return {
                params: st.params,
                ans,
                trap: traps[0]?.value ?? null,
            };
        }""")
        assert info["trap"] is not None, f"Brak pułapki dla {tpl_id}"

        # Test pułapki
        dlg.locator("[data-pg-input]").fill(fmt_pl(info["trap"], use_comma=True))
        dlg.locator("[data-pg-check]").click()
        fb = dlg.locator("[data-pg-feedback]")
        assert fb.is_visible(), f"Brak feedbacku pułapki dla {tpl_id}"
        assert "is-trap" in (fb.get_attribute("class") or ""), f"Oczekiwano is-trap dla {tpl_id}, było: {fb.get_attribute('class')} ({fb.inner_text()})"
        assert "Pułapka" in fb.inner_text(), f"Brak tekstu Pułapka dla {tpl_id}"
        assert dlg.locator("[data-pg-streak]").inner_text().strip() == "0"
        expected_streak = 0

        if idx == 0:
            page.screenshot(path=str(shots_dir / "gen-trap.png"))

        # Test poprawnej odpowiedzi (naprzemiennie przecinek i kropka)
        dlg.locator("[data-pg-input]").fill(fmt_pl(info["ans"], use_comma=(idx % 2 == 0)))
        dlg.locator("[data-pg-check]").click()
        fb = dlg.locator("[data-pg-feedback]")
        assert "is-ok" in (fb.get_attribute("class") or ""), f"Oczekiwano is-ok dla {tpl_id}, było: {fb.get_attribute('class')}"
        expected_streak += 1
        assert dlg.locator("[data-pg-streak]").inner_text().strip() == str(expected_streak)

        # Wskazówka i dynamiczne rozwiązanie
        dlg.locator("[data-pg-hint]").click()
        assert dlg.locator("[data-pg-hint-box]").is_visible()
        sol = dlg.locator("[data-pg-solution]")
        sol.locator("summary").click()
        sol_text = sol.inner_text()
        # Sprawdź, czy rozwiązanie zawiera przynajmniej jedną wartość z bieżących parametrów
        param_tokens = []
        for k, v in info["params"].items():
            if k in ("g", "c", "vZ", "name") or not isinstance(v, (int, float)):
                continue
            param_tokens.append(fmt_pl(abs(v), use_comma=True))
        assert any(tok in sol_text for tok in param_tokens), f"Rozwiązanie {tpl_id} nie zawiera danych {param_tokens}: {sol_text}"

        if idx == 0:
            page.screenshot(path=str(shots_dir / "gen-ok.png"))

        # Test "Losuj nowe liczby" — parametry muszą się realnie zmienić
        prompt_before = dlg.locator("[data-pg-prompt]").inner_text()
        dlg.locator("[data-pg-reroll]").first.click()
        new_params = page.evaluate("window.FizProblemGen.getState().params")
        prompt_after = dlg.locator("[data-pg-prompt]").inner_text()
        assert new_params != info["params"], f"Losuj nowe liczby nie zmieniło parametrów dla {tpl_id}"
        assert prompt_after != prompt_before, f"Treść zadania nie zmieniła się po losowaniu dla {tpl_id}"

    # 3b. Sprawdzenie narastania Passy (2 poprawne z rzędu -> Passa = 2)
    ans2 = page.evaluate("window.FizProblemGen.getState().template.answer(window.FizProblemGen.getState().params)")
    dlg.locator("[data-pg-input]").fill(fmt_pl(ans2, use_comma=True))
    dlg.locator("[data-pg-check]").click()
    assert dlg.locator("[data-pg-streak]").inner_text().strip() == "2"

    # 4. Filtry PP / PR / Wszystkie
    pp_cnt = sum(1 for x in meta_report if x["level"] == "pp")
    pr_cnt = sum(1 for x in meta_report if x["level"] == "pr")
    dlg.locator('[data-pg-filter="pp"]').click()
    assert dlg.locator(".pg-tpl-pill").count() == pp_cnt
    assert dlg.locator(".pg-tpl-pill .pg-pill-lvl.is-pr").count() == 0

    dlg.locator('[data-pg-filter="pr"]').click()
    assert dlg.locator(".pg-tpl-pill").count() == pr_cnt
    assert dlg.locator(".pg-tpl-pill .pg-pill-lvl.is-pp").count() == 0

    dlg.locator('[data-pg-filter="all"]').click()
    assert dlg.locator(".pg-tpl-pill").count() == 24

    # 5. Motyw antracyt
    page.evaluate('applyTheme("antracyt")')
    assert page.evaluate('document.documentElement.dataset.theme') == "antracyt"
    page.screenshot(path=str(shots_dir / "gen-antracyt.png"))

    # 6. Mobile 390x844 bez poziomego przewijania
    mobile = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, offline=True)
    mobile.on("pageerror", lambda e: (errors.append(str(e)), print("MOBILE PAGEERROR:", e)))
    mobile.goto(target + "#prad")
    mobile.locator("#part-tabs button").first.wait_for()
    mobile.locator("#trainer-open").click()
    mdlg = mobile.locator("#trainer")
    assert mdlg.is_visible()
    mdlg.locator('[role="tab"][data-tr-tab="gen"]').click()
    assert mdlg.locator("#problem-gen-root .pg-wrap").is_visible()
    assert mdlg.evaluate("e => e.scrollWidth <= e.clientWidth + 1"), "Poziomy overflow w #trainer na 390px"
    assert mdlg.locator(".tr-body").evaluate("e => e.scrollWidth <= e.clientWidth + 1"), "Poziomy overflow w .tr-body na 390px"
    mobile.screenshot(path=str(shots_dir / "gen-mobile390.png"))

    assert not errors, f"Błędy JS: {errors}"
    print("OK problem-gen: 24 wzorce (12 działów × 2, PP/PR), licencje commercial, detekcja pułapek, passa, losowanie, filtry, antracyt i mobile 390px")
    browser.close()
