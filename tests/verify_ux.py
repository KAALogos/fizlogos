# Pakiet UX: strona startowa z kaflami, powrót przez logo, hashchange, kolejność tematów wg Nowej Ery, Spotlight Tour (desktop + mobile)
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

    # 1. Czysta pierwsza wizyta (bez hash i bez localStorage) -> strona startowa
    page.goto(target)
    page.locator("#home-view").wait_for(state="visible")
    assert page.title() == "fizLOGOS · Strona startowa"
    assert page.locator("#course-view").is_hidden()
    assert page.locator(".home-tool-card").count() == 4
    assert page.locator(".home-sec-card").count() == 12
    sim_cnt = page.locator(".home-sim-card").count()
    assert sim_cnt == 42, sim_cnt
    assert not page.evaluate("document.documentElement.scrollWidth > window.innerWidth")
    if shots:
        page.screenshot(path=f"{shots}/ux-home-light.png", full_page=True)

    # Ciemny motyw antracyt na stronie startowej
    if shots:
        page.locator('[data-theme-pick="antracyt"]').click()
        page.screenshot(path=f"{shots}/ux-home-antracyt.png", full_page=True)
        page.locator('[data-theme-pick="monografia"]').click()

    # 2. Kolejność tematów wg Nowej Ery
    order_pr = page.evaluate("topicsIn('Prąd elektryczny').map(t => bundles[t].code)")
    order_fo = page.evaluate("topicsIn('Fale i optyka').map(t => bundles[t].code)")
    assert order_pr == ["P4", "P1", "P2", "P5", "P3"], order_pr
    assert order_fo == ["FO01", "FO02", "FO04", "FO03"], order_fo

    # 3. Kliknięcie działu w spisie rozdziałów -> 1. temat w kroku Teoria z symulacją + akordeon #toc + numeracja 8.1
    assert page.locator("#home-theory-showcase").count() == 0
    assert page.locator(".home-sections-list .home-sec-card").count() == 12
    page.locator('.home-sec-card[data-home-section="Prąd elektryczny"]').click()
    page.locator("#course-view").wait_for(state="visible")
    assert page.locator("#section-title").inner_text() == "Prąd elektryczny"
    assert page.locator("#sim-lab").is_visible()
    assert page.locator("#topic-intro .theory-spotlight-bar").is_visible()
    assert page.locator("#part-tabs button.is-theory-tab").is_visible()
    assert page.locator("#toc .toc-sections button").count() == 12
    first_toc_txt = page.locator("#toc .toc-topics > li").first.inner_text()
    assert "8.1" in first_toc_txt and "Opór przewodnika" in first_toc_txt, first_toc_txt
    if shots:
        page.screenshot(path=f"{shots}/ux-prad-order.png")

    # Wyszukiwarka na żywo w #toc (#toc-search) bez utraty fokusu + powrót do 12 działów po kliknięciu
    search = page.locator("#toc-search")
    search.click()
    search.fill("soczew")
    assert page.evaluate("document.activeElement && document.activeElement.id === 'toc-search'")
    assert page.locator("#toc .toc-sections button").count() == 1
    assert page.locator("#toc .toc-topics > li").count() == 1
    assert "10.3" in page.locator("#toc .toc-topics > li").first.inner_text()
    page.locator('#toc summary[data-topic-sum]', has_text="Soczewki i obrazy").click()
    assert page.locator("#section-title").inner_text() == "Fale i optyka"
    assert page.locator("#topic-title").inner_text() == "Soczewki i obrazy"
    assert page.locator("#toc-search").input_value() == ""
    assert page.locator("#toc .toc-sections button").count() == 12
    fo_titles = page.locator("#toc .toc-topics > li .toc-title").all_inner_texts()
    assert fo_titles[2] == "Soczewki i obrazy" and fo_titles[3] == "Dyfrakcja, interferencja i siatka dyfrakcyjna", fo_titles

    # Skalowanie wielkości tekstu (A− / A+ / reset)
    base_fs = page.evaluate("parseFloat(getComputedStyle(document.querySelector('#topic-intro .intro-body')).fontSize)")
    page.locator('#font-switch [data-font-step="1"]').click()
    page.locator('#font-switch [data-font-step="1"]').click()
    assert page.locator("#font-pct").inner_text() == "120%"
    assert page.evaluate("localStorage.getItem('fizlogos.fontscale.v1')") == "1.2"
    big_fs = page.evaluate("parseFloat(getComputedStyle(document.querySelector('#topic-intro .intro-body')).fontSize)")
    assert big_fs > base_fs + 2.0, (base_fs, big_fs)
    assert not page.evaluate("document.documentElement.scrollWidth > window.innerWidth"), "desktop overflow at 120%"
    page.locator('#font-switch [data-font-reset]').click()
    assert page.locator("#font-pct").inner_text() == "100%"

    page.locator("#brand-home").click()
    page.locator("#home-view").wait_for(state="visible")
    assert page.locator("#course-view").is_hidden()

    # Wyraźne odróżnienie trybu nauki i trybu egzaminu (#mode dwusegmentowy + sticky .exam-banner + #exam-exit)
    page.locator('.home-sec-card[data-home-section="Mechanika"]').click()
    page.locator("#course-view").wait_for(state="visible")
    assert page.locator("#sim-lab").is_visible()
    assert page.locator("body").get_attribute("data-mode") == "study"
    assert page.locator("#mode .mode-seg-study").is_visible() and page.locator("#mode .mode-seg-exam").is_visible()
    page.locator("#mode").click()
    assert page.locator("body").get_attribute("data-mode") == "exam"
    page.locator(".exam-banner").wait_for(state="visible")
    assert page.locator("#exam-exit").is_visible()
    if shots:
        page.screenshot(path=f"{shots}/course-exam-mode.png")
        page.locator('[data-theme-pick="antracyt"]').click()
        page.screenshot(path=f"{shots}/course-exam-antracyt.png")
        page.locator('[data-theme-pick="monografia"]').click()
    page.locator("#exam-exit").click()
    assert page.locator("body").get_attribute("data-mode") == "study"
    assert page.locator(".exam-banner").is_hidden()

    # Warstwa poziomów podstawy programowej (Fizyka podstawowa / rozszerzona) + przełącznik #level-switch
    lvl_summary = page.evaluate("FizLevels.getLevelSummary(bundles)")
    assert lvl_summary["totalTopics"] == 42 and not lvl_summary["unmapped"], lvl_summary
    assert lvl_summary["ppTopics"] + lvl_summary["prOnlyTopics"] == 42, lvl_summary

    page.locator("#home-open").click()
    page.locator("#home-view").wait_for(state="visible")
    page.locator('#level-switch [data-level-pick="pp"]').click()
    assert page.locator("body").get_attribute("data-level") == "pp"
    assert page.locator(".home-sec-card").count() == 11
    assert page.locator(".home-sim-card").count() == lvl_summary["ppTopics"]
    assert page.locator('.home-sec-card[data-home-section="Bryła sztywna"]').count() == 0
    if shots:
        page.screenshot(path=f"{shots}/level-pp-home.png")
    page.locator('#level-switch [data-level-pick="pr"]').click()
    assert page.locator("body").get_attribute("data-level") == "pr"
    assert page.locator(".home-sec-card").count() == 12
    assert page.locator(".home-sim-card").count() == 42

    # Kliknięcie kafla symulacji otwiera temat z symulacją
    page.locator('.home-sim-card').first.click()
    page.locator("#sim-lab").wait_for(state="visible")

    # Deep-linki #<slug>/<KOD> (mostek fizLOGOS <-> MATH LOGOS) + przełączenie PP->PR dla tematu wyłącznie PR
    page.evaluate("location.hash = '#fale-optyka/FO04'")
    page.wait_for_timeout(120)
    assert page.locator("#section-title").inner_text() == "Fale i optyka"
    assert page.locator("#topic-title").inner_text() == "Soczewki i obrazy"
    page.locator('#level-switch [data-level-pick="pp"]').click()
    assert page.locator("body").get_attribute("data-level") == "pp"
    page.evaluate("location.hash = '#bryla/B1'")
    page.wait_for_timeout(120)
    assert page.locator("body").get_attribute("data-level") == "pr"
    assert page.locator("#section-title").inner_text() == "Bryła sztywna"
    assert page.locator("#topic-title").inner_text() == "Moment siły i równowaga"

    # Kopia zapasowa postępu JSON (eksport + wyczyszczenie localStorage + import)
    page.locator('#font-switch [data-font-step="1"]').click()
    backup_ok = page.evaluate("""() => {
        state.seen[0] = true;
        storage.save();
        localStorage.setItem('fizlogos.trening.v3', JSON.stringify({ ver: 3, examBadUids: ['M1:own:1.1'] }));
        const payload = window.FizBackup.exportPayload();
        const jsonStr = JSON.stringify(payload);
        localStorage.clear();
        applyFontScale(1);
        const res = window.FizBackup.importJsonText(jsonStr);
        const trainerRaw = JSON.parse(localStorage.getItem('fizlogos.trening.v3') || 'null');
        return {
            ok: res.ok,
            schema: payload.schema,
            fontScale: document.documentElement.style.getPropertyValue('--font-scale'),
            seen0: Boolean(state.seen[0]),
            badCount: trainerRaw?.examBadUids?.length || 0,
        };
    }""")
    assert backup_ok["ok"] is True and backup_ok["schema"] == "fizlogos.backup.v1", backup_ok
    assert backup_ok["fontScale"] == "1.1" and backup_ok["seen0"] is True and backup_ok["badCount"] == 1, backup_ok
    page.locator('#font-switch [data-font-reset]').click()

    page.locator("#home-open").click()
    page.locator("#home-view").wait_for(state="visible")

    # 4. Spotlight Tour (6 kroków na desktopie)
    page.locator("#tour-open").click()
    overlay = page.locator("#tour-overlay")
    overlay.wait_for(state="visible")
    for step in range(6):
        badge = overlay.locator(".tour-step-badge").inner_text()
        assert f"Krok {step + 1} z 6" == badge, badge
        page.wait_for_timeout(280)
        box = overlay.locator(".tour-card").bounding_box()
        assert box["x"] >= 4 and box["y"] >= 4 and box["x"] + box["width"] <= 1386 and box["y"] + box["height"] <= 896, box
        if shots and step in (0, 2, 3):
            page.screenshot(path=f"{shots}/ux-tour-step-{step+1}.png")
        overlay.locator("[data-tour-next]").click()
    assert overlay.count() == 0
    assert page.evaluate("localStorage.getItem('fizlogos.tour.seen.v1')") == "1"

    # 5. Mobile 390px: strona startowa (także przy 120%) + Spotlight Tour bez poziomego przewijania
    mobile = browser.new_page(viewport={"width": 390, "height": 844}, offline=True)
    mobile.on("pageerror", lambda e: errors.append(str(e)))
    mobile.goto(target)
    mobile.locator("#home-view").wait_for(state="visible")
    assert not mobile.evaluate("document.documentElement.scrollWidth > window.innerWidth"), "mobile home overflow"
    mobile.locator('#font-switch [data-font-step="1"]').click()
    mobile.locator('#font-switch [data-font-step="1"]').click()
    assert mobile.locator("#font-pct").inner_text() == "120%"
    assert not mobile.evaluate("document.documentElement.scrollWidth > window.innerWidth"), "mobile home overflow at 120%"
    mobile.locator('#font-switch [data-font-reset]').click()
    if shots:
        mobile.screenshot(path=f"{shots}/ux-home-mobile390.png", full_page=True)
    mobile.locator("[data-start-tour]").click()
    m_ov = mobile.locator("#tour-overlay")
    m_ov.wait_for(state="visible")
    for step in range(6):
        mobile.wait_for_timeout(280)
        box = m_ov.locator(".tour-card").bounding_box()
        assert box["x"] >= 2 and box["x"] + box["width"] <= 388, (step, box)
        assert box["y"] >= 2 and box["y"] + box["height"] <= 842, (step, box)
        assert not mobile.evaluate("document.documentElement.scrollWidth > window.innerWidth"), f"mobile tour overflow step {step}"
        if shots and step == 2:
            mobile.screenshot(path=f"{shots}/ux-tour-mobile390.png")
        m_ov.locator("[data-tour-next]").click()
    assert m_ov.count() == 0

    assert not errors, errors
    browser.close()
    print(f"OK UX: strona startowa (4 moduły, 12 działów, {sim_cnt} symulacji), logo/Start, hashchange, kolejność Nowej Ery, Spotlight Tour (6 kroków desktop + mobile 390px)")
