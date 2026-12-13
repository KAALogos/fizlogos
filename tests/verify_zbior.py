"""Sprawdza eksport zbioru CKE. Domyślnie sprawdza pilotaż 143–166."""

import argparse
import json
from pathlib import Path
import unittest


KATALOG = Path(__file__).resolve().parents[1] / "work/zbior"
SYGNATURA_PNG = b"\x89PNG\r\n\x1a\n"


def sprawdź(katalog, pełny_zbiór):
    test = unittest.TestCase()
    surowy = (katalog / "zbior.json").read_text(encoding="utf-8")
    dane = json.loads(surowy)
    test.assertNotIn("\ufffd", json.dumps(dane, ensure_ascii=False))
    test.assertEqual(len(dane), 537 if pełny_zbiór else 71)
    oczekiwane = set(range(1, 196) if pełny_zbiór else range(143, 167))
    test.assertEqual({z["zadanie"] for z in dane}, oczekiwane)
    test.assertEqual(len({z["id"] for z in dane}), len(dane))
    obrazy = set()
    for z in dane:
        identyfikator = z["id"]
        test.assertEqual(identyfikator, f"z{z['zadanie']}.{z['podzadanie']}")
        test.assertIn(z["typ"], {"zamknięte", "P-F", "otwarte", "rysunek"}, identyfikator)
        for pole in ("polecenie", "odpowiedź", "wymagania_2012"):
            test.assertTrue(z[pole].strip(), f"{identyfikator}, puste pole {pole}")
            test.assertTrue(z["strony"].get(pole), f"{identyfikator}, brak stron dla pola {pole}")
        test.assertTrue(all(1 <= s <= 508 for strony in z["strony"].values() for s in strony), identyfikator)
        if z["typ"] in {"P-F", "zamknięte"}:
            test.assertTrue(z["warianty"], identyfikator)
        if z["odpowiedź"] == "Zobacz rysunek odpowiedzi.":
            test.assertTrue(any(r["rola"] == "odpowiedź" for r in z["rysunki"]), identyfikator)
        obrazy.update(r["plik"] for r in z["rysunki"])

    test.assertTrue(obrazy, "Brak rysunków w eksporcie")
    for plik in sorted(obrazy):
        ścieżka = katalog / plik
        test.assertTrue(ścieżka.is_file(), f"Brak pliku {plik}")
        with ścieżka.open("rb") as png:
            test.assertEqual(png.read(8), SYGNATURA_PNG, f"Niepoprawny PNG {plik}")
        test.assertGreater(ścieżka.stat().st_size, 8, f"Pusty PNG {plik}")

    if not pełny_zbiór:
        markdown = (katalog / "prad_do_GPT.md").read_text(encoding="utf-8")
        test.assertNotIn("\ufffd", markdown)
        for z in dane:
            test.assertIn(f"## {z['id']} – ", markdown)
        for plik in obrazy:
            test.assertIn(f"]({plik})", markdown)
    print(f"Weryfikacja zakończona pomyślnie. Zadania: {len(oczekiwane)}, podzadania: {len(dane)}, "
          f"pliki PNG: {len(obrazy)}.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--katalog", type=Path, default=KATALOG, help="katalog eksportu")
    parser.add_argument("--pelny-zbior", action="store_true", help="sprawdza wszystkie rozdziały")
    argumenty = parser.parse_args()
    sprawdź(argumenty.katalog, argumenty.pelny_zbior)
