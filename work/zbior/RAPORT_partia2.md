# Zbiór zadań CKE 2015 – Partia 2 (stan 13.12.2026)

Gałąź `zbior-partia2` (worktree `fizlogos-zbior-p2`), baza `origin/main` 236036a.

## Liczby

Partia 2 dodała **270 podzadań**. Razem ze zbioru jest ich teraz 479 (Partia 1: 209).

| Dział | podzadania ze zbioru | w tym Partia 2 |
|---|---|---|
| Mechanika | 87 | 87 |
| Termodynamika | 58 | 58 |
| Drgania | 32 | 32 |
| Bryła sztywna | 28 | 28 |
| Grawitacja | 24 | 24 |
| Elektrostatyka | 12 | 12 |
| Metody i pomiary | 54 | 24 |
| Fale i optyka | 64 | 2 |
| Fizyka atomowa | 17 | 2 |
| Prąd elektryczny | 58 | 1 |
| Magnetyzm | 20 | 0 |
| Fizyka jądrowa | 25 | 0 |

Skąd pochodzą zadania Partii 2:
- 5 nowych paczek GPT (rozdziały 1.1, 1.2 i 1.4): 211 podzadań włączonych, 14 pominiętych;
- 58 podzadań z paczek Partii 1, które czekały na te działy;
- 1 podzadanie z paczki „Prąd” (157.1 → Bryła B2; 155.2 → Termodynamika 01).

Tematy i indeksy:
- Nie powstał żaden nowy temat; `bundles` nadal ma 42 tematy.
- Indeksy 0–41 są bez zmian.
- Zadania pojedyncze dołączono do istniejących tematów:
  - paralaksa → G3,
  - fazy Księżyca → G1,
  - rezonans → D2,
  - praca i energia → M4.

Pominięto 14 podzadań. Decyzje GPT sprawdziłem.

| Podzadania | Powód pominięcia |
|---|---|
| 3.1, 3.2, 4.1 | Rysunek w zbiorze bez skali i numeracji. |
| 44.1–44.3 | W PDF nie renderują się dane. |
| 12.3, 18.1, 84.1–84.3 | Klucz CKE merytorycznie nie do obrony. |
| 95.2, 95.4, 96.1 | Poza PP 2024. |

## Waga

`index.html` waży **7 979 428 B (7,61 MiB)** po scaleniu z main 7cde41c (trener „Wykresy CKE”); na main przed Partią 2 było 6 200 742 B.

Pierwsza wersja ważyła 8,27 MB. Zmniejszyły ją dwie zmiany:
- wstęp wspólny dla podzadań jednego zadania jest zapisany raz (`ZL[n]` w pliku działu);
- usunięto zbędną jednowierszową kopię polecenia.

Wycinki PNG mają 16 odcieni szarości i ważą razem 2114 KB.

## Błędy w kluczu CKE – widoczna „Uwaga fizLOGOS” (Partia 2)

| Zadanie | Uwaga |
|---|---|
| 1.2 | W rozwiązaniu CKE przy czasie 1,57 wpisano jednostkę m zamiast s. |
| 10.3 | Wynik CKE zakłada, że sztywność 300 N/m ma każda z dwóch gałęzi gumy procy, więc obie razem mają sztywność 2k. |
| 11.1 | Klucz CKE (1 F, 2 F, 3 P) opiera się na założeniach, których treść nie podaje wprost, m.in. na równości dróg przyspieszania i hamowania w zdaniu 3. |
| 13.1 | Odpowiedź CKE podaje 14,8 m/s, a rozwiązanie 14,6 m/s; dla g = 10 m/s^{2} otrzymuje się ok. 14,65 m/s. |
| 13.2 | W przekształconym wzorze w rozwiązaniu CKE brakuje czynnika 2 przed gh; wynik liczbowy odpowiada poprawnemu wzorowi. |
| 20.1 | W rozwiązaniu CKE (2·58·1,6^{2})/3 = 98,99, a nie 99,98. |
| 20.2 | W sprawdzeniu jednostek w rozwiązaniu CKE w mianowniku powinien być plus zamiast minusa. |
| 20.4 | Uzasadnienie CKE (2A) dotyczy prędkości w chwili zetknięcia z podłożem; po zetknięciu tarcie może zmienić poziomą składową prędkości. |
| 26.3 | W rozwiązaniu CKE mowa o 6 pomiarach, choć jest ich 5; średnia jest obliczona poprawnie. |
| 27.2 | W podstawieniu CKE wpisano 15 zamiast 50 (masa ciężarka w gramach); wynik 4,1 cm^{3} odpowiada masie 50 g. |
| 30.3 | Klucz CKE (3C) zakłada, że wskazanie akcelerometru nie obejmuje przyspieszenia ziemskiego; bez tego założenia w spoczynku akcelerometr wskazywałby g. |
| 31.4 | Prędkość ustalona zależy od siły naciągu liny: większy ciężar daje większy moment napędzający, który równoważy się z momentem tarcia sprzęgła dopiero przy większej prędkości obrotowej. Klucz CKE uznaje to stwierdzenie za błędne, bo przy danym ciężarze naciąg nie zmienia się w czasie. |
| 36.2 | W tabeli w rozwiązaniu CKE okres zapisano jako 2π√(k/m); poprawny wzór to T = 2π√(m/k), jak w odpowiedzi. |
| 40.2 | W zapisie siły i pracy tarcia w rozwiązaniu CKE użyto m zamiast M + m; wynik końcowy jest poprawny. |
| 45.1 | W ostatnim wzorze rozwiązania CKE odwrócono iloraz promieni: powinno być (r_{2}/r_{1})^{2}. Wynik 25 jest poprawny. |
| 45.2 | Uzasadnienie CKE korzysta ze wzorów dla orbity kołowej; dla orbity eliptycznej energia całkowita wynosi −GMm/(2a), gdzie a to wielka półoś. |
| 52.1 | W zdaniu 3 zachowany jest pęd całego układu elektrony–sieć krystaliczna, a nie samych elektronów, dlatego zdanie jest niejednoznaczne. Klucz CKE: 1 F, 2 P, 3 F. |
| 74.2 | W podstawieniu liczbowym w rozwiązaniu CKE pominięto kwadrat średnicy; wynik odpowiada poprawnemu wzorowi. |
| 76.2 | Wzór √(3k_{B}T/m) daje prędkość średnią kwadratową, a nie średnią wartość prędkości. |
| 80.1 | Współczynnik proporcjonalności masy do siły to 1/g, a nie g; równania i wynik są poprawne. |
| 82.2 | Na rysunku w odpowiedzi CKE górny wektor oznaczono Q zamiast N. |
| 83.1 | Różnica ciśnień wywołuje także makroskopowy przepływ gazu, więc odpowiedź „tylko dyfuzja” nie jest jednoznaczna. Klucz CKE: D. |
| 86.2 | Pobieranie ciepła w przemianie izotermicznej nie uzasadnia mniejszej pracy niż w przemianie AC; żaden wariant uzasadnienia nie jest w pełni poprawny. Klucz CKE: 1B. |
| 88.3 | W rachunku jednostek w rozwiązaniu CKE wpisano N/m^{3} zamiast N/m^{2}. |
| 89.2 | W rozwiązaniu CKE zapisano ∆U = U_{3} − U_{2} zamiast U_{3} − U_{1}; klucz 3A jest poprawny. |
| 92.1 | W ogólnym wzorze (*) w rozwiązaniu CKE zamiast ∆t_{o} wpisano ∆t_{2}. |
| 92.2 | W ogólnym wzorze (*) w rozwiązaniu CKE zamiast ∆t_{o} wpisano ∆t_{2}. |
| 92.3 | W ogólnym wzorze (*) w rozwiązaniu CKE zamiast ∆t_{o} wpisano ∆t_{2}. |
| 92.4 | W ogólnym wzorze (*) w rozwiązaniu CKE zamiast ∆t_{o} wpisano ∆t_{2}. |
| 92.5 | W ogólnym wzorze (*) w rozwiązaniu CKE zamiast ∆t_{o} wpisano ∆t_{2}. |
| 92.6 | W ogólnym wzorze (*) w rozwiązaniu CKE zamiast ∆t_{o} wpisano ∆t_{2}. |
| 94.2 | Ze wzoru podanego we wstępie i czasów odczytanych w rozwiązaniu (t_{g} = 6 min, t_{w} = 8 min) otrzymuje się c_{g} ≈ 2417 J/(kg·K). Rozwiązanie CKE odwraca stosunek czasów i podaje 2275 J/(kg·K). |
| 97.3 | W rozwiązaniu CKE odwrócono zależność przyrostów temperatur; poprawnie ∆T_{°C} = (5/9)·∆T_{°F}. Wynik jest poprawny. |
| 99.2 | Mol jest jednostką podstawową SI, dlatego poprawny wynik to kg·m^{5}/(s^{2}·mol^{2}). Klucz CKE dopuszcza także kg·m^{5}/s^{2}, traktując liczbę moli jako bezwymiarową. |
| 99.3 | W zapisie błędu względnego w rozwiązaniu CKE brakuje wartości bezwzględnej; bez niej wynik byłby ujemny (−0,55%). |
| 100.2 | Zdania 3 nie da się rozstrzygnąć na podstawie pomiarów dla 25, 60 i 90°C; efekt Mpemby nie występuje zawsze. Klucz CKE: 1 F, 2 P, 3 F. |

Siedem podzadań z wątpliwym kluczem nie ma automatycznej oceny: 11.1, 20.4, 30.3, 52.1, 83.1, 86.2 i 100.2. Uczeń widzi rozwiązanie CKE, uwagę i samoocenę. Tak samo działa 67.1 z Partii 1.

Drobne usterki zapisu w rozwiązaniach CKE, bez wpływu na wynik, zgłoszone przez GPT i niewyświetlane:
- 13.3, 26.5, 30.1, 30.4, 32.2, 33.1, 34.1, 42.1, 47.1, 49.3;
- 73.1, 76.3, 85.1, 86.1, 88.1, 89.1, 90.1, 94.3, 94.4, 97.2, 97.4, 100.1.

## Zgodność z kluczem

- 66 odpowiedzi zamkniętych zgadza się z tekstem odpowiedzi CKE z ekstrakcji.
- 63 wartości liczbowe też się zgadzają. Pięć z nich, zapisanych w kluczu w postaci wykładniczej, sprawdziłem ręcznie: 10.3, 29.3, 47.3, 50.1, 96.3.

## Rysunki dopisane z PDF

- s. 11: guma procy (10.2);
- s. 24: tor powietrzny (26.1–26.5) i równia do narysowania sił (26.1);
- s. 357: wykres a(sin α) w rozwiązaniu 25.1.

Rysunki z innego podzadania tego samego zadania są teraz dobierane automatycznie (11.2, 20.3, 20.4, 33.3).

## Zmiany w kodzie portalu

- `src/app.js`:
  - akapit „Uwaga fizLOGOS” w rozwiązaniu;
  - tabela bez wiersza nagłówka (`head:false`) dla list zdań i wariantów;
  - zapis wektora `→{F_{c}}` jako symbol ze strzałką (`.vec`).
- `src/style.css`: style `.uwaga-fiz` i `.vec`.
- `build.py`: 6 nowych plików na końcu `__TASKS__`.
- Testy:
  - liczniki postępu działów uwzględniają krok „Zbiór 2015”;
  - `verify_zbior_cke.py` obejmuje wszystkie 12 działów.

## Weryfikacja

- 15/15 plików testów Playwright PASS po scaleniu z main 7cde41c, w tym `verify_trainer.py` i `verify_graph_lab.py`.
- Zrzuty 1390 px i 390 px w `work/shots_zbior_p2/` (lokalnie):
  - kroki E3, D2, 01, M5;
  - zadania 94.2, 11.1, 26.1, 67.1 z rozwiązaniem.
- Brak błędów JS i poziomego przepełnienia.
