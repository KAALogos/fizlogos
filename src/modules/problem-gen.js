/* =====================================================================
   fizLOGOS — Generator zadań parametryzowanych (src/modules/problem-gen.js)
   10 autorskich wzorców (PP/PR) z losowaniem danych i detekcją pułapek.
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
            message: `Pułapka maturalna: obliczyłeś tylko drogę samego hamowania s<sub>h</sub> = v²/(2a) = ${fmt((p.v * p.v) / (2 * p.a))} m, pomijając drogę pokonaną ruchem jednostajnym w czasie reakcji (s<sub>r</sub> = v·t<sub>r</sub> = ${fmt(p.v * p.tr)} m).`,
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
    const val = parseUserNumber(rawStr);
    const expected = tpl.answer(params);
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
    state.scoredCurrent = false;
  }

  function rerollCurrent() {
    const tpl = currentTemplate();
    state.params = rollDifferent(tpl, state.params);
    state.answerInput = "";
    state.result = null;
    state.showHint = false;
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
          </div>

          ${feedbackHtml}
          ${state.showHint ? `<div class="hint pg-hint" data-pg-hint-box><strong>Wskazówka.</strong> ${rich(tpl.hint(p))}</div>` : ""}

          <details class="solution pg-solution" data-pg-solution>
            <summary>Rozwiązanie krok po kroku (dla bieżących danych)</summary>
            <p>${tpl.solution(p)}</p>
          </details>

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
      if (e.target.closest("[data-pg-check]")) {
        runCheck(container);
      }
    });
  }

  function mount(container) {
    if (!container) return;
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
