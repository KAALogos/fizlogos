"""Sprawdzanie odpowiedzi liczbowych: dopisane jednostki i tolerancje przybliżeń."""
from os import environ
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
edge = Path("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe")
browser_path = environ.get("FIZLOGOS_BROWSER") or (str(edge) if edge.exists() else None)

# (jednostka pola, wpis, liczba w jednostce pola lub None, gdy jednostka jest zła)
UNITS = [
    ("m", "6 m", 6), ("m", "6m", 6), ("m", "1 000 m", 1000), ("m", "6", 6),
    ("m/s²", "2 m/s^2", 2), ("m/s²", "2 m/s²", 2), ("m/s²", "2m/s2", 2), ("m/s²", "2 m·s^-2", 2),
    ("m/s^{2}", "2 m/s²", 2), ("m/s", "7/2 m/s", 3.5), ("N", "19,62 N", 19.62), ("", "7/3", 7 / 3),
    ("N·m", "4 Nm", 4), ("J/(kg·°C)", "4200 J/(kg·°C)", 4200), ("1/m", "12 1/m", 12),
    ("eV", "2,5 eV", 2.5), ("μN", "3 uN", 3), ("Ω", "5 Ω", 5), ("%", "12%", 12), ("lat", "5 lat", 5),
    ("mm", "1,000·10^3 mm", 1000), ("10⁻²⁷ kg", "6,63·10^-27 kg", 6.63), ("10⁻²⁷ kg", "6,63·10⁻²⁷ kg", 6.63),
    ("10⁻²⁷ kg", "6,63", 6.63), ("10⁻¹¹", "6,67·10^-11", 6.67),
    ("m", "600 cm", None), ("m", "6 s", None), ("m/s", "2 m/s^2", None), ("MW", "5 mW", None),
    ("10⁻²⁷ kg", "6,63 kg", None), ("N", "5 J", None),
]
INVALID = ["abc", "m", "6 metrów mniej", "x = 6", "", "20%"]

# (pole, wpisy przyjęte, wpisy odrzucone)
TOLERANCE = {
    ("M1", "own", "1.3", 1): (["6,131", "6,13125", "6,131 m"], ["6,13", "4,905"]),
    ("M2", "own", "2.3", 0): (["15,7", "15,696 N", "15,70"], ["15,6", "19,62"]),
    ("M2", "own", "2.3", 1): (["11,77", "11,772"], ["12,56"]),
    ("M2", "own", "2.3", 2): (["12,56", "12,5568"], ["11,77"]),
    ("M3", "own", "3.1", 1): (["4,93", "4,9348 m/s^2"], ["4,9", "1,57"]),
    ("M3", "own", "3.1", 2): (["0,79", "0,7854"], ["0,8", "1,57"]),
    ("M3", "own", "3.2", 0): (["2,333", "2,3333", "7/3"], ["2,33", "2,34", "1,333"]),
    ("M3", "own", "3.3", 0): (["5,886", "5,886 m/s²"], ["5,89", "15,696"]),
    ("M3", "own", "3.3", 2): (["0,637", "0,63662 Hz"], ["0,64", "4"]),
    ("M4", "own", "4.3", 3): (["94,91", "94,905 N"], ["94,9", "90"]),
    ("M5", "cke2", "24.3", 0): (["762,3", "762,31 mm"], ["762", "7,623", "0,7623 m", "762,3 m"]),
    ("M5", "own", "5.1", 2): (["11,772"], ["11,77", "19,62"]),
    ("M5", "own", "5.3", 0): (["1000"], ["1001"]),
    ("M5", "own", "5.3", 1): (["1001"], ["1000"]),
    # zadania CKE wymagające zaokrąglenia: wynik surowy pozostaje niezaliczony
    ("G1", "cke", "6.3", 0): (["2,7", "2,7 m/s²"], ["2,67"]),
}

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=browser_path, headless=True)
    page = browser.new_page(offline=True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto((root / "index.html").as_uri())
    page.wait_for_function("typeof readAnswer === 'function'")

    # uid, indeks pola od zera, wpis ucznia, oczekiwany werdykt
    cases = [
        ("01:own:1.1", 0, "200", True),
        ("01:own:1.1", 0, "+ 200 s", True),
        ("01:own:1.1", 0, "≈ 200 s", True),
        ("01:own:1.1", 0, "2,00e2 s", True),
        ("01:own:1.1", 0, "2.00E+2 s", True),
        ("01:own:1.1", 0, "2 ⋅ 10² s", True),
        ("01:own:1.1", 0, "2 × 10^+2 s", True),
        ("01:own:1.1", 0, "2 x 10^2 s", True),
        ("01:own:1.1", 0, "2e5 ms", True),
        ("01:own:1.1", 0, "2 0 0 s", False),
        ("01:own:1.1", 0, "200 s/", False),
        ("01:own:1.1", 0, "200 s^", False),
        ("01:own:1.1", 0, "200 s²/s²·s/", False),
        ("01:own:1.1", 0, "200 ms", False),
        ("01:informator-21:21.1", 0, "336 kJ/kg", True),
        ("01:informator-21:21.1", 0, "336000 J/kg", True),
        ("01:informator-21:21.1", 0, "336 kJ kg⁻¹", True),
        ("01:informator-21:21.1", 0, "336 kJ/kg²", False),
        ("01:informator-21:21.1", 0, "336 kJ/(kg/s·s⁻¹)", False),
        ("M1:czerwiec-2025:1.3", 2, "−8 m/s", True),
        ("M1:czerwiec-2025:1.3", 2, "− 8 m·s⁻¹", True),
        ("M1:czerwiec-2025:1.3", 2, "–8 m/s", True),
        ("M1:czerwiec-2025:1.3", 2, "-8 m⋅s^−1", True),
        ("M1:czerwiec-2025:1.3", 2, "+8 m/s", False),
        ("M1:czerwiec-2025:1.3", 2, "−8 m/s²", False),
        ("01:zb:93.2", 0, "4500 J/(kg·K)", True),
        ("01:zb:93.2", 0, "4500 J kg⁻¹ °C⁻¹", True),
        ("01:zb:93.2", 0, "4500 J/kg·°C", False),
        ("FJ04:own:4.2", 0, "224 MW", True),
        ("FJ04:own:4.2", 0, "224 mW", False),
        ("FA01:own:1.2", 0, "1,36·10⁻²⁷ kg·m/s", True),
        ("FA01:own:1.2", 0, "1.36e-27 kg m/s", True),
        ("FA01:own:1.2", 0, "1,36 ⋅ 10^{−27} kg·m/s", True),
        ("FA01:own:1.2", 0, "1,36·10⁻²⁶ kg·m/s", False),
        ("FA01:own:1.2", 0, "1,36e-27 10⁻²⁷ kg·m/s", False),
        ("FA01:zb:167.2", 0, "1,545·10⁻¹⁰ m", True),
        ("FA01:zb:167.2", 0, "1.545e-10 m", True),
        ("FA01:zb:167.2", 0, "0,1545 nm", True),
        ("FA01:zb:167.2", 0, "0 m", False),
        ("FA01:zb:167.2", 0, "−1,545e-10 m", False),
        ("FA01:zb:167.2", 0, "1,545e-11 m", False),
        ("FA01:zb:167.2", 0, "1e-9 m", False),
        ("FA01:zb:167.2", 0, "1,6e-10 m", False),
        ("W02:zb:131.5", 0, "0,71%", True),
        ("W02:zb:131.5", 0, "0,70%", False),
        ("W02:zb:131.5", 0, "0,72%", False),
        ("FO02:zb:138.2", 0, "1,52", True),
        ("FO02:zb:138.2", 0, "1.53", True),
        ("FO02:zb:138.2", 0, "1,51", False),
        ("FO02:zb:138.2", 0, "1,55", False),
        ("M5:own:5.3", 0, "1000", True),
        ("M5:own:5.3", 0, "1001", False),
        ("M5:own:5.3", 1, "1001", True),
        ("M5:own:5.3", 1, "1000,509684", False),
        ("G1:czerwiec-2026:6.3", 0, "2,7", True),
        ("G1:czerwiec-2026:6.3", 0, "2,6696", False),
        ("G2:informator-7:7.1", 0, "0,44", True),
        ("G2:informator-7:7.1", 0, "0,442", False),
        ("G2:informator-7:7.2", 0, "67,7", True),
        ("G2:informator-7:7.2", 0, "67,697", False),
        ("G3:informator-9:9.3", 0, "370", True),
        ("G3:informator-9:9.3", 0, "371,4", False),
        ("04:styczen-2026:6.4", 0, "14,8%", True),
        ("04:styczen-2026:6.4", 0, "1480%%", False),
        ("FA01:zb:167.2", 0, "1,49865e-10 m", True),
        ("FA01:zb:167.2", 0, "1,59135e-10 m", True),
        ("FA01:zb:167.2", 0, "1,59136e-10 m", False),
        ("G1:czerwiec-2026:6.3", 0, "2,7000000009", False),
        ("MG01:zb:63.4", 0, "281 1", True),
    ]
    check_uid = """([uid, i, raw]) => {
        const [topic, side, index] = KEY_OF_UID.get(uid).split("-");
        const task = bundles[topic][side].tasks[index];
        const values = task.fields.map(() => "");
        values[i] = raw;
        return evaluate(task, {values}).matches[i];
    }"""
    for uid, index, raw, expected in cases:
        assert page.evaluate(check_uid, [uid, index, raw]) is expected, (uid, index, raw, expected)

    for unit, raw, expected in UNITS:
        got = page.evaluate("([u,r])=>{const v=answerValue(r,{unit:u});return Number.isFinite(v)?v:null}", [unit, raw])
        if expected is None:
            assert got is None, (unit, raw, got)
            assert page.evaluate("([u,r])=>readAnswer(r,{unit:u}).unit", [unit, raw]) == "other", (unit, raw)
        else:
            assert got is not None and abs(got - expected) < 1e-9, (unit, raw, got)
    for raw in INVALID:
        assert page.evaluate("r=>!Number.isFinite(readAnswer(r,{unit:'m'}).number)", raw), raw

    check = """([code,side,id,i,raw])=>{
      for(const bundle of Object.values(bundles)){
        if(bundle.code!==code)continue;
        const task=bundle[side].tasks.find(t=>t.id===id), field=task.fields[i];
        return matchesExpected(field,answerValue(raw,field));
      }
    }"""
    for key, (good, bad) in TOLERANCE.items():
        for raw in good:
            assert page.evaluate(check, [*key, raw]) is True, (key, "odrzucone", raw)
        for raw in bad:
            assert page.evaluate(check, [*key, raw]) is False, (key, "przyjęte", raw)

    # Przez interfejs: M1 own 1.1 z jednostkami, potem zła jednostka.
    topic = page.evaluate("ORDER.find(t=>bundles[t].code==='M1')")
    index = page.evaluate(f"bundles[{topic}].own.tasks.findIndex(t=>t.id==='1.1')")
    page.evaluate(f"goTo({topic},'own',{{scroll:false}})")
    page.evaluate(f"state.tabs['{topic}-own']={index};update()")
    panel = page.locator('[data-side="own"]')
    fields = panel.locator(".number-row input")
    values = page.evaluate(f"bundles[{topic}].own.tasks[{index}].fields.map(f=>[f.expected,plain(f.unit)])")
    for i, (value, unit) in enumerate(values):
        fields.nth(i).fill(f"{str(value).replace('.', ',')} {unit}")
    panel.locator('[data-action="check"]').click()
    response = panel.locator(".response").inner_text()
    assert f"{len(values)}/{len(values)} poprawnych wyników" in response, response
    fields.nth(0).fill(f"{values[0][0]} kg")
    panel.locator('[data-action="check"]').click()
    response = panel.locator(".response").inner_text()
    assert "Sprawdź jednostkę" in response, response

    assert not errors, errors
    browser.close()
print("OK: jednostki i tolerancje odpowiedzi liczbowych")
