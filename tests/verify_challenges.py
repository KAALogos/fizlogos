# Wyzwania, paradoksy i OER (Paczki A + B): walidacja licencji (full: 32 zadania, commercial: 26 zadań / 0 NC), filtry, localStorage, antracyt, mobile 390px
import subprocess
import sys
import tempfile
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

    # 1. Walidacja metadanych licencyjnych wszystkich 32 pozycji w buildzie full (26 commercial + 6 noncommercial)
    audit = page.evaluate("""() => {
        const items = window.FizChallenges.ITEMS;
        return items.map(it => ({
            id: it.id,
            category: it.category,
            level: it.level,
            meta: it.meta,
            check: window.FizLicenses.validateMeta(it.meta),
            allowedFull: window.FizLicenses.isAllowed(it.meta, 'full'),
            allowedComm: window.FizLicenses.isAllowed(it.meta, 'commercial'),
            badge: window.FizLicenses.badgeText(it.meta),
            correctPred: it.prediction.correct,
            expectedCalc: it.calc.expected,
        }));
    }""")
    assert len(audit) == 32, f"Oczekiwano 32 pozycji (14+12+6), jest {len(audit)}"
    originals = [x for x in audit if x["meta"]["license"] == "original"]
    pds = [x for x in audit if x["meta"]["license"] == "public-domain"]
    oer_comm = [x for x in audit if x["category"] == "oer-comm"]
    oer_nc = [x for x in audit if x["category"] == "oer-nc"]
    assert len(originals) == 8, len(originals)
    assert len(pds) == 6, len(pds)
    assert len(oer_comm) == 12, len(oer_comm)
    assert len(oer_nc) == 6, len(oer_nc)
    for x in audit:
        assert x["check"]["ok"] is True, f"Błąd validateMeta dla {x['id']}: {x['check']['errors']}"
        assert x["allowedFull"] is True
        if x["category"] == "oer-nc":
            assert x["meta"]["tier"] == "noncommercial" and x["allowedComm"] is False
        else:
            assert x["meta"]["tier"] == "commercial" and x["allowedComm"] is True
        assert len(x["badge"]) > 5
    for x in pds:
        assert x["meta"]["authorDeathYear"] <= 1955, f"authorDeathYear > 1955 dla {x['id']}"

    # 2. Otwarcie #trainer -> zakładka Wyzwania i paradoksy
    page.locator("#trainer-open").click()
    dlg = page.locator("#trainer")
    assert dlg.is_visible()
    dlg.locator('[role="tab"][data-tr-tab="challenges"]').click()
    dlg.locator(".ch-wrap").wait_for()
    assert dlg.locator(".ch-pill").count() == 32
    assert "0 / 32" in dlg.locator("[data-ch-progress]").inner_text()

    # Zrzut 1: megakreatywne (jasny motyw)
    page.screenshot(path=str(shots / "ch-creative-light.png"))

    # 3. Test filtrów kategorii i poziomu
    dlg.locator('[data-ch-cat="creative"]').click()
    assert dlg.locator(".ch-pill").count() == 8
    dlg.locator('[data-ch-cat="paradox"]').click()
    assert dlg.locator(".ch-pill").count() == 6
    page.screenshot(path=str(shots / "ch-paradox-light.png"))
    dlg.locator('[data-ch-cat="oer-comm"]').click()
    assert dlg.locator(".ch-pill").count() == 12
    dlg.locator('[data-ch-cat="oer-nc"]').click()
    assert dlg.locator(".ch-pill").count() == 6
    page.screenshot(path=str(shots / "oer-nc-badge.png"))

    dlg.locator('[data-ch-cat="all"]').click()
    assert dlg.locator(".ch-pill").count() == 32

    pp_expected = len([x for x in audit if x["level"] == "pp"])
    pr_expected = len([x for x in audit if x["level"] == "pr"])
    dlg.locator('[data-ch-lvl="pp"]').click()
    assert dlg.locator(".ch-pill").count() == pp_expected
    dlg.locator('[data-ch-lvl="pr"]').click()
    assert dlg.locator(".ch-pill").count() == pr_expected
    dlg.locator('[data-ch-lvl="all"]').click()
    assert dlg.locator(".ch-pill").count() == 32

    # 4. Przejście przez WSZYSTKIE 32 zadania po ich poprawnych odpowiedziach (z polskim przecinkiem)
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
            dlg.locator(".tr-body").evaluate("el => el.scrollTop = el.scrollHeight")
            page.wait_for_timeout(100)
            page.screenshot(path=str(shots / "ch-checked.png"))
            dlg.locator(".tr-body").evaluate("el => el.scrollTop = 0")

    assert "32 / 32" in dlg.locator("[data-ch-progress]").inner_text()

    # 5. Zapis trwały po przeładowaniu strony
    page.reload()
    page.locator("#trainer-open").wait_for()
    page.locator("#trainer-open").click()
    dlg.locator('[role="tab"][data-tr-tab="challenges"]').click()
    dlg.locator(".ch-wrap").wait_for()
    assert "32 / 32" in dlg.locator("[data-ch-progress]").inner_text()
    assert dlg.locator(".ch-pill.is-solved").count() == 32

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

    # 8. Weryfikacja fizycznego wycięcia warstwy NC w buildzie --tier commercial
    with tempfile.TemporaryDirectory() as td:
        comm_html = Path(td) / "commercial.html"
        subprocess.run(
            [sys.executable, str(root / "build.py"), "--tier", "commercial", "--output", str(comm_html)],
            check=True,
        )
        comm_page = browser.new_page(viewport={"width": 1390, "height": 900}, offline=True)
        comm_page.on("pageerror", lambda e: errors.append(str(e)))
        comm_page.goto(comm_html.as_uri() + "#mechanika")
        comm_page.locator("#trainer-open").wait_for()
        comm_info = comm_page.evaluate("""() => ({
            tier: window.FizLicenses.buildTier(),
            total: window.FizChallenges.ITEMS.length,
            ncCount: window.FizChallenges.ITEMS.filter(x => x.meta.tier === 'noncommercial').length,
            hasNcGlobal: typeof window.FizOerNonCommercial !== 'undefined',
        })""")
        assert comm_info == {"tier": "commercial", "total": 26, "ncCount": 0, "hasNcGlobal": False}, comm_info
        comm_page.locator("#trainer-open").click()
        comm_page.locator('[role="tab"][data-tr-tab="challenges"]').click()
        assert comm_page.locator('[data-ch-cat="oer-nc"]').count() == 0
        assert comm_page.locator(".ch-pill").count() == 26
        comm_page.close()

    assert not errors, f"Błędy JS: {errors}"
    print("VERIFY_CHALLENGES OK: 32/32 w full (26 commercial + 6 NC) oraz 26/26 i 0 NC w --tier commercial, filtry, localStorage, antracyt, mobile 390px, 0 błędów JS")
    browser.close()
