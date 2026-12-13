# Zadania ze zbioru CKE 2015 (dział Prąd) -> src/tasks_pr_zbior.js i src/assets/zb-*.png
# Wejście: work/zbior/zbior.json (ekstrakcja, role rysunków) i work/zbior/gpt/prad_zbior.json (GPT, 13.12.2026)
import json, re, shutil, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
EXT = {r["id"]: r for r in json.loads((ROOT / "work/zbior/zbior.json").read_text("utf8"))}
GPT = json.loads((ROOT / "work/zbior/gpt/prad_zbior.json").read_text("utf8"))

# tematy: istniejące P1–P3 dostają krok „Zbiór CKE 2015” jako kolejną wolną stronę cke{n}; propozycje GPT łączymy w dwa nowe tematy
NOWE = {
    "Zależność oporu od temperatury": "P4",
    "Opór właściwy i zależność oporu od wymiarów": "P4",
    "Pomiary elektryczne i niepewność": "P5",
}
TEMATY_NOWE = {
    "P4": dict(title="Opór przewodnika", icon="R = ρl/S", tag="Opór właściwy, wymiary i temperatura"),
    "P5": dict(title="Pomiary elektryczne", icon="ΔR", tag="Mierniki, charakterystyki i niepewność"),
}
ROLE_PRZED = ("wstęp",)
ROLE_PO = ("polecenie", "warianty")
ROLE_KLUCZ = ("odpowiedź",)


def clean(s):
    s = (s or "").replace("\r", "")
    s = re.sub(r"[ \t]*\n[ \t]*", " ", s.strip())  # łamanie wierszy z PDF
    return re.sub(r" {2,}", " ", s)


def blocks(s):
    """Tekst z wierszami tabel '| a | b |' -> bloki: akapity i tabele."""
    out, par = [], []
    def flush():
        if par: out.append({"t": "p", "x": clean("\n".join(par))}); par.clear()
    for line in (s or "").replace("\r", "").split("\n"):
        l = line.strip()
        if l.startswith("|"):
            flush()
            cells = [c.strip() for c in l.strip("|").split("|")]
            if all(set(c) <= set("-: ") for c in cells):
                continue
            if out and out[-1]["t"] == "table":
                out[-1]["rows"].append(cells)
            else:
                out.append({"t": "table", "rows": [cells]})
        elif not l:
            flush()
        else:
            par.append(l)
    flush()
    return out


def flat(s):
    """Wersja jednowierszowa (rozwiązania): wiersze tabel jako 'a · b; '."""
    return " ".join(b["x"] if b["t"] == "p" else "; ".join(" · ".join(c for c in r if c) for r in b["rows"]) + "." for b in blocks(s))


def clean_par(s):
    # rozwiązania: zachowaj wiersze z równaniami jako osobne zdania
    lines = [l.strip() for l in (s or "").replace("\r", "").split("\n") if l.strip()]
    return " ".join(lines)


assets = ROOT / "src/assets"
used = []


def figure(rel):
    name = Path(rel).stem  # z143_1
    key = "zb-" + name.replace("_", "-")
    src = ROOT / "work/zbior" / rel
    if not (assets / f"{key}.png").exists() or (assets / f"{key}.png").read_bytes() != src.read_bytes():
        shutil.copyfile(src, assets / f"{key}.png")
    used.append(key)
    return key


def figs(ext, roles, allowed):
    out = []
    for f in ext["rysunki"]:
        if f["rola"] in roles and Path(f["plik"]).name in allowed:
            out.append({"key": figure(f["plik"]), "alt": f"Rysunek z zadania {ext['zadanie']} (zbiór CKE 2015, s. {f['strona']})"})
    return out


def groups(war):
    """Warianty -> wiersze wyboru: cyfry i litery to osobne wiersze."""
    rows = {}
    for lab, txt in war:
        kind = "d" if lab.isdigit() else "l"
        rows.setdefault(kind, []).append((lab, clean(txt)))
    order = [k for k in ("d", "l") if k in rows]
    return [rows[k] for k in order]


def task(r):
    ext = EXT[r["id"]]
    zad, pod = r["id"][1:].split(".")
    allowed = set(r.get("rysunki") or [])
    t = {
        "id": f"{zad}.{pod}",
        "title": "",
        "lead": blocks(r["wstep"]),
        "leadFigs": figs(ext, ROLE_PRZED, allowed),
        "promptFigs": figs(ext, ROLE_PO, allowed),
        "keyFigs": figs(ext, ROLE_KLUCZ, allowed),
        "prompt": flat(r["polecenie"]),
        "promptBlocks": blocks(r["polecenie"]),
        "hint": clean(r["wskazowka"]),
        "pp": r["wymagania"],
        "max": 1,
        "noPoints": True,
        "zbior": True,
    }
    rozw = flat(r["rozwiazanie"])
    odp = flat(r["odpowiedz"])
    t["key"] = (f"Odpowiedź CKE: {odp}" if odp else "") + (f" Rozwiązanie: {rozw}" if rozw else "")
    typ = r["typ"]
    if typ == "P-F" and r["poprawna"] and len(r["poprawna"]) == len(r["warianty"]):
        t.update(options=[clean(x[1]) for x in r["warianty"]], correct=r["poprawna"], explanations=[""] * len(r["poprawna"]))
        return t
    if typ == "zamknięte" and r["poprawna"]:
        rows = groups(r["warianty"])
        if len(rows) == len(r["poprawna"]) and all(any(l == c for l, _ in row) for row, c in zip(rows, r["poprawna"])):
            t.update(options=[", ".join(f"{l} – {x}" for l, x in row) for row in rows],
                     rowChoices=[[l for l, _ in row] for row in rows],
                     correct=r["poprawna"], explanations=[""] * len(rows))
            return t
        sys.exit(f"{r['id']}: warianty nie pasują do odpowiedzi {r['poprawna']}")
    fields = [{"label": w["symbol"], "expected": w["wartosc"], "unit": w["jednostka"], "common": {},
               "tol": abs(w["wartosc"]) * w["tolerancja"], "scales": []} for w in r.get("wartosci") or []]
    t.update(fields=fields, checks=[s.strip() for s in re.split(r"(?<=\.)\s+(?=[A-ZĄĆĘŁŃÓŚŹŻ])", clean(r["kryteria"])) if s.strip()])
    if typ == "rysunek":
        t["drawing"] = "grid"
    if not fields:
        t["note"] = "Porównaj odpowiedź z rozwiązaniem i kryteriami."
    return t


by_topic = {}
for r in GPT:
    if r["decyzja"] != "włączyć" or r["dzial"] != "prad":
        continue
    code = r["temat"] if r["temat"] in ("P1", "P2", "P3") else NOWE[r["temat"]]
    by_topic.setdefault(code, []).append(task(r))


def zakres(ts):
    nums = sorted({int(t["id"].split(".")[0]) for t in ts})
    return ", ".join(map(str, nums))


def side(ts):
    return {"step": "Zbiór 2015", "name": "Zadania ze zbioru CKE", "source": f"Zbiór zadań CKE 2015 · zadania {zakres(ts)}",
            "book": "Egzamin maturalny. Fizyka. Poziom rozszerzony. Zbiór zadań (CKE 2015)", "intro": "", "tasks": ts}


js = ["// Dział VIII: zadania ze zbioru CKE 2015 (rozdz. 1.6), generowane przez work/zbior/do_portalu.py – nie edytować ręcznie",
      "// Istniejące tematy P1–P3 dostają krok „Zbiór CKE 2015” jako kolejną wolną stronę cke{n}; P4 i P5 są nowymi tematami (dopisane na końcu, by nie zmieniać indeksów zapisanych postępów)"]
for code in ("P1", "P2", "P3"):
    js.append(f'{{const b=bundles.find(b=>b.code==="{code}"&&b.section==="Prąd elektryczny");let n=2;while(b["cke"+n])n++;b["cke"+n]={json.dumps(side(by_topic[code]), ensure_ascii=False)};}}')
for code in ("P4", "P5"):
    b = {"section": "Prąd elektryczny", **TEMATY_NOWE[code], "code": code, "transfer": "", "cke": side(by_topic[code])}
    js.append(f"bundles.push({json.dumps(b, ensure_ascii=False)});")
(ROOT / "src/tasks_pr_zbior.js").write_text("\n".join(js) + "\n", "utf8")
for p in assets.glob("zb-*.png"):
    if p.stem not in used:
        p.unlink()
print({k: len(v) for k, v in by_topic.items()}, "rysunków:", len(set(used)),
      "KB:", sum((assets / f"{k}.png").stat().st_size for k in set(used)) // 1024)
