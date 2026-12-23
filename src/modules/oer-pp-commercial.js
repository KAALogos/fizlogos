/* =====================================================================
   fizLOGOS — Bank zadań OER · Warstwa komercyjna (CC BY 3.0 / CC BY 4.0)
   12 zadań: 6 adaptacji ZPE/PW (CC BY 3.0) + 6 adaptacji OpenStax College
   Physics 1e 2012 (CC BY 4.0). Dołączane w obu buildach (full i commercial).
   ===================================================================== */

window.FizOerCommercial = [
  /* --- ZPE / Politechnika Warszawska (CC BY 3.0) --- */
  {
    id: "oer-zpe-fridge",
    category: "oer-comm",
    topic: "P1",
    section: "Prąd elektryczny",
    level: "pp",
    title: "Ile prądu zużywa lodówka?",
    context:
      "Na etykiecie energetycznej lodówki podano roczne zużycie energii elektrycznej E = 438 kWh (rok liczy 365 dób = 8760 godzin). Lodówka pracuje z przerwami przez cały rok, podłączona do sieci 230 V.",
    prediction: {
      prompt: "Jak średnia moc pobierana przez lodówkę wypada na tle typowej mocy jej sprężarki (ok. 150 W)?",
      options: [
        { id: "same", label: "Jest równa 150 W, bo lodówka jest podłączona do gniazdka bez przerwy." },
        { id: "lower", label: "Jest wyraźnie mniejsza niż 150 W, ponieważ termostat okresowo wyłącza sprężarkę." },
        { id: "higher", label: "Jest większa niż 150 W ze względu na straty w przewodach." },
      ],
      correct: "lower",
    },
    calc: {
      prompt: "Oblicz średnią moc elektryczną pobieraną przez lodówkę w ciągu roku (w watach).",
      label: "Moc średnia P_śr",
      expected: 50,
      unit: "W",
      tol: 1,
      placeholder: "np. 50",
    },
    trap:
      "Mylenie kilowatogodzin (jednostki energii) z kilowatami (jednostką mocy) oraz zapominanie o zamianie 438 kWh na 438 000 Wh przed podzieleniem przez 8760 h.",
    solution:
      "1. Zamieniamy energię na watogodziny: E = 438 kWh = 438 000 Wh.\n" +
      "2. Rok trwa t = 365 · 24 h = 8760 h.\n" +
      "3. Średnia moc: P_śr = E / t = 438 000 Wh / 8760 h = 50,0 W.\n" +
      "4. Przy napięciu 230 V odpowiada to średniemu natężeniu prądu I ≈ 50 / 230 ≈ 0,22 A.",
    meta: {
      license: "CC-BY-3.0",
      tier: "commercial",
      author: "Politechnika Warszawska · Zrozumieć świat (adaptacja fizLOGOS)",
      source: "ZPE / PW · ćw. 4",
      sourceUrl: "https://zpe.gov.pl/a/sprawdz-sie/D1HaYpCHj",
      licenseVerifiedAt: "2026-12-23",
      modified: true,
    },
  },
  {
    id: "oer-zpe-kettle",
    category: "oer-comm",
    topic: "01",
    section: "Termodynamika",
    level: "pp",
    title: "Czajnik jako przyrząd pomiarowy",
    context:
      "Czajnik elektryczny o mocy P = 2000 W i sprawności η = 84% ogrzał m = 1,0 kg wody o ΔT = 80 K w czasie t = 200 s.",
    prediction: {
      prompt: "Co stanie się z wyznaczoną wartością ciepła właściwego wody, jeśli eksperymentator zapomni uwzględnić straty energii (przyjmie η = 100%)?",
      options: [
        { id: "high", label: "Otrzyma zawyżony wynik, bo przypisze wodzie także energię oddaną do otoczenia." },
        { id: "low", label: "Otrzyma zaniżony wynik, bo straty zmniejszają moc czajnika." },
        { id: "same", label: "Wynik będzie identyczny, bo sprawność skraca się we wzorze." },
      ],
      correct: "high",
    },
    calc: {
      prompt: "Oblicz ciepło właściwe wody c_w na podstawie danych z doświadczenia (w J/(kg·K)).",
      label: "Ciepło właściwe c_w",
      expected: 4200,
      unit: "J/(kg·K)",
      tol: 60,
      placeholder: "np. 4200",
    },
    trap:
      "Pominięcie sprawności η = 0,84 daje zawyżony wynik 5000 J/(kg·K) zamiast rzeczywistego 4200 J/(kg·K).",
    solution:
      "1. Energia elektryczna pobrana przez czajnik: E = P · t = 2000 W · 200 s = 400 000 J.\n" +
      "2. Ciepło rzeczywiście przekazane wodzie: Q = η · E = 0,84 · 400 000 J = 336 000 J.\n" +
      "3. Z wzoru Q = m · c_w · ΔT wyznaczamy: c_w = Q / (m · ΔT) = 336 000 / (1,0 · 80) = 4200 J/(kg·K).",
    meta: {
      license: "CC-BY-3.0",
      tier: "commercial",
      author: "Politechnika Warszawska · Zrozumieć świat (adaptacja fizLOGOS)",
      source: "ZPE / PW · ćw. 6",
      sourceUrl: "https://zpe.gov.pl/a/sprawdz-sie/D1HaYpCHj",
      licenseVerifiedAt: "2026-12-23",
      modified: true,
    },
  },
  {
    id: "oer-zpe-home",
    category: "oer-comm",
    topic: "P1",
    section: "Prąd elektryczny",
    level: "pp",
    title: "Czy domowa instalacja wytrzyma obciążenie?",
    context:
      "Do jednego obwodu kuchennego (napięcie U = 230 V, bezpiecznik I_max = 16 A) podłączono równolegle trzy urządzenia: czajnik 2300 W, kuchenkę mikrofalową 1150 W i toster 690 W.",
    prediction: {
      prompt: "Czy bezpiecznik 16 A pozwoli na jednoczesną pracę wszystkich trzech urządzeń?",
      options: [
        { id: "ok", label: "Tak — napięcie 230 V dzieli się między trzy urządzenia, więc prąd maleje." },
        { id: "trip", label: "Nie — w połączeniu równoległym prądy urządzeń dodają się i przekroczą 16 A." },
        { id: "half", label: "Tak, o ile najpierw włączy się czajnik, a potem toster." },
      ],
      correct: "trip",
    },
    calc: {
      prompt: "Oblicz łączne natężenie prądu pobieranego przez wszystkie trzy urządzenia jednocześnie.",
      label: "Łączny prąd I",
      expected: 18.0,
      unit: "A",
      tol: 0.3,
      placeholder: "np. 18",
    },
    trap:
      "Przekonanie, że dołączanie kolejnych odbiorników do listwy zmniejsza prąd. W instalacji domowej gniazdka są połączone RÓWNOLEGLE, więc prądy sumują się zgodnie z I prawem Kirchhoffa.",
    solution:
      "1. Łączna moc pobierana w obwodzie: P = 2300 + 1150 + 690 = 4140 W.\n" +
      "2. Natężenia prądów poszczególnych urządzeń: I₁ = 10 A, I₂ = 5 A, I₃ = 3 A.\n" +
      "3. Całkowity prąd z I prawa Kirchhoffa: I = P / U = 4140 / 230 = 18,0 A > 16 A — bezpiecznik rozłączy obwód.",
    meta: {
      license: "CC-BY-3.0",
      tier: "commercial",
      author: "Politechnika Warszawska · Zrozumieć świat (adaptacja fizLOGOS)",
      source: "ZPE / PW · I prawo Kirchhoffa",
      sourceUrl: "https://zpe.gov.pl/a/sprawdz-sie/DVSDiLIXX",
      licenseVerifiedAt: "2026-12-23",
      modified: true,
    },
  },
  {
    id: "oer-zpe-hoist",
    category: "oer-comm",
    topic: "M2",
    section: "Mechanika",
    level: "pr",
    title: "Elektryczna dźwignica",
    context:
      "Silnik elektryczny zasilany napięciem U = 240 V napędza bęben dźwignicy podnoszącej jednostajnie ładunek o masie m = 100 kg z szybkością v = 0,60 m/s (g = 10 m/s²). Sprawność całego mechanizmu wynosi η = 75%.",
    prediction: {
      prompt: "Jak zmieni się natężenie prądu pobieranego przez silnik, jeśli sprawność dźwignicy spadnie z 75% do 50% przy tej samej prędkości podnoszenia?",
      options: [
        { id: "up", label: "Wzrośnie — silnik musi pobrać większą moc elektryczną, aby wykonać tę samą pracę mechaniczną." },
        { id: "down", label: "Zmaleje — niższa sprawność oznacza mniejszy pobór prądu." },
        { id: "same", label: "Nie zmieni się, bo napięcie 240 V jest stałe." },
      ],
      correct: "up",
    },
    calc: {
      prompt: "Oblicz natężenie prądu I pobieranego przez silnik podczas jednostajnego podnoszenia ładunku.",
      label: "Natężenie prądu I",
      expected: 3.33,
      unit: "A",
      tol: 0.07,
      placeholder: "np. 3,33",
    },
    trap:
      "Mnożenie zamiast dzielenia przez sprawność η: moc elektryczna pobierana P_el = P_mech / η jest WIĘKSZA niż użyteczna moc mechaniczna P_mech = m·g·v.",
    solution:
      "1. Moc mechaniczna potrzebna do jednostajnego podnoszenia: P_mech = F · v = m · g · v = 100 · 10 · 0,60 = 600 W.\n" +
      "2. Moc elektryczna pobierana przez silnik: P_el = P_mech / η = 600 W / 0,75 = 800 W.\n" +
      "3. Natężenie prądu: I = P_el / U = 800 W / 240 V ≈ 3,33 A.",
    meta: {
      license: "CC-BY-3.0",
      tier: "commercial",
      author: "Politechnika Warszawska · Zrozumieć świat (adaptacja fizLOGOS)",
      source: "ZPE / PW · ćw. 5",
      sourceUrl: "https://zpe.gov.pl/a/sprawdz-sie/D1HaYpCHj",
      licenseVerifiedAt: "2026-12-23",
      modified: true,
    },
  },
  {
    id: "oer-zpe-battery",
    category: "oer-comm",
    topic: "P2",
    section: "Prąd elektryczny",
    level: "pr",
    title: "Ile energii marnuje bateria?",
    context:
      "Do ogniwa o sile elektromotorycznej ε i oporze wewnętrznym r = 1,0 Ω podłączono odbiornik o oporze R = 4,0 Ω. Sprawnością ogniwa nazywamy stosunek mocy wydzielonej na odbiorniku R do całkowitej mocy źródła.",
    prediction: {
      prompt: "Kiedy sprawność energetyczna ogniwa (η = P_R / P_całk) jest największa?",
      options: [
        { id: "match", label: "Gdy R = r (wtedy sprawność wynosi 100%)." },
        { id: "large", label: "Gdy R >> r — wtedy prawie całe napięcie odkłada się na odbiorniku, a nie na oporze r." },
        { id: "small", label: "Gdy R << r, bo płynie maksymalny prąd." },
      ],
      correct: "large",
    },
    calc: {
      prompt: "Oblicz sprawność ogniwa η w procentach dla r = 1,0 Ω i R = 4,0 Ω.",
      label: "Sprawność η",
      expected: 80,
      unit: "%",
      tol: 1.5,
      placeholder: "np. 80",
    },
    trap:
      "Mylenie warunku maksymalnej MOCY na odbiorniku (R = r, gdzie sprawność to zaledwie 50%) z warunkiem maksymalnej SPRAWNOŚCI (R >> r, gdzie η → 100%).",
    solution:
      "1. Moc użyteczna na odbiorniku: P_R = I² · R; moc całkowita źródła: P_całk = I² · (R + r).\n" +
      "2. Iloraz mocy: η = R / (R + r) — nie zależy od wartości SEM!\n" +
      "3. Dla R = 4,0 Ω i r = 1,0 Ω: η = 4 / (4 + 1) = 4/5 = 0,80 = 80%.",
    meta: {
      license: "CC-BY-3.0",
      tier: "commercial",
      author: "Politechnika Warszawska · Zrozumieć świat (adaptacja fizLOGOS)",
      source: "ZPE / PW · ćw. 8",
      sourceUrl: "https://zpe.gov.pl/a/sprawdz-sie/DdSXwIXYN",
      licenseVerifiedAt: "2026-12-23",
      modified: true,
    },
  },
  {
    id: "oer-zpe-pot",
    category: "oer-comm",
    topic: "P1",
    section: "Prąd elektryczny",
    level: "pr",
    title: "Dlaczego połowa napięcia to nie połowa mocy?",
    context:
      "Głośnik o stałym oporze R = 8,0 Ω podłączony jest najpierw do napięcia U₁ = 12 V, a po przesunięciu potencjometru napięcie na nim spada o połowę, do U₂ = 6,0 V.",
    prediction: {
      prompt: "Jak zmieni się moc elektryczna wydzielana w głośniku po dwukrotnym zmniejszeniu napięcia?",
      options: [
        { id: "half", label: "Zmaleje dwukrotnie, bo P = U · I." },
        { id: "quarter", label: "Zmaleje czterokrotnie, bo przy stałym oporze R maleje zarówno U, jak i prąd I = U/R." },
        { id: "same", label: "Pozostanie stała, bo opór głośnika się nie zmienił." },
      ],
      correct: "quarter",
    },
    calc: {
      prompt: "Oblicz moc P₂ wydzielaną w głośniku przy obniżonym napięciu U₂ = 6,0 V (w watach).",
      label: "Moc P₂",
      expected: 4.5,
      unit: "W",
      tol: 0.1,
      placeholder: "np. 4,5",
    },
    trap:
      "Użycie wzoru P = U·I z błędnym założeniem, że prąd I nie zmienia się przy zmianie napięcia. Dla stałego R mamy P = U²/R, więc spadek U o połowę daje moc równą 1/4 początkowej (z 18 W do 4,5 W).",
    solution:
      "1. Moc początkowa: P₁ = U₁² / R = 12² / 8 = 144 / 8 = 18,0 W.\n" +
      "2. Moc przy U₂ = 6,0 V: P₂ = U₂² / R = 6² / 8 = 36 / 8 = 4,5 W.\n" +
      "3. Stosunek mocy: P₁ / P₂ = 18 / 4,5 = 4 — dwukrotny spadek napięcia zmniejsza moc czterokrotnie.",
    meta: {
      license: "CC-BY-3.0",
      tier: "commercial",
      author: "Politechnika Warszawska · Zrozumieć świat (adaptacja fizLOGOS)",
      source: "ZPE / PW · Konstruowanie obwodów",
      sourceUrl: "https://zpe.gov.pl/a/sprawdz-sie/DDku5zLNP",
      licenseVerifiedAt: "2026-12-23",
      modified: true,
    },
  },

  /* --- OpenStax College Physics 1e (2012 · CC BY 4.0) --- */
  {
    id: "oer-os1-sprinter",
    category: "oer-comm",
    topic: "M1",
    section: "Mechanika",
    level: "pp",
    title: "Sprinter — rekonstrukcja biegu na 100 m",
    context:
      "Sprinter startuje ze spoczynku i rozpędza się ze stałym przyspieszeniem do prędkości v = 10,0 m/s w czasie t₁ = 2,0 s. Pozostałą część dystansu 100 m pokonuje ruchem jednostajnym z prędkością 10,0 m/s.",
    prediction: {
      prompt: "Jaką drogę przebywa sprinter w pierwszej fazie rozpędzania (0–2,0 s)?",
      options: [
        { id: "20", label: "20 m — ponieważ 10 m/s · 2 s = 20 m." },
        { id: "10", label: "10 m — pole trójkąta pod wykresem v(t) wynosi ½ · 2 s · 10 m/s." },
        { id: "5", label: "5 m — bo średnie przyspieszenie wynosi 5 m/s²." },
      ],
      correct: "10",
    },
    calc: {
      prompt: "Oblicz całkowity czas biegu sprintera na dystansie 100 m (w sekundach).",
      label: "Czas całkowity t",
      expected: 11.0,
      unit: "s",
      tol: 0.15,
      placeholder: "np. 11,0",
    },
    trap:
      "Policzono drogę rozpędzania jak w ruchu jednostajnym (20 m zamiast 10 m) albo zapomniano dodać czas fazy rozpędzania t₁ = 2,0 s do czasu biegu jednostajnego.",
    solution:
      "1. Droga w fazie rozpędzania (pole trójkąta na wykresie v(t)): s₁ = ½ · v · t₁ = ½ · 10 · 2,0 = 10 m.\n" +
      "2. Pozostała droga w ruchu jednostajnym: s₂ = 100 m − 10 m = 90 m.\n" +
      "3. Czas biegu jednostajnego: t₂ = s₂ / v = 90 / 10 = 9,0 s.\n" +
      "4. Całkowity czas biegu: t = t₁ + t₂ = 2,0 + 9,0 = 11,0 s.",
    meta: {
      license: "CC-BY-4.0",
      tier: "commercial",
      author: "P. P. Urone, R. Hinrichs · OpenStax (adaptacja fizLOGOS)",
      source: "OpenStax College Physics 1e (2012), rozdz. 2",
      sourceUrl: "https://openstax.org/books/college-physics/pages/2-problems-exercises",
      licenseVerifiedAt: "2026-12-23",
      modified: true,
    },
  },
  {
    id: "oer-os1-ice",
    category: "oer-comm",
    topic: "M5",
    section: "Mechanika",
    level: "pp",
    title: "Topniejący czysty lód w szklance",
    context:
      "W szklance wypełnionej po brzegi czystą wodą (ρ_w = 1,0 g/cm³) pływa czysta kostka lodu o masie m = 45 g (bez żadnych wtopionych ciał). Część kostki wystaje ponad krawędź szklanki.",
    prediction: {
      prompt: "Czy woda przeleje się przez krawędź szklanki, gdy kostka lodu całkowicie się stopi?",
      options: [
        { id: "overflow", label: "Tak — wystająca ponad brzeg część lodu po stopieniu zwiększy objętość wody." },
        { id: "same", label: "Nie — stopiony lód zajmie dokładnie taką objętość, jaką wcześniej wypierała zanurzona część kostki." },
        { id: "drop", label: "Poziom wody opadnie, bo lód ma mniejszą gęstość niż woda." },
      ],
      correct: "same",
    },
    calc: {
      prompt: "Jaką objętość wody (w cm³) wypierała zanurzona część pływającej kostki o masie 45 g?",
      label: "Objętość wyparta V_zan",
      expected: 45,
      unit: "cm³",
      tol: 0.8,
      placeholder: "np. 45",
    },
    trap:
      "Sugerowanie się objętością wystającej części lodu. Ponieważ lód pływa, ciężar wypartej wody równa się ciężarowi CAŁEJ kostki — po stopieniu zamienia się ona dokładnie w 45 cm³ wody.",
    solution:
      "1. Warunek pływania: F_w = F_g, czyli ρ_w · g · V_zan = m · g.\n" +
      "2. Stąd objętość wypartej wody: V_zan = m / ρ_w = 45 g / (1,0 g/cm³) = 45 cm³.\n" +
      "3. Po stopieniu 45 g lodu powstaje dokładnie 45 g wody o objętości V_wody = 45 cm³ = V_zan — poziom się nie zmienia.",
    meta: {
      license: "CC-BY-4.0",
      tier: "commercial",
      author: "P. P. Urone, R. Hinrichs · OpenStax (adaptacja fizLOGOS)",
      source: "OpenStax College Physics 1e (2012), rozdz. 11",
      sourceUrl: "https://openstax.org/books/college-physics/pages/11-conceptual-questions",
      licenseVerifiedAt: "2026-12-23",
      modified: true,
    },
  },
  {
    id: "oer-os1-corner",
    category: "oer-comm",
    topic: "M3",
    section: "Mechanika",
    level: "pr",
    title: "Dlaczego kierowcy ścinają zakręty?",
    context:
      "Samochód pokonuje płaski zakręt po łuku o promieniu r = 50 m. Współczynnik tarcia statycznego opon o suchy asfalt wynosi μ = 0,80 (przyjmij g = 10 m/s²).",
    prediction: {
      prompt: "Jak zmieni się maksymalna bezpieczna prędkość na zakręcie, jeśli masa samochodu wzrośnie dwukrotnie (przy tych samych oponach)?",
      options: [
        { id: "same", label: "Nie zmieni się — masa skraca się w równaniu m·v²/r = μ·m·g." },
        { id: "down", label: "Zmaleje, bo cięższy samochód trudniej utrzymać na zakręcie." },
        { id: "up", label: "Wzrośnie, bo większy nacisk zwiększa siłę tarcia." },
      ],
      correct: "same",
    },
    calc: {
      prompt: "Oblicz maksymalną prędkość samochodu na tym zakręcie bez poślizgu (w m/s).",
      label: "Prędkość maks. v_max",
      expected: 20.0,
      unit: "m/s",
      tol: 0.4,
      placeholder: "np. 20",
    },
    trap:
      "Intuicja podpowiada, że masa wpływa na v_max — tymczasem większa masa zwiększa proporcjonalnie zarówno wymaganą siłę dośrodkową, jak i maksymalne tarcie statyczne. Ścinanie zakrętu zwiększa promień r, a więc podnosi v_max = √(μ·g·r).",
    solution:
      "1. Rolę siły dośrodkowej pełni tarcie statyczne: m·v²/r ≤ μ·m·g.\n" +
      "2. Masa m skraca się: v_max = √(μ · g · r).\n" +
      "3. Podstawiamy dane: v_max = √(0,80 · 10 · 50) = √400 = 20,0 m/s (72 km/h).",
    meta: {
      license: "CC-BY-4.0",
      tier: "commercial",
      author: "P. P. Urone, R. Hinrichs · OpenStax (adaptacja fizLOGOS)",
      source: "OpenStax College Physics 1e (2012), rozdz. 6",
      sourceUrl: "https://openstax.org/books/college-physics/pages/6-conceptual-questions",
      licenseVerifiedAt: "2026-12-23",
      modified: true,
    },
  },
  {
    id: "oer-os1-chalk",
    category: "oer-comm",
    topic: "M2",
    section: "Mechanika",
    level: "pr",
    title: "Skrzypiąca kreda — tarcie statyczne i kinetyczne",
    context:
      "Klocek o masie m = 2,0 kg leży na poziomej desce (g = 10 m/s²). Siłomierz pokazuje, że klocek rusza z miejsca dopiero przy poziomej sile F_s = 10 N, a do utrzymania ruchu jednostajnego wystarcza siła F_k = 6,0 N.",
    prediction: {
      prompt: "Dlaczego kreda na tablicy (lub skrzypiące drzwi) wpada w drgania „przyklej-poślizgnij” (stick-slip)?",
      options: [
        { id: "gt", label: "Bo maksymalne tarcie statyczne jest większe od kinetycznego — po zerwaniu spoczynku nadwyżka siły nagle przyspiesza ciało." },
        { id: "lt", label: "Bo tarcie kinetyczne jest zawsze większe od statycznego." },
        { id: "eq", label: "Bo oba współczynniki tarcia są równe, lecz zmienia się masa kredy." },
      ],
      correct: "gt",
    },
    calc: {
      prompt: "Oblicz współczynnik tarcia kinetycznego μ_k między klockiem a deską.",
      label: "Współczynnik μ_k",
      expected: 0.3,
      unit: "",
      tol: 0.01,
      placeholder: "np. 0,30",
    },
    trap:
      "Użycie siły potrzebnej do ruszenia (10 N → μ_s = 0,50) zamiast siły w ruchu jednostajnym (6,0 N → μ_k = 0,30).",
    solution:
      "1. Siła nacisku na poziomą deskę: F_N = m · g = 2,0 · 10 = 20 N.\n" +
      "2. W ruchu jednostajnym siła ciągu równoważy tarcie kinetyczne: T_k = F_k = 6,0 N.\n" +
      "3. Współczynnik tarcia kinetycznego: μ_k = T_k / F_N = 6,0 / 20 = 0,30 (natomiast μ_s = 10 / 20 = 0,50).",
    meta: {
      license: "CC-BY-4.0",
      tier: "commercial",
      author: "P. P. Urone, R. Hinrichs · OpenStax (adaptacja fizLOGOS)",
      source: "OpenStax College Physics 1e (2012), rozdz. 5",
      sourceUrl: "https://openstax.org/books/college-physics/pages/5-conceptual-questions",
      licenseVerifiedAt: "2026-12-23",
      modified: true,
    },
  },
  {
    id: "oer-os1-switch",
    category: "oer-comm",
    topic: "P1",
    section: "Prąd elektryczny",
    level: "pp",
    title: "Napięcie na otwartym wyłączniku",
    context:
      "Idealny akumulator o napięciu ε = 12 V zasila szeregowo połączoną żarówkę o oporze R = 6,0 Ω oraz wyłącznik. Wyłącznik jest OTWARTY, więc w obwodzie nie płynie prąd (I = 0). Idealny woltomierz podłączono równolegle do zacisków otwartego wyłącznika.",
    prediction: {
      prompt: "Co wskaże idealny woltomierz podłączony do zacisków otwartego wyłącznika?",
      options: [
        { id: "zero", label: "0 V — skoro w obwodzie nie płynie prąd, to nigdzie nie ma napięcia." },
        { id: "full", label: "12 V — na żarówce spadek napięcia I·R = 0, więc pełna różnica potencjałów źródła występuje na przerwie." },
        { id: "half", label: "6 V — napięcie dzieli się po równo między żarówkę a wyłącznik." },
      ],
      correct: "full",
    },
    calc: {
      prompt: "Jakie napięcie (w woltach) wskaże idealny woltomierz na zaciskach otwartego wyłącznika?",
      label: "Napięcie U_wył",
      expected: 12,
      unit: "V",
      tol: 0.2,
      placeholder: "np. 12",
    },
    trap:
      "Przekonanie, że „brak prądu = brak napięcia”. Prąd to przepływ ładunku, a napięcie to różnica potencjałów — w gniazdku bez wtyczki też nie płynie prąd, a napięcie wynosi 230 V!",
    solution:
      "1. Gdy wyłącznik jest otwarty, I = 0, więc spadek napięcia na żarówce wynosi U_R = I · R = 0 V.\n" +
      "2. Z II prawa Kirchhoffa dla oczka: ε − U_R − U_wył = 0.\n" +
      "3. Stąd U_wył = ε = 12 V (jeden zacisk wyłącznika ma potencjał bieguna +, a drugi przez żarówkę potencjał bieguna −).",
    meta: {
      license: "CC-BY-4.0",
      tier: "commercial",
      author: "P. P. Urone, R. Hinrichs · OpenStax (adaptacja fizLOGOS)",
      source: "OpenStax College Physics 1e (2012), rozdz. 21",
      sourceUrl: "https://openstax.org/books/college-physics/pages/21-conceptual-questions",
      licenseVerifiedAt: "2026-12-23",
      modified: true,
    },
  },
  {
    id: "oer-os1-pool",
    category: "oer-comm",
    topic: "FO02",
    section: "Fale i optyka",
    level: "pp",
    title: "Dlaczego dno basenu wydaje się płytsze?",
    context:
      "Patrząc niemal pionowo z góry na dno basenu wypełnionego czystą wodą (współczynnik załamania n_w = 1,33, rzeczywista głębokość h_rz = 2,00 m), obserwator widzi pozorny obraz dna płycej niż w rzeczywistości.",
    prediction: {
      prompt: "Jakie zjawisko optyczne powoduje, że dno basenu wydaje się uniesione ku górze?",
      options: [
        { id: "refract", label: "Załamanie światła wychodzącego z wody do powietrza (promienie załamują się od normalnej)." },
        { id: "reflect", label: "Całkowite wewnętrzne odbicie na powierzchni wody." },
        { id: "diffract", label: "Dyfrakcja światła na falach powierzchniowych." },
      ],
      correct: "refract",
    },
    calc: {
      prompt: "Oblicz pozorną głębokość basenu h_poz dla obserwacji niemal prostopadłej (h_poz ≈ h_rz / n_w), w metrach.",
      label: "Pozorna głębokość h_poz",
      expected: 1.5,
      unit: "m",
      tol: 0.04,
      placeholder: "np. 1,50",
    },
    trap:
      "Mnożenie przez n_w zamiast dzielenia (2,00 · 1,33 = 2,66 m dałoby basen GŁĘBSZY, co jest sprzeczne z obserwacją).",
    solution:
      "1. Promienie biegnące od dna ku powietrzu przechodzą z ośrodka gęstszego optycznie (woda) do rzadszego (powietrze), więc odchylają się od normalnej.\n" +
      "2. Przedłużenia promieni załamanych przecinają się bliżej powierzchni wody — na pozornej głębokości h_poz ≈ h_rz / n_w.\n" +
      "3. Podstawiając dane: h_poz = 2,00 m / 1,33 ≈ 1,50 m.",
    meta: {
      license: "CC-BY-4.0",
      tier: "commercial",
      author: "P. P. Urone, R. Hinrichs · OpenStax (adaptacja fizLOGOS)",
      source: "OpenStax College Physics 1e (2012), rozdz. 25",
      sourceUrl: "https://openstax.org/books/college-physics/pages/25-conceptual-questions",
      licenseVerifiedAt: "2026-12-23",
      modified: true,
    },
  },
];
