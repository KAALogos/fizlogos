/* =====================================================================
   fizLOGOS — Generator zadań parametryzowanych (src/modules/problem-gen.js)
   24 autorskie wzorce (12 działów × 2, PP/PR) z losowaniem danych i pułapkami.
   ===================================================================== */

window.FizProblemGen = (() => {
  const ORIGINAL_META = Object.freeze({
    license: "original",
    tier: "commercial",
    author: "fizLOGOS",
    licenseVerifiedAt: "2026-12-23",
  });

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function fmt(v, maxDec = 2) {
    if (!Number.isFinite(v)) return "—";
    const rounded = Number(v.toFixed(maxDec));
    const fixed = Object.is(rounded, -0) ? "0" : String(rounded);
    return fixed.replace(".", ",").replace("-", "−");
  }

  function fmtSigned(v, maxDec = 2) {
    if (!Number.isFinite(v)) return "—";
    const s = fmt(Math.abs(v), maxDec);
    if (v > 0) return `+${s}`;
    if (v < 0) return `−${s}`;
    return "0";
  }

  function parseUserNumber(raw) {
    if (raw === null || raw === undefined) return NaN;
    const cleaned = String(raw)
      .trim()
      .replace(/\u2212|\u2013|\u2014/g, "-")
      .replace(/\s+/g, "")
      .replace(",", ".");
    if (!cleaned || !/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(cleaned)) {
      return NaN;
    }
    const n = Number(cleaned);
    return Number.isFinite(n) ? n : NaN;
  }

  function withinRel(val, target, relTol) {
    if (!Number.isFinite(val) || !Number.isFinite(target)) return false;
    const tol = Math.max(Math.abs(target) * relTol, 1e-9);
    return Math.abs(val - target) <= tol;
  }

  const TEMPLATES = [
    {
      id: "mech-braking",
      code: "M1",
      level: "pp",
      section: "Mechanika",
      title: "Hamowanie z czasem reakcji",
      unit: "m",
      answerLabel: "Całkowita droga zatrzymania s",
      placeholder: "np. 50",
      meta: { ...ORIGINAL_META },
      generate() {
        const vs = [10, 12, 15, 16, 18, 20, 24, 25];
        const trs = [0.5, 0.6, 0.8, 1.0, 1.2];
        const as = [2.5, 4, 5, 8];
        for (let i = 0; i < 40; i++) {
          const v = pick(vs);
          const tr = pick(trs);
          const a = pick(as);
          const sr = v * tr;
          const sh = (v * v) / (2 * a);
          if (sr / (sr + sh) >= 0.12) {
            return { v, tr, a };
          }
        }
        return { v: 20, tr: 0.8, a: 5 };
      },
      prompt(p) {
        return `Samochód jedzie po prostym, poziomym odcinku drogi z prędkością <strong>v = ${fmt(p.v)} m/s</strong>. Kierowca zauważa przeszkodę i rozpoczyna hamowanie po czasie reakcji <strong>t<sub>r</sub> = ${fmt(p.tr)} s</strong>, a następnie hamuje ruchem jednostajnie opóźnionym z opóźnieniem o wartości <strong>a = ${fmt(p.a)} m/s²</strong> aż do zatrzymania. Oblicz całkowitą drogę zatrzymania samochodu <strong>s</strong>.`;
      },
      answer(p) {
        return p.v * p.tr + (p.v * p.v) / (2 * p.a);
      },
      traps(p) {
        return [
          {
            value: (p.v * p.v) / (2 * p.a),
            message: `Pułapka: obliczyłeś tylko drogę samego hamowania s<sub>h</sub> = v²/(2a) = ${fmt((p.v * p.v) / (2 * p.a))} m, pomijając drogę pokonaną ruchem jednostajnym w czasie reakcji (s<sub>r</sub> = v·t<sub>r</sub> = ${fmt(p.v * p.tr)} m).`,
          },
        ];
      },
      hint() {
        return "Podziel ruch na dwa etapy: ruch jednostajny przez czas reakcji t_r (s_r = v·t_r) oraz ruch jednostajnie opóźniony do zatrzymania (s_h = v²/(2a)).";
      },
      solution(p) {
        const sr = p.v * p.tr;
        const sh = (p.v * p.v) / (2 * p.a);
        const s = sr + sh;
        return `1. Droga w czasie reakcji (ruch jednostajny): <strong>s<sub>r</sub> = v · t<sub>r</sub> = ${fmt(p.v)} · ${fmt(p.tr)} = ${fmt(sr)} m</strong>.<br>
2. Droga hamowania (ruch jednostajnie opóźniony do v<sub>k</sub> = 0): <strong>s<sub>h</sub> = v² / (2a) = ${fmt(p.v)}² / (2 · ${fmt(p.a)}) = ${fmt(sh)} m</strong>.<br>
3. Całkowita droga zatrzymania: <strong>s = s<sub>r</sub> + s<sub>h</sub> = ${fmt(sr)} + ${fmt(sh)} = ${fmt(s)} m</strong>.`;
      },
    },
    {
      id: "mech-buoyancy",
      code: "M5",
      level: "pp",
      section: "Mechanika",
      title: "Ile ciała wystaje z cieczy?",
      unit: "cm³",
      answerLabel: "Objętość wystająca ponad ciecz V_nad",
      placeholder: "np. 120",
      meta: { ...ORIGINAL_META },
      generate() {
        const Vs = [200, 250, 300, 400, 500, 600, 800];
        const pairs = [
          { rhoC: 600, rhoW: 1000 },
          { rhoC: 700, rhoW: 1000 },
          { rhoC: 750, rhoW: 1000 },
          { rhoC: 800, rhoW: 1000 },
          { rhoC: 900, rhoW: 1000 },
          { rhoC: 300, rhoW: 1000 },
          { rhoC: 600, rhoW: 800 },
          { rhoC: 720, rhoW: 1200 },
        ];
        const V = pick(Vs);
        const { rhoC, rhoW } = pick(pairs);
        return { V, rhoC, rhoW };
      },
      prompt(p) {
        return `Jednorodny klocek o objętości <strong>V = ${fmt(p.V)} cm³</strong> i gęstości <strong>ρ<sub>c</sub> = ${fmt(p.rhoC)} kg/m³</strong> pływa swobodnie na powierzchni cieczy o gęstości <strong>ρ<sub>w</sub> = ${fmt(p.rhoW)} kg/m³</strong>. Oblicz objętość części klocka <strong>wystającej ponad powierzchnię cieczy</strong> (V<sub>nad</sub>) w cm³.`;
      },
      answer(p) {
        return p.V * (1 - p.rhoC / p.rhoW);
      },
      traps(p) {
        return [
          {
            value: p.V * (p.rhoC / p.rhoW),
            message: `Pułapka: podałeś objętość części zanurzonej V<sub>zan</sub> = V·(ρ<sub>c</sub>/ρ<sub>w</sub>) = ${fmt(p.V * (p.rhoC / p.rhoW))} cm³. Pytanie dotyczy części wystającej ponad ciecz: V<sub>nad</sub> = V − V<sub>zan</sub>.`,
          },
        ];
      },
      hint() {
        return "Z warunku pływania F_w = F_g wyznacz ułamek zanurzonej objętości V_zan/V = ρ_c/ρ_w, a następnie oblicz V_nad = V − V_zan = V·(1 − ρ_c/ρ_w).";
      },
      solution(p) {
        const frac = p.rhoC / p.rhoW;
        const vZan = p.V * frac;
        const vNad = p.V - vZan;
        return `1. Z równowagi siły wyporu i ciężaru: ρ<sub>w</sub>·g·V<sub>zan</sub> = ρ<sub>c</sub>·g·V ⇒ <strong>V<sub>zan</sub> = V · (ρ<sub>c</sub>/ρ<sub>w</sub>) = ${fmt(p.V)} · (${fmt(p.rhoC)}/${fmt(p.rhoW)}) = ${fmt(vZan)} cm³</strong>.<br>
2. Objętość wystająca ponad powierzchnię cieczy: <strong>V<sub>nad</sub> = V − V<sub>zan</sub> = ${fmt(p.V)} − ${fmt(vZan)} = ${fmt(vNad)} cm³</strong>.`;
      },
    },
    {
      id: "bryla-lever",
      code: "B1",
      level: "pr",
      section: "Bryła sztywna",
      title: "Dźwignia, która sama waży",
      unit: "N",
      answerLabel: "Minimalna siła równoważąca F",
      placeholder: "np. 45",
      meta: { ...ORIGINAL_META },
      generate() {
        const ms = [2, 3, 4, 5, 6, 8];
        const rs = [0.4, 0.5, 0.6, 0.8, 1.0];
        const Ms = [4, 5, 6, 8, 10, 12];
        const ds = [0.5, 0.8, 1.0, 1.2, 1.5];
        const Rs = [1.0, 1.5, 2.0, 2.5];
        for (let i = 0; i < 40; i++) {
          const m = pick(ms);
          const r = pick(rs);
          const M = pick(Ms);
          const d = pick(ds);
          const R = pick(Rs);
          if ((m * r) / (m * r + M * d) >= 0.14) {
            return { m, r, M, d, R, g: 10 };
          }
        }
        return { m: 4, r: 0.5, M: 6, d: 1.0, R: 2.0, g: 10 };
      },
      prompt(p) {
        return `Jednorodna belka o masie <strong>m = ${fmt(p.m)} kg</strong> może obracać się wokół poziomej osi. Środek masy belki znajduje się w odległości <strong>r = ${fmt(p.r)} m</strong> od osi obrotu. Po tej samej stronie osi zawieszono ciężar o masie <strong>M = ${fmt(p.M)} kg</strong> na ramieniu <strong>d = ${fmt(p.d)} m</strong>. Jaką pionową siłą <strong>F</strong> przyłożoną prostopadle do belki w odległości <strong>R = ${fmt(p.R)} m</strong> od osi (działającą w stronę przeciwną do momentu ciężarów) utrzymasz układ w równowadze? Przyjmij <strong>g = 10 m/s²</strong>.`;
      },
      answer(p) {
        return (p.m * p.g * p.r + p.M * p.g * p.d) / p.R;
      },
      traps(p) {
        return [
          {
            value: (p.M * p.g * p.d) / p.R,
            message: `Pułapka: pominąłeś moment siły ciężkości samej belki (m·g·r = ${fmt(p.m * p.g * p.r)} N·m). Belka ma niezerową masę, więc jej ciężar również działa na dźwignię.`,
          },
        ];
      },
      hint() {
        return "Zapisz równanie równowagi momentów sił względem osi obrotu: F·R = m·g·r + M·g·d, pamiętając o ciężarze samej belki przyłożonym w środku masy.";
      },
      solution(p) {
        const mBeam = p.m * p.g * p.r;
        const mLoad = p.M * p.g * p.d;
        const F = (mBeam + mLoad) / p.R;
        return `1. Moment siły ciężkości belki: <strong>M<sub>b</sub> = m·g·r = ${fmt(p.m)} · 10 · ${fmt(p.r)} = ${fmt(mBeam)} N·m</strong>.<br>
2. Moment siły ciężkości ciężaru: <strong>M<sub>c</sub> = M·g·d = ${fmt(p.M)} · 10 · ${fmt(p.d)} = ${fmt(mLoad)} N·m</strong>.<br>
3. Z warunku równowagi F·R = M<sub>b</sub> + M<sub>c</sub>: <strong>F = (${fmt(mBeam)} + ${fmt(mLoad)}) / ${fmt(p.R)} = ${fmt(F)} N</strong>.`;
      },
    },
    {
      id: "graw-orbit",
      code: "G1",
      level: "pr",
      section: "Grawitacja",
      title: "Pierwsza prędkość kosmiczna na obcej planecie",
      unit: "km/s",
      answerLabel: "Pierwsza prędkość kosmiczna v₁",
      placeholder: "np. 11,17",
      meta: { ...ORIGINAL_META },
      generate() {
        const pairs = [
          { kM: 4, kR: 2 },
          { kM: 8, kR: 2 },
          { kM: 12, kR: 3 },
          { kM: 2, kR: 4 },
          { kM: 3, kR: 2 },
          { kM: 6, kR: 2 },
          { kM: 9, kR: 4 },
          { kM: 6, kR: 3 },
        ];
        return { ...pick(pairs), vZ: 7.9 };
      },
      prompt(p) {
        return `Egzoplaneta ma masę <strong>M = ${fmt(p.kM)}·M<sub>Z</sub></strong> oraz promień <strong>R = ${fmt(p.kR)}·R<sub>Z</sub></strong>, gdzie M<sub>Z</sub> i R<sub>Z</sub> to masa i promień Ziemi. Wiedząc, że pierwsza prędkość kosmiczna dla Ziemi wynosi <strong>v<sub>1,Z</sub> = 7,9 km/s</strong>, oblicz pierwszą prędkość kosmiczną <strong>v<sub>1</sub></strong> dla tej planety (w km/s).`;
      },
      answer(p) {
        return p.vZ * Math.sqrt(p.kM / p.kR);
      },
      traps(p) {
        return [
          {
            value: p.vZ * (p.kM / p.kR),
            message: `Pułapka: we wzorze v₁ = √(GM/R) stosunek M/R stoi pod pierwiastkiem. Mnożenie liniowe przez ${fmt(p.kM / p.kR)} daje błędny wynik.`,
          },
          {
            value: p.vZ * Math.sqrt(p.kM / (p.kR * p.kR)),
            message: `Pułapka: w mianowniku wzoru na pierwszą prędkość kosmiczną v₁ = √(GM/R) występuje promień R w pierwszej potędze, a nie R² (R² pojawia się we wzorze na natężenie pola g).`,
          },
        ];
      },
      hint() {
        return "Skorzystaj ze wzoru v₁ = √(GM/R). Stosunek prędkości wynosi v₁/v₁,Z = √(k_M / k_R).";
      },
      solution(p) {
        const ratio = p.kM / p.kR;
        const root = Math.sqrt(ratio);
        const v1 = p.vZ * root;
        return `1. Pierwsza prędkość kosmiczna wyraża się wzorem <strong>v₁ = √(GM/R)</strong>.<br>
2. Stąd <strong>v₁ = v<sub>1,Z</sub> · √(k<sub>M</sub> / k<sub>R</sub>) = 7,9 · √(${fmt(p.kM)} / ${fmt(p.kR)}) = 7,9 · √${fmt(ratio)} ≈ 7,9 · ${fmt(root, 3)} ≈ ${fmt(v1, 2)} km/s</strong>.`;
      },
    },
    {
      id: "drg-pendulum",
      code: "D2",
      level: "pp",
      section: "Drgania",
      title: "Wahadło i zmiana długości",
      unit: "s",
      answerLabel: "Nowy okres drgań T₂",
      placeholder: "np. 3,0",
      meta: { ...ORIGINAL_META },
      generate() {
        const T1s = [1.2, 1.5, 1.6, 2.0, 2.4, 3.0];
        const kls = [0.25, 2.25, 4, 9];
        return { T1: pick(T1s), kl: pick(kls) };
      },
      prompt(p) {
        const verb = p.kl > 1
          ? `wydłużono <strong>${fmt(p.kl)} razy</strong> (l₂ = ${fmt(p.kl)}·l₁)`
          : `skrócono do <strong>${fmt(p.kl)}</strong> długości początkowej (l₂ = ${fmt(p.kl)}·l₁)`;
        return `Wahadło matematyczne wykonuje małe drgania z okresem <strong>T<sub>1</sub> = ${fmt(p.T1)} s</strong>. Następnie nić wahadła ${verb}, nie zmieniając miejsca pomiaru (stałe g). Oblicz nowy okres drgań wahadła <strong>T<sub>2</sub></strong>.`;
      },
      answer(p) {
        return p.T1 * Math.sqrt(p.kl);
      },
      traps(p) {
        return [
          {
            value: p.T1 * p.kl,
            message: `Pułapka: okres wahadła T = 2π√(l/g) jest proporcjonalny do pierwiastka z długości √l, a nie liniowo do samej długości l.`,
          },
        ];
      },
      hint() {
        return "Ze wzoru T = 2π√(l/g) wynika, że przy stałym g zachodzi T₂ = T₁ · √(l₂/l₁).";
      },
      solution(p) {
        const root = Math.sqrt(p.kl);
        const T2 = p.T1 * root;
        return `1. Okres wahadła matematycznego: <strong>T = 2π√(l/g)</strong>, więc <strong>T₂ / T₁ = √(l₂ / l₁) = √${fmt(p.kl)} = ${fmt(root)}</strong>.<br>
2. Nowy okres drgań: <strong>T₂ = T₁ · √k<sub>l</sub> = ${fmt(p.T1)} · ${fmt(root)} = ${fmt(T2)} s</strong>.`;
      },
    },
    {
      id: "termo-calorimeter",
      code: "01",
      level: "pr",
      section: "Termodynamika",
      title: "Kalorymetr kradnący ciepło",
      unit: "°C",
      answerLabel: "Temperatura końcowa T",
      placeholder: "np. 44",
      meta: { ...ORIGINAL_META },
      generate() {
        const ms = [0.2, 0.25, 0.3, 0.4, 0.5];
        const Ths = [70, 75, 80, 85, 90];
        const Tzs = [15, 20, 25];
        const Cs = [630, 840, 1050, 1260];
        const c = 4200;
        for (let i = 0; i < 40; i++) {
          const mh = pick(ms);
          const mz = pick(ms);
          const Th = pick(Ths);
          const Tz = pick(Tzs);
          const C = pick(Cs);
          const T = (mh * c * Th + (mz * c + C) * Tz) / ((mh + mz) * c + C);
          const TnoC = (mh * Th + mz * Tz) / (mh + mz);
          if (Math.abs(TnoC - T) / T >= 0.08) {
            return { mh, Th, mz, Tz, C, c };
          }
        }
        return { mh: 0.4, Th: 80, mz: 0.4, Tz: 20, C: 840, c: 4200 };
      },
      prompt(p) {
        return `W kalorymetrze o pojemności cieplnej <strong>C = ${fmt(p.C)} J/K</strong> znajduje się zimna woda o masie <strong>m<sub>z</sub> = ${fmt(p.mz)} kg</strong> i temperaturze <strong>T<sub>z</sub> = ${fmt(p.Tz)} °C</strong> (kalorymetr ma tę samą temperaturę T<sub>z</sub>). Do kalorymetru dolano gorącą wodę o masie <strong>m<sub>h</sub> = ${fmt(p.mh)} kg</strong> i temperaturze <strong>T<sub>h</sub> = ${fmt(p.Th)} °C</strong>. Oblicz temperaturę końcową <strong>T</strong> po ustaleniu równowagi termicznej (pomiń straty do otoczenia; c<sub>w</sub> = 4200 J/(kg·K)).`;
      },
      answer(p) {
        return (p.mh * p.c * p.Th + (p.mz * p.c + p.C) * p.Tz) / ((p.mh + p.mz) * p.c + p.C);
      },
      traps(p) {
        return [
          {
            value: (p.mh * p.Th + p.mz * p.Tz) / (p.mh + p.mz),
            message: `Pułapka: pominąłeś pojemność cieplną kalorymetru C = ${fmt(p.C)} J/K. Kalorymetr ogrzewa się od T<sub>z</sub> do T i pobiera ciepło C·(T − T<sub>z</sub>).`,
          },
        ];
      },
      hint() {
        return "Zapisz bilans cieplny Q_odd = Q_pob: m_h·c·(T_h − T) = m_z·c·(T − T_z) + C·(T − T_z), a następnie wyznacz T.";
      },
      solution(p) {
        const ch = p.mh * p.c;
        const cz = p.mz * p.c;
        const num = ch * p.Th + (cz + p.C) * p.Tz;
        const den = ch + cz + p.C;
        const T = num / den;
        return `1. Bilans cieplny: <strong>m<sub>h</sub>·c·(T<sub>h</sub> − T) = (m<sub>z</sub>·c + C)·(T − T<sub>z</sub>)</strong>.<br>
2. Pojemności cieplne: m<sub>h</sub>·c = ${fmt(ch)} J/K, m<sub>z</sub>·c = ${fmt(cz)} J/K, C = ${fmt(p.C)} J/K.<br>
3. Temperatura końcowa: <strong>T = (${fmt(ch)}·${fmt(p.Th)} + (${fmt(cz)} + ${fmt(p.C)})·${fmt(p.Tz)}) / (${fmt(den)}) = ${fmt(num)} / ${fmt(den)} ≈ ${fmt(T, 2)} °C</strong>.`;
      },
    },
    {
      id: "el-coulomb",
      code: "E1",
      level: "pp",
      section: "Elektrostatyka",
      title: "Zetknięcie kul i zmiana odległości",
      unit: "1",
      answerLabel: "Stosunek sił F₂ / F₁",
      placeholder: "np. 0,083",
      meta: { ...ORIGINAL_META },
      generate() {
        const qPairs = [
          { q1: 6, q2: -2 },
          { q1: 8, q2: -2 },
          { q1: 10, q2: -2 },
          { q1: 8, q2: 2 },
          { q1: 6, q2: 2 },
          { q1: -8, q2: 2 },
          { q1: 12, q2: -4 },
        ];
        const krs = [0.5, 2, 3];
        return { ...pick(qPairs), kr: pick(krs) };
      },
      prompt(p) {
        const distDesc = p.kr > 1
          ? `rozsunięto na odległość <strong>${fmt(p.kr)}·r</strong>`
          : `zbliżono na odległość <strong>${fmt(p.kr)}·r</strong>`;
        return `Dwie jednakowe małe kulki metalowe o ładunkach <strong>q<sub>1</sub> = ${fmtSigned(p.q1)} μC</strong> i <strong>q<sub>2</sub> = ${fmtSigned(p.q2)} μC</strong> umieszczono w odległości r; oddziałują one siłą o wartości F<sub>1</sub>. Następnie kulki zetknięto ze sobą i ${distDesc}, uzyskując siłę o wartości F<sub>2</sub>. Oblicz bezwymiarowy stosunek <strong>F<sub>2</sub> / F<sub>1</sub></strong>.`;
      },
      answer(p) {
        const qAvg = (p.q1 + p.q2) / 2;
        return (qAvg * qAvg) / (Math.abs(p.q1 * p.q2) * p.kr * p.kr);
      },
      traps(p) {
        const qAvg = (p.q1 + p.q2) / 2;
        return [
          {
            value: (qAvg * qAvg) / (Math.abs(p.q1 * p.q2) * p.kr),
            message: `Pułapka: w prawie Coulomba siła zależy od kwadratu odległości (1/r²). Zmiana odległości k<sub>r</sub> = ${fmt(p.kr)} razy zmienia siłę k<sub>r</sub>² = ${fmt(p.kr * p.kr)} razy, a nie liniowo.`,
          },
          {
            value: 1 / (p.kr * p.kr),
            message: `Pułapka: pominąłeś wyrównanie ładunków po zetknięciu kulek! Po zetknięciu każda z jednakowych kulek ma ładunek q' = (q₁ + q₂)/2 = ${fmtSigned(qAvg)} μC.`,
          },
        ];
      },
      hint() {
        return "Po zetknięciu jednakowych kulek każda ma ładunek q' = (q₁ + q₂)/2. Porównaj F₂/F₁ = (q'² / |q₁·q₂|) · (1 / k_r²).";
      },
      solution(p) {
        const qAvg = (p.q1 + p.q2) / 2;
        const prod1 = Math.abs(p.q1 * p.q2);
        const prod2 = qAvg * qAvg;
        const ratio = prod2 / (prod1 * p.kr * p.kr);
        return `1. Ładunek każdej kulki po zetknięciu: <strong>q' = (q₁ + q₂)/2 = (${fmtSigned(p.q1)} + (${fmtSigned(p.q2)}))/2 = ${fmtSigned(qAvg)} μC</strong>.<br>
2. Stosunek sił z prawa Coulomba: <strong>F₂ / F₁ = (q'² / |q₁·q₂|) · (1 / k<sub>r</sub>²) = (${fmt(prod2)} / ${fmt(prod1)}) · (1 / ${fmt(p.kr)}²) ≈ ${fmt(ratio, 3)}</strong>.`;
      },
    },
    {
      id: "prad-battery",
      code: "P2",
      level: "pr",
      section: "Prąd elektryczny",
      title: "Bateria pod obciążeniem",
      unit: "V",
      answerLabel: "Napięcie na zaciskach baterii U",
      placeholder: "np. 9,6",
      meta: { ...ORIGINAL_META },
      generate() {
        const epsList = [4.5, 6, 9, 12, 15, 18];
        const rList = [0.5, 1, 1.5, 2, 3];
        const RList = [3, 4, 5, 6, 8, 9, 10];
        for (let i = 0; i < 40; i++) {
          const eps = pick(epsList);
          const r = pick(rList);
          const R = pick(RList);
          if (r / (R + r) >= 0.12) {
            return { eps, r, R };
          }
        }
        return { eps: 12, r: 2, R: 8 };
      },
      prompt(p) {
        return `Do baterii o sile elektromotorycznej <strong>ε = ${fmt(p.eps)} V</strong> i oporze wewnętrznym <strong>r = ${fmt(p.r)} Ω</strong> podłączono opornik o oporze <strong>R = ${fmt(p.R)} Ω</strong>. Oblicz napięcie <strong>U</strong> wskazane przez idealny woltomierz podłączony do zacisków tej baterii.`;
      },
      answer(p) {
        return (p.eps * p.R) / (p.R + p.r);
      },
      traps(p) {
        return [
          {
            value: p.eps,
            message: `Pułapka: podałeś siłę elektromotoryczną ε = ${fmt(p.eps)} V, czyli napięcie przy obwodzie otwartym. Pod obciążeniem część napięcia spada na oporze wewnętrznym r (U = ε − I·r < ε).`,
          },
        ];
      },
      hint() {
        return "Z prawa Ohma dla pełnego obwodu I = ε / (R + r), a napięcie na zaciskach (i na oporniku R) wynosi U = I·R = ε·R/(R + r).";
      },
      solution(p) {
        const I = p.eps / (p.R + p.r);
        const U = I * p.R;
        return `1. Natężenie prądu w obwodzie: <strong>I = ε / (R + r) = ${fmt(p.eps)} / (${fmt(p.R)} + ${fmt(p.r)}) ≈ ${fmt(I, 3)} A</strong>.<br>
2. Napięcie na zaciskach baterii: <strong>U = I · R = ε · R / (R + r) = ${fmt(p.eps)} · ${fmt(p.R)} / ${fmt(p.R + p.r)} ≈ ${fmt(U, 2)} V</strong>.`;
      },
    },
    {
      id: "opt-lens",
      code: "FO04",
      level: "pp",
      section: "Fale i optyka",
      title: "Soczewka skupiająca",
      unit: "cm",
      answerLabel: "Odległość obrazu od soczewki y",
      placeholder: "np. 30",
      meta: { ...ORIGINAL_META },
      generate() {
        const fs = [10, 12, 15, 20, 24, 30];
        const mults = [1.25, 1.5, 2, 3];
        const f = pick(fs);
        const x = Number((f * pick(mults)).toFixed(2));
        return { f, x };
      },
      prompt(p) {
        return `Przed cienką soczewką skupiającą o ogniskowej <strong>f = ${fmt(p.f)} cm</strong> ustawiono przedmiot w odległości <strong>x = ${fmt(p.x)} cm</strong> od soczewki. Oblicz odległość <strong>y</strong> otrzymanego obrazu rzeczywistego od soczewki (w cm).`;
      },
      answer(p) {
        return (p.f * p.x) / (p.x - p.f);
      },
      traps(p) {
        return [
          {
            value: p.f / (p.x - p.f),
            message: `Pułapka: obliczyłeś powiększenie obrazu |p| = f/(x − f) = ${fmt(p.f / (p.x - p.f), 2)}, a pytanie dotyczy odległości obrazu y = f·x/(x − f) w centymetrach.`,
          },
          {
            value: (p.f * p.x) / (p.x + p.f),
            message: `Pułapka: użyłeś znaku plus w mianowniku. Z równania 1/f = 1/x + 1/y wynika 1/y = 1/f − 1/x = (x − f)/(f·x), więc w mianowniku jest różnica (x − f).`,
          },
        ];
      },
      hint() {
        return "Przekształć równanie soczewki 1/f = 1/x + 1/y do postaci 1/y = 1/f − 1/x, skąd y = f·x/(x − f).";
      },
      solution(p) {
        const y = (p.f * p.x) / (p.x - p.f);
        return `1. Z równania cienkiej soczewki: <strong>1/y = 1/f − 1/x = (x − f) / (f · x)</strong>.<br>
2. Podstawiając dane: <strong>y = f · x / (x − f) = (${fmt(p.f)} · ${fmt(p.x)}) / (${fmt(p.x)} − ${fmt(p.f)}) = ${fmt(p.f * p.x)} / ${fmt(p.x - p.f)} = ${fmt(y)} cm</strong>.`;
      },
    },
    {
      id: "jad-decay",
      code: "FJ03",
      level: "pp",
      section: "Fizyka jądrowa",
      title: "Rozpad po k okresach połowicznych",
      unit: "tys. jąder",
      answerLabel: "Liczba jąder, które pozostały N",
      placeholder: "np. 20",
      meta: { ...ORIGINAL_META },
      generate() {
        const ks = [2, 3, 4, 5];
        const T12s = [2, 3, 4, 5, 6, 8, 10];
        const N0Map = {
          2: [64, 80, 120, 160, 200, 320],
          3: [64, 80, 120, 160, 240, 320],
          4: [64, 80, 128, 160, 240, 320],
          5: [64, 128, 160, 256, 320],
        };
        const k = pick(ks);
        const T12 = pick(T12s);
        const N0 = pick(N0Map[k]);
        return { N0, T12, k, t: k * T12 };
      },
      prompt(p) {
        return `Próbka promieniotwórczego izotopu o okresie połowicznego rozpadu <strong>T<sub>1/2</sub> = ${fmt(p.T12)} dni</strong> zawiera początkowo <strong>N<sub>0</sub> = ${fmt(p.N0)} tys. jąder</strong>. Ile tysięcy jąder tego izotopu <strong>pozostanie nierozpadłych</strong> po czasie <strong>t = ${fmt(p.t)} dni</strong>?`;
      },
      answer(p) {
        return p.N0 / Math.pow(2, p.k);
      },
      traps(p) {
        const rem = p.N0 / Math.pow(2, p.k);
        const list = [
          {
            value: p.N0 - rem,
            message: `Pułapka: podałeś liczbę jąder, które się rozpadły (N<sub>0</sub> − N = ${fmt(p.N0 - rem)} tys.), podczas gdy pytanie dotyczy liczby jąder pozostałych w próbce.`,
          },
        ];
        if (p.k > 2) {
          list.unshift({
            value: p.N0 / (2 * p.k),
            message: `Pułapka: rozpad jest wykładniczy, a nie liniowy — po k = ${p.k} okresach dzielimy przez 2<sup>${p.k}</sup> = ${Math.pow(2, p.k)}, a nie przez 2·k = ${2 * p.k}.`,
          });
        }
        return list;
      },
      hint() {
        return "Oblicz liczbę okresów połowicznego rozpadu k = t / T₁/₂, a następnie zastosuj wzór N = N₀ / 2^k (pytamy o jądra pozostałe, nie rozpadłe).";
      },
      solution(p) {
        const pow2 = Math.pow(2, p.k);
        const rem = p.N0 / pow2;
        return `1. Liczba okresów połowicznego rozpadu: <strong>k = t / T<sub>1/2</sub> = ${fmt(p.t)} / ${fmt(p.T12)} = ${p.k}</strong>.<br>
2. Liczba pozostałych jąder: <strong>N = N<sub>0</sub> / 2<sup>k</sup> = ${fmt(p.N0)} / 2<sup>${p.k}</sup> = ${fmt(p.N0)} / ${pow2} = ${fmt(rem)} tys. jąder</strong>.`;
      },
    },
    {
      id: "met-slope",
      code: "W01",
      level: "pp",
      section: "Metody i pomiary",
      title: "Prędkość średnia z wykresu x(t)",
      unit: "m/s",
      answerLabel: "Prędkość średnia v_śr",
      placeholder: "np. 4",
      meta: { ...ORIGINAL_META },
      generate() {
        const x1s = [4, 6, 8, 10, 12];
        const t1s = [1, 2, 3];
        const dts = [2, 4, 5];
        const vs = [2, 3, 4, 5, 6];
        for (let i = 0; i < 40; i++) {
          const x1 = pick(x1s), t1 = pick(t1s), dt = pick(dts), v = pick(vs);
          const t2 = t1 + dt, x2 = x1 + v * dt;
          if (Math.abs(x2 / t2 - v) / v > 0.12) return { x1, t1, x2, t2, v };
        }
        return { x1: 6, t1: 2, x2: 26, t2: 7, v: 4 };
      },
      prompt(p) {
        return `Na wykresie zależności położenia wózka od czasu x(t) odczytano dwa punkty leżące na prostej: w chwili <strong>t<sub>1</sub> = ${fmt(p.t1)} s</strong> położenie wynosiło <strong>x<sub>1</sub> = ${fmt(p.x1)} m</strong>, a w chwili <strong>t<sub>2</sub> = ${fmt(p.t2)} s</strong> położenie wynosiło <strong>x<sub>2</sub> = ${fmt(p.x2)} m</strong>. Oblicz wartość prędkości wózka <strong>v<sub>śr</sub></strong>.`;
      },
      answer(p) {
        return (p.x2 - p.x1) / (p.t2 - p.t1);
      },
      traps(p) {
        return [
          {
            value: p.x2 / p.t2,
            message: `Pułapka: podzieliłeś x<sub>2</sub> / t<sub>2</sub> = ${fmt(p.x2 / p.t2)} m/s, zapominając, że prosta nie przechodzi przez (0, 0). Trzeba wyznaczyć przyrosty Δx = x<sub>2</sub> − x<sub>1</sub> oraz Δt = t<sub>2</sub> − t<sub>1</sub>.`,
          },
        ];
      },
      hint() {
        return "Prędkość jest współczynnikiem kierunkowym prostej na wykresie x(t): v = (x_2 − x_1) / (t_2 − t_1).";
      },
      solution(p) {
        const dx = p.x2 - p.x1, dt = p.t2 - p.t1;
        return `1. Przyrost położenia: <strong>Δx = x<sub>2</sub> − x<sub>1</sub> = ${fmt(p.x2)} − ${fmt(p.x1)} = ${fmt(dx)} m</strong>.<br>
2. Przyrost czasu: <strong>Δt = t<sub>2</sub> − t<sub>1</sub> = ${fmt(p.t2)} − ${fmt(p.t1)} = ${fmt(dt)} s</strong>.<br>
3. Prędkość: <strong>v<sub>śr</sub> = Δx / Δt = ${fmt(dx)} / ${fmt(dt)} = ${fmt(dx / dt)} m/s</strong>.`;
      },
    },
    {
      id: "met-uncertainty",
      code: "W02",
      level: "pp",
      section: "Metody i pomiary",
      title: "Niepewność względna pomiaru",
      unit: "%",
      answerLabel: "Niepewność względna δx",
      placeholder: "np. 2",
      meta: { ...ORIGINAL_META },
      generate() {
        const xs = [20, 25, 40, 50, 80, 100];
        const dxs = [0.2, 0.4, 0.5, 0.8, 1.0, 2.0];
        const x = pick(xs);
        const dx = pick(dxs);
        return { x, dx };
      },
      prompt(p) {
        return `Uczeń zmierzył długość sprężyny i zapisał wynik w postaci <strong>x = (${fmt(p.x)} ± ${fmt(p.dx)}) cm</strong>. Oblicz <strong>niepewność względną</strong> tego pomiaru wyrażoną w procentach.`;
      },
      answer(p) {
        return (p.dx / p.x) * 100;
      },
      traps(p) {
        return [
          {
            value: p.dx / p.x,
            message: `Pułapka: podałeś ułamek dziesiętny Δx / x = ${fmt(p.dx / p.x, 4)} zamiast wartości w procentach. Pomnóż wynik przez 100%.`,
          },
        ];
      },
      hint() {
        return "Niepewność względna w procentach to δx = (Δx / x) · 100%.";
      },
      solution(p) {
        const frac = p.dx / p.x;
        return `1. Dzielimy niepewność bezwzględną przez wartość zmierzoną: <strong>Δx / x = ${fmt(p.dx)} / ${fmt(p.x)} = ${fmt(frac, 4)}</strong>.<br>
2. Zamieniamy na procenty: <strong>δx = ${fmt(frac, 4)} · 100% = ${fmt(frac * 100, 2)}%</strong>.`;
      },
    },
    {
      id: "bryla-inertia",
      code: "B2",
      level: "pr",
      section: "Bryła sztywna",
      title: "Przyspieszenie kątowe walca",
      unit: "rad/s²",
      answerLabel: "Przyspieszenie kątowe ε",
      placeholder: "np. 10",
      meta: { ...ORIGINAL_META },
      generate() {
        const ms = [2, 4, 5, 8, 10];
        const Rs = [0.2, 0.25, 0.4, 0.5];
        const Fs = [4, 6, 8, 10, 12, 16];
        return { m: pick(ms), R: pick(Rs), F: pick(Fs) };
      },
      prompt(p) {
        return `Na jednorodny walec o masie <strong>m = ${fmt(p.m)} kg</strong> i promieniu <strong>R = ${fmt(p.R)} m</strong> (moment bezwładności I = ½mR²), mogący obracać się bez tarcia wokół własnej osi, działa stycznie do jego powierzchni stała siła <strong>F = ${fmt(p.F)} N</strong>. Oblicz wartość przyspieszenia kątowego walca <strong>ε</strong>.`;
      },
      answer(p) {
        return (2 * p.F) / (p.m * p.R);
      },
      traps(p) {
        return [
          {
            value: p.F / (p.m * p.R),
            message: `Pułapka: użyłeś wzoru I = mR² (dla obręczy) zamiast I = ½mR² (dla jednorodnego walca). Przyspieszenie kątowe walca jest dwa razy większe.`,
          },
        ];
      },
      hint() {
        return "Z II zasady dynamiki dla ruchu obrotowego M = I·ε, gdzie M = F·R oraz I = ½mR².";
      },
      solution(p) {
        const M = p.F * p.R;
        const I = 0.5 * p.m * p.R * p.R;
        return `1. Moment siły: <strong>M = F · R = ${fmt(p.F)} · ${fmt(p.R)} = ${fmt(M, 3)} N·m</strong>.<br>
2. Moment bezwładności walca: <strong>I = ½mR² = 0,5 · ${fmt(p.m)} · ${fmt(p.R)}² = ${fmt(I, 4)} kg·m²</strong>.<br>
3. Przyspieszenie kątowe: <strong>ε = M / I = 2F / (mR) = ${fmt(M / I, 2)} rad/s²</strong>.`;
      },
    },
    {
      id: "graw-weight",
      code: "G1",
      level: "pp",
      section: "Grawitacja",
      title: "Grawitacja na wysokości h = k·R",
      unit: "m/s²",
      answerLabel: "Natężenie pola g_h",
      placeholder: "np. 2,5",
      meta: { ...ORIGINAL_META },
      generate() {
        const g0s = [9.8, 10, 12, 16, 18, 25];
        const ks = [1, 2, 3, 4];
        return { g0: pick(g0s), k: pick(ks) };
      },
      prompt(p) {
        return `Na powierzchni pewnej planety o promieniu R przyspieszenie grawitacyjne wynosi <strong>g<sub>0</sub> = ${fmt(p.g0)} m/s²</strong>. Oblicz wartość przyspieszenia grawitacyjnego <strong>g<sub>h</sub></strong> na wysokości <strong>h = ${p.k === 1 ? "R" : `${p.k}R`}</strong> ponad powierzchnią tej planety.`;
      },
      answer(p) {
        return p.g0 / Math.pow(1 + p.k, 2);
      },
      traps(p) {
        const list = [
          {
            value: p.g0 / (1 + p.k),
            message: `Pułapka: przyspieszenie grawitacyjne maleje odwrotnie proporcjonalnie do kwadratu odległości od środka planety (r² = (${1 + p.k}R)²), a nie liniowo.`,
          },
        ];
        if (p.k >= 2) {
          list.unshift({
            value: p.g0 / (p.k * p.k),
            message: `Pułapka: jako odległość od środka planety przyjąłeś samą wysokość h = ${p.k}R zamiast r = R + h = ${1 + p.k}R.`,
          });
        }
        return list;
      },
      hint() {
        return "Odległość od środka planety wynosi r = R + h = (1 + k)R, więc g_h = g_0 / (1 + k)².";
      },
      solution(p) {
        const denom = Math.pow(1 + p.k, 2);
        const gh = p.g0 / denom;
        return `1. Odległość od środka planety: <strong>r = R + h = R + ${p.k}R = ${1 + p.k}R</strong>.<br>
2. Z prawa powszechnego ciążenia: <strong>g<sub>h</sub> = g<sub>0</sub> · (R / r)² = ${fmt(p.g0)} / ${1 + p.k}² = ${fmt(p.g0)} / ${denom} = ${fmt(gh, 2)} m/s²</strong>.`;
      },
    },
    {
      id: "drg-spring",
      code: "D2",
      level: "pp",
      section: "Drgania",
      title: "Okres drgań po zmianie masy",
      unit: "s",
      answerLabel: "Nowy okres drgań T_2",
      placeholder: "np. 1,6",
      meta: { ...ORIGINAL_META },
      generate() {
        const T1s = [0.4, 0.5, 0.6, 0.8, 1.0, 1.2];
        const m1s = [0.2, 0.25, 0.4, 0.5];
        const ks = [4, 9];
        const T1 = pick(T1s), m1 = pick(m1s), k = pick(ks);
        return { T1, m1, m2: m1 * k, k };
      },
      prompt(p) {
        return `Ciężarek o masie <strong>m<sub>1</sub> = ${fmt(p.m1)} kg</strong> zawieszony na idealnej sprężynie wykonuje drgania harmoniczne o okresie <strong>T<sub>1</sub> = ${fmt(p.T1)} s</strong>. Jaką wartość przyjmie okres drgań <strong>T<sub>2</sub></strong>, gdy na tej samej sprężynie zawiesimy ciężarek o masie <strong>m<sub>2</sub> = ${fmt(p.m2)} kg</strong>?`;
      },
      answer(p) {
        return p.T1 * Math.sqrt(p.m2 / p.m1);
      },
      traps(p) {
        return [
          {
            value: p.T1 * (p.m2 / p.m1),
            message: `Pułapka: okres drgań na sprężynie T = 2π√(m/k) jest proporcjonalny do pierwiastka z masy (√${p.k} = ${fmt(Math.sqrt(p.k))}), a nie wprost proporcjonalny do masy.`,
          },
        ];
      },
      hint() {
        return "Skorzystaj ze wzoru T = 2π√(m/k) — przy stałej sztywności sprężyny T_2 / T_1 = √(m_2 / m_1).";
      },
      solution(p) {
        const ratio = p.m2 / p.m1;
        const root = Math.sqrt(ratio);
        return `1. Stosunek mas: <strong>m<sub>2</sub> / m<sub>1</sub> = ${fmt(p.m2)} / ${fmt(p.m1)} = ${fmt(ratio)}</strong>.<br>
2. Okres rośnie √(m<sub>2</sub>/m<sub>1</sub>) = <strong>${fmt(root)}</strong> razy.<br>
3. Nowy okres: <strong>T<sub>2</sub> = ${fmt(p.T1)} · ${fmt(root)} = ${fmt(p.T1 * root, 2)} s</strong>.`;
      },
    },
    {
      id: "termo-isobaric",
      code: "02",
      level: "pr",
      section: "Termodynamika",
      title: "Ciepło w przemianie izobarycznej",
      unit: "J",
      answerLabel: "Pobrane ciepło Q",
      placeholder: "np. 1000",
      meta: { ...ORIGINAL_META },
      generate() {
        const ps = [100, 120, 150, 200, 250];
        const dVs = [2, 3, 4, 5, 6];
        return { p: pick(ps), dV: pick(dVs) };
      },
      prompt(p) {
        return `Jednoatomowy gaz doskonały rozpręża się izobarycznie pod stałym ciśnieniem <strong>p = ${fmt(p.p)} kPa</strong>, zwiększając swoją objętość o <strong>ΔV = ${fmt(p.dV)} dm³</strong>. Oblicz ciepło <strong>Q</strong> pobrane przez gaz podczas tej przemiany.`;
      },
      answer(p) {
        return 2.5 * p.p * p.dV;
      },
      traps(p) {
        return [
          {
            value: p.p * p.dV,
            message: `Pułapka: obliczyłeś tylko pracę zewnętrzną W = p·ΔV = ${fmt(p.p * p.dV)} J. W przemianie izobarycznej ciepło idzie na pracę ORAZ na wzrost energii wewnętrznej (Q = W + ΔU = 2,5·p·ΔV).`,
          },
          {
            value: 1.5 * p.p * p.dV,
            message: `Pułapka: obliczyłeś samą zmianę energii wewnętrznej ΔU = 1,5·p·ΔV = ${fmt(1.5 * p.p * p.dV)} J, pomijając pracę rozprężania W = p·ΔV.`,
          },
        ];
      },
      hint() {
        return "Dla gazu jednoatomowego w przemianie izobarycznej W = p·ΔV oraz ΔU = (3/2)·p·ΔV, więc Q = (5/2)·p·ΔV. Pamiętaj: 1 kPa · 1 dm³ = 1 J.";
      },
      solution(p) {
        const W = p.p * p.dV;
        const dU = 1.5 * W;
        const Q = 2.5 * W;
        return `1. Praca wykonana przez gaz: <strong>W = p · ΔV = ${fmt(p.p)}·10³ Pa · ${fmt(p.dV)}·10⁻³ m³ = ${fmt(W)} J</strong>.<br>
2. Przyrost energii wewnętrznej gazu jednoatomowego: <strong>ΔU = 1,5 · p · ΔV = ${fmt(dU)} J</strong>.<br>
3. Z I zasady termodynamiki: <strong>Q = W + ΔU = ${fmt(W)} + ${fmt(dU)} = ${fmt(Q)} J</strong>.`;
      },
    },
    {
      id: "el-capacitor",
      code: "E2",
      level: "pr",
      section: "Elektrostatyka",
      title: "Energia naładowanego kondensatora",
      unit: "mJ",
      answerLabel: "Energia kondensatora E",
      placeholder: "np. 20",
      meta: { ...ORIGINAL_META },
      generate() {
        const Cs = [20, 40, 50, 80, 100, 200];
        const Us = [10, 20, 25, 30, 40, 50];
        return { C: pick(Cs), U: pick(Us) };
      },
      prompt(p) {
        return `Kondensator o pojemności <strong>C = ${fmt(p.C)} µF</strong> naładowano do napięcia <strong>U = ${fmt(p.U)} V</strong>. Oblicz energię pola elektrycznego <strong>E</strong> zgromadzoną w tym kondensatorze (w milidżulach).`;
      },
      answer(p) {
        return (0.5 * p.C * p.U * p.U) / 1000;
      },
      traps(p) {
        return [
          {
            value: (p.C * p.U * p.U) / 1000,
            message: `Pułapka: zapomniałeś o czynniku ½ we wzorze na energię kondensatora E = ½CU² (napięcie podczas ładowania rośnie liniowo od 0 do U).`,
          },
        ];
      },
      hint() {
        return "Użyj wzoru E = ½CU² i zamień mikrofarady (10⁻⁶ F) na milidżule (10⁻³ J).";
      },
      solution(p) {
        const E = (0.5 * p.C * p.U * p.U) / 1000;
        return `1. Zamiana pojemności: <strong>C = ${fmt(p.C)} µF = ${fmt(p.C)}·10⁻⁶ F</strong>.<br>
2. Energia kondensatora: <strong>E = ½CU² = 0,5 · ${fmt(p.C)}·10⁻⁶ · ${fmt(p.U)}² = ${fmt(E / 1000, 5)} J = ${fmt(E, 2)} mJ</strong>.`;
      },
    },
    {
      id: "prad-power",
      code: "P4",
      level: "pp",
      section: "Prąd elektryczny",
      title: "Moc grzałki po skróceniu drutu",
      unit: "W",
      answerLabel: "Nowa moc grzałki P_2",
      placeholder: "np. 800",
      meta: { ...ORIGINAL_META },
      generate() {
        const P1s = [200, 300, 400, 500, 600, 800];
        const ks = [2, 3, 4];
        return { P1: pick(P1s), k: pick(ks) };
      },
      prompt(p) {
        return `Jednorodny drut grzejny podłączony do stałego napięcia U wydziela moc <strong>P<sub>1</sub> = ${fmt(p.P1)} W</strong>. Drut skrócono <strong>${p.k}-krotnie</strong> i podłączono do tego samego stałego napięcia U (pomijamy zmianę oporu od temperatury). Oblicz nową moc grzałki <strong>P<sub>2</sub></strong>.`;
      },
      answer(p) {
        return p.P1 * p.k;
      },
      traps(p) {
        return [
          {
            value: p.P1 / p.k,
            message: `Pułapka: przy stałym napięciu U moc wynosi P = U²/R. Skrócenie drutu ${p.k}-krotnie zmniejsza opór ${p.k}-krotnie, więc moc ROŚNIE ${p.k}-krotnie, a nie maleje.`,
          },
        ];
      },
      hint() {
        return "Opór drutu R = ρ·l/S jest proporcjonalny do długości l, a przy stałym napięciu moc P = U²/R jest odwrotnie proporcjonalna do R.";
      },
      solution(p) {
        const P2 = p.P1 * p.k;
        return `1. Po ${p.k}-krotnym skróceniu drutu jego opór maleje ${p.k}-krotnie: <strong>R<sub>2</sub> = R<sub>1</sub> / ${p.k}</strong>.<br>
2. Przy stałym napięciu U: <strong>P<sub>2</sub> = U² / R<sub>2</sub> = ${p.k} · (U² / R<sub>1</sub>) = ${p.k} · ${fmt(p.P1)} = ${fmt(P2)} W</strong>.`;
      },
    },
    {
      id: "mag-lorentz",
      code: "MG02",
      level: "pr",
      section: "Magnetyzm",
      title: "Promień toru cząstki w polu B",
      unit: "mm",
      answerLabel: "Promień okręgu r",
      placeholder: "np. 25",
      meta: { ...ORIGINAL_META },
      generate() {
        const ms = [2, 4, 6, 8];
        const qs = [1.6, 3.2];
        const vs = [2, 4, 5, 6];
        const Bs = [0.2, 0.25, 0.4, 0.5];
        return { m: pick(ms), q: pick(qs), v: pick(vs), B: pick(Bs) };
      },
      prompt(p) {
        return `Cząstka o masie <strong>m = ${fmt(p.m)}·10⁻²⁷ kg</strong> i ładunku <strong>q = ${fmt(p.q)}·10⁻¹⁹ C</strong> wpada prostopadle w jednorodne pole magnetyczne o indukcji <strong>B = ${fmt(p.B)} T</strong> z prędkością <strong>v = ${fmt(p.v)}·10⁵ m/s</strong>. Oblicz promień zataczanego okręgu <strong>r</strong> (w milimetrach).`;
      },
      answer(p) {
        return (p.m * p.v) / (p.q * p.B);
      },
      traps(p) {
        return [
          {
            value: (p.m * p.v * p.v) / (p.q * p.B),
            message: `Pułapka: w równaniu qvB = mv²/r jedna potęga prędkości v się skraca — promień zależy liniowo od v (r = mv/(qB)), a nie od v².`,
          },
        ];
      },
      hint() {
        return "Siła Lorentza pełni rolę siły dośrodkowej: qvB = mv²/r, stąd r = mv / (qB). Pamiętaj o zamianie metrów na milimetry (1 m = 1000 mm).";
      },
      solution(p) {
        const rMm = (p.m * p.v) / (p.q * p.B);
        return `1. Z warunku qvB = mv²/r otrzymujemy <strong>r = mv / (qB)</strong>.<br>
2. Podstawiamy dane: <strong>r = (${fmt(p.m)}·10⁻²⁷ · ${fmt(p.v)}·10⁵) / (${fmt(p.q)}·10⁻¹⁹ · ${fmt(p.B)}) = ${fmt(rMm / 1000, 4)} m = ${fmt(rMm, 2)} mm</strong>.`;
      },
    },
    {
      id: "mag-transformer",
      code: "MG03",
      level: "pp",
      section: "Magnetyzm",
      title: "Prąd w uzwojeniu wtórnym transformatora",
      unit: "A",
      answerLabel: "Natężenie wtórne I_2",
      placeholder: "np. 4",
      meta: { ...ORIGINAL_META },
      generate() {
        const pairs = [
          { N1: 400, N2: 100 },
          { N1: 600, N2: 200 },
          { N1: 800, N2: 200 },
          { N1: 1000, N2: 250 },
          { N1: 200, N2: 500 },
          { N1: 300, N2: 600 },
        ];
        const I1s = [0.5, 1.0, 1.5, 2.0, 2.5];
        const pair = pick(pairs);
        return { N1: pair.N1, N2: pair.N2, I1: pick(I1s) };
      },
      prompt(p) {
        return `Idealny transformator ma <strong>N<sub>1</sub> = ${fmt(p.N1)}</strong> zwojów w uzwojeniu pierwotnym oraz <strong>N<sub>2</sub> = ${fmt(p.N2)}</strong> zwojów w uzwojeniu wtórnym. Przez uzwojenie pierwotne płynie prąd o natężeniu skutecznym <strong>I<sub>1</sub> = ${fmt(p.I1)} A</strong>. Oblicz natężenie skuteczne prądu <strong>I<sub>2</sub></strong> w uzwojeniu wtórnym.`;
      },
      answer(p) {
        return (p.I1 * p.N1) / p.N2;
      },
      traps(p) {
        return [
          {
            value: (p.I1 * p.N2) / p.N1,
            message: `Pułapka: użyłeś przekładni napięciowej (N<sub>2</sub>/N<sub>1</sub>) zamiast prądowej (N<sub>1</sub>/N<sub>2</sub>). W idealnym transformatorze U<sub>1</sub>I<sub>1</sub> = U<sub>2</sub>I<sub>2</sub>, więc tam gdzie napięcie maleje, prąd rośnie.`,
          },
        ];
      },
      hint() {
        return "Dla idealnego transformatora moc po obu stronach jest równa (U_1·I_1 = U_2·I_2), stąd I_2 / I_1 = N_1 / N_2.";
      },
      solution(p) {
        const I2 = (p.I1 * p.N1) / p.N2;
        return `1. Z równości mocy P<sub>1</sub> = P<sub>2</sub> wynika <strong>I<sub>2</sub> = I<sub>1</sub> · (N<sub>1</sub> / N<sub>2</sub>)</strong>.<br>
2. Podstawiamy dane: <strong>I<sub>2</sub> = ${fmt(p.I1)} · (${fmt(p.N1)} / ${fmt(p.N2)}) = ${fmt(I2, 2)} A</strong>.`;
      },
    },
    {
      id: "opt-grating",
      code: "FO03",
      level: "pr",
      section: "Fale i optyka",
      title: "Długość fali z siatki dyfrakcyjnej",
      unit: "nm",
      answerLabel: "Długość fali λ",
      placeholder: "np. 500",
      meta: { ...ORIGINAL_META },
      generate() {
        const combos = [
          { d: 2.0, n: 2, sinA: 0.5 },
          { d: 2.5, n: 2, sinA: 0.48 },
          { d: 3.0, n: 2, sinA: 0.4 },
          { d: 3.0, n: 3, sinA: 0.5 },
          { d: 4.0, n: 3, sinA: 0.45 },
          { d: 2.0, n: 2, sinA: 0.64 },
        ];
        return pick(combos);
      },
      prompt(p) {
        return `Na siatkę dyfrakcyjną o stałej <strong>d = ${fmt(p.d)} µm</strong> pada prostopadle wiązka światła monochromatycznego. Maksimum dyfrakcyjne <strong>n = ${p.n}</strong> rzędu zaobserwowano pod kątem α spełniającym warunek <strong>sin α = ${fmt(p.sinA)}</strong>. Oblicz długość fali tego światła <strong>λ</strong> (w nanometrach).`;
      },
      answer(p) {
        return (p.d * 1000 * p.sinA) / p.n;
      },
      traps(p) {
        return [
          {
            value: p.d * 1000 * p.sinA,
            message: `Pułapka: zapomniałeś podzielić przez rząd ugięcia n = ${p.n} w równaniu siatki dyfrakcyjnej d·sin α = n·λ.`,
          },
        ];
      },
      hint() {
        return "Z równania siatki dyfrakcyjnej d·sin α = n·λ wyznacz λ = (d·sin α) / n (pamiętaj: 1 µm = 1000 nm).";
      },
      solution(p) {
        const dNm = p.d * 1000;
        const lam = (dNm * p.sinA) / p.n;
        return `1. Stała siatki w nanometrach: <strong>d = ${fmt(p.d)} µm = ${fmt(dNm)} nm</strong>.<br>
2. Z równania d·sin α = n·λ: <strong>λ = (${fmt(dNm)} · ${fmt(p.sinA)}) / ${p.n} = ${fmt(lam, 1)} nm</strong>.`;
      },
    },
    {
      id: "atom-bohr",
      code: "FA01",
      level: "pp",
      section: "Fizyka atomowa",
      title: "Energia fotonu w atomie wodoru",
      unit: "eV",
      answerLabel: "Energia fotonu ΔE",
      placeholder: "np. 1,89",
      meta: { ...ORIGINAL_META },
      generate() {
        const pairs = [
          { n1: 3, n2: 2 },
          { n1: 4, n2: 2 },
          { n1: 5, n2: 2 },
          { n1: 2, n2: 1 },
          { n1: 3, n2: 1 },
          { n1: 4, n2: 1 },
        ];
        return pick(pairs);
      },
      prompt(p) {
        return `Elektron w atomie wodoru (poziomy energetyczne E<sub>n</sub> = −13,6 eV / n²) przechodzi ze stanu o numerze <strong>n<sub>1</sub> = ${p.n1}</strong> na niższy poziom <strong>n<sub>2</sub> = ${p.n2}</strong>, emitując jeden foton. Oblicz energię wyemitowanego fotonu <strong>ΔE</strong> (w elektronowoltach).`;
      },
      answer(p) {
        return 13.6 * (1 / (p.n2 * p.n2) - 1 / (p.n1 * p.n1));
      },
      traps(p) {
        return [
          {
            value: 13.6 * (1 / p.n2 - 1 / p.n1),
            message: `Pułapka: w modelu Bohra energia poziomu jest odwrotnie proporcjonalna do kwadratu liczby kwantowej (1/n²), a nie do 1/n.`,
          },
        ];
      },
      hint() {
        return "Energia wyemitowanego fotonu to różnica poziomów: ΔE = E_{n1} − E_{n2} = 13,6 · (1/n_2² − 1/n_1²) eV.";
      },
      solution(p) {
        const e1 = -13.6 / (p.n1 * p.n1);
        const e2 = -13.6 / (p.n2 * p.n2);
        const dE = e1 - e2;
        return `1. Energia stanu początkowego (n<sub>1</sub> = ${p.n1}): <strong>E<sub>${p.n1}</sub> = −13,6 / ${p.n1}² = ${fmt(e1, 2)} eV</strong>.<br>
2. Energia stanu końcowego (n<sub>2</sub> = ${p.n2}): <strong>E<sub>${p.n2}</sub> = −13,6 / ${p.n2}² = ${fmt(e2, 2)} eV</strong>.<br>
3. Energia fotonu: <strong>ΔE = E<sub>${p.n1}</sub> − E<sub>${p.n2}</sub> = ${fmt(dE, 2)} eV</strong>.`;
      },
    },
    {
      id: "atom-photo",
      code: "FA02",
      level: "pr",
      section: "Fizyka atomowa",
      title: "Energia kinetyczna fotoelektronów",
      unit: "eV",
      answerLabel: "Maksymalna energia E_k,max",
      placeholder: "np. 2,1",
      meta: { ...ORIGINAL_META },
      generate() {
        const lams = [200, 250, 310, 400];
        const Ws = [1.8, 2.0, 2.2, 2.3, 2.5];
        for (let i = 0; i < 40; i++) {
          const lam = pick(lams), W = pick(Ws);
          if (1240 / lam - W >= 0.7) return { lam, W };
        }
        return { lam: 250, W: 2.2 };
      },
      prompt(p) {
        return `Na płytkę metalową o pracy wyjścia <strong>W = ${fmt(p.W)} eV</strong> pada światło o długości fali <strong>λ = ${fmt(p.lam)} nm</strong>. Przyjmij przybliżenie iloczynu h·c = 1240 eV·nm i oblicz maksymalną energię kinetyczną wybijanych fotoelektronów <strong>E<sub>k,max</sub></strong>.`;
      },
      answer(p) {
        return 1240 / p.lam - p.W;
      },
      traps(p) {
        return [
          {
            value: 1240 / p.lam + p.W,
            message: `Pułapka: dodałeś pracę wyjścia zamiast ją odjąć. Z równania Einsteina E<sub>f</sub> = W + E<sub>k,max</sub> wynika E<sub>k,max</sub> = E<sub>f</sub> − W.`,
          },
        ];
      },
      hint() {
        return "Oblicz energię fotonu E_f = (h·c)/λ = 1240 / λ [eV], a następnie odejmij pracę wyjścia W.";
      },
      solution(p) {
        const Ef = 1240 / p.lam;
        const Ek = Ef - p.W;
        return `1. Energia padającego fotonu: <strong>E<sub>f</sub> = 1240 / ${fmt(p.lam)} = ${fmt(Ef, 2)} eV</strong>.<br>
2. Z równania Einsteina: <strong>E<sub>k,max</sub> = E<sub>f</sub> − W = ${fmt(Ef, 2)} − ${fmt(p.W)} = ${fmt(Ek, 2)} eV</strong>.`;
      },
    },
    {
      id: "jad-binding",
      code: "FJ02",
      level: "pp",
      section: "Fizyka jądrowa",
      title: "Energia wiązania na jeden nukleon",
      unit: "MeV",
      answerLabel: "Energia wiązania na nukleon E_w/A",
      placeholder: "np. 7,08",
      meta: { ...ORIGINAL_META },
      generate() {
        const nuclides = [
          { name: "helu-4 (⁴He)", A: 4, dm: 0.0304 },
          { name: "węgla-12 (¹²C)", A: 12, dm: 0.0989 },
          { name: "tlenu-16 (¹⁶O)", A: 16, dm: 0.1370 },
          { name: "żelaza-56 (⁵⁶Fe)", A: 56, dm: 0.5285 },
          { name: "uranu-235 (²³⁵U)", A: 235, dm: 1.915 },
        ];
        return pick(nuclides);
      },
      prompt(p) {
        return `Deficyt masy jądra <strong>${p.name}</strong> (liczba masowa <strong>A = ${p.A}</strong>) wynosi <strong>Δm = ${fmt(p.dm, 4)} u</strong>. Przyjmując równoważnik energetyczny 1 u · c² = 931,5 MeV, oblicz energię wiązania przypadającą na <strong>jeden nukleon</strong> (w MeV).`;
      },
      answer(p) {
        return (p.dm * 931.5) / p.A;
      },
      traps(p) {
        return [
          {
            value: p.dm * 931.5,
            message: `Pułapka: obliczyłeś całkowitą energię wiązania całego jądra E<sub>w</sub> = ${fmt(p.dm * 931.5, 2)} MeV. Aby uzyskać energię na jeden nukleon, podziel ten wynik przez liczbę masową A = ${p.A}.`,
          },
        ];
      },
      hint() {
        return "Najpierw oblicz całkowitą energię wiązania E_w = Δm · 931,5 MeV, a następnie podziel ją przez liczbę nukleonów A.";
      },
      solution(p) {
        const Ew = p.dm * 931.5;
        const perNuc = Ew / p.A;
        return `1. Całkowita energia wiązania: <strong>E<sub>w</sub> = Δm · 931,5 = ${fmt(p.dm, 4)} · 931,5 = ${fmt(Ew, 2)} MeV</strong>.<br>
2. Energia wiązania na jeden nukleon (A = ${p.A}): <strong>E<sub>w</sub> / A = ${fmt(Ew, 2)} / ${p.A} = ${fmt(perNuc, 2)} MeV</strong>.`;
      },
    },
  ];

  function rollDifferent(tpl, prevParams) {
    const prevKey = prevParams ? JSON.stringify(prevParams) : null;
    for (let i = 0; i < 30; i++) {
      const next = tpl.generate();
      if (JSON.stringify(next) !== prevKey) return next;
    }
    return tpl.generate();
  }

  function evaluate(tpl, params, rawStr) {
    const read = readAnswer(rawStr, { unit: tpl.unit });
    const val = read.number;
    const expected = tpl.answer(params);
    if (read.unit === "other") {
      return { status: "bad", expected, userValue: val, message: unitMessage(tpl, read.typed) };
    }
    if (!Number.isFinite(val)) {
      return {
        status: "empty",
        expected,
        userValue: NaN,
        message: "Wpisz wynik liczbowy (możesz użyć przecinka lub kropki dziesiętnej).",
      };
    }
    if (withinRel(val, expected, 0.015)) {
      return {
        status: "ok",
        expected,
        userValue: val,
        message: `Poprawnie! Wynik zgodny z kluczem (${fmt(expected, 2)} ${tpl.unit === "1" ? "" : tpl.unit}).`,
      };
    }
    const traps = (tpl.traps(params) || []).filter(t => !withinRel(t.value, expected, 0.03));
    for (const trap of traps) {
      if (withinRel(val, trap.value, 0.02)) {
        return {
          status: "trap",
          expected,
          userValue: val,
          trapValue: trap.value,
          message: trap.message,
        };
      }
    }
    return {
      status: "bad",
      expected,
      userValue: val,
      message: "Wynik odbiega od klucza o więcej niż 1,5%. Sprawdź jednostki, przekształcenie wzoru lub skorzystaj ze wskazówki.",
    };
  }

  const state = {
    filter: "all",
    userPickedFilter: false,
    tplId: TEMPLATES[0].id,
    params: TEMPLATES[0].generate(),
    answerInput: "",
    result: null,
    showHint: false,
    streak: 0,
    bestStreak: 0,
    solvedCount: 0,
    scoredCurrent: false,
  };

  function visibleTemplates() {
    if (state.filter === "all") return TEMPLATES;
    return TEMPLATES.filter(t => t.level === state.filter);
  }

  function currentTemplate() {
    return TEMPLATES.find(t => t.id === state.tplId) || TEMPLATES[0];
  }

  function selectTemplate(id) {
    const tpl = TEMPLATES.find(t => t.id === id);
    if (!tpl) return;
    state.tplId = tpl.id;
    state.params = rollDifferent(tpl, null);
    state.answerInput = "";
    state.result = null;
    state.showHint = false;
    state.gaveUp = false;
    state.scoredCurrent = false;
  }

  function rerollCurrent() {
    const tpl = currentTemplate();
    state.params = rollDifferent(tpl, state.params);
    state.answerInput = "";
    state.result = null;
    state.showHint = false;
    state.gaveUp = false;
    state.scoredCurrent = false;
  }

  function renderGen(container) {
    const vis = visibleTemplates();
    if (!vis.some(t => t.id === state.tplId)) {
      selectTemplate(vis[0].id);
    }
    const tpl = currentTemplate();
    const p = state.params;

    const ppCount = TEMPLATES.filter(t => t.level === "pp").length;
    const prCount = TEMPLATES.filter(t => t.level === "pr").length;

    const filterBtns = [
      { id: "all", label: `Wszystkie (${TEMPLATES.length})` },
      { id: "pp", label: `Podstawowa (PP · ${ppCount})` },
      { id: "pr", label: `Rozszerzona (PR · ${prCount})` },
    ].map(f =>
      `<button type="button" class="pg-filter-btn" data-pg-filter="${f.id}" aria-pressed="${state.filter === f.id}">${esc(f.label)}</button>`
    ).join("");

    const pillsHtml = vis.map(t => {
      const lvl = t.level.toUpperCase();
      return `<button type="button" class="pg-tpl-pill" data-pg-tpl="${esc(t.id)}" aria-pressed="${t.id === tpl.id}">
        <span class="pg-pill-code">${esc(t.code)}</span>
        <span class="pg-pill-lvl is-${esc(t.level)}">${lvl}</span>
        <span class="pg-pill-name">${esc(t.title)}</span>
      </button>`;
    }).join("");

    let feedbackHtml = "";
    if (state.result) {
      const r = state.result;
      const cls = r.status === "ok" ? "is-ok" : r.status === "trap" ? "is-trap" : r.status === "bad" ? "is-bad" : "is-empty";
      const prefix = r.status === "ok" ? "✓ " : r.status === "trap" ? "⚠ " : r.status === "bad" ? "✗ " : "";
      feedbackHtml = `<div class="pg-feedback ${cls}" role="status" data-pg-feedback data-pg-status="${esc(r.status)}"><strong>${prefix}</strong>${r.message}</div>`;
    }

    const licenseBadge = (typeof window.FizLicenses === "object" && typeof window.FizLicenses.badgeText === "function")
      ? window.FizLicenses.badgeText(tpl.meta)
      : "Autorskie fizLOGOS";

    const unitDisp = tpl.unit === "1" ? "bezwymiarowe" : tpl.unit;

    container.innerHTML = `
      <div class="pg-wrap" data-pg-current="${esc(tpl.id)}">
        <div class="pg-topbar">
          <div class="pg-filters" role="group" aria-label="Filtr poziomu maturalnego">${filterBtns}</div>
          <div class="pg-streak-box" aria-live="polite">
            <span class="pg-streak-label">Passa</span>
            <strong class="pg-streak-val" data-pg-streak>${state.streak}</strong>
            ${state.bestStreak > 0 ? `<span class="pg-streak-best">rekord: ${state.bestStreak}</span>` : ""}
          </div>
        </div>

        <div class="pg-tpl-strip" role="group" aria-label="Wzorce zadań parametryzowanych">${pillsHtml}</div>

        <article class="tr-task-card pg-card">
          <div class="tr-task-meta pg-card-meta">
            <span>
              <strong class="pg-code-tag">${esc(tpl.code)}</strong>
              <span class="pg-lvl-tag is-${esc(tpl.level)}">${tpl.level.toUpperCase()}</span>
              · <strong>${esc(tpl.section)}</strong>
            </span>
            <button type="button" class="tr-btn-quiet" data-pg-reroll>Losuj nowe liczby</button>
          </div>

          <h3 class="pg-title">${esc(tpl.title)}</h3>
          <p class="pg-prompt" data-pg-prompt>${tpl.prompt(p)}</p>

          <div class="pg-answer-row">
            <label class="pg-input-label" for="pg-answer-input">${rich(tpl.answerLabel)}</label>
            <div class="pg-input-group">
              <input id="pg-answer-input" type="text" inputmode="decimal" autocomplete="off" data-pg-input value="${esc(state.answerInput)}" placeholder="${esc(tpl.placeholder)}">
              <span class="pg-unit">${esc(unitDisp)}</span>
            </div>
          </div>

          <div class="pg-actions">
            <button type="button" class="tr-btn-primary" data-pg-check>Sprawdź odpowiedź</button>
            <button type="button" class="tr-btn-quiet" data-pg-hint>${state.showHint ? "Ukryj wskazówkę" : "Wskazówka"}</button>
            <button type="button" class="tr-btn-quiet" data-pg-reroll>Nowe dane →</button>
            ${state.gaveUp || (state.result && state.result.status !== "empty") ? "" : '<button type="button" class="tr-btn-quiet" data-pg-giveup>Nie wiem, pokaż rozwiązanie</button>'}
          </div>

          ${feedbackHtml}
          ${state.showHint ? `<div class="hint pg-hint" data-pg-hint-box><strong>Wskazówka.</strong> ${rich(tpl.hint(p))}</div>` : ""}

          ${state.gaveUp || (state.result && state.result.status !== "empty") ? `<details class="solution pg-solution" data-pg-solution${state.gaveUp && !state.result ? " open" : ""}>
            <summary>Rozwiązanie krok po kroku (dla bieżących danych)</summary>
            <p>${tpl.solution(p)}</p>
          </details>` : ""}

          <footer class="pg-footer">
            <span class="pg-license-badge" data-pg-license>${esc(licenseBadge)}</span>
            <span class="pg-tol-note">Tolerancja sprawdzania: ±1,5% · przecinek lub kropka</span>
          </footer>
        </article>
      </div>
    `;
  }

  function runCheck(container) {
    const tpl = currentTemplate();
    const res = evaluate(tpl, state.params, state.answerInput);
    state.result = res;
    if (res.status === "ok") {
      if (!state.scoredCurrent) {
        state.streak += 1;
        state.solvedCount += 1;
        if (state.streak > state.bestStreak) state.bestStreak = state.streak;
        state.scoredCurrent = true;
      }
    } else if (res.status === "bad" || res.status === "trap") {
      state.streak = 0;
    }
    renderGen(container);
  }

  function attachEvents(container) {
    if (container.dataset.pgBound === "1") return;
    container.dataset.pgBound = "1";

    container.addEventListener("input", e => {
      const el = e.target;
      if (el.hasAttribute("data-pg-input")) {
        state.answerInput = el.value;
      }
    });

    container.addEventListener("keydown", e => {
      if (e.key === "Enter" && e.target.hasAttribute("data-pg-input")) {
        e.preventDefault();
        runCheck(container);
      }
    });

    container.addEventListener("click", e => {
      const filterBtn = e.target.closest("[data-pg-filter]");
      if (filterBtn) {
        state.userPickedFilter = true;
        state.filter = filterBtn.dataset.pgFilter;
        renderGen(container);
        return;
      }
      const tplBtn = e.target.closest("[data-pg-tpl]");
      if (tplBtn) {
        selectTemplate(tplBtn.dataset.pgTpl);
        renderGen(container);
        return;
      }
      if (e.target.closest("[data-pg-reroll]")) {
        rerollCurrent();
        renderGen(container);
        return;
      }
      if (e.target.closest("[data-pg-hint]")) {
        state.showHint = !state.showHint;
        renderGen(container);
        return;
      }
      if (e.target.closest("[data-pg-giveup]")) {
        state.gaveUp = true;
        renderGen(container);
        return;
      }
      if (e.target.closest("[data-pg-check]")) {
        runCheck(container);
      }
    });
  }

  function mount(container) {
    if (!container) return;
    if (!state.userPickedFilter) {
      state.filter = document.body.dataset.level === "pp" ? "pp" : "all";
    }
    attachEvents(container);
    renderGen(container);
  }

  return {
    TEMPLATES,
    parseUserNumber,
    evaluate,
    getState: () => ({
      ...state,
      params: { ...state.params },
      template: currentTemplate(),
    }),
    mount,
  };
})();

var mountProblemGen = window.FizProblemGen.mount;
window.mountProblemGen = mountProblemGen;
