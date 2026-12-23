# Wyzwania i paradoksy (Paczka A): walidacja licencji, 14 wyzwań (Krok A + B), zapis postępu, filtry, antracyt, mobile 390px
from os import environ
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
target = (root / "index.html").as_uri()
edge = Path("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe")
browser_path = environ.get("FIZLOGOS_BROWSER") or (str(edge) if edge.exists() else None)
default_shots = Path(
    r"C:\Users\krzys\.gemini\antigravity\brain\ecc8b8b2-a473-4e7b-a1ae-35375459ec41\scratch\paczka_a_challenges"
)
shots = Path(environ.get("FIZLOGOS_SHOTS") or str(default_shots))
shots.mkdir(parents=True, exist_ok=True)

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=browser_path, headless=True)
    page = browser.new_page(viewport={"width": 1390, "height": 900}, offline=True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(target + "#mechanika")
    page.locator("#trainer-open").wait_for()

    # 1. Walidacja metadanych licencyjnych wszystkich 14 wyzwań
    audit = page.evaluate("""() => {
        const items = window.FizChallenges.ITEMS;
        const results = items.map(it => ({
            id: it.id,
            category: it.category,
            level: it.level,
            meta: it.meta,
            check: window.FizLicenses.validateMeta(it.meta),
            allowed: window.FizLicenses.isAllowed(it.meta, 'commercial'),
            badge: window.FizLicenses.badgeText(it.meta),
            correctPred: it.prediction.correct,
            expectedCalc: it.calc.expected,
        }));
        return results;
    }""")
    assert len(audit) == 14, f"Oczekiwano 14 wyzwań, jest {len(audit)}"
    originals = [x for x in audit if x["meta"]["license"] == "original"]
    pds = [x for x in audit if x["meta"]["license"] == "public-domain"]
    assert len(originals) == 8, f"Oczekiwano 8 original, jest {len(originals)}"
    assert len(pds) == 6, f"Oczekiwano 6 public-domain, jest {len(pds)}"
    for x in audit:
        assert x["check"]["ok"] is True, f"Błąd validateMeta dla {x['id']}: {x['check']['errors']}"
        assert x["meta"]["tier"] == "commercial", f"Zły tier dla {x['id']}"
        assert x["allowed"] is True, f"isAllowed(commercial) false dla {x['id']}"
        assert len(x["badge"]) > 5
    for x in pds:
        assert x["meta"]["authorDeathYear"] <= 1955, f"authorDeathYear > 1955 dla {x['id']}"

    # 2. Otwarcie #trainer -> zakładka Wyzwania i paradoksy
    page.locator("#trainer-open").click()
    dlg = page.locator("#trainer")
    assert dlg.is_visible()
    dlg.locator('[role="tab"][data-tr-tab="challenges"]').click()
    dlg.locator(".ch-wrap").wait_for()
    assert dlg.locator(".ch-pill").count() == 14
    assert "0 / 14" in dlg.locator("[data-ch-progress]").inner_text()

    # Zrzut 1: megakreatywne (jasny motyw)
    page.screenshot(path=str(shots / "ch-creative-light.png"))

    # 3. Test filtrów kategorii i poziomu
    dlg.locator('[data-ch-cat="creative"]').click()
    assert dlg.locator(".ch-pill").count() == 8
    dlg.locator('[data-ch-cat="paradox"]').click()
    assert dlg.locator(".ch-pill").count() == 6
    page.screenshot(path=str(shots / "ch-paradox-light.png"))

    dlg.locator('[data-ch-cat="all"]').click()
    assert dlg.locator(".ch-pill").count() == 14

    pp_expected = len([x for x in audit if x["level"] == "pp"])
    pr_expected = len([x for x in audit if x["level"] == "pr"])
    dlg.locator('[data-ch-lvl="pp"]').click()
    assert dlg.locator(".ch-pill").count() == pp_expected
    dlg.locator('[data-ch-lvl="pr"]').click()
    assert dlg.locator(".ch-pill").count() == pr_expected
    dlg.locator('[data-ch-lvl="all"]').click()
    assert dlg.locator(".ch-pill").count() == 14

    # 4. Przejście przez WSZYSTKIE 14 wyzwań po ich poprawnych odpowiedziach (z polskim przecinkiem)
    for idx, item in enumerate(audit):
        dlg.locator(f'[data-ch-select="{item["id"]}"]').click()
        assert dlg.locator(".ch-card").get_attribute("data-ch-id") == item["id"]
        dlg.locator(f'input[data-ch-pred][value="{item["correctPred"]}"]').check()
        val_pl = str(item["expectedCalc"]).replace(".", ",")
        dlg.locator("[data-ch-calc]").fill(val_pl)
        dlg.locator("[data-ch-check]").click()

        fb = dlg.locator(".ch-feedback.is-ok")
        assert fb.is_visible(), f"Wyzwanie {item['id']} nie zaliczyło się poprawnie"
        assert dlg.locator(".ch-trap").is_visible()
        assert dlg.locator(".ch-solution").is_visible()
        assert dlg.locator(".ch-attribution").is_visible()

        if idx == 0:
            # Zrzut 2: po sprawdzeniu pierwszego wyzwania (z pułapką myślową i rozwiązaniem)
            dlg.locator(".tr-body").evaluate("el => el.scrollTop = el.scrollHeight")
            page.wait_for_timeout(100)
            page.screenshot(path=str(shots / "ch-checked.png"))
            dlg.locator(".tr-body").evaluate("el => el.scrollTop = 0")

    assert "14 / 14" in dlg.locator("[data-ch-progress]").inner_text()

    # 5. Zapis trwały po przeładowaniu strony
    page.reload()
    page.locator("#trainer-open").wait_for()
    page.locator("#trainer-open").click()
    dlg.locator('[role="tab"][data-tr-tab="challenges"]').click()
    dlg.locator(".ch-wrap").wait_for()
    assert "14 / 14" in dlg.locator("[data-ch-progress]").inner_text()
    assert dlg.locator(".ch-pill.is-solved").count() == 14

    # 6. Motyw antracyt
    page.evaluate("document.documentElement.setAttribute('data-theme', 'antracyt')")
    page.wait_for_timeout(120)
    page.screenshot(path=str(shots / "ch-antracyt.png"))

    # 7. Mobile 390x844 bez poziomego przewijania
    page.evaluate("document.documentElement.setAttribute('data-theme', 'monografia')")
    page.set_viewport_size({"width": 390, "height": 844})
    page.wait_for_timeout(150)
    overflow = page.evaluate("""() => {
        const body = document.querySelector('#trainer .tr-body');
        const dlg = document.querySelector('#trainer');
        return {
            docOverflow: document.documentElement.scrollWidth - window.innerWidth,
            dlgOverflow: dlg ? dlg.scrollWidth - dlg.clientWidth : 0,
            bodyOverflow: body ? body.scrollWidth - body.clientWidth : 0,
        };
    }""")
    assert overflow["docOverflow"] <= 1, f"Poziome przewijanie dokumentu na mobile: {overflow}"
    assert overflow["dlgOverflow"] <= 1, f"Poziome przewijanie dialogu na mobile: {overflow}"
    assert overflow["bodyOverflow"] <= 1, f"Poziome przewijanie .tr-body na mobile: {overflow}"
    page.screenshot(path=str(shots / "ch-mobile390.png"))

    assert not errors, f"Błędy JS: {errors}"
    print("VERIFY_CHALLENGES OK: 14/14 wyzwań, licencje commercial, filtry, localStorage, antracyt, mobile 390px, 0 błędów JS")
    browser.close()
