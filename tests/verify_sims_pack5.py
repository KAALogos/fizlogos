from os import environ
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
URI = (ROOT / "index.html").as_uri()
EDGE = Path("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe")
BROWSER = environ.get("FIZLOGOS_BROWSER") or (str(EDGE) if EDGE.exists() else None)
DEFAULT_SHOTS = Path(r"C:\Users\krzys\.gemini\antigravity\brain\ecc8b8b2-a473-4e7b-a1ae-35375459ec41\scratch\sims_pack5")
SHOTS = Path(environ.get("FIZLOGOS_SHOTS", str(DEFAULT_SHOTS)))
SHOTS.mkdir(parents=True, exist_ok=True)


def parse_pl_float(txt):
    clean = txt.replace("−", "-").replace("\u00a0", "").replace(" ", "").replace(",", ".")
    out = ""
    for ch in clean:
        if ch.isdigit() or ch in ".-":
            out += ch
        elif out:
            break
    return float(out)


def open_topic(page, code):
    page.evaluate(
        "code => goTo(bundles.findIndex(b => b.code === code), 'theory', {scroll:false})",
        code,
    )
    lab = page.locator("#sim-lab")
    lab.wait_for(state="visible")
    lab.locator("canvas").scroll_into_view_if_needed()
    return lab


def check_mode_and_theme(page, lab, code, save_antracyt=True):
    stat_btn = lab.get_by_role("button", name="Statyczna")
    anim_btn = lab.get_by_role("button", name="Animacja")
    play_btn = lab.locator('[data-action="play"]')

    stat_btn.click()
    assert stat_btn.get_attribute("aria-pressed") == "true"
    assert anim_btn.get_attribute("aria-pressed") == "false"
    assert play_btn.is_disabled()

    anim_btn.click()
    assert anim_btn.get_attribute("aria-pressed") == "true"
    assert not play_btn.is_disabled()

    play_btn.click()
    assert play_btn.inner_text().strip() == "Wznów"
    play_btn.click()
    assert play_btn.inner_text().strip() == "Pauza"

    page.locator('[data-theme-pick="laboratorium"]').click()
    assert page.locator("html").get_attribute("data-theme") == "laboratorium"
    page.wait_for_timeout(60)

    page.locator('[data-theme-pick="antracyt"]').click()
    assert page.locator("html").get_attribute("data-theme") == "antracyt"
    page.wait_for_timeout(120)
    if save_antracyt:
        lab.locator(".sim-card").screenshot(path=str(SHOTS / f"{code}-antracyt.png"))

    page.locator('[data-theme-pick="monografia"]').click()
    assert page.locator("html").get_attribute("data-theme") == "monografia"
    page.wait_for_timeout(60)

    # Tryb egzaminu chowa symulacje
    page.locator("#mode").click()
    assert lab.is_hidden()
    page.locator("#mode").click()
    assert lab.is_visible()


def main():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=BROWSER, headless=True)
        page = browser.new_page(viewport={"width": 1390, "height": 960}, offline=True)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)

        page.goto(URI + "#termodynamika")
        page.locator("#part-tabs button").first.wait_for()

        # Sprawdź liczbę wszystkich tematów z symulacją -> 42 / 42
        sim_cov = page.evaluate("({ total: bundles.length, withSim: bundles.filter(b => Boolean(SIMS[b.code])).length })")
        assert sim_cov["withSim"] == sim_cov["total"] and sim_cov["total"] == 42, f"Coverage: {sim_cov}"

        # ── 1. W01 — Wykresy ruchu x(t), v(t) ──
        lab = open_topic(page, "W01")
        assert lab.locator('[data-result="dx"]').inner_text() == "+4,0 m", lab.locator('[data-result="dx"]').inner_text()
        assert lab.locator('[data-result="s"]').inner_text() == "20,0 m", lab.locator('[data-result="s"]').inner_text()
        assert lab.locator('[data-result="vavg"]').inner_text() == "+0,50 m/s", lab.locator('[data-result="vavg"]').inner_text()
        assert lab.locator('[data-result="spdavg"]').inner_text() == "2,50 m/s", lab.locator('[data-result="spdavg"]').inner_text()
        page.wait_for_timeout(120)
        lab.locator(".sim-card").screenshot(path=str(SHOTS / "W01-motion.png"))

        lab.locator('[data-preset="same"]').click()
        assert lab.locator('[data-result="dx"]').inner_text() == "+20,0 m", lab.locator('[data-result="dx"]').inner_text()
        assert lab.locator('[data-result="s"]').inner_text() == "20,0 m", lab.locator('[data-result="s"]').inner_text()
        check_mode_and_theme(page, lab, "W01", save_antracyt=True)

        # ── 2. B2 — Obroty bryły sztywnej ──
        lab = open_topic(page, "B2")
        assert lab.locator('[data-result="M"]').inner_text() == "2,00 N·m", lab.locator('[data-result="M"]').inner_text()
        assert lab.locator('[data-result="I"]').inner_text() == "0,250 kg·m²", lab.locator('[data-result="I"]').inner_text()
        assert lab.locator('[data-result="eps"]').inner_text() == "8,00 rad/s²", lab.locator('[data-result="eps"]').inner_text()
        page.wait_for_timeout(120)
        lab.locator(".sim-card").screenshot(path=str(SHOTS / "B2-rot.png"))

        lab.locator('[data-preset="hoop"]').click()
        assert lab.locator('[data-result="I"]').inner_text() == "0,500 kg·m²", lab.locator('[data-result="I"]').inner_text()
        assert lab.locator('[data-result="eps"]').inner_text() == "4,00 rad/s²", lab.locator('[data-result="eps"]').inner_text()

        lab.locator('[data-preset="sphere"]').click()
        assert lab.locator('[data-result="I"]').inner_text() == "0,200 kg·m²", lab.locator('[data-result="I"]').inner_text()
        assert lab.locator('[data-result="eps"]').inner_text() == "10,00 rad/s²", lab.locator('[data-result="eps"]').inner_text()
        check_mode_and_theme(page, lab, "B2", save_antracyt=False)

        # ── 3. G3 — Prawo Hubble'a ──
        lab = open_topic(page, "G3")
        assert parse_pl_float(lab.locator('[data-result="v"]').inner_text()) == 7000, lab.locator('[data-result="v"]').inner_text()
        assert lab.locator('[data-result="z"]').inner_text() == "0,0233", lab.locator('[data-result="z"]').inner_text()
        assert lab.locator('[data-result="ha"]').inner_text() == "671,6 nm", lab.locator('[data-result="ha"]').inner_text()
        page.wait_for_timeout(120)
        lab.locator(".sim-card").screenshot(path=str(SHOTS / "G3-hubble.png"))

        lab.locator('[data-preset="d200"]').click()
        assert parse_pl_float(lab.locator('[data-result="v"]').inner_text()) == 14000, lab.locator('[data-result="v"]').inner_text()
        assert lab.locator('[data-result="z"]').inner_text() == "0,0467", lab.locator('[data-result="z"]').inner_text()

        obs_before = lab.locator('[data-result="obs"]').inner_text()
        lab.locator('[data-preset="obsShift"]').click()
        obs_after = lab.locator('[data-result="obs"]').inner_text()
        assert obs_before != obs_after, (obs_before, obs_after)
        check_mode_and_theme(page, lab, "G3", save_antracyt=True)

        # ── 4. D1 — Ruch harmoniczny: koło fazowe ──
        lab = open_topic(page, "D1")
        lab.locator('[data-preset="pos"]').click()
        assert lab.locator('[data-result="x"]').inner_text() == "+10,0 cm", lab.locator('[data-result="x"]').inner_text()
        assert lab.locator('[data-result="v"]').inner_text() == "0,0 cm/s", lab.locator('[data-result="v"]').inner_text()
        assert lab.locator('[data-result="a"]').inner_text() == "−40,0 cm/s²", lab.locator('[data-result="a"]').inner_text()
        page.wait_for_timeout(120)
        lab.locator(".sim-card").screenshot(path=str(SHOTS / "D1-phase.png"))

        lab.locator('[data-preset="zero"]').click()
        assert lab.locator('[data-result="x"]').inner_text() == "0,0 cm", lab.locator('[data-result="x"]').inner_text()
        assert abs(parse_pl_float(lab.locator('[data-result="v"]').inner_text())) == 20.0, lab.locator('[data-result="v"]').inner_text()
        assert lab.locator('[data-result="a"]').inner_text() == "0,0 cm/s²", lab.locator('[data-result="a"]').inner_text()
        check_mode_and_theme(page, lab, "D1", save_antracyt=False)

        # ── 5. E2 — Kondensator płaski i dielektryk ──
        lab = open_topic(page, "E2")
        c1 = parse_pl_float(lab.locator('[data-result="C"]').inner_text())
        q1 = parse_pl_float(lab.locator('[data-result="Q"]').inner_text())
        e1 = parse_pl_float(lab.locator('[data-result="E"]').inner_text())
        w1 = parse_pl_float(lab.locator('[data-result="W"]').inner_text())

        # U = const, εᵣ = 1 -> 4
        lab.locator('[data-er="4.0"]').click()
        c4 = parse_pl_float(lab.locator('[data-result="C"]').inner_text())
        q4 = parse_pl_float(lab.locator('[data-result="Q"]').inner_text())
        e4 = parse_pl_float(lab.locator('[data-result="E"]').inner_text())
        w4 = parse_pl_float(lab.locator('[data-result="W"]').inner_text())
        assert abs(c4 / c1 - 4.0) < 0.01, (c1, c4)
        assert abs(q4 / q1 - 4.0) < 0.01, (q1, q4)
        assert abs(w4 / w1 - 4.0) < 0.01, (w1, w4)
        assert abs(e4 / e1 - 1.0) < 0.01, (e1, e4)
        page.wait_for_timeout(120)
        lab.locator(".sim-card").screenshot(path=str(SHOTS / "E2-cap.png"))

        # Q = const, εᵣ = 1 -> 4
        lab.locator('[data-er="1.0"]').click()
        lab.locator('[data-cmode="constQ"]').click()
        u_q1 = parse_pl_float(lab.locator('[data-result="U"]').inner_text())
        e_q1 = parse_pl_float(lab.locator('[data-result="E"]').inner_text())
        w_q1 = parse_pl_float(lab.locator('[data-result="W"]').inner_text())
        lab.locator('[data-er="4.0"]').click()
        u_q4 = parse_pl_float(lab.locator('[data-result="U"]').inner_text())
        e_q4 = parse_pl_float(lab.locator('[data-result="E"]').inner_text())
        w_q4 = parse_pl_float(lab.locator('[data-result="W"]').inner_text())
        assert abs(u_q4 / u_q1 - 0.25) < 0.01, (u_q1, u_q4)
        assert abs(e_q4 / e_q1 - 0.25) < 0.01, (e_q1, e_q4)
        assert abs(w_q4 / w_q1 - 0.25) < 0.01, (w_q1, w_q4)
        check_mode_and_theme(page, lab, "E2", save_antracyt=True)

        # ── 6. P3 — Dioda I(U) oraz metal i termistor NTC R(T) ──
        lab = open_topic(page, "P3")
        lab.locator('[data-preset="rev"]').click()
        assert lab.locator('[data-tel="diode"] [data-result="I"]').inner_text() == "0,0 mA"
        assert lab.locator('[data-tel="diode"] [data-result="state"]').inner_text() == "zaporowo"

        lab.locator('[data-preset="fwd"]').click()
        assert lab.locator('[data-tel="diode"] [data-result="I"]').inner_text() == "3,0 mA"
        assert lab.locator('[data-tel="diode"] [data-result="state"]').inner_text() == "przewodzenie"
        page.wait_for_timeout(120)
        lab.locator(".sim-card").screenshot(path=str(SHOTS / "P3-diode.png"))

        # Tryb R(T)
        lab.locator('[data-pmode="ntc"]').click()
        rm_20 = parse_pl_float(lab.locator('[data-tel="ntc"] [data-result="Rmet"]').inner_text())
        rn_20 = parse_pl_float(lab.locator('[data-tel="ntc"] [data-result="Rntc"]').inner_text())
        t_in = lab.locator('[data-param="T"]')
        t_in.fill("100")
        t_in.dispatch_event("input")
        rm_100 = parse_pl_float(lab.locator('[data-tel="ntc"] [data-result="Rmet"]').inner_text())
        rn_100 = parse_pl_float(lab.locator('[data-tel="ntc"] [data-result="Rntc"]').inner_text())
        assert rm_100 > rm_20, (rm_20, rm_100)
        assert rn_100 < rn_20 * 0.2, (rn_20, rn_100)
        page.wait_for_timeout(120)
        lab.locator(".sim-card").screenshot(path=str(SHOTS / "P3-ntc.png"))
        check_mode_and_theme(page, lab, "P3", save_antracyt=False)

        # ── 7. P5 — Pomiar oporu: wpływ A i V ──
        lab = open_topic(page, "P5")
        lab.locator('[data-preset="10"]').click()
        lab.locator('[data-cfg="vNear"]').click()
        d_10_1 = parse_pl_float(lab.locator('[data-result="delta"]').inner_text())
        assert abs(d_10_1) < 0.2, d_10_1
        lab.locator('[data-cfg="aNear"]').click()
        d_10_2 = parse_pl_float(lab.locator('[data-result="delta"]').inner_text())
        assert abs(d_10_2 - 10.0) < 0.1, d_10_2

        lab.locator('[data-preset="5000"]').click()
        lab.locator('[data-cfg="aNear"]').click()
        d_5k_2 = parse_pl_float(lab.locator('[data-result="delta"]').inner_text())
        assert abs(d_5k_2) < 0.1, d_5k_2
        lab.locator('[data-cfg="vNear"]').click()
        d_5k_1 = parse_pl_float(lab.locator('[data-result="delta"]').inner_text())
        assert abs(d_5k_1 - (-33.33)) < 0.2, d_5k_1
        page.wait_for_timeout(120)
        lab.locator(".sim-card").screenshot(path=str(SHOTS / "P5-meters.png"))
        check_mode_and_theme(page, lab, "P5", save_antracyt=False)

        # ── 8. FJ05 — Promieniowanie jonizujące ──
        lab = open_topic(page, "FJ05")
        lab.locator('[data-preset="aPaper"]').click()
        assert lab.locator('[data-result="pct"]').inner_text() == "0,0%"

        lab.locator('[data-preset="bAl"]').click()
        assert lab.locator('[data-result="pct"]').inner_text() == "0,0%"

        lab.locator('[data-preset="gPb12"]').click()
        assert lab.locator('[data-result="pct"]').inner_text() == "50,0%"
        page.wait_for_timeout(120)
        lab.locator(".sim-card").screenshot(path=str(SHOTS / "FJ05-gamma.png"))

        lab.locator('[data-preset="gPb24"]').click()
        assert lab.locator('[data-result="pct"]').inner_text() == "25,0%"

        d_in = lab.locator('[data-param="d"]')
        d_in.fill("36")
        d_in.dispatch_event("input")
        assert lab.locator('[data-result="pct"]').inner_text() == "12,5%"
        check_mode_and_theme(page, lab, "FJ05", save_antracyt=True)

        # ── Mobile 390×844 bez przewijania poziomego ──
        mobile = browser.new_page(viewport={"width": 390, "height": 844}, offline=True)
        mobile.on("pageerror", lambda e: errors.append(str(e)))
        mobile.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        mobile.goto(URI + "#termodynamika")
        mobile.locator("#part-tabs button").first.wait_for()
        for code in ("W01", "B2", "G3", "D1", "E2", "P3", "P5", "FJ05"):
            mlab = open_topic(mobile, code)
            mobile.wait_for_timeout(90)
            overflow = mobile.evaluate("document.documentElement.scrollWidth - window.innerWidth")
            assert overflow <= 0, f"{code}: horizontal overflow {overflow}px"
            mlab.locator(".sim-card").screenshot(path=str(SHOTS / f"{code}-mobile.png"))

        assert not errors, errors
        browser.close()
        print("OK sims pack 5: W01, B2, G3, D1, E2, P3, P5, FJ05 (42/42 tematów, przypadki kontrolne, Animacja|Statyczna, Pauza/Wznów, motywy, mobile 390x844, 0 błędów JS)")


if __name__ == "__main__":
    main()
