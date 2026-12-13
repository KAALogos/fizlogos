Portal fizLOGOS (matura z fizyki, poziom rozszerzony, PP 2024; 12 działów) dołącza zadania ze zbioru CKE z 2015 r. (podstawa programowa 2012). Dział Prąd elektryczny jest już zrobiony. Teraz {ZAKRES}.

Załączniki:
- `{MD}` – automatyczna ekstrakcja wszystkich {N} podzadań: wstęp, polecenie, warianty, odpowiedź, wskazówki/rozwiązanie, wymagania PP 2012, strony PDF, nazwy plików rysunków, uwagi ekstrakcji (rozbite wzory, `[znak do sprawdzenia]`);
- `{PDF}` – strony źródła, w kolejności podanej w nazwie pliku (zadania, wskazówki i rozwiązania, odpowiedzi, wymagania);
- `tematy_portalu.md` – działy (slug) i istniejące tematy portalu z kodami;
- `PP2024_fizyka_Dz.U.2024.1019_s303-323.pdf` – podstawa programowa fizyki (zakres podstawowy i rozszerzony).

## Zadanie
Dla każdego podzadania:
1. **Decyzja**: „włączyć” albo „pominąć”. Pomiń podzadanie, które wymaga treści spoza PP 2024 (zakres rozszerzony wraz z podstawowym) albo jest nieczytelne bez materiału, którego nie ma.
2. **Dział**: slug działu PP 2024, do którego zadanie należy merytorycznie (metody, mechanika, bryla, grawitacja, drgania, termodynamika, elektrostatyka, prad, magnetyzm, fale-optyka, atomowa, jadrowa) – także wtedy, gdy rozdział zbioru nazywa się inaczej (np. astronomia → grawitacja lub jadrowa; zadania o niepewności i opracowaniu pomiarów → metody, jeśli to ich główna treść).
3. **Temat**: kod istniejącego tematu z `tematy_portalu.md` (np. FO03, MG02), jeśli zadanie do niego pasuje; tylko gdy nie pasuje żaden – propozycja nowego tematu (krótka, rzeczowa nazwa, ta sama dla wszystkich podzadań o tej treści).
4. **Wymagania PP 2024**: numery w zapisie portalu, np. „I.7, X.3”; wymagania z zakresu podstawowego z dopiskiem „(ZP)”.
5. **Tekst**: wstęp, polecenie, warianty, odpowiedź i rozwiązanie wiernie według źródła CKE – nie parafrazuj i nie skracaj; popraw tylko to, co ekstrakcja zepsuła (kolejność wierszy, rozbite ułamki, indeksy, wykładniki, znaki, `[znak do sprawdzenia]`), sprawdzając w PDF. Każdą poprawkę wypisz w polu `poprawki`. W polach tekstowych nie może zostać żaden `[znak do sprawdzenia]`.
6. **Ocena automatyczna**: dla zamkniętych i P–F – poprawne odpowiedzi; dla obliczeniowych z jednym wynikiem liczbowym – wartość, jednostka i tolerancja względna; dla pozostałych otwartych – `kryteria` (krótko, według odpowiedzi CKE).
7. **Wskazówka**: jedno zdanie naprowadzające, bez zdradzania wyniku (dla włączanych).

## Zapis
Wzory w Unicode, bez LaTeX-u. Indeksy dolne wyłącznie `_{x}`, potęgi `^{x}` lub ², wektory `→{x}`; nie używaj znaków indeksów Unicode (₀, ₓ). Ułamki w jednej linii: `(a)/(b)` lub `a/b`. Tabele jako wiersze `| a | b |`. Tekst dla ucznia bez meta, sloganów i zwrotów do ucznia; bez pseudohandlowych tytułów. Rysunki wskazuj nazwą pliku z ekstrakcji (np. `z150_1.png`), nie opisuj ich.

## Forma odpowiedzi
Jeden plik do pobrania, `{OUT}` – tablica {N} obiektów w kolejności ekstrakcji:
```json
{"id":"z143.1","decyzja":"włączyć","dzial":"prad","temat":"P3","wymagania":"VIII.4","typ":"zamknięte",
 "wstep":"…","polecenie":"…","warianty":[["1","izolatora"],["2","przewodnika"],["3","półprzewodnika"],["A","malał"],["B","rósł"],["C","nie ulegał zmianie"]],
 "poprawna":["3","A"],"wartosci":[],"kryteria":"","odpowiedz":"3. A","rozwiazanie":"…","wskazowka":"…",
 "rysunki":["z143_1.png"],"poprawki":[],"uwagi":""}
```
`typ`: zamknięte, P-F, otwarte albo rysunek. Dla P–F: `"poprawna":["P","F","P"]`; dla obliczeniowych: `"wartosci":[{"symbol":"R","wartosc":12.5,"jednostka":"Ω","tolerancja":0.03}]`. Pola puste zostaw jako "" lub [].
Pod plikiem w czacie: krótkie podsumowanie (ile włączonych i pominiętych, liczba według działów, proponowane nowe tematy) i lista podzadań, przy których nie masz pewności.
