# fizLOGOS · Termodynamika

Próbka portalu dla matury rozszerzonej z fizyki w Formule 2023 według podstawy programowej z 2024 r. Zawiera trzy wiązki CKE i trzy wiązki fizLOGOS, łącznie 18 podzadań. Przy każdej parze uczeń może porównać polecenia, przeanalizować wspólny materiał i sprawdzić odpowiedzi.

## Uruchomienie

Otwórz `fizLOGOS-termodynamika.html` w przeglądarce. Plik zawiera kod i ilustracje. Linki do publikacji CKE wymagają dostępu do Internetu. Zapis postępu korzysta z pamięci lokalnej przeglądarki.

Po zmianie źródeł uruchom `python build.py`. Po zmianie wstępów (`src/intros.md`) albo rysunków (`tools/intro_figures.py`) najpierw uruchom `python tools/intro_figures.py` i `python tools/intros_md.py`. Do budowania wystarcza standardowa biblioteka Pythona 3.10 lub nowszego.

Schematy do wstępów z prądu elektrycznego odtwarza `python tools/pr_figures.py`. Po ich odtworzeniu uruchom `python tools/intros_md.py`, a następnie `python build.py`.

Test przeglądarkowy uruchom przez `python tests/verify.py` po zainstalowaniu Playwrighta. Na Windows test używa Edge, jeśli jest wykryty. Można wskazać inny plik wykonywalny Chromium zmienną `FIZLOGOS_BROWSER` lub zainstalować przeglądarkę Playwright poleceniem `python -m playwright install chromium`.

## Źródła i zakres testu

- `src/tasks.js` zawiera adaptacje poleceń, odpowiedzi, wskazówki i kody podstawy programowej.
- `src/app.js` obsługuje odpowiedzi, dwa tryby pracy, szkic, powiększenie i zapis postępu.
- `src/assets/` zawiera wykresy używane przez obie strony. Pochodzenie wycinków CKE jest opisane niżej.
- `tests/verify.py` sprawdza nawigację, punktację zadań wyboru, wprowadzanie liczb, powiększanie, szkic, zapis po odświeżeniu i układ na telefonie.
- `PROMPT-CLAUDE.md` zawiera instrukcję niezależnej recenzji.

Wyniki liczbowe i zaznaczenia sprawdza kod. Swobodne uzasadnienia i szkice mają kryteria do samooceny. Tryb egzaminu ukrywa wskazówki w interfejsie i służy do ćwiczeń indywidualnych.

## Ścieżka nauki o topnieniu

Sekcja **Topnienie** łączy sześć podzadań CKE i fizLOGOS z interaktywnym omówieniem wykresu. Każde podzadanie ma proste objaśnienie polecenia, teorię na żądanie, trzy stopnie wskazówek, pola do sprawdzenia kroków i połączenie z pokrewnym podzadaniem po drugiej stronie. Przy zadaniu o stratach mocy uczeń może zweryfikować osobno czas, moc i energię. Komentarz do każdego z tych kroków wynika z wpisu w odpowiednim polu. W trybie egzaminu pomoc dydaktyczna jest ukryta.

Sekcja **Praca i ciepło** stosuje ten sam sposób pracy. Na wykresie p(V) uczeń może wyróżnić wspólne stany gazu, pole trapezu pod drogą AB i pole prostokąta pod drogą ACB. W 3.3 portal sprawdza, czy błędna wartość ciepła odpowiada poprawnemu bilansowi z wcześniej oddaną błędną pracą z 3.2. Komentarz wskazuje zgodność liczb oraz odsyła do kroku, w którym trzeba ponownie policzyć pracę.

| Zasób | Pochodzenie |
|---|---|
| `cke-1.png` | [Maj 2025, arkusz, s. 14](https://egzaminy.gov.pl/pliki/6208/38289452ea93e53835578553c12713962139d41ce5d3942df1ab29fe6082c9ff#page=14) · [klucz, od s. 28](https://egzaminy.gov.pl/pliki/6210/db0f149c45278a4c119bd79fd3ae9db6093c51dc75bf0e059774a50740ecb006#page=28) |
| `cke-2.png`, `cke-options.png` | [Informator CKE, s. 87–90](https://bip.cke.gov.pl/attachments/download/10000#page=87) |
| `cke-3.png` | [Maj 2026, arkusz, s. 18](https://egzaminy.gov.pl/pliki/5948/697b5fd85d09a542f44987a9a4da5def56779e3dcf2fadd8834faea04277d0ab#page=18) · [klucz, od s. 32](https://egzaminy.gov.pl/pliki/5950/ee19cce509c3fffb17b0dd0d237a1ed12ccaf16f964fe3920fc4dee21e00c492#page=32) |
| `own-1.png`, `own-2.png`, `own-3.png` | Oryginalne wykresy do wiązek fizLOGOS T01–T03. Skrypt `tools/render_charts.py` odtwarza je na Windows przy użyciu czcionek Times New Roman, PyMuPDF i Pillow. |

## Wstępy do tematów

Każdy temat ma dwie części przełączane w przyklejonym menu „1 Teoria → 2 Zadania”. Na końcu teorii jest przycisk „Przejdź do zadań”. Temat bez sprawdzonych odpowiedzi otwiera się na teorii, a temat z próbami na zadaniach; wybór zapisuje się w przeglądarce. Teoria to wstęp: sześć sekcji z pytaniem na start, przykładami rozwiązanymi i częściowo rozwiązanymi oraz odpowiedziami do odsłonięcia. Źródłem jest `src/intros.md` (tekst GPT z 6.12.2026, przykłady sprawdzone pod kątem rachunków i powtórzeń z 18 podzadaniami). `tools/intros_md.py` zamienia go na `src/intros.js`, a `tools/intro_figures.py` rysuje schematy SVG do `src/figures/`. W trybie egzaminu wstęp jest ukryty. Lekcja w temacie Praca i ciepło nie korzysta już z wykresu wiązki T03, żeby nie podawać rozwiązań 3.1–3.3. Lekcja o topnieniu pojawia się po pierwszym sprawdzeniu odpowiedzi w tym temacie, a blok „Porównanie wiązek” po sprawdzeniu wszystkich sześciu zadań tematu, bo oba podają metody rozwiązań.
