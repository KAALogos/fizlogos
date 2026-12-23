/* =====================================================================
   fizLOGOS — Wyzwania i paradoksy (src/modules/challenges.js)
   Paczka A: 8 autorskich zadań megakreatywnych + 6 paradoksów z domeny publicznej.
   Wszystkie 14 pozycji należy do warstwy komercyjnej (commercial).
   ===================================================================== */

window.FizChallenges = (() => {
  const STORAGE_KEY = "fizlogos.challenges.v1";

  const ITEMS = [
    /* =================================================================
       A. 8 autorskich zadań megakreatywnych (original · commercial)
       ================================================================= */
    {
      id: "ch-ice-ball",
      category: "creative",
      topic: "M5",
      section: "Mechanika",
      level: "pp",
      title: "Zbrodnia na kostce lodu",
      context:
        "W prostopadłościennym akwarium o polu przekroju dna S = 200 cm² pływa kostka lodu, w której zamrożono stalową kulkę o masie m = 78 g (gęstość stali ρ_stali = 7,8 g/cm³, wody ρ_w = 1,0 g/cm³). Lód powoli się topi, a uwolniona kulka opada na dno akwarium.",
      prediction: {
        prompt: "Co stanie się z poziomem wody w akwarium po całkowitym stopieniu lodu?",
        options: [
          { id: "up", label: "Poziom wody wzrośnie, bo ciężka stalowa kulka wyprze dodatkową wodę na dnie." },
          { id: "same", label: "Poziom wody nie zmieni się — topniejący pływający lód nigdy go nie zmienia." },
          { id: "down", label: "Poziom wody opadnie, bo tonąca kulka wypiera mniej wody niż wtedy, gdy unosił ją lód." },
        ],
        correct: "down",
      },
      calc: {
        prompt: "O ile milimetrów opadnie poziom wody w akwarium po stopieniu lodu?",
        label: "Spadek poziomu Δh",
        expected: 3.4,
        unit: "mm",
        tol: 0.05,
        placeholder: "np. 3,4",
      },
      trap:
        "Zasada „topniejący pływający lód nie zmienia poziomu wody” działa wyłącznie dla czystego lodu (albo gdy wtopione ciało nadal pływa). Gdy wtopione ciało tonie, wcześniej wypierało wodę równą swojej MASIE, a po uwolnieniu wypiera już tylko swoją OBJĘTOŚĆ — a ta dla stali jest 7,8 raza mniejsza.",
      solution:
        "1. Sam czysty lód po stopieniu daje dokładnie tyle wody, ile wcześniej wypierał, więc nie zmienia poziomu.\n" +
        "2. Przed stopieniem stalowa kulka unosi się dzięki sile wyporu, więc wypiera wodę o masie m = 78 g, czyli o objętości V₁ = m / ρ_w = 78 g / (1,0 g/cm³) = 78 cm³.\n" +
        "3. Po stopieniu kulka opada na dno i wypiera jedynie własną objętość: V₂ = m / ρ_stali = 78 g / (7,8 g/cm³) = 10 cm³.\n" +
        "4. Ubytek objętości wypartej wody: ΔV = V₁ − V₂ = 78 − 10 = 68 cm³.\n" +
        "5. Obniżenie poziomu wody: Δh = ΔV / S = 68 cm³ / 200 cm² = 0,34 cm = 3,4 mm.",
      meta: {
        license: "original",
        tier: "commercial",
        author: "fizLOGOS",
        licenseVerifiedAt: "2026-12-23",
      },
    },
    {
      id: "ch-carousel",
      category: "creative",
      topic: "B2",
      section: "Bryła sztywna",
      level: "pr",
      title: "Złodziej na karuzeli",
      context:
        "Pozioma platforma karuzeli o momencie bezwładności I = 60 kg·m² obraca się swobodnie bez tarcia z prędkością kątową ω₁ = 0,5 rad/s. W odległości r₁ = 3 m od osi stoi robot o masie m = 20 kg. Robot przechodzi po promieniu ku środkowi i zatrzymuje się w odległości r₂ = 1 m od osi.",
      prediction: {
        prompt: "Po przejściu robota bliżej osi energia kinetyczna układu wyraźnie wzrosła. Skąd wzięła się dodatkowa energia?",
        options: [
          { id: "same", label: "Energia kinetyczna się nie zmieniła, bo zachowany jest moment pędu układu." },
          { id: "work", label: "Z pracy wykonanej przez napęd robota podczas marszu w stronę osi obrotu." },
          { id: "axis", label: "Z reakcji łożyska osi karuzeli, które przyspieszyło platformę." },
        ],
        correct: "work",
      },
      calc: {
        prompt: "Oblicz końcową prędkość kątową platformy ω₂ po dojściu robota na odległość r₂ = 1 m.",
        label: "Prędkość kątowa ω₂",
        expected: 1.5,
        unit: "rad/s",
        tol: 0.03,
        placeholder: "np. 1,5",
      },
      trap:
        "Zachowanie momentu pędu (L = const) NIE oznacza zachowania energii kinetycznej! Ponieważ E_k = L² / (2I), zmniejszenie momentu bezwładności I musi zwiększyć E_k. Tę energię dostarcza sam robot, pokonując w układzie obracającym się pozorną siłę odśrodkową.",
      solution:
        "1. Początkowy moment bezwładności układu: I₁ = I + m·r₁² = 60 + 20·3² = 60 + 180 = 240 kg·m².\n" +
        "2. Końcowy moment bezwładności: I₂ = I + m·r₂² = 60 + 20·1² = 60 + 20 = 80 kg·m².\n" +
        "3. Brak zewnętrznych momentów sił daje zasadę zachowania momentu pędu: I₁·ω₁ = I₂·ω₂.\n" +
        "4. Stąd ω₂ = (I₁ / I₂)·ω₁ = (240 / 80)·0,5 = 3 · 0,5 = 1,5 rad/s.\n" +
        "5. Dodatkowo: E_k1 = ½·240·0,5² = 30 J, a E_k2 = ½·80·1,5² = 90 J — napęd robota wykonał pracę W = 60 J.",
      meta: {
        license: "original",
        tier: "commercial",
        author: "fizLOGOS",
        licenseVerifiedAt: "2026-12-23",
      },
    },
    {
      id: "ch-fake-planet",
      category: "creative",
      topic: "G1",
      section: "Grawitacja",
      level: "pr",
      title: "Planeta oszustów",
      context:
        "Biuro lotów kosmicznych reklamuje egzoplanetę o promieniu R = 2R_Z i dokładnie takim samym przyspieszeniu grawitacyjnym g przy powierzchni jak na Ziemi. W ulotce napisano: „Skoro g jest identyczne jak na Ziemi, wejście na niską orbitę wymaga tej samej pierwszej prędkości kosmicznej v₁,Z = 7,9 km/s”.",
      prediction: {
        prompt: "Jak oceniasz obietnicę z ulotki reklamowej?",
        options: [
          { id: "true", label: "Jest prawdziwa — pierwsza prędkość kosmiczna zależy tylko od g przy powierzchni." },
          { id: "larger", label: "Jest błędna — przy takim samym g i dwukrotnie większym promieniu v₁ będzie większa." },
          { id: "smaller", label: "Jest błędna — na większej planecie krzywizna jest mniejsza, więc v₁ będzie mniejsza." },
        ],
        correct: "larger",
      },
      calc: {
        prompt: "Oblicz pierwszą prędkość kosmiczną v₁ dla tej egzoplanety (przyjmij v₁,Z = 7,9 km/s).",
        label: "Pierwsza prędkość v₁",
        expected: 11.2,
        unit: "km/s",
        tol: 0.15,
        placeholder: "np. 11,2",
      },
      trap:
        "Utożsamianie lokalnego natężenia pola g z pracą potrzebną do wejścia na orbitę. Ponieważ g = GM/R², utrzymanie tego samego g na planecie o promieniu 2R_Z wymaga aż czterokrotnie większej masy (M/M_Z = 4), a większy promień wydłuża drogę „spadania” wokół planety: v₁ = √(gR).",
      solution:
        "1. Z równości przyspieszeń grawitacyjnych g = GM/R² = GM_Z/R_Z² przy R = 2R_Z wynika stosunek mas: M / M_Z = (R / R_Z)² = 4.\n" +
        "2. Pierwsza prędkość kosmiczna wyraża się wzorem v₁ = √(GM / R) = √(g·R).\n" +
        "3. Zatem v₁ / v₁,Z = √(R / R_Z) = √2 ≈ 1,414.\n" +
        "4. Po podstawieniu: v₁ = 7,9 km/s · √2 ≈ 11,17 km/s ≈ 11,2 km/s — reklama wprowadza w błąd.",
      meta: {
        license: "original",
        tier: "commercial",
        author: "fizLOGOS",
        licenseVerifiedAt: "2026-12-23",
      },
    },
    {
      id: "ch-seismograph",
      category: "creative",
      topic: "D1",
      section: "Drgania",
      level: "pr",
      title: "Sejsmograf, który przegapił trzęsienie",
      context:
        "Cyfrowy sejsmograf zapisuje wychylenie podłoża regularnie co Δt = 0,2 s. Podczas drgań harmonicznych o amplitudzie A = 2 cm urządzenie w każdym kolejnym pomiarze odczytywało dokładnie x = 0 i w ogóle nie uruchomiło alarmu.",
      prediction: {
        prompt: "Czy dwukrotne zwiększenie częstotliwości próbkowania (pomiar co 0,1 s) gwarantuje wykrycie każdych drgań harmonicznych?",
        options: [
          { id: "yes", label: "Tak — gęstsze próbkowanie zawsze trafi w niezerowe wychylenie." },
          { id: "no", label: "Nie — drgania o częstotliwości np. 5 Hz (lub jej wielokrotności) nadal mogą zniknąć." },
          { id: "amp", label: "Tak, o ile amplituda drgań przekracza 1 cm." },
        ],
        correct: "no",
      },
      calc: {
        prompt: "Wyznacz minimalną niezerową częstotliwość drgań f_min, przy której próbkowanie co Δt = 0,2 s może zawsze dawać x = 0.",
        label: "Minimalna częstotliwość f_min",
        expected: 2.5,
        unit: "Hz",
        tol: 0.05,
        placeholder: "np. 2,5",
      },
      trap:
        "Dwie klasyczne pułapki naraz: (1) drganie harmoniczne przechodzi przez x = 0 co PÓŁ okresu (T/2), a nie co cały okres T — stąd f_min = 2,5 Hz, a nie 5 Hz; (2) samo zwiększenie częstotliwości próbkowania nie usuwa aliasingu, tylko przesuwa „ślepe” częstotliwości wyżej (dla Δt = 0,1 s znika 5 Hz).",
      solution:
        "1. W ruchu harmonicznym x(t) = A·sin(2πft) przejścia przez położenie równowagi x = 0 powtarzają się co T/2.\n" +
        "2. Najwolniejsze drganie trafiające w x = 0 przy każdym pomiarze co Δt = 0,2 s spełnia warunek: T/2 = Δt ⇒ T = 2Δt = 0,4 s.\n" +
        "3. Stąd minimalna niezerowa częstotliwość: f_min = 1 / T = 1 / (0,4 s) = 2,5 Hz.\n" +
        "4. Gdy podwoimy częstotliwość próbkowania (Δt' = 0,1 s), nowym „ślepym” progiem staje się f' = 1 / (2·0,1 s) = 5 Hz.",
      meta: {
        license: "original",
        tier: "commercial",
        author: "fizLOGOS",
        licenseVerifiedAt: "2026-12-23",
      },
    },
    {
      id: "ch-penguin-fridge",
      category: "creative",
      topic: "04",
      section: "Termodynamika",
      level: "pp",
      title: "Klimatyzator dla samotnego pingwina",
      context:
        "W idealnie izolowanym cieplnie, szczelnie zamkniętym pokoju ktoś otworzył drzwi sprawnej lodówki, aby schłodzić pomieszczenie. Sprężarka pobiera z gniazdka moc elektryczną P_el = 150 W, a chłodny parownik odbiera z powietrza 300 J/s ciepła. Lodówka pracuje tak przez t = 20 min.",
      prediction: {
        prompt: "Co stanie się z całkowitą energią wewnętrzną powietrza i wyposażenia pokoju po 20 minutach?",
        options: [
          { id: "down", label: "Zmaleje, ponieważ parownik odbiera 300 J/s, czyli dwa razy więcej niż moc sprężarki." },
          { id: "same", label: "Nie zmieni się, bo ciepło krąży tylko między wnętrzem lodówki a kratką z tyłu." },
          { id: "up", label: "Wzrośnie, bo prąd z sieci nieprzerwanie dostarcza energię do izolowanego pokoju." },
        ],
        correct: "up",
      },
      calc: {
        prompt: "O ile kilodżuli wzrośnie energia wewnętrzna całego pokoju ΔU w ciągu 20 minut?",
        label: "Wzrost energii ΔU",
        expected: 180,
        unit: "kJ",
        tol: 3.6,
        placeholder: "np. 180",
      },
      trap:
        "Skupienie uwagi wyłącznie na zimnym parowniku z pominięciem gorącego skraplacza z tyłu lodówki. Z pierwszej zasady termodynamiki dla CAŁEGO pokoju jedyną energią przekraczającą granice układu jest praca prądu elektrycznego — skraplacz oddaje do pokoju zarówno ciepło pobrane przez parownik, jak i energię z gniazdka.",
      solution:
        "1. Czas pracy w sekundach: t = 20 min = 1200 s.\n" +
        "2. Praca prądu elektrycznego dostarczona do pokoju: W_el = P_el · t = 150 W · 1200 s = 180 000 J = 180 kJ.\n" +
        "3. Parownik pobiera z pokoju Q_par = 300 W · 1200 s = 360 kJ, ale skraplacz oddaje do tego samego pokoju Q_skraplacza = Q_par + W_el = 360 kJ + 180 kJ = 540 kJ.\n" +
        "4. Bilans netto całego izolowanego pokoju: ΔU = Q_skraplacza − Q_par = W_el = +180 kJ. Pokój się nagrzeje!",
      meta: {
        license: "original",
        tier: "commercial",
        author: "fizLOGOS",
        licenseVerifiedAt: "2026-12-23",
      },
    },
    {
      id: "ch-short-resistor",
      category: "creative",
      topic: "P1",
      section: "Prąd elektryczny",
      level: "pp",
      title: "Złodziej prądu, którego nie było",
      context:
        "Dwa identyczne oporniki o oporze R = 12 Ω każdy połączono szeregowo i podłączono do idealnego źródła stałego napięcia U = 24 V. Następnie jeden z oporników został przypadkowo zwarty grubym przewodem o pomijalnym oporze.",
      prediction: {
        prompt: "Jak po zwarciu jednego z dwóch oporników zmieni się całkowita moc pobierana ze źródła?",
        options: [
          { id: "down", label: "Zmaleje dwukrotnie, bo pracuje teraz o jeden odbiornik mniej." },
          { id: "up", label: "Wzrośnie dwukrotnie, bo przy stałym napięciu opór zastępczy zmalał o połowę." },
          { id: "same", label: "Nie zmieni się, ponieważ napięcie źródła nadal wynosi 24 V." },
        ],
        correct: "up",
      },
      calc: {
        prompt: "Ile razy wzrośnie moc wydzielana na drugim (niezmostkowanym) oporniku?",
        label: "Krotność wzrostu mocy",
        expected: 4,
        unit: "razy",
        tol: 0.08,
        placeholder: "np. 4",
      },
      trap:
        "Intuicja „mniej odbiorników = mniejszy pobór mocy” działa tylko w połączeniu równoległym, a zawodzi w szeregowym! Co więcej, całkowita moc rośnie 2×, ale moc na pozostałym oporniku rośnie aż 4×, bo jego napięcie wzrosło 2× (P = U²/R).",
      solution:
        "1. Przed zwarciem: R_z1 = 12 + 12 = 24 Ω, prąd I₁ = 24 V / 24 Ω = 1 A. Całkowita moc P_całk1 = U·I₁ = 24 W, a na jednym oporniku (U₁ = 12 V) wydziela się P₁ = 12 W.\n" +
        "2. Po zwarciu: R_z2 = 12 Ω, prąd I₂ = 24 V / 12 Ω = 2 A. Całkowita moc rośnie dwukrotnie: P_całk2 = U·I₂ = 48 W.\n" +
        "3. Całe napięcie 24 V odkłada się teraz na jednym oporniku, więc jego moc wynosi P₂ = 48 W.\n" +
        "4. Stosunek mocy na niezmostkowanym oporniku: P₂ / P₁ = 48 W / 12 W = 4 razy.",
      meta: {
        license: "original",
        tier: "commercial",
        author: "fizLOGOS",
        licenseVerifiedAt: "2026-12-23",
      },
    },
    {
      id: "ch-mirror-angle",
      category: "creative",
      topic: "FO02",
      section: "Optyka",
      level: "pr",
      title: "Lustro, które kłamie podwójnie",
      context:
        "Wiązka lasera pada prostopadle na małe płaskie zwierciadło i odbija się dokładnie w środek ekranu oddalonego o L = 20 m. Następnie zwierciadło obrócono o bardzo mały kąt α = 0,05°. (Przyjmij tg 0,1° ≈ 0,001745).",
      prediction: {
        prompt: "O jaki kąt odchyli się promień odbity od swojego pierwotnego kierunku?",
        options: [
          { id: "one", label: "O 0,05°, czyli dokładnie tyle, o ile obrócono zwierciadło." },
          { id: "two", label: "O 2α = 0,10°, bo względem nowej normalnej rosną jednocześnie kąt padania i odbicia." },
          { id: "half", label: "O 0,025°, czyli połowę kąta obrotu zwierciadła." },
        ],
        correct: "two",
      },
      calc: {
        prompt: "O ile centymetrów przesunie się plamka lasera na ekranie oddalonym o L = 20 m?",
        label: "Przesunięcie plamki Δy",
        expected: 3.49,
        unit: "cm",
        tol: 0.05,
        placeholder: "np. 3,49",
      },
      trap:
        "Najczęstszy błąd rachunkowy w optyce geometrycznej: podstawienie kąta obrotu zwierciadła α zamiast 2α. Gdy zwierciadło obraca się o α, jego normalna też obraca się o α — kąt padania rośnie o α i kąt odbicia również o α, więc promień odbity odchyla się o 2α.",
      solution:
        "1. Obrót zwierciadła o kąt α = 0,05° odchyla normalną o α, a promień odbity o kąt 2α = 0,10°.\n" +
        "2. Z trójkąta prostokątnego o przyprostokątnej L = 20 m: Δy = L · tg(2α) = 20 m · tg(0,1°).\n" +
        "3. Podstawiając tg(0,1°) ≈ 0,001745: Δy ≈ 20 · 0,001745 m = 0,0349 m = 3,49 cm.\n" +
        "4. Zauważ, że oddalenie ekranu 2× dalej zwiększa czułość takiego „dźwigniowego” pomiaru kąta również 2×.",
      meta: {
        license: "original",
        tier: "commercial",
        author: "fizLOGOS",
        licenseVerifiedAt: "2026-12-23",
      },
    },
    {
      id: "ch-two-isotopes",
      category: "creative",
      topic: "FJ03",
      section: "Fizyka jądrowa",
      level: "pr",
      title: "Radioaktywny zegar, który chodzi za wolno",
      context:
        "Próbka zawiera mieszaninę dwóch niezależnych izotopów promieniotwórczych. W chwili początkowej t = 0 każdy z nich ma aktywność A₀ = 800 Bq (łącznie 1600 Bq). Pierwszy izotop ma okres połowicznego rozpadu T₁ = 2 h, a drugi T₂ = 6 h.",
      prediction: {
        prompt: "Czy mieszanina zachowuje się jak jeden izotop o uśrednionym okresie połowicznego rozpadu T_śr = 4 h?",
        options: [
          { id: "yes", label: "Tak — skoro początkowe aktywności są równe, całość zanika z okresem 4 h." },
          { id: "no", label: "Nie — szybciej znika składnik 2 h, więc próbka coraz bardziej zwalnia ku okresowi 6 h." },
          { id: "fast", label: "Nie — mieszanina zawsze zanika szybciej niż składnik o krótszym czasie połowicznego rozpadu." },
        ],
        correct: "no",
      },
      calc: {
        prompt: "Oblicz całkowitą aktywność próbki po czasie t = 6 h.",
        label: "Aktywność całkowita A(6 h)",
        expected: 500,
        unit: "Bq",
        tol: 10,
        placeholder: "np. 500",
      },
      trap:
        "Suma dwóch funkcji wykładniczych NIE jest funkcją wykładniczą ze średnim okresem (dla T_śr = 4 h po 6 h wyszłoby ~566 Bq, a nie 500 Bq). Krótszy składnik szybko znika, przez co z upływem czasu mieszanina „starzeje się” coraz wolniej.",
      solution:
        "1. Po czasie t = 6 h dla pierwszego izotopu (T₁ = 2 h) upłyną 3 okresy: A₁(6 h) = 800 / 2³ = 800 / 8 = 100 Bq.\n" +
        "2. Dla drugiego izotopu (T₂ = 6 h) upłynie 1 okres: A₂(6 h) = 800 / 2¹ = 400 Bq.\n" +
        "3. Całkowita aktywność po 6 h: A(6 h) = 100 + 400 = 500 Bq.\n" +
        "4. Dla porównania po t = 12 h: A₁ = 800 / 2⁶ = 12,5 Bq, A₂ = 800 / 2² = 200 Bq — wolniejszy izotop odpowiada już za 200 / 212,5 ≈ 94,1% całkowitej aktywności!",
      meta: {
        license: "original",
        tier: "commercial",
        author: "fizLOGOS",
        licenseVerifiedAt: "2026-12-23",
      },
    },

    /* =================================================================
       B. 6 paradoksów z domeny publicznej (public-domain · commercial)
       ================================================================= */
    {
      id: "pd-train-wheel",
      category: "paradox",
      topic: "B3",
      section: "Bryła sztywna",
      level: "pr",
      title: "Część jadącego pociągu cofa się",
      context:
        "Pociąg mknie po prostym torze ze stałą prędkością v = 36 m/s (ok. 130 km/h), a koła toczą się po szynach bez poślizgu. Promień toczny koła wynosi R = 0,45 m, lecz każde koło kolejowe ma obrzeże (kryzę) wystające o d = 0,05 m poniżej górnej powierzchni szyny.",
      prediction: {
        prompt: "W którą stronę względem nieruchomego toru porusza się w danej chwili najniższy punkt obrzeża koła?",
        options: [
          { id: "forward", label: "Do przodu, tak jak cały pociąg, tylko z mniejszą szybkością." },
          { id: "rest", label: "Jest chwilowo w spoczynku, jak punkt styku koła z szyną." },
          { id: "backward", label: "Do tyłu względem toru — w kierunku przeciwnym do jazdy pociągu." },
        ],
        correct: "backward",
      },
      calc: {
        prompt: "Oblicz szybkość najniższego punktu obrzeża koła względem toru.",
        label: "Szybkość obrzeża v_ob",
        expected: 4.0,
        unit: "m/s",
        tol: 0.08,
        placeholder: "np. 4,0",
      },
      trap:
        "Wydaje się niemożliwe, by część sztywnego pojazdu jadącego 130 km/h cofała się względem ziemi. Jednak w toczeniu bez poślizgu punkt styku z szyną ma v = 0 i stanowi chwilową oś obrotu — wszystko poniżej szyny leży po przeciwnej stronie tej osi, więc porusza się wstecz!",
      solution:
        "1. Prędkość kątowa koła toczącego się bez poślizgu: ω = v / R = 36 / 0,45 = 80 rad/s.\n" +
        "2. Punkt styku z szyną jest chwilowo nieruchomy (chwilowa oś obrotu). Najniższy punkt obrzeża leży w odległości d = 0,05 m poniżej tej osi.\n" +
        "3. Jego prędkość względem toru ma zwrot do tyłu i wartość: v_ob = ω · d = v · (d / R) = 36 · (0,05 / 0,45) = 4,0 m/s.\n" +
        "4. Ten sam wynik daje złożenie ruchów: v_ob = v − ω(R + d) = 36 − 80·0,50 = −4,0 m/s.",
      meta: {
        license: "public-domain",
        tier: "commercial",
        author: "Jakow Perelman",
        authorDeathYear: 1942,
        source: "Zajmująca fizyka, t. I (adaptacja fizLOGOS)",
        licenseVerifiedAt: "2026-12-23",
      },
    },
    {
      id: "pd-ice-boiling",
      category: "paradox",
      topic: "01",
      section: "Termodynamika",
      level: "pp",
      title: "Lód we wrzątku",
      context:
        "Na dnie długiej probówki z zimną wodą umieszczono kawałek lodu o masie m = 20 g w temperaturze 0 °C, obciążony ciężarkiem, aby nie wypłynął. Probówkę nachylono i podgrzewano płomieniem wyłącznie jej górną część. Woda u góry burzliwie wrze (100 °C), a lód na dnie pozostaje nienaruszony. (Ciepło topnienia lodu L = 334 kJ/kg).",
      prediction: {
        prompt: "Dlaczego lód na dnie nie topi się, choć kilkanaście centymetrów wyżej woda wrze?",
        options: [
          { id: "pressure", label: "Wyższe ciśnienie słupa wody na dnie uniemożliwia topnienie lodu." },
          { id: "conduction", label: "Woda bardzo słabo przewodzi ciepło, a konwekcja ogrzewa wyłącznie górną warstwę." },
          { id: "weight", label: "Ciężarek ekranuje lód przed promieniowaniem cieplnym płomienia." },
        ],
        correct: "conduction",
      },
      calc: {
        prompt: "Ile kilodżuli ciepła potrzeba, aby całkowicie stopić 20 g lodu o temperaturze 0 °C?",
        label: "Ciepło topnienia Q",
        expected: 6.68,
        unit: "kJ",
        tol: 0.1,
        placeholder: "np. 6,68",
      },
      trap:
        "Z codziennego gotowania zupy wydaje się, że woda błyskawicznie przenosi ciepło. W rzeczywistości woda jest słabym przewodnikiem — w garnku ogrzewanym od DOŁU ciepło roznosi konwekcja. Ogrzewając od GÓRY, wyłączamy konwekcję i zostaje tylko powolne przewodnictwo.",
      solution:
        "1. Ogrzana u góry woda ma mniejszą gęstość, więc pozostaje na powierzchni — prądy konwekcyjne nie transportują ciepła w dół.\n" +
        "2. Przewodnictwo cieplne wody jest bardzo małe (ok. 0,6 W/(m·K)), więc lód na dnie długo utrzymuje 0 °C.\n" +
        "3. Ciepło potrzebne do stopienia m = 20 g = 0,020 kg lodu w 0 °C: Q = m · L = 0,020 kg · 334 kJ/kg = 6,68 kJ.",
      meta: {
        license: "public-domain",
        tier: "commercial",
        author: "Jakow Perelman",
        authorDeathYear: 1942,
        source: "Zajmująca fizyka, t. I (adaptacja fizLOGOS)",
        licenseVerifiedAt: "2026-12-23",
      },
    },
    {
      id: "pd-gravity-train",
      category: "paradox",
      topic: "G1",
      section: "Grawitacja",
      level: "pr",
      title: "Kolej grawitacyjna bez silnika",
      context:
        "Dwie stacje położone na tej samej wysokości połączono podziemnym tunelem, którego najniższy punkt leży o h = 500 m głębiej niż poziom stacji. Wagonik bez silnika rusza ze spoczynku i porusza się w idealnym tunelu bez tarcia i oporu powietrza (przyjmij g = 10 m/s²).",
      prediction: {
        prompt: "Czy wagonik bez żadnego silnika dotrze samodzielnie aż do drugiej stacji na tej samej wysokości?",
        options: [
          { id: "no", label: "Nie — grawitacja zatrzyma go w najniższym punkcie tunelu." },
          { id: "yes", label: "Tak — w modelu bez oporów energia potencjalna zamienia się w kinetyczną i z powrotem w potencjalną." },
          { id: "mass", label: "Tak, ale tylko wtedy, gdy wagonik ma wystarczająco dużą masę." },
        ],
        correct: "yes",
      },
      calc: {
        prompt: "Oblicz maksymalną szybkość wagonika w najniższym punkcie tunelu (w m/s).",
        label: "Szybkość maksymalna v_max",
        expected: 100,
        unit: "m/s",
        tol: 2,
        placeholder: "np. 100",
      },
      trap:
        "Przekonanie, że do wjechania pod górę zawsze potrzebny jest silnik. W układzie zachowawczym bez strat cała energia kinetyczna zgromadzona na zjeździe wystarcza dokładnie na powrót na wysokość startową — i to niezależnie od masy wagonika!",
      solution:
        "1. Z zasady zachowania energii mechanicznej między stacją a dnem tunelu: m·g·h = ½·m·v².\n" +
        "2. Masa m skraca się po obu stronach: v = √(2·g·h).\n" +
        "3. Podstawiając g = 10 m/s² i h = 500 m: v = √(2 · 10 · 500) = √10000 = 100 m/s (czyli 360 km/h).\n" +
        "4. Na drugiej połowie trasy wagonik hamuje symetrycznie, zatrzymując się dokładnie na wysokości drugiej stacji.",
      meta: {
        license: "public-domain",
        tier: "commercial",
        author: "Jakow Perelman",
        authorDeathYear: 1942,
        source: "Zajmująca fizyka, t. II (adaptacja fizLOGOS)",
        licenseVerifiedAt: "2026-12-23",
      },
    },
    {
      id: "pd-boiling-bath",
      category: "paradox",
      topic: "01",
      section: "Termodynamika",
      level: "pp",
      title: "Czy wrzątek może zagotować wodę?",
      context:
        "Do garnka z burzliwie wrzącą wodą (100 °C przy tym samym ciśnieniu atmosferycznym) wstawiono na małej podstawce kubek zawierający m = 0,5 kg wody o temperaturze początkowej 20 °C. Kubek nie styka się bezpośrednio z rozgrzanym dnem garnka. (Ciepło właściwe wody c = 4200 J/(kg·K)).",
      prediction: {
        prompt: "Czy woda w wewnętrznym kubku zacznie intensywnie wrzeć?",
        options: [
          { id: "yes", label: "Tak — garnek stoi na ogniu, więc po ogrzaniu do 100 °C woda w kubku też zawrze." },
          { id: "no", label: "Nie — po osiągnięciu 100 °C znika różnica temperatur i nie dopływa już ciepło parowania." },
          { id: "below", label: "Nie — woda w kubku zatrzyma się około 80 °C." },
        ],
        correct: "no",
      },
      calc: {
        prompt: "Ile kilodżuli ciepła trzeba dostarczyć do ogrzania 0,5 kg wody od 20 °C do 100 °C?",
        label: "Ciepło ogrzania Q",
        expected: 168,
        unit: "kJ",
        tol: 3.36,
        placeholder: "np. 168",
      },
      trap:
        "Mylenie osiągnięcia temperatury wrzenia (100 °C) z samym wrzeniem! Aby woda w 100 °C zaczęła wrzeć, musi stale pobierać dodatkową energię — ciepło parowania (2260 kJ/kg). Gdy oba naczynia mają po 100 °C, wymiana ciepła ustaje (ΔT = 0).",
      solution:
        "1. Dopóki woda w kubku ma T < 100 °C, istnieje różnica temperatur i ciepło płynie z wrzątku do kubka.\n" +
        "2. Gdy woda w kubku osiągnie 100 °C, temperatury się wyrównują (ΔT = 0) — brak przepływu ciepła oznacza brak wrzenia.\n" +
        "3. Ciepło potrzebne na ogrzanie wody: Q = m · c · ΔT = 0,5 kg · 4200 J/(kg·K) · (100 − 20) K = 168 000 J = 168 kJ.",
      meta: {
        license: "public-domain",
        tier: "commercial",
        author: "Jakow Perelman",
        authorDeathYear: 1942,
        source: "Zajmująca fizyka, t. I (adaptacja fizLOGOS)",
        licenseVerifiedAt: "2026-12-23",
      },
    },
    {
      id: "pd-coffee-resonance",
      category: "paradox",
      topic: "D2",
      section: "Drgania",
      level: "pp",
      title: "Dlaczego kawa w pociągu nagle się rozlewa?",
      context:
        "Podczas jazdy pociągu kawa w kubku na stoliku ledwo drga przy małej prędkości i uspokaja się przy bardzo dużej — ale przy jednej konkretnej prędkości nagle zaczyna gwałtownie falować i rozlewać się. Łączenia szyn znajdują się co L = 12 m, a własna częstotliwość falowania kawy w kubku wynosi f₀ = 1,5 Hz.",
      prediction: {
        prompt: "Jakie zjawisko fizyczne powoduje gwałtowne rozlewanie kawy przy jednej szczególnej prędkości?",
        options: [
          { id: "inertia", label: "Zwykła bezwładność płynu — im szybciej jedzie pociąg, tym silniej się chlapie." },
          { id: "resonance", label: "Rezonans mechaniczny — częstotliwość stukotu kół o łączenia szyn zrównała się z f₀." },
          { id: "pressure", label: "Spadek ciśnienia powietrza w pędzącym wagonie (prawo Bernoulliego)." },
        ],
        correct: "resonance",
      },
      calc: {
        prompt: "Przy jakiej prędkości pociągu wystąpi rezonans (w m/s)?",
        label: "Prędkość rezonansowa v",
        expected: 18,
        unit: "m/s",
        tol: 0.36,
        placeholder: "np. 18",
      },
      trap:
        "Intuicja podpowiada, że wyższa prędkość zawsze oznacza większe drgania. W zjawisku rezonansu decyduje nie sama wielkość prędkości, lecz zgodność częstotliwości wymuszającej f = v / L z częstotliwością drgań własnych f₀.",
      solution:
        "1. Koła uderzają w łączenia szyn co czas T = L / v, czyli z częstotliwością wymuszającą f = v / L.\n" +
        "2. Rezonans mechaniczny zachodzi, gdy f = f₀, stąd v = L · f₀.\n" +
        "3. Podstawiając dane: v = 12 m · 1,5 Hz = 18 m/s (czyli 18 · 3,6 = 64,8 km/h).",
      meta: {
        license: "public-domain",
        tier: "commercial",
        author: "John Tyndall",
        authorDeathYear: 1893,
        source: "Sound — wykłady o rezonansie (adaptacja fizLOGOS)",
        licenseVerifiedAt: "2026-12-23",
      },
    },
    {
      id: "pd-sound-tube",
      category: "paradox",
      topic: "FO01",
      section: "Fale i optyka",
      level: "pp",
      title: "Prędkość dźwięku bez stopera",
      context:
        "Dmuchając nad wylotem prostej rury otwartej z obu stron o długości L = 40 cm (0,40 m), wzbudzono jej ton podstawowy. Analizator widma w smartfonie wskazał częstotliwość f = 425 Hz (pomijamy poprawkę końcową na wylotach).",
      prediction: {
        prompt: "Jaka jest długość fali dźwiękowej λ tonu podstawowego w rurze otwartej z obu stron o długości L = 40 cm?",
        options: [
          { id: "L", label: "λ = L = 40 cm, bo w całej rurze mieści się dokładnie jedna długość fali." },
          { id: "2L", label: "λ = 2L = 80 cm, bo na obu końcach są strzałki, a między nimi jeden węzeł (pół fali)." },
          { id: "4L", label: "λ = 4L = 160 cm, jak w piszczałce zamkniętej z jednego końca." },
        ],
        correct: "2L",
      },
      calc: {
        prompt: "Wyznacz na podstawie pomiaru prędkość dźwięku w powietrzu v (w m/s).",
        label: "Prędkość dźwięku v",
        expected: 340,
        unit: "m/s",
        tol: 6.8,
        placeholder: "np. 340",
      },
      trap:
        "Najczęstsza pomyłka w akustyce szkolnej: utożsamianie długości rury L z całą długością fali λ (co dałoby 170 m/s) albo mylenie rury obustronnie otwartej (λ = 2L) z jednostronnie zamkniętą (λ = 4L).",
      solution:
        "1. W piszczałce otwartej z obu stron dla tonu podstawowego na końcach tworzą się strzałki, a w środku jeden węzeł.\n" +
        "2. Odległość między sąsiednimi strzałkami to połowa długości fali: L = λ / 2 ⇒ λ = 2L = 2 · 0,40 m = 0,80 m (80 cm).\n" +
        "3. Prędkość dźwięku: v = λ · f = 2 · L · f = 0,80 m · 425 Hz = 340 m/s.",
      meta: {
        license: "public-domain",
        tier: "commercial",
        author: "John Tyndall",
        authorDeathYear: 1893,
        source: "Sound — wykłady o falach w piszczałkach (adaptacja fizLOGOS)",
        licenseVerifiedAt: "2026-12-23",
      },
    },
  ];

  function loadSolved() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (raw && Array.isArray(raw.solved)) {
        const valid = new Set(ALL_ITEMS.map(x => x.id));
        return new Set(raw.solved.filter(id => valid.has(id)));
      }
    } catch {
      /* lokalny kontekst bez localStorage */
    }
    return new Set();
  }

  function saveSolved(set) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ver: 1, solved: [...set] }));
    } catch {
      /* brak dostępu do localStorage */
    }
  }

  function parseDecimal(raw) {
    const cleaned = String(raw ?? "")
      .trim()
      .replace(/\s+/g, "")
      .replace(",", ".")
      .replace("−", "-");
    if (!cleaned) return NaN;
    if (!/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(cleaned)) return NaN;
    return Number(cleaned);
  }

  function fmtPl(n) {
    return String(n).replace(".", ",").replace("-", "−");
  }

  function escHtml(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function fmtRich(s) {
    return typeof rich === "function" ? rich(String(s ?? "")) : escHtml(s);
  }

  const ALL_ITEMS = [
    ...ITEMS,
    ...(Array.isArray(window.FizOerCommercial) ? window.FizOerCommercial : []),
    ...(Array.isArray(window.FizOerNonCommercial) ? window.FizOerNonCommercial : []),
  ].filter(item => !window.FizLicenses || window.FizLicenses.isAllowed(item.meta));

  function validateAll() {
    const lic = window.FizLicenses;
    return ALL_ITEMS.map(item => ({
      id: item.id,
      result: lic ? lic.validateMeta(item.meta) : { ok: false, errors: ["Brak FizLicenses"] },
    }));
  }

  const ui = {
    category: "all",
    level: "all",
    selectedId: (ALL_ITEMS[0] || ITEMS[0]).id,
    drafts: {},
    results: {},
    solved: loadSolved(),
  };

  function visibleItems() {
    const lic = window.FizLicenses;
    return ALL_ITEMS.filter(item => {
      if (lic && !lic.isAllowed(item.meta)) return false;
      if (ui.category !== "all" && item.category !== ui.category) return false;
      if (ui.level !== "all" && item.level !== ui.level) return false;
      return true;
    });
  }

  function checkItem(item) {
    const draft = ui.drafts[item.id] || { pred: "", calc: "" };
    const predVal = String(draft.pred || "").trim();
    const calcRaw = String(draft.calc || "").trim();
    const parsedVal = parseDecimal(calcRaw);

    const emptyPred = !predVal;
    const emptyCalc = !calcRaw;
    const invalidCalc = !emptyCalc && !Number.isFinite(parsedVal);

    const predOk = !emptyPred && predVal === item.prediction.correct;
    const tol = Math.max(item.calc.tol || 0, Math.abs(item.calc.expected) * 0.02);
    const calcOk = !emptyCalc && !invalidCalc && Math.abs(parsedVal - item.calc.expected) <= tol + 1e-9;
    const bothOk = predOk && calcOk;

    ui.results[item.id] = {
      predOk,
      calcOk,
      bothOk,
      parsedVal,
      emptyPred,
      emptyCalc,
      invalidCalc,
    };

    if (bothOk) {
      ui.solved.add(item.id);
      saveSolved(ui.solved);
    }
  }

  function mount(root) {
    if (!root) return;
    ui.solved = loadSolved();
    if (!ui.userPickedLevel) {
      ui.level = document.body.dataset.level === "pp" ? "pp" : "all";
    }

    function render() {
      const allCount = ALL_ITEMS.length;
      const creativeCount = ALL_ITEMS.filter(x => x.category === "creative").length;
      const paradoxCount = ALL_ITEMS.filter(x => x.category === "paradox").length;
      const oerCommCount = ALL_ITEMS.filter(x => x.category === "oer-comm").length;
      const oerNcCount = ALL_ITEMS.filter(x => x.category === "oer-nc").length;
      const list = visibleItems();

      if (list.length && !list.some(x => x.id === ui.selectedId)) {
        ui.selectedId = list[0].id;
      }
      const item = list.find(x => x.id === ui.selectedId) || list[0] || null;
      const curIndex = item ? list.findIndex(x => x.id === item.id) : -1;
      const activeIdSet = new Set(ALL_ITEMS.map(x => x.id));
      const solvedCount = [...ui.solved].filter(id => activeIdSet.has(id)).length;
      const pct = allCount ? Math.round((solvedCount / allCount) * 100) : 0;

      const pillsHtml = list
        .map((it, idx) => {
          const isCur = item && it.id === item.id;
          const isDone = ui.solved.has(it.id);
          return `<button type="button" class="ch-pill${isDone ? " is-solved" : ""}" data-ch-select="${escHtml(it.id)}" aria-current="${isCur ? "step" : "false"}">
            <span class="ch-pill-num">${isDone ? "✓" : idx + 1}</span>
            <span class="ch-pill-title">${escHtml(it.title)}</span>
            <span class="ch-pill-lvl">${it.level.toUpperCase()}</span>
          </button>`;
        })
        .join("");

      let cardHtml = "";
      if (!item) {
        cardHtml = `<div class="tr-empty-state"><h3>Brak wyzwań w tym filtrze</h3><p>Zmień filtr kategorii lub poziomu, aby zobaczyć dostępne wyzwania.</p></div>`;
      } else {
        const draft = (ui.drafts[item.id] ??= { pred: "", calc: "" });
        const res = ui.results[item.id] || null;
        const isDone = ui.solved.has(item.id);
        const catMap = {
          creative: ["Wyzwanie", "is-creative"],
          paradox: ["Paradoks klasyczny", "is-paradox"],
          "oer-comm": ["Zbiór otwarty", "is-oer-comm"],
          "oer-nc": ["Zbiór akademicki", "is-oer-nc"],
        };
        const [catLabel, catCls] = catMap[item.category] || ["Wyzwanie", "is-creative"];
        const licBadge = window.FizLicenses ? window.FizLicenses.badgeText(item.meta) : "";
        const sourcePart = item.meta.source ? ` · ${item.meta.source}` : "";
        const sourceLink = item.meta.sourceUrl
          ? ` · <a href="${escHtml(item.meta.sourceUrl)}" target="_blank" rel="noopener">Źródło ↗</a>`
          : "";

        const optionsHtml = item.prediction.options
          .map(opt => {
            const checked = draft.pred === opt.id;
            let stateCls = "";
            if (res && !res.emptyPred) {
              if (opt.id === item.prediction.correct) stateCls = " is-correct";
              else if (checked) stateCls = " is-wrong";
            }
            return `<label class="ch-choice-card${checked ? " is-selected" : ""}${stateCls}">
              <input type="radio" name="ch-pred-${escHtml(item.id)}" value="${escHtml(opt.id)}" data-ch-pred ${checked ? "checked" : ""}>
              <span>${escHtml(opt.label)}</span>
            </label>`;
          })
          .join("");

        let feedbackHtml = "";
        if (res) {
          const incomplete = res.emptyPred || res.emptyCalc || res.invalidCalc;
          if (incomplete) {
            const msgs = [];
            if (res.emptyPred) msgs.push("wybierz odpowiedź w Kroku A (Przewidywanie)");
            if (res.emptyCalc) msgs.push("wpisz wartość liczbową w Kroku B (Rachunek)");
            if (res.invalidCalc) msgs.push("wpisz poprawną liczbę w Kroku B (np. 3,4)");
            feedbackHtml = `<div class="ch-feedback is-warn">
              <div class="ch-feedback-head"><strong>Uzupełnij oba kroki:</strong> ${escHtml(msgs.join(" oraz "))}.</div>
            </div>`;
          } else {
            const solLines = item.solution
              .split("\n")
              .map(line => `<p>${fmtRich(line)}</p>`)
              .join("");
            feedbackHtml = `<div class="ch-feedback ${res.bothOk ? "is-ok" : "is-bad"}">
              <div class="ch-feedback-head">
                <strong>${res.bothOk ? "✓ Oba kroki poprawne — wyzwanie zaliczone!" : "Sprawdź wynik obu kroków"}</strong>
                <div class="ch-step-badges">
                  <span class="ch-res-pill ${res.predOk ? "is-ok" : "is-bad"}">Krok A: ${res.predOk ? "✓ Poprawnie" : "✗ Błędnie"}</span>
                  <span class="ch-res-pill ${res.calcOk ? "is-ok" : "is-bad"}">Krok B: ${res.calcOk ? "✓ Poprawnie" : `✗ Oczekiwano ${fmtPl(item.calc.expected)} ${item.calc.unit}`}</span>
                </div>
              </div>
              <div class="ch-trap">
                <span class="ch-trap-title">Pułapka myślowa</span>
                <p>${fmtRich(item.trap)}</p>
              </div>
              <div class="ch-solution">
                <span class="ch-solution-title">Wyjaśnienie krok po kroku</span>
                ${solLines}
              </div>
            </div>`;
          }
        }

        cardHtml = `
          <article class="ch-card" data-ch-id="${escHtml(item.id)}">
            <div class="ch-card-meta">
              <div class="ch-badges">
                <span class="ch-badge ${catCls}">${escHtml(catLabel)}</span>
                <span class="ch-badge is-sec">${escHtml(item.topic)} · ${escHtml(item.section)}</span>
                <span class="ch-badge is-lvl">${item.level.toUpperCase()}</span>
              </div>
              ${isDone ? `<span class="ch-solved-tag">✓ Zaliczone</span>` : `<span class="ch-unsolved-tag">Do rozwiązania</span>`}
            </div>

            <h3 class="ch-title">${fmtRich(item.title)}</h3>
            <p class="ch-context">${fmtRich(item.context)}</p>

            <section class="ch-step" aria-label="Krok A: Przewidywanie">
              <div class="ch-step-head">
                <span class="ch-step-num">Krok A</span>
                <strong>Przewidywanie</strong>
              </div>
              <p class="ch-step-prompt">${fmtRich(item.prediction.prompt)}</p>
              <div class="ch-choices">${optionsHtml}</div>
            </section>

            <section class="ch-step" aria-label="Krok B: Rachunek">
              <div class="ch-step-head">
                <span class="ch-step-num">Krok B</span>
                <strong>Rachunek</strong>
              </div>
              <p class="ch-step-prompt">${fmtRich(item.calc.prompt)}</p>
              <label class="ch-calc-row">
                <span class="ch-calc-label">${fmtRich(item.calc.label)}:</span>
                <span class="ch-calc-input-wrap">
                  <input type="text" inputmode="decimal" autocomplete="off" class="ch-calc-input" data-ch-calc value="${escHtml(draft.calc)}" placeholder="${escHtml(item.calc.placeholder)}">
                  <span class="ch-unit">${escHtml(item.calc.unit)}</span>
                </span>
                <small class="ch-tol-hint">Tolerancja ±2% · przecinek lub kropka</small>
              </label>
            </section>

            <div class="ch-actions">
              <button type="button" class="tr-btn-primary" data-ch-check>Sprawdź oba kroki</button>
              <div class="ch-nav-btns">
                <button type="button" class="tr-btn-quiet" data-ch-prev ${curIndex <= 0 ? "disabled" : ""}>← Poprzednie</button>
                <button type="button" class="tr-btn-quiet" data-ch-next ${curIndex < 0 || curIndex >= list.length - 1 ? "disabled" : ""}>Następne →</button>
              </div>
            </div>

            ${feedbackHtml}

            <footer class="ch-attribution">
              <span>${escHtml(licBadge)}${escHtml(sourcePart)}${sourceLink}</span>
            </footer>
          </article>
        `;
      }

      root.innerHTML = `
        <div class="ch-wrap">
          <div class="ch-topbar">
            <div class="ch-progress-box">
              <div class="ch-progress-head">
                <span class="ch-progress-label">Postęp wyzwań</span>
                <strong class="ch-progress-count" data-ch-progress>${solvedCount} / ${allCount} zaliczonych</strong>
              </div>
              <div class="ch-progress-track" aria-hidden="true">
                <div class="ch-progress-fill" style="width:${pct}%"></div>
              </div>
            </div>

            <div class="ch-filters">
              <div class="ch-filter-group" role="group" aria-label="Filtr kategorii">
                <button type="button" class="ch-filter-btn" data-ch-cat="all" aria-pressed="${ui.category === "all"}">Wszystkie (${allCount})</button>
                <button type="button" class="ch-filter-btn" data-ch-cat="creative" aria-pressed="${ui.category === "creative"}">Wyzwania (${creativeCount})</button>
                <button type="button" class="ch-filter-btn" data-ch-cat="paradox" aria-pressed="${ui.category === "paradox"}">Paradoksy (${paradoxCount})</button>
                ${oerCommCount ? `<button type="button" class="ch-filter-btn" data-ch-cat="oer-comm" aria-pressed="${ui.category === "oer-comm"}">Zbiory otwarte (${oerCommCount})</button>` : ""}
                ${oerNcCount ? `<button type="button" class="ch-filter-btn is-nc-filter" data-ch-cat="oer-nc" aria-pressed="${ui.category === "oer-nc"}">Zbiory akademickie (${oerNcCount})</button>` : ""}
              </div>
              <div class="ch-filter-group" role="group" aria-label="Filtr poziomu">
                <button type="button" class="ch-filter-btn" data-ch-lvl="all" aria-pressed="${ui.level === "all"}">Wszystkie poziomy</button>
                <button type="button" class="ch-filter-btn" data-ch-lvl="pp" aria-pressed="${ui.level === "pp"}">Podstawowa (PP)</button>
                <button type="button" class="ch-filter-btn" data-ch-lvl="pr" aria-pressed="${ui.level === "pr"}">Rozszerzona (PR)</button>
              </div>
            </div>
          </div>

          <div class="ch-list" aria-label="Lista wyzwań (${list.length})">${pillsHtml}</div>
          ${cardHtml}
        </div>
      `;
    }

    root.addEventListener("input", event => {
      const calcInput = event.target.closest("[data-ch-calc]");
      if (!calcInput) return;
      const card = calcInput.closest("[data-ch-id]");
      if (!card) return;
      const id = card.dataset.chId;
      ui.drafts[id] ??= { pred: "", calc: "" };
      ui.drafts[id].calc = calcInput.value;
    });

    root.addEventListener("change", event => {
      const radio = event.target.closest("[data-ch-pred]");
      if (!radio) return;
      const card = radio.closest("[data-ch-id]");
      if (!card) return;
      const id = card.dataset.chId;
      ui.drafts[id] ??= { pred: "", calc: "" };
      ui.drafts[id].pred = radio.value;
      card.querySelectorAll(".ch-choice-card").forEach(el => {
        el.classList.toggle("is-selected", el.contains(radio));
      });
    });

    root.addEventListener("keydown", event => {
      if (event.key === "Enter" && event.target.matches("[data-ch-calc]")) {
        event.preventDefault();
        const item = ALL_ITEMS.find(x => x.id === ui.selectedId);
        if (item) {
          checkItem(item);
          render();
        }
      }
    });

    root.addEventListener("click", event => {
      const catBtn = event.target.closest("[data-ch-cat]");
      if (catBtn) {
        ui.category = catBtn.dataset.chCat;
        render();
        return;
      }
      const lvlBtn = event.target.closest("[data-ch-lvl]");
      if (lvlBtn) {
        ui.userPickedLevel = true;
        ui.level = lvlBtn.dataset.chLvl;
        render();
        return;
      }
      const selBtn = event.target.closest("[data-ch-select]");
      if (selBtn) {
        ui.selectedId = selBtn.dataset.chSelect;
        render();
        return;
      }
      if (event.target.closest("[data-ch-check]")) {
        const item = ALL_ITEMS.find(x => x.id === ui.selectedId);
        if (item) {
          checkItem(item);
          render();
        }
        return;
      }
      if (event.target.closest("[data-ch-prev]")) {
        const list = visibleItems();
        const idx = list.findIndex(x => x.id === ui.selectedId);
        if (idx > 0) {
          ui.selectedId = list[idx - 1].id;
          render();
        }
        return;
      }
      if (event.target.closest("[data-ch-next]")) {
        const list = visibleItems();
        const idx = list.findIndex(x => x.id === ui.selectedId);
        if (idx >= 0 && idx < list.length - 1) {
          ui.selectedId = list[idx + 1].id;
          render();
        }
      }
    });

    render();
  }

  window.mountChallenges = mount;

  return {
    STORAGE_KEY,
    ITEMS: ALL_ITEMS,
    mount,
    validateAll,
    getSolvedIds: () => [...loadSolved()],
    isSolved: id => loadSolved().has(id),
  };
})();

var mountChallenges = window.FizChallenges.mount;
