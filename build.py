import argparse
import base64
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "src"
ASSETS = ("cke-1", "cke-2", "cke-3", "cke-options", "own-1", "own-2", "own-3")

# Pliki dopuszczone wyłącznie w warstwie niekomercyjnej (--tier full),
# automatycznie pomijane przy budowaniu paczki komercyjnej (--tier commercial).
NONCOMMERCIAL_TASKS = ()
NONCOMMERCIAL_APP_FILES = ("modules/oer-nc-pack.js",)

_COMMERCIAL_FORBIDDEN = re.compile(
    r'tier\s*:\s*["\']noncommercial["\']|license\s*:\s*["\']CC-BY-(?:NC|SA)',
    re.IGNORECASE,
)


def _audit_commercial_sources(file_names):
    violations = []
    for name in file_names:
        if name == "modules/license-tiers.js":
            continue
        text = (SOURCE / name).read_text("utf8")
        m = _COMMERCIAL_FORBIDDEN.search(text)
        if m:
            violations.append(f"{name}: wykryto niedozwolony znacznik w warstwie commercial ({m.group(0)})")
    if violations:
        raise RuntimeError("Blokada prawna builda --tier commercial:\n  - " + "\n  - ".join(violations))


def build(output, tier="full"):
    mime = {".png": "image/png", ".svg": "image/svg+xml"}
    assets = {
        path.stem: f"data:{mime[path.suffix]};base64," + base64.b64encode(path.read_bytes()).decode("ascii")
        for path in sorted((SOURCE / "assets").iterdir()) if path.suffix in mime
    }
    task_files = [
        "tasks.js", "tasks_mech.js", "tasks_bryla.js", "tasks_graw.js",
        "tasks_drg.js", "tasks_el.js", "tasks_pr.js", "tasks_kurs.js", "wzory.js", "tasks_pr_zbior.js",
        "tasks_metody_zbior.js", "tasks_mag_zbior.js", "tasks_fo_zbior.js", "tasks_fa_zbior.js", "tasks_fj_zbior.js",
        "tasks_el_zbior.js", "tasks_drg_zbior.js", "tasks_bryla_zbior.js", "tasks_graw_zbior.js", "tasks_termo_zbior.js", "tasks_mech_zbior.js",
    ]
    if tier == "full":
        task_files.extend(NONCOMMERCIAL_TASKS)
    app_files = [
        "modules/license-tiers.js", "modules/curriculum-levels.js", "app.js",
        "modules/graph-lab.js", "modules/problem-gen.js", "modules/oer-pp-commercial.js",
    ]
    if tier == "full":
        app_files.extend(NONCOMMERCIAL_APP_FILES)
    app_files.extend(["modules/challenges.js", "modules/trainer.js", "modules/tour.js"])
    if tier == "commercial":
        _audit_commercial_sources(task_files + app_files)

    wyjasnienia = {}  # uid zadania -> pełne wyjaśnienie krok po kroku
    for path in sorted((SOURCE / "wyjasnienia").glob("*.json")):
        wyjasnienia.update(json.loads(path.read_text("utf8")))
    replacements = {
        "__STYLE__": "\n".join((SOURCE / name).read_text("utf8") for name in (
            "style.css", "modules/mg-sims.css", "modules/trainer.css", "modules/graph-lab.css", "modules/problem-gen.css", "modules/challenges.css", "modules/tour.css",
        )),
        "__TASKS__": "\n".join((SOURCE / name).read_text("utf8") for name in task_files),
        "__COACHING__": (SOURCE / "coaching.js").read_text("utf8"),
        "__INTROS__": (SOURCE / "intros.js").read_text("utf8"),
        "__SIMS__": "\n".join((SOURCE / name).read_text("utf8") for name in (
            "modules/mg-physics.js", "modules/mg-sims.js", "modules/course-sims.js", "modules/course-sims-2.js", "modules/course-sims-3.js", "modules/course-sims-4.js", "modules/course-sims-5.js", "sims.js",
        )),
        "__APP__": f'const FIZ_BUILD_TIER = "{tier}";\nconst WYJASNIENIA = {json.dumps(wyjasnienia, ensure_ascii=False)};\n' + "\n".join((SOURCE / name).read_text("utf8") for name in app_files),
        "__IMAGES__": json.dumps(assets),
    }
    html = (SOURCE / "layout.html").read_text("utf8")
    for token, value in replacements.items():
        if html.count(token) != 1:
            raise ValueError(f"Oczekiwano jednego znacznika {token}")
        html = html.replace(token, value, 1)
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(html, encoding="utf8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Zbuduj samodzielny HTML projektu fizLOGOS.")
    parser.add_argument("--output", type=Path, default=ROOT / "index.html")
    parser.add_argument("--tier", choices=("full", "commercial"), default="full", help="Warstwa licencyjna: full (komercyjna + niekomercyjna) lub commercial (tylko zasoby komercyjne).")
    args = parser.parse_args()
    build(args.output, tier=args.tier)
