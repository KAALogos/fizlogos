## Temat W01 Wielkości, jednostki i wykresy

### Zapis wyniku i kontrola jednostek

Przed podstawieniem zamień wielkości na zgodne jednostki. 1 mm = 10^{-3} m, lecz 1 mm² = 10^{-6} m², ponieważ do kwadratu podnosisz również przelicznik. 1 cm³ = 10^{-6} m³, a 1 m/s = 3,6 km/h. Wielkość złożoną można sprawdzić, wyrażając jej jednostkę za pomocą jednostek podstawowych. Z F = ma wynika 1 N = 1 kg·m/s², a z W = Fs wynika 1 J = 1 kg·m²/s².

Wielkość skalarna ma wartość, a wektor ma także kierunek i zwrot. Dodając wektory w dwóch wymiarach, sumuj osobno rzuty na wybrane osie. Wynik obliczeń zaokrąglaj na końcu. Jeżeli podajesz niepewność, zaokrąglij wynik do tego samego miejsca po przecinku co niepewność.

Oszacowanie rzędu wielkości pomaga wykryć pominięty przelicznik. Przykładowo 2,1 km pokonane w 8,0 min oznacza około 2 000 m w 500 s, czyli kilka metrów na sekundę. Wynik 0,26 m/s wymagałby sprawdzenia zamiany jednostek. Kartę wzorów i Informator CKE znajdziesz w stopce kursu.

### Odczyt i model zależności

Na wykresie y(x) nachylenie siecznej wynosi Δy/Δx, ze znakiem i jednostką. Dla linii prostej jest stałe. Nachylenie stycznej do krzywej opisuje chwilowe tempo zmian. Pole pod wykresem v(t), liczone ze znakiem, daje przemieszczenie. Do obliczenia drogi z tego samego wykresu dodaj wartości bezwzględne pól.

**Przykład.** Położenie wzrosło z 2 m do 14 m między 1 s a 5 s. Zmiana położenia to 12 m, więc średnia prędkość wzdłuż osi wynosi 3 m/s. Przesunięcie początku skali położenia zmieni wartości obu odczytów, ale ich różnica pozostanie taka sama.

:::rysunek w01-ruch-z-danych
Ten sam ruch przedstawiony na wykresie, w tabeli i na osi położenia. Od 1 s do 5 s ciało przemieszcza się z położenia 2 m do położenia 14 m z prędkością +3 m/s. Od 5 s do 9 s cofa się do położenia 6 m z prędkością −2 m/s. Całkowita droga wynosi 12 m + 8 m = 20 m, a przemieszczenie wynosi +4 m.
:::

W całym przedziale 1–9 s średnia szybkość wynosi 20 m/8 s = 2,5 m/s, a średnia prędkość wzdłuż osi to (6 m − 2 m)/8 s = +0,5 m/s. Po zmianie zwrotu droga nadal rośnie, a dodatnie przemieszczenie liczone od punktu startu zaczyna maleć.

:::pytanie
Wykres F(x) ma nachylenie 40 N/m i przechodzi przez początek układu. Ile wynosi siła dla x = 25 cm?
Odpowiedź: 40 N/m·0,25 m = 10 N. Zależność przedstawiona na wykresie jest proporcjonalnością prostą, ponieważ jej wyraz wolny jest zerowy.
:::

## Temat W02 Pomiar, niepewność i wnioskowanie

### Projekt doświadczenia

Pytanie badawcze określa związek między wielkościami. W badaniu zależności oporu od temperatury zmieniasz temperaturę, mierzysz napięcie i prąd, a opór obliczasz z U/I. Zachowaj geometrię próbki i ogranicz zmianę jej temperatury wywołaną samym przepływem prądu. Seria powtórzeń pozwala oszacować rozrzut. Systematyczne przesunięcie wszystkich odczytów sprawdzisz przez kontrolę zera lub pomiar wielkości znanej.

Zapisz w protokole schemat, zakresy przyrządów, jednostki i warunki. Tabelę uporządkuj według wartości zmienianej wielkości. Hipotezę o proporcjonalności porównaj z prostą przechodzącą przez początek układu, uwzględniając niepewności. Model sprawdzony w danym zakresie pozwala interpolować. Ekstrapolacja wymaga dodatkowego uzasadnienia fizycznego.

Na wykresie oznacz każdą oś nazwą lub symbolem wielkości oraz jej jednostką. Dobierz czytelną skalę, nanieś punkty i zaznacz kreskami przedziały niepewności, jeśli je wyznaczono. Linię przedstawiającą model dopasuj do całej serii. Porównując dwa opisy tego samego doświadczenia, zanotuj oddzielnie wyniki pomiarów, warunki badania i wnioski autorów. Sprawdź, czy wniosek dotyczy zakresu, który rzeczywiście zbadano. W doświadczeniach Faradaya z dwiema cewkami wychylenie wskazówki następowało przy zmianie prądu w pierwszej cewce. Z tej obserwacji wynika konieczność zmiany strumienia w tym układzie, co można prześledzić w lekcji o indukcji.

### Niepewność oraz porównanie wyniku z modelem

Podaj sposób ustalenia niepewności, na przykład na podstawie wartości działki elementarnej przyrządu lub zgodnie z opisem producenta. Jeżeli w zadaniu przyjęto metodę skrajnych odczytów, przybliżony środek przedziału wynosi (x_max + x_min)/2, a połowa rozstępu wynosi (x_max − x_min)/2. Średnią arytmetyczną liczysz, dzieląc sumę odczytów przez ich liczbę. Na przykład (10,2 s + 10,4 s + 10,3 s)/3 = 10,3 s. Niepewność średniej oszacuj zgodnie z metodą podaną w zadaniu. Niepewność względna to u(x)/|x|, a procentowa to ten iloraz pomnożony przez 100%.

:::rysunek w02-pomiar-sprezyny
Pomiar wydłużenia sprężyny na podstawie odczytów położenia przed obciążeniem i po obciążeniu. Na wykresie cztery przykładowe punkty mają pionowe kreski niepewności ±0,10 cm. Prosta przedstawiająca model przechodzi przez początek układu współrzędnych i ma nachylenie 2,00 cm/N. Przy każdym obciążeniu wartość modelowa mieści się w przedziale wyznaczonym przez kreskę.
:::

Dla 1,00 N odczytano na tej planszy 1,93 cm. Przedział od 1,83 cm do 2,03 cm obejmuje 2,00 cm przewidywane przez model. W tym przykładzie niepewność oznaczono tylko dla wydłużenia, a niepewność siły pominięto.

**Przykład.** Wynik L = (1,24 ± 0,03) m daje przedział od 1,21 m do 1,27 m. Wartość modelowa 1,26 m mieści się w tym przedziale. W tym porównaniu wynik jest zgodny z modelem w granicach przyjętej niepewności. Takie porównanie nie rozstrzyga, czy inne modele również są zgodne z wynikiem pomiaru.

:::pytanie
W pomiarach prędkości otrzymano (4,0 ± 0,1) m/s. Przyjęty model przewiduje 4,3 m/s. Jaki wniosek uzasadnia porównanie?
Odpowiedź: 4,3 m/s wypada poza przedziałem od 3,9 do 4,1 m/s. W tych warunkach warto sprawdzić przyrząd i założenia modelu.
:::

## Temat MG01 Źródła pola magnetycznego

### Bieguny, przewodnik i Ziemia

Pole magnetyczne opisuje wektor indukcji B w teslach. W wybranym punkcie zwrot B pokrywa się ze zwrotem wskazywanym przez północny koniec swobodnej igły magnetycznej. Na zewnątrz magnesu linie biegną od N do S, a w magnesie wracają od S do N. Rozdzielenie magnesu daje dwa obiekty, z których każdy ma dwa bieguny.

Wokół prostoliniowego przewodnika linie pola tworzą okręgi. Ustaw kciuk prawej dłoni zgodnie z umownie przyjętym zwrotem przepływu prądu, a zgięte palce wskażą zwrot pola. W długiej zwojnicy zgięte palce wskazują zwrot prądu w zwojach, a kciuk wskazuje zwrot pola wewnątrz. Zmiana zwrotu prądu odwraca oba pola. Dla długiego cienkiego przewodnika w próżni B = μ₀I/(2πr); w zadaniach dotyczących kilku przewodników dodawaj wektory pól.

:::rysunek mg01-zrodla-pola szeroki
Pole magnetyczne trzech źródeł. A. Linie pola magnesu biegną na zewnątrz od N po prawej do S po lewej, a wewnątrz od S do N. B. Prąd w przewodniku płynie ku obserwatorowi, a linie pola biegną przeciwnie do ruchu wskazówek zegara. C. Na przedniej stronie zwojnicy prąd płynie w dół, więc pole w środku jest skierowane w prawo. Kropka oznacza zwrot ku obserwatorowi, a krzyżyk — zwrot od obserwatora.
:::

W środku długiej ciasno nawiniętej zwojnicy bez rdzenia B ≈ μ₀(N/l)I, gdzie N/l jest liczbą zwojów na metr. Przy tej samej długości i prądzie dwukrotnie większa liczba zwojów daje dwa razy większą indukcję. **Przykład.** Dla N = 300, l = 0,30 m i I = 2,0 A otrzymujesz B ≈ 4π·10^{-7} T·m/A·1000 m^{-1}·2,0 A ≈ 2,5 mT.

Magnetosfera odchyla wiele naładowanych cząstek wiatru słonecznego. Część cząstek dociera w rejony okołobiegunowe i wzbudza składniki atmosfery, które emitują światło zorzy. Cząstka neutralna nie podlega bezpośrednio sile Lorentza.

### Ferromagnetyki i obserwacja pola

Ferromagnetyk zawiera domeny, czyli obszary o uporządkowanym namagnesowaniu. Pole zewnętrzne może uporządkować więcej domen i wzmocnić pole wewnątrz cewki. Miękkie magnetycznie rdzenie łatwo magnesują się i rozmagnesowują. Materiały na magnesy trwałe zachowują większe namagnesowanie po usunięciu pola zewnętrznego.

**Doświadczenie i oczekiwany obraz.** Na płaskiej kartce nad magnesem opiłki żelaza układają się wzdłuż linii. Ponieważ opiłki pokazują geometrię, zwrot ustal kompasem. Wokół pionowego przewodnika kilka kompasów rozmieszczonych na okręgu pokaże kierunki styczne. Zapisz obserwacje dla obu zwrotów prądu i porównaj z polem Ziemi przy wyłączonym obwodzie.

:::pytanie
Przez dwa równoległe przewodniki płyną prądy o jednakowym natężeniu i zwrocie. Co dzieje się z polami dokładnie w połowie odległości?
Odpowiedź: Wektory indukcji obu pól mają jednakowe wartości i przeciwne zwroty, więc ich suma w tym punkcie jest zerowa. Na każdy przewodnik nadal działa siła związana z polem magnetycznym drugiego przewodnika.
:::

## Temat MG02 Siła Lorentza, przewodnik i silnik

### Siła i tor cząstki

Składowa magnetyczna siły Lorentza ma wartość F = |q|vB sin α, gdzie α jest kątem między v i B. Zwrot siły działającej na ładunek dodatni wyznaczysz za pomocą reguły prawej dłoni dla v × B. Dla ładunku ujemnego odwróć zwrot siły. Jeśli działa też pole elektryczne, dodaj wektor qE. Siła magnetyczna jest prostopadła do v, więc sama nie wykonuje pracy.

W jednorodnym polu, gdy v ⟂ B, siła magnetyczna jest dośrodkowa. Z |q|vB = mv²/r wynika r = mv/(|q|B), a T = 2πm/(|q|B) w modelu nierelatywistycznym. Gdy cząstka wpada do pola pod kątem innym niż prosty składowa równoległa powoduje ruch wzdłuż pola, a prostopadła — ruch po okręgu. Nałożenie tych ruchów daje tor w kształcie helisy. Skok helisy jest iloczynem okresu i składowej równoległej prędkości.

### Przewodnik i ramka

Na prosty odcinek o długości L w jednorodnym polu działa siła F = BIL sin α, gdzie α jest kątem między odcinkiem zorientowanym zgodnie ze zwrotem prądu a polem magnetycznym. Równoległe przewodniki, w których prądy płyną w tym samym kierunku i mają zgodne zwroty, przyciągają się. Przewodniki, w których prądy mają przeciwne zwroty, odpychają się.

W przypadku dwóch długich równoległych przewodników oddalonych od siebie o d pierwszy wytwarza przy drugim pole μ₀I₁/(2πd), prostopadłe do I₂. Wartość siły na jednostkę długości każdego przewodnika wynosi F/L = μ₀I₁I₂/(2πd). Pole jednego przewodu podstawiasz do równania siły działającej na drugi.

Siły działające na przeciwległe boki ramki umieszczonej w polu magnetycznym mogą utworzyć parę sił. Dla N zwojów jej moment wynosi τ = NBIS sin β, gdzie β jest kątem między normalną do płaszczyzny ramki a polem magnetycznym. W prostym silniku prądu stałego komutator odwraca prąd co pół obrotu, podtrzymując ruch obrotowy. Pobierana energia elektryczna umożliwia wykonanie pracy mechanicznej.

:::rysunek mg02-lorentz-silnik szeroki
A. Pole jest skierowane w głąb kartki. Oba ładunki poruszają się początkowo w prawo. Siła działająca na ładunek dodatni jest początkowo skierowana w górę, a na ujemny w dół. B. Pole między biegunami jest skierowane w prawo. Prąd w lewym boku ramki płynie ku obserwatorowi, w prawym od obserwatora. Siła działająca na lewy bok jest skierowana w górę, a na prawy w dół, więc para sił obraca ramkę zgodnie z ruchem wskazówek zegara.
:::

:::pytanie
Proton i elektron wlatują prostopadle do tego samego pola z prędkościami o jednakowych wartościach. Który tor ma większy promień?
Odpowiedź: Proton. Wartości bezwzględne ładunków są równe, więc promień jest proporcjonalny do masy. Znak ładunku odpowiada za przeciwne strony zakrzywiania się torów.
:::

## Temat MG03 Indukcja, prąd przemienny i transformator

### Strumień, reguła Lenza i doświadczenie

Strumień jednorodnego pola przez płaską powierzchnię to Φ = BS cos α, gdzie α jest kątem między B a normalną do powierzchni. Średnia siła elektromotoryczna dla N zwojów wynosi ℰ = −NΔΦ/Δt. Indukcję może wywołać zmiana B, powierzchni objętej polem lub kąta. Elektromotoryczna może wystąpić przy otwartym obwodzie, a prąd wymaga drogi zamkniętej.

Reguła Lenza mówi, że pole indukowanego prądu przeciwdziała zmianie strumienia. Gdy biegun N magnesu zbliża się do cewki, jej bliższa strona staje się biegunem N. Oddalanie tego samego bieguna odwraca zwrot. **Próba.** W układzie cewka–galwanometr porównaj zbliżanie, postój i oddalanie magnesu. Przy tym samym przesunięciu szybszy ruch daje większą średnią wartość SEM w krótszym czasie.

Druga demonstracja wykorzystuje dwie nieruchome cewki. Pierwszą zasil ze źródła niskiego napięcia przez wyłącznik, drugą połącz z galwanometrem. Obserwuj wychylenia przy włączeniu, podczas przepływu prądu o ustalonym natężeniu i przy wyłączeniu. Zmiana prądu w pierwszej cewce zmienia strumień w drugiej, a przeciwne zmiany dają wychylenia w przeciwne strony.

### Prądnica, transformator i fale elektromagnetyczne

Przy równomiernym obrocie ramki w jednorodnym polu Φ zmienia się sinusoidalnie, a wartość bezwzględna SEM osiąga maksimum wtedy, gdy |dΦ/dt| jest największe. Prądnica zamienia pracę mechaniczną na energię elektryczną. Dla przebiegu sinusoidalnego U_sk = U_max/√2 oraz I_sk = I_max/√2. Na oporniku średnia moc wynosi U_sk²/R = I_sk²R. Z częstotliwości wyznaczasz okres T = 1/f. W sieci 50 Hz okres wynosi 20 ms i przebieg zmienia znak co 10 ms.

Transformator idealny spełnia U₂/U₁ = N₂/N₁ i I₂/I₁ = N₁/N₂. Przyjmij wspólny zmienny strumień i pomijalne straty. Prąd o ustalonym natężeniu nie indukuje napięcia po stronie wtórnej. Przy przesyle tej samej mocy podwyższenie napięcia zmniejsza prąd oraz straty I²R w linii.

:::rysunek mg03-indukcja-transformator szeroki
A. Cewka jest po prawej stronie północnego bieguna magnesu. Normalna cewki wskazuje w prawo. Przy obserwacji z prawej strony dodatni zwrot obiegu jest przeciwny do ruchu wskazówek zegara. Zbliżanie zwiększa strumień i daje ujemną SEM, postój daje zerową SEM, a oddalanie zmniejsza strumień i daje dodatnią SEM. B. Zamknięty rdzeń transformatora łączy uzwojenie pierwotne zasilane napięciem przemiennym i uzwojenie wtórne z rezystorem. Strzałki pokazują chwilowy zwrot strumienia.
:::

Zmienne pola elektryczne i magnetyczne mogą rozchodzić się jako fala elektromagnetyczna. W próżni E, B i kierunek propagacji są wzajemnie prostopadłe, a prędkość wynosi c. Od fal radiowych do promieniowania gamma częstotliwość rośnie, a długość fali w próżni maleje.

:::pytanie
W cewce o 100 zwojach strumień magnetyczny przez jeden zwój zmienia się o 0,003 Wb w czasie 0,10 s. Ile wynosi wartość średniej SEM?
Odpowiedź: 100·0,003/0,10 V = 3 V. Znak zależy od wybranej orientacji zwoju i kierunku zmiany strumienia.
:::

## Temat FO01 Rozchodzenie się fal, natężenie i zjawisko Dopplera

### Opis fali i natężenie

Fala przenosi energię. W ośrodku sprężystym elementy ośrodka drgają wokół swoich położeń równowagi. Gdy kierunek drgań jest równoległy do kierunku propagacji, fala jest podłużna. Gdy jest prostopadły, fala jest poprzeczna. W powietrzu dźwięk jest podłużny. W przeciwieństwie do dźwięku światło może rozchodzić się w próżni.

W jednym okresie zaburzenie przebywa jedną długość fali, więc v = λf. Na wykresie y(x) odległość między kolejnymi punktami o tej samej fazie wynosi λ. Na wykresie y(t) w ustalonym miejscu analogiczny odstęp to T. Dla fali harmonicznej w tych samych warunkach I ∝ A². Dla punktowego źródła emitującego równomiernie we wszystkich kierunkach bez pochłaniania I = P/(4πr²), więc amplituda jest odwrotnie proporcjonalna do r.

Powierzchnia falowa łączy punkty w tej samej fazie. Na wodzie widoczne linie grzbietów od punktowego zaburzenia są okręgami. Na przekroju powierzchni falowych dźwięku emitowanego przez źródło punktowe również uzyskujesz okręgi. Kierunek propagacji jest prostopadły do powierzchni falowej w jednorodnym ośrodku.

### Zjawisko Dopplera

W przypadku fal dźwiękowych prędkości mierz względem ośrodka. Dla radialnego zbliżania i nieruchomego obserwatora f' = f·v/(v − v_s). Przemieszczający się obserwator przy nieruchomym źródle spotyka grzbiety częściej, więc f' = f(v + v_o)/v przy zbliżaniu. Przy oddalaniu zmień odpowiedni znak. W tych klasycznych wzorach zakłada się stałą prędkość fali względem ośrodka oraz ruch wzdłuż linii źródło–odbiorca.

:::rysunek fo01-doppler
Czoła fal emitowanych w odstępach czasu równych okresowi T przez źródło w spoczynku i przez źródło biegnące w prawo. Każdy okrąg ma środek tam, gdzie źródło znajdowało się w chwili emisji. W przykładzie źródło pokonuje w jednym okresie jedną trzecią drogi przebytej przez falę. Odstęp przed źródłem wynosi 2/3 długości fali dla źródła w spoczynku, a za źródłem 4/3. Nieruchomy odbiornik przed źródłem rejestruje w tym modelu dwukrotnie wyższą częstotliwość niż odbiornik z tyłu.
:::

Dla światła w próżni stosuj względną prędkość źródła i obserwatora. Przy oddalaniu z prędkością radialną u znacznie mniejszą od c przybliżony względny wzrost długości fali wynosi Δλ/λ ≈ u/c. Np. przesunięcie linii o 0,40 nm ku czerwieni przy λ = 400 nm odpowiada u ≈ 0,001c. Dopplerowski pomiar prędkości gwiazd odróżnia się od interpretacji przesunięcia kosmologicznego dalekich galaktyk.

**Przykład.** Źródło dźwięku o częstotliwości 600 Hz porusza się w stronę nieruchomego mikrofonu z prędkością 20 m/s. Dla dźwięku o prędkości 340 m/s mikrofon odbierze 600·340/320 Hz ≈ 638 Hz. Przy oddalaniu się źródła z taką samą prędkością częstotliwość wyniosłaby 600·340/360 Hz ≈ 567 Hz.

:::pytanie
W odległości 2 m od źródła natężenie wynosi 12 W/m². Ile wyniesie w odległości 6 m przy założeniu modelu idealnej fali kulistej?
Odpowiedź: 12·(2/6)² W/m² ≈ 1,33 W/m². Amplituda spadnie trzykrotnie.
:::

## Temat FO02 Odbicie, załamanie i polaryzacja

### Odbicie, załamanie i światłowód

Kąty mierz względem normalnej do powierzchni. Przy odbiciu kąt odbicia jest równy kątowi padania. Prawo załamania ma postać n₁ sin α = n₂ sin β, a n = c/v. Przy przejściu do ośrodka o większym n promień biegnie bliżej normalnej. Częstotliwość na nieruchomej granicy pozostaje stała. Skoro w drugim ośrodku zmienia się prędkość, zmienia się też długość fali.

Całkowite wewnętrzne odbicie występuje przy przejściu z ośrodka o większym n do ośrodka o mniejszym n i przy kącie większym od kąta granicznego α_g = arcsin(n₂/n₁). Przy α = α_g promień załamany biegnie wzdłuż granicy. Większy współczynnik załamania rdzenia w porównaniu ze współczynnikiem załamania płaszcza pozwala prowadzić światło w światłowodzie.

### Widmo, polaryzatory i obserwacje

W pryzmacie współczynnik załamania zależy od długości fali. W zakresie normalnej dyspersji typowego szkła fiolet odchyla się bardziej niż czerwień. Fala świetlna jest poprzeczna. Kierunek polaryzacji liniowej określa kierunek drgań E. Natężenie światła niespolaryzowanego po przejściu przez idealny polaryzator zmniejsza się o połowę. Po przejściu światła przez pierwszy polaryzator i analizator ustawiony pod kątem θ natężenie wynosi I = I₁ cos²θ. Odbite światło może być częściowo spolaryzowane.

:::rysunek fo02-zalamanie
Załamanie na granicy szkła i powietrza, prowadzenie światła w rdzeniu i działanie polaryzatorów. Promień ze szkła o n = 1,50 padający pod kątem 30° przechodzi do powietrza pod kątem 48,6° od normalnej. Przy kącie granicznym 41,8° promień załamany biegnie wzdłuż granicy. W pokazanym światłowodzie kąt padania na granicę rdzenia i płaszcza wynosi 78°, co przekracza kąt graniczny na tej granicy ośrodków około 76,6°. Jeżeli osie dwóch idealnych polaryzatorów są równoległe, natężenie I₁ za pierwszym polaryzatorem nie zmienia się po przejściu przez drugi, a przy osiach prostopadłych I = 0.
:::

Tęcza główna powstaje, gdy światło słoneczne załamuje się przy wejściu do kropli, odbija wewnątrz i ponownie załamuje przy wyjściu. Dyspersja rozdziela barwy. Błękit nieba wynika z silniejszego rozpraszania krótszych fal w atmosferze, a przy długiej drodze przez powietrze bezpośrednio obserwowane Słońce czerwienieje. Rozpraszanie można uwidocznić, kierując białą wiązkę przez wodę z niewielką ilością mleka i porównując barwę wiązki z boku oraz za naczyniem. To model poglądowy, ponieważ cząstki zawiesiny różnią się od cząsteczek powietrza.

**Próby optyczne.** W bryle o półkolistym przekroju poprowadź wiązkę przez środek krzywizny, aby na zakrzywionej powierzchni kąt padania był zerowy. Na płaskiej powierzchni wyznacz wtedy kąt graniczny, obserwując zanik promienia załamanego. Rozszczepienie obserwuj, kierując światło białe przez pryzmat na ekran. Polaryzację możesz wykazać przez obrót dwóch polaryzatorów względem siebie i zapis zmian jasności. Wiązkę lasera kieruj na ekran z dala od oczu.

:::pytanie
Światło niespolaryzowane pada na dwa idealne polaryzatory. O ile zmniejsza się natężenie po przejściu przez oba polaryzatory, jeśli ich osie różnią się o 60°?
Odpowiedź: I = (I₀/2) cos²60° = I₀/8. Spada o 7/8 wartości początkowej.
:::

## Temat FO03 Dyfrakcja, interferencja i siatka dyfrakcyjna

### Superpozycja i cienkie warstwy

Dyfrakcja jest zauważalna, gdy szerokość szczeliny lub rozmiar przeszkody jest porównywalny z długością fali. Interferencja to przestrzenny rozkład wzmocnień i wygaszeń po nałożeniu fal. Obraz interferencyjny jest trwały w przypadku źródeł spójnych, czyli o stałej różnicy faz. Dla dwóch źródeł drgających zgodnie w fazie wzmacnianie występuje przy Δr = mλ, a wygaszanie przy Δr = (m + 1/2)λ. Pełne wygaszenie wymaga równych amplitud.

W cienkiej warstwie porównujesz także zmiany fazy przy odbiciu. Przy padaniu prostopadłym różnica dróg optycznych dwóch odbitych wiązek wynosi 2nd. Jeżeli tylko jedno z odbić zachodzi na granicy z ośrodkiem o większym n, powoduje ono dodatkową zmianę fazy π. Wtedy maksimum odbicia odpowiada 2nd = (m + 1/2)λ₀, gdzie λ₀ oznacza długość fali w próżni. Warunek odwraca się, jeśli taki skok fazy występuje w obu wiązkach lub nie występuje w żadnej z nich. Zależność od λ wyjaśnia barwy cienkich warstw.

### Dwie szczeliny, siatka i pomiar długości fali

Przy padaniu prostopadłym położenia głównych maksimów siatki opisuje warunek d sin θ = mλ. Symbol d oznacza okres siatki. Jeżeli podano 500 rys/mm, d = (1/500) mm = 2 μm. Dopuszczalne rzędy spełniają |mλ/d| ≤ 1. Na płaskim ekranie oddalonym o L dla punktu oddalonego o y od osi zachodzi zależność tan θ = y/L. Dla małych kątów sin θ ≈ tan θ. Przy dużych kątach użyj sin θ = y/√(L² + y²).

:::rysunek fo03-interferencja
Interferencja za dwiema szczelinami i rzędy siatki dyfrakcyjnej. Fale przebywające drogi r₁ i r₂ nakładają się na ekranie w punkcie P, gdzie w przykładzie Δr = λ. Jasny prążek w P odpowiada maksimum wykresu natężenia. Profil natężenia dla dwóch wąskich szczelin przedstawiono w przybliżeniu dla małych kątów z pominięciem obwiedni. Przy λ/d = 0,40 siatka daje maksima rzędów 0, ±1 i ±2. Rząd trzeci dawałby wartość |sin θ| = 1,20.
:::

**Porównanie doświadczeń.** Jedna szczelina daje widoczne ugięcie, a rozmieszczenie prążków dla dwóch szczelin wynika z różnicy dróg oraz obwiedni pojedynczej szczeliny. W doświadczeniu z siatką dyfrakcyjną skieruj wiązkę prostopadle do siatki i mierz maksima tego samego rzędu po obu stronach osi, aby ograniczyć błąd ustalenia środka. Laser daje wiązkę o dużej spójności i małym rozrzucie długości fal. Przy świetle białym w bocznych rzędach światło rozszczepia się na poszczególne barwy.

:::pytanie
Co dzieje się z odstępem prążków w doświadczeniu z dwiema szczelinami, gdy przy małych kątach podwoisz odległość ekranu od szczelin?
Odpowiedź: Odstęp się podwaja. Przybliżenie y_m ≈ Lmλ/d daje Δy ≈ Lλ/d.
:::

## Temat FO04 Soczewki i obrazy

### Model cienkiej soczewki

Przyjmij konwencję, w której f > 0 dla soczewki skupiającej, f < 0 dla rozpraszającej, x > 0 dla rzeczywistego przedmiotu, y > 0 dla rzeczywistego obrazu, a y < 0 dla pozornego. Równanie ma postać 1/f = 1/x + 1/y. Powiększenie liniowe ze znakiem m = −y/x. Znak minus oznacza obraz odwrócony, a |m| jest stosunkiem rozmiarów.

Dla soczewki skupiającej promień biegnący równolegle do osi po przejściu przez soczewkę biegnie przez ognisko obrazowe, a promień blisko środka optycznego biegnie w modelu bez odchylenia. W przypadku soczewki rozpraszającej przedłużenia promieni poprowadzone wstecz wyznaczają położenie obrazu pozornego. Rzeczywisty obraz można zarejestrować na ekranie. Pozorny można obserwować z odpowiedniej strony soczewki bez ekranu.

### Konstrukcja obrazu i pomiar ogniskowej

Gdy x > 2f, soczewka skupiająca tworzy obraz rzeczywisty, pomniejszony i odwrócony. Gdy f < x < 2f, obraz jest rzeczywisty, powiększony i odwrócony. Przy x = f promienie od punktu przedmiotu wychodzą równolegle. Gdy 0 < x < f, obraz jest pozorny, prosty i powiększony. Dla rzeczywistego przedmiotu soczewka rozpraszająca daje obraz pozorny, prosty i pomniejszony.

:::rysunek fo04-soczewka
Dwa układy z soczewką skupiającą o ogniskowej 12 cm. Przy odległości przedmiotu 18 cm promienie przecinają się 36 cm za soczewką, na ekranie. Obraz jest odwrócony i jest dwukrotnie wyższy od przedmiotu. Gdy przedmiot stoi 6 cm przed soczewką, za soczewką promienie się rozchodzą. Ich kreskowane przedłużenia przecinają się 12 cm przed soczewką. Obraz jest prosty i dwukrotnie wyższy. W obu układach promień przechodzący przez środek soczewki biegnie po prostej.
:::

W obu panelach s to położenie wzdłuż osi, liczone od soczewki i rosnące w prawo. Odległość przedmiotu x z równania soczewki jest dodatnia, więc dla przedmiotu po lewej x = −s. Kreskowane odcinki pokazują, skąd pozornie wychodzą promienie.

Dla zwykłej dwuwypukłej soczewki w powietrzu większa krzywizna powierzchni oznacza większą zdolność skupiającą i krótszą ogniskową. Przy tej samej geometrii większa różnica współczynników załamania materiału soczewki i ośrodka również zwiększa zdolność skupiającą. Zanurzenie typowej szklanej soczewki w wodzie zmniejsza tę różnicę i wydłuża jej ogniskową.

**Pomiar.** Ustaw podświetlony przedmiot, soczewkę i ekran wzdłuż osi. Przesuwaj ekran do uzyskania ostrego obrazu, zmierz x oraz y od płaszczyzny soczewki i oblicz f = xy/(x + y). Powtórz dla kilku położeń. Dla odległego przedmiotu x jest dużo większe od f, a wtedy y ≈ f. Zdolność skupiająca D = 1/f w m^{-1}, czyli w dioptriach.

:::pytanie
Soczewka skupiająca ma f = 12 cm, a przedmiot jest 18 cm przed nią. Gdzie umieścisz ekran?
Odpowiedź: 1/y = 1/12 − 1/18 = 1/36 w cm^{-1}. Ekran powinien stać 36 cm za soczewką. Obraz ma m = −2.
:::

## Temat FA01 Fotony, promieniowanie cieplne i widmo wodoru

### Energia i pęd światła

Pojedynczy foton ma energię E = hf = hc/λ₀ i pęd p = E/c = h/λ₀. W próżni wszystkie fotony poruszają się z prędkością c. Zwiększenie mocy monochromatycznej wiązki bez zmiany barwy zwiększa liczbę fotonów przechodzących w jednostce czasu. Przy 1 eV ≈ 1,602·10^{-19} J można korzystać z hc ≈ 1240 eV·nm.

Rozgrzane ciała emitują promieniowanie cieplne. Widmo ciała doskonale czarnego jest ciągłe. Prawo Wiena λ_max T ≈ 2,90·10^{-3} m·K mówi, że wraz ze wzrostem temperatury maksimum widma przedstawionego w funkcji długości fali przesuwa się ku krótszym falom. Moc wypromieniowana przez powierzchnię idealnego ciała czarnego rośnie jak T⁴ przy tej samej powierzchni.

### Poziomy energetyczne i serie

W atomie wodoru E_n = −13,6 eV/n² przy zerze energii odpowiadającym progowi jonizacji ze stanu spoczynkowego. Przy przejściu z wyższego poziomu na niższy atom emituje foton o energii równej różnicy energii tych poziomów, pomijając odrzut. Przy pochłonięciu fotonu energia i pęd przechodzą do atomu. Przy emisji odrzucony atom ma pęd przeciwny do pędu fotonu. W dokładnym bilansie uwolnioniona energia jest sumą energii fotonu i energii odrzutu.

Serie widmowe wodoru wyróżnia się na podstawie poziomu energetycznego, na którym kończy się przejście elektronu: Lymana n = 1, Balmera n = 2, Paschena n = 3. **Przykład.** Przejście 3 → 2 daje ΔE = 13,6(1/4 − 1/9) eV ≈ 1,89 eV, a λ ≈ 656 nm. Przy użyciu spektroskopu można odróżnić jasne linie rozrzedzonego gazu od widma ciągłego rozgrzanego ciała. Gdy światło o widmie ciągłym przejdzie przez chłodniejszy gaz, ciemne linie pojawiają się przy długościach fal pochłanianych przez gaz.

:::rysunek fa01-widmo-wodoru
Poziomy wodoru od −4 eV do progu jonizacji i trzy linie serii Balmera. Strzałki łączą poziomy 3, 4 i 5 z poziomem 2. Odpowiadają im linie około 656 nm, 486 nm i 434 nm, zaznaczone na wspólnej skali długości fal. Największemu spadkowi energii w tym zestawie odpowiada najkrótsza fala, emitowana przy przejściu 5 → 2.
:::

:::pytanie
Ile energii potrzeba co najmniej, aby zjonizować atom wodoru znajdujący się na poziomie n = 2, pomijając odrzut?
Odpowiedź: 0 − (−13,6/4) eV = 3,4 eV.
:::

## Temat FA02 Fotoefekt i fale materii

### Bilans w zjawisku fotoelektrycznym

W zewnętrznym fotoefekcie foton przekazuje energię elektronowi. Dla najszybszych elektronów E_k,max = hf − W, gdzie W to praca wyjścia. Częstotliwość progowa f₀ = W/h. Poniżej progu w zwykłym jednofotonowym fotoefekcie emisji nie uzyskasz przez zwiększenie natężenia. Powyżej progu większe natężenie zwiększa liczbę wybijanych elektronów przy niezmienionej geometrii układu i pozostałych warunkach.

Przy napięciu hamowania o wartości U_h fotoprąd zanika, gdy eU_h = E_k,max. Nachylenie wykresu U_h(f) wynosi h/e. Zmiana materiału zmienia W i przesuwa częstotliwość progową. Fotojonizacja gazu jest możliwa, gdy energia pojedynczego fotonu wystarcza do jonizacji i nadania produktom energii kinetycznej.

### Dualizm i długość fali de Broglie’a

Dyfrakcja i interferencja ujawniają falowe własności promieniowania, a fotoefekt ujawnia kwantowanie przekazywanej energii. Również cząstce materialnej o pędzie p przypisuje się długość fali λ = h/p. Dla wolnego elektronu przyspieszonego ze stanu spoczynku napięciem o wartości U mamy eU = p²/(2m_e), więc λ = h/√(2m_e eU). Przy prędkościach relatywistycznych nadal obowiązuje λ = h/p, przy czym p oznacza pęd relatywistyczny.

**Przykład.** Pomijając efekty relatywistyczne, podwyższenie napięcia przyspieszającego elektrony z 100 V do 400 V podwaja ich pęd i zmniejsza ich długość fali dwukrotnie. Dyfrakcja wiązki elektronów na krysztale pozwala tę zmianę obserwować.

:::rysunek fa02-fotoefekt
Fotoemisja z katody, wykres zależności energii kinetycznej od częstotliwości i model rejestracji elektronów w doświadczeniu interferencyjnym. Na wykresie dla pracy wyjścia 2,20 eV częstotliwość progowa wynosi około 5,32·10^{14} Hz. Powyżej progu wykres jest prostą o nachyleniu h. Na ekranie w modelu interferencji każde trafienie jest punktem, a punkty gromadzą się w pasach odpowiadających maksimom.
:::

**Odczyt wykresu.** Dla f = 8,0·10^{14} Hz energia fotonu wynosi około 3,31 eV. Po odjęciu pracy wyjścia 2,20 eV otrzymujesz E_k,max ≈ 1,11 eV. Wartość napięcia hamowania wynosi zatem około 1,11 V.

:::pytanie
Metal ma pracę wyjścia 2,2 eV. Oświetlasz go światłem złożonym z fotonów o energii 3,1 eV. Jakie jest napięcie hamowania?
Odpowiedź: Elektrony mają maksymalnie 0,9 eV energii kinetycznej, więc wartość napięcia hamowania wynosi 0,9 V.
:::

## Temat FJ01 Szczególna teoria względności i bilans energii

### Czas własny, długość własna i prędkości

Prawa fizyki mają tę samą postać w układach inercjalnych, a prędkość światła w próżni jest taka sama dla każdego obserwatora inercjalnego. Dla prędkości v względem obserwatora γ = 1/√(1 − v²/c²). Czas własny Δτ mierzy zegar obecny przy obu zdarzeniach. W układzie, w którym ten zegar się porusza, odstęp czasu wynosi Δt = γΔτ. Długość własna L₀ jest mierzona w układzie spoczynkowym obiektu. Gdy obiekt porusza się wzdłuż swojej osi podłużnej, obserwator mierzy równocześnie położenia obu jego końców i otrzymuje L = L₀/γ. Równoczesność zdarzeń w różnych miejscach zależy od układu odniesienia.

Przy złożeniu prędkości wzdłuż jednej osi u = (u' + v)/(1 + u'v/c²). Przy małych prędkościach wzór sprowadza się w przybliżeniu do zwykłego dodawania prędkości. Dla u' = c wynik wynosi c. **Przykład.** Dla v = 0,8c otrzymujesz γ = 5/3. Odstęp czasu 6,0 μs zmierzony przez zegar pokładowy odpowiada 10,0 μs w układzie obserwatora, wobec którego zegar się porusza.

:::rysunek fj01-zegar-swietlny
Zegar świetlny dla v = 0,8c (γ = 5/3) oraz bilans energii elektronu. W części (a) w układzie zegara impuls przebywa pionowo drogę 2h w czasie własnym Δτ = 2h/c (przykład: 6,0 μs). W części (b) w układzie obserwatora zegar porusza się w prawo, więc między tymi samymi trzema zdarzeniami światło biegnie ukośnie drogą (10/3)h w czasie Δt = γΔτ = (5/3)Δτ (przykład: 10,0 μs). W części (c) osobno przedstawiony trójkąt prostokątny o bokach h, (4/3)h i (5/3)h oraz pasek bilansu energii elektronu: spoczynkowa E₀ = 511 keV, kinetyczna E_k ≈ 341 keV i całkowita E ≈ 852 keV.
:::

### Energia spoczynkowa, tworzenie i anihilacja par

Cząstka o masie spoczynkowej m ma energię E₀ = mc². Gdy porusza się z prędkością v, energia całkowita to E = γmc², pęd p = γmv i E² = (pc)² + (mc²)². Energia kinetyczna wynosi E − mc². Prędkość c wyznacza granicę przekazywania energii i informacji. W przypadku cząstki o niezerowej masie spoczynkowej, przy v zbliżającym się do c, γ i potrzebna energia rosną bez ograniczenia.

Pojedynczy foton w próżni nie może sam przekształcić się w parę elektron–pozyton, gdyż nie da się jednocześnie zachować energii i pędu. Pole jądra umożliwia przejęcie pędu przez jądro. Na same energie spoczynkowe pary potrzeba 2m_ec² = 1,022 MeV. W rzeczywistym bilansie trzeba uwzględnić też odrzut. Suma ładunków elektronu i pozytonu wynosi zero, zgodnie z zerowym ładunkiem fotonu.

Przy anihilacji elektronu i pozytonu początkowo w spoczynku dwa fotony mogą polecieć w przeciwne strony. Energia każdego wynosi 511 keV. W przypadku ruchu pary obserwowane energie i kierunki mogą być inne, zgodnie z zachowaniem czteropędu.

:::pytanie
Pręt o długości własnej 15 m porusza się wzdłuż osi z prędkością 0,8c. Jaką długość mierzy obserwator pozostający w spoczynku względem toru?
Odpowiedź: 15 m/(5/3) = 9 m. Położenia obu końców trzeba odczytać jednocześnie w układzie obserwatora.
:::

## Temat FJ02 Nuklidy, rozpady i energia wiązania

### Zapis i bilans przemiany

Nuklid opisują liczba masowa A, liczba protonów Z i symbol pierwiastka. Liczba neutronów wynosi A − Z. Izotopy mają to samo Z i różne A. W rozpadzie α jądro emituje ^{4}He, więc A maleje o 4, a Z o 2. W rozpadzie β⁻ neutron przekształca się w proton, elektron i antyneutrino elektronowe. A pozostaje stałe, Z rośnie o 1. W rozpadzie β⁺ proton w jądrze przechodzi w neutron z emisją pozytonu i neutrina elektronowego. Z maleje o 1. W przejściu γ jądro emituje foton bez zmiany A i Z.

W reakcji kontroluj sumy A i ładunków oraz zachowanie energii i pędu. **Przykład.** ^{238}U (Z = 92) po rozpadzie α daje ^{234}Th (Z = 90) i ^{4}He (Z = 2). Suma liczb masowych wynosi 238, a suma liczb atomowych — 92.

### Deficyt masy, energia wiązania i bilans Q

Masa jądra jest mniejsza od sumy mas jego swobodnych nukleonów. Deficyt Δm = Zm_p + (A − Z)m_n − m_j odpowiada energii wiązania E_w = Δmc². Jeżeli używasz mas atomowych zamiast jądrowych, konsekwentnie uwzględniaj elektrony w bilansie. W przybliżeniu dla neutralnego atomu można zastąpić m_p masą atomu wodoru i m_j masą atomową, pomijając różnice energii wiązania elektronów. Do przeliczenia jednostek użyj 1 u·c² ≈ 931,5 MeV.

Energia reakcji Q wynika z różnicy sum mas spoczynkowych substratów i produktów. Q > 0 oznacza możliwość uwolnienia tej energii w postaci energii kinetycznej i promieniowania. Dla Q < 0 potrzebny jest dopływ energii; próg może przewyższać |Q| ze względu na zachowanie pędu. Energia wiązania na nukleon pozwala porównać, jak mocno są związane różne jądra.

:::rysunek fj02-nuklidy
Zapis nuklidu z liczbą masową A i atomową Z, bilans przemian α (A−4, Z−2), β⁻ (A bez zmiany, Z+1) oraz emisji γ (A i Z bez zmiany), a poniżej krzywa energii wiązania na nukleon według danych AME2020 z lokalnym maksimum dla helu-4 i maksimum w okolicach żelaza-56 i niklu-62 (~8,8 MeV).
:::

:::pytanie
Deficyt masy jądra o A = 4 wynosi 0,030 u. Ile wynosi energia wiązania w przeliczeniu na nukleon?
Odpowiedź: 0,030·931,5 MeV / 4 ≈ 6,99 MeV na nukleon.
:::

## Temat FJ03 Promieniotwórczość i datowanie

### Prawo rozpadu i pomiar aktywności

Po czasie t pozostaje N = N₀·2^{-t/T} nierozpadłych jąder, gdzie T jest okresem połowicznego rozpadu. Aktywność A = (ln 2/T)N wyraża się w bekerelach, przy czym 1 Bq = 1 rozpad/s. Prawo ma charakter statystyczny i opisuje duże zbiory jąder. Rzeczywisty odczyt detektora obejmuje tło i nie rejestruje wszystkich rozpadów. Zachowaj stałą geometrię układu pomiarowego i odejmij wynik pomiaru tła wyrażony w tych samych jednostkach, zanim porównasz liczby zliczeń.

**Przykład.** Licznik rejestruje 260 zliczeń/min przy tle 20 zliczeń/min. Po 12 h wskazuje 80 zliczeń/min. Po odjęciu tła otrzymujesz 240 i 60 zliczeń/min. Spadek do 1/4 oznacza dwa okresy, zatem T_{1/2} = 6 h.

### Datowanie, oddziaływanie i zastosowania

Po ustaniu wymiany węgla z otoczeniem udział ^{14}C w próbce organicznej maleje. W uproszczonym modelu, w którym początkowa aktywność właściwa jest znana stosunek A/A₀ wyznacza liczbę okresów połowicznego rozpadu. Dla ^{14}C przyjmij około 5730 lat. Rzeczywiste datowanie uwzględnia między innymi zmienność początkowej zawartości ^{14}C i możliwość zanieczyszczenia próbki.

Promieniowanie α ma mały zasięg w materiale i silnie jonizuje wzdłuż krótkiego toru. Promieniowanie β charakteryzuje się umiarkowaną przenikliwością, a γ może być bardziej przenikliwe i ulega stopniowemu osłabieniu w materiale. Bekerel jest jednostką aktywności promieniotwórczej. Grej jest jednostką dawki pochłoniętej, czyli energii przypadającej na kilogram, a siwert jest jednostką wielkości uwzględniających skutki biologiczne promieniowania. Jonizacja może uszkadzać cząsteczki w komórce, w tym DNA. Skutki zależą między innymi od dawki, rodzaju promieniowania i napromienionej tkanki. Przykładowe zastosowania to obrazowanie ze znacznikami, radioterapia i datowanie.

:::rysunek fj03-krzywa-rozpadu
Krzywa rozpadu wykładniczego N/N₀ = 2^{-t/T} z zaznaczonymi kolejnymi okresami połowicznego rozpadu (1, 1/2, 1/4, 1/8) i graficznym odczytem t = 2T_{1/2} dla N/N₀ = 1/4. W uproszczonym przykładzie węgla-14 (T_{1/2} ≈ 5730 lat) odpowiada to wiekowi próbki około 11 460 lat.
:::

:::pytanie
Tło licznika wynosi 15 zliczeń/min, a początkowy odczyt dla próbki wraz z tłem wynosi 95 zliczeń/min. Co pokaże licznik po trzech okresach połowicznego rozpadu przy stałej geometrii układu pomiarowego?
Odpowiedź: (95 − 15)/8 + 15 = 25 zliczeń/min.
:::

## Temat FJ04 Rozszczepienie, synteza i energia gwiazd

### Reakcja łańcuchowa i reaktor

Rozszczepienie ciężkiego jądra może wytworzyć dwa lżejsze jądra, neutrony oraz energię. Jeżeli średnio jeden neutron z każdego rozszczepienia wywołuje kolejne, proces przebiega w stałym tempie w uproszczonym modelu. Po przekroczeniu tej wartości tempo rośnie. W reaktorze pręty kontrolne pochłaniają neutrony, moderator w reaktorach termicznych zmniejsza prędkość neutronów, a chłodziwo odbiera ciepło. W elektrowni część energii cieplnej zamienia się w pracę turbiny i energię elektryczną.

Typowym przykładem jest pochłonięcie neutronu przez uran-235. Powstałe wzbudzone jądro może ulec rozszczepieniu na różne sposoby. Przykładowo bar-141, krypton-92 i trzy neutrony dają razem A = 236 oraz Z = 92, czyli tyle samo, ile w układzie początkowym. Energetyka jądrowa dostarcza stałą moc i ma małą emisję CO₂ podczas wytwarzania energii. Wymaga odprowadzania ciepła również po wyłączeniu reakcji, bezpiecznego postępowania z odpadami i zabezpieczeń na wypadek awarii.

Moc obliczysz, mnożąc energię reakcji przez liczbę reakcji na sekundę. **Przykład.** Jeżeli jedno rozszczepienie daje 200 MeV, to dostarcza ok. 3,20·10^{-11} J. Przy 10^{19} reakcjach na sekundę moc cieplna wynosi około 3,20·10^8 W. Przy sprawności 35% moc elektryczna wyniesie ok. 1,12·10^8 W.

### Synteza jądrowa i gwiazdy

Gdy lekkie jądra tworzą jądro o większej energii wiązania na nukleon, różnicy mas może odpowiadać dodatnia wartość Q. Ładunki dodatnie odpychają się elektrycznie. W gorącej plazmie duże prędkości zwiększają szansę zbliżenia, a tunelowanie umożliwia reakcję także przy energiach poniżej klasycznej bariery. Słońce czerpie energię przede wszystkim z cyklu protonowo-protonowego. W wyniku całego cyklu z czterech protonów powstają jądra helu, pozytonów, neutrin i uwolnienia energii.

W gwieździe pozostającej w równowadze wytwarzana energia podtrzymuje warunki, w których gradient ciśnienia równoważy grawitację. Gdy zmienia się paliwo oraz struktura wnętrza, zmienia się źródło energii i przebieg ewolucji. W masywnych gwiazdach kolejne etapy syntezy wytwarzają coraz cięższe jądra. W przypadku jąder z grupy żelaza i cięższych, zwykła synteza coraz cięższych jąder nie jest skutecznym źródłem energii.

Gwiazda podobna do Słońca po fazie czerwonego olbrzyma pozostawia białego karła. W dostatecznie masywnej gwieździe jądro może ulec zapadnięciu grawitacyjnemu, a zewnętrzne warstwy mogą zostać wyrzucone podczas wybuchu supernowej. Pozostałością, zależnie od masy i przebiegu zjawiska, może być gwiazda neutronowa lub czarna dziura. Horyzont zdarzeń czarnej dziury jest granicą, zza której sygnał świetlny nie dociera do odległego obserwatora.

:::rysunek fj04-energia-gwiazd
Rozszczepienie jądra uranu-235 na bar-141, krypton-92 i trzy neutrony z wydzieleniem ok. 200 MeV energii, sumaryczna reakcja syntezy czterech protonów w jądro helu-4 (z emisją pozytonów, neutrin i energii Q > 0) oraz dwa przebiegi ewolucji gwiazd: od gwiazdy podobnej do Słońca przez czerwonego olbrzyma do mgławicy planetarnej i białego karła oraz od masywnej gwiazdy przez zapadnięcie jądra (z możliwym wybuchem supernowej) do gwiazdy neutronowej lub czarnej dziury.
:::

:::pytanie
Reaktor dostarcza 900 MW mocy cieplnej przy stałej sprawności 1/3. Ile energii elektrycznej wyprodukuje w 2 h?
Odpowiedź: Moc elektryczna wynosi 300 MW. Energia to 600 MWh, czyli 2,16·10^{12} J.
:::

## Temat P4 Opór przewodnika

### Opór właściwy i wymiary przewodnika

Dla jednorodnego przewodnika o długości l, polu przekroju poprzecznego S i oporze właściwym ρ opór elektryczny wyraża się wzorem **R = ρl/S**. Opór właściwy jest cechą materiału (jednostka: Ω·m) i zależy od temperatury. Dla drutu o przekroju kołowym S = πr^{2} = πd^{2}/4, więc po podstawieniu dostajesz **R = 4ρl/(πd^{2})**. W połączeniu z prawem Ohma (R = U/I) pozwala to wyznaczać ρ na podstawie pomiarów napięcia, natężenia i geometrii próbki.

Zwróć uwagę na dwa częste przypadki zmiany kształtu:

- **Stała objętość (przeciąganie drutu):** gdy rozciągasz drut k razy, jego długość rośnie (l' = kl), a przekrój maleje (S' = S/k), bo V = l·S = const. Opór rośnie więc **k^{2} razy**: R' = k^{2}R.
- **Niezmienny obszar przepływu prądu:** jeżeli materiał zostaje przeformowany, ale prąd nadal płynie tylko przez ten sam przekrój S między okładkami lub stykami, zmiana długości l zmienia opór tylko proporcjonalnie do l.

W zadaniach z jednorodnym drutem oporowym o stałym ρ i S opór odcinka jest wprost proporcjonalny do jego długości: R_1/R_2 = l_1/l_2. Z tego korzysta się m.in. w mostku oporowym z drutem i suwakiem.

### Zależność oporu od temperatury

W **metalu** liczba swobodnych elektronów praktycznie nie rośnie przy ogrzewaniu, natomiast silniejsze drgania sieci krystalicznej utrudniają ich ruch. Dlatego opór metalu rośnie w przybliżeniu liniowo: **R(T) = R_0(1 + αΔT)**, gdzie α > 0 jest temperaturowym współczynnikiem oporu (jednostka: K^{-1} lub 1/°C), a ΔT = T − T_0. Wartość R_0 odnosi się do wybranej temperatury odniesienia T_0 (często 0 °C). Jeżeli zmienisz temperaturę odniesienia z T_0 na T_1 przy idealnie liniowej zależności, nowy współczynnik wynosi α_1 = α_0/(1 + α_0(T_1 − T_0)).

W **półprzewodniku samoistnym** i **termistorze NTC** wzrost temperatury uwalnia znacznie więcej nośników ładunku (elektronów i dziur). W zakresie typowych pomiarów ten efekt przeważa nad drganiami sieci, więc opór **maleje** wraz ze wzrostem temperatury (ujemny współczynnik temperaturowy).

W doświadczeniu wyznaczania zależności R(T) przez badaną próbkę przepuszcza się **mały prąd pomiarowy**. Zbyt duże natężenie powodowałoby wydzielanie ciepła (P = I^{2}R) i podnoszenie temperatury elementu powyżej temperatury kąpieli wodnej lub otoczenia. Opór w 0 °C można odczytać przez przedłużenie prostej R(t) do osi pionowej (ekstrapolacja), a brakującą wartość między punktami pomiarowymi wyznaczyć przez **interpolację liniową**.

**Przykład.** Drut miedziany (ρ = 1,7·10^{-8} Ω·m) o długości l = 10 m ma opór R = 4,0 Ω. Pole przekroju wynosi S = ρl/R = 4,25·10^{-8} m^{2}. Stąd promień r = √(S/π) ≈ 1,16·10^{-4} m, a średnica d = 2r ≈ 2,33·10^{-4} m (ok. 0,23 mm).

:::rysunek p4-opor-przewodnika
Dwa panele. Po lewej porównanie oporu przewodników z tego samego materiału: bazowy (l, S) ma opór R_0, przewodnik 2 razy dłuższy (2l, S) ma opór 2R_0, a przewodnik o 2 razy większym polu przekroju (l, 2S) ma opór R_0/2; dopisek przypomina, że 2 razy większa średnica daje pole 4S i opór R_0/4. Po prawej jakościowy wykres R(T): liniowy wzrost dla metalu (α > 0) oraz malejąca krzywa dla termistora NTC/półprzewodnika (α < 0).
:::

### Podsumowanie wzorów

| Wielkość / prawo | Wzór | Jednostka / uwaga |
| --- | --- | --- |
| Opór przewodnika | R = ρl/S | Ω; ρ w Ω·m |
| Przekrój kołowy | S = πr^{2} = πd^{2}/4 | m^{2}; R = 4ρl/(πd^{2}) |
| Przeciąganie (V = const) | l' = kl, S' = S/k ⇒ R' = k^{2}R | tylko gdy cały przekrój przewodzi |
| Opór metalu w funkcji T | R(T) = R_0(1 + αΔT) | α w K^{-1}; R_0 w temperaturze T_0 |

:::pytanie
Jednorodny drut oporowy przeciągnięto równomiernie tak, że jego długość wzrosła 3 razy (objętość i opór właściwy nie uległy zmianie). Ile razy zmienił się opór drutu?
Odpowiedź: Opór wzrósł 9 razy. Ponieważ V = l·S = const, przy l' = 3l pole przekroju maleje 3 razy (S' = S/3), więc R' = ρ(3l)/(S/3) = 9ρl/S = 9R.
:::

## Temat P5 Pomiary elektryczne

### Mierniki i wybór układu pomiaru oporu

W obwodzie elektrycznym **amperomierz** włączamy **szeregowo** z badanym elementem, dlatego jego opór wewnętrzny powinien być jak najmniejszy (**R_A ≪ R**), aby nie zmniejszał istotnie prądu i nie zafałszowywał bilansu napięć. **Woltomierz** włączamy **równolegle** do odcinka, którego napięcie mierzymy, dlatego powinien mieć jak największy opór wewnętrzny (**R_V ≫ R**), aby pobierał pomijalnie mały prąd. W idealnym modelu R_A = 0 i R_V = ∞.

Rzeczywiste mierniki zaburzają układ, dlatego przy wyznaczaniu oporu R = U/I dobiera się jeden z dwóch układów:

- **Mały opór (R ≪ R_V) — poprawny pomiar napięcia:** woltomierz podłączamy bezpośrednio do badanego opornika R. Mierzone napięcie dotyczy wyłącznie R (bez spadku napięcia na amperomierzu). Ponieważ R ≪ R_V, prąd uciekający przez woltomierz jest zaniedbywalnie mały.
- **Duży opór (R ≫ R_A) — poprawny pomiar natężenia:** woltomierz włączamy razem z amperomierzem (na parze A + R). Amperomierz mierzy wówczas dokładnie prąd płynący przez R, a mały spadek napięcia U_A = I·R_A na amperomierzu jest zaniedbywalnie mały względem U_R.

Jeżeli dwa rzeczywiste mierniki połączysz szeregowo ze źródłem napięcia, prąd ogranicza ogromny opór woltomierza; iloraz wskazań U/I daje wówczas przybliżoną wartość oporu wewnętrznego woltomierza R_V. Gdy łączysz identyczne mierniki szeregowo lub równolegle, korzystasz ze zwykłych praw Kirchhoffa (np. dwa takie same woltomierze szeregowo dzielą napięcie po połowie).

### Wykres U(I) i niepewność pomiarowa

Aby wyznaczyć opór elementu liniowego z serii pomiarów, nanieś punkty na wykres U(I) wraz z odcinkami niepewności ±ΔI oraz ±ΔU, a następnie dopasuj prostą (dla opornika spełniającego prawo Ohma przechodzącą przez początek układu). Opór wyznacz jako nachylenie **R = ΔU/ΔI**, odczytując dwa odległe punkty **bezpośrednio z dopasowanej prostej** — nie z pojedynczych, surowych pomiarów z tabeli. Przy wyznaczaniu mocy żarówki lub opornika korzystasz z P = U·I.

Niepewność wyniku wyznaczonego pośrednio (np. R = U/I lub P = U·I) można oszacować **metodą wartości skrajnych**: obliczasz wartość największą i najmniejszą w granicach niepewności pomiarów, a jako niepewność przyjmujesz połowę ich rozstępu (lub większą z różnic względem wartości środkowej):

- R_{max} = (U + ΔU)/(I − ΔI), R_{min} = (U − ΔU)/(I + ΔI), ΔR ≈ (R_{max} − R_{min})/2.
- P_{max} = (U + ΔU)(I + ΔI), P_{min} = (U − ΔU)(I − ΔI), ΔP ≈ (P_{max} − P_{min})/2.

Dla małych niepewności względnych otrzymujesz szybkie przybliżenia: ΔR/R ≈ ΔU/U + ΔI/I oraz ΔP/P ≈ ΔU/U + ΔI/I. W pomiarach porównawczych z drutem oporowym (gdzie R_1 = R_2·l_3/l_4 i l_3 + l_4 = l) najmniejszą niepewność względną uzyskuje się wtedy, gdy suwak dzieli drut na równe odcinki (**l_3 = l_4 = 0,5l**).

**Przykład.** Zmierzone napięcie wynosi U = (1,23 ± 0,03) V, a natężenie I = (41 ± 2) mA. Opór to R = 1,23/0,041 = 30 Ω. Niepewność względna wynosi w przybliżeniu 0,03/1,23 + 2/41 ≈ 0,024 + 0,049 = 0,073, czyli ΔR ≈ 0,073·30 Ω ≈ 2,2 Ω. Wynik po zaokrągleniu zapisujemy jako R = (30 ± 2) Ω (lub bezpiecznie ± 3 Ω przy zaokrągleniu niepewności w górę, zgodnie z zasadą podaną w treści zadania).

:::rysunek p5-pomiary-elektryczne
Dwa panele. Po lewej dwa schematy pomiaru oporu: dla małego oporu (R ≪ R_V) woltomierz włączony bezpośrednio na oporniku R, a dla dużego oporu (R ≫ R_A) woltomierz włączony na parze amperomierz plus opornik; poniżej zasada ideału R_A → 0 i R_V → ∞. Po prawej wykres U(I) z punktami pomiarowymi z niepewnościami, dopasowaną prostą oraz trójkątem nachylenia dającym R = ΔU/ΔI = 3,0 V / 0,30 A = 10 Ω.
:::

### Podsumowanie wzorów

| Wielkość / zasada | Wzór / warunek | Uwaga |
| --- | --- | --- |
| Amperomierz / woltomierz | R_A ≪ R, R_V ≫ R | A szeregowo, V równolegle |
| Opór z charakterystyki | R = ΔU/ΔI | odczyt z dwóch punktów na prostej |
| Bilans z oporem amperomierza | U_0 = U_R + U_A = I(R + R_A) | gdy nie można pominąć U_A |
| Niepewność względna R i P | ΔR/R ≈ ΔU/U + ΔI/I | podobnie dla P = U·I |

:::pytanie
W obwodzie z ogniwem, amperomierzem i opornikiem woltomierz podłączono do zacisków ogniwa (1,53 V), a potem do zacisków samego opornika (1,50 V). Amperomierz wskazywał cały czas 7,5 mA. Ile wynosi spadek napięcia na amperomierzu i jaki jest jego opór wewnętrzny?
Odpowiedź: Spadek napięcia na amperomierzu wynosi U_A = 1,53 V − 1,50 V = 0,03 V. Jego opór wewnętrzny to R_A = U_A/I = 0,03 V / 0,0075 A = 4,0 Ω.
:::

## Temat FJ05 Promieniowanie jonizujące

### Przenikliwość, oddziaływanie z materią i detekcja

Promieniowanie jonizujące przekazuje materii energię wystarczającą do odrywania elektronów z atomów i cząsteczek (jonizacji), w tym uszkadzania cząsteczek DNA w komórkach. Poszczególne rodzaje promieniowania różnią się zasięgiem i gęstością jonizacji:

- **Promieniowanie α** (jądra helu ^{4}He): duży ładunek i masa powodują bardzo silną jonizację na krótkim torze. W powietrzu ma zasięg kilku centymetrów; zatrzymuje je już **kartka papieru** lub zewnętrzna warstwa naskórka. Groźne głównie po wniknięciu do organizmu.
- **Promieniowanie β** (elektrony lub pozytony): lżejsze i mniej silnie jonizujące niż α. Przechodzi przez papier, a zatrzymuje je **cienka blacha aluminiowa** (kilka mm) lub płyta z tworzywa sztucznego.
- **Promieniowanie γ i rentgenowskie (X)** (fotony wysokiej energii): nie mają ładunku elektrycznego i **nie mają ostrego zasięgu** — w materii ulegają stopniowemu (wykładniczemu) osłabieniu. Znaczne osłabienie wymaga **grubych osłon z ołowiu lub betonu**.
- **Wiązki protonów lub jonów** (np. w cyklotronach medycznych): zasięg w tkance rośnie wraz z energią kinetyczną cząstek. Zbyt mała energia ogranicza głębokość leczenia (np. protony o energii 60 MeV docierają w tkance do około 3 cm, dlatego nadają się do leczenia nowotworów oka).

Do wykrywania promieniowania jonizującego stosuje się m.in. **detektory scyntylacyjne**. Cząstka lub foton tracąc energię w scyntylatorze, wywołuje słabe błyski światła widzialnego, które zamienia na impuls elektryczny i wzmacnia fotopowielacz. Skuteczny scyntylator powinien pochłaniać jak najwięcej energii padającego promieniowania (daje wtedy silniejszy sygnał), a cały układ detektora musi być **szczelnie osłonięty przed światłem z zewnątrz**, aby do fotopowielacza trafiały wyłącznie fotony ze scyntylacji.

### Aktywność, dawki i ochrona radiologiczna

W zadaniach maturalnych trzeba ściśle odróżniać wielkości opisujące źródło od wielkości opisujących skutek w materii i organizmie:

- **Aktywność A** (Bq = 1 rozpad/s) opisuje samo źródło — jak szybko zachodzą rozpady jąder. Nie mówi bezpośrednio, jaką energię pochłonął organizm.
- **Dawka pochłonięta D = E/m** (Gy = 1 J/kg) określa energię pochłoniętą przez jednostkę masy napromienianego ciała.
- **Dawka równoważna (równoważnik dawki) H = w_R · D** (Sv) uwzględnia rodzaj promieniowania poprzez bezwymiarowy współczynnik wagowy promieniowania w_R. Dla promieniowania X, γ i β wynosi on w_R = 1, natomiast dla silniej jonizującego α (i części neutronów) jest wielokrotnie większy.
- **Dawka efektywna (skuteczna) E = Σ w_T · H_T** (Sv) uwzględnia dodatkowo różną wrażliwość narządów i tkanek poprzez współczynnik wagowy tkanki w_T (suma dla całego organizmu wynosi 1).

Dla porównania rzędu wielkości: zdjęcie RTG klatki piersiowej to orientacyjnie 0,02–0,1 mSv, średnie roczne tło naturalne w Polsce i na świecie to ok. 2,4–3 mSv/rok, tomografia komputerowa klatki piersiowej to ok. 5–8 mSv, a roczny limit zawodowy wynosi 20 mSv. Podstawowe zasady ochrony radiologicznej to **minimalizacja czasu** narażenia, **zwiększenie odległości** od źródła (natężenie spada jak 1/r^{2} dla źródła punktowego) oraz dobór **odpowiedniej osłony**.

W ocenie wpływu **małych dawek** promieniowania na zdrowie w literaturze dyskutowane są różne hipotezy (np. model liniowy bezprogowy, model progowy oraz hipoteza **hormezy radiacyjnej**, zakładająca korzystny efekt lub zmniejszenie ryzyka przy bardzo małych dawkach). W zadaniach źródłowych nie oceniaj sporów z pamięci — dokładnie sprawdzaj, które dane z tabeli lub krzywe na wykresie wspierają opisaną hipotezę, a które jej przeczą.

**Przykład.** Podczas badania płuc promieniowaniem gamma (w_R = 1) tkanka otrzymała dawkę pochłoniętą D = 2,5 mGy. Dawka równoważna wynosi H = w_R · D = 1 · 2,5 mSv = 2,5 mSv. Jeśli współczynnik wagowy tkanki dla płuc wynosi w_T = 0,12 (czyli 12%), to dawka efektywna to E = w_T · H = 0,12 · 2,5 mSv = 0,30 mSv.

:::rysunek fj05-promieniowanie-jonizujace
Dwa panele. Po lewej porównanie przenikliwości: promieniowanie α zatrzymywane jest w kartce papieru (silna jonizacja), β przechodzi przez papier i zatrzymuje się w blasze aluminiowej, a γ ulega jedynie stopniowemu osłabieniu w grubym ołowiu lub betonie; poniżej zestawienie jednostek Bq, Gy i Sv. Po prawej logarytmiczna oś dawek skutecznych w mSv (RTG klatki ok. 0,02–0,1 mSv, tło naturalne ok. 2,4–3 mSv/rok, TK klatki ok. 5–8 mSv, limit zawodowy 20 mSv/rok) oraz trzy zasady ochrony: czas, odległość (∝ 1/r^{2}) i osłona.
:::

### Podsumowanie wielkości i jednostek

| Wielkość | Wzór / znaczenie | Jednostka |
| --- | --- | --- |
| Aktywność źródła | A = liczba rozpadów / czas | Bq (1/s) |
| Dawka pochłonięta | D = E/m | Gy (1 J/kg) |
| Dawka równoważna | H = w_R · D | Sv (1 J/kg) |
| Dawka efektywna | E = Σ w_T · H_T | Sv (1 J/kg) |

:::pytanie
Dwie próbki tkanki pochłonęły taką samą dawkę pochłoniętą D = 1,0 mGy: pierwsza od promieniowania gamma (w_R = 1), druga od cząstek alfa (w_R = 20). Która dawka równoważna jest większa i ile wynosi?
Odpowiedź: Większą dawkę równoważną wywołują cząstki alfa: H_α = 20 · 1,0 mSv = 20 mSv, podczas gdy dla promieniowania gamma H_γ = 1 · 1,0 mSv = 1,0 mSv.
:::
