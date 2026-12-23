/* =====================================================================
   fizLOGOS — Warstwa poziomów podstawy programowej (PR / PP)
   Przygotowanie pod odfiltrowanie trybu „Fizyka podstawowa” (PP 2024).
   Domyślny poziom portalu to "pr" (wszystkie 42 tematy i 761 podzadań).
   ===================================================================== */

window.FizLevels = (() => {
  const LEVELS = {
    pr: { id: "pr", label: "Fizyka rozszerzona", short: "Rozszerzona" },
    pp: { id: "pp", label: "Fizyka podstawowa", short: "Podstawowa" },
  };

  /* Wstępna klasyfikacja 42 tematów wg Podstawy Programowej 2024 (LO / Technikum).
     "pp" = temat obecny w zakresie podstawowym (i rozszerzonym);
     "pr" = temat wyłącznie na poziomie rozszerzonym.
     Status: "draft-pp2024" — gotowe do zatwierdzenia merytorycznego przed włączeniem przełącznika w UI. */
  const TOPIC_SCOPE = {
    // I. Metody i pomiary
    W01: "pp",
    W02: "pp",
    // II. Mechanika
    M1: "pp",
    M2: "pp",
    M3: "pp",
    M4: "pp",
    M5: "pp",
    // III. Bryła sztywna (wyłącznie zakres rozszerzony)
    B1: "pr",
    B2: "pr",
    B3: "pr",
    // IV. Grawitacja i astronomia
    G1: "pp",
    G2: "pr", // II prawo Keplera i energia orbity eliptycznej ilościowo
    G3: "pp",
    // V. Drgania
    D1: "pp",
    D2: "pp",
    D3: "pr", // Ilościowy bilans energii oscylatora harmonicznego
    // VI. Termodynamika
    "01": "pp",
    "02": "pr", // Praca gazu na wykresach p(V) i I zasada ilościowo
    "03": "pp",
    "04": "pr", // Silniki cieplne, pompa ciepła i cykl Carnota
    // VII. Elektrostatyka
    E1: "pp",
    E2: "pr", // Kondensator płaski, pojemność i dielektryk
    E3: "pr", // Ruch ładunku w polu elektrycznym
    // VIII. Prąd elektryczny
    P4: "pp",
    P1: "pp",
    P2: "pr", // SEM i opór wewnętrzny źródła
    P5: "pr", // Wpływ oporów wewnętrznych mierników
    P3: "pp",
    // IX. Magnetyzm
    MG01: "pp",
    MG02: "pr", // Siła Lorentza ilościowo i tor w polu B
    MG03: "pp",
    // X. Fale i optyka
    FO01: "pp",
    FO02: "pp",
    FO04: "pp",
    FO03: "pr", // Interferencja dwóch szczelin i siatka dyfrakcyjna
    // XI. Fizyka atomowa
    FA01: "pp",
    FA02: "pr", // Zjawisko fotoelektryczne ilościowo (równanie Einsteina)
    // XII. Fizyka relatywistyczna i jądrowa
    FJ01: "pr", // Szczególna teoria względności (dylatacja czasu)
    FJ02: "pp",
    FJ03: "pp",
    FJ04: "pp",
    FJ05: "pp",
  };

  /* Nadpisania na poziomie pojedynczych podzadań (klucz = stały uid zadania, np. "M1:maj-2026:1.2").
     Wartość "pp" lub "pr" pozwala wyłączyć wybrane trudne zadania maturalne CKE w ramach wspólnego tematu. */
  const TASK_LEVEL_OVERRIDES = {};

  function normalizeLevel(level) {
    return level === "pp" ? "pp" : "pr";
  }

  function isTopicInLevel(code, level = "pr") {
    const lvl = normalizeLevel(level);
    if (lvl === "pr") return true;
    return TOPIC_SCOPE[code] === "pp";
  }

  function isTaskInLevel(uid, topicCode, task, level = "pr") {
    const lvl = normalizeLevel(level);
    if (lvl === "pr") return true;
    if (uid && TASK_LEVEL_OVERRIDES[uid]) return TASK_LEVEL_OVERRIDES[uid] === "pp";
    if (task && task.level) return task.level === "pp";
    return isTopicInLevel(topicCode, lvl);
  }

  function getLevelSummary(bundlesList) {
    const list = Array.isArray(bundlesList) ? bundlesList : [];
    let ppTopics = 0;
    let prOnlyTopics = 0;
    const unmapped = [];
    for (const b of list) {
      const scope = TOPIC_SCOPE[b.code];
      if (scope === "pp") ppTopics += 1;
      else if (scope === "pr") prOnlyTopics += 1;
      else unmapped.push(b.code);
    }
    return {
      status: "draft-pp2024",
      totalTopics: list.length,
      ppTopics,
      prOnlyTopics,
      unmapped,
    };
  }

  return {
    STATUS: "draft-pp2024",
    LEVELS,
    TOPIC_SCOPE,
    TASK_LEVEL_OVERRIDES,
    normalizeLevel,
    isTopicInLevel,
    isTaskInLevel,
    getLevelSummary,
  };
})();
