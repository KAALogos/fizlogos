Portal fizLOGOS (matura z fizyki, poziom rozszerzony, PP 2024; 12 działów) dołącza zadania ze zbioru CKE z 2015 r. (podstawa programowa 2012). Działy Prąd elektryczny, Metody i pomiary, Magnetyzm, Fale i optyka, Fizyka atomowa i Fizyka jądrowa są już zrobione. Teraz pozostałe rozdziały zbioru: 1.1, 1.2 i 1.4 (mechanika, bryła sztywna, grawitacja, drgania, termodynamika, elektrostatyka i inne), podzielone na pięć części. Ta rozmowa dotyczy jednej części – tej z załącznika `*_do_GPT.md`.

Załączniki:
- `zA-B_do_GPT.md` – automatyczna ekstrakcja wszystkich podzadań z zadań A–B: wstęp, polecenie, warianty, odpowiedź, wskazówki/rozwiązanie, wymagania PP 2012, strony PDF, nazwy plików rysunków, uwagi ekstrakcji (rozbite wzory, `[znak do sprawdzenia]`);
- `CKE2015_zA-B_strony_….pdf` – strony źródła, w kolejności podanej w nazwie pliku (zadania, wskazówki i rozwiązania, odpowiedzi, wymagania);
- `tematy_portalu.md` – działy (slug) i istniejące tematy portalu z kodami;
- `PP2024_fizyka_Dz.U.2024.1019_s303-323.pdf` – podstawa programowa fizyki (zakres podstawowy i rozszerzony).

## Zadanie
Dla każdego podzadania z pliku `*_do_GPT.md`:
1. **Decyzja**: „włączyć” albo „pominąć”. Pomiń podzadanie, które wymaga treści spoza PP 2024 (zakres rozszerzony wraz z podstawowym) albo jest nieczytelne bez materiału, którego nie ma.
2. **Dział**: slug działu PP 2024, do którego zadanie należy merytorycznie (metody, mechanika, bryla, grawitacja, drgania, termodynamika, elektrostatyka, prad, magnetyzm, fale-optyka, atomowa, jadrowa) – także wtedy, gdy rozdział zbioru nazywa się inaczej (np. hydrostatyka → mechanika; zadania o niepewności i opracowaniu pomiarów → metody, jeśli to ich główna treść).
3. **Temat**: kod istniejącego tematu z `tematy_portalu.md` (np. M3, E2, D1), jeśli zadanie do niego pasuje, także luźniej; tylko gdy nie pasuje żaden – propozycja nowego tematu (krótka, rzeczowa nazwa, ta sama dla wszystkich podzadań o tej treści). Nowy temat proponuj tylko dla grupy co najmniej pięciu podzadań; pojedyncze podzadania przypisz do najbliższego istniejącego tematu.
4. **Wymagania PP 2024**: numery w zapisie portalu, np. „I.7, II.3”; wymagania z zakresu podstawowego z dopiskiem „(ZP)”.
5. **Tekst**: wstęp, polecenie, warianty, odpowiedź i rozwiązanie wiernie według źródła CKE – nie parafrazuj i nie skracaj; popraw tylko to, co ekstrakcja zepsuła (kolejność wierszy, rozbite ułamki, indeksy, wykładniki, znaki, `[znak do sprawdzenia]`), sprawdzając w PDF. Każdą poprawkę wypisz w polu `poprawki`. W polach tekstowych nie może zostać żaden `[znak do sprawdzenia]`. Wzór, który ekstrakcja podała tylko jako plik rysunku, przepisz do tekstu.
6. **Ocena automatyczna**: dla zamkniętych i P–F – poprawne odpowiedzi; dla obliczeniowych z jednym wynikiem liczbowym – wartość, jednostka i tolerancja względna (większa od zera); dla pozostałych otwartych – `kryteria` (krótko, według odpowiedzi CKE).
7. **Wskazówka**: jedno zdanie naprowadzające, bez zdradzania wyniku (dla włączanych).
8. **Rysunki**: w polu `rysunki` podaj nazwy plików z ekstrakcji potrzebnych do tego podzadania. Jeśli rysunek, wykres lub tabela potrzebne do rozwiązania są w PDF, ale nie ma ich w ekstrakcji (rysunki wektorowe bywają pominięte), wpisz w `uwagi`: „BRAK RYSUNKU: s. N – co przedstawia”. Jeśli plik rysunku jest tylko obrazem tabeli lub wzoru, który przepisałeś do tekstu, nie podawaj go w `rysunki`.
9. **Klucz CKE**: klucza nie zmieniaj. Błąd merytoryczny lub rachunkowy w odpowiedzi albo rozwiązaniu CKE opisz w `uwagi`, zaczynając od „BŁĄD KLUCZA CKE:”; gdy żadna odpowiedź nie jest bezwarunkowo poprawna, zostaw `poprawna` puste.

## Zapis
Wzory bez LaTeX-u i bez znaków indeksów Unicode (₀, ₓ, ²ⁿ). Indeksy dolne wyłącznie `_{x}`, potęgi wyłącznie `^{x}` (także `^{2}`), wektory `→{x}`. Ułamki w jednej linii: `(a)/(b)` lub `a/b`. Tabele jako wiersze `| a | b |`; tabelę z wariantami odpowiedzi zapisz w `warianty`, komórki oddzielając ` | `. Tekst dla ucznia bez meta, sloganów i zwrotów do ucznia; bez pseudohandlowych tytułów. Rysunki wskazuj nazwą pliku z ekstrakcji (np. `z12_1.png`), nie opisuj ich.

## Forma odpowiedzi
Jeden plik do pobrania – nazwa jak plik ekstrakcji, z `_do_GPT.md` zamienionym na `_zbior.json` (np. `z1-22_do_GPT.md` → `z1-22_zbior.json`) – tablica wszystkich podzadań w kolejności ekstrakcji:
```json
{"id":"z143.1","decyzja":"włączyć","dzial":"prad","temat":"P3","wymagania":"VIII.4","typ":"zamknięte",
 "wstep":"…","polecenie":"…","warianty":[["1","izolatora"],["2","przewodnika"],["3","półprzewodnika"],["A","malał"],["B","rósł"],["C","nie ulegał zmianie"]],
 "poprawna":["3","A"],"wartosci":[],"kryteria":"","odpowiedz":"3. A","rozwiazanie":"…","wskazowka":"…",
 "rysunki":["z143_1.png"],"poprawki":[],"uwagi":""}
```
`typ`: zamknięte, P-F, otwarte albo rysunek. Dla P–F: `"poprawna":["P","F","P"]`; dla obliczeniowych: `"wartosci":[{"symbol":"R","wartosc":12.5,"jednostka":"Ω","tolerancja":0.03}]`. Pola puste zostaw jako "" lub [].
Pod plikiem w czacie: krótkie podsumowanie (ile włączonych i pominiętych, liczba według działów, proponowane nowe tematy), lista „BRAK RYSUNKU” i „BŁĄD KLUCZA CKE” oraz lista podzadań, przy których nie masz pewności.
