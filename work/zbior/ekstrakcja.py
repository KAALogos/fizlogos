"""Import zadań ze zbioru CKE z 2015 r. Wymaga PyMuPDF >= 1.24."""

import argparse
from bisect import bisect_right
from collections import defaultdict
from dataclasses import dataclass, field
import json
from pathlib import Path
import re
import unicodedata

import pymupdf as pdf


KATALOG = Path(__file__).resolve().parent
ŹRÓDŁO = KATALOG / "zrodlo/CKE_2015_zbior_zadan_fizyka_PR.pdf"
ROZDZIAŁY = {
    "1.1": (5, 41), "1.2": (42, 53), "1.3": (54, 71), "1.4": (72, 101),
    "1.5": (102, 147), "1.6": (148, 175), "1.7": (176, 192), "1.8": (193, 200),
}
SEKCJE = {
    "treść": (5, 200),
    "omówienie": (201, 351),
    "odpowiedź": (352, 419),
    "wymagania_2012": (420, 508),
}
NAGŁÓWEK = re.compile(r"Zadani[ea]?\s+(\d+)(?:\.(\d+))?\.?")
INSTRUKCJA = re.compile(
    r"^(?:Zaznacz|Wskaż|Wybierz|Oceń|Oblicz|Narysuj|Wykaż|Uzupełnij|"
    r"Wyjaśnij|Uzasadnij|Podaj|Zaproponuj|Rozstrzygnij|Porównaj|Oszacuj|Określ|"
    r"Wyznacz|Zapisz|Wpisz|Wykonaj|Dorysuj|Połącz|Dokończ|Sporządź)\b"
)
RYSOWANIE = re.compile(
    r"\b(?:Narysuj|Naszkicuj|Dorysuj|Skonstruuj|Sporządź wykres|Wykonaj wykres|"
    r"Połącz na rysunku|Wpisz .* na wykresie)", re.I
)
WARIANT = re.compile(r"(?<!\S)([A-H])\.[ \t]*(?=\S|$)")
PUSTE = re.compile(r"[.·…_\s]{3,}")
NIEZNANE = re.compile(r"[\ufffd\x00-\x08\x0b-\x1f\ue000-\uf8ff]+")


@dataclass
class Wiersz:
    tekst: str
    obszar: pdf.Rect
    podstawa: float
    znaki: list
    cambria: bool = False


@dataclass
class Tabela:
    obszar: pdf.Rect
    komórki: list


@dataclass
class Rysunek:
    strona: int
    obszar: pdf.Rect
    rola: str


@dataclass
class Fragment:
    teksty: list[str] = field(default_factory=list)
    strony: set[int] = field(default_factory=set)
    rysunki: list[Rysunek] = field(default_factory=list)
    uwagi: set[str] = field(default_factory=set)

    @property
    def tekst(self):
        return "\n".join(filter(None, self.teksty))


def linie(strona):
    flagi = pdf.TEXTFLAGS_RAWDICT & ~pdf.TEXT_PRESERVE_IMAGES & ~pdf.TEXT_USE_CID_FOR_UNKNOWN_UNICODE
    for blok in strona.get_text("rawdict", flags=flagi)["blocks"]:
        for linia in blok["lines"]:
            spany = linia["spans"]
            znaki = [znak for span in spany for znak in span["chars"]]
            tekst = "".join(z["c"] for z in znaki).strip()
            if not tekst or linia["bbox"][1] < 55:
                continue
            główny = max(spany, key=lambda span: len(span["chars"]))
            yield Wiersz(tekst, pdf.Rect(linia["bbox"]), główny["origin"][1],
                         znaki, any("CambriaMath" in s["font"] for s in spany))


def posortuj_wiersze(linie_strony):
    """Składa rozstrzelone fragmenty jednej linii według współrzędnych PDF."""
    wiersze = []
    for wiersz in sorted(linie_strony, key=lambda w: w.podstawa):
        if not wiersze or wiersz.podstawa - wiersze[-1][0].podstawa > 2.4:
            wiersze.append([])
        wiersze[-1].append(wiersz)
    for grupa in wiersze:
        if len(grupa) == 1:
            yield grupa[0].podstawa, grupa[0].tekst
            continue
        wynik = []
        prawa = -1
        poprzedni = None
        znaki = sorted((z for w in grupa for z in w.znaki if not z["c"].isspace()),
                       key=lambda z: z["origin"][0])
        for znak in znaki:
            x = znak["origin"][0]
            if poprzedni and znak["c"] == poprzedni["c"] and abs(x - poprzedni["origin"][0]) < 0.6:
                continue
            if wynik and x - prawa > 1.15:
                wynik.append(" ")
            wynik.append(znak["c"])
            prawa = max(prawa, znak["bbox"][2])
            poprzedni = znak
        yield grupa[0].podstawa, "".join(wynik)


def oczyść(tekst):
    tekst = NIEZNANE.sub("[znak do sprawdzenia]", tekst)
    tekst = re.sub(r"[.·…_]{4,}", " […] ", tekst)
    tekst = re.sub(r"[ \t\xa0]+", " ", tekst).strip()
    return unicodedata.normalize("NFC", tekst)


def zawiera(obszar, wiersz):
    x = (wiersz.obszar.x0 + wiersz.obszar.x1) / 2
    return obszar.x0 - 0.6 <= x <= obszar.x1 + 0.6 and obszar.y0 <= wiersz.podstawa - 2 <= obszar.y1


def razem(prostokąty):
    wynik = pdf.Rect(prostokąty[0])
    for prostokąt in prostokąty[1:]:
        wynik |= prostokąt
    return wynik


def nakładanie(a, b):
    pole = min(a.get_area(), b.get_area())
    return (a & b).get_area() / pole if pole else 0


def tabele_strony(strona, wiersze, układ, ścieżki):
    wynik = []
    for kolumny, rzędy in układ.get("tabele", {}).get(str(strona.number + 1), []):
        komórki = [
            [(x0, y0, x1, y1) for x0, x1 in zip(kolumny, kolumny[1:])]
            for y0, y1 in zip(rzędy, rzędy[1:])
        ]
        wynik.append(Tabela(pdf.Rect(kolumny[0], rzędy[0], kolumny[-1], rzędy[-1]), komórki))

    for tabela in strona.find_tables(strategy="lines_strict", paths=ścieżki).tables:
        obszar = pdf.Rect(tabela.bbox)
        if any(nakładanie(obszar, t.obszar) > 0.65 for t in wynik):
            continue
        treść = [w for w in wiersze if zawiera(obszar, w)]
        if len(treść) < 3 or len({round(w.obszar.x0 / 8) for w in treść}) < 2:
            continue
        if tabela.col_count > 12 or tabela.row_count > 20:
            continue
        wynik.append(Tabela(obszar, [r.cells for r in tabela.rows]))
    return wynik


def tekst_tabeli(tabela, wiersze):
    rzędy = []
    for rząd in tabela.komórki:
        zapis = []
        for komórka in rząd:
            linie_komórki = [w for w in wiersze if komórka and zawiera(pdf.Rect(komórka), w)]
            tekst = " ".join(oczyść(t) for _, t in posortuj_wiersze(linie_komórki))
            zapis.append(tekst.replace("|", "¦"))
        if any(zapis):
            rzędy.append("| " + " | ".join(zapis) + " |")
    return rzędy


def kreski_ułamkowe(ścieżki):
    for ścieżka in ścieżki:
        for element in ścieżka["items"]:
            if element[0] == "l":
                a, b = element[1:]
                x0, x1 = sorted((a.x, b.x))
                if 4 <= x1 - x0 <= 120 and abs(a.y - b.y) < 0.3:
                    yield x0, x1, a.y
            if element[0] == "re":
                r = element[1]
                if 4 <= r.width <= 120 and r.height < 1.2:
                    yield r.x0, r.x1, r.y0


def ułamek(blok, kreski):
    krótkie = [w for w in blok if w.obszar.width <= 125 and not PUSTE.fullmatch(w.tekst)]
    for x0, x1, y in kreski:
        w_pobliżu = [
            w.podstawa - y for w in krótkie
            if x0 - 4 <= (w.obszar.x0 + w.obszar.x1) / 2 <= x1 + 4
            and abs(w.podstawa - y) < 16
        ]
        if any(-10 < d < -0.5 for d in w_pobliżu) and any(3 < d < 16 for d in w_pobliżu):
            return True
    return False


def zdjęcia_i_wektory(strona, ścieżki, tabele, wiersze):
    widoczne = [p for p in ścieżki if not (p['type'] == 'f' and p['fill'] == (1, 1, 1))]
    obszary = list(strona.cluster_drawings(drawings=widoczne, x_tolerance=5, y_tolerance=5)) if widoczne else []
    obszary.extend(pdf.Rect(i["bbox"]) for i in strona.get_image_info())
    zebrane = []
    for r in obszary:
        if not 23 <= r.width <= strona.rect.width * 0.9 or not 17 <= r.height <= 500 or r.y0 < 54:
            continue
        if any(nakładanie(r, t.obszar) > 0.68 for t in tabele):
            continue
        sąsiednie = [b for b in zebrane if (b + (-5, -5, 5, 5)).intersects(r)]
        zebrane = [b for b in zebrane if b not in sąsiednie]
        zebrane.append(razem([r, *sąsiednie]))
    for r in zebrane:
        if any(zawiera(r, w) and NAGŁÓWEK.fullmatch(w.tekst) for w in wiersze):
            continue
        blisko = r + (-15, -12, 21, 17)
        etykiety = [w.obszar for w in wiersze if zawiera(blisko, w) and w.obszar.width < 82
                    and not NAGŁÓWEK.fullmatch(w.tekst) and not INSTRUKCJA.match(w.tekst)]
        yield razem([r, *etykiety]) + (-3, -3, 3, 3)


def kotwice(wiersze, poprzedni, poprawki, sekcja, przeniesione):
    wynik = [(0, poprzedni)]
    przeniesione = set(przeniesione)
    for w in sorted(wiersze, key=lambda w: w.podstawa):
        nagłówek = NAGŁÓWEK.fullmatch(w.tekst)
        if nagłówek:
            numer, część = nagłówek.groups()
            klucz = f"{numer}.{część}" if część else numer
            if klucz in poprawki:
                numer, część = poprawki[klucz].split(".")
            rola = "polecenie z omówienia" if klucz in przeniesione else sekcja
            przeniesione.discard(klucz)
            wynik.append((w.podstawa, ((int(numer), int(część or 0)), rola)))
            continue
        if sekcja != "treść" or wynik[-1][1] is None:
            continue
        if re.fullmatch(r"Wskazówki(?: i rozwiązanie)?(?: zadania)?", w.tekst):
            rola = "rozwiązanie w treści" if "rozwiązanie" in w.tekst else "wskazówki w treści"
            wynik.append((w.podstawa, (wynik[-1][1][0], rola)))
        elif re.fullmatch(r"Poprawn[ae] odpowied(?:ź|zi)(?: i rozwiązanie)?", w.tekst):
            wynik.append((w.podstawa, (wynik[-1][1][0], "odpowiedź w treści")))
    return wynik


def czytaj_sekcję(dokument, sekcja, układ, strony=None, zakres=None):
    wynik = defaultdict(Fragment)
    poprzedni = None
    początek, koniec = strony or SEKCJE[sekcja]
    for numer in range(początek, koniec + 1):
        strona = dokument[numer - 1]
        wiersze = list(linie(strona))
        if sekcja == "treść" and any(a == numer for a, _ in ROZDZIAŁY.values()):
            tytuły = [w.podstawa for w in wiersze if re.match(r"^1\.[1-8]\.\s+\D", w.tekst)]
            wiersze = [w for w in wiersze if all(abs(w.podstawa - y) > 2.4 for y in tytuły)]
        kotwice_strony = kotwice(wiersze, poprzedni, układ["nagłówki"].get(str(numer), {}), sekcja,
                                 układ.get("polecenia_w_omówieniu", {}).get(str(numer), []))
        poprzedni = kotwice_strony[-1][1]
        progi = [y for y, _ in kotwice_strony]

        def przynależność(y):
            return kotwice_strony[bisect_right(progi, y) - 1][1]

        def wybrany(klucz):
            return klucz is not None and (zakres is None or zakres[0] <= klucz[0][0] <= zakres[1])

        if not any(wybrany(k) for _, k in kotwice_strony):
            continue
        ścieżki = [] if sekcja == "wymagania_2012" else strona.get_drawings()
        kreski = list(kreski_ułamkowe(ścieżki))
        tabele = tabele_strony(strona, wiersze, układ, ścieżki) if ścieżki else []
        obrazy = []
        ręczne_rysunki = str(numer) in układ["rysunki"]
        if ręczne_rysunki:
            for n, k, rola, *współrzędne in układ["rysunki"][str(numer)]:
                klucz = ((n, k), "treść" if rola == "warianty" else rola)
                obrazy.append((klucz, Rysunek(numer, pdf.Rect(współrzędne), rola)))
        elif sekcja != "wymagania_2012":
            dane = zdjęcia_i_wektory(strona, ścieżki, tabele, wiersze)
            for prostokąt in dane:
                klucz = przynależność((prostokąt.y0 + prostokąt.y1) / 2)
                if klucz:
                    obrazy.append((klucz, Rysunek(numer, prostokąt, klucz[1])))

        grupy = defaultdict(list)
        bloki_tabel = defaultdict(list)
        for tabela in tabele:
            klucz = przynależność(tabela.obszar.y0 + 5)
            if wybrany(klucz):
                w = [w for w in wiersze if zawiera(tabela.obszar, w)]
                zapis = tekst_tabeli(tabela, w)
                if zapis:
                    bloki_tabel[klucz].append((tabela.obszar.y0 + 5, "\n".join(zapis)))
                    if any(NIEZNANE.search(wiersz.tekst) for wiersz in w):
                        wynik[klucz].uwagi.add(f"Znaki w tabeli do sprawdzenia, s. {numer} ({klucz[1]}).")
        for wiersz in wiersze:
            klucz = przynależność(wiersz.podstawa)
            if not wybrany(klucz) or wiersz.podstawa in progi:
                continue
            if PUSTE.fullmatch(wiersz.tekst) or any(zawiera(t.obszar, wiersz) for t in tabele):
                continue
            if (ręczne_rysunki or (wiersz.obszar.width < 105 and not INSTRUKCJA.match(wiersz.tekst))) and any(
                   klucz == klucz_rysunku and zawiera(r.obszar, wiersz) and
                   (wiersz.obszar & r.obszar).width >= wiersz.obszar.width * 0.7
                   for klucz_rysunku, r in obrazy):
                continue
            grupy[klucz].append(wiersz)

        for klucz in grupy.keys() | bloki_tabel.keys():
            blok = grupy[klucz]
            wynik[klucz].strony.add(numer)
            wiersze_tekstu = sorted([*posortuj_wiersze(blok), *bloki_tabel[klucz]])
            wynik[klucz].teksty.extend(oczyść(t) for _, t in wiersze_tekstu)
            rola = klucz[1]
            if ułamek(blok, kreski):
                wynik[klucz].uwagi.add(f"Ułamek lub zapis wielowierszowy do sprawdzenia, s. {numer} ({rola}).")
            if any(NIEZNANE.search(w.tekst) or (w.cambria and re.search(r"[?ª]|\bAr?\b", w.tekst))
                   for w in blok) or any(NIEZNANE.search(t) for _, t in wiersze_tekstu):
                wynik[klucz].uwagi.add(f"Znaki wzoru do sprawdzenia, s. {numer} ({rola}).")
        for klucz, rysunek in obrazy:
            if wybrany(klucz):
                wynik[klucz].rysunki.append(rysunek)
                wynik[klucz].strony.add(numer)
                if rysunek.rola == "warianty" and any(
                    rysunek.obszar.x0 < (x0 + x1) / 2 < rysunek.obszar.x1
                    and rysunek.obszar.y0 < y < rysunek.obszar.y1 for x0, x1, y in kreski
                ) and ułamek([w for w in wiersze if zawiera(rysunek.obszar, w)], kreski):
                    wynik[klucz].uwagi.add(f"Ułamki w wariantach do sprawdzenia, s. {numer}.")
        for n, k, rola, *współrzędne in układ.get("wzory", {}).get(str(numer), []):
            klucz = ((n, k), rola)
            if wybrany(klucz):
                wynik[klucz].rysunki.append(Rysunek(numer, pdf.Rect(współrzędne), "wzór"))
                wynik[klucz].strony.add(numer)
                wynik[klucz].uwagi.add(f"Zapis do porównania z fragmentem PDF, s. {numer} ({rola}).")
        for _, klucz in kotwice_strony[1:]:
            if wybrany(klucz):
                wynik[klucz].strony.add(numer)
    return wynik


def rozdziel_warianty(tekst):
    linie_zadania = tekst.splitlines()
    pf = any(re.search(r"PRAWDA\s*(?:\|\s*)?FAŁSZ", t, re.I) for t in linie_zadania)
    if pf:
        początek = next(i for i, t in enumerate(linie_zadania) if re.search(r"PRAWDA", t, re.I))
        zdania = []
        koniec = początek + 1
        for t in linie_zadania[początek + 1:]:
            if t.startswith("|"):
                t = " ".join(s.strip() for s in t.split("|") if s.strip())
            if re.match(r"^\d+\s*\.", t):
                zdania.append(re.sub(r"^(\d+)\s*\.\s*", r"\1. ", t))
            elif zdania and t and not INSTRUKCJA.match(t):
                zdania[-1] += " " + t
            elif zdania and INSTRUKCJA.match(t):
                break
            koniec += 1
        if zdania:
            return "P-F", "\n".join(linie_zadania[:początek] + linie_zadania[koniec:]), zdania

    for i, t in enumerate(linie_zadania):
        if t.startswith("|") and (i == 0 or not linie_zadania[i - 1].startswith("|")):
            koniec = i
            while koniec < len(linie_zadania) and linie_zadania[koniec].startswith("|"):
                koniec += 1
            tabela = linie_zadania[i:koniec]
            litery = {s.strip() for wiersz in tabela for s in wiersz.split("|")}
            if {"A", "B"} <= litery or re.search(r"Uzasadnienie|Dokończenie", tabela[0], re.I):
                return "zamknięte", "\n".join(linie_zadania[:i] + linie_zadania[koniec:]), tabela
        if t.startswith("Stwierdzenie") and re.search(r"Uzasadnienie|Dokończenie", t, re.I):
            return "zamknięte", "\n".join(linie_zadania[:i]), linie_zadania[i:]
        dalsze = "\n".join(linie_zadania[i:])
        if t.startswith("A.") and (re.search(r"(?<!\S)C\.", dalsze) or "Zaznacz" in tekst):
            warianty = []
            bieżący = []
            for linia in linie_zadania[i:]:
                części = WARIANT.split(linia)
                bieżący.append(części[0])
                for litera, treść in zip(części[1::2], części[2::2]):
                    if any(bieżący):
                        warianty.append("\n".join(bieżący).strip())
                    bieżący = [f"{litera}. {treść}"]
            warianty.append("\n".join(bieżący).strip())
            return "zamknięte", "\n".join(linie_zadania[:i]), [w for w in warianty if w]
    return ("rysunek" if RYSOWANIE.search(tekst) else "otwarte"), tekst, []


def oddziel_wstęp(treść):
    wiersze = treść.splitlines()
    for i, wiersz in enumerate(wiersze):
        if INSTRUKCJA.match(wiersz):
            return "\n".join(wiersze[:i]), "\n".join(wiersze[i:])
    return "", treść


def renderuj(dokument, plik, rysunek):
    strona = dokument[rysunek.strona - 1]
    fragment = rysunek.obszar & strona.rect
    strona.get_pixmap(matrix=pdf.Matrix(2, 2), clip=fragment, alpha=False).save(plik)


def połącz(dokument, treści, dodatki, układ, katalog, zakres):
    podzadania = []
    zapisane = set()
    klucze = {k for (k, rola) in treści if rola == "treść"}
    grupy = {n for n, k in klucze if k}
    for n, k in sorted(klucze):
        if (not k and n in grupy) or (zakres and not zakres[0] <= n <= zakres[1]):
            continue
        klucz = (n, k)
        identyfikator = f"z{n}.{k or 1}"
        treść = treści[(klucz, "treść")]
        wspólny = treści[((n, 0), "treść")] if k else Fragment()
        wstęp, polecenie = (wspólny.tekst, treść.tekst) if k else oddziel_wstęp(treść.tekst)
        typ, polecenie, warianty = rozdziel_warianty(polecenie)
        if identyfikator in układ.get("warianty_na_rysunku", {}):
            warianty = [f"{l}. Zobacz rysunek z wariantami." for l in układ["warianty_na_rysunku"][identyfikator]]
            typ = "zamknięte"

        odpowiedź = dodatki[(klucz, "odpowiedź")]
        if not odpowiedź.tekst and not odpowiedź.rysunki:
            lokalna = treści[(klucz, "odpowiedź w treści")]
            if lokalna.tekst or lokalna.rysunki:
                odpowiedź = lokalna
        wymagania = dodatki[(klucz, "wymagania_2012")]
        omówienie = dodatki[(klucz, "omówienie")]
        wskazówki = treści[(klucz, "wskazówki w treści")]
        rozwiązanie = treści[(klucz, "rozwiązanie w treści")]
        źródła = {
            "wstęp": wspólny, "polecenie": treść, "odpowiedź": odpowiedź,
            "wskazówki": wskazówki, "rozwiązanie": rozwiązanie,
            "wskazówki i rozwiązania zadań": omówienie, "wymagania_2012": wymagania,
        }
        strony = {rola: sorted(f.strony) for rola, f in źródła.items() if f.strony}
        if not k and wstęp:
            strony["wstęp"] = strony["polecenie"]
        uwagi = set().union(*(f.uwagi for f in źródła.values()))
        opis_odpowiedzi = odpowiedź.tekst
        if not opis_odpowiedzi and any(r.rola != "wzór" for r in odpowiedź.rysunki):
            opis_odpowiedzi = "Zobacz rysunek odpowiedzi."
        if identyfikator in układ.get("odpowiedzi_z_odsyłaczem", {}):
            opis_odpowiedzi = układ["odpowiedzi_z_odsyłaczem"][identyfikator]
            uwagi.add(opis_odpowiedzi)
        if not wymagania.tekst:
            uwagi.add("Brak dopasowania w wykazie wymagań.")
        if not opis_odpowiedzi:
            uwagi.add("Brak dopasowania odpowiedzi w PDF.")
        if not polecenie.strip() and warianty:
            typ, polecenie, warianty = "otwarte", treść.tekst, []
        if omówienie.tekst or omówienie.rysunki:
            # Rozdział 2 łączy oba rodzaje omówień pod tym samym nagłówkiem.
            wskazówki = omówienie
        if typ == "otwarte" and RYSOWANIE.search(polecenie):
            typ = "rysunek"

        pliki = []
        for rola, fragment in źródła.items():
            pliki.extend((rola, rysunek) for rysunek in fragment.rysunki)
        eksportowane = []
        for i, (rola, rysunek) in enumerate(pliki, 1):
            # Pierwsze podzadanie zapisuje wspólne ilustracje wstępu.
            if rola == "wstęp":
                ścieżka = f"rysunki/z{n}_1" + (f"_{i}" if i > 1 else "") + ".png"
            else:
                ścieżka = f"rysunki/z{n}_{k or 1}" + (f"_{i}" if i > 1 else "") + ".png"
            if ścieżka not in zapisane:
                renderuj(dokument, katalog / ścieżka, rysunek)
                zapisane.add(ścieżka)
            nazwa_roli = rysunek.rola if rysunek.rola in ("warianty", "wzór") else rola
            eksportowane.append({"plik": ścieżka, "strona": rysunek.strona, "rola": nazwa_roli})

        podzadania.append({
            "id": identyfikator, "zadanie": n, "podzadanie": k or 1, "typ": typ,
            "wstęp": wstęp.strip(), "polecenie": polecenie.strip(), "warianty": warianty,
            "odpowiedź": opis_odpowiedzi,
            "wskazówki": wskazówki.tekst, "rozwiązanie": rozwiązanie.tekst,
            "wymagania_2012": wymagania.tekst, "strony": strony,
            "rysunki": eksportowane, "uwagi_ekstrakcji": sorted(uwagi),
        })
    return podzadania


def eksport_md(podzadania, tytuł):
    części = [
        f"# {tytuł}\n",
        "Źródłem jest publikacja CKE *Egzamin maturalny. Fizyka. Poziom rozszerzony. Zbiór zadań* z 2015 r.",
        "Przypisz do każdego podzadania wymagania PP 2024. Wymagania ze zbioru pochodzą z PP 2012. "
        "Sprawdź zaznaczone wzory i znaki na wskazanych stronach PDF oraz na dołączonych PNG. "
        "Identyfikator z końcówką `.1` obejmuje także zadania bez drukowanego numeru podzadania.",
    ]
    for z in podzadania:
        części.append(f"## {z['id']} – {z['typ']}")
        części.append("### Strony PDF\n\n" + "\n".join(
            f"- {klucz.replace('_', ' ').capitalize()} – {', '.join(map(str, numery))}"
            for klucz, numery in z["strony"].items()
        ))
        for pole in ("wstęp", "polecenie", "warianty", "odpowiedź", "wskazówki", "rozwiązanie", "wymagania_2012"):
            wartość = z[pole]
            if wartość:
                tekst = "\n".join(wartość) if isinstance(wartość, list) else wartość
                # Blok zachowuje układ tabel oraz rozbite w PDF wiersze wzorów.
                części.append(f"### {pole.replace('_', ' ').capitalize()}\n\n```text\n{tekst}\n```")
        if z["rysunki"]:
            części.append("### Rysunki\n\n" + "\n".join(
                f"- [{r['rola']}, s. {r['strona']}]({r['plik']})" for r in z["rysunki"]
            ))
        if z["uwagi_ekstrakcji"]:
            części.append("### Uwagi ekstrakcji\n\n" + "\n".join(f"- {u}" for u in z["uwagi_ekstrakcji"]))
    return "\n\n".join(części) + "\n"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    wybór = parser.add_mutually_exclusive_group()
    wybór.add_argument("--zakres", metavar="N-M", help="numery zadań, np. 143-166")
    wybór.add_argument("--rozdzial", choices=ROZDZIAŁY, help="rozdział zbioru")
    parser.add_argument("--pdf", type=Path, default=ŹRÓDŁO, help="ścieżka do źródłowego PDF")
    parser.add_argument("--wyjscie", type=Path, default=KATALOG, help="katalog eksportu")
    args = parser.parse_args()
    zakres = None
    if args.zakres:
        dopasowanie = re.fullmatch(r"(\d+)(?:[-–](\d+))?", args.zakres)
        if not dopasowanie:
            parser.error("Podaj pojedynczy numer lub zakres N-M.")
        a = int(dopasowanie[1])
        b = int(dopasowanie[2] or dopasowanie[1])
        if not 1 <= a <= b <= 195:
            parser.error("Numery zadań muszą tworzyć rosnący zakres od 1 do 195.")
        zakres = (a, b)

    układ = json.loads((KATALOG / "uklad_cke.json").read_text(encoding="utf-8"))
    (args.wyjscie / "rysunki").mkdir(parents=True, exist_ok=True)
    with pdf.open(args.pdf) as dokument:
        if len(dokument) != 508:
            parser.error("Źródło musi mieć 508 stron zgodnych z numeracją wydania CKE.")
        treści = czytaj_sekcję(dokument, "treść", układ, ROZDZIAŁY.get(args.rozdzial), zakres)
        if zakres is None:
            numery = [n for (n, _), _ in treści]
            zakres = (min(numery), max(numery))
        dodatki = {}
        for sekcja in ("omówienie", "odpowiedź", "wymagania_2012"):
            dodatki.update(czytaj_sekcję(dokument, sekcja, układ, zakres=zakres))
        for klucz, rola in list(dodatki):
            if rola == "polecenie z omówienia":
                fragment = dodatki.pop((klucz, rola))
                fragment.uwagi.add("Polecenie pochodzi z rozdziału Wskazówki i rozwiązania zadań.")
                treści[klucz, "treść"] = fragment
        podzadania = połącz(dokument, treści, defaultdict(Fragment, dodatki), układ, args.wyjscie, zakres)

    (args.wyjscie / "zbior.json").write_text(
        json.dumps(podzadania, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    if zakres == (143, 166):
        (args.wyjscie / "prad_do_GPT.md").write_text(
            eksport_md(podzadania, "Prąd elektryczny – zadania 143–166"), encoding="utf-8"
        )
    elif podzadania:
        pierwsze, ostatnie = podzadania[0]["zadanie"], podzadania[-1]["zadanie"]
        nazwa = f"r{args.rozdzial}" if args.rozdzial else f"z{pierwsze}-{ostatnie}"
        (args.wyjscie / f"{nazwa}_do_GPT.md").write_text(
            eksport_md(podzadania, f"Zbiór CKE 2015 – zadania {pierwsze}–{ostatnie}"), encoding="utf-8"
        )
    print(f"Zadania: {len({z['zadanie'] for z in podzadania})}, podzadania: {len(podzadania)}, "
          f"pliki PNG: {len({r['plik'] for z in podzadania for r in z['rysunki']})}.")


if __name__ == "__main__":
    main()
