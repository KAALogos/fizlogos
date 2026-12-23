import argparse
import base64
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "src"
ASSETS = ("cke-1", "cke-2", "cke-3", "cke-options", "own-1", "own-2", "own-3")


def build(output):
    mime = {".png": "image/png", ".svg": "image/svg+xml"}
    assets = {
        path.stem: f"data:{mime[path.suffix]};base64," + base64.b64encode(path.read_bytes()).decode("ascii")
        for path in sorted((SOURCE / "assets").iterdir()) if path.suffix in mime
    }
    replacements = {
        "__STYLE__": "\n".join((SOURCE / name).read_text("utf8") for name in (
            "style.css", "modules/mg-sims.css", "modules/trainer.css", "modules/graph-lab.css", "modules/tour.css",
        )),
        "__TASKS__": "\n".join((SOURCE / name).read_text("utf8") for name in (
            "tasks.js", "tasks_mech.js", "tasks_bryla.js", "tasks_graw.js",
            "tasks_drg.js", "tasks_el.js", "tasks_pr.js", "tasks_kurs.js", "wzory.js", "tasks_pr_zbior.js",
            "tasks_metody_zbior.js", "tasks_mag_zbior.js", "tasks_fo_zbior.js", "tasks_fa_zbior.js", "tasks_fj_zbior.js",
            "tasks_el_zbior.js", "tasks_drg_zbior.js", "tasks_bryla_zbior.js", "tasks_graw_zbior.js", "tasks_termo_zbior.js", "tasks_mech_zbior.js",
        )),
        "__COACHING__": (SOURCE / "coaching.js").read_text("utf8"),
        "__INTROS__": (SOURCE / "intros.js").read_text("utf8"),
        "__SIMS__": "\n".join((SOURCE / name).read_text("utf8") for name in (
            "modules/mg-physics.js", "modules/mg-sims.js", "modules/course-sims.js", "modules/course-sims-2.js", "modules/course-sims-3.js", "modules/course-sims-4.js", "modules/course-sims-5.js", "sims.js",
        )),
        "__APP__": "\n".join((SOURCE / name).read_text("utf8") for name in (
            "modules/curriculum-levels.js", "app.js", "modules/graph-lab.js", "modules/trainer.js", "modules/tour.js",
        )),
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
    build(parser.parse_args().output)
