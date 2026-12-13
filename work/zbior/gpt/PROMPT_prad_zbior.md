Portal fizLOGOS (matura z fizyki, poziom rozszerzony, PP 2024) ma dział VIII „Prąd elektryczny” z trzema tematami: P1 „Prawa Kirchhoffa i opór zastępczy”, P2 „Siła elektromotoryczna i opór wewnętrzny” (charakterystyka źródła, moc, pomiar), P3 „Półprzewodniki i dioda” (opór półprzewodnika, prostowanie prądu). Chcę dołączyć zadania z rozdziału 1.6 „Prąd elektryczny” zbioru CKE z 2015 r. (zadania 143–166, 71 podzadań). Zbiór powstał według podstawy programowej z 2012 r.

Załączniki:
- `prad_do_GPT.md` – automatyczna ekstrakcja wszystkich 71 podzadań: wstęp, polecenie, warianty, odpowiedź, wskazówki/rozwiązanie, wymagania PP 2012, strony PDF, nazwy plików rysunków, uwagi ekstrakcji (miejsca z rozbitymi wzorami lub nierozpoznanymi znakami);
- `CKE2015_prad_strony_….pdf` – strony źródła: zadania (s. 148–175), wskazówki i rozwiązania (s. 316–334), odpowiedzi (s. 403–412), wymagania (s. 485–496); w nazwie pliku są numery stron oryginału, w tej samej kolejności;
- `PP2024_fizyka_Dz.U.2024.1019_s303-323.pdf` – podstawa programowa fizyki (Dz.U. 2024 poz. 1019), zakres podstawowy i rozszerzony.

## Zadanie
Dla każdego podzadania z `prad_do_GPT.md`:
1. **Decyzja**: „włączyć” albo „pominąć”. Pomiń podzadanie, które wymaga treści spoza PP 2024 (zakres rozszerzony wraz z podstawowym) albo jest nieczytelne bez materiału, którego nie ma. Podzadanie należące do innego działu PP 2024 oznacz „inny dział” i podaj slug działu (metody, mechanika, bryla, grawitacja, drgania, termodynamika, elektrostatyka, prad, magnetyzm, fale-optyka, atomowa, jadrowa).
2. **Temat**: P1, P2, P3 albo propozycja nowego tematu działu VIII (krótka, rzeczowa nazwa).
3. **Wymagania PP 2024**: numery w zapisie portalu, np. „I.7, VIII.10, VIII.12”; wymagania z zakresu podstawowego z dopiskiem „(ZP)”.
4. **Tekst**: wstęp, polecenie, warianty, odpowiedź i rozwiązanie wiernie według źródła CKE – nie parafrazuj i nie skracaj; popraw tylko to, co ekstrakcja zepsuła (kolejność wierszy, rozbite ułamki, indeksy, wykładniki, znaki), sprawdzając w PDF. Każdą poprawkę względem ekstrakcji wypisz w polu `poprawki`. Jeśli treść zadania odwołuje się do treści spoza PP 2024 tylko w jednym zdaniu, którego można nie czytać, zachowaj ją i zaznacz w `uwagi`.
5. **Ocena automatyczna**: dla zamkniętych i P–F – poprawne odpowiedzi; dla obliczeniowych z jednym wynikiem liczbowym – wartość, jednostka i tolerancja względna; dla pozostałych otwartych – `kryteria` (krótko: co musi zawierać poprawna odpowiedź, według odpowiedzi CKE).
6. **Wskazówka**: jedno zdanie naprowadzające, bez zdradzania wyniku (dla podzadań, które włączasz).

## Zapis
Wzory w Unicode, bez LaTeX-u. Indeksy dolne wyłącznie `_{x}`, potęgi `^{x}` lub ², wektory `→{x}`; nie używaj znaków indeksów Unicode (₀, ₓ). Ułamki w jednej linii: `(a)/(b)` lub `a/b`. Tekst dla ucznia bez meta, sloganów i zwrotów do ucznia; bez pseudohandlowych tytułów. Rysunki wskazuj nazwą pliku z ekstrakcji (np. `z150_1.png`), nie opisuj ich.

## Forma odpowiedzi
Jeden plik do pobrania, `prad_zbior.json` – tablica 71 obiektów w kolejności ekstrakcji:
```json
{"id":"z143.1","decyzja":"włączyć","dzial":"prad","temat":"P3","wymagania":"VIII.4","typ":"zamknięte",
 "wstep":"…","polecenie":"…","warianty":[["1","izolatora"],["2","przewodnika"],["3","półprzewodnika"],["A","malał"],["B","rósł"],["C","nie ulegał zmianie"]],
 "poprawna":["3","A"],"wartosci":[],"kryteria":"","odpowiedz":"3. A","rozwiazanie":"…","wskazowka":"…",
 "rysunki":["z143_1.png"],"poprawki":[],"uwagi":""}
```
Dla P–F: `"poprawna":["P","F","P"]`; dla obliczeniowych: `"wartosci":[{"symbol":"R","wartosc":12.5,"jednostka":"Ω","tolerancja":0.03}]`. Pola puste zostaw jako "" lub [].
Pod plikiem w czacie: krótkie podsumowanie (ile włączonych, pominiętych, do innych działów; lista proponowanych nowych tematów) i lista podzadań, przy których nie masz pewności.
