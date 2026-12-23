/* =====================================================================
   fizLOGOS — Bank zadań OER · Warstwa NIEKOMERCYJNA (CC BY-NC-SA)
   6 zadań: 3 z OpenStax College Physics 2e (CC BY-NC-SA 4.0),
   2 z MIT OpenCourseWare (CC BY-NC-SA 4.0) i 1 z WeBWorK OPL (CC BY-NC-SA 3.0).
   UWAGA PRAWNA: ten plik jest dołączany WYŁĄCZNIE w buildzie --tier full
   i jest fizycznie wycinany przy budowaniu paczki --tier commercial.
   ===================================================================== */

window.FizOerNonCommercial = [
  /* --- OpenStax College Physics 2e (CC BY-NC-SA 4.0) --- */
  {
    id: "nc-os2-ev-brake",
    category: "oer-nc",
    topic: "M1",
    section: "Mechanika",
    level: "pp",
    title: "Hamowanie rekuperacyjne auta elektrycznego",
    context:
      "Samochód elektryczny o masie m = 1500 kg jedzie po poziomej drodze z prędkością v = 20 m/s (72 km/h) i hamuje do zatrzymania. Układ rekuperacji zamienia 60% energii kinetycznej pojazdu w energię elektryczną wracającą do akumulatora.",
    prediction: {
      prompt: "Ile razy więcej energii kinetycznej ma samochód przy prędkości 20 m/s w porównaniu do 10 m/s?",
      options: [
        { id: "2x", label: "Dwukrotnie więcej, bo pęd wzrósł dwukrotnie." },
        { id: "4x", label: "Czterokrotnie więcej, bo energia kinetyczna zależy od kwadratu prędkości (½mv²)." },
        { id: "same", label: "Tyle samo, bo masa auta się nie zmienia." },
      ],
      correct: "4x",
    },
    calc: {
      prompt: "Oblicz ilość energii (w kilodżulach) odzyskanej do akumulatora podczas zatrzymania z 20 m/s.",
      label: "Energia odzyskana E_odz",
      expected: 180,
      unit: "kJ",
      tol: 3,
      placeholder: "np. 180",
    },
    trap:
      "Zapomnienie o czynniku ½ we wzorze E_k = ½mv² (co daje 360 kJ) lub o współczynniku sprawności rekuperacji 60% (300 kJ).",
    solution:
      "1. Początkowa energia kinetyczna: E_k = ½ · m · v² = 0,5 · 1500 · 20² = 300 000 J = 300 kJ.\n" +
      "2. Energia odzyskana do akumulatora (60%): E_odz = 0,60 · 300 kJ = 180 kJ.",
    meta: {
      license: "CC-BY-NC-SA-4.0",
      tier: "noncommercial",
      author: "OpenStax College Physics 2e (adaptacja fizLOGOS)",
      source: "OpenStax College Physics 2e",
      sourceUrl: "https://openstax.org/books/college-physics-2e/pages/preface",
      licenseVerifiedAt: "2026-12-23",
      modified: true,
    },
  },
  {
    id: "nc-os2-solar",
    category: "oer-nc",
    topic: "FO02",
    section: "Fale i optyka",
    level: "pp",
    title: "Moc panelu fotowoltaicznego",
    context:
      "Na panel fotowoltaiczny o powierzchni S = 1,6 m² pada prostopadle promieniowanie słoneczne o natężeniu I = 1000 W/m². Sprawność przetwarzania światła na energię elektryczną wynosi η = 20%.",
    prediction: {
      prompt: "Co stanie się z mocą elektryczną panelu, jeśli promienie słoneczne będą padać pod kątem 60° do normalnej zamiast prostopadle?",
      options: [
        { id: "half", label: "Zmaleje o połowę, bo efektywna powierzchnia oświetlona zmniejsza się jak cos 60° = 0,5." },
        { id: "same", label: "Nie zmieni się, bo powierzchnia panelu jest stała." },
        { id: "up", label: "Wzrośnie, bo światło pokonuje dłuższą drogę w szkle." },
      ],
      correct: "half",
    },
    calc: {
      prompt: "Oblicz moc elektryczną uzyskiwaną z tego panelu przy padaniu prostopadłym (w watach).",
      label: "Moc elektryczna P_el",
      expected: 320,
      unit: "W",
      tol: 5,
      placeholder: "np. 320",
    },
    trap:
      "Podanie całkowitej mocy padającego promieniowania (1600 W) bez przemnożenia przez sprawność 20%.",
    solution:
      "1. Moc promieniowania padającego na panel: P_pad = I · S = 1000 W/m² · 1,6 m² = 1600 W.\n" +
      "2. Moc elektryczna przy sprawności η = 20%: P_el = 0,20 · 1600 W = 320 W.",
    meta: {
      license: "CC-BY-NC-SA-4.0",
      tier: "noncommercial",
      author: "OpenStax College Physics 2e (adaptacja fizLOGOS)",
      source: "OpenStax College Physics 2e",
      sourceUrl: "https://openstax.org/books/college-physics-2e/pages/preface",
      licenseVerifiedAt: "2026-12-23",
      modified: true,
    },
  },
  {
    id: "nc-os2-pet",
    category: "oer-nc",
    topic: "FJ01",
    section: "Fizyka jądrowa",
    level: "pr",
    title: "Anihilacja pozytonu w tomografii PET",
    context:
      "W medycznej tomografii PET pozyton (e⁺) zderza się niemal w spoczynku z elektronem (e⁻). Oba ulegają anihilacji, zamieniając swoją energię spoczynkową (m_e·c² = 0,511 MeV dla każdej cząstki) w dwa identyczne fotony promieniowania γ.",
    prediction: {
      prompt: "Dlaczego w anihilacji spoczywającej pary e⁺ + e⁻ powstają DWA fotony lecące w przeciwnych kierunkach, a nie jeden foton o energii 1,022 MeV?",
      options: [
        { id: "momentum", label: "Z zasady zachowania pędu — początkowy pęd układu wynosi 0, więc pojedynczy foton nie mógłby go zachować." },
        { id: "charge", label: "Z zasady zachowania ładunku elektrycznego." },
        { id: "speed", label: "Bo jeden foton poruszałby się szybciej niż c." },
      ],
      correct: "momentum",
    },
    calc: {
      prompt: "Jaką energię (w MeV) ma każdy z dwóch powstałych fotonów γ?",
      label: "Energia fotonu E_γ",
      expected: 0.511,
      unit: "MeV",
      tol: 0.01,
      placeholder: "np. 0,511",
    },
    trap:
      "Podanie łącznej energii obu cząstek (1,022 MeV) jako energii JEDNEGO fotonu.",
    solution:
      "1. Całkowita energia spoczynkowa pary e⁺ + e⁻: E_całk = 2 · m_e·c² = 2 · 0,511 MeV = 1,022 MeV.\n" +
      "2. Ponieważ pęd początkowy wynosi 0, dwa fotony muszą mieć przeciwne pędy i równe energie: E_γ = E_całk / 2 = 0,511 MeV.",
    meta: {
      license: "CC-BY-NC-SA-4.0",
      tier: "noncommercial",
      author: "OpenStax College Physics 2e (adaptacja fizLOGOS)",
      source: "OpenStax College Physics 2e",
      sourceUrl: "https://openstax.org/books/college-physics-2e/pages/preface",
      licenseVerifiedAt: "2026-12-23",
      modified: true,
    },
  },

  /* --- MIT OpenCourseWare (CC BY-NC-SA 4.0) --- */
  {
    id: "nc-mit-elevator",
    category: "oer-nc",
    topic: "M2",
    section: "Mechanika",
    level: "pp",
    title: "Waga łazienkowa w ruszającej windzie",
    context:
      "Uczeń o masie m = 60 kg stoi na wadze w windzie. Winda rusza w górę ze stałym przyspieszeniem a = 2,0 m/s² (przyjmij g = 10 m/s²).",
    prediction: {
      prompt: "Jak zachowa się wskazanie wagi podczas przyspieszania windy w górę?",
      options: [
        { id: "up", label: "Wzrośnie powyżej ciężaru 600 N — podłoga musi pchać ucznia mocniej niż wynosi mg." },
        { id: "down", label: "Zmaleje poniżej 600 N, bo winda unosi ucznia." },
        { id: "same", label: "Pozostanie równe 600 N, bo masa ucznia się nie zmienia." },
      ],
      correct: "up",
    },
    calc: {
      prompt: "Jaką siłę nacisku (w niutonach) wskaże waga podczas przyspieszania windy w górę?",
      label: "Nacisk N",
      expected: 720,
      unit: "N",
      tol: 10,
      placeholder: "np. 720",
    },
    trap:
      "Odejmowanie przyspieszenia zamiast dodawania (60·(10 − 2) = 480 N występuje przy ruszaniu w DÓŁ lub hamowaniu jadąc w górę!).",
    solution:
      "1. Z II zasady dynamiki dla osi skierowanej w górę: N − m·g = m·a.\n" +
      "2. Stąd siła nacisku: N = m·(g + a) = 60 · (10 + 2,0) = 720 N (stan przeciążenia).",
    meta: {
      license: "CC-BY-NC-SA-4.0",
      tier: "noncommercial",
      author: "MIT OpenCourseWare 8.01 (adaptacja fizLOGOS)",
      source: "MIT OpenCourseWare · Classical Mechanics",
      sourceUrl: "https://ocw.mit.edu/",
      licenseVerifiedAt: "2026-12-23",
      modified: true,
    },
  },
  {
    id: "nc-mit-rc",
    category: "oer-nc",
    topic: "E2",
    section: "Elektrostatyka",
    level: "pr",
    title: "Kondensator w lampie błyskowej",
    context:
      "Lampa błyskowa aparatu fotograficznego ładuje kondensator o pojemności C = 200 μF do napięcia U = 300 V, a następnie rozładowuje go w ułamku milisekundy przez palnik ksenonowy.",
    prediction: {
      prompt: "Ile razy więcej energii zgromadzi ten kondensator, jeśli podwoimy napięcie ładowania (przy stałej pojemności C)?",
      options: [
        { id: "4x", label: "Czterokrotnie więcej, bo energia kondensatora wynosi W = ½·C·U²." },
        { id: "2x", label: "Dwukrotnie więcej, bo ładunek Q = C·U rośnie dwukrotnie." },
        { id: "same", label: "Tyle samo, bo pojemność C jest stała." },
      ],
      correct: "4x",
    },
    calc: {
      prompt: "Oblicz energię zgromadzoną w naładowanym kondensatorze (w dżulach).",
      label: "Energia W",
      expected: 9.0,
      unit: "J",
      tol: 0.2,
      placeholder: "np. 9,0",
    },
    trap:
      "Błąd przeliczenia mikrofaradów (1 μF = 10⁻⁶ F) lub pominięcie czynnika ½ we wzorze W = ½·C·U² (co daje 18 J).",
    solution:
      "1. Zamieniamy pojemność na farady: C = 200 μF = 200 · 10⁻⁶ F = 2 · 10⁻⁴ F.\n" +
      "2. Energia kondensatora: W = ½ · C · U² = 0,5 · 2·10⁻⁴ · 300² = 10⁻⁴ · 90 000 = 9,0 J.",
    meta: {
      license: "CC-BY-NC-SA-4.0",
      tier: "noncommercial",
      author: "MIT OpenCourseWare 8.02 (adaptacja fizLOGOS)",
      source: "MIT OpenCourseWare · Electricity & Magnetism",
      sourceUrl: "https://ocw.mit.edu/",
      licenseVerifiedAt: "2026-12-23",
      modified: true,
    },
  },

  /* --- WeBWorK Open Problem Library (CC BY-NC-SA 3.0) --- */
  {
    id: "nc-opl-doppler",
    category: "oer-nc",
    topic: "FO01",
    section: "Fale i optyka",
    level: "pr",
    title: "Syrena zbliżającej się karetki",
    context:
      "Karetka jedzie w stronę nieruchomego przechodnia z prędkością v_z = 34 m/s, nadając sygnał o częstotliwości f₀ = 900 Hz. Prędkość dźwięku w powietrzu wynosi v = 340 m/s.",
    prediction: {
      prompt: "Jaką częstotliwość słyszy przechodzień w porównaniu z f₀ = 900 Hz?",
      options: [
        { id: "higher", label: "Wyższą niż 900 Hz — czoła fal przed jadącą karetką zagęszczają się." },
        { id: "lower", label: "Niższą niż 900 Hz, bo długość fali rośnie." },
        { id: "same", label: "Równą 900 Hz, bo przechodzień stoi w miejscu." },
      ],
      correct: "higher",
    },
    calc: {
      prompt: "Oblicz częstotliwość dźwięku słyszaną przez przechodnia (w hercach).",
      label: "Częstotliwość f_obs",
      expected: 1000,
      unit: "Hz",
      tol: 15,
      placeholder: "np. 1000",
    },
    trap:
      "Wstawienie plusa zamiast minusa w mianowniku f₀·v/(v + v_z) = 818 Hz (to wzór dla źródła ODDALAJĄCEGO się!).",
    solution:
      "1. Dla źródła zbliżającego się do nieruchomego obserwatora: f_obs = f₀ · v / (v − v_z).\n" +
      "2. Podstawiamy dane: f_obs = 900 · 340 / (340 − 34) = 900 · 340 / 306 = 900 / 0,9 = 1000 Hz.",
    meta: {
      license: "CC-BY-NC-SA-3.0",
      tier: "noncommercial",
      author: "WeBWorK Open Problem Library (adaptacja fizLOGOS)",
      source: "WeBWorK OPL · Physics",
      sourceUrl: "https://github.com/openwebwork/webwork-open-problem-library",
      licenseVerifiedAt: "2026-12-23",
      modified: true,
    },
  },
];
