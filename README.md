# fizLOGOS · Kurs fizyki rozszerzonej

Kurs dla matury rozszerzonej z fizyki w Formule 2023 według podstawy programowej z 2024 r. Obejmuje 12 działów, 39 tematów i 282 podzadania. Lekcje obejmują teorię, przykłady, sprawdziany rozumienia i wskazówki do analizy doświadczeń. Bank zawiera 165 podzadań opartych na materiałach CKE i 117 autorskich podzadań fizLOGOS.

## Ilustracje i animacje fizLOGOS

Stan spisano z lokalnej wersji kursu `edec2ff`. Poniższe zestawienie służy do kontynuacji projektu w czacie GPT. Cel to materiał dydaktyczny do samodzielnego użycia, z ilustracjami naukowymi i symulacjami osadzonymi w konkretnych lekcjach.

### Obecne ilustracje

Wersja kursu zawiera **85 schematów SVG w teorii, 3 ilustracje SVG w interaktywnym omówieniu pracy gazu, 75 wycinków PNG CKE i 21 autorskich SVG w zadaniach**. Siedem działów (II–VIII) ma też statyczny rysunek w nagłówku (`drawHero` w `src/app.js`). Szkicownik Canvas w zadaniach pozwala wprowadzać odpowiedzi. Interaktywne omówienia topnienia i pracy gazu w Termodynamice zmieniają zaznaczenia oraz objaśnienia po wyborze etapu.

| Dział | Schematy lekcji w `src/figures/` | Ilustracje zadań w `src/assets/` |
| --- | --- | --- |
| I. Metody i pomiary | 0 | 0 |
| II. Mechanika | 17 `mech-*` · tor i przemieszczenie, przyspieszenie, rzut, siły, równia, ruch po okręgu, pęd i zderzenia, naczynia połączone, prasa, wypór i barometr | 19 PNG CKE `m-*` lub `mYYMM-*`, 5 SVG `m01`–`m05` |
| III. Bryła sztywna | 7 `b-*` · środek masy, klucz, para sił, tarcza, nawijanie, punkty i napęd toczącego się koła | 10 PNG CKE `b-*` lub `bYYMM-*`, 3 SVG `b01`–`b03` |
| IV. Grawitacja | 11 `g-*` · siła i pole, orbity i energia, geostacjonarność, moment pędu, skala przestrzeni, prawo Hubble’a i widmo | 14 PNG CKE `g-*` lub `gYYMM-*`, 3 SVG `g01`–`g03` |
| V. Drgania | 9 `d-*` · membrana, fazy, wykresy drgań, sprężyna, wahadło, pomiar okresu i energie | 5 PNG CKE `dYYMM-*`, 3 SVG `d01`–`d03` |
| VI. Termodynamika | 22 `t1-*`–`t4-*` · ciała i przemiany fazowe, grzałka, cząsteczki, tłok, wykresy i cykle gazowe, bilans pracy i ciepła, silnik i pompa ciepła. Oddzielnie 3 SVG `lekcja-bilans`, `lekcja-punkt`, `lekcja-tlok` w omówieniu pracy gazu | 11 PNG CKE `cke-*`, 4 SVG `own-1`–`own-4` |
| VII. Elektrostatyka | 13 `e-*` · oddziaływanie i zachowanie ładunku, pole, indukcja, klatka Faradaya, ostrze, dielektryk, ekwipotencjalne, ruch ładunku, praca i kondensator | 7 PNG CKE `e-*` lub `eYYMM-*`, 3 SVG `e01`–`e03` |
| VIII. Prąd elektryczny | 6 `p-*` · połączenia, mostek Wheatstone’a, charakterystyka źródła, mierniki, dioda i prostownik | 9 PNG CKE `p-*` lub `pYYMM-*` |
| IX. Magnetyzm | 0 | 0 |
| X. Fale i optyka | 0 | 0 |
| XI. Fizyka atomowa | 0 | 0 |
| XII. Fizyka relatywistyczna i jądrowa | 0 | 0 |

Dokładne przypisanie każdego schematu do lekcji jest zapisane w `src/intros.md` jako `:::rysunek nazwa`. W plikach `src/tasks*.js` pole `img` wskazuje ilustrację wiązki, a `extra` ilustrację podzadania. Są tam także opisy i odsyłacze do arkuszy. `src/figures/` zawiera SVG do teorii, a `src/assets/` zasoby używane w zadaniach. Litery `YYMM` oznaczają rok i miesiąc arkusza.

### Obecne animacje i symulacje

Osiem działających symulacji Canvas stworzył **Antigravity** w commicie `ae1b20b` z 10 grudnia 2026 r. Wykaz poniżej odpowiada aktualnej mapie `SIMS` w `src/sims.js`. Symulacje są dostępne w teorii w trybie nauki. [Dokumentacja Antigravity](HANDOFF_LAYOUT_I_SIMS.md)

| Dział i temat | Istniejąca symulacja |
| --- | --- |
| II · M1 | Rzut poziomy i ukośny, tor, wektory prędkości i wykres składowej pionowej |
| II · M3 | Ruch po okręgu, wektory prędkości i przyspieszeń |
| III · B1 | Dźwignia, ramię siły i moment siły |
| III · B3 | Toczenie bez poślizgu, cykloida i prędkości punktów koła |
| IV · G2 | II prawo Keplera, pola zakreślane w równych czasach i bilans energii |
| VI · 01 | Krzywa ogrzewania i topnienia z modelem cząsteczkowym |
| VI · 02 | Tłok w cylindrze, praca jako pole na wykresie `p(V)` i bilans energii |
| VI · 04 | Silnik cieplny i pompa ciepła, przepływy energii i granice sprawności |

### Docelowe ilustracje

Pierwszy pakiet to **15 nowych plansz**, po jednej dla każdej lekcji bez schematów w działach I oraz IX–XII. Każda plansza może mieć zestaw powiązanych paneli. Opis poniżej podaje cel dydaktyczny oraz elementy do narysowania. Status całego pakietu to **do wykonania**.

| Temat | Plansza do wykonania |
| --- | --- |
| W01 · Wielkości, jednostki i wykresy | Te same dane jako tabela, wykres położenia i schemat ruchu. Dwa odcinki o przeciwnych nachyleniach, oznaczone jednostki i zwrot osi. |
| W02 · Pomiar i niepewność | Układ pomiarowy ze sprężyną oraz wykres wydłużenia z kreskami niepewności i porównaniem z modelem proporcjonalnym. |
| MG01 · Źródła pola magnetycznego | Magnes, prosty przewodnik i zwojnica z liniami pola, zwrotami prądu i oznaczeniem kierunków prostopadłych do kartki. |
| MG02 · Siła Lorentza i silnik | Dwa tory ładunków o przeciwnych znakach oraz ramka z prądem i zaznaczonymi siłami tworzącymi moment. |
| MG03 · Indukcja i transformator | Magnes i cewka w trzech położeniach ruchu z zaznaczoną zmianą strumienia. Obok rdzeń transformatora z oznaczeniami uzwojeń. |
| FO01 · Fale i Doppler | Czoła fal punktowego źródła w spoczynku i ruchu. Zaznaczone długości fali przed źródłem i za nim. |
| FO02 · Odbicie, załamanie i polaryzacja | Przejście promienia przez granicę ośrodków z normalną, kątem granicznym i przekrojem światłowodu. Obok osie dwóch polaryzatorów. |
| FO03 · Dyfrakcja i interferencja | Dwie szczeliny, konstrukcja różnicy dróg i odpowiadający jej rozkład natężenia. Osobny panel siatki i rzędów maksimów. |
| FO04 · Soczewki i obrazy | Konstrukcje promieni dla obrazu rzeczywistego i pozornego z ogniskami, osią, soczewką i przedłużeniami promieni. |
| FA01 · Fotony i widmo wodoru | Poziomy energetyczne wodoru i trzy reprezentatywne przejścia, powiązane z liniami widma i zakresem promieniowania. |
| FA02 · Fotoefekt i fale materii | Schemat fotokomórki, wykres energii kinetycznej od częstotliwości, a w drugim panelu pojedyncze trafienia i gęstość prążków na ekranie. |
| FJ01 · Względność i energia | Porównanie pomiaru czasu własnego z pomiarem w drugim układzie na modelu zegara świetlnego. Osobny schemat bilansu energii spoczynkowej. |
| FJ02 · Nuklidy i energia wiązania | Zapis nuklidu, bilans A i Z w rozpadach α i β oraz osobno emisja γ. Obok krzywa energii wiązania na nukleon. |
| FJ03 · Promieniotwórczość i datowanie | Krzywa zaniku liczby jąder z kolejnymi okresami połowicznymi i przykład graficznego odczytu wieku z pozostałej frakcji. |
| FJ04 · Rozszczepienie, synteza i gwiazdy | Porównanie rozszczepienia i syntezy na poziomie bilansu energii oraz oś ewolucji gwiazd z rozgałęzieniem zależnym od masy. |

W działach II–VIII docelowo zachować użyteczne wykresy, schematy obwodów i konstrukcje geometryczne. Przy przeglądzie istniejących SVG zastępować uproszczone scenki tam, gdzie wygląd przedmiotu lub układ stanowiska pomaga zrozumieć zjawisko. Najpierw obejrzeć schematy stanowisk w Mechanice, Drganiach i Prądzie elektrycznym. Wycinki CKE pozostają materiałem zadania. Ewentualny autorski rysunek objaśniający ma własny podpis i miejsce w teorii lub rozwiązaniu.

### Docelowe animacje i symulacje

Proponowany zakres to **20 symulacji w 12 działach**. Obejmuje osiem istniejących symulacji Antigravity i 12 poniższych. Nowe pozycje mają status **do wykonania**. Obsługa i styl istniejących symulacji są wzorcem.

| Temat | Co steruje doświadczeniem i jaki wynik pokazuje |
| --- | --- |
| W02 · Niepewność pomiaru | Zmienna rozdzielczość i liczba odczytów. Punkty z kreskami niepewności, średnia i porównanie z modelem sprężyny. |
| M4 · Zderzenia | Zmiana mas i prędkości wózków oraz wybór zderzenia sprężystego lub doskonale niesprężystego. Pęd i energia kinetyczna przed zderzeniem i po nim. |
| D2 · Wahadło i sprężyna | Zmiana długości wahadła, masy lub sztywności sprężyny zależnie od modelu. Ruch, wykres wychylenia i pomiar okresu. |
| E3 · Ruch ładunku w polu | Zmiana znaku ładunku, natężenia pola i prędkości początkowej. Tor oraz wektory siły i prędkości. |
| P2 · Źródło pod obciążeniem | Zmiana oporu odbiornika i oporu wewnętrznego. Prąd, napięcie zaciskowe, moce oraz punkt na wykresie `U(I)`. |
| MG02 · Siła Lorentza | Zmiana znaku ładunku, wartości pola i kąta między prędkością a polem. Tor, kierunek siły i promień przy ruchu poprzecznym. |
| MG03 · Indukcja | Ruch magnesu wzdłuż osi cewki z regulacją kierunku i szybkości. Zsynchronizowane wykresy strumienia i SEM oraz zwrot prądu w zamkniętym obwodzie. |
| FO03 · Interferencja | Zmiana długości fali i odległości między szczelinami. Różnica dróg, położenie maksimów i wykres natężenia. |
| FO04 · Soczewki | Przesuwanie przedmiotu i zmiana ogniskowej. Promienie konstrukcyjne, położenie, orientacja i powiększenie obrazu. |
| FA02 · Fotoefekt | Zmiana częstotliwości i natężenia światła oraz wybór pracy wyjścia. Próg emisji, względna liczba emitowanych elektronów i maksymalna energia kinetyczna. |
| FJ01 · Zegar świetlny | Zmiana prędkości układu względem obserwatora. Porównanie drogi impulsu, czasu własnego i czasu w drugim układzie. |
| FJ03 · Rozpad promieniotwórczy | Zmiana początkowej liczby jąder i okresu połowicznego rozpadu. Kolejne losowe przebiegi obok krzywej wartości oczekiwanej. |

### Przekazanie do GPT w trybie czatu

Dla każdej wybranej pozycji przygotuj gotowy scenariusz i materiał wykonawczy albo wklejalny kod. Podaj kod lekcji, miejsce osadzenia, wielkości i jednostki, założenia fizyczne, podpis, opis alternatywny i przypadek kontrolny. Ilustracja ma przypominać planszę z monografii naukowej. Przedmioty i przyrządy powinny być rozpoznawalne. Strzałki, osie i symbole muszą mieć znaczenie fizyczne. Używaj wektorów do schematów i wykresów. Zmienna sterująca w symulacji powinna prowadzić do czytelnej zmiany modelu i odczytu liczbowego. Uwzględnij obsługę klawiaturą i dotykiem, pauzę dla odtwarzanych animacji oraz opis dostępny bez odczytywania Canvas.

Do osadzenia wykorzystaj dotychczasowe mechanizmy. SVG teorii trafiają do `src/figures/` i są przywoływane w `src/intros_kurs.md` lub `src/intros.md`. Ilustracje zadań trafiają do `src/assets/`. Symulacje używają `src/sims.js` i istniejącego cyklu montowania, przerysowania i zatrzymania. Zachowaj identyfikatory tematów, zapis postępu i widok egzaminu. Gotowy materiał ma działać offline w jednym HTML. W czacie przekazuj gotowe pliki lub treść do zapisania. Stan **wdrożone** można nadać po zapisaniu i zweryfikowaniu pliku w lokalnym projekcie. Obowiązuje istniejąca blokada produkcyjna.

## Uruchomienie

Otwórz `fizLOGOS-termodynamika.html` w przeglądarce. Plik zawiera kod i ilustracje. Linki do publikacji CKE wymagają dostępu do Internetu. Zapis postępu korzysta z pamięci lokalnej przeglądarki.

Po zmianie źródeł uruchom `python build.py`. Po zmianie lekcji (`src/intros.md` lub `src/intros_kurs.md`) uruchom wcześniej `python tools/intros_md.py`. Po zmianie generatora ilustracji z teorii uruchom najpierw `python tools/intro_figures.py`. Do budowania wystarcza standardowa biblioteka Pythona 3.10 lub nowszego.

Schematy do wstępów z prądu elektrycznego odtwarza `python tools/pr_figures.py`. Po ich odtworzeniu uruchom `python tools/intros_md.py`, a następnie `python build.py`.

Test przeglądarkowy uruchom przez `python tests/verify.py` po zainstalowaniu Playwrighta. Na Windows test używa Edge, jeśli jest wykryty. Można wskazać inny plik wykonywalny Chromium zmienną `FIZLOGOS_BROWSER` lub zainstalować przeglądarkę Playwright poleceniem `python -m playwright install chromium`.

## Źródła i zakres testów

- Pliki `src/tasks*.js` zawierają adaptacje poleceń, zadania autorskie, rozwiązania, wskazówki i kody podstawy programowej. Adaptacje w `src/tasks_kurs.js` wskazują numer zadania w Informatorze CKE.
- `src/app.js` obsługuje odpowiedzi, dwa tryby pracy, szkic, powiększenie i zapis postępu.
- `src/assets/` zawiera wykresy używane przez obie strony. Pochodzenie wycinków CKE jest opisane niżej.
- `tests/verify.py` sprawdza nawigację, punktację zadań wyboru, wprowadzanie liczb, powiększanie, szkic, zapis po odświeżeniu i układ na telefonie.
- `tests/verify_kurs.py` sprawdza pięć nowych działów, lekcje, rozwiązania i 59 podzadań, a `tests/verify_pr.py` sprawdza 24 podzadania i teorię z prądu elektrycznego.

Wyniki liczbowe i zaznaczenia sprawdza kod. Swobodne uzasadnienia i szkice mają kryteria do samooceny. Tryb egzaminu ukrywa wskazówki w interfejsie i służy do ćwiczeń indywidualnych.

## Ścieżka nauki o topnieniu

Sekcja **Topnienie** łączy sześć podzadań CKE i fizLOGOS z interaktywnym omówieniem wykresu. Każde podzadanie ma proste objaśnienie polecenia, teorię na żądanie, trzy stopnie wskazówek, pola do sprawdzenia kroków i połączenie z pokrewnym podzadaniem po drugiej stronie. Przy zadaniu o stratach mocy uczeń może zweryfikować osobno czas, moc i energię. Komentarz do każdego z tych kroków wynika z wpisu w odpowiednim polu. W trybie egzaminu pomoc dydaktyczna jest ukryta.

Sekcja **Praca i ciepło** stosuje ten sam sposób pracy. Na wykresie p(V) uczeń może wyróżnić wspólne stany gazu, pole trapezu pod drogą AB i pole prostokąta pod drogą ACB. W 3.3 portal sprawdza, czy błędna wartość ciepła odpowiada poprawnemu bilansowi z wcześniej oddaną błędną pracą z 3.2. Komentarz wskazuje zgodność liczb oraz odsyła do kroku, w którym trzeba ponownie policzyć pracę.

| Zasób | Pochodzenie |
|---|---|
| `cke-1.png` | [Maj 2025, arkusz, s. 14](https://egzaminy.gov.pl/pliki/6208/38289452ea93e53835578553c12713962139d41ce5d3942df1ab29fe6082c9ff#page=14) · [klucz, od s. 28](https://egzaminy.gov.pl/pliki/6210/db0f149c45278a4c119bd79fd3ae9db6093c51dc75bf0e059774a50740ecb006#page=28) |
| `cke-2.png`, `cke-options.png` | [Informator CKE, s. 87–90](https://bip.cke.gov.pl/attachments/download/10000#page=87) |
| `cke-3.png` | [Maj 2026, arkusz, s. 18](https://egzaminy.gov.pl/pliki/5948/697b5fd85d09a542f44987a9a4da5def56779e3dcf2fadd8834faea04277d0ab#page=18) · [klucz, od s. 32](https://egzaminy.gov.pl/pliki/5950/ee19cce509c3fffb17b0dd0d237a1ed12ccaf16f964fe3920fc4dee21e00c492#page=32) |
| `own-1.svg`–`own-4.svg` | Oryginalne wykresy do wiązek fizLOGOS T01–T04. Odtwarza je `tools/render_charts.py`. |

## Wstępy do tematów

Każdy temat ma kartę teorii i karty dostępnych zestawów zadań. Przycisk na końcu teorii otwiera pierwszy zestaw. Stan kart i odpowiedzi zapisuje się w przeglądarce. Lekcje korzystają z `src/intros.md` i `src/intros_kurs.md`, które `tools/intros_md.py` zamienia na `src/intros.js`. W trybie egzaminu teoria, wskazówki i rozwiązania są ukryte. Omówienie wykresu topnienia pojawia się po pierwszym sprawdzeniu odpowiedzi w temacie, a blok „Porównanie wiązek” po sprawdzeniu wszystkich sześciu podzadań.
