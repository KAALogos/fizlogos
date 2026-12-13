# Zlecenie dla Codexa: import zbioru zadań CKE 2015, próba na dziale Prąd elektryczny

Repozytorium: `C:\Users\krzys\Documents\Codex\2026-12-04\projekt-fizlogos-etap-1-p0-acquisition\fizlogos-termodynamika` (portal fizLOGOS, matura z fizyki PR, PP 2024).

## Źródło
`work/zbior/zrodlo/CKE_2015_zbior_zadan_fizyka_PR.pdf` – CKE, „Egzamin maturalny. Fizyka. Poziom rozszerzony. Zbiór zadań”, 2015; 508 stron, 537 zadań, stara podstawa programowa (2012).
- Warstwa tekstowa jest poprawna (polskie znaki czytelne w PyMuPDF; OCR niepotrzebny). Wzory z ułamkami rozpadają się w niej na osobne linie.
- Układ: zadania s. 5–200 (rozdziały 1.1–1.8), „Wskazówki i rozwiązania” s. 201–351, „Odpowiedzi” s. 352–419, „Wykaz umiejętności … sprawdzanych zadaniami” s. 420–508. Strony PDF = numery stron druku.
- Rozdział 1.6 „Prąd elektryczny”: zadania 143–166, s. 148–175; rozwiązania/wskazówki zadań 143–146 ok. s. 317–320; odpowiedzi ok. s. 404–406; wymagania ok. s. 485–488.
- Każde zadanie ma podzadania „Zadanie N.k.”; dwa pierwsze zadania rozdziału mają pełne rozwiązania, dwa kolejne same wskazówki, pozostałe tylko odpowiedzi.

## Do zrobienia
1. Skrypt `work/zbior/ekstrakcja.py` (Python, PyMuPDF; uruchamiany z parametrem zakresu zadań lub rozdziału), działający dla całego zbioru, nie tylko dla Prądu:
   - dzieli tekst na zadania i podzadania (wstęp zadania, polecenie podzadania, warianty A–D / tabele P–F, miejsca na odpowiedź pomija);
   - dołącza do każdego podzadania: wskazówki/rozwiązanie (jeśli są), odpowiedź z części „Odpowiedzi”, wymagania ze starej podstawy z części „Wykaz umiejętności”, numery stron źródła;
   - wycina rysunki i wykresy do PNG (`work/zbior/rysunki/z{N}_{k}.png`), na wzór `work/pr/crop.py`; rysunki wektorowe renderować z obszaru strony, nie tylko osadzone obrazy;
   - zapisuje `work/zbior/zbior.json` (lista podzadań z polami: id `z143.1`, zadanie, podzadanie, typ – zamknięte/P-F/otwarte/rysunek, wstęp, polecenie, warianty, odpowiedź, wskazówki, rozwiązanie, wymagania_2012, strony, rysunki, uwagi_ekstrakcji);
   - wzory rozbite na linie oznacza w `uwagi_ekstrakcji` (np. „ułamek do sprawdzenia, s. 150”), nie zgaduje ich treści.
2. Uruchom dla rozdziału 1.6 (zadania 143–166) i wygeneruj `work/zbior/prad_do_GPT.md` – czytelny eksport podzadań Prądu (tekst, odpowiedź, wymagania 2012, odnośnik do PNG, uwagi ekstrakcji), przygotowany jako załącznik dla GPT, który przypisze zadania do PP 2024 i poprawi wzory.
3. Test `tests/verify_zbior.py`: liczba zadań 143–166 = 24, każde podzadanie ma polecenie i odpowiedź, żadne nie ma pustego tekstu, każdy wskazany PNG istnieje i nie jest pusty, brak znaków `\ufffd`.

## Poza zakresem tego zlecenia
Plików `src/` i portalu nie zmieniaj – wpięcie zadań do działu nastąpi po przypisaniu do PP 2024 przez GPT. Zbioru Politechniki Gdańskiej nie używaj.

## Zasady
- Nazwy plików, kroków i nagłówków rzeczowe; żadnych pseudohandlowych tytułów.
- Wszystko po polsku.
- Zrób commit lokalnie (bez push); PDF źródła i duże PNG nie do repo, jeśli `.gitignore` tego nie obejmuje – dopisz `work/zbior/zrodlo/`.
- Na koniec zapisz `work/zbior/RAPORT_Codex.md`: co zrobione, liczby podzadań/rysunków, czego skrypt nie umie, lista miejsc do ręcznej kontroli.
