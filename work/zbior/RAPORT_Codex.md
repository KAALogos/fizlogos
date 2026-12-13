# Import zbioru zadań CKE 2015

## Uruchomienie

Importer odczytuje warstwę tekstową PDF wydania CKE z 2015 r. i wykorzystuje położenie nagłówków, tekstu, linii oraz grafik na stronie. Łączy polecenia z odpowiedziami, omówieniami i wymaganiami PP 2012. Zachowuje numery stron PDF i renderuje obszary strony do PNG, także wtedy, gdy ilustrację tworzą obiekty wektorowe. Korekty układu źródłowego zapisano w [uklad_cke.json](uklad_cke.json).

Wymagany jest Python 3 z PyMuPDF. Eksport sprawdzono na Pythonie 3.12 i PyMuPDF 2.0. Domyślna ścieżka do lokalnej kopii PDF to `work/zbior/zrodlo/CKE_2015_zbior_zadan_fizyka_PR.pdf`. Parametry `--pdf` i `--wyjscie` pozwalają wskazać inny plik źródłowy i katalog eksportu.

```powershell
python work/zbior/ekstrakcja.py --rozdzial 1.6
python tests/verify_zbior.py
python work/zbior/ekstrakcja.py --zakres 143-166 --wyjscie zbior-proba-zakresu
python work/zbior/ekstrakcja.py --wyjscie zbior-proba-pelna
python tests/verify_zbior.py --katalog zbior-proba-pelna --pelny-zbior
```

## Wyniki pilotażu

[Eksport JSON](zbior.json) i [załącznik dla GPT](prad_do_GPT.md) obejmują 24 zadania i 71 jednostek. Eksport zawiera 35 poleceń otwartych, 15 zamkniętych, 11 typu P–F i 10 do wykonania na rysunku lub wykresie. Powstało 100 plików PNG, w tym 67 rysunków, wykresów lub zestawów wariantów oraz 33 wycinki wzorów i tabel do porównania z PDF. Wspólny rysunek wstępu może być wskazany w kilku rekordach i liczy się jako jeden plik.

Test pilotażu przeszedł. Wybór rozdziału i wybór zakresu dały identyczne pliki JSON i Markdown.

- Polecenia są na s. 148–175, a osobny rozdział zawiera omówienia na s. 316–334. Odpowiedzi do 143.1 i 144.1 są przy zadaniach na s. 148–149. Pozostałe odpowiedzi pochodzą z s. 403–412, a wymagania PP 2012 z s. 485–496.
- Przy zadaniach bez drukowanego numeru podzadania eksport dodaje końcówkę `.1`. W rozdziale z omówieniami zbiorczy nagłówek obejmuje wskazówki i rozwiązania. Tekst z tego rozdziału trafia do pola `wskazówki`, a odrębne rozwiązania wydrukowane przy poleceniach trafiają do pola `rozwiązanie`.
- Odpowiedzi w postaci rysunku zawierają odsyłacz do PNG. Warianty graficzne A–D w 145.1, 152.1, 153.2 i 162.2 zachowano w wycinkach z nazwami wariantów.

## Weryfikacja całego zbioru

Test pełnej ekstrakcji przeszedł dla 195 zadań, 537 jednostek i 592 plików PNG. Importer rozpoznaje dwie literówki w nagłówkach na s. 92 i 467 oraz koryguje odwołania do 191.1 na s. 197 i 51.3 na s. 367. Polecenie 139.2 odczytuje z s. 313, gdzie poprzedza omówienie tego podzadania. Przy 131.3 i 131.5 eksport zachowuje informację o pustym miejscu lub kresce w wykazie odpowiedzi na s. 397 oraz odsyła do obliczeń z s. 301–302.

## Ograniczenia i miejsca do ręcznej kontroli

Importer zachowuje tekstową postać rozbitych wzorów. Indeksy, wykładniki i znaki działań mogą zmieniać kolejność lub pojawić się w osobnych wierszach. Część matematycznych znaków PDF ma błędne mapowanie w warstwie tekstowej. Oznaczenie `[znak do sprawdzenia]` wskazuje nierozpoznany znak, a heurystyki wykrywania wzorów mogą pominąć część zniekształceń. Poza rozdziałem 1.6 położenie większości rysunków i tabel wykrywane jest automatycznie. Kontrola pełnego zbioru sprawdza kompletność rekordów i plików. Ręczne porównanie układu ze źródłem objęło pilotaż i wskazane wyjątki.

- **S. 148–149, 144.2–144.3.** W ostatnim wierszu tabeli pomiarowej brak wartości oporu jest częścią zadania. Porównaj wzory w rozwiązaniach z dołączonymi wycinkami.
- **S. 150, 145.1.** Ułamki są częścią graficznych wariantów A–D.
- **S. 153–154, 150.2–150.4.** Sprawdź oznaczenia siły elektromotorycznej, oporu wewnętrznego oraz indeksy oporników.
- **S. 158–160, 155.1–155.3 i 157.3.** Sprawdź wzory temperaturowe i ułamek w pierwszym stwierdzeniu P–F w 157.3.
- **S. 163–168, 159.3, 161.1–161.6 i 162.3.** Porównaj ułamki niepewności, wzory mostka i iloraz oporów z wycinkami PDF.
- **S. 171 i 174–175, 164 i 166.** Sprawdź zapis reakcji chemicznych, wykładnik w wyniku 164.4 na s. 412 i ułamek jednostek w odpowiedzi 166.3. Treść 166.3 odwołuje się do błędu w jednostkach widocznego w instrukcji.
- **S. 316–334.** Sprawdź oznaczone obliczenia w omówieniach zadań, w szczególności ułamki w 145–146, bilans napięć i natężeń w 150–154 oraz wykładniki i symbole przy 157–164.
- **S. 404–412.** Sprawdź wzory w odpowiedziach 147.1, 150.4, 151.1, 153.1, 155.3, 157.1, 160.2–160.5, 161.1, 161.4–161.5, 162.3, 164.4 i 166.3. Pusta komórka tabeli 160.2 odpowiada brakowi wartości przy 50°C w źródle. Obliczenie tej wartości stanowi treść 160.4.

Pełna lista oznaczeń wraz ze stroną i częścią źródła znajduje się przy podzadaniach w [załączniku dla GPT](prad_do_GPT.md). Przypisanie wymagań PP 2024 i poprawienie wzorów to zadania dla kolejnego etapu.
