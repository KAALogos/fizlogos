"""Build and audit both local offline distributions."""
import base64
import re
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from build import NONCOMMERCIAL_APP_FILES, NONCOMMERCIAL_TASKS, SOURCE, build

RESTRICTED = re.compile(
    rb"\bnon[\s_-]*commercial\b|\bcc[\s_-]*by[\s_-]*(?:nc|sa)\b|"
    rb"creativecommons\.org/licenses/by-(?:nc|sa)\b",
    re.I,
)
SVG_DATA = re.compile(rb"data:image/svg\+xml;base64,([A-Za-z0-9+/=]+)")


def audit_commercial(html):
    # This shared JS policy contains the denylist used by the runtime.
    policy = (SOURCE / "modules/license-tiers.js").read_text(encoding="utf-8").encode()
    if html.count(policy) != 1:
        raise ValueError("Brak jednoznacznego modułu polityki licencji")
    content = html.replace(policy, b"", 1)
    if b'const FIZ_BUILD_TIER = "commercial";' not in content:
        raise ValueError("Brak właściwego identyfikatora warstwy")
    if b"window.FizOerNonCommercial =" in content:
        raise ValueError("Bank niekomercyjny obecny w wydaniu komercyjnym")
    for name in (*NONCOMMERCIAL_APP_FILES, *NONCOMMERCIAL_TASKS):
        source = (SOURCE / name).read_text(encoding="utf-8").strip().encode()
        if source and source in content:
            raise ValueError(f"Niedozwolony plik w wydaniu komercyjnym: {name}")
    parts = [content, *(base64.b64decode(data, validate=True) for data in SVG_DATA.findall(content))]
    for part in parts:
        if match := RESTRICTED.search(part):
            raise ValueError(f"Niedozwolony znacznik: {match.group().decode()}")


def main():
    assets = sorted(
        ((path.stat().st_size, path.relative_to(SOURCE / "assets")) for path in (SOURCE / "assets").rglob("*") if path.is_file()),
        key=lambda item: (-item[0], item[1].as_posix()),
    )
    dist = ROOT / "dist"
    dist.mkdir(exist_ok=True)
    with TemporaryDirectory(dir=dist) as temp:
        staged = Path(temp)
        full = staged / "fizLOGOS-full.html"
        commercial = staged / "fizLOGOS-commercial.html"
        build(full, tier="full")
        build(commercial, tier="commercial")
        audit_commercial(commercial.read_text(encoding="utf-8").encode())
        for path in (full, commercial):
            print(f"{path.name}: {path.stat().st_size:,} B")
            path.replace(dist / path.name)
    print("Audyt warstwy komercyjnej: PASS")
    print("Największe pliki src/assets/ (B)")
    for rank, (size, name) in enumerate(assets[:15], 1):
        print(f"{rank:2}. {size:>9,}  {name.as_posix()}")


if __name__ == "__main__":
    main()
