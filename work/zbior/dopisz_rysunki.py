# Rysunki wektorowe, których ekstrakcja nie wycięła (zgłoszone w uwagach GPT do r1.5b): wycinek z PDF,
# dopisanie (lub podmiana) w zbior.json ekstrakcji i do listy rysunków w wyniku GPT. Skrypt idempotentny.
import json, sys
from pathlib import Path
import pymupdf
ROOT = Path(__file__).resolve().parents[2]
PDF = ROOT / "work/zbior/zrodlo/CKE_2015_zbior_zadan_fizyka_PR.pdf"
# (pakiet, plik, strona, prostokąt w punktach PDF, rola, podzadania)
DOPISKI = [
    ("r1.5b", "z130_2.png", 129, (95, 282, 505, 540), "wstęp", ["z130.1", "z130.2"]),
    ("r1.5b", "z136_0.png", 137, (95, 160, 500, 262), "wstęp", ["z136.1", "z136.2", "z136.3", "z136.4", "z136.5"]),
    ("r1.5b", "z137_2.png", 138, (125, 478, 450, 738), "polecenie", ["z137.2"]),
    ("r1.5b", "z122_3.png", 389, (70, 76, 505, 404), "odpowiedź", ["z122.3"]),
    ("r1.7", "z177_1.png", 182, (318, 442, 568, 722), "wstęp", ["z177.1"]),  # zastępuje wycinek z tekstem z sąsiedniej szpalty
    ("z1-22", "z10_2_1.png", 11, (452, 512, 545, 628), "polecenie", ["z10.2"]),
    ("z23-33", "z26_0.png", 24, (62, 82, 542, 248), "wstęp", ["z26.1", "z26.2", "z26.3", "z26.4", "z26.5"]),
    ("z23-33", "z26_1_0.png", 24, (150, 310, 440, 450), "polecenie", ["z26.1"]),
    ("z23-33", "z25_1_k.png", 357, (66, 530, 440, 740), "odpowiedź", ["z25.1"]),
]
doc = pymupdf.open(PDF)
for pakiet, plik, strona, rect, rola, ids in DOPISKI:
    kat = ROOT / "work/zbior" / pakiet
    doc[strona - 1].get_pixmap(dpi=150, clip=pymupdf.Rect(*rect)).save(kat / "rysunki" / plik)
    ext_p, gpt_p = kat / "zbior.json", ROOT / f"work/zbior/gpt/{pakiet}_zbior.json"
    ext, gpt = json.loads(ext_p.read_text("utf8")), json.loads(gpt_p.read_text("utf8"))
    for r in ext:
        if r["id"] in ids and not any(f["plik"].endswith(plik) for f in r["rysunki"]):
            r["rysunki"].append({"plik": f"rysunki/{plik}", "strona": strona, "rola": rola})
    for r in gpt:
        if r["id"] in ids and plik not in (r.get("rysunki") or []):
            r["rysunki"] = (r.get("rysunki") or []) + [plik]
    ext_p.write_text(json.dumps(ext, ensure_ascii=False, indent=2), "utf8")
    gpt_p.write_text(json.dumps(gpt, ensure_ascii=False, indent=2), "utf8")
print("dopisano", len(DOPISKI))
