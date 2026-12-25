/* =====================================================================
   fizLOGOS — Trener wykresów, linearyzacji i niepewności CKE (graph-lab.js)
   ===================================================================== */

var mountGraphLab = (() => {
  function fmtNum(v, dec = 2) {
    if (!Number.isFinite(v)) return "—";
    const s = v.toFixed(dec);
    return s.replace(".", ",").replace("-", "−");
  }

  function stepRound(v, step) {
    return Math.round(v / step) * step;
  }

  function ols(pts) {
    const n = pts.length;
    let sx = 0, sy = 0, sxx = 0, sxy = 0;
    for (const [x, y] of pts) {
      sx += x; sy += y; sxx += x * x; sxy += x * y;
    }
    const den = n * sxx - sx * sx;
    const a = (n * sxy - sx * sy) / den;
    const b = (sy - a * sx) / n;
    return { a, b };
  }

  function hitRect(x, y, dx, dy, a, b) {
    return Math.abs(a * x + b - y) <= dy + Math.abs(a) * dx + 1e-9;
  }

  function hitCount(pts, dx, dy, a, b) {
    let k = 0;
    for (const [x, y] of pts) if (hitRect(x, y, dx, dy, a, b)) k++;
    return k;
  }

  function interceptInterval(pts, dx, dy, a) {
    let lo = -Infinity, hi = Infinity;
    const absA = Math.abs(a);
    for (const [x, y] of pts) {
      const l = y - dy - a * x - absA * dx;
      const h = y + dy - a * x + absA * dx;
      if (l > lo) lo = l;
      if (h < hi) hi = h;
    }
    return { lo, hi, ok: lo <= hi + 1e-9, mid: (lo + hi) / 2 };
  }

  function extremeLines(pts, dx, dy, aCenter, slopeSign) {
    const feasible = a => {
      if (slopeSign > 0 && a <= 0) return null;
      if (slopeSign < 0 && a >= 0) return null;
      const iv = interceptInterval(pts, dx, dy, a);
      return iv.ok ? iv.mid : null;
    };
    const span = Math.max(Math.abs(aCenter) * 1.5, 0.5);
    let lo = aCenter, hi = aCenter;

    let aL = aCenter, aR = aCenter + span;
    while (feasible(aR) !== null && aR - aCenter < span * 8) aR += span;
    for (let i = 0; i < 42; i++) {
      const m = (aL + aR) / 2;
      if (feasible(m) !== null) aL = m;
      else aR = m;
    }
    hi = aL;

    let bL = aCenter - span, bR = aCenter;
    while (feasible(bL) !== null && aCenter - bL < span * 8) bL -= span;
    for (let i = 0; i < 42; i++) {
      const m = (bL + bR) / 2;
      if (feasible(m) !== null) bR = m;
      else bL = m;
    }
    lo = bR;

    const bMin = feasible(lo) ?? interceptInterval(pts, dx, dy, aCenter).mid;
    const bMax = feasible(hi) ?? interceptInterval(pts, dx, dy, aCenter).mid;
    return { aMin: lo, bMin, aMax: hi, bMax };
  }

  const SCENARIOS = [
    {
      id: "pendulum",
      title: "Wahadło matematyczne",
      subtitle: "Wyznaczanie przyspieszenia ziemskiego g z okresu drgań T(l)",
      formulaHint: "T = 2π √(l / g)   ⇒   T² = (4π² / g) · l",
      xSym: "l", xLabel: "l [m]", ySym: "T²", yLabel: "T² [s²]",
      xs: [0.20, 0.35, 0.50, 0.65, 0.80, 0.95],
      dx: 0.01, dy: 0.14, xDec: 2, yDec: 2,
      xlim: [0, 1.1], ylim: [0, 4.4], xTicks: [0, 0.2, 0.4, 0.6, 0.8, 1.0], yTicks: [0, 1, 2, 3, 4],
      slopeSign: 1,
      axesChoices: ["T²(l)", "T(l)", "T(l²)"],
      correctAxis: "T²(l)",
      generate() {
        const gTrue = 9.65 + Math.random() * 0.30;
        const aTrue = (4 * Math.PI * Math.PI) / gTrue;
        return this.xs.map(x => [x, Number((aTrue * x + (Math.random() * 2 - 1) * 0.62 * this.dy).toFixed(2))]);
      },
      fields: [
        { key: "a", label: "Współczynnik kierunkowy a", unit: "s²/m", placeholder: "np. 4,02", tolRel: 0.04, tolAbs: 0.06 },
        { key: "val", label: "Przyspieszenie ziemskie g", unit: "m/s²", placeholder: "np. 9,81", tolRel: 0.05, tolAbs: 0.15 },
        { key: "unc", label: "Niepewność Δg (z prostych skrajnych)", unit: "m/s²", placeholder: "np. 0,45", tolRel: 0.28, tolAbs: 0.10 },
      ],
      derive(a, _b, env) {
        const g = (4 * Math.PI * Math.PI) / a;
        const g1 = (4 * Math.PI * Math.PI) / env.aMin;
        const g2 = (4 * Math.PI * Math.PI) / env.aMax;
        const dg = Math.abs(g1 - g2) / 2;
        return { val: g, unc: dg };
      },
      traps(studentVals, ref, lineA) {
        const notes = [];
        const vVal = studentVals.val;
        if (Number.isFinite(vVal)) {
          if (Math.abs(vVal - (2 * Math.PI) / Math.abs(lineA)) < 0.25) {
            notes.push("Pułapka maturalna: we wzorze T² = (4π²/g)·l pojawia się 4π², a nie 2π (pamiętaj o podniesieniu 2π do kwadratu).");
          } else if (Math.abs(vVal - 4 * Math.PI * Math.PI * Math.abs(lineA)) < 2.5) {
            notes.push("Sprawdź przekształcenie: a = 4π²/g, więc g = 4π²/a, a nie 4π²·a.");
          }
        }
        return notes;
      },
      solutionHtml(ref, env) {
        const aOls = ref.aOls, d = this.derive(aOls, ref.bOls, env);
        const da = (env.aMax - env.aMin) / 2;
        return `Prosta zlinearyzowana ma postać <strong>T² = a · l</strong>, gdzie <strong>a = 4π² / g</strong>.
          Dla tej serii: <strong>a<sub>MNK</sub> = ${fmtNum(aOls, 3)} s²/m</strong> (przedział skrajny: ${fmtNum(env.aMin, 3)} – ${fmtNum(env.aMax, 3)} s²/m, Δa ≈ ${fmtNum(da, 3)} s²/m),
          stąd <strong>g = 4π² / a ≈ ${fmtNum(d.val, 2)} m/s²</strong> oraz <strong>Δg ≈ ${fmtNum(d.unc, 2)} m/s²</strong>.`;
      },
    },
    {
      id: "spring",
      title: "Sprężyna (prawo Hooke’a)",
      subtitle: "Wyznaczanie współczynnika sprężystości k z wydłużenia Δl w cm",
      formulaHint: "F = k · Δl   (uwaga na jednostkę Δl w centymetrach!)",
      xSym: "Δl", xLabel: "Δl [cm]", ySym: "F", yLabel: "F [N]",
      xs: [2, 4, 6, 8, 10, 12],
      dx: 0.2, dy: 0.20, xDec: 1, yDec: 2,
      xlim: [0, 14], ylim: [0, 8.5], xTicks: [0, 2, 4, 6, 8, 10, 12], yTicks: [0, 2, 4, 6, 8],
      slopeSign: 1,
      axesChoices: ["F(Δl)", "F(1/Δl)", "F²(Δl)"],
      correctAxis: "F(Δl)",
      generate() {
        const kTrue = 38 + Math.random() * 24;
        const aTrue = kTrue / 100;
        return this.xs.map(x => [x, Number((aTrue * x + (Math.random() * 2 - 1) * 0.62 * this.dy).toFixed(2))]);
      },
      fields: [
        { key: "a", label: "Współczynnik kierunkowy a", unit: "N/cm", placeholder: "np. 0,50", tolRel: 0.04, tolAbs: 0.015 },
        { key: "val", label: "Współczynnik sprężystości k", unit: "N/m", placeholder: "np. 50", tolRel: 0.05, tolAbs: 1.5 },
        { key: "unc", label: "Niepewność Δk (z prostych skrajnych)", unit: "N/m", placeholder: "np. 3,0", tolRel: 0.28, tolAbs: 0.8 },
      ],
      derive(a, _b, env) {
        const k = a * 100;
        const dk = ((env.aMax - env.aMin) / 2) * 100;
        return { val: k, unc: dk };
      },
      traps(studentVals, _ref, lineA) {
        const notes = [];
        const vVal = studentVals.val;
        if (Number.isFinite(vVal) && Math.abs(vVal - lineA) < 0.15) {
          notes.push("Pułapka związana z jednostkami w zadaniach CKE: oś X ma jednostkę [cm], więc nachylenie a jest w N/cm. Aby otrzymać k w N/m, pomnóż a przez 100!");
        }
        return notes;
      },
      solutionHtml(ref, env) {
        const d = this.derive(ref.aOls, ref.bOls, env);
        return `Zależność <strong>F(Δl) = k · Δl</strong> jest liniowa, lecz przy osi Δl w centymetrach <strong>k = 100 · a</strong>.
          Dla tej serii: <strong>a<sub>MNK</sub> = ${fmtNum(ref.aOls, 3)} N/cm</strong> (skrajne: ${fmtNum(env.aMin, 3)} – ${fmtNum(env.aMax, 3)} N/cm),
          stąd <strong>k ≈ ${fmtNum(d.val, 1)} N/m</strong> oraz <strong>Δk ≈ ${fmtNum(d.unc, 1)} N/m</strong>.`;
      },
    },
    {
      id: "cell",
      title: "Charakterystyka ogniwa U(I)",
      subtitle: "Wyznaczanie siły elektromotorycznej ℰ i oporu wewnętrznego R_w",
      formulaHint: "U = ℰ − R_w · I   (nachylenie ujemne: a = −R_w, wyraz wolny b = ℰ)",
      xSym: "I", xLabel: "I [A]", ySym: "U", yLabel: "U [V]",
      xs: [0.20, 0.40, 0.60, 0.80, 1.00, 1.20],
      dx: 0.02, dy: 0.12, xDec: 2, yDec: 2,
      xlim: [0, 1.4], ylim: [0, 5.4], xTicks: [0, 0.2, 0.4, 0.6, 0.8, 1.0, 1.2], yTicks: [0, 1, 2, 3, 4, 5],
      slopeSign: -1,
      axesChoices: ["U(I)", "U(I²)", "1/U(I)"],
      correctAxis: "U(I)",
      generate() {
        const eps = 4.3 + Math.random() * 0.5;
        const rw = 1.4 + Math.random() * 1.2;
        return this.xs.map(x => [x, Number((eps - rw * x + (Math.random() * 2 - 1) * 0.60 * this.dy).toFixed(2))]);
      },
      fields: [
        { key: "a", label: "Współczynnik kierunkowy a", unit: "V/A", placeholder: "np. −2,0", tolRel: 0.05, tolAbs: 0.08 },
        { key: "val", label: "Opór wewnętrzny R_w", unit: "Ω", placeholder: "np. 2,0", tolRel: 0.06, tolAbs: 0.10 },
        { key: "unc", label: "Siła elektromotoryczna ℰ (wyraz wolny)", unit: "V", placeholder: "np. 4,5", tolRel: 0.05, tolAbs: 0.12 },
      ],
      derive(a, b) {
        return { val: Math.abs(a), unc: b };
      },
      traps(studentVals, _ref, lineA) {
        const notes = [];
        if (Number.isFinite(studentVals.a) && studentVals.a > 0 && Math.abs(studentVals.a - Math.abs(lineA)) < 0.35) {
          notes.push("Znak nachylenia: napięcie U maleje ze wzrostem natężenia I, więc współczynnik kierunkowy a = ΔU/ΔI jest ujemny (a < 0), podczas gdy opór R_w = −a > 0.");
        }
        if (Number.isFinite(studentVals.val) && studentVals.val < 0) {
          notes.push("Opór wewnętrzny R_w jest wielkością dodatnią (R_w = −a > 0).");
        }
        return notes;
      },
      solutionHtml(ref, env) {
        return `Z równania <strong>U = −R_w · I + ℰ</strong> mamy <strong>a = −R_w</strong> oraz wyraz wolny <strong>b = ℰ</strong>.
          Dla tej serii: <strong>a<sub>MNK</sub> = ${fmtNum(ref.aOls, 2)} V/A</strong> (skrajne: ${fmtNum(env.aMin, 2)} – ${fmtNum(env.aMax, 2)} V/A),
          <strong>R_w ≈ ${fmtNum(-ref.aOls, 2)} Ω</strong>, <strong>ℰ ≈ ${fmtNum(ref.bOls, 2)} V</strong>.`;
      },
    },
    {
      id: "photo",
      title: "Zjawisko fotoelektryczne",
      subtitle: "Wyznaczanie stałej Plancka h oraz częstotliwości progowej f_0",
      formulaHint: "E_k,max = h · f − W = h · (f − f_0)",
      xSym: "f", xLabel: "f [10¹⁴ Hz]", ySym: "E_k,max", yLabel: "E_k,max [eV]",
      xs: [5.5, 6.5, 7.5, 8.5, 9.5, 10.5],
      dx: 0.15, dy: 0.12, xDec: 1, yDec: 2,
      xlim: [3.0, 11.5], ylim: [-0.8, 3.2], xTicks: [4, 5, 6, 7, 8, 9, 10, 11], yTicks: [-0.5, 0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0],
      slopeSign: 1,
      axesChoices: ["E_k,max(f)", "E_k,max(λ)", "E_k,max(f²)"],
      correctAxis: "E_k,max(f)",
      generate() {
        const f0 = 4.2 + Math.random() * 0.6;
        const hEv = 0.4136;
        return this.xs.map(x => [x, Number((hEv * (x - f0) + (Math.random() * 2 - 1) * 0.60 * this.dy).toFixed(2))]);
      },
      fields: [
        { key: "a", label: "Współczynnik kierunkowy a", unit: "eV/(10¹⁴ Hz)", placeholder: "np. 0,41", tolRel: 0.06, tolAbs: 0.02 },
        { key: "val", label: "Stała Plancka h", unit: "10⁻³⁴ J·s", placeholder: "np. 6,6", tolRel: 0.08, tolAbs: 0.35 },
        { key: "unc", label: "Częstotliwość progowa f₀ (dla E = 0)", unit: "10¹⁴ Hz", placeholder: "np. 4,5", tolRel: 0.08, tolAbs: 0.25 },
      ],
      derive(a, b) {
        return { val: a * 1.602, unc: -b / a };
      },
      traps(studentVals, _ref, lineA) {
        const notes = [];
        if (Number.isFinite(studentVals.val) && Math.abs(studentVals.val - lineA) < 0.12) {
          notes.push("Pułapka eV → J: nachylenie prostej ma jednostkę eV/(10¹⁴ Hz). Aby otrzymać h w 10⁻³⁴ J·s, przelicz 1 eV = 1,602·10⁻¹⁹ J (czyli h ≈ a · 1,602 · 10⁻³³ = 16,02·a · 10⁻³⁴? Uwaga: 1 eV / 10¹⁴ Hz = 1,602·10⁻³³ J·s → jednostka stosowana w tym polu odpowiedzi to 10⁻³⁴ J·s? Sprawdź: 0,414 × 1,602 = 0,663 — uwaga na rząd wielkości 10⁻³³ a 10⁻³⁴!).");
        }
        return notes;
      },
      solutionHtml(ref, env) {
        const hVal = ref.aOls * 16.02;
        const f0 = -ref.bOls / ref.aOls;
        return `Nachylenie <strong>a = h / e</strong> w jednostkach eV/(10¹⁴ Hz), skąd <strong>h = a · 1,602 · 10⁻¹⁹ / 10¹⁴ J·s = 16,02·a · 10⁻³⁴ J·s</strong>.
          Dla tej serii: <strong>a<sub>MNK</sub> = ${fmtNum(ref.aOls, 3)} eV/(10¹⁴ Hz)</strong> (skrajne: ${fmtNum(env.aMin, 3)} – ${fmtNum(env.aMax, 3)}),
          <strong>h ≈ ${fmtNum(hVal, 2)} · 10⁻³⁴ J·s</strong> oraz miejsce zerowe <strong>f₀ = −b/a ≈ ${fmtNum(f0, 2)} · 10¹⁴ Hz</strong>.`;
      },
    },
    {
      id: "snell",
      title: "Prawo załamania (Snella)",
      subtitle: "Wyznaczanie współczynnika załamania szkła n na podstawie zależności sin α od sin β",
      formulaHint: "sin α = n · sin β   (n > 1 przy przejściu powietrze → szkło)",
      xSym: "sin β", xLabel: "sin β", ySym: "sin α", yLabel: "sin α",
      xs: [0.10, 0.20, 0.30, 0.40, 0.50, 0.58],
      dx: 0.015, dy: 0.030, xDec: 2, yDec: 3,
      xlim: [0, 0.65], ylim: [0, 1.05], xTicks: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6], yTicks: [0, 0.2, 0.4, 0.6, 0.8, 1.0],
      slopeSign: 1,
      axesChoices: ["sin α (sin β)", "α(β)", "cos α (cos β)"],
      correctAxis: "sin α (sin β)",
      generate() {
        const nTrue = 1.46 + Math.random() * 0.16;
        return this.xs.map(x => [x, Number((nTrue * x + (Math.random() * 2 - 1) * 0.60 * this.dy).toFixed(3))]);
      },
      fields: [
        { key: "a", label: "Współczynnik kierunkowy a", unit: "1", placeholder: "np. 1,52", tolRel: 0.04, tolAbs: 0.04 },
        { key: "val", label: "Współczynnik załamania n", unit: "1", placeholder: "np. 1,52", tolRel: 0.04, tolAbs: 0.04 },
        { key: "unc", label: "Niepewność Δn (z prostych skrajnych)", unit: "1", placeholder: "np. 0,12", tolRel: 0.30, tolAbs: 0.04 },
      ],
      derive(a, _b, env) {
        return { val: a, unc: (env.aMax - env.aMin) / 2 };
      },
      traps(studentVals, _ref, lineA) {
        const notes = [];
        if (Number.isFinite(studentVals.val) && Math.abs(studentVals.val - 1 / lineA) < 0.08) {
          notes.push("Odwrócony stosunek: na osi pionowej jest sin α (w powietrzu), a na poziomej sin β (w szkle), więc n = a, a nie 1/a.");
        }
        return notes;
      },
      solutionHtml(ref, env) {
        const d = this.derive(ref.aOls, ref.bOls, env);
        return `Zależność <strong>sin α = n · sin β</strong> daje wprost <strong>n = a</strong>.
          Dla tej serii: <strong>a<sub>MNK</sub> = n ≈ ${fmtNum(d.val, 2)}</strong> (skrajne: ${fmtNum(env.aMin, 2)} – ${fmtNum(env.aMax, 2)}),
          niepewność <strong>Δn ≈ ${fmtNum(d.unc, 2)}</strong>.`;
      },
    },
    {
      id: "wire",
      title: "Opór drutu oporowego R(l)",
      subtitle: "Wyznaczanie oporu właściwego ρ drutu o przekroju S = 0,20 mm²",
      formulaHint: "R = (ρ / S) · l   (S = 0,20 mm² = 0,20 · 10⁻⁶ m²)",
      xSym: "l", xLabel: "l [m]", ySym: "R", yLabel: "R [Ω]",
      xs: [0.20, 0.40, 0.60, 0.80, 1.00, 1.20],
      dx: 0.02, dy: 0.25, xDec: 2, yDec: 2,
      xlim: [0, 1.4], ylim: [0, 8.4], xTicks: [0, 0.2, 0.4, 0.6, 0.8, 1.0, 1.2], yTicks: [0, 2, 4, 6, 8],
      slopeSign: 1,
      axesChoices: ["R(l)", "R(1/l)", "R²(l)"],
      correctAxis: "R(l)",
      generate() {
        const rho = 0.96 + Math.random() * 0.28; // w 10^-6 Om*m
        const aTrue = rho / 0.20;
        return this.xs.map(x => [x, Number((aTrue * x + (Math.random() * 2 - 1) * 0.60 * this.dy).toFixed(2))]);
      },
      fields: [
        { key: "a", label: "Współczynnik kierunkowy a", unit: "Ω/m", placeholder: "np. 5,50", tolRel: 0.04, tolAbs: 0.15 },
        { key: "val", label: "Opór właściwy ρ", unit: "10⁻⁶ Ω·m", placeholder: "np. 1,10", tolRel: 0.05, tolAbs: 0.05 },
        { key: "unc", label: "Niepewność Δρ (z prostych skrajnych)", unit: "10⁻⁶ Ω·m", placeholder: "np. 0,12", tolRel: 0.28, tolAbs: 0.04 },
      ],
      derive(a, _b, env) {
        return { val: a * 0.20, unc: ((env.aMax - env.aMin) / 2) * 0.20 };
      },
      traps(studentVals, _ref, lineA) {
        const notes = [];
        if (Number.isFinite(studentVals.val) && Math.abs(studentVals.val - lineA / 0.20) < 1.5) {
          notes.push("Sprawdź przekształcenie: a = ρ/S, więc ρ = a · S (pomnóż przez 0,20 mm²), a nie a / S.");
        }
        return notes;
      },
      solutionHtml(ref, env) {
        const d = this.derive(ref.aOls, ref.bOls, env);
        return `Ponieważ <strong>a = ρ / S</strong> oraz S = 0,20 · 10⁻⁶ m², otrzymujemy <strong>ρ = 0,20 · a · 10⁻⁶ Ω·m</strong>.
          Dla tej serii: <strong>a<sub>MNK</sub> = ${fmtNum(ref.aOls, 2)} Ω/m</strong> (skrajne: ${fmtNum(env.aMin, 2)} – ${fmtNum(env.aMax, 2)} Ω/m),
          <strong>ρ ≈ ${fmtNum(d.val, 2)} · 10⁻⁶ Ω·m</strong> oraz <strong>Δρ ≈ ${fmtNum(d.unc, 2)} · 10⁻⁶ Ω·m</strong>.`;
      },
    },
  ];

  // Poprawka jednostki/współczynnika w photo (0.414 eV / 10^14 Hz -> 0.414 * 1.602e-19 / 1e14 = 6.63e-34 J*s => czynnik 16.02!)
  const photoSc = SCENARIOS.find(s => s.id === "photo");
  photoSc.derive = function (a, b) {
    return { val: a * 16.02, unc: -b / a };
  };
  photoSc.traps = function (studentVals, _ref, lineA) {
    const notes = [];
    if (Number.isFinite(studentVals.val) && Math.abs(studentVals.val - lineA) < 0.2) {
      notes.push("Pułapka eV → J: nachylenie prostej ma jednostkę eV/(10¹⁴ Hz). Przelicz eV na dżule: h = a · (1,602 · 10⁻¹⁹ J) / (10¹⁴ Hz) = 16,02 · a · 10⁻³⁴ J·s.");
    }
    return notes;
  };

  function buildValidSeries(sc) {
    for (let attempt = 0; attempt < 30; attempt++) {
      const pts = sc.generate();
      const { a, b } = ols(pts);
      if (Math.sign(a) !== sc.slopeSign) continue;
      if (hitCount(pts, sc.dx, sc.dy, a, b) !== pts.length) continue;
      const env = extremeLines(pts, sc.dx, sc.dy, a, sc.slopeSign);
      if (env.aMax > a + 1e-6 && env.aMin < a - 1e-6) {
        return { pts, aOls: a, bOls: b, env };
      }
    }
    // Deterministyczny bezpieczny fallback bez szumu
    const pts = sc.xs.map(x => [x, Number((sc.slopeSign > 0 ? 1.5 * x : 4.5 - 2.0 * x).toFixed(2))]);
    const { a, b } = ols(pts);
    return { pts, aOls: a, bOls: b, env: extremeLines(pts, sc.dx, sc.dy, a, sc.slopeSign) };
  }

  function createState(scId = "pendulum") {
    const sc = SCENARIOS.find(s => s.id === scId) || SCENARIOS[0];
    const data = buildValidSeries(sc);
    const [xmin, xmax] = sc.xlim;
    const [ymin, ymax] = sc.ylim;
    const x1 = xmin + 0.04 * (xmax - xmin);
    const x2 = xmax - 0.04 * (xmax - xmin);
    // Startowa prosta celowo lekko przekrzywiona, aby uczeń sam musiał ją dopasować
    const yMid = ymin + 0.5 * (ymax - ymin);
    const y1 = Number((yMid - sc.slopeSign * 0.12 * (ymax - ymin)).toFixed(3));
    const y2 = Number((yMid + sc.slopeSign * 0.12 * (ymax - ymin)).toFixed(3));
    const triX1 = Number((xmin + 0.18 * (xmax - xmin)).toFixed(3));
    const triX2 = Number((xmin + 0.82 * (xmax - xmin)).toFixed(3));
    return {
      scId: sc.id,
      sc,
      data,
      x1, x2, y1, y2,
      triShow: true,
      triX1, triX2,
      axisPick: sc.axesChoices[0],
      inputs: { a: "", val: "", unc: "" },
      showEnvelopes: false,
      checked: false,
      grade: null,
      gaveUp: false,
      needInput: false,
    };
  }

  const BOX = { x0: 78, y0: 360, w: 560, h: 312 };
  function toPx(st, x, y) {
    const [xmin, xmax] = st.sc.xlim;
    const [ymin, ymax] = st.sc.ylim;
    return [
      BOX.x0 + ((x - xmin) / (xmax - xmin)) * BOX.w,
      BOX.y0 - ((y - ymin) / (ymax - ymin)) * BOX.h,
    ];
  }
  function pxToY(st, py) {
    const [ymin, ymax] = st.sc.ylim;
    const raw = ymin + ((BOX.y0 - py) / BOX.h) * (ymax - ymin);
    return Math.max(ymin, Math.min(ymax, raw));
  }

  function studentLineParams(st) {
    const a = (st.y2 - st.y1) / (st.x2 - st.x1);
    const b = st.y1 - a * st.x1;
    return { a, b };
  }

  function svgPlotMarkup(st) {
    const sc = st.sc;
    const [xmin, xmax] = sc.xlim;
    const [ymin, ymax] = sc.ylim;
    const { a, b } = studentLineParams(st);
    const parts = [];

    // Tło papieru i drobna siatka milimetrowa
    parts.push(`<rect x="${BOX.x0}" y="${BOX.y0 - BOX.h}" width="${BOX.w}" height="${BOX.h}" fill="var(--paper-figure, #FCFBF8)" stroke="none"/>`);

    // Siatka pomocnicza (połowy skoków osi)
    const minorGrid = [];
    for (let i = 0; i < sc.xTicks.length - 1; i++) {
      const xm = (sc.xTicks[i] + sc.xTicks[i + 1]) / 2;
      const [px] = toPx(st, xm, ymin);
      minorGrid.push(`<line x1="${px.toFixed(1)}" y1="${BOX.y0 - BOX.h}" x2="${px.toFixed(1)}" y2="${BOX.y0}" stroke="rgba(23,22,20,0.06)" stroke-width="1"/>`);
    }
    for (let i = 0; i < sc.yTicks.length - 1; i++) {
      const ym = (sc.yTicks[i] + sc.yTicks[i + 1]) / 2;
      const [, py] = toPx(st, xmin, ym);
      minorGrid.push(`<line x1="${BOX.x0}" y1="${py.toFixed(1)}" x2="${BOX.x0 + BOX.w}" y2="${py.toFixed(1)}" stroke="rgba(23,22,20,0.06)" stroke-width="1"/>`);
    }
    parts.push(minorGrid.join(""));

    // Siatka główna i etykiety osi
    for (const xt of sc.xTicks) {
      const [px] = toPx(st, xt, ymin);
      parts.push(`<line x1="${px.toFixed(1)}" y1="${BOX.y0 - BOX.h}" x2="${px.toFixed(1)}" y2="${BOX.y0}" stroke="#DDD6C9" stroke-width="1"/>`);
      parts.push(`<text x="${px.toFixed(1)}" y="${BOX.y0 + 19}" text-anchor="middle" font-size="12.5" fill="#171614">${fmtNum(xt, sc.xDec > 1 ? 1 : 0).replace(/,0$/, "")}</text>`);
    }
    for (const yt of sc.yTicks) {
      const [, py] = toPx(st, xmin, yt);
      parts.push(`<line x1="${BOX.x0}" y1="${py.toFixed(1)}" x2="${BOX.x0 + BOX.w}" y2="${py.toFixed(1)}" stroke="${yt === 0 ? "#857E72" : "#DDD6C9"}" stroke-width="${yt === 0 ? 1.5 : 1}"/>`);
      parts.push(`<text x="${BOX.x0 - 8}" y="${(py + 4).toFixed(1)}" text-anchor="end" font-size="12.5" fill="#171614">${fmtNum(yt, 1).replace(/,0$/, "")}</text>`);
    }

    // Osie współrzędnych ze strzałkami
    parts.push(`
      <defs>
        <marker id="gl-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
          <path d="M0 0.8L9.5 5L0 9.2L2.2 5z" fill="#171614"/>
        </marker>
        <clipPath id="gl-clip">
          <rect x="${BOX.x0}" y="${BOX.y0 - BOX.h}" width="${BOX.w}" height="${BOX.h}"/>
        </clipPath>
      </defs>
      <line x1="${BOX.x0}" y1="${BOX.y0}" x2="${BOX.x0 + BOX.w + 18}" y2="${BOX.y0}" stroke="#171614" stroke-width="1.6" marker-end="url(#gl-ar)"/>
      <line x1="${BOX.x0}" y1="${BOX.y0}" x2="${BOX.x0}" y2="${BOX.y0 - BOX.h - 18}" stroke="#171614" stroke-width="1.6" marker-end="url(#gl-ar)"/>
      <text x="${BOX.x0 + BOX.w + 16}" y="${BOX.y0 + 36}" text-anchor="end" font-size="14" font-weight="bold" fill="#171614">${esc(sc.xLabel)}</text>
      <text x="${BOX.x0 + 8}" y="${BOX.y0 - BOX.h - 22}" text-anchor="start" font-size="14" font-weight="bold" fill="#171614">${esc(sc.yLabel)}</text>
    `);

    // Prostokąty niepewności + punkty pomiarowe
    const rxPx = (sc.dx / (xmax - xmin)) * BOX.w;
    const ryPx = (sc.dy / (ymax - ymin)) * BOX.h;
    for (let idx = 0; idx < st.data.pts.length; idx++) {
      const [x, y] = st.data.pts[idx];
      const [cx, cy] = toPx(st, x, y);
      const hit = hitRect(x, y, sc.dx, sc.dy, a, b);
      const fill = hit ? "rgba(35, 92, 70, 0.16)" : "rgba(184, 59, 36, 0.14)";
      const stroke = hit ? "#235C46" : "#B83B24";
      parts.push(`<rect data-gl-rect="${idx}" x="${(cx - rxPx).toFixed(1)}" y="${(cy - ryPx).toFixed(1)}" width="${(rxPx * 2).toFixed(1)}" height="${(ryPx * 2).toFixed(1)}" fill="${fill}" stroke="${stroke}" stroke-width="1.3"/>`);
      parts.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="3.4" fill="#171614"/>`);
    }

    // Linie obwiedni i MNK (opcjonalnie po włączeniu)
    const drawClippedLine = (la, lb, stroke, dash, w, attr) => {
      const [px0, py0] = toPx(st, xmin, la * xmin + lb);
      const [px1, py1] = toPx(st, xmax, la * xmax + lb);
      return `<line ${attr} clip-path="url(#gl-clip)" x1="${px0.toFixed(1)}" y1="${py0.toFixed(1)}" x2="${px1.toFixed(1)}" y2="${py1.toFixed(1)}" stroke="${stroke}" stroke-width="${w}" ${dash ? `stroke-dasharray="${dash}"` : ""}/>`;
    };
    if (st.showEnvelopes) {
      parts.push(drawClippedLine(st.data.aOls, st.data.bOls, "#235C46", "3 3", 1.8, 'data-gl-ols'));
      parts.push(drawClippedLine(st.data.env.aMax, st.data.env.bMax, "#9A671F", "6 4", 1.5, 'data-gl-emax'));
      parts.push(drawClippedLine(st.data.env.aMin, st.data.env.bMin, "#9A671F", "6 4", 1.5, 'data-gl-emin'));
    }

    // Trójkąt nachylenia na prostej ucznia
    const xA = Math.min(st.triX1, st.triX2);
    const xB = Math.max(st.triX1, st.triX2);
    const yA = a * xA + b;
    const yB = a * xB + b;
    const [axPx, ayPx] = toPx(st, xA, yA);
    const [bxPx, byPx] = toPx(st, xB, yB);
    const triDisp = st.triShow ? "" : ' style="display:none"';
    const dX = xB - xA;
    const dY = yB - yA;
    parts.push(`
      <g data-gl-tri clip-path="url(#gl-clip)"${triDisp}>
        <polygon data-gl-tri-poly points="${axPx.toFixed(1)},${ayPx.toFixed(1)} ${bxPx.toFixed(1)},${ayPx.toFixed(1)} ${bxPx.toFixed(1)},${byPx.toFixed(1)}" fill="rgba(27, 77, 110, 0.10)" stroke="#1B4D6E" stroke-width="1.3" stroke-dasharray="5 4"/>
        <circle data-gl-tri-a cx="${axPx.toFixed(1)}" cy="${ayPx.toFixed(1)}" r="4.5" fill="#FCFBF8" stroke="#1B4D6E" stroke-width="2"/>
        <circle data-gl-tri-b cx="${bxPx.toFixed(1)}" cy="${byPx.toFixed(1)}" r="4.5" fill="#FCFBF8" stroke="#1B4D6E" stroke-width="2"/>
        <text data-gl-tri-dx x="${((axPx + bxPx) / 2).toFixed(1)}" y="${(ayPx + (dY >= 0 ? 16 : -8)).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="bold" fill="#1B4D6E">Δx = ${fmtNum(dX, 2)}</text>
        <text data-gl-tri-dy x="${(bxPx + 8).toFixed(1)}" y="${((ayPx + byPx) / 2 + 4).toFixed(1)}" text-anchor="start" font-size="12" font-weight="bold" fill="#1B4D6E">Δy = ${fmtNum(dY, 2)}</text>
      </g>
    `);

    // Prosta ucznia + przeciągalne uchwyty P1, P2
    parts.push(drawClippedLine(a, b, "#1B4D6E", "", 2.6, 'data-gl-student-line'));
    const [p1x, p1y] = toPx(st, st.x1, st.y1);
    const [p2x, p2y] = toPx(st, st.x2, st.y2);
    parts.push(`
      <g class="gl-handle" data-gl-handle="1" style="cursor:ns-resize">
        <circle cx="${p1x.toFixed(1)}" cy="${p1y.toFixed(1)}" r="14" fill="transparent"/>
        <circle data-gl-hdot="1" cx="${p1x.toFixed(1)}" cy="${p1y.toFixed(1)}" r="6.5" fill="#1B4D6E" stroke="#FCFBF8" stroke-width="2"/>
        <text data-gl-hlab="1" x="${p1x.toFixed(1)}" y="${(p1y - 11).toFixed(1)}" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#1B4D6E">P₁</text>
      </g>
      <g class="gl-handle" data-gl-handle="2" style="cursor:ns-resize">
        <circle cx="${p2x.toFixed(1)}" cy="${p2y.toFixed(1)}" r="14" fill="transparent"/>
        <circle data-gl-hdot="2" cx="${p2x.toFixed(1)}" cy="${p2y.toFixed(1)}" r="6.5" fill="#1B4D6E" stroke="#FCFBF8" stroke-width="2"/>
        <text data-gl-hlab="2" x="${p2x.toFixed(1)}" y="${(p2y - 11).toFixed(1)}" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#1B4D6E">P₂</text>
      </g>
    `);

    return `<svg class="gl-svg" viewBox="0 0 680 420" role="img" aria-label="Interaktywny wykres pomiarowy ${esc(sc.title)}">${parts.join("")}</svg>`;
  }

  function updatePlotDom(root, st) {
    const svg = root.querySelector(".gl-svg");
    if (!svg) return;
    const sc = st.sc;
    const [xmin, xmax] = sc.xlim;
    const { a, b } = studentLineParams(st);

    const sl = svg.querySelector("[data-gl-student-line]");
    if (sl) {
      const [px0, py0] = toPx(st, xmin, a * xmin + b);
      const [px1, py1] = toPx(st, xmax, a * xmax + b);
      sl.setAttribute("x1", px0.toFixed(1));
      sl.setAttribute("y1", py0.toFixed(1));
      sl.setAttribute("x2", px1.toFixed(1));
      sl.setAttribute("y2", py1.toFixed(1));
    }

    const [p1x, p1y] = toPx(st, st.x1, st.y1);
    const [p2x, p2y] = toPx(st, st.x2, st.y2);
    for (const [n, px, py] of [[1, p1x, p1y], [2, p2x, p2y]]) {
      const g = svg.querySelector(`[data-gl-handle="${n}"]`);
      if (!g) continue;
      g.querySelector("circle").setAttribute("cx", px.toFixed(1));
      g.querySelector("circle").setAttribute("cy", py.toFixed(1));
      const dot = g.querySelector(`[data-gl-hdot="${n}"]`);
      dot.setAttribute("cx", px.toFixed(1));
      dot.setAttribute("cy", py.toFixed(1));
      const lab = g.querySelector(`[data-gl-hlab="${n}"]`);
      lab.setAttribute("x", px.toFixed(1));
      lab.setAttribute("y", (py - 11).toFixed(1));
    }

    let hits = 0;
    st.data.pts.forEach(([x, y], idx) => {
      const hit = hitRect(x, y, sc.dx, sc.dy, a, b);
      if (hit) hits++;
      const rect = svg.querySelector(`[data-gl-rect="${idx}"]`);
      if (rect) {
        rect.setAttribute("fill", hit ? "rgba(35, 92, 70, 0.16)" : "rgba(184, 59, 36, 0.14)");
        rect.setAttribute("stroke", hit ? "#235C46" : "#B83B24");
      }
    });

    const triG = svg.querySelector("[data-gl-tri]");
    const xA = Math.min(st.triX1, st.triX2);
    const xB = Math.max(st.triX1, st.triX2);
    const yA = a * xA + b;
    const yB = a * xB + b;
    const dX = xB - xA;
    const dY = yB - yA;
    if (triG) {
      triG.style.display = st.triShow ? "" : "none";
      const [axPx, ayPx] = toPx(st, xA, yA);
      const [bxPx, byPx] = toPx(st, xB, yB);
      triG.querySelector("[data-gl-tri-poly]")?.setAttribute("points", `${axPx.toFixed(1)},${ayPx.toFixed(1)} ${bxPx.toFixed(1)},${ayPx.toFixed(1)} ${bxPx.toFixed(1)},${byPx.toFixed(1)}`);
      const cA = triG.querySelector("[data-gl-tri-a]");
      const cB = triG.querySelector("[data-gl-tri-b]");
      if (cA) { cA.setAttribute("cx", axPx.toFixed(1)); cA.setAttribute("cy", ayPx.toFixed(1)); }
      if (cB) { cB.setAttribute("cx", bxPx.toFixed(1)); cB.setAttribute("cy", byPx.toFixed(1)); }
      const dxLab = triG.querySelector("[data-gl-tri-dx]");
      const dyLab = triG.querySelector("[data-gl-tri-dy]");
      if (dxLab) {
        dxLab.setAttribute("x", ((axPx + bxPx) / 2).toFixed(1));
        dxLab.setAttribute("y", (ayPx + (dY >= 0 ? 16 : -8)).toFixed(1));
        dxLab.textContent = `Δx = ${fmtNum(dX, 2)}`;
      }
      if (dyLab) {
        dyLab.setAttribute("x", (bxPx + 8).toFixed(1));
        dyLab.setAttribute("y", ((ayPx + byPx) / 2 + 4).toFixed(1));
        dyLab.textContent = `Δy = ${fmtNum(dY, 2)}`;
      }
    }

    const hitSpan = root.querySelector("[data-gl-hit-count]");
    if (hitSpan) {
      hitSpan.textContent = `${hits} / ${st.data.pts.length}`;
      hitSpan.dataset.ok = hits === st.data.pts.length ? "true" : "false";
    }
    const y1Val = root.querySelector("[data-gl-y1-out]");
    const y2Val = root.querySelector("[data-gl-y2-out]");
    if (y1Val) y1Val.textContent = fmtNum(st.y1, 2);
    if (y2Val) y2Val.textContent = fmtNum(st.y2, 2);

    const triInfo = root.querySelector("[data-gl-tri-readout]");
    if (triInfo) {
      const wideEnough = dX >= 0.5 * (xmax - xmin);
      triInfo.innerHTML = `
        <span>A = (${fmtNum(xA, 2)}; ${fmtNum(yA, 2)}), B = (${fmtNum(xB, 2)}; ${fmtNum(yB, 2)}) · <strong>Δx = ${fmtNum(dX, 2)}</strong>, <strong>Δy = ${fmtNum(dY, 2)}</strong></span>
        ${st.triShow && !wideEnough ? `<p class="gl-warn">Trójkąt nachylenia jest za wąski (&lt; 50% osi). Na maturze wybierz na prostej punkty A i B możliwie odległe od siebie!</p>` : ""}
      `;
    }

    const s1 = root.querySelector('input[data-gl-slider="y1"]');
    const s2 = root.querySelector('input[data-gl-slider="y2"]');
    if (s1 && document.activeElement !== s1) s1.value = String(st.y1);
    if (s2 && document.activeElement !== s2) s2.value = String(st.y2);
  }

  function evaluateAttempt(st) {
    const sc = st.sc;
    const { a: lineA, b: lineB } = studentLineParams(st);
    const hits = hitCount(st.data.pts, sc.dx, sc.dy, lineA, lineB);
    const env = st.data.env;
    const refDerived = sc.derive(st.data.aOls, st.data.bOls, env);
    const studentLineDerived = sc.derive(lineA, lineB, env);

    const vA = parseNumber(st.inputs.a);
    const vVal = parseNumber(st.inputs.val);
    const vUnc = parseNumber(st.inputs.unc);

    // Pkt 1: Linearyzacja
    const p1 = st.axisPick === sc.correctAxis;

    // Pkt 2: Dopasowanie prostej
    const envMargin = Math.max((env.aMax - env.aMin) * 0.15, Math.abs(st.data.aOls) * 0.03);
    const slopeInEnv = lineA >= env.aMin - envMargin && lineA <= env.aMax + envMargin;
    const p2 = hits >= st.data.pts.length - 1 && slopeInEnv && Math.sign(lineA) === sc.slopeSign;

    // Pkt 3: Odczyt nachylenia a (względem prostej ucznia przy zachowaniu poprawności kierunku, lub bezpośrednio MNK)
    const fA = sc.fields[0];
    const p3 = p2 && Number.isFinite(vA) && (
      Math.abs(vA - lineA) <= Math.max(Math.abs(lineA) * fA.tolRel, fA.tolAbs)
      || Math.abs(vA - st.data.aOls) <= Math.max(Math.abs(st.data.aOls) * fA.tolRel, fA.tolAbs)
    );

    // Pkt 4: Wyznaczona wielkość fizyczna + 3. pole (metoda przeniesiona z prostej ucznia albo z a_MNK)
    const fVal = sc.fields[1];
    const fUnc = sc.fields[2];
    const valOk = Number.isFinite(vVal) && (
      Math.abs(vVal - studentLineDerived.val) <= Math.max(Math.abs(studentLineDerived.val) * fVal.tolRel, fVal.tolAbs)
      || Math.abs(vVal - refDerived.val) <= Math.max(Math.abs(refDerived.val) * fVal.tolRel, fVal.tolAbs)
    );
    const uncOk = Number.isFinite(vUnc) && (
      Math.abs(vUnc - studentLineDerived.unc) <= Math.max(Math.abs(studentLineDerived.unc) * fUnc.tolRel, fUnc.tolAbs)
      || Math.abs(vUnc - refDerived.unc) <= Math.max(Math.abs(refDerived.unc) * fUnc.tolRel, fUnc.tolAbs)
    );
    const p4 = p2 && valOk && uncOk;

    const score = (p1 ? 1 : 0) + (p2 ? 1 : 0) + (p3 ? 1 : 0) + (p4 ? 1 : 0);
    const traps = sc.traps({ a: vA, val: vVal, unc: vUnc }, { aOls: st.data.aOls, bOls: st.data.bOls }, lineA);

    return {
      score,
      p1, p2, p3, p4,
      hits, slopeInEnv, valOk, uncOk,
      lineA, lineB,
      studentLineDerived,
      refDerived,
      traps,
    };
  }

  let currentState = createState("pendulum");

  function renderLab(container) {
    const st = currentState;
    const sc = st.sc;
    const { a, b } = studentLineParams(st);
    const hits = hitCount(st.data.pts, sc.dx, sc.dy, a, b);
    const [ymin, ymax] = sc.ylim;
    const [xmin, xmax] = sc.xlim;
    const yStep = Number(((ymax - ymin) / 250).toFixed(4));
    const xStep = Number(((xmax - xmin) / 100).toFixed(4));

    const scButtons = SCENARIOS.map(s =>
      `<button type="button" class="gl-sc-btn" data-gl-sc="${s.id}" aria-pressed="${s.id === st.scId}">${esc(s.title)}</button>`
    ).join("");

    const tableRows = st.data.pts.map(([x, y], i) =>
      `<tr><th>${i + 1}</th><td>${fmtNum(x, sc.xDec)} ± ${fmtNum(sc.dx, sc.xDec)}</td><td>${fmtNum(y, sc.yDec)} ± ${fmtNum(sc.dy, sc.yDec)}</td></tr>`
    ).join("");

    const axisOpts = sc.axesChoices.map(ch =>
      `<label class="gl-axis-chip"><input type="radio" name="gl-axis" value="${esc(ch)}" ${st.axisPick === ch ? "checked" : ""}><span>${rich(ch)}</span></label>`
    ).join("");

    const inputsHtml = sc.fields.map(f => `
      <label class="number-row">
        <span>${rich(f.label)}</span>
        <span class="number-box">
          <input type="text" inputmode="decimal" autocomplete="off" data-gl-field="${f.key}" value="${esc(st.inputs[f.key])}" placeholder="${esc(f.placeholder)}">
          <span class="unit">${rich(f.unit)}</span>
        </span>
      </label>
    `).join("");

    const solutionBlock = `<details class="solution" style="margin-top:10px"${st.gaveUp && !st.checked ? " open" : ""}>
          <summary>Rozwiązanie wzorcowe dla tej serii danych</summary>
          <p>${sc.solutionHtml(st.data, st.data.env)}</p>
        </details>`;
    let resultHtml = st.gaveUp ? solutionBlock : "";
    if (st.needInput) resultHtml = `<div class="response error">Wpisz wynik w co najmniej jednym polu.</div>` + resultHtml;
    if (st.checked && st.grade) {
      const g = st.grade;
      const items = [
        [g.p1, `Dobór osi (linearyzacja): ${g.p1 ? "poprawne osie " + rich(sc.correctAxis) : "wybierz osie dające wykres liniowy (" + rich(sc.correctAxis) + ")"}.`],
        [g.p2, `Dopasowanie prostej: przecięto ${g.hits}/${st.data.pts.length} prostokątów niepewności${g.slopeInEnv ? " w dopuszczalnej obwiedni CKE" : " — nachylenie wykracza poza obwiednię prostych skrajnych"}.`],
        [g.p3, `Odczyt współczynnika kierunkowego a: ${g.p3 ? "zgodny z narysowaną prostą." : `twoja prosta ma a = ${fmtNum(g.lineA, 3)} ${rich(sc.fields[0].unit)} — przelicz Δy/Δx na podstawie prostej.`}`],
        [g.p4, `Wielkości pochodne: ${g.p4 ? "poprawne przekształcenie wzoru i niepewności/wyrazu wolnego." : !g.p2 ? "najpierw dopasuj poprawnie prostą do prostokątów niepewności." : `sprawdź ${!g.valOk ? rich(sc.fields[1].label) : ""}${!g.valOk && !g.uncOk ? " oraz " : ""}${!g.uncOk ? rich(sc.fields[2].label) : ""}.`}`],
      ];
      resultHtml = `
        <div class="response gl-feedback">
          <strong>Ocena analizy CKE: ${g.score} / 4 pkt</strong>
          <ul>${items.map(([ok, msg]) => `<li>${ok ? "✓" : "✗"} ${msg}</li>`).join("")}</ul>
          ${g.traps.map(t => `<p class="gl-trap">${rich(t)}</p>`).join("")}
        </div>
        ${solutionBlock}
      `;
    }

    container.innerHTML = `
      <div class="gl-wrap">
        <div class="gl-sc-bar" role="group" aria-label="Wybierz doświadczenie">${scButtons}</div>
        <div class="gl-head-info">
          <div>
            <h3>${esc(sc.title)}</h3>
            <p class="gl-sub">${rich(sc.subtitle)}</p>
            <p class="gl-formula">${rich(sc.formulaHint)}</p>
          </div>
          <div class="gl-head-btns">
            <button type="button" class="tr-btn-quiet" data-gl-new>Wylosuj nową serię danych</button>
            ${st.checked || st.gaveUp ? '<button type="button" class="tr-btn-quiet" data-gl-autofit>Dopasuj prostą (podgląd MNK)</button>' : ""}
          </div>
        </div>

        <div class="gl-grid">
          <div class="gl-chart-col">
            <div class="gl-status-bar">
              <span>Prostokąty przecięte przez prostą: <strong data-gl-hit-count data-ok="${hits === st.data.pts.length}">${hits} / ${st.data.pts.length}</strong></span>
              <span class="gl-drag-hint">Przeciągaj uchwyty <strong>P₁</strong> i <strong>P₂</strong> lub użyj suwaków</span>
            </div>
            <div class="gl-chart-box">${svgPlotMarkup(st)}</div>
            <div class="gl-sliders">
              <label>
                <span>Lewy uchwyt y₁ = <strong data-gl-y1-out>${fmtNum(st.y1, 2)}</strong></span>
                <input type="range" data-gl-slider="y1" min="${ymin}" max="${ymax}" step="${yStep}" value="${st.y1}">
              </label>
              <label>
                <span>Prawy uchwyt y₂ = <strong data-gl-y2-out>${fmtNum(st.y2, 2)}</strong></span>
                <input type="range" data-gl-slider="y2" min="${ymin}" max="${ymax}" step="${yStep}" value="${st.y2}">
              </label>
            </div>
            <div class="gl-tri-box">
              <div class="gl-tri-toggles">
                <label class="tr-check-line"><input type="checkbox" data-gl-tri-toggle ${st.triShow ? "checked" : ""}><span>Pokaż trójkąt nachylenia (Δx, Δy)</span></label>
                ${st.checked ? `<label class="tr-check-line"><input type="checkbox" data-gl-env-toggle ${st.showEnvelopes ? "checked" : ""}><span>Pokaż prostą MNK i proste skrajne (a_max, a_min)</span></label>` : ""}
              </div>
              <div class="gl-sliders gl-tri-sliders"${st.triShow ? "" : " hidden"}>
                <label>
                  <span>Punkt A (x_A)</span>
                  <input type="range" data-gl-slider="triX1" min="${xmin}" max="${xmax}" step="${xStep}" value="${st.triX1}">
                </label>
                <label>
                  <span>Punkt B (x_B)</span>
                  <input type="range" data-gl-slider="triX2" min="${xmin}" max="${xmax}" step="${xStep}" value="${st.triX2}">
                </label>
              </div>
              <div class="gl-tri-readout" data-gl-tri-readout></div>
            </div>
          </div>

          <div class="gl-side-col">
            <div class="tr-card">
              <h4 class="gl-card-title">Dane pomiarowe</h4>
              <div class="intro-table gl-table">
                <table>
                  <thead><tr><th>Lp.</th><th>${rich(sc.xLabel)}</th><th>${rich(sc.yLabel)}</th></tr></thead>
                  <tbody>${tableRows}</tbody>
                </table>
              </div>
            </div>

            <div class="tr-card">
              <h4 class="gl-card-title">1. Wybierz osie dające wykres liniowy</h4>
              <div class="gl-axis-group">${axisOpts}</div>
              <h4 class="gl-card-title" style="margin-top:12px">2. Odczyt nachylenia i obliczenia</h4>
              ${inputsHtml}
              <div class="actions" style="margin-top:12px">
                <button type="button" class="check" data-gl-check>Sprawdź analizę CKE</button>
                ${st.checked || st.gaveUp ? "" : '<button type="button" class="tr-btn-quiet" data-gl-giveup>Nie wiem, pokaż rozwiązanie</button>'}
              </div>
              ${resultHtml}
            </div>
          </div>
        </div>
      </div>
    `;
    updatePlotDom(container, st);
  }

  function attachEvents(container) {
    if (container.dataset.glBound === "1") return;
    container.dataset.glBound = "1";

    let dragHandle = 0;

    container.addEventListener("pointerdown", e => {
      const h = e.target.closest("[data-gl-handle]");
      if (!h) return;
      dragHandle = Number(h.dataset.glHandle);
      const svg = container.querySelector(".gl-svg");
      if (svg?.setPointerCapture) {
        try { svg.setPointerCapture(e.pointerId); } catch { /* ignore */ }
      }
    });

    container.addEventListener("pointermove", e => {
      if (!dragHandle) return;
      const svg = container.querySelector(".gl-svg");
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      if (!rect.height) return;
      const py = ((e.clientY - rect.top) / rect.height) * 420;
      const newY = pxToY(currentState, py);
      if (dragHandle === 1) currentState.y1 = newY;
      else currentState.y2 = newY;
      updatePlotDom(container, currentState);
    });

    const stopDrag = () => { dragHandle = 0; };
    container.addEventListener("pointerup", stopDrag);
    container.addEventListener("pointercancel", stopDrag);

    container.addEventListener("input", e => {
      const el = e.target;
      if (el.hasAttribute("data-gl-slider")) {
        const key = el.dataset.glSlider;
        currentState[key] = Number(el.value);
        updatePlotDom(container, currentState);
      } else if (el.hasAttribute("data-gl-field")) {
        currentState.inputs[el.dataset.glField] = el.value;
      }
    });

    container.addEventListener("change", e => {
      const el = e.target;
      if (el.name === "gl-axis") {
        currentState.axisPick = el.value;
      } else if (el.hasAttribute("data-gl-tri-toggle")) {
        currentState.triShow = el.checked;
        renderLab(container);
      } else if (el.hasAttribute("data-gl-env-toggle")) {
        currentState.showEnvelopes = el.checked;
        renderLab(container);
      }
    });

    container.addEventListener("click", e => {
      const scBtn = e.target.closest("[data-gl-sc]");
      if (scBtn) {
        currentState = createState(scBtn.dataset.glSc);
        renderLab(container);
        return;
      }
      if (e.target.closest("[data-gl-new]")) {
        currentState = createState(currentState.scId);
        renderLab(container);
        return;
      }
      if (e.target.closest("[data-gl-autofit]")) {
        const { aOls, bOls } = currentState.data;
        currentState.y1 = aOls * currentState.x1 + bOls;
        currentState.y2 = aOls * currentState.x2 + bOls;
        updatePlotDom(container, currentState);
        return;
      }
      if (e.target.closest("[data-gl-giveup]")) {
        currentState.gaveUp = true;
        currentState.needInput = false;
        renderLab(container);
        return;
      }
      if (e.target.closest("[data-gl-check]")) {
        currentState.needInput = !Object.values(currentState.inputs).some(v => String(v).trim());
        if (currentState.needInput) { renderLab(container); return; }
        currentState.checked = true;
        currentState.grade = evaluateAttempt(currentState);
        renderLab(container);
      }
    });
  }

  return function mount(container) {
    if (!container) return;
    attachEvents(container);
    renderLab(container);
  };
})();
