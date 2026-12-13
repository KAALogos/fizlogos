## Temat 25 Wielkości, jednostki i wykresy

### Zapis wyniku i kontrola jednostek

Przed podstawieniem zamień wielkości na zgodne jednostki. 1 mm = 10^{-3} m, lecz 1 mm² = 10^{-6} m², ponieważ do kwadratu podnosisz również przelicznik. 1 cm³ = 10^{-6} m³, a 1 m/s = 3,6 km/h. Wielkość złożoną można sprawdzić, zapisując jej jednostkę przez jednostki podstawowe. Z F = ma wynika 1 N = 1 kg·m/s², a z W = Fs wynika 1 J = 1 kg·m²/s².

Wielkość skalarna ma wartość, a wektor ma także kierunek i zwrot. Dodając wektory w dwóch wymiarach, sumuj osobno rzuty na wybrane osie. Wynik obliczeń zaokrąglaj na końcu. Jeżeli podajesz niepewność, zaokrąglij wynik do tej samej pozycji dziesiętnej co niepewność.

Oszacowanie rzędu wielkości pomaga wykryć zgubiony przelicznik. Przykładowo 2,1 km pokonane w 8,0 min oznacza około 2 000 m w 500 s, czyli kilka metrów na sekundę. Wynik 0,26 m/s wymagałby sprawdzenia zamiany jednostek. Kartę wzorów i Informator CKE znajdziesz w stopce kursu.

### Odczyt i model zależności

Na wykresie y(x) nachylenie siecznej wynosi Δy/Δx, ze znakiem i jednostką. Dla linii prostej jest stałe. Nachylenie stycznej do krzywej opisuje tempo zmiany chwilowej. Pole pod wykresem v(t), liczone ze znakiem, daje przemieszczenie. Do obliczenia drogi z tego samego wykresu dodaj wartości bezwzględne pól.

**Przykład.** Położenie wzrosło z 2 m do 14 m między 1 s a 5 s. Zmiana położenia to 12 m, więc średnia prędkość wzdłuż osi wynosi 3 m/s. Przesunięcie początku skali położenia zmieni wartości obu odczytów, ale ich różnica pozostanie taka sama.

:::rysunek w01-ruch-z-danych
Ten sam ruch przedstawiony na wykresie, w tabeli i na osi położenia. Od 1 s do 5 s ciało jedzie od 2 m do 14 m, z prędkością +3 m/s. Od 5 s do 9 s cofa się do położenia 6 m, z prędkością −2 m/s. Cała droga wynosi 12 m + 8 m = 20 m, a przemieszczenie wynosi +4 m.
:::

W całym przedziale 1–9 s średnia szybkość wynosi 20 m/8 s = 2,5 m/s, a średnia prędkość wzdłuż osi to (6 m − 2 m)/8 s = +0,5 m/s. Po zmianie zwrotu droga nadal rośnie, a dodatnie przemieszczenie liczone od punktu startu zaczyna maleć.

:::pytanie
Wykres F(x) ma nachylenie 40 N/m i przechodzi przez początek układu. Ile wynosi siła dla x = 25 cm?
Odpowiedź: 40 N/m·0,25 m = 10 N. Prostą opisuje proporcjonalność, ponieważ jej wyraz wolny jest zerowy.
:::

## Temat 26 Pomiar, niepewność i wnioskowanie

### Projekt doświadczenia

Pytanie badawcze określa związek między wielkościami. W badaniu oporu od temperatury zmieniasz temperaturę, mierzysz napięcie i prąd, a opór obliczasz z U/I. Zachowaj geometrię próbki i ogranicz zmianę jej temperatury wywołaną samym przepływem prądu. Seria powtórzeń pozwala oszacować rozrzut. Systematyczne przesunięcie wszystkich odczytów sprawdzisz przez kontrolę zera lub pomiar wielkości znanej.

Zapisz w protokole schemat, zakresy przyrządów, jednostki i warunki. Tabelę uporządkuj według wielkości zmienianej. Hipotezę o proporcjonalności porównaj z prostą przez początek układu, uwzględniając niepewności. Model sprawdzony w danym zakresie pozwala interpolować. Ekstrapolacja wymaga dodatkowego uzasadnienia fizycznego.

Na wykresie opisz obie osie nazwą lub symbolem wielkości i jednostką. Dobierz czytelną skalę podziałki, nanieś punkty i zaznacz kreskami przedziały niepewności, jeśli je wyznaczono. Linię przedstawiającą model dopasuj do całej serii. Porównując dwa opisy tego samego doświadczenia, zanotuj oddzielnie wyniki pomiarów, warunki badania i wnioski autorów. Sprawdź, czy wniosek dotyczy zakresu, który rzeczywiście zbadano. W doświadczeniach Faradaya z dwiema cewkami wychylenie wskazówki następowało przy zmianie prądu w pierwszej cewce. Z tej obserwacji wynika konieczność zmiany strumienia w tym układzie, co można prześledzić w lekcji o indukcji.

### Niepewność oraz porównanie wyniku z modelem

Podaj sposób ustalenia niepewności, na przykład z działki przyrządu lub zgodnie z opisem producenta. Jeżeli w zadaniu przyjęto metodę skrajnych odczytów, przybliżony środek przedziału wynosi (x_max + x_min)/2, a połowa rozstępu wynosi (x_max − x_min)/2. Średnią arytmetyczną liczysz, dzieląc sumę odczytów przez ich liczbę. Na przykład (10,2 s + 10,4 s + 10,3 s)/3 = 10,3 s. Niepewność średniej oszacuj zgodnie z metodą podaną w zadaniu. Niepewność względna to u(x)/|x|, a procentowa to ten iloraz pomnożony przez 100%.

:::rysunek w02-pomiar-sprezyny
Pomiar wydłużenia sprężyny z odczytu położenia przed obciążeniem i po obciążeniu. Na wykresie cztery przykładowe punkty mają pionowe kreski niepewności ±0,10 cm. Prosta modelu przechodzi przez zero i ma nachylenie 2,00 cm/N. Przy każdym obciążeniu wartość modelowa mieści się w przedziale wyznaczonym przez kreskę.
:::

Dla 1,00 N odczytano na tej planszy 1,93 cm. Przedział od 1,83 cm do 2,03 cm obejmuje 2,00 cm przewidywane przez model. W tym przykładzie niepewność oznaczono tylko dla wydłużenia, a niepewność siły pominięto.

**Przykład.** Wynik L = (1,24 ± 0,03) m daje przedział od 1,21 m do 1,27 m. Wartość modelowa 1,26 m mieści się w tym przedziale. W tym porównaniu wynik jest zgodny z modelem w granicach przyjętej niepewności. Takie porównanie nie rozstrzyga, czy inne modele też pasują.

:::pytanie
W pomiarach prędkości otrzymano (4,0 ± 0,1) m/s. Przyjęty model przewiduje 4,3 m/s. Jaki wniosek uzasadnia porównanie?
Odpowiedź: 4,3 m/s wypada poza przedziałem od 3,9 do 4,1 m/s. W tych warunkach warto sprawdzić przyrząd i założenia modelu.
:::

## Temat 27 Źródła pola magnetycznego

### Bieguny, przewodnik i Ziemia

Pole magnetyczne opisuje wektor indukcji B w teslach. W wybranym punkcie zwrot B pokrywa się ze zwrotem, w którym wskazuje północny koniec swobodnej igły magnetycznej. Na zewnątrz magnesu linie biegną od N do S, a w magnesie wracają od S do N. Rozdzielenie magnesu daje dwa obiekty, z których każdy ma dwa bieguny.

Wokół prostoliniowego przewodnika linie pola tworzą okręgi. Ustaw kciuk prawej dłoni zgodnie z umownym zwrotem prądu, a zgięte palce wskażą zwrot pola. W długiej zwojnicy zgięte palce wskazują zwrot prądu w zwojach, a kciuk wskazuje zwrot pola wewnątrz. Zmiana zwrotu prądu odwraca oba pola. Dla długiego cienkiego przewodnika w próżni B = μ₀I/(2πr); w problemach z kilkoma przewodnikami dodawaj wektory pól.

:::rysunek mg01-zrodla-pola szeroki
Pole magnetyczne trzech źródeł. A. Linie pola magnesu biegną na zewnątrz od N po prawej do S po lewej, a wewnątrz od S do N. B. Prąd w przewodniku płynie ku obserwatorowi, a linie pola biegną przeciwnie do wskazówek zegara. C. Na przedniej stronie zwojnicy prąd płynie w dół, więc pole w środku jest skierowane w prawo. Kropka oznacza zwrot ku obserwatorowi, a krzyżyk od obserwatora.
:::

W środku długiej ciasno nawiniętej zwojnicy bez rdzenia B ≈ μ₀(N/l)I, gdzie N/l jest liczbą zwojów na metr. Przy tej samej długości i prądzie dwukrotna liczba zwojów daje dwa razy większą indukcję. **Przykład.** Dla N = 300, l = 0,30 m i I = 2,0 A otrzymujemy B ≈ 4π·10^{-7} T·m/A·1000 m^{-1}·2,0 A ≈ 2,5 mT.

Magnetosfera odchyla wiele naładowanych cząstek wiatru słonecznego. Część cząstek dociera w rejony okołobiegunowe i wzbudza składniki atmosfery, które emitują światło zorzy. Cząstka neutralna nie podlega bezpośrednio sile Lorentza.

### Ferromagnetyki i obserwacja pola

Ferromagnetyk zawiera domeny, czyli obszary o uporządkowanym namagnesowaniu. Pole zewnętrzne może uporządkować więcej domen i wzmocnić pole wewnątrz cewki. Miękkie magnetycznie rdzenie łatwo magnesują się i rozmagnesowują. Materiały na magnesy trwałe zachowują większe namagnesowanie po odjęciu pola.

**Doświadczenie i oczekiwany obraz.** Na płaskiej kartce nad magnesem opiłki żelaza układają się wzdłuż linii. Ponieważ opiłki pokazują geometrię, zwrot ustal kompasem. Wokół pionowego przewodnika kilka kompasów rozmieszczonych po okręgu pokaże kierunki styczne. Zapisz obserwacje dla obu zwrotów prądu i porównaj z polem Ziemi przy wyłączonym obwodzie.

:::pytanie
Dwa równoległe przewodniki niosą takie same prądy w tym samym kierunku. Co dzieje się z polami dokładnie w połowie odległości?
Odpowiedź: Wkłady mają te same wartości i przeciwne zwroty, więc ich suma w tym punkcie jest zerowa. Każdy przewodnik nadal odczuwa siłę od pola drugiego.
:::

## Temat 28 Siła Lorentza, przewodnik i silnik

### Siła i tor cząstki

Część magnetyczna siły Lorentza ma wartość F = |q|vB sin α, gdzie α jest kątem między v i B. Zwrot dla ładunku dodatniego daje reguła prawej dłoni dla v × B. Dla ujemnego odwróć zwrot. Jeśli działa też pole elektryczne, dodaj wektor qE. Siła magnetyczna jest prostopadła do v, więc sama nie wykonuje pracy.

W jednorodnym polu, gdy v ⟂ B, siła magnetyczna jest dośrodkowa. Z |q|vB = mv²/r wynika r = mv/(|q|B), a T = 2πm/(|q|B) w modelu nierelatywistycznym. Dla wejścia ukośnego składowa równoległa powoduje ruch wzdłuż pola, a prostopadła ruch po okręgu. Razem dają helisę. Skok helisy jest iloczynem okresu i składowej równoległej prędkości.

### Przewodnik i ramka

Na prosty odcinek o długości L w jednorodnym polu działa siła F = BIL sin α, gdzie α jest kątem między odcinkiem zorientowanym zgodnie z prądem i polem. Równoległe przewodniki z prądami zgodnymi przyciągają się. Z prądami o zwrotach przeciwnych odpychają się.

Dla dwóch długich równoległych przewodników w odległości d pierwszy wytwarza przy drugim pole μ₀I₁/(2πd), prostopadłe do I₂. Wartość siły na jednostkę długości każdego przewodnika wynosi F/L = μ₀I₁I₂/(2πd). Pole jednego przewodu podstawiasz do równania siły działającej na drugi.

W ramce w polu siły po przeciwnych stronach mogą utworzyć parę sił. Dla N zwojów jej moment wynosi τ = NBIS sin β, gdzie β jest kątem normalnej do ramki z polem. W prostym silniku prądu stałego komutator odwraca prąd co pół obrotu, podtrzymując obrót. Oddawana praca mechaniczna pochodzi z pobieranej energii elektrycznej.

:::rysunek mg02-lorentz-silnik szeroki
A. Pole jest skierowane w głąb kartki. Oba ładunki poruszają się początkowo w prawo. Siła na ładunek dodatni jest początkowo skierowana w górę, a na ujemny w dół. B. Pole między biegunami jest skierowane w prawo. Prąd w lewym boku ramki płynie ku obserwatorowi, w prawym od obserwatora. Siła na lewy bok jest skierowana w górę, a na prawy w dół, więc para sił obraca ramkę zgodnie z ruchem wskazówek zegara.
:::

:::pytanie
Proton i elektron wlatują prostopadle do tego samego pola z równą wartością prędkości. Który tor ma większy promień?
Odpowiedź: Proton. Wartości bezwzględne ładunków są równe, więc promień jest proporcjonalny do masy. Znak ładunku odpowiada za przeciwny zwrot zakrzywienia.
:::

## Temat 29 Indukcja, prąd przemienny i transformator

### Strumień, reguła Lenza i doświadczenie

Strumień jednorodnego pola przez płaską powierzchnię to Φ = BS cos α, gdzie α jest kątem między B a normalną do powierzchni. Siła elektromotoryczna średnia dla N zwojów wynosi ℰ = −NΔΦ/Δt. Indukcję może wywołać zmiana B, powierzchni objętej polem lub kąta. Elektromotoryczna może wystąpić przy otwartym obwodzie, a prąd wymaga drogi zamkniętej.

Reguła Lenza określa, że pole indukowanego prądu przeciwdziała zmianie strumienia. Gdy biegun N magnesu zbliża się do cewki, jej bliższa strona staje się biegunem N. Oddalanie tego samego bieguna odwraca zwrot. **Próba.** W układzie cewka–galwanometr porównaj zbliżanie, postój i oddalanie magnesu. Przy tym samym przesunięciu szybszy ruch daje większą średnią wartość SEM w krótszym czasie.

Druga demonstracja wykorzystuje dwie nieruchome cewki. Pierwszą zasil ze źródła niskiego napięcia przez wyłącznik, drugą połącz z galwanometrem. Obserwuj wychylenia przy włączeniu, podczas ustalonego prądu i przy wyłączeniu. Zmiana prądu w cewce pierwszej zmienia strumień w drugiej, a przeciwne zmiany dają wychylenia w przeciwne strony.

### Prądnica, transformator i fale elektromagnetyczne

Przy równomiernym obrocie ramki w jednorodnym polu Φ zmienia się sinusoidalnie, a wartość bezwzględna SEM osiąga maksimum wtedy, gdy |dΦ/dt| jest największe. Prądnica zamienia pracę mechaniczną na energię elektryczną. Dla przebiegu sinusoidalnego U_sk = U_max/√2 oraz I_sk = I_max/√2. Na oporniku średnia moc wynosi U_sk²/R = I_sk²R. Z częstotliwości wyznaczasz okres T = 1/f. W sieci 50 Hz okres wynosi 20 ms i przebieg zmienia znak co 10 ms.

Transformator idealny spełnia U₂/U₁ = N₂/N₁ i I₂/I₁ = N₁/N₂. Zakładamy wspólny zmienny strumień i pomijalne straty. Stały prąd po ustaleniu nie indukuje napięcia po stronie wtórnej. Przy przesyle tej samej mocy podwyższenie napięcia zmniejsza prąd oraz straty I²R w linii.

:::rysunek mg03-indukcja-transformator szeroki
A. Cewka jest po prawej stronie północnego bieguna magnesu. Normalna cewki wskazuje w prawo. Patrząc od prawej, dodatni obieg biegnie przeciwnie do wskazówek zegara. Zbliżanie zwiększa strumień i daje ujemną SEM, postój daje zerową SEM, a oddalanie zmniejsza strumień i daje dodatnią SEM. B. Zamknięty rdzeń transformatora łączy uzwojenie pierwotne zasilane napięciem przemiennym i uzwojenie wtórne z rezystorem. Strzałki pokazują chwilowy zwrot strumienia.
:::

Zmienne pola elektryczne i magnetyczne mogą rozchodzić się jako fala elektromagnetyczna. W próżni E, B i kierunek propagacji są wzajemnie prostopadłe, a prędkość wynosi c. Od fal radiowych do gamma częstotliwość rośnie, a długość w próżni maleje.

:::pytanie
Cewka 100 zwojów doświadcza zmiany strumienia przez zwój o 0,003 Wb w 0,10 s. Ile wynosi wartość średniej SEM?
Odpowiedź: 100·0,003/0,10 V = 3 V. Znak zależy od wybranej orientacji zwoju i kierunku zmiany strumienia.
:::

## Temat 30 Rozchodzenie się fal, natężenie i Doppler

### Opis fali i natężenie

Fala przenosi energię. W ośrodku sprężystym elementy ośrodka drgają lokalnie. Gdy kierunek drgań jest równoległy do kierunku propagacji, fala jest podłużna. Gdy jest prostopadły, fala jest poprzeczna. W powietrzu dźwięk jest podłużny. W próżni dźwięk się nie rozchodzi, a światło się rozchodzi.

W jednym okresie zaburzenie przebywa jedną długość fali, więc v = λf. Na wykresie y(x) odległość kolejnych zgodnych faz daje λ. Na wykresie y(t) w ustalonym miejscu analogiczny odstęp to T. Dla fali harmonicznej w tych samych warunkach I ∝ A². Dla punktowego źródła emitującego równomiernie we wszystkich kierunkach bez pochłaniania I = P/(4πr²), więc amplituda jest odwrotnie proporcjonalna do r.

Powierzchnia falowa łączy punkty w tej samej fazie. Na wodzie widoczne linie grzbietów od punktowego zaburzenia są okręgami. Na przekroju przestrzennych powierzchni falowych dźwięku od punktowego źródła uzyskujesz również okręgi. Kierunek propagacji jest prostopadły do powierzchni falowej w jednorodnym ośrodku.

### Zjawisko Dopplera

W dźwięku prędkości mierz względem ośrodka. Dla radialnego zbliżania i nieruchomego obserwatora f' = f·v/(v − v_s). Przemieszczający się obserwator przy nieruchomym źródle spotyka grzbiety częściej, więc f' = f(v + v_o)/v przy zbliżaniu. Przy oddalaniu zmień odpowiedni znak. Te wzory klasyczne przyjmują stałą prędkość fali względem ośrodka oraz ruch wzdłuż linii źródło–odbiorca.

:::rysunek fo01-doppler
Czoła fal emitowanych co okres T przez źródło w spoczynku i przez źródło biegnące w prawo. Każdy okrąg ma środek tam, gdzie źródło znajdowało się w chwili emisji. W przykładzie źródło pokonuje w jednym okresie jedną trzecią drogi przebytej przez falę. Odstęp przed źródłem wynosi 2/3 długości fali dla źródła w spoczynku, a za źródłem 4/3. Nieruchomy odbiornik przed źródłem rejestruje w tym modelu dwukrotnie wyższą częstotliwość niż odbiornik z tyłu.
:::

Dla światła w próżni stosuj względną prędkość źródła i obserwatora. Przy oddalaniu z prędkością radialną u znacznie mniejszą od c przybliżony względny wzrost długości fali wynosi Δλ/λ ≈ u/c. Np. przesunięcie linii o 0,40 nm ku czerwieni przy λ = 400 nm odpowiada u ≈ 0,001c. Dopplerowski pomiar prędkości gwiazd odróżnia się od interpretacji przesunięcia kosmologicznego dalekich galaktyk.

**Przykład.** Źródło 600 Hz jedzie w stronę nieruchomego mikrofonu z 20 m/s. Dla dźwięku o prędkości 340 m/s mikrofon odbierze 600·340/320 Hz ≈ 638 Hz. Przy tej samej prędkości oddalania byłoby 600·340/360 Hz ≈ 567 Hz.

:::pytanie
W odległości 2 m od źródła natężenie wynosi 12 W/m². Ile wyniesie w odległości 6 m w przybliżeniu idealnej fali kulistej?
Odpowiedź: 12·(2/6)² W/m² ≈ 1,33 W/m². Amplituda spadnie trzykrotnie.
:::

## Temat 31 Odbicie, załamanie i polaryzacja

### Odbicie, załamanie i światłowód

Kąty mierz względem normalnej do powierzchni. Przy odbiciu kąt odbicia jest równy kątowi padania. Prawo załamania ma postać n₁ sin α = n₂ sin β, a n = c/v. Przy przejściu do większego n promień biegnie bliżej normalnej. Częstotliwość na nieruchomej granicy pozostaje stała. Skoro w drugim ośrodku zmienia się prędkość, zmienia się też długość fali.

Całkowite wewnętrzne odbicie występuje dla przejścia od większego n do mniejszego n i przy kącie większym od kąta granicznego α_g = arcsin(n₂/n₁). Przy α = α_g promień załamany biegnie wzdłuż granicy. Wyższy współczynnik załamania rdzenia niż płaszcza pozwala prowadzić światło w światłowodzie.

### Widmo, polaryzatory i obserwacje

W pryzmacie współczynnik załamania zależy od długości fali. W zakresie normalnej dyspersji typowego szkła fiolet odchyla się bardziej niż czerwień. Fala świetlna jest poprzeczna. Kierunek polaryzacji liniowej określa kierunek drgań E. Idealny polaryzator przepuszcza połowę natężenia światła niespolaryzowanego. Po tym pierwszym polaryzatorze analizator pod kątem θ przepuszcza I = I₁ cos²θ. Odbite światło może być częściowo spolaryzowane.

:::rysunek fo02-zalamanie
Załamanie na granicy szkła i powietrza, prowadzenie światła w rdzeniu i działanie polaryzatorów. Promień ze szkła o n = 1,50 przy padaniu pod kątem 30° wychodzi do powietrza pod kątem 48,6° od normalnej. Przy kącie granicznym 41,8° promień załamany biegnie wzdłuż granicy. W pokazanym światłowodzie kąt padania na granicę rdzenia i płaszcza wynosi 78°, co przekracza tamtejszy kąt graniczny około 76,6°. Dla dwóch idealnych polaryzatorów osie równoległe przepuszczają całe I₁ spod pierwszego polaryzatora, a osie prostopadłe dają I = 0.
:::

Tęcza główna powstaje, gdy światło słoneczne załamuje się przy wejściu do kropli, odbija wewnątrz i ponownie załamuje przy wyjściu. Dyspersja rozdziela barwy. Błękit nieba wynika z silniejszego rozpraszania krótszych fal w atmosferze, a przy długiej drodze przez powietrze bezpośrednio obserwowane Słońce czerwienieje. Rozpraszanie można uwidocznić, kierując białą wiązkę przez wodę z niewielką ilością mleka i porównując barwę wiązki z boku oraz za naczyniem. To model poglądowy, ponieważ cząstki zawiesiny różnią się od cząsteczek powietrza.

**Próby optyczne.** W bryle z półkolistym przekrojem poprowadź wiązkę przez środek krzywizny, aby na krzywiźnie kąt padania był zerowy. Na płaskiej powierzchni wyznacz wtedy kąt graniczny, obserwując zanik promienia załamanego. Rozszczepienie obserwuj, kierując światło białe przez pryzmat na ekran. Polaryzację możesz wykazać przez obrót dwóch polaryzatorów względem siebie i zapis zmian jasności. Wiązkę lasera kieruj na ekran z dala od oczu.

:::pytanie
Światło niespolaryzowane pada na dwa idealne polaryzatory. O ile spada natężenie po obu, jeśli ich osie różnią się o 60°?
Odpowiedź: I = (I₀/2) cos²60° = I₀/8. Spada o 7/8 wartości początkowej.
:::

## Temat 32 Dyfrakcja, interferencja i siatka

### Superpozycja i cienkie warstwy

Dyfrakcja jest zauważalna, gdy szerokość szczeliny lub rozmiar przeszkody jest porównywalny z długością fali. Interferencja to przestrzenny rozkład wzmocnień i wygaszeń po nałożeniu fal. Wzór jest trwały dla źródeł spójnych, czyli o stałej różnicy faz. Dla dwóch źródeł zgodnych w fazie wzmacnianie występuje przy Δr = mλ, a wygaszanie przy Δr = (m + 1/2)λ. Pełne wygaszenie wymaga równych amplitud.

W cienkiej warstwie porównujesz także zmiany fazy przy odbiciu. Przy padaniu prostopadłym różnica dróg optycznych dwóch odbitych wiązek wynosi 2nd. Jeżeli dokładnie jedno z odbić zachodzi od ośrodka o większym n, wprowadza dodatkową zmianę fazy π. Wtedy maksimum odbicia odpowiada 2nd = (m + 1/2)λ₀, gdzie λ₀ oznacza długość w próżni. Warunek odwraca się, jeśli obie lub żadna z wiązek otrzymuje taki skok fazy. Zależność od λ wyjaśnia barwy cienkich warstw.

### Dwie szczeliny, siatka i pomiar długości fali

Dla padania prostopadłego główne maksima siatki spełniają d sin θ = mλ. d to okres siatki. Jeżeli podano 500 rys/mm, d = (1/500) mm = 2 μm. Dopuszczalne rzędy spełniają |mλ/d| ≤ 1. Na płaskim ekranie oddalonym o L punkt w odległości y od osi odpowiada tan θ = y/L. Dla małych kątów sin θ ≈ tan θ. Przy dużych kątach użyj sin θ = y/√(L² + y²).

:::rysunek fo03-interferencja
Interferencja za dwiema szczelinami i rzędy siatki dyfrakcyjnej. Drogi r₁ i r₂ zbiegają się na ekranie w punkcie P, gdzie w przykładzie Δr = λ. Jasny prążek w P odpowiada maksimum wykresu natężenia. Profil dwóch wąskich szczelin pokazuje przybliżenie dla małych kątów z pominięciem obwiedni. Przy λ/d = 0,40 siatka daje maksima rzędów 0, ±1 i ±2. Rząd trzeci dawałby wartość |sin θ| = 1,20.
:::

**Porównanie doświadczeń.** Jedna szczelina daje widoczne ugięcie, a bieg prążków dla dwóch szczelin wynika z różnicy dróg oraz obwiedni pojedynczej szczeliny. Przy siatce ustaw wiązkę prostopadle i mierz równorzędne maksima po obu stronach osi, aby ograniczyć błąd ustalenia środka. Laser daje wiązkę o dużej spójności i małym rozrzucie długości fal. Przy świetle białym boczne rzędy rozdzielają się na barwy.

:::pytanie
Co dzieje się z odstępem prążków w doświadczeniu z dwiema szczelinami, gdy przy małych kątach podwoisz odległość ekranu od szczelin?
Odpowiedź: Odstęp się podwaja. Przybliżenie y_m ≈ Lmλ/d daje Δy ≈ Lλ/d.
:::

## Temat 33 Soczewki i obrazy

### Model cienkiej soczewki

Przyjmij konwencję, w której f > 0 dla soczewki skupiającej, f < 0 dla rozpraszającej, x > 0 dla rzeczywistego przedmiotu, y > 0 dla rzeczywistego obrazu, a y < 0 dla pozornego. Równanie ma postać 1/f = 1/x + 1/y. Powiększenie liniowe ze znakiem m = −y/x. Znak minus oznacza obraz odwrócony, a |m| jest stosunkiem rozmiarów.

Dla soczewki skupiającej promień biegnący równolegle do osi po przejściu trafia przez ognisko obrazowe, a promień blisko środka optycznego biegnie w modelu bez odchylenia. Dla rozpraszającej przedłużenia promieni wstecz wyznaczają położenie obrazu pozornego. Rzeczywisty obraz można zarejestrować na ekranie. Pozorny można obserwować z odpowiedniej strony soczewki bez ekranu.

### Konstrukcja obrazu i pomiar ogniskowej

Gdy x > 2f, soczewka skupiająca tworzy obraz rzeczywisty, pomniejszony i odwrócony. Gdy f < x < 2f, obraz jest rzeczywisty, powiększony i odwrócony. Przy x = f promienie od punktu przedmiotu wychodzą równolegle. Gdy 0 < x < f, obraz jest pozorny, prosty i powiększony. Dla rzeczywistego przedmiotu soczewka rozpraszająca daje obraz pozorny, prosty i pomniejszony.

:::rysunek fo04-soczewka
Dwa układy z soczewką skupiającą o ogniskowej 12 cm. Przy odległości przedmiotu 18 cm promienie przecinają się 36 cm za soczewką, na ekranie. Obraz jest odwrócony i ma dwukrotną wysokość przedmiotu. Gdy przedmiot stoi 6 cm przed soczewką, za soczewką promienie się rozchodzą. Ich kreskowane przedłużenia przecinają się 12 cm przed soczewką. Obraz jest prosty i dwukrotnie wyższy. W obu układach promień przez środek soczewki biegnie po prostej.
:::

W obu panelach s to położenie wzdłuż osi, liczone od soczewki i rosnące w prawo. Odległość przedmiotu x z równania soczewki jest dodatnia, więc dla przedmiotu po lewej x = −s. Kreskowane odcinki pokazują, skąd pozornie wychodzą promienie.

Dla zwykłej dwuwypukłej soczewki w powietrzu większa krzywizna powierzchni oznacza mocniejsze skupianie i krótszą ogniskową. Przy tej samej geometrii większa różnica współczynników załamania materiału soczewki i ośrodka również zwiększa zdolność skupiającą. Zanurzenie typowej szklanej soczewki w wodzie zmniejsza tę różnicę i wydłuża jej ogniskową.

**Pomiar.** Ustaw podświetlony przedmiot, soczewkę i ekran wzdłuż osi. Przesuwaj ekran do uzyskania ostrego obrazu, zmierz x oraz y od płaszczyzny soczewki i oblicz f = xy/(x + y). Powtórz dla kilku położeń. Dla odległego przedmiotu x jest dużo większe od f, a wtedy y ≈ f. Zdolność skupiająca D = 1/f w m^{-1}, czyli w dioptriach.

:::pytanie
Soczewka skupiająca ma f = 12 cm, a przedmiot jest 18 cm przed nią. Gdzie umieścisz ekran?
Odpowiedź: 1/y = 1/12 − 1/18 = 1/36 w cm^{-1}. Ekran powinien stać 36 cm za soczewką. Obraz ma m = −2.
:::

## Temat 34 Fotony, promieniowanie cieplne i widmo wodoru

### Energia i pęd światła

Pojedynczy foton ma energię E = hf = hc/λ₀ i pęd p = E/c = h/λ₀. W próżni wszystkie fotony poruszają się z prędkością c. Zwiększenie mocy monochromatycznej wiązki bez zmiany barwy zwiększa liczbę fotonów przechodzących w jednostce czasu. Przy 1 eV ≈ 1,602·10^{-19} J można korzystać z hc ≈ 1240 eV·nm.

Rozgrzane ciała emitują promieniowanie cieplne. Widmo ciała doskonale czarnego jest ciągłe. Prawo Wiena λ_max T ≈ 2,90·10^{-3} m·K mówi, że wraz ze wzrostem temperatury maksimum widmowe w zapisie względem długości fali przesuwa się ku krótszym falom. Moc wypromieniowana przez powierzchnię idealnego ciała czarnego rośnie jak T⁴ przy tej samej powierzchni.

### Poziomy energetyczne i serie

W atomie wodoru E_n = −13,6 eV/n² przy zerze energii odpowiadającym progowi jonizacji ze stanu spoczynkowego. Przy przejściu z wyższego poziomu na niższy atom emituje foton o energii równej różnicy poziomów, pomijając odrzut. Przy pochłonięciu fotonu energia i pęd przechodzą do atomu. Przy emisji odrzut atomu ma pęd przeciwny do pędu fotonu. Dokładny bilans dzieli uwolnioną energię między foton i energię odrzutu.

Serie widmowe wodoru grupuje poziom końcowy emisji: Lymana n = 1, Balmera n = 2, Paschena n = 3. **Przykład.** Przejście 3 → 2 daje ΔE = 13,6(1/4 − 1/9) eV ≈ 1,89 eV, a λ ≈ 656 nm. Przy użyciu spektroskopu można odróżnić jasne linie rozrzedzonego gazu od widma ciągłego rozgrzanego ciała. Gdy światło ciągłe przejdzie przez chłodniejszy gaz, ciemne linie pojawiają się przy długościach fal pochłanianych przez gaz.

:::rysunek fa01-widmo-wodoru
Poziomy wodoru od −4 eV do progu jonizacji i trzy linie serii Balmera. Strzałki łączą poziomy 3, 4 i 5 z poziomem 2. Odpowiadają im linie około 656 nm, 486 nm i 434 nm, zaznaczone na wspólnej skali długości fal. Największemu spadkowi energii w tym zestawie odpowiada najkrótsza fala, dla przejścia 5 → 2.
:::

:::pytanie
Ile energii potrzeba co najmniej, aby zjonizować atom wodoru znajdujący się na poziomie n = 2, pomijając odrzut?
Odpowiedź: 0 − (−13,6/4) eV = 3,4 eV.
:::

## Temat 35 Fotoefekt i fale materii

### Bilans w zjawisku fotoelektrycznym

W zewnętrznym fotoefekcie foton przekazuje energię elektronowi. Dla najszybszych elektronów E_k,max = hf − W, gdzie W to praca wyjścia. Częstotliwość progowa f₀ = W/h. Poniżej progu w zwykłym jednofotonowym fotoefekcie emisji nie uzyskasz przez zwiększenie natężenia. Powyżej progu większe natężenie zwiększa liczbę wybijanych elektronów przy tej samej geometrii i warunkach.

Przy napięciu hamowania o wartości U_h fotoprąd zanika, gdy eU_h = E_k,max. Nachylenie wykresu U_h(f) wynosi h/e. Zmiana materiału zmienia W i przesuwa częstotliwość progową. Fotojonizacja gazu jest możliwa, gdy energia pojedynczego fotonu wystarcza do pokonania progu jonizacji i pokrycia energii kinetycznej produktów.

### Dualizm i długość fali de Broglie’a

Dyfrakcja i interferencja ujawniają falowe własności promieniowania, a fotoefekt ujawnia kwantowanie przekazywanej energii. Również cząstce materialnej o pędzie p przypisuje się długość λ = h/p. Dla wolnego elektronu przyspieszonego od spoczynku napięciem o wartości U mamy eU = p²/(2m_e), więc λ = h/√(2m_e eU). Przy prędkościach relatywistycznych nadal obowiązuje λ = h/p, z pędem relatywistycznym.

**Przykład.** Pomijając efekty relatywistyczne, podwyższenie napięcia przyspieszającego elektrony z 100 V do 400 V podwaja ich pęd i zmniejsza ich długość fali dwukrotnie. Dyfrakcja wiązki elektronów na krysztale pozwala tę zmianę obserwować.

:::rysunek fa02-fotoefekt
Fotoemisja z katody, wykres energii kinetycznej od częstotliwości i model trafień elektronów w doświadczeniu interferencyjnym. Na wykresie dla pracy wyjścia 2,20 eV częstotliwość progowa wynosi około 5,32·10^{14} Hz. Powyżej progu wykres jest prostą o nachyleniu h. Na ekranie w modelu interferencji każde trafienie jest punktem, a punkty gromadzą się w pasach odpowiadających maksimom.
:::

**Odczyt wykresu.** Dla f = 8,0·10^{14} Hz energia fotonu wynosi około 3,31 eV. Po odjęciu pracy wyjścia 2,20 eV otrzymujemy E_k,max ≈ 1,11 eV. Wartość napięcia hamowania wynosi zatem około 1,11 V.

:::pytanie
Metal ma pracę wyjścia 2,2 eV. Oświetlasz go światłem złożonym z fotonów 3,1 eV. Jakie jest napięcie hamowania?
Odpowiedź: Elektrony mają maksymalnie 0,9 eV energii kinetycznej, więc wartość napięcia hamowania wynosi 0,9 V.
:::

## Temat 36 Szczególna teoria względności i bilans energii

### Czas własny, długość własna i prędkości

Prawa fizyki mają tę samą postać w układach inercjalnych, a prędkość światła w próżni jest taka sama dla każdego obserwatora inercjalnego. Dla v względnie do obserwatora γ = 1/√(1 − v²/c²). Czas własny Δτ mierzy zegar obecny przy obu zdarzeniach. W układzie, w którym ten zegar się porusza, odstęp czasu wynosi Δt = γΔτ. Długość własna L₀ jest mierzona w układzie spoczynkowym obiektu. W ruchu wzdłuż jego długości obserwator mierzy równocześnie oba końce i otrzymuje L = L₀/γ. Równoczesność zdarzeń w różnych miejscach zależy od układu odniesienia.

Przy złożeniu prędkości wzdłuż jednej osi u = (u' + v)/(1 + u'v/c²). Dla małych prędkości odtwarza zwykłe dodawanie. Dla u' = c wynik wynosi c. **Przykład.** Dla v = 0,8c mamy γ = 5/3. Pokładowy odstęp 6,0 μs odpowiada 10,0 μs w układzie obserwatora, wobec którego zegar się porusza.

:::rysunek fj01-zegar-swietlny
Zegar świetlny dla v = 0,8c (γ = 5/3) oraz bilans energii elektronu. W części (a) w układzie zegara impuls przebywa pionowo drogę 2h w czasie własnym Δτ = 2h/c (przykład: 6,0 μs). W części (b) w układzie obserwatora zegar porusza się w prawo, więc między tymi samymi trzema zdarzeniami światło biegnie ukośnie drogą (10/3)h w czasie Δt = γΔτ = (5/3)Δτ (przykład: 10,0 μs). W części (c) wyizolowany trójkąt prostokątny o bokach h, (4/3)h i (5/3)h oraz pasek bilansu energii elektronu: spoczynkowa E₀ = 511 keV, kinetyczna E_k ≈ 341 keV i całkowita E ≈ 852 keV.
:::

### Energia spoczynkowa, tworzenie i anihilacja par

Cząstka o masie spoczynkowej m ma energię E₀ = mc². Gdy porusza się z prędkością v, energia całkowita to E = γmc², pęd p = γmv i E² = (pc)² + (mc²)². Energia kinetyczna wynosi E − mc². Prędkość c wyznacza granicę przekazywania energii i informacji. Dla cząstki z masą, przy v zbliżającym się do c, γ i potrzebna energia rosną bez ograniczenia.

Pojedynczy foton w próżni nie może sam przekształcić się w parę elektron–pozyton, gdyż nie da się jednocześnie zachować energii i pędu. Pole jądra umożliwia przejęcie pędu przez jądro. Na same energie spoczynkowe pary potrzeba 2m_ec² = 1,022 MeV. W rzeczywistym bilansie trzeba uwzględnić też odrzut. Ładunki elektronu i pozytonu sumują się do zera, zgodnie z zerowym ładunkiem fotonu.

Przy anihilacji elektronu i pozytonu początkowo w spoczynku dwa fotony mogą polecieć w przeciwne strony. Energia każdego wynosi 511 keV. W przypadku ruchu pary obserwowane energie i kierunki mogą być inne, zgodnie z zachowaniem czteropędu.

:::pytanie
Pręt o długości własnej 15 m porusza się wzdłuż osi z prędkością 0,8c. Jaką długość mierzy obserwator w spoczynku względem toru?
Odpowiedź: 15 m/(5/3) = 9 m. Oba końce trzeba odczytać jednocześnie w układzie obserwatora.
:::

## Temat 37 Nuklidy, rozpady i energia wiązania

### Zapis i bilans przemiany

Nuklid opisują liczba masowa A, liczba protonów Z i symbol pierwiastka. Liczba neutronów wynosi A − Z. Izotopy mają to samo Z i różne A. W rozpadzie α jądro emituje ^{4}He, więc A maleje o 4, a Z o 2. W β⁻ neutron przekształca się w proton, elektron i antyneutrino elektronowe. A pozostaje stałe, Z rośnie o 1. W β⁺ proton w jądrze przechodzi w neutron z emisją pozytonu i neutrina elektronowego. Z maleje o 1. W przejściu γ jądro emituje foton bez zmiany A i Z.

W reakcji kontroluj sumy A i ładunków oraz zachowanie energii i pędu. **Przykład.** ^{238}U (Z = 92) po rozpadzie α daje ^{234}Th (Z = 90) i ^{4}He (Z = 2). Liczby masowe sumują się do 238, a liczby atomowe do 92.

### Deficyt masy, energia wiązania i bilans Q

Masa związanego jądra jest mniejsza od sumy mas jego swobodnych nukleonów. Deficyt Δm = Zm_p + (A − Z)m_n − m_j odpowiada energii wiązania E_w = Δmc². Jeżeli używasz mas atomowych zamiast jądrowych, stosuj konsekwentny bilans elektronów. W przybliżeniu dla neutralnego atomu można zastąpić m_p masą atomu wodoru i m_j masą atomową, pomijając różnice energii wiązania elektronów. Do zamiany użyj 1 u·c² ≈ 931,5 MeV.

Energia reakcji Q wynika z różnicy sum mas spoczynkowych substratów i produktów. Q > 0 oznacza możliwość wydzielenia tej energii w postaci energii kinetycznej i promieniowania. Dla Q < 0 potrzebny jest dopływ energii; próg może przewyższać |Q| ze względu na zachowanie pędu. Energia wiązania na nukleon pozwala porównać, jak mocno są związane różne jądra.

:::rysunek fj02-nuklidy
Zapis nuklidu z liczbą masową A i atomową Z, bilans przemian α (A−4, Z−2), β⁻ (A bez zmiany, Z+1) oraz emisji γ (A i Z bez zmiany), a poniżej krzywa energii wiązania na nukleon według danych AME2020 z lokalnym szczytem helu-4 i maksimum w okolicach żelaza-56 i niklu-62 (~8,8 MeV).
:::

:::pytanie
Deficyt masy jądra o A = 4 wynosi 0,030 u. Ile wynosi energia wiązania w przeliczeniu na nukleon?
Odpowiedź: 0,030·931,5 MeV / 4 ≈ 6,99 MeV na nukleon.
:::

## Temat 38 Promieniotwórczość i datowanie

### Prawo rozpadu i pomiar aktywności

Po czasie t pozostaje N = N₀·2^{-t/T} nierozpadłych jąder, gdzie T jest okresem połowicznego rozpadu. Aktywność A = (ln 2/T)N wyraża się w bekerelach, przy czym 1 Bq = 1 rozpad/s. Prawo opisuje duże zbiory statystycznie. Rzeczywisty odczyt detektora obejmuje tło i nie rejestruje wszystkich rozpadów. Przyjmij stałą geometrię i odejmij tło w tych samych jednostkach, zanim porównasz liczby zliczeń.

**Przykład.** Licznik rejestruje 260 zliczeń/min przy tle 20 zliczeń/min. Po 12 h wskazuje 80 zliczeń/min. Po odjęciu tła otrzymujesz 240 i 60 zliczeń/min. Spadek do 1/4 oznacza dwa okresy, zatem T_{1/2} = 6 h.

### Datowanie, oddziaływanie i zastosowania

Po ustaniu wymiany węgla z otoczeniem udział ^{14}C w próbce organicznej maleje. Przy idealizacji ze znaną początkową aktywnością właściwą stosunek A/A₀ wyznacza liczbę okresów połowicznego rozpadu. Dla ^{14}C przyjmij około 5730 lat. Rzeczywiste datowanie uwzględnia między innymi zmienność początkowej zawartości ^{14}C i możliwość zanieczyszczenia próbki.

Promieniowanie α ma mały zasięg w materiale i silnie jonizuje wzdłuż krótkiego toru. Promieniowanie β ma pośrednią przenikliwość, a γ może być bardziej przenikliwe i ulega stopniowemu osłabieniu w materiale. Bekerel opisuje aktywność. Grej opisuje pochłoniętą energię przypadającą na kilogram, a siwert uwzględnia w odpowiedniej wielkości skutki biologiczne promieniowania. Jonizacja może uszkadzać cząsteczki w komórce, w tym DNA. Skutki zależą między innymi od dawki, rodzaju promieniowania i napromienionej tkanki. Przykładowe zastosowania to obrazowanie ze znacznikami, radioterapia i datowanie.

:::rysunek fj03-krzywa-rozpadu
Krzywa rozpadu wykładniczego N/N₀ = 2^{-t/T} z zaznaczonymi kolejnymi okresami połowicznego rozpadu (1, 1/2, 1/4, 1/8) i graficznym odczytem t = 2T_{1/2} dla N/N₀ = 1/4. W uproszczonym przykładzie węgla-14 (T_{1/2} ≈ 5730 lat) odpowiada to wiekowi próbki około 11 460 lat.
:::

:::pytanie
Tło licznika wynosi 15 zliczeń/min, a próbka z tłem daje początkowo 95 zliczeń/min. Co pokaże licznik po trzech okresach rozpadu, przy stałej geometrii?
Odpowiedź: (95 − 15)/8 + 15 = 25 zliczeń/min.
:::

## Temat 39 Rozszczepienie, synteza i energia gwiazd

### Reakcja łańcuchowa i reaktor

Rozszczepienie ciężkiego jądra może wytworzyć dwa lżejsze jądra, neutrony oraz energię. Jeżeli średnio jeden neutron z każdego rozszczepienia wywołuje kolejne, proces przebiega ze stałym tempem w uproszczonym modelu. Po przekroczeniu tej wartości tempo rośnie. W reaktorze pręty kontrolne pochłaniają neutrony, moderator w reaktorach termicznych zmniejsza prędkość neutronów, a chłodziwo odbiera ciepło. W elektrowni część energii cieplnej zamienia się w pracę turbiny i energię elektryczną.

Typowym przykładem jest pochłonięcie neutronu przez uran-235. Powstałe wzbudzone jądro może rozpaść się różnymi drogami. Przykładowo bar-141, krypton-92 i trzy neutrony dają razem A = 236 oraz Z = 92, tyle co układ początkowy. Energetyka jądrowa dostarcza stałą moc i ma małą emisję CO₂ podczas wytwarzania energii. Wymaga odprowadzania ciepła również po wyłączeniu reakcji, bezpiecznego postępowania z odpadami i zabezpieczeń na wypadek awarii.

Moc uzyskasz, mnożąc energię reakcji przez liczbę reakcji na sekundę. **Przykład.** Jeżeli jedno rozszczepienie daje 200 MeV, to dostarcza ok. 3,20·10^{-11} J. Przy 10^{19} reakcjach na sekundę moc cieplna wynosi około 3,20·10^8 W. Przy sprawności 35% moc elektryczna wyniesie ok. 1,12·10^8 W.

### Synteza jądrowa i gwiazdy

Gdy lekkie jądra tworzą jądro o większej energii wiązania na nukleon, różnica mas może dać dodatnie Q. Ładunki dodatnie odpychają się elektrycznie. W gorącej plazmie duże prędkości zwiększają szansę zbliżenia, a tunelowanie umożliwia reakcję także przy energiach poniżej klasycznej bariery. Słońce czerpie energię przede wszystkim z łańcucha protonowego. Wypadkowo cztery protony prowadzą do powstania jądra helu, pozytonów, neutrin i uwolnienia energii.

W zrównoważonej gwieździe wytwarzana energia podtrzymuje warunki, w których gradient ciśnienia równoważy grawitację. Gdy zmienia się paliwo oraz struktura wnętrza, zmienia się źródło energii i przebieg ewolucji. W masywnych gwiazdach kolejne etapy syntezy wytwarzają coraz cięższe jądra. Począwszy od okolic grupy żelaza, zwykła synteza coraz cięższych jąder nie jest skutecznym źródłem energii.

Gwiazda podobna do Słońca po fazie czerwonego olbrzyma pozostawia białego karła. W dostatecznie masywnej gwieździe jądro może się zapaść, a zewnętrzne warstwy mogą zostać wyrzucone jako supernowa. Pozostałością, zależnie od masy i przebiegu zjawiska, może być gwiazda neutronowa lub czarna dziura. Horyzont zdarzeń czarnej dziury jest granicą, zza której sygnał świetlny nie dociera do odległego obserwatora.

:::rysunek fj04-energia-gwiazd
Rozszczepienie jądra uranu-235 na bar-141, krypton-92 i trzy neutrony z wydzieleniem ok. 200 MeV energii, wypadkowa synteza czterech protonów w jądro helu-4 (z emisją pozytonów, neutrin i energii Q > 0) oraz dwie ścieżki ewolucji gwiazd: od gwiazdy podobnej do Słońca przez czerwonego olbrzyma do mgławicy planetarnej i białego karła oraz od masywnej gwiazdy przez zapadnięcie jądra (z możliwym wybuchem supernowej) do gwiazdy neutronowej lub czarnej dziury.
:::

:::pytanie
Reaktor dostarcza 900 MW mocy cieplnej przy stałej sprawności 1/3. Ile energii elektrycznej wyprodukuje w 2 h?
Odpowiedź: Moc elektryczna wynosi 300 MW. Energia to 600 MWh, czyli 2,16·10^{12} J.
:::
