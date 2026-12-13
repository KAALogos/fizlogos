# Zbiór CKE 2015 – Partia 1 (13.12.2026)

Gałąź `zbior-partia1` od `origin/main` (ea8cf4d). Wzorzec jak w dziale Prąd (3588ded).

## Zakres

| Dział | Podzadania | Tematy (krok „Zbiór 2015”) | Plik |
|---|---|---|---|
| Metody i pomiary | 30 | W01 15, W02 15 | `src/tasks_metody_zbior.js` |
| Magnetyzm | 20 | MG01 6, MG02 11, MG03 3 | `src/tasks_mag_zbior.js` |
| Fale i optyka | 62 | FO01 11, FO02 22, FO03 16, FO04 13 | `src/tasks_fo_zbior.js` |
| Fizyka atomowa | 15 | FA01 5, FA02 10 | `src/tasks_fa_zbior.js` |
| Fizyka jądrowa | 25 | FJ01 1, FJ02 6, FJ03 2, FJ04 7, **FJ05 9 (nowy)** | `src/tasks_fj_zbior.js` |
| razem | **152** | | |

Źródła: rozdziały 1.3, 1.5 (dwie paczki: zad. 101–121 i 122–142), 1.7, 1.8 zbioru oraz 5 podzadań działu Prąd oznaczonych wcześniej jako „inny dział” (157.2, 157.3, 166.1 → MG03; 165.2 → FO01; 166.3 → W02).

Nowy temat dopisany na końcu tablicy `bundles` (indeks 41): FJ05 „Promieniowanie jonizujące” (przenikliwość, dawki i zastosowania; PP XII.13–14). Indeksy tematów 0–40 bez zmian (test `verify_zbior_cke.py`). Dwa podzadania „analiza tekstu źródłowego” (185.3, 185.4) włączone do W02.

## Przebieg

1. `ekstrakcja.py` – eksport pliku dla GPT dla każdego rozdziału (`r1.3_do_GPT.md`, `z101-121_do_GPT.md`, …); katalogi `work/zbior/r1.*`.
2. GPT (5 czatów): przypisanie działu i tematu, wymagania PP 2024, poprawiony zapis wzorów, odpowiedzi, wartości, kryteria, wskazówki → `work/zbior/gpt/r1.*_zbior.json`. Liczba i kolejność rekordów zgodne z ekstrakcją; brak „[znak do sprawdzenia]”, LaTeX-a i indeksów Unicode.
3. `dopisz_rysunki.py` – rysunki wektorowe pominięte przez ekstrakcję (zgłoszone przez GPT): prążki 136, wykres 137.2, wyposażenie tarczy Kolbego 130, wykres w kluczu 122.3; ponowny wycinek 177 (poprzedni zawierał tekst sąsiedniej szpalty).
4. `do_portalu.py` – generator dla wielu działów sterowany `konfig_zbior.json` (pakiety, działy, ręczne przypisania, nowe tematy, nagłówki tabel wariantów, pominięte wycinki). Dla działu Prąd daje te same dane co przy wdrożeniu Prądu.
5. `build.py` – nowe pliki na końcu `__TASKS__`.

## Waga pliku

Wycinki zapisywane jako PNG w 16 odcieniach szarości (zbiór jest czarno-biały): rysunki Prądu 906 KB → 258 KB. WebP dawał większe pliki (313 KB), zmniejszanie rozdzielczości – też większe (wygładzanie).
`index.html`: 5,31 MB (origin/main) → **6,10 MB** z 209 podzadaniami zbioru (Prąd + Partia 1), 235 rysunków, ok. 1,15 MB obrazów.

## Zmiany w interfejsie

- Temat bez zadań maturalnych (np. W01) dostaje zbiór jako stronę `cke`; krok nazywa się „Zbiór CKE 2015”, przycisk we wstępie „Dalej: Zbiór CKE 2015”. Przy kilku stronach CKE pozostaje „CKE · Zbiór 2015”.
- Warianty zapisane jako wiersze tabeli (136.2) pokazane jako tabela pod poleceniem, w wyborze tylko litery.
- Klucz pokazuje też rysunki z części „wskazówki i rozwiązania”.
- Tolerancja wartości liczbowych przy zerowej tolerancji z GPT: pół jednostki dla liczb całkowitych (134.2), inaczej 1%.

## Kontrola

- 14/14 testów PASS: verify, verify_bryla, verify_drg, verify_el, verify_graw, verify_kurs, verify_mech, verify_pr, verify_pr_zbior, verify_statusy, verify_wzory, verify_zbior, **verify_zbior_cke** (nowy).
- Zaktualizowane oczekiwania: `verify_kurs` (42 tematy, 491 kluczy; dział XII 15/40, dalszy krok widoczny, przejście z teorii do zbioru), `verify_pr_zbior` (liczy tylko dział Prąd).
- Odpowiedzi zamknięte (51) porównane skryptem z kluczem z ekstrakcji: zgodne. Wartości liczbowe (21): 16 zgodnych automatycznie, 5 sprawdzonych ręcznie (107.1 – zgodne z PDF s. 384, błąd był w ekstrakcji; 131.3, 131.5 – wynik z omówienia; 176.2, 177.1 – potęgi 10).
- Zrzuty w pełnym rozmiarze (komputer 1390 px, telefon 390 px): W01, MG03, FO03 (136.2), FJ05 – bez błędów JS i bez przewijania poziomego.

## Uwagi GPT do klucza CKE (zachowano klucz, uwaga w danych)

- 63.4 – podstawienie 0,32 A zamiast 0,34 A; wynik odpowiada 0,34 A.
- 120.2 – odpowiedź D według wykresu; z równania siatki wychodzi 740 nm.
- 131.5 – w omówieniu mianownik 1,14 zamiast 1,41.
- 132.3 – w druku odwrócony ułamek (y = fx/(x − f)); wynik poprawny.
- 133.3 – w podstawieniu 4·42 zamiast 4·98,5; wynik poprawny.
- 124.2 – oś R wykresu opisana w cm zamiast m.
- 194.1 – brak czynnika 10^6 w rachunku pośrednim; wynik poprawny.
- 67.1 (Elektrostatyka, Partia 2) – GPT uznał klucz 3B za błędny merytorycznie i nie podał poprawnej; do decyzji przy Partii 2.

## Na Partię 2 (wyniki GPT gotowe, niewdrożone)

Z tych paczek: Elektrostatyka 11, Drgania 21, Grawitacja 16 (w tym propozycje nowych tematów: odległości astronomiczne i paralaksa, fazy Księżyca, rezonans mechaniczny w Drganiach), Mechanika 7, Bryła 2, Termodynamika 1; z działu Prąd: 155.2 (Termodynamika), 157.1 (Bryła).
