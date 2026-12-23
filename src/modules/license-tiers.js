/* =====================================================================
   fizLOGOS — Warstwy licencyjne (commercial / noncommercial)
   Zapewnia ścisłe rozdzielenie materiałów bezpiecznych komercyjnie
   (autorskie, domena publiczna, CC0, CC BY, oficjalne arkusze CKE)
   od materiałów z klauzulą NC lub ShareAlike (CC BY-NC / CC BY-SA).
   ===================================================================== */

window.FizLicenses = (() => {
  const COMMERCIAL_SAFE = new Set([
    "original",
    "public-domain",
    "CC0-1.0",
    "CC-BY-4.0",
    "CC-BY-3.0",
    "cke-official",
  ]);

  /* Licencje z klauzulą NC oraz ShareAlike trzymamy w warstwie niekomercyjnej/otwartej,
     aby nigdy nie doszło do przypadkowego naruszenia NC ani „zarażenia” SA pakietu komercyjnego. */
  const NONCOMMERCIAL_ONLY = new Set([
    "CC-BY-NC-4.0",
    "CC-BY-NC-SA-4.0",
    "CC-BY-NC-SA-3.0",
    "CC-BY-SA-4.0",
  ]);

  function buildTier() {
    return (typeof FIZ_BUILD_TIER !== "undefined" && FIZ_BUILD_TIER === "commercial")
      ? "commercial"
      : "full";
  }

  function classifyTier(license) {
    if (COMMERCIAL_SAFE.has(license)) return "commercial";
    if (NONCOMMERCIAL_ONLY.has(license)) return "noncommercial";
    return "unknown";
  }

  function validateMeta(meta) {
    const errors = [];
    if (!meta || typeof meta !== "object") {
      return { ok: false, errors: ["Brak obiektu metadanych licencyjnych."] };
    }
    const expectedTier = classifyTier(meta.license);
    if (expectedTier === "unknown") {
      errors.push(`Nieznana licencja: ${String(meta.license)}`);
    }
    if (meta.tier !== "commercial" && meta.tier !== "noncommercial") {
      errors.push(`Niepoprawna warstwa tier: ${String(meta.tier)}`);
    }
    if (expectedTier === "noncommercial" && meta.tier === "commercial") {
      errors.push(`Konflikt prawny: licencja ${meta.license} nie może trafić do warstwy commercial.`);
    }
    if (meta.license === "public-domain" && (!meta.author || !Number.isInteger(meta.authorDeathYear) || meta.authorDeathYear > 1955)) {
      errors.push("Domena publiczna wymaga podania autora oraz roku śmierci <= 1955.");
    }
    if ((meta.license === "CC-BY-4.0" || meta.license === "CC-BY-3.0" || expectedTier === "noncommercial") && (!meta.source || !meta.sourceUrl)) {
      errors.push(`Licencja ${meta.license} wymaga podania source i sourceUrl do atrybucji.`);
    }
    return { ok: errors.length === 0, errors };
  }

  function isAllowed(meta, tier = buildTier()) {
    const check = validateMeta(meta);
    if (!check.ok) return false;
    if (tier === "commercial") {
      return meta.tier === "commercial" && COMMERCIAL_SAFE.has(meta.license);
    }
    return true;
  }

  function badgeText(meta) {
    if (!meta) return "Brak licencji";
    if (meta.license === "original") return "Autorskie fizLOGOS · warstwa komercyjna";
    if (meta.license === "public-domain") {
      return `Domena publiczna · ${meta.author} (zm. ${meta.authorDeathYear})`;
    }
    if (meta.license === "CC0-1.0") return `CC0 1.0 · ${meta.source || "wolny dostęp"}`;
    if (meta.license === "CC-BY-4.0" || meta.license === "CC-BY-3.0") {
      return `${meta.license.replace(/-/g, " ")} · ${meta.source || "OER"}`;
    }
    if (meta.license === "cke-official") return "Oficjalne materiały CKE";
    return `Warstwa niekomercyjna · ${meta.license.replace(/-/g, " ")}`;
  }

  return {
    COMMERCIAL_SAFE,
    NONCOMMERCIAL_ONLY,
    buildTier,
    classifyTier,
    validateMeta,
    isAllowed,
    badgeText,
  };
})();
