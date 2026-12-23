"""Build current sources in a temporary directory and stress all course labs offline."""
import os
import re
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from build import build

EDGE = Path("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe")
BROWSER = os.getenv("FIZLOGOS_BROWSER") or (str(EDGE) if EDGE.exists() else None)
NONFINITE = re.compile(r"\b(?:NaN|Infinity)\b")
STATIC_LABS = {}
BUTTON_LABS = {"FA01": "[data-preset]", "FJ02": "[data-decay]", "FJ04": "[data-rxn]"}
MODEL_CHOICES = {"B1": "[data-tm]", "W02": "[data-res]", "D2": "[data-model]", "P3": "[data-pmode]", "MG01": "[data-src]"}
CHECK_CANVAS = """
for (const name of ['arc', 'ellipse', 'moveTo', 'lineTo', 'fillRect', 'fillText',
                    'bezierCurveTo', 'quadraticCurveTo', 'translate', 'rotate', 'scale']) {
    const original = CanvasRenderingContext2D.prototype[name];
    CanvasRenderingContext2D.prototype[name] = function (...args) {
        if (this.canvas.closest('#sim-lab') &&
            args.some(value => typeof value === 'number' && !Number.isFinite(value))) {
            console.error('Nieprawidłowy argument rysowania', name, ...args);
        }
        return original.apply(this, args);
    };
}
"""


def check_render(page, lab, errors):
    page.evaluate("() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))")
    assert not errors, errors[:5]
    invalid = NONFINITE.search(lab.inner_text())
    assert invalid is None, f"nieprawidłowy wynik: {invalid}"
    width = page.evaluate("Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - innerWidth")
    assert width <= 0, f"poziome przewijanie: {width}px"


def stress(page, code, errors):
    page.evaluate("(code) => goTo(bundles.findIndex(b => b.code === code), 'theory', {scroll:false})", code)
    lab = page.locator("#sim-lab")
    assert lab.is_visible() and lab.locator("canvas:visible, svg:visible").count(), "brak widocznej wizualizacji"
    covered = set()
    if code in STATIC_LABS:
        assert lab.locator("[data-view]").count() == 0, "dodano tryby: zaktualizuj test"
        for choice in lab.locator(STATIC_LABS[code]).all():
            choice.click()
            check_render(page, lab, errors)
        stress_controls(page, lab, code, errors, covered)
    else:
        play = lab.locator('[data-action="play"], [data-el="play"]')
        for mode in ("static", "anim"):
            button = lab.locator(f'[data-view="{mode}"]')
            button.click()
            assert button.get_attribute("aria-pressed") == "true", f"nieaktywowany tryb {mode}"
            assert lab.locator('[data-view][aria-pressed="true"]').count() == 1, "niespójny wybór trybu"
            if play.count():
                assert (play.is_hidden() or play.is_disabled()) == (mode == "static"), f"stan odtwarzania w trybie {mode}"
                if mode == "anim" and "Pauza" not in play.inner_text():
                    play.click()
            if code in MODEL_CHOICES:
                for choice in lab.locator(MODEL_CHOICES[code]).all():
                    choice.click()
                    stress_controls(page, lab, code, errors, covered)
            else:
                stress_controls(page, lab, code, errors, covered)
    expected = {(index, bound) for index in range(lab.locator("input[type=range]").count()) for bound in ("min", "max")}
    assert covered == expected, f"nieprzetestowane granice suwaków: {expected - covered}"


def stress_controls(page, lab, code, errors, covered):
    sliders = lab.locator("input[type=range]").all()
    if code in BUTTON_LABS:
        choices = lab.locator(BUTTON_LABS[code] + ":visible").all()
        assert choices, "brak przycisków parametrów"
        for choice in choices:
            choice.click()
            check_render(page, lab, errors)
    else:
        assert sliders, "brak suwaków"
    for bound in ("min", "max"):
        for index, slider in enumerate(sliders):
            if not slider.is_visible() or not slider.is_enabled():
                continue
            expected = float(slider.get_attribute(bound))
            actual = slider.evaluate(
                """(input, bound) => {
                    input.value = input[bound];
                    const value = input.valueAsNumber;
                    input.dispatchEvent(new Event('input', {bubbles: true}));
                    input.dispatchEvent(new Event('change', {bubbles: true}));
                    return value;
                }""", bound,
            )
            assert actual == expected, f"suwak przyjmuje {actual} zamiast {bound}={expected}"
            if lab.locator('[data-view="anim"][aria-pressed="true"]').count() == 0:
                assert float(slider.input_value()) == expected, f"statyczny suwak nie zachowuje {bound}={expected}"
            check_render(page, lab, errors)
            covered.add((index, bound))


def main():
    with TemporaryDirectory() as temp, sync_playwright() as pw:
        html = Path(temp) / "fizLOGOS-full.html"
        build(html)
        browser = pw.chromium.launch(executable_path=BROWSER)
        page = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, offline=True)
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
        page.add_init_script(CHECK_CANVAS)
        page.set_default_timeout(2500)
        page.goto(html.as_uri())
        page.locator("[data-font-reset]").click()
        for _ in range(3):
            page.locator('[data-font-step="1"]').click()
        assert page.locator("#font-pct").inner_text() == "130%"
        assert page.evaluate("innerWidth === 390 && innerHeight === 844")
        codes = page.evaluate("bundles.map(bundle => bundle.code)")
        registered = page.evaluate("Object.keys(SIMS)")
        assert len(codes) == len(set(codes)) == 42 and set(codes) == set(registered), (codes, registered)
        failures = []
        for code in codes:
            try:
                stress(page, code, errors)
            except Exception as error:
                failures.append(f"{code}: {error or type(error).__name__}")
            errors.clear()
        browser.close()
        print(f"{len(codes) - len(failures)}/{len(codes)} symulacji | offline, 390×844, skala 130%")
        if failures:
            raise SystemExit("\n".join(failures))


if __name__ == "__main__":
    main()
