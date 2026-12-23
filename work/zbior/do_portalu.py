# Zadania ze zbioru CKE 2015 -> src/tasks_*_zbior.js i src/assets/zb-*.png
# Użycie: python work/zbior/do_portalu.py work/zbior/konfig_zbior.json
# Konfiguracja: pakiety (wynik GPT + katalog ekstrakcji) i działy (plik wyjściowy, nowe tematy, ręczne przypisania).
# Istniejące tematy dostają krok „Zbiór 2015” jako stronę cke (gdy jej brak) albo kolejną wolną cke{n}; nowe tematy są dopisywane
# na końcu tablicy bundles, więc indeksy istniejących tematów (zapisany postęp, SIMS) się nie zmieniają.
import io, json, re, sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
SEKCJE = {"metody": "Metody i pomiary", "mechanika": "Mechanika", "bryla": "Bryła sztywna", "grawitacja": "Grawitacja",
          "drgania": "Drgania", "termodynamika": "Termodynamika", "elektrostatyka": "Elektrostatyka",
          "prad": "Prąd elektryczny", "magnetyzm": "Magnetyzm", "fale-optyka": "Fale i optyka",
          "atomowa": "Fizyka atomowa", "jadrowa": "Fizyka jądrowa"}
ROLE_PRZED, ROLE_PO, ROLE_KLUCZ = ("wstęp",), ("polecenie", "warianty"), ("odpowiedź", "rozwiązanie", "wskazówki i rozwiązania zadań")
assets = ROOT / "src/assets"
UWAGI = {}  # id -> widoczna „Uwaga fizLOGOS” przy błędzie w kluczu CKE (z konfiguracji)
RYSUNKI_PAKIETU = {}  # katalog ekstrakcji -> {nazwa pliku: rekord rysunku}
POMIN = set()  # wycinki zbędne: tabela lub wzór przepisane w tekście (z konfiguracji)
WARIANTY_OBRAZKOWE = {}  # id -> pytanie do wariantów obrazkowych (z konfiguracji)
NAGLOWKI_TABEL = {}  # id -> nagłówki kolumn tabeli wariantów (z konfiguracji)


def clean(s):
    s = (s or "").replace("\r", "")
    s = re.sub(r"[ \t]*\n[ \t]*", " ", s.strip())
    return re.sub(r" {2,}", " ", s)


def blocks(s):
    """Tekst z wierszami tabel '| a | b |' -> bloki: akapity i tabele."""
    out, par = [], []

    def flush():
        if par:
            out.append({"t": "p", "x": clean("\n".join(par))})
            par.clear()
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
    return " ".join(b["x"] if b["t"] == "p" else "; ".join(" · ".join(c for c in r if c) for r in b["rows"]) + "."
                    for b in blocks(s))


used = set()


def figure(src):
    """Wycinek PDF -> PNG w 16 odcieniach szarości (skany zbioru są czarno-białe; ok. 70% mniej danych)."""
    key = "zb-" + src.stem.replace("_", "-")
    buf = io.BytesIO()
    Image.open(src).convert("L").quantize(colors=16).save(buf, "PNG", optimize=True)
    dst = assets / f"{key}.png"
    if not dst.exists() or dst.read_bytes() != buf.getvalue():
        dst.write_bytes(buf.getvalue())
    used.add(key)
    return key


def figs(ext, katalog, roles, allowed):
    """Rysunki podzadania wskazane przez GPT; plik z innego podzadania tego samego zadania brany z jego rekordu."""
    own = {Path(f["plik"]).name: f for f in ext["rysunki"]}
    lista = list(ext["rysunki"]) + [RYSUNKI_PAKIETU[katalog][n] for n in sorted(allowed)
                                    if n not in own and n in RYSUNKI_PAKIETU[katalog]]
    return [{"key": figure(katalog / f["plik"]),
             "alt": f"Rysunek z zadania {ext['zadanie']} (zbiór CKE 2015, s. {f['strona']})"}
            for f in lista if f["rola"] in roles and Path(f["plik"]).name in allowed and Path(f["plik"]).name not in POMIN]


def groups(war):
    """Warianty -> wiersze wyboru: cyfry, litery, liczby rzymskie (gdy są, np. I, II, III)."""
    rzymskie = any(re.fullmatch(r"[IVX]{2,}", l) for l, _ in war)
    rows = {}
    for lab, txt in war:
        k = "d" if lab.isdigit() else "r" if rzymskie and re.fullmatch(r"[IVX]+", lab) else "l"
        rows.setdefault(k, []).append((lab, clean(txt)))
    return [rows[k] for k in ("d", "l", "r") if k in rows]


def task(r, ext, katalog):
    zad, pod = r["id"][1:].split(".")
    allowed = set(r.get("rysunki") or [])
    t = {"id": f"{zad}.{pod}", "title": "", "lead": blocks(r["wstep"]),
         "leadFigs": figs(ext, katalog, ROLE_PRZED, allowed), "promptFigs": figs(ext, katalog, ROLE_PO, allowed),
         "keyFigs": figs(ext, katalog, ROLE_KLUCZ, allowed),
         "promptBlocks": blocks(r["polecenie"]),  # wersja jednowierszowa zbędna: widok i trening czytają promptBlocks
         "hint": clean(r["wskazowka"]), "pp": r["wymagania"], "max": 1, "noPoints": True, "zbior": True}
    if r["id"] in UWAGI:
        t["uwaga"] = UWAGI[r["id"]]
    rozw, odp = flat(r["rozwiazanie"]), flat(r["odpowiedz"])
    t["key"] = (f"Odpowiedź CKE: {odp}" if odp else "") + (f" Rozwiązanie: {rozw}" if rozw else "")
    typ = r["typ"]
    if typ == "P-F" and r["poprawna"] and len(r["poprawna"]) == len(r["warianty"]):
        t.update(options=[clean(x[1]) for x in r["warianty"]], correct=r["poprawna"], explanations=[""] * len(r["poprawna"]))
        return t
    if typ in ("zamknięte", "P-F") and not r["poprawna"] and r["warianty"]:
        t["promptBlocks"].append({"t": "table", "head": False, "rows": [[l, clean(x)] for l, x in r["warianty"]]})
    if typ == "zamknięte" and r["poprawna"]:
        if any("|" in x for _, x in r["warianty"]):  # warianty-wiersze tabeli: tabela pod poleceniem, w przyciskach skrót
            naglowek = NAGLOWKI_TABEL.get(r["id"], [])
            t["promptBlocks"].append({"t": "table", "head": bool(naglowek), "rows": ([["", *naglowek]] if naglowek else []) +
                                      [[l, *[c.strip() for c in x.split("|")]] for l, x in r["warianty"]]})
            r = {**r, "warianty": [[l, ""] for l, _ in r["warianty"]]}  # treść wariantów jest w tabeli
        rows = groups(r["warianty"])
        if len(rows) == 1 and len(r["poprawna"]) > 1:  # porządkowanie: ta sama lista wariantów w każdym wierszu
            t["promptBlocks"].append({"t": "table", "head": False, "rows": [[l, x] for l, x in rows[0]]})
            t.update(options=[f"{i + 1}." for i in range(len(r["poprawna"]))],
                     rowChoices=[[l for l, _ in rows[0]]] * len(r["poprawna"]), correct=r["poprawna"],
                     explanations=[""] * len(r["poprawna"]))
            return t
        if len(rows) == len(r["poprawna"]) and all(any(l == c for l, _ in row) for row, c in zip(rows, r["poprawna"])):
            if len(rows) == 1 and len(t["promptFigs"]) == len(rows[0]) and (r["id"] in WARIANTY_OBRAZKOWE or any(".png" in x.lower() for _, x in rows[0])):
                t.update(options=[WARIANTY_OBRAZKOWE.get(r["id"], "Wybierz właściwy rysunek")], choiceFigs=True,
                         rowChoices=[[l for l, _ in rows[0]]], correct=r["poprawna"], explanations=[""])
                return t
            t.update(options=[", ".join(f"{l} – {x.rstrip(',')}" if x.rstrip(",") else l for l, x in row) for row in rows],
                     rowChoices=[[l for l, _ in row] for row in rows], correct=r["poprawna"], explanations=[""] * len(rows))
            return t
        sys.exit(f"{r['id']}: warianty nie pasują do odpowiedzi {r['poprawna']}")
    fields = [{"label": w["symbol"], "expected": w["wartosc"], "unit": w["jednostka"], "common": {},
               "tol": tolerancja(w), "scales": []} for w in r.get("wartosci") or []]
    t.update(fields=fields, checks=[s.strip() for s in re.split(r"(?<=\.)\s+(?=[A-ZĄĆĘŁŃÓŚŹŻ])", clean(r["kryteria"])) if s.strip()])
    if not fields and not t["checks"]:  # klucz CKE budzi wątpliwości: samoocena według rozwiązania i uwagi
        t["checks"] = ["Wybór zgodny z rozwiązaniem.", "Wybór uzasadniony z uwzględnieniem uwagi fizLOGOS."]
    if typ == "rysunek":
        t["drawing"] = "grid"
    if not fields:
        t["note"] = "Porównaj odpowiedź z rozwiązaniem i kryteriami."
    return t


def tolerancja(w):
    """Tolerancja bezwzględna; przy zerowej z GPT: pół jednostki dla liczb całkowitych, inaczej 1%."""
    v, t = float(w["wartosc"]), float(w["tolerancja"] or 0)
    return abs(v) * t if t > 0 and v else (0.5 if v.is_integer() else abs(v) * 0.01)


def wspolne_wstepy(js):
    """Wstęp wspólny dla podzadań jednego zadania zapisany raz (ZL[n]); całość w bloku, by nazwa nie wyszła poza plik."""
    leads, out = {}, []
    for line in js:
        def ref(m):
            return f'"lead": ZL[{leads.setdefault(m.group(1), len(leads))}], "leadFigs"'
        out.append(re.sub(r'"lead": (\[.*?\]), "leadFigs"', ref, line))
    tabela = "const ZL=[" + ",\n".join(leads) + "];"
    return "\n".join(out[:2] + ["{" + tabela] + out[2:] + ["}"]) + "\n"


def zakres(ts):
    return ", ".join(map(str, sorted({int(t["id"].split(".")[0]) for t in ts})))


def side(ts):
    return {"step": "Zbiór 2015", "name": "Zadania ze zbioru CKE", "source": f"Zbiór zadań CKE 2015 · zadania {zakres(ts)}",
            "book": "Egzamin maturalny. Fizyka. Poziom rozszerzony. Zbiór zadań (CKE 2015)", "intro": "", "tasks": ts}


def main(konfig_path):
    K = json.loads(Path(konfig_path).read_text("utf8"))
    NAGLOWKI_TABEL.update(K.get("naglowki_tabel", {}))
    POMIN.update(K.get("pomin_rysunki", []))
    WARIANTY_OBRAZKOWE.update(K.get("warianty_obrazkowe", {}))
    UWAGI.update(K.get("uwagi_fizlogos", {}))
    WARTOSCI = K.get("wartosci_fizlogos", {})  # id -> poprawione liczby przy błędzie w kluczu CKE
    KRYTERIA = K.get("kryteria_fizlogos", {})  # id -> kryteria bez komentarzy roboczych
    rekordy = []  # (rekord GPT, rekord ekstrakcji, katalog ekstrakcji)
    for p in K["pakiety"]:
        katalog = ROOT / p["ekstrakcja"]
        ext = {r["id"]: r for r in json.loads((katalog / "zbior.json").read_text("utf8"))}
        RYSUNKI_PAKIETU[katalog] = {Path(f["plik"]).name: f for r in ext.values() for f in r["rysunki"]}
        for r in json.loads((ROOT / p["gpt"]).read_text("utf8")):
            if r["id"] in KRYTERIA:
                r["kryteria"] = KRYTERIA[r["id"]]
            for w, v in zip(r.get("wartosci") or [], WARTOSCI.get(r["id"], [])):
                w["wartosc"] = v
            rekordy.append((r, ext[r["id"]], katalog))
    raport = {}
    for slug, D in K["dzialy"].items():
        sekcja = SEKCJE[slug]
        by_topic = {}
        for r, ext, katalog in rekordy:
            if r["decyzja"] == "pominąć" or r["dzial"] != slug:
                continue
            temat = D.get("przypisania", {}).get(r["id"]) or D.get("nowe", {}).get(r["temat"]) or r["temat"]
            if temat not in D["istniejace"] and temat not in D.get("tematy", {}):
                sys.exit(f"{r['id']}: temat „{r['temat']}” bez przypisania w dziale {slug}")
            by_topic.setdefault(temat, []).append(task(r, ext, katalog))
        js = [f"// {sekcja}: zadania ze zbioru CKE 2015, generowane przez work/zbior/do_portalu.py ({Path(konfig_path).name}) – nie edytować ręcznie",
              "// Istniejące tematy: krok „Zbiór 2015” jako kolejna wolna strona cke{n}; nowe tematy dopisane na końcu bundles"]
        sel = f'(b.section||"Termodynamika")==="{sekcja}"'
        for code in [c for c in D["istniejace"] if c in by_topic]:
            js.append(f'{{const b=bundles.find(b=>b.code==="{code}"&&{sel});let k="cke";if(b.cke){{let n=2;while(b["cke"+n])n++;k="cke"+n;}}b[k]={json.dumps(side(by_topic[code]), ensure_ascii=False)};}}')
        for code, meta in D.get("tematy", {}).items():
            if code in by_topic:
                b = {"section": sekcja, **meta, "code": code, "transfer": "", "cke": side(by_topic[code])}
                js.append(f"bundles.push({json.dumps(b, ensure_ascii=False)});")
        (ROOT / D["plik"]).write_text(wspolne_wstepy(js), "utf8")
        raport[slug] = {k: len(v) for k, v in by_topic.items()}
    for p in assets.glob("zb-*.png"):
        if p.stem not in used:
            p.unlink()
    print(json.dumps(raport, ensure_ascii=False), "rysunków:", len(used),
          "KB:", sum((assets / f"{k}.png").stat().st_size for k in used) // 1024)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else ROOT / "work/zbior/konfig_zbior.json")
